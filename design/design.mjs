// "Luke ist": luke.ist is German for "Luke is". The site is one sentence you finish, set in elastic type.
//   design.mjs   the pages          fit.mjs      stretches words to fill a box
//   style.css    the look           widths.mjs   letter widths the fitting needs
//   app.js       reels and wall     icon.svg     the L with the long foot
import { h, raw, placeholder, media, span } from '../shared/html.mjs';
import { makeFit } from './fit.mjs';
import { widths, kern } from './widths.mjs';

const fit = makeFit(widths, kern);
export const meta = { color: '#ff4a2e', preload: ['anybody.woff2'] };

// Each verb owns a colour pair (.c0 to .c14 in style.css). A new verb takes the next free one.
const OWN = { listen: 2, watch: 8, talk: 1, make: 0, track: 4, shop: 3, visit: 7, play: 6, learn: 5, organize: 9 };
const colours = (verbs) => { let next = 10; return Object.fromEntries(verbs.map((v) => [v.id, OWN[v.id] ?? (next < 15 ? next++ : (next++ * 7) % 15)])); };
const first = (p) => [p.verb].flat()[0];

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const an = (s) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
const plural = (s) => (/(s|x|ch|sh)$/.test(s) ? s + 'es' : /[^aeiou]y$/.test(s) ? s.slice(0, -1) + 'ies' : s + 's');
const and = (a) => a.reduce((out, x, i) => [...out, i ? (i === a.length - 1 ? ' and ' : ', ') : '', x], []);

// Words stretched to fill a box. The two numbers are height divided by width, for phones and for wide screens.
const lines = (b, W) => b.lines.map((l) => h`<span class="l" style="--s:${(l.size / W * 100).toFixed(2)};--w:${l.w};--m:${l.m}">${l.t}</span> `);
const big = (text, phone, wide = phone, { caps = true } = {}) => h`<span class="fit${caps ? '' : ' asis'}"><span class="fp">${lines(fit.block(text, 100, phone * 100, caps), 100)}</span><span class="fd">${lines(fit.block(text, 100, wide * 100, caps), 100)}</span></span>`;

const top = (me, home = false) => h`<a class="skip" href="#main">Skip to the content</a>
<header class="top c0"><a class="me" href="/"${raw(home ? ' aria-current="page"' : '')}><i class="mark" aria-hidden="true"></i><span>${me.name}</span></a>
<nav aria-label="Main"><a class="wide" href="/#work">Work</a><a class="wide" href="/#about">About</a><a href="/resume/">Resume</a><a href="/#contact">Contact</a></nav><i class="foot" aria-hidden="true"></i></header>`;

const wall = (projects, colour, W = 390, vh = 844, on = '') => {
  const w = fit.wall(projects.map((p) => p.name), W, vh); let alt = false; // neighbours of one colour take turns being a shade darker
  return h`<ul class="wall ${on}${w.dense ? ' dense' : ''}">${w.rows.flat().map(({ i, width, lines: ls }) => { const p = projects[i]; alt = i > 0 && !alt && first(projects[i - 1]) === first(p); return h`<li class="${alt ? 'alt' : ''}" style="flex-basis:${(Math.floor(width / W * 9998) / 100)}%"><a class="row c${colour[first(p)]}" href="${p.url}" data-p="${p.slug}"><span class="name">${lines({ lines: ls }, W)}</span><span class="cap">${cap(p.kind)}. ${p.line}</span></a></li>`; })}</ul>`;
};

// A row of outside links, packed the same way as the wall.
const band = (list, W, H) => fit.wall(list.map((l) => l.label), W, 844, H).rows.flat().map(({ i, width, lines: ls }) => h`<li style="flex-basis:${Math.floor(width / W * 9998) / 100}%"><a class="c${[6, 14, 1, 0][i % 4]}" href="${list[i].url}" ${raw(/^http/.test(list[i].url) ? 'rel="me noopener"' : '')}>${lines({ lines: ls }, W)}</a></li>`);

const reel = (key, lead, any, options) => h`<div class="part"><span class="lead" id="lead-${key}">${lead}</span>
<div class="slot"><div class="reel" data-reel="${key}" tabindex="0" role="spinbutton" aria-labelledby="lead-${key}" aria-valuemin="0" aria-valuemax="${options.length}" aria-valuenow="0" aria-valuetext="${any}"><ul aria-hidden="true"><li data-id="">${any}</li>${options.map((o) => h`<li data-id="${o.id}">${o.label}</li>`)}</ul></div>
<button type="button" class="nudge" data-nudge="-1" tabindex="-1" aria-label="Previous word after “${lead}”"><svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 12L10 0l10 12z" fill="currentColor"/></svg></button><button type="button" class="nudge" data-nudge="1" tabindex="-1" aria-label="Next word after “${lead}”"><svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 0l10 12L20 0z" fill="currentColor"/></svg></button></div></div>`;

