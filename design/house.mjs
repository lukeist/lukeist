// The house seen from the street: one window per project, one row (or more) per verb.
import { Pen, random } from './draw.mjs';
import { person, tree, bush, easy } from './things.mjs';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Street-level things sit low, open-air things sit on top, everything else in between.
const ORDER = ['visit', 'travel', 'watch', 'make', 'track', 'learn', 'play', 'organize', 'listen', 'talk', 'cook', 'shop'];
export const floorsOf = ({ verbs, projects }) => verbs.map((v) => ({ ...v, rooms: projects.filter((p) => p.verb === v.id) }))
  .sort((a, b) => { const i = (v) => ORDER.includes(v.id) ? ORDER.indexOf(v.id) : 6.5; return i(a) - i(b) || a.id.localeCompare(b.id); });

const inside = { // what you glimpse through a big window (origin: middle of the sill)
  listen: (p, h) => p.at(-h * 0.35, 0, h / 130, (q) => easy.speaker(q, 100)).at(h * 0.3, -h * 0.4, h / 46, (q) => q.ring(0, 0, 4, 3, 'k', 6).line(3.4, -1, 3.4, -18).curve([[3.4, -18], [9, -14], [9, -8]])),
  watch: (p, h) => p.box(-h * 0.62, -h * 0.82, h * 1.24, h * 0.5, 'w', 0.5).at(-h * 0.26, 0, h / 95, (q) => q.ring(0, -22, 9, 11, 'k').curve([[-19, 2], [-15, -9], [0, -12], [15, -9], [19, 2]], 'k', true)).at(h * 0.3, 0, h / 95, (q) => q.ring(0, -22, 9, 11, 'k').curve([[-19, 2], [-15, -9], [0, -12], [15, -9], [19, 2]], 'k', true)),
  talk: (p, h) => p.at(-h * 0.34, h * 0.4, h / 95, (q) => person(q, { coat: 'w' })).at(h * 0.32, h * 0.4, h / 95, (q) => person(q, { coat: 'k' }), true),
  make: (p, h) => p.at(h * 0.3, 0, h / 60, (q) => q.lines([[-10, 0, -3, -48], [10, 0, 3, -48]], 'i').box(-14, -42, 28, 24, 'w', 0.5).curve([[-9, -26], [-2, -36], [8, -25]], 'r')).at(-h * 0.32, h * 0.36, h / 95, (q) => person(q, { coat: 'k', scarf: true })),
  track: (p, h) => p.box(-h * 0.6, -h * 0.78, h * 1.2, h * 0.56, 'w', 0.5).curve([[-h * 0.52, -h * 0.34], [-h * 0.22, -h * 0.56], [h * 0.06, -h * 0.4], [h * 0.5, -h * 0.68]], 'r').line(-h * 0.7, -2, h * 0.7, -2, 'b'),
  shop: (p, h) => { for (let i = -2; i < 3; i++) p.at(i * h * 0.25, -h * 0.02, h / 62, (q) => q.curve([[-4, 0], [-4.4, -15], [-1.7, -21], [-1.6, -29], [1.6, -29], [1.7, -21], [4.4, -15], [4, 0]], i % 2 ? 'k' : 'w', true, 0.15)); },
  visit: (p, h) => p.at(-h * 0.2, h * 0.3, h / 95, (q) => person(q, { coat: 'k', scarf: true, wave: true })).at(h * 0.42, 0, h / 92, (q) => easy.plant(q, 72)),
};
const curtains = (p, w, h) => { for (const f of [1, -1]) p.at(0, 0, 1, (q) => q.curve([[-w / 2, -h], [-w * 0.2, -h], [-w * 0.3, -h * 0.5], [-w * 0.37, 0], [-w / 2, 0]], 'w', true, 0.3).line(-w * 0.4, -h, -w * 0.42, -2, 't'), f < 0); };
const filler = [(p, w, h) => { curtains(p, w, h); }, (p, w, h) => p.at(-w * 0.1, 0, h / 78, (q) => easy.plant(q, 62)), (p, w, h) => { p.at(0, -h, h / 70, (q) => easy.pendant(q, 26)); curtains(p, w, h); }, (p, w, h) => p.at(w * 0.12, 0, h / 62, (q) => easy.cat(q))];

