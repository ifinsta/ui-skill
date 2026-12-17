# 1,000 improvement opportunities for UI Skill

This catalog is a structured idea bank, not a commitment to implement all
one thousand items. Treat each entry as a candidate improvement to evaluate
against real user needs, product risk, evidence, maintenance cost and the
skill's existing principles. Items are numbered continuously so teams can
reference them in issues, research notes and release decisions.

The health-related items are **interface and service-design accommodations**,
not medical advice, diagnosis, treatment or a claim that a UI can cure,
detect or prevent illness. Prefer language such as "people living with",
"people experiencing" or community-preferred terms over framing people only
as suffering. Never infer a diagnosis from behaviour; design flexible
options that people control.

## Evidence base used to shape the catalog

- W3C WCAG 2.2 and the WCAG understanding documents.
- W3C COGA, *Making Content Usable for People with Cognitive and Learning Disabilities*.
- W3C Low Vision Accessibility Task Force user requirements.
- NHS service standard and standard for creating health content.
- WHO health literacy guidance.
- Microsoft Inclusive Design guidance on permanent, temporary and situational exclusion.
- Trauma-informed computing principles: safety, trust, peer support, collaboration, enablement and intersectionality.
- FDA human-factors guidance on user characteristics, environment and use error.
- Chronic-illness HCI research emphasizing fluctuating ability and the consequences of actions.

## How to use the catalog

1. Pick one user journey and one evidence-backed problem first.
2. Filter ideas by category, then choose the smallest testable improvement.
3. Do not implement condition-specific assumptions without involving people
   with lived experience and appropriate professional review.
4. Record skipped ideas and why; rejected ideas are useful design evidence.
5. When an idea becomes guidance, add a gate, example or evaluation so it
   does not fade away.

## Category map

| Ideas | Focus |
| --- | --- |
| 1-80 | Human-centred foundation, ethics, agency, research and release accountability |
| 81-160 | Accessibility foundations across semantics, input, vision, hearing, motion, forms and testing |
| 161-280 | Health-inclusive principles for fluctuating capacity, fatigue, pain, cognition, privacy and care |
| 281-520 | 40 illness and disability contexts, 6 prompts each |
| 521-600 | Cognitive, neurological and mental-health interaction patterns |
| 601-660 | Content, health literacy, language, numeracy and editorial governance |
| 661-730 | Privacy, consent, trust, caregiver/proxy access and AI boundaries |
| 731-810 | Components, patterns, examples and cross-surface assets |
| 811-910 | Verification, tooling, gates, evaluation and remediation |
| 911-1000 | Governance, adoption, community stewardship and continuous improvement |

## Suggested prioritisation

- **Priority 0 — prevent harm:** truthfulness, coercion, seizure/vestibular safety,
  destructive interruption loss, sensitive-data exposure, forced disclosure,
  inaccessible authentication and unsupported clinical claims.
- **Priority 1 — restore completion:** keyboard/screen-reader access, plain language,
  progress preservation, low-effort paths, memory reduction, flexible input/output
  and non-destructive timeouts.
- **Priority 2 — support real contexts:** use the 40 condition-context subsections
  as research prompts, then validate caregiver/proxy, shared-device, fluctuating-capacity
  and whole-service journeys with lived-experience evidence.
- **Priority 3 — make improvement repeatable:** add examples, components, checks,
  evaluations and remediation workflows so good decisions survive redesigns.
- **Priority 4 — sustain governance:** ownership, community partnership, adoption,
  compliance boundaries, education, measurement and periodic retirement of weak ideas.

## 1. Human-centred foundation and ethics (ideas 1-80)

### 1.1 Human brief fidelity (10)

1. Add a brief prompt requiring one concrete user goal, setting and consequence before visual exploration.
2. Require the brief to distinguish primary users, affected bystanders, caregivers and operators.
3. Add a field for fluctuating physical, sensory, cognitive and emotional capacity.
4. Require a statement of what the person should be able to do independently.
5. Add a prompt for what must remain possible during an interruption or symptom flare.
6. Require explicit non-goals so teams do not over-personalise or intrude.
7. Add a constraint inventory covering device, bandwidth, lighting, noise, posture and assistance.
8. Require the brief to state the cost of failure in time, money, safety, dignity or health.
9. Add an evidence-quality field separating observation, assumption, inference and stakeholder request.
10. Add a brief lint that flags demographic stereotypes substituted for contextual understanding.

### 1.2 Emotional safety and dignity (10)

11. Add examples of calm high-stakes copy that avoids false reassurance and emotional theatrics.
12. Require destructive or alarming messages to state impact before instructions.
13. Add guidance for restraint when people may be grieving, frightened, ashamed or exhausted.
14. Prohibit interface language that implies moral failure, laziness or non-compliance.
15. Add a review question asking whether the person can leave without guilt or penalty.
16. Require urgent information to be direct without using panic as a motivator.
17. Add examples of supportive language that does not pretend to know how someone feels.
18. Require celebratory patterns to be proportional and optional in serious contexts.
19. Add a trauma-informed checkpoint for safety, transparency, choice and collaboration.
20. Add red-team prompts asking how the UI could humiliate, expose or corner someone.

### 1.3 Agency, control and independence (10)

21. Add a pattern library entry for pause, resume, save draft and finish later.
22. Require critical flows to expose a safe exit that preserves progress.
23. Add guidance for undo, reversal windows and clearly labelled irreversible actions.
24. Require people to choose the pace of multi-step tasks where safety allows.
25. Add examples of user-controlled simplification rather than automatic infantilising modes.
26. Require defaults to protect autonomy while remaining easy to change.
27. Add guidance for meaningful consent separate from merely clicking through.
28. Require agentic systems to show who initiated, approved or changed each action.
29. Add patterns for delegating a task without surrendering visibility or ownership.
30. Require preference changes to be reversible, discoverable and free of dark patterns.

### 1.4 Truthfulness and earned trust (10)

31. Add a copy rule separating verified fact, current estimate, uncertainty and absence of data.
32. Require stale data to display measured time, received time and completeness when safety depends on it.
33. Add examples of honest empty states that do not imply a system checked data it never checked.
34. Require proof references for testimonials, outcomes, research claims and user counts.
35. Add a lint list for overclaiming words such as guarantee, perfect, effortless and proven.
36. Require healthcare-adjacent claims to carry evidence status and clinical review state.
37. Add guidance for displaying model confidence without presenting probability as certainty.
38. Require visual evidence to match the user population and context it claims to represent.
39. Add anti-patterns for fake scarcity, fake urgency, fake progress and fake personalization.
40. Require agents to state when they do not know rather than filling gaps with plausible content.

### 1.5 Intersectional and situational inclusion (10)

41. Add persona-spectrum exercises connecting permanent, temporary and situational exclusion.
42. Require journey maps to consider money, connectivity, language, housing and device access.
43. Add guidance for shared devices, public terminals and unsafe home environments.
44. Require consideration of people using assistive technology plus a health condition simultaneously.
45. Add examples for low digital literacy that do not become condescending.
46. Require content to work when read in a second language or translated imperfectly.
47. Add cultural-review prompts for imagery, colour symbolism, gestures and forms of address.
48. Require gender, name and relationship fields to avoid unnecessary assumptions.
49. Add service-design prompts for offline, phone, paper and in-person alternatives.
50. Require release criteria to identify who remains excluded and why.

### 1.6 Ethical research and participation (10)

51. Add recruiting guidance for people with lived experience rather than proxy-only opinions.
52. Require compensation, accessible sessions and flexible scheduling for participants.
53. Add informed-consent templates that explain recording, data use and withdrawal in plain language.
54. Prohibit extraction of sensitive stories when a narrower research question would suffice.
55. Add guidance for participants to bring a supporter or interpreter.
56. Require trauma-informed stopping rules and no pressure to disclose medical details.
57. Add a safeguard against treating one participant as representative of an entire condition.
58. Require researchers to separate direct quotes from interpretation and product preference.
59. Add a rule that accessibility experts and automated tools complement, not replace, users.
60. Require findings to include context and contradictory evidence, not only supportive quotes.

### 1.7 Consequence-aware interaction design (10)

61. Add a framework that scores actions by reversibility, blast radius and required attention.
62. Require high-consequence steps to be shorter, clearer and less densely packed.
63. Add design guidance for interruption recovery after a symptom flare or care responsibility.
64. Require session-expiry warnings to preserve data and explain consequences before logout.
65. Add patterns for resuming exactly at the last completed decision, not merely the same page.
66. Require destructive confirmations to name the object and consequence in concrete terms.
67. Add safe retry semantics for networks, payments, submissions and clinical-adjacent data.
68. Require duplicate-submission protection without trapping people in ambiguous waiting states.
69. Add guidance for designing actions whose cost includes fatigue or symptom worsening.
70. Require fallback paths when a preferred input or output modality becomes impossible.

### 1.8 Accountable release review (10)

71. Add a release question asking which human reviewer owns inclusion and emotional-safety judgement.
72. Require release notes to list accessibility debts and affected user groups explicitly.
73. Add revision-bound evidence for health-adjacent copy and clinical claims.
74. Require unresolved uncertainty to be visible rather than converted into a pass.
75. Add a stop-ship criterion for seizure-risk motion, data loss or exposure of sensitive health information.
76. Require human sign-off for language about illness, disability, risk and mortality.
77. Add a decision log template recording who accepted each inclusion trade-off.
78. Require post-release feedback channels to include non-digital options where appropriate.
79. Add an incident-review section focused on exclusion, harm and recovery.
80. Require accessibility statements to be updated when product scope or known issues change.

## 2. Accessibility foundations (ideas 81-160)

### 2.1 Semantics, structure and accessible names (10)

81. Add examples of correct landmark use across app shells, editorial pages and transactional flows.
82. Extend the gate to warn when repeated navigation landmarks lack unique accessible names.
83. Add accessible-name computation tests for icon buttons, inputs and composite widgets.
84. Require heading text to describe the task or content, not merely the visual section.
85. Add guidance for naming tabs, dialogs and menus so names make sense out of context.
86. Require status text to be associated programmatically with the object it describes.
87. Add examples of accessible descriptions for charts, diagrams and density controls.
88. Extend checks for duplicate IDs across examples and generated component fragments.
89. Add documentation on when `aria-label` harms translation or mismatches visible text.
90. Require visible labels and accessible names to match closely enough for speech-control users.

### 2.2 Keyboard, focus and input independence (10)

