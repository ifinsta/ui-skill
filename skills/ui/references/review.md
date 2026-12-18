# Review: look at every page, then run the gates

The gates catch structural rules. Looking and real-person review catch
context, dignity and quality. **Do both, every time.** A passing contrast
test cannot prove that a design feels human.

## 0. Establish the human experience

Read `human-experience.md`. For every design, create a human brief using
`human/templates/brief.json` and document who, context, emotions, safety,
language, image choice, rights, variable capacity and sensitive-data exposure.
Review all states through a human lens: first impression, waiting, failure,
recovery, interruption, resume, success and exit.

A design without meaningful context must be revised even if the technical
checks are green. For human images, check honesty, provenance, permission,
alt text and dignity; a smiling face is not proof of empathy.

## Flat-design quality gate

Run `scripts/gradient_gate.py` before rendering. Reject CSS gradients,
SVG paint gradients, Canvas colour ramps and alpha-gradient masks.
Then visually inspect the final poster, Android mockup, image, or PDF:
gradients baked into raster images or flattened graphics will not be
caught by the source scanner. Replace them with solid blocks, crisp
geometry, genuine photography, typography and clean whitespace.

## Native-image review: prevent blurry cropped posters

Read `media-assets.md`. Confirm every card, course hero, poster and
print layout has an independent source composition with the correct
native aspect ratio. Reject screenshots or generated wide posters
enlarged and cropped into small cards. Verify effective photographic
source detail at the actual display size and DPR; a vector wrapper
does not upgrade a low-resolution bitmap. Review individual assets,
not one collage of outputs.

## Distinctiveness gate

Passing the gates does not make a design memorable. Before sign-off, read
`distinctiveness.md` section 5 and answer in writing: the signature move in one
line, the logo-cover test, the single loud band, and whether dark and phone keep
the move. A design with no signature move is revised, not released.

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
- Interruption pass: stop halfway, reload, time out or return later. Progress,
  context, privacy and a safe next step survive.
- Low-energy pass: count repeated typing, memory dependencies, scrolling,
  precision actions and nonessential decisions.
- Sensitive-context pass: inspect notification previews, shared-device state,
  print/export output and supporter/proxy visibility where relevant.

## 4. Run the technical and human gates

```bash
python3 scripts/check.py                       # kit + examples (CSS, HTML, contrast)
python3 scripts/check.py --css static/css --html templates/   # your project
python3 scripts/check.py --rules               # what is enforced
python3 scripts/contrast.py --table            # every resolved colour per theme
python3 scripts/human_check.py --root . --check-examples   # human design briefs, example coverage
python3 scripts/gradient_gate.py                          # CSS/JS/SVG/HTML no-gradients gate
python3 -m unittest discover -s tests -p 'test_gradient_gate.py' -v
python3 -m unittest discover -s human/tests -v             # human gate regression tests
```

Put `check.py` and `human_check.py` in CI. They exit 1 for structural
errors. For release, run `human_check.py --release` **after** actual human
review and evidence have been recorded. The CLI cannot validate empathy,
user consent or the authenticity of a reviewer's identity.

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

## Human review: questions the automation cannot answer

- Does the person recognise their real job, circumstances and changing capacity here?
- Does language remain respectful when they fail, wait or need help?
- Can they tell what is verified, what is unknown, and what is reversible?
- Would the portrayal of real people feel authentic and dignified to them?
- Does photography contribute meaning, or is it stock decoration?
- Can the person opt out, leave, pause, resume and correct a mistake without penalty?
- Can someone complete the task without disclosing a diagnosis or surrendering control to a caregiver?
- Is any claimed user testing, approval or proof actually documented?

Use `human/review-rubric.md` for six 0–3 review dimensions. Any dimension
below 2 blocks release; this threshold is a workflow contract, not an
objective measurement of emotion.

## Definition of done

- [ ] Rendered and read in light, dark, dim, contrast at desktop and phone.
- [ ] Every state designed.
- [ ] Keyboard, zoom, reduced motion, forced colours checked.
- [ ] Interruption, low-energy, sensitive privacy and supported-access states checked where relevant.
- [ ] `check.py` passes with zero errors.
- [ ] No third-party requests in the network panel.
- [ ] Human brief exists for this design and `human_check.py` passes.
- [ ] Copy, imagery, risks and recovery were reviewed with real context.
- [ ] Human sign-off and evidence recorded for release; no invented research.
- [ ] No gradients in design source or baked into the final visual proof.
- [ ] `gradient_gate.py` reports zero violations.
