# Human-experience review rubric

This is a structured **judgment aid**, not proof of empathy. Each dimension
is scored 0–3 by a responsible reviewer using the visual/source evidence
and, where possible, observed user tasks.

| Dimension | 0: blocks release | 1: major gap | 2: acceptable | 3: exceptional |
| --- | --- | --- | --- | --- |
| Context | Imaginary audience | Generic persona | Credible task and constraints | Validated real-world use |
| Clarity | Outcome/next step obscure | Frequent uncertainty | Clear primary job and states | Effortlessly discoverable |
| Trust | Misleading claim or risk | Unproven assurance | Accurate and transparent | Evidence-backed and reassuring |
| Agency | Coerced/no recovery | Weak controls | Safe action, correction, exit | Empowering across edge cases |
| Inclusion | Excludes or stereotypes | Narrow default | Accessible/respectful | Verified across relevant variable-capacity needs |
| Expression | Inauthentic/patronising | Generic/cold | Appropriate and purposeful | Memorable and authentic |

Any **0** must fail release. Any dimension below **2** requires remediation.
In high-stakes systems, material privacy, identity, financial and safety defects
block release regardless of scores. The score captures reviewer judgment,
not an automatically discovered psychological fact.

## Required review artefacts

1. The authored design and a completed human brief with explicit context.
2. Desktop/mobile/print proofs appropriate to the surface and actual size.
3. Language and error-state walkthrough, including consequences and recovery.
4. Asset/source rights, disclosure and representation decisions.
5. Accessibility checks; interruption/low-energy/sensitive-privacy review where
   relevant; user observations if available, otherwise identify that testing
   has not been done.
6. A human review record, recorded only *after* the review occurred:
   name/role, date, evidence links or internal issue IDs, six scores,
   blockers, sign-off state.
7. A traceable remediation decision for any gaps.

Agents may prepare a draft review but **cannot mark the human review
completed**, invent a reviewer identity, or claim user research that did not
occur. The CLI can validate an entered record's structure and thresholds;
it cannot authenticate the person's identity or validate the subjective rating.