91. Add scripted keyboard walkthroughs for every example, including dialogs, menus and tables.
92. Extend gates to detect focus indicators smaller or lower-contrast than WCAG 2.2 recommends.
93. Add examples that prevent sticky headers and footers from obscuring focused controls.
94. Require keyboard operation for drag-and-drop, sliders, charts, cards and split panes.
95. Add roving-tabindex guidance for dense grids with an escape path to the next region.
96. Require keyboard shortcuts to be discoverable, configurable and non-conflicting.
97. Add a rule against requiring simultaneous key chords for essential operations.
98. Require focus restoration after async content changes, validation summaries and route changes.
99. Add tests for speech-control activation using visible command names.
100. Require switch-accessible interaction order with predictable grouping and minimal traversal.

### 2.3 Low vision, contrast and visual customization (10)

101. Add themes for light sensitivity that are dark or dim without sacrificing semantic contrast.
102. Document that high contrast can be painful for some users and must remain a choice.
103. Add token pairs for glare-prone sparse pages separately from dense operational pages.
104. Require user-initiated text resizing beyond 200% where the layout can support it.
105. Add tests ensuring line length, spacing and reflow remain usable when text spacing changes.
106. Require related controls and feedback to stay spatially close at high magnification.
107. Add guidance for preserving the point of regard during zoom and dynamic updates.
108. Require charts to remain readable in monochrome and color-vision-deficiency simulations.
109. Add an image-of-text audit with a plain-text replacement requirement.
110. Require user-selected colours or system forced colours to override decorative art safely.

### 2.4 Auditory access, captions and sound alternatives (10)

111. Add caption and transcript requirements to every audio or video example.
112. Require captions to identify speakers and meaningful non-speech sounds.
113. Add visual and haptic alternatives for every sound-only confirmation, warning or error.
114. Require voice interfaces to offer text input and text output without penalty.
115. Add examples of phone-free contact routes for people who cannot use voice calls.
116. Require microphone permission screens to explain what is captured, when and why.
117. Add muted-by-default media guidance with persistent user control.
118. Require caption styling to remain legible over light, dark and busy imagery.
119. Add sign-language video guidance where services target Deaf communities.
120. Require live transcription quality, latency and correction limits to be disclosed honestly.

### 2.5 Motion, seizure and vestibular safety (10)

121. Add an automated source scan for flashing frequency and saturated-red flash patterns where feasible.
122. Require all animation examples to document duration, travel, loop count and stop controls.
123. Add a vestibular review checklist covering parallax, zooming, scroll-jacking and peripheral motion.
124. Require reduced-motion mode to preserve content visibility and state meaning.
125. Add tests proving content hidden for animation still appears when animation is disabled.
126. Require no rapid flashing in any theme, video, SVG, canvas, terminal or WebGL output.
127. Add warnings for high-contrast stripes and tight repeating patterns that may trigger discomfort.
128. Require motion triggered by scrolling to be optional and reversible.
129. Add alternatives to motion-based progress communication using text and static state.
130. Require animation gates to fail risky effects rather than merely report them.

### 2.6 Forms, errors and accessible authentication (10)

131. Add examples of forms that preserve input after timeouts, offline failures and validation errors.
132. Require error summaries to link to fields and describe corrections in plain language.
133. Add examples of forgiving input formats for dates, phone numbers, names and references.
134. Require redundant-entry avoidance across multi-step flows, consistent with WCAG 2.2.
135. Add passkey, password-manager and paste-friendly authentication examples.
136. Require cognitive-test-free alternatives for CAPTCHA and verification flows.
137. Add copy patterns for explaining why information is requested before the input appears.
138. Require optional fields to be marked only when helpful and not as a dark pattern.
139. Add examples of accessible review screens before committing high-stakes data.
140. Require recovery codes and account recovery to avoid memory-only challenges.

### 2.7 Responsive, zoom, reflow and touch accessibility (10)

141. Add 320 px and 400% zoom screenshots to the standard evidence receipt.
142. Require horizontal scrolling to be contained within tables or code, never the whole page.
143. Add layout tests for long translations, large text and narrow side-by-side content.
144. Require touch targets of at least 44 px in mobile contexts even where WCAG minimum is lower.
145. Add spacing audits for destructive actions adjacent to common actions.
146. Require label-clickable checkbox and radio rows across the full control surface.
147. Add examples of one-handed mobile use with primary controls within comfortable reach.
148. Require bottom sheets and sticky footers not to cover essential content at zoom.
149. Add orientation-change and split-screen tests for app-like layouts.
150. Require responsive tables to preserve headers, relationships and row identity.

### 2.8 Assistive-technology and human testing (10)

151. Add NVDA, VoiceOver and TalkBack smoke scripts for the core examples.
152. Require screen-reader testing of dynamic state changes rather than static page structure only.
153. Add test scripts for zoom-only users, keyboard-only users and speech-control users.
154. Require manual validation of alt text quality and chart summaries.
155. Add an accessibility-tree snapshot tool for regression comparison.
156. Require bug reports to include input modality, assistive technology and user-impact severity.
157. Add examples of respectful usability tasks that do not ask participants to perform disability.
158. Require testing under fatigue, interruption and reduced connectivity, not just ideal conditions.
159. Add guidance for prioritizing accessibility defects by task consequence rather than issue count.
160. Require remediation verification by the originally affected user group when feasible.

## 3. Health-inclusive design principles (ideas 161-280)

### 3.1 Fluctuating ability and symptom variability (10)

161. Add a variability matrix covering baseline, flare, recovery and treatment side-effect states.
162. Require designs to avoid assuming a person's capacity is constant across days or hours.
163. Add examples where controls adapt only when the person chooses, not because the system diagnoses them.
164. Require high-priority tasks to remain possible with reduced vision, energy, dexterity or attention.
165. Add state examples for good day, difficult day and crisis-interrupted completion.
166. Require personalization presets that can be changed without explaining or proving a condition.
167. Add guidance for coping with temporary medication side effects such as tremor or blurred vision.
168. Require experience reviews to consider the consequence of use, not just whether use is possible.
169. Add journey variants for assisted, independent and hybrid completion.
170. Require inclusive defaults so people do not need to disclose illness to receive flexibility.

### 3.2 Energy, fatigue and pacing (10)

171. Add a low-energy mode that reduces steps, visual noise and repeated input without hiding essential functions.
172. Require critical tasks to show the shortest safe path first.
173. Add patterns for saving partial progress automatically at every meaningful step.
174. Require long forms to expose section-level completion and allow finishing in multiple sessions.
175. Add guidance for minimizing repeated typing, scrolling, scanning and decision-making.
176. Require tasks to state preparation needs before someone starts, not halfway through.
177. Add estimates of required effort in steps and types of input, without inventing exact durations.
178. Require timeouts to be avoidable, extendable or irrelevant because progress is preserved.
179. Add design examples that avoid forcing daily engagement streaks or energy-demanding gamification.
180. Require success screens to end clearly so people can stop without searching for closure.

### 3.3 Pain, comfort and physical effort (10)

181. Add layouts that reduce repeated reaching, precise pointing and long press requirements.
182. Require alternatives to drag, swipe, pinch, multi-touch and sustained pressure gestures.
183. Add click/tap clustering that avoids accidental activation when hands are painful or unsteady.
184. Require primary actions to remain reachable in left-handed, right-handed and mounted-device use.
185. Add examples of large form controls whose entire label and row are selectable.
186. Require typing minimization through sensible defaults, reuse and selectable previous answers.
187. Add guidance for allowing voice, keyboard, switch, pointer and touch input interchangeably.
188. Require confirmation actions that do not demand rapid repeated movement.
189. Add support for pausing during physically painful tasks without losing work.
190. Require ergonomic review of mobile tablets used in bed, reclined positions or clinical settings.

### 3.4 Brain fog, memory and attention variability (10)

191. Add reminders of the current task, step and previously entered facts on every step.
192. Require instructions to appear when needed rather than relying on memory from earlier screens.
193. Add examples of short critical paths with one decision per screen.
194. Require search to tolerate misspellings, partial terms and synonyms common to stressed users.
195. Add copy patterns that separate one idea per sentence and one action per instruction.
196. Require authentication and recovery not to depend on memory-heavy puzzles or transcription.
197. Add task summaries that people can copy or print for later reference.
198. Require system-generated references and next steps to remain visible after success.
199. Add gentle resume cues explaining what changed since the person last visited.
200. Require help to be consistent, contextual and available without navigating away.

### 3.5 Mental and emotional state awareness (10)

201. Add interface tones for serious situations that are calm without being cold or falsely cheerful.
202. Require fear-inducing information to be chunked, navigable and paired with actionable next steps.
203. Add guidance to avoid streaks, shame metrics or punitive language in health-adjacent products.
204. Require notification copy to be non-alarming on lock screens and shared devices.
205. Add patterns for postponing nonessential decisions without penalty.
206. Require crisis-adjacent experiences to offer human support routes without pretending to be care.
207. Add safeguards against infinite scrolling or engagement loops in vulnerable moments.
208. Require user control over sensitive imagery, reminders and potentially triggering topics.
209. Add review prompts asking how the interface behaves when someone is panicking or numb.
210. Require copy review by people familiar with the emotional context being represented.

### 3.6 Time, interruption and appointment flexibility (10)

211. Add pause-and-resume states for appointments, onboarding, forms and multi-step tasks.
212. Require booking flows to expose cancellation, respite, accessibility and support options clearly.
213. Add examples of joining instructions that can be reviewed before the day of the appointment.
214. Require reminder timing and channels to be user-configurable within safety constraints.
215. Add calendar-agnostic plain-text summaries for people who cannot use calendar invitations.
216. Require no assumption that a person can respond immediately to a call, message or alert.
217. Add asynchronous alternatives to real-time interactions where possible.
218. Require time limits to be justified, visible, extendable and never silently destructive.
219. Add recovery after a dead battery, interrupted connection or sudden caregiving responsibility.
220. Require interfaces to distinguish a missed appointment from a person choosing not to attend.

### 3.7 Sensory sensitivity and symptom-trigger avoidance (10)

221. Add low-stimulation modes for reduced brightness, motion, contrast patterning and sound.
222. Require no automatic audio, flashing, vibration or haptic feedback for routine events.
223. Add controls to suppress peripheral animation while preserving important state changes.
224. Require busy illustrations and decorative patterns to remain behind clear, quiet content surfaces.
225. Add warnings only when truly necessary; never use warnings as a substitute for safe design.
226. Require user-selectable themes that account for both low vision and photophobia.
227. Add audit steps for flicker introduced by rendering, video compression or animated loaders.
228. Require sound alerts to have visual and text equivalents without increasing sensory load.
229. Add examples of calm focus modes that hide nonessential modules by user choice.
230. Require high-contrast stripes, rapid zooms and parallax to be treated as health risks, not flair.

