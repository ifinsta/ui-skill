# Human experience is a required design contract

This directory implements the foundational human-experience discipline in
`../references/human-experience.md`. It is not another CSS appearance or
a requirement to display faces on every screen.

## For every new design

1. Copy `templates/brief.json` and replace **every** illustrative value.
2. Write the human's actual job, real-world context, emotional risks,
   variable physical/sensory/cognitive capacity, privacy sensitivity and
   intended outcome before starting visual composition.
3. Decide if the design needs human photography; record the reason.
   Meaningful people imagery requires provenance and an appropriate
   rights/consent decision. Never invent a testimonial.
4. Design the first action, waiting, partial, error, recovery, success and exit.
   Mark known/unknown outcomes honestly.
5. Record evidence (visual proof, tests, references, real user research only
   if genuinely performed). An agent critique is not a human sign-off.
6. Request an actual human review against `review-rubric.md`.
7. Run the structural gate and fix failures before release.

## Worked human-first patterns

Read `examples/practical-patterns.md` for case studies covering uncertain
payments, learner feedback, ISP incidents, agent approvals, human editorial
storytelling and CLI errors. These show how "human feel" changes actual
content and recovery decisions across surfaces, rather than adding
decorative people to every screen.

## How to run

```sh
# Check the repository's current design catalogue against all HTML examples:
python3 skills/ui/scripts/human_check.py --catalog skills/ui/human/designs.json --root skills/ui --check-examples

# Check another project's catalogue without requiring UI Skill's examples:
python3 skills/ui/scripts/human_check.py --catalog path/to/human-designs.json --root path/to/project

# Enforce documented human review and minimum scores before release:
python3 skills/ui/scripts/human_check.py --catalog path/to/human-designs.json --root path/to/project --release

# CI-safe machine report:
python3 skills/ui/scripts/human_check.py --catalog skills/ui/human/designs.json --root skills/ui --check-examples --json /tmp/human-report.json
```

The repository ships **working draft briefs** for its examples, not fake
approvals. `--release` is intentionally expected to fail for examples
that have not received real human review. CI runs the structural gate so
that any newly added example lacking a meaningful human context fails.
A real product release must run both structural checks and human review.

## Required brief fields

- `path`: relative path to the designed asset or page within `--root`
- `surface`: intended medium (web, mobile, print, system, voice, terminal, ...)
- `audience`: who, job, concrete constraints including access needs or variable capacity
- `situation`: physical/social context, stakes, initial uncertainty
- `intent`: primary action, intended emotion and emotion to avoid
- `content`: first-use explanation, waiting, failure/recovery and success plan
- `visual`: presence type, why, image asset provenance
- `trust`: claims, privacy/consent (including health or sensitive-data exposure), uncertain-state treatment
- `health_inclusive` (optional but expected for health-adjacent or
  variable-capacity work): variable capacity, interaction cost, interruption
  recovery, independent and supported completion, sensitive exposure and consequences
- `evidence`: proof links and truthful research/testing status
- `review`: unreviewed/agent-reviewed/human-approved with accountable details

The checker validates structure, provenance, coverage, optional
health-inclusive fields, release evidence and revision-bound artifact hashes.
Because a style guide can never prove empathy by itself, validation reports
explicitly distinguish `structure_valid` from `human_approved`
and `release_valid`. In release mode, an otherwise complete brief can remain
`structure_valid=true` while `release_valid=false` because review is pending.

**Do not store personal releases, sensitive interview details or private
user records in a public source tree.** Store opaque internal evidence
references; approve only when those sources have been independently checked.

## Revision-bound approval

For release, `review.artifacts` must map the reviewed design path and every relevant local stylesheet, image, script or exported proof to its lowercase SHA-256. Compute each hash from the exact reviewed bytes (for example, `sha256sum path/to/file`). Any listed file change invalidates release approval. A reviewer must confirm the dependency list is complete; the gate does not discover every dependency or authenticate reviewers. Pending briefs need no hashes. A structural-only run never certifies release.
