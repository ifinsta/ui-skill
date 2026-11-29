"""Static specimens must not collect or serialize sensitive user input."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"


class Inputs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inputs = {}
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

    def test_demo_email_addresses_use_reserved_domains(self):
        for filename in ("signin.html", "checkout.html", "mobile.html", "dashboard.html", "index.html"):
            with self.subTest(page=filename):
                text = (EXAMPLES / filename).read_text(encoding="utf-8")
                self.assertNotIn("@halden.studio", text.lower())


if __name__ == "__main__":
    unittest.main()