### 3.8 Multimodal input and output adaptation (10)

231. Add concurrent keyboard, touch, mouse, voice, switch and text paths for essential tasks.
232. Require voice interaction to display captioned text and accept typed correction.
233. Add text-to-speech-friendly reading order, headings and summaries for long health information.
234. Require speech input to handle pauses, quiet speech, accents and alternative communication devices.
235. Add symbol-supported and plain-language variants where they help comprehension.
236. Require printable equivalents of critical instructions and confirmations.
237. Add alternatives to visual-only charts using tables, summaries and downloadable data.
238. Require haptic feedback to be supplemental and configurable, never the sole signal.
239. Add examples of scanning, switch navigation and eye-tracking-compatible target spacing.
240. Require all modalities to offer equivalent outcomes without longer or punitive paths.

### 3.9 Health-task continuity and data persistence (10)

241. Add automatic drafts for symptom reports, forms, messages and appointment preparation notes.
242. Require unsent work to survive refresh, sign-out, app restart and device switching where appropriate.
243. Add explicit local-only versus cloud-synced storage explanations before data entry.
244. Require date and time handling that prevents accidental entries on the wrong day.
245. Add edit and correction patterns that preserve an audit trail when records matter.
246. Require duplicate entries to be reconciled without making the person manually compare cryptic IDs.
247. Add import/export paths that avoid locking people into one caregiver, clinic or device ecosystem.
248. Require deletion flows to explain what remains in backups, logs or shared records.
249. Add clear versioning for instructions that change over time.
250. Require interruption recovery tests for every high-effort data-entry journey.

### 3.10 Whole-service access and channel choice (10)

251. Add online, telephone, paper, text and in-person route maps where health or essential services are concerned.
252. Require digital transformation not to remove existing access channels before equivalence is proven.
253. Add guidance for people who share devices, lack broadband or cannot afford data-heavy experiences.
254. Require printable pages to preserve critical content, contact routes and next steps.
255. Add examples of accessible letters, PDFs and email summaries matching the digital journey.
256. Require staff-facing states when someone cannot complete a digital task independently.
257. Add continuity identifiers so people do not retell their story across channels unnecessarily.
258. Require channel handoff states to explain what was transferred and what must be repeated.
259. Add accessibility-needs capture that can be reused respectfully across appointments or services.
260. Require offline-first or low-data designs for health-critical workflows where connectivity is unreliable.

### 3.11 Care context and supported independence (10)

261. Add patterns for a supporter to help while keeping the person's voice and authority visible.
262. Require caregiver/proxy interfaces to show whose data is displayed and whose action is being taken.
263. Add granular permissions rather than all-or-nothing account sharing.
264. Require every delegated action to be attributed and visible to the person where safe.
265. Add examples for temporary help during a flare, surgery recovery or treatment side effects.
266. Require revocation and permission review to be understandable and fast.
267. Add guidance for young people, older adults and people whose legal capacity or support arrangements vary.
268. Require supporter interfaces to avoid placing clinical judgement on untrained caregivers.
269. Add conflict- and coercion-aware design for cases where a caregiver is not safe.
270. Require the person receiving care to control notifications and visibility whenever legally and safely possible.

### 3.12 Clinical-adjacent content safety and boundaries (10)

271. Add clear separation between general information, product guidance and professional medical advice.
272. Require health claims to cite evidence, review date, reviewer role and next review date.
273. Add clinical-review workflow guidance for symptoms, medication, risk and triage language.
274. Require uncertainty, contraindications and limitations to be visible near the main claim.
275. Add safe wording for emergencies that directs people to appropriate local help without impersonating care.
276. Require symptom-related content to avoid diagnosis or percentile ranking unless clinically validated.
277. Add anti-patterns for implying a wearable or app can detect illness without evidence.
278. Require numbers, risk and dosage-like information to use unambiguous units and formatting.
279. Add guidance for translation review of clinical meaning, not just language fluency.
280. Require legal, privacy and clinical owners to be identified before high-risk health features ship.

## 4. Empowering interfaces across illness and disability contexts (ideas 281-520)

These are 40 representative contexts, not an exhaustive list of illnesses or disabilities. Each subsection offers interface accommodations, not medical assumptions. Needs vary within every community and within one person over time; involve people with lived experience before treating these as requirements.

### 4.1 Low vision and eye disease (6)

281. Provide independent controls for text size, spacing, contrast and brightness rather than one forced accessibility theme.
282. Keep related information close together so high-magnification users do not lose context while panning.
283. Preserve the current point of regard after validation, filtering, zooming or content updates.
284. Use readable type, generous spacing and plain backgrounds for long or critical reading.
285. Make glare-sensitive dark and dim themes available without reducing control-edge visibility.
286. Test with magnification, tunnel-vision and central-field-loss scenarios rather than visual acuity alone.

### 4.2 Blindness and screen-reader use (6)

287. Ensure every workflow has a complete non-visual path with equivalent outcomes and no extra penalty.
288. Provide structured headings, landmarks and concise summaries so people can navigate without scanning visually.
289. Expose dynamic status, validation, progress and errors through well-managed live regions.
290. Describe charts, diagrams and spatial relationships in meaningful text rather than listing shapes.
291. Avoid CAPTCHAs, visual puzzles, drag gestures and image-only verification that block independent use.
292. Test complete journeys with real screen readers, including focus movement and asynchronous updates.

### 4.3 Color vision deficiency (6)

293. Never encode severity, selection, links or chart meaning through hue alone.
294. Pair colour with words, shapes, positions, patterns or icons that have accessible names.
295. Check semantic palettes under protanopia, deuteranopia, tritanopia and monochrome simulations.
296. Avoid red/green status pairings in clinical-adjacent data, financial states or safety feedback.
297. Let users choose distinguishable chart palettes without breaking brand or theme coherence.
298. Test control edges and focus markers, not just body text, under colour-vision simulations.

### 4.4 Deafness and hearing loss (6)

299. Provide accurate synchronized captions and transcripts for every meaningful audio or video experience.
300. Include speaker labels and meaningful non-speech sounds in captions and transcripts.
301. Never make telephone calls the only route to support, booking, verification or recovery.
302. Use text, visual state and optional vibration for alerts instead of sound-only cues.
303. Offer text chat, email or accessible messaging with the same service outcome as voice contact.
304. Where sign language is appropriate, involve Deaf people in production and quality review.

### 4.5 Speech and communication disabilities (6)

305. Never require speech input, voiceprint authentication or telephone communication for essential tasks.
306. Provide typed, written, symbol-supported or human-assisted alternatives with equivalent outcomes.
307. Allow extra time for composing responses and do not treat slow speech or silence as absence.
308. Let people store reusable phrases, answers or communication preferences without exposing them publicly.
309. Design voice systems to tolerate atypical speech, interruptions and alternative communication devices.
310. Avoid using voice analysis to infer emotion, illness or identity in ways people cannot control.

### 4.6 Aphasia and post-stroke language impairment (6)

311. Use short sentences, familiar words, clear headings and one idea at a time.
312. Pair meaningful icons or images with visible text labels rather than replacing words entirely.
313. Offer read-aloud support and adjustable text size for both reading and writing.
314. Let people control pacing, revisit instructions and avoid timeouts without penalty.
315. Provide multiple ways to complete a task, including supported or offline routes.
316. Co-design search, error recovery and authentication with people who have aphasia.

### 4.7 Arthritis and joint pain (6)

317. Use large, well-spaced controls whose labels and surrounding rows are selectable.
318. Avoid pinch, drag, long press and precision gestures unless a simple alternative exists.
319. Minimize repetitive typing through autocomplete, memory of safe choices and flexible formats.
320. Place frequent actions within comfortable reach and allow left- or right-hand adaptation.
321. Preserve progress so people can pause when pain or stiffness increases.
322. Test with low-force input, tremor-adjacent inaccuracy and mounted or one-handed device positions.

### 4.8 Tremor and Parkinson's disease (6)

323. Separate destructive or high-impact actions from nearby frequently used controls.
324. Use generous target spacing and forgiving activation areas to reduce accidental selection.
325. Provide confirmation or undo for actions that are easy to trigger unintentionally.
326. Avoid hover-dependent menus and narrow pointer paths that disappear during unsteady movement.
327. Support keyboard, switch, speech and external pointing devices as equivalent input methods.
328. Allow people to adjust sensitivity, timing and motion-triggered behaviour where the platform permits.

### 4.9 Multiple sclerosis (6)

329. Account for combined fatigue, vision, cognition, heat sensitivity and motor variability in test scenarios.
330. Let people switch density, input method and reading mode as symptoms fluctuate.
331. Keep high-priority actions available in a short path that requires little scrolling or memory.
332. Provide pause, resume and recovery without treating relapse-related interruption as abandonment.
333. Avoid excessive text and visually dense dashboards when fatigue or cognitive symptoms are prominent.
334. Involve people with relapsing and progressive experiences, not only one static severity profile.

### 4.10 ALS and progressive motor-neuron conditions (6)

335. Design for rapid transitions between touch, keyboard, switch, eye-tracking and speech input.
336. Keep target layouts stable so learned motor or eye-gaze patterns do not need relearning.
337. Minimize required keystrokes, pointer travel and repeated confirmations for essential actions.
338. Allow trusted supporters to configure access while preserving the person's control and visibility.
339. Do not infer reduced cognition or decision-making ability from speech or motor impairment.
340. Test communication, authentication and emergency paths with progressive loss of input reliability in mind.

### 4.11 Muscular dystrophy and progressive weakness (6)

341. Reduce sustained pressure, repeated gestures and physically expensive navigation.
342. Put primary controls in stable locations reachable with limited range of motion.
343. Support alternative input hardware, voice control and keyboard-only operation.
344. Preserve sessions and drafts so fatigue does not multiply the cost of completing a task.
345. Avoid timeouts, rapid sequences and precision manipulation for essential workflows.
346. Let people save ergonomic preferences without labeling them as medical accommodations.

### 4.12 Spinal cord injury, paralysis and limb difference (6)

