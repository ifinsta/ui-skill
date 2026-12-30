"""Guards for the visual-accessibility contract: shapes, dashes, enhanced
contrast, warm theme, the 12 px floor and the preference hooks."""
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSS = ROOT / "assets/css"
sys.path.insert(0, str(ROOT / "scripts"))
import contrast as C  # noqa: E402


def run(*args):
    return subprocess.run([sys.executable, *args], capture_output=True, text=True, cwd=ROOT)


class VisualAccessibilityTests(unittest.TestCase):
    def test_cvd_gate_passes(self):
        r = run("scripts/cvd.py")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_status_variants_have_distinct_shapes(self):
        fb = (CSS / "components/feedback.css").read_text()
        shapes = [re.search(rf"\.c-status--{n}\s*\{{[^}}]*--status-shape:\s*(url\([^;]+\));", fb) for n in ("ok", "warn", "bad", "info")]
        self.assertTrue(all(shapes))
        self.assertEqual(len({m.group(1) for m in shapes}), 4)

    def test_chart_series_have_distinct_dashes(self):
        dt = (CSS / "components/data.css").read_text()
        dashes = re.findall(r"\.c-chart__s([234])\s*\{[^}]*--dash:\s*([^;]+);", dt)
        self.assertEqual(len(dashes), 3)
        self.assertEqual(len({d for _, d in dashes}), 3)

    def test_min_text_rule_flags_small_type(self):
        with tempfile.TemporaryDirectory() as directory:
            d = Path(directory).resolve()
            (d / "bad.css").write_text(
                "@layer components {\n  .c-x { font-size: 11px; }\n}\n", encoding="utf-8"
            )
            r = run("scripts/check.py", "--css", str(d), "--no-contrast")
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
            self.assertIn("css/min-text", r.stdout + r.stderr)

    def test_text_tokens_never_below_12px(self):
        tokens = (CSS / "tokens.css").read_text()
        for name, val in re.findall(r"--text-([\w-]+):\s*([\d.]+)rem", tokens):
            self.assertGreaterEqual(float(val) * 16, 12, name)

    def test_enhanced_contrast_reaches_7_to_1(self):
        raw = "\n".join((CSS / f).read_text() for f in ("tokens.css", "themes.css"))
        blocks = C.parse_blocks(raw)
        for mode in ("light", "dark", "dim", "warm"):
            th = C.Theme(blocks, mode, None, enhanced=True)
            for fg, bg in (("fg-muted", "bg-surface"), ("fg-faint", "bg-canvas"), ("fg-accent", "bg-surface"), ("fg-ok", "bg-ok")):
                f = C.over(th.color(C.token(fg)), th.color(C.token(bg)))
                self.assertGreaterEqual(C.wcag_ratio(f, th.color(C.token(bg))), 7, f"{mode} {fg}/{bg}")

    def test_warm_is_a_real_mode(self):
        self.assertIn("warm", C.MODES)
        self.assertIn("warm", (ROOT / "assets/js/theme.js").read_text())

    def test_preference_hooks_exist(self):
        js = (ROOT / "assets/js/ui.js").read_text()
        for hook in ("pref-toggle", "prefs-reset"):
            self.assertIn(hook, js)
        for axis in ('text:', 'contrast:'):
            self.assertIn(axis, (ROOT / "assets/js/theme.js").read_text())

    def test_default_body_is_16px_and_controls_44px(self):
        themes = (CSS / "themes.css").read_text()
        root = re.search(r":root, \[data-density=\"comfortable\"\] \{(.*?)\n  \}", themes, re.S).group(1)
        self.assertIn("--density-text: var(--text-base)", root)
        self.assertIn("--density-control-base: var(--size-control-lg)", root)


if __name__ == "__main__":
    unittest.main()
