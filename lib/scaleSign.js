/**
 * The Alien Signal lettering.
 *
 * The letters are drawn here as strokes, in a box 100 units tall. No font is
 * used. ScaleSign covers them in small scales that lift, turn and leave another
 * colour behind, in a wave that starts from the eye of the first A.
 * wordmark() gives the same letters as a flat SVG path, for small sizes and
 * for the first paint before the canvas is ready.
 */
const TAU = Math.PI * 2;
const W = 21;                       // stroke width of the letters, in units

// Each letter: advance width + strokes. A stroke is a list of points [x, y, cornerRadius].
const L = {
  A: { w: 90, s: [[[46.5, 2], [4, 104]], [[43.5, 2], [86, 104]]], eye: [45, 73] },
  L: { w: 62, s: [[[10, 8], [10, 90, 20], [58, 90]]] },
  I: { w: 20, s: [[[10, 8], [10, 100]]] },
  E: { w: 60, s: [[[22, 50], [54, 50]], [[60, 10], [10, 10, 24], [10, 90, 24], [60, 90]]] },
  N: { w: 74, s: [[[15, 14], [59, 86]], [[10, 8], [10, 100]], [[64, 8], [64, 100]]] },
  S: { w: 66, s: [[[61, 10], [10, 10, 20], [10, 50, 20], [57, 50, 20], [57, 90, 20], [6, 90]]] },
  G: { w: 72, s: [[[39, 54], [64, 54]], [[63, 10], [10, 10, 26], [10, 90, 26], [62, 90, 20], [62, 45]]] }
};
const GAP = 17, SPACE = 46, LEAD = 134;

// Turn a cornered stroke into an even run of points with a direction.
function run(pts, step) {
  const out = [];
  const push = (x, y) => out.push([x, y]);
  push(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y, r] = pts[i];
    if (!r || i === pts.length - 1) { push(x, y); continue; }
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1];
    const la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y);
    const p = [x + (ax - x) / la * r, y + (ay - y) / la * r];
    const q = [x + (bx - x) / lb * r, y + (by - y) / lb * r];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      const px = u * u * p[0] + 2 * u * t * x + t * t * q[0];
      const py = u * u * p[1] + 2 * u * t * y + t * t * q[1];
      push(px, py);
    }
  }
  // resample
  const res = []; let carry = 0;
  for (let i = 1; i < out.length; i++) {
    const [x0, y0] = out[i - 1], [x1, y1] = out[i];
    const d = Math.hypot(x1 - x0, y1 - y0); if (!d) continue;
    let t = carry;
    while (t <= d) { res.push([x0 + (x1 - x0) * t / d, y0 + (y1 - y0) * t / d, Math.atan2(y1 - y0, x1 - x0)]); t += step; }
    carry = t - d;
  }
  // soften direction so scales fan smoothly round the bends
  return res.map((p, i) => {
    let sx = 0, sy = 0;
    for (let k = -2; k <= 2; k++) { const q = res[Math.min(res.length - 1, Math.max(0, i + k))]; sx += Math.cos(q[2]); sy += Math.sin(q[2]); }
    return [p[0], p[1], Math.atan2(sy, sx)];
  });
}

// lines: ["ALIEN","SIGNAL"] stacked, or ["ALIEN SIGNAL"]. lanes: scales across a stroke.
export function build(lines, lanes) {
  const pitch = W / lanes, step = pitch * 0.62;
  const scales = [], eyes = []; let width = 0;
  lines.forEach((line, li) => {
    let x = 0; const y = li * LEAD;
    for (const ch of line) {
      if (ch === ' ') { x += SPACE - GAP; continue; }
      const g = L[ch];
      for (const st of g.s) {
        const r = run(st, step);
        // far end first, so every row lies on top of the next, like a real skin
        for (let i = r.length - 1; i >= 0; i--) {
          const [px, py, a] = r[i], odd = i % 2;
          const n = odd ? lanes - 1 : lanes;
          for (let k = 0; k < n; k++) {
            const o = (k - (n - 1) / 2) * pitch;
            const sx = x + px - Math.sin(a) * o, sy = y + py + Math.cos(a) * o;
            if (sy - y > 93 || sy - y < 4) continue;          // flat top and foot line
            const h = Math.sin(sx * 12.9898 + sy * 78.233) * 43758.5453, j = h - Math.floor(h);
            scales.push({ x: sx, y: sy, a, j, cap: i < 2 || sy - y < 3 + step * 2 ? 1 : 0 });
          }
        }
      }
      if (g.eye) eyes.push([x + g.eye[0], y + g.eye[1]]);
      x += g.w + GAP;
    }
    width = Math.max(width, x - GAP);
  });
  return { scales, eyes, width, height: 100 + (lines.length - 1) * LEAD, pitch };
}

