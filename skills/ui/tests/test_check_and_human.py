"""Tests for check.py brownfield/prefix/primary-CTA checks and human_check.py boilerplate detection."""
from __future__ import annotations

import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL / "scripts"))
import check as check_mod  # noqa: E402
import human_check  # noqa: E402


class CheckGateTests(unittest.TestCase):
    def fixture(self, files: dict[str, str]) -> Path:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        for rel, content in files.items():
            path = root / rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
        return root

    def test_prefix_allows_custom_project_classes(self):
        root = self.fixture({
            "app.css": "@layer components {\n  .ifinsta-card { border-radius: var(--radius-md); }\n}\n",
        })
        rep_strict = check_mod.Report()
        check_mod.check_css([root / "app.css"], rep_strict)
        self.assertGreater(rep_strict.errors, 0)

        rep_prefixed = check_mod.Report()
        check_mod.check_css([root / "app.css"], rep_prefixed, prefixes=("ifinsta-",))
        self.assertEqual(rep_prefixed.errors, 0)

    def test_brownfield_skips_bem_and_layer_but_enforces_safety_rules(self):
        root = self.fixture({
            "legacy.css": (
                ".custom-box { color: #333; margin-left: 8px; }\n"
                ".bad-focus { outline: none; }\n"
                ".bad-grad { background: linear-gradient(red, blue); }\n"
                ".bad-trans { transition: all 200ms ease; }\n"
            ),
        })
        rep = check_mod.Report()
        check_mod.check_css([root / "legacy.css"], rep, brownfield=True)
        # Should catch outline: none, gradient, and transition: all — NOT BEM, @layer, literal color, or margin-left.
        self.assertEqual(rep.errors, 3)

    def test_warns_on_multiple_primary_ctas_in_app_shell(self):
        root = self.fixture({
            "app.html": (
                '<!doctype html><html lang="en"><head><meta charset="utf-8">'
                '<meta name="viewport" content="width=device-width,initial-scale=1">'
                '<title>App</title></head><body>'
                '<a href="#main">Skip</a>'
                '<main id="main" class="c-shell__main"><h1>Queue</h1>'
                '<button class="c-button c-button--primary" type="button">Release all</button>'
                '<button class="c-button c-button--primary" type="button">Release one</button>'
                '</main></body></html>'
            ),
        })
        rep = check_mod.Report()
        check_mod.check_html([root / "app.html"], None, rep, brownfield=True)
        self.assertEqual(rep.errors, 0)
        self.assertEqual(rep.warnings, 1)


class BoilerplateDetectionTests(unittest.TestCase):
    def test_detects_mad_libs_boilerplate_across_three_briefs(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        (root / "examples").mkdir()
        template = json.loads((SKILL / "human" / "templates" / "brief.json").read_text(encoding="utf-8"))
        base = template["designs"][0]
        designs = []
        for name in ("alpha", "beta", "gamma"):
            (root / "examples" / f"{name}.html").write_text("<h1>Hi</h1>", encoding="utf-8")
            entry = copy.deepcopy(base)
            entry["path"] = f"examples/{name}.html"
            entry["content"]["first_use"] = f"Explain the purpose of the {name} and why the primary task matters"
            designs.append(entry)
        catalog = {"schema_version": 1, "designs": designs}
        report = human_check.validate_catalog(catalog, root, strict_boilerplate=True)
        self.assertTrue(any("identical template boilerplate" in e for e in report["errors"]))


if __name__ == "__main__":
    unittest.main()