347. Provide full keyboard, switch, speech, mouth-stick, head-pointer and eye-tracking compatibility.
348. Avoid interactions that require simultaneous gestures or precise two-handed operation.
349. Keep controls large enough for inaccurate input without making traversal unnecessarily long.
350. Support external-device positioning in landscape, portrait, mounted and reclined contexts.
351. Offer shortcuts and skip mechanisms that reduce repetitive traversal for switch users.
352. Test form completion, authentication and recovery using the input methods people actually rely on.

### 4.13 Cerebral palsy and coordination differences (6)

353. Design for variable involuntary movement, speech differences and fatigue without making cognitive assumptions.
354. Provide large targets, stable layouts and forgiving activation that tolerate inaccurate pointing.
355. Support keyboard, switch, speech, eye-gaze and alternative pointing devices concurrently.
356. Avoid time-limited input, hover precision, drag paths and multi-step gestures.
357. Allow people to correct recognition or typing errors without starting the task again.
358. Involve people with cerebral palsy in evaluating pacing, layout density and communication flow.

### 4.14 ME/CFS and severe fatigue (6)

359. Minimize cognitive, sensory and physical effort because interaction itself can worsen symptoms.
360. Provide concise summaries, low-stimulation modes and optional reduction of visual complexity.
361. Save every meaningful step automatically and make multi-session completion normal.
362. Avoid daily streaks, pressure mechanics or engagement loops that encourage harmful overexertion.
363. Let people receive concise asynchronous updates rather than repeatedly checking a system.
364. Test task cost and post-use consequences with people who understand post-exertional symptom exacerbation.

### 4.15 Long COVID and post-viral illness (6)

365. Support fluctuating fatigue, brain fog, breathlessness, pain and sensory intolerance in the same journey.
366. Provide text-to-speech, concise chunks and memory aids for people who cannot read long passages.
367. Make pacing tools optional and non-judgemental rather than scoring compliance.
368. Reduce screen time by foregrounding essential actions and suppressing nonessential content.
369. Preserve progress through unpredictable interruptions and symptom crashes.
370. Validate language and pacing features with people experiencing post-viral illness.

### 4.16 Fibromyalgia and chronic pain (6)

371. Reduce repetitive movement, prolonged posture demands and dense interaction sequences.
372. Allow tasks to be completed in small pieces without losing context or entered data.
373. Provide low-sensory modes for pain flare days when attention and tolerance are reduced.
374. Avoid implying pain is a motivation problem through badges, streaks or productivity pressure.
375. Make input devices, posture and hand position adaptable rather than assuming a desk setup.
376. Test both physical interaction cost and the emotional tone of health-related feedback.

### 4.17 Migraine and light sensitivity (6)

377. Provide dark, dim and low-glare themes with readable contrast rather than inverted glare.
378. Eliminate flicker, rapid brightness changes, parallax and unnecessary peripheral animation.
379. Let people reduce contrast-pattern intensity, image motion and decorative visual noise.
380. Keep critical text concise so tasks can be completed during limited symptom windows.
381. Avoid bright full-screen flashes during loading, transitions or error states.
382. Test readability and discomfort under photophobia-informed user review rather than assuming dark mode is enough.

### 4.18 Epilepsy and seizure disorders (6)

383. Never ship content that flashes more than three times per second or crosses unsafe flash thresholds.
384. Avoid saturated-red flashing, strobe effects, rapid transitions and seizure-risk video loops.
385. Treat warnings as insufficient; remove dangerous content or make exposure impossible by default.
386. Provide motion, animation and visual-pattern controls that are easy to find before content plays.
387. Ensure reduced-motion mode cannot make essential content invisible or unusable.
388. Audit videos, canvas, SVG animation, loaders and third-party embeds, not just CSS transitions.

### 4.19 Vestibular disorders and motion sensitivity (6)

389. Avoid parallax, scroll-jacking, large zooms, background motion under text and simulated camera movement.
390. Provide static alternatives for moving charts, 3D scenes, carousels and animated explanations.
391. Keep interface geometry stable during scrolling, loading and state transitions.
392. Let people hide fixed sidebars or moving visual elements that compete for attention.
393. Use short, purposeful movement only when it explains change and can be disabled.
394. Test reading comprehension and nausea risk with reduced-motion settings enabled.

### 4.20 Dementia and memory impairment (6)

395. Use familiar navigation, consistent placement and clear reminders of where the person is.
396. Avoid relying on memory of prior steps, passwords, codes or hidden instructions.
397. Present one decision at a time and keep the current task visible.
398. Provide reversible choices, gentle correction and human support without shame.
399. Let trusted supporters help through transparent permissions rather than password sharing.
400. Co-design with people living with dementia and caregivers while avoiding tokenistic substitution.

### 4.21 Acquired brain injury (6)

401. Account for combined memory, attention, fatigue, sensory, motor and emotional changes.
402. Use consistent structure, explicit steps and immediate feedback for completed actions.
403. Avoid overloading screens with competing priorities or dense text.
404. Allow practice, rehearsal and recovery from mistakes without penalty.
405. Provide multiple input and output modalities because abilities may change during recovery.
406. Involve people at different recovery stages rather than designing for a single fixed profile.

### 4.22 ADHD and executive-function differences (6)

407. Make the next step visually unambiguous and reduce nonessential competing stimuli.
408. Break long tasks into meaningful chunks while preserving an overview of progress.
409. Use reminders and saved context without turning attention differences into shame metrics.
410. Avoid autoplay, animated distractions, surprise popovers and hard-to-dismiss interruptions.
411. Support flexible ordering where safe rather than forcing one rigid process.
412. Test initiation, completion and return-after-distraction, not just momentary comprehension.

### 4.23 Autism and sensory-processing differences (6)

413. Provide predictable layouts, literal language and consistent interaction patterns.
414. Let people control sound, motion, brightness, animation and visual density independently.
415. Avoid idioms, ambiguous metaphors and social-pressure language in instructions.
416. Make changes and transitions explicit rather than surprising or unexplained.
417. Offer low-stimulation and reduced-social-pressure routes for support and communication.
418. Involve autistic people in deciding which adjustments are useful rather than treating them as edge cases.

### 4.24 Dyslexia and learning disabilities (6)

419. Use plain language, short paragraphs, meaningful headings and generous spacing.
420. Avoid dense justified text, long all-caps runs and decorative fonts for essential information.
421. Provide text-to-speech-compatible structure and alternatives to text-heavy explanations.
422. Accept spelling variation in search and do not expose mistakes in a shaming way.
423. Use visuals that reinforce meaning without replacing essential text entirely.
424. Test forms and instructions with people who have varied reading, writing and numeracy profiles.

### 4.25 Anxiety disorders (6)

425. Make consequences, next steps, waiting times and uncertainty explicit without amplifying fear.
426. Avoid countdown pressure, alarming colour, ambiguous warnings and manipulative urgency.
427. Let people review and correct information before submission and understand what happens afterward.
428. Offer predictable navigation and recovery so mistakes do not feel catastrophic.
429. Allow notification frequency, preview content and reminder channels to be controlled.
430. Test stressful states such as payment uncertainty, appointment changes and account lockout with anxiety-aware review.

### 4.26 PTSD and trauma-related conditions (6)

431. Prioritize emotional and physical safety, transparency, choice and user control throughout the journey.
432. Avoid surprise exposure to graphic imagery, loud audio, forced disclosure or shame-based language.
433. Provide content controls and clear previews for potentially difficult material.
434. Let people leave, pause or erase sensitive drafts without penalty where safety permits.
435. Do not require repeated retelling of traumatic experiences across channels or sessions.
436. Co-design with trauma survivors and apply trauma-informed review to research as well as interfaces.

### 4.27 Depression and mood disorders (6)

437. Reduce initiation friction by making the smallest useful action clear and achievable.
438. Avoid guilt, streak loss, shame-based motivation and punitive productivity framing.
439. Use concise content and low-effort paths for days when energy and concentration are limited.
440. Preserve progress and make returning after absence feel normal rather than failure.
441. Offer support routes without implying the interface can diagnose, treat or replace care.
442. Test whether alerts, empty states and feedback feel accusing, hopeless or needlessly demanding.

### 4.28 Bipolar disorder, psychosis and severe mental illness (6)

443. Provide predictable, transparent systems that do not exploit impulsivity, fear or reduced sleep.
444. Avoid manipulative spending, gambling-like rewards, urgent loops and escalating notifications.
445. Make privacy and crisis-support boundaries explicit without pretending to monitor or diagnose.
446. Offer calm low-stimulation modes and reduced notification intensity when people choose them.
447. Preserve dignity in identity, benefit, health and financial flows during periods of impairment.
448. Co-design safeguards with people with lived experience, clinicians where appropriate and legal experts.

### 4.29 Cancer treatment, chemo brain and immunosuppression (6)

449. Account for treatment-related fatigue, nausea, memory difficulty, neuropathy and fluctuating attention.
450. Use plain language, chunked information and persistent summaries for complex instructions.
451. Minimize travel-like digital effort such as repeated navigation, typing and appointment juggling.
452. Protect sensitive diagnosis and treatment information in notifications, previews and shared devices.
453. Let supporters coordinate tasks through transparent permissions rather than shared passwords.
454. Avoid inspirational clichés or imagery that invalidates fear, grief, anger or uncertainty.

### 4.30 Diabetes and metabolic conditions (6)

455. Display measurements, units, timestamps and data freshness unambiguously.
456. Avoid implying compliance or blame when readings fluctuate; context matters more than judgement.
457. Make urgent alerts distinct without creating panic or exposing sensitive data publicly.
458. Support quick low-effort logging and correction during hypoglycemia-like cognitive impairment scenarios.
459. Separate measured data, manual entries, estimates and missing data rather than blending them visually.
460. Involve people using different devices, treatment plans and access arrangements without assuming one pathway.

### 4.31 Cardiovascular disease and heart failure (6)

461. Reduce physical and cognitive effort for people experiencing fatigue, breathlessness or reduced stamina.
462. Use clear units, trends and thresholds only when clinically validated and understandable.
463. Avoid alarming red escalation for routine variation; use words and evidence-backed meaning.
464. Preserve progress and support seated, reclined, one-handed and low-energy device use.
465. Make emergency guidance local, concise and clearly separated from general wellness information.
466. Co-design monitoring and feedback with cardiology-aware users and qualified reviewers.

### 4.32 Stroke recovery and hemiparesis (6)

467. Support one-handed input, weakness, aphasia, visual-field loss, fatigue and cognitive change together.
468. Keep controls reachable on either side and layouts stable as recovery needs change.
469. Use simple language, text enlargement, read-aloud support and clear visual structure.
470. Avoid timeouts and penalties for slow completion or repeated practice.
471. Support caregivers without hiding the person's authority or progress.
472. Test real tasks with stroke survivors rather than relying on generalized disability personas.

