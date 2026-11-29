# Contributing to UI Skill

Thank you for helping make AI-assisted design more usable, accessible and reliable.

## Start here

Read [the skill](skills/ui/SKILL.md), [architecture](skills/ui/references/architecture.md), [accessibility](skills/ui/references/accessibility.md) and [review](skills/ui/references/review.md). For a new feature or meaningful design change, open an issue first and describe the audience, task, constraints and proposed evidence. For vulnerabilities, follow [SECURITY.md](SECURITY.md), not a public issue.

## Local development

Use Python 3.9+ for the core gates, a recent Chrome/Chromium for browser proofs, and PyMuPDF for optional print verification.

```sh
git clone https://github.com/ifinsta/ui-skill.git
cd ui-skill
python3 -m http.server 8000 --bind 127.0.0.1 --directory skills/ui
```

Open http://127.0.0.1:8000/examples/. Examples use synthetic data; do not enter real credentials, payment details or confidential speech.

## Design and implementation

- Use the existing tokens, logical properties, BEM/ITCSS layers and progressive enhancement.
- Preserve keyboard access, focus, responsive behavior, theme contrast and reduced-motion alternatives.
- Use solid colours; do not introduce gradients or external runtime dependencies.
- Add a regression test for a corrected gate or component, a representative example for new behavior, and a meaningful human-experience brief for each new design.
- For art, record creator/source, redistribution rights, slot geometry and consent where applicable. Do not submit customer data, unlicensed art, private screenshots or confidential evidence.
- Native platform snippets are illustrative until built and tested in a real platform project.

## Required checks

```sh
python3 skills/ui/scripts/check.py
python3 skills/ui/scripts/gradient_gate.py
python3 -m unittest discover -s skills/ui/tests -v
python3 skills/ui/scripts/human_check.py --root skills/ui --check-examples
python3 -m unittest discover -s skills/ui/human/tests -v
python3 skills/ui/scripts/shots.py --out dist/web --fail-on-overflow
python3 skills/ui/scripts/bundle.py --out dist/ui.css --minify
```

For print changes, install `PyMuPDF>=1.24,<2`, run the print tests and full print verification described in [the print guide](skills/ui/print/README.md). Inspect the actual output, not just gate logs. Report skipped checks and environmental limitations.

## Submitting a change

Work in a focused branch and submit a pull request with the problem, rationale, before/after proofs where relevant, exact commands and outcomes, limitations, and any effect on downstream users. Do not claim human approval, WCAG conformance or platform certification on the basis of automated checks.

By intentionally submitting a contribution, you agree that it may be distributed under the repository's Apache-2.0 license and confirm that you have the necessary rights. See [LICENSE](LICENSE). Follow the [Code of Conduct](CODE_OF_CONDUCT.md).

CI also runs a redacted Gitleaks history and working-tree scan. Never add a real secret or bypass a finding; investigate and remove/rotate it. Maintainers review contributions for fit, rights, security and evidence. A passing CI run is necessary but not sufficient for production acceptance.
