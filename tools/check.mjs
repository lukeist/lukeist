// Checks dist/: every internal link and #anchor lands somewhere, nothing private or fake got in.
// Add --web to also request every outside link.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
const dir = 'dist', bad = [], outside = new Map(), pages = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = path.join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && pages.push(p); });
walk(dir);
const html = new Map(pages.map((p) => [p, readFileSync(p, 'utf8')]));
const find = (u) => { const p = path.join(dir, decodeURI(u)); return existsSync(p) && statSync(p).isDirectory() ? path.join(p, 'index.html') : p; };
let inside = 0;
for (const [p, t] of html) {
  for (const [, attr, u] of t.matchAll(/\s(href|src|poster|data-src)="([^"]+)"/g)) {
    if (/^https?:/.test(u)) { if (!u.startsWith('https://luke.ist')) outside.set(u.replaceAll('&amp;', '&'), p); continue; }
    if (/^(mailto|data):/.test(u)) continue;
    inside++;
    const [file, anchor] = u.split('#'), target = file ? find(file) : p;
    if (!existsSync(target)) bad.push(`${p}: ${attr} ${u} goes nowhere`);
    else if (anchor && !new RegExp(`id="${anchor}"`).test(html.get(target) || '')) bad.push(`${p}: ${u} has no matching section`);
  }
  for (const img of t.matchAll(/<img (?![^>]*alt=)[^>]*>/g)) bad.push(`${p}: image without alt text ${img[0].slice(0, 80)}`);
  if (/sample-\d|\+1 ?\(?\d{3}|\+49/i.test(t)) bad.push(`${p}: contains sample data or a phone number`);
}
for (const old of ['/apps/', '/designs/', '/about/', '/resume/', '/contact/', '/favicon.ico', '/robots.txt', '/manifest.json', '/IntroVid.mp4', '/sitemap.xml', '/404.html', '/share.png']) if (!existsSync(find(old))) bad.push(`old address ${old} is gone`);
console.log(`  ${pages.length} pages, ${inside} internal links, ${outside.size} outside links`);
if (process.argv.includes('--web')) await Promise.all([...outside].map(async ([u, p]) => {
  try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 link check' } }); console.log(`  ${r.status} ${u}`); if (r.status === 404 || r.status >= 500) bad.push(`${u} answered ${r.status} (${p})`); }
  catch (e) { console.log(`  ??? ${u} (${e.cause?.code || e.cause?.message || e.message})`); }
}));
if (bad.length) { console.error('\n  Problems:\n' + bad.map((b) => '   - ' + b).join('\n')); process.exit(1); }
console.log('  All good.');