### 4.33 Respiratory disease and limited speech or breath endurance (6)

473. Do not require long voice interactions, rushed speech or telephone-only support.
474. Provide typed and asynchronous alternatives for communication and verification.
475. Reduce physical and cognitive effort for essential tasks during breathlessness or fatigue.
476. Keep alerts calm and unambiguous because panic can worsen symptoms.
477. Account for oxygen equipment, limited hand availability and clinical environments in use contexts.
478. Test voice, reading and task-completion flows with people who experience variable breath control.

### 4.34 Kidney disease and dialysis (6)

479. Design for long treatment sessions, fatigue, restricted hand availability and interrupted attention.
480. Offer low-effort tracking and review experiences that do not demand daily perfect compliance.
481. Make fluid, diet or medication information precise, evidence-reviewed and context-specific.
482. Preserve progress across long, interrupted or clinic-based sessions.
483. Protect sensitive treatment schedules and results in notifications and shared environments.
484. Involve people receiving different dialysis modalities and transplant pathways in evaluation.

### 4.35 Inflammatory bowel disease, ostomy and urgent toilet needs (6)

485. Minimize long uninterrupted flows where urgent breaks may be necessary.
486. Save progress instantly and normalize stepping away without explanation.
487. Use respectful, non-stigmatising language for symptoms, supplies, toilets and body changes.
488. Protect sensitive location, health and supply information from lock-screen or shared-device exposure.
489. Make travel or clinic preparation information printable and available offline.
490. Co-design with people who have varied bowel, bladder and ostomy experiences.

### 4.36 Liver disease and hepatic encephalopathy-related fluctuation (6)

491. Account for fluctuating attention, memory, sleep disruption, fatigue and motor control.
492. Use simple steps, reminders of context and low-memory authentication paths.
493. Avoid irreversible high-consequence actions without review, undo or supporter involvement where appropriate.
494. Preserve drafts and allow completion across changing cognitive states.
495. Use clear warnings about medication, alcohol or diet only when clinically reviewed and non-stigmatising.
496. Involve caregivers carefully without assuming reduced capacity or removing user control.

### 4.37 HIV and stigma-sensitive chronic infection care (6)

497. Make privacy the default in notifications, app names, previews, reminders and shared-device views.
498. Avoid stigmatising imagery, language, assumptions about transmission or moralised risk framing.
499. Give granular control over what is visible to partners, caregivers, clinics and insurers.
500. Explain data retention, disclosure and anonymisation honestly in plain language.
501. Support discreet access, quick exit and safe account recovery where exposure could cause harm.
502. Involve affected communities in content, imagery, privacy and trust decisions.

### 4.38 Autoimmune inflammatory illness such as lupus or rheumatoid disease (6)

503. Account for combined pain, fatigue, brain fog, light sensitivity and unpredictable flares.
504. Let people reduce stimulation, increase target size and simplify tasks independently of one another.
505. Save partial progress and avoid strict completion windows during flare periods.
506. Avoid interpreting fluctuating engagement as non-compliance or lack of motivation.
507. Provide flexible input methods for swollen, painful or weak hands.
508. Test across flare, remission, treatment-side-effect and infection-risk contexts.

### 4.39 Skin conditions, chronic wounds and visible difference (6)

509. Use respectful imagery and language that does not sensationalise or stigmatise visible difference.
510. Protect photographs and symptom details with clear consent, access control and deletion routes.
511. Avoid requiring photos when a less invasive input would answer the same need.
512. Support painful or bandaged hands with flexible input and large controls.
513. Make image-upload guidance clear about lighting, privacy, cropping and clinical limitations.
514. Co-design representation and moderation rules with people who have lived experience.

### 4.40 Palliative, terminal and end-of-life care contexts (6)

515. Minimize effort, repeated disclosure, administrative burden and emotionally insensitive automation.
516. Use gentle, direct language that does not hide reality behind false cheerfulness.
517. Prioritize comfort, dignity, family involvement choices and control over legacy or records.
518. Make urgent-contact and escalation routes clear without impersonating clinical care.
519. Allow flexible delegation while preserving the person's authority and privacy.
520. Require specialist human review for content about dying, grief, advance planning and withdrawal of support.

## 5. Cognitive, neurological and mental-health interaction patterns (ideas 521-600)

### 5.1 Familiarity, orientation and predictability (10)

521. Add navigation examples that keep names, order and placement stable across the product.
522. Require page titles, headings and breadcrumbs to answer where the person is and why.
523. Add onboarding patterns that reveal complexity progressively without hiding essential actions.
524. Require conventional controls before inventing novel gestures or icons.
525. Add examples of icons paired with text labels whenever meaning is not universally obvious.
526. Require feature tours to be optional, dismissible and replayable rather than blocking the task.
527. Add orientation cues after sign-in, return visits, interrupted sessions and deep links.
528. Require dynamic content to update predictably without moving controls unexpectedly.
529. Add contextual confirmation when navigation will discard work or change a high-stakes state.
530. Require consistency checks across web, mobile, email, print and staff-facing channels.

### 5.2 Memory reduction and external cognition (10)

531. Add visible summaries of prior answers inside multi-step flows.
532. Require systems to reuse known information instead of asking people to re-enter it.
533. Add persistent reference numbers, deadlines and next actions on relevant screens.
534. Require support for password managers, passkeys, paste and device-native autofill.
535. Add examples of checklists that reduce the need to remember offline preparation.
536. Require search suggestions, spelling correction and recently used choices where appropriate.
537. Add copy/paste-friendly data formats for references, addresses and instructions.
538. Require authentication recovery that does not depend on exact recall of old information.
539. Add print, save and share options for instructions people need outside the interface.
540. Require reminders to be user-controlled, timely and connected to the relevant task.

### 5.3 Attention, focus and distraction management (10)

541. Add a quiet mode that hides nonessential recommendations, decoration and social pressure.
542. Require critical paths to be short and free of unrelated upsells or navigation loops.
543. Add focus-preserving inline validation that does not steal focus or interrupt typing.
544. Require notifications within the product to be queued or suppressed during sensitive tasks.
545. Add examples of readable visual hierarchy where the primary action is unmistakable.
546. Require autoplaying media and animated badges to be off or easily stopped.
547. Add task-completion summaries that help people return after distraction.
548. Require popovers and banners not to cover instructions or input fields.
549. Add focus-order reviews for dense pages with live regions and expanding sections.
550. Require progress indicators to reduce uncertainty without demanding constant monitoring.

### 5.4 Error tolerance and cognitive recovery (10)

551. Add prevention-first form design that accepts common formats and explains constraints upfront.
552. Require errors to say what happened, what was preserved and exactly how to fix it.
553. Add undo for routine destructive or state-changing actions where technically possible.
554. Require review steps for high-impact submissions, purchases and data sharing.
555. Add examples of safe correction after wrong selections, typos and accidental taps.
556. Require validation messages to appear near the field and in a linked summary when appropriate.
557. Add anti-patterns for resetting a form, losing a draft or forcing process restart after one error.
558. Require ambiguous backend failures to preserve a distinct unknown state rather than guessing.
559. Add recovery copy that uses blame-free language and gives a concrete next action.
560. Require testing of mistakes made under distraction, fatigue and motor inaccuracy.

### 5.5 Comprehension, reading and numeracy support (10)

561. Add plain-language examples for complex concepts such as risk, status, consent and cost.
562. Require important numbers to include units, meaning, direction and comparison context.
563. Add alternatives to percentages and ratios when whole-number examples communicate better.
564. Require step instructions to use simple tense, active voice and literal terms.
565. Add summaries before long documents plus detail on demand.
566. Require tables and charts to include a takeaway in plain language.
567. Add support for symbols or illustrations only when tested to aid rather than decorate.
568. Require forms to explain examples of valid answers without exposing another person's data.
569. Add glossaries and inline expansion for unavoidable technical terms.
570. Require numeracy-critical screens to be tested with people across health-literacy levels.

### 5.6 Adaptation and personalization without diagnosis (10)

571. Add independent controls for density, motion, brightness, contrast, text size and reading mode.
572. Require adaptations to be user-selected, reversible and portable across devices where appropriate.
573. Add preset bundles such as low-energy or low-stimulation while keeping individual controls visible.
574. Require no inference of disability or illness from usage patterns without explicit consent.
575. Add a preference-discovery flow that explains trade-offs in plain language.
576. Require assistive technology not to be treated as a hostile automation signal.
577. Add support for user style sheets, reader modes, platform accessibility settings and browser zoom.
578. Require adaptive layouts to preserve learned positions rather than rearranging unexpectedly.
579. Add import/export or sync of accessibility preferences with transparent privacy treatment.
580. Require personalization testing with people who rely on conflicting accommodations.

### 5.7 Mentally safe engagement mechanics (10)

581. Add a review gate for streaks, leaderboards, rewards, scarcity, social comparison and loss framing.
582. Require engagement mechanics to be optional and removable without degrading essential service.
583. Add examples of intrinsic progress feedback that does not shame inactivity.
584. Require notification systems to respect quiet hours, reduced stimulation and user-chosen frequency.
585. Add friction before spending, posting, sharing or escalating during potentially vulnerable moments.
586. Require autoplay, infinite scroll and variable reward loops to justify their necessity.
587. Add compassionate re-engagement copy that does not manufacture guilt or fear.
588. Require experiments in health-adjacent products to assess emotional harm, not only conversion.
589. Add opt-outs for memory features, anniversaries and potentially painful resurfaced content.
590. Require human review of behavioural-design patterns in products used by vulnerable people.

### 5.8 Crisis-aware boundaries and escalation (10)

591. Add jurisdiction-aware crisis-resource patterns that do not pretend to provide emergency care.
592. Require crisis copy to be concise, visible and appropriate to the user's location and channel.
593. Add safeguards against exposing crisis content or searches in shared-device previews.
594. Require escalation options to include text, chat or other non-phone routes where possible.
595. Add clear handoff language when a product cannot provide the help someone needs.
596. Require automated systems to avoid diagnoses, false empathy or claims of monitoring they do not perform.
597. Add privacy-preserving ways for users to reach a trusted person when they choose.
598. Require staff escalation guidance to prioritize safety without unnecessary data exposure.
599. Add review by mental-health and safeguarding experts for high-risk experiences.
600. Require post-crisis recovery paths that preserve dignity and do not punish help-seeking.

