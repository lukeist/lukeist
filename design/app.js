{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const many = (n) => `${n} room${n === 1 ? '' : 's'}`;

  // ---------- day and night ----------
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const isNight = () => root.dataset.light ? root.dataset.light === 'night' : dark.matches;
  const light = $('.light');
  const lamp = () => { light?.setAttribute('aria-checked', isNight()); $('meta[name=theme-color]').content = isNight() ? '#0F1A3D' : '#F6DF6B'; };
  if (light) { light.hidden = false; light.onclick = () => { root.dataset.light = isNight() ? 'day' : 'night'; try { localStorage.setItem('light', root.dataset.light); } catch {} lamp(); }; }
  dark.addEventListener('change', lamp); lamp();

  // ---------- walking into a room and out again ----------
  let from = '50% 50%';
  document.addEventListener('click', (e) => { if (e.target.closest?.('a[data-p]') && e.clientX) from = `${e.clientX}px ${e.clientY}px`; }, true);
  let shown = false;
  const box = $('.bellbox');
  Sheet.start({
    open(slug, node, sheet) {
      $$('dialog.bellbox[open]').forEach((d) => d.close());
      if (!shown && !CALM.matches) sheet.animate([{ opacity: 0, transform: 'scale(.12)', transformOrigin: from }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none', transformOrigin: from }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      else if (!CALM.matches) node.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
      shown = true;
    },
    close(slug, sheet) { shown = false; return sheet.animate([{ opacity: 1, transform: 'none', transformOrigin: from }, { opacity: 0, transform: 'scale(.12)', transformOrigin: from }], { duration: 200, easing: 'ease-in' }).finished; },
  });
  const alone = $('.alone'); if (alone) Sheet.clips(alone);

  const house = $('.house');
  if (house) {
    // ---------- names whispered over the windows ----------
    const view = $('.street-view'), whisper = $('.whisper');
    view.addEventListener('pointerover', (e) => {
      const w = e.target.closest('.fw'); whisper.hidden = !w; if (!w) return;
      whisper.textContent = w.dataset.n; const a = w.getBoundingClientRect(), v = view.getBoundingClientRect(), half = whisper.offsetWidth / 2;
      whisper.style.transform = `translate(${Math.max(8, Math.min(v.width - half * 2 - 8, a.left - v.left + a.width / 2 - half))}px,${a.top - v.top - 32}px)`;
    });
    view.addEventListener('pointerleave', () => { whisper.hidden = true; });

    // ---------- rooms left and right ----------
    const floors = $$('.floor');
    const arrows = (f) => { const r = $('.rooms', f), [a, b] = $$('.pn button', f), max = r.scrollWidth - r.clientWidth; $('.pn', f).hidden = max < 8; a.disabled = r.scrollLeft < 8; b.disabled = r.scrollLeft > max - 8; };
    for (const f of floors) {
      const r = $('.rooms', f), [a, b] = $$('.pn button', f), go = (d) => r.scrollBy({ left: d * Math.max(300, r.clientWidth - 120), behavior: CALM.matches ? 'auto' : 'smooth' });
      a.onclick = () => go(-1); b.onclick = () => go(1);
      let t; r.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => arrows(f), 80); }, { passive: true });
    }
    const wide = matchMedia('(min-width:900px)');
    const allArrows = () => { if (wide.matches) floors.forEach((f) => !f.hidden && arrows(f)); };

    // ---------- the lift ----------
    const lift = $('.lift'), car = $('.car'), name = $('b', car), links = $$('a', lift); let stops = [], ticking = false, held = false;
    car.hidden = false;
    const measure = () => {
      const base = scrollY, end = root.scrollHeight - innerHeight;
      stops = links.filter((a) => !a.hidden).map((a, i) => { const el = document.getElementById(a.hash.slice(1)); return { a, y: a.offsetTop + a.offsetHeight / 2, top: i ? Math.min(end, el.getBoundingClientRect().top + base - 6) : 0 }; });
      stops[0].top = 0; ride();
    };
    const mix = (v, inKey, outKey) => {
      if (!stops.length) return 0;
      let i = 0; while (i < stops.length - 2 && v > stops[i + 1][inKey]) i++;
      const a = stops[i], b = stops[i + 1], t = Math.max(0, Math.min(1, (v - a[inKey]) / ((b[inKey] - a[inKey]) || 1))); return a[outKey] + (b[outKey] - a[outKey]) * t;
    };
    let now = '';
    const place = (y) => { car.style.transform = `translateY(${y.toFixed(1)}px)`; const s = stops.reduce((m, x) => Math.abs(x.y - y) < Math.abs(m.y - y) ? x : m, stops[0]); const label = s.a.textContent; if (label !== now) { name.textContent = now = label; links.forEach((l) => l.toggleAttribute('aria-current', l === s.a)); } return s; };
    const ride = () => { ticking = false; if (!held && stops.length) place(mix(scrollY, 'top', 'y')); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(ride); } }, { passive: true });
    let down = null;
    lift.addEventListener('pointerdown', (e) => { if (e.button) return; down = { y: e.clientY, id: e.pointerId, moved: false, onCar: !!e.target.closest('.car') }; });
    addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      if (!down.moved && Math.abs(e.clientY - down.y) < 6) return;
      if (!down.moved) { down.moved = held = true; lift.classList.add('drag'); root.style.scrollBehavior = 'auto'; try { lift.setPointerCapture(e.pointerId); } catch {} }
      const box = lift.getBoundingClientRect(), y = Math.max(stops[0].y, Math.min(stops.at(-1).y, e.clientY - box.top)); place(y); scrollTo(0, mix(y, 'y', 'top'));
    });
    const drop = (e) => {
      if (!down || e.pointerId !== down.id) return; const d = down; down = null; if (!d.moved) return;
      held = false; lift.classList.remove('drag'); root.style.scrollBehavior = '';
      const y = Math.max(0, Math.min(lift.clientHeight, e.clientY - lift.getBoundingClientRect().top)), s = place(y); scrollTo({ top: s.top, behavior: CALM.matches ? 'auto' : 'smooth' });
      lift.addEventListener('click', (c) => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true }); setTimeout(() => lift.dispatchEvent(new Event('settled')), 0);
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    lift.addEventListener('dragstart', (e) => e.preventDefault());

    // ---------- light switches ----------
    const board = $('.board'), spot = $('.board-spot'), rooms = $$('.room'), total = rooms.length, switches = $$('.sw'), bar = $('.bar'), flick = $('.flick'), all = $('.all'), more = $('.more');
    board.hidden = false; bar.hidden = false;
    const data = rooms.map((el) => ({ el, kind: new Set([el.dataset.kind]), with: new Set(el.dataset.with.split(' ')) }));
    const chosen = { kind: new Set(), with: new Set() };
    const fits = (r, skip) => ['kind', 'with'].every((g) => g === skip || !chosen[g].size || [...chosen[g]].some((v) => r[g].has(v)));
    let folding;
    const update = (animate = true) => {
      const lit = data.filter((r) => fits(r)), on = chosen.kind.size + chosen.with.size > 0;
      const text = on ? `${lit.length} of ${total} rooms ${lit.length === 1 ? 'is' : 'are'} lit` : `All ${total} rooms are lit`;
      $('.count').textContent = $('.count2').textContent = text; all.hidden = !on;
      for (const s of switches) { const g = s.dataset.group, n = data.filter((r) => fits(r, g) && r[g].has(s.dataset.v)).length, pressed = chosen[g].has(s.dataset.v); s.setAttribute('aria-pressed', pressed); s.disabled = !n && !pressed; $('.n', s).textContent = n; }
      const show = new Set(lit.map((r) => r.el)); clearTimeout(folding);
      // first the lights: rooms coming back stay folded until the dark ones have gone dark
      for (const r of rooms) r.classList.toggle('off', !show.has(r));
      folding = setTimeout(() => fold(show, animate), animate && !CALM.matches && rooms.some((r) => !r.hidden && !show.has(r)) ? 420 : 0);
    };
    const fold = (show, animate) => {
      const before = new Map(floors.filter((f) => !f.hidden).map((f) => [f, f.getBoundingClientRect().top])), here = floors.filter((f) => !f.hidden).find((f) => f.getBoundingClientRect().bottom > 80);
      for (const r of rooms) r.hidden = !show.has(r);
      for (const f of floors) { const n = $$('.room:not([hidden])', f).length; f.hidden = !n; $('.n', f).textContent = many(n); links.find((a) => a.hash === '#' + f.id).hidden = !n; $('.rooms', f).scrollLeft = 0; }
      const inFloors = here && $('.floors').getBoundingClientRect().top < 0; // keep the visitor on a floor that still exists
      if (inFloors) { const stay = !here.hidden ? here : floors.slice(floors.indexOf(here)).find((f) => !f.hidden) || floors.filter((f) => !f.hidden).at(-1); root.style.scrollBehavior = 'auto'; scrollTo(0, stay.getBoundingClientRect().top + scrollY - 6); root.style.scrollBehavior = ''; }
      if (animate && !CALM.matches) for (const f of floors) { if (f.hidden) continue; const to = f.getBoundingClientRect().top, was = before.get(f), d = was === undefined ? 60 : was - to; if (Math.abs(d) > 2 && to < innerHeight + 200 && to > -600) f.animate([{ transform: `translateY(${Math.max(-900, Math.min(900, d))}px)`, opacity: was === undefined ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.9,.3,1)' }); }
      measure(); allArrows();
    };
    for (const s of switches) s.onclick = () => { const set = chosen[s.dataset.group]; set.has(s.dataset.v) ? set.delete(s.dataset.v) : set.add(s.dataset.v); update(); };
    all.onclick = () => { chosen.kind.clear(); chosen.with.clear(); update(); switches[0].focus({ preventScroll: true }); };
    if (more) { const extra = $$('#tools li').slice(+(wide.matches ? more.dataset.show : more.dataset.few)), label = more.textContent; const set = (open) => { extra.forEach((li) => { li.hidden = !open; }); more.setAttribute('aria-expanded', open); more.textContent = open ? 'Fewer tools' : label; }; set(false); more.onclick = () => { set(more.getAttribute('aria-expanded') !== 'true'); if (!board.classList.contains('up')) measure(); }; }
    const raise = (up) => { if (up === board.classList.contains('up')) return; spot.style.height = up ? spot.offsetHeight + 'px' : ''; board.classList.toggle('up', up); flick.setAttribute('aria-expanded', up); };
    flick.onclick = () => raise(!board.classList.contains('up'));
    document.addEventListener('pointerdown', (e) => { if (board.classList.contains('up') && !e.target.closest('.board,.bar')) raise(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && board.classList.contains('up')) { raise(false); flick.focus(); } });
    wide.addEventListener('change', () => { raise(false); measure(); allArrows(); });

    // ---------- doorbells ----------
    const bells = $('.bells'), home = $('.bell-spot'), find = $('#find'), none = $('.none'), plates = $$('li', bells);
    $('.find').hidden = false;
    const seek = () => { const words = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let n = 0; for (const li of plates) { const ok = words.every((w) => li.dataset.s.includes(w)); li.hidden = !ok; n += ok; } none.hidden = !words.length; none.textContent = n ? `${n} ${n === 1 ? 'bell' : 'bells'}` : 'Nobody by that name. Try a tool, like React.'; };
    find.addEventListener('input', seek);
    find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); plates.find((li) => !li.hidden)?.firstChild.click(); } });
    const door = document.createElement('dialog'); door.className = 'bellbox'; door.setAttribute('aria-label', 'Doorbells'); document.body.append(door);
    const shut = Object.assign(document.createElement('button'), { type: 'button', className: 'btn small shut', textContent: 'Close', onclick: () => door.close() });
    $$('.ring').forEach((b) => { b.onclick = () => { raise(false); home.style.height = home.offsetHeight + 'px'; bells.append(shut); door.append(bells); door.showModal(); (wide.matches ? find : shut).focus(); }; });
    door.addEventListener('close', () => { shut.remove(); home.append(bells); home.style.height = ''; });
    door.addEventListener('click', (e) => { if (e.target === door) door.close(); });

    new ResizeObserver(measure).observe(house); addEventListener('load', measure); measure(); allArrows();
  }
}
