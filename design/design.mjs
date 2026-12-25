// Skizzenhaus: the portfolio as one hand-drawn house. Floors are verbs, rooms are projects.
import { h, raw } from '../shared/html.mjs';
import * as ui from '../shared/html.mjs';
import { Pen, symbol } from './draw.mjs';
import { roomDrawing, sketchFor, sketchSymbols, SLOT, person, easy } from './things.mjs';
import { floorsOf, homeSketch, house } from './house.mjs';

export const meta = { color: '#F6DF6B', preload: ['skizze-disp.woff2', 'skizze-text.woff2'] };
const cap = (s) => s[0].toUpperCase() + s.slice(1), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------- drawn edges, as repeating masks so they take the ink colour ----------
const tile = (w, hh, p) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}"><style>path{fill:none;stroke:#000;stroke-linecap:round;stroke-width:2.4}.t{stroke-width:.9}</style>${p}</svg>`).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%3A/g, ':').replace(/%22/g, "'")}")`;
const slab = (() => { const p = new Pen('slab'); p.line(0, 2, 240, 2, 'b').line(0, 17, 240, 17, 'b').hatchBox(-14, 3, 268, 13, 5.2); return tile(240, 19, p); })();
const cut = (() => { const p = new Pen('cut'); p.line(1.6, 0, 1.6, 200, 'b').line(12, 0, 12, 200, 'b').hatchBox(2, -10, 10, 220, 5.2); return tile(14, 200, p); })();
const earth = (() => { const p = new Pen('earth'); p.line(0, 2, 300, 2, 'b').hatchBox(-40, 4, 380, 56, 13).hatchBox(-40, 60, 380, 56, 13, 45); return tile(300, 116, p); })();
const start = raw(`<style>:root{--slab:${slab};--cut:${cut};--earth:${earth}}</style><script>try{var l=localStorage.getItem('light');if(l)document.documentElement.dataset.light=l}catch(e){}</script>`);

const mark = raw(`<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true"><path d="M45 29C40 23 34 17 28 11.500C22 17 16 23 11 29C12 38 11.500 46 12 54C26 53 41 54.500 56 53.500" fill="none" stroke="currentColor" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 34L34 33.500L34.500 43L25.500 43Z" fill="var(--red)"/></svg>`);
const light = h`<button class="light" type="button" role="switch" aria-checked="false" aria-label="Night" hidden><span class="plate"><span class="rocker"></span></span></button>`;
const top = (me, back) => h`<div class="top"><a class="mark" href="/" aria-label="${me.name}, home">${mark}${back && h`<span>Back to the house</span>`}</a>${light}</div>`;
const slabline = raw('<div class="slab" aria-hidden="true"></div>');
const ground = (me) => h`<footer class="ground"><p>Skizzenhaus is German for “sketch house”. It’s the name I publish my apps under, so I drew one.</p><p><a href="/resume/">Resume</a> ${ui.mail(me)} ${me.links.map((l) => h`<a href="${l.url}" rel="me noopener">${l.label}</a> `)}</p></footer>`;

