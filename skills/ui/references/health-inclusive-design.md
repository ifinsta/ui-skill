# Health-inclusive design: interfaces for changing bodies, minds and care contexts

Use this guide whenever a product may be used by people whose health, energy,
pain, senses, cognition, mobility, emotional state or support arrangements
change over time. That is nearly every product. It is essential for healthcare,
wellness, insurance, finance, public services, education, work tools and any
service people must use while ill, stressed, injured, recovering or caring for
someone else.

This is interface and service-design guidance, **not medical advice**. It does
not diagnose, treat, triage or replace clinicians, legal review, accessibility
conformance testing or research with people who have lived experience.

## First principle: design for variability and consequences

A person may be able to complete an action today and find the same action
impossible, painful, confusing or harmful tomorrow. Chronic illness and many
disabilities fluctuate through baseline, flare, treatment side effects,
recovery and crisis. Therefore evaluate not only *whether* a task can be
completed, but also:

- how much energy, attention, movement, reading and emotional labour it costs;
- what happens if the person is interrupted or must stop;
- whether completing the task worsens symptoms or consumes scarce capacity;
- whether the person can finish independently, with support, or not at all;
- what privacy, financial, clinical or dignity consequences follow failure.

Never infer illness, disability or capacity from behaviour. Do not force people
to disclose a diagnosis to receive flexibility. Provide adaptable, respectful
options by default.

## Language and framing

- Use community-appropriate language. Some people prefer person-first terms
  ("person living with chronic pain"), others identity-first terms ("Deaf",
  "autistic person"). Do not settle the question generically; involve the
  community.
- Do not frame everyone as "suffering". Illness can involve suffering, but it
  can also involve adaptation, competence, pride, care, ambiguity and ordinary
  life.
- Avoid pity, inspiration, blame, compliance framing and productivity moralising.
- Do not equate inability to use a badly designed interface with incapacity as a person.
- Describe access needs, not medical labels, unless the label is essential and chosen by the person.

## The health-inclusive brief additions

For every design, extend the human-experience brief with these answers:

1. **Variable capacity:** Which combinations of vision, hearing, movement,
   speech, memory, attention, pain, fatigue and emotional capacity may change?
2. **Interaction cost:** What must the person read, remember, type, reach,
   scroll, hear, see or decide? What is the minimum sufficient version?
3. **Interruption:** What happens after a phone call, symptom flare, dead
   battery, appointment, episode of pain, panic, caregiver responsibility or
   connectivity failure?
4. **Independent completion:** What must remain possible without sharing a
   password or handing control to someone else?
5. **Supported completion:** What can a caregiver, interpreter, clinician,
   support worker or trusted person do, and how is that authority limited?
6. **Sensitive exposure:** What could be revealed by a lock screen, notification,
   shared device, printed copy, browser history, screenshot or account recovery?
7. **Consequence:** What are the health, financial, legal, social, emotional
   and safety consequences of delay, error, stale data or misinterpretation?
8. **Evidence:** Which statements came from lived-experience evidence, expert
   review, assumption or stakeholder preference? Mark unknowns honestly.

When using `human/templates/brief.json`, record the first seven answers in the
optional `health_inclusive` object. `scripts/human_check.py` validates those
fields when the object is present; evidence remains in the existing evidence
section. Presence of the object is not proof that the design is inclusive.

## The ten commitments

### 1. Preserve progress and tolerate interruption

- Save drafts at meaningful steps; make save state visible without noise.
- Let people pause, resume and finish later without penalty where safety allows.
- Keep prior answers visible or reviewable so memory is not required.
- Recover precisely after timeout, offline failure, app restart or sign-in.
- Never present a missed or abandoned digital step as lack of motivation.

### 2. Minimize effort, not functionality

- Put the shortest safe path first. Do not hide essential capability behind a
  supposedly "simple" mode.
- Remove repeated typing, unnecessary scrolling, duplicate questions and avoidable decisions.
- Use sensible defaults, previous answers, autocomplete and forgiving formats.
- Offer low-energy and low-stimulation presets while keeping independent controls visible.
- Measure success by completed outcome and interaction cost, not screen count.

### 3. Let people adapt the interface independently

Give people separate control over text size, spacing, contrast, brightness,
density, motion, animation, sound, notifications and reading mode. Needs can
conflict: high contrast helps one person and hurts someone with photophobia;
larger text helps reading but increases scrolling for tunnel vision. Do not
collapse these into a single "accessibility mode".

### 4. Make input and output multimodal

- Essential tasks should work by keyboard, touch, mouse, speech, switch and
  other assistive input paths where the platform supports them.
- Do not require pinch, drag, swipe, long press, rapid repetition, simultaneous
  keys or precise hover paths without an alternative.
- Use large targets, generous spacing and selectable labels; separate destructive
  actions from common actions.
- Voice experiences need typed input, captions or text output, interruption and correction.
- Visual information needs text, tabular, audio or structured alternatives as appropriate.

