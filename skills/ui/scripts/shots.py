#!/usr/bin/env python3
"""Render pages in every theme and width. Python 3.9+, standard library only.

Needs a Chrome or Chromium binary (it is a tool you look with, not a
dependency the design ships). Pages are served over a local HTTP server so
same-origin SVG sprites and masks load as they will in production.

Uses Chrome DevTools Protocol (CDP) over a local WebSocket so mobile widths
like 390 px are accurately emulated on Windows, macOS and Linux (unlike
`--window-size=390`, which Windows desktop Chrome clamps to ~500 px and crops),
and checks every rendered viewport for horizontal overflow and broken images.

Usage
  shots.py                                    every example x light, dark, phone
  shots.py --pages dashboard checkout         some pages (names or paths)
  shots.py --themes light dark dim contrast   choose themes
  shots.py --widths 1280 390                  choose widths (390 = phone)
  shots.py --root ./site --pages index.html   another project's static pages
  shots.py --out /tmp/shots --height 1800 --brand forest
  shots.py --fail-on-overflow                 exit 1 if any viewport overflows horizontally

Writes <out>/<page>--<theme>--<width>.png and prints the paths plus any layout
overflow findings.
"""
from __future__ import annotations

import argparse
import base64
import functools
import http.server
import json
import os
import re
import shutil
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
CANDIDATES = [
    os.environ.get("CHROME", ""),
    "/opt/pw-browsers/chromium/chrome-linux/chrome",
    "google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]


def find_chrome() -> str:
    for c in CANDIDATES:
        if not c:
            continue
        path = shutil.which(c) or (c if Path(c).exists() else None)
        if path:
            return path
    for p in Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome"):
        return str(p)
    sys.exit("No Chrome/Chromium found. Set CHROME=/path/to/chrome.")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class _QuietServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True

    def handle_error(self, request, client_address):
        exc = sys.exc_info()[1]
        if isinstance(exc, (ConnectionResetError, BrokenPipeError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


def serve(root: Path):
    handler = functools.partial(Quiet, directory=str(root))
    srv = _QuietServer(("127.0.0.1", 0), handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


class _CDPClient:
    """Minimal stdlib-only WebSocket client for Chrome DevTools Protocol."""

    def __init__(self, ws_url: str, timeout: float = 30.0):
        parsed = urllib.parse.urlparse(ws_url)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 80
        path = parsed.path + (f"?{parsed.query}" if parsed.query else "")
        self.sock = socket.create_connection((host, port), timeout=timeout)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        buf = b""
        while b"\r\n\r\n" not in buf:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("CDP WebSocket handshake closed unexpectedly")
            buf += chunk
        header, self._buf = buf.split(b"\r\n\r\n", 1)
        if b"101" not in header.split(b"\r\n", 1)[0]:
            raise RuntimeError(f"CDP WebSocket handshake failed: {header!r}")
        self._id = 0

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass

    def _send_frame(self, payload: bytes, opcode: int = 0x1):
        mask = os.urandom(4)
        length = len(payload)
        header = bytearray([0x80 | opcode])
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i & 3] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def _read_exact(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(max(4096, n - len(self._buf)))
            if not chunk:
                raise RuntimeError("CDP socket closed")
            self._buf += chunk
        out, self._buf = self._buf[:n], self._buf[n:]
        return out

    def _recv_message(self) -> dict:
        fragments = []
        while True:
            b1, b2 = self._read_exact(2)
            fin = bool(b1 & 0x80)
            opcode = b1 & 0x0F
            masked = bool(b2 & 0x80)
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._read_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._read_exact(8))[0]
            mask = self._read_exact(4) if masked else b""
            data = self._read_exact(length)
            if masked:
                data = bytes(b ^ mask[i & 3] for i, b in enumerate(data))
            if opcode == 0x9:  # ping
                self._send_frame(data, opcode=0xA)
                continue
            if opcode == 0x8:  # close
                raise RuntimeError("CDP closed connection")
            if opcode in (0x1, 0x0):
                fragments.append(data)
                if fin:
                    return json.loads(b"".join(fragments).decode("utf-8"))

    def call(self, method: str, params: dict | None = None, *, wait_event: str | None = None) -> dict:
        self._id += 1
        call_id = self._id
        msg = {"id": call_id, "method": method, "params": params or {}}
        self._send_frame(json.dumps(msg).encode("utf-8"))
        result = None
        got_event = wait_event is None
        while result is None or not got_event:
            frame = self._recv_message()
            if frame.get("id") == call_id:
                if "error" in frame:
                    raise RuntimeError(f"CDP {method} error: {frame['error']}")
                result = frame.get("result", {})
            elif wait_event and frame.get("method") == wait_event:
                got_event = True
        return result


def _start_cdp_chrome(chrome: str, user_data_dir: str):
    # Chrome writes its selected debugging port to the fresh profile. Do not
    # depend on the formatting of stderr or block on a pipe that stops draining.
    profile = Path(user_data_dir)
    log = profile / "startup.log"
    port_file = profile / "DevToolsActivePort"
    cmd = [
        chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
        "--disable-dev-shm-usage", "--hide-scrollbars",
        "--no-first-run", "--no-default-browser-check",
        "--remote-debugging-address=127.0.0.1", "--remote-debugging-port=0",
        f"--user-data-dir={user_data_dir}",
        "--window-size=1280,1800", "about:blank",
    ]
    with log.open("wb") as stderr:
        proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=stderr)
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    deadline = time.monotonic() + 45.0
    try:
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                break
            try:
                port = int(port_file.read_text(encoding="utf-8").splitlines()[0])
                if not 1 <= port <= 65535:
                    raise ValueError("invalid DevTools port")
                with opener.open(f"http://127.0.0.1:{port}/json/list", timeout=2) as resp:
                    targets = json.loads(resp.read().decode("utf-8"))
                for target in targets:
                    if target.get("type") != "page":
                        continue
                    ws = target.get("webSocketDebuggerUrl", "")
                    url = urllib.parse.urlparse(ws)
                    if url.scheme == "ws" and url.hostname in ("127.0.0.1", "localhost") and url.port == port:
                        return proc, ws
            except (OSError, ValueError, IndexError):
                pass
            time.sleep(0.1)
        raise RuntimeError("Chrome DevTools startup failed: " + log.read_text(encoding="utf-8", errors="replace")[-2000:])
    except BaseException:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=5)
        raise


AUDIT_JS = """(() => {
  const sw = document.documentElement.scrollWidth;
  const iw = window.innerWidth;
  const brokenImages = Array.from(document.images).filter(i => !i.complete || i.naturalWidth === 0).length;
  return JSON.stringify({ scrollWidth: sw, innerWidth: iw, overflow: Math.max(0, sw - iw), brokenImages });
})()"""


def _capture_with_cdp(chrome: str, jobs: list[tuple[str, int, int, Path]], dpr_override: float | None) -> tuple[int, int]:
    overflows = 0
    captured = 0
    with tempfile.TemporaryDirectory(prefix="ui-shots-") as profile:
        proc, ws_url = _start_cdp_chrome(chrome, profile)
        client = _CDPClient(ws_url, timeout=30.0)
        try:
            client.call("Page.enable")
            client.call("Runtime.enable")
            for url, width, height, dest in jobs:
                is_mobile = width < 600
                dpr = dpr_override if dpr_override is not None else (2.0 if is_mobile else 1.0)
                client.call("Emulation.setDeviceMetricsOverride", {
                    "width": width,
                    "height": height,
                    "deviceScaleFactor": dpr,
                    "mobile": is_mobile,
                })
                client.call("Page.navigate", {"url": url}, wait_event="Page.loadEventFired")
                # Let stylesheets, fonts and one paint frame settle.
                client.call("Runtime.evaluate", {
                    "expression": "(async () => { if (document.fonts) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return true; })()",
                    "awaitPromise": True,
                })
                audit_res = client.call("Runtime.evaluate", {"expression": AUDIT_JS, "returnByValue": True})
                audit = json.loads(audit_res["result"]["value"])
                if not all(isinstance(audit.get(k), (int, float)) for k in ("overflow", "brokenImages", "scrollWidth", "innerWidth")):
                    raise RuntimeError("Incomplete viewport audit")
                shot = client.call("Page.captureScreenshot", {"format": "png", "fromSurface": True})
                dest.write_bytes(base64.b64decode(shot["data"]))
                captured += 1
                notes = []
                if audit.get("overflow", 0) > 1:
                    overflows += 1
                    notes.append(f"OVERFLOW +{audit['overflow']}px (scrollWidth={audit['scrollWidth']} > {audit['innerWidth']})")
                if audit.get("brokenImages", 0) > 0:
                    overflows += 1
                    notes.append(f"BROKEN_IMAGES={audit['brokenImages']}")
                suffix = f"  [{' ; '.join(notes)}]" if notes else ""
                print(f"{dest}{suffix}")
        finally:
            client.close()
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
    return captured, overflows


def _capture_cli_fallback(chrome: str, jobs: list[tuple[str, int, int, Path]]) -> int:
    captured = 0
    for url, width, height, dest in jobs:
        cmd = [
            chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
            "--force-device-scale-factor=1", f"--window-size={width},{height}",
            "--virtual-time-budget=4000", "--run-all-compositor-stages-before-draw",
            f"--screenshot={dest}", url,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if res.returncode != 0 or not dest.exists():
            print(f"FAILED {url}\n{res.stderr[-800:]}")
            continue
        captured += 1
        print(dest)
    return captured


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=SKILL, help="directory to serve")
    ap.add_argument("--pages", nargs="*", help="page names or paths relative to root")
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--widths", nargs="*", type=int, default=[1280, 390])
    ap.add_argument("--height", type=int, default=1800)
    ap.add_argument("--dpr", type=float, default=None, help="device pixel ratio (default: 2 on phone, 1 on desktop)")
    ap.add_argument("--brand")
    ap.add_argument("--out", type=Path, default=Path.cwd() / "shots")
    ap.add_argument("--fail-on-overflow", action="store_true", help="exit 1 if any viewport overflows horizontally")
    args = ap.parse_args(argv)

    root = args.root.resolve()
    if args.pages:
        pages = []
        for p in args.pages:
            cand = [root / p, root / f"{p}.html", root / "examples" / p, root / "examples" / f"{p}.html"]
            hit = next((c for c in cand if c.is_file()), None)
            if not hit:
                sys.exit(f"page not found: {p}")
            pages.append(hit)
    else:
        pages = sorted((root / "examples").glob("*.html")) or sorted(root.glob("*.html"))

    if not pages or not args.themes or not args.widths:
        print("NOT VERIFIED: no pages or viewport combinations", file=sys.stderr)
        return 2
    if any(w <= 0 for w in args.widths) or args.height <= 0 or (args.dpr is not None and args.dpr <= 0):
        ap.error("viewport dimensions and DPR must be positive")
    if any(not page.resolve().is_relative_to(root) for page in pages):
        ap.error("pages must be within --root")
    try:
        chrome = find_chrome()
    except (OSError, RuntimeError, SystemExit) as exc:
        print(f"NOT VERIFIED: {exc}", file=sys.stderr)
        return 2
    args.out.mkdir(parents=True, exist_ok=True)
    srv, port = serve(root)
    jobs: list[tuple[str, int, int, Path]] = []
    for page in pages:
        rel = page.relative_to(root).as_posix()
        for theme in args.themes:
            for width in args.widths:
                q = f"theme={theme}" + (f"&brand={args.brand}" if args.brand else "")
                url = f"http://127.0.0.1:{port}/{rel}?{q}"
                height = args.height if width > 600 else max(args.height, 2000)
                dest = args.out / f"{page.stem}--{theme}{'-' + args.brand if args.brand else ''}--{width}.png"
                jobs.append((url, width, height, dest))

    if len({job[3] for job in jobs}) != len(jobs):
        srv.shutdown()
        print("NOT VERIFIED: screenshot output names collide", file=sys.stderr)
        return 2
    for _, _, _, dest in jobs:
        dest.unlink(missing_ok=True)
    overflows = 0
    try:
        try:
            captured, overflows = _capture_with_cdp(chrome, jobs, args.dpr)
        except Exception as exc:
            print(f"warn: CDP capture failed ({exc})", file=sys.stderr)
            if args.fail_on_overflow:
                print("NOT VERIFIED: required CDP layout audit unavailable", file=sys.stderr)
                return 2
            print("Falling back to screenshot-only capture (no layout audit)", file=sys.stderr)
            captured = _capture_cli_fallback(chrome, jobs)
    finally:
        srv.shutdown()
    if captured != len(jobs):
        print(f"NOT VERIFIED: only {captured}/{len(jobs)} screenshots captured", file=sys.stderr)
        return 2
    if args.fail_on_overflow and overflows > 0:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
