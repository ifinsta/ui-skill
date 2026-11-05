# Print media: physical design, editorial and production

Print is a **first-class surface** of UI Skill. Use the same content, brand and semantic
design language as the digital kit, but do **not** reuse digital-only assumptions
(interactive accent, hiding all art in print, CSS pixels for physical dimensions,
hover, dark mode, fixed screen height, or browser page defaults).

## Start

| Deliverable | Source example | Preset |
| --- | --- | --- |
| Corporate newsletter / annual report | `examples/newsletter.html` | a4 |
| Two-panel brochure / company profile | `examples/brochure.html` | a5 |
| Brand stationery | `examples/business-card.html` | business-card |
| Campaign poster / signage | `examples/poster.html` | a3-poster |
| Certificate | `examples/certificate.html` | certificate |

Additional samples: annual report (`a4`), invoice (`us-letter`),
80 mm receipt (`receipt-80`), event ticket (`ticket`), product label
(`label-100x75`) and invitation (`a5`). These are deliberately marked
**specimen** or **illustrative** to avoid implying a real transaction,
certificate, event, regulatory statement or financial disclosure.

Templates are working source, not screenshots. Open with `python3 -m http.server
-d skills/ui 8000`, then browse `/print/examples/newsletter.html`.
Each `c-print-sheet` is a **full bleed media page** and carries an internal
trim area; the printer cuts at the TrimBox, not the MediaBox.

```sh
# Proof (Chromium/Chrome and PyMuPDF required)
python3 skills/ui/scripts/print_export.py skills/ui/print/examples/newsletter.html --preset a4 --mode proof --out /tmp/newsletter-proof.pdf

# Production geometry: bleed/trim boxes, optional crop marks, font + image checks
python3 -m pip install 'PyMuPDF>=1.24,<2'
python3 skills/ui/scripts/print_export.py skills/ui/print/examples/newsletter.html --preset a4 --mode press --marks --out /tmp/newsletter-press.pdf
python3 skills/ui/scripts/print_preflight.py /tmp/newsletter-press.pdf --preset a4 --mode press --json /tmp/newsletter-preflight.json
python3 skills/ui/scripts/print_proof.py /tmp/newsletter-press.pdf --out-dir /tmp/proofs --guides
```

**Important output contract**: `press` means a correctly sized PDF with
TrimBox/BleedBox, optional crop marks, and preflight; **it does not
certify PDF/X, convert to CMYK, or establish an ICC output intent**.
A print shop must supply output intent, finishing instructions, acceptable
profile and PDF/X target. Run a dedicated colour-conversion / PDF/X workflow
with independently validated tools, and have the printer sign off the proof.
Never rename a browser PDF to PDF/X or claim that RGB art is CMYK.

## Human-first editorial and print

Start with `../references/human-experience.md` and
`../references/human-photography.md`. A professional newsletter or company
profile should tell a story that matters to the reader, using contextually
grounded photography or art. Real people and real working environments can
bring editorial pages to life, **when consent and rights are established**.
Do not add synthetic portraits presented as real customer stories or
fake human testimonials. When no authentic photography is available, a
well-composed typography-first publication is preferable to fabricated proof.

Every print design needs a human-experience brief in `../human/designs.json`
or its own project catalogue; its physical proof and story must receive human
review before release.

## Solid-colour artwork is mandatory

Print design must use **no gradients**: not in backgrounds, fills,
photo overlays, charts, infographics, decoration, masks or packaging.
For ifinsta Academy posters, use solid `#1A56DB` blue, deep ink,
white space, professional typography and real-life photography when
rights allow. Let the authentic photograph keep its natural tones;
never apply artificial gradient overlays.

Run `../scripts/gradient_gate.py` for authored source and visually
inspect PDF/raster proofs for flattened gradients the code gate
cannot recognise.

## Core rules

1. Confirm sheet size, folds, binding, bleed, safe margin, output intent and file format **before layout**.
2. Use physical millimetres for geometry, points for print type, vector for logos,
   effective **300 PPI** at final size for continuous-tone images (unless the
   printer specifies otherwise); do not merely trust the source image DPI tag.
3. Keep important text and QR quiet zones inside the **safe** inset, artwork
   extends through bleed. Crop marks must lie outside bleed.
4. Use licensed, embeddable fonts and check they are actually embedded in the PDF.
5. Prefer real photography over generic stock; verify releases and image rights.
6. Reading order, alt text, contrast and structured accessible digital PDFs
   are separate from the press output. PDF/X and PDF/UA are not interchangeable.
7. Do not use digital CSS rules that remove art from an intentional publication.
8. Run `print_preflight.py`, inspect the PNG proofs, and obtain a physical press proof.

## Source contract

The root print element has `data-print-preset="a4"`; each page has
`class="c-print-sheet c-print-sheet--a4"`. Both must match the CLI `--preset`.
Page source must contain no untrusted remote resources. The export command
serves local source over loopback, does not follow off-site references, and
does not silently shrink or enlarge pages. Media dimensions equal
trim + 2 × bleed, in millimetres. The script verifies the resulting PDF page
sizes and page count and fails if these disagree with the preset.

## References

- `references/foundations.md`: page grammar, grids, typography and physical units
- `references/editorial.md`: long-form narrative, reports, pagination and data
- `references/colour-and-prepress.md`: RGB/CMYK, spots, output intents, finishing
- `references/packaging-and-large-format.md`: dielines, signage, packaging
- `references/accessibility.md`: accessible alternate publications
- `references/review.md`: production acceptance gates

The kit remains standalone HTML/CSS/SVG, while **optional local production
tools** add PDF boxes, inspections and page proofs. Never place customer data
in a third-party PDF conversion service.

## Automated verification

The repository CI runs stylesheet/HTML design gates plus print unit tests
and **actual browser → PDF → press-box → preflight** smoke tests for every
example. The production smoke test requires a Chrome/Chromium executable and
PyMuPDF. CI can be blocked before any step executes when GitHub-hosted runners
are unavailable; a job with no assigned runner and no steps is *not* evidence
that code tests passed or failed. In that case run the commands above locally,
or restore runner provisioning and retry GitHub Actions.

## One-command release verification

```sh
python3 skills/ui/scripts/print_verify.py --out-dir dist/print --strict-images
```

This exercises all **11** reference examples, runs unit tests, generates
press-geometry PDFs, validates page count and print boxes, renders PNG
proofs and writes `dist/print/verification.json` with per-example outcomes.
It exits nonzero if any sample fails. It never reports PDF/X certification.
Use `--list` to enumerate examples, or `--samples newsletter poster` to
target specific deliverables.
