"""Regression cases from the public repository review."""
import contextlib
import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock
import sys

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL / "scripts"))
import check
import contrast
import gradient_gate
import bundle
import shots


class AdversarialTests(unittest.TestCase):
    def test_html_rejects_known_false_passes(self):
        cases = [
            '<iframe srcdoc="&lt;script&gt;alert(1)&lt;/script&gt;"></iframe>',
            '<img src="x.png" srcset="x.png 1x, https://example.com/x.png 2x" alt="Image">',
            '<script src="HTTPS://example.com/test.js"></script>',
            '<form action="https://example.com/collect"><button>Send</button></form>',
            '<input type="button">',
            '<label for="field"></label><input id="field">',
            '<button><span aria-hidden="true">Hidden</span></button>',
            '<button aria-labelledby="empty"></button><span id="empty"></span>',
        ]
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stdout(io.StringIO()):
            page = Path(d) / "page.html"
            for markup in cases:
                with self.subTest(markup=markup):
                    page.write_text('<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Test</title></head><body><a href="#main">Skip</a><main id="main"><h1>Test</h1>' + markup + '</main></body></html>')
                    report = check.Report()
                    check.check_html([page], None, report, brownfield=True)
                    self.assertGreater(report.errors, 0)

    def test_css_rejects_unlayered_rule_even_with_layer_present(self):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stdout(io.StringIO()):
            path = Path(d) / "style.css"
            path.write_text("@layer components { .c-good { color: var(--color-text); } }\n.c-bad { color: var(--color-text); }")
            rep = check.Report()
            check.check_css([path], rep)
            self.assertGreater(rep.errors, 0)

    def test_gradient_empty_and_escaped(self):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            root = Path(d)
            self.assertEqual(gradient_gate.main(["--root", d]), 2)
            (root / "test.css").write_text(r".c-box { background: linear\2d gradient(red, blue); }")
            self.assertEqual(gradient_gate.main(["--root", d]), 1)
            (root / "test.css").unlink()
            (root / "Screen.kt").write_text("val paint = horizontalGradient(colors)")
            self.assertEqual(gradient_gate.main(["--root", d]), 1)

    def test_contrast_exit_contract(self):
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(contrast.main(["#ffffff", "#ffffff"]), 1)
            self.assertEqual(contrast.main(["#000000", "#ffffff"]), 0)
            self.assertEqual(contrast.main(["#888888", "#ffffff", "--minimum", "3"]), 0)

    def test_bundle_preserves_strings_and_urls(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "child.css").write_text('.c-child { content: "two  spaces /* keep */"; background: url("https://example.com/x.png"); }')
            entry = root / "main.css"
            entry.write_text('@layer base, components;\n@import url("child.css") layer(components);\n@import "child.css" layer(base);')
            output = bundle.minify(bundle.inline(entry, root, set(), False))
            self.assertEqual(output.count('content: "two  spaces /* keep */"'), 2)
            self.assertEqual(output.count('url("https://example.com/x.png")'), 2)
            self.assertIn("@layer components", output)
            self.assertIn("@layer base", output)
            self.assertNotIn("@import", output)
            entry.write_text('@import url("child.css") screen and (min-width: 1000px);')
            with contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(bundle.main(["--entry", str(entry)]), 2)

    def test_bundle_cycle_is_not_verified(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            entry = root / "main.css"
            entry.write_text('@import "main.css";')
            with contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(bundle.main(["--entry", str(entry)]), 2)

    def test_shots_empty_scope_not_verified(self):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(shots.main(["--root", d, "--fail-on-overflow"]), 2)

    def test_shots_required_audit_never_falls_back(self):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stderr(io.StringIO()):
            root = Path(d)
            (root / "page.html").write_text("<h1>Test</h1>")
            srv = MagicMock()
            with patch.object(shots, "find_chrome", return_value="chrome"), patch.object(shots, "serve", return_value=(srv, 1234)), patch.object(shots, "_capture_with_cdp", side_effect=RuntimeError("audit unavailable")), patch.object(shots, "_capture_cli_fallback") as fallback:
                self.assertEqual(shots.main(["--root", d, "--out", d, "--fail-on-overflow"]), 2)
                fallback.assert_not_called()
                srv.shutdown.assert_called()

    def test_shots_incomplete_capture_is_not_verified(self):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stderr(io.StringIO()):
            (Path(d) / "page.html").write_text("<h1>Test</h1>")
            with patch.object(shots, "find_chrome", return_value="chrome"), patch.object(shots, "serve", return_value=(MagicMock(), 1234)), patch.object(shots, "_capture_with_cdp", return_value=(0, 0)):
                self.assertEqual(shots.main(["--root", d, "--out", d, "--fail-on-overflow"]), 2)


if __name__ == "__main__":
    unittest.main()


class OutlineOffsetTests(unittest.TestCase):
    def _errors(self, decl):
        with tempfile.TemporaryDirectory() as d, contextlib.redirect_stdout(io.StringIO()):
            path = Path(d) / "style.css"
            path.write_text("@layer components { .c-x:focus-visible { %s } }" % decl)
            rep = check.Report()
            check.check_css([path], rep)
            return rep.errors

    def test_positive_offsets_fail(self):
        for v in ("2px", "1px", "var(--space-1)", "0.25rem"):
            self.assertGreater(self._errors("outline-offset: %s;" % v), 0, v)

    def test_zero_inset_and_token_pass(self):
        for v in ("0", "-2px", "var(--focus-offset)"):
            self.assertEqual(self._errors("outline-offset: %s;" % v), 0, v)
