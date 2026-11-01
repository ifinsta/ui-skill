#!/usr/bin/env python3
"""Scaffold a component the maintainable way. Python 3.9+, standard library only.

  new_component.py rating --elements star label --modifiers sm readonly
  new_component.py rating --css-dir path/to/css --dry-run

Writes components/<name>.css with the BEM skeleton, component tokens that
default to semantic tokens, every state, a forced-colours block and a
phone block; adds the @import to ui.css; prints a markup starter. Then:
fill it in, use it in a page, run scripts/check.py, look at it in every theme.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

CSS_DIR = Path(__file__).resolve().parent.parent / "assets/css"
NAME = re.compile(r"^[a-z][a-z0-9]*(-[a-z0-9]+)*$")

TEMPLATE = """/* c-{name} — {summary}
   Anatomy   .c-{name}{anatomy}
   Variants  {variants}
   States    :hover :focus-visible :disabled [aria-*] (prefer ARIA over is-*)
   A11y      TODO: role, name, keyboard, what a screen reader announces.
   Rules     TODO: when to use it, and when not to.            */
@layer components {{
  .c-{name} {{
    /* Component tokens: the only knobs. They default to semantic tokens. */
    --{name}-bg: var(--color-bg-surface);
    --{name}-fg: var(--color-fg-default);
    --{name}-border: var(--color-border-default);
    --{name}-radius: var(--radius-md);
    --{name}-pad: var(--space-4);

    display: block;
    padding: var(--{name}-pad);
    border: var(--border-width) solid var(--{name}-border);
    border-radius: var(--{name}-radius);
    background-color: var(--{name}-bg);
    color: var(--{name}-fg);
  }}
{elements}{modifiers}
  .c-{name}:focus-visible {{ outline: var(--focus-width) solid var(--color-focus); outline-offset: var(--focus-offset); }}

  @media (max-width: 47.99rem) {{
    /* Phone: one continuous surface; widen targets to 44 px. */
  }}
  @media (forced-colors: active) {{
    .c-{name} {{ border-color: CanvasText; }}
  }}
}}
"""


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("name")
    ap.add_argument("--elements", nargs="*", default=[])
    ap.add_argument("--modifiers", nargs="*", default=[])
    ap.add_argument("--summary", default="TODO: one line on what it is for.")
    ap.add_argument("--css-dir", type=Path, default=CSS_DIR)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    for n in [args.name, *args.elements, *args.modifiers]:
        if not NAME.match(n):
            sys.exit(f"'{n}' is not a valid BEM part: lowercase words joined by single hyphens")
    name = args.name
    dest = args.css_dir / "components" / f"{name}.css"
    if dest.exists():
        sys.exit(f"{dest} already exists")
    elements = "".join(f"  .c-{name}__{e} {{ }}\n" for e in args.elements)
    modifiers = "".join(f"  .c-{name}--{m} {{ }}\n" for m in args.modifiers)
    if elements:
        elements = "\n" + elements
    if modifiers:
        modifiers = "\n" + modifiers
    css = TEMPLATE.format(
        name=name, summary=args.summary,
        anatomy="".join(f" > .c-{name}__{e}" for e in args.elements) or "",
        variants=" ".join(f"--{m}" for m in args.modifiers) or "(none yet)",
        elements=elements, modifiers=modifiers)
    markup = f'<div class="c-{name}">' + "".join(f'\n  <span class="c-{name}__{e}"></span>' for e in args.elements) + "\n</div>"

    if args.dry_run:
        print(css)
        print(markup)
        return 0
    dest.write_text(css, encoding="utf-8")
    entry = args.css_dir / "ui.css"
    text = entry.read_text(encoding="utf-8")
    line = f'@import url("components/{name}.css");'
    if line not in text:
        anchor = '@import url("utilities.css");'
        text = text.replace(anchor, f"{line}\n\n{anchor}") if anchor in text else text + line + "\n"
        entry.write_text(text, encoding="utf-8")
    print(f"created {dest}\nadded   {line} to {entry.name}\n\nmarkup starter:\n{markup}\n")
    print("next: remove empty rules, fill the TODOs, use it in a page, run scripts/check.py, look at every theme")
    return 0


if __name__ == "__main__":
    sys.exit(main())
