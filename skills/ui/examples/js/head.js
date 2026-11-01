/* head.js — a realistic talking head, drawn as a fine point cloud.
   No dependencies and no downloaded assets: the head is sculpted in code.

   MODEL   A head mesh lofted from anatomical profiles (width, face depth and
           skull depth per height, classical proportions: eyes at half
           height, nose base and lip line in thirds), with sculpted
           features: eye sockets and lids hugging real eyeballs, brow ridge,
           nose with alae and nostrils, philtrum, lips with volume and a true
           mouth opening, cheeks, nasolabial folds, chin, ears, hairline.
           Inside: teeth, tongue and a mouth cavity.
   RIG     Blendshape-style channels on the mesh: jaw (rotation about the
           jaw hinge), press, funnel, stretch, tuck (F/V), upper-lip raise,
           smile, blink L/R, brow up/knit, tongue up/out.
   LIPS    Text becomes visemes (letter-to-sound rules), scheduled at speech
           rate, re-anchored on every spoken word boundary, blended with
           coarticulation. When mirroring a person, the visemes of their
           recognised words are gated by microphone energy; before words
           arrive, the shape is estimated from the voice's spectrum.
   LIFE    Saccades and microsaccades, varied and double blinks, a resting
           smile, nods on stressed syllables, listening nods, a thinking
           glance, pointer-following head and eyes.
   RENDER  WebGL2. A hidden depth pass of the mesh gives true occlusion
           (teeth behind lips, eyes under lids); dots are Poisson-disk
           samples spread by area. One light model for every theme: light
           themes draw shadow as ink, dark themes draw light.

   API     UIHead.supported
           const head = UIHead.create(canvas, { host, reduced, onTap })
           head.frame(t, { state, level, bands })   draw; returns true while animating
           head.speak(text) -> { word(i) }           assistant reply lip-sync
           head.mirror(words, { gated })            mouth someone else's words
           head.quiet()                               stop all speech motion
           head.resize(), head.theme()                                           */