### 5. Remove memory and time pressure

- Avoid cognitive-test authentication; support passkeys, password managers,
  paste, autofill and recovery paths.
- Do not require people to remember instructions from previous screens.
- Use consistent labels and navigation; state the current step and what remains.
- Make time limits visible, justified, extendable and non-destructive.
- Prefer asynchronous completion when real-time response is not essential.

### 6. Write for sick, stressed and distracted people

- Use plain language, active voice, short sentences and clear headings.
- Lead with the action; then give necessary detail in layers.
- Explain numbers with units, direction, timing, source and uncertainty.
- Use whole-number examples for risk where possible; avoid precision theatre.
- Separate measured data, manual entries, estimates, inference and missing data.
- Health information needs evidence, review dates, clinical accuracy and correction routes.

### 7. Protect sensitive information in real environments

- Minimize what appears in notifications, lock screens, smartwatch previews,
  shared-device screens, printouts, exports and browser history.
- Let people choose discreet labels and preview levels.
- Be explicit about local-only, synced, shared and backed-up data.
- Design account recovery so it does not expose help-seeking, diagnosis,
  medication, care arrangements or safety planning.
- Consider coercion by partners, relatives, caregivers, institutions or anyone
  who may control the device.

### 8. Support care without erasing the person

Caregivers can be essential, but proxy access is not a licence to surveil or
replace the person. Use separate logins, granular permissions, clear record
identity, attributed actions, visible revocation and the least access needed.
Never place clinical judgement on an untrained supporter. Where lawful and
safe, the person receiving care should know who can see or do what.

### 9. Design emotionally safe engagement

- Do not use shame streaks, panic countdowns, manipulative urgency or guilt-based
  re-engagement in health-adjacent contexts.
- Make waiting, uncertainty, absence and mistakes survivable.
- Avoid forced disclosure and repeated retelling of traumatic experiences.
- Offer control over sensitive reminders, resurfaced memories, imagery and topics.
- Crisis support must be jurisdiction-aware and honest about what the product can and cannot do.

### 10. Keep clinical boundaries explicit

If content or behaviour could affect medication, triage, diagnosis, treatment,
risk, benefits eligibility or safety, treat it as high consequence. Use qualified
clinical review, evidence records, correction workflows and legal/privacy review.
Do not let an agent, wearable, score or animation imply detection or certainty
that the evidence does not support.

## Barrier-response map

Use barriers and consequences rather than diagnosis-to-feature stereotypes.
This table is a prompt for design review, not a claim that everyone with a
condition has the same needs.

| Context that may be present | Common interaction barriers | Useful responses to consider |
| --- | --- | --- |
| Low vision, eye disease, ageing vision | Small text, glare, poor contrast, spatial separation, magnification loss | Independent display controls, reflow, point-of-regard preservation, close grouping, non-colour cues |
| Blindness or screen-reader use | Visual-only structure, unlabeled controls, dynamic changes, charts | Semantics, accessible names, text alternatives, managed focus, complete non-visual flow |
| Deafness or hearing loss | Audio-only alerts, voice-only contact, uncaptioned media | Captions, transcripts, visual/haptic alerts, text or sign-language routes |
| Speech or communication disability | Required voice input, phone-only support, rushed response | Typed/asynchronous alternatives, extra time, stored phrases, respectful correction |
| Aphasia, dementia, acquired brain injury | Dense language, memory burden, inconsistent navigation, timeouts | Simple language, familiar patterns, visible context, paced interaction, supported completion |
| Arthritis, tremor, Parkinson's, cerebral palsy, ALS, muscular dystrophy, paralysis | Small targets, precision gestures, repeated movement, drag, chords | Large forgiving controls, keyboard/switch/speech alternatives, stable layout, undo, low-effort input |
| ME/CFS, long COVID, cancer treatment, kidney disease, autoimmune illness | Fatigue, brain fog, treatment side effects, unpredictable interruption | Short critical paths, drafts, low-energy mode, asynchronous updates, no punitive engagement loops |
| Fibromyalgia and chronic pain | Repetitive motion, sustained posture, dense interaction, flare days | Minimal effort, pause/resume, adaptable input, low-stimulation mode, respectful tone |
| Migraine, epilepsy, vestibular disorders | Flashing, flicker, glare, parallax, motion, stripes, autoplay | No unsafe flashes, static alternatives, reduced motion, glare-aware themes, user controls |
| ADHD, autism, dyslexia, learning disability | Distraction, ambiguous language, dense text, unpredictable interaction | Clear hierarchy, literal language, consistent patterns, quiet mode, readable content, flexible completion |
| Anxiety, depression, PTSD, bipolar disorder, psychosis | Pressure, manipulation, shame, triggering content, crisis risk | Predictability, control, non-shaming feedback, content choices, privacy, crisis-aware boundaries |
| Diabetes, cardiovascular, respiratory, gastrointestinal, liver or kidney disease | Time-critical data, fatigue, uncertain units, interrupted treatment contexts | Freshness/provenance, plain units, low-effort recovery, discreet alerts, clinically reviewed meaning |
| HIV and stigmatised conditions | Exposure, discrimination, unsafe notification or imagery | Privacy by default, discreet labels, granular sharing, anti-stigma content review |
| Palliative and end-of-life care | Low energy, grief, delegation, high administrative burden | Minimal friction, dignity, direct gentle language, supported control, specialist human review |

