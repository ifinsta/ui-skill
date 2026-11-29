# Asset provenance and redistribution review

This inventory describes source evidence, not a completed legal clearance.

| Asset group | Source evidence | Review status |
|---|---|---|
| SVG icon sprite | `skills/ui/assets/icons/sprite.svg`, described as original in README | Maintainer ownership/rights confirmation pending |
| Vector illustrations and sample marks | `skills/ui/assets/art/illustrations/`, `mark*.svg` | Source SVG; ownership confirmation pending; sample marks are not official brand licenses |
| Procedural vector patterns | `skills/ui/scripts/art.py` and `skills/ui/assets/art/patterns/` | Deterministic generation source present; inspect remaining hand-authored patterns |
| Procedural portrait / globe / 3D demos | `skills/ui/examples/js/head.js`, `scene.js`, `skills/ui/assets/js/orb.js` | Source-based geometry; no external model files identified; rights review pending |
| Print and digital examples | `skills/ui/examples/`, `skills/ui/print/examples/` | Illustrative specimens; confirm example brand/name usage and synthetic content |
| Native Android snippet | `skills/ui/platforms/android/StatusScreen.kt` | Illustrative source; external Compose dependencies are not bundled |

The reviewed baseline source tree contained no raster photographs, bundled font files, PDF exports or 3D model binaries. System fonts, browsers, optional PyMuPDF, and build/platform tooling are separate dependencies with their own terms. No third-party notice was identified in the preliminary history scan; this does not establish that every contribution is original or redistributable.

Before public release, the maintainer must confirm ownership and permission to license all code, docs and art, including AI-assisted outputs and historical revisions. Where rights are unclear, obtain permission or replace the affected material and review historical exposure. Do not publish consent records, private source material or personally identifying evidence. Apache-2.0 does not license trademarks as such.

New assets must record source, creator, redistribution terms, modifications, intended use and consent/release status where applicable. Follow [the media contract](skills/ui/references/media-assets.md) and [the photography guide](skills/ui/references/human-photography.md).
