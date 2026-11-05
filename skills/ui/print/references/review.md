# Print review and acceptance

1. **Content**: factual copy, numbers, rights, licenses, metadata and dates.
2. **Geometry**: preset dimensions, same page count as source, symmetric
   bleed, trim within media, safe margins and printer-approved folds.
3. **Type**: readable at 100% print scale, no clipped lines, fonts embedded,
   correct ligatures and accents, no widow/orphan accidents.
4. **Images**: effective PPI, crop, release and appropriate colour intent.
5. **Visual proof**: render every page at 150 PPI or higher and inspect;
   actual-size proof for headings, small print, QR/barcodes and critical diagrams.
6. **Digital**: separate accessibility/HTML validation and keyboard reading.
7. **Press**: independently validate PDF/X if requested, output intent,
   CMYK/spot separations, finishing, vendor contract proof.
8. **Automated gates**: run `scripts/print_preflight.py` in `press` mode.
   Any geometry or missing-font failure blocks release. A warning on image
   resolution should be treated as a blocker unless explicitly accepted.

Proofs are created with `scripts/print_proof.py --guides`. Red is the trim
line, blue is the bleed line and amber is the safe-area suggestion.
Never include these review overlays in customer-facing exported PDFs.
