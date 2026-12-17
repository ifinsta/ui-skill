# Agent verification contract

Use this contract after selecting the task scope in [task routing](task-routing.md). The skill is a guide for design and implementation, not a substitute for the user's requirements or platform-specific safety.

## Start with the task

1. Inspect the existing product, identify its platform, tokens, constraints and primary user task.
2. Select a design profile. Write a brief proportional to the change. Do not invent research or approval.
3. Load only relevant surface references. Reuse existing conventions; do not impose a new design system on an established product without a reason.
4. Implement actual requested functionality or independent mockups, according to the deliverable. Include loading, empty, error, success, recovery, interruption-resume and disabled states where applicable. For health-adjacent work, verify privacy, sensitive notification behaviour and consequences of stale or missing data.
5. Render the changed work; inspect layout and interactions. Run the applicable gates against the changed deliverables, not just UI Skill's examples.

## Evidence states

| State | Meaning |
|---|---|
| PASS | The stated check executed and its criterion passed. |
| FAIL | The check ran and found a violation. |
| NOT VERIFIED | Tool, inputs, coverage or evidence were missing; do not present this as a pass. |
| NOT APPLICABLE | Explain why the check does not apply to this scope. |

For the core source gates, exit 0 means the specified check passed, 1 means a violation was found, and 2 means the input or check was not verified. Python argument errors and other unexpected nonzero exits are not passes. Individual tools may have other exit conventions; read their help. For an ad-hoc contrast check, the default minimum ratio is 4.5; specify `--minimum 3` only when appropriate for the element. A screenshot-only fallback is not a layout audit. `shots.py --fail-on-overflow` requires CDP viewport inspection, complete capture and no detected broken images or horizontal overflow. It is not a general resource, JavaScript or accessibility audit.

The static HTML and CSS rules are bounded heuristics: they do not implement all of CSS, accessible-name computation, CSP or a browser security model. Use an independent accessibility engine, manual keyboard/assistive technology review, interruption/fatigue/cognitive-load review and browser testing for real release work. The gradient gate detects common source patterns, not arbitrary generated or obfuscated code or raster content. The bundler supports plain local imports and named/anonymous layers; unsupported conditional imports fail instead of dropping their conditions. Its conservative minification prioritizes correctness over maximum compression.

## Finish with an evidence receipt

Report the exact revision or changed files, task scope, platform, design profile, visual proofs, command and result per applicable check, coverage and known limitations, and remaining human or release decisions. Bind human approvals to reviewed artifact hashes. Never manufacture a benchmark, device test, user preference, security or WCAG certification.

For quick fixes, a brief receipt in the change notes is enough. For substantial or release work, store a durable receipt with the project evidence. If a check cannot run, explain the missing dependency and do not claim readiness.
