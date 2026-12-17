"""Offline unit/integration tests for print geometry and source contracts."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SKILL / "scripts"))
from print_export import add_press_boxes, validate_source  # noqa: E402
from print_preflight import inspect_pdf, mm_pt, presets  # noqa: E402


class PrintTests(unittest.TestCase):
    def test_presets_are_physically_valid(self):
        for name, spec in presets().items():
            with self.subTest(name=name):
                self.assertTrue(all(v > 0 for v in spec["trim"]))
                self.assertGreaterEqual(spec["bleed"], 0)
                self.assertGreater(spec["safe"], 0)
                self.assertGreater(min(spec["trim"]), spec["safe"] * 2)

    def test_css_named_pages_match_presets(self):
        import re
        css = (SKILL / "print" / "assets" / "print.css").read_text(encoding="utf-8")
        for name, spec in presets().items():
            with self.subTest(preset=name):
                page = re.escape(spec["page"])
                match = re.search(r"@page\s+" + page +
                    r"\s*\{\s*size:\s*([\d.]+)mm\s+([\d.]+)mm;\s*margin:\s*0;\s*\}", css)
                self.assertIsNotNone(match, "Missing named print page " + name)
                if match:
                    expected = [value + spec["bleed"] * 2 for value in spec["trim"]]
                    self.assertAlmostEqual(float(match.group(1)), expected[0], delta=.01)
                    self.assertAlmostEqual(float(match.group(2)), expected[1], delta=.01)
                self.assertIn(".c-print-sheet--" + name + " {", css)

    def test_manifest_covers_every_reference_sample(self):
        import json
        examples = SKILL / "print" / "examples"
        entries = json.loads((examples / "manifest.json").read_text(encoding="utf-8"))["samples"]
        names = [item["name"] for item in entries]
        self.assertEqual(len(names), len(set(names)))
        self.assertEqual(set(names), {p.stem for p in examples.glob("*.html")})
        for item in entries:
            self.assertIn(item["preset"], presets())
            self.assertGreaterEqual(item["pages"], 1)
            text = (examples / f"{item['name']}.html").read_text(encoding="utf-8")
            self.assertEqual(text.count('class="c-print-sheet c-print-sheet--'), item["pages"])

    def test_all_examples_have_valid_page_contract(self):
        examples = SKILL / "print" / "examples"
        for path in examples.glob("*.html"):
            preset = next(p for p in presets() if f'data-print-preset="{p}"' in path.read_text(encoding="utf-8"))
            with self.subTest(path=path.name):
                self.assertGreaterEqual(validate_source(path, SKILL, preset), 1)

    def test_bad_source_rejected(self):
        with tempfile.TemporaryDirectory(dir=SKILL) as folder:
            path = Path(folder) / "bad.html"
            path.write_text('<html data-print-preset="a4"><main class="c-print-sheet c-print-sheet--a4">'
                            '<script src="https://evil.example/a.js"></script></main></html>')
            with self.assertRaises(ValueError):
                validate_source(path, SKILL, "a4")
            with self.assertRaises(ValueError):
                validate_source(path, SKILL, "a5")

    def test_press_boxes_and_crop_marks(self):
        import fitz
        spec = presets()["business-card"]
        with tempfile.TemporaryDirectory() as folder:
            raw, out = Path(folder) / "raw.pdf", Path(folder) / "press.pdf"
            doc = fitz.open()
            doc.new_page(width=mm_pt(96), height=mm_pt(56))
            doc.save(str(raw))
            doc.close()
            add_press_boxes(raw, out, spec, marks=True)
            report = inspect_pdf(out, "business-card", "press")
            self.assertEqual(report["errors"], [])
            self.assertEqual(report["pages"], 1)
            with fitz.open(str(out)) as final:
                p = final[0]
                self.assertAlmostEqual(p.trimbox.width, mm_pt(90), delta=.1)
                self.assertAlmostEqual(p.bleedbox.width, mm_pt(96), delta=.1)
                self.assertGreater(p.mediabox.width, p.bleedbox.width)

    def test_preflight_rejects_wrong_geometry(self):
        import fitz
        with tempfile.TemporaryDirectory() as folder:
            raw = Path(folder) / "bad.pdf"
            doc = fitz.open()
            doc.new_page(width=mm_pt(100), height=mm_pt(100))
            doc.save(str(raw))
            doc.close()
            result = inspect_pdf(raw, "a4", "press")
            self.assertTrue(any("trim dimensions" in message for message in result["errors"]))
            self.assertTrue(any("missing explicit TrimBox" in message for message in result["errors"]))


if __name__ == "__main__":
    unittest.main()
