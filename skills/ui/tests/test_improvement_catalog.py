"""The improvement catalog remains exactly 1,000 unique, sequential ideas."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[3]
CATALOG = ROOT / "IMPROVEMENT_CATALOG.md"


class ImprovementCatalogTests(unittest.TestCase):
    def test_exactly_one_thousand_unique_sequential_ideas(self):
        text = CATALOG.read_text(encoding="utf-8")
        text = text.split("## 1. Human-centred foundation and ethics", 1)[1]
        matches = re.findall(r"^(\d+)\. (.+)$", text, flags=re.M)
        numbers = [int(number) for number, _ in matches]
        ideas = [idea.strip() for _, idea in matches]
        self.assertEqual(numbers, list(range(1, 1001)))
        self.assertEqual(len(ideas), len(set(ideas)))

    def test_condition_context_section_has_expected_coverage(self):
        text = CATALOG.read_text(encoding="utf-8")
        section = text.split("## 4. Empowering interfaces across illness and disability contexts", 1)[1]
        section = section.split("## 5. Cognitive, neurological and mental-health", 1)[0]
        subsections = re.findall(r"^### 4\.\d+ .+ \(6\)$", section, flags=re.M)
        ideas = re.findall(r"^\d+\. ", section, flags=re.M)
        self.assertEqual(len(subsections), 40)
        self.assertEqual(len(ideas), 240)


if __name__ == "__main__":
    unittest.main()
