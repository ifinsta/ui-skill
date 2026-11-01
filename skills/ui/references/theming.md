# Theming: every mode, every brand, from one set of tokens

Design for all themes from the first line. A screen is not done until it has
been looked at in **light, dark, dim, contrast, forced colours**, and with a
second brand.

## The three axes

| Attribute | Values | Changes | Scope |
|---|---|---|---|
| `data-theme` | absent = auto, `light`, `dark`, `dim`, `contrast` | grounds, ink, lines, status, art | `<html>` or any element |
| `data-brand` | absent = blue, `violet`, `forest`, `ember`, your own | accent family only | same |
| `data-density` | absent, `compact`, `comfortable` | text size, control height, padding | same |
| `data-feel` | absent, `glass`, `tonal` | materials, surface tint, corners, press feedback, targets | same |
| `--seed` + `data-brand="seed"` | any colour | the whole accent family, derived in OKLCH | same |
| `data-motion` | absent = system, `reduce`, `full` | durations and travel | `<html>` |

They compose: `<html data-theme="dim" data-brand="forest" data-density="compact">`.

## How it works

1. `:root { color-scheme: light dark; }` and every colour token is written
   once as `light-dark(<light>, <dark>)`.
2. The *used* `color-scheme` of an element picks the side. `data-theme="dark"`
   sets `color-scheme: dark` on that element; its subtree resolves the dark side.
   That is why a single dark band or a dark terminal inside a light page needs
   nothing but the attribute.
3. `dim` and `contrast` are dark schemes that re-point some tokens. Brands
   re-point accent tokens with their own `light-dark()` pairs.
4. Any element with `data-theme` paints its own canvas and ink (base.css), so a
   themed subtree is visible.
5. Derived tokens (built from other semantic tokens) are re-declared on
   `[data-theme]` and `[data-brand]` so they pick up the local values.

## No flash of the wrong theme

`assets/js/theme.js` is a tiny *blocking* script in `<head>` before the
stylesheet. It reads `?theme=` (for previews and screenshots) or the saved
choice from `localStorage` (inside try/catch) and sets the attributes before
first paint. Auto mode needs no script at all: `light-dark()` follows the OS.

Add `<meta name="color-scheme" content="light dark">` so the browser's own UI
(scrollbars, form controls, the blank page before CSS) matches too.

## The theme picker

A radio group (`.c-segmented` with `data-ui="theme-picker"`), shipped `hidden`
and revealed by `ui.js`, so people without script never see a dead control.
Offer **Auto** first and make it the default. Changing theme uses a view
transition when motion is allowed. Put it where people look for it: the account
menu in apps, the header or footer on public sites.

## The contrast theme

For low vision and bright light: black ground, white ink, white 1 px edges on
everything, a yellow action colour (`#ffe14d`), tints dropped in favour of
edges, art off, status shown as outlined words. It is a dark scheme. Brands
cannot lower it (the contrast block re-asserts its accent after brands).

Separately, auto mode honours `prefers-contrast: more` with a lighter touch:
lines become `border-strong`, secondary text becomes `fg-soft`, art goes off.

## Forced colours (Windows High Contrast)

The OS replaces your colours with system colours. Rules:

- Every control keeps a real border (even transparent: `border: 1px solid
  transparent` becomes visible). The kit's primary button does this.
- Do not convey state with background colour alone; also use border, outline,
  text or an icon.
- Use system colour keywords inside `@media (forced-colors: active)`:
  `Canvas`, `CanvasText`, `LinkText`, `Highlight`, `HighlightText`,
  `ButtonText`, `ButtonFace`, `GrayText`.
- SVG icons use `currentColor`, so they follow. Art is hidden.

## Reduced transparency

`prefers-reduced-transparency: reduce` makes translucent headers and backdrops
solid. The kit handles `.c-site-header`, `.c-sidebar` and the dialog backdrop.

## Adding a brand

```css
[data-brand="ocean"] {
  --color-bg-accent:       light-dark(#0e7490, #67d4e8);
  --color-bg-accent-hover: light-dark(#155e75, #a5e6f2);
  --color-bg-accent-wash:  light-dark(#ecfafd, #0c2229);
  --color-bg-selected:     light-dark(#dff5fa, #0f2e37);
  --color-fg-accent:       light-dark(#0e7490, #67d4e8);
  --color-focus:           light-dark(#0e7490, #67d4e8);
  --color-art:      light-dark(rgb(14 116 144 / 0.40), rgb(103 212 232 / 0.22));
  --color-art-soft: light-dark(rgb(14 116 144 / 0.12), rgb(103 212 232 / 0.10));
  --color-selection: light-dark(rgb(14 116 144 / 0.18), rgb(103 212 232 / 0.30));
}
```

Then add `ocean` to the `@brand` line in `themes.css`, add it to the contrast
re-assertion selector list if needed, and run `python3 scripts/contrast.py`.
The gate checks every `@contrast` pair in every mode with the new brand.

Light accent: aim for white text at ≥ 4.5:1. Dark accent: aim for near-black
text at ≥ 4.5:1, and ≥ 4.5:1 as text on the dark surface.

## Adding a mode

A mode is a `[data-theme="name"]` block that sets `color-scheme` and re-points
grounds, ink and lines (see `dim`). Add the name to `theme.js`'s list, to
`MODES` in `contrast.py`, and to the pickers. Typical additions: `sepia`
(reading), `midnight` (OLED black with lifted surfaces), a seasonal brand.

## Images, art and media across themes

- Pattern art and illustrations are tinted by tokens: nothing to do.
- Photos: keep them; reduce glare in dark with
  `[data-theme="dark"] .c-photo { filter: brightness(0.92); }` only if needed.
- Logos: provide a single-colour SVG using `currentColor`, or `<picture>` with
  `media="(prefers-color-scheme: dark)"` for auto mode plus a class switch for
  explicit modes.
- Screenshots of the product: capture both themes; swap with the same mechanism.
- Charts: series use `--color-viz-*`; gridlines use `--color-border-default`.
- Canvas/WebGL: read colours from tokens at runtime with a probe element and
  re-read on theme change (`examples/js/scene.js`).

## Theming checklist

- [ ] Every colour is a token; every token has a light and a dark value.
- [ ] `contrast.py` passes for every mode x brand.
- [ ] Looked at in light, dark, dim, contrast; with a second brand; in forced colours.
- [ ] A themed subtree (`data-theme` on a section) renders correctly.
- [ ] No flash on reload in a saved non-default theme.
- [ ] The picker offers Auto, persists, and is hidden without script.
