// h`...` builds HTML and escapes every value put into it. raw() marks a string as already safe.
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Safe(String(s ?? ''));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const show = (v) => v == null || v === false ? '' : Array.isArray(v) ? v.map(show).join('') : v instanceof Safe ? v.s : esc(v);
export const h = (parts, ...values) => new Safe(parts.reduce((out, part, i) => out + show(values[i - 1]) + part));

// Pieces every design can use. Each one is plain markup with class names to style.
export const placeholder = (todo) => todo ? h`<span class="todo" title="${todo}">placeholder</span>` : '';
export const media = (p, { sizes = '100vw', eager = false } = {}) => p.image
  ? h`<div class="media" style="aspect-ratio:${p.image.w}/${p.image.h}"><img src="${p.image.src}" srcset="${p.image.srcset}" sizes="${sizes}" width="${p.image.w}" height="${p.image.h}" alt="Screenshot of ${p.name}" ${raw(eager ? 'fetchpriority="high"' : 'loading="lazy"')}>${p.clip && h`<video data-src="${p.clip}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><button class="play" type="button" hidden>Play clip</button>`}</div>` : '';
export const links = (p) => p.links.length ? h`<p class="links">${p.links.map((l) => h`<a href="${l.url}" rel="noopener">${l.label}</a>`)}</p>` : '';
export const mail = (me, label = me.email) => h`<a href="mailto:${me.email}">${label}</a>`;
export const span = (j) => `${j.from} to ${j.to === 'Present' ? 'now' : j.to}`;
