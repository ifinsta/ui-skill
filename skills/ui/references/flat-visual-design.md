# Flat visual design: gradients are prohibited

An enforceable, universal design rule for UI Skill: Android, desktop,
web, data dashboards, voice, agents, 3D, editorial, posters, print,
packaging, certificates, illustrations and exported artwork.

**No gradients.** This includes linear, radial, conic and repeating
backgrounds, SVG/Canvas colour ramps, transparent-to-solid fades,
rainbow blends, artificial spotlight effects, gradient masks and shimmer.
Do not disguise them as premium finishing, depth or soft lighting.

## What to use instead

- **Solid brand fields:** ifinsta blue `#1A56DB`, white, ink and
  restrained neutral panels, chosen for readable contrast.
- **Authentic people and places:** natural documentary photography with
  provenance, relevant caption and appropriate consent.
- **Editorial typography:** strong hierarchy, carefully chosen scale,
  whitespace, purposeful line lengths and honest narrative.
- **Crisp geometry:** flat SVG shapes, clean crop lines, fine rules,
  grid structures, physical whitespace and negative space.
- **Depth:** layering, outlines and spacing; appropriate shadow only
  where a floating interaction truly requires it.
- **Charts:** discrete, well-labelled series with solid fills, no
  ramps pretending to represent data.
- **Loading:** neutral static skeleton or subtle opacity pulse,
  never animated shimmer.
- **Interactions:** stateful solid colours, brightness or native focus,
  not shiny lighting overlays.
- **Print:** solid inks/spot colours supplied by the printer, legible
  text, licensed photography and correct physical layout.

## Forbidden patterns

1. Gradient background for posters, banners, certificates or flyers.
2. Gradient text, logos, buttons, cards, alerts or decorative borders.
3. Gradient mask fading pattern art into the page.
4. Gradient lighting on the 3D globe, voice assistant or animation.
5. Gradient chart areas, legends or pseudo-elements.
6. Gradient overlays added to photographs.
7. Raster/generated gradient artwork slipped into a design proof.

Genuine photographic lighting and naturally varied tones are permitted.
This rule prohibits **authored gradient effects**, not photographic
reality. Do not damage authentic images trying to make them flat.

## Engineering gate

```sh
python3 scripts/check.py                 # includes css/no-gradient
python3 scripts/gradient_gate.py         # CSS, JS, HTML, SVG, Canvas APIs
python3 -m unittest discover -s tests -p 'test_gradient_gate.py' -v
```

The source gate cannot inspect baked-in colour ramps in PNG, JPEG, video
or flattened PDFs. Human visual proof review is still mandatory.

## Art direction examples

Bad: Blue-to-purple marketing hero behind tiny type.
Good: Solid blue information block, real human photograph and a
clear, memorable headline.

Bad: Glossy radial-lit 3D globe.
Good: Uniformly painted spheres, crisp lines and restrained geometry.

Bad: Moving highlight ribbon on a loading skeleton.
Good: Steady neutral bar with reduced-motion-aware opacity pulse.

Bad: Gradually disappearing decorative art.
Good: Intentional crop boundary or uniform reduced opacity.

If a layout looks unfinished without a gradient, reconsider its
composition, photography, type hierarchy and underlying story.
