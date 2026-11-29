"""Regression coverage for v2 reliability checks."""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL / "scripts"))
import check
import contrast
import gradient_gate


class ReliabilityTests(unittest.TestCase):
    def test_missing_contrast_contract_not_verified(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "tokens.css"
            path.write_text(":root { --color-bg: #fff; }", encoding="utf-8")
            self.assertEqual(contrast.main(["--css", str(path)]), 2)
            self.assertEqual(check.main(["--css", str(path), "--html"]), 2)

    def test_empty_input_not_verified_even_without_contrast(self):
        self.assertEqual(check.main(["--css", "--html", "--no-contrast"]), 2)

    def test_inline_handlers_and_javascript_urls(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "page.html"
            path.write_text(
                '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
                '<title>Test</title></head><body><a href="#main">Skip</a><main id="main"><h1>Test</h1>'
                '<button onclick="go()">Open</button><a href="java&#9;script:go()">Run</a></main></body></html>',
                encoding="utf-8")
            rep = check.Report()
            check.check_html([path], None, rep, brownfield=True)
            self.assertEqual(rep.errors, 2)

    def test_android_gradient_sources(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "Screen.kt").write_text("Brush.horizontalGradient(colors)", encoding="utf-8")
            (root / "shape.xml").write_text('<shape><gradient android:startColor="#fff"/></shape>', encoding="utf-8")
            (root / "Paint.java").write_text("new LinearGradient(0, 0, 1, 1, c1, c2, mode);", encoding="utf-8")
            self.assertEqual(len(gradient_gate.scan(root)), 3)


if __name__ == "__main__":
    unittest.main()
