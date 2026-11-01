# Review: look at every page, then run the gates

The gates catch rules. Only looking catches taste. Do both, every time.

## 1. Render everything

```bash
python3 scripts/shots.py                                  # every example, light + dark, 1280 + 390
python3 scripts/shots.py --pages dashboard --themes light dark dim contrast --widths 1280 768 390
python3 scripts/shots.py --root ./site --pages index.html pricing.html   # your own static pages
python3 scripts/shots.py --brand forest                   # a second brand
```

For a server-rendered app, dump each page's HTML with realistic data to a
folder (include unusual states: an empty list, an error, a very long name, a
huge number, a right-to-left name) and point `--root` at it.

## 2. Read the images

Look at a few pages side by side, light next to dark, desktop next to phone.

**Structure**
- Is there exactly one thing the eye goes to first? Is it the right thing?
- One primary button per view? Is it accent and the others not?
- Are related things grouped, and groups separated by more space than items?
- Any card inside a card? Any section with its own extra side padding?

**Lines and surfaces**
- Any edge heavier than a hairline? Any decorative shadow on an in-flow card?
- Do cards separate from the page in both themes? In a bright room (`@surface`
  advisory in `contrast.py`)? Do input edges read (3:1)?
- Does page art compete with content anywhere?

**Type and data**
- Text clipped, overlapping or wrapping badly? Ellipsis where it should wrap?
- Money and ids in mono, right-aligned, with currency? Ids unbroken?
- Sentence case everywhere? Labels quiet, values strong?

**Themes**
- Anything unstyled, black-on-black, white-on-white, or still light in dark?
- Status words readable on their tints in every theme?
- Contrast theme: every control has a visible edge; nothing relies on a tint.

**Phone**
- One continuous surface, no boxed cards floating in margins?
- Nothing wider than the screen? Tables scroll inside themselves?
- Primary action within thumb reach? Targets 44 px?

**States**
- Empty, loading, error and success designed for every list and form?

## 3. Interact

- Tab through every page. Focus visible everywhere, order logical, nothing
  trapped, overlays close with Escape and return focus.
- Zoom to 200% and 400%.
- Reduced motion on: nothing travels, loops stop, meaning kept.
- Forced colours (DevTools > Rendering > Emulate CSS media feature forced-colors).
- A screen reader skim: headings, landmarks, form labels, live regions.
- Slow network (DevTools > Network > Slow 3G) and JavaScript off: the page
  still renders and core tasks still work.

## 4. Run the gates

```bash
python3 scripts/check.py                       # kit + examples (CSS, HTML, contrast)
python3 scripts/check.py --css static/css --html templates/   # your project
python3 scripts/check.py --rules               # what is enforced
python3 scripts/contrast.py --table            # every resolved colour per theme
```

Put `check.py` in CI. It exits 1 on any error.

## 5. Pitfalls seen in practice

| Symptom | Cause | Fix |
|---|---|---|
| Pattern art shows as a soft blob | Mask URL 404 (path relative to the CSS file) | Check the network tab; URLs in `components/` need `../../` |
| A layout object stops wrapping | A component set `min-inline-size` on the same element and its layer wins | Components never size themselves; objects size their children |
| Hamburger visible on desktop | Two rules with equal specificity in the same layer; later one wins | Scope the more specific rule (`.c-site-header .c-site-header__menu`) |
| A brand on a subtree doesn't change focus rings | A derived token resolved at `:root` | Re-declare derived tokens on `[data-brand]`/`[data-theme]` |
| Columns in terminal output misaligned | Padding after adding colour escape codes | Pad first, colour second |
| Text in a diagram is 9 px | SVG scaled down into a narrow column | `width` attribute = viewBox width; stack diagrams full width |
| Icons missing when opening a file | `file://` blocks external `<use>` and masks | Serve over HTTP |
| Flash of light theme on load | Theme applied after paint | `theme.js` blocking in `<head>` before the CSS |
| Dark skeletons look like holes | Skeleton tinted with `bg-sunken` (darker than surface in dark) | Tint from ink: `color-mix(fg-default 8%, transparent)` |

## Definition of done

- [ ] Rendered and read in light, dark, dim, contrast at desktop and phone.
- [ ] Every state designed.
- [ ] Keyboard, zoom, reduced motion, forced colours checked.
- [ ] `check.py` passes with zero errors.
- [ ] No third-party requests in the network panel.
