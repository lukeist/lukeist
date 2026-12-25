// A deliberately bare design, only here to prove the content works. Each concept replaces this whole folder.
//
// What a design must provide:
//   meta              { color, preload: [font files] }
//   home(site)        { title, description, body, data }   with sections #work, #about, #contact
//   project(p, site)  { body }                             with one <article data-article>
//   resume(site)      { body }
//   missing(site)     { body }                             the 404 page
//   style.css, app.js, icon.svg, share.png, fonts/, art/
// A link to a project is <a href="/slug/" data-p="slug">: shared/sheet.js opens it in place.
import { h } from '../shared/html.mjs';
import * as ui from '../shared/html.mjs';

export const meta = { color: '#ffffff', preload: [] };
const link = (p) => h`<li><a href="${p.url}" data-p="${p.slug}">${p.name}</a> ${p.line} (${p.verb}, ${p.kind})</li>`;

export const home = ({ me, projects }) => ({
  title: `${me.name}, ${me.role}`, description: me.bio[0],
  body: h`<main><h1>${me.name}</h1><p>${me.role}, ${me.location}. <a href="/resume/">Resume</a> ${ui.mail(me)}</p>
<section id="work"><h2>Projects</h2><ul>${projects.map(link)}</ul></section>
<section id="about"><h2>About</h2>${me.bio.map((t) => h`<p>${t}</p>`)}</section>
<section id="contact"><h2>Contact</h2>${ui.mail(me)} ${me.links.map((l) => h`<a href="${l.url}">${l.label}</a> `)}</section></main>`,
});
export const project = (p) => ({
  body: h`<main><article data-article><h1>${p.name}</h1><p>${p.line} ${ui.placeholder(p.todo)}</p>${ui.media(p)}<p>${p.about}</p><p>${p.with.join(', ')}</p>${ui.links(p)}</article><p><a href="/">All projects</a></p></main>`,
});
export const resume = ({ me }) => ({
  body: h`<main><h1>${me.name}</h1>${me.jobs.map((j) => h`<section><h2>${j.title}, ${j.company}</h2><p>${ui.span(j)}, ${j.place}</p><ul>${j.did.map((d) => h`<li>${d}</li>`)}</ul></section>`)}<p><a href="/">Home</a></p></main>`,
});
export const missing = () => ({ body: h`<main><h1>Nothing here</h1><p><a href="/">Go home</a></p></main>` });
