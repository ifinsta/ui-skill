"""No-gradients regression suite, stdlib-only."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL / "scripts"))
from gradient_gate import scan  # noqa: E402


class GradientGateTests(unittest.TestCase):
    def fixture(self, files):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name)
        for path, content in files.items():
            target = base / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        return base

    def test_detects_css_linear_radial_conic_and_repeating(self):
        base = self.fixture({
            "a.css": ".a { background: linear-gradient(red, blue); }\n"
                     ".b {background: RADIAL-GRADIENT(red, blue);}\n"
                     ".c { background: repeating-conic-gradient(red, blue); }",
        })
        found = scan(base)
        self.assertEqual(len(found), 3)
        self.assertEqual([x["line"] for x in found], [1, 2, 3])

    def test_detects_legacy_webkit_gradient(self):
        base = self.fixture({
            "old.css": "div { background: -webkit-gradient(linear, left top, right bottom); }"
        })
        self.assertEqual(len(scan(base)), 1)

    def test_detects_svg_and_canvas(self):
        base = self.fixture({
            "icon.svg": "<svg><defs><linearGradient id='x'/><radialGradient id='y'/></defs></svg>",
            "orb.js": "ctx.createLinearGradient(0,0,1,1);\nctx.createRadialGradient(0,0,0,1,1,1);",
        })
        self.assertEqual(len(scan(base)), 4)

    def test_ignores_comments_but_not_live_source(self):
        base = self.fixture({
            "theme.css": "/* background: linear-gradient(red, blue) */\n"
                         ".a {background-color:var(--color-bg-surface)}",
            "effect.js": "// ctx.createRadialGradient(0,0,0,0,0,1)\n"
                         "const text = 'radial-gradient(';",
            "arch.svg": "<!-- <linearGradient /> -->\n<svg/>",
        })
        findings = scan(base)
        self.assertEqual(len(findings), 1)
        self.assertEqual(findings[0]["file"], "effect.js")

    def test_skips_build_and_dependencies(self):
        base = self.fixture({
            "dist/app.css": "body{background:linear-gradient(red,blue)}",
            "node_modules/x.js": "ctx.createLinearGradient()",
            "assets/flat.svg": "<svg><path fill='#111'/></svg>",
        })
        self.assertEqual(scan(base), [])

    def test_accepts_legitimate_timing_and_token_tints(self):
        base = self.fixture({
            "motion.css": ".a{animation-timing-function:linear(0,1)}"
                          ".b{background:color-mix(in srgb, var(--ink) 10%,transparent)}",
            "graphic.svg": "<svg><rect fill='#fff'/></svg>",
        })
        self.assertEqual(scan(base), [])

    def test_flat_vector_mask_assets_exist(self):
        from xml.etree import ElementTree as ET

        for name in ("grid", "lattice"):
            with self.subTest(name=name):
                path = SKILL / "assets" / "art" / "patterns" / (name + ".svg")
                self.assertTrue(path.is_file())
                root = ET.parse(str(path)).getroot()
                self.assertTrue(root.tag.endswith("svg"))
                self.assertGreater(len(root), 0)

    def test_real_assets_are_gradient_free(self):
        findings = scan(SKILL)
        self.assertEqual(findings, [], findings)


if __name__ == "__main__":
    unittest.main()
