#!/usr/bin/env python3
"""Structural human-experience design gate (Python 3.9+, standard library only).

Validates design briefs, example coverage, rights records, optional
health-inclusive context and review evidence.
Cannot establish that a design feels human or authenticate a human reviewer.
Use --release only after a real human review, not as an automated self-signoff.

Usage:
  python3 skills/ui/scripts/human_check.py --root skills/ui --check-examples
  python3 skills/ui/scripts/human_check.py --root /my/project --catalog /my/project/designs.json --release
  python3 skills/ui/scripts/human_check.py --root skills/ui --json /tmp/human-check.json
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
REQUIRED_SCORES = ("context", "clarity", "trust", "agency", "inclusion", "expression")
HEALTH_FIELDS = ("variable_capacity", "interaction_cost", "interruption_recovery",
                 "independent_completion", "supported_completion", "sensitive_exposure",
                 "consequences")
SURFACES = {"web", "mobile", "transactional", "marketing", "editorial", "print",
            "system", "agent", "voice", "terminal", "diagram", "motion", "illustration"}
PRESENCES = {"none", "contextual", "illustration", "photography", "human-photography"}
SOURCES = {"owned", "commissioned", "licensed", "generated", "public-domain"}
REVIEWS = {"pending", "agent-reviewed", "human-approved"}
STAKES = {"low", "medium", "high"}
RESEARCH = {"not_conducted", "planned", "conducted"}
CONSENT = {"granted", "not_required", "unverified"}
UNFILLED = {"tbd", "todo", "n/a", "na", "placeholder", "fixme", "lorem ipsum"}


def meaningful(value, minimum=10):
    return (isinstance(value, str) and len(value.strip()) >= minimum
            and value.strip().lower() not in UNFILLED)


def _safe_path(root, relative):
    if not isinstance(relative, str) or not relative or chr(0) in relative:
        return None
    candidate = Path(relative)
    if candidate.is_absolute() or any(part == ".." for part in candidate.parts):
        return None
    resolved = (root / candidate).resolve()
    return resolved if resolved.is_relative_to(root.resolve()) else None


def _normalize_template_text(text: str, stem: str) -> str:
    """Replace the design's filename stem so mad-libs copy-paste across briefs is detected."""
    cleaned = re.sub(r"\s+", " ", text.strip().lower())
    if stem and len(stem) >= 2:
        cleaned = re.sub(rf"\b{re.escape(stem.lower())}\b", "<page>", cleaned)
    return cleaned


def detect_boilerplate(designs: list[dict]) -> list[str]:
    """Flag repeated mad-libs strings copied across 3+ briefs."""
    buckets: dict[tuple[str, str], list[str]] = {}
    for entry in designs:
        if not isinstance(entry, dict) or not isinstance(entry.get("path"), str):
            continue
        path = entry["path"]
        stem = Path(path).stem.replace("-", " ").replace("_", " ")
        fields = [
            ("content.first_use", (entry.get("content") or {}).get("first_use")),
            ("content.waiting", (entry.get("content") or {}).get("waiting")),
            ("content.failure_recovery", (entry.get("content") or {}).get("failure_recovery")),
            ("content.success", (entry.get("content") or {}).get("success")),
            ("visual.reason", (entry.get("visual") or {}).get("reason")),
        ]
        for field_name, val in fields:
            if isinstance(val, str) and len(val.strip()) >= 16:
                sig = _normalize_template_text(val, stem)
                buckets.setdefault((field_name, sig), []).append(path)
    findings = []
    for (field_name, _sig), paths in sorted(buckets.items()):
        if len(paths) >= 3:
            sample = ", ".join(paths[:3]) + (f" (+{len(paths) - 3} more)" if len(paths) > 3 else "")
            findings.append(
                f"{field_name}: identical template boilerplate reused across {len(paths)} briefs ({sample}); write page-specific context"
            )
    return findings


