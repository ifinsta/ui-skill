#!/usr/bin/env python3
"""A reference CLI that follows references/terminal.md. Standard library only.

  python3 demo.py --help
  python3 demo.py status
  python3 demo.py deploy            (progress, then a summary)
  python3 demo.py deploy --fail     (an error that says how to fix it)
  python3 demo.py list --json       (machine output: no colour, no decoration)
  NO_COLOR=1 python3 demo.py status (colour off, meaning kept)

Rules it demonstrates
  * Colour only when stdout is a TTY, NO_COLOR is unset, and TERM is not dumb.
    FORCE_COLOR=1 overrides for CI logs that render ANSI.
  * Meaning never depends on colour: every status has a word and a symbol,
    and symbols fall back to ASCII when the terminal cannot encode them.
  * Data to stdout, chatter (progress, hints) to stderr, so pipes stay clean.
  * Exit codes: 0 ok, 1 failure, 2 usage error.
  * Width follows the terminal; nothing is wider than 100 columns.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import time

OUT, ERR = sys.stdout, sys.stderr


def use_color(stream) -> bool:
    if os.environ.get("NO_COLOR"):
        return False
    if os.environ.get("FORCE_COLOR"):
        return True
    return stream.isatty() and os.environ.get("TERM") != "dumb"


def can_unicode(stream) -> bool:
    enc = (getattr(stream, "encoding", None) or "").lower()
    return "utf" in enc


class Style:
    """Semantic styles, not raw colours: callers say 'ok', not 'green'."""
    CODES = {"ok": "32", "warn": "33", "bad": "31", "info": "34", "accent": "36",
             "dim": "2", "bold": "1", "code": "36"}

    def __init__(self, stream):
        self.on = use_color(stream)
        uni = can_unicode(stream)
        self.sym = {"ok": "✓" if uni else "+", "bad": "✗" if uni else "x", "warn": "!" if uni else "!",
                    "info": "›" if uni else ">", "dot": "•" if uni else "*",
                    "spin": "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏" if uni else "|/-\\",
                    "bar_full": "█" if uni else "#", "bar_empty": "░" if uni else "."}

    def __call__(self, role: str, text: str) -> str:
        if not self.on:
            return text
        return f"\033[{self.CODES[role]}m{text}\033[0m"


so, se = Style(OUT), Style(ERR)
WIDTH = min(shutil.get_terminal_size((80, 24)).columns, 100)


def status_line(kind: str, text: str, stream=OUT, st=so):
    print(f"{st(kind, st.sym[kind])} {text}", file=stream)


def cmd_status(_):
    rows = [("api", "ok", "healthy", "38 ms"), ("payouts", "warn", "degraded", "1.2 s"),
            ("webhooks", "ok", "healthy", "51 ms"), ("ledger", "bad", "down", "—")]
    print(so("bold", "Services") + so("dim", "  (test mode)"))
    name_w = max(len(r[0]) for r in rows) + 2
    for name, kind, word, latency in rows:
        print(f"  {so(kind, so.sym[kind])} {name:<{name_w}}{so(kind, word.ljust(10))}{so('dim', latency.rjust(8))}")
    bad = sum(1 for r in rows if r[1] == "bad")
    print()
    if bad:
        status_line("bad", f"{bad} service down. See {so('code', 'demo.py logs ledger')}")
        return 1
    return 0


def cmd_deploy(args):
    steps = ["Build assets", "Run checks", "Upload", "Switch traffic"]
    interactive = ERR.isatty()
    for i, step in enumerate(steps, 1):
        if args.fail and i == 3:
            print(file=ERR)
            print(f"{se('bad', 'error')}: upload refused: the bucket {se('code', 'static-eu')} is read-only", file=ERR)
            print(f"  {se('dim', 'why ')} the deploy key has the role {se('code', 'viewer')}", file=ERR)
            print(f"  {se('dim', 'fix ')} grant {se('code', 'writer')}:  {se('code', 'demo.py keys grant deploy --role writer')}", file=ERR)
            print(f"  {se('dim', 'docs')} https://example.com/docs/deploy#permissions", file=ERR)
            return 1
        if interactive:
            for k in range(12):
                frame = se.sym["spin"][k % len(se.sym["spin"])]
                filled = int(20 * (i - 1 + k / 12) / len(steps))
                bar = se("accent", se.sym["bar_full"] * filled) + se("dim", se.sym["bar_empty"] * (20 - filled))
                print(f"\r{se('accent', frame)} {step:<16} {bar} {i}/{len(steps)}", end="", file=ERR, flush=True)
                time.sleep(0.04)
            print("\r\033[2K", end="", file=ERR)
        elapsed = f"{0.4 + i * 0.3:.1f}s"
        status_line("ok", f"{step:<16}{se('dim', elapsed)}", ERR, se)
    print(file=ERR)
    print(f"{so('ok', 'Deployed')} {so('bold', 'v2.14.0')} to {so('code', 'https://shop.example.com')}")
    print(so("dim", "  Roll back with: demo.py rollback v2.13.2"))
    return 0


def cmd_list(args):
    items = [{"id": "pay_8Jd2kQ", "status": "paid", "amount": "1284.00", "currency": "USD"},
             {"id": "pay_8Jc9pL", "status": "pending", "amount": "86.50", "currency": "EUR"},
             {"id": "pay_8Jb1xR", "status": "failed", "amount": "420.00", "currency": "USD"}]
    if args.json:
        json.dump(items, OUT, indent=2)
        print()
        return 0
    role = {"paid": "ok", "pending": "warn", "failed": "bad"}
    print(so("dim", f"{'ID':<12}{'STATUS':<10}{'AMOUNT':>14}"))
    for it in items:
        amount = f"{it['currency']} {float(it['amount']):,.2f}"
        status = it["status"]
        print(f"{it['id']:<12}{so(role[status], status.ljust(10))}{amount:>14}")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="demo.py", description="Reference CLI output: status, progress, tables and errors.",
                                 epilog="Examples:\n  demo.py status\n  demo.py deploy --fail\n  demo.py list --json | jq '.[0]'",
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", metavar="<command>")
    sub.add_parser("status", help="show service health")
    d = sub.add_parser("deploy", help="deploy with progress and a summary")
    d.add_argument("--fail", action="store_true", help="simulate a permission error")
    li = sub.add_parser("list", help="list recent payments")
    li.add_argument("--json", action="store_true", help="machine-readable output")
    args = ap.parse_args(argv)
    if not args.cmd:
        ap.print_help(ERR)
        return 2
    try:
        return {"status": cmd_status, "deploy": cmd_deploy, "list": cmd_list}[args.cmd](args)
    except KeyboardInterrupt:
        print(file=ERR)
        return 130


if __name__ == "__main__":
    sys.exit(main())
