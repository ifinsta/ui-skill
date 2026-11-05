#!/usr/bin/env python3
"""One-command print release gate: unit tests, sample PDFs, preflight and proofs.

Requires Chrome/Chromium and PyMuPDF >=1.24. Returns nonzero if any sample fails.
Does not claim PDF/X certification. Production-specific ICC and finishing
approval remain printer/vendor gates.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
SCRIPTS = SKILL / "scripts"
EXAMPLES = SKILL / "print" / "examples"


def run(cmd, timeout=240):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return {"exit": p.returncode, "stdout": p.stdout[-2000:], "stderr": p.stderr[-2000:]}
    except (OSError, subprocess.TimeoutExpired) as exc:
        return {"exit": 2, "stdout": "", "stderr": str(exc)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out-dir", type=Path, default=Path.cwd() / "print-verification")
    ap.add_argument("--samples", nargs="*", help="Only named samples; default: all")
    ap.add_argument("--list", action="store_true", help="List reference examples without rendering")
    ap.add_argument("--skip-unit-tests", action="store_true")
    ap.add_argument("--strict-images", action="store_true", help="Block raster assets below 300 effective PPI")
    ap.add_argument("--proof-dpi", type=int, default=150)
    args = ap.parse_args(argv)

    manifest = json.loads((EXAMPLES / "manifest.json").read_text(encoding="utf-8"))
    available = {item["name"]: item for item in manifest["samples"]}
    if args.list:
        for name, item in available.items():
            print(f"{name}: {item['preset']}, {item['pages']} page(s), {item['kind']}")
        return 0
    names = args.samples if args.samples is not None else list(available)
    unknown = set(names) - set(available)
    if unknown or not names:
        ap.error("Unknown/empty selection: " + ", ".join(sorted(unknown)) if unknown else "No samples selected")
    if args.proof_dpi < 36 or args.proof_dpi > 600:
        ap.error("--proof-dpi must be between 36 and 600")
    output = args.out_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    summary = {"pdfx_certified": False, "samples": [], "unit": None,
               "status": "not_started"}
    errors = []
    try:
        if not args.skip_unit_tests:
            unit = run([sys.executable, "-m", "unittest", "discover", "-s",
                        str(SKILL / "print" / "tests"), "-p", "test_print.py", "-v"])
            summary["unit"] = unit
            if unit["exit"] != 0:
                errors.append("unit tests")
        for name in names:
            item = available[name]
            source = EXAMPLES / f"{name}.html"
            pdf = output / f"{name}.pdf"
            proofdir = output / "proofs" / name
            result = {"name": name, "preset": item["preset"], "expected_pages": item["pages"],
                      "pdf": str(pdf), "proof_dir": str(proofdir)}
            if not source.is_file():
                result["error"] = "Missing source template"
                errors.append(name)
                summary["samples"].append(result)
                continue
            cmd = [sys.executable, str(SCRIPTS / "print_export.py"), str(source),
                   "--preset", item["preset"], "--mode", "press",
                   "--marks", "--out", str(pdf)]
            if args.strict_images:
                cmd.append("--strict-images")
            result["export"] = run(cmd)
            if result["export"]["exit"]:
                result["error"] = "PDF export or initial preflight failed"
                errors.append(name)
                summary["samples"].append(result)
                continue
            report = output / f"{name}.preflight.json"
            cmd = [sys.executable, str(SCRIPTS / "print_preflight.py"), str(pdf),
                   "--preset", item["preset"], "--mode", "press", "--json", str(report)]
            if args.strict_images:
                cmd.append("--strict-images")
            result["preflight"] = run(cmd)
            if result["preflight"]["exit"]:
                result["error"] = "Preflight failure"
                errors.append(name)
                summary["samples"].append(result)
                continue
            details = json.loads(report.read_text(encoding="utf-8"))
            result["pages"] = details["pages"]
            if result["pages"] != item["pages"]:
                result["error"] = "Unexpected page count"
                errors.append(name)
                summary["samples"].append(result)
                continue
            cmd = [sys.executable, str(SCRIPTS / "print_proof.py"), str(pdf),
                   "--out-dir", str(proofdir), "--guides", "--dpi", str(args.proof_dpi)]
            result["proof"] = run(cmd)
            if result["proof"]["exit"]:
                result["error"] = "Proof rendering failed"
                errors.append(name)
            else:
                result["status"] = "passed"
            summary["samples"].append(result)
        summary["status"] = "failed" if errors else "passed"
        summary["errors"] = errors
    finally:
        (output / "verification.json").write_text(json.dumps(summary, indent=2) + "\n",
                                                    encoding="utf-8")
    passed = sum(item.get("status") == "passed" for item in summary["samples"])
    print(f"Print verification: {passed}/{len(summary['samples'])} examples passed; "
          f"unit={'passed' if not summary['unit'] or summary['unit']['exit'] == 0 else 'failed'}; "
          f"PDF/X not certified")
    print(f"Evidence: {output / 'verification.json'}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