// Colour of one scale face at a turn angle. 0 = skin A flat, PI = skin B flat.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const SKINS = {
  A: { lit: [0, 255, 140], turn: [0, 112, 150], glint: [190, 255, 246] },  // signal green, turning through deep teal
  B: { lit: [255, 146, 10], turn: [168, 30, 30], glint: [255, 226, 130] }  // orange, turning through ember red
};
const FRAMES = 48; // half turn
function sprites(px, make, cap) {
  const w = Math.ceil(px * 1.24), h = Math.ceil(px * 1.7);
  const c = make((w + 2) * FRAMES, h + 2), g = c.getContext('2d');
  for (let f = 0; f < FRAMES; f++) {
    const th = f / (FRAMES - 1) * Math.PI, cos = Math.cos(th);
    const skin = cos >= 0 ? SKINS.A : SKINS.B, open = Math.abs(cos);
    const lit = mix(skin.turn, skin.lit, Math.pow(open, 0.8));
    const glint = Math.exp(-Math.pow((open - 0.72) / 0.13, 2)) * 0.8;
    const face = mix(lit, skin.glint, glint);
    const len = Math.max(h * 0.05, h * open);
    g.save(); g.translate(f * (w + 2) + 1 + w / 2, 1);
    g.beginPath();
    g.moveTo(-w * 0.44, 0);
    g.bezierCurveTo(-w * 0.56, len * 0.5, -w * 0.34, len * 0.86, 0, len);
    g.bezierCurveTo(w * 0.34, len * 0.86, w * 0.56, len * 0.5, w * 0.44, 0);
    g.closePath();
    const rgb = (c, m) => 'rgb(' + c.map(v => Math.round(Math.min(255, v * m))).join(',') + ')';
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, rgb(face, cap ? 0.7 : 0.14)); gr.addColorStop(0.42, rgb(face, cap ? 0.85 : 0.5));
    gr.addColorStop(0.78, rgb(face, 1)); gr.addColorStop(1, rgb(mix(face, [255, 255, 255], 0.25), 1));
    g.fillStyle = gr; g.fill();
    g.lineWidth = Math.max(0.6, px * 0.07); g.strokeStyle = 'rgba(2,5,5,.75)'; g.stroke();
    g.restore();
  }
  return { c, w, h, fw: w + 2 };
}

const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

/** Same letters without scales, as SVG data. lines: ['ALIEN SIGNAL'] or ['ALIEN', 'SIGNAL']. */
export function wordmark(lines) {
  let d = '', width = 0;
  const eyes = [];
  lines.forEach((line, li) => {
    let x = 0;
    const y = li * LEAD;
    for (const ch of line) {
      if (ch === ' ') { x += SPACE - GAP; continue; }
      const g = L[ch];
      for (const st of g.s) st.forEach(([px, py, r], i) => {
        const X = px + x, Y = Math.min(98, Math.max(0, py)) + y;
        if (!i) d += `M${X} ${Y}`;
        else if (!r || i === st.length - 1) d += `L${X} ${Y}`;
        else {
          const [ax, ay] = st[i - 1], [bx, by] = st[i + 1];
          const la = Math.hypot(ax - px, ay - py), lb = Math.hypot(bx - px, by - py);
          d += `L${X + (ax - px) / la * r} ${Y + (ay - py) / la * r}Q${X} ${Y} ${X + (bx - px) / lb * r} ${Y + (by - py) / lb * r}`;
        }
      });
      if (g.eye) eyes.push([x + g.eye[0], y + g.eye[1]]);
      x += g.w + GAP;
    }
    width = Math.max(width, x - GAP);
  });
  return { d, eyes, width, height: 100 + (lines.length - 1) * LEAD, stroke: W - 4 };
}

const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const PAD = 7;
const SPEED = 330, LOOSE = 46, SOFT = 110, REST = 3600;

