# Emotional design in action

Emotional design is **not** colour psychology theatre. It is the responsible
choice of information, control, language, affordances, pacing and visual
expression to fit human circumstances.

## Risk-aware design

| Surface / risk | Emotional objective | Essential behaviour | Avoid |
| --- | --- | --- | --- |
| Checkout / high | Confidence without false assurance | Exact parties, amount, pending status, duplicate-charge safety | "Payment failed" before final status |
| Identity / high | Dignity and control | Clear permissions, retries, account recovery, device safety | Shaming a user for an error |
| Console / high | Clarity under pressure | Stable tables, audit trail, reversibility, succinct errors | Distracting celebration |
| Agent / high | Predictable supervision | Trace, approvals, uncertainty, stop control | Agent pretending to be autonomous authority |
| Learning / medium | Curiosity and competence | Accessible pacing, contextual feedback, meaningful progress | Fake gamified success |
| Marketing / medium | Relevance and belonging | True outcomes, respectful imagery, transparent costs | Fabricated social proof |
| Editorial print / medium | Connection and credibility | Truthful narrative, photographs with context, readable captions | Stock imagery as evidence |
| CLI / medium | Calm control | Clear status, actionable errors, help and escape | Ambiguous coloured symbols |

## Emotional sequence

Define the beginning, middle and end of an actual task, then answer:

- **Before:** What does the person know, need, fear or assume?
- **During:** Is the system transparent about delay and uncertainty? Does
  it allow interruptions or corrections?
- **After:** Can they name what changed, where their data went, and
  what happens next?

Make error states, payment pending, permission refusal, timeout, offline
and recovery explicit parts of the design, not incidental edge cases.
Avoid false empathy ("we know exactly how you feel"), blame ("you did this
wrong"), urgency that manipulates, shame, infantilising language and
celebration that is disproportionate to the task.

## Example: an uncertain payment

Bad: "Transaction failed. Error 500. Contact administrator."

Better, **only when backend status is unknown**:
"We couldn't confirm whether your payment went through. Check its status
before trying again so you don't pay twice."
Actions: "Check payment status", "Get help".
If the backend confirms failure with no debit, say that accurately.
Never claim no money moved without the transaction evidence.

## A review cannot be reduced to a score

Record why a design is understandable, dignified and suited to its context.
Use the six-dimensional `human/review-rubric.md` with an accountable
human reviewer. Numerical ratings aid prioritisation and must not be
presented as objective measures of real user emotion. Real usability
observations carry more weight than a model's aesthetic opinion.
