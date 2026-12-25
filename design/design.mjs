// Playground: every project is a creature in a pit. See SITE.md for what a design must provide.
import { h, raw } from '../shared/html.mjs';
import * as ui from '../shared/html.mjs';

export const meta = { color: '#2bc9b7', preload: ['bagel.woff2', 'gabarito.woff2'] };

// A creature's colour comes from what people do with the project. New verbs take the next spare colour.
const COLORS = { listen: '#ff86bb', watch: '#76acff', talk: '#ffd23f', make: '#ffa53d', track: '#b9e55f', shop: '#c6abff', visit: '#fff0d2', play: '#ff6f61', learn: '#a9f3d3', organize: '#e8cb9f', travel: '#aae4ff', cook: '#ffb9a3' };
const SPARE = ['#aae4ff', '#e8cb9f', '#ffb9a3', '#a9f3d3', '#ff6f61', '#d9d3ff', '#f4f08a'];
const color = (verb) => COLORS[verb] ?? SPARE[[...verb].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % SPARE.length];
const creature = (p) => raw(h`data-slug="${p.slug}" data-kind="${p.kind}" data-verb="${p.verb}" data-color="${color(p.verb)}"${p.best ? raw(' data-best') : ''}`);

// The personal mark: a creature made from an L.
const mark = (cls = '') => raw(`<svg class="mark ${cls}" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#14213d" stroke-linejoin="round" stroke-linecap="round"><path d="M19 49v7M43 49v7" stroke-width="6" fill="none"/><path d="M10 13q0-6 6-6h10q6 0 6 6v18h16q7 0 7 7v5q0 7-7 7H17q-7 0-7-7Z" fill="#ffd23f" stroke-width="4"/><path d="M39 42q4 3 8 0" stroke-width="3" fill="none"/></g><g fill="#fff" stroke="#14213d" stroke-width="2.5"><circle cx="17" cy="20" r="6.5"/><circle cx="29" cy="20" r="5.5"/></g><circle cx="19" cy="18.500" r="2.900" fill="#14213d"/><circle cx="30.500" cy="18.500" r="2.500" fill="#14213d"/></svg>`);

// The painted court. One drawing for tall screens and one for wide ones.
const court = raw(`<svg class="art tall" viewBox="0 0 390 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="rotate(-13 195 600)"><circle cx="215" cy="690" r="392" fill="#25b9a8"/><circle cx="215" cy="700" r="300" fill="#ff7a5e" stroke="#fff" stroke-width="6"/><path d="M130 800V540h150v260" fill="#ff9a7d" stroke="#fff" stroke-width="6"/><path d="M130 540a75 75 0 0 1 150 0" fill="#ffd23f" stroke="#fff" stroke-width="6"/><path d="M130 540a75 75 0 0 0 150 0" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="17 15"/></g></svg><svg class="art wide" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="rotate(-7 720 760)"><circle cx="800" cy="900" r="800" fill="#25b9a8"/><circle cx="800" cy="900" r="610" fill="#ff7a5e" stroke="#fff" stroke-width="9"/><path d="M620 1100V560h360v540" fill="#ff9a7d" stroke="#fff" stroke-width="9"/><path d="M620 560a180 180 0 0 1 360 0" fill="#ffd23f" stroke="#fff" stroke-width="9"/><path d="M620 560a180 180 0 0 0 360 0" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="40 34"/></g></svg>`);

const roleLine = (me) => `${me.role.replace(/ (.)/, (m) => m.toLowerCase())} in ${me.location.split(',')[0]}`;
// Verbs in the order the projects introduce them, so the best ones come first.
const order = (verbs, projects) => [...verbs].sort((a, b) => projects.findIndex((p) => p.verb === a.id) - projects.findIndex((p) => p.verb === b.id));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const row = (p) => h`<li><a href="${p.url}" data-p="${p.slug}" ${creature(p)} data-tools="${p.with.join('|')}" style="--c:${color(p.verb)}"><canvas class="mini" aria-hidden="true"></canvas><span class="who">${p.name}</span> <span class="what">${p.line}</span></a></li>`;

const chip = (group, x, face) => h`<button type="button" data-f="${group}" data-x="${x.id}" aria-pressed="false"${face ? h` style="--c:${color(x.id)}"` : ''}>${face ? raw('<i class="face"></i>') : ''}${x.id}<b>${x.count}</b></button>`;