export const home = (site) => {
  const { me, projects, verbs, kinds, tools } = site, colour = colours(verbs), city = me.location.split(',')[0];
  const facts = [
    an(me.role.toLowerCase()), `${an(me.before.toLowerCase())} by training`,
    me.jobs.some((j) => j.title === 'Designer') && 'also a designer',
    `in ${city}`, { 2: 'bilingual', 3: 'tri|lingual' }[me.speaks.length], 'out to change the world',
  ].filter(Boolean);
  const opts = (list, label = (x) => x) => list.map((o) => ({ id: o.id, label: label(o.id) }));
  return {
    title: `${me.name}, ${me.role} in ${city}`,
    description: `Luke ist ${facts[0]} in ${city} who trained as ${an(me.before.toLowerCase())}. Apps, shops and buildings, plus a resume and an email address.`,
    data: {
      widths, kern, colour, projects: projects.map((p) => ({ n: p.name, s: p.slug, v: [p.verb].flat(), k: [p.kind].flat(), w: p.with, l: p.line, b: p.best ? 1 : 0, i: p.image?.small || p.image?.src || '' })),
    },
    body: h`${top(me, true)}
<main id="main">
<section class="hero">
<h1><span class="sr">${me.name}, ${me.role}. </span><span class="ist c0">${big('Luke ist', 0.27, 0.125, { caps: false })}</span>
<button class="facts c1" type="button" aria-label="Another word for Luke">${facts.map((f, i) => h`<span class="fact" ${raw(i ? 'hidden' : '')}>${big(f, 0.44, 0.15)}</span>`)}</button></h1>
<div class="intro c3"><p>I’m ${me.name}, ${an(me.role.toLowerCase())} in ${city} who trained as ${an(me.before.toLowerCase())}. <span class="pun">“Luke ist” is German for “Luke is”.</span></p>
<p class="do"><a href="/resume/">Resume</a><a href="mailto:${me.email}">${me.email}</a></p></div>
</section>
<section id="work" aria-label="My work">
<form class="machine js-only" role="search" aria-label="Find a project by finishing a sentence">
<div class="sentence">${reel('verb', 'I want to', 'look around', opts(verbs))}${reel('kind', 'Show me', 'everything', opts(kinds, plural))}${reel('with', 'made with', 'anything', opts(tools))}</div>
<div class="tools"><button type="button" class="lever">Surprise me</button><label class="find"><span class="sr">Or type a name</span><input id="find" type="search" placeholder="or type a name" autocomplete="off" enterkeyhint="search"></label></div>
</form>
<p class="said"><button type="button" class="js-only" aria-label="Change the sentence"></button><span class="count" role="status">${projects.length} things I made. Tap one.</span></p>
<h2 class="sr">Projects</h2>
<div id="wall">${wall(projects, colour)}</div>
</section>
<section id="about">
<h2 class="c5 pad">${big('Who is Luke?', 0.42, 0.13)}</h2>
<div class="who c5">${me.photo && h`<img src="${me.photo.src}" srcset="${me.photo.srcset}" sizes="(min-width:800px) 40vw, 100vw" width="${me.photo.w}" height="${me.photo.h}" alt="Luke smiling in the snow, in a dark coat and scarf" loading="lazy">`}
<div class="words">${me.bio.map((t) => h`<p>${t}</p>`)}<p>I speak ${and(me.speaks.map((s) => s.language))}.</p></div></div>
<h3 class="sr">Where I’ve been</h3>
<ol class="path">${me.path.map((s, i) => h`<li class="c${[4, 0, 3, 8, 7][i % 5]}">${big(s.place, 0.2, 0.42)}<span class="cap">${s.did}</span></li>`)}</ol>
${me.praise.map((q) => h`<figure class="praise c9"><blockquote>“${q.quote}”</blockquote><figcaption>${q.name}, ${q.role} ${placeholder(q.todo)}</figcaption></figure>`)}
</section>
</main>
<footer id="contact" class="c2"><h2>Got an idea that should exist? Write to me.</h2>
<a class="mail" href="mailto:${me.email}" aria-label="${me.email}">${big(me.email.replace('@', '@|'), 0.66, 0.2, { caps: false })}</a>
<div class="outs">${[['fp', 390, 84], ['fd', 1440, 170]].map(([on, W, H]) => h`<ul class="out ${on}">${band([...me.links, { label: 'Resume', url: '/resume/' }], W, H)}</ul>`)}</div></footer>
<script>window.makeFit=${raw(makeFit.toString())}</script>`,
  };
};