## Condition-specific opportunities

The repository's `IMPROVEMENT_CATALOG.md` contains 240 condition-context ideas
(entries 281-520) spanning sensory, motor, cognitive, neurological,
mental-health, chronic, autoimmune, metabolic, cardiovascular, respiratory,
kidney, gastrointestinal, infectious, skin, cancer and palliative contexts.
Use those ideas as prompts. Do not implement them as blanket assumptions:
people with the same diagnosis can need opposite accommodations.

## Interaction patterns worth adding to a product

1. **Save and resume banner:** truthful storage location, last saved time and privacy note.
2. **Low-energy preset:** fewer steps, quiet visuals, reduced repeated input; user-controlled.
3. **Low-stimulation preset:** dimmer surfaces, reduced art and motion, no autoplay; user-controlled.
4. **Step memory panel:** the current task, important prior answers and what happens next.
5. **Resilient timeout:** extends where possible, saves input first and explains consequences.
6. **Sensitive notification settings:** preview examples showing exactly what others may see.
7. **Proxy-access switcher:** active person, acting person, permission scope and visible revocation.
8. **Freshness label:** measured at, received at, updated at, completeness and source.
9. **Preparation checklist:** what to gather, accessibility needs, support options and offline copy.
10. **Outcome receipt:** verified result, reference, next action, correction route and print/save option.

## Verification routine

Do this in addition to `accessibility.md`, not instead of it.

1. **Interrupted completion:** start the task, stop halfway, reload or return later; verify context and data survive.
2. **Low-energy pass:** count decisions, fields, screens, scrolls, repeated entries and memory dependencies.
3. **Low-stimulation pass:** enable reduced motion, dark/dim mode and quiet mode; check glare, flicker and visual noise.
4. **Motor pass:** use keyboard only, then inaccurate pointer input; inspect target spacing and destructive adjacency.
5. **Cognitive pass:** follow only what is visible on the current screen; do not rely on memory or outside instructions.
6. **Privacy pass:** inspect lock-screen text, notification previews, print/export, browser history and shared-device state.
7. **Proxy pass:** verify identity, scope, attribution, revocation and safety for both parties.
8. **Emotional pass:** read all failure, urgent, success and re-engagement copy aloud in a stressful context.
9. **Data pass:** confirm units, timestamps, provenance, uncertainty and correction behaviour.
10. **Human evidence:** involve people with relevant lived experience under accessible, compensated, trauma-informed conditions. Simulations are not substitutes.

## Stop-ship red flags

- Flashing or strobing content that may trigger seizures.
- Loss of health, legal, benefit, financial or care-related input after interruption.
- Diagnosis, medication or triage claims without appropriate evidence and review.
- Sensitive health content exposed in notifications, demos, screenshots or shared devices.
- Caregiver access that hides surveillance, removes user control or cannot be revoked.
- Cognitive-test-only authentication or CAPTCHA blocking essential services.
- Countdown pressure, shame streaks or manipulative urgency in health-adjacent journeys.
- A mental-health or crisis feature pretending to monitor, diagnose or provide emergency care when it does not.
- An accessibility preference that requires disclosure of a diagnosis.
- Automated approval of health copy, imagery or lived-experience review by an agent.

## Evidence sources

Use these as starting points and check current versions:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and understanding documents.
- [W3C COGA: Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/).
- [W3C Accessibility Requirements for People with Low Vision](https://w3c.github.io/low-vision-a11y-tf/requirements).
- [W3C physical disability barriers](https://www.w3.org/WAI/people-use-web/abilities-barriers/physical/).
- [NHS standard for creating health content](https://service-manual.nhs.uk/content/standard-for-creating-health-content).
- [NHS service standard point 5: make sure everyone can use the service](https://service-manual.nhs.uk/standards-and-technology/service-standard-points/5-make-sure-everyone-can-use-the-service).
- [WHO health literacy fact sheet](https://www.who.int/news-room/fact-sheets/detail/health-literacy).
- [Microsoft Inclusive Design](https://inclusive.microsoft.design/) and the persona spectrum.
- [Trauma-informed computing](https://dl.acm.org/doi/fullHtml/10.1145/3491102.3517475).
- [FDA human factors and medical device guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/applying-human-factors-and-usability-engineering-medical-devices).

The existence of evidence does not make a pattern universally correct. Use it
to ask better questions, then verify with the people and context your product
actually serves.
