// The playground. Four parts: how a creature looks, how the pit moves, how people call them, how one is shown.
const INK = '#14213d', TAU = Math.PI * 2;
const one = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hashOf = (s) => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); return n >>> 0; };
const dice = (s) => { let a = hashOf(s); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// ---------- 1. how a creature looks ----------
// Everything is drawn around a circle of radius 1, feet at y = 1, light from the top left.
const path = (d) => new Path2D(d);
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const SHAPES = {
  slab: () => ({ body: rr(-0.6, -1, 1.2, 1.72, 0.3), face: [0, -0.3], half: 0.6, top: -1, feet: 0.27, room: 0.92,
    inside(g, L) { g.fillStyle = mix(L.color, '#ffffff', 0.42); g.fill(rr(-0.47, -0.8, 0.94, 1.24, 0.16)); g.fillStyle = INK; g.fill(rr(-0.15, -0.92, 0.3, 0.055, 0.03)); g.beginPath(); g.arc(0, 0.58, 0.075, 0, TAU); g.fill(); } }),
  window: () => ({ body: rr(-0.98, -0.76, 1.96, 1.46, 0.22), face: [0, 0.04], half: 0.98, top: -0.76, feet: 0.45, room: 1.5,
    inside(g, L) { g.fillStyle = mix(L.color, INK, 0.62); g.fillRect(-1, -0.8, 2, 0.36); ['#ff7a5e', '#ffd23f', '#ffffff'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-0.76 + i * 0.2, -0.6, 0.068, 0, TAU); g.fill(); }); } }),
  bag: () => ({ body: path('M-.64-.5H.64L.84.58Q.86.72.7.72H-.7Q-.86.72-.84.58Z'), face: [0, 0.02], half: 0.7, top: -0.5, feet: 0.36, room: 1.15, tall: 0.38,
    behind(g, L, lw) { g.strokeStyle = INK; g.lineWidth = 0.13 + lw * 2; const p = path('M-.34-.45V-.62Q-.34-.95 0-.95T.34-.62V-.45'); g.stroke(p); g.strokeStyle = mix(L.color, '#ffffff', 0.55); g.lineWidth = 0.13; g.stroke(p); },
    inside(g, L) { g.fillStyle = mix(L.color, '#ffffff', 0.4); g.fillRect(-1, -0.5, 2, 0.15); } }),
  tower: (L) => { const f = L.flip; return { body: path(`M${-0.6 * f} .72H${0.44 * f}L${0.8 * f}-1H${-0.16 * f}Z`), face: [0.13 * f, -0.2], half: 0.55, top: -1, topX: 0.32 * f, feet: 0.27, room: 0.86,
    inside(g) { g.fillStyle = mix(L.color, INK, 0.68); for (const [y, k] of [[-0.88, 0.283], [-0.66, 0.24], [0.2, 0.06], [0.42, 0.015]]) for (let i = 0; i < 3; i++) g.fillRect(f * (k - 0.02) + (i - 1) * 0.27 - 0.08, y, 0.16, 0.13); } }; },
  frame: () => ({ body: rr(-0.88, -0.78, 1.76, 1.5, 0.1), face: [0, -0.02], half: 0.88, top: -0.78, feet: 0.4, room: 1.15, tall: 0.2, paint: '#f3ab2c',
    behind(g, L, lw) { g.strokeStyle = INK; g.lineWidth = lw * 1.3; g.stroke(path('M-.4-.76L0-1.02L.4-.76')); g.fillStyle = INK; g.beginPath(); g.arc(0, -1.02, 0.07, 0, TAU); g.fill(); },
    inside(g, L, lw) { const p = rr(-0.69, -0.59, 1.38, 1.12, 0.05); g.fillStyle = L.color; g.fill(p); g.save(); g.clip(p); g.fillStyle = mix(L.color, '#ffffff', 0.5); g.beginPath(); g.arc(0.46, -0.4, 0.2, 0, TAU); g.fill(); g.fillStyle = mix(L.color, INK, 0.25); g.fill(path('M-.7.55L-.32.18L0 .46L.36.12L.75.5V.6H-.7Z')); g.restore(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); } }),
  blob: (L, d) => { const p = new Path2D(), n = 7, r = Array.from({ length: n }, () => 0.76 + d() * 0.16), at = (i) => { const a = (i / n) * TAU - 1.6; return [Math.cos(a) * r[i % n], Math.sin(a) * r[i % n] * 0.96 - 0.1]; };
    for (let i = 0; i <= n; i++) { const [x, y] = at(i), [u, v] = at(i + 1); i ? p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2) : p.moveTo((x + u) / 2, (y + v) / 2); }
    return { body: p, face: [0, -0.16], half: 0.68, top: -0.84, feet: 0.28, room: 1.05 }; },
  star: () => { const p = new Path2D(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU - TAU / 4, b = ((i + 1) / 10) * TAU - TAU / 4, q = i % 2 ? 0.66 : 1.06, w = i % 2 ? 1.06 : 0.66, x = Math.cos(a) * q, y = Math.sin(a) * q * 0.94 - 0.08, u = Math.cos(b) * w, v = Math.sin(b) * w * 0.94 - 0.08; i ? p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2) : p.moveTo((x + u) / 2, (y + v) / 2); }
    return { body: p, face: [0, -0.08], half: 0.62, top: -0.88, feet: 0.34, room: 0.95 }; },
  bean: (L) => { const f = L.flip; return { body: path(`M${-0.1 * f}-.98C${0.55 * f}-1.02 ${0.8 * f}-.5 ${0.62 * f}-.1C${0.52 * f} .12 ${0.72 * f} .3 ${0.62 * f} .52C${0.5 * f} .8 ${-0.42 * f} .82 ${-0.58 * f} .4C${-0.72 * f} 0 ${-0.62 * f}-.95 ${-0.1 * f}-.98Z`), face: [0.02 * f, -0.38], half: 0.6, top: -0.96, feet: 0.24, room: 0.9 }; },
};
const shapeFor = (kind) => /shop|store/.test(kind) ? 'bag' : /build|house|tower/.test(kind) ? 'tower' : /pictur|photo|image|poster|graphic/.test(kind) ? 'frame' : /phone|mobile/.test(kind) ? 'slab' : /web|site|page/.test(kind) ? 'window' : ['blob', 'star', 'bean'][hashOf(kind) % 3];

