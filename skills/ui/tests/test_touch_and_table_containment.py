"""A small button honours the touch minimum, and a table's scroll box contains its cell content."""
import re
import unittest
from pathlib import Path

CSS = Path(__file__).resolve().parents[1] / "assets" / "css" / "components"


def rule(text: str, selector: str) -> str:
    match = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", text)
    assert match, f"{selector} has no rule"
    return match.group(1)


class TouchAndTableContainment(unittest.TestCase):
    def test_small_button_follows_the_touch_minimum(self):
        body = rule((CSS / "button.css").read_text(encoding="utf-8"), ".c-button--sm")
        self.assertIn("--density-control-min", body, "a small button must not stay below the 44px touch minimum")

    def test_table_wrap_contains_absolutely_positioned_cell_content(self):
        body = rule((CSS / "table.css").read_text(encoding="utf-8"), ".c-table-wrap")
        self.assertRegex(body, r"position:\s*relative", "a visually hidden label in a cell must not widen the page")


if __name__ == "__main__":
    unittest.main()
