/* demos.js — behaviour for the motion example page only. No dependencies.
   Hooks: data-demo="ease" | "replay" | "pause" | "shuffle". */
(function () {
  "use strict";
  var reduced = function () { return window.ui && window.ui.motionReduced ? window.ui.motionReduced() : false; };

  // Easing tracks: one button runs every puck so curves can be compared.
  document.querySelectorAll('[data-demo="ease"]').forEach(function (btn) {
    var scope = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", function () {
      var tracks = scope.querySelectorAll(".c-ease");
      var running = tracks[0] && tracks[0].classList.contains("is-run");
      tracks.forEach(function (t) { t.classList.toggle("is-run", !running); });
      btn.setAttribute("aria-pressed", running ? "false" : "true");
    });
  });

  // Replay: restart CSS animations inside a target by re-inserting it.
  document.querySelectorAll('[data-demo="replay"]').forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("aria-controls"));
      var clone = target.cloneNode(true);
      target.replaceWith(clone);
    });
  });

  // Pause: any looping animation longer than 5 s needs one (WCAG 2.2.2).
  document.querySelectorAll('[data-demo="pause"]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute("aria-controls"));
    var label = btn.querySelector(".c-button__label");
    btn.addEventListener("click", function () {
      var paused = target.getAttribute("data-paused") === "true";
      target.setAttribute("data-paused", paused ? "false" : "true");
      btn.setAttribute("aria-pressed", paused ? "false" : "true");
      if (label) label.textContent = paused ? "Pause" : "Play";
    });
  });

  // Shuffle with the View Transitions API: items glide to new places.
  document.querySelectorAll('[data-demo="shuffle"]').forEach(function (btn) {
    var list = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", function () {
      var swap = function () {
        var items = Array.prototype.slice.call(list.children);
        for (var i = items.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = items[i]; items[i] = items[j]; items[j] = t;
        }
        items.forEach(function (el) { list.appendChild(el); });
      };
      if (document.startViewTransition && !reduced()) document.startViewTransition(swap);
      else swap();
    });
  });
})();