export class ScaleSign {
  constructor(cv, { still = false } = {}) {
    this.cv = cv; this.g = cv.getContext('2d'); this.still = still;
    this.base = 0; this.waves = []; this.next = 1100; this.on = false; this.fps = 0; this.lighter = 0;
    this.layout();
    this.sizes = new ResizeObserver(() => this.layout());
    this.sizes.observe(cv);
    this.sight = new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; this.kick(); });
    this.sight.observe(cv);
    this.onShow = () => this.kick();
    this.onTap = e => {
      const r = cv.getBoundingClientRect();
      this.wave((e.clientX - r.left) / this.cssK - PAD, (e.clientY - r.top) / this.cssK - PAD);
    };
    document.addEventListener('visibilitychange', this.onShow);
    cv.addEventListener('click', this.onTap);
  }
  destroy() {
    cancelAnimationFrame(this.raf); this.raf = 0; this.on = false;
    this.sizes.disconnect(); this.sight.disconnect();
    document.removeEventListener('visibilitychange', this.onShow);
    this.cv.removeEventListener('click', this.onTap);
  }
  /** still: true keeps the lettering without movement (the reader asked for less motion). */
  setStill(still) {
    this.still = still;
    if (still) { this.base = (this.base + this.waves.length) % 2; this.waves = []; this.draw(performance.now()); }
    this.kick();
  }
  layout() {
    const w = this.cv.clientWidth; if (!w) return;
    const stacked = w < 560, lanes = (stacked ? 3 : 4) - (this.lighter && !stacked ? 1 : 0);
    const lines = stacked ? ['ALIEN', 'SIGNAL'] : ['ALIEN SIGNAL'];
    const dpr = Math.min(this.lighter ? 1.5 : 2, window.devicePixelRatio || 1);
    const key = [w, lanes, dpr.toFixed(2)].join(); if (key === this.key) return; this.key = key;
    const m = this.m = build(lines, lanes);
    this.cssK = w / (m.width + PAD * 2);
    const H = (m.height + PAD * 2) * this.cssK;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(H * dpr);
    this.k = this.cssK * dpr;
    this.sp = [sprites(m.pitch * this.k, make), sprites(m.pitch * this.k, make, 1)];
    for (const s of m.scales) { s.c = Math.cos(s.a - Math.PI / 2); s.s = Math.sin(s.a - Math.PI / 2); }
    this.waves.forEach(v => this.reach(v));
    this.draw(performance.now());
  }
  reach(v) { v.d = Float32Array.from(this.m.scales, s => Math.hypot(s.x - v.x, s.y - v.y) + s.j * LOOSE); v.max = Math.max(...v.d) + SOFT; }
  wave(x, y) {
    if (this.still) { this.base ^= 1; this.draw(performance.now()); return; }
    if (this.waves.length > 3) return;
    const e = this.m.eyes[0], v = { x: x ?? e[0], y: y ?? e[1], t: performance.now() };
    this.reach(v); this.waves.push(v); this.kick();
  }
  kick() {
    const run = this.on && !document.hidden && !this.still;
    if (run && !this.raf) { this.last = 0; this.next = Math.max(this.next, performance.now() + 700); this.raf = requestAnimationFrame(t => this.tick(t)); }
    if (!run && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
  }
  tick(t) {
    this.raf = requestAnimationFrame(n => this.tick(n));
    const busy = this.waves.length, dt = t - this.last;
    if (!busy && dt < 30) return;                       // calm skin: half the frames, less battery
    if (busy && this.last && dt < 400) {
      this.fps = this.fps ? this.fps * 0.94 + 60 / dt : 1000 / dt;
      this.slow = this.fps < 40 ? (this.slow || 0) + 1 : 0;
      if (this.slow > 60 && !this.lighter) { this.lighter = 1; this.layout(); }
    }
    this.last = t;
    const now = performance.now();
    if (!busy && now > this.next) this.wave();
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const v = this.waves[i];
      if ((now - v.t) / 1000 * SPEED > v.max) { this.waves.splice(i, 1); this.base = (this.base + 1) % 2; this.next = now + REST; }
    }
    this.draw(now);
  }
  draw(now) {
    const { g, m, k, sp, waves } = this, N = m.scales.length, F = FRAMES - 1;
    const r = waves.map(v => Math.max(0, now - v.t) / 1000 * SPEED), T = this.still ? 0 : now / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    for (let i = 0; i < N; i++) {
      const s = m.scales[i]; let v = this.base, move = 0;
      for (let q = 0; q < r.length; q++) { const p = ease((r[q] - waves[q].d[i]) / SOFT); v += p; move += p * (1 - p); }
      v %= 2; let f = v > 1 ? 2 - v : v;
      const sh = 0.17 * Math.max(0, Math.sin(T * 0.9 + s.x * 0.016 + s.y * 0.03 + s.j * 1.1));
      f = f * (1 - 2 * sh) + sh;
      const up = 1 + move * 0.7, c = s.c * up, n = s.s * up, a = sp[s.cap];
      g.setTransform(c, n, -n, c, (s.x + PAD) * k, (s.y + PAD) * k);
      g.drawImage(a.c, Math.round(f * F) * a.fw, 0, a.fw, a.h + 2, -a.fw / 2, -a.h * 0.35, a.fw, a.h + 2);
    }
    g.setTransform(k, 0, 0, k, PAD * k, PAD * k);
    for (let q = 0; q < r.length; q++) if (r[q] < 300) {   // the signal leaving the eye
      g.globalAlpha = 0.4 * (1 - r[q] / 300); g.lineWidth = 1.2; g.strokeStyle = '#eafff7';
      g.beginPath(); g.arc(waves[q].x, waves[q].y, r[q], 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
    m.eyes.forEach(([x, y], i) => {
      let v = this.base; waves.forEach((w, q) => { v += ease((r[q] - Math.hypot(x - w.x, y - w.y)) / 60); });
      v %= 2; const f = v > 1 ? 2 - v : v, col = mix(SKINS.B.lit, SKINS.A.lit, f).map(Math.round);
      const bl = (T + i * 1.7) % 4.6, lid = !this.still && bl < 0.18 ? Math.abs(bl - 0.09) / 0.09 : 1;
      const big = 10 * (1 + 0.35 * Math.sin(f * Math.PI));
      g.fillStyle = `rgb(${col})`; g.beginPath(); g.ellipse(x, y, big, Math.max(0.8, big * lid), 0, 0, TAU); g.fill();
    });
  }
}
