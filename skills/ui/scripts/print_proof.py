#!/usr/bin/env python3
"""Render one PNG per PDF page, optionally with visible trim/bleed/safe guides."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pdf", type=Path)
    ap.add_argument("--out-dir", type=Path, required=True)
    ap.add_argument("--dpi", type=int, default=150)
    ap.add_argument("--safe-mm", type=float, default=12)
    ap.add_argument("--guides", action="store_true")
    args = ap.parse_args(argv)
    if args.dpi < 36 or args.dpi > 600 or args.safe_mm < 0:
        ap.error("DPI must be between 36 and 600 and safe-mm nonnegative")
    try:
        import fitz
        args.out_dir.mkdir(parents=True, exist_ok=True)
        with fitz.open(str(args.pdf)) as doc:
            for i, page in enumerate(doc):
                if args.guides:
                    # Only the in-memory temporary copy gets review guides.
                    page.draw_rect(page.trimbox, color=(.9, .12, .16), width=.75)
                    page.draw_rect(page.bleedbox, color=(.1, .35, .85), width=.75)
                    inset = args.safe_mm * 72 / 25.4
                    inner = fitz.Rect(page.trimbox.x0 + inset, page.trimbox.y0 + inset,
                                      page.trimbox.x1 - inset, page.trimbox.y1 - inset)
                    if not inner.is_empty:
                        page.draw_rect(inner, color=(.85, .55, .08), width=.5, dashes="[3 3] 0")
                pix = page.get_pixmap(matrix=fitz.Matrix(args.dpi / 72, args.dpi / 72), alpha=False)
                output = args.out_dir / f"page-{i+1:03}.png"
                pix.save(str(output))
                print(output)
        return 0
    except (ImportError, RuntimeError, ValueError, OSError) as exc:
        print(f"proof failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