// Long words shrink until they fit the space beside the house.
const small = (t, size, em, room) => t.length * em * size > room ? ` style="font-size:${(room / t.length / em).toFixed(1)}px"` : '';

export const house = (site) => {
  const floors = floorsOf(site), n = site.projects.length, X = 70, W = 208, D = 26, top = 104;
  // How many windows across, and how tall, so the whole house always fits the screen.
  let best = null;
  const tall = Math.min(330, floors.length * 66 + (floors.length < 5 ? 40 : 0));
  for (let c = 1; c <= 40; c++) {
    const rows = floors.reduce((s, f) => s + Math.ceil(f.rooms.length / c), 0), cw = W / c, ch = tall / rows, off = Math.abs(Math.log(cw / ch / (n < 40 ? 1.55 : 1.05)));
    if (!best || off < best.off) best = { c, rows, cw, ch, off };
  }
  const { c, ch } = best, big = ch > 30, p = new Pen('house' + n), base = top + tall, ground = base + 66, H = ground + 34, right = X + W;
  const wins = [], notes = [], labels = [], marks = new Pen('marks');

  // ---- the street and the sky, drawn far past both edges for wide screens ----
  const street = new Pen('street');
  for (const [x, y, s] of [[-300, 60, 1.2], [18, 38, 0.72], [470, 92, 1.1], [-560, 130, 0.9]]) street.at(x, y, s, (q) => q.curve([[-40, 0], [-34, -14], [-18, -15], [-10, -28], [12, -27], [20, -14], [36, -13], [42, 0]], 'g', false, 1).line(-46, 1, 48, 0, 'i').hatch([[0, -1], [38, -1], [30, -11], [6, -11]], 4));
  street.at(-172, 92, 1, (q) => q.curve([[0, 0], [6, -6], [11, 0], [17, -6], [24, 0]])).at(-140, 74, 0.8, (q) => q.curve([[0, 0], [6, -6], [11, 0], [17, -6], [24, 0]]));
  const far = (x0, list) => { let x = x0; for (const [w, h, roof] of list) { street.poly([[x, ground], [x, ground - h], ...(roof ? [[x + w / 2, ground - h - roof]] : []), [x + w, ground - h], [x + w, ground]], 'g'); street.hatchBox(x + w * 0.62, ground - h, w * 0.38, h, 7); for (let y = ground - h + 12; y < ground - 18; y += 19) for (let i = 0.14; i < 0.55; i += 0.22) street.rect(x + w * i, y, w * 0.12, 8, 't'); x += w + 3; } };
  far(-690, [[74, 96, 22], [56, 142, 0], [86, 78, 30], [60, 118, 18]]); far(372, [[58, 128, 24], [74, 88, 0], [52, 152, 20], [80, 104, 28], [60, 74, 0]]);
  street.at(-318, ground, 0.86, (q) => tree(q, 168, 116)).at(-104, ground, 0.7, (q) => tree(q, 150, 92)).at(30, ground, 0.4, (q) => tree(q, 160, 96)).at(-196, ground, 0.8, (q) => bush(q, 66, 30)).at(352, ground, 0.72, (q) => tree(q, 168, 88)).at(440, ground, 1, (q) => bush(q, 60, 34));
  street.at(-250, ground + 4, 0.62, (q) => person(q, { pose: 'walk', coat: 'w', bag: true })).at(-20, ground + 5, 0.52, (q) => person(q, { pose: 'walk', coat: 'f' })).at(486, ground + 5, 0.62, (q) => person(q, { pose: 'walk', coat: 'k' }), true);
  street.at(-160, ground + 3, 0.62, (q) => { q.ring(-26, -17, 17, 17, 'n').ring(26, -17, 17, 17, 'n').lines([[-26, -17, -10, -42], [-10, -42, 18, -42], [18, -42, 0, -17], [0, -17, -26, -17], [0, -17, -12, -47], [26, -17, 16, -52], [-18, -48, -6, -48]], 'b').curve([[8, -55], [16, -52], [24, -56]], 'b'); });
  street.line(-720, ground, 900, ground, 'b').line(-720, ground + 7, 900, ground + 8, 'i').hatchBox(-720, ground + 9, 1620, 26, 9, -45);

  // ---- walls and roof ----
  const eave = top + 2, apex = 20, side = [[right, eave], [right + D, eave - 10], [right + D, ground - 6], [right, ground]];
  p.poly(side, 'c').hatch(side, 4.2, -58).poly([[X, eave], [right, eave], [right, ground], [X, ground]], 'c');
  p.box(right - 52, 26, 22, 48, 'c', 1.5).box(right - 55, 22, 28, 7, 'c', 1).hatchBox(right - 40, 30, 10, 44, 3).curve([[right - 44, 17], [right - 50, 8], [right - 38, 2], [right - 44, -8], [right - 30, -14]], 'i').curve([[right - 38, 17], [right - 42, 9], [right - 31, 4], [right - 35, -5]], 't');
  const mid = X + W / 2 - 14, roof = [[mid, apex], [mid + D + 6, apex - 5], [right + D + 12, eave - 4], [right + 10, eave + 5]];
  p.poly(roof, 'o'); // the far slope in solid ink
  p.poly([[mid, apex + 5], [right, eave], [X, eave]], 'c').line(mid, apex - 1, X - 13, eave + 9, 'b', 2).line(mid + 1, apex - 1, right + 12, eave + 8, 'b', 2).line(mid - 1, apex + 7, X - 9, eave + 12, 'i').line(X - 13, eave + 9, X - 8, eave + 13, 'b').line(X, eave + 2, right, eave + 2, 'i', 3);
  // attic window: me, waving
  p.ring(mid, eave - 29, 22, 22, 'n', 10);
  const lit = new Pen('lit'); lit.ring(mid, eave - 29, 19, 19, 'l', 10);
  lit.at(mid - 2, eave - 29 + 38, 0.52, (q) => { q.curve([[-13, -47], [-13, -70], [-8, -80], [8, -80], [13, -70], [13, -47]], 'k', true, 0.3).curve([[11, -74], [21, -84], [21, -100]], 'b').ring(0, -92, 6.8, 7.8, 'w').curve([[-7.4, -91], [-7, -99], [0, -102.5], [7, -99], [7.6, -92], [3, -96], [-3, -96]], 'k', true, 0.2).curve([[-9, -83], [0, -86], [9, -83], [8, -78], [0, -77], [-8, -78]], 'R', true, 0.2).poly([[2, -79], [7, -80], [10, -62], [4, -61]], 'R'); });

  // ---- one storey per verb, one window per project ----
  let y = top; const flat = []; const dim = new Pen('dim');
  dim.line(X - 9, top, X - 9, base, 't', 3);
  floors.forEach((f, fi) => {
    const rows = Math.ceil(f.rooms.length / c), h = rows * ch, rnd = random(f.id);
    if (fi) p.line(X, y, right, y, 'i').line(right, y, right + D, y - 7, 't');
    dim.line(X - 13, y + 4, X - 5, y - 4, 'i');
    if (!big && fi % 2) p.hatchBox(X, y + 1, W, 2, 4, -45);
    labels.push(`<a href="#floor-${f.slug}" tabindex="-1"><rect x="0" y="${(y + h / 2 - Math.max(9, h / 2)).toFixed(1)}" width="${X - 6}" height="${Math.max(18, h).toFixed(1)}" fill="transparent"/><text x="${X - 16}" y="${(y + h / 2 + 5).toFixed(1)}" text-anchor="end"${small(f.id, 15, 0.54, X - 18) || (h < 18 ? ' style="font-size:13px"' : '')}>${esc(f.id)}</text></a>`);
    // the ones to see first sit at the right end of their row, next to the red notes
    const first = Math.min(c, f.rooms.length), row0 = f.rooms.slice(0, first), rooms = [...row0.filter((r) => !r.best), ...row0.filter((r) => r.best).reverse(), ...f.rooms.slice(first)];
    rooms.forEach((q, i) => {
      const row = Math.floor(i / c), inRow = row < rows - 1 ? c : f.rooms.length - row * c, cw = rows === 1 ? Math.min(W / inRow, W / c * 1.55) : W / c;
      const x0 = rows === 1 ? X + (W - cw * inRow) / 2 + (big && inRow < c ? (rnd() - 0.5) * 18 : 0) : X, cx = x0 + (i - row * c + 0.5) * cw, wy = y + row * ch;
      const ww = Math.min(cw - Math.max(2.4, cw * 0.24), ch * 2.1), wh = ch * (big ? 0.62 : 0.66), sill = wy + ch * 0.84;
      let art;
      if (big) {
        const w = new Pen('w' + q.slug); w.box(cx - ww / 2, sill - wh, ww, wh, 'l', 0.8);
        w.at(cx, sill, 1, (o) => { const go = i % 2 && filler.length && f.rooms.length > 1 ? filler[(fi + i) % filler.length] : null; if (go) go(o, ww, wh); else (inside[f.id] || ((a, b) => filler[(fi + i) % 4](a, ww, b)))(o, wh * 0.92); });
        const e = new Pen('e' + q.slug); e.box(cx - ww / 2, sill - wh, ww, wh, '', 1.2); if (ww > 44 && i % 2) e.line(cx, sill - wh, cx, sill, 'i');
        e.line(cx - ww / 2 - 4, sill + 1.5, cx + ww / 2 + 4, sill + 1.5, 'b').line(cx - ww / 2 - 2, sill - wh - 3, cx + ww / 2 + 2, sill - wh - 3, 't');
        art = `<clipPath id="c${flat.length}"><rect x="${(cx - ww / 2).toFixed(1)}" y="${(sill - wh).toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}"/></clipPath><g class="lit" clip-path="url(#c${flat.length})">${w}</g>${e}`;
      } else art = `<use class="lit" href="#p${Math.floor(rnd() * 6)}" x="${(cx - ww / 2).toFixed(1)}" y="${(sill - wh).toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}"/>`;
      flat.push([cx, sill - wh / 2, ww, wh, q]);
      wins.push(`<a class="fw" href="${q.url}" data-p="${q.slug}" tabindex="-1" data-n="${esc(q.name)}">${art}</a>`);
    });
    y += h;
  });
  dim.line(X - 13, base + 4, X - 5, base - 4, 'i');

  // ---- ground floor ----
  p.line(X, base, right, base, 'b', 2).line(right, base, right + D, base - 7, 'i').line(X - 4, base + 5, right, base + 5, 'i');
  p.box(X + 14, base + 26, 26, 40, 'o', 0.5).rect(X + 18, base + 31, 18, 11, 'l').line(X + 21, base + 49, X + 32, base + 49, 'r').line(X + 8, ground - 1, X + 48, ground - 1, 'b').box(X + 46, base + 35, 9, 15, 'w', 0.4).lines([[X + 48, base + 39, X + 53, base + 39], [X + 48, base + 42, X + 53, base + 42], [X + 48, base + 45, X + 53, base + 45]], 't');
  lit.box(X + 72, base + 28, 124, 28, 'l', 1).lines([[X + 113, base + 28, X + 113, base + 56], [X + 155, base + 28, X + 155, base + 56]]).line(X + 68, base + 58, X + 200, base + 58, 'b');
  lit.at(X + 92, base + 56, 0.36, (q) => easy.plant(q, 66)).at(X + 134, base + 56, 0.32, (q) => easy.sofa(q, 96)).at(X + 178, base + 56, 0.3, (q) => easy.lamp(q, 84));
  p.at(X + 62, ground + 3, 0.5, (q) => person(q, { coat: 'w', bag: true })).at(right + 46, ground + 5, 0.55, (q) => easy.cat(q));

  // ---- red pencil: my best work, by name ----
  const noteSize = (lines) => small(lines.reduce((a, b) => (b.length > a.length ? b : a)), 16, 0.71, 390 - right - D - 12);
  const spots = flat.filter((f) => f[4].best).slice(0, 3).sort((a, b) => a[1] - b[1]); let last = 90;
  spots.forEach(([cx, cy, ww, wh, q]) => {
    const words = q.name.split(' '), lines = q.name.length > 9 && words.length > 1 ? [words[0], words.slice(1).join(' ')] : [q.name], ty = Math.max(cy, last + 46), rx = Math.max(ww / 2 + 5, 8), ry = Math.max(wh / 2 + 5, 8); last = ty;
    marks.curve(Array.from({ length: 11 }, (_, i) => { const a = -0.4 + i / 10 * 7; return [cx + Math.cos(a) * (rx + i * 0.25), cy + Math.sin(a) * (ry + i * 0.25)]; }), 'r').curve([[cx + rx, cy - 1], [(cx + rx + right + D) / 2, Math.min(cy, ty) - 5], [right + D + 3, ty]], 'r');
    notes.push(`<a class="fn" href="${q.url}" data-p="${q.slug}" tabindex="-1"><rect x="${right + D + 2}" y="${(ty - 21).toFixed(1)}" width="86" height="42" fill="transparent"/>${lines.map((t, i) => `<text x="${right + D + 8}" y="${(ty + 5 + (i - (lines.length - 1) / 2) * 17).toFixed(1)}"${noteSize(lines)}>${esc(t)}</text>`).join('')}</a>`);
  });
  const panes = big ? '' : [0, 1, 2, 3, 4, 5].map((i) => { const q = new Pen('pane' + i, 0.5); q.box(0.8, 0.8, 18.4, 18.4, i === 4 ? 'k' : 'l', 0.4); if (i < 2) q.line(10, 1, 10, 19, 't').line(1, 10, 19, 10, 't'); if (i === 2) q.hatchBox(1, 1, 9, 18, 3); if (i === 3) q.curve([[1, 1], [8, 2], [3, 18], [1, 19]], 'k', true); if (i === 5) q.ring(10, 12, 3, 3.5, 'k', 6).curve([[4, 19], [6, 16], [14, 16], [16, 19]], 'k', true); return `<symbol id="p${i}" viewBox="0 0 20 20" preserveAspectRatio="none">${q}</symbol>`; }).join('');
  return {
    H, svg: `<svg class="facade" viewBox="0 0 390 ${H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${panes}<g class="street">${street}</g><g class="sky">${sky()}</g>${p}<g class="lit">${lit}</g>${dim}<g class="verbs">${labels.join('')}</g><g class="wins">${wins.join('')}</g><g class="reds">${marks}${notes.join('')}</g></svg>`,
  };
};
const sky = () => {
  const s = new Pen('sun'), m = new Pen('moon');
  s.ring(-88, 34, 24, 24, 'l', 10); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s.line(-88 + Math.cos(a) * 32, 34 + Math.sin(a) * 32, -88 + Math.cos(a) * (i % 2 ? 40 : 46), 34 + Math.sin(a) * (i % 2 ? 40 : 46)); }
  m.curve([[334, 28], [346, 38], [350, 54], [342, 70], [328, 76], [336, 62], [338, 46]], 'l', true);
  for (const [x, y] of [[20, 14], [48, 66], [312, 18], [376, 90], [366, 26], [-60, 30], [-150, 60], [-240, 10], [-330, 90], [440, 30], [520, 80], [-420, 40]]) m.lines([[x - 4, y, x + 4, y], [x, y - 4, x, y + 4]], 'i');
  return `<g class="sun">${s}</g><g class="moon">${m}</g>`;
};

