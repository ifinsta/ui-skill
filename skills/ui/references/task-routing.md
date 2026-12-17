# Task routing

Apply the core design rules at every scope; avoid loading unrelated surface guides.

| Scope | Use when | Evidence |
|---|---|---|
| Quick | A bounded visual fix without changed user flow | Inspect existing system, preserve context, check affected state and viewport; record brief context in change notes |
| Standard | New or changed screen, component or journey | Human brief, selected platform/profile, states, interruption/capacity considerations, targeted gates and visual/interaction evidence |
| Comprehensive | New product, design system or multi-surface redesign | Journey map, tokens, patterns, accessibility, realistic states, platform-specific verification and human feedback |
| Release | Any production release | Applicable technical gates, rendered proof, revision-bound human approval |

If the work touches health, illness, disability, caregiving, crisis,
benefits, sensitive data or high-stress completion, load
`health-inclusive-design.md` at Standard scope and above regardless of platform.

For quick work, reuse the existing human brief when available; create a brief if changing task or human context. No scope waives safety, accessibility, health-inclusive recovery, solid-colour rules or release review. Never report skipped or unavailable checks as passed. If a task asks for visual mockups, produce distinct deliverables for each requested screen. If it asks for functioning software, implement and test functionality rather than substituting screenshots.
