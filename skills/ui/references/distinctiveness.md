# Distinctiveness: memorable inside the rules

Passing the gates removes *broken* UI. It does not remove *forgettable* UI.
Tokens, hairlines, one accent and system fonts are the floor, not the design.
Every public or flagship surface needs a **signature move** and the kit has the
parts to make one without a single gradient.

## 1. Name the signature move before markup

Write one line in the plan or brief: *"The signature is ___."* Pick one, do it
well, and let everything else stay quiet.

| Move | What it looks like | Kit parts |
|---|---|---|
| **Type voice** | Oversized, tight display type that is the picture | `c-display`, `data-look` |
| **Colour field** | A full-bleed solid band that owns the page | `c-band--brand`, `c-band--ink` |
| **Flat geometry** | Circles, quarters, bars and a paper card as the hero art | `c-geo`, `c-geo__*` |
| **Big figures** | Three truthful claims as numerals | `c-figures` |
| **Arrival** | One load-in that sets the tone, then stillness | `c-arrive` |
| **Domain icons and marks** | Icons or a mark drawn for this product | `assets/icons/sprite.svg` |

**The logo-cover test.** Cover the logo and the product name. If the page could
belong to any SaaS company, there is no signature yet. Add one.

## 2. Looks: a voice, chosen once

`data-look` re-points display type and corners only. It never touches colour, so
the contrast gate holds for every look x mode x brand.

| Look | Display type | Corners | Use for |
|---|---|---|---|
| (none) | system sans, 600 | 4 to 16 | tools, consoles, forms |
| `editorial` | serif, 500, softer tracking | 6 to 20 | reading, learning, hospitality |
| `poster` | sans, 800, very tight | 2 to 4 | launches, events, bold consumer |

Display weights above 600 belong to display type only (`c-display`,
`c-figures__value`, `c-masthead__title`). Body, labels and controls stay at 400
to 600. Add your own look in `themes.css` the same way.

## 3. Solid-colour composition (the replacement for gradients)

If a layout looks unfinished without a gradient, the composition is missing
something. Reach for these instead:

1. **Scale contrast.** Display at 48 to 120 px against body at 16. A big gap in
   size reads as confidence; two near sizes read as a template.
2. **Colour as a field, not a tint.** Alternate canvas, `ink`, `surface` and
   `brand` bands so no two neighbours share a silhouette.
3. **One loud band per page.** Usually the closing call to action in `brand`,
   or a figures strip in `ink`. Two loud bands cancel each other.
4. **Flat geometry from tokens.** Use the data palette (`--color-viz-*`) as the
   illustration palette: it holds 3:1 in every theme. Keep shapes few, large and
   overlapped, with one outlined paper element for the product.
5. **Real product evidence in its own band.** Show the dense product preview
   (`c-showcase`) next to a plain sentence, not inside the hero.
6. **Honest content only.** No invented logo walls, counts, testimonials or "New"
   pills. Truthful numerals about the product (settlement time, fees) work better.

Inside `brand` and `ink` bands the band owns the text colour: headings inherit,
and the primary button inverts. Check the dark theme by eye, because the
contrast gate checks token pairs, not composed pages.

## 4. Motion with a point

One orchestrated load-in (`c-arrive`, 8 children max) beats scattered effects.
Scroll reveals (`c-reveal`) are fine for long pages. Hover and press stay small
(1 to 2 px). Reduced motion removes travel and stagger through the tokens, so
meaning survives. Never animate money, errors or destructive confirmations.

## 5. Review questions (add to `review.md`)

- Can you state the signature move in one line, and can you see it in the render?
- Does the logo-cover test pass?
- Is there exactly one loud band, and is the rest calm?
- Are the display sizes at least 3x the body size on the first screen?
- Do the dark and phone renders keep the move, or did it collapse to a template?
