/* scene.js — a dependency-free WebGL scene that behaves like a good citizen.
   Markup: <div class="c-canvas-stage" data-scene tabindex="0" role="img" aria-label="…">
             <canvas></canvas><p class="c-canvas-stage__fallback" hidden>…</p></div>
   What it demonstrates (see references/3d.md):
     * colours come from theme tokens and update when the theme changes
     * device pixel ratio is capped, the canvas resizes with its box
     * rendering pauses offscreen, in background tabs, and on request
     * reduced motion: no auto-rotation, one still frame, still interactive
     * keyboard (arrow keys, +/-) and pointer orbit; a text fallback if WebGL is missing */
(function () {
  "use strict";

  // ---------- tiny matrix helpers (column-major 4x4) ----------
  function perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function multiply(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function rotX(t) { var c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
  function rotY(t) { var c = Math.cos(t), s = Math.sin(t); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
  function translate(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }

  // ---------- geometry: a torus knot (p=2, q=3) as a tube ----------
  function torusKnot(segs, sides, radius, tube) {
    var pos = [], nor = [], idx = [];
    function knot(u) {
      var p = 2, q = 3, cu = Math.cos(u), su = Math.sin(u), quOverP = q / p * u, cs = Math.cos(quOverP);
      return [radius * (2 + cs) * 0.5 * cu, radius * (2 + cs) * su * 0.5, radius * Math.sin(quOverP) * 0.5];
    }
    for (var i = 0; i <= segs; i++) {
      var u = i / segs * Math.PI * 4, p1 = knot(u), p2 = knot(u + 0.01);
      var T = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
      var N = [p2[0] + p1[0], p2[1] + p1[1], p2[2] + p1[2]];
      var B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
      N = [B[1] * T[2] - B[2] * T[1], B[2] * T[0] - B[0] * T[2], B[0] * T[1] - B[1] * T[0]];
      var lb = Math.hypot(B[0], B[1], B[2]), ln = Math.hypot(N[0], N[1], N[2]);
      for (var j = 0; j <= sides; j++) {
        var v = j / sides * Math.PI * 2, cx = -tube * Math.cos(v), cy = tube * Math.sin(v);
        var nx = (cx * N[0] / ln + cy * B[0] / lb), ny = (cx * N[1] / ln + cy * B[1] / lb), nz = (cx * N[2] / ln + cy * B[2] / lb);
        pos.push(p1[0] + nx, p1[1] + ny, p1[2] + nz);
        var l = Math.hypot(nx, ny, nz) || 1;
        nor.push(nx / l, ny / l, nz / l);
      }
    }
    for (i = 0; i < segs; i++) for (j = 0; j < sides; j++) {
      var a = i * (sides + 1) + j, b = (i + 1) * (sides + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
  }

  var VS = "attribute vec3 p;attribute vec3 n;uniform mat4 mvp;uniform mat4 model;varying vec3 vn;varying vec3 vp;" +
    "void main(){vn=mat3(model)*n;vp=(model*vec4(p,1.)).xyz;gl_Position=mvp*vec4(p,1.);}";
  var FS = "precision mediump float;varying vec3 vn;varying vec3 vp;uniform vec3 base;uniform vec3 rim;uniform vec3 key;" +
    "void main(){vec3 N=normalize(vn);vec3 L=normalize(vec3(.4,.8,.6));vec3 V=normalize(vec3(0.,0.,4.)-vp);" +
    "float d=max(dot(N,L),0.);float s=pow(max(dot(reflect(-L,N),V),0.),32.);float r=pow(1.-max(dot(N,V),0.),2.5);" +
    "vec3 c=base*(.28+.72*d)+key*s*.55+rim*r*.9;gl_FragColor=vec4(c,1.);}";

  function readColor(stage, token) {
    var probe = document.createElement("span");
    probe.className = "u-visually-hidden";
    stage.appendChild(probe);
    probe.style.color = "var(" + token + ")"; // CSSOM, allowed by a strict CSP
    var m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0];
    probe.remove();
    return [m[0] / 255, m[1] / 255, m[2] / 255];
  }

  document.querySelectorAll("[data-scene]").forEach(function (stage) {
    var canvas = stage.querySelector("canvas");
    var fallback = stage.querySelector(".c-canvas-stage__fallback");
    var gl = canvas.getContext("webgl", { antialias: true, alpha: true, powerPreference: "low-power" });
    if (!gl) { canvas.hidden = true; if (fallback) fallback.hidden = false; return; }

    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    var geo = torusKnot(220, 18, 1, 0.22);
    function buffer(data, attr, size) {
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, attr); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    buffer(geo.pos, "p", 3);
    buffer(geo.nor, "n", 3);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);
    var u = { mvp: gl.getUniformLocation(prog, "mvp"), model: gl.getUniformLocation(prog, "model"),
      base: gl.getUniformLocation(prog, "base"), rim: gl.getUniformLocation(prog, "rim"), key: gl.getUniformLocation(prog, "key") };
    gl.enable(gl.DEPTH_TEST);

    var colors;
    function theme() {
      colors = { base: readColor(stage, "--color-bg-accent"), rim: readColor(stage, "--color-viz-2"), key: readColor(stage, "--color-fg-default") };
      draw();
    }

    var rx = -0.35, ry = 0.6, zoom = 5.4, last = 0, visible = true, paused = false, frame = 0;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    function reduced() { return window.ui && window.ui.motionReduced ? window.ui.motionReduced() : reduce.matches; }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2); // cap: 3x screens cost 2.25x the pixels for no visible gain
      var w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      draw();
    }
    function draw() {
      if (!colors) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var model = multiply(rotY(ry), rotX(rx));
      var view = translate(0, 0, -zoom);
      var proj = perspective(0.7, canvas.width / Math.max(canvas.height, 1), 0.1, 100);
      gl.uniformMatrix4fv(u.model, false, model);
      gl.uniformMatrix4fv(u.mvp, false, multiply(proj, multiply(view, model)));
      gl.uniform3fv(u.base, colors.base); gl.uniform3fv(u.rim, colors.rim); gl.uniform3fv(u.key, colors.key);
      gl.drawElements(gl.TRIANGLES, geo.idx.length, gl.UNSIGNED_SHORT, 0);
    }
    function loop(t) {
      frame = 0;
      var dt = last ? Math.min(t - last, 50) : 16; last = t;
      ry += dt * 0.00035;
      draw();
      schedule();
    }
    function schedule() {
      if (!frame && visible && !paused && !reduced() && !document.hidden) frame = requestAnimationFrame(loop);
      else last = 0;
    }

    // Interaction: drag to orbit, arrows to rotate, +/- to zoom.
    var drag = null;
    stage.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", function (e) {
      if (!drag) return;
      ry += (e.clientX - drag.x) * 0.01; rx += (e.clientY - drag.y) * 0.01;
      rx = Math.max(-1.4, Math.min(1.4, rx)); drag = { x: e.clientX, y: e.clientY }; draw();
    });
    stage.addEventListener("pointerup", function () { drag = null; });
    stage.addEventListener("keydown", function (e) {
      var k = { ArrowLeft: [0, -0.15], ArrowRight: [0, 0.15], ArrowUp: [-0.15, 0], ArrowDown: [0.15, 0] }[e.key];
      if (k) { rx = Math.max(-1.4, Math.min(1.4, rx + k[0])); ry += k[1]; }
      else if (e.key === "+" || e.key === "=") zoom = Math.max(2.8, zoom - 0.3);
      else if (e.key === "-") zoom = Math.min(7, zoom + 0.3);
      else return;
      e.preventDefault(); draw();
    });

    // Power: stop when offscreen or hidden.
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; schedule(); }).observe(stage);
    document.addEventListener("visibilitychange", schedule);
    reduce.addEventListener("change", schedule);
    new ResizeObserver(resize).observe(stage);
    new MutationObserver(function () { theme(); schedule(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-brand", "data-motion"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);

    var pauseBtn = document.querySelector('[data-scene-pause][aria-controls="' + stage.id + '"]');
    if (pauseBtn) pauseBtn.addEventListener("click", function () {
      paused = !paused;
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      var label = pauseBtn.querySelector(".c-button__label");
      if (label) label.textContent = paused ? "Play" : "Pause";
      schedule();
    });

    theme();
    resize();
    schedule();
  });
})();
