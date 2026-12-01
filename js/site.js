// City Side Residence — mala skripta za pregled (izbornik, tlocrti, popis stanova, galerija, obrasci).
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const onKey = (el, fn) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  const act = (el, fn) => { el.addEventListener('click', fn); onKey(el, fn); };

  // mobilni izbornik
  const top = $('.top'), bur = $('.top .bur');
  const ml = $('.top .ml'); if (ml && bur) ml.addEventListener('click', () => bur.click());
  if (bur) bur.addEventListener('click', () => { const o = top.classList.toggle('open'); bur.setAttribute('aria-expanded', o ? 'true' : 'false'); });

  // tlocrt (Explorer)
  $$('[data-explorer]').forEach((ex) => {
    const mode = ex.dataset.mode;
    const pops = $$('.pop', ex);
    const svgs = $$('svg.fp', ex);
    const vis = (s) => !s.hasAttribute('hidden');
    const mlab = $('.mlab', ex);
    let building = (pops.find((p) => !p.hidden) || {}).dataset?.building || '';
    const contact = document.querySelector('[data-contact-field]');
    const showSvg = (b, l) => {
      svgs.forEach((s) => {
        const on = s.dataset.b === (b || '') && s.dataset.l === l;
        s.toggleAttribute('hidden', !on);
        if (on) { const im = s.querySelector('image[data-href]'); if (im) { im.setAttributeNS('http://www.w3.org/1999/xlink', 'href', im.dataset.href); im.removeAttribute('data-href'); } if (mlab) mlab.textContent = s.dataset.label; }
      });
    };
    const select = (key) => {
      const pop = pops.find((p) => p.dataset.unit === key);
      if (!pop) return;
      pops.forEach((p) => (p.hidden = p !== pop));
      $$('.fp [data-unit]', ex).forEach((el) => {
        const cl = el.getAttribute('class') || '';
        const base = cl.replace(/\s*\bsel\b/, '');
        el.setAttribute('class', el.dataset.unit === key && base ? base + ' sel' : base);
      });
      if (mode === 'villas') $$('.vgrid span', ex).forEach((s) => s.classList.toggle('on', s.dataset.unit === key));
      if (contact && pop.dataset.contact) contact.value = pop.dataset.contact;
    };
    const firstOn = (b, l) => pops.find((p) => p.dataset.building === (b || '') && p.dataset.level === l && !/\bsd\b/.test(p.querySelector('.chip')?.className || '')) || pops.find((p) => p.dataset.building === (b || '') && p.dataset.level === l);
    const setLevel = (l) => {
      $$('[data-level]', $('.lv', ex) || ex).forEach((s) => { if (s.tagName === 'SPAN') s.classList.toggle('on', s.dataset.level === l && (!s.parentElement.dataset.building || s.parentElement.dataset.building === building)); });
      showSvg(building, l);
      const p = firstOn(building, l); if (p) select(p.dataset.unit);
    };
    $$('.lv [data-level]', ex).forEach((s) => act(s, () => setLevel(s.dataset.level)));
    $$('.lv [data-building]', ex).forEach((s) => {
      if (s.tagName !== 'SPAN') return;
      act(s, () => {
        building = s.dataset.building;
        $$('.vgrid span', ex).forEach((x) => x.classList.toggle('on', x === s));
        $$('.lvset', ex).forEach((x) => (x.hidden = x.dataset.building !== building));
        const firstLv = $(`.lvset[data-building="${building}"] [data-level]`, ex);
        if (firstLv) setLevel(firstLv.dataset.level);
      });
    });
    if (mode === 'villas') $$('.vgrid span[data-unit]', ex).forEach((s) => act(s, () => select(s.dataset.unit)));
    ex.addEventListener('click', (e) => {
      const t = e.target.closest('.fp [data-unit]');
      if (t) select(t.dataset.unit);
      const x = e.target.closest('.pop .x');
      if (x) x.closest('.pop').hidden = true;
      const z = e.target.closest('[data-zoom]');
      if (z) {
        const s = svgs.find(vis); if (!s) return;
        const k = Math.min(3, Math.max(1, (parseFloat(s.dataset.z || '1')) + (z.dataset.zoom === '1' ? 0.5 : -0.5)));
        s.dataset.z = k; s.style.transform = `scale(${k})`; s.style.transformOrigin = 'center'; s.parentElement.style.overflow = 'hidden';
      }
    });
  });

  // naslovnica: kartice lokacija, odabir stana, "prikaži sve"
  $$('[data-finder]').forEach((f) => {
    $$('.tab[data-tab]', f).forEach((t) => act(t, () => {
      $$('.tab[data-tab]', f).forEach((x) => x.classList.toggle('on', x === t));
      $$('.fpanel', f).forEach((p) => (p.hidden = p.dataset.tab !== t.dataset.tab));
    }));
    $$('.fpanel', f).forEach((p) => {
      const side = $('.side', p);
      $$('tr[data-row]', p).forEach((tr) => tr.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        $$('tr[data-row]', p).forEach((x) => x.classList.toggle('sel', x === tr));
        const d = tr.dataset;
        $('.ey', side).textContent = d.ey; $('h3', side).textContent = d.name;
        $('.pl', side).style.backgroundImage = `url(${d.plan})`;
        ['level', 'bedrooms', 'area', 'status'].forEach((k) => ($(`[data-k=${k}]`, side).textContent = d[k]));
        $('[data-k=pdf]', side).href = d.pdf;
        const c = document.querySelector('[data-contact-field]'); if (c) c.value = `${d.ey} · ${d.name}`;
      }));
      const more = $('[data-more]', p);
      if (more) act(more, () => { $$('tr[data-row][hidden]', p).forEach((r) => (r.hidden = false)); more.remove(); });
    });
  });

  // galerija (jednostavan prikaz preko cijelog zaslona)
  $$('[data-gallery]').forEach((g) => {
    const links = $$('a', g);
    links.forEach((a, i) => a.addEventListener('click', (e) => {
      e.preventDefault();
      let k = i;
      const box = document.createElement('div');
      box.className = 'lbx';
      box.innerHTML = '<button class="lbx-x" aria-label="×">×</button><button class="lbx-p" aria-label="←">←</button><img alt=""><button class="lbx-n" aria-label="→">→</button>';
      const img = box.querySelector('img');
      const show = () => { img.src = links[k].getAttribute('href'); };
      box.addEventListener('click', (ev) => {
        if (ev.target.closest('.lbx-p')) { k = (k - 1 + links.length) % links.length; show(); return; }
        if (ev.target.closest('.lbx-n')) { k = (k + 1) % links.length; show(); return; }
        if (ev.target === img) return;
        box.remove();
      });
      document.addEventListener('keydown', function esc(ev) { if (ev.key === 'Escape') { box.remove(); document.removeEventListener('keydown', esc); } });
      show(); document.body.appendChild(box);
    }));
  });

  // kontakt: izbor interesa
  $$('.ch').forEach((ch) => $$('span', ch).forEach((s) => act(s, () => { $$('span', ch).forEach((x) => x.classList.toggle('on', x === s)); })));

  // obrasci su u pregledu samo prikaz: ništa se ne šalje
  $$('form[data-preview]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const b = f.querySelector('button[type=submit]'); if (b && !b.dataset.t) { b.dataset.t = b.textContent; b.textContent = '✓'; setTimeout(() => { b.textContent = b.dataset.t; delete b.dataset.t; }, 1500); } }));
})();
