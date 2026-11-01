/* assistant.js — a simulated voice assistant. No dependencies, no servers of
   our own: it uses only browser APIs.

     Orb          a dotted globe (Fibonacci sphere, procedural land) on a 2D
                  canvas. It breathes when idle, ripples with your voice by
                  frequency band, swirls while thinking and pulses with its
                  own words while speaking. Colours come from theme tokens.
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
    canvas: $(".c-voice__orb"),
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
     Orb renderer
     =================================================================== */
  const orb = (function () {
    const canvas = els.canvas;
    const ctx = canvas.getContext("2d");
    const N = 3600;
    const pts = new Array(N);

    // 3D value noise for landmasses (deterministic).
    function hash(x, y, z) {
      let h = x * 374761393 + y * 668265263 + z * 2147483647;
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    }
    const fade = (t) => t * t * (3 - 2 * t);
    function noise(x, y, z) {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
      let v = 0;
      for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
        const w = (dx ? xf : 1 - xf) * (dy ? yf : 1 - yf) * (dz ? zf : 1 - zf);
        v += w * hash(xi + dx, yi + dy, zi + dz);
      }
      return v;
    }
    function fbm(x, y, z) {
      let a = 0.5, f = 1, v = 0;
      for (let o = 0; o < 4; o++) { v += a * noise(x * f, y * f, z * f); a *= 0.5; f *= 2.03; }
      return v;
    }

    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const n = fbm(x * 1.15 + 4.1, y * 1.15 + 9.3, z * 1.15 + 1.7);
      const lat = Math.asin(y);
      pts[i] = { x, y, z, lat, lon: Math.atan2(z, x), land: n > 0.5 && Math.abs(y) < 0.9, seed: hash(i, 7, 3) };
    }

    const buckets = Array.from({ length: 20 }, () => []);
    const bucketColor = new Array(20);
    let colors = null;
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
      colors = { ink: readColor("--color-fg-default"), faint: readColor("--color-fg-faint"), accent: readColor("--color-bg-accent"), bad: readColor("--color-fg-bad") };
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

    let rotY = 0.6, rotX = -0.32, drag = null, spin = 0;
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      rotY += dx * 0.008; rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.008));
      spin = dx * 0.0004;
      drag.x = e.clientX; drag.y = e.clientY; wake();
    });
    canvas.addEventListener("pointerup", () => {
      const tap = drag && drag.moved < 6;
      drag = null;
      if (tap) toggleListening();   // tap the globe to talk
    });

    function draw(t, dt) {
      if (!colors) theme();
      const still = reduced();
      const energy = Math.max(S.level, S.speakEnv);
      if (!drag) {
        spin *= 0.95;
        rotY += still ? 0 : dt * (0.00010 + 0.00045 * energy + 0.0012 * S.think) + spin;
      }
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
      const cyR = Math.cos(rotY), syR = Math.sin(rotY), cxR = Math.cos(rotX), sxR = Math.sin(rotX);
      const amp = still ? 0.3 : 1;
      const breathe = still ? 0 : Math.sin(t * 0.0012) * 0.008;
      const tint = Math.min(1, S.listenBlend * (0.35 + S.level * 1.4));
      const ink = mix(colors.ink, colors.accent, tint * 0.85);
      const ocean = mix(colors.faint, colors.accent, tint * 0.6);
      const sp = S.speakEnv, th = S.think, lv = S.level;
      const base = (still ? 1.3 : 1.15) * dpr * 1.12;

      for (let i = 0; i < N; i++) {
        const p = pts[i];
        // displacement
        const bandIdx = Math.min(7, Math.floor(((p.lat / Math.PI) + 0.5) * 8));
        const band = S.bands[bandIdx];
        let d = 1 + breathe;
        d += amp * lv * 0.16 * band * (0.65 + 0.35 * Math.sin(p.lon * 4 + t * 0.006));
        d += amp * th * 0.045 * Math.sin(p.lat * 9 - t * 0.008 + p.lon * 2);
        d += amp * sp * 0.10 * (0.5 + 0.5 * Math.sin(p.lat * 6 + t * 0.012 + p.seed * 6.28));
        // rotate Y then X
        const x1 = p.x * cyR - p.z * syR;
        const z1 = p.x * syR + p.z * cyR;
        const y2 = p.y * cxR - z1 * sxR;
        const z2 = p.y * sxR + z1 * cxR;
        if (z2 < -0.2) continue; // back hemisphere hidden like the reference
        const depth = (z2 + 0.2) / 1.2; // 0 back .. 1 front
        const px = cx + x1 * R * d;
        const py = cy - y2 * R * d;
        const twinkle = th > 0.01 ? 0.75 + 0.25 * Math.sin(t * 0.02 + p.seed * 40) : 1;
        let size, alpha, col;
        if (p.land) {
          size = base * (1.35 + 1.0 * depth);
          alpha = (0.22 + 0.7 * depth) * twinkle;
          col = ink;
        } else {
          size = base * (1.0 + 0.6 * depth);
          alpha = (0.1 + 0.42 * depth) * twinkle;
          col = ocean;
        }
        // limb fade so the edge dissolves softly
        alpha *= Math.min(1, depth * 2.4);
        // Batch round dots into alpha buckets: ~20 fills per frame, not 3600.
        const bucket = (p.land ? 10 : 0) + Math.min(9, Math.floor(alpha * 10));
        buckets[bucket].push(px, py, size / 2);
        bucketColor[bucket] = col;
      }
      for (let k = 0; k < 20; k++) {
        const b = buckets[k];
        if (!b.length) continue;
        ctx.globalAlpha = ((k % 10) + 0.5) / 10;
        ctx.fillStyle = rgb(bucketColor[k]);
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
    return { draw, resize, theme };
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
    orb.draw(t, dt);
    updateTimer();
    const busy = S.state !== "idle" || S.level > 0.01 || S.speakEnv > 0.01 || S.think > 0.01 || S.timerEnd;
    idleFrames = busy ? 0 : idleFrames + 1;
    const keepGoing = !reduced() || busy || idleFrames < 2;
    if (keepGoing && visible) raf = requestAnimationFrame(tick);
  }
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(els.canvas);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(() => { orb.resize(); wake(); }).observe(els.canvas);
  new MutationObserver(() => { orb.theme(); wake(); }).observe(html, { attributes: true, attributeFilter: ["data-theme", "data-brand", "data-motion"] });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { orb.theme(); wake(); });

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
    // Timed reveal: drives captions and the orb even without a voice.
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
      notice("This browser can hear you but cannot transcribe speech. The globe follows your voice; type below to talk to the assistant.");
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
    { re: /\b(design system|this (site|page|kit)|ui skill|how (are|were) you (made|built))\b/, run: () => ({ text: "I'm built with the kit on this site: a dotted globe drawn on a canvas, the browser's own speech recognition and voice, and tokens for every colour, so I follow light, dark and high contrast." }) },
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

  if (!SR) notice("Live transcription isn't available in this browser. The globe still follows your microphone, and you can type or try the demo.");
  orb.resize();
  setState("idle");
  // Show the loop on arrival for a few seconds if asked (?demo=1), e.g. for screenshots.
  if (/[?&]demo=1\b/.test(location.search)) runDemo("What can you do");
})();