(function () {
  "use strict";

  const sm = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const gauss = (dx, dy, sx, sy) => Math.exp(-((dx / sx) ** 2 + (dy / sy) ** 2));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ===================================================================
     1. Anatomy
     =================================================================== */
  // Per height y (crown 1 .. under the chin -1.06): half-width, face depth,
  // skull depth behind, and front flatness exponent.
  const PROFILE = [
    [1.00, 0.00, 0.00, 0.00, 0.50], [0.97, 0.30, 0.28, 0.34, 0.50], [0.90, 0.50, 0.50, 0.60, 0.48],
    [0.78, 0.64, 0.66, 0.80, 0.45], [0.60, 0.72, 0.76, 0.93, 0.44], [0.40, 0.75, 0.80, 0.99, 0.42],
    [0.20, 0.755, 0.81, 1.00, 0.40], [0.05, 0.75, 0.79, 0.98, 0.40], [-0.10, 0.745, 0.79, 0.94, 0.41],
    [-0.25, 0.73, 0.80, 0.88, 0.44], [-0.45, 0.68, 0.80, 0.74, 0.50], [-0.62, 0.60, 0.79, 0.56, 0.55],
    [-0.78, 0.53, 0.77, 0.38, 0.55], [-0.90, 0.41, 0.74, 0.24, 0.62], [-0.98, 0.27, 0.64, 0.14, 0.70],
    [-1.03, 0.12, 0.45, 0.06, 0.80], [-1.06, 0.00, 0.25, 0.00, 0.90],
  ];
  function table(rows, y, col) {
    // rows sorted by descending y; Catmull-Rom between samples
    if (y >= rows[0][0]) return rows[0][col];
    const n = rows.length;
    if (y <= rows[n - 1][0]) return rows[n - 1][col];
    let i = 0;
    while (i < n - 2 && y < rows[i + 1][0]) i++;
    const p0 = rows[Math.max(0, i - 1)][col], p1 = rows[i][col], p2 = rows[i + 1][col], p3 = rows[Math.min(n - 1, i + 2)][col];
    const t = (rows[i][0] - y) / (rows[i][0] - rows[i + 1][0]);
    return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  }
  const W = (y) => Math.max(0, table(PROFILE, y, 1));
  const ZB = (y) => Math.max(0, table(PROFILE, y, 2));
  const BK = (y) => Math.max(0, table(PROFILE, y, 3));
  const QF = (y) => table(PROFILE, y, 4);
  const lin = (rows, y) => table(rows, y, 1);

  const EYE = { x: 0.30, y: 0.0, z: 0.585, r: 0.118 };
  const LIP = { y: -0.665, w: 0.27 };
  const HINGE = { y: -0.12, z: -0.04 };

  const yL = (x) => LIP.y + 0.03 * (Math.min(Math.abs(x), 0.3) / LIP.w) ** 2;
  const yU = (x) => yL(x) + 0.058 * Math.pow(Math.max(0, 1 - (x / 0.29) ** 2), 0.55)
    + 0.011 * Math.exp(-(((Math.abs(x) - 0.052) / 0.028) ** 2)) - 0.009 * Math.exp(-((x / 0.02) ** 2));
  const yD = (x) => yL(x) - 0.078 * Math.pow(Math.max(0, 1 - (x / 0.26) ** 2), 0.6);

  function eyeShape(x, y) {
    // returns { s, dx, dy, yT, yB, open } for the nearest eye, or null outside its width
    const s = x >= 0 ? 1 : -1;
    const dx = x - s * EYE.x, dy = y - EYE.y;
    const u = dx / 0.125;
    if (Math.abs(u) >= 1) return { s, dx, dy, yT: null, yB: null };
    const inner = -u * s;                                  // > 0 toward the nose
    const tilt = -0.008 * inner;                           // outer corners sit a little higher
    const yT = EYE.y + 0.05 * Math.pow(1 - u * u, 0.7) * (1 + 0.12 * inner) + 0.004 + tilt;
    const yB = EYE.y - 0.03 * Math.pow(1 - u * u, 0.9) * (1 - 0.15 * inner) - 0.002 + tilt;
    return { s, dx, dy, yT, yB };
  }
  function eyeballZ(dx, dy) {
    const d2 = dx * dx + dy * dy, r2 = EYE.r * EYE.r * 0.985;
    return d2 < r2 ? EYE.z + Math.sqrt(r2 - d2) : -9;
  }
  const NOSE_H = [[0.10, 0], [0.04, 0.03], [-0.05, 0.07], [-0.15, 0.105], [-0.24, 0.15], [-0.30, 0.18], [-0.35, 0.15], [-0.39, 0.07], [-0.43, 0.0], [-0.6, 0]];
  const NOSE_W = [[0.10, 0.05], [-0.05, 0.06], [-0.2, 0.075], [-0.3, 0.095], [-0.37, 0.12], [-0.43, 0.13], [-0.6, 0.13]];

  // Front surface: the smooth face plane plus sculpted features.
  function faceZ(x, y, z0) {
    let z = z0;
    const ax = Math.abs(x);
    // eyes: socket, then lids that hug the eyeball (the max makes the lid crease)
    for (const s of [-1, 1]) {
      const dx = x - s * EYE.x, dy = y - EYE.y;
      z -= 0.13 * gauss(dx, dy + 0.005, 0.16, 0.105);
      z += 0.05 * gauss(dx, y - 0.13, 0.19, 0.055);                       // brow ridge
      const lid = eyeballZ(dx, dy) + 0.012;
      if (lid > 0) z = Math.max(z, lid);
      z += 0.012 * gauss(dx, dy + 0.05, 0.09, 0.025);                      // lower lid fullness
    }
    // Soft lid edges: the margins roll in toward the eye instead of ending in
    // a cut edge, with a gentle fold above the upper lid.
    const es = eyeShape(x, y);
    if (es.yT !== null) {
      const du = Math.pow(1 - Math.min(1, Math.abs(es.dx) / 0.125), 0.6);
      const up = y - es.yT, lo = es.yB - y;
      if (up > -0.002) z -= 0.007 * Math.exp(-((up / 0.008) ** 2)) * du;
      if (lo > -0.002) z -= 0.0045 * Math.exp(-((lo / 0.007) ** 2)) * du;
      if (up > 0) z += 0.0045 * Math.exp(-(((up - 0.024) / 0.011) ** 2)) * du;
    }
    z += 0.02 * gauss(x, y - 0.1, 0.07, 0.06);                            // glabella
    // nose
    // Nose: one smooth form. A bell across (no width cut-off, so no edge line),
    // a soft shoulder that flows into the cheeks and the inner eye corners,
    // a rounded tip, alae that melt into the face, a crease only above and
    // behind each ala, and shallow nostrils.
    const nh = lin(NOSE_H, y), nw = lin(NOSE_W, y);
    if (nh > 0) {
      const u = x / (nw * 0.82);
      z += nh * Math.exp(-u * u * 1.6);                                    // the bridge and dorsum
      z += nh * 0.22 * Math.exp(-((x / (nw * 2.1)) ** 2));                 // sidewalls blend into the cheeks
    }
    z += 0.006 * gauss(Math.abs(x) - 0.13, y - 0.0, 0.05, 0.12);           // soft fill beside the bridge (no hard nasofacial angle)
    z += 0.024 * gauss(x, y + 0.30, 0.055, 0.05);                          // tip
    for (const s of [-1, 1]) {
      const ax2 = x - s * 0.1, ay2 = y + 0.385;
      z += 0.05 * gauss(ax2, ay2, 0.058, 0.046);                           // alae
      const e = Math.hypot(ax2 / 0.065, ay2 / 0.052);
      const behind = sm(-0.2, 0.6, (ax2 * s) / 0.065 + ay2 / 0.052);       // only the upper-outer arc
      z -= 0.007 * Math.exp(-(((e - 1.1) / 0.28) ** 2)) * behind;         // alar crease, soft
      z -= 0.014 * gauss(x - s * 0.05, y + 0.425, 0.026, 0.014);           // nostrils
    }
    z -= 0.005 * gauss(x, y + 0.445, 0.06, 0.025);                         // subnasale, gentle
    // philtrum
    const top = yU(0);
    if (y < -0.44 && y > top) z += (0.006 * gauss(ax - 0.035, 0, 0.012, 1) - 0.004 * gauss(x, 0, 0.012, 1)) * sm(-0.44, -0.5, y);
    // lips
    const l = yL(x);
    if (ax < 0.32 && y >= l && y < -0.44) {
      const env = Math.pow(Math.max(0, 1 - (x / 0.30) ** 2), 0.5);
      const u2 = yU(x), t = (y - l) / Math.max(0.005, u2 - l);
      if (t >= 1) z += 0.03 * env * sm(-0.44, u2, y);
      else z += env * (0.03 + 0.012 * Math.sin(Math.PI * t * 0.8)) - 0.032 * env * Math.pow(1 - t, 3);
    }
    if (ax < 0.3 && y < l && y > yD(x) - 0.12) {
      const env = Math.pow(Math.max(0, 1 - (x / 0.27) ** 2), 0.55);
      const d = yD(x), t = (l - y) / Math.max(0.005, l - d);
      if (t <= 1) z += env * 0.046 * Math.pow(Math.sin(Math.PI * (0.15 + 0.85 * t)), 0.6) - 0.03 * env * Math.pow(1 - t, 3);
      else z += env * 0.046 * sm(d - 0.08, d, y) * 0.4 - 0.015 * gauss(x, y - (d - 0.055), 0.14, 0.02);
    }
    z -= 0.012 * gauss(ax - 0.285, y - yL(0.285), 0.025, 0.025);            // mouth corners
    z += 0.035 * gauss(x, y + 0.90, 0.13, 0.07);                             // chin
    z += 0.045 * gauss(ax - 0.46, y + 0.12, 0.15, 0.1);                      // cheekbones
    z += 0.03 * gauss(ax - 0.36, y + 0.38, 0.12, 0.12);                      // cheeks
    z -= 0.018 * gauss(ax - 0.56, y + 0.5, 0.08, 0.16);                      // the plane under the cheekbone turns in
    if (y < -0.36 && y > -0.75) {                                            // nasolabial folds
      const fx = 0.14 + 0.55 * (-0.40 - y), d = ax - fx, env = sm(-0.36, -0.42, y) * sm(-0.75, -0.68, y);
      z += env * (-0.008 * Math.exp(-((d / 0.016) ** 2)) + 0.006 * Math.exp(-(((d - 0.03) / 0.028) ** 2)));
    }
    z -= 0.02 * gauss(ax - 0.62, y - 0.3, 0.12, 0.15);                      // temples
    return z;
  }
  function headZ(theta, y) {
    const c = Math.cos(theta);
    if (c >= 0) {
      const z0 = ZB(y) * Math.pow(c, QF(y));
      if (c < 0.12) return z0;
      const x = W(y) * Math.sin(theta);
      return z0 + (faceZ(x, y, z0) - z0) * sm(0.12, 0.45, c);
    }
    return -BK(y) * Math.pow(-c, 0.85);
  }
  // Hairline by angle around the head: forehead, temples, sideburns, over the ears, nape.
  const HAIR = [[0, 0.70], [0.35, 0.68], [0.6, 0.62], [0.95, 0.60], [1.15, 0.3], [1.3, 0.02], [1.42, 0.16], [1.75, 0.2], [2.1, -0.2], [2.6, -0.5], [3.2, -0.55]];
  function hairline(theta) {
    const a = Math.abs(theta);
    let i = 0;
    while (i < HAIR.length - 2 && a > HAIR[i + 1][0]) i++;
    const t = clamp((a - HAIR[i][0]) / (HAIR[i + 1][0] - HAIR[i][0]), 0, 1);
    return HAIR[i][1] + (HAIR[i + 1][1] - HAIR[i][1]) * (t * t * (3 - 2 * t));
  }

  /* ===================================================================
     2. Mesh
     =================================================================== */
  function buildModel() {
    const NC = 260, NR = 230, YTOP = 1.0, YBOT = -1.06;
    const dy = (YTOP - YBOT) / (NR - 1);
    const thetaOf = (i) => { const u = -1 + (2 * i) / NC; return Math.PI * Math.sign(u) * Math.pow(Math.abs(u), 1.6); };

    const nSkin = NC * NR;
    const P = [], hole = new Uint8Array(nSkin), lipSide = new Int8Array(nSkin), TH = new Float32Array(nSkin);
    for (let j = 0; j < NR; j++) {
      for (let i = 0; i < NC; i++) {
        const th = thetaOf(i);
        let y = YTOP - j * dy;
        let x = W(y) * Math.sin(th);
        const front = Math.cos(th) > 0.3;
        const k = j * NC + i;
        TH[k] = th;
        if (front) {
          // mouth seam: snap rows onto the lip line so the opening edge is clean
          if (Math.abs(x) < LIP.w) {
            const l = yL(x);
            lipSide[k] = y >= l ? 1 : -1;
            if (Math.abs(y - l) < dy * 0.55) y = l + lipSide[k] * 0.0015;
          }
          // eye openings: snap onto the lid curves, punch the hole
          const e = eyeShape(x, y);
          if (e.yT !== null) {
            if (y < e.yT && y > e.yB) {
              if (e.yT - y < dy * 0.5) y = e.yT;
              else if (y - e.yB < dy * 0.5) y = e.yB;
              else hole[k] = 1;
            }
          }
          x = W(y) * Math.sin(th);
        }
        P.push(x, y, headZ(th, y));
      }
    }
    // triangles
    const tris = [];
    const idx = (i, j) => j * NC + ((i + NC) % NC);
    for (let j = 0; j < NR - 1; j++) {
      for (let i = 0; i < NC; i++) {
        const a = idx(i, j), b = idx(i + 1, j), c = idx(i, j + 1), d = idx(i + 1, j + 1);
        if (hole[a] || hole[b] || hole[c] || hole[d]) continue;
        const ls = [lipSide[a], lipSide[b], lipSide[c], lipSide[d]];
        if (ls.includes(1) && ls.includes(-1)) continue;                  // the mouth stays open as a seam
        tris.push(a, b, c, b, d, c);
      }
    }
    // normals and cavity (ambient occlusion) from the grid
    const N = new Float32Array(nSkin * 3), AO = new Float32Array(nSkin);
    const pos = (k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]];
    for (let j = 0; j < NR; j++) {
      for (let i = 0; i < NC; i++) {
        const k = idx(i, j);
        const pl = pos(idx(i - 1, j)), pr = pos(idx(i + 1, j));
        const pu = pos(idx(i, Math.max(0, j - 1))), pd = pos(idx(i, Math.min(NR - 1, j + 1)));
        const du = [pr[0] - pl[0], pr[1] - pl[1], pr[2] - pl[2]], dv = [pd[0] - pu[0], pd[1] - pu[1], pd[2] - pu[2]];
        let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
        const p = pos(k), len = Math.hypot(n[0], n[1], n[2]) || 1;
        n = [n[0] / len, n[1] / len, n[2] / len];
        if (n[0] * p[0] + n[1] * (p[1] + 0.05) + n[2] * p[2] < 0) n = [-n[0], -n[1], -n[2]];
        N.set(n, k * 3);
        // concavity over a 4-cell ring
        let ax = 0, ay = 0, az = 0, cnt = 0, dist = 0;
        for (const [di, dj] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, 3], [-3, 3], [3, -3]]) {
          const jj = j + dj;
          if (jj < 0 || jj >= NR) continue;
          const q = pos(idx(i + di, jj));
          ax += q[0]; ay += q[1]; az += q[2]; cnt++;
          dist += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
        }
        ax /= cnt; ay /= cnt; az /= cnt; dist /= cnt;
        const c = ((ax - p[0]) * n[0] + (ay - p[1]) * n[1] + (az - p[2]) * n[2]) / Math.max(1e-4, dist * dist);
        AO[k] = 1 - clamp(c * 0.35, 0, 0.55);
      }
    }

    // ears: a sculpted sheet on each side
    const earStart = P.length / 3;
    const NE = 26, NA = 72, earN = [], earAO = [];
    for (const s of [-1, 1]) {
      const base = P.length / 3;
      for (let r = 0; r < NE; r++) {
        const rho = r / (NE - 1);
        for (let m = 0; m < NA; m++) {
          const al = (m / NA) * Math.PI * 2;
          const ly = 0.29 * rho * Math.sin(al), lz = 0.15 * rho * Math.cos(al), t = 0.22;
          const y = -0.17 + ly * Math.cos(t) + lz * Math.sin(t);
          const z = -0.08 - ly * Math.sin(t) + lz * Math.cos(t);
          const D = z > 0 ? ZB(y) : BK(y);
          const xs = W(y) * Math.sqrt(Math.max(0, 1 - (z / Math.max(0.05, D)) ** 2));
          const back = Math.max(0, -Math.cos(al));                            // the back rim flares most
          let out = 0.02 + 0.10 * Math.pow(rho, 1.4) * (0.55 + 0.45 * back);
          out += 0.022 * Math.exp(-(((rho - 0.93) / 0.06) ** 2));             // helix rim
          out += 0.014 * Math.exp(-(((rho - 0.62) / 0.08) ** 2)) * (0.4 + 0.6 * Math.max(0, Math.sin(al) * 0.5 + back * 0.5));
          out -= 0.035 * Math.exp(-((rho / 0.38) ** 2));                     // concha
          if (Math.sin(al) < -0.6) out += 0.012 * rho;                          // lobe
          P.push(s * (xs + out), y, z);
          earAO.push(rho < 0.45 ? 0.55 + rho : 1);
        }
      }
      for (let r = 0; r < NE - 1; r++) {
        for (let m = 0; m < NA; m++) {
          const a = base + r * NA + m, b = base + r * NA + ((m + 1) % NA), c = base + (r + 1) * NA + m, d = base + (r + 1) * NA + ((m + 1) % NA);
          tris.push(a, b, c, b, d, c);
        }
      }
      for (let r = 0; r < NE; r++) {
        for (let m = 0; m < NA; m++) {
          const k = base + r * NA + m;
          const pa = P.slice(k * 3, k * 3 + 3);
          const kr = base + Math.min(NE - 1, r + 1) * NA + m, kl = base + Math.max(0, r - 1) * NA + m;
          const km = base + r * NA + ((m + 1) % NA), kp = base + r * NA + ((m - 1 + NA) % NA);
          const du = [P[kr * 3] - P[kl * 3], P[kr * 3 + 1] - P[kl * 3 + 1], P[kr * 3 + 2] - P[kl * 3 + 2]];
          const dv = [P[km * 3] - P[kp * 3], P[km * 3 + 1] - P[kp * 3 + 1], P[km * 3 + 2] - P[kp * 3 + 2]];
          let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
          const len = Math.hypot(n[0], n[1], n[2]) || 1;
          n = n.map((v) => v / len);
          if (n[0] * s < 0) n = n.map((v) => -v);
          earN.push(...n);
          void pa;
        }
      }
    }
    const nVert = P.length / 3;
    const pos32 = new Float32Array(P);
    const nor32 = new Float32Array(nVert * 3);
    // Smooth the skin normals over the grid so light flows across the face
    // instead of banding along mesh columns.
    for (let pass = 0; pass < 2; pass++) {
      const S2 = new Float32Array(N);
      for (let j = 1; j < NR - 1; j++) {
        for (let i = 0; i < NC; i++) {
          const k = idx(i, j);
          if (hole[k]) continue;
          let sx = N[k * 3] * 2, sy = N[k * 3 + 1] * 2, sz = N[k * 3 + 2] * 2;
          for (const q of [idx(i - 1, j), idx(i + 1, j), idx(i, j - 1), idx(i, j + 1)]) {
            if (lipSide[q] && lipSide[k] && lipSide[q] !== lipSide[k]) continue;   // keep the lip line crisp
            sx += N[q * 3]; sy += N[q * 3 + 1]; sz += N[q * 3 + 2];
          }
          const l = Math.hypot(sx, sy, sz) || 1;
          S2[k * 3] = sx / l; S2[k * 3 + 1] = sy / l; S2[k * 3 + 2] = sz / l;
        }
      }
      N.set(S2);
    }
    nor32.set(N, 0);
    nor32.set(earN, earStart * 3);
    const ao = new Float32Array(nVert);
    ao.set(AO, 0);
    ao.set(earAO, earStart);

    // per-vertex material: albedo and masks
    const albedo = new Float32Array(nVert).fill(0.44);                 // skin tone taken from the reference
    const hairM = new Float32Array(nVert), browM = new Float32Array(nVert), lashM = new Float32Array(nVert), mat = new Uint8Array(nVert);
    for (let k = 0; k < nSkin; k++) {
      const x = pos32[k * 3], y = pos32[k * 3 + 1], th = TH[k], ax = Math.abs(x);
      // an irregular, soft hairline: low-frequency waves plus fine jitter, wider at the temples
      const temple = Math.exp(-(((Math.abs(th) - 1.15) / 0.25) ** 2));
      const hl = hairline(th) + 0.014 * Math.sin(th * 23) + 0.01 * Math.sin(th * 57 + 1.3) + 0.03 * temple * Math.sin(y * 40 + th * 9);
      const soft = 0.02 + 0.05 * temple;
      hairM[k] = sm(hl - soft, hl + soft * 1.4, y);
      if (Math.cos(th) > 0.3) {
        const e = eyeShape(x, y);
        // eyebrows: a tapered arc above each eye
        const bdx = e.s * (x - e.s * 0.33);                                   // > 0 outward
        const by = 0.155 + 0.03 * Math.cos(bdx * 6) - 0.02 * sm(0, 0.16, bdx);
        const half = 0.024 * (1 - 0.55 * sm(-0.16, 0.16, bdx));
        if (Math.abs(bdx) < 0.17) browM[k] = sm(half, half * 0.4, Math.abs(y - by)) * sm(0.17, 0.12, Math.abs(bdx));
        // lash line along the upper lid edge, faint lower lash line
        if (e.yT !== null) {
          const w = 1 - Math.min(1, Math.abs(e.dx) / 0.125);
          if (y >= e.yT - 0.002) lashM[k] = 0.85 * sm(e.yT + 0.012, e.yT, y) * Math.pow(w, 0.4);          // feathered, fades at the corners
          else if (y <= e.yB + 0.002) lashM[k] = 0.3 * sm(e.yB - 0.008, e.yB, y) * Math.pow(w, 0.6);
          ao[k] *= 1 - 0.22 * Math.exp(-(((y - e.yT) / 0.012) ** 2)) * w - 0.12 * Math.exp(-(((y - e.yB) / 0.009) ** 2)) * w;
        }
        // lips
        if (ax < LIP.w + 0.02 && y < yU(x) + 0.004 && y > yD(x) - 0.004) { albedo[k] = 0.33; mat[k] = 1; }
        // nostrils, mouth seam, inner eye corners darken
        const nos = Math.max(gauss(x - 0.05, y + 0.42, 0.024, 0.014), gauss(x + 0.05, y + 0.42, 0.024, 0.014));
        ao[k] *= 1 - 0.35 * nos;
        if (ax < LIP.w) ao[k] *= 1 - 0.45 * Math.exp(-(((y - yL(x)) / 0.008) ** 2));
        ao[k] *= 1 - 0.3 * gauss(ax - 0.17, y - 0.0, 0.03, 0.03);
        ao[k] *= 1 - 0.1 * gauss(x, y + 0.445, 0.07, 0.03);
        ao[k] *= 1 - 0.2 * gauss(x, y - (yD(0) - 0.05), 0.12, 0.02);
      }
      ao[k] *= 1 - 0.35 * sm(-0.86, -1.04, y);                                 // under the jaw
    }
    return { pos: pos32, nor: nor32, ao, albedo, hairM, browM, lashM, mat, tris: new Uint32Array(tris), nSkin, nVert, TH, lipSide, NC, NR };
  }

  /* ===================================================================
     3. Rig: per-vertex weights for each channel
     =================================================================== */
  function buildRig(M) {
    const ids = [], W8 = [];
    for (let k = 0; k < M.nSkin; k++) {
      const x = M.pos[k * 3], y = M.pos[k * 3 + 1], z = M.pos[k * 3 + 2];
      if (z < 0.15) continue;
      const ax = Math.abs(x), l = yL(x);
      // jaw: everything under the lip line moves; cheeks partly; fades toward the ears
      let jaw;
      // inside the mouth the lower lip drops fully at the centre and tapers to the corners (a lens-shaped opening)
      if (ax < LIP.w) jaw = M.lipSide[k] === -1 || y < l ? Math.max(1 - 0.8 * sm(0.08, LIP.w, ax), sm(l - 0.03, l - 0.15, y)) : 0;
      else jaw = sm(yL(LIP.w) + 0.03, yL(LIP.w) - 0.14, y);
      jaw *= 1 - sm(0.5, 0.74, ax);
      if (y < -0.8) jaw = Math.max(jaw, (1 - sm(0.45, 0.7, ax)));
      const lipEnv = 1 - sm(0.2, 0.31, ax);
      const up = y >= l ? lipEnv * sm(l + 0.12, l + 0.02, y) : 0;
      const lo = y < l ? lipEnv * sm(l - 0.13, l - 0.03, y) : 0;
      const corner = gauss(ax - 0.27, y - yL(0.27), 0.08, 0.06);
      const cheek = gauss(ax - 0.36, y + 0.38, 0.14, 0.14);
      const mouth = gauss(x, y - LIP.y, 0.3, 0.14);
      const brow = gauss(ax - 0.3, y - 0.17, 0.2, 0.08);
      // lids
      let lidUp = 0, lidLo = 0, lidMove = 0, eyeS = 0;
      const e = eyeShape(x, y);
      if (e.yT !== null) {
        const w = 1 - sm(0.1, 0.125, Math.abs(e.dx));
        if (y >= e.yT - 0.001) { lidUp = w * sm(e.yT + 0.085, e.yT, y); lidMove = (e.yB + 0.004) - e.yT; }
        else if (y <= e.yB + 0.001) lidLo = w * sm(e.yB - 0.05, e.yB, y);
        eyeS = e.s;
      }
      const any = jaw + up + lo + corner + cheek + mouth + brow + lidUp + lidLo;
      if (any < 0.01) continue;
      ids.push(k);
      W8.push(jaw, up, lo, corner, cheek, mouth, brow, lidUp, lidLo, lidMove, eyeS);
    }
    return { ids: new Uint32Array(ids), w: new Float32Array(W8), stride: 11 };
  }

  /* ===================================================================
     4. Dots: Poisson-disk samples spread over the surface by area
     =================================================================== */
  function buildDots(M, rigSet) {
    const T = M.tris, P = M.pos, nT = T.length / 3;
    const weightOf = (v) => {
      let w = 1 - 0.35 * M.hairM[v] + 0.7 * M.browM[v] + 0.6 * M.lashM[v] + (M.mat[v] === 1 ? 0.3 : 0);
      const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
      if (z < -0.25) w *= 0.3;                                                // the back is rarely seen
      if (Math.abs(x) < 0.45 && y > -0.95 && y < 0.25 && z > 0.4) w *= 1.25;  // detail where faces are read
      return w;
    };
    const area = new Float32Array(nT);
    let total = 0;
    for (let t = 0; t < nT; t++) {
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
      const u = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
      const v = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
      const cx = u[1] * v[2] - u[2] * v[1], cy = u[2] * v[0] - u[0] * v[2], cz = u[0] * v[1] - u[1] * v[0];
      area[t] = 0.5 * Math.hypot(cx, cy, cz) * (weightOf(a) + weightOf(b) + weightOf(c)) / 3;
      total += area[t];
    }
    const TARGET = 52000, CAND = TARGET * 2.3;
    const r0 = Math.sqrt(total / TARGET) * 0.78;
    // candidates
    const cdf = new Float32Array(nT);
    let acc = 0;
    for (let t = 0; t < nT; t++) { acc += area[t]; cdf[t] = acc; }
    const cand = [];
    for (let n = 0; n < CAND; n++) {
      const r = rnd() * acc;
      let lo = 0, hi = nT - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < r) lo = mid + 1; else hi = mid; }
      let b1 = rnd(), b2 = rnd();
      if (b1 + b2 > 1) { b1 = 1 - b1; b2 = 1 - b2; }
      cand.push([lo, b1, b2]);
    }
    // Poisson acceptance with a spatial hash
    const cell = r0, hash = new Map(), kept = [];
    const keyOf = (x, y, z) => ((Math.floor(x / cell) * 73856093) ^ (Math.floor(y / cell) * 19349663) ^ (Math.floor(z / cell) * 83492791));
    for (const c of cand) {
      const [t, b1, b2] = c, b0 = 1 - b1 - b2;
      const a = T[t * 3], b = T[t * 3 + 1], d = T[t * 3 + 2];
      const x = P[a * 3] * b0 + P[b * 3] * b1 + P[d * 3] * b2;
      const y = P[a * 3 + 1] * b0 + P[b * 3 + 1] * b1 + P[d * 3 + 1] * b2;
      const z = P[a * 3 + 2] * b0 + P[b * 3 + 2] * b1 + P[d * 3 + 2] * b2;
      const w = (weightOf(a) + weightOf(b) + weightOf(d)) / 3;
      const r = r0 / Math.sqrt(w), r2 = r * r;
      let ok = true;
      const gx = Math.floor(x / cell), gy = Math.floor(y / cell), gz = Math.floor(z / cell);
      for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1 && ok; j++) for (let k = -1; k <= 1 && ok; k++) {
        const list = hash.get(((gx + i) * 73856093) ^ ((gy + j) * 19349663) ^ ((gz + k) * 83492791));
        if (!list) continue;
        for (const q of list) { const dx = q[0] - x, dy = q[1] - y, dz = q[2] - z; if (dx * dx + dy * dy + dz * dz < r2) { ok = false; break; } }
      }
      if (!ok) continue;
      const key = keyOf(x, y, z);
      if (!hash.has(key)) hash.set(key, []);
      hash.get(key).push([x, y, z]);
      kept.push(c);
    }
    // split into rig-driven (dynamic) and static dots
    const dyn = [], stat = [];
    for (const c of kept) {
      const t = c[0], a = T[t * 3], b = T[t * 3 + 1], d = T[t * 3 + 2];
      (rigSet[a] || rigSet[b] || rigSet[d] ? dyn : stat).push(c);
    }
    return { dyn, stat };
  }

  /* ===================================================================
     5. Inner parts: eyes, teeth, tongue, mouth cavity
     =================================================================== */
  function fib(n, fn) {
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
      fn(Math.cos(th) * r, y, Math.sin(th) * r);
    }
  }

  /* ===================================================================
     6. Lip-sync: text to visemes, scheduling, coarticulation
     =================================================================== */
  // channels: jaw, press, funnel, stretch, tuck, raise, tongueUp, tongueOut
  const VIS = {
    sil: [0, 0, 0, 0, 0, 0, 0, 0],
    PP: [0, 1, 0, 0, 0, 0, 0, 0],
    FF: [0.08, 0, 0, 0.1, 1, 0.3, 0, 0],
    TH: [0.18, 0, 0, 0.2, 0, 0, 0, 0.8],
    DD: [0.2, 0, 0, 0.15, 0, 0, 0.8, 0],
    kk: [0.3, 0, 0, 0.1, 0, 0, 0, 0],
    CH: [0.18, 0, 0.65, 0, 0, 0.2, 0.3, 0],
    SS: [0.05, 0, 0, 0.55, 0, 0.1, 0.3, 0],
    RR: [0.18, 0, 0.45, 0, 0, 0, 0.2, 0],
    aa: [0.75, 0, 0, 0.15, 0, 0, 0, 0],
    E: [0.4, 0, 0, 0.55, 0, 0, 0, 0],
    I: [0.22, 0, 0, 0.8, 0, 0, 0, 0],
    O: [0.5, 0, 0.85, 0, 0, 0, 0, 0],
    U: [0.22, 0, 1, 0, 0, 0, 0, 0],
  };
  const VOWEL = { aa: 1, E: 1, I: 1, O: 1, U: 1 };
  const RULES = [
    ["tch", ["CH"]], ["dge", ["CH"]], ["igh", ["aa", "I"]], ["ough", ["O"]], ["augh", ["O"]],
    ["th", ["TH"]], ["sh", ["CH"]], ["ch", ["CH"]], ["ph", ["FF"]], ["wh", ["U"]], ["qu", ["kk", "U"]], ["ck", ["kk"]],
    ["ng", ["kk"]], ["nk", ["kk"]], ["oo", ["U"]], ["ou", ["aa", "U"]], ["ow", ["O", "U"]], ["oi", ["O", "I"]], ["oy", ["O", "I"]],
    ["ee", ["I"]], ["ea", ["I"]], ["ie", ["I"]], ["ey", ["E", "I"]], ["ai", ["E", "I"]], ["ay", ["E", "I"]], ["ei", ["E", "I"]],
    ["oa", ["O"]], ["oe", ["O"]], ["au", ["O"]], ["aw", ["O"]], ["ew", ["I", "U"]], ["ue", ["U"]], ["er", ["RR"]], ["ir", ["RR"]], ["ur", ["RR"]],
  ];
  const SINGLE = { a: ["aa"], e: ["E"], i: ["I"], o: ["O"], u: ["aa"], y: ["I"], b: ["PP"], m: ["PP"], p: ["PP"], f: ["FF"], v: ["FF"],
    t: ["DD"], d: ["DD"], n: ["DD"], l: ["DD"], s: ["SS"], z: ["SS"], c: ["kk"], k: ["kk"], g: ["kk"], q: ["kk"], x: ["kk", "SS"],
    j: ["CH"], r: ["RR"], w: ["U"], h: ["kk"] };
  const NUMWORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  function wordVisemes(word) {
    let w = word.toLowerCase().replace(/[0-9]/g, (d) => " " + NUMWORD[+d] + " ").replace(/[^a-z ]/g, "");
    if (w.length > 3 && w.endsWith("e") && !/[aeiou]e$/.test(w)) w = w.slice(0, -1);         // silent final e
    const out = [];
    for (let i = 0; i < w.length;) {
      if (w[i] === " ") { i++; continue; }
      let hit = null;
      for (const [g, v] of RULES) if (w.startsWith(g, i)) { hit = [g.length, v]; break; }
      if (!hit) hit = [1, SINGLE[w[i]] || []];
      if (i === 0 && w[0] === "y") hit = [1, ["I"]];
      for (const v of hit[1]) if (out[out.length - 1] !== v) out.push(v);
      i += hit[0];
    }
    return out.length ? out : ["aa"];
  }

  class LipSync {
    constructor() { this.q = []; this.words = []; }
    clear() { this.q = []; this.words = []; }
    // schedule words; returns index of the first scheduled word
    schedule(words, start, unit) {
      let t = Math.max(start, this.q.length ? this.q[this.q.length - 1].t1 : start);
      const first = this.words.length;
      for (const w of words) {
        const vis = wordVisemes(w);
        const wStart = t;
        for (const v of vis) {
          const d = unit * (VOWEL[v] ? 1.5 : v === "PP" ? 1.1 : 0.9);
          this.q.push({ v, t0: t, t1: t + d, word: this.words.length });
          t += d;
        }
        this.words.push({ start: wStart, end: t });
        t += unit * 0.5;                                                   // a breath between words
      }
      return first;
    }
    // move word i (and everything after it) to start now
    anchor(i, now) {
      const w = this.words[i];
      if (!w) return;
      const shift = now - w.start;
      this.q = this.q.filter((e) => e.word >= i);
      for (const e of this.q) { e.t0 += shift; e.t1 += shift; }
      for (let k = i; k < this.words.length; k++) { this.words[k].start += shift; this.words[k].end += shift; }
    }
    // the target channel values now, with anticipation of the next sound
    sample(now, out) {
      out.fill(0);
      while (this.q.length && this.q[0].t1 < now - 40) this.q.shift();
      // catch up if far behind (recognition lag): drop backlog beyond 600 ms
      if (this.q.length && this.q[0].t0 < now - 600) this.q.shift();
      const cur = this.q.find((e) => e.t0 <= now && e.t1 > now);
      if (!cur) return false;
      const i = this.q.indexOf(cur), next = this.q[i + 1];
      const a = VIS[cur.v], k = (now - cur.t0) / (cur.t1 - cur.t0);
      const blend = next && next.t0 - cur.t1 < 30 ? sm(0.55, 1, k) * 0.6 : 0;
      const b = next ? VIS[next.v] : VIS.sil;
      for (let c = 0; c < 8; c++) out[c] = a[c] * (1 - blend) + b[c] * blend;
      return true;
    }
    busy(now) { return this.q.length > 0 && this.q[this.q.length - 1].t1 > now; }
  }

  /* ===================================================================
     7. Matrices
     =================================================================== */
  const M4 = {
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp(fovy, aspect, n, f) { const t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f); return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]); },
    trans(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); },
    rx(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
    ry(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
    rz(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
    lookAt(e, c, u) {
      let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z = z.map((v) => v / zl);
      let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; const xl = Math.hypot(...x); x = x.map((v) => v / xl);
      const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const d = (a) => a[0] * e[0] + a[1] * e[1] + a[2] * e[2];
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x), -d(y), -d(z), 1]);
    },
    mat3(m) { return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]); },
  };

  /* ===================================================================
     8. Shaders
     =================================================================== */
  const VS_DEPTH = `#version 300 es
    in vec3 aPos; uniform mat4 uMVP;
    void main() { gl_Position = uMVP * vec4(aPos, 1.0); }`;
  const FS_DEPTH = `#version 300 es
    precision mediump float; out vec4 o; void main() { o = vec4(0.0); }`;
  const VS_DOTS = `#version 300 es
    in vec3 aPos; in vec3 aNor; in float aAlb; in float aPart; in float aMat; in vec3 aLocal;
    uniform mat4 uModel; uniform mat4 uViewProj; uniform mat3 uNorm;
    uniform mat3 uGaze; uniform vec3 uEyeL; uniform vec3 uEyeR;
    uniform float uJaw; uniform vec2 uHinge; uniform float uTeeth; uniform float uTongueUp; uniform float uTongueOut;
    uniform vec3 uKey; uniform vec3 uFill; uniform float uDarkInk; uniform float uSize; uniform float uFocal; uniform float uExposure;
    uniform mat4 uLightVP; uniform mediump sampler2DShadow uShadow; uniform float uShadowTexel;
    uniform float uAssemble; uniform float uTime;
    out float vTone;
    float shadowAt(vec4 world) {
      vec4 ls = uLightVP * world; vec3 sc = ls.xyz / ls.w * 0.5 + 0.5;
      if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0) return 1.0;
      // soft penumbra: 12 taps on two rings (about 4 texels wide)
      float o = uShadowTexel, z = sc.z - 0.0025, s = 0.0;
      for (int i = 0; i < 12; i++) {
        float a = float(i) * 2.399, r = (i < 6 ? 1.6 : 3.4) * o;
        s += texture(uShadow, vec3(sc.xy + vec2(cos(a), sin(a)) * r, z));
      }
      return s / 12.0;
    }
    vec3 jawRot(vec3 p) {
      float c = cos(uJaw), s = sin(uJaw);
      vec2 q = p.yz - uHinge;
      return vec3(p.x, uHinge.x + c * q.x - s * q.y, uHinge.y + s * q.x + c * q.y);
    }
    vec3 jawRotN(vec3 n) { float c = cos(uJaw), s = sin(uJaw); return vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z); }
    float hash(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return float(x) / 4294967295.0; }
    void main() {
      vec3 p = aPos, n = aNor; float alb = aAlb; float sizeMul = 1.0;
      float shin = 20.0, ks = 0.08;
      if (aPart > 0.5 && aPart < 2.5) {                       // eyes
        vec3 c = aPart < 1.5 ? uEyeL : uEyeR;
        vec3 l = normalize(aLocal);
        float ang = acos(clamp(l.z, -1.0, 1.0));
        float stripes = 0.5 + 0.5 * sin(atan(l.y, l.x) * 38.0);
        alb = ang < 0.17 ? 0.02 : ang < 0.47 ? 0.07 + 0.1 * stripes * smoothstep(0.17, 0.47, ang) : ang < 0.53 ? 0.03 : 0.74;
        sizeMul = 0.62;
        n = uGaze * l; p = c + uGaze * aLocal; shin = 260.0; ks = 1.6;
        alb *= 1.0 - 0.5 * smoothstep(0.012, 0.055, p.y - c.y);   // the upper lid's soft shadow on the eye
        alb *= 1.0 - 0.25 * smoothstep(0.07, 0.11, abs(p.x - c.x)); // corners of the eye sit in shade
      } else if (aPart > 3.5 && aPart < 5.5) {                 // jaw-attached: lower teeth, tongue
        if (aPart > 4.5) { float tip = aLocal.y; p.y += uTongueUp * 0.06 * tip; p.z += uTongueOut * 0.07 * tip; }
        p = jawRot(p); n = jawRotN(n);
      }
      if (aMat > 0.5 && aMat < 1.5) { shin = 40.0; ks = 0.18; }   // lips
      if (aMat > 2.5 && aMat < 3.5) { shin = 30.0; ks = 0.25; alb *= uTeeth; sizeMul = 0.7; }   // teeth: only seen once the lips part
      if (aMat > 3.5) { ks = 0.02; }                               // hair and cavity
      // Intro: the head gathers out of drifting dust. Each dot starts in a wide
      // swirl, waits a moment that grows from the face outward, then settles.
      float form = 1.0;
      if (uAssemble < 1.0) {
        uint id = uint(gl_VertexID);
        float r1 = hash(id * 3u + 1u), r2 = hash(id * 3u + 2u), r3 = hash(id * 3u + 3u);
        float delay = 0.08 + 0.42 * (0.55 * r1 + 0.45 * smoothstep(0.9, -0.9, aPos.z));
        float k = clamp((uAssemble - delay) / 0.5, 0.0, 1.0);
        k = 1.0 - pow(1.0 - k, 3.0);
        float ang = r2 * 6.2832 + uTime * (0.25 + 0.3 * r3), rad = 1.4 + 2.2 * r1;
        vec3 dust = vec3(cos(ang) * rad, mix(-1.4, 2.0, r3) + 0.15 * sin(uTime * 0.7 + r1 * 9.0), sin(ang) * rad * 0.6);
        // the path curls in rather than flying straight
        float curl = (1.0 - k) * 1.6;
        vec3 q = mix(dust, p, k);
        p = vec3(q.x * cos(curl) - q.z * sin(curl), q.y, q.x * sin(curl) + q.z * cos(curl));
        p = mix(p, q, k);
        form = k;
        if (aPart > 2.5 && aPart < 6.5 && uAssemble < 0.97) form = 0.0;   // the mouth's inside waits for the surface
      }
      vec4 world = uModel * vec4(p, 1.0);
      float sh = mix(1.0, shadowAt(world), form);
      vec3 N = normalize(uNorm * n);
      vec3 H = normalize(uKey + vec3(0.0, 0.0, 1.0));
      float light;
      if (aMat > 6.5) {                                          // hair strand: Kajiya-Kay, n is the tangent
        float tl = dot(N, uKey), th = dot(N, H);
        float diffH = sqrt(max(0.0, 1.0 - tl * tl)), specH = pow(sqrt(max(0.0, 1.0 - th * th)), 80.0) * mix(0.16, 0.04, aLocal.y);
        light = alb * (0.14 + 0.85 * diffH * (0.35 + 0.65 * sh)) + specH * sh;
        sizeMul = mix(0.82, 0.5, aLocal.y) * (1.0 - 0.4 * aLocal.x);   // strands taper to the tip; brows finer
        N = vec3(0.0, 0.0, 1.0);
      } else {
        float skin = aMat < 1.5 ? 1.0 : 0.0;
        float d = dot(N, uKey);
        float diff = mix(max(d, 0.0), max((d + 0.45) / 1.45, 0.0), skin);  // wrap light: skin scatters
        float fill = max(dot(N, uFill), 0.0);
        float spec = pow(max(dot(N, H), 0.0), shin) * ks;
        float rim = pow(1.0 - max(N.z, 0.0), 3.0);
        float bounce = max(-N.y, 0.0) * 0.12 + max(N.z, 0.0) * 0.06;     // light bounced from below and the room
        float lit = mix(0.45, 1.0, sh);                                  // shadows keep detail: skin passes light
        light = alb * (0.1 + 0.95 * diff * lit + 0.16 * fill + bounce + 0.05 * rim) + spec * sh;
      }
      float tone = uDarkInk > 0.5 ? clamp((1.0 - light) * 1.12, 0.0, 1.0) : clamp(light * uExposure, 0.0, 1.0);
      tone = pow(tone, 0.9) * mix(0.7, 1.0, smoothstep(-0.7, 0.55, world.z));   // the far side recedes
      vec4 clip = uViewProj * world;
      gl_Position = clip;
      gl_PointSize = max(0.0, uSize * sizeMul * (0.35 + 1.0 * tone) * uFocal / clip.w);
      if (form < 1.0) { tone *= mix(0.35, 1.0, form); sizeMul *= mix(0.6, 1.0, form); gl_PointSize = max(0.0, uSize * sizeMul * (0.35 + tone) * uFocal / clip.w); }
      bool hidden = form <= 0.0 || (N.z < -0.2 && form > 0.98);   // the back faces away once formed
      vTone = hidden ? 0.0 : form < 1.0 ? max(tone, 0.05) : tone;
    }`;
  const FS_DOTS = `#version 300 es
    precision mediump float; in float vTone; uniform vec3 uInk; out vec4 o;
    void main() {
      vec2 d = gl_PointCoord * 2.0 - 1.0; float r = dot(d, d);
      if (r > 1.0 || vTone < 0.03) discard;
      float a = (0.12 + 0.88 * vTone) * smoothstep(1.0, 0.55, r);
      o = vec4(uInk * a, a);
    }`;

  /* ===================================================================
     9. The head
     =================================================================== */
  function create(canvas, opts) {
    const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true, alpha: true, powerPreference: "low-power" });
    if (!gl) return null;
    const host = opts.host || canvas.parentNode;
    const reduced = opts.reduced || (() => false);

    // --- build ---
    const tb = performance.now();
    const model = buildModel();
    const tm = performance.now();
    const rig = buildRig(model);
    const rigSet = new Uint8Array(model.nVert);
    for (const k of rig.ids) rigSet[k] = 1;
    const td = performance.now();
    const dots = buildDots(model, rigSet);
    const te = performance.now();
    const livePos = new Float32Array(model.pos);           // deformed mesh
    const liveNor = new Float32Array(model.nor);

    // dot attribute arrays
    const parts = [];
    const pushDot = (x, y, z, nx, ny, nz, alb, part, mat, lx, ly, lz) => parts.push(x, y, z, nx, ny, nz, alb, part, mat, lx, ly, lz);
    const T = model.tris;
    const dynDots = dots.dyn;
    const meshDot = (c, isDyn) => {
      const [t, b1, b2] = c, b0 = 1 - b1 - b2, a = T[t * 3], b = T[t * 3 + 1], d = T[t * 3 + 2];
      const at = (arr, i) => arr[a * 3 + i] * b0 + arr[b * 3 + i] * b1 + arr[d * 3 + i] * b2;
      const s1 = (arr) => arr[a] * b0 + arr[b] * b1 + arr[d] * b2;
      const hair = s1(model.hairM), brow = s1(model.browM), lash = s1(model.lashM), ao = s1(model.ao);
      let alb = s1(model.albedo) * ao, mat = model.mat[a] === 1 && model.mat[b] === 1 ? 1 : 0, off = 0;
      if (hair > 0.5) {
        const px = at(model.pos, 0), py = at(model.pos, 1), pz = at(model.pos, 2);
        const nearPart = py > 0.35 && pz > -0.5 ? Math.exp(-(((Math.atan2(px, pz) - 0.42) / 0.03) ** 2)) : 0;
        alb = (0.12 + 0.26 * nearPart) * ao; mat = nearPart > 0.5 ? 0 : 4;   // scalp; skin shows along the parting
      }
      if (brow > 0.45) { alb *= 0.85; }                                     // the brow is drawn by its strands, not painted on the skin
      if (lash > 0.3) { alb = Math.min(alb, 0.06 + 0.3 * (1 - lash)); mat = 4; off = 0.004; }
      const nx = at(model.nor, 0), ny = at(model.nor, 1), nz = at(model.nor, 2);
      pushDot(at(model.pos, 0) + nx * off, at(model.pos, 1) + ny * off, at(model.pos, 2) + nz * off, nx, ny, nz, alb, 0, mat, 0, 0, 0);
      if (isDyn) dynMeta.push(t, b1, b2, off, 0, 0, 0);
    };
    const dynMeta = [];
    for (const c of dynDots) meshDot(c, true);
    // Eyelashes: bound to the lid-margin vertices so they ride every blink.
    // Upper lashes curve up and out, longest at the outer third; lower ones are
    // short and sparse. Each lash is a few tapering dots.
    (function lashes() {
      const triOf = new Int32Array(model.nVert).fill(-1);
      for (let t = 0; t < T.length / 3; t++) for (let j = 0; j < 3; j++) if (triOf[T[t * 3 + j]] < 0) triOf[T[t * 3 + j]] = t;
      const P = model.pos;
      const nearest = (x, y, z) => {
        let best = -1, bd = 1e9;
        for (const k of rig.ids) {
          const d = (P[k * 3] - x) ** 2 + (P[k * 3 + 1] - y) ** 2 + (P[k * 3 + 2] - z) ** 2;
          if (d < bd && triOf[k] >= 0) { bd = d; best = k; }
        }
        return best;
      };
      for (const s of [-1, 1]) {
        for (const [upper, count] of [[true, 110], [false, 40]]) {
          for (let i = 0; i < count; i++) {
            const u = -0.96 + 1.92 * ((i + rnd() * 0.6) / count);
            const x = s * EYE.x + u * 0.125;
            const e = eyeShape(x, upper ? EYE.y + 0.03 : EYE.y - 0.02);
            if (e.yT === null) continue;
            const y = upper ? e.yT + 0.0015 : e.yB - 0.0015;
            const v = nearest(x, y, eyeballZ(x - s * EYE.x, y - EYE.y) + 0.012);
            if (v < 0) continue;
            const t = triOf[v], j = T[t * 3] === v ? 0 : T[t * 3 + 1] === v ? 1 : 2;
            const b1 = j === 1 ? 1 : 0, b2 = j === 2 ? 1 : 0;
            const outer = Math.max(0, u * s);                              // 0 inner corner .. 1 outer corner
            const L = (upper ? 0.02 + 0.016 * Math.sin(Math.PI * (0.25 + 0.6 * (u * s + 1) / 2)) : 0.009 + 0.004 * rnd()) * (0.85 + 0.3 * rnd());
            const n = [model.nor[v * 3], model.nor[v * 3 + 1], model.nor[v * 3 + 2]];
            const PTS = upper ? 5 : 3;
            for (let k = 1; k <= PTS; k++) {
              const q = k / PTS;
              const off = L * (0.15 + 0.6 * q);                           // out of the lid
              const lift = (upper ? 1 : -0.8) * L * (0.2 * q + 0.8 * q * q);  // curls up (or down)
              const lat = s * L * 0.35 * q * outer;                       // splays toward the outer corner
              pushDot(P[v * 3] + n[0] * off + lat, P[v * 3 + 1] + n[1] * off + lift, P[v * 3 + 2] + n[2] * off,
                n[0], n[1], n[2], 0.02 + 0.03 * rnd(), 0, 7, q, 1, 0);
              dynMeta.push(t, b1, b2, off, lift, s, lat);
            }
          }
        }
      }
    })();
    const nDyn = dynMeta.length / 7;
    for (const c of dots.stat) meshDot(c, false);
    // eyes
    for (const s of [-1, 1]) {
      const part = s < 0 ? 1 : 2;
      fib(2000, (x, y, z) => { if (z > -0.2) pushDot(0, 0, 0, x, y, z, 0.9, part, 2, x * EYE.r, y * EYE.r, z * EYE.r); });
    }
    // teeth (upper static, lower with the jaw)
    const teeth = (lower) => {
      for (let i = 0; i < 520; i++) {
        const ph = (rnd() * 2 - 1) * 1.15, yy = lower ? LIP.y - 0.02 - rnd() * 0.05 : LIP.y + 0.012 - rnd() * 0.055;
        const x = 0.205 * Math.sin(ph) * 1.05, z = 0.73 - (lower ? 0.018 : 0) - 0.21 * (1 - Math.cos(ph));
        const gap = Math.pow(Math.abs(Math.sin(ph * (Math.abs(ph) < 0.35 ? 9 : 7))), 0.3);
        const edge = lower ? sm(LIP.y - 0.02, LIP.y - 0.03, yy) : sm(LIP.y - 0.043, LIP.y - 0.035, yy);
        pushDot(x, yy, z, Math.sin(ph), 0, Math.cos(ph), (0.92 - 0.35 * (1 - gap)) * (1 - 0.6 * Math.abs(ph) / 1.15) * (0.6 + 0.4 * edge), lower ? 4 : 3, 3, 0, 0, 0);
      }
    };
    teeth(false); teeth(true);
    // tongue (jaw-attached, tip can rise and push out)
    for (let i = 0; i < 1100; i++) {
      const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
      if (u * u + v * v > 1) continue;
      const x = u * 0.13, z = 0.53 + v * 0.19, y = LIP.y - 0.085 + 0.045 * Math.sqrt(1 - u * u - v * v);
      pushDot(x, y, z, 0, 1, 0.2, 0.2 * (0.5 + 0.5 * sm(-0.4, 0.8, v)), 5, 0, 0, sm(0.1, 1, v), 0);   // tongue: in the mouth's shadow
    }
    // mouth cavity: dark walls, upper half static, lower half with the jaw
    for (let i = 0; i < 2600; i++) {
      const u = rnd() * Math.PI * 2, v = rnd() * Math.PI;
      const x = Math.cos(u) * Math.sin(v) * 0.2, y = LIP.y - 0.03 + Math.cos(v) * 0.11, z = 0.42 + Math.sin(u) * Math.sin(v) * 0.22;
      if (z > 0.6) continue;
      pushDot(x, y, z, -x, LIP.y - y, 0.6 - z, 0.03, y < LIP.y - 0.03 ? 4 : 6, 5, 0, 0, 0);
    }
    // hair: short coily strands grown from the scalp, combed out from the crown whorl
    (function strands() {
      const P = model.pos, Nn = model.nor, HM = model.hairM, BM = model.browM, nT = T.length / 3;
      const grow = (mask, minM, count, make) => {
        const cdf = [], ids = [];
        let acc = 0;
        for (let t = 0; t < nT; t++) {
          const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
          if (a >= model.nSkin) continue;
          const m = (mask[a] + mask[b] + mask[c]) / 3;
          if (m < minM) continue;
          const u = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
          const v = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
          acc += 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) * m;
          cdf.push(acc); ids.push(t);
        }
        for (let n = 0; n < count; n++) {
          const r = rnd() * acc;
          let lo = 0, hi = cdf.length - 1;
          while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < r) lo = mid + 1; else hi = mid; }
          const t = ids[lo];
          let b1 = rnd(), b2 = rnd();
          if (b1 + b2 > 1) { b1 = 1 - b1; b2 = 1 - b2; }
          const b0 = 1 - b1 - b2, a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
          const at = (arr, i) => arr[a * 3 + i] * b0 + arr[b * 3 + i] * b1 + arr[c * 3 + i] * b2;
          const p0 = [at(P, 0), at(P, 1), at(P, 2)];
          let n0 = [at(Nn, 0), at(Nn, 1), at(Nn, 2)];
          const nl = Math.hypot(...n0); n0 = n0.map((v) => v / nl);
          make(p0, n0, mask[a] * b0 + mask[b] * b1 + mask[c] * b2);
        }
      };
      const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      // Hair: medium length with a side parting and natural volume.
      // Guide strands are grown step by step: they lift off the scalp at the
      // root (volume), are combed away from the part, fall with gravity and
      // never pass through the skull. Each guide leads a lock of child strands
      // that follow it with a tapering offset, so the hair falls in clumps.
      const PART = 0.42;                                                 // part angle (head's side, viewer's right)
      const atTop = (p) => sm(-0.62, -0.3, p[2]) * sm(0.25, 0.5, p[1]);  // the parted region: front and top
      const flowAt = (p, n) => {
        const th = Math.atan2(p[0], p[2]), side = th > PART ? 1 : -1;
        const top = atTop(p);
        const swept = side < 0 ? [-1, -0.22, 0.12] : [1, -0.5, -0.05];     // across the forehead / down toward the ear
        const back = [0.15 * Math.sign(p[0] || 1), -1, -0.25];
        let f = [0, 1, 2].map((j) => swept[j] * top + back[j] * (1 - top));
        const dn = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
        return norm([f[0] - n[0] * dn, f[1] - n[1] * dn, f[2] - n[2] * dn]);
      };
      // keep a point at least `gap` outside the skull
      const collide = (p, gap) => {
        const y = Math.min(p[1], 0.995);
        const th = Math.atan2(p[0], p[2]);
        const sx = W(y) * Math.sin(th), sz = headZ(th, y);
        const rs = Math.hypot(sx, sz), r = Math.hypot(p[0], p[2]);
        // near the crown the section is small: push out along the skull's slope, not just sideways
        const slope = sm(0.6, 0.95, y);
        if (r < rs + gap) {
          const need = rs + gap - r;
          if (r > 1e-4) { const k = (r + need * (1 - slope * 0.6)) / r; p[0] *= k; p[2] *= k; }
          p[1] += need * slope;
        }
      };
      const SEG = 11, CHILDREN = 7;
      grow(HM, 0.45, 2300, (p0, n0, m) => {
        const th0 = Math.atan2(p0[0], p0[2]);
        if (atTop(p0) > 0.5 && Math.abs(th0 - PART) < 0.035) return;     // the parting stays clear
        const edge = sm(0.5, 0.9, m);
        const front = p0[2] > 0.3 && p0[1] < 0.75;
        let L = p0[1] > 0.55 ? 0.42 + 0.14 * rnd() : p0[2] < -0.4 ? 0.3 + 0.1 * rnd() : 0.26 + 0.08 * rnd();
        if (front) L *= 0.9;
        L *= 0.55 + 0.45 * edge;
        const lift = 0.62 + 0.2 * rnd();                                   // volume at the root
        const gap0 = 0.012 + 0.03 * rnd();                                 // layers: some lie close, some stand off
        const path = [];
        let p = p0.slice(), dir = norm([0, 1, 2].map((j) => n0[j] * lift + flowAt(p0, n0)[j] * (1 - lift)));
        for (let i = 0; i < SEG; i++) {
          const k = i / (SEG - 1);
          path.push(p.slice());
          const r = Math.hypot(p[0], p[1] - 0.05, p[2]) || 1;
          const n = [p[0] / r, (p[1] - 0.05) / r, p[2] / r];
          const f = flowAt(p, n);
          dir = norm([0, 1, 2].map((j) => dir[j] * 0.8 + f[j] * 0.28 + (j === 1 ? -(0.1 + 0.3 * k) : 0)));
          p = [0, 1, 2].map((j) => p[j] + dir[j] * L / (SEG - 1));
          collide(p, gap0 * (0.4 + 0.6 * Math.min(1, k * 3)));
          if (p[2] > 0.25 && p[1] < 0.5 && Math.abs(p[0]) < 0.6) break;   // never over the eyes
          if (p[1] < (p[2] < -0.3 ? -0.62 : -0.22)) break;                 // ends above the jaw and the nape
        }
        const lockAlb = 0.045 + 0.05 * rnd();
        const b1 = norm(cross(n0, flowAt(p0, n0))), b2 = flowAt(p0, n0);
        for (let c = 0; c < CHILDREN; c++) {
          const ang = rnd() * Math.PI * 2, rad = 0.004 + 0.014 * Math.sqrt(rnd());
          const off = [0, 1, 2].map((j) => (Math.cos(ang) * b1[j] + Math.sin(ang) * b2[j]) * rad);
          const wave = rnd() * 6.28, amp = 0.002 + 0.004 * rnd(), cut = Math.floor(path.length * (0.75 + 0.25 * rnd()));
          const alb = lockAlb * (0.85 + 0.3 * rnd());
          for (let i = 0; i < cut; i++) {
            const k = i / (SEG - 1), q = path[i];
            const nxt = path[Math.min(path.length - 1, i + 1)], prv = path[Math.max(0, i - 1)];
            const tan = norm([nxt[0] - prv[0], nxt[1] - prv[1], nxt[2] - prv[2]]);
            const w = Math.sin(wave + k * 9) * amp;
            const pos = [0, 1, 2].map((j) => q[j] + off[j] * (1 - 0.55 * k) + b1[j] * w);
            pushDot(pos[0], pos[1], pos[2], tan[0], tan[1], tan[2], alb * (0.5 + 0.5 * k), 0, 7, k, 0, 0);
          }
        }
      });
      // brows: short strands lying along the skin, pointing outward and slightly up
      grow(BM, 0.35, 900, (p0, n0) => {
        const side = p0[0] >= 0 ? 1 : -1;
        let f = [side, 0.25 + 0.2 * (rnd() - 0.5), 0];
        const dn = f[0] * n0[0] + f[1] * n0[1] + f[2] * n0[2];
        f = norm([f[0] - n0[0] * dn, f[1] - n0[1] * dn, f[2] - n0[2] * dn]);
        const L = 0.016 + 0.014 * rnd(), alb = 0.14 + 0.12 * rnd();      // feathered, not painted
        for (let i = 0; i < 4; i++) {
          const k = i / 3;
          const pos = [0, 1, 2].map((j) => p0[j] + (f[j] * 0.92 + n0[j] * 0.2) * L * k + n0[j] * 0.002);
          pushDot(pos[0], pos[1], pos[2], f[0], f[1], f[2], alb, 0, 7, k * 0.6, 1, 0);   // aLocal.y = 1: brow, matte
        }
      });
    })();
    const nDots = parts.length / 12;
    const A = new Float32Array(parts);

    // --- GL ---
    function prog(vs, fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }
    const pDepth = prog(VS_DEPTH, FS_DEPTH), pDots = prog(VS_DOTS, FS_DOTS);
    const U = (p, n) => gl.getUniformLocation(p, n);
    // depth mesh
    const vaoMesh = gl.createVertexArray(); gl.bindVertexArray(vaoMesh);
    const meshBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, meshBuf); gl.bufferData(gl.ARRAY_BUFFER, livePos, gl.DYNAMIC_DRAW);
    const locP = gl.getAttribLocation(pDepth, "aPos"); gl.enableVertexAttribArray(locP); gl.vertexAttribPointer(locP, 3, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.tris, gl.STATIC_DRAW);
    // dots
    const vaoDots = gl.createVertexArray(); gl.bindVertexArray(vaoDots);
    const dotBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW);
    const attr = (name, size, offset) => { const l = gl.getAttribLocation(pDots, name); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 48, offset * 4); };
    attr("aPos", 3, 0); attr("aNor", 3, 3); attr("aAlb", 1, 6); attr("aPart", 1, 7); attr("aMat", 1, 8); attr("aLocal", 3, 9);
    gl.bindVertexArray(null);
    // shadow map: the head's depth as seen from the key light
    const SHADOW = 1024;
    const shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // --- colours ---
    let ink = [0, 0, 0], darkInk = true;
    function theme() {
      const probe = document.createElement("span");
      probe.className = "u-visually-hidden";
      host.appendChild(probe);
      probe.style.color = "var(--color-fg-default)";
      const m = (getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
      probe.remove();
      ink = [m[0] / 255, m[1] / 255, m[2] / 255];
      darkInk = 0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2] < 0.5;
    }
    theme();

    let w = 1, h = 1, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr)); h = Math.max(1, Math.round(r.height * dpr));
      canvas.width = w; canvas.height = h;
    }
    resize();

    // --- behaviour state ---
    const lips = new LipSync();
    const ch = new Float32Array(8), target = new Float32Array(8);
    const expr = { smile: 0.35, brow: 0, blinkL: 0, blinkR: 0 };
    const gaze = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
    const head = { yaw: 0, pitch: 0, roll: 0, nod: 0, nodV: 0 };
    const look = { x: 0, y: 0, last: -1e9 };
    let drag = null, dragYaw = 0, dragPitch = 0;
    let blink = { start: -1, dur: 140, next: 1500, double: false };
    let lastLevel = 0, talkStart = -1, mirrorGated = true;

    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      look.x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.8), -1, 1);
      look.y = clamp((e.clientY - (r.top + r.height * 0.42)) / (r.height * 0.8), -1, 1);
      look.last = performance.now();
      if (drag) {
        dragYaw = clamp(dragYaw + (e.clientX - drag.x) * 0.006, -0.8, 0.8);
        dragPitch = clamp(dragPitch + (e.clientY - drag.y) * 0.004, -0.35, 0.35);
        drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
        drag.x = e.clientX; drag.y = e.clientY;
      }
    }, { passive: true });
    canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", () => { const tap = drag && drag.moved < 6; drag = null; if (tap && opts.onTap) opts.onTap(); });

    // --- rig evaluation ---
    let lastKey = "";
    function applyRig(jaw, press, funnel, stretch, tuck, raise, smile, brow, blL, blR) {
      const key = [jaw, press, funnel, stretch, tuck, raise, smile, brow, blL, blR].map((v) => v.toFixed(3)).join();
      if (key === lastKey) return false;
      lastKey = key;
      const P = model.pos, N = model.nor, ids = rig.ids, Wt = rig.w, S = rig.stride;
      const ang = jaw * 0.3, cj = Math.cos, sj = Math.sin;
      for (let n = 0; n < ids.length; n++) {
        const k = ids[n], o = n * S;
        const wJ = Wt[o], wU = Wt[o + 1], wL = Wt[o + 2], wC = Wt[o + 3], wK = Wt[o + 4], wM = Wt[o + 5], wB = Wt[o + 6], wLU = Wt[o + 7], wLL = Wt[o + 8], lidMove = Wt[o + 9], eyeS = Wt[o + 10];
        let x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2];
        const sx = Math.sign(x) || 1;
        // expression
        x += sx * 0.022 * smile * wC; y += 0.03 * smile * wC + 0.02 * smile * wK; z += 0.015 * smile * wK;
        y += 0.028 * brow * wB; if (brow < 0) x -= sx * 0.012 * brow * wB * -1;
        // visemes
        x += sx * 0.035 * stretch * wC; y -= 0.006 * stretch * wU; y += 0.006 * stretch * wL;
        x -= x * 0.28 * funnel * wM; z += 0.05 * funnel * Math.max(wU, wL); y += 0.012 * funnel * wU * (1 - wC); y -= 0.012 * funnel * wL * (1 - wC);
        y -= 0.008 * press * wU; y += 0.008 * press * wL; z -= 0.01 * press * (wU + wL);
        y += 0.025 * tuck * wL; z -= 0.045 * tuck * wL;
        y += 0.015 * raise * wU;
        // blinks
        const bl = eyeS > 0 ? blR : blL;
        if (wLU > 0 && bl > 0) {
          const dx = x - eyeS * EYE.x, y2 = y + lidMove * bl * wLU;
          const z1 = eyeballZ(dx, y - EYE.y), z2 = eyeballZ(dx, y2 - EYE.y);
          if (z1 > 0 && z2 > 0) z += (z2 - z1) * bl;
          y = y2;
        }
        if (wLL > 0) y += 0.006 * bl * wLL;
        // jaw rotation about the hinge
        let nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2];
        if (wJ > 0 && ang > 0) {
          const a = ang * wJ, c = cj(a), s = sj(a), qy = y - HINGE.y, qz = z - HINGE.z;
          y = HINGE.y + c * qy - s * qz; z = HINGE.z + s * qy + c * qz;
          const ny2 = c * ny - s * nz, nz2 = s * ny + c * nz; ny = ny2; nz = nz2;
        }
        livePos[k * 3] = x; livePos[k * 3 + 1] = y; livePos[k * 3 + 2] = z;
        liveNor[k * 3] = nx; liveNor[k * 3 + 1] = ny; liveNor[k * 3 + 2] = nz;
      }
      // dynamic dots follow their triangles
      for (let i = 0; i < nDyn; i++) {
        const m = i * 7;
        const t = dynMeta[m], b1 = dynMeta[m + 1], b2 = dynMeta[m + 2], off = dynMeta[m + 3], b0 = 1 - b1 - b2;
        const lift = dynMeta[m + 4], side = dynMeta[m + 5], lat = dynMeta[m + 6];
        const a = T[t * 3], b = T[t * 3 + 1], d = T[t * 3 + 2], o = i * 12;
        for (let c = 0; c < 3; c++) {
          const n = liveNor[a * 3 + c] * b0 + liveNor[b * 3 + c] * b1 + liveNor[d * 3 + c] * b2;
          A[o + c] = livePos[a * 3 + c] * b0 + livePos[b * 3 + c] * b1 + livePos[d * 3 + c] * b2 + n * off;
          A[o + 3 + c] = n;
        }
        if (lift !== 0) {
          // upper lashes swing down as the lid closes; lower lashes stay put
          const bl = side > 0 ? blR : blL;
          A[o + 1] += lift > 0 ? lift * (1 - 1.7 * bl) : lift;
          A[o] += lat;
        }
      }
      return true;
    }

    // --- per-frame ---
    let lastT = 0, born = -1;
    const ASSEMBLE_MS = 3200;
    function frame(t, s) {
      const dt = lastT ? Math.min(50, t - lastT) : 16; lastT = t;
      const still = reduced();
      const amp = still ? 0.5 : 1;
      if (born < 0) born = t;
      const assemble = still ? 1 : Math.min(1, (t - born) / ASSEMBLE_MS);
      const state = s.state, level = s.level || 0, bands = s.bands || new Float32Array(8);

      // ---- mouth: visemes from text, gated by voice when mirroring ----
      const hasVis = lips.sample(t, target);
      const mirroring = state === "listening";
      if (mirroring) {
        const gate = mirrorGated ? sm(0.03, 0.14, level) : 1;
        if (hasVis) { for (let c = 0; c < 8; c++) target[c] *= gate; target[0] *= 0.55 + 0.6 * level; }
        else if (level > 0.04) {
          // no words yet: estimate the shape from the spectrum
          const low = bands[0] + bands[1] + bands[2], high = bands[5] + bands[6] + bands[7], r = high / (low + high + 1e-4);
          const e = Math.min(1, level * 1.4);
          target.set(r > 0.58 ? VIS.SS : r < 0.32 ? VIS.O : VIS.aa);
          for (let c = 0; c < 8; c++) target[c] *= e;
        }
        if (level > 0.08 && talkStart < 0) talkStart = t;
        if (level < 0.03 && talkStart > 0) {                               // a pause after talking: a small listening nod
          if (t - talkStart > 900 && !still && rnd() < 0.5) head.nodV -= 0.0009;
          talkStart = -1;
        }
      }
      for (let c = 0; c < 8; c++) {
        const goal = target[c] * amp;
        const k = 1 - Math.exp(-dt / (goal > ch[c] ? 35 : 65));
        ch[c] += (goal - ch[c]) * k;
      }
      // a nod on strong vowels while speaking
      if (state === "speaking" && !still && ch[0] > 0.55 && rnd() < 0.02) head.nodV += 0.0007;

      // ---- expression ----
      const smileGoal = { idle: 0.35, listening: 0.18, thinking: 0.05, speaking: 0.22, error: 0 }[state] ?? 0.3;
      const browGoal = { listening: 0.25, thinking: -0.35, error: 0.4 }[state] ?? 0;
      expr.smile += (smileGoal * (1 - ch[2] * 0.8) - expr.smile) * 0.05;
      expr.brow += (browGoal - expr.brow) * 0.05;

      // ---- blinks: varied, sometimes double, sometimes with a saccade ----
      if (blink.start < 0 && t > blink.next) { blink.start = t; blink.dur = 100 + rnd() * 80; }
      let bl = 0;
      if (blink.start >= 0) {
        const k = (t - blink.start) / blink.dur;
        bl = k < 0.4 ? sm(0, 0.4, k) : 1 - sm(0.4, 1, k);                   // close fast, open slower
        if (k >= 1) {
          blink.start = -1;
          if (!blink.double && rnd() < 0.15) { blink.double = true; blink.next = t + 120; }
          else { blink.double = false; blink.next = t + 2000 + rnd() * 4500; }
        }
      }
      expr.blinkL = expr.blinkR = bl;

      // ---- gaze: fixations, saccades and microsaccades ----
      if (t > gaze.next) {
        let ix = 0, iy = 0;
        if (state === "thinking") { ix = -0.55; iy = 0.4; }
        else if (state === "listening" || state === "speaking") { ix = 0; iy = 0; }
        else if (t - look.last < 3000) { ix = look.x; iy = -look.y; }
        else if (rnd() < 0.7) { ix = 0; iy = 0; }                         // mostly hold eye contact
        else { ix = (rnd() - 0.5) * 0.5; iy = (rnd() - 0.5) * 0.25; }
        const nx = ix + (rnd() - 0.5) * 0.08, ny = iy + (rnd() - 0.5) * 0.06;
        if (!still && Math.hypot(nx - gaze.tx, ny - gaze.ty) > 0.35 && rnd() < 0.3 && blink.start < 0) blink.next = t;
        gaze.tx = nx; gaze.ty = ny;
        gaze.next = t + (still ? 2500 : 350 + rnd() * 1800);
      }
      const gk = still ? 0.05 : 0.45;                                     // saccades are fast
      gaze.x += (gaze.tx - gaze.x) * gk; gaze.y += (gaze.ty - gaze.y) * gk;
      const micro = still ? 0 : 0.006 * Math.sin(t * 0.031) * Math.sin(t * 0.017);

      // ---- head: follows gaze slowly, idles, nods ----
      if (!drag) { dragYaw *= 0.985; dragPitch *= 0.985; }
      head.nodV += -head.nod * 0.012 - head.nodV * 0.12; head.nod += head.nodV * dt;
      const idleYaw = still ? 0 : 0.03 * Math.sin(t * 0.00031) + 0.015 * Math.sin(t * 0.00071);
      const idlePitch = still ? 0 : 0.02 * Math.sin(t * 0.00023 + 1);
      head.yaw += ((0.13 + dragYaw + gaze.x * 0.28 + idleYaw) - head.yaw) * 0.04;   // rest in a slight three-quarter turn
      head.pitch += ((dragPitch - gaze.y * 0.15 + idlePitch + head.nod + 0.06) - head.pitch) * 0.06;   // a slight forward tilt shows the hair
      head.roll += (((state === "thinking" ? 0.06 : state === "listening" ? 0.035 : 0) + (still ? 0 : 0.012 * Math.sin(t * 0.00027))) - head.roll) * 0.03;

      // ---- rig and buffers ----
      const changed = applyRig(ch[0], ch[1], ch[2], ch[3], ch[4], ch[5], expr.smile, expr.brow, expr.blinkL, expr.blinkR);
      if (changed) {
        gl.bindBuffer(gl.ARRAY_BUFFER, meshBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, livePos);
        gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, nDyn * 12));
      }

      // ---- draw ----
      const fov = 0.62, camZ = 4.4;                                       // closer, with real perspective
      const aspect = w / h;
      const fovFit = aspect < 0.82 ? 2 * Math.atan(Math.tan(fov / 2) * 0.82 / aspect) : fov;   // narrow stages: widen the view, never crop the head
      const proj = M4.persp(fovFit, aspect, 0.5, 20);
      const view = M4.trans(0, -0.02, -camZ);
      const pivot = [0, -0.45, -0.1];
      let mdl = M4.trans(pivot[0], pivot[1], pivot[2]);
      mdl = M4.mul(mdl, M4.ry(head.yaw));
      mdl = M4.mul(mdl, M4.rx(head.pitch));
      mdl = M4.mul(mdl, M4.rz(head.roll));
      mdl = M4.mul(mdl, M4.trans(-pivot[0], -pivot[1], -pivot[2]));
      const vp = M4.mul(proj, view), mvp = M4.mul(vp, mdl);
      const key = [-0.66, 0.5, 0.56], kl = Math.hypot(...key), keyN = key.map((v) => v / kl);
      const lightVP = M4.mul(M4.ortho(-1.4, 1.4, -1.4, 1.4, 1.0, 8.0), M4.lookAt(keyN.map((v) => v * 4.2), [0, -0.1, 0], [0, 1, 0]));

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      // 0. shadow pass from the key light
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(U(pDepth, "uMVP"), false, M4.mul(lightVP, mdl));
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 3.0);
      gl.bindVertexArray(vaoMesh);
      gl.drawElements(gl.TRIANGLES, model.tris.length, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.colorMask(true, true, true, true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // 1. hidden depth pass: the surface hides what is behind it (not while
      //    the dust is still gathering: there is no surface yet)
      if (assemble >= 0.6) {
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(U(pDepth, "uMVP"), false, mvp);
      gl.colorMask(false, false, false, false);
      gl.depthMask(true);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2.0, 6.0);
      gl.bindVertexArray(vaoMesh);
      gl.drawElements(gl.TRIANGLES, model.tris.length, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      // 2. dots
      gl.colorMask(true, true, true, true);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pDots);
      gl.uniformMatrix4fv(U(pDots, "uModel"), false, mdl);
      gl.uniformMatrix4fv(U(pDots, "uViewProj"), false, vp);
      gl.uniformMatrix3fv(U(pDots, "uNorm"), false, M4.mat3(mdl));
      const gy = clamp(gaze.x * 0.42 + micro, -0.5, 0.5), gp = clamp(-gaze.y * 0.3 + micro * 0.6, -0.35, 0.35);
      const gz = M4.mat3(M4.mul(M4.ry(gy), M4.rx(gp)));
      gl.uniformMatrix3fv(U(pDots, "uGaze"), false, gz);
      gl.uniform3f(U(pDots, "uEyeL"), -EYE.x, EYE.y, EYE.z);
      gl.uniform3f(U(pDots, "uEyeR"), EYE.x, EYE.y, EYE.z);
      gl.uniform1f(U(pDots, "uJaw"), ch[0] * 0.3);
      gl.uniform1f(U(pDots, "uTeeth"), 0.12 + 0.68 * sm(0.04, 0.3, ch[0]));
      gl.uniform2f(U(pDots, "uHinge"), HINGE.y, HINGE.z);
      gl.uniform1f(U(pDots, "uTongueUp"), ch[6]);
      gl.uniform1f(U(pDots, "uTongueOut"), ch[7]);
      const fill = [0.55, -0.15, 0.6], fl = Math.hypot(...fill);
      gl.uniform3f(U(pDots, "uKey"), keyN[0], keyN[1], keyN[2]);
      gl.uniformMatrix4fv(U(pDots, "uLightVP"), false, lightVP);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.uniform1i(U(pDots, "uShadow"), 0);
      gl.uniform1f(U(pDots, "uShadowTexel"), 1 / SHADOW);
      gl.uniform3f(U(pDots, "uFill"), fill[0] / fl, fill[1] / fl, fill[2] / fl);
      gl.uniform1f(U(pDots, "uDarkInk"), darkInk ? 1 : 0);
      gl.uniform1f(U(pDots, "uExposure"), 1.75);
      gl.uniform1f(U(pDots, "uSize"), 0.0082);
      gl.uniform1f(U(pDots, "uFocal"), (h / 2) / Math.tan(fovFit / 2));
      gl.uniform3f(U(pDots, "uInk"), ink[0], ink[1], ink[2]);
      gl.uniform1f(U(pDots, "uAssemble"), assemble);
      gl.uniform1f(U(pDots, "uTime"), t / 1000);
      gl.bindVertexArray(vaoDots);
      gl.drawArrays(gl.POINTS, 0, nDots);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      lastLevel = level;

      const moving = lips.busy(t) || ch.some((v) => v > 0.01) || blink.start >= 0 || Math.abs(gaze.tx - gaze.x) > 0.002 || Math.abs(head.nodV) > 1e-5;
      return !still || moving || assemble < 1;
    }

    const timing = { model: Math.round(tm - tb), rig: Math.round(td - tm), dots: Math.round(te - td), total: Math.round(performance.now() - tb) };
    return {
      frame, resize, theme, timing,
      dots: nDots,
      speak(text) {
        lips.clear();
        const words = text.split(/\s+/).filter(Boolean);
        lips.schedule(words, performance.now() + 60, 62);
        return { word: (i) => lips.anchor(i, performance.now()) };
      },
      mirror(words, o) {
        mirrorGated = !(o && o.gated === false);
        lips.schedule(words.filter(Boolean), performance.now(), 58);
      },
      quiet() { lips.clear(); },
    };
  }

  function supported() {
    try { const c = document.createElement("canvas"); return !!c.getContext("webgl2"); } catch (e) { return false; }
  }
  window.UIHead = { create, get supported() { return supported(); }, wordVisemes };
})();