## 6. Content, health literacy and language (ideas 601-660)

### 6.1 Plain language and health literacy (10)

601. Add health-literacy guidance based on access, understanding, appraisal and action rather than reading score alone.
602. Require common tasks to use familiar words before technical or clinical terminology.
603. Add examples of ask-tell-ask style content that respects autonomy and checks understanding.
604. Require concise content for sick, stressed or distracted readers without becoming patronising.
605. Add a jargon inventory with approved plain-language alternatives and unavoidable-term explanations.
606. Require every instruction to start with the action the person can take.
607. Add tiered content patterns: key point, practical steps, then supporting detail.
608. Require content review for people with limited literacy, digital literacy and health literacy.
609. Add examples of explaining what is unknown, not just what is known.
610. Require readability tools to inform, not replace, comprehension testing with users.

### 6.2 Structured, actionable content (10)

611. Add content templates that state purpose, audience, action, timing, evidence and review date.
612. Require long guidance to begin with a short actionable summary.
613. Add chunked media transcripts, captions and section-level navigation.
614. Require step lists to separate preparation, action, expected result and recovery.
615. Add examples of comparing options without hidden persuasion or false balance.
616. Require links to use descriptive destination text rather than "click here".
617. Add scannable headings that answer real user questions.
618. Require contact details and next actions to survive printing, copying and offline reading.
619. Add content-pattern examples for symptoms, preparation, aftercare and uncertainty without clinical overreach.
620. Require search and navigation terms to match the words users actually use.

### 6.3 Inclusive, non-stigmatising terminology (10)

621. Add guidance for person-first and identity-first language with community-specific nuance.
622. Require terminology review with the communities described rather than relying on trend-driven euphemisms.
623. Add examples that avoid "sufferer", "victim", "normal", "abnormal", "non-compliant" and "failure".
624. Require body, mental-health and cognitive differences to be described without pity or inspiration framing.
625. Add guidance for discussing suicide, self-harm, death and trauma only when necessary and with specialist review.
626. Require imagery and copy not to equate illness with weakness, ugliness, danger or incompetence.
627. Add gender-inclusive and culturally appropriate examples for body parts, relationships and caregivers.
628. Require translation teams to understand stigma, taboo and local meaning rather than literal conversion.
629. Add moderation rules for user-generated health content that protect dignity without silencing experience.
630. Require labels for accessibility features to avoid forcing people to disclose a diagnosis.

### 6.4 Multilingual, localised and culturally responsive content (10)

631. Add layout tests for longer translations, right-to-left scripts and locale-specific punctuation.
632. Require clinical or safety translations to be reviewed by qualified bilingual subject experts.
633. Add language selection that uses the language's own name and is easy to change later.
634. Require translated content to preserve action order, caution level and uncertainty accurately.
635. Add examples of culturally relevant imagery without stereotyping or appropriating communities.
636. Require dates, times, currencies, units, names and address formats to follow locale expectations.
637. Add interpreter and supported-access routes in service journeys.
638. Require machine translation to be labelled where used and prohibited for unreviewed high-risk content.
639. Add examples of bilingual or plain-language summaries where services support multilingual communities.
640. Require community review of idioms, metaphors, humour and culturally sensitive topics.

### 6.5 Numbers, risk, units and measurement meaning (10)

641. Add examples of absolute risk in whole numbers alongside any relative-risk statement.
642. Require units, reference ranges, time zones, measurement time and data source beside health-adjacent numbers.
643. Add guidance for explaining trend direction without implying personal blame.
644. Require charts to expose missingness, estimates, smoothing and data lag.
645. Add number formatting that is locale-appropriate and resistant to decimal/unit confusion.
646. Require medication-like or dose-like information to be unambiguous and clinically governed where applicable.
647. Add comparisons that explain baseline and population without misleading precision.
648. Require rounding rules to be documented and tested for financial, clinical and measurement data.
649. Add red-team checks for numbers that could be copied into the wrong context.
650. Require charts to remain understandable in text-only and monochrome forms.

### 6.6 Editorial governance and clinical accuracy (10)

651. Add a content lifecycle covering draft, evidence review, clinical approval, publication, review and retirement.
652. Require visible last-checked and next-review dates for health information.
653. Add source citation and evidence-strength labels appropriate to the audience.
654. Require conflicts of interest, sponsorship and advertising to be disclosed.
655. Add versioning and archive rules so old clinical advice does not remain accidentally discoverable.
656. Require clinical review when interface copy could influence medication, triage, risk or care decisions.
657. Add legal and accessibility review checkpoints for consent, safeguarding and privacy language.
658. Require feedback channels for reporting unclear or clinically concerning content.
659. Add a policy for correcting mistakes and notifying affected users when necessary.
660. Require AI-generated health content to be clearly marked as draft until appropriate human review.

## 7. Privacy, consent, trust and supported access (ideas 661-730)

### 7.1 Privacy by design for sensitive health data (10)

661. Add data-minimisation prompts asking why each health-related field is necessary.
662. Require sensitive health data to be hidden by default in previews, screenshots and demos.
663. Add examples of local-only, encrypted, synced and shared storage explained in plain language.
664. Require retention, deletion, export and backup behaviour to be understandable before data entry.
665. Add audit patterns for who viewed, changed or exported sensitive information.
666. Require analytics and advertising tags to be excluded from sensitive health journeys by default.
667. Add privacy-impact-assessment prompts for new sensors, inference, sharing and AI features.
668. Require dummy data in examples to be obviously fictional and never derived from real users.
669. Add separation between identity, contact, clinical, behavioural and payment data where possible.
670. Require access-control testing for direct links, downloads, search indexing and shared files.

### 7.2 Shared-device, notification and environmental safety (10)

671. Add discreet notification options that omit diagnoses, medication names and appointment types.
672. Require lock-screen previews and smartwatch forwarding to be configurable independently.
673. Add quick-hide or privacy-screen patterns where exposure could cause harm.
674. Require account switching not to leak previous user data through caches or autofill.
675. Add guidance for public kiosks, clinic tablets, library computers and borrowed phones.
676. Require printouts and exported files to warn when they contain sensitive information.
677. Add safe-copy patterns that redact identifiers unless explicitly needed.
678. Require session timeouts to balance privacy with preservation of work and accessibility.
679. Add options to disguise sensitive app sections or labels without deceptive behaviour.
680. Require testing in noisy, public, clinical and unsafe home environments.

### 7.3 Consent, permissions and meaningful choice (10)

681. Add granular consent for data use, sharing, notifications, AI processing and caregiver access.
682. Require consent copy to state purpose, scope, duration, consequences and withdrawal route.
683. Add just-in-time permission explanations before sensors or contacts are accessed.
684. Require rejection paths to remain functional and respectful.
685. Add examples of consent receipts people can revisit and understand later.
686. Require no bundling of unrelated consent into one acceptance action.
687. Add age-, capacity- and jurisdiction-aware consent review where relevant.
688. Require renewal or reconfirmation when data use materially changes.
689. Add accessible consent formats including audio, translation and supporter-assisted review.
690. Require consent interfaces to record what version was shown without storing unnecessary detail.

### 7.4 Transparency, provenance and data freshness (10)

691. Add provenance labels separating measured, entered, imported, inferred and missing data.
692. Require timestamps for when data was captured, received, updated and last verified.
693. Add examples of stale-data warnings that explain consequence without panic.
694. Require corrections to preserve an auditable history when safety or accountability matters.
695. Add source panels linking claims, calculations and agent-generated summaries to evidence.
696. Require user-visible explanations when data is incomplete, delayed or unavailable.
697. Add clear distinction between device status, connectivity status and health status.
698. Require algorithmic inference to be labelled and reversible where possible.
699. Add explanations of units, sampling frequency and limitations near measurements.
700. Require downloaded data to include provenance and generated-time metadata.

### 7.5 Caregiver, proxy and delegated access (10)

701. Add role-based proxy patterns for viewing, messaging, booking, paying, uploading and managing settings.
702. Require each proxy to use a separate login rather than sharing credentials.
703. Add persistent indicators showing whose record is open and who is acting.
704. Require delegated actions to be visible and attributed to both parties where safe.
705. Add patient-controlled permission bundles that can be adjusted as relationships change.
706. Require clear revocation, expiry and periodic permission review.
707. Add supporter-friendly explanations without transferring clinical judgement to untrained caregivers.
708. Require dependent adults and minors to have developmentally and legally appropriate privacy boundaries.
709. Add contingency patterns for temporary delegation during surgery, flare, travel or cognitive impairment.
710. Require coercion-aware design so proxy access cannot silently become surveillance or control.

### 7.6 Coercion, abuse and safety-aware design (10)

711. Add threat-model prompts for abusive partners, family members, caregivers or institutions.
712. Require account-recovery design not to expose safety-planning or help-seeking activity.
713. Add quick exit guidance carefully, recognising it can itself endanger some users if visible.
714. Require privacy features to avoid creating suspicious gaps that invite escalation.
715. Add safe-contact preferences and codes for identity verification where appropriate.
716. Require access logs and alerts to consider whether visibility itself creates risk.
717. Add guidance for separating safety-critical local data from cloud-synced data.
718. Require no automatic sharing of location, health status or activity with proxies.
719. Add specialist review for features affecting domestic abuse, guardianship or institutional control.
720. Require support content to avoid blaming users for unsafe relationships or circumstances.

### 7.7 AI, automation and trust boundaries (10)

721. Add clear labels for AI-generated, human-written, clinically reviewed and unreviewed content.
722. Require agents in health-adjacent workflows to state limitations and defer clinical decisions to qualified people.
723. Add approval gates before sending health information, changing care-related settings or contacting others.
724. Require model outputs to carry citations or source links when factual claims are presented.
725. Add safeguards against hallucinated medication, diagnosis, triage or eligibility claims.
726. Require health-related personalisation inference to be transparent, correctable and optional.
727. Add failure modes that preserve human contact rather than trapping users in automated loops.
728. Require no anthropomorphic claim that an AI understands suffering or acts as a clinician unless legally accurate.
729. Add audit logs for prompts, source data, approvals and actions involving sensitive health information.
730. Require high-risk AI use to undergo privacy, clinical, accessibility and safeguarding review.

## 8. Components, patterns, examples and assets (ideas 731-810)

### 8.1 Tokens, themes and personalisation primitives (10)

