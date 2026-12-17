# Changelog

This file records user-facing changes from the public-release preparation onward. Earlier development history remains in Git. Versions in plugin metadata are not evidence of a published release.

## Unreleased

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
