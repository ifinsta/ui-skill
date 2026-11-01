# Agentic platforms: designing for software that acts

An agent doesn't answer a question; it **does work** for minutes or hours:
it reads, calls tools, changes files, spends money, sends messages. A chat
transcript with a spinner hides all of that. People need to know what the
agent is doing, why, what it will do next, and how to stop it, and they
need to decide before anything that can't be taken back.

The reference implementation is `examples/agent.html` with
`examples/js/agent.js` and the `c-agent` family in
`assets/css/components/agent.css`.

## The model: a run, not a conversation

| Object | What it is | Where it shows |
|---|---|---|
| **Run** | One goal given to one agent, with a state, an owner, a start, a cost | The run list, the run's head |
| **Plan** | The agent's ordered steps for that goal; it can change | A checklist at the top of the run |
| **Step event** | Something that happened: a thought, a tool call, an edit, a message, an error | The activity stream |
| **Gate** | A pause where a person decides before the agent acts | An approval card in the stream, the run's state, the tab title |
| **Steer** | A note from a person while the run is going | A message in the stream, acknowledged by the agent |
| **Context** | Sources, permissions, limits, memory | The side pane |

Design the run screen around these, in this order: **state, plan, activity,
decision**. The chat box is one control on the run, not the page.

## Run states

Every state is shown in words (`c-status`), not only by colour or motion,
and in four places at once: the run's head, its row in the run list, the tab
title when it needs someone, and a `role="status"` announcement.

| State | Status | Plan | Controls |
|---|---|---|---|
| Ready | neutral "Ready" | all pending | Start |
| Running | blue "Running" with a live dot | one step spinning, `aria-current="step"` | Pause, Stop |
| Needs you | amber "Needs you" | the step waiting, highlighted | Stop (pause has no meaning while it waits) |
| Paused | neutral "Paused" | the step stays active | Resume, Stop |
| Stopped | red "Stopped" | the step marked stopped | Run again |
| Done | green "Done" | all done or skipped, each with its time | Run again |
| Failed | red "Failed" | the failed step with the reason in the stream | Retry step, Run again |

**Time counts only while the agent works.** Waiting for a person is not the
agent's time; don't let a slow approver burn the run's time limit.

## The rules

1. **Reads are free; actions wait.** Reading data, searching, drafting run
   without asking. Anything that **writes, spends, sends outside, deletes or
   can't be undone** stops at a gate. The permissions pane says which is which
   in plain words: Allowed, Asks each time, Never.
