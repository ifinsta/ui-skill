#!/usr/bin/env python3
"""Structural print PDF preflight. Python 3.9+, optional PyMuPDF >=1.24.

Checks page geometry, explicit TrimBox/BleedBox, fonts and effective image PPI.
Does NOT certify PDF/X, CMYK separations, overprint or PDF/UA.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
PT_PER_MM = 72.0 / 25.4


def presets():
    return json.loads((SKILL / "print" / "presets.json").read_text(encoding="utf-8"))["presets"]


def mm_pt(value):
    return value * PT_PER_MM


def inspect_pdf(pdf, preset, mode="press", min_ppi=300, require_embedded_fonts=True):
    try:
        import fitz
    except ImportError as exc:
        raise RuntimeError("Install PyMuPDF >=1.24 to preflight PDFs") from exc
    spec = presets()[preset]
    tw, th = map(mm_pt, spec["trim"])
    bleed = mm_pt(spec["bleed"])
    findings = {"file": str(pdf), "preset": preset, "mode": mode, "pages": 0,
                "errors": [], "warnings": [], "page_details": [], "pdfx_certified": False}
    with fitz.open(str(pdf)) as doc:
        if not doc.is_pdf or doc.needs_pass:
            findings["errors"].append("Input is not a readable, unencrypted PDF")
            return findings
        findings["pages"] = len(doc)
        if not len(doc):
            findings["errors"].append("PDF contains no pages")
        for index, page in enumerate(doc):
            label = f"page {index + 1}"
            media = page.mediabox
            trim = page.trimbox
            bled = page.bleedbox
            details = {"page": index + 1, "media_pt": [round(media.width, 2), round(media.height, 2)],
                       "trim_pt": [round(trim.width, 2), round(trim.height, 2)],
                       "bleed_pt": [round(bled.width, 2), round(bled.height, 2)],
                       "min_image_ppi": None, "fonts": []}
            findings["page_details"].append(details)
            if abs(trim.width - tw) > 0.85 or abs(trim.height - th) > 0.85:
                findings["errors"].append(f"{label}: trim dimensions do not match preset {preset}")
            if mode == "press":
                if doc.xref_get_key(page.xref, "TrimBox")[0] == "null":
                    findings["errors"].append(f"{label}: missing explicit TrimBox")
                if doc.xref_get_key(page.xref, "BleedBox")[0] == "null":
                    findings["errors"].append(f"{label}: missing explicit BleedBox")
                if (bled.width + .85 < tw + bleed * 2 or
                        bled.height + .85 < th + bleed * 2):
                    findings["errors"].append(f"{label}: inadequate bleed area")
                if not (media.contains(bled) and bled.contains(trim)):
                    findings["errors"].append(f"{label}: invalid Media/Trim/Bleed nesting")
                # The expected trim must be centred within the bleed, not offset
                # toward one cutting edge.
                if abs((trim.x0 - bled.x0) - bleed) > .85 or abs((trim.y0 - bled.y0) - bleed) > .85:
                    findings["errors"].append(f"{label}: asymmetric trim placement inside bleed")
                if abs((bled.x1 - trim.x1) - bleed) > .85 or abs((bled.y1 - trim.y1) - bleed) > .85:
                    findings["errors"].append(f"{label}: asymmetric trailing bleed")
            seen_font_xrefs = set()
            for font in page.get_fonts(full=True):
                xref, base = font[0], font[3]
                if xref in seen_font_xrefs:
                    continue
                seen_font_xrefs.add(xref)
                embedded = False
                if xref > 0:
                    try:
                        embedded = bool(doc.extract_font(xref)[-1])
                    except (RuntimeError, ValueError):
                        pass
                details["fonts"].append({"name": base, "embedded": embedded})
                if not embedded and require_embedded_fonts:
                    findings["errors"].append(f"{label}: font {base} is not embedded")
            minimum = None
            for info in page.get_image_info(xrefs=True):
                rect = fitz.Rect(info.get("bbox", (0, 0, 0, 0)))
                if rect.width <= 0 or rect.height <= 0:
                    continue
                dpi = min(info["width"] * 72 / rect.width, info["height"] * 72 / rect.height)
                minimum = dpi if minimum is None else min(dpi, minimum)
                if dpi < min_ppi:
                    findings["warnings"].append(f"{label}: raster image at {dpi:.0f} effective PPI (< {min_ppi})")
            details["min_image_ppi"] = None if minimum is None else round(minimum, 1)
    return findings


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pdf", type=Path)
    ap.add_argument("--preset", required=True, choices=sorted(presets()))
    ap.add_argument("--mode", choices=["proof", "press"], default="press")
    ap.add_argument("--min-ppi", type=int, default=300)
    ap.add_argument("--allow-unembedded-fonts", action="store_true")
    ap.add_argument("--strict-images", action="store_true", help="Fail on images below minimum effective PPI")
    ap.add_argument("--json", type=Path, help="Write machine-readable report")
    args = ap.parse_args(argv)
    if args.min_ppi <= 0:
        ap.error("--min-ppi must be positive")
    try:
        report = inspect_pdf(args.pdf, args.preset, args.mode, args.min_ppi,
                             not args.allow_unembedded_fonts)
    except (RuntimeError, OSError, ValueError) as exc:
        print(f"preflight failed: {exc}", file=sys.stderr)
        return 2
    if args.strict_images and report["warnings"]:
        report["errors"] += ["low-resolution raster images require production review"]
    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    for key in ("errors", "warnings"):
        for finding in report[key]:
            print(f"{key[:-1].upper()}: {finding}")
    print(f"Preflight: {report['pages']} page(s), {len(report['errors'])} error(s), "
          f"{len(report['warnings'])} warning(s); PDF/X not certified")
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
