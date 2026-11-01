/* assistant.js — a simulated voice assistant. No dependencies, no servers of
   our own: it uses only browser APIs.

     Portrait     a realistic head drawn as a fine point cloud: hair, brows,
                  almond eyes, a broad nose, full lips, a slight smile. It
                  blinks and follows the pointer. Its mouth mirrors your voice
                  while you dictate or talk (open by loudness, shape by pitch)
                  and lip-syncs its own replies. Colours from tokens.
     Hearing      getUserMedia + Web Audio AnalyserNode (levels, 8 bands).
     Listening    Web Speech API SpeechRecognition (interim + final text).
                  Not every browser has it; typing always works.
     Speaking     speechSynthesis, words revealed on boundary events, with a
                  timed fallback. Can be muted; captions are always shown.
     Brain        a small intent matcher that really acts on the page: theme,
                  brand, timers, maths, time, navigation, dictation.
     Dictation    continuous recognition into an editor, with spoken
                  punctuation and "scratch that".
     Demo         "Try a demo" simulates a speaker, so the whole loop can be
                  seen without a microphone or permission.

   Keyboard: Space toggles listening (outside text fields), Escape stops
   everything. Reduced motion: no rotation, small displacement. */
(function () {
  "use strict";

  const root = document.querySelector("[data-voice]");
  if (!root) return;
  const $ = (s) => root.querySelector(s) || document.querySelector(s);
  const els = {
    canvas: $(".c-voice__portrait"),
    stateLabel: $("[data-voice-state]"),
    timer: $("[data-voice-timer]"),
    caption: $(".c-voice__caption"),
    mic: $("[data-voice-mic]"),
    speakToggle: $("[data-voice-speak]"),
    log: $(".c-voice__log"),
    editor: $(".c-voice__editor"),
    typeForm: $("[data-voice-type]"),
    typeInput: $("[data-voice-type] input"),
    notice: $("[data-voice-notice]"),
    modeInputs: document.querySelectorAll('input[name="voice-mode"]'),
  };
  const html = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => html.getAttribute("data-motion") === "reduce" ||
    (reduceQuery.matches && html.getAttribute("data-motion") !== "full");
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSpeak = "speechSynthesis" in window;

  /* ===================================================================
     State
     =================================================================== */
  const S = {
    state: "idle",          // idle | listening | thinking | speaking | error
    mode: "chat",           // chat | dictation
    voiceOn: canSpeak,
    level: 0,               // smoothed 0..1
    bands: new Float32Array(8),
    speakEnv: 0,            // speaking envelope 0..1
    mouthOpen: 0,           // portrait mouth rig: 0 closed .. 1 wide open
    mouthWide: 1,           // vowel shape: 0.7 round ("oo") .. 1.25 wide ("ee")
    wordPulse: 0,           // a pulse per dictated or spoken word
    think: 0,               // thinking blend 0..1
    listenBlend: 0,
    demo: null,             // active demo simulation
    timerEnd: 0,
    pendingNav: null,
  };

  function setState(next, label) {
    S.state = next;
    root.setAttribute("data-state", next);
    const words = { idle: "Ready", listening: S.mode === "dictation" ? "Dictating" : "Listening", thinking: "Thinking", speaking: "Speaking", error: "Needs attention" };
    els.stateLabel.textContent = label || words[next];
    const on = next === "listening";
    els.mic.setAttribute("aria-pressed", on ? "true" : "false");
    els.mic.setAttribute("aria-label", on ? "Stop listening" : (S.mode === "dictation" ? "Start dictation" : "Start listening"));
    wake();
  }

  /* ===================================================================
     Portrait renderer: a realistic head drawn as a fine point cloud.
     The surface is an ellipsoid sculpted by facial features (Gaussian
     bumps in yaw/pitch space), sampled evenly (no rows). Each frame every
     dot is rotated, lit (soft key light, ambient, a little specular) and
     drawn as a halftone: shadow (or light, in dark themes) grows the dot.
     Hair, brows, eyes, nostrils and lips are extra ink.
     The mouth is a small rig: open (jaw drop + cavity) and wide (vowel
     shape). It mirrors your voice while you dictate or talk and lip-syncs
     the assistant's own replies.
     =================================================================== */
  // Realistic WebGL2 head when available; the 2D point portrait otherwise.
  const head3d = (window.UIHead && window.UIHead.supported)
    ? window.UIHead.create(els.canvas, { host: root, reduced, onTap: () => toggleListening() })
    : null;
  const portrait = head3d ? null : (function () {
    const canvas = els.canvas;
    const ctx = canvas.getContext("2d");
    const EYE_A = 0.30, EYE_B = 0.17, MOUTH_B = -0.47, MOUTH_W = 0.17, JAW_DROP = 0.075;

    const g = (a, b, a0, b0, sa, sb) => Math.exp(-(((a - a0) / sa) ** 2 + ((b - b0) / sb) ** 2));
    const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    const FEATURES = [
      // a0, b0, sa, sb, amount   (yaw/pitch in radians, amount in head radii)
      [0, 0.05, 0.07, 0.18, 0.07],                                         // nose bridge
      [0, -0.16, 0.11, 0.09, 0.15],                                        // nose tip (broad)
      [0.12, -0.21, 0.06, 0.05, 0.06], [-0.12, -0.21, 0.06, 0.05, 0.06],   // alar wings
      [0, -0.33, 0.05, 0.05, -0.025],                                      // philtrum
      [EYE_A, EYE_B, 0.14, 0.08, -0.11], [-EYE_A, EYE_B, 0.14, 0.08, -0.11], // eye sockets
      [EYE_A, EYE_B - 0.005, 0.08, 0.045, 0.05], [-EYE_A, EYE_B - 0.005, 0.08, 0.045, 0.05], // eyeballs
      [0.3, 0.3, 0.17, 0.05, 0.045], [-0.3, 0.3, 0.17, 0.05, 0.045],       // brow ridge
      [0, 0.6, 0.55, 0.3, 0.035],                                          // forehead
      [0.55, -0.04, 0.17, 0.13, 0.06], [-0.55, -0.04, 0.17, 0.13, 0.06],   // cheekbones
      [0.42, -0.3, 0.14, 0.12, -0.015], [-0.42, -0.3, 0.14, 0.12, -0.015], // cheek planes
      [0.22, -0.4, 0.06, 0.08, -0.02], [-0.22, -0.4, 0.06, 0.08, -0.02],   // nasolabial folds
      [0, -0.42, 0.17, 0.04, 0.065],                                       // upper lip (full)
      [0, -0.53, 0.15, 0.045, 0.07],                                       // lower lip (full)
      [0, -0.68, 0.13, 0.06, -0.015],                                      // mentolabial fold
      [0, -0.82, 0.17, 0.09, 0.06],                                        // chin
      [1.42, 0.06, 0.07, 0.15, 0.05], [-1.42, 0.06, 0.07, 0.15, 0.05],     // ears
    ];
    // The mouth line curves up at the corners: a slight, natural smile.
    const mouthLine = (a) => MOUTH_B + 1.1 * a * a;
    // The jaw hinges along the mouth line between the lips, then runs flat to the cheeks.
    const jawLine = (a) => mouthLine(Math.min(Math.abs(a), MOUTH_W));
    function headPoint(a, b) {
      let r = 1;
      for (const f of FEATURES) r += f[4] * g(a, b, f[0], f[1], f[2], f[3]);
      const cb = Math.cos(b);
      const front = Math.max(0, Math.cos(a));
      let x = Math.sin(a) * cb * r * 0.72;
      let y = Math.sin(b) * r * (1 + 0.12 * smooth(0, 0.9, -b) * front) * (1 - 0.05 * smooth(0.5, 1.3, b)); // longer lower face, lower crown
      let z = Math.cos(a) * cb * r * 0.9;
      if (Math.abs(a) > Math.PI / 2) z *= 1.12;                               // rounded back of the skull
      const jaw = smooth(0.1, 0.95, -b);
      x *= 1 - 0.36 * jaw * (0.35 + 0.65 * front);                            // jaw tapers to the chin
      x *= 1 + 0.04 * g(a, b, 0.6, 0, 0.5, 0.3) + 0.04 * g(a, b, -0.6, 0, 0.5, 0.3); // fuller cheeks
      return [x, y, z];
    }
    function normalAt(a, b) {
      const e = 0.008;
      const p1 = headPoint(a + e, b), p2 = headPoint(a - e, b), p3 = headPoint(a, b + e), p4 = headPoint(a, b - e);
      const du = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
      const dv = [p3[0] - p4[0], p3[1] - p4[1], p3[2] - p4[2]];
      let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      const p = headPoint(a, b), len = Math.hypot(n[0], n[1], n[2]) || 1;
      n = [n[0] / len, n[1] / len, n[2] / len];
      if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = [-n[0], -n[1], -n[2]];
      return n;
    }
    // Hairline: high at the centre, curving back at the temples, low over the ears.
    function hairAt(a, b) {
      const aa = Math.abs(a);
      const line = aa < 0.75 ? 0.6 - 0.12 * Math.sin((aa / 0.75) * Math.PI / 2) + 0.04 * Math.cos(aa * 9) * 0.3
                 : aa < 1.25 ? 0.48 - 0.26 * smooth(0.75, 1.25, aa)
                 : 0.22 - 0.18 * smooth(1.25, 2.2, aa);
      return smooth(line - 0.02, line + 0.05, b) * (aa > 1.3 && aa < 1.58 && b < 0.3 ? 0 : 1); // spare the ears
    }

    const pts = [];
    const rand = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    // An even point cloud (Fibonacci sphere) mapped onto the sculpted head:
    // no rows, no engraving lines, just a fine, uniform scatter like a scan.
    const N = 22000, golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const yy = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = golden * i;
      const a = Math.atan2(Math.cos(th) * rr, Math.sin(th) * rr);
      const b = Math.asin(yy) * 1.05;
      if (b < -1.02 || b > 1.52) continue;
      if (Math.abs(a) > 2.3) continue;                                     // the back is never seen
      if (b < -0.85 && Math.abs(a) > 1.3) continue;                        // nothing under the skull
      const p = headPoint(a, b);
      const n = normalAt(a, b);
      const ml = mouthLine(a);
      const inMouthX = Math.abs(a) < MOUTH_W + 0.04;
      const soft = 0.02 + 0.16 * smooth(MOUTH_W, 0.6, Math.abs(a));       // crisp at the lips, soft over the cheeks
      const jawW = smooth(0, soft, jawLine(a) - b) * (1 - smooth(0.32, 0.9, Math.abs(a)));
      const upperW = Math.abs(a) < MOUTH_W ? smooth(0.09, 0, b - ml) * (b > ml ? 1 : 0) : 0;
      const eyeL = Math.hypot((a - EYE_A) / 0.1, (b - EYE_B) / 0.06), eyeR = Math.hypot((a + EYE_A) / 0.1, (b - EYE_B) / 0.06);
      pts.push({
        p, n, a, b, jawW, upperW,
        eye: Math.min(eyeL, eyeR) < 1.6, side: a > 0 ? 1 : -1,
        mouthZone: inMouthX && Math.abs(b - ml) < 0.12,
        ml, hair: hairAt(a, b) * (0.6 + 0.4 * rand(i, 3)), seed: rand(i, 1), seed2: rand(i, 2),
      });
    }
    // Floating motes around the head: a quiet halo that stirs with the voice.
    const motes = Array.from({ length: 140 }, (_, i) => ({
      a: rand(i, 7) * Math.PI * 2, b: (rand(i, 8) - 0.5) * 2.6, r: 1.12 + rand(i, 9) * 0.45, s: rand(i, 10),
    }));

    let colors = null, darkInk = true;
    function readColor(token) {
      const probe = document.createElement("span");
      probe.className = "u-visually-hidden";
      root.appendChild(probe);
      probe.style.color = "var(" + token + ")";
      const m = (getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
      probe.remove();
      return m.slice(0, 3);
    }
    function theme() {
      colors = { ink: readColor("--color-fg-default"), accent: readColor("--color-bg-accent") };
      const [r, gg, bb] = colors.ink;
      darkInk = (0.2126 * r + 0.7152 * gg + 0.0722 * bb) / 255 < 0.5;
    }
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const rgb = (c) => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";

    let w = 0, h = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
      canvas.width = w; canvas.height = h;
    }

    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let dragYaw = 0, dragPitch = 0, drag = null;
    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      look.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
      look.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.42)) / (r.height * 0.9)));
      if (drag) {
        dragYaw = Math.max(-0.75, Math.min(0.75, dragYaw + (e.clientX - drag.x) * 0.006));
        dragPitch = Math.max(-0.3, Math.min(0.3, dragPitch + (e.clientY - drag.y) * 0.004));
        drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
        drag.x = e.clientX; drag.y = e.clientY;
      }
      wake();
    }, { passive: true });
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", () => { const tap = drag && drag.moved < 6; drag = null; if (tap) toggleListening(); });

    let nextBlink = 2200, blinkStart = -1;
    const L = (() => { const v = [-0.45, 0.38, 0.81]; const l = Math.hypot(...v); return v.map((c) => c / l); })();
    const buckets = Array.from({ length: 14 }, () => []);

    function draw(t) {
      if (!colors) theme();
      const still = reduced();
      const amp = still ? 0.35 : 1;
      look.x += (look.tx - look.x) * 0.08;
      look.y += (look.ty - look.y) * 0.08;
      if (!drag) { dragYaw *= 0.985; dragPitch *= 0.985; }

      const th = S.think;
      const yaw = dragYaw + (still ? 0 : Math.sin(t * 0.00033) * 0.08) + look.x * 0.3 - th * 0.16;
      const pitch = -0.04 + dragPitch + look.y * 0.1 - th * 0.1 + S.listenBlend * 0.03;
      const roll = still ? 0 : Math.sin(t * 0.00027) * 0.025 + th * 0.05 + S.listenBlend * 0.03;
      const cyR = Math.cos(yaw), syR = Math.sin(yaw), cpR = Math.cos(pitch), spR = Math.sin(pitch), crR = Math.cos(roll), srR = Math.sin(roll);

      // Mouth rig (driven in tick): open 0..1, wide 0.7..1.25
      const open = amp * S.mouthOpen, wide = 1 + (S.mouthWide - 1) * amp;

      if (!still) {
        if (blinkStart < 0 && t > nextBlink) blinkStart = t;
        if (blinkStart >= 0 && t - blinkStart > 160) { blinkStart = -1; nextBlink = t + 2600 + Math.random() * 3600; }
      }
      const lid = blinkStart >= 0 ? Math.sin(((t - blinkStart) / 160) * Math.PI) : 0;
      const gazeA = look.x * 0.04 - th * 0.035;
      const gazeB = -look.y * 0.025 + th * 0.028;
      const scanB = 1.5 - ((t * 0.0011) % 3);

      ctx.clearRect(0, 0, w, h);
      const lean = 1 + S.listenBlend * 0.02;
      const R = Math.min(w / 2.05, h / 2.45) * lean;
      const cx = w / 2, cy = h * 0.47;
      const tint = Math.min(1, S.listenBlend * (0.25 + S.level * 1.2));
      const ink = mix(colors.ink, colors.accent, tint * 0.8);
      const base = R * 0.0056;

      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        // back faces first: hidden dots skip all the work below
        const n = q.n;
        const nx1 = n[0] * crR - n[1] * srR, ny1 = n[0] * srR + n[1] * crR;
        const ny2 = ny1 * cpR - n[2] * spR, nz2 = ny1 * spR + n[2] * cpR;
        const nx3 = nx1 * cyR + nz2 * syR, nz3 = -nx1 * syR + nz2 * cyR;
        if (nz3 < -0.02) continue;
        let [x, y, z] = q.p;
        if (!still) {                                                      // the cloud is alive: each dot breathes a little
          const k = 0.004 * Math.sin(t * 0.0016 + q.seed * 40) + S.level * 0.012 * Math.sin(t * 0.01 + q.seed * 60);
          x += q.n[0] * k; y += q.n[1] * k; z += q.n[2] * k;
        }
        let extra = 0;      // ink drawn on top of shading (hair, brows, eyes, lips, cavity)
        // --- mouth ---
        if (q.jawW > 0 && open > 0.002) { y -= open * JAW_DROP * q.jawW; z -= open * 0.02 * q.jawW; }
        if (q.upperW > 0 && open > 0.002) y += open * 0.012 * q.upperW;
        if (q.mouthZone) {
          // lips: darker than skin, strongest at the line, tapering at the corners
          const d = q.b - q.ml;
          if (Math.abs(q.a) < MOUTH_W * wide + 0.02) {
            const corner = 1 - smooth(MOUTH_W * wide * 0.6, MOUTH_W * wide + 0.02, Math.abs(q.a));
            extra += corner * (d > 0 ? 0.22 * smooth(0.075, 0.01, d) : 0.2 * smooth(-0.1, -0.015, d));
            extra += corner * 0.45 * Math.exp(-(d * d) / 0.00006) * (1 - open);   // the closed-mouth line
          }
        }
        // --- eyes ---
        if (q.eye) {
          const ea = q.side * EYE_A;
          const du = (q.a - ea) / 0.085, dvv = (q.b - EYE_B) / 0.034;
          const inLid = du * du + dvv * dvv < 1 - lid * 0.98;               // almond opening
          const dIris = Math.hypot(q.a - (ea + gazeA), (q.b - (EYE_B + gazeB)) * 1.2);
          if (inLid) extra += dIris < 0.024 ? 1.1 : dIris < 0.044 ? 0.8 : -0.3;  // pupil, iris, sclera
          const lidLine = Math.abs(dvv - (1 - lid * 2) * 0.95) < 0.35 && Math.abs(du) < 1.05;
          if (lidLine && q.b > EYE_B - 0.01) extra += 0.45;                  // upper lid and lashes
          if (Math.abs(du) < 1 && Math.abs(dvv + 1.1) < 0.3) extra += 0.12;  // lower lid
          const brow = Math.abs(q.b - (EYE_B + 0.115 + 0.03 * Math.cos(((q.a - ea) / 0.15) * 1.4))) < 0.018 && Math.abs(q.a - ea) < 0.15 && q.a * q.side > 0.12;
          if (brow) extra += 0.55 * (0.7 + 0.3 * q.seed);                   // eyebrows
        }
        // nostrils
        const nos = g(Math.abs(q.a), q.b, 0.075, -0.235, 0.025, 0.018);
        extra += nos * 0.7;
        // hair: dense, slightly irregular stipple
        extra += q.hair * 0.38;

        // --- rotate (roll, pitch, yaw) ---
        const x1 = x * crR - y * srR, y1 = x * srR + y * crR;
        const y2 = y1 * cpR - z * spR, z2 = y1 * spR + z * cpR;
        const x3 = x1 * cyR + z2 * syR, z3 = -x1 * syR + z2 * cyR;
        if (z3 < -0.1) continue;
        // --- light: soft key + ambient + a little specular (forehead, nose, cheekbones) ---
        const lam = Math.max(0, nx3 * L[0] + ny2 * L[1] + nz3 * L[2]);
        const rz = 2 * lam * nz3 - L[2];
        const spec = Math.pow(Math.max(0, rz), 18) * 0.28;
        let light = Math.min(1, 0.16 + 0.84 * lam + spec);
        if (th > 0.01) light = Math.min(1, light + th * 0.3 * Math.exp(-((q.b - scanB) ** 2) / 0.004));
        const rim = Math.pow(1 - Math.max(0, nz3), 3);                       // silhouette softening

        let tone;
        if (darkInk) tone = 0.3 + (1 - light) * 0.7 + extra * 1.25;
        else tone = 0.05 + light * 0.95 * (1 - Math.min(0.95, Math.max(0, extra) * 0.95)) + Math.max(0, -extra) * 0.25;
        tone = Math.max(0, Math.min(1, tone));
        // the silhouette and the chin dissolve into scattered points
        const edge = Math.max(rim * 0.9, smooth(-0.78, -1.02, q.b));
        if (q.seed2 < edge * 0.75) continue;
        tone *= 1 - 0.5 * edge;
        if (tone < 0.04) continue;
        const persp = 1 / (1 - z3 * 0.1);
        const px = cx + x3 * R * persp, py = cy - y2 * R * persp;
        const rad = base * persp * (0.55 + 0.85 * tone);
        buckets[Math.min(13, Math.floor(tone * 14))].push(px, py, rad);
      }
      // --- floating motes ---
      if (!still || S.state !== "idle") {
        ctx.fillStyle = rgb(ink);
        const stir = 1 + S.level * 0.35 + S.speakEnv * 0.15;
        ctx.globalAlpha = 0.18 + 0.25 * Math.max(S.level, S.speakEnv);
        ctx.beginPath();
        for (const m of motes) {
          const ang = m.a + t * 0.00006 * (0.5 + m.s);
          const rr = m.r * stir + 0.03 * Math.sin(t * 0.001 + m.s * 20);
          const mx = Math.sin(ang) * rr * 0.85, my = m.b * 0.62 + 0.05 * Math.sin(t * 0.0007 + m.s * 9), mz = Math.cos(ang) * rr;
          if (mz < -0.2 && Math.abs(mx) < 0.7) continue;                  // hidden behind the head
          const px = cx + mx * R, py = cy - my * R, rad = base * (0.45 + 0.5 * m.s);
          ctx.moveTo(px + rad, py);
          ctx.arc(px, py, rad, 0, 6.2832);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // --- mouth cavity: a recessed sheet of dots between the parted lips ---
      if (open > 0.06) {
        const halfW = MOUTH_W * (0.8 + 0.2 * wide) * (0.75 + 0.25 * wide);
        const rows = 12, cols = 34;
        for (let rI = 0; rI <= rows; rI++) {
          const v = rI / rows;                                              // 0 under the upper lip .. 1 at the lower lip
          for (let cI = 0; cI <= cols; cI++) {
            const u = (cI / cols) * 2 - 1;
            const shape = Math.sqrt(Math.max(0, 1 - u * u));
            if (shape < 0.15) continue;
            const a = u * halfW;
            const p = headPoint(a, mouthLine(a));
            let x = p[0], y = p[1] - v * open * JAW_DROP * shape - 0.004, z = p[2] - 0.05;
            const teeth = open > 0.3 && v < 0.3 && Math.abs(u) < 0.75;     // a hint of upper teeth
            const tone = darkInk ? (teeth ? 0.3 : 1) : (teeth ? 0.32 : 0);
            if (tone < 0.05) continue;
            const x1 = x * crR - y * srR, y1 = x * srR + y * crR;
            const y2 = y1 * cpR - z * spR, z2 = y1 * spR + z * cpR;
            const x3 = x1 * cyR + z2 * syR, z3 = -x1 * syR + z2 * cyR;
            const persp = 1 / (1 - z3 * 0.1);
            buckets[Math.min(13, Math.floor(tone * 14))].push(cx + x3 * R * persp, cy - y2 * R * persp, base * persp * (0.55 + 0.85 * tone));
          }
        }
      }
      ctx.fillStyle = rgb(ink);
      for (let k = 0; k < 14; k++) {
        const b = buckets[k];
        if (!b.length) continue;
        ctx.globalAlpha = 0.12 + 0.88 * ((k + 0.5) / 14);
        ctx.beginPath();
        for (let j = 0; j < b.length; j += 3) {
          ctx.moveTo(b[j] + b[j + 2], b[j + 1]);
          ctx.arc(b[j], b[j + 1], b[j + 2], 0, 6.2832);
        }
        ctx.fill();
        b.length = 0;
      }
      ctx.globalAlpha = 1;
    }
    return { draw, resize, theme, count: pts.length };
  })();

  /* ===================================================================
     Animation loop (sleeps when nothing changes)
     =================================================================== */
  let raf = 0, last = 0, idleFrames = 0;
  function wake() { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(t) {
    raf = 0;
    const dt = last ? Math.min(t - last, 50) : 16; last = t;
    readAudio(t);
    // smooth blends toward targets
    S.think += ((S.state === "thinking" ? 1 : 0) - S.think) * 0.08;
    S.listenBlend += ((S.state === "listening" ? 1 : 0) - S.listenBlend) * 0.1;
    if (S.state === "speaking") {
      const syll = 0.55 + 0.45 * Math.abs(Math.sin(t * 0.017)) * (0.6 + 0.4 * Math.sin(t * 0.0053));
      S.speakEnv += (Math.max(S.pulse || 0, 0.35) * syll - S.speakEnv) * 0.25;
      S.pulse = (S.pulse || 0) * 0.92;
    } else {
      S.speakEnv *= 0.88;
    }
    // Mouth: mirror the person while listening/dictating, lip-sync while speaking.
    let openTarget = 0, wideTarget = 1;
    if (S.state === "listening") {
      const lowB = S.bands[1] + S.bands[2] + S.bands[3], highB = S.bands[5] + S.bands[6] + S.bands[7];
      openTarget = Math.min(1, S.level * 1.35 + S.wordPulse * 0.45);
      wideTarget = 0.75 + 0.5 * Math.min(1, highB / (lowB + highB + 0.0001) * 1.6);
    } else if (S.state === "speaking") {
      openTarget = Math.min(1, S.speakEnv * 0.95);
      wideTarget = 0.85 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.009 + Math.sin(t * 0.0021) * 3));
    } else if (S.wordPulse > 0.02) {
      openTarget = S.wordPulse * 0.6;                                        // typed dictation mouths the words
      wideTarget = 0.9 + 0.3 * Math.sin(t * 0.02);
    }
    S.wordPulse *= 0.9;
    S.mouthOpen += (openTarget - S.mouthOpen) * (openTarget > S.mouthOpen ? 0.5 : 0.22);
    S.mouthWide += (wideTarget - S.mouthWide) * 0.2;
    root.style.setProperty("--voice-level", Math.max(S.level, S.speakEnv * 0.6).toFixed(3));
    const headBusy = head3d ? head3d.frame(t, { state: S.state, level: S.level, bands: S.bands }) : (portrait.draw(t), false);
    updateTimer();
    const busy = headBusy || S.state !== "idle" || S.level > 0.01 || S.speakEnv > 0.01 || S.think > 0.01 || S.mouthOpen > 0.01 || S.wordPulse > 0.02 || S.timerEnd;
    idleFrames = busy ? 0 : idleFrames + 1;
    const keepGoing = !reduced() || busy || idleFrames < 2;
    if (keepGoing && visible) raf = requestAnimationFrame(tick);
  }
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(els.canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(() => { (head3d || portrait).resize(); wake(); }).observe(els.canvas);
  new MutationObserver(() => { (head3d || portrait).theme(); wake(); }).observe(html, { attributes: true, attributeFilter: ["data-theme", "data-brand", "data-motion"] });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { (head3d || portrait).theme(); wake(); });

  /* ===================================================================
     Microphone analysis
     =================================================================== */
  let audio = null; // { ctx, analyser, data, stream }
  async function openMic() {
    if (audio) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.72;
      ctx.createMediaStreamSource(stream).connect(analyser);
      audio = { ctx, analyser, stream, data: new Uint8Array(analyser.frequencyBinCount) };
      return true;
    } catch (err) {
      return err && err.name === "NotAllowedError" ? "denied" : false;
    }
  }
  function closeMic() {
    if (!audio) return;
    audio.stream.getTracks().forEach((t) => t.stop());
    audio.ctx.close();
    audio = null;
  }
  function readAudio(t) {
    let target = 0;
    if (audio && S.state === "listening") {
      const { analyser, data, ctx } = audio;
      analyser.getByteFrequencyData(data);
      const hz = ctx.sampleRate / analyser.fftSize;
      const edges = [80, 160, 300, 500, 800, 1200, 1900, 2900, 4200];
      let total = 0;
      for (let b = 0; b < 8; b++) {
        const lo = Math.floor(edges[b] / hz), hi = Math.max(lo + 1, Math.floor(edges[b + 1] / hz));
        let sum = 0;
        for (let k = lo; k < hi; k++) sum += data[k];
        const v = Math.min(1, (sum / (hi - lo) / 255) * 1.6);
        S.bands[b] += (v - S.bands[b]) * 0.35;
        total += v;
      }
      target = Math.min(1, Math.pow(total / 8, 0.8) * 1.5);
    } else if (S.demo) {
      target = S.demo.level(t);
      for (let b = 0; b < 8; b++) S.bands[b] += ((target * (0.5 + 0.5 * Math.sin(t * 0.01 + b))) - S.bands[b]) * 0.3;
    } else {
      for (let b = 0; b < 8; b++) S.bands[b] *= 0.9;
    }
    S.level += (target - S.level) * (target > S.level ? 0.45 : 0.12);
  }

  /* ===================================================================
     Captions and transcript
     =================================================================== */
  function caption(finalText, interim, who) {
    els.caption.classList.toggle("c-voice__caption--assistant", who === "assistant");
    els.caption.textContent = "";
    if (finalText) els.caption.append(document.createTextNode(finalText + (interim ? " " : "")));
    if (interim) {
      const span = document.createElement("span");
      span.className = "c-voice__interim";
      span.textContent = interim;
      els.caption.append(span);
    }
  }
  function addTurn(who, text) {
    const turn = document.createElement("div");
    turn.className = "c-voice__turn c-voice__turn--" + who;
    const label = document.createElement("span");
    label.className = "c-voice__who";
    label.textContent = who === "user" ? "You" : who === "assistant" ? "Assistant" : "Action";
    const body = document.createElement("p");
    body.className = "c-voice__text";
    body.textContent = text;
    turn.append(label, body);
    els.log.append(turn);
    els.log.scrollTop = els.log.scrollHeight;
    return body;
  }
  function notice(text) {
    els.notice.textContent = text || "";
    els.notice.hidden = !text;
  }

  /* ===================================================================
     Speaking
     =================================================================== */
  let speakToken = 0;
  function say(text, after) {
    const token = ++speakToken;
    setState("speaking");
    const words = text.split(/\s+/);
    const body = addTurn("assistant", "");
    const sync = head3d ? head3d.speak(text) : null;
    let shown = 0;
    function reveal(n) {
      if (token !== speakToken) return;
      n = Math.min(words.length, n);
      if (n <= shown) return;
      shown = n;
      if (sync) sync.word(n - 1);              // re-anchor the lips on every word
      const partial = words.slice(0, n).join(" ");
      body.textContent = partial;
      caption(partial, "", "assistant");
      S.pulse = 1;
      wake();
    }
    function done() {
      if (token !== speakToken) return;
      reveal(words.length);
      clearInterval(fallback);
      setState("idle");
      if (after) after();
    }
    // Timed reveal: drives captions and the portrait even without a voice.
    const msPerWord = S.voiceOn ? 330 : 210;
    let tick = 0;
    const fallback = setInterval(() => {
      tick++;
      if (!boundaryEvents) reveal(tick);
      if (!S.voiceOn && tick >= words.length + 2) done();
    }, msPerWord);
    let boundaryEvents = false;
    if (S.voiceOn && canSpeak) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = html.lang || "en";
      u.rate = 1.03;
      const voice = pickVoice();
      if (voice) u.voice = voice;
      u.onboundary = (e) => {
        if (e.name && e.name !== "word") return;
        boundaryEvents = true;
        reveal(text.slice(0, e.charIndex + 1).split(/\s+/).length);
      };
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
      // Some engines never fire onend if interrupted: guard.
      setTimeout(() => { if (token === speakToken && S.state === "speaking" && !speechSynthesis.speaking) done(); }, msPerWord * words.length + 4000);
    }
  }
  function stopSpeaking() {
    speakToken++;
    if (canSpeak) speechSynthesis.cancel();
    if (head3d) head3d.quiet();
    if (S.state === "speaking") setState("idle");
  }
  let voices = [];
  function pickVoice() {
    if (!voices.length && canSpeak) voices = speechSynthesis.getVoices();
    const lang = (html.lang || "en").slice(0, 2);
    const local = voices.filter((v) => v.lang && v.lang.slice(0, 2) === lang);
    return local.find((v) => /natural|neural|premium|enhanced/i.test(v.name)) || local.find((v) => v.localService) || local[0] || null;
  }
  if (canSpeak) speechSynthesis.addEventListener("voiceschanged", () => { voices = speechSynthesis.getVoices(); });

  /* ===================================================================
     Listening (speech recognition)
     =================================================================== */
  let rec = null, wantListening = false;
  // Speech recognition in most browsers runs on an online service. When it
  // cannot be reached we prefer on-device recognition (where the browser
  // offers it), retry once, and otherwise keep listening without text: the
  // face still mirrors the voice and typing does everything speech does.
  let srOffline = false, hearingOnly = false;
  window.addEventListener("online", () => { srOffline = false; });
  async function onDevice(lang) {
    if (!SR || typeof SR.available !== "function") return false;
    try {
      const status = await SR.available({ langs: [lang], processLocally: true });
      if (status === "available") return true;
      if (status === "downloadable" || status === "downloading") {
        notice("Getting on-device speech recognition ready. This happens once.");
        return !!(await SR.install({ langs: [lang], processLocally: true }));
      }
    } catch (_) { /* not supported here */ }
    return false;
  }
  function startHearingOnly(reason) {
    hearingOnly = true;
    wantListening = true;
    setState("listening", "Listening (no text)");
    notice(reason);
    if (els.typeInput) els.typeInput.focus({ preventScroll: true });
  }
  const OFFLINE_MSG = "Live transcription is unavailable: this browser's speech service runs online and could not be reached " +
    "(offline, a network that blocks it, or a browser without it). I can still hear you and the face follows your voice, " +
    "but to talk to me, type below. Try again when you are online, or in another browser.";

  async function startListening() {
    stopSpeaking();           // barge-in: speaking stops the moment you talk
    stopDemo();
    notice("");
    const mic = await openMic();
    if (mic === "denied") {
      setState("error", "Microphone blocked");
      notice("The microphone is blocked for this site. Allow it in the address bar, or type below.");
      return;
    }
    if (!SR) {
      if (!mic) { setState("error", "No microphone"); notice("No microphone was found. Type below or try the demo."); return; }
      setState("listening");
      notice("This browser can hear you but cannot transcribe speech. The portrait follows your voice; type below to talk to the assistant.");
      wantListening = true;
      return;
    }
    const lang = html.lang && html.lang.length > 2 ? html.lang : "en-US";
    const local = await onDevice(lang);
    if (srOffline && !local) {
      if (mic) startHearingOnly(OFFLINE_MSG);
      else { setState("error", "No transcription"); notice(OFFLINE_MSG); }
      return;
    }
    hearingOnly = false;
    wantListening = true;
    rec = new SR();
    rec.lang = lang;
    if (local && "processLocally" in rec) rec.processLocally = true;
    let retried = false;
    rec.interimResults = true;
    rec.continuous = S.mode === "dictation";
    rec.maxAlternatives = 1;
    let finalChunk = "";
    let heard = "", mirrored = 0;
    rec.onresult = (e) => {
      let interim = "";
      let fresh = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) fresh += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (interim) S.wordPulse = Math.max(S.wordPulse, 0.6);
      // mouth the person's words as they are recognised (gated by their voice)
      heard += fresh;
      const all = (heard + " " + interim).trim().split(/\s+/).filter(Boolean);
      if (head3d && all.length > mirrored) head3d.mirror(all.slice(mirrored));
      mirrored = all.length;
      if (S.mode === "dictation") {
        if (fresh) dictate(fresh, true);
        caption("", interim.trim(), "user");
      } else {
        finalChunk += fresh;
        caption(finalChunk.trim(), interim.trim(), "user");
      }
    };
    rec.onerror = (e) => {
      const messages = {
        "not-allowed": "The microphone is blocked for this site. Allow it, or type below.",
        "service-not-allowed": "Speech recognition is turned off in this browser. Type below instead.",
        "no-speech": "I didn't hear anything. Tap the microphone and try again.",
        "audio-capture": "No microphone was found.",
      };
      if (e.error === "network") {
        if (!retried && navigator.onLine !== false) {               // often transient: try once more
          retried = true;
          setTimeout(() => { if (wantListening) { try { rec.start(); } catch (_) { /* still running */ } } }, 500);
          return;
        }
        srOffline = true;
        if (audio) startHearingOnly(OFFLINE_MSG); else notice(OFFLINE_MSG);
        return;
      }
      if (e.error !== "aborted") notice(messages[e.error] || "Something stopped the microphone. Try again.");
      if (e.error === "not-allowed" || e.error === "service-not-allowed") wantListening = false;
    };
    rec.onend = () => {
      if (hearingOnly) return;                                          // the mic stays open without text
      if (retried && wantListening && !srOffline && !finalChunk) return; // the retry is starting
      if (S.mode === "dictation" && wantListening) { try { rec.start(); } catch (_) { /* already restarting */ } return; }
      const text = finalChunk.trim();
      wantListening = false;
      closeMic();
      if (S.mode === "chat" && text) handle(text);
      else if (S.state === "listening") setState("idle");
    };
    try { rec.start(); } catch (_) { /* start called twice */ }
    setState("listening");
    caption("", "", "user");
  }
  function stopListening() {
    wantListening = false;
    if (rec) { try { rec.stop(); } catch (_) { /* not started */ } }
    if (!SR || hearingOnly) { hearingOnly = false; closeMic(); setState("idle"); }
  }
  function toggleListening() {
    if (S.state === "listening") stopListening();
    else startListening();
  }

  /* ===================================================================
     Dictation
     =================================================================== */
  const chunks = [];
  function dictate(raw, fromVoice) {
    let text = " " + raw.trim().toLowerCase() + " ";
    if (/\b(stop dictation|stop listening)\b/.test(text)) { stopListening(); return; }
    if (/\b(scratch that|delete that|undo that)\b/.test(text)) {
      const lastChunk = chunks.pop();
      if (lastChunk) els.editor.value = els.editor.value.slice(0, els.editor.value.length - lastChunk.length);
      addTurn("action", "Removed the last phrase");
      return;
    }
    const marks = [[/\s(full stop|period)\s/g, ". "], [/\scomma\s/g, ", "], [/\squestion mark\s/g, "? "], [/\sexclamation (mark|point)\s/g, "! "],
      [/\scolon\s/g, ": "], [/\snew paragraph\s/g, "\n\n"], [/\snew line\s/g, "\n"]];
    marks.forEach(([re, rep]) => { text = text.replace(re, rep); });
    text = text.replace(/\s+([.,?!:])/g, "$1").replace(/[ \t]+/g, " ");
    const before = els.editor.value;
    const startSentence = !before.trim() || /[.?!]\s*$|\n\s*$/.test(before);
    text = text.trim();
    if (!text) return;
    text = text.replace(/(^|[.?!]\s+|\n)([a-z])/g, (m, p, c) => p + c.toUpperCase());
    if (startSentence) text = text.charAt(0).toUpperCase() + text.slice(1);
    text = text.replace(/\bi\b/g, "I");
    const glue = !before || /\s$/.test(before) ? "" : " ";
    const chunk = glue + text + (/\n$/.test(text) ? "" : " ");
    chunks.push(chunk);
    els.editor.value = before + chunk;
    if (!fromVoice) mouthWords(text);
    els.editor.scrollTop = els.editor.scrollHeight;
  }

  // Mouth the words that were just dictated: one pulse per word.
  function mouthWords(text) {
    const words = text.split(/\s+/).filter(Boolean);
    if (head3d) { head3d.mirror(words, { gated: false }); wake(); return; }
    for (let i = 0; i < Math.min(words.length, 40); i++) setTimeout(() => { S.wordPulse = 1; wake(); }, i * 230);
  }

  /* ===================================================================
     The brain: a small intent matcher that acts on the page
     =================================================================== */
  const NUM = { zero: 0, one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, ninety: 90 };
  const toNum = (s) => (s in NUM ? NUM[s] : parseFloat(s));
  function setPref(axis, value) {
    if (value) html.setAttribute("data-" + axis, value); else html.removeAttribute("data-" + axis);
    try { if (value) localStorage.setItem("ui:" + axis, value); else localStorage.removeItem("ui:" + axis); } catch (_) { /* private mode */ }
    document.querySelectorAll('input[name="' + axis + '"]').forEach((i) => { i.checked = i.value === (value || "auto") || (i.value === "default" && !value); });
  }
  const intents = [
    { re: /\b(stop|cancel|be quiet|never ?mind|shut up)\b/, run: () => ({ text: "Okay." }) },
    { re: /\b(dark|light|dim|high contrast|contrast|automatic|auto)\b.*\b(mode|theme)\b|\b(mode|theme)\b.*\b(dark|light|dim|contrast|auto)\b|\bswitch to (dark|light|dim)\b/, run: (t) => {
      const m = t.match(/\b(dark|light|dim|contrast|auto)/); const v = m[1] === "auto" ? null : m[1];
      setPref("theme", v); addTurn("action", "Theme set to " + (v || "auto"));
      return { text: v ? "Done. I've switched to " + (v === "contrast" ? "high contrast" : v) + " mode." : "Done. The theme follows your device again." };
    } },
    { re: /\b(violet|purple|green|forest|orange|ember|blue|default)\b.*\b(colou?r|brand|accent|theme)\b|\b(make it|go) (violet|purple|green|orange|blue)\b/, run: (t) => {
      const map = { violet: "violet", purple: "violet", green: "forest", forest: "forest", orange: "ember", ember: "ember", blue: null, default: null };
      const m = t.match(/\b(violet|purple|green|forest|orange|ember|blue|default)\b/); const v = map[m[1]];
      setPref("brand", v); addTurn("action", "Brand set to " + (v || "blue"));
      return { text: "Sure. The accent is now " + (m[1] === "default" ? "blue" : m[1]) + "." };
    } },
    { re: /\b(start|begin|take) (a )?(dictation|note|notes)\b|\bdictate\b/, run: () => ({ text: "Dictation mode is on. Speak and I'll type. Say comma, period or new line for punctuation, and scratch that to undo.", then: () => { setMode("dictation"); startListening(); } }) },
    { re: /\b(timer|remind me in|countdown)\b/, run: (t) => {
      const m = t.match(/(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty|ninety)\s*(second|sec|minute|min)/);
      if (!m) return { text: "How long should the timer be? Say, for example, set a timer for thirty seconds." };
      const n = toNum(m[1]); const secs = /min/.test(m[2]) ? n * 60 : n;
      S.timerEnd = performance.now() + secs * 1000; els.timer.hidden = false;
      addTurn("action", "Timer started: " + fmt(secs));
      return { text: "Timer set for " + (secs >= 60 ? n + (n === 1 ? " minute" : " minutes") : secs + " seconds") + "." };
    } },
    { re: /(-?\d+(?:\.\d+)?)\s*(plus|\+|minus|-|times|x|\*|multiplied by|divided by|over|\/)\s*(-?\d+(?:\.\d+)?)/, run: (t, m) => {
      const a = parseFloat(m[1]), b = parseFloat(m[3]); const op = m[2];
      const r = /plus|\+/.test(op) ? a + b : /minus|-/.test(op) ? a - b : /times|x|\*|multiplied/.test(op) ? a * b : b === 0 ? NaN : a / b;
      return { text: isNaN(r) ? "Dividing by zero is the one thing I won't do." : m[1] + " " + op + " " + m[3] + " is " + (+r.toFixed(6)).toLocaleString() + "." };
    } },
    { re: /\b(what('?s| is) the )?time\b|\bwhat time\b/, run: () => ({ text: "It's " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "." }) },
    { re: /\b(date|day is it|today)\b/, run: () => ({ text: "Today is " + new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "." }) },
    { re: /\b(open|go to|show( me)?|take me to) (the )?(dashboard|checkout|docs|documentation|diagrams?|landing|motion|terminal|3d|states|sign ?in|style guide|home)\b/, run: (t) => {
      const m = t.match(/(dashboard|checkout|docs|documentation|diagrams?|landing|motion|terminal|3d|states|sign ?in|style guide|home)/)[1];
      const map = { documentation: "docs", diagram: "diagrams", "sign in": "signin", signin: "signin", "style guide": "index", home: "index" };
      const page = (map[m] || m) + ".html";
      return { text: "Opening the " + m + ".", then: () => { window.location.href = page; } };
    } },
    { re: /\b(weather|forecast|rain)\b/, run: () => ({ text: "I can't reach live data in this demo. I'm a simulation that runs entirely in your browser, so nothing you say leaves it except through your browser's own speech service." }) },
    { re: /\b(design system|this (site|page|kit)|ui skill|how (are|were) you (made|built))\b/, run: () => ({ text: "I'm built with the kit on this site: a portrait sculpted from a few thousand dots on a canvas, the browser's own speech recognition and voice, and tokens for every colour, so I follow light, dark and high contrast." }) },
    { re: /\b(joke|funny)\b/, run: () => ({ text: "Why did the designer break up with the grid? It kept putting them in boxes." }) },
    { re: /\b(what can you do|help|commands|how does this work)\b/, run: () => ({ text: "Try: switch to dark mode, make it green, set a timer for ten seconds, what is twelve times seven, what time is it, open the dashboard, or start dictation." }) },
    { re: /\b(thank(s| you)|cheers)\b/, run: () => ({ text: "Any time." }) },
    { re: /\b(hi|hello|hey|good (morning|afternoon|evening))\b/, run: () => ({ text: "Hi! I'm listening. Ask me to change the theme, set a timer, do quick maths, or take dictation." }) },
  ];
  function wordsToDigits(t) {
    return t.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g, (w) => ({
      zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
      fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 }[w]));
  }
  function handle(text) {
    addTurn("user", text);
    caption(text, "", "user");
    const t = text.toLowerCase().replace(/[’']/g, "'");
    if (/\b(stop|cancel|be quiet|never ?mind)\b/.test(t) && t.split(" ").length < 4) { stopSpeaking(); return; }
    setState("thinking");
    const latency = 450 + Math.random() * 650; // feels like a real round trip
    setTimeout(() => {
      let reply = null;
      const tn = wordsToDigits(t);
      for (const intent of intents) {
        const m = tn.match(intent.re) || t.match(intent.re);
        if (m) { reply = intent.run(tn, m); break; }
      }
      if (!reply) reply = { text: "I heard: “" + text + "”. In this demo I can switch themes and colours, set timers, do quick maths, tell the time, open pages and take dictation." };
      say(reply.text, reply.then);
    }, reduced() ? 200 : latency);
  }

  /* ===================================================================
     Demo speaker (no microphone needed)
     =================================================================== */
  const DEMOS = ["Switch to dark mode", "Set a timer for ten seconds", "What is twelve times seven", "Make it green", "What can you do"];
  let demoIndex = 0;
  function runDemo(phrase) {
    stopSpeaking(); stopListening(); notice("");
    phrase = phrase || DEMOS[demoIndex++ % DEMOS.length];
    const words = phrase.split(" ");
    let i = 0;
    setState("listening", "Listening (demo)");
    S.demo = { start: performance.now(), level: (t) => {
      const e = (t - S.demo.start) / 1000;
      return Math.max(0, 0.55 + 0.4 * Math.sin(e * 17) * Math.sin(e * 5.3)) * (i <= words.length ? 1 : 0);
    } };
    const step = setInterval(() => {
      i++;
      if (i <= words.length) caption(words.slice(0, Math.max(0, i - 1)).join(" "), words[i - 1], "user");
      if (head3d && i <= words.length) head3d.mirror([words[i - 1]]);
      if (i > words.length) {
        clearInterval(step);
        stopDemo();
        setState("idle");
        handle(phrase);
      }
    }, reduced() ? 120 : 360);
    S.demo.step = step;
    wake();
  }
  function stopDemo() {
    if (!S.demo) return;
    clearInterval(S.demo.step);
    S.demo = null;
  }

  /* ===================================================================
     Timer display
     =================================================================== */
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function updateTimer() {
    if (!S.timerEnd) return;
    const left = (S.timerEnd - performance.now()) / 1000;
    els.timer.textContent = fmt(left);
    if (left <= 0) {
      S.timerEnd = 0;
      els.timer.hidden = true;
      addTurn("action", "Timer finished");
      if (S.state === "idle" || S.state === "speaking") say("Your timer is done.");
    }
  }

  /* ===================================================================
     Mode, controls, keyboard
     =================================================================== */
  function setMode(mode) {
    if (wantListening) stopListening();
    S.mode = mode;
    root.setAttribute("data-mode", mode);
    els.modeInputs.forEach((i) => { i.checked = i.value === mode; });
    setState(S.state === "listening" ? "idle" : S.state);
  }
  els.modeInputs.forEach((i) => i.addEventListener("change", () => { if (i.checked) setMode(i.value); }));
  els.mic.addEventListener("click", toggleListening);
  if (canSpeak) {
    els.speakToggle.hidden = false;
    let saved = null;
    try { saved = localStorage.getItem("ui:voice-replies"); } catch (_) { /* private mode */ }
    S.voiceOn = saved !== "off";
    els.speakToggle.setAttribute("aria-pressed", S.voiceOn ? "true" : "false");
    els.speakToggle.addEventListener("click", () => {
      S.voiceOn = !S.voiceOn;
      if (!S.voiceOn) speechSynthesis.cancel();
      els.speakToggle.setAttribute("aria-pressed", S.voiceOn ? "true" : "false");
      try { localStorage.setItem("ui:voice-replies", S.voiceOn ? "on" : "off"); } catch (_) { /* private mode */ }
    });
  }
  els.typeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = els.typeInput.value.trim();
    if (!text) return;
    els.typeInput.value = "";
    stopSpeaking(); stopDemo();
    if (S.mode === "dictation") { dictate(text); return; }
    handle(text);
  });
  document.querySelectorAll("[data-voice-say]").forEach((b) => b.addEventListener("click", () => {
    const phrase = b.getAttribute("data-voice-say");
    if (phrase === "demo") runDemo(); else runDemo(phrase);
  }));
  const clearBtn = document.querySelector("[data-voice-clear]");
  if (clearBtn) clearBtn.addEventListener("click", () => { els.editor.value = ""; chunks.length = 0; els.editor.focus(); });

  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest && e.target.closest("input, textarea, select, [contenteditable]");
    if (e.key === "Escape") { stopListening(); stopSpeaking(); stopDemo(); setState("idle"); return; }
    if (e.code === "Space" && !typing && !e.repeat && !(e.target.closest && e.target.closest("button, a, summary"))) {
      e.preventDefault();
      toggleListening();
    }
  });

  if (!SR) notice("Live transcription isn't available in this browser. The portrait still follows your microphone, and you can type or try the demo.");
  (head3d || portrait).resize();
  setState("idle");
  // Show the loop on arrival for a few seconds if asked (?demo=1), e.g. for screenshots.
  if (/[?&]demo=1\b/.test(location.search)) runDemo("What can you do");
})();
