# Foundations: colour, type, space, shape, depth, icons, layout

The values live in `assets/css/tokens.css`. This file explains the decisions so
you can extend them without breaking them.

## Principles

1. **Calm over loud.** The content is the interface. Chrome recedes: hairlines,
   quiet labels, one accent.
2. **One idea per screen.** One primary action, one hero number, one message
   per band.
3. **Meaning is never only colour.** Words, symbols, position and shape carry it;
   colour reinforces.
4. **Consistent beats clever.** The same thing looks and behaves the same
   everywhere. A new pattern must earn its place.
5. **Designed for the worst case**: a cheap phone in sunlight, a slow network,
   a keyboard, a screen reader, 200% zoom, a translated string 40% longer.

## Colour

### Roles (semantic tokens)

| Role | Tokens | Rule |
|---|---|---|
| Grounds | `bg-canvas` (sparse pages), `bg-canvas-dense` (work pages), `bg-surface` (cards, inputs), `bg-sunken` (wells, code), `bg-hover` | A card is white (or the lighter dark) on a grey canvas: depth without shadow. |
| Ink | `fg-default` 17:1, `fg-soft`, `fg-muted` (helper), `fg-faint` (captions, placeholders; still 4.5:1) | Never use opacity to fade text; use a token. |
| Lines | `border-default` (cards, dividers), `border-strong` (control edges, 3:1) | 1 px always. |
| Interactive | `bg-accent`, `bg-accent-hover`, `fg-accent`, `fg-on-accent`, `bg-selected`, `bg-accent-wash`, `focus` | Accent means "you can act here". |
| Identity | `fg-brand` | The wordmark and tile. Never on buttons. |
| Status | `fg-ok/warn/bad/info` on `bg-ok/warn/bad/info` | Text colours are the darker shades that pass 4.5:1 on their tints. |
| Data | `viz-1` to `viz-6` | Categorical, 3:1 on surface in both schemes, ordered for adjacent contrast. |
| Art | `art`, `art-soft` | Alpha tints of the accent for page art. Transparent in contrast mode. |
| Terminal | `term-*` | ANSI 8, re-tuned per theme to pass 4.5:1 on the terminal ground. |

### Building a palette

- Choose the accent first, at a lightness that gives **white text at 4.5:1** in
  light (around OKLCH L 0.50 to 0.55) and **near-black text at 4.5:1** in dark
  (L 0.75 to 0.82). Dark mode uses a *lighter* accent, not the same one.
- Neutrals carry a trace of the accent's hue (cool blue-grey here) so the page
  feels of a piece.
- Status hues: green 150-160°, amber 70-80°, red 25-30°, blue = info. Keep them
  distinguishable for protanopia/deuteranopia by also varying lightness, and
  always pair with words.
