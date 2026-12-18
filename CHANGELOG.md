# Changelog

This file records user-facing changes from the public-release preparation onward. Earlier development history remains in Git. Versions in plugin metadata are not evidence of a published release.

## Unreleased

- Distinctiveness: new `references/distinctiveness.md` (signature move, logo-cover test, looks, solid-colour composition) and a distinctiveness gate in `review.md`. New `data-look` axis (`editorial`, `poster`) for display type and corners only, `c-display`, `c-band--brand` / `c-band--ink`, `c-figures`, `c-geo`, `c-masthead--type`, and a one-time `c-arrive` load-in. Four distinctiveness evaluation cases. Landing example rebuilt around these; the invented logo marquee, "New" pill and testimonial are removed.
- Phone sidebar is now an off-canvas drawer by default (`c-shell__bar`, `c-sidebar__close`, `c-shell__scrim`, `data-ui="nav-open"`), replacing the scrolling tab strip. Works without script via `:target`; `ui.js` adds focus management, inert background, Escape and resize handling. Applied to the dashboard, console and agent examples.
- Added `components/shell.css`: branded sidebar head with collapse control, pinned and roomy sidebar modifiers, mono account role, top bar with breadcrumb, command button and status, page-head identity and provenance rows, and the data note. Applied to `examples/dashboard.html`; the "no top bar" rule now applies to simple apps only.
- Added a 1,000-item improvement catalog with illness- and disability-inclusive design opportunities across fluctuating capacity, privacy, caregiver support, tooling and governance.
- Added a health-inclusive design reference, care-day example, evaluation case and brief/routing guidance for interruption recovery, low-effort interaction, sensitive-data privacy and supported access; human briefs can now carry a validated `health_inclusive` extension.
- Improved example fidelity and privacy: scoped list/header icons, matched static progress fills to their announced values, and made the illustrative health note read-only and unsubmitted.
- Hardened known false-pass cases in HTML names and external-resource checks, CSS layer inspection, gradient and screenshot auditing.
- Preserved strings, local URL suffixes and repeated layered imports in the bundler; unsupported conditional imports fail closed. Ad-hoc contrast checks now enforce an explicit minimum.
- Corrected agent activity-list semantics and added an agent verification/evidence contract and adversarial regression tests.

- Added Apache-2.0 licensing, notices, community contribution and security documentation.
- Documented asset provenance, public-release gates and limitations of automated verification.
- Made sign-in and payment specimens non-collecting and changed example emails to reserved domains.
- Added privacy regressions, least-privilege CI and a redacted history/working-tree secret scan using a pinned, checksum-verified Gitleaks release.
- Clarified installation, optional tooling and public project positioning.

## Previous development baseline

Plugin metadata: 1.3.0. The v2 foundation includes reliable contrast and gradient checks, native Android guidance, revision-bound human review, task profiles, and an agent evaluation protocol. Native Android and human approval are not certified by these source checks. See the Git history for earlier changes.
