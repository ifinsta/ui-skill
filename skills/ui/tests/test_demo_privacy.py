"""Static specimens must not collect or serialize sensitive user input."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"


class Inputs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inputs = {}
        self.fields = {}
        self.forms = []
        self.named = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "form":
            self.forms.append(attrs)
        if tag in {"input", "button", "select", "textarea"} and "name" in attrs:
            self.named.append((tag, attrs))
        if tag == "input" and "id" in attrs:
            self.inputs[attrs["id"]] = attrs
        if tag in {"input", "textarea"} and "id" in attrs:
            self.fields[attrs["id"]] = attrs


class DemoPrivacyTests(unittest.TestCase):
    def test_sensitive_fields_are_readonly_and_not_submitted(self):
        cases = [
            ("signin.html", ("si-email", "si-pass"), "dashboard.html", set()),
            ("checkout.html", ("email", "cc", "exp", "cvc"), "states.html#paid", {"method"}),
        ]
        for filename, ids, action, allowed in cases:
            with self.subTest(page=filename):
                parser = Inputs()
                parser.feed((EXAMPLES / filename).read_text(encoding="utf-8"))
                self.assertEqual(len(parser.forms), 1)
                self.assertEqual(parser.forms[0]["action"], action)
                self.assertEqual({a["name"] for _, a in parser.named}, allowed)
                for field in ids:
                    attrs = parser.inputs[field]
                    self.assertIn("readonly", attrs)
                    self.assertNotIn("name", attrs)
                    self.assertEqual(attrs.get("autocomplete"), "off")

    def test_health_note_is_illustrative_readonly_and_not_submitted(self):
        parser = Inputs()
        parser.feed((EXAMPLES / "health-inclusive.html").read_text(encoding="utf-8"))
        self.assertEqual(parser.forms, [])
        sensitive_named = [item for item in parser.named if not (
            item[0] == "input" and item[1].get("type") == "radio" and item[1].get("name") == "theme"
        )]
        self.assertEqual(sensitive_named, [])
        note = parser.fields.get("care-note")
        self.assertIsNotNone(note)
        self.assertIn("readonly", note)
        self.assertNotIn("name", note)

    def test_demo_email_addresses_use_reserved_domains(self):
        for filename in ("signin.html", "checkout.html", "mobile.html", "dashboard.html", "index.html"):
            with self.subTest(page=filename):
                text = (EXAMPLES / filename).read_text(encoding="utf-8")
                self.assertNotIn("@halden.studio", text.lower())


if __name__ == "__main__":
    unittest.main()
