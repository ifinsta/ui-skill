/* assistant.js — a simulated voice assistant. No dependencies, no servers of
   our own: it uses only browser APIs.

     Portrait     a human head, neck and shoulders sculpted from dots and lit
                  like a halftone engraving. It blinks, follows the pointer
                  with its eyes and head, leans in and shivers with your voice
                  while listening, looks up with a light sweep while thinking
                  and moves its jaw with its own words. Colours from tokens.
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
     Portrait renderer: a sculpted head, neck and shoulders made of dots.
     The surface is an ellipsoid shaped by facial features (Gaussian bumps
     in yaw/pitch space), sampled along curved rows like an engraving.
     Every frame each dot is rotated, lit by a fixed light and drawn as a
     halftone: shadow (or light, in dark themes) grows the dot. The jaw
     opens with speech, the eyes blink and follow the pointer, the head
     turns toward the pointer, leans in while listening and looks up while
     thinking.
     =================================================================== */
  const portrait = (function () {
    const canvas = els.canvas;
    const ctx = canvas.getContext("2d");
    const EYE_A = 0.31, EYE_B = 0.16, MOUTH_B = -0.48;

    const g = (a, b, a0, b0, sa, sb) => Math.exp(-(((a - a0) / sa) ** 2 + ((b - b0) / sb) ** 2));
    const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    const FEATURES = [
      // a0, b0, sa, sb, amount  (yaw/pitch in radians, amount in head radii)
      [0, 0.02, 0.07, 0.2, 0.09],                         // nose bridge
      [0, -0.17, 0.09, 0.08, 0.15],                       // nose tip
      [0.1, -0.22, 0.05, 0.05, 0.04], [-0.1, -0.22, 0.05, 0.05, 0.04], // nostril wings
      [0, -0.33, 0.06, 0.05, -0.02],                      // philtrum
      [EYE_A, EYE_B, 0.13, 0.08, -0.12], [-EYE_A, EYE_B, 0.13, 0.08, -0.12], // eye sockets
      [EYE_A, EYE_B - 0.01, 0.065, 0.045, 0.04], [-EYE_A, EYE_B - 0.01, 0.065, 0.045, 0.04], // eyeballs
      [0.3, 0.3, 0.16, 0.05, 0.05], [-0.3, 0.3, 0.16, 0.05, 0.05], // brows
      [0, 0.55, 0.5, 0.25, 0.03],                         // forehead
      [0.55, -0.05, 0.16, 0.12, 0.05], [-0.55, -0.05, 0.16, 0.12, 0.05], // cheekbones
      [0.45, -0.35, 0.14, 0.12, -0.02], [-0.45, -0.35, 0.14, 0.12, -0.02], // cheek hollows
      [0, -0.43, 0.16, 0.035, 0.05],                      // upper lip
      [0, -0.53, 0.14, 0.04, 0.05],                       // lower lip
      [0, MOUTH_B, 0.18, 0.015, -0.03],                   // mouth crease
      [0, -0.78, 0.16, 0.09, 0.07],                       // chin
      [1.45, 0.08, 0.07, 0.16, 0.06], [-1.45, 0.08, 0.07, 0.16, 0.06], // ears
    ];
    function headPoint(a, b) {
      let r = 1;
      for (const f of FEATURES) r += f[4] * g(a, b, f[0], f[1], f[2], f[3]);
      const cb = Math.cos(b);
      const front = Math.max(0, Math.cos(a));            // 1 at the face, 0 at the ears and behind
      let x = Math.sin(a) * cb * r * 0.74;
      let y = Math.sin(b) * r * (1 + 0.1 * smooth(0, 0.9, -b) * front); // a longer lower face
      let z = Math.cos(a) * cb * r * 0.88;
      if (Math.abs(a) > Math.PI / 2) z *= 1.1;            // fuller cranium
      const jaw = smooth(0.12, 0.95, -b);                 // jaw tapers to the chin
      x *= 1 - 0.4 * jaw * (0.4 + 0.6 * front);
      if (Math.abs(a) > Math.PI / 2) { y += 0.12 * smooth(0.3, 1.1, -b); z *= 1 - 0.2 * smooth(0.3, 1.1, -b); } // skull base tucks into the neck
      return [x, y, z];
    }
    function normalOf(fn, u, v, e) {
      const p1 = fn(u + e, v), p2 = fn(u - e, v), p3 = fn(u, v + e), p4 = fn(u, v - e);
      const du = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
      const dv = [p3[0] - p4[0], p3[1] - p4[1], p3[2] - p4[2]];
      let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      const p = fn(u, v);
      const len = Math.hypot(n[0], n[1], n[2]) || 1;
      n = [n[0] / len, n[1] / len, n[2] / len];
      // orient outward from the body's axis
      if (n[0] * p[0] + n[2] * (p[2]) + (fn === headPoint ? n[1] * p[1] : 0) < 0) n = [-n[0], -n[1], -n[2]];
      return n;
    }
    // Neck and shoulders: a surface of revolution around the vertical axis.
    // Torso cross-section: an ellipse whose width and depth follow the height.
    function bodySize(y) {
      // trapezius: a long, gentle slope from the neck; deltoid: rounds over
      const trap = smooth(-1.08, -1.55, y);
      const delt = Math.sin(smooth(-1.45, -1.9, y) * Math.PI / 2);
      const arm = smooth(-1.95, -2.5, y);                                    // arms fall slightly inward
      const rx = 0.33 + 0.55 * trap + 0.62 * delt - 0.12 * arm;
      const rz = 0.31 + 0.14 * trap + 0.12 * delt;
      return [rx, rz];
    }
    function bodyRadius(y) { return bodySize(y)[0]; }
    function bodyPoint(a, y) {
      const [rx, rz] = bodySize(y);
      return [Math.sin(a) * rx, y, Math.cos(a) * rz - 0.06];
    }

    const pts = [];
    const STEP = 0.04;
    // Head rows (curved engraving lines)
    for (let b = -1.02; b <= 1.5; b += STEP) {
      const count = Math.max(6, Math.round((2 * Math.PI * Math.cos(b) * 0.9) / STEP));
      const offset = (Math.round(b / STEP) % 2) * 0.5;
      for (let k = 0; k < count; k++) {
        const a = -Math.PI + ((k + offset) / count) * 2 * Math.PI;
        const p = headPoint(a, b);
        const n = normalOf(headPoint, a, b, 0.01);
        const jawW = smooth(0, 0.06, MOUTH_B - b) * (1 - smooth(0.35, 0.9, Math.abs(a))) * (b > -1.0 ? 1 : 0) * (Math.abs(a) < 1.2 ? 1 : 0);
        const eyeD = Math.min(Math.hypot((a - EYE_A) / 1, (b - EYE_B)), Math.hypot((a + EYE_A), (b - EYE_B)));
        const mouthD = Math.abs(a) < 0.2 ? Math.abs(b - MOUTH_B) : 9;
        pts.push({ p, n, a, b, part: 0, jawW, eye: eyeD < 0.11, mouth: mouthD < 0.06, seed: Math.random() });
      }
    }
    // Neck and shoulders
    for (let y = -0.72; y >= -2.35; y -= STEP * 0.95) {
      const [rx, rz] = bodySize(y);
      const count = Math.max(8, Math.round((Math.PI * (rx + rz) * 1.0) / STEP));
      for (let k = 0; k < count; k++) {
        const a = -Math.PI + ((k + (Math.round(y / STEP) % 2) * 0.5) / count) * 2 * Math.PI;
        const p = bodyPoint(a, y);
        const n = normalOf(bodyPoint, a, y, 0.01);
        pts.push({ p, n, a, b: y, part: y < -1.22 ? 2 : 1, jawW: 0, eye: false, mouth: false, seed: Math.random() });
      }
    }
    const eyeIdx = pts.map((q, i) => (q.eye ? i : -1)).filter((i) => i >= 0);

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
      darkInk = (0.2126 * r + 0.7152 * gg + 0.0722 * bb) / 255 < 0.5;      // light theme: dots are shadow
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

    // Pointer: the head turns and the eyes look toward it; drag turns further.
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let dragYaw = 0, dragPitch = 0, drag = null;
    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      look.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
      look.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.4)) / (r.height * 0.9)));
      if (drag) {
        dragYaw = Math.max(-0.9, Math.min(0.9, dragYaw + (e.clientX - drag.x) * 0.006));
        dragPitch = Math.max(-0.35, Math.min(0.35, dragPitch + (e.clientY - drag.y) * 0.004));
        drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
        drag.x = e.clientX; drag.y = e.clientY;
      }
      wake();
    }, { passive: true });
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", () => { const tap = drag && drag.moved < 6; drag = null; if (tap) toggleListening(); });

    // Blinks: every 2.5-6 s, 150 ms.
    let nextBlink = 2000, blinkStart = -1;
    const L = (() => { const v = [-0.55, 0.42, 0.72]; const l = Math.hypot(...v); return v.map((c) => c / l); })();

    function draw(t, dt) {
      if (!colors) theme();
      const still = reduced();
      const amp = still ? 0.3 : 1;
      look.x += (look.tx - look.x) * 0.08;
      look.y += (look.ty - look.y) * 0.08;
      if (!drag) { dragYaw *= 0.985; dragPitch *= 0.985; }

      // Pose
      const thinkLook = S.think;
      let yaw = dragYaw + (still ? 0 : Math.sin(t * 0.00035) * 0.12) + look.x * 0.32 - thinkLook * 0.18;
      let pitch = -0.05 + dragPitch + look.y * 0.12 - thinkLook * 0.12 + S.listenBlend * 0.04 + (still ? 0 : S.speakEnv * Math.sin(t * 0.004) * 0.03);
      const roll = still ? 0 : (Math.sin(t * 0.00027) * 0.03 + thinkLook * 0.06);
      const lean = 1 + S.listenBlend * 0.025 + S.level * 0.02;
      const jaw = amp * Math.min(1, S.speakEnv * 1.1);

      // Eyes: pointer gaze, up-left while thinking, blink
      if (!still) {
        if (blinkStart < 0 && t > nextBlink) blinkStart = t;
        if (blinkStart >= 0 && t - blinkStart > 170) { blinkStart = -1; nextBlink = t + 2500 + Math.random() * 3500; }
      }
      const lid = blinkStart >= 0 ? Math.sin(((t - blinkStart) / 170) * Math.PI) : 0;
      const gazeA = look.x * 0.045 - thinkLook * 0.04;
      const gazeB = -look.y * 0.03 + thinkLook * 0.03;
      const scanB = 1.4 - ((t * 0.0012) % 3.4);   // thinking sweep from crown to shoulders

      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w / 3.3, h / 3.5) * lean;
      const cx = w / 2, cy = h * 0.36;
      const tint = Math.min(1, S.listenBlend * (0.3 + S.level * 1.3));
      const ink = mix(colors.ink, colors.accent, tint * 0.85);
      const base = R * 0.0135;

      const rots = [
        [yaw, pitch, roll],              // head
        [yaw * 0.45, pitch * 0.3, roll * 0.3], // neck
        [yaw * 0.12, 0, 0],              // shoulders
      ].map(([ya, pi, ro]) => ({ cy: Math.cos(ya), sy: Math.sin(ya), cp: Math.cos(pi), sp: Math.sin(pi), cr: Math.cos(ro), sr: Math.sin(ro) }));
      const pivot = -0.8; // the head pivots at the top of the neck

      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let [x, y, z] = q.p;
        // jaw opens downward and back from the mouth line
        if (q.jawW > 0 && jaw > 0.001) { y -= jaw * 0.11 * q.jawW; z -= jaw * 0.03 * q.jawW; }
        // listening: the surface shivers with the voice, band by height
        if (S.level > 0.01 && q.part === 0) {
          const band = S.bands[Math.min(7, Math.max(0, Math.floor((q.b + 1) / 2.5 * 8)))];
          const k = amp * S.level * band * 0.025 * Math.sin(q.a * 9 + t * 0.012 + q.seed * 6);
          x += q.n[0] * k; y += q.n[1] * k; z += q.n[2] * k;
        }
        const r = rots[q.part];
        // rotate about the neck pivot: roll (z), pitch (x), yaw (y)
        y -= pivot;
        let x1 = x * r.cr - y * r.sr, y1 = x * r.sr + y * r.cr;
        let y2 = y1 * r.cp - z * r.sp, z2 = y1 * r.sp + z * r.cp;
        let x3 = x1 * r.cy + z2 * r.sy, z3 = -x1 * r.sy + z2 * r.cy;
        y2 += pivot;
        if (z3 < -0.15) continue;
        // rotate the normal the same way
        const n = q.n;
        const nx1 = n[0] * r.cr - n[1] * r.sr, ny1 = n[0] * r.sr + n[1] * r.cr;
        const ny2 = ny1 * r.cp - n[2] * r.sp, nz2 = ny1 * r.sp + n[2] * r.cp;
        const nx3 = nx1 * r.cy + nz2 * r.sy, nz3 = -nx1 * r.sy + nz2 * r.cy;
        if (nz3 < -0.05) continue;                                      // back faces
        const lambert = Math.max(0, nx3 * L[0] + ny2 * L[1] + nz3 * L[2]);
        let light = 0.1 + 0.9 * lambert;
        // features drawn on top of the shading
        let ink2 = 0;
        if (q.eye) {
          const ea = q.a > 0 ? EYE_A : -EYE_A;
          const d = Math.hypot(q.a - (ea + gazeA), (q.b - (EYE_B - 0.005 + gazeB)) * 1.3);
          const open = 1 - lid;
          ink2 += open * (d < 0.026 ? 0.95 : d < 0.055 ? 0.5 : 0) + lid * (Math.abs(q.b - EYE_B) < 0.03 ? 0.5 : 0);
        }
        if (q.mouth) ink2 += 0.25 + jaw * 0.75 * (1 - Math.abs(q.a) / 0.2);
        if (S.think > 0.01) light += S.think * 0.35 * Math.exp(-((q.b - scanB) ** 2) / 0.004);
        light = Math.min(1, light);
        let tone = darkInk ? (1 - light) * 0.9 + ink2 : light * (1 - ink2 * 0.9);
        // fade the bust out toward the bottom like a vignette
        tone = 0.12 + 0.88 * Math.max(0, Math.min(1, tone));             // every dot stays visible, like an engraving
        if (q.part === 2) tone *= 1 - smooth(-1.7, -2.3, q.b);           // the bust fades out at the bottom
        if (tone < 0.04) continue;
        const persp = 1 / (1 - z3 * 0.12);
        const px = cx + x3 * R * persp;
        const py = cy - y2 * R * persp;
        const rad = base * persp * (0.35 + 0.95 * tone);
        const bucket = Math.min(11, Math.floor(tone * 12));
        buckets[bucket].push(px, py, rad);
      }
      ctx.fillStyle = rgb(ink);
      for (let k = 0; k < 12; k++) {
        const b = buckets[k];
        if (!b.length) continue;
        ctx.globalAlpha = 0.25 + 0.75 * ((k + 0.5) / 12);
        ctx.beginPath();
        for (let j = 0; j < b.length; j += 3) {
          ctx.moveTo(b[j] + b[j + 2], b[j + 1]);
          ctx.arc(b[j], b[j + 1], b[j + 2], 0, 6.2832);
        }
        ctx.fill();
        b.length = 0;
      }
      ctx.globalAlpha = 1;
      return eyeIdx.length;
    }
    const buckets = Array.from({ length: 12 }, () => []);
    return { draw, resize, theme, idle: () => blinkStart < 0 };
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
    root.style.setProperty("--voice-level", Math.max(S.level, S.speakEnv * 0.6).toFixed(3));
    portrait.draw(t, dt);
    updateTimer();
    const busy = S.state !== "idle" || S.level > 0.01 || S.speakEnv > 0.01 || S.think > 0.01 || S.timerEnd;
    idleFrames = busy ? 0 : idleFrames + 1;
    const keepGoing = !reduced() || busy || idleFrames < 2;
    if (keepGoing && visible) raf = requestAnimationFrame(tick);
  }
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(els.canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(() => { portrait.resize(); wake(); }).observe(els.canvas);
  new MutationObserver(() => { portrait.theme(); wake(); }).observe(html, { attributes: true, attributeFilter: ["data-theme", "data-brand", "data-motion"] });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { portrait.theme(); wake(); });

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
    let shown = 0;
    function reveal(n) {
      if (token !== speakToken) return;
      n = Math.min(words.length, n);
      if (n <= shown) return;
      shown = n;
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
    wantListening = true;
    rec = new SR();
    rec.lang = html.lang && html.lang.length > 2 ? html.lang : "en-US";
    rec.interimResults = true;
    rec.continuous = S.mode === "dictation";
    rec.maxAlternatives = 1;
    let finalChunk = "";
    rec.onresult = (e) => {
      let interim = "";
      let fresh = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) fresh += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (S.mode === "dictation") {
        if (fresh) dictate(fresh);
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
        "network": "Speech recognition needs a connection right now. Type below instead.",
      };
      if (e.error !== "aborted") notice(messages[e.error] || "Something stopped the microphone. Try again.");
      if (e.error === "not-allowed" || e.error === "service-not-allowed") wantListening = false;
    };
    rec.onend = () => {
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
    if (!SR) { closeMic(); setState("idle"); }
  }
  function toggleListening() {
    if (S.state === "listening") stopListening();
    else startListening();
  }

  /* ===================================================================
     Dictation
     =================================================================== */
  const chunks = [];
  function dictate(raw) {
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
    els.editor.scrollTop = els.editor.scrollHeight;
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
  portrait.resize();
  setState("idle");
  // Show the loop on arrival for a few seconds if asked (?demo=1), e.g. for screenshots.
  if (/[?&]demo=1\b/.test(location.search)) runDemo("What can you do");
})();