731. Add tokens for glare-sensitive sparse pages and dense operational pages.
732. Add low-stimulation tokens controlling art opacity, motion intensity and visual density.
733. Add semantic tokens for measured, estimated, missing and stale data states.
734. Add user-controlled spacing and line-height presets that do not break component geometry.
735. Add font-variant tokens for readable numerals in health, finance and operational contexts.
736. Add accessible dim themes that avoid pure black glare while preserving text contrast.
737. Add high-contrast themes that suppress decorative art without removing focus affordances.
738. Add tokens for safe haptic/visual equivalents where platforms support them.
739. Add documented contrast tests for every semantic combination in every theme and feel.
740. Add migration guidance so personalisation is built into tokens rather than forked component styles.

### 8.2 Forms, navigation and workflow components (10)

741. Add a save-and-resume banner component with truthful storage and privacy copy.
742. Add a step-summary component that shows prior answers without exposing them unnecessarily.
743. Add a preparation checklist component for appointments, forms and complex tasks.
744. Add a contextual help panel that does not navigate away or erase input.
745. Add a low-energy form layout with fewer fields per screen and automatic draft saving.
746. Add a resilient timeout dialog that extends time and preserves data.
747. Add an accessible review-before-submit pattern with editable sections.
748. Add a recovery panel for interrupted uploads, submissions and payments.
749. Add a breadcrumb/progress hybrid that works for nonlinear and paused tasks.
750. Add mobile-safe large-target radio, checkbox and segmented-control variants.

### 8.3 Health-adjacent product patterns (10)

751. Add a medication-list pattern that prioritises exact names, doses, times and clinician-reviewed provenance without giving advice.
752. Add an appointment-card pattern with preparation, accessibility needs, location, joining method and reschedule route.
753. Add a symptom-entry pattern that clearly separates observed facts from interpretation.
754. Add a results-view pattern that handles units, reference ranges, uncertainty, missingness and clinical review.
755. Add a care-team contact pattern with channel preferences and response expectations.
756. Add a proxy-access switcher that makes the active patient and permission scope unmistakable.
757. Add a support-plan pattern for preferences, communication needs and emergency boundaries.
758. Add a discharge/aftercare checklist pattern reviewed for plain language and print.
759. Add a device-data freshness component showing measured, received and synced times.
760. Add a sensitive-notification settings component with discreet preview examples.

### 8.4 States, feedback and recovery patterns (10)

761. Add distinct examples for empty, permission-needed, unsupported-device and feature-unavailable states.
762. Add a stale-data state that explains freshness and safe next action.
763. Add examples of partial success and partial failure instead of binary outcome-only states.
764. Add a session-expiring state that saves input before authentication renewal.
765. Add a caregiver-view state explaining missing or delayed subject data.
766. Add explicit patterns for data corrected, deleted, exported or shared.
767. Add loading states that do not flash, bounce or imply false progress.
768. Add offline and low-connectivity examples for health-adjacent workflows.
769. Add non-alarming urgent states that use precise words and clear escalation routes.
770. Add outcome receipts that can be saved, printed or shared without exposing excess data.

### 8.5 Alerts, reminders and notification patterns (10)

771. Add a notification taxonomy separating urgent safety, task, informational, social and promotional messages.
772. Add user controls for channel, timing, repetition, preview detail and quiet hours.
773. Add examples of escalating alerts that reconcile after response instead of continuing to alarm.
774. Add lock-screen-safe templates for health, finance and family-sensitive events.
775. Add digest and asynchronous summary alternatives for low-energy users.
776. Require important in-app alerts to be perceivable without sound, colour or motion alone.
777. Add delivery-status transparency for reminders that may not have reached the person.
778. Add suppression rules that prevent notification piles after absence or hospitalisation.
779. Add anti-patterns for panic-inducing but non-actionable alerts.
780. Add test cases for notification behaviour during time zones, travel, offline periods and shared devices.

### 8.6 Examples, blueprints and reference implementations (10)

781. Add a health-inclusive example showing fatigue-aware forms, private notifications and supporter access.
782. Add a cognitive-accessibility example based on COGA patterns.
783. Add a low-vision example demonstrating customisable text, spacing, contrast and point-of-regard behaviour.
784. Add a motor-access example demonstrating large targets, switch order and tremor-safe spacing.
785. Add a migraine/vestibular-safe example with motion controls and low-stimulation composition.
786. Add an aphasia-friendly example using simple language, symbols, pacing and read-aloud support.
787. Add a caregiver/proxy example with granular permissions and attributed actions.
788. Add a mental-health-safe example showing non-manipulative engagement and crisis-aware boundaries.
789. Add print and offline examples for medication or appointment instructions using fictional data.
790. Add native Android examples for text scaling, TalkBack, large targets and interruption recovery.

### 8.7 Icons, art, imagery and representation (10)

791. Add icons for save-later, low-energy mode, privacy, support, caregiver and data freshness.
792. Require icons representing disability or illness to be co-reviewed for stereotype and clarity.
793. Add non-stigmatising spot illustrations for fatigue, support, privacy, recovery and uncertainty.
794. Require imagery of people with health conditions to show agency and context, not only suffering.
795. Add consent and provenance guidance for visible medical devices, scars, mobility aids and treatment contexts.
796. Require no fabricated patient photographs or invented health testimonials.
797. Add symbolic alternatives where literal medical imagery could trigger distress.
798. Require decorative art to stay calm in low-stimulation and high-contrast modes.
799. Add captions that accurately describe assistive devices and health contexts without reducing people to them.
800. Require representation across age, race, body type, disability and care relationships without tokenism.

### 8.8 Print, offline, terminal, voice and cross-surface support (10)

801. Add print templates for appointment summaries, preparation instructions and care-support information.
802. Require printed content to include source, date, contact route and revision information.
803. Add offline HTML or PDF alternatives that preserve reading order and accessibility where possible.
804. Add CLI examples that expose machine-readable and plain-language output for assistive pipelines.
805. Require terminal colour and motion conventions to respect reduced-motion and screen-reader use.
806. Add voice examples with barge-in, typed alternatives, captions and paced output.
807. Require agentic interfaces to avoid overwhelming users with unfiltered operational detail.
808. Add print proofs for sensitive-data redaction and discreet versions.
809. Require QR or short-link fallbacks when crossing print-to-digital channels.
810. Add cross-surface consistency tests so terminology and status meaning do not diverge.

## 9. Verification, tooling, gates and evaluation (ideas 811-910)

### 9.1 Semantic and static-analysis gates (10)

811. Add target-size and spacing heuristics for static HTML/CSS audits.
812. Extend checks for visible-label/accessible-name mismatch affecting speech-control users.
813. Add detection of positive tabindex, keyboard traps and missing focus restoration hints.
814. Add validation of autocomplete tokens used for common identity, payment and contact fields.
815. Add static checks for time limits, session expiry and autogenerated logout behaviour.
816. Add checks for required cognitive tests, CAPTCHA or paste-blocking attributes.
817. Add stronger duplicate-ID and broken-ARIA-reference validation across composed pages.
818. Add language-of-parts detection for obvious multilingual passages.
819. Add semantic checks for chart alternatives, table captions and meaningful SVG descriptions.
820. Add warnings for placeholder-only labels, hidden instructions and inaccessible tooltip dependence.

### 9.2 Visual rendering and environment gates (10)

821. Add screenshots at 320 px, 400% zoom and high text-spacing configurations.
822. Add glare and bright-light simulations as part of visual review evidence.
823. Add forced-colours, reduced-transparency and increased-contrast render passes.
824. Add dark, dim and low-stimulation proofs separate from standard dark mode.
825. Add long-translation and pseudolocalisation render passes.
826. Add visual regression tests for focus states, not only resting states.
827. Add mobile one-handed reach overlays for reviewing primary-control placement.
828. Add screenshots of overlays, sticky elements and bottom sheets at zoom.
829. Add print, PDF and offline document proofs alongside browser screenshots.
830. Add artifact hashing so screenshots, source and human approval belong to the same revision.

### 9.3 Interaction, input and assistive-technology test tooling (10)

831. Add scripted keyboard-path coverage reports for interactive examples.
832. Add Playwright/CDP tests for focus visibility, focus order and focus restoration.
833. Add speech-control smoke tests based on visible labels and command names.
834. Add switch-access simulation or manual scripts measuring traversal cost.
835. Add tremor/mis-tap robustness tests using controlled pointer offsets where possible.
836. Add screen-reader smoke assertions through platform accessibility APIs.
837. Add tests for concurrent input methods and mid-task input switching.
838. Add drag-and-drop keyboard-equivalent verification.
839. Add tests that captions, transcripts and audio descriptions exist and stay synchronized.
840. Add test fixtures for interruption, reload, offline, timeout and low-battery recovery.

### 9.4 Cognitive-load and plain-language analysis (10)

841. Add a lint that flags double negatives, nested instructions and unexplained jargon.
842. Add checks for required reading level while recognising readability scores are limited.
843. Add a memory-burden audit counting facts users must carry across screens.
844. Add an interruption-recovery audit for every multi-step process.
845. Add automated detection of inconsistent labels for the same action or object.
846. Add content warnings for vague outcomes such as success, error or completed without detail.
847. Add numeracy review prompts for ratios, percentages, units and trend direction.
848. Add checks for instructions separated from the control they govern.
849. Add cognitive-walkthrough scripts based on COGA objectives.
850. Add a manual rating rubric for clarity, familiarity, focus, memory, error tolerance and support.

### 9.5 Motion, seizure and sensory-risk verification (10)

851. Add a flash/flicker source scanner for CSS, SVG, canvas examples and generated media manifests.
852. Add duration, travel and loop metadata requirements for motion examples.
853. Add automated detection of parallax, scroll-jacking and large translate/scale effects.
854. Add tests proving reduced-motion modes expose all content and controls.
855. Add peripheral-motion review tags for viewport-filling animation.
856. Add visual-pattern warnings for dense high-contrast stripes and flickering lattice effects.
857. Add haptic/sound mapping checks proving no essential meaning is sensory-only.
858. Add video frame-analysis hooks where feasible for flash-frequency review.
859. Add manual vestibular review scripts for nausea, dizziness, headache and disorientation risk.
860. Add stop/pause/hide coverage as a release gate for moving content.

### 9.6 Privacy, data-safety and health-adjacent risk tests (10)