export const project = (p, site) => {
  const { me, projects, verbs } = site, colour = colours(verbs), at = projects.indexOf(p), next = projects[(at + 1) % projects.length];
  const word = (key, id, label) => h`<a href="/#work" data-want="${key}" data-id="${id}">${label}</a>`;
  const kind = [p.kind].flat()[0], verb = first(p), tall = p.image ? 0.62 : 1.05;
  return {
    body: h`${top(me)}
<main id="main"><article data-article class="thing c${colour[verb]}${p.image ? '' : ' bare'}">
<p class="addr"><button type="button" data-copy="${me.site}/${p.slug}">${me.site.replace(/^https?:\/\//, '')}/${p.slug}</button></p>
<h1>${big(p.name, tall, p.image ? 0.15 : 0.3)}</h1>
${p.image && h`<div class="shot">${media(p, { sizes: '(min-width:800px) 62vw, 100vw', eager: true })}</div>`}
<div class="story"><p class="line">${p.line} ${placeholder(p.todo)}</p>
${p.about && h`<p>${p.about}</p>`}
<p>For when you want to ${word('verb', verb, verb)}. ${cap(an(kind).split(' ')[0])} ${word('kind', kind, kind)}${p.place && ` in ${p.place}`}${p.year && ` from ${p.year}`}${p.with.length ? h`, made with ${and(p.with.map((t) => word('with', t, t)))}` : ''}.</p>
</div>
${p.links.length ? h`<ul class="go">${p.links.map((l) => h`<li><a href="${l.url}" rel="noopener">${big(l.label, 0.36 / p.links.length + 0.06, 0.22 / p.links.length + 0.02)}</a></li>`)}</ul>` : ''}
</article>
<nav class="more" aria-label="More projects"><a class="c${colour[first(next)]}" href="${next.url}"><span class="cap">Next: ${next.line}</span>${big(next.name, 0.3, 0.1)}</a><a class="all" href="/#work">All ${projects.length} projects</a></nav></main>`,
  };
};

export const resume = ({ me }) => ({
  body: h`${top(me)}
<main id="main" class="cv">
<div class="cvtop c0"><h1>${big(me.name, 0.27, 0.11)}</h1><p>${me.role}. ${me.location}.<br><a href="mailto:${me.email}">${me.email}</a> ${me.links.map((l) => h`<a href="${l.url}">${l.label}</a> `)}</p>
<p class="do noprint"><a href="${me.resumeDoc.url}" rel="noopener">Resume document</a> ${placeholder(me.resumeDoc.todo)}</p></div>
<h2 class="sr">Work</h2>
${me.jobs.map((j, i) => h`<section class="job"><h3 class="c${[2, 1, 3, 4, 5][i % 5]}"><span class="co">${big(j.company, 0.2, 0.3)}</span></h3>
<div><p class="role">${j.title} ${placeholder(j.todo)}</p><p class="when">${span(j)}, ${j.place}</p><p>${j.about}${j.url && h` <a href="${j.url}" rel="noopener">${j.url.replace(/^https?:\/\/|\/$/g, '')}</a>`}</p><ul>${j.did.map((d) => h`<li>${d}</li>`)}</ul></div></section>`)}
<section class="job"><h2 class="c7"><span class="co">${big('Skills', 0.2, 0.3)}</span></h2><dl>${Object.entries(me.skills).map(([k, v]) => h`<div><dt>${k}</dt><dd>${v.join(', ')}</dd></div>`)}</dl></section>
<section class="job"><h2 class="c6"><span class="co">${big('School', 0.2, 0.3)}</span></h2><div>${me.education.map((e) => h`<p class="role">${e.degree}</p><p><a href="${e.url}" rel="noopener">${e.school}</a>, ${e.place}</p>`)}</div></section>
<section class="job"><h2 class="c9"><span class="co">${big('Speaks', 0.2, 0.3)}</span></h2><dl>${me.speaks.map((s) => h`<div><dt>${s.language}</dt><dd>${s.level}</dd></div>`)}</dl></section>
<nav class="more noprint" aria-label="More"><a class="c0" href="/#work">${big('See my work', 0.3, 0.1)}</a></nav></main>`,
});

export const missing = ({ me, projects, verbs }) => {
  const colour = colours(verbs);
  return { body: h`${top(me)}
<main id="main" class="lost"><h1><span class="c0">${big('Luke ist', 0.34, 0.13, { caps: false })}</span><span class="c1">${big('nicht hier', 0.7, 0.2)}</span></h1>
<p class="c3">That’s “Luke is not here” in German, and neither is this page. Try <a href="/">the front page</a>, or one of these.</p>
<div>${wall(projects.slice(0, 4), colour, 390, 844, 'fp')}${wall(projects.slice(0, 4), colour, 1440, 700, 'fd')}</div></main>` };
};
