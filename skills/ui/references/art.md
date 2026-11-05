# Art: page art, illustrations, icons and marks

Custom art gives a product character. Meaningful human imagery can make
someone feel seen when it is authentic, relevant and sourced. Done badly
it becomes noise or fabricated emotional proof. Read
`human-experience.md` and `human-photography.md` before choosing imagery.
These rules keep it beautiful *and* out of the way.

**Important:** consult `media-assets.md` before creating multiple image
formats. A finished poster must never be cropped into a thumbnail.
Independently compose each slot at its own intended ratio and source
resolution; a vector wrapper cannot sharpen embedded low-detail photography.

## The rules

1. **Decorative pattern art is decoration.** Mark non-informative ornaments
   `aria-hidden="true"`. Photographs, meaningful illustrations and diagrams
   are *content*: give them contextual descriptions, genuine captions,
   honest sourcing and accessible alternatives.
2. **Art is themed.** It is tinted by tokens (`--color-art`, `--color-art-soft`,
   `c-illo__*` classes), so every mode and brand recolours it with no extra
   files. Contrast mode and forced colours turn page art off.
3. **Art is crisp and flat.** Use SVG paths, solid-colour fields and
   meaningful linework. Never gradient paints, gradient-based masks,
   raster fades or simulated lighting blobs.
4. **Art is quiet.** Use a constant, token-based opacity or a crisp
   crop, never a fade. One pattern per view.
5. **Art is cheap.** Same-origin SVG masks (10-60 KB) or pure CSS; no images per
   theme; no CSP exceptions.

## Page art: `c-art`

```html
<section class="c-masthead">              <!-- any positioned, isolated parent; or add .c-art-host -->
  <div class="c-art c-art--contours" aria-hidden="true"></div>
  ...content...
</section>
```

| Pattern | Character | Good for |
|---|---|---|
| `--lattice` | dot grid, flat SVG mask | app page heads, checkout grounds |
| `--grid` | hairline grid, flat SVG mask | developer tools, diagrams, terminals |
| `--contours` | topographic rings | mastheads, sign-in: calm, cartographic |
| `--rosette` | guilloché (banknote) rosette | payments, trust, certificates, CTA bands |
| `--arcs` | concentric arcs from a corner | signal, reach, launches |
| `--waves` | phase-shifted lines | sound, data, flow |
| `--constellation` | joined points | networks, AI, integrations |
| `--horizon` | perspective floor | 3D, depth, futures |

Modifiers: `--fade-center`, `--fade-end`, `--fade-none` (legacy
names for uniform opacity levels, **not** tonal fades), `--soft`
(lighter), `--band` (a 16rem strip behind a page head),
`--desktop` (hidden on phones), `--drift` (slow movement; still when reduced).

Where to use: mastheads, sign-in and checkout grounds, CTA bands, empty canvas
areas, card headers in galleries. Where not to: behind tables, forms, long text,
or anywhere on phones in app shells.

### Generating new art

`scripts/art.py` writes the vector patterns deterministically from a seed:

```bash
python3 scripts/art.py contours --seed 7      # a different landscape
python3 scripts/art.py --list
```

To add a pattern, write a function that returns SVG with black strokes (masks
read alpha), register it in `PATTERNS`, add a `.c-art--name` rule pointing at
the file, and look at it in light and dark at 1280 and 390 px. Keep strokes 0.8-
1.6 units in a 1600×900 viewBox, and file size under 70 KB.

## Spot illustrations: `c-illo`

Inline SVG in a 160×120 viewBox, drawn with five class roles so the theme
paints them:

| Class | Paint | Role |
|---|---|---|
| `c-illo__line` | stroke `fg-soft` 1.5 | outlines |
| `c-illo__faint` | dashed stroke `border-strong` | secondary detail, text lines |
| `c-illo__paper` / `__shade` / `__tint` | fill surface / sunken / selected | planes |
| `c-illo__accent` / `__dot` | stroke / fill accent | the one thing to notice |
| `c-illo__ok` / `__bad` | stroke status | outcome |
| `c-illo__ground` | fill `art-soft` | the soft shadow ellipse |

Shipped: `empty`, `search`, `success`, `offline`, `not-found`, `locked`,
`layers` (onboarding/hero). Use them in `c-empty__art` (8rem) or as a hero
(`c-illo--hero`).

**Style guide for new illustrations**
- Simple geometric objects in a slight three-quarter or isometric view.
  Human subjects are welcome **when they explain the task or narrative**;
  portray people respectfully and without stereotypes. Abstract iconography
  is not a substitute for documentary portraiture when real human context
  is vital. Avoid placing people everywhere without purpose.
- One accent element per illustration: the thing the message is about.
- Line weight 1.5 at 160×120; round caps and joins; no gradients; no text.
- A soft ground ellipse anchors the object.
- Draw on a 4-unit grid; keep 8 units of padding inside the viewBox.
- Inline them (or include them server-side) so classes apply; `<img>` and
  external `<use>` cannot see page CSS.

## Icons

See `foundations.md#icons`. The sprite has 88 original icons on one grid. Keep
new icons consistent: 1.75 stroke, 24 grid, 2-unit safe area, round joins,
geometric construction, no fills except dots.

## Brand marks

`assets/art/mark.svg` is a sample: a tile (`c-mark__tile`, `fg-brand`), a glyph
in the surface colour (`c-mark__glyph`) and an accent dot (`c-mark__dot`), so it
inverts correctly in dark mode. Replace it with the product's own mark, keep
the three classes, provide a single-colour version for favicons
(`<link rel="icon" href="/icon.svg">` with an embedded
`@media (prefers-color-scheme: dark)` inside the SVG).

## Photography and product shots

Read `human-photography.md` for commissioning, subject agency, rights,
releases, honest AI-generated-person disclosures and cultural context.
Photography should never be used as a substitute for a clear product.

- Real, specific, well-lit images over stock. Consistent crop ratios
  (`o-frame`), corner radius `--radius-md` or `--radius-lg`.
- Product screenshots in both themes, at 1× and 2×, with `width`/`height` set.
- A screenshot can sit in a hairline frame with the overlay shadow, or tilted
  with `c-tilt` on desktop.
- Alt text describes what matters in the image, not "screenshot".
- Use actual people and places only when licensed and responsibly represented.
  Generated people are **illustrative** and must never be presented as real
  customers, staff, beneficiaries or testimonials.
- An image can intentionally carry the story; do not hide it just because
  page art is hidden in high-contrast or web-print fallback modes.

## Data art and charts as art

A chart can be the hero (the landing page's tilted "This month" panel). Use real
shapes from the product rather than abstract decoration whenever possible:
it explains while it decorates.