861. Add tests proving sensitive demo fields cannot be submitted or serialized.
862. Add screenshot redaction checks for names, diagnoses, medication and contact details.
863. Add notification-preview tests across lock screen, smartwatch and shared-device modes.
864. Add static scans for analytics or third-party requests in sensitive example journeys.
865. Add proxy-access tests verifying identity, scope, attribution and revocation.
866. Add stale-data tests requiring timestamps and provenance labels.
867. Add deletion/export tests with human-readable consequences.
868. Add threat-model checklists for coercion, shared devices and unsafe environments.
869. Add clinical-claim detection prompts requiring evidence metadata and human review.
870. Add emergency-language tests ensuring local limitations and support boundaries are clear.

### 9.7 Human review, evidence and approval systems (10)

871. Extend review rubrics with fatigue cost, cognitive burden, sensory safety and privacy dignity.
872. Add reviewer-role tracking for accessibility, clinical, legal, safeguarding and community expertise.
873. Add evidence requirements separating automated results, expert inspection and lived-experience testing.
874. Add contradiction fields so reviewers can record harm or discomfort even when a gate passes.
875. Add artifact hashes for copy decks, translations, media and generated assets, not only HTML/CSS.
876. Add review-expiry rules for health content, accessibility statements and rapidly changing interfaces.
877. Add structured release receipts for exclusions that remain unresolved.
878. Add templates for respectful participant debriefing and correction of interpretation.
879. Add anti-fraud guidance against synthetic reviewers or fabricated lived-experience evidence.
880. Add review sampling strategies for high-risk content libraries rather than one-off spot checks.

### 9.8 Evaluation harness and comparative studies (10)

881. Add illness-inclusive evaluation cases covering fatigue, tremor, migraine, aphasia and proxy access.
882. Add paired with-skill/without-skill tests measuring human-review scores and task completion.
883. Add critical-failure categories for seizure risk, data loss, privacy exposure and clinical misinformation.
884. Add scenario fixtures for interruption, low connectivity, stale data and fluctuating ability.
885. Add separate scores for independent completion, supported completion and emotional safety.
886. Add blind review protocols that randomise outputs and hide condition labels.
887. Add replication guidance across models, versions, platforms and time budgets.
888. Add evaluation records for accessibility tooling versus human disagreement.
889. Add public methodology documentation without fabricating benchmark results.
890. Add negative-control prompts that should not trigger health-specific design patterns.

### 9.9 CI, reporting and prioritisation (10)

891. Add machine-readable reports with PASS, FAIL, NOT VERIFIED and NOT APPLICABLE states.
892. Add severity scoring based on task consequence, affected population and workaround availability.
893. Add CI summaries that distinguish accessibility blockers from cosmetic suggestions.
894. Add flaky-test quarantine rules that do not hide accessibility regressions.
895. Add baseline diffing so existing debt is visible but new regressions fail immediately.
896. Add reports grouped by user journey rather than only by source file.
897. Add evidence expiry dates for renders, contrast calculations and manual review.
898. Add links from every failure to remediation guidance and examples.
899. Add release-dashboard sections for inclusion debt and unresolved health-risk items.
900. Add local pre-commit commands for fast iteration on changed surfaces only.

### 9.10 Remediation, regression and maintenance tooling (10)

901. Add codemods or scaffolds for save/resume, error-summary and accessible-dialog patterns.
902. Add component-level regression fixtures for every state and input modality.
903. Add mutation tests proving gates catch intentionally inaccessible markup.
904. Add fixture factories for long translations, large text, stale data and sensitive values.
905. Add remediation examples beside every gate failure message.
906. Add dependency update checks that include accessibility regressions in visual snapshots.
907. Add periodic audits for obsolete guidance, dead references and changed WCAG interpretations.
908. Add migration tooling when tokens, component names or evidence schemas change.
909. Add test-coverage maps linking guidance sections to executable checks and examples.
910. Add deprecation notices that explain user impact and migration deadlines.

## 10. Governance, adoption and long-term stewardship (ideas 911-1000)

### 10.1 Ownership, accountability and decision rights (10)

911. Add named ownership for accessibility, health content, privacy, clinical claims and visual quality.
912. Require decision records for trade-offs that affect excluded or vulnerable users.
913. Add escalation paths when an agent or team cannot resolve an accessibility defect safely.
914. Require release criteria to identify who can approve residual risk.
915. Add separation between design opinion, user evidence, clinical evidence and legal advice.
916. Require ownership of third-party components, generated assets and AI-produced content.
917. Add periodic accountable review of sensitive imagery and language.
918. Require maintainers to document when guidance is aspirational versus enforced.
919. Add incident ownership for harm caused by inaccessible or misleading interfaces.
920. Require cross-functional sign-off proportional to the risk of the surface.

### 10.2 Lived-experience partnership and community governance (10)

921. Add paid advisory structures for people with lived experience of illness and disability.
922. Require partnership goals and decision rights rather than extractive one-off consultation.
923. Add conflict-of-interest and confidentiality rules for community reviewers.
924. Require accessible asynchronous participation options for people with fluctuating capacity.
925. Add compensation guidance that recognises preparation, emotional labour and review time.
926. Require feedback loops showing contributors what changed and what did not.
927. Add recruitment routes beyond existing power users or digitally confident participants.
928. Require safeguarding and trauma-informed moderation in community spaces.
929. Add translation and interpretation support for cross-cultural participation.
930. Require community evidence to be attributed only with explicit permission.

### 10.3 Skill usability, structure and learning curve (10)

931. Add a concise quick-start decision tree for the most common project types.
932. Require each reference to state when to use it, when not to use it and what evidence to produce.
933. Add cross-links between accessibility, human experience, health inclusion and surface guides.
934. Add a glossary of terms used across design, accessibility, health and verification.
935. Require examples to be tagged by platform, profile, density, risk and user need.
936. Add a guided checklist for brownfield versus greenfield use.
937. Require the skill description to expose health-inclusive triggers clearly.
938. Add examples of good briefs, weak briefs and redacted real-world decision records.
939. Require reference lengths and duplication to be reviewed periodically.
940. Add maintainable templates that agents can copy without hidden assumptions.

### 10.4 Adoption, brownfield integration and interoperability (10)

941. Add migration paths for teams adopting the skill incrementally rather than replacing their design system.
942. Require brownfield audits to preserve existing tokens and conventions where they already work.
943. Add adapters for common component libraries without hiding accessibility defects.
944. Require integration guides for server-rendered, SPA, mobile-web and native shells.
945. Add examples of applying the skill to one high-risk journey before a broad redesign.
946. Require inventory of existing accessibility debt before imposing new visual rules.
947. Add guidance for working with clinical, legal and brand systems outside the skill.
948. Require generated output to fit project CSP, privacy and dependency constraints.
949. Add an anti-pattern guide for copying examples wholesale without adapting context.
950. Require proof that the existing product still works before visual refinement begins.

### 10.5 Licensing, compliance, safety and professional boundaries (10)

951. Add clearer disclaimers distinguishing design guidance from medical, legal and clinical advice.
952. Require jurisdiction-specific review for consent, capacity, safeguarding and health-data law.
953. Add compliance maps showing what WCAG conformance does and does not establish.
954. Require evidence licensing and attribution for external guidance incorporated into the skill.
955. Add review rules for export or reuse of health-related templates in regulated products.
956. Require contributors not to upload private health data, secrets or participant records.
957. Add intellectual-property review for icons, illustrations, fonts and sample imagery.
958. Require safety cases for health-adjacent automation proportionate to potential harm.
959. Add regulatory-watch ownership for changing accessibility and digital-health requirements.
960. Require transparency when examples are illustrative rather than validated clinical workflows.

### 10.6 Internationalisation, localisation and operational equity (10)

961. Add RTL fixtures across dense tables, forms, navigation, charts and print.
962. Require pseudolocalisation tests in CI for length expansion and character coverage.
963. Add locale-aware number, date, unit and name formatting examples.
964. Require culturally specific review of colour symbolism, gestures, imagery and humour.
965. Add guidance for low-bandwidth, low-end devices and intermittent connectivity across regions.
966. Require offline/local-first alternatives where digital access is uneven.
967. Add translated accessibility statements and support routes.
968. Require user research across languages rather than exporting one market's findings.
969. Add examples of addressing people without assuming family structure, naming order or gender.
970. Require time-zone and regional holiday awareness in scheduling and reminders.

### 10.7 Maintenance, release management and quality stewardship (10)

971. Add a regular audit cadence for references, examples, gates, dependencies and external sources.
972. Require changelog entries to describe user-facing inclusion impact, not only file changes.
973. Add semantic versioning guidance for breaking changes to tokens, scripts and evidence schemas.
974. Require deprecation periods and migration support for public consumers.
975. Add reproducible local setup instructions across Windows, macOS and Linux.
976. Require CI to test minimum and current supported Python/browser versions.
977. Add security review for generated HTML, downloadable artifacts and local tooling.
978. Require maintenance of asset provenance when examples or illustrations change.
979. Add issue templates for accessibility harm, health-content risk and evidence-quality problems.
980. Require release readiness reviews to include unresolved exclusions and verification limitations.

### 10.8 Education, critique and team capability (10)

981. Add workshops teaching exclusion mapping, fluctuating ability and consequence-aware design.
982. Require critique sessions to include accessibility and emotional-safety evidence, not taste alone.
983. Add training examples showing how wellness aesthetics can still exclude people.
984. Require engineers, writers, designers and reviewers to share a common verification vocabulary.
985. Add case studies of failures caused by timeouts, glare, shame copy, proxy misuse and motion.
986. Require onboarding materials for contributors new to accessibility or health-adjacent products.
987. Add mentoring or pairing guidance for reviewing sensitive lived-experience feedback.
988. Require facilitation guides for inclusive co-design sessions.
989. Add checklists for product managers making scope and deadline trade-offs.
990. Require postmortems to examine process causes of exclusion rather than blaming individuals.

### 10.9 Measurement, sustainability and continuous improvement (10)

991. Add outcome metrics for independent completion, supported completion, error recovery and user trust.
992. Require measurement of interaction effort, interruption recovery and cognitive burden where feasible.
993. Add qualitative feedback loops for fatigue, pain, sensory discomfort and emotional impact.
994. Require no conversion-only optimisation in health-adjacent or vulnerable-user journeys.
995. Add sustainability review of asset weight, compute cost and low-end device impact.
996. Require deprecation of metrics that incentivise overuse, dependence or disclosure.
997. Add longitudinal evaluation because accessibility and trust can decay after launch.
998. Require disaggregated analysis where appropriate without exposing small vulnerable groups.
999. Add public progress reporting that distinguishes claims, evidence and unresolved gaps.
1000. Require the next catalog revision to retire ineffective ideas rather than endlessly accumulate them.