export const home = ({ me, projects, verbs, kinds, tools }) => ({
  title: `${me.name}, ${me.role.toLowerCase()} in ${me.location.split(',')[0]}`,
  description: `Welcome to my playground. ${plural(projects.length, 'thing')} I made, all alive. ${me.bio[0]}`,
  body: h`<a class="skip" href="#about">Skip the playground</a>
<main>
<section class="court" id="work" aria-labelledby="hello">
  ${court}
  <canvas id="pit" aria-hidden="true"></canvas>
  <header class="top">
    <h1 id="hello">${me.name}</h1>
    <p>${roleLine(me).replace(/^./, (c) => c.toUpperCase())}. Welcome to my playground!</p>
    <nav aria-label="Main"><a class="btn dark" href="/resume/">Resume</a><a class="btn sun" href="mailto:${me.email}">Email me</a><a class="btn" href="#about">About</a></nav>
  </header>
  <div class="stage">
    <h2 class="sr">Things I made</h2>
    <p class="status"><span id="status" role="status">${plural(projects.length, 'thing')} I made, all out to play.</span> <button type="button" id="all" class="btn sun" hidden>Everyone back in</button></p>
    <ol class="lineup">${projects.map(row)}</ol>
  </div>
  <div class="tray">
    <p id="who">Who wants to</p><div class="calls" role="group" aria-labelledby="who">${order(verbs, projects).map((v) => chip('verb', v, true))}</div>
    <div class="more"><span>Is a</span>${kinds.map((k) => chip('kind', k))}<span>Made with</span>${tools.map((t) => chip('tools', t))}</div>
    <div class="acts"><input id="find" type="search" aria-label="Find one by name" placeholder="Find by name" autocomplete="off" enterkeyhint="search"><button type="button" id="shake">Shake</button><button type="button" id="line" aria-pressed="false">Line up!</button></div>
  </div>
</section>

<section class="about" id="about">
  <figure class="badge">${me.photo && h`<img src="${me.photo.small ?? me.photo.src}" width="480" height="480" loading="lazy" alt="${me.first}, smiling in a snowy park">`}</figure>
  <div><h2>Hi, I’m ${me.first}.</h2>${me.bio.map((t) => h`<p>${t}</p>`)}</div>
</section>

<section class="path">
  <h2>How I hopped here</h2>
  <ol class="hop">${me.path.map((s) => h`<li><strong>${s.place}</strong><span>${s.did}</span></li>`)}<li class="me" aria-hidden="true">${mark()}</li></ol>
</section>

${me.praise.map((q) => h`<section class="praise"><blockquote><p>${q.quote}</p></blockquote><p class="by"><strong>${q.name}</strong><br>${q.role} ${ui.placeholder(q.todo)}</p></section>`)}

<section class="contact" id="contact">
  ${mark('wave')}
  <h2>Come and play</h2>
  <p>Got an idea, a job or a question? Write to me.</p>
  <p><a class="mail" href="mailto:${me.email}">${me.email}</a></p>
  <p class="else"><a href="/resume/">Resume</a>${me.links.map((l) => h`<a href="${l.url}" rel="me noopener">${l.label}</a>`)}</p>
</section>
</main>`,
});

const bar = (me) => h`<header class="bar"><a href="/">${mark()}<span>${me.first}’s playground</span></a><nav aria-label="Main"><a href="/resume/">Resume</a><a href="mailto:${me.email}">Email</a></nav></header>`;

const article = (p) => h`<article data-article class="show ${p.image ? '' : 'solo'}" style="--c:${color(p.verb)}">
  <div class="podium"><canvas class="star" ${creature(p)} aria-hidden="true"></canvas><p class="says">${p.line}</p></div>
  <h1>${p.name}</h1>
  ${ui.media(p, { sizes: '(min-width:800px) 720px, 100vw', eager: true })}
  <div class="words"><p>${p.about}</p>${ui.links(p)}
  <dl><dt>What I am</dt><dd>${p.kind}</dd><dt>What I’m for</dt><dd>people who want to ${p.verb}</dd>${p.place && h`<dt>Where</dt><dd>${p.place}</dd>`}${p.year && h`<dt>Born</dt><dd>${p.year}</dd>`}${p.with.length ? h`<dt>Made with</dt><dd>${p.with.join(', ')}</dd>` : ''}</dl>
  ${p.todo && h`<p class="note">${ui.placeholder(p.todo)} ${p.todo}</p>`}</div>
</article>`;

export const project = (p, { me, projects }) => {
  const same = projects.filter((q) => q.verb === p.verb && q !== p), pals = [...same, ...projects.filter((q) => q !== p && !same.includes(q))].slice(0, 4);
  return {
    cls: 'sub',
    body: h`${bar(me)}<main class="ground">${article(p)}
<section class="pals"><h2>Say hi to the others</h2><ul class="lineup">${pals.map(row)}</ul><p><a class="btn sun" href="/">Back to the playground</a></p></section></main>`,
  };
};

export const resume = ({ me }) => ({
  cls: 'sub',
  body: h`${bar(me)}<main class="sheet-of-paper">
<header><h1>${me.name}</h1><p class="lead">${me.role}, trained as an architect. ${me.location}.</p>
<p class="reach"><a href="mailto:${me.email}">${me.email}</a>${me.links.map((l) => h`<a href="${l.url}" rel="me noopener">${l.label}</a>`)}</p>
<p class="noprint"><a class="btn sun" href="${me.resumeDoc.url}" rel="noopener">Open the resume document</a> ${ui.placeholder(me.resumeDoc.todo)}</p></header>
<section><h2>Work</h2>${me.jobs.map((j) => h`<div class="job"><p class="when">${ui.span(j)}<br>${j.place}</p><div><h3>${j.title}, ${j.url ? h`<a href="${j.url}" rel="noopener">${j.company}</a>` : j.company} ${ui.placeholder(j.todo)}</h3><p>${j.about}</p><ul>${j.did.map((d) => h`<li>${d}</li>`)}</ul></div></div>`)}</section>
<section class="trio"><div><h2>Skills</h2>${Object.entries(me.skills).map(([k, v]) => h`<h3>${k}</h3><p>${v.join(', ')}</p>`)}</div>
<div><h2>Education</h2>${me.education.map((e) => h`<h3>${e.degree}</h3><p><a href="${e.url}" rel="noopener">${e.school}</a>, ${e.place}</p>`)}
<h2>I speak</h2>${me.speaks.map((s) => h`<h3>${s.language}</h3><p>${s.level}</p>`)}</div></section>
</main>`,
});

export const missing = ({ me }) => ({
  cls: 'sub',
  body: h`${bar(me)}<main class="ground lost"><canvas class="star" data-slug="lost-9" data-kind="lost" data-verb="lost" data-color="#aae4ff" aria-hidden="true"></canvas><h1>Nobody’s here</h1><p>This page wandered off. Everyone else is at the playground.</p><p><a class="btn sun" href="/">Back to the playground</a></p></main>`,
});
