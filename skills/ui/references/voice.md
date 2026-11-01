# Voice and conversational interfaces

A voice interface has no layout to scan and no undo button to see. People must
always know **whose turn it is, what was heard, and what happened**. The
reference implementation is `examples/assistant.html` with
`examples/js/assistant.js` and the `c-voice` component.

## The turn-taking loop

```
idle ──tap/Space──▶ listening ──silence/stop──▶ thinking ──▶ speaking ──▶ idle
  ▲                     │  (barge-in: talking stops the reply)  │
  └──── Esc / "stop" ◀──┴────────────────────────────────────────┘
```

Every state is shown three ways: the **portrait** (motion), the **state pill**
(words, `role="status"`), and the **mic button** (`aria-pressed`, label changes
between "Start listening" and "Stop listening"). Never rely on the portrait alone.

| State | Portrait | Pill | Sound/voice |
|---|---|---|---|
| idle | eye contact, saccades, varied blinks, a resting smile; eyes and head follow the pointer | Ready | — |
| listening | leans in, tints to accent, the surface shivers with your voice by frequency band | red dot + Listening | — |
| thinking | glances up and aside, brows knit slightly | blue dot + Thinking | — (keep it under 1.5 s or say "One moment") |
| speaking | viseme lip-sync in step with each spoken word, nods on stressed vowels | accent dot + Speaking | the reply, captioned word by word |
| error | at rest | amber dot + what's wrong | — |

## Rules

1. **Captions are always on.** Show what was heard (interim text faint, final
   text solid) and what the assistant says, word by word. A transcript log keeps
   the whole conversation (`role="log"`).
2. **Barge-in**: when the person starts talking, the assistant stops at once.
   `Esc` and "stop" always work.
3. **Push to talk is explicit.** Listening starts only on a clear action (mic
   button, tap the face, `Space`) and ends on silence, a second press or `Esc`.
   Never listen silently in the background. Recording shows the universal red dot.
4. **Every voice action has a non-voice path**: typed input does exactly the
   same thing; suggestion chips teach the vocabulary; the demo button shows the
   loop without a microphone.
5. **Act, then confirm in words, then show it.** "Done. I've switched to dark
   mode." plus an *Action* line in the transcript and the visible change.
   Confirm before anything destructive or irreversible.
6. **Short replies.** One or two sentences; lead with the answer; offer more
   instead of reading a list. Lists over 3 items go on screen, not into speech.
7. **Latency is design.** Respond within ~1 s. Show "thinking" immediately,
   stream the reply as it is produced, and fill longer waits with a brief "Let me
   check".
8. **Recover gracefully.** Not heard → "I didn't hear anything. Tap the
   microphone and try again." Not understood → repeat what was heard and say what
   is possible. Blocked mic → say how to allow it and offer typing.
9. **Privacy in plain words.** Say who transcribes speech (here: the browser's
   own speech service) and that nothing else leaves the device. Stop the
   microphone track the moment listening ends (the browser's recording
   indicator turns off).
10. **Spoken replies can be muted**, and the choice is remembered. Captions
    continue.

## Dictation

- Continuous recognition into an editor; interim words in the caption, final
  words in the text.
- Spoken punctuation: "comma", "period"/"full stop", "question mark",
  "exclamation mark", "colon", "new line", "new paragraph". Auto-capitalise
  sentence starts and "I".
- Editing: "scratch that" removes the last phrase. "Stop dictation" ends.
- Copy and clear buttons next to the editor; typing into the same editor works.

## The head (`examples/js/head.js`)

A realistic head rendered as a fine point cloud with WebGL2, sculpted in code:
no downloaded scans, no libraries, nothing to licence. Browsers without
WebGL2 fall back to the 2D point portrait in `assistant.js`.

### Model
- **Lofted from anatomy, not an inflated sphere.** For each height, a table
  gives the half-width, the face depth and the skull depth (classical
  proportions: eyes at half height, nose base and lip line in thirds). Cross-
  sections are flat across the face and round behind.
- **Sculpted features**: eye sockets with lids that hug real eyeballs (the lid
  crease falls out of the geometry), brow ridge, glabella, a nose built from a
  bridge profile with tip, alae, alar creases and nostrils, philtrum, lips with
  volume and a cupid's bow, mouth corners, cheekbones, cheeks, nasolabial folds,
  chin, temples. Ears are sculpted sheets with helix, antihelix, concha and lobe.
- **True openings**: the eyes and mouth are holes in the mesh. Behind them sit
  eyeballs (sclera, iris with radial texture, pupil, limbal ring, a sharp
  catchlight), upper and lower teeth, a tongue and a dark mouth cavity.
- **Likeness** from the reference photo: proportions, medium-length side-parted hair with a
  natural hairline, eyebrows, lash lines, skin and lip tone, a resting smile.
  The photo itself is not shipped.

### Hair
Medium-length hair with a side parting and natural volume. About 2,300 guide
strands are grown step by step from the scalp: each lifts off the skin at the
root (volume), is combed away from the parting (across the forehead on the
full side, down toward the ear on the other), then falls with gravity. Every
step is pushed back outside the skull, so no strand passes through the head,
and strands stop above the eyes and the jaw. Each guide leads a lock of seven
child strands that follow it with a tapering offset and a slight wave, so the
hair falls in clumps instead of as a uniform sheet. Along the parting the
scalp shows as skin. Strands are lit as fibres (Kajiya-Kay: diffuse and a
restrained sheen along the strand, so lit hair never reads as bare scalp on a
light theme). Brows are 1,100 short matte strands lying along the skin,
pointing outward.

