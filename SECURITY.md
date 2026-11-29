# Security policy

UI Skill is a design and verification toolkit, not an authentication, payment, sandbox, or compliance product. Its demonstrations are not live services. The current maintained development line is `main`; no long-term-support or response-time guarantee is made.

## Reporting vulnerabilities

Use the repository's [Security tab](https://github.com/ifinsta/ui-skill/security) and select **Report a vulnerability** if private vulnerability reporting is enabled. Include the affected revision, affected surface, reproducible minimal steps using synthetic data, expected and observed behavior, and suggested mitigation if known.

If private reporting is unavailable, ask the [ifinsta organization](https://github.com/ifinsta) maintainers for a private reporting channel without disclosing vulnerability details in a public issue. Do not publish exploit details, customer information, credentials or confidential logs while coordinating a fix. No security bounty is promised.

## Safe usage

- Treat generated code and design artifacts as untrusted until reviewed.
- The static gates do not prove absence of XSS, CSP bypasses or accessibility defects. Enforce an appropriate CSP at deployment; run runtime and threat-model checks.
- Serve examples on loopback for development. The sign-in and checkout pages are static specimens; their sensitive fields are non-collecting, read-only examples, not authenticators or payment processors.
- The voice example uses browser speech services and microphone permissions; some browsers process speech remotely. Use the scripted demo or synthetic text for confidential contexts.
- Do not run design scripts against production or confidential assets without appropriate access, isolation and review.
- Do not equate human-brief validation with actual human approval, or PDF preflight with printer certification.
