"""Human-experience gate tests: structure, coverage, provenance, release boundaries."""
from __future__ import annotations

import copy
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SKILL / "scripts"))
from human_check import validate_catalog  # noqa: E402


class HumanGateTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / "examples").mkdir()
        (self.root / "examples" / "sample.html").write_text(
            "<!doctype html><html lang='en'><title>Sample</title></html>",
            encoding="utf-8")
        self.brief = json.loads(
            (SKILL / "human" / "templates" / "brief.json").read_text(encoding="utf-8"))

    def bind_review(self, design):
        path = design["path"]
        design["review"]["artifacts"] = {
            path: hashlib.sha256((self.root / path).read_bytes()).hexdigest()
        }

    def check(self, *, release=False, coverage=False, data=None):
        return validate_catalog(data if data is not None else self.brief,
                                self.root, release=release, check_examples=coverage)

    def test_draft_can_pass_structure_without_claiming_human_review(self):
        result = self.check()
        self.assertTrue(result["structure_valid"], result["errors"])
        self.assertFalse(result["release_valid"])
        self.assertEqual(result["human_approved"], 0)

    def test_release_fails_without_actual_recorded_human_review(self):
        result = self.check(release=True)
        self.assertTrue(any("human sign-off" in issue for issue in result["errors"]))
        self.assertTrue(result["structure_valid"], "A pending human review must not invalidate a sound brief")
        self.assertFalse(result["release_valid"])

    def test_release_accepts_complete_recorded_evidence(self):
        design = self.brief["designs"][0]
        design["review"] = {
            "status": "human-approved", "reviewer": "Example Test Reviewer",
            "date": "2026-11-05", "notes": "Fixture: reviewed screenshots and safe payment recovery states.",
            "scores": {key: 2 for key in
                       ("context", "clarity", "trust", "agency", "inclusion", "expression")}
        }
        design["evidence"]["proofs"] = ["tests/fixtures/proof-reference"]
        self.bind_review(design)
        report = self.check(release=True)
        self.assertEqual(report["errors"], [])
        self.assertTrue(report["release_valid"])
        self.assertFalse(self.check()["release_valid"], "structural mode is not release verification")
        (self.root / design["path"]).write_text("Changed after review", encoding="utf-8")
        self.assertTrue(any("stale approval" in e for e in self.check(release=True)["errors"]))

    def test_rejects_unsafe_traversal_and_duplicate_paths(self):
        second = copy.deepcopy(self.brief["designs"][0])
        self.brief["designs"].append(second)
        self.assertTrue(any("duplicate" in e for e in self.check()["errors"]))
        self.brief["designs"][1]["path"] = "../outside.html"
        self.assertTrue(any("escapes" in e for e in self.check()["errors"]))

    def test_detects_missing_human_brief_for_new_example(self):
        (self.root / "examples" / "another.html").write_text("<h1>New</h1>", encoding="utf-8")
        report = self.check(coverage=True)
        self.assertTrue(any("another.html" in e for e in report["errors"]))

    def test_detects_missing_emotional_context_and_empty_asset_list(self):
        design = self.brief["designs"][0]
        design["intent"]["desired_feeling"] = "TBD"
        design["visual"]["presence"] = "human-photography"
        report = self.check()
        self.assertTrue(any("desired_feeling" in e for e in report["errors"]))
        self.assertTrue(any("photography requires" in e for e in report["errors"]))

    def test_health_inclusive_extension_is_validated_when_present(self):
        design = self.brief["designs"][0]
        design["health_inclusive"]["interruption_recovery"] = "TBD"
        report = self.check()
        self.assertTrue(any("health_inclusive.interruption_recovery" in e for e in report["errors"]))
        design["health_inclusive"]["interruption_recovery"] = "Interrupted work preserves the reference, pending state and safe next step."
        self.assertEqual(self.check()["errors"], [])

    def test_generated_person_requires_disclosure_and_rights_record(self):
        design = self.brief["designs"][0]
        design["visual"]["presence"] = "human-photography"
        design["visual"]["assets"] = [{
            "path": "assets/illustrative-person.png", "creator": "Design team",
            "source": "generated", "rights_reference": "Internal asset record",
            "real_people": False, "consent_decision": "not_required"
        }]
        self.assertTrue(any("synthetic" in e for e in self.check()["errors"]))
        design["visual"]["assets"][0]["synthetic_disclosure"] = "Illustration: synthetic person, not a real customer"
        self.assertEqual(self.check()["errors"], [])

    def test_unverified_consent_blocks_release(self):
        design = self.brief["designs"][0]
        design["visual"]["presence"] = "photography"
        design["visual"]["assets"] = [{
            "path": "assets/portrait.jpg", "creator": "Example Photographer",
            "source": "licensed", "rights_reference": "Rights ledger entry",
            "real_people": True, "consent_decision": "unverified"
        }]
        design["review"] = {
            "status": "human-approved", "reviewer": "Test Reviewer",
            "date": "2026-11-05", "notes": "Fixture review of documentary source and layout.",
            "scores": {key: 3 for key in
                       ("context", "clarity", "trust", "agency", "inclusion", "expression")}
        }
        design["evidence"]["proofs"] = ["review-layout-01"]
        self.bind_review(design)
        self.assertTrue(any("unverified" in e for e in self.check(release=True)["errors"]))
        design["visual"]["assets"][0]["consent_decision"] = "granted"
        self.assertTrue(self.check(release=True)["release_valid"])

    def test_low_score_blocks_release_regardless_of_approval_claim(self):
        design = self.brief["designs"][0]
        design["review"] = {
            "status": "human-approved", "reviewer": "Test Reviewer",
            "date": "2026-11-05", "notes": "Fixture review flagged a serious problem with truthful status.",
            "scores": {key: (1 if key == "trust" else 3) for key in
                       ("context", "clarity", "trust", "agency", "inclusion", "expression")}
        }
        design["evidence"]["proofs"] = ["proof-01"]
        self.assertTrue(any("below release threshold" in e for e in self.check(release=True)["errors"]))

    def test_repository_sample_briefs_cover_all_current_examples(self):
        catalog = json.loads((SKILL / "human" / "designs.json").read_text(encoding="utf-8"))
        result = validate_catalog(catalog, SKILL, check_examples=True)
        self.assertTrue(result["structure_valid"], result["errors"])
        self.assertEqual(result["checked"], len(catalog["designs"]))
        self.assertEqual(result["errors"], [])
        self.assertEqual(result["human_approved"], 0)


if __name__ == "__main__":
    unittest.main()
