# Responsive: one layout that fits every screen, input and zoom

Responsive design is not three layouts. It is one layout built from parts that
adapt on their own, plus a few deliberate changes for phones.

## Order of tools (reach for the first one that works)

1. **Normal flow.** Block and inline elements already reflow.
2. **Intrinsic layout objects** (`objects.css`):
   - `o-grid`: `repeat(auto-fit, minmax(min(16rem, 100%), 1fr))`: as many
     columns as fit, no breakpoints.
   - `o-split`: sidebar + main that stack when main would fall under 55%.
   - `o-switcher`: a row that becomes a column under a threshold width.
   - `o-cluster`: wrapping toolbars, tag lists, button rows.
   - `o-reel`: horizontal scroll with snap for card rows on phones.
3. **Fluid values**: `clamp()` for type (`--text-display`), gutters
   (`--space-gutter`) and section spacing (`--space-section`).
4. **Container queries** for components that live in different widths
   (`.o-query` on the parent, `@container (max-width: 24rem)` in the component;
   see `.c-kv`).
5. **One media query** at `max-width: 47.99rem` for shell-level changes: the
   sidebar becomes a head with tabs, panels go edge to edge, stat strips become
   rows, dialogs become bottom sheets.

Breakpoints are in `rem` so they scale with the user's font size. Prefer
`min-width`/`max-width` on the *content*, not device names.

## The phone layout (under 48rem)

- **One continuous surface.** Panels, the hero and stat strips lose their side
  borders and radius and run edge to edge, divided by hairlines. Boxes inside
  boxes waste a 390 px screen.
- **Stat strips become rows**: label left, value right.
- **Tables scroll inside their own box**, never the page. Keep ids and money
  unbroken (`white-space: nowrap`); let prose cells wrap. For tables people
  scan rather than compare, consider a list layout instead.
- **The app sidebar becomes an off-canvas drawer by default.** A sticky
  `c-shell__bar` (menu button, brand, status) replaces it on a phone; the
  menu opens the same sidebar (head, scrolling nav, pinned account foot) from
  the inline start edge over a scrim. Markup: `c-shell__bar` with
  `a.c-shell__menu[href="#nav"][data-ui="nav-open"]`, `aside#nav`, a
  `c-sidebar__close` link as the drawer's first child and a `c-shell__scrim`
  link after it. Without script `:target` opens it; with `ui.js` focus moves
  in, the page behind is inert, Escape, the scrim and any link close it, and
  focus returns to the menu button. The rail (collapsed) state is wide-screen
  only. Use a bottom tab bar (`c-tabbar`) instead for 3-5 top-level
  destinations in a consumer app.
- **Public headers** collapse links into a `<details>` menu (works without JS).
  They collapse earlier, below 60rem, because a brand, four or five links and
  two buttons need that much room; a header label never wraps.
- **Dialogs become bottom sheets**, full width, actions full width.
- **Primary action within thumb reach**: at the end of the form, full width.
- **Art is off** in app shells (`.c-art--desktop`); a masthead can keep it.

## App screens fit the viewport

Documents scroll; **app screens fit**. A conversation, a console, a canvas
or a map fills exactly the visible height (`100dvh` minus the bars) and its
panes scroll inside themselves:

- The page is a column whose flexible part takes the leftover height
  (`flex: 1; min-block-size: 0`). Grids that hold panes need
  `grid-template-rows: minmax(0, 1fr)`, or the row grows with its content.
- Media stages (canvas, video, the talking head) take the leftover space and
  adapt their framing to its aspect instead of keeping a fixed size.
- On short viewports, drop secondary chrome (suggestions, hints) with
  `@media (max-height: …)` before anything essential.
- Below the layout breakpoint, the primary pane fills the first screen and
  secondary panes follow; nothing scrolls sideways at 320 px.

Audit it: at 320, 390, 768, 1024, 1280 and 1920 wide, `scrollWidth` must equal
the viewport width, and an app screen's document height must equal the
viewport height.

## Input modes

| Query | Use |
|---|---|
| `(pointer: coarse)` | Raise controls to 44 px (`--density-control` does this). |
| `(hover: hover)` | Only then rely on hover reveals; otherwise show actions. |
| `(any-pointer: fine)` | A mouse is available even on a touch device. |

Never hide essential actions behind hover. Use `touch-action: manipulation` on
buttons (removes the double-tap delay). Inputs on phones use 16 px text so mobile browsers
do not zoom (`.c-input` handles it).

## Viewport and safe areas

- `<meta name="viewport" content="width=device-width, initial-scale=1">`. Add
  `viewport-fit=cover` when you draw to the edges, then pad with
  `env(safe-area-inset-*)` (toasts and sheets in the kit do).
- Use `dvh` for full-height layouts (`min-block-size: 100dvh`), not `vh`
  (mobile browser bars).
- Never disable zoom (`user-scalable=no`, `maximum-scale=1`).

## Media

- `img, video { max-inline-size: 100%; block-size: auto; }` (reset).
- Reserve space: `width`/`height` attributes or `aspect-ratio` (`.o-frame`), so
  nothing jumps when images load (CLS).
- `srcset` + `sizes` for raster images; `loading="lazy"` below the fold;
  `decoding="async"`; `fetchpriority="high"` on the hero image only.
- SVG for icons, diagrams and art: one file, every density, themeable.

## Long and translated text

- Assume strings grow 30-40% in German or Finnish and shrink in Chinese. Never
  fix widths on buttons or labels; let them wrap or truncate with a tooltip.
- `overflow-wrap: anywhere` for user-generated strings (emails, URLs, ids).
- `min-inline-size: 0` on flex/grid children that hold text so ellipsis works.
- **Logical properties only** (`margin-inline-start`, `inset-inline-end`,
  `text-align: start`, `border-start-start-radius`), so `dir="rtl"` mirrors the
  page. Flip directional icons with `:dir(rtl) { scale: -1 1 }`.

## Print

`base.css` is a **plain web-page printing fallback**: it hides navigation and
decorative web art and exposes external links. Use that for simple receipts,
invoices and documentation. For designed publications, bleed/trim geometry,
page sequencing and press-geometry PDF, use `../print/README.md`.
The separate stylesheet deliberately retains intentional publication artwork.

## Performance is part of responsive

- No layout shift: reserve space for images, ads, embeds and late content.
- No web fonts by default; system stacks render instantly.
- CSS is one file in production (`bundle.py`, ~100 KB unminified, ~15 KB gzipped).
- JavaScript is deferred and optional.
- Long lists: `content-visibility: auto` with `contain-intrinsic-size`.

## Responsive checklist

- [ ] 320, 390, 768, 1024, 1280, 1920 px wide: nothing overflows the page.
- [ ] 200% and 400% zoom: content reflows, nothing is cut off.
- [ ] Touch: every target ≥ 44 px, nothing depends on hover.
- [ ] Landscape phone: sticky headers do not eat the screen.
- [ ] RTL (`<html dir="rtl">`): mirrored correctly.
- [ ] Slow 3G: the page is usable before scripts load.
