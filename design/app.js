// Reels, wall and the small elastic moments. Loaded after shared/sheet.js, so Sheet, ROOT and CALM exist.
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = () => CALM.matches;
  const work = $('#work'), store = $('#data') && JSON.parse($('#data').textContent);
  const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---------- opening a project: its stripe grows until it is the page ----------
  let from = null, choose = () => {};
  const inset = (r) => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
  const grow = (box, r, back) => box.animate({ clipPath: back ? ['inset(0px 0px 0px 0px)', inset(r)] : [inset(r), 'inset(0px 0px 0px 0px)'] }, { duration: back ? 260 : 380, easing: 'cubic-bezier(.2,.9,.2,1)', fill: back ? 'forwards' : 'none' });
  Sheet.start({
    open(slug, node, box) {
      box.getAnimations().forEach((a) => a.cancel());
      const a = $(`#wall a[data-p="${CSS.escape(slug)}"]`), r = a?.getBoundingClientRect();
      from = r && r.bottom > 0 && r.top < innerHeight ? a : null;
      if (calm()) return;
      if (from) grow(box, r);
      const name = $('h1', node); name.classList.add('squash'); requestAnimationFrame(() => requestAnimationFrame(() => name.classList.remove('squash')));
    },
    close(slug, box) { return calm() || !from ? null : grow(box, from.getBoundingClientRect(), true).finished; },
  });

  document.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) { const was = copy.textContent; navigator.clipboard?.writeText(copy.dataset.copy).then(() => { copy.textContent = 'Link copied'; setTimeout(() => (copy.textContent = was), 1600); }, () => {}); return; }
    const want = e.target.closest('[data-want]');
    if (!want) return;
    if (!store) { if (!PORTABLE) { e.preventDefault(); location.href = `${ROOT}?${want.dataset.want}=${encodeURIComponent(want.dataset.id)}#work`; } return; }
    e.preventDefault(); from = null; Sheet.close();
    setTimeout(() => { choose({ [want.dataset.want]: want.dataset.id }); work.scrollIntoView(); }, 60);
  });

  if (store) {
    // ---------- "Luke ist ..." goes through the facts once, then rests. Tap for another. ----------
    const box = $('.facts'), facts = $$('.fact'); let at = 0, timer = 0;
    const turn = () => {
      facts[at].hidden = true; at = (at + 1) % facts.length; const f = facts[at]; f.hidden = false;
      if (!calm()) { f.classList.add('squash'); f.offsetWidth; f.classList.remove('squash'); }
      box.className = 'facts c' + [1, 7, 4, 6, 5, 9][at % 6];
    };
    box.onclick = () => { clearInterval(timer); turn(); };
    if (!calm()) setTimeout(() => { if (at) return; timer = setInterval(() => { if (document.hidden || scrollY > innerHeight) return; turn(); if (!at) clearInterval(timer); }, 2300); }, 1500);

    // ---------- the sentence ----------
    const fit = makeFit(store.widths, store.kern), all = store.projects, wallBox = $('#wall'), find = $('#find'), count = $('.count'), said = $('.said button');
    all.forEach((p) => { p.f = plain([p.n, p.l, ...p.v, ...p.k, ...p.w].join(' ')); });
    const field = { verb: 'v', kind: 'k', with: 'w' }, state = { verb: '', kind: '', with: '' };
    let only = null, touched = false;
    const match = (want) => all.filter((p) => Object.keys(field).every((k) => !want[k] || p[field[k]].includes(want[k])));

    const reels = $$('.reel').map((el) => {
      const key = el.dataset.reel, items = $$('li', el).map((li) => { const label = li.textContent; li.innerHTML = `<b>${esc(label)}</b><small></small>`; return { li, id: li.dataset.id, label, size: $('small', li) }; });
      return { key, el, items, at: 0, step: 0 };
    });
    const measure = () => reels.map((r) => [r, r.el.clientWidth - 58, r.el.clientHeight > 100 ? 42 : 34, r.items[0].li.offsetHeight]).forEach(([r, room, base, step]) => {
      r.step = step;
      r.items.forEach((o) => { const size = Math.min(base, room / fit.em(o.label, 52)); o.li.style.fontSize = size.toFixed(1) + 'px'; o.li.style.setProperty('--w', fit.axis(o.label, room / size)); });
      if (r.at) r.el.scrollTop = r.at * r.step;
      light(r, r.at);
    });
    const light = (r, i) => { if (r.lit === i) return; r.items[r.lit]?.li.classList.remove('on'); r.items[i].li.classList.add('on'); r.lit = i; if (r.key === 'verb') tint(r.items[i].id); };
    const tint = (verb) => { work.className = verb ? 'c' + store.colour[verb] : ''; };
    const roll = (r, i, soft = true) => { r.at = i; if (r.el.scrollTop !== i * r.step) r.el.scrollTo({ top: i * r.step, behavior: soft && !calm() ? 'smooth' : 'instant' }); if (!soft || calm()) light(r, i); };

    // The word you chose last always wins: if nothing fits, the other reels let go one by one.
    const settle = (key, soft = true) => {
      if (key && !match(state).length) {
        const others = Object.keys(field).filter((k) => k !== key && state[k]).reverse();
        const free = others.find((k) => match({ ...state, [k]: '' }).length);
        for (const k of free ? [free] : others) state[k] = '';
      }
      reels.forEach((r) => {
        const i = Math.max(0, r.items.findIndex((o) => o.id === state[r.key]));
        if (i !== r.at || r.key !== key) roll(r, i, soft);
        r.items.forEach((o) => { const n = match({ ...state, [r.key]: o.id }).length; o.n = n; o.size.textContent = n || ''; o.li.classList.toggle('dead', !n); });
        r.el.setAttribute('aria-valuenow', i); r.el.setAttribute('aria-valuetext', `${r.items[i].label}, ${r.items[i].n} ${r.items[i].n === 1 ? 'project' : 'projects'}`);
      });
      draw(); address();
    };
    const address = () => {
      if (PORTABLE || Sheet.current) return;
      const q = new URLSearchParams(Object.entries(state).filter(([, v]) => v)).toString();
      history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + (q ? '#work' : location.hash));
    };
    choose = (want) => { only = null; find.value = ''; for (const k in state) state[k] = want[k] || ''; settle(); };

    // ---------- the wall ----------
    const lines = (ls, W) => ls.map((l) => `<span class="l" style="--s:${(l.size / W * 100).toFixed(2)};--w:${l.w};--m:${l.m}">${esc(l.t)}</span>`).join(' ');
    const upper = (s) => s[0].toUpperCase() + s.slice(1);
    let last = '';
    const draw = (force) => {
      const q = plain(find.value.trim()), W = wallBox.clientWidth, vh = Math.min(innerHeight, 1100);
      let list = only ? all.filter((p) => p.s === only) : match(state).filter((p) => q.split(/\s+/).every((w) => p.f.includes(w)));
      const key = list.map((p) => p.s).join() + W;
      const words = [state.verb && upper(state.verb), state.kind && reels[1].items[reels[1].at].label, state.with].filter(Boolean);
      said.textContent = only ? '' : q ? `“${find.value.trim()}”` : words.length ? upper(words.join(', ')) : '';
      count.textContent = only ? 'Here’s one. Tap it, or pull again.' : list.length === all.length ? `${all.length} things I made. Tap one.` : list.length === 1 ? 'Just one.' : list.length ? `${list.length} of ${all.length}` : 'Nothing yet.';
      if (key === last && !force) return; last = key;
      if (!list.length) { wallBox.innerHTML = `<div class="none">I haven’t made “${esc(find.value.trim())}”. Yet.<button type="button">Show everything</button></div>`; $('.none button').onclick = () => choose({}); return; }
      // Big collections are grouped by verb, and each group starts with a tile that picks it.
      const many = list.length > (W >= 800 ? 60 : 40), order = reels[0].items.map((o) => o.id), rank = (p) => order.indexOf(p.v[0]);
      if (many) list = [...list].sort((a, b) => rank(a) - rank(b));
      const items = many && !state.verb ? list.flatMap((p, i) => (i && list[i - 1].v[0] === p.v[0] ? [p] : [{ group: p.v[0], n: upper(p.v[0]) + ' 000' }, p])) : list;
      const w = fit.wall(items.map((p) => p.n), W, vh), shift = calm() || w.dense ? '' : ' squash';
      let alt = false;
      wallBox.innerHTML = `<ul class="wall${w.dense ? ' dense' : ''}${list.length === 1 ? ' solo' : ''}${shift}">` + w.rows.flat().map((c) => {
        const p = items[c.i], basis = `flex-basis:${Math.floor(c.width / W * 9998) / 100}%`, colour = 'c' + store.colour[p.group || p.v[0]];
        if (p.group) return `<li style="${basis}"><button type="button" class="group ${colour}" data-verb="${esc(p.group)}"><span>${esc(upper(p.group))}</span><span>${list.filter((x) => x.v[0] === p.group).length}</span></button></li>`;
        const before = items[c.i - 1]; alt = !alt && !!before && (before.group || before.v[0]) === p.v[0];
        return `<li${alt ? ' class="alt"' : ''} style="${basis}${w.dense ? `;height:${w.H}px` : ''}"><a class="row ${colour}" href="${ROOT}${p.s}/${PORTABLE ? 'index.html' : ''}" data-p="${p.s}"><span class="name">${lines(c.lines, W)}</span><span class="cap">${esc(upper(p.k[0]))}. ${esc(p.l)}</span></a></li>`;
      }).join('') + '</ul>';
      if (shift) { const ul = wallBox.firstChild; ul.offsetWidth; requestAnimationFrame(() => ul.classList.remove('squash')); }
    };
    wallBox.addEventListener('click', (e) => { const g = e.target.closest('.group'); if (g) { choose({ verb: g.dataset.verb }); work.scrollIntoView(); } });
    wallBox.addEventListener('pointerover', (e) => { // a glimpse of the picture, for people with a mouse
      const a = e.pointerType === 'mouse' && e.target.closest('.row'); if (!a || a.dataset.seen) return; a.dataset.seen = 1;
      const p = all.find((x) => x.s === a.dataset.p); if (!p?.i || $('.dense', wallBox)) return;
      const img = new Image(); img.className = 'peek'; img.alt = ''; img.src = ROOT + p.i.slice(1); img.decode().then(() => { a.append(img); }, () => {});
    });

    // ---------- hands on the reels ----------
    const pick = (r, i, soft) => { i = Math.max(0, Math.min(r.items.length - 1, i)); only = null; if (i !== r.at) { r.at = i; state[r.key] = r.items[i].id; roll(r, i, soft); settle(r.key); } };
    reels.forEach((r) => {
      let idle;
      const stop = () => { if (r.spinning) return; const i = Math.round(r.el.scrollTop / r.step); if (i !== r.at && r.items[i]) { r.at = i; only = null; state[r.key] = r.items[i].id; settle(r.key); } };
      r.el.addEventListener('scroll', () => {
        const i = Math.max(0, Math.min(r.items.length - 1, Math.round(r.el.scrollTop / r.step)));
        if (i !== r.lit) { light(r, i); if (touched && !calm()) navigator.vibrate?.(4); }
        clearTimeout(idle); idle = setTimeout(stop, 140);
      }, { passive: true });
      r.el.addEventListener('pointerdown', () => { touched = true; }, { passive: true });
      r.el.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) pick(r, r.items.findIndex((o) => o.li === li)); });
      r.el.addEventListener('keydown', (e) => {
        const go = { ArrowDown: r.at + 1, ArrowUp: r.at - 1, ArrowRight: r.at + 1, ArrowLeft: r.at - 1, PageDown: r.at + 5, PageUp: r.at - 5, Home: 0, End: r.items.length - 1 }[e.key];
        if (go !== undefined) { e.preventDefault(); pick(r, go); return; }
        if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey) { const n = r.items.length, i = [...Array(n).keys()].map((d) => (r.at + 1 + d) % n).find((j) => plain(r.items[j].label).startsWith(e.key.toLowerCase())); if (i !== undefined) pick(r, i); }
      });
    });
    $$('.nudge').forEach((b) => (b.onclick = () => { const r = reels.find((x) => x.el === $('.reel', b.parentNode)); pick(r, r.at + +b.dataset.nudge); }));
    said.onclick = () => work.scrollIntoView();
    let typing; find.oninput = () => { clearTimeout(typing); typing = setTimeout(() => { only = null; if (state.verb || state.kind || state.with) { for (const k in state) state[k] = ''; settle(); } else draw(); }, 120); };
    $('.machine').onsubmit = (e) => { e.preventDefault(); find.blur(); wallBox.scrollIntoView({ block: 'nearest' }); };

    // Reels take the thumb only once the whole sentence is well up the screen, so the page scrolls past freely before that.
    new IntersectionObserver(([e]) => $('.machine').classList.toggle('armed', e.intersectionRatio > 0.95), { rootMargin: '0px 0px -22% 0px', threshold: [0, 0.95, 1] }).observe($('.sentence'));

    // ---------- Surprise me ----------
    const spin = (r, target, ms) => new Promise((done) => {
      const n = r.items.length, start = r.at, turns = Math.max(1, Math.round(14 / n)), total = turns * n + target - start, t0 = performance.now();
      r.spinning = true; r.el.classList.add('spin');
      const tick = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms)), back = 1 - (1 - t) ** 3, pos = (start + total * back) % n;
        r.el.scrollTop = (t === 1 ? target : pos) * r.step; light(r, t === 1 ? target : Math.floor(pos) % n);
        if (t < 1) return requestAnimationFrame(tick);
        r.at = target; r.el.classList.remove('spin'); r.spinning = false; done();
      };
      requestAnimationFrame(tick);
    });
    let busy = false, previous = null;
    $('.lever').onclick = async () => {
      if (busy) return; busy = true;
      let p; do p = all[Math.floor(Math.random() * all.length)]; while (all.length > 1 && p.s === previous); previous = p.s;
      const want = { verb: p.v[0], kind: p.k[0], with: p.w[Math.floor(Math.random() * p.w.length)] || '' }; find.value = '';
      if (!calm()) await Promise.all(reels.map((r, i) => spin(r, Math.max(0, r.items.findIndex((o) => o.id === want[r.key])), 900 + i * 320)));
      Object.assign(state, want); only = p.s; settle(null, false); busy = false;
      const b = wallBox.getBoundingClientRect(); if (b.top > innerHeight * 0.6) scrollBy({ top: b.top - innerHeight * 0.45, behavior: calm() ? 'instant' : 'smooth' });
    };

    // ---------- begin ----------
    const query = new URLSearchParams(location.search);
    for (const r of reels) { const v = query.get(r.key); if (v && r.items.some((o) => o.id === v)) state[r.key] = v; }
    // The page arrives with a wall already laid out for phones, so there is nothing to redraw unless the sentence or the screen differs.
    if (!location.search && innerWidth < 800 && all.length <= 40) last = all.map((p) => p.s).join() + wallBox.clientWidth;
    measure(); settle(null, false);
    let width = innerWidth; addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; measure(); draw(true); });
  } else if ($('[data-article]')) addEventListener('load', () => setTimeout(() => Sheet.clips($('[data-article]')), 700));
}
