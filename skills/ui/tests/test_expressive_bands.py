"""Guards for the solid-colour bands (c-band--brand, c-band--ink).

The contrast gate checks token pairs, not composed pages. In a colour field the
band owns the text colour, so headings must inherit it; otherwise a dark-theme
heading lands light-on-light. Source-level guard, not a rendering test."""
import pathlib
import re
import unittest

CSS = pathlib.Path(__file__).resolve().parents[1] / "assets/css/components/marketing.css"


class ExpressiveBands(unittest.TestCase):
    def test_headings_inherit_band_colour(self):
        css = CSS.read_text(encoding="utf-8")
        for band in ("c-band--brand", "c-band--ink"):
            pattern = r"\." + re.escape(band) + r" :is\(h1, h2, h3, h4\)[^{]*\{[^}]*color:\s*inherit"
            self.assertRegex(css, pattern, band + " must reset heading colour")

    def test_bands_use_token_colours_only(self):
        css = CSS.read_text(encoding="utf-8")
        for band in ("c-band--brand", "c-band--ink"):
            for decl in re.findall(r"\." + re.escape(band) + r" \{([^}]*)\}", css):
                self.assertNotRegex(decl, r"#[0-9a-fA-F]{3,8}|rgb\(|hsl\(")
                self.assertNotRegex(decl, r"gradient")


if __name__ == "__main__":
    unittest.main()
