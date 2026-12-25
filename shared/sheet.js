// Opens a project on top of the page you are on, and gives it its real address.
// Links stay ordinary links: without JavaScript, or in a new tab, you get the project's own page.
const ROOT = document.documentElement.dataset.root || '/';
const PORTABLE = 'portable' in document.documentElement.dataset;
const CALM = matchMedia('(prefers-reduced-motion: reduce)');
const Sheet = (() => {
  const cache = new Map();
  let box, body, current = null, opener = null, ours = false, homeURL = location.pathname + location.search, homeTitle = document.title;
  const on = { open: () => {}, close: () => {} };
  const address = (slug) => PORTABLE ? '#' + slug : ROOT + slug + '/';
  const fromAddress = () => {
    const known = (s) => s && document.querySelector(`a[data-p="${CSS.escape(s)}"]`) ? s : null;
    if (PORTABLE) return known(location.hash.slice(1));
    return location.pathname === homeURL ? null : known(location.pathname.split('/').filter(Boolean).pop());
  };
  const load = (slug) => {
    if (!cache.has(slug)) cache.set(slug, fetch(ROOT + slug + (PORTABLE ? '/index.html' : '/')).then((r) => { if (!r.ok) throw r.status; return r.text(); }).then((t) => {
      const doc = new DOMParser().parseFromString(t, 'text/html');
      return { title: doc.title, node: doc.querySelector('[data-article]') };
    }).catch((e) => { cache.delete(slug); throw e; }));
    return cache.get(slug);
  };
  const clips = (root) => root.querySelectorAll('.media video').forEach((v) => {
    const button = v.parentNode.querySelector('.play');
    const play = () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => { v.classList.add('on'); button.hidden = true; }).catch(() => { button.hidden = false; }); };
    button.onclick = play;
    if (CALM.matches || navigator.connection?.saveData) button.hidden = false; else play();
  });
  const show = async (slug, push) => {
    let got;
    try { got = await load(slug); } catch { location.href = ROOT + slug + (PORTABLE ? '/index.html' : '/'); return; }
    const node = document.importNode(got.node, true);
    // links inside the fetched page were written relative to that page
    if (PORTABLE) node.querySelectorAll('[src^="../"],[href^="../"],[data-src^="../"],[srcset]').forEach((el) => ['src', 'href', 'data-src', 'srcset'].forEach((a) => { const v = el.getAttribute(a); if (v) el.setAttribute(a, v.replaceAll('../', './')); }));
    body.replaceChildren(node);
    current = slug;
    document.title = got.title;
    if (push) { history.pushState({ sheet: slug }, '', address(slug)); ours = true; }
    if (!box.open) { box.showModal(); document.documentElement.classList.add('sheet-open'); }
    body.scrollTop = 0; box.scrollTop = 0; box.setAttribute('aria-label', got.title);
    // focus the part that scrolls, so arrow keys work and no link starts out highlighted
    (body.scrollHeight > body.clientHeight + 1 ? body : box).focus({ preventScroll: true });
    clips(body);
    on.open(slug, node, box);
  };
  const hide = () => {
    if (!box.open) return;
    const slug = current; current = null;
    document.title = homeTitle;
    const done = () => { box.close(); body.replaceChildren(); document.documentElement.classList.remove('sheet-open'); opener?.focus?.({ preventScroll: true }); };
    const wait = on.close(slug, box);
    wait?.then && !CALM.matches ? wait.then(done, done) : done();
  };
  const close = () => { if (ours) { ours = false; history.back(); } else { history.replaceState(null, '', PORTABLE ? '#' : homeURL); hide(); } };
  return {
    load, close, address,
    open: (slug, from) => { opener = from || document.activeElement; return show(slug, true); },
    get current() { return current; },
    start(options = {}) {
      Object.assign(on, options);
      box = document.createElement('dialog'); box.className = 'sheet'; box.setAttribute('aria-label', 'Project'); box.tabIndex = -1;
      box.innerHTML = '<div class="sheet-body"></div><button class="sheet-close" type="button" aria-label="Close project"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>';
      body = box.firstChild; body.tabIndex = -1; document.body.append(box);
      box.lastChild.onclick = close;
      box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
      box.addEventListener('click', (e) => { if (e.target === box || e.target === body) close(); });
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-p]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault(); Sheet.open(a.dataset.p, a);
      });
      document.addEventListener('pointerdown', (e) => { const a = e.target.closest?.('a[data-p]'); if (a) load(a.dataset.p).catch(() => {}); }, { passive: true });
      addEventListener('popstate', () => { const s = fromAddress(); if (s) { ours = !!history.state?.sheet; show(s, false); } else { ours = false; hide(); } });
      const first = fromAddress(); if (first) show(first, false);
    },
    clips,
  };
})();