// ---------- a project on the wall ----------
const pc = (n, of) => (n / of * 100).toFixed(2) + '%';
const slot = `left:${pc(SLOT.x, 300)};top:${pc(SLOT.y, 240)};width:${pc(SLOT.w, 300)};height:${pc(SLOT.h, 240)}`;
const slugs = (list) => list.map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')).join(' ');
const star = raw('<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path class="r" d="M4 21C7 15 9 9 12 2C14 9 17 15 20 21C15 17 9 13 2 9C9 9.500 15 9 22 8.500C16 12 10 16 4 21"/></svg>');
const room = (p) => h`<li class="room" data-kind="${slugs([p.kind])}" data-with="${slugs(p.with)}"><a href="${p.url}" data-p="${p.slug}">
<span class="words"><strong>${p.best && h`${star}<span class="sr">One of my best: </span>`}${p.name}</strong><span class="line">${p.line}</span></span>
<span class="scene">${p.image ? h`<img style="${slot}" src="${p.image.small ?? p.image.src}" srcset="${p.image.srcset}" sizes="215px" width="${p.image.w}" height="${p.image.h}" alt="" loading="lazy">` : raw(`<svg class="sk" style="${slot}" viewBox="0 0 200 106" aria-hidden="true"><use href="#sk-${sketchFor(p.kind)}"/></svg>`)}${raw(`<svg viewBox="0 0 300 240" aria-hidden="true"><use href="#room-${slugs([p.verb])}"/></svg>`)}</span></a></li>`;
const spare = raw('<li class="spare" aria-hidden="true"><svg viewBox="0 0 300 240" preserveAspectRatio="xMinYMax meet"><use href="#room-spare"/></svg></li>');
const spareRoom = () => { const p = new Pen('spare'); p.line(0, 228, 300, 228, 'b').at(96, 228, 1, (q) => { q.lines([[-22, 0, -8, -150], [20, 0, 8, -150], [30, 0, 10, -148]], 'b'); for (let i = 1; i < 9; i++) q.line(-20 + i * 1.5, -i * 16, 18 - i * 1.3, -i * 16); }).at(154, 228, 1, (q) => q.rect(-13, -20, 26, 20, 'w').line(-15, -20, 15, -20, 'b').curve([[-13, -22], [0, -40], [13, -22]]).curve([[-9, -20], [-7, -9], [-4, -20]], 'R')).at(190, 0, 1, (q) => q.line(0, 0, 0, 40, 'r').ring(0, 50, 7, 9, 'w').lines([[-14, 52, -20, 55], [14, 52, 20, 55], [0, 66, 0, 73]], 't')); return symbol('room-spare', 300, 240, String(p)); };
const defs = (verbs, kinds, extra = '') => raw(`<svg width="0" height="0" class="defs" aria-hidden="true">${verbs.map((v) => symbol('room-' + slugs([v]), 300, 240, roomDrawing(v))).join('')}${sketchSymbols([...new Set(kinds.map(sketchFor))])}${extra}</svg>`);

// ---------- light switches ----------
const flip = (group, x) => h`<li><button class="sw" type="button" aria-pressed="false" data-group="${group}" data-v="${slugs([x.id])}"><span class="plate" aria-hidden="true"><span class="rocker"></span></span><span>${cap(x.id)}</span> <span class="n">${x.count}</span></button></li>`;
const SHOWN = 8;

const attic = (() => { const p = new Pen('attic'); p.poly([[2, 86], [500, 8], [998, 86], [964, 86], [500, 24], [36, 86]], 'f').hatch([[2, 86], [500, 8], [500, 24], [36, 86]], 9, -58).hatch([[500, 8], [998, 86], [964, 86], [500, 24]], 9, 58); return raw(`<svg class="attic" viewBox="0 0 1000 88" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`); })();

