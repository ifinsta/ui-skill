# Native media assets: never crop a finished design to manufacture another

**An image must be authored for its actual display slot.** A large poster
is not a thumbnail source. A landscape hero is not a 4:3 or 8:7 course
card. A print page is not an app icon. Taking the right-hand slice of a
wide editorial cover may enlarge a small, soft piece of an embedded photo:
the wrapper's SVG resolution does not create new photographic detail.

## First establish independent deliverables

For every image brief, define a **separate asset specification**:

| Placement | Required asset | Verification |
|---|---|---|
| Card thumbnail | Scene intentionally composed for card aspect ratio | View whole picture at rendered card size and 2× pixel density |
| Course / campaign hero | Wide editorial cover composed for that landscape frame | Inspect face framing, typography, proof on desktop and phone |
| Social image | Independently laid-out square / portrait / landscape asset | Test social safe area and mobile crop |
| Print artwork | Source art with verified effective PPI at the final physical size | Separate preflight for bleed, trim, fonts and image resolution |
| Icon / badge | Original 1:1 vector artwork without poster elements | Test at 16 / 24 / 32 / 48 px |

Do **not** repurpose the output image from one row as the source for
another. Re-use the same *licensed original photograph* only if its real
pixel detail supports the new framing, its subject is deliberately
recomposed for the destination, and it does not carry baked-in text or
decoration from another design. Never turn the finished poster into the
photographic source.

## Resolution is source quality, not document dimensions

- First record the **rendered CSS size** and intended device pixel ratio
  (DPR). A 250 × 219 px card needs a photo with at least **500 × 438
  genuine photo pixels** for DPR 2, and **750 × 657** for DPR 3.
  A 960 × 840 original card image provides headroom at that card size.
- For photography, require sufficient *real source detail* after the
  intended crop; resizing, AI upscaling, embedding inside SVG, or changing
  DPI metadata never proves the source is genuinely high-resolution.
- For crisp, stylistic illustration, prefer original, pure vector art
  composed for the target ratio; text, logos and shapes remain vectors.
  Vector sharpness is not evidence of photographic realism.
- For print, verify effective PPI at physical output dimensions and do
  not assume screen-sized art is press-ready.
- For web, serve appropriately sized variants through `srcset/sizes`
  where photographs are used. Do not download huge print masters to
  produce tiny cards.
- Do not bake a course name into a card thumbnail if actual adjacent HTML
  already provides the same title. That wastes imagery area and makes
  cropping, localisation and accessibility worse.

## No forced cropping to rescue a mismatched format

Avoid CSS such as:

```css
.card img { position:absolute; height:100%; width:auto; right:0 }
```

when it is being used to extract a narrow section of a wide poster.
`object-fit: cover` also crops; it is not proof of a well-composed
native asset. For correctly authored 8:7 artwork in an 8:7 card:

```css
.course-card__image { width:100%; height:100%; object-fit:contain }
```

Use purposeful crops only when the original photography has ample true
resolution, the focal point and subject are protected, and a human
reviewer has approved the resulting composition at the actual slot.

## Per-asset verification checklist

1. Every distinct placement has its **own independently authored asset**.
2. Every delivered asset has recorded width, height, aspect ratio,
   source/provenance, intended slots and crop policy.
3. Photographs pass **effective source resolution** at DPR 2 / 3,
   not just resized output dimensions.
4. Card art is readable and relevant at its intended small display size.
   Faces are framed naturally; avoid severed chins, half heads or blank
   poster title panels.
5. No generated people are falsely presented as actual students,
   colleagues, instructors or satisfied customers.
6. No gradients or fake gloss: flat design still applies.
7. All images are individually rendered, visually inspected and tested
   in the consuming UI, including narrow layouts and long course names.
8. The source contract and review evidence are checked in CI. A
   structural gate is only one signal; it cannot certify visual taste.

**Failure example: ifinsta Academy (2026-11-05).** A wide 1536 × 680
course poster was right-cropped to fill an 8:7 catalogue thumbnail, making
an already limited-resolution photographic strip appear enlarged and
blurry. The durable fix is separate 8:7 card-native imagery plus a
separate wide hero, not stronger sharpening or a cleverer crop.
