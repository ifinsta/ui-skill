/* contrast-lab.js — a live WCAG contrast checker for the appearance example.
   Two hex inputs in, one ratio and four pass/fail results out. No dependencies.
   The same maths runs in scripts/contrast.py, which gates the shipped tokens. */
(function () {
  "use strict";
  var form = document.querySelector("[data-contrast-lab]");
  if (!form) return;
  var fg = form.querySelector("[data-lab-fg]");
  var bg = form.querySelector("[data-lab-bg]");
  var value = form.querySelector("[data-lab-ratio]");
  var sample = form.querySelector("[data-lab-sample]");
  var rows = {
    normal: form.querySelector("[data-lab-normal]"),
    large: form.querySelector("[data-lab-large]"),
    enhanced: form.querySelector("[data-lab-enhanced]"),
    ui: form.querySelector("[data-lab-ui]")
  };

  function parse(text) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h.replace(/./g, function (c) { return c + c; });
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
  }
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(c) { return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function mark(el, pass, label) {
    el.textContent = (pass ? "Pass: " : "Fail: ") + label;
    el.className = "c-status " + (pass ? "c-status--ok" : "c-status--bad");
  }
  function update() {
    var a = parse(fg.value), b = parse(bg.value);
    fg.setAttribute("aria-invalid", a ? "false" : "true");
    bg.setAttribute("aria-invalid", b ? "false" : "true");
    if (!a || !b) { value.textContent = "Enter two hex colours"; return; }
    var r = ratio(a, b);
    value.textContent = (Math.floor(r * 100) / 100).toFixed(2) + ":1";
    sample.style.setProperty("--sample-fg", "#" + fg.value.replace("#", ""));
    sample.style.setProperty("--sample-bg", "#" + bg.value.replace("#", ""));
    mark(rows.normal, r >= 4.5, "normal text, 4.5:1");
    mark(rows.large, r >= 3, "large text, 3:1");
    mark(rows.ui, r >= 3, "icons and control edges, 3:1");
    mark(rows.enhanced, r >= 7, "enhanced (AAA), 7:1");
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  fg.addEventListener("input", update);
  bg.addEventListener("input", update);
  update();
})();