def validate_catalog(data, root, release=False, check_examples=False, strict_boilerplate=False):
    """Return deterministic, machine-readable errors/warnings, never an empathy score."""
    root = Path(root).resolve()
    report = {"schema_version": 1, "checked": 0, "human_approved": 0,
              "pending_reviews": 0, "boilerplate_warnings": 0,
              "errors": [], "warnings": [], "structure_valid": False,
              "release_valid": False}
    errors, warnings = report["errors"], report["warnings"]
    release_errors = []

    if not isinstance(data, dict) or data.get("schema_version") != 1:
        errors.append("catalog: schema_version must be 1")
        return report
    designs = data.get("designs")
    if not isinstance(designs, list) or not designs:
        errors.append("catalog: designs must be a nonempty list")
        return report

    seen = set()

    for index, entry in enumerate(designs):
        label = f"designs[{index}]"
        report["checked"] += 1
        if not isinstance(entry, dict):
            errors.append(f"{label}: design must be an object")
            continue
        path = entry.get("path")
        if not isinstance(path, str) or not path.strip():
            errors.append(f"{label}: path is required")
            continue
        label = path
        resolved = _safe_path(root, path)
        if resolved is None:
            errors.append(f"{label}: path escapes --root or is invalid")
            continue
        normalized = resolved.relative_to(root).as_posix()
        if normalized in seen:
            errors.append(f"{label}: duplicate design path")
        seen.add(normalized)
        if not resolved.is_file():
            errors.append(f"{label}: design file not found")

        def need(obj, key, minimum=10):
            val = obj.get(key) if isinstance(obj, dict) else None
            if not meaningful(val, minimum):
                errors.append(f"{label}: {key} needs a specific, meaningful description")
            return val

        surface = entry.get("surface")
        if surface not in SURFACES:
            errors.append(f"{label}: unsupported or missing surface")

        audience = entry.get("audience", {})
        need(audience, "who", 12)
        need(audience, "job", 15)
        need(audience, "constraints", 16)
        situation = entry.get("situation", {})
        need(situation, "where", 12)
        need(situation, "initial_uncertainty", 12)
        if situation.get("stakes") not in STAKES:
            errors.append(f"{label}: stakes must be low, medium or high")
        intent = entry.get("intent", {})
        need(intent, "primary_action", 8)
        need(intent, "desired_feeling", 10)
        need(intent, "avoid_feeling", 10)
        content = entry.get("content", {})
        for field in ("first_use", "waiting", "failure_recovery", "success"):
            need(content, field, 16)
        trust = entry.get("trust", {})
        for field in ("claims", "privacy", "uncertainty"):
            need(trust, field, 16)

        health = entry.get("health_inclusive")
        if health is not None:
            if not isinstance(health, dict):
                errors.append(f"{label}: health_inclusive must be an object when present")
            else:
                for field in HEALTH_FIELDS:
                    if not meaningful(health.get(field), 16):
                        errors.append(
                            f"{label}: health_inclusive.{field} needs a specific, meaningful description")

        visual = entry.get("visual", {})
        presence = visual.get("presence")
        if presence not in PRESENCES:
            errors.append(f"{label}: visual.presence must be one of {sorted(PRESENCES)}")
        need(visual, "reason", 20)
        assets = visual.get("assets")
        if not isinstance(assets, list):
            errors.append(f"{label}: visual.assets must be a list (may be empty)")
            assets = []
        if presence in {"photography", "human-photography"} and not assets:
            errors.append(f"{label}: photography requires provenance asset records")
        for aindex, asset in enumerate(assets):
            where = f"{label}: asset[{aindex}]"
            if not isinstance(asset, dict):
                errors.append(f"{where}: must be an object")
                continue
            source = asset.get("source")
            if source not in SOURCES:
                errors.append(f"{where}: invalid source/provenance")
            for field in ("path", "creator", "rights_reference"):
                if not meaningful(asset.get(field), 3):
                    errors.append(f"{where}: {field} is required")
            if not isinstance(asset.get("real_people"), bool):
                errors.append(f"{where}: real_people must be boolean")
            if asset.get("consent_decision") not in CONSENT:
                errors.append(f"{where}: consent_decision must be recorded")
            if source == "generated" and not meaningful(asset.get("synthetic_disclosure"), 12):
                errors.append(f"{where}: synthetic person/image must have a clear disclosure")
            if release and asset.get("real_people") and asset.get("consent_decision") == "unverified":
                release_errors.append(f"{where}: real-person consent/release decision remains unverified")

        evidence = entry.get("evidence", {})
        research_status = evidence.get("research_status")
        if research_status not in RESEARCH:
            errors.append(f"{label}: research_status must be truthful and explicit")
        research_refs = evidence.get("research_refs")
        proofs = evidence.get("proofs")
        if not isinstance(research_refs, list) or not all(meaningful(x, 3) for x in research_refs):
            errors.append(f"{label}: evidence.research_refs must be a list of references")
            research_refs = []
        if research_status == "conducted" and not research_refs:
            errors.append(f"{label}: conducted research requires verifiable references")
        if not isinstance(proofs, list) or not all(meaningful(x, 3) for x in proofs):
            errors.append(f"{label}: evidence.proofs must be a list of proof references")
            proofs = []

        review = entry.get("review", {})
        status = review.get("status")
        if status not in REVIEWS:
            errors.append(f"{label}: review.status must be pending, agent-reviewed or human-approved")
        if status == "human-approved":
            report["human_approved"] += 1
            if not meaningful(review.get("reviewer"), 3):
                errors.append(f"{label}: human-approved design requires named reviewer")
            try:
                datetime.date.fromisoformat(str(review.get("date")))
            except (TypeError, ValueError):
                errors.append(f"{label}: human-approved design requires ISO review date")
            if not meaningful(review.get("notes"), 24):
                errors.append(f"{label}: human-approved design requires accountable review notes")
            scores = review.get("scores")
            if not isinstance(scores, dict):
                errors.append(f"{label}: human-approved design requires six review scores")
            else:
                for field in REQUIRED_SCORES:
                    val = scores.get(field)
                    if isinstance(val, bool) or not isinstance(val, int) or not 0 <= val <= 3:
                        errors.append(f"{label}: score {field} must be an integer from 0 to 3")
                    elif val < 2:
                        errors.append(f"{label}: score {field} below release threshold 2")
            if not proofs:
                errors.append(f"{label}: human-approved design requires visual/source proof references")

        if release and status == "human-approved":
            # Bind approval to the reviewed artifact and explicitly listed dependencies.
            artifacts = review.get("artifacts")
            if not isinstance(artifacts, dict) or path not in artifacts:
                release_errors.append(f"{label}: review.artifacts must include the reviewed design path and SHA-256")
            else:
                for artifact, digest in artifacts.items():
                    target = _safe_path(root, artifact)
                    if target is None or not target.is_file():
                        release_errors.append(f"{label}: reviewed artifact missing or unsafe: {artifact}")
                    elif not isinstance(digest, str) or not re.fullmatch(r"[0-9a-f]{64}", digest):
                        release_errors.append(f"{label}: invalid SHA-256 for {artifact}")
                    else:
                        try:
                            actual = hashlib.sha256(target.read_bytes()).hexdigest()
                        except OSError:
                            release_errors.append(f"{label}: cannot read reviewed artifact: {artifact}")
                        else:
                            if actual != digest:
                                release_errors.append(f"{label}: stale approval; artifact changed: {artifact}")

        if release and status != "human-approved":
            release_errors.append(f"{label}: human sign-off required before release")

        if status in {"pending", "agent-reviewed"}:
            report["pending_reviews"] += 1
            warnings.append(f"{label}: human review pending; this does not pass release")

    if check_examples:
        expected = set()
        for folder in ("examples", "print/examples"):
            location = root / folder
            if not location.is_dir():
                errors.append(f"{folder}: expected example directory missing")
            else:
                expected.update(p.relative_to(root).as_posix() for p in location.glob("*.html"))
        for missing in sorted(expected - seen):
            errors.append(f"{missing}: no human-experience brief in catalog")
        for extra in sorted(seen - expected):
            if extra.startswith(("examples/", "print/examples/")):
                errors.append(f"{extra}: stale catalog entry (example not present)")

    boilerplate = detect_boilerplate(designs)
    report["boilerplate_warnings"] = len(boilerplate)
    if strict_boilerplate:
        errors.extend(boilerplate)
    else:
        warnings.extend(boilerplate)
        if release:
            release_errors.extend(boilerplate)

    report["structure_valid"] = not errors
    if release:
        errors.extend(release_errors)
    report["release_valid"] = release and not errors and report["human_approved"] == report["checked"]
    return report


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--catalog", type=Path, default=SKILL / "human" / "designs.json")
    ap.add_argument("--root", type=Path, default=SKILL)
    ap.add_argument("--check-examples", action="store_true", help="Every HTML example must have a brief")
    ap.add_argument("--release", action="store_true", help="Require human review and minimum rubric scores")
    ap.add_argument("--strict-boilerplate", action="store_true", help="Fail when 3+ briefs share identical mad-libs template text")
    ap.add_argument("--json", type=Path, help="Save machine-readable report")
    args = ap.parse_args(argv)
    try:
        data = json.loads(args.catalog.read_text(encoding="utf-8"))
        report = validate_catalog(data, args.root, args.release, args.check_examples, args.strict_boilerplate)
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        print(f"Human experience gate could not read catalog: {exc}", file=sys.stderr)
        return 2
    for issue in report["errors"]:
        print("ERROR: " + issue, file=sys.stderr)
    # Summarise pending reviews instead of flooding CI with hundreds of warnings.
    bp = report.get("boilerplate_warnings", 0)
    bp_note = f", {bp} boilerplate warning(s)" if bp else ""
    print(f"Human experience: {report['checked']} briefs, {len(report['errors'])} structural/release errors, "
          f"{report['human_approved']} human-reviewed; "
          f"{report.get('pending_reviews', 0)} reviews pending{bp_note}. "
          "Automated validation cannot certify empathy.")
    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