- Dark mode is not inverted light mode: grounds are near-black blue-grey (never
  #000 except the contrast theme), surfaces are *lighter* than the canvas,
  text is off-white (`#e8ecf2`), saturated colours are lifted and slightly
  desaturated to avoid vibration.
- Check every pair: `python3 scripts/contrast.py`. Add new pairs as
  `@contrast fg bg min` lines in `tokens.css` so the gate keeps checking them.
  APCA Lc is printed too; aim for Lc 60+ for body text, 75+ for small text.

### Contrast minimums (WCAG 2.2 AA)

| What | Minimum |
|---|---|
| Body and UI text | 4.5:1 |
| Large text (24 px, or 18.66 px bold) | 3:1 |
| Control edges, focus indicators, icons that convey meaning, chart marks | 3:1 against adjacent colours |
| Disabled controls, decoration, logos | exempt (but keep disabled text legible) |

## Typography

- **Stacks**: system UI sans and mono (zero downloads, native rendering).
  To brand with a typeface, self-host WOFF2 files in the project, declare
  `@font-face` with `font-display: swap` and a metric-matched fallback
  (`size-adjust`, `ascent-override`), and put the family first in `--font-sans`.
  Never load fonts from a third-party service.
- **Scale** (rem): 11 legal · 12 overline/table head · 13 · **14 app body** ·
  **16 public body** · 18 · 20 · **22 app page title** · fluid 24-32 · 30-44 ·
  display 36-64. Fluid sizes use `clamp()` so they grow with the viewport
  without breakpoints; never with `vw` alone (breaks zoom).
- **Weights**: 400 body, 500 labels and buttons, 600 headings. Avoid 700+ except
  in tiny badges and display type (`c-display`, set by `data-look`). Never
  synthesise bold.
- **Line height**: 1.5 dense body, 1.65 reading, 1.3 headings, 1.05-1.15 display.
- **Measure**: 60-75 characters (`--measure: 68ch`).
- **Case**: sentence case everywhere: titles, buttons, labels, menus. UPPERCASE
  only for short overlines with tracking (`.c-overline`).
- **Numbers**: `font-variant-numeric: tabular-nums` for anything that aligns or
  changes (money, tables, timers). Money, ids and codes in mono.
- `text-wrap: balance` on headings, `pretty` on paragraphs (set in reset).

## Space

A 4 px grid: `--space-1` = 4 px up to `--space-24` = 96 px. Rules of thumb:

- Inside a control: 8-16 px. Between related items: 8-12. Between groups: 24-32.
  Between sections: `--space-section` (fluid 48-112). From the header to the
  first content: `--space-lead` (fluid 32-56); a hero never sits behind a moat.
- **Proximity groups**: space inside a group is always smaller than space
  between groups.
- Page gutters are fluid (`--space-gutter`, 16-32 px). A section never adds its
  own side padding on top of the container's.
- Density is a token axis, not ad-hoc padding: `data-density="compact|comfortable"`.

## Shape

| Token | px | Use |
|---|---|---|
| `--radius-2xs` | 2 | indicators, bars |
| `--radius-xs` | 4 | status words, chips, kbd, tooltips |
| `--radius-sm` | 6 | buttons, inputs, menu items, rows |
| `--radius-md` | 8 | panels, cards, alerts |
| `--radius-lg` | 12 | dialogs, sheets, marketing cards |
| `--radius-xl` | 16 | CTA bands |
| `--radius-round` | ∞ | avatars, switches, dots only |

Nested corners: inner radius = outer radius − padding (or 0). Never a pill
button.

## Depth

- In-flow surfaces are flat: **grey canvas, white card, 1 px hairline**. The
  card-to-canvas ratio should be at least 1.08:1 (checked as `@surface`), and the
  hairline does the rest under glare.
- Floating layers (menus, popovers, dialogs, toasts, sticky headers over
  content) use `--shadow-overlay` and/or a translucent blurred ground.
- The focus halo (`--focus-halo`) is the only other shadow.
- Never: drop shadows on cards, inner glows, neumorphism, long shadows,
  coloured shadows.

## Icons

- One inline SVG sprite: `assets/icons/sprite.svg`, 24-unit grid, 1.75 stroke,
  round caps and joins, `currentColor`. Use:
  `<svg class="c-button__icon" aria-hidden="true"><use href="/ui/icons/sprite.svg#i-check"/></svg>`.
- Icons sit at 16 px (dense), 18 px (default), 24 px (feature). Same stroke
  weight at every size: never scale a 24 px icon to 48 px; draw a larger one.
- An icon next to text is `aria-hidden`. An icon-only button carries
  `aria-label` (and a tooltip for sighted mouse users).
- No icon fonts, no PNG icons, no emoji as icons in UI.
- Drawing a new icon: 2 px safe area (draw within 2-22), optical balance (a
  circle is 17-18 units, a square 15-16), consistent end caps, no fills except
  small dots. Add it to the generator block in the sprite, keep ids `i-<noun>`.

## Layout

- **Containers**: `o-container` (1200 px + gutters), `--narrow` (720, reading),
  `--column` (440, transactional), `--wide` (1440, docs with sidebars).
- **Intrinsic first**: `o-grid` (as many columns as fit), `o-split` (sidebar
  and main that stack on their own), `o-switcher` (row to column at a
  threshold), `o-cluster` (wrapping rows), `o-stack` (vertical rhythm).
- **Breakpoints**: one phone breakpoint (`max-width: 47.99rem`) changes the
  app shell, panels and tables; everything else adapts intrinsically or by
  container queries (`.o-query` + `@container`). Breakpoints are in rem so they
  respect zoom.
- **App shell**: a 208 px sidebar that folds to a 52 px rail. Simple apps have no
  top bar. Consoles and admin tools add a slim `c-topbar` (breadcrumb, a
  `c-command` jump-to-screen button with a `/` key hint, and a connection
  status word). On phones the sidebar is an off-canvas drawer by default
  (see `responsive.md`).
- **Sidebar parts** (`components/shell.css`): head (`c-sidebar__top--bar` with a
  `c-sidebar__brand--lg` brand and the collapse button on the right), a nav that
  is the only part that scrolls, and a foot with the account block (name, role
  in mono via `c-account__sub--mono`, a chevron, the menu opening upward with
  the theme picker). `c-sidebar--pinned` adds the hairline under the head;
  `c-sidebar--roomy` gives 44 px rows. Scroll is signalled by a clipped row and
  hairlines, never a fade (no gradients).
- **Page head for data screens**: title, an identity row (`c-page-head__meta`:
  mono screen id, status word, policy tags), a provenance row
  (`c-page-head__prov`: source, updated in local and UTC, time basis), and a
  `c-datanote` saying what the totals cover and what a 0 or a dash means.
- **Reading order = visual order.** Never reorder with `order` or grid placement
  in a way that changes meaning.
