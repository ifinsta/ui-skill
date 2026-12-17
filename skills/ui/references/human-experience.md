# Human experience: a foundation, not a visual theme

**Required for every surface**: websites, Android/native, transactional flows,
enterprise consoles, agent interfaces, voice, CLI, print, editorial, packaging,
illustration and marketing. Being accessible and visually attractive is necessary
but not sufficient. Design for a real person facing a real task in a real
context, including changing health, energy, pain, cognition, sensory capacity
and support arrangements.

**Never substitute human imagery for human-centred design.** A payment console
may be more humane without a single face: legible uncertainty, recoverable
failures, strong keyboard workflows and stable data earn trust. A campaign about
local entrepreneurs may *need* authentic portraits and lived contexts.

## The human experience contract

Before composing visual elements, write a brief covering:

1. **Who**: the people involved; real goal, not a demographic stereotype.
   Include expertise, language, device, constraints, relevant accessibility
   needs, variable capacity, health-related privacy concerns, and affected
   people who are not the primary user.
2. **Situation**: where and when the work happens, available attention,
   connectivity, pressure, consequences, interruptions, symptoms or treatment
   side effects, and competing care obligations.
3. **Emotional arc**: what someone might feel before, during and after;
   what the experience should support, and what it must never exploit.
4. **Agency**: a clear next step, informed choices, easy exit, undo or safe
   recovery, flexible pacing where possible, understandable permissions and
   consequences.
5. **Trust**: plain language, truthful claims, meaningful feedback, privacy
   (especially sensitive health exposure), uncertainty, no fake social proof
   or overpromised outcomes.
6. **Human expression**: suitable writing, imagery, illustration, motion
   and warmth for the *context*, not a generic demand for smiling faces.
7. **Evidence**: actual references, observations, screenshots or usability
   findings; do not invent interviews, testimonials, studies or approvals.

Write this down in a human-experience brief. Start from
`human/templates/brief.json`, consult `human/README.md`, then run
`python3 scripts/human_check.py --catalog human/designs.json --root .`.

The review process is a two-stage gate: (a) structurally check that a brief,
content/risk decisions and asset provenance exist; (b) use a human reviewer
to test whether the work *actually* communicates the intended emotion and
supports the intended outcome. A green CLI cannot certify empathy or taste.

## Emotional expression without colour ramps

Human-centred design relies on actual context, respectful language,
honest outcomes, authentic images, confident typography and
purposeful solid colour. Gradient glows cannot substitute for
meaning or trust. Follow `flat-visual-design.md` and
`scripts/gradient_gate.py` for the mandatory flat-colour standard.
A human reviewer also inspects image and print proofs.

## Evaluate the actual moments

| Moment | Person's question | What the design must do |
| --- | --- | --- |
| First encounter | "Is this relevant to me?" | State the value in language they use; show suitable evidence |
| First action | "What should I do?" | Prioritise the smallest meaningful action; don't force tours |
| Wait / partial result | "Is it working?" | Signal actual status and realistic expectations |
| Sensitive permission | "What am I agreeing to?" | Make purpose, scope, retention and options visible |
| Uncertainty / failure | "What happened, and am I safe?" | Explain known facts, preserve progress, offer safe recovery |
| Success | "What changed?" | Confirm only the verified outcome and offer a natural next step |
| Return visit | "Where was I?" | Preserve context without disclosing sensitive information |
| Exit / opt out | "Can I leave?" | Avoid guilt or dark patterns; honour controls and deletion |

## Emotional design is contextual

High-stakes banking should feel **calm, precise and accountable**, not playful.
A classroom can feel **curious and encouraging** without competitive shame.
A monitoring terminal should feel **predictable and transparent**, not
decoratively warm. Print campaigns should feel **authentic** and human, not
like stock-photo placeholders. Never promise that a UI can guarantee a
person's emotion; define intent and observe whether users actually understand
and trust the experience.

## Human-experience acceptance criteria

- [ ] One named human job and a concrete context, not just a screen title.
- [ ] The intended emotional movement is explained with user-relevant evidence.
- [ ] Every visible claim, testimonial, person or outcome is authentic and sourced.
- [ ] Empty, waiting, failure and success have truthful content and next actions.
- [ ] People retain informed agency; privacy and consent do not hide behind UI.
- [ ] Accessibility, variable capacity, language needs and connectivity are considered.
- [ ] Interruption, fatigue, pain, cognitive load and sensitive-data exposure have explicit design responses.
- [ ] Supported or caregiver completion preserves the person's authority, visibility and privacy.
- [ ] Warmth is appropriate, not theatrical or patronising.
- [ ] Visual proof has been reviewed at actual device or print size.
- [ ] A real reviewer approves the release against `human/review-rubric.md`.
- [ ] Any missing research or untested claim is described honestly as unknown.

Related: `health-inclusive-design.md`, `emotional-design.md`, `human-photography.md`,
`content-and-voice.md`, `review.md`.
