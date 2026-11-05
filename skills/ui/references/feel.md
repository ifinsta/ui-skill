# Feel: materials, tonal colour and touch

**Scope:** this document covers the *physical and visual material feel* of
controls and surfaces. Human emotional feeling is a separate, mandatory
design foundation in `human-experience.md`; the two should complement
each other, not be conflated. A surface can be technically elegant and
emotionally cold, or visually warm yet manipulative.

A product can share one structure and one set of tokens and still feel
different in the hand. The kit borrows from the best of industrial design,
print and interface craft: frosted glass and soft continuous curves on one
side; warm tonal colour, tactile ripples and generous touch targets on the
other. Feel is an axis, like mode and brand:

```html
<html data-feel="glass">   <!-- light, quiet, translucent -->
<html data-feel="tonal" data-brand="seed">   <!-- warm, tactile, seeded colour -->
```

Absent, the kit is the neutral hairline system. Feel never lowers contrast:
`scripts/contrast.py` checks every pair in every mode x brand x seed x feel.

Reference: `examples/mobile.html`.

## Seed colour: one colour themes everything

Set `--seed` (any colour) and `data-brand="seed"`. The accent family is
derived in OKLCH at fixed lightness, so contrast holds for any hue:

| Token | Light | Dark |
|---|---|---|
| accent, focus, accent text | L 0.50, chroma up to 0.20 | L 0.80, chroma up to 0.12 |
| accent hover | L 0.42 | L 0.88 |
| selected tint | L 0.94, low chroma | L 0.27 |
| hover wash | L 0.975 | L 0.22 |

```js
document.documentElement.style.setProperty("--seed", "#e11d48");   // CSSOM: CSP-safe
```

`<input type="color" data-ui="seed">` does this live and remembers it.
Bright seeds (yellow, lime) become deep, readable accents automatically. The
gate tests a spread of seeds listed in `themes.css` (`@seed ...`); add your
brand's seed there.

## Surface levels

`--color-surface-1` (lowest) to `--color-surface-5` (highest container): five
steps of the ground. Neutral by default; in the tonal feel they are tinted
with the seed's hue at very low chroma. **Raise with tone, not with shadow**:
a sheet sits on surface-1, its rows on surface-2, a selected row on the
selected tint.

## The two feels

| | glass | tonal |
|---|---|---|
| Character | light, quiet, precise | warm, tactile, expressive |
| Surfaces | neutral, white on grey | tinted by the seed, five levels |
| Bars and floating controls | translucent material with blur | solid tonal surface |
| Corners | softer, continuous where supported (`corner-shape: squircle`) | rounder; controls fully round |
| Press | dims and settles slightly (opacity 0.7, scale 0.97) | state layer (8% hover, 12% press) and a ripple from the touch point |
| Selected tab | accent icon and label | pill behind the icon, accent icon |
| Floating action | accent fill | tonal container with accent icon |
| Touch targets | 44 px | 48 px |

Materials: `--material-thin | regular | thick` are translucent mixes of the
surface (glass) or solid surface levels (tonal), with `--material-blur`.
`prefers-reduced-transparency` makes them solid.

## Mobile patterns

**Large title that hands over to the bar.** `.c-largetitle` shrinks and
fades as the page scrolls while `.c-appbar__title` fades in and the bar gains
its hairline. Pure CSS (`animation-timeline: scroll(root)`); without support,
or with reduced motion, the large title simply scrolls away.

**Grouped inset lists.** `.c-group` is the settings pattern: a quiet uppercase
title, one rounded list, rows with an icon tile, label, optional sub-line,
value and chevron, and separators that start after the icon. Rows can be
links, buttons or labels wrapping a switch or radio, so the whole row is the
target.

**Bottom navigation.** `.c-tabbar` with 3 to 5 destinations, each icon AND
label, `aria-current="page"` on the current one. Fixed to the bottom with the
safe-area inset; add `.c-tabbar-spacer` at the end of content.

**One floating action.** `.c-fab` (with a label when space allows) for the
screen's main action, above the tab bar. Never more than one.

**Resting sheets.** `<dialog class="c-dialog c-dialog--sheet" data-ui="sheet">`
rests at medium height (`data-detent="medium"`) and grows to large. The
grabber is a real button: tap or Arrow Up/Down to change height, drag to
resize or dismiss; Escape and the close button always work.

**Edge to edge.** `viewport-fit=cover`, `env(safe-area-inset-*)` on bars,
`theme-color` per scheme, and a web app manifest with a regular and a
maskable icon (`examples/app.webmanifest`) so the app installs cleanly and
its frame matches the theme.

## Motion

Springs for things that follow the finger (sheets, toggles), the standard
curve for everything else; interruptible; ripples and press scales vanish
under reduced motion. See `motion.md`.

## Checklist

- [ ] One seed set; the gate passes with it in every mode and feel.
- [ ] Structure raised by surface levels, not shadows (floating layers excepted).
- [ ] Every row and tab is one large target (44-48 px).
- [ ] Bottom navigation has labels; one floating action at most.
- [ ] Sheets close by button, Escape and drag; the grabber works by keyboard.
- [ ] Looked at in both feels, light and dark, and with reduced transparency and motion.
