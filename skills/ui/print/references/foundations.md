# Print foundations

## Page contract

The **MediaBox** includes bleed, the **TrimBox** is the finished object and
the **BleedBox** encloses printed bleed. This kit defines the PDF origin at
bottom left, with a symmetric bleed. `presets.json` is the single source of
truth for page dimensions in millimetres. The authored HTML must match it.
The `press` exporter may enlarge media to place crop marks beyond bleed;
it must preserve the size and positions of trim and bleed.

The **safe area** is an inset from the trim, not from the outer media edge.
Keep names, terms, pricing, logos, legal copy and machine-readable codes
inside it. Background photographs and decorative fields must reach the
outermost bleed edge. For folded and bound work add binding, creep, fold and
gutter allowances supplied by the manufacturer; the 3 mm default is
a starting point, not a universal print specification.

## Type and grids

- Use point sizes, not screen density tokens. Typical body text is 9–11 pt,
  but real specimens and viewing distance decide; size legal copy legibly.
- Define line length, line spacing, tracking, paragraph rules and optical
  spacing per publication. Avoid rivers, widows and orphans.
- A baseline grid is especially valuable for magazines, newsletters and reports.
  Reserve a more generous gutter for perfect binding and large page counts.
- Use one coherent editorial type family plus optional display face,
  with clear licenses and embeddable files. The shipped samples rely on the
  system font stack for portability; production requires font inspection.
- Space is a physical design decision; generous whitespace is purposeful
  when content, hierarchy and reading order are intact.
- Image captions and chart annotations must be legible at **actual print size**.

## Brand and composition

The same brand should work across PDF, website, Android, packaging and
signage. Keep source brand tokens, but convert output colours using the
printer's supplied ICC workflow. `#1A56DB` is the example ifinsta screen
brand; it is **not** a promise of a specific CMYK ink recipe.

Printed material is not a web screenshot. It may use full-bleed photography,
multiple editorial accents, page-specific typographic scale and storytelling
art. The digital rule "accent means interactive" does not apply on paper.
Never hide intentional illustration with the base web `@media print` rules.

## Release checklist

Content approved → permissions checked → page layout checked → page count
and imposition approved → bleed/safe/gutters checked → fonts/image PPI checked
→ colour/output intent checked → preflight passed → printer proof approved.
