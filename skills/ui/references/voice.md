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

Every state is shown three ways: the **orb** (motion), the **state pill**
(words, `role="status"`), and the **mic button** (`aria-pressed`, label changes
between "Start listening" and "Stop listening"). Never rely on the orb alone.

| State | Orb | Pill | Sound/voice |
|---|---|---|---|
| idle | slow rotation, breathing | Ready | — |
| listening | tints to accent, ripples by frequency band with your voice | red dot + Listening | — |
| thinking | swirl and twinkle | blue dot + Thinking | — (keep it under 1.5 s or say "One moment") |
| speaking | pulses with each word | accent dot + Speaking | the reply, captioned word by word |
| error | still | amber dot + what's wrong | — |

## Rules

1. **Captions are always on.** Show what was heard (interim text faint, final
   text solid) and what the assistant says, word by word. A transcript log keeps
   the whole conversation (`role="log"`).
2. **Barge-in**: when the person starts talking, the assistant stops at once.
   `Esc` and "stop" always work.
3. **Push to talk is explicit.** Listening starts only on a clear action (mic
   button, tap the orb, `Space`) and ends on silence, a second press or `Esc`.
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

## The orb

A dotted globe (Fibonacci sphere, ~3600 points, procedural land) on a 2D canvas,
round dots batched into alpha buckets (about 20 fills per frame). Dots carry
meaning only through motion and tint; the state is always also in words.

- **Listening**: displacement per latitude band follows 8 log-spaced frequency
  bands from an `AnalyserNode` (80 Hz to 4.2 kHz), so low and high voices ripple
  different parts of the globe. The mic ring scales with `--voice-level`.
- **Speaking**: a syllable-rate envelope (~5 Hz) plus a pulse on every spoken
  word boundary.
- **Thinking**: a fast latitudinal swirl with twinkle.
- **Theme**: ink, faint and accent colours read from tokens, re-read on theme
  and brand changes.
- **Power**: renders only while visible; sleeps when idle under reduced motion;
  DPR capped at 2.
- **Reduced motion**: no rotation, displacement at 30%, state still clear from
  tint, ring and words.
- **Direct manipulation**: drag to turn it; a tap toggles listening.

## Browser APIs and their limits

| Need | API | Notes |
|---|---|---|
| Audio level | `getUserMedia` + `AnalyserNode` | Needs HTTPS or localhost and permission. |
| Speech to text | `SpeechRecognition` / `webkitSpeechRecognition` | Chrome, Edge, Safari. Chrome sends audio to its speech service; say so. Firefox: not available, so offer typing. |
| Text to speech | `speechSynthesis` | Widely available; voices vary. `onboundary` drives word-by-word captions; keep a timed fallback because some voices never fire it. |

For a production assistant, swap the intent matcher for your model behind the
same states, keep the loop and the rules.

## Checklist

- [ ] State shown in words, not only by the orb; mic button has `aria-pressed` and a changing label.
- [ ] Captions and transcript always on; typing does everything voice does.
- [ ] Barge-in, `Esc` and "stop" interrupt immediately.
- [ ] Mic is released when listening ends; privacy note visible.
- [ ] Every error says what to do next.
- [ ] Works in light, dark, dim, contrast; reduced motion keeps meaning.
