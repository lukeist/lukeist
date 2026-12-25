// Turns content/ (what you say) + design/ (how it looks) into dist/ (the site).
//   node build.mjs                    the real site
//   node build.mjs --samples 200      a test build with sample projects, into dist-samples/
//   node build.mjs --take 3           a test build with only the first 3 projects
//   node build.mjs --portable         relative links, for previews opened from any folder
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { me } from './content/me.js';
import { projects as list } from './content/projects.js';
import * as design from './design/design.mjs';
import { h, raw } from './shared/html.mjs';

const arg = (name) => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1] ?? true; };
const samples = Number(arg('samples') || 0), take = Number(arg('take') || 0), portable = process.argv.includes('--portable');
const out = path.resolve(arg('out') || (samples ? 'dist-samples' : take ? 'dist-few' : portable ? 'dist-portable' : 'dist'));
const origin = me.site.replace(/\/$/, '');
const stop = (msg) => { console.error('\n  ' + msg + '\n'); process.exit(1); };

// ---------- read and check the content ----------
const RESERVED = ['resume', 'about', 'contact', 'apps', 'designs', 'a', 'images', 'clips', '404', 'index'];
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let input = list;
if (samples) input = [...list, ...(await import('./tools/samples.mjs')).make(samples)];
if (take) input = input.slice(0, take);

const files = async (dir) => existsSync(dir) ? (await readdir(dir)).filter((f) => !f.startsWith('.')) : [];
const pictures = await files('content/images'), clips = await files('content/clips');
const todos = [...(me.todos || [])], seen = new Set();
if (me.resumeDoc?.todo) todos.push(me.resumeDoc.todo);
for (const x of [...me.jobs, ...me.praise]) if (x.todo) todos.push(x.todo);

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { console.warn('  sharp is not installed (npm install): pictures are copied without shrinking.'); }

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'a'), { recursive: true });
await mkdir('.cache', { recursive: true });
const hash = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 8);

