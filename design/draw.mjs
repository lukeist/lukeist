// The pen. Everything on this site is drawn by these few functions at build time.
// A seed makes each drawing wobble a little, and always in the same way.
const r1 = (n) => { const v = Math.round(n * 10) / 10; return Object.is(v, -0) ? 0 : v; };
export const random = (seed) => {
  let s = 2166136261; for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  s >>>= 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

// Line styles (classes in style.css):
//  i ink line   t thin line   b bold line   k solid ink   w white gouache   f wall-coloured fill
//  n thin line without fill   r red pencil line   R red pencil fill   s light wash of ink (shadow)
// Rewrites a path with short relative numbers: same drawing, about a third less to download.
const small = (d) => {
  let x = 0, y = 0, sx = 0, sy = 0, out = '', last = '';
  const num = (n) => { const v = String(r1(n)).replace(/^(-?)0\./, '$1.'); return v; };
  const join = (list) => list.reduce((s, n) => s + (s && !n.startsWith('-') ? ' ' : '') + n, '');
  for (const [, c, args] of d.matchAll(/([MLCAZ])([^MLCAZ]*)/g)) {
    const a = args.trim().split(/[ ,]+/).map(Number);
    if (c === 'Z') { out += 'z'; x = sx; y = sy; last = 'z'; continue; }
    let v;
    if (c === 'A') { v = [String(a[0]), String(a[1]), '0', String(a[3]), String(a[4]), num(a[5] - x), num(a[6] - y)]; x = a[5]; y = a[6]; }
    else { v = a.map((n, i) => num(n - (i % 2 ? y : x))); x = a.at(-2); y = a.at(-1); }
    const l = c.toLowerCase(), body = join(v);
    out += l === last && l !== 'm' ? (body.startsWith('-') ? '' : ' ') + body : l + body; last = l;
    if (c === 'M') { sx = x; sy = y; }
  }
  return out;
};
export class Pen {
  constructor(seed, wobble = 1) { this.rnd = random(seed); this.wob = wobble; this.parts = []; this.m = { x: 0, y: 0, s: 1, f: 1 }; }
  // draw something with its own origin, size and direction
  at(x, y, s, fn, flip = false) {
    const o = this.m; this.m = { x: o.x + x * o.s * o.f, y: o.y + y * o.s, s: o.s * s, f: o.f * (flip ? -1 : 1) };
    fn(this); this.m = o; return this;
  }
  j(n = 1) { return (this.rnd() - 0.5) * 2 * n * this.wob; }
  X(x) { return r1(this.m.x + x * this.m.s * this.m.f); }
  Y(y) { return r1(this.m.y + y * this.m.s); }
  put(cls, d) { const l = this.parts.at(-1); if (l && l[0] === cls && 'itbnr'.includes(cls)) l[1] += d; else this.parts.push([cls, d]); return this; }
  seg(x1, y1, x2, y2) { // the rest of a wobbly stroke from a point we are already at
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, a = this.j(0.35 + L * 0.006), b = this.j(0.35 + L * 0.006);
    if (L * this.m.s < 9) return `L${this.X(x2)} ${this.Y(y2)}`;
    return `C${this.X(x1 + (x2 - x1) * 0.33 + nx * a)} ${this.Y(y1 + (y2 - y1) * 0.33 + ny * a)} ${this.X(x1 + (x2 - x1) * 0.68 + nx * b)} ${this.Y(y1 + (y2 - y1) * 0.68 + ny * b)} ${this.X(x2)} ${this.Y(y2)}`;
  }
  // one confident stroke; `over` runs past the corners like an architect's line
  line(x1, y1, x2, y2, cls = 'i', over = 0) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = over * (0.6 + this.rnd() * 0.8), b = over * (0.6 + this.rnd() * 0.8);
    x1 -= ux * a; y1 -= uy * a; x2 += ux * b; y2 += uy * b;
    return this.put(cls, `M${this.X(x1)} ${this.Y(y1)}` + this.seg(x1, y1, x2, y2));
  }
  lines(list, cls = 'i', over = 0) { for (const l of list) this.line(...l, cls, over); return this; }
  poly(pts, cls = 'f', closed = true) {
    let d = `M${this.X(pts[0][0])} ${this.Y(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) d += this.seg(...pts[i - 1], ...pts[i]);
    if (closed) d += this.seg(...pts.at(-1), ...pts[0]) + 'Z';
    return this.put(cls, d);
  }
  // box with corners that cross; cls is the fill, edges are drawn over it
  box(x, y, w, h, cls = 'f', over = 1.6, edge = 'i') {
    if (cls) this.put(cls + '0', `M${this.X(x)} ${this.Y(y)}L${this.X(x + w)} ${this.Y(y)}L${this.X(x + w)} ${this.Y(y + h)}L${this.X(x)} ${this.Y(y + h)}Z`);
    if (edge) this.lines([[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]], edge, over);
    return this;
  }
  rect(x, y, w, h, cls = 'f') { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls); }
  // smooth curve through points
  curve(pts, cls = 'i', closed = false, loose = 0.5) {
    const p = pts.map(([x, y]) => [x + this.j(loose), y + this.j(loose)]), n = p.length, g = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    let d = `M${this.X(p[0][0])} ${this.Y(p[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      d += `C${this.X(b[0] + (c[0] - a[0]) / 6)} ${this.Y(b[1] + (c[1] - a[1]) / 6)} ${this.X(c[0] - (e[0] - b[0]) / 6)} ${this.Y(c[1] - (e[1] - b[1]) / 6)} ${this.X(c[0])} ${this.Y(c[1])}`;
    }
    return this.put(cls, d + (closed ? 'Z' : ''));
  }
  ring(cx, cy, rx, ry = rx, cls = 'f', n = 8) {
    const o = this.rnd() * 6.3; return this.curve(Array.from({ length: n }, (_, i) => [cx + Math.cos(o + i / n * 6.2832) * rx, cy + Math.sin(o + i / n * 6.2832) * ry]), cls, true, Math.min(0.6, rx * 0.05));
  }
  arc(cx, cy, r, from, to, cls = 'i', ry = r) { const n = Math.max(3, Math.round(Math.abs(to - from) / 0.6)); return this.curve(Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry]; }), cls); }
  // 45 degree hatching inside any convex shape
  hatch(pts, gap = 5, angle = -45, cls = 't') {
    const a = angle * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, ds = pts.map(([x, y]) => x * nx + y * ny), lo = Math.min(...ds), hi = Math.max(...ds); let d = '';
    for (let c = lo + gap * (0.4 + this.rnd() * 0.3); c < hi; c += gap * (0.86 + this.rnd() * 0.28)) {
      const hit = [];
      pts.forEach(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length], d1 = x1 * nx + y1 * ny - c, d2 = x2 * nx + y2 * ny - c; if (d1 * d2 < 0) { const t = d1 / (d1 - d2); hit.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); } });
      if (hit.length < 2) continue;
      const [p, q] = hit, w = 0.04; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.5) continue;
      const lerp = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], s = lerp(this.rnd() * w), e = lerp(1 - this.rnd() * w);
      d += `M${this.X(s[0])} ${this.Y(s[1])}L${this.X(e[0])} ${this.Y(e[1])}`;
    }
    return d ? this.put(cls, d) : this;
  }
  hatchBox(x, y, w, h, gap, angle, cls) { return this.hatch([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], gap, angle, cls); }
  // leaves: a loose chain of loops around an oval
  leaves(cx, cy, rx, ry, n = 14, cls = 'f') {
    const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 0.88 + this.rnd() * 0.24; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
    let d = `M${this.X(p[0][0])} ${this.Y(p[0][1])}`;
    for (let i = 1; i <= n; i++) { const [a, b] = [p[i - 1], p[i % n]], R = r1(Math.hypot(b[0] - a[0], b[1] - a[1]) * this.m.s * (0.52 + this.rnd() * 0.12)); d += `A${R} ${R} 0 0 ${this.m.f > 0 ? 1 : 0} ${this.X(b[0])} ${this.Y(b[1])}`; }
    return this.put(cls, d + 'Z');
  }
  toString() { return this.parts.map(([c, d]) => `<path class="${c}" d="${small(d)}"/>`).join(''); }
}
export const svg = (w, h, inner, attrs = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${attrs}>${inner}</svg>`;
export const symbol = (id, w, h, inner) => `<symbol id="${id}" viewBox="0 0 ${w} ${h}">${inner}</symbol>`;
export const use = (id, w, h, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><use href="#${id}"/></svg>`;
