"""Run with RUN_PRINT_RENDER=1 to exercise actual Chrome -> PDF -> preflight."""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
SCRIPTS = SKILL / "scripts"
EXAMPLES = SKILL / "print" / "examples"


class BrowserRenderTests(unittest.TestCase):
    @unittest.skipUnless(os.environ.get("RUN_PRINT_RENDER") == "1", "Set RUN_PRINT_RENDER=1")
    def test_press_export_end_to_end(self):
        samples = (("newsletter", "a4", 2), ("brochure", "a5", 2),
                   ("business-card", "business-card", 1), ("poster", "a3-poster", 1),
                   ("certificate", "certificate", 1), ("invoice", "us-letter", 1),
                   ("receipt", "receipt-80", 1), ("ticket", "ticket", 1),
                   ("product-label", "label-100x75", 1), ("invitation", "a5", 1),
                   ("annual-report", "a4", 2))
        with tempfile.TemporaryDirectory() as folder:
            for name, preset, pages in samples:
                with self.subTest(name=name):
                    pdf = Path(folder) / f"{name}.pdf"
                    cmd = [sys.executable, str(SCRIPTS / "print_export.py"),
                           str(EXAMPLES / f"{name}.html"), "--preset", preset,
                           "--mode", "press", "--marks", "--out", str(pdf)]
                    finished = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
                    self.assertEqual(finished.returncode, 0, finished.stdout + finished.stderr)
                    import fitz
                    with fitz.open(str(pdf)) as doc:
                        self.assertEqual(len(doc), pages)
                    check = subprocess.run([sys.executable, str(SCRIPTS / "print_preflight.py"),
                                            str(pdf), "--preset", preset, "--mode", "press"],
                                           capture_output=True, text=True)
                    self.assertEqual(check.returncode, 0, check.stdout + check.stderr)


if __name__ == "__main__":
    unittest.main()