const picture = async (file) => {
  const src = await readFile('content/images/' + file), base = path.parse(file).name.replace(/^_/, ''), id = hash(src);
  if (!sharp) { const to = `/images/${base}-${id}${path.extname(file)}`; await put(to, src); return { src: to, srcset: '', w: 800, h: 400 }; }
  const meta = await sharp(src).metadata(), made = [];
  for (const w of [480, 960].filter((w, i) => i === 0 || meta.width > 480)) {
    const width = Math.min(w, meta.width), to = `/images/${base}-${id}-${width}.webp`, cache = `.cache/${base}-${id}-${width}.webp`;
    if (!existsSync(cache)) await sharp(src).resize({ width }).webp({ quality: 74 }).toFile(cache);
    await put(to, await readFile(cache));
    made.push([to, width]);
  }
  const [last, w] = made.at(-1);
  return { src: last, small: made[0][0], srcset: made.map(([u, n]) => `${u} ${n}w`).join(', '), w, h: Math.round(w * meta.height / meta.width) };
};
async function put(url, data) {
  let file = path.join(out, decodeURI(url));
  if (url.endsWith('/')) file = path.join(file, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

const projects = [];
for (const p of input) {
  for (const key of ['name', 'verb', 'kind', 'line']) if (!p[key]) stop(`content/projects.js: "${p.name || 'a project without a name'}" is missing ${key}.`);
  const slug = p.slug || slugify(p.name);
  if (RESERVED.includes(slug)) stop(`content/projects.js: "${p.name}" would live at /${slug}, which the site already uses. Give it another slug.`);
  if (seen.has(slug)) stop(`content/projects.js: two projects share the address /${slug}. Give one a different slug.`);
  seen.add(slug);
  const links = Object.entries(p.links || {}).map(([label, url]) => {
    if (!/^https?:\/\/|^\//.test(url)) stop(`content/projects.js: the "${label}" link of "${p.name}" should start with https://`);
    return { label, url };
  });
  const file = pictures.find((f) => path.parse(f).name === slug), clip = clips.find((f) => path.parse(f).name === slug);
  if (clip) await cp('content/clips/' + clip, path.join(out, 'clips', clip));
  if (p.todo) todos.push(p.todo);
  if (!file && !p.sample) todos.push(`${p.name}: no picture yet (content/images/${slug}.jpg).`);
  projects.push({ about: '', with: [], best: false, ...p, slug, links, url: `/${slug}/`, image: file ? await picture(file) : null, clip: clip ? '/clips/' + clip : null });
}
projects.sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0)); // best first, otherwise your order

const group = (key) => {
  const m = new Map();
  for (const p of projects) for (const v of [p[key]].flat().filter(Boolean)) m.set(v, (m.get(v) || 0) + 1);
  return [...m].map(([id, count]) => ({ id, slug: slugify(id), count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
};
const site = {
  me: { ...me, photo: pictures.includes('_me.jpg') ? await picture('_me.jpg') : null }, projects, todos,
  verbs: group('verb'), kinds: group('kind'), tools: group('with'), places: group('place'),
  best: projects.filter((p) => p.best), portable, samples, h, raw,
};

// ---------- assets: everything the design lists, fingerprinted ----------
const assets = {};
const add = async (name, data) => { const p = path.parse(name), url = `/a/${p.name}.${hash(data)}${p.ext}`; await put(url, data); return (assets[name] = url); };
for (const f of await files('design/fonts')) await add(f, await readFile('design/fonts/' + f));
for (const f of await files('design/art')) await add(f, await readFile('design/art/' + f));
const link = (text) => text.replace(/asset\(([^)]+)\)/g, (_, n) => assets[n] ?? stop(`design asks for "${n}", which is not in design/fonts or design/art.`));
const css = link(await readFile('shared/base.css', 'utf8') + await readFile('design/style.css', 'utf8'))
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n');
await add('site.js', [await readFile('shared/sheet.js', 'utf8'), link(await readFile('design/app.js', 'utf8'))].join('\n'));
const icon = await readFile('design/icon.svg');
await put('/icon.svg', icon);
if (sharp) {
  await put('/apple-touch-icon.png', await sharp(icon, { density: 400 }).resize(180, 180).flatten({ background: design.meta.color }).png().toBuffer());
  const png = await sharp(icon, { density: 200 }).resize(48, 48).png().toBuffer(), head = Buffer.alloc(22); // a .ico is a 22-byte header plus a png
  head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 48; head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
  await put('/favicon.ico', Buffer.concat([head, png]));
}
if (existsSync('design/share.png')) await cp('design/share.png', path.join(out, 'share.png'));

// ---------- pages ----------
const page = async (url, { title, description, body, cls = '', image = '/share.png', index = true, data = null }) => {
  const depth = url.split('/').filter(Boolean).length - (url.endsWith('.html') ? 1 : 0), root = portable ? '../'.repeat(depth) || './' : '/';
  let doc = String(h`<!doctype html>
<html lang="en" data-root="${root}"${raw(portable ? ' data-portable' : '')} class="${cls}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
${raw(index && !samples && !take ? `<link rel="canonical" href="${origin}${url}">` : '<meta name="robots" content="noindex">')}
<meta property="og:type" content="website"><meta property="og:url" content="${origin}${url}"><meta property="og:site_name" content="${me.name}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}${image}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${design.meta.color}">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="alternate icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json">
${raw(design.meta.preload.map((f) => `<link rel="preload" href="${assets[f]}" as="font" type="font/woff2" crossorigin>`).join(''))}
<style>${raw(css)}</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
${raw(link(String(body)))}
${raw(data ? `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : '')}
<script src="${assets['site.js']}" defer></script>
</body>
</html>`);
  if (portable) doc = doc
    .replace(/((?:href|src|poster|data-src)=")\/(?!\/)([^"]*)"/g, (_, a, u) => `${a}${root}${u.replace(/^$|\/$|(^|\/)(?=#)|\/(?=#)/, (m) => (m === '/' ? '/index.html' : m + 'index.html'))}"`)
    .replace(/srcset="([^"]*)"/g, (_, s) => `srcset="${s.replace(/(^|, )\//g, `$1${root}`)}"`)
    .replace(/url\(\/a\//g, `url(${root}a/`);
  await put(url, doc);
};
const person = { '@context': 'https://schema.org', '@type': 'Person', name: me.name, jobTitle: me.role, url: origin, email: 'mailto:' + me.email, sameAs: me.links.map((l) => l.url), address: me.location };
const homeView = design.home(site);
await page('/', { ...homeView, body: homeView.body + `<script type="application/ld+json">${JSON.stringify(person)}</script>` });
for (const p of projects) await page(p.url, { title: `${p.name} by ${me.name}`, description: p.line, image: p.image?.src ?? '/share.png', index: !p.sample, ...design.project(p, site) });
await page('/resume/', { title: `Resume: ${me.name}`, description: `${me.name}, ${me.role} in ${me.location}. Work history, skills and education.`, ...design.resume(site) });
await page('/404.html', { title: 'Page not found', description: 'This page does not exist.', index: false, ...design.missing(site) });

// Addresses from the old site keep working.
const moved = { '/apps/': '/#work', '/designs/': '/#work', '/about/': '/#about', '/contact/': '/#contact' };
for (const [from, to] of Object.entries(moved)) {
  const target = portable ? '../index.html' + to.slice(1) : to;
  await put(from, `<!doctype html><meta charset="utf-8"><title>${me.name}</title><link rel="canonical" href="${origin}/"><meta http-equiv="refresh" content="0;url=${target}"><script>location.replace(${JSON.stringify(target)})</script><a href="${target}">This page moved here</a>`);
}
if (clips.includes('vienna.mp4')) await cp('content/clips/vienna.mp4', path.join(out, 'IntroVid.mp4')); // old address of the home video
if (existsSync('content/files')) await cp('content/files', out, { recursive: true });
await put('/manifest.json', JSON.stringify({ name: me.name, short_name: me.first, start_url: '/', display: 'browser', background_color: design.meta.color, theme_color: design.meta.color, icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }] }));
await put('/robots.txt', samples || take ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nDisallow:\n\nSitemap: ${origin}/sitemap.xml\n`);
await put('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/resume/', ...projects.filter((p) => !p.sample).map((p) => p.url)].map((u) => `<url><loc>${origin}${u}</loc></url>`).join('')}</urlset>`);

console.log(`  ${projects.length} projects -> ${path.relative('.', out) || out}/`);
if (!samples && !take && todos.length) console.log(`\n  Still a placeholder (${todos.length}):\n` + todos.map((t) => '   - ' + t).join('\n') + '\n');