const fill = (g, p, color, lw) => { g.fillStyle = color; g.fill(p); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); } };
const line = (g, d, color, w, lw) => { const p = path(d); g.strokeStyle = INK; g.lineWidth = w + lw * 2; g.stroke(p); g.strokeStyle = color; g.lineWidth = w; g.stroke(p); };
// Hats sit with their base at the origin.
const HATS = {
  crown(g, lw) { fill(g, path('M-.36 .04L-.42-.36L-.19-.18L0-.46L.19-.18L.42-.36L.36 .04Q0 .12-.36 .04Z'), '#ffd23f', lw); for (const [x, y] of [[-0.42, -0.38], [0, -0.48], [0.42, -0.38]]) { const p = new Path2D(); p.arc(x, y, 0.065, 0, TAU); fill(g, p, '#ff7a5e', lw * 0.8); } },
  hard(g, lw) { fill(g, path('M-.44 0Q-.44-.46 0-.46T.44 0Z'), '#ffd23f', lw); fill(g, rr(-0.6, -0.06, 1.2, 0.14, 0.07), '#ffd23f', lw); g.lineWidth = lw * 0.8; g.stroke(path('M-.13-.42V-.1M.13-.42V-.1')); },
  beret(g, lw) { g.save(); g.rotate(-0.14); fill(g, path('M-.5 .04Q-.62-.34 0-.36T.52 0Q0 .14-.5 .04Z'), '#ff7a5e', lw); g.lineWidth = lw * 1.3; g.stroke(path('M0-.36L.06-.5')); g.restore(); },
  grad(g, lw) { fill(g, rr(-0.3, -0.14, 0.6, 0.22, 0.05), INK); fill(g, path('M0-.42L.62-.2L0 .02L-.62-.2Z'), '#3a4a75', lw); g.strokeStyle = '#ffd23f'; g.lineWidth = lw * 1.2; g.stroke(path('M0-.2L.46-.12V.16')); },
  chef(g, lw) { fill(g, path('M-.32 .04V-.2C-.66-.26-.52-.62-.24-.54C-.12-.76 .12-.76 .24-.54C.52-.62 .66-.26 .32-.2V.04Z'), '#fff', lw); },
  cone(g, lw) { fill(g, path('M-.28 .04L0-.62L.28 .04Q0 .12-.28 .04Z'), '#76acff', lw); const p = new Path2D(); p.arc(0, -0.63, 0.09, 0, TAU); fill(g, p, '#ffd23f', lw); },
  sprout(g, lw) { g.strokeStyle = INK; g.lineWidth = lw * 1.4; g.stroke(path('M0 .04Q.02-.14 0-.26')); fill(g, path('M0-.24Q-.36-.2-.38-.5Q-.06-.52 0-.24Z'), '#b9e55f', lw); fill(g, path('M0-.24Q.32-.24 .34-.54Q.04-.52 0-.24Z'), '#8fd06a', lw); },
  propeller(g, lw) { fill(g, path('M-.36 .04Q-.36-.34 0-.34T.36 .04Z'), '#76acff', lw); g.lineWidth = lw; g.stroke(path('M0-.34V-.46')); fill(g, path('M0-.47Q-.2-.62-.42-.5Q-.22-.38 0-.47Q.2-.32 .42-.44Q.22-.58 0-.47Z'), '#ff7a5e', lw * 0.8); },
  bow(g, lw) { fill(g, path('M0-.1L-.3-.28V.1ZM0-.1L.3-.28V.1Z'), '#ff7a5e', lw); const p = new Path2D(); p.arc(0, -0.09, 0.08, 0, TAU); fill(g, p, '#fff', lw); },
};
// Things in the right hand, drawn around the hand.
const HELD = {
  brush(g, lw) { line(g, 'M-.04 .34L.1-.3', '#e8a45c', 0.07, lw); fill(g, path('M.03-.28L.19-.24Q.24-.5 .2-.62Q.02-.5 .03-.28Z'), '#76acff', lw); },
  glass(g, lw) { line(g, 'M0 .2L.08-.08', '#ff7a5e', 0.09, lw); const p = new Path2D(); p.arc(0.16, -0.3, 0.24, 0, TAU); fill(g, p, '#e6fbff', lw * 1.3); g.strokeStyle = '#25b9a8'; g.lineWidth = lw; g.stroke(path('M.04-.26L.12-.36L.19-.27L.28-.4')); },
  tag(g, lw) { fill(g, path('M-.14-.06L.02-.24L.32-.22V.3H-.14Z'), '#ffd23f', lw); g.beginPath(); g.arc(0.06, -0.08, 0.045, 0, TAU); g.fillStyle = INK; g.fill(); },
  bubble(g, lw) { fill(g, path('M-.12-.7H.36Q.5-.7 .5-.56V-.3Q.5-.16 .36-.16H.1L-.06 0V-.16H-.12Q-.26-.16-.26-.3V-.56Q-.26-.7-.12-.7Z'), '#fff', lw); g.fillStyle = INK; for (const x of [-0.06, 0.12, 0.3]) { g.beginPath(); g.arc(x, -0.43, 0.05, 0, TAU); g.fill(); } },
  corn(g, lw) { for (const [x, y] of [[-0.06, -0.24], [0.1, -0.32], [0.24, -0.22]]) { const p = new Path2D(); p.arc(x, y, 0.12, 0, TAU); fill(g, p, '#fff6d8', lw * 0.8); } fill(g, path('M-.2-.2H.36L.28 .28H-.12Z'), '#fff', lw); g.save(); g.clip(path('M-.2-.2H.36L.28 .28H-.12Z')); g.fillStyle = '#ff7a5e'; g.fillRect(-0.09, -0.18, 0.1, 0.45); g.fillRect(0.13, -0.18, 0.1, 0.45); g.restore(); },
  ball(g, lw) { const p = new Path2D(); p.arc(0.12, -0.04, 0.26, 0, TAU); fill(g, p, '#ffa53d', lw); g.lineWidth = lw * 0.7; g.stroke(path('M.12-.3V.22M-.14-.04H.38')); },
  board(g, lw) { fill(g, rr(-0.14, -0.34, 0.5, 0.62, 0.05), '#fff', lw); g.lineWidth = lw * 0.8; g.stroke(path('M-.04-.16H.26M-.04 0H.26M-.04 .14H.14')); },
  spoon(g, lw) { line(g, 'M0 .3L.08-.2', '#e8a45c', 0.07, lw); fill(g, (() => { const p = new Path2D(); p.ellipse(0.1, -0.34, 0.12, 0.17, 0.12, 0, TAU); return p; })(), '#e8a45c', lw); },
  suitcase(g, lw) { g.lineWidth = lw * 1.4; g.strokeStyle = INK; g.stroke(path('M.02 .02V-.1H.24V.02')); fill(g, rr(-0.18, 0, 0.62, 0.42, 0.07), '#ff7a5e', lw); g.lineWidth = lw * 0.8; g.stroke(path('M-.04 0V.42M.3 0V.42')); },
};
const OUTFIT = { listen: { phones: 1 }, watch: { held: 'corn' }, talk: { held: 'bubble' }, make: { hat: 'beret', held: 'brush' }, track: { held: 'glass' }, shop: { held: 'tag' }, visit: { hat: 'hard' }, play: { hat: 'propeller', held: 'ball' }, learn: { hat: 'grad' }, organize: { held: 'board' }, travel: { held: 'suitcase' }, cook: { hat: 'chef', held: 'spoon' }, lost: { hat: 'propeller', held: 'suitcase' } };