// Five small houses for the road from Vietnam to California.
const homes = [
  (p) => { p.box(24, 14, 26, 58, 'w', 1.5).lines([[24, 32, 50, 32], [24, 50, 50, 50]]).rect(29, 19, 16, 9, 'k').rect(29, 37, 16, 9, 'f').line(27, 47, 47, 47, 'b').rect(31, 56, 12, 16, 'k').curve([[20, 14], [36, 6], [54, 13]], 'b').hatchBox(50, 34, 9, 38, 3.5).at(74, 72, 0.5, (q) => { q.curve([[0, 0], [3, -40], [10, -76]], 'b'); for (const a of [-2.7, -2.1, -1.2, -0.5, 0.1]) q.curve([[10, -76], [10 + Math.cos(a) * 16, -82 + Math.sin(a) * 12], [10 + Math.cos(a) * 32, -72 + Math.sin(a) * 14]], 'b'); }); },
  (p) => { p.poly([[4, 50], [24, 12], [40, 38], [56, 16], [84, 56]], 'n').hatch([[24, 12], [40, 38], [34, 50], [28, 40]], 3.5).poly([[22, 72], [22, 48], [66, 48], [66, 72]], 'w').poly([[14, 50], [44, 30], [74, 50]], 'k').rect(29, 55, 9, 8, 'f').rect(50, 55, 9, 8, 'f').rect(40, 58, 8, 14, 'k').line(25, 66, 38, 66, 'r').line(50, 66, 63, 66, 'r'); },
  (p) => { p.poly([[20, 72], [20, 38], [42, 12], [64, 38], [64, 72]], 'w').lines([[20, 38, 64, 38], [20, 55, 64, 55], [42, 14, 42, 38], [31, 38, 20, 55], [53, 38, 64, 55], [31, 25, 53, 25], [42, 38, 42, 55]], 'b').line(42, 9, 16, 41, 'b').line(42, 9, 68, 41, 'b').rect(27, 60, 9, 8, 'f').rect(47, 58, 9, 14, 'k'); },
  (p) => { p.poly([[16, 72], [16, 44], [68, 44], [68, 72]], 'w').poly([[10, 46], [24, 26], [60, 26], [74, 46]], 'f').hatch([[10, 46], [24, 26], [60, 26], [74, 46]], 4, 0).lines([[16, 50, 68, 50], [16, 55, 68, 55], [16, 60, 68, 60]], 't').rect(38, 53, 9, 19, 'k').rect(23, 53, 9, 9, 'f').rect(53, 53, 9, 9, 'f').lines([[8, 72, 8, 50], [76, 72, 76, 50], [4, 50, 16, 46], [80, 50, 68, 46]], 'i').rect(54, 16, 7, 14, 'w'); },
  (p) => { p.box(18, 46, 58, 26, 'w', 1).line(10, 44, 86, 42, 'b').line(10, 47, 86, 45, 'i').rect(24, 51, 26, 21, 'f').lines([[33, 51, 33, 72], [42, 51, 42, 72]]).rect(56, 53, 10, 19, 'k').ring(74, 18, 8, 8, 'R').at(10, 72, 0.62, (q) => { q.curve([[0, 0], [2, -40], [0, -84]], 'b'); for (const a of [-2.8, -2.1, -1.5, -0.9, -0.2]) q.curve([[0, -84], [Math.cos(a) * 14, -90 + Math.sin(a) * 10], [Math.cos(a) * 28, -78 + Math.sin(a) * 12]], 'b'); }); },
];
export const homeSketch = (i) => { const p = new Pen('home' + i); (homes[i] || homes[2])(p); return `<svg viewBox="0 0 90 78" aria-hidden="true">${p.line(0, 72, 90, 72, 'b')}</svg>`; };
