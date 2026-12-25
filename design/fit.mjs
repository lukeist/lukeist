// The elastic type. Given a word and a box, finds the size and the width-axis setting that fill the box exactly.
// Runs in the build (so the page arrives finished) and again in the browser (its source is sent along).
export function makeFit(widths, kern) {
  const LEAD = 0.81; // height of a line of capitals, in ems
  // width of the ink in ems, without the empty space before the first and after the last letter
  const at = (c, part, w) => { const t = widths[c] || widths.n, k = part * 3 + (w < 100 ? 0 : 1); return t[k] + (t[k + 1] - t[k]) * (w < 100 ? w - 50 : w - 100) / 50; };
  const pair = (two, w) => { const t = kern[two], k = w < 100 ? 0 : 1; return t ? t[k] + (t[k + 1] - t[k]) * (w < 100 ? w - 50 : w - 100) / 50 : 0; };
  const em = (text, w) => { let sum = 0; for (let i = 0; i < text.length; i++) sum += at(text[i], 0, w) + (i ? pair(text[i - 1] + text[i], w) : 0); return (sum - at(text[0], 1, w) - at(text.at(-1), 2, w)) / 1000; };
  const nudge = (text, w) => -Math.round(at(text[0], 1, w)) / 1000;
  const solve = (f, goal, lo, hi) => { for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; f(m) < goal ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
  const axis = (text, ems) => Math.round(solve((w) => em(text, w), ems, 50, 150) * 10) / 10;
  // every way to break the words into lines
  const breaks = (words) => {
    if (words.length > 7) words = [...words.slice(0, 6), words.slice(6).join(' ')];
    return Array.from({ length: 1 << (words.length - 1) }, (_, bits) => words.reduce((out, word, i) => { i && bits >> (i - 1) & 1 ? out.push(word) : (out[out.length - 1] = out.at(-1) ? out.at(-1) + ' ' + word : word); return out; }, ['']));
  };
  // text -> lines that fill W by H as closely as the letters allow. "|" is a place where a word may break.
  const block = (text, W, H, caps = true) => {
    const up = (s) => (caps ? s.toUpperCase() : s), parts = text.includes('|') ? [[text.replace('|', '')], text.split('|')] : breaks(text.split(' '));
    let best = null;
    for (const lines of parts) {
      const min = lines.map((l) => W / em(up(l), 150)), max = lines.map((l) => W / em(up(l), 54)), sum = (a) => a.reduce((x, y) => x + y, 0) * LEAD;
      const h = Math.min(Math.max(H, sum(min)), sum(max)), t = (h - sum(min)) / (sum(max) - sum(min) || 1);
      const sizes = min.map((m, i) => m + (max[i] - m) * t), uneven = Math.log2(Math.max(...sizes) / Math.min(...sizes));
      const cost = Math.abs(h - H) / H + Math.abs(t - 0.45) * 0.25 + Math.max(0, uneven - 1.1) * 0.35;
      if (!best || cost < best.cost) best = { cost, h, lines: lines.map((l, i) => { const size = min[i] + (max[i] - min[i]) * t, w = axis(up(l), W / size); return { t: l, size, w, m: nudge(up(l), w) }; }) };
    }
    return best;
  };
  // items -> rows of coloured cells, each row exactly W wide. The fewer the items, the bigger the words.
  const wall = (items, W, vh, fixed) => {
    const n = items.length, wide = W >= 800, dense = n > (wide ? 60 : 40), pad = dense ? 10 : Math.min(28, Math.max(12, W * 0.016)); // the page's own margin
    const H = fixed || (dense ? (wide ? 52 : 46) : Math.max(56, Math.min(vh * (wide ? 0.72 : 0.7), (vh * (wide ? 0.72 : 0.84) / n) * (1 + n / (wide ? 9 : 14)))));
    const size = dense ? H * 0.68 : H / LEAD, tight = dense ? 62 : 66, rows = [];
    const need = (row, w, s) => row.reduce((x, i) => x + em(items[i].toUpperCase(), w) * s + pad * 2, 0);
    let row = [];
    const flush = () => {
      if (!row.length) return;
      if (row.length === 1 && !dense) {
        const b = block(items[row[0]], W - pad * 2, H);
        rows.push([{ i: row[0], width: W, lines: b.lines }]);
      } else {
        let s = size; const w = need(row, 150, s) < W ? 150 : solve((x) => need(row, x, s), W, 50, 150);
        if (w === 150) s = Math.min(size * (dense ? 1 : 2.4), solve((x) => need(row, 150, x), W, s, s * 12));
        const used = need(row, w, s);
        rows.push(row.map((i) => { const own = em(items[i].toUpperCase(), w) * s + pad * 2; return { i, width: own * W / used, lines: [{ t: items[i], size: s, w: Math.round(w * 10) / 10, m: nudge(items[i].toUpperCase(), w) }] }; }));
      }
      row = [];
    };
    items.forEach((_, i) => { if (row.length && need([...row, i], tight, size) > W) flush(); row.push(i); });
    flush();
    return { rows, dense, pad, H };
  };
  return { em, axis, block, wall, LEAD };
}