const looks = new Map();
const look = ({ slug, kind, verb, color, best }) => {
  if (looks.has(slug)) return looks.get(slug);
  const d = dice(slug), L = { slug, color, best, flip: d() < 0.5 ? 1 : -1 };
  const S = Object.assign(L, SHAPES[shapeFor(kind)](L, d)), O = OUTFIT[verb] || {}, [fx, fy] = S.face;
  const roll = d(), n = roll < 0.13 ? 1 : roll > 0.93 && S.room > 1 ? 3 : 2, big = (n === 1 ? 0.36 : n === 3 ? 0.18 : 0.2 + d() * 0.07) * (S.room < 0.95 && n > 1 ? 0.92 : 1), gap = n === 3 ? 0.4 : big + 0.03 + d() * Math.max(0, S.room / 2 - big * 2 - 0.02) * 0.7;
  L.eyes = n === 1 ? [[fx, fy, big]] : n === 3 ? [[fx - gap, fy, big], [fx, fy - 0.05, big * 1.12], [fx + gap, fy, big]] : [[fx - gap, fy, big * (d() < 0.25 ? 1.18 : 1)], [fx + gap, fy, big]];
  L.mouth = [fx, fy + big + 0.13, ['smile', 'grin', 'open', 'cat', 'side', 'teeth'][Math.floor(d() * 6)]];
  L.phones = O.phones; L.held = O.held; L.hat = best ? 'crown' : O.hat || (O.phones || O.held && d() < 0.45 ? null : d() < 0.62 ? ['cone', 'sprout', 'bow', 'propeller'][Math.floor(d() * 4)] : null);
  L.blush = d() < 0.6; L.wave = d() < 0.5; L.specks = /blob|star|bean/.test(shapeFor(kind)) || d() < 0.25;
  L.shoe = ['#ffffff', '#ffd23f', '#ff7a5e', INK][Math.floor(d() * 4)];
  L.dots = L.specks ? Array.from({ length: 5 }, () => [d() * 1.6 - 0.8, 0.28 + d() * 0.42, 0.04 + d() * 0.05]) : [];
  L.shade = mix(L.paint || color, INK, 0.3); L.lid = mix(color, INK, 0.12); looks.set(slug, L);
  return L;
};
const mouth = (g, [x, y, type], lw, startled) => {
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw; g.beginPath();
  if (startled) { g.ellipse(x, y + 0.06, 0.1, 0.14, 0, 0, TAU); g.fill(); return; }
  if (type === 'smile') { g.moveTo(x - 0.17, y); g.quadraticCurveTo(x, y + 0.17, x + 0.17, y); g.stroke(); }
  else if (type === 'side') { g.moveTo(x - 0.1, y + 0.06); g.quadraticCurveTo(x + 0.08, y + 0.12, x + 0.18, y - 0.03); g.stroke(); }
  else if (type === 'cat') { g.moveTo(x - 0.19, y); g.quadraticCurveTo(x - 0.1, y + 0.14, x, y + 0.02); g.quadraticCurveTo(x + 0.1, y + 0.14, x + 0.19, y); g.stroke(); }
  else { const w = type === 'open' ? 0.15 : 0.22; g.moveTo(x - w, y - 0.02); g.lineTo(x + w, y - 0.02); g.quadraticCurveTo(x + w, y + 0.22, x, y + 0.22); g.quadraticCurveTo(x - w, y + 0.22, x - w, y - 0.02); g.closePath(); g.fill();
    if (type === 'teeth') { g.fillStyle = '#fff'; g.fillRect(x - w + 0.05, y - 0.01, w * 2 - 0.1, 0.075); } else { g.fillStyle = '#ff6f7d'; g.beginPath(); g.ellipse(x, y + 0.16, w * 0.52, 0.055, 0, 0, TAU); g.fill(); } }
};
// Everything that never moves on its own. tiny: no live mouth, thicker lines.
const paint = (g, L, lw, tiny) => {
  g.lineJoin = g.lineCap = 'round';
  const skin = L.paint || L.color, hx = L.half + 0.17, hy = 0.12, up = L.held === 'bubble' ? -0.02 : L.held ? 0.12 : L.wave ? -0.42 : 0.34;
  for (const s of [-1, 1]) { line(g, `M${s * L.feet} .6V.88`, skin, 0.13, lw); const p = new Path2D(); p.ellipse(s * (L.feet + 0.045), 0.93, 0.18, 0.1, 0, 0, TAU); fill(g, p, L.shoe, lw); }
  line(g, `M${-L.half + 0.12} ${hy}Q${-hx} ${hy + 0.05} ${-hx - 0.02} ${hy + 0.26}`, skin, 0.13, lw);
  L.behind?.(g, L, lw);
  if (L.phones) line(g, `M${-L.half - 0.04 + L.face[0]} ${L.face[1]}C${-L.half - 0.08} ${L.top - 0.36} ${L.half + 0.08} ${L.top - 0.36} ${L.half + 0.04 + L.face[0]} ${L.face[1]}`, '#fff', 0.1, lw);
  fill(g, L.body, L.shade);
  g.save(); g.clip(L.body);
  g.save(); g.translate(-0.11, -0.1); fill(g, L.body, skin); g.restore();
  L.inside?.(g, L, lw);
  g.fillStyle = mix(L.color, INK, 0.2); for (const [x, y, r] of L.dots) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.save(); g.translate(0.075, 0.075); g.strokeStyle = '#ffffff'; g.globalAlpha = 0.6; g.lineWidth = 0.07; g.setLineDash([0.5, 0.16, 0.1, 99]); g.lineDashOffset = 0; g.stroke(L.body); g.restore();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw * 1.15; g.stroke(L.body);
  if (L.phones) for (const s of [-1, 1]) fill(g, rr(s * (L.half + 0.03) + L.face[0] - 0.13, L.face[1] - 0.24, 0.26, 0.48, 0.12), '#ff7a5e', lw);
  if (L.blush && !tiny) { g.fillStyle = '#ff5f7a66'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(L.face[0] + s * Math.min(L.half - 0.16, 0.46), L.mouth[1] + 0.02, 0.1, 0.065, 0, 0, TAU); g.fill(); } }
  if (tiny) mouth(g, L.mouth, lw);
  for (const [x, y, r] of L.eyes) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); fill(g, p, '#fff', lw * 0.8); }
  if (L.hat) { g.save(); g.translate(L.topX || 0, L.top - (L.phones ? 0.16 : 0) + 0.02); if (L.hat === 'crown') g.scale(1.12, 1.12); HATS[L.hat](g, lw); g.restore(); }
  if (L.held) { g.save(); g.translate(hx + 0.02, hy + up - 0.02); HELD[L.held](g, lw); g.restore(); }
  line(g, `M${L.half - 0.1} ${hy}Q${hx} ${hy + 0.08} ${hx + 0.02} ${hy + up}`, skin, 0.13, lw);
};
// Pupils, lids and mouth: drawn live on top of the painted body.
const face = (g, L, lx, ly, lid, startled, lw, tiny) => {
  if (!tiny) mouth(g, L.mouth, lw, startled);
  for (const [x, y, r0] of L.eyes) {
    const r = startled ? r0 * 1.18 : r0;
    if (startled) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke(); }
    if (lid > 0.55) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = L.lid; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke(); g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * 0.7, x + r, y); g.stroke(); continue; }
    const q = r * (startled ? 0.34 : 0.56), m = r - q - lw * 0.5, px = x + lx * m, py = y + ly * m;
    g.fillStyle = INK; g.beginPath(); g.arc(px, py, q, 0, TAU); g.fill();
    if (!tiny) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px - q * 0.32, py - q * 0.36, q * 0.32, 0, TAU); g.fill(); }
  }
};
const WIDE = 1.82, HIGH = 1.9, LOW = 1.1; // room around the unit circle for hats and hands
const thick = (r) => Math.max(0.062, 1.35 / r);
const sprite = (L, r, dpr) => {
  const c = document.createElement('canvas'), k = r * dpr; c.width = Math.ceil(WIDE * 2 * k); c.height = Math.ceil((HIGH + LOW) * k);
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, WIDE * k, HIGH * k); paint(g, L, thick(r), r < 19); return { c, r };
};

