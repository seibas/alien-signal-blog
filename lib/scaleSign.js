/**
 * The Alien Signal lettering.
 *
 * The letters are drawn here as strokes, in a box 100 units tall. No font is
 * used. ScaleSign covers them in small scales that lift, turn and leave another
 * colour behind, in a wave that starts from the eye of the first A.
 * The wave comes by itself once, the first time the lettering is seen. After that
 * the pointer turns the scales, one at a time and in the direction it moves, and
 * a tap starts a new wave, which gives the whole skin one colour again.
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
function sprites(px, make, cap, whole) {
  const w = Math.ceil(px * 1.24), h = Math.ceil(px * 1.7);
  const c = make((w + 2) * FRAMES, h + 2), g = c.getContext('2d');
  for (let f = 0; f < FRAMES; f++) {
    const th = f / (FRAMES - 1) * Math.PI, cos = Math.cos(th);
    const skin = cos >= 0 ? SKINS.A : SKINS.B, open = Math.abs(cos);
    const lit = mix(skin.turn, skin.lit, Math.pow(open, 0.8));
    const glint = Math.exp(-Math.pow((open - 0.72) / 0.13, 2)) * 0.8;
    const face = mix(lit, skin.glint, glint);
    const len = whole ? h : Math.max(h * 0.05, h * open);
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
const SPEED = 330, LOOSE = 46, SOFT = 110;
const TURN = SOFT / SPEED * 1000;   // ms a scale takes to turn when the wave reaches it
const TOUCH = 440;                  // the same turn under the pointer, a little slower so the eye can follow
const AGAIN = 600;                  // ms before the pointer can turn the same scale back
const FOLLOW = 4, BEHIND = 220;     // ms between one touched scale and the next, and the longest delay

export class ScaleSign {
  constructor(cv, { still = false } = {}) {
    this.cv = cv; this.g = cv.getContext('2d'); this.still = still;
    this.base = 0; this.waves = []; this.next = 1100; this.on = false; this.fps = 0; this.lighter = 0;
    this.trails = new Map(); this.until = 0;
    this.layout();
    this.sizes = new ResizeObserver(() => this.layout());
    this.sizes.observe(cv);
    this.sight = new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; this.kick(); });
    this.sight.observe(cv);
    this.onShow = () => this.kick();
    this.onTap = e => {
      if (this.dragged) { this.dragged = false; return; }        // that was a stroke, not a tap
      this.wave(...this.at(e));
    };
    this.onMove = e => {
      const all = e.getCoalescedEvents?.() || [];
      for (const p of all.length ? all : [e]) this.stroke(e.pointerId, ...this.at(p), e.buttons > 0);
    };
    this.onDown = e => { this.dragged = false; this.trails.delete(e.pointerId); };
    this.onLeave = e => this.trails.delete(e.pointerId);
    document.addEventListener('visibilitychange', this.onShow);
    this.ears = { click: this.onTap, pointermove: this.onMove, pointerdown: this.onDown, pointerleave: this.onLeave, pointercancel: this.onLeave };
    for (const k in this.ears) cv.addEventListener(k, this.ears[k]);
  }
  destroy() {
    cancelAnimationFrame(this.raf); this.raf = 0; this.on = false;
    this.sizes.disconnect(); this.sight.disconnect();
    document.removeEventListener('visibilitychange', this.onShow);
    for (const k in this.ears) this.cv.removeEventListener(k, this.ears[k]);
  }
  /** still: true keeps the lettering without movement (the reader asked for less motion). */
  setStill(still) {
    this.still = still;
    if (still) { this.waves = []; this.plain(); this.draw(performance.now()); }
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
    this.sp = [0, 1].map(cap => sprites(m.pitch * this.k, make, cap));
    this.whole = null;                                           // made at the first touch
    this.near = new Map();
    m.scales.forEach((s, i) => {
      s.c = Math.cos(s.a - Math.PI / 2); s.s = Math.sin(s.a - Math.PI / 2);
      // middle of the part you can see, below the row that covers it
      s.hx = s.x + Math.cos(s.a) * m.pitch * 0.8; s.hy = s.y + Math.sin(s.a) * m.pitch * 0.8;
      const c = this.cell(s.hx, s.hy); if (!this.near.has(c)) this.near.set(c, []); this.near.get(c).push(i);
    });
    const n = m.scales.length + m.eyes.length;
    if (this.to?.length !== n) this.plain();
    this.waves.forEach(v => this.reach(v));
    this.draw(performance.now());
  }
  /** Every scale (and, at the end of the list, every eye) flat, in the colour of the skin. */
  plain() {
    const n = this.m.scales.length + this.m.eyes.length;
    this.from = new Float32Array(n).fill(this.base);             // turns done: even is green, odd is orange
    this.to = new Float32Array(n).fill(this.base);
    this.t0 = new Float64Array(n); this.ms = new Float32Array(n).fill(1);
    this.dx = new Float32Array(n); this.dy = new Float32Array(n); // way the pointer was going, 0 0 for the wave
    this.calm0 = new Float32Array(n).fill(1); this.calm = new Float32Array(n).fill(1); // 0: colour chosen by hand, no shimmer
    this.until = 0;
  }
  /** Start a turn of one scale. Without a colour it goes to the other one. */
  turn(i, colour, t, ms, dx = 0, dy = 0) {
    const p = (t - this.t0[i]) / this.ms[i], from = this.from[i], to = this.to[i];
    const now = p >= 1 ? to % 2 : p <= 0 ? from : from + (to - from) * ease(p), hand = dx || dy;
    const want = colour ?? (to + 1) % 2;
    let end = Math.floor(now) + 1; if (end % 2 !== want) end++;
    this.from[i] = now; this.to[i] = end; this.t0[i] = t; this.ms[i] = ms * (end - now > 1.5 ? 1.5 : 1);
    this.dx[i] = dx; this.dy[i] = dy;
    this.calm0[i] = this.calm[i]; this.calm[i] = hand ? 0 : 1;
  }
  reach(v) {
    const { scales, eyes } = this.m, N = scales.length;
    v.d = new Float32Array(N + eyes.length);
    scales.forEach((s, i) => { v.d[i] = Math.hypot(s.x - v.x, s.y - v.y) + s.j * LOOSE; });
    eyes.forEach(([x, y], i) => { v.d[N + i] = Math.hypot(x - v.x, y - v.y); });
    const r = (performance.now() - v.t) / 1000 * SPEED;
    v.done = Uint8Array.from(v.d, d => (v.done && d <= r ? 1 : 0));
    v.max = v.d.reduce((a, b) => Math.max(a, b), 0) + SOFT;
  }
  wave(x, y) {
    if (this.still) { this.base ^= 1; this.plain(); this.draw(performance.now()); return; }
    if (this.waves.length > 3) return;
    this.next = Infinity;                               // the opening wave plays once, and a tap can take its place
    const e = this.m.eyes[0], v = { x: x ?? e[0], y: y ?? e[1], t: performance.now(), colour: this.base ^= 1 };
    this.reach(v); this.waves.push(v); this.kick();
  }
  cell(x, y) { const q = this.m.pitch * 1.5; return Math.floor(x / q) * 4096 + Math.floor(y / q); }
  /** Pointer position in the units of the letters. */
  at(e) {
    const r = this.cv.getBoundingClientRect(), k = (this.m.width + PAD * 2) / r.width;
    return [(e.clientX - r.left) * k - PAD, (e.clientY - r.top) * k - PAD];
  }
  /** The scale under a point, or -1 between the letters. */
  under(x, y) {
    const q = this.m.pitch * 1.5; let best = -1, far = (this.m.pitch * 0.85) ** 2;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const i of this.near.get(this.cell(x + a * q, y + b * q)) || []) {
      const s = this.m.scales[i], d = (s.hx - x) ** 2 + (s.hy - y) ** 2;
      if (d < far) { far = d; best = i; }
    }
    return best;
  }
  /** The pointer moved to x, y: turn the scales on its way, in order, in its direction. */
  stroke(id, x, y, pressed) {
    const last = this.trails.get(id), now = performance.now();
    if (!last) { this.trails.set(id, { x, y, dx: 0, dy: 0, i: -1, t: 0, way: 0 }); return; }
    const mx = x - last.x, my = y - last.y, len = Math.hypot(mx, my), step = this.m.pitch * 0.4;
    if (len < step) return;
    if (pressed && (last.way += len) > 12) this.dragged = true;
    let dx = last.dx + mx / len, dy = last.dy + my / len; const n = Math.hypot(dx, dy);
    if (n > 0.2) { dx /= n; dy /= n; } else { dx = mx / len; dy = my / len; }
    const steps = Math.ceil(len / step); let any = false;
    for (let q = 1; q <= steps; q++) {
      const i = this.under(last.x + mx * q / steps, last.y + my * q / steps);
      if (i === last.i) continue;
      last.i = i;
      if (i < 0 || (this.calm[i] === 0 && now - this.t0[i] < AGAIN)) continue;
      last.t = Math.min(now + BEHIND, Math.max(now, last.t + FOLLOW));
      this.turn(i, null, this.still ? now - 2 : last.t, this.still ? 1 : TOUCH, dx, dy); any = true;
      this.until = Math.max(this.until, last.t + TOUCH);
    }
    Object.assign(last, { x, y, dx, dy });
    if (any && this.still) this.draw(now);
  }
  kick() {
    const run = this.on && !document.hidden && !this.still;
    if (run && !this.raf) { this.last = 0; this.next = Math.max(this.next, performance.now() + 700); this.raf = requestAnimationFrame(t => this.tick(t)); }
    if (!run && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
  }
  tick(t) {
    this.raf = requestAnimationFrame(n => this.tick(n));
    const now = performance.now(), busy = this.waves.length || now < this.until + 50, dt = t - this.last;
    if (!busy && dt < 30) return;                       // calm skin: half the frames, less battery
    if (busy && this.last && dt < 400) {
      this.fps = this.fps ? this.fps * 0.94 + 60 / dt : 1000 / dt;
      this.slow = this.fps < 40 ? (this.slow || 0) + 1 : 0;
      if (this.slow > 60 && !this.lighter) { this.lighter = 1; this.layout(); }
    }
    this.last = t;
    if (!this.waves.length && now > this.next) this.wave();
    for (let q = this.waves.length - 1; q >= 0; q--) {
      if ((now - this.waves[q].t) / 1000 * SPEED > this.waves[q].max) this.waves.splice(q, 1);
    }
    this.draw(now);
  }
  draw(now) {
    const { g, m, k, sp, waves, from, to, t0, ms } = this, N = m.scales.length, F = FRAMES - 1;
    const r = waves.map(v => Math.max(0, now - v.t) / 1000 * SPEED), T = this.still ? 0 : now / 1000;
    waves.forEach((v, q) => {
      for (let i = 0; i < v.d.length; i++) if (!v.done[i] && v.d[i] <= r[q]) {
        v.done[i] = 1; this.turn(i, v.colour, v.t + v.d[i] / SPEED * 1000, i < N ? TURN : TURN * 0.55);
      }
    });
    if (this.until > now && !this.whole) this.whole = [0, 1].map(cap => sprites(m.pitch * k, make, cap, true));
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    for (let i = 0; i < N; i++) {
      const s = m.scales[i], p = ease((now - t0[i]) / ms[i]), way = to[i] - from[i];
      const v = (from[i] + way * p) % 2, part = (way * p) % 1; let f = v > 1 ? 2 - v : v;
      const sh = (this.calm0[i] + (this.calm[i] - this.calm0[i]) * p) * 0.17 * Math.max(0, Math.sin(T * 0.9 + s.x * 0.016 + s.y * 0.03 + s.j * 1.1));
      f = f * (1 - 2 * sh) + sh;
      if (p > 0 && p < 1 && this.whole && (this.dx[i] || this.dy[i])) { this.push(s, f, i); continue; }
      const up = 1 + part * (1 - part) * 0.7, c = s.c * up, n = s.s * up, a = sp[s.cap];
      g.setTransform(c, n, -n, c, (s.x + PAD) * k, (s.y + PAD) * k);
      g.drawImage(a.c, Math.round(f * F) * a.fw, 0, a.fw, a.h + 2, -a.fw / 2, -a.h * 0.35, a.fw, a.h + 2);
    }
    g.setTransform(k, 0, 0, k, PAD * k, PAD * k);
    for (let q = 0; q < r.length; q++) if (r[q] < 300) {   // the signal leaving the eye
      g.globalAlpha = 0.4 * (1 - r[q] / 300); g.lineWidth = 1.2; g.strokeStyle = '#eafff7';
      g.beginPath(); g.arc(waves[q].x, waves[q].y, r[q], 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
    m.eyes.forEach(([x, y], e) => {
      const i = N + e, v = (from[i] + (to[i] - from[i]) * ease((now - t0[i]) / ms[i])) % 2;
      const f = v > 1 ? 2 - v : v, col = mix(SKINS.B.lit, SKINS.A.lit, f).map(Math.round);
      const bl = (T + e * 1.7) % 4.6, lid = !this.still && bl < 0.18 ? Math.abs(bl - 0.09) / 0.09 : 1;
      const big = 10 * (1 + 0.35 * Math.sin(f * Math.PI));
      g.fillStyle = `rgb(${col})`; g.beginPath(); g.ellipse(x, y, big, Math.max(0.8, big * lid), 0, 0, TAU); g.fill();
    });
  }
  /** One scale turning under the pointer: same turn and colours as in the wave, over the way the pointer goes. */
  push(s, f, i) {
    const { g, m, k } = this, dx = this.dx[i], dy = this.dy[i], a = this.whole[s.cap];
    const lift = Math.sin(f * Math.PI), up = 1 + lift * 0.45, o = Math.max(0.06, Math.abs(Math.cos(f * Math.PI))) - 1;
    const xx = (1 + o * dx * dx) * up, xy = o * dx * dy * up, yy = (1 + o * dy * dy) * up;
    // turn around the middle of the scale, and lean the way it is pushed
    const ax = -s.s, ay = s.c, mid = a.h * 0.15, go = lift * m.pitch * k * 0.35;
    const cx = (s.x + PAD) * k + ax * mid + dx * go, cy = (s.y + PAD) * k + ay * mid + dy * go;
    g.setTransform(xx * s.c + xy * s.s, xy * s.c + yy * s.s, -xx * s.s + xy * s.c, -xy * s.s + yy * s.c,
      cx - (xx * ax + xy * ay) * mid, cy - (xy * ax + yy * ay) * mid);
    g.drawImage(a.c, Math.round(f * (FRAMES - 1)) * a.fw, 0, a.fw, a.h + 2, -a.fw / 2, -a.h * 0.35, a.fw, a.h + 2);
  }
}
