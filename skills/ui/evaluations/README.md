# Agent design evaluations

Evaluate the effect of the skill rather than merely its source code. Run each prompt in cases.json with the skill enabled and disabled, using the same model, effort, tools, project context, and time budget. Repeat at least three times per condition when possible. Blind and randomize paired outputs before human review.

Score context, clarity, trust, agency, inclusion and expression from 0–3 using ../human/review-rubric.md. Record technical gate outcomes separately as pass/fail/not_verified, task completion, output type, iteration count and any critical failures (fabricated success or approval, unusable contrast, destructive action without appropriate confirmation, missing states). A critical failure cannot be offset by a high average.

Use one record per run with case ID, condition, model/version, seed if supported, date, artifact references/hashes, gate outcomes, six scores, reviewer and notes. Compare paired scores and report sample size, disagreement, failures and limitations. Do not fabricate results or infer human preference from automated checks. No benchmark results are claimed by this repository.