// A single creature on its own small canvas: list rows, project pages, the 404.
const portraits = new Set(), gaze = { x: 0, y: 0, on: false };
const portrait = (canvas, live) => {
  const box = canvas.clientWidth, tall = canvas.clientHeight; if (!box) return;
  const dpr = Math.min(2, devicePixelRatio || 1), D = canvas.dataset.slug ? canvas.dataset : canvas.closest('a').dataset, L = look({ slug: D.slug, kind: D.kind, verb: D.verb, color: D.color, best: 'best' in D }), high = Math.max(1.6, (L.phones ? 0.16 : 0) - L.top + (L.hat === 'crown' ? 0.66 : 0)), r = Math.min(box / 3.24, tall / (high + 1.06));
  canvas.width = box * dpr; canvas.height = tall * dpr;
  const s = sprite(L, r, dpr), g = canvas.getContext('2d'), cx = box * 0.46, cy = tall - r * 1.06, me = { canvas, lid: 0, x: 0.2, y: -0.2 };
  me.draw = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(s.c, (cx - WIDE * r) * dpr, (cy - HIGH * r) * dpr); g.setTransform(r * dpr, 0, 0, r * dpr, cx * dpr, cy * dpr); face(g, L, me.x, me.y, me.lid, false, thick(r), r < 19); };
  me.look = () => { const b = canvas.getBoundingClientRect(), dx = gaze.x - b.left - cx, dy = gaze.y - b.top - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120); me.x = dx / d * k; me.y = dy / d * k; me.draw(); };
  me.draw(); if (live) portraits.add(me);
};
setInterval(() => { if (document.hidden || CALM.matches) return; for (const p of portraits) { if (!p.canvas.isConnected) { portraits.delete(p); continue; } p.lid = 1; p.draw(); setTimeout(() => { p.lid = 0; p.draw(); }, 130); } }, 3100);
addEventListener('pointermove', (e) => { gaze.x = e.clientX; gaze.y = e.clientY; gaze.on = true; for (const p of portraits) p.canvas.isConnected && p.look(); }, { passive: true });

