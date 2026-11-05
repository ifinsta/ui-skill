# Colour management and prepress

## Colour workflow

- Define a supplied destination ICC profile and printer/output condition.
  RGB hex values are *design tokens*, not press-ready CMYK specifications.
- Keep master artwork in a colour-managed working space. Convert using
  a controlled pipeline; spot inks (e.g. named Pantone) require explicit
  print-shop agreements, not a nearest RGB guess.
- Preserve or consciously flatten transparency depending on the requested
  PDF/X standard; ensure overprint and rich black intent are reviewed.
- Black type usually uses K-only, registration marks registration colour
  per printer specifications; do not use random four-colour rich-black text.
- Photograph resolution is **effective** pixels per placed inch.
  Large-format print resolution is viewing-distance dependent.
- Verify font embedding, links, transparency, ink coverage, spot separations,
  trapping and proof output using specialist prepress tools.

## PDF boundaries

This kit ships a **geometry-safe production PDF**, *not* a certified PDF/X
generator. Browser print output normally remains RGB and may be untagged.
`print_export.py --mode press` adds TrimBox/BleedBox and optionally marks,
then calls a structural preflight. It deliberately cannot claim an ICC intent
or PDF/X compliance.

If a printer requests PDF/X-1a, PDF/X-4 or a specific profile: obtain the
exact specification and ICC file; convert with a separately validated,
colour-managed prepress tool; independently preflight with a PDF/X validator
and ask for a contract proof. Do not fake output-intent dictionary values.

## Production checks

Measure the physical MediaBox, TrimBox, BleedBox and safe areas in points
(1 mm = 72/25.4 pt). Check all pages, not just the cover. Inspect actual
text fonts, image resolution, knockout/overprint, barcode contrast and
quiet zones. A successful Python exit code is **not** a substitute for
printer approval or press calibration.
