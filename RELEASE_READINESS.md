# Public-release readiness

## Baseline reviewed — 2026-11-29

Baseline `fdd6079cfbc7f7718c58816f1faac0ea8719f29c` (main). The accessible branch list contained only main. All 32 commits reachable from that head were examined via GitHub commit diffs, covering 374 file-change entries and 21,804 added lines. The returned added-line counts matched the per-file addition counts. Common private-key headers, known provider-token prefixes and quoted credential assignments were checked; no matches were identified. URLs, private repository references, common license/attribution terms, and email domains were also screened. This is a limited pattern-based audit, not a general secret detection or legal clearance. It does not cover unreachable objects, deleted branches, all tags, forks, CI artifacts/logs, caches, release assets, issue attachments, account metadata or arbitrary encoded secrets.

The audit found example contact addresses using a non-reserved domain in historical revisions, and a named internal design lesson. Current examples now use reserved addresses and the lesson is generalized. Historical versions remain intact and would become visible with repository publication; the owner must review that exposure, including names and author email metadata. No real credential or transaction is known to have been submitted; this review does not inspect deployment access logs.

The baseline hosted design-gates workflow [46253918182](https://github.com/ifinsta/ui-skill/actions/runs/46253918182) completed successfully. The release-preparation change adds community docs, license and notices, safer static demo fields, a regression test and a least-privilege CI default. Review the new revision's CI before publication.

## Publication gates

- [x] Main development branch integrated.
- [x] Proposed Apache-2.0 license and notice, contribution, conduct and security policies prepared.
- [x] Preliminary reachable history scan performed; asset inventory documented.
- [x] Reserved example addresses and non-collecting static sign-in/checkout fields.
- [ ] Rights holder confirms permission to license every contribution and asset under Apache-2.0.
- [ ] Repository owner reviews historical contact examples, internal references, author metadata, discussions and attachments.
- [ ] Review successful dedicated Gitleaks history and working-tree scan (the workflow is added; fetched refs only), plus past CI artifacts or published examples; rotate any exposed credentials if found. Do not whitelist real secrets or bypass a failing scan.
- [ ] Confirm private vulnerability reporting and a private conduct-reporting channel.
- [ ] Verify CI on the release candidate; review visual evidence and independently check public installation instructions.
- [ ] Owner explicitly approves making the repository public and selects release/tag policy.

Public source availability is not a production certification. Human-reviewed designs, independent accessibility testing, native Android compilation/device tests, browser-service privacy verification, and controlled agent evaluations remain distinct validation activities. No benchmark or human approval is claimed. Repository visibility has not been changed by this preparation.
