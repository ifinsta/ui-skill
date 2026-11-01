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
| idle | slow head sway, blinks, eyes and head follow the pointer | Ready | — |
| listening | leans in, tints to accent, the surface shivers with your voice by frequency band | red dot + Listening | — |
| thinking | looks up and aside, a band of light sweeps down the face | blue dot + Thinking | — (keep it under 1.5 s or say "One moment") |
| speaking | the jaw moves with each syllable and word | accent dot + Speaking | the reply, captioned word by word |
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

## The portrait

A realistic head (no neck or body) rendered as a fine, modern point cloud: about
9,000 visible dots spread evenly over the surface, with no engraving rows. The
silhouette and chin dissolve into scattered points, a few motes float around
it, and every dot breathes slightly so it feels alive. Dots carry meaning
only through motion and tone; the state is always also in words.

- **Sculpture**: an ellipsoid head shaped by Gaussian bumps in yaw/pitch space:
  brow ridge, eye sockets and eyeballs, a broad nose with alar wings, full
  lips on a slightly smiling mouth line, cheekbones, nasolabial folds, chin,
  ears; a jaw that tapers to the chin and a rounded skull.
- **Likeness**: close-cropped hair as a slightly denser, darker region with a
  natural hairline, eyebrows, almond eyes with iris, pupil and lids, nostrils
  and lip tone. Proportions were taken from a reference photo; the photo itself
  is not shipped.
- **Light**: a soft key light from the upper left, ambient fill and a small
  specular highlight, rotated with the head every frame. In light themes shadow
  darkens and grows the dot; in dark themes light does.
- **Mouth rig**: two values, *open* (the jaw drops along a hinge that follows
  the lips, then runs flat to the cheeks) and *wide* (the vowel shape, from a
  round "oo" to a wide "ee"). Between the parted lips a recessed sheet of dots
  forms the mouth cavity, with a hint of upper teeth when wide open.
  - **While you dictate or talk**, the mouth mirrors you: *open* follows your
    loudness, *wide* follows the balance of high to low frequencies, and each
    recognised word adds a small pulse.
  - **Typed dictation** mouths the inserted words, one pulse per word.
  - **While the assistant speaks**, the mouth lip-syncs a syllable envelope
    plus a pulse on each spoken word boundary.
- **Life**: blinks every 2.5 to 6 s; eyes and head follow the pointer; a slow
  idle sway; drag to turn the head; tap the face to talk. While listening it
  leans in and tints to the accent; while thinking it looks up and aside as a
  band of light sweeps down.
- **Theme**: ink and accent colours read from tokens, re-read on theme and
  brand changes.
- **Power**: back-facing dots are rejected before any other work; round dots
  are batched into 14 tone buckets (14 fills a frame); renders only while
  visible; DPR capped at 2.
- **Reduced motion**: no sway, breathing, motes or blinking; the mouth moves at
  35% amplitude; the state is still clear from tint, ring and words.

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