2. **A gate shows exactly what will happen**: the action as a sentence
   ("Refund the second charge on each affected invoice to the card it came
   from"), the consequences ("can't be undone; customers see them in 5 to 10
   days"), the key numbers (how many, how much, the largest, where it goes) and
   a preview of the real payload (rows, the email, a diff). Never "Approve tool
   call `refunds.create`?".
3. **Offer the smaller step.** Next to "Approve 214 refunds": "Try 5 first".
   Next to "Send 214 emails": "Send me a test first". A rejection is a normal
   path: the agent replans and says what it will do instead.
4. **An approval is scoped and recorded.** "Approving allows exactly these
   refunds, once. Anything else asks again." After the decision the card stays
   in the stream, collapsed to who decided what and when.
5. **Stop and pause answer at once.** No confirmation for Stop: stopping is
   the safe direction. Say what stopping means ("Work already done stays done;
   nothing else will run"). Pause takes effect before the next action starts.
6. **People can steer without stopping.** A composer under the run takes
   notes, constraints and corrections; the agent acknowledges each one and says
   when it applies ("from the next step").
7. **Show the work, folded.** Each tool call is one line (what, on what, how
   long, how many) with its input and output behind a disclosure. Edits show
   a diff. Thoughts are short, muted and italic, never a wall of reasoning.
8. **Cite where facts came from.** Claims carry numbered citations
   (`c-cite`) that link to the sources pane: the query, the document and
   revision, the incident. A number without a source is a guess.
9. **Limits are visible before they bite.** Time, model cost and, when the
   agent moves money, the amount moved, each against its ceiling with a meter.
10. **Memory is visible and owned.** What the agent remembers, who told it and
    when. People can see it, correct it and delete it.
11. **Needs-you is the top of every list.** The run list groups "Needs you"
    first, the nav shows a count, the tab title says "(Needs you)", and a toast
    appears once. Never more than that: no sounds, no repeated toasts.
12. **Say who did what.** The agent's name, who asked, who approved, who
    stopped. Agents act on someone's behalf; the screen says on whose.

## Layout

```
┌ sidebar ┐┌ runs ──────┐┌ the run ─────────────────────────┐┌ context ───────┐
│ Runs (1)││ This run   ││ Agent · asked by …  [Pause][Stop]││ Sources 1 2 3  │
│ Agents  ││ ▸ Refund … ││ Goal, as one sentence             ││ May do:        │
│ Perms   ││ Running    ││ ● Needs you · 0:08 · 3 of 6 · $   ││  Allowed / Asks│
│ Memory  ││   Churn …  ││ Plan  ✓ ✓ ✓ ● ○ ○                ││ Limits ▬▬▬     │
│ Audit   ││ Earlier    ││ Activity (scrolls)                ││ Remembers      │
│         ││   Webhook ✕││   tool · message[1] · edit · GATE ││                │
│         ││            ││ [ Steer the run…        ] [Send]  ││                │
└─────────┘└────────────┘└───────────────────────────────────┘└────────────────┘
```

- **Large screens** (≥ 80rem wide, ≥ 40rem tall): the three panes fill the
  viewport and scroll inside themselves; the run's head and composer stay put.
- **Medium**: the run list moves above; run and context sit side by side.
- **Phones**: the run comes first, then context, then other runs; the page
  scrolls. A gate scrolls into view when it appears (only if the person is
  following along) and a toast says it is there.
- Density is **compact** (`data-density="compact"`): this is an operations
  tool. See `density.md`.

## The activity stream

- `role="log"` with `aria-live="off"`: streaming word by word would flood a
  screen reader. A separate `role="status"` region announces what matters:
  started, needs your approval (with the title), approved, paused, stopped,
  finished.
- **Follow, but never yank.** New events scroll into view only while the
  person is at the end; scrolling up to read stops following, scrolling back
  to the end resumes it.
- Stream text word by word with a cursor; with reduced motion, show whole
  messages. Tool calls show an indeterminate bar while they run, then the
  measured duration.
- Event kinds and their marks: thought (sparkle, muted italic), tool
  (terminal, info), edit (pen, accent, with a diff), message (sparkle,
  regular text, citations), steer (person, filled accent bubble), gate
  (shield, amber card), error (stop, red).

## Components

| Part | Class | Notes |
|---|---|---|
| Three-pane layout | `c-agent` > `__runs`, `__run`, `__context` | fills with `c-shell__content--fill` |
| Run list | `c-runlist` > `__item[aria-current]` > `__title`, `__meta`, `__state` | grouped with `__group` |
| Run | `c-run` > `__head` (`__goal`, `__title`, `__facts` > `__fact`, `__controls`), `__scroll` > `__section` + `__label`, `__composer` | |
| Plan | `c-plan` > `__step--done|active|waiting|failed|skipped` > `__mark`, `__text`, `__time` | the active step has `aria-current="step"`; every state also has a word in `__time` |
| Activity | `c-stream` > `c-step--thought|tool|edit|message|steer|gate|error` > `__mark`, `__body` > `__title`, `__text`, `__meta`, `__detail` > `__summary`, `__out` | `__cursor` while streaming |
| Gate | `c-approval` (`--approved`, `--rejected`) > `__head` > `__title`; `__what`; `dl.__facts` > `__fact` > `__key`, `__value`; `__preview`; `__actions` > buttons + `__note` | primary = the full action; secondary = the smaller step; quiet = reject |
| Diff | `c-diff` > `__line--add|del|ctx` | the sign is drawn, so it isn't colour alone |
| Citation | `a.c-cite` | `aria-label="source 2"`, links to `#src-2` |
| Limits | `c-budget` > `__row` > `__line` > `__label`, `__value` + `.c-progress` | the meter is a `progressbar` with a name |

## Writing for agents

- The goal is one sentence the person would say: "Refund customers charged
  twice by the 31 Oct billing bug, and tell them."
- Plan steps are verbs and objects: "Check the refund policy".
- Messages lead with the finding and the number: "Found 214 customers charged
  twice … USD 9,846.00 in total [1]."
- Gates are written as what will happen, not as a question about a tool.
- After a decision, the agent says what it did or will do instead, in one
  sentence.

## Beyond one run

- **Many runs**: a dense queue (`console.html` patterns) with a "Needs you"
  filter first; bulk approval only for identical, low-risk gates, and never
  for money or anything sent outside.
- **Handoffs**: when an agent hands a run to a person or another agent, the
  run list says so ("Waiting for Kofi"); the history keeps the chain.
- **Schedules**: a run started by a schedule says so in its head
  ("Started by the nightly schedule") and gates still wait for a person.
- **Replays and audits**: every run keeps its stream, decisions and sources;
  an audit view is the same stream, read-only, with filters by decision.

## Checklist

- [ ] State in words in the head, the list, the tab title and a status region.
- [ ] Every write, spend, send or delete waits at a gate that shows the real payload and numbers.
- [ ] A smaller step is offered; rejecting leads to a replan the agent explains.
- [ ] Stop and pause work at once and say what they mean.
- [ ] Steering is possible while running and is acknowledged.
- [ ] Tool calls and edits are folded, with durations, inputs, outputs and diffs.
- [ ] Facts have citations linking to sources.
- [ ] Limits and permissions are visible; memory is visible and attributed.
- [ ] The stream follows without yanking; reduced motion shows whole messages.
- [ ] Works in light, dark, dim and contrast; no horizontal scroll at 320 px.