export const home = (site) => {
  const { me, projects, kinds, tools } = site, floors = floorsOf(site), pic = house(site), n = projects.length;
  const coat = (() => { const p = new Pen('coat'); p.box(8, 14, 150, 9, 'w', 1).hatchBox(8, 14, 150, 9, 4); for (const x of [32, 82, 132]) p.curve([[x, 22], [x, 32], [x + 7, 33], [x + 8, 27]], 'b'); p.poly([[14, 34], [28, 27], [46, 27], [60, 35], [58, 116], [16, 117]], 'k').curve([[78, 32], [72, 52], [77, 92], [90, 92], [92, 50], [88, 32]], 'R', true).lines([[78, 92, 77, 102], [83, 92, 83, 103], [88, 92, 89, 101]], 'r').curve([[120, 44], [124, 33], [146, 33], [150, 44]], 'k', true).line(112, 45, 158, 45, 'b'); return raw(`<svg class="coat" viewBox="0 0 166 122" aria-hidden="true">${p}</svg>`); })();
  const door = (() => { const p = new Pen('door'); p.box(26, 10, 128, 214, 'f', 2).box(38, 22, 104, 202, 'o', 1).box(52, 38, 76, 58, 'l', 1).line(90, 38, 90, 96).line(52, 66, 128, 66).box(60, 126, 60, 18, 'w', 1).line(66, 133, 114, 133, 'b').rect(50, 158, 80, 50, 'z').ring(132, 118, 5, 5, 'R', 7).line(8, 226, 262, 226, 'b').line(14, 216, 166, 216, 'b').poly([[72, 119], [104, 113], [107, 128], [75, 133]], 'w').line(74, 121, 91, 126).line(103, 115, 91, 126).at(208, 226, 1.5, (q) => person(q, { coat: 'k', scarf: true, wave: true }), true); return raw(`<svg class="door" viewBox="0 0 268 230" aria-hidden="true">${p}</svg>`); })();
  return {
    title: `${me.name}, ${me.role} in ${me.location}`,
    description: `${me.role} in ${me.location}, trained as an architect. Every project is a room in one hand-drawn house. Ride the lift and look around.`,
    body: h`${start}<a class="skip" href="#bells">Skip to the list of projects</a>
<header class="hero" id="top">${top(me)}
<div class="hello"><h1>${me.name}</h1><p>${me.role} in ${me.location}, trained as an architect. So I built my work a house.</p>
<p class="go"><a class="btn solid" href="#work">Go inside</a><a class="btn" href="/resume/">Resume</a><a class="btn" href="mailto:${me.email}">Email me</a></p></div>
<div class="street-view">${raw(pic.svg)}<p class="whisper" hidden></p></div></header>
<main class="house">
${defs(floors.map((f) => f.id), kinds.map((k) => k.id), spareRoom())}
<section class="storeys" aria-labelledby="work-h">
<div class="intro" id="work"><h2 id="work-h">Ride the lift</h2><p>Every floor is something you can do. Every room is something I made.</p></div>
<div class="board-spot"><div class="board" id="board" hidden><h3>Light switches</h3><p>Flip one and every room that doesn’t match goes dark.</p>
<h4 id="g-kind">What it is</h4><ul class="switches" aria-labelledby="g-kind">${kinds.map((k) => flip('kind', k))}</ul>
<h4 id="g-with">What I used</h4><ul class="switches" aria-labelledby="g-with" id="tools">${tools.map((t) => flip('with', t))}</ul>
${tools.length > SHOWN + 2 && h`<button class="btn small more" type="button" aria-expanded="false" aria-controls="tools" data-show="${SHOWN}" data-few="4">All ${tools.length} tools</button>`}
<p class="tally"><span class="count" role="status">All ${n} rooms are lit</span><button class="btn small all" type="button" hidden>All lights on</button><button class="btn small ring" type="button">Doorbells</button></p></div></div>
<div class="floors">${attic}${floors.map((f) => h`<section class="floor" id="floor-${f.slug}" data-floor="${f.id}" aria-labelledby="h-${f.slug}"><header><h3 id="h-${f.slug}">${cap(f.id)}</h3><span class="n">${many(f.rooms.length, 'room')}</span><span class="pn"><button type="button" class="prev" aria-label="Previous rooms on this floor">${raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path class="b" d="M19 12.500C14 11.800 9 12.300 5 12M11 5.500C9 7.800 7 9.800 5 12C7.300 14 9 16.300 11.500 18.500"/></svg>')}</button><button type="button" class="next" aria-label="More rooms on this floor">${raw('<svg viewBox="0 0 24 24" aria-hidden="true"><path class="b" d="M5 11.500C10 12.200 15 11.700 19 12M13 5.500C15 7.800 17 9.800 19 12C16.700 14 15 16.300 12.500 18.500"/></svg>')}</button></span></header><ul class="rooms">${f.rooms.map(room)}${spare}</ul>${slabline}</section>`)}</div>
</section>
<section class="hall" id="about" aria-labelledby="about-h">
<div class="who"><div class="portrait">${me.photo && h`<img src="${me.photo.src}" srcset="${me.photo.srcset}" sizes="(min-width:900px) 300px, 60vw" width="${me.photo.w}" height="${me.photo.h}" alt="${me.name}, smiling, in a black coat and scarf dusted with snow" loading="lazy">`}</div>${coat}
<div class="say"><h2 id="about-h">Come in, I’m ${me.first}</h2>${me.bio.map((t) => h`<p>${t}</p>`)}<p>Say hello in ${me.speaks.map((s) => s.language).join(', ').replace(/, ([^,]*)$/, ' or $1')}.</p></div></div>
<h3>How I got here</h3><ol class="route">${me.path.map((s, i) => h`<li>${raw(homeSketch(i))}<strong>${s.place}</strong><span>${s.did}</span></li>`)}</ol>
${me.praise.map((q) => h`<figure class="letter"><blockquote><p>${q.quote}</p></blockquote><figcaption><strong>${q.name}</strong>, ${q.role} ${ui.placeholder(q.todo)}</figcaption></figure>`)}
</section>${slabline}
<section class="entry" id="contact" aria-labelledby="contact-h">
<div class="post"><div><h2 id="contact-h">The letterbox is open</h2><p>Have an idea, a job, or a question? Write to me.</p><p class="big">${ui.mail(me)}</p><p class="go">${me.links.map((l) => h`<a class="btn" href="${l.url}" rel="me noopener">${l.label}</a>`)}<a class="btn" href="/resume/">Resume</a></p></div>${door}</div>
<div class="bell-spot" id="bells"><div class="bells"><h2>Doorbells</h2><p class="find" hidden><label for="find">Find a project by name, tool or floor</label><input id="find" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></p><p class="none" role="status" hidden></p>
<ul>${floors.flatMap((f) => f.rooms).map((p) => h`<li data-s="${[p.name, p.verb, p.kind, p.line, ...p.with, p.place, p.year].filter(Boolean).join(' ').toLowerCase()}"><a href="${p.url}" data-p="${p.slug}"><i></i><span>${p.name}<small>${p.verb}, ${p.kind}</small></span></a></li>`)}</ul></div></div>
</section>
<nav class="lift" aria-label="Floors"><a href="#top">roof</a>${floors.map((f) => h`<a href="#floor-${f.slug}"${raw(f.id.length > 7 ? ` style="--k:${(7 / f.id.length).toFixed(2)}"` : '')}>${f.id}</a>`)}<a href="#about">hall</a><a href="#contact">door</a><div class="car" aria-hidden="true" hidden><b></b></div></nav>
<div class="bar" hidden><span class="count2">All ${n} rooms are lit</span><button class="btn small flick" type="button" aria-expanded="false" aria-controls="board">Switches</button><button class="btn small ring" type="button">Doorbells</button></div>
</main>${ground(me)}`,
  };
};

// ---------- inside one room ----------
export const project = (p, site) => {
  const floor = floorsOf(site).find((f) => f.id === p.verb).rooms, i = floor.indexOf(p), next = floor[(i + 1) % floor.length], prev = floor[(i - 1 + floor.length) % floor.length];
  const facts = [['What it is', cap(p.kind)], p.place && ['Where', p.place], p.year && ['When', p.year], p.with.length && ['Made with', p.with.join(', ')]].filter(Boolean);
  return {
    title: `${p.name} by ${site.me.name}`,
    body: h`${start}<header class="hero slim">${top(site.me, true)}</header><main class="alone">${defs([p.verb], [p.kind])}
<article data-article class="inroom"><div class="onwall"><h1>${p.name}</h1><p class="line">${p.line} ${ui.placeholder(p.todo)}</p>
<div class="hang">${p.image ? ui.media(p, { sizes: '(min-width:1000px) 640px, 92vw', eager: true }) : raw(`<svg class="sk" viewBox="0 0 200 106" role="img" aria-label="Sketch, no picture yet"><use href="#sk-${sketchFor(p.kind)}"/></svg>`)}</div>
<svg class="under" viewBox="0 125 300 104" aria-hidden="true">${raw(`<use href="#room-${slugs([p.verb])}" width="300" height="240"/>`)}</svg></div>${slabline}
<div class="notes"><div><p>${p.about}</p>${ui.links(p)}</div><dl>${facts.map(([k, v]) => h`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></div>
${floor.length > 1 && h`<nav class="doors" aria-label="Same floor"><p>Next door on the ${p.verb} floor</p><a href="${next.url}" data-p="${next.slug}">${next.name}</a>${prev !== next && h`<a href="${prev.url}" data-p="${prev.slug}">${prev.name}</a>`}</nav>`}
</article></main>${ground(site.me)}`,
  };
};

// ---------- the resume, as a drawing sheet ----------
export const resume = ({ me }) => ({
  body: h`${start}<header class="hero slim noprint">${top(me, true)}</header><main class="plan">
<header class="block"><div><h1>${me.name}</h1><p>${me.role}, ${me.location}</p></div><p class="reach">${ui.mail(me)}${me.links.map((l) => h`<a href="${l.url}" rel="me noopener">${l.label}</a>`)}</p>
<p class="noprint"><a class="btn solid" href="${me.resumeDoc.url}" rel="noopener">Open the document</a> ${ui.placeholder(me.resumeDoc.todo)}</p></header>
<section><h2>Work</h2>${me.jobs.map((j) => h`<article class="job"><p class="when">${ui.span(j)}</p><div><h3>${j.title}, ${j.url ? h`<a href="${j.url}" rel="noopener">${j.company}</a>` : j.company} ${ui.placeholder(j.todo)}</h3><p>${j.place}. ${j.about}</p><ul>${j.did.map((d) => h`<li>${d}</li>`)}</ul></div></article>`)}</section>
<section class="side"><div><h2>Skills</h2><dl>${Object.entries(me.skills).map(([k, v]) => h`<div><dt>${k}</dt><dd>${v.join(', ')}</dd></div>`)}</dl></div>
<div><h2>Education</h2>${me.education.map((e) => h`<p><strong>${e.degree}</strong><br><a href="${e.url}" rel="noopener">${e.school}</a>, ${e.place}</p>`)}<h2>I speak</h2><dl>${me.speaks.map((s) => h`<div><dt>${s.language}</dt><dd>${s.level}</dd></div>`)}</dl></div></section></main>${h`<div class="noprint">${ground(me)}</div>`}`,
});

export const missing = ({ me }) => {
  const p = new Pen('missing'); p.lines([[60, 40, 60, 210], [260, 40, 260, 210]], 't').curve([[60, 40], [110, 37], [160, 41], [210, 38], [260, 40]], 't').hatchBox(20, 210, 280, 14, 6).line(10, 210, 312, 210, 'b').line(10, 225, 312, 225, 'b').at(118, 210, 1, (q) => { q.lines([[-20, 0, -8, -150], [20, 0, 8, -150]], 'b'); for (let i = 1; i < 9; i++) q.line(-19 + i * 1.4, -i * 16, 18 - i * 1.3, -i * 16); }).at(206, 210, 1.25, (q) => person(q, { coat: 'k', scarf: true, wave: true })).at(160, 210, 0.9, (q) => easy.cat(q)).line(60, 28, 260, 28, 'r').line(60, 22, 60, 34, 'r').line(260, 22, 260, 34, 'r');
  return { body: h`${start}<header class="hero slim">${top(me, true)}</header><main class="lost"><h1>I never built this room</h1><p>The address is wrong, or the room moved. The house is still there.</p>${raw(`<svg viewBox="0 0 320 232" aria-hidden="true">${p}</svg>`)}<p class="go"><a class="btn solid" href="/">Back to the house</a><a class="btn" href="/#bells">Doorbells</a></p></main>${ground(me)}` };
};
