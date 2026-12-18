# Visual accessibility: comfortable, readable and intuitive by default

Accessibility is a design requirement for every ifinsta product, not a mode.
The target is people with normal vision, refractive errors, colour blindness,
low contrast sensitivity, age-related change and digital eye strain, without
interfaces that feel clinical. Principles: readability before decoration,
clarity before complexity, accessibility by default and personalisation by
preference, one system across the ecosystem, minimum cognitive effort.

Baseline: WCAG 2.2 AA. The kit meets it by construction and offers AAA text
(7:1) as a preference. Nobody is asked to disclose a condition to use any
control below.

## Defaults the kit now enforces

| Area | Default | Where enforced |
| --- | --- | --- |
| Body text | 16 px, line height 1.5 (1.6 spacious) | `--density-text`, `--leading-normal` |
| Smallest text | 12 px; nothing meaningful below | gate `css/min-text` |
| Controls and touch targets | 44 px (48 spacious); 28 px only in opt-in compact on pointer devices | `--density-control` |
| Weight | 400 body, 500 to 600 emphasis; no thin faces | `--weight-*` |
| Numerals | tabular for money, tables, times (`c-money`, `time`, `data`) | `base.css`, `data.css` |
| Look-alike glyphs | `u-ident` (mono, slashed zero) for ids and codes | `utilities.css` |
| Case | sentence case; uppercase only for short labels | review |
| Contrast | 4.5:1 text, 3:1 large text, edges and graphics | `scripts/contrast.py` |
| Status | word + shape + colour, never colour alone | `c-status`, `scripts/cvd.py` |
| Chart series | hue + line style (solid, dashed, dotted, dash-dot) + direct labels | `c-chart__s1..4`, `scripts/cvd.py` |
| Focus | visible, flush, in a colour that holds 3:1 | `--focus-offset`, gate |
| Motion | follows the system; `data-motion="reduce"` overrides | `tokens.css`, `ui.js` |

## Preferences every app inherits

All are attributes on `<html>`, saved by `theme.js` before first paint, wired by
`data-ui` hooks in `ui.js`, and previewed live. `examples/appearance.html` is
the reference page; copy its panel.

| Preference | Attribute | Values |
| --- | --- | --- |
| Colour | `data-theme` | auto (absent), light, dark, dim, warm, contrast |
| Text size | `data-text` | absent (100%), 125, 150, 200 |
| Spacing | `data-density` | compact, absent (comfortable), spacious |
| Enhanced contrast | `data-contrast` | enhanced (text at 7:1) |
| Reduce animations | `data-motion` | reduce, full |
| Reset | `data-ui="prefs-reset"` | clears every saved choice |

Themes are designed per mode, not inverted. **Warm** is a paper-toned light mode
(amber neutrals, no pure white) for long reading and evenings. **Contrast** is the
black, white and yellow theme. **Enhanced contrast** keeps your theme and brand
and lifts secondary text, status text, borders and the accent to 7:1; it composes
with every mode, brand, feel and density.

Text size changes the root font size, so type, spacing and targets scale
together. Caveat found while building it: `rem` media queries follow the
*browser's* font size, not the app's, so at 150% and 200% the multi-column
layouts (`c-agent`, `c-workspace`) stack by attribute instead. A new multi-column
layout must add the same `:root:is([data-text="150"], [data-text="200"])`
fallback, or use container queries.

## Colour independence

- Every state carries a word. Add a shape (`c-status` does) or an icon.
- Status variants: neutral ring, ok tick, warn triangle, bad octagon with cross,
  info "i", pending clock, live dot.
- Never give two series the same line style; label lines directly where room allows.
- Bars and areas need a second channel too: pattern fills, direct value labels
  or position. Do not rely on hue.
- `python3 scripts/cvd.py` simulates protanopia, deuteranopia, tritanopia and
  monochromacy for every theme, lists colours that collapse together and fails if
  a collapsing pair lacks a shape or dash. The appearance example has a live
  simulator with the same matrices.

## Verification routine (M4)

1. `python3 scripts/check.py` and `scripts/contrast.py` (AA for all pairs, AAA for
   the enhanced set), `scripts/cvd.py`, `scripts/gradient_gate.py`.
2. Load the page at text 200% on a 1280 px window and at 400% browser zoom (320 px):
   nothing clipped, no two-direction scrolling except data tables, maps and diagrams.
3. Keyboard only, then a screen reader: order, names, live regions.
4. Greyscale and each simulation in `examples/appearance.html`.
5. Bright (outdoor) and dim rooms; try warm and dark.
6. Test with people with low vision where the product allows. Simulation is not a
   substitute, and none of this has been run with users yet.

## Product attention map

| Product | Look hardest at |
| --- | --- |
| ifinpay | Figures (tabular, grouped), transaction statuses, confirmation screens |
| Notify | Delivery statuses, message editors, analytics charts |
| POS | Large controls (spacious), rapid scanning, outdoor visibility (contrast, enhanced) |
| Fleet | Maps, route indicators, vehicle alerts (shape + word) |
| Property | Tables, billing information, maintenance statuses |
| Care | Patient records, critical alerts, medication information (see health-inclusive-design.md) |
| Academy | Reading comfort (prose measure, spacious, warm), assessments |
| ISP | Network indicators, consumption charts, service alerts |
| ifinmail | Reading typography, message hierarchy, composition |

## Milestones

- **M0 Specification:** WCAG 2.2 AA baseline, this file, component contracts in `components.md`.
- **M1 Tokens:** semantic colour, scalable type, warm and enhanced variants, 44 px targets and focus.
- **M2 Components:** status shapes, chart line styles, reflow at 200% text; forms, tables
  and navigation audited with the gates.
- **M3 Preferences:** text size, density, enhanced contrast, reduced motion, reset.
- **M4 Verification:** automated contrast and colour-vision gates are in place. Still open:
  screen-reader passes per product, user testing with low-vision participants, and
  per-product runtime checks in the deployment environment.