### Entrance: gathering from dust
On load the head forms out of drifting dust over about 3 s. Every dot starts
in a wide, slowly swirling cloud and waits for a moment that grows from the
face outward, then curls in and settles on its place with an ease-out. The
dust is faint and small and gains tone and size as it lands; the mouth's
inside waits until the surface has formed, and the occlusion pass switches on
only once there is a surface to hide behind. It all runs in the vertex shader
(a hash of the vertex id gives each dot its own path), so it costs nothing
after the intro. **Reduced motion**: the head appears formed, with no
gathering.

### Eyes
About 300 eyelashes (110 upper and 40 lower per eye, 3 to 5 tapering dots
each) are bound to the lid-margin vertices, so they ride every blink: upper
lashes curl up and splay toward the outer corner, are longest in the outer
third, and swing down as the lid closes. The lid margins roll in toward the
eye instead of ending in a cut edge, a gentle fold sits above the upper lid,
the lash line is feathered and fades at the corners, and the upper lid casts
a soft shadow across the top of the eyeball.

### Rendering
- A shadow map from the key light: the nose shades the cheek, brows shade the
  eyes, lips shade the teeth. Skin gets wrap lighting (soft scatter); the far
  side recedes in tone; a closer camera gives real perspective, and the head
  rests in a slight three-quarter turn and forward tilt.
- A hidden depth pass of the mesh gives true occlusion: teeth vanish behind
  closed lips, eyes sit under the lids, the back of the head hides itself.
- About 42,000 skin dots are Poisson-disk samples spread by surface area (denser in
  hair, brows and the central face), so there are no rows, spirals or moiré.
  Each dot is bound to its triangle and follows the rig.
- One light model for every theme: a key light, fill, rim, specular and baked
  cavity occlusion. Light themes draw shadow as ink; dark themes draw light.
- Cost: about 0.6 s to build once; about 2.5 ms of JavaScript per frame.

### Rig (blendshape channels)
| Channel | Motion |
|---|---|
| jaw | rotation about the jaw hinge; the lower lip drops most at the centre, so the opening is a lens, not a box |
| press | lips meet and roll in (M, B, P) |
| funnel | lips push forward and round, corners draw in (O, U, W, CH, R) |
| stretch | corners pull out, lips thin (E, I, S) |
| tuck | lower lip rolls under the upper teeth (F, V) |
| raise | upper lip lifts |
| smile, brow | expression: resting smile, attentive brows, a knit while thinking |
| blink L/R | the upper lid slides down over the eyeball surface |
| tongue up/out | tongue tip for T, D, N, L and TH |

### Viseme lip-sync
- **Text to visemes**: letter-to-sound rules (digraphs such as th, sh, ch, ph,
  oo, ee, ou, a silent final e) map words to 13 visemes: sil, PP, FF, TH, DD,
  kk, CH, SS, RR, aa, E, I, O, U.
- **Timing**: vowels last longer than consonants, closures hold long enough to
  read, and there is a short rest between words. Neighbouring visemes blend
  (coarticulation) and each channel eases in fast and out slower.
- **The assistant speaking**: the schedule is re-anchored on every spoken word
  boundary (`speechSynthesis` `onboundary`, or the caption timer when the voice
  is muted), so the lips stay in step with the audio.
- **You dictating or talking**: each newly recognised word is mouthed as it
  arrives, gated by your microphone level, so the mouth closes the moment you
  stop. Before any words arrive, the shape is estimated from your voice's
  spectrum (bright = "s/ee", dark = "o/oo", otherwise "ah"). Typed dictation is
  mouthed word by word too.

### Life
Saccades between fixations and microsaccade tremor; blinks of varied length,
sometimes doubled, sometimes triggered by a large saccade; mostly eye contact
when idle, eyes on you while listening or speaking, a glance up and aside while
thinking; the head follows the gaze slowly, sways a little, nods on stressed
vowels and gives a small listening nod when you pause. Drag to turn the head;
tap it to talk.

**Reduced motion**: no saccades, sway or nods; lip-sync at half amplitude.
**No full-face tint**: the listening state shows in the halo, the mic ring and
words, never by turning the skin a colour.

## When speech recognition is unavailable

In most browsers speech-to-text runs on an online service. It fails with a
`network` error when the device is offline, the network blocks the service,
or the browser build has no access to it. The assistant handles this in
order:

1. **On-device first**: where the browser offers local recognition
   (`SpeechRecognition.available` / `install` with `processLocally`), use it;
   it works offline and keeps audio on the device.
2. **Retry once**: a `network` error is often transient.
3. **Hearing-only mode**: if it still fails, keep the microphone open (the
   face keeps mirroring the voice from its spectrum), say plainly why there is
   no text, and move focus to the typing field, which does everything speech
   does. Coming back online re-enables transcription.

Never leave a person with a dead microphone button and a vague error.

## Browser APIs and their limits

| Need | API | Notes |
|---|---|---|
| Audio level | `getUserMedia` + `AnalyserNode` | Needs HTTPS or localhost and permission. |
| Speech to text | `SpeechRecognition` / `webkitSpeechRecognition` | Chrome, Edge, Safari. Chrome sends audio to its speech service; say so. Firefox: not available, so offer typing. |
| Text to speech | `speechSynthesis` | Widely available; voices vary. `onboundary` drives word-by-word captions; keep a timed fallback because some voices never fire it. |

For a production assistant, swap the intent matcher for your model behind the
same states, keep the loop and the rules.

## Checklist

- [ ] State shown in words, not only by the portrait; mic button has `aria-pressed` and a changing label.
- [ ] Captions and transcript always on; typing does everything voice does.
- [ ] Barge-in, `Esc` and "stop" interrupt immediately.
- [ ] Mic is released when listening ends; privacy note visible.
- [ ] Every error says what to do next.
- [ ] Works in light, dark, dim, contrast; reduced motion keeps meaning.
