"""Truthfulness regressions for static example specimens."""
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"


class Progressbars(HTMLParser):
    def __init__(self):
        super().__init__()
        self.bars = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("role") == "progressbar" and "aria-valuenow" in attrs:
            self.bars.append(attrs)


class ExampleIntegrityTests(unittest.TestCase):
    def test_static_progress_fill_matches_announced_value(self):
        css = (EXAMPLES / "examples.css").read_text(encoding="utf-8")
        modifiers = {}
        for name, percent in re.findall(
            r"\.(c-progress--[a-z-]+)\s*\{\s*--progress:\s*(\d+)%", css
        ):
            modifiers.setdefault(int(percent), set()).add(name)

        checked = 0
        for page in EXAMPLES.glob("*.html"):
            parser = Progressbars()
            parser.feed(page.read_text(encoding="utf-8"))
            for bar in parser.bars:
                if any(key.startswith("data-agent-") for key in bar):
                    continue  # Dynamic agent meters are set through CSSOM.
                value = int(float(bar["aria-valuenow"]))
                if value == 0:
                    continue
                classes = set(bar.get("class", "").split())
                self.assertTrue(
                    classes & modifiers.get(value, set()),
                    f"{page.name}: visible progress for {value}% does not match aria-valuenow",
                )
                checked += 1
        self.assertGreaterEqual(checked, 5)


if __name__ == "__main__":
    unittest.main()
