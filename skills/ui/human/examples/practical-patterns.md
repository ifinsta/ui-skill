# Human-centred patterns across products and publications

All cases are **illustrative design scenarios**, not actual customer research,
testimonials, telemetry or measured outcomes. Match statements to the real
application contract before shipping.

## Android payments: uncertain state

Situation: Someone initiates a merchant payment and loses connectivity.
Their question is whether money moved.

Bad: "Payment failed. Retry."

Better, only while the backend status is unknown:
"We're still checking your payment. Check the status before trying again
so you don't pay twice." Actions: "Check payment status", "Get help".

Show recipient, amount, payment reference, verified status, last checked time
and safe next actions. Never equate a timeout with failed payment.
Human feel here means calm, transparent recovery, not a smiling stock portrait.

## Academy: assignment revision

Situation: A learner receives critical peer feedback, possibly on a shared
phone, and needs to know what to improve.

Bad: "Incorrect. Try again."

Better: "Your answer covers the first criterion. The supporting example
needs one more step. Review the rubric, then submit a revision."

Make feedback specific, draft-saving reliable, revision controls accessible
and collaboration respectful. Use documentary learner photography in course
covers only with appropriate rights and permission; never invent student
testimonials or passing outcomes.

## ISP console: connection incident

Situation: An operator is diagnosing several subscriber connections during
an outage, while affected customers need service restored.

Bad: "System unhealthy."

Better, **only if telemetry confirms it**: "12 subscriber sessions lost
connectivity in the last 5 minutes. Access concentrator A responds; the
upstream link is still under investigation."

Show scope, timestamps, confidence, known causes, safe remediation and audit
history. No human portraits are needed on a dense incident console.

## AI agents: approval before consequence

Situation: A person delegated preparation but not final authority to send
money or publish customer data.

Bad: "Agent completed everything."

Better: "Draft prepared. Sending is waiting for your approval."
Show a diff, target, consequences, permission and stop controls. Do not
make a humanoid avatar imply personal authority or unearned trust.

## Editorial newsletter: real human story

Situation: A small-business owner reads a newsletter about adopting software.

Bad: Generic slogans and arranged stock-photo smiles next to decorative art.

Better: Frame a concrete question: "What happens when a new team member
cannot complete their first sale without asking for help?" Describe the
design change and its outcome **only when it has been observed**.

Photography direction: Commission documentary imagery of a person
performing a real task in a real business environment, natural light,
dignified framing, contextual details and rights/consent records. If
those are unavailable, use a strong typography-led story and a diagram.
Do not invent an interview, beneficiary, customer or case study.

## Terminal: actionable failure

Situation: An engineer uses SSH over an unreliable connection to deploy.

Bad: "Error 1729."

Better, **if engine state proves it**: "Deployment was not started:
configuration validation failed. No changes were applied. Run
`deploy validate --explain` to review the errors."

Keep status, exit codes, recoverability and the next command explicit.
No colour or animation should be necessary to understand the result.

## Source and release checklist

Before a human photo appears, verify story relevance, license, usage scope,
appropriate subject consent/release, dignified context, descriptive text,
and correct crops for print/mobile. The catalogue stores *references* to
source proof, never private identity documents. If authenticity is unknown,
omit the photo rather than imply it is a real person's story.