// ---------- 2. how the pit moves ----------
const court = one('.court'), Pit = court && (() => {
  const canvas = one('#pit'), g = canvas.getContext('2d'), top = one('.top'), tray = one('.tray');
  let W = 0, H = 0, sky = 0, dpr = 1, raf = 0, last = 0, still = 0, busy = 0, moving = false, seen = true, open = true, held = null, hoverOn = null, ring = null, since = 0, tick = 0, hoop = null, score = 0, nap = 0;
  const cast = all('.lineup a[data-p]', court).map((a) => ({ a, slug: a.dataset.p, name: one('.who', a).textContent, L: look({ slug: a.dataset.p, kind: a.dataset.kind, verb: a.dataset.verb, color: a.dataset.color, best: 'best' in a.dataset }), best: 'best' in a.dataset, on: true, state: 'gone', x: 0, y: 0, vx: 0, vy: 0, a0: 0, w: 0, r: 10, R: 10, pop: 1, sq: 0, sv: 0, lx: 0, ly: 0, ex: 0, ey: 0, lid: 0, shock: 0, tag: 0, tagOn: false, spr: null, label: null, flung: 0, wait: 0, born: 1, free: 0 }));
  let live = [];
  const GRAVITY = 2300;

  const measure = () => {
    const w = court.clientWidth, h = tray.offsetTop; if (!w || !h) return;
    W = w; H = h; sky = top.offsetTop + top.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(4.2e6 / (W * H)));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + 'px';
    size();
  };
  // Fewer creatures, bigger creatures.
  const size = () => {
    const crowd = cast.filter((c) => c.on), n = crowd.length; if (!n) return;
    const room = W * Math.max(180, H - sky), weight = crowd.reduce((s, c) => s + (c.best ? (n > 60 ? 4 : 1.75) : 1), 0);
    const r = clamp(Math.sqrt(room * (n > 60 ? 0.6 : W < 700 ? 0.47 : 0.44) / (Math.PI * weight)), 10, Math.min(W * 0.235, (H - sky) * 0.27, 128));
    for (const c of cast) c.R = c.on ? Math.min(r * (c.best ? (n > 60 ? 2 : 1.32) : 1), Math.min(W * 0.25, (H - sky) * 0.3)) : c.r;
    const need = r * 2.7, w = clamp(need, 74, W * 0.32);
    hoop = need > W * 0.34 ? null : { x: W - w - (W > 900 ? 60 : 13), w, y: W > 900 ? Math.max(150, sky * 0.72) : sky + Math.max(52, (H - sky) * 0.13), k: 0 };
    small = r < 20;
  };
  let small = false;
  const wake = () => { still = 0; since = performance.now(); moving = true; go(); };
  const go = () => { if (!raf && open && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const peek = (n = 20) => { busy = Math.max(busy, n); go(); };

  const spawn = (c, i, from) => {
    c.state = 'in'; c.a0 = Math.random() * 0.8 - 0.4; c.w = 0; c.r = Math.min(c.r, c.R); c.pop = c.born = 1; c.sq = c.sv = 0;
    if (from) { c.x = from.x; c.y = from.y; c.r = from.r; c.vx = Math.random() * 500 - 250; c.vy = -300 - Math.random() * 500; }
    else { c.r = c.R; c.x = c.R + Math.random() * (W - 2 * c.R); c.y = -c.R - i / cast.length * Math.min(cast.length * 46, 900) - Math.random() * 40; c.vx = Math.random() * 160 - 80; c.vy = 900; }
    if (!live.includes(c)) live.push(c);
  };
  // A crowd is stacked first, then pops up in place: quicker to read than a downpour.
  const stack = (list) => {
    const top = new Float32Array(Math.ceil(W / 4) + 1).fill(H), n = list.length;
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    list.forEach((c, i) => {
      const R = c.R, fit = (x, put) => { let y = 1e9; const a = Math.max(0, Math.ceil((x - R) / 4)), b = Math.min(top.length - 1, Math.floor((x + R) / 4)), e = (k) => Math.sqrt(Math.max(0, R * R - (k * 4 - x) ** 2)); if (put === undefined) { for (let k = a; k <= b; k++) y = Math.min(y, top[k] - e(k)); return y; } for (let k = a; k <= b; k++) top[k] = put - e(k); };
      let x = 0, y = -1e9; for (let t = 0; t < 9; t++) { const u = R + Math.random() * (W - 2 * R), v = fit(u); if (v > y) { x = u; y = v; } } fit(x, y);
      spawn(c, 0); c.x = x; c.y = y; c.vx = c.vy = 0; c.a0 *= 0.5; c.born = CALM.matches ? 1 : -i / n * 1.6;
    });
  };
  const leave = (c) => { c.state = 'out'; c.wait = Math.random() * 0.16; c.vy = -Math.sqrt(2 * GRAVITY * Math.max(1, c.y + 3 * c.r)); // just enough to clear the top
    c.vx = (Math.random() - 0.5) * 260; c.shock = 0.5; c.tagOn = false; };

  // Position-based: move everyone, push overlaps apart, read the speed back from what happened.
  let pairs = [];
  const neighbours = () => {
    pairs = []; const s = live.filter((c) => c.state === 'in').sort((p, q) => p.x - p.r - q.x + q.r);
    for (let i = 0; i < s.length; i++) { const a = s[i], edge = a.x + a.r + 6; for (let j = i + 1; j < s.length && s[j].x - s[j].r < edge; j++) { const b = s[j], d = a.r + b.r + 6; if (Math.abs(a.y - b.y) < d) pairs.push(a, b); } }
  };
  const physics = (dt) => {
    for (const c of live) c.r += (c.R * c.pop - c.r) * Math.min(1, dt * 8);
    neighbours();
    const SUB = dt > 0.022 ? 8 : 4, h = dt / SUB; // slow phones take more, smaller steps so nobody falls through
    for (let s = 0; s < SUB; s++) {
      for (const c of live) {
        if (c.state === 'out') { if (c.wait > 0) { c.wait -= h; continue; } c.vy += GRAVITY * h; c.x += c.vx * h; c.y += c.vy * h; continue; }
        c.px = c.x; c.py = c.y; c.ground = false;
        if (c === held) { const k = Math.min(1, h * 38); c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; }
        else { c.vy += GRAVITY * h; if (c.vy < 0) { const up = c.y - (c.free > 0 ? -c.r : sky + c.r * 0.4); c.vy = up > 0 ? Math.max(c.vy, -Math.sqrt(2 * GRAVITY * up)) : 0; } // nobody flies over my name, or out of sight
          const v = Math.hypot(c.vx, c.vy); if (v > 2600) { c.vx *= 2600 / v; c.vy *= 2600 / v; } c.x += c.vx * h; c.y += c.vy * h; }
        c.v0 = c.vy; c.u0 = c.vx;
      }
      for (let i = 0; i < pairs.length; i += 2) {
        const a = pairs[i], b = pairs[i + 1]; if (a.state !== 'in' || b.state !== 'in') continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, q = dx * dx + dy * dy; if (q >= min * min || q === 0) continue;
        const d = Math.sqrt(q), nx = dx / d, ny = dy / d, over = min - d, ma = a === held ? 0 : 1 / (a.r * a.r), mb = b === held ? 0 : 1 / (b.r * b.r), m = ma + mb || 1, hit = (a.u0 - b.u0) * nx + (a.v0 - b.v0) * ny;
        a.x -= nx * over * ma / m; a.y -= ny * over * ma / m; b.x += nx * over * mb / m; b.y += ny * over * mb / m;
        const slide = ((a.x - a.px) - (b.x - b.px)) * -ny + ((a.y - a.py) - (b.y - b.py)) * nx, f = slide * 0.12; // friction
        a.x += ny * f * ma / m; a.y -= nx * f * ma / m; b.x -= ny * f * mb / m; b.y += nx * f * mb / m;
        if (hit > 170) { const e = hit * 0.24; a.bx = (a.bx || 0) - nx * e * ma / m; a.by = (a.by || 0) - ny * e * ma / m; b.bx = (b.bx || 0) + nx * e * mb / m; b.by = (b.by || 0) + ny * e * mb / m; const bump = Math.min(2.4, hit / 420); a.sv += bump; b.sv += bump; }
      }
      for (const c of live) {
        if (c.state !== 'in') continue;
        if (hoop && c !== held) { const dx = c.x - hoop.x, dy = c.y - hoop.y, m = c.r * 0.72 + 4, d = Math.hypot(dx, dy); if (d < m && d) { c.x += dx / d * (m - d); c.y += dy / d * (m - d); }
          if (c.py < hoop.y && c.y >= hoop.y && c.x > hoop.x && c.x < hoop.x + hoop.w && c.flung > 0) basket(c); }
        if (c.y > H - c.r) { c.y = H - c.r; c.ground = true; if (c.v0 > 150) { c.by = (c.by || 0) - c.v0 * 0.34; c.sv += Math.min(4.2, c.v0 / 330); } c.x -= (c.x - c.px) * 0.05; }
        if (c.x < c.r) { c.x = c.r; if (c.u0 < -120) c.bx = (c.bx || 0) - c.u0 * 0.45; } else if (c.x > W - c.r) { c.x = W - c.r; if (c.u0 > 120) c.bx = (c.bx || 0) - c.u0 * 0.45; }
        c.vx = (c.x - c.px) / h * 0.9985; c.vy = (c.y - c.py) / h;
        if (c.bx) { c.vx += c.bx; c.bx = 0; } if (c.by) { c.vy += c.by; c.by = 0; }
      }
    }
    let fast = 0;
    for (let i = live.length - 1; i >= 0; i--) {
      const c = live[i];
      if (c.state === 'out') { c.a0 += dt * c.vx * 0.02; if (c.y < -1.6 * c.r || c.y > H + 3 * c.r) { c.state = 'gone'; live.splice(i, 1); } fast = 99; continue; }
      const v = Math.hypot(c.vx, c.vy); if (v > fast) fast = v;
      c.w += ((c.vx / c.r) * 0.75 - c.w) * Math.min(1, dt * (c.ground ? 9 : 3)); // roll with the punches...
      c.w += -c.a0 * dt * (v < 220 ? 60 : 12); if (v < 220) c.w *= 1 - Math.min(1, dt * 7); // ...then stand up again
      c.a0 += c.w * dt; if (c.a0 > Math.PI) c.a0 -= TAU; if (c.a0 < -Math.PI) c.a0 += TAU;
      c.sv += (-c.sq * 520 - c.sv * 15) * dt; c.sq = clamp(c.sq + c.sv * dt, -0.2, 0.26);
      if (c.shock > 0) c.shock -= dt; if (c.flung > 0) c.flung -= dt; if (c.free > 0) c.free -= dt;
      if (c.born < 1) { if (c.spr || c.born < 0) c.born = Math.min(1, c.born + dt * 4); fast = 99; } if (c.y < 0) fast = 99;
      if (Math.abs(c.r - c.R * c.pop) > 0.4) fast = 99;
    }
    still = fast < 16 ? still + 1 : 0;
    if (still > 16 || (!held && fast < 60 && performance.now() - since > 5200)) { moving = false; for (const c of live) { c.vx = c.vy = c.w = c.sv = c.sq = 0; } }
  };
  const basket = (c) => { score++; c.flung = 0; hoop.k = 1; say(score === 1 ? `${c.name} scores!` : `${c.name} scores! That’s ${score}.`); for (const o of live) if (o !== c && o.state === 'in') { o.vy -= 260 + Math.random() * 260; } };

  const eyes = (dt, now) => {
    const k = Math.min(1, dt * 14), b = canvas.getBoundingClientRect(), gx = gaze.x - b.left, gy = gaze.y - b.top;
    for (const c of live) {
      if (gaze.on) { const dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (c.r * 2)), s = Math.sin(-c.a0), q = Math.cos(c.a0), x = dx / d * m, y = dy / d * m; c.ex = x * q - y * s; c.ey = x * s + y * q; }
      c.lx += (c.ex - c.lx) * k; c.ly += (c.ey - c.ly) * k; if (c.lid > 0) c.lid = Math.max(0, c.lid - dt * 5);
    }
  };
  const blink = () => { if (!live.length || CALM.matches) return; for (let i = Math.ceil(live.length / 12); i--;) { const c = live[Math.floor(Math.random() * live.length)]; c.lid = 1; if (!gaze.on) { c.ex = Math.random() * 1.6 - 0.8; c.ey = Math.random() * 1.2 - 0.7; } } };

  // Name tags: always for the best, for others when there is room.
  const label = (c) => {
    const big = c.best || c === ring || c.pop > 1, s = clamp(Math.round(c.R * c.pop * 0.28), 14, 21), key = s + (big ? 'b' : '') + fonts; if (c.label?.key === key) return c.label;
    g.font = `700 ${s}px Gabarito,sans-serif`; let rows = [c.name];
    if (g.measureText(c.name).width > Math.max(92, c.R * 2.1) && c.name.includes(' ')) { const w = c.name.split(' '); let bestCut = 1, bestW = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(g.measureText(w.slice(0, i).join(' ')).width, g.measureText(w.slice(i).join(' ')).width); if (m < bestW) { bestW = m; bestCut = i; } } rows = [w.slice(0, bestCut).join(' '), w.slice(bestCut).join(' ')]; }
    const w = Math.max(...rows.map((t) => g.measureText(t).width)) + s * 1.1, h = rows.length * s * 1.08 + s * 0.55, o = document.createElement('canvas'), k = dpr; o.width = Math.ceil((w + 4) * k); o.height = Math.ceil((h + 4) * k);
    const q = o.getContext('2d'); q.scale(k, k); q.translate(2, 2); q.beginPath(); q.roundRect(0, 0, w, h, Math.min(h / 2, s * 0.8)); q.fillStyle = big ? '#ffd23f' : '#fff'; q.fill(); q.lineWidth = 2.2; q.strokeStyle = INK; q.stroke(); q.fillStyle = INK; q.font = `700 ${s}px Gabarito,sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; rows.forEach((t, i) => q.fillText(t, w / 2, s * 0.86 + i * s * 1.08));
    return (c.label = { key, c: o, w: w + 4, h: h + 4 });
  };
  let fonts = 0; document.fonts?.ready.then(() => { fonts = 1; peek(2); });
  const spot = (c) => { const l = label(c), x = clamp(c.x - l.w / 2, 3, W - l.w - 3), y = Math.min(c.y + c.r * 0.66, H - l.h - 3); return [x, y, l.w, l.h]; };
  const names = () => {
    const taken = live.filter((c) => c.best && c.r > 24).map((c) => [c.x - c.r * 0.55, c.y - c.r * 0.6, c.r * 1.1, c.r * 0.85]), rank = (c) => (c === held || c === hoverOn || c === ring || c.pop > 1 ? 0 : c.best ? 1 : 2), many = live.length > 26;
    for (const c of [...live].sort((a, b) => rank(a) - rank(b) || b.r - a.r)) {
      const k = rank(c); if (c.state !== 'in' || c.born < 1 || (k > 1 && (many || c.r < 30 || Math.hypot(c.vx, c.vy) > 240))) { c.tagOn = false; continue; }
      const [x, y, w, h] = spot(c); c.tagOn = k < 2 || !taken.some((t) => x < t[0] + t[2] - 5 && x + w > t[0] + 5 && y < t[1] + t[3] - 3 && y + h > t[1] + 3); if (c.tagOn) taken.push([x, y, w, h]);
    }
  };

  const drawHoop = () => {
    if (!hoop) return; const { x, w, y } = hoop, s = hoop.k > 0 ? Math.sin(hoop.k * 18) * hoop.k * 7 : 0, e = x + w; g.lineCap = g.lineJoin = 'round';
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.roundRect(e - 5, y - w * 0.78, 14, w * 0.98, 4); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); const drop = w * 0.62; for (let i = 0; i <= 4; i++) { const t = i / 4, a = x + 4 + t * (w - 12), b = x + w * 0.2 + t * w * 0.6 + s; g.moveTo(a, y + 2); g.quadraticCurveTo(a + (b - a) * 0.2, y + drop * 0.5, b, y + drop); } g.moveTo(x + w * 0.1, y + drop * 0.34); g.lineTo(e - w * 0.12, y + drop * 0.34); g.moveTo(x + w * 0.16 + s * 0.6, y + drop * 0.68); g.lineTo(e - w * 0.18 + s * 0.6, y + drop * 0.68); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(x, y); g.lineTo(e - 8, y); g.stroke(); g.strokeStyle = '#ff7a5e'; g.lineWidth = 5.5; g.stroke();
  };
  let painted = 0;
  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); drawHoop(); painted = 0;
    if (tick++ % 8 === 0 || !moving) names();
    for (const c of live) if (c !== held && !c.best) body(c); for (const c of live) if (c !== held && c.best) body(c); if (held) body(held); // the best stand in front
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const c of live) { c.tag += ((c.tagOn ? 1 : 0) - c.tag) * (CALM.matches ? 1 : 0.3); if (c.tag > 0.03) { const [x, y, w, h] = spot(c); g.globalAlpha = Math.min(1, c.tag * 1.1); g.drawImage(c.label.c, x, y, w, h); } }
    g.globalAlpha = 1;
  };
  const body = (c) => {
    if (c.y < -c.r * 2.2 && (c.spr || painted > 4)) return;
    const want = c.R * c.pop; // repaint the body only when its size changed, a few per frame
    if ((!c.spr || Math.abs(c.spr.r - want) > want * 0.08) && painted < 5) { c.spr = sprite(c.L, want, dpr); painted++; } if (!c.spr) return;
    if (c.born <= 0) return; const r = c.r * (c.born < 1 ? 1 - (1 - c.born) ** 2 * (1 - 2.2 * c.born) : 1), sx = 1 + c.sq, sy = 1 - c.sq, q = Math.cos(c.a0), s = Math.sin(c.a0), y = c.y + r * c.sq, k = r / c.spr.r;
    g.setTransform(k * sx * q, k * sy * s, -k * sx * s, k * sy * q, c.x * dpr, y * dpr); g.drawImage(c.spr.c, -WIDE * c.spr.r * dpr, -HIGH * c.spr.r * dpr);
    if (c === ring) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(c.x, c.y, r + 5, 0, TAU); g.stroke(); }
    const z = r * dpr; g.setTransform(z * sx * q, z * sy * s, -z * sx * s, z * sy * q, c.x * dpr, y * dpr); face(g, c.L, c.lx, c.ly, c.lid, c.shock > 0, thick(r), r < 19);
  };
  const frame = (now) => {
    raf = 0; if (!open || !seen || document.hidden) return;
    const dt = last ? clamp((now - last) / 1000, 0.004, 0.05) : 0.016; last = now;
    if (moving) physics(dt); eyes(dt, now); if (hoop?.k > 0) { hoop.k = Math.max(0, hoop.k - dt * 1.2); busy = Math.max(busy, 2); } draw();
    if (busy > 0) busy--; if (moving || busy) raf = requestAnimationFrame(frame);
    else { clearTimeout(nap); nap = setTimeout(() => { blink(); peek(14); }, 1500 + Math.random() * 1600); } // asleep: nothing runs until the next blink
  };
  // Reduced motion: work out where everyone ends up, then draw it once.
  const settle = () => { let n = 0; const run = () => { const t = performance.now(); while (n < 420 && performance.now() - t < 10) { physics(0.016); n++; for (const c of live) c.shock = c.sq = c.sv = 0; if (!moving) n = 420; } if (n < 420) return setTimeout(run); moving = false; for (const c of live) { c.r = c.R * c.pop; c.a0 *= 0.4; c.vx = c.vy = 0; } peek(3); }; moving = true; since = performance.now(); run(); };
  const animate = () => { if (CALM.matches) { live = live.filter((c) => c.state !== 'out' || (c.state = 'gone', false)); settle(); } else wake(); };

  const invite = (from) => {
    size(); let i = 0; const crowd = [], many = cast.filter((c) => c.on).length > 60;
    for (const c of cast) { if (c.on && c.state !== 'in' && !c.away) { const f = from?.get(c.slug); if (many && !f) crowd.push(c); else spawn(c, i++, f); } else if (!c.on && c.state === 'in') leave(c); c.pop = 1; }
    if (crowd.length) stack(crowd); animate();
  };
  const at = (x, y) => { let hit = null, near = 1e9; for (const c of live) { if (c.state !== 'in') continue; const d = Math.hypot(c.x - x, c.y - y); if (d < Math.max(c.r * 1.06, 22) && d / c.r < near) { near = d / c.r; hit = c; } } return hit; };

  // Fingers: a swipe on empty court scrolls the page, a touch on a creature picks it up.
  let press = null; const where = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return; const [x, y] = where(e), c = at(x, y); gaze.x = e.clientX; gaze.y = e.clientY; gaze.on = true; peek();
    if (!c) { drop(); return; } press = { c, id: e.pointerId, x, y, t: performance.now(), moved: false, trail: [[x, y, performance.now()]] }; if (!CALM.matches) { c.shock = 0.25; c.sv += 1.4; wake(); }
  });
  canvas.addEventListener('touchmove', (e) => { // packed pit: a quick up or down swipe still scrolls
    if (!press) return; const t = e.touches[0], b = canvas.getBoundingClientRect(), dx = Math.abs(t.clientX - b.left - press.x), dy = Math.abs(t.clientY - b.top - press.y);
    if (!press.moved && ((small && performance.now() - press.t < 160 && dy > dx) || e.touches.length > 1)) { press = null; return; } if (e.cancelable) e.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', (e) => {
    if (!open || !seen) return; const [x, y] = where(e);
    if (press && e.pointerId === press.id) {
      const now = performance.now(); press.trail.push([x, y, now]); while (press.trail.length > 2 && now - press.trail[0][2] > 90) press.trail.shift();
      if (!press.moved && Math.hypot(x - press.x, y - press.y) > 7 && !CALM.matches) { press.moved = true; held = press.c; canvas.setPointerCapture?.(press.id); canvas.style.cursor = 'grabbing'; }
      if (held) { held.tx = clamp(x, held.r, W - held.r); held.ty = Math.min(y, H - held.r); held.shock = 0.3; wake(); } return;
    }
    if (e.pointerType === 'mouse') { const c = e.target === canvas ? at(x, y) : null; if (c !== hoverOn) { hoverOn = c; canvas.style.cursor = c ? 'grab' : ''; } if (y > -80 && y < H + 200) peek(16); }
  }, { passive: true });
  const drop = () => { let was = false; for (const c of cast) if (c.pop > 1) { c.pop = 1; was = true; } if (was) animate(); };
  const release = (e) => {
    if (!press || e.pointerId !== press.id) return; const p = press, c = p.c; press = null; canvas.style.cursor = '';
    if (held) { const [a, b, t] = p.trail[0], [x, y, u] = p.trail.at(-1), k = 1000 / Math.max(16, u - t); held.vx = clamp((x - a) * k, -2100, 2100); held.vy = clamp((y - b) * k, -2300, 2300); held.flung = held.free = 3; held.shock = 0.7; held = null; wake(); return; }
    if (e.type === 'pointercancel') return;
    if (c.r < 20 && e.pointerType !== 'mouse' && c.pop === 1) { drop(); c.pop = Math.max(2, 40 / c.R); c.label = null; animate(); say(`${c.name}. Tap again to meet.`); return; } // too small to be sure: grow first
    Sheet.open(c.slug, c.a);
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);

  // Tabbing through the hidden list lights up the creature.
  one('.lineup', court).addEventListener('focusin', (e) => { const c = cast.find((x) => x.a === e.target.closest('a')); if (!c || !open || !c.a.matches(':focus-visible')) return; drop(); ring = c; if (c.r < 30) { c.pop = 34 / c.R; animate(); } peek(24); });
  one('.lineup', court).addEventListener('focusout', () => { ring = null; drop(); peek(12); });

  const shake = (power = 1) => { if (CALM.matches) return; for (const c of live) if (c.state === 'in') { c.vy = -(500 + Math.random() * 1250) * power; c.vx += (Math.random() - 0.5) * 1700 * power; c.shock = 0.6; c.flung = 0; c.free = 2; } wake(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) moving ? wake() : peek(2); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) moving ? wake() : peek(2); });
  let wide = 0, high = 0; new ResizeObserver(() => { if (!open || (court.clientWidth === wide && Math.abs(tray.offsetTop - high) < 2)) return; const first = !wide, grow = court.clientWidth / (wide || 1); wide = court.clientWidth; high = tray.offsetTop; measure(); if (first) return invite(); for (const c of live) { c.x *= grow; c.y = Math.min(c.y, H - c.r); } animate(); }).observe(court);

  return {
    cast, invite, shake, focus: (c) => { ring = c; peek(10); },
    spot: (slug) => { const c = live.find((x) => x.slug === slug); if (!c || !open || c.state !== 'in') return null; const b = canvas.getBoundingClientRect(); return { x: b.left + c.x, y: b.top + c.y, r: c.r }; },
    away(slug, gone) { const c = cast.find((x) => x.slug === slug); if (!c) return; c.away = gone; if (gone) { live = live.filter((x) => x !== c); c.state = 'gone'; c.pop = 1; if (open) animate(); } else if (c.on && open) { size(); spawn(c, 0); animate(); } },
    show(on) { open = on; if (!on) { cancelAnimationFrame(raf); raf = 0; clearTimeout(nap); } },
    reset() { live = []; for (const c of cast) c.state = 'gone'; measure(); wide = court.clientWidth; high = tray.offsetTop; },
  };
})();

// ---------- 3. how people call them ----------
const status = one('#status'), say = (t) => { status.textContent = t; };
if (Pit) {
  const total = Pit.cast.length, picked = { verb: null, kind: null, tools: null }, find = one('#find'), back = one('#all'), chips = all('[data-f]'), lineBtn = one('#line'), shakeBtn = one('#shake'); let lined = false;
  const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fits = (c, skip) => ['verb', 'kind', 'tools'].every((f) => f === skip || !picked[f] || (f === 'tools' ? c.a.dataset.tools.split('|').includes(picked[f]) : c.a.dataset[f] === picked[f])) && (!find.value.trim() || plain(c.name).includes(plain(find.value.trim())));
  const update = () => {
    let n = 0; for (const c of Pit.cast) { c.on = fits(c); c.a.parentNode.hidden = !c.on; if (c.on) n++; }
    for (const b of chips) { const f = b.dataset.f, x = b.dataset.x, m = Pit.cast.filter((c) => fits(c, f) && (f === 'tools' ? c.a.dataset.tools.split('|').includes(x) : c.a.dataset[f] === x)).length; b.lastChild.textContent = m; b.setAttribute('aria-pressed', picked[f] === x); b.disabled = !m && picked[f] !== x; }
    const on = picked.verb || picked.kind || picked.tools || find.value.trim(), only = picked.verb && !picked.kind && !picked.tools && !find.value.trim();
    back.hidden = !on;
    say(!on ? `${total} thing${total === 1 ? '' : 's'} I made, all ${lined ? 'lined up' : 'out to play'}.` : !n ? 'Nobody like that here yet.' : only ? `${n} want${n === 1 ? 's' : ''} to ${picked.verb}.` : `${n} of ${total} ${n === 1 ? 'fits' : 'fit'}.`);
    if (!lined) Pit.invite(); else sketch();
  };
  for (const b of chips) b.onclick = () => { const f = b.dataset.f; picked[f] = picked[f] === b.dataset.x ? null : b.dataset.x; update(); };
  let typing; find.oninput = () => { clearTimeout(typing); typing = setTimeout(update, 180); };
  find.onkeydown = (e) => { if (e.key !== 'Enter') return; clearTimeout(typing); update(); const hits = Pit.cast.filter((c) => c.on); if (hits.length === 1) Sheet.open(hits[0].slug, find); else find.blur(); };
  back.onclick = () => { picked.verb = picked.kind = picked.tools = null; find.value = ''; update(); one('.calls button').focus({ preventScroll: true }); };

  const drawn = new WeakSet(), watcher = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !drawn.has(e.target)) { drawn.add(e.target); portrait(e.target); } }, { rootMargin: '300px' });
  const sketch = () => all('.mini', court).forEach((m) => { if (!drawn.has(m)) watcher.observe(m); });
  lineBtn.onclick = () => {
    lined = !lined; const minis = all('.lineup li:not([hidden]) .mini', court); lineBtn.textContent = lined ? 'Play!' : 'Line up!'; lineBtn.setAttribute('aria-pressed', lined); shakeBtn.hidden = lined;
    if (lined) { // everyone walks from the pit to their place in the list
      const from = new Map(Pit.cast.map((c) => [c.slug, Pit.spot(c.slug)])); Pit.show(false); court.classList.add('lined'); court.scrollIntoView({ block: 'start', behavior: 'instant' });
      minis.slice(0, 24).forEach((m, i) => { const b = m.getBoundingClientRect(), f = from.get(m.closest('a').dataset.p); if (b.top > innerHeight) return; drawn.add(m); portrait(m); if (!f || CALM.matches) return;
        const x = f.x - b.left - b.width / 2, y = f.y - b.top - b.height * 0.6, k = f.r / (b.width / 3.24); m.animate([{ transform: `translate(${x}px,${y}px) scale(${k})` }, { transform: `translate(${x * 0.45}px,${y * 0.45 - 46}px) scale(${(k + 1) / 2}) rotate(-9deg)`, offset: 0.55 }, { transform: 'none' }], { duration: 520 + i * 28, easing: 'cubic-bezier(.35,.1,.25,1)' }); });
      sketch(); update();
    } else {
      const spots = new Map(); for (const m of minis) { const b = m.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) spots.set(m.closest('a').dataset.p, b); }
      court.classList.remove('lined'); court.scrollIntoView({ block: 'start', behavior: 'instant' }); Pit.show(true); Pit.reset();
      const b = one('#pit').getBoundingClientRect(); for (const [k, s] of spots) spots.set(k, { x: s.left + s.width / 2 - b.left, y: Math.min(s.top + s.height / 2, innerHeight - 260) - b.top, r: s.width / 3.24 }); Pit.invite(spots); update();
    }
  };
  // The first shake also asks the phone whether shaking it for real is allowed.
  let real = false; const jolt = (e) => { const a = e.accelerationIncludingGravity, m = a && Math.hypot(a.x, a.y, a.z); if (m > 19 && performance.now() - jolt.t > 450) { jolt.t = performance.now(); Pit.shake(0.8); } }; jolt.t = 0;
  shakeBtn.onclick = async () => { Pit.shake(); if (real || !('DeviceMotionEvent' in window) || !matchMedia('(pointer:coarse)').matches || CALM.matches) return; real = true; try { if (!DeviceMotionEvent.requestPermission || (await DeviceMotionEvent.requestPermission()) === 'granted') addEventListener('devicemotion', jolt); } catch { /* the button still works */ } };
  if (CALM.matches) shakeBtn.hidden = true;
}

// ---------- 4. how one is shown ----------
Sheet.start({
  open(slug, node) {
    const star = one('.star', node), from = Pit?.spot(slug); portrait(star, true); if (CALM.matches) { Pit?.away(slug, true); return; }
    const b = star.getBoundingClientRect(), y0 = innerHeight * 0.6; // the sheet is still rising: aim at where it will be
    if (from) { const x = from.x - b.left - b.width / 2, y = from.y - (b.top - y0) - b.height * 0.6, k = from.r / Math.min(b.width / 3.24, b.height / 2.72); star.animate([{ transform: `translate(${x}px,${y - y0}px) scale(${k})` }, { transform: `translate(${x * 0.3}px,-90px) scale(1.08,1.12) rotate(${x > 0 ? -10 : 10}deg)`, offset: 0.62, easing: 'ease-in' }, { transform: 'scale(1.14,.84)', offset: 0.82 }, { transform: 'none' }], { duration: 680, easing: 'cubic-bezier(.2,.7,.4,1)' }); }
    else star.animate([{ transform: 'translateY(-70px)' }, { transform: 'scale(1.14,.84)', offset: 0.7 }, { transform: 'none' }], { duration: 480, easing: 'ease-in' });
    Pit?.away(slug, true);
  },
  close(slug, box) {
    const sheet = one('.show', box), a = CALM.matches ? null : sheet?.animate([{ transform: 'none' }, { transform: 'translateY(100vh)' }], { duration: 230, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => Pit?.away(slug, false), a ? 200 : 0); return a?.finished;
  },
});
all('main > .star, main > article .star').forEach((s) => portrait(s, true));
all('.pals .mini').forEach((m) => portrait(m));
all('.ground article').forEach((a) => Sheet.clips(a));
