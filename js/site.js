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
    // v1.8/v1.9: odabir stana izvana; na mobitelu pomakni do okvira tlocrta stana
    ex.csrReveal = () => {
      const pk = document.querySelector('#odabir-stana');
      // reuse picker reveal if present; otherwise local
      const ev = new Event('csr-reveal');
      if (pk) pk.dispatchEvent(ev);
      else {
        const pop = $('.pop:not([hidden])', ex);
        if (!pop || !window.matchMedia('(max-width: 900px)').matches) return;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const mbar = document.querySelector('.mbar');
        const bar = (mbar && getComputedStyle(mbar).display !== 'none') ? mbar.getBoundingClientRect().height : 0;
        const pad = 12, viewBottom = window.innerHeight - bar - pad;
        const popR = pop.getBoundingClientRect(), map = $('.map', ex), mapR = map && map.getBoundingClientRect();
        const go = (top) => window.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' });
        if (mapR && (popR.bottom - mapR.top) <= viewBottom - pad) go(window.scrollY + mapR.top - pad);
        else if (popR.height <= viewBottom - pad) go(window.scrollY + popR.bottom - viewBottom);
        else go(window.scrollY + popR.top - pad);
      }
    };
    ex.csrSelect = (key) => {
      const pop = pops.find((p) => p.dataset.unit === key);
      if (!pop) return false;
      const b = pop.dataset.building || '';
      if (mode !== 'villas') {
        if (b !== building) {
          const bs = $$('.lv [data-building]', ex).find((x) => x.tagName === 'SPAN' && x.dataset.building === b);
          if (bs) bs.click();
        }
        if (pop.dataset.level) setLevel(pop.dataset.level);
      }
      select(key);
      return true;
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
    // v1.12: Volosko – odabir vile i etaže mijenja prikazani tlocrt, naslov tlocrta i popis prostorija
    const vplans = $$('.vplan', ex);
    let vunit = ($('.vgrid span.on[data-unit]', ex) || {}).dataset?.unit || '';
    let vlevel = ($('[data-vlevel].on', ex) || {}).dataset?.vlevel || '';
    const showV = (scroll) => {
      if (!vplans.length) return;
      const pl = vplans.find((v) => v.dataset.unit === vunit && v.dataset.level === vlevel);
      if (!pl) return;
      vplans.forEach((v) => (v.hidden = v !== pl));
      $$('[data-vlevel]', ex).forEach((x) => { const on = x.dataset.vlevel === vlevel; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      const lab = $('[data-vplans] > .mlab', ex); if (lab) lab.textContent = pl.dataset.label;
      if (!scroll || !window.matchMedia('(max-width: 900px)').matches) return;
      // na mobitelu je tlocrt ispod izbornika: pomakni ga u vidno polje ako se ne vidi
      const r = pl.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.bottom < 80) {
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const m = $('[data-vplans]', ex).getBoundingClientRect();
        window.scrollTo({ top: Math.max(0, window.scrollY + m.top - 12), behavior: calm ? 'auto' : 'smooth' });
      }
    };
    if (mode === 'villas') $$('.vgrid span[data-unit]', ex).forEach((s) => act(s, () => { select(s.dataset.unit); vunit = s.dataset.unit; showV(true); }));
    if (mode === 'villas') $$('[data-vlevel]', ex).forEach((s) => act(s, () => { vlevel = s.dataset.vlevel; showV(true); }));
    ex.addEventListener('click', (e) => {
      const t = e.target.closest('.fp [data-unit]');
      if (t) { select(t.dataset.unit); if (ex.csrReveal) ex.csrReveal(); }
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
      const show = () => { img.src = links[k].getAttribute('href'); img.alt = links[k].dataset.alt || links[k].getAttribute('aria-label') || ''; };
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
  $$('.ch').forEach((ch) => $$('span', ch).forEach((s) => act(s, () => {
    $$('span', ch).forEach((x) => x.classList.toggle('on', x === s));
    const hid = ch.closest('form')?.querySelector('input[type=hidden][name=interest]'); if (hid) hid.value = s.textContent.trim();
  })));

  // obrasci: slanje se uključuje jednom postavkom (content/site.json → forms.endpoint).
  // Bez endpointa (pregled) obrazac je samo prikaz: ništa se ne šalje.
  $$('form.pf').forEach((f) => {
    const pg = f.querySelector('input[name=_page]'); if (pg) pg.value = location.href;
    const stat = f.querySelector('.fstat');
    const say = (m, ok) => { if (!stat) return; stat.textContent = m; stat.hidden = false; stat.dataset.ok = ok ? '1' : '0'; };
    f.addEventListener('submit', (e) => {
      const b = f.querySelector('button[type=submit]');
      if (f.hasAttribute('data-preview')) {
        e.preventDefault();
        if (b && !b.dataset.t) { b.dataset.t = b.textContent; b.textContent = '✓'; setTimeout(() => { b.textContent = b.dataset.t; delete b.dataset.t; }, 1500); }
        return;
      }
      const url = f.dataset.endpoint; if (!url || !window.fetch) return;
      e.preventDefault();
      if (b) b.disabled = true;
      const nf = f.dataset.mode === 'netlify';
      const body = nf ? new URLSearchParams(new FormData(f)).toString() : new FormData(f);
      const headers = nf ? { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' } : { Accept: 'application/json' };
      fetch(url, { method: 'POST', body, headers })
        .then((r) => { if (!r.ok) throw new Error(r.status); say(f.dataset.sent, true); f.reset(); })
        .catch(() => say(f.dataset.error, false))
        .finally(() => { if (b) b.disabled = false; });
    });
  });
})();

// Odabir zgrade na renderu naselja: isticanje, oznaka s nazivom i statusom, tipkovnica, dodir.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  $$('[data-picker]').forEach((pk) => {
    const tip = $('.pk-tip', pk), vp = $('.pk-vp', pk), sheet = $('.pk-sheet', pk);
    const blds = $$('a.pk-b', pk), rows = $$('.pk-row[data-pk]', pk);
    const touch = () => window.matchMedia('(max-width: 900px), (hover: none)').matches;
    const get = (slug) => blds.find((b) => b.dataset.pk === slug);
    const mark = (slug) => {
      blds.forEach((b) => b.classList.toggle('on', b.dataset.pk === slug));
      rows.forEach((r) => r.classList.toggle('on', r.dataset.pk === slug));
    };
    const showTip = (b) => {
      if (!b || touch()) return;
      const d = b.dataset;
      $('b', tip).textContent = d.name;
      const c = $('.chip', tip); c.className = 'chip ' + d.cls; c.textContent = d.status;
      $('.go', tip).textContent = d.cur ? pk.dataset.current : pk.dataset.cta;
      tip.style.left = d.x + '%'; tip.style.top = d.y + '%';
      tip.classList.toggle('l', !!d.right);
      tip.hidden = false;
    };
    const hide = () => { tip.hidden = true; mark(null); };
    const choose = (b) => {
      mark(b.dataset.pk); showTip(b);
      if (!sheet) return; // v1.25: odabir zgrade više nema karticu .pk-sheet
      const d = b.dataset; sheet.dataset.key = d.key || '';
      $('[data-s=name]', sheet).textContent = d.name;
      const c = $('[data-s=chip]', sheet); c.className = 'chip ' + d.cls; c.textContent = d.status;
      const a = $('[data-s=open]', sheet); a.href = b.getAttribute('href');
      a.textContent = d.cur ? pk.dataset.current : pk.dataset.open.replace('{name}', d.name);
      const th = $('[data-pkth]', sheet);
      d.thumb.split(';').forEach((kv) => { const i = kv.indexOf(':'); if (i > 0) th.style.setProperty(kv.slice(0, i), kv.slice(i + 1)); });
    };
    // v1.8: klik na stan (nacrt ili popis) otvara njegov tlocrt u odjeljku Tlocrt ispod nacrta, bez prelaska na drugu stranicu
    const ex = pk.id === 'odabir-stana' ? document.querySelector('[data-explorer]') : null;
    const reveal = () => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = window.matchMedia('(max-width: 900px)').matches;
      const go = (top) => window.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' });
      if (!mobile) {
        const r = ex.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.5) go(window.scrollY + r.top - 12);
        return;
      }
      // v1.9: na mobitelu okvir tlocrta stana (.pop) mora biti u vidnom polju;
      // ako stanu, zadrži i tlocrt etaže iznad njega (iznad fiksne trake .mbar).
      const pop = $('.pop:not([hidden])', ex);
      const map = $('.map', ex);
      const mbar = document.querySelector('.mbar');
      const bar = (mbar && getComputedStyle(mbar).display !== 'none') ? mbar.getBoundingClientRect().height : 0;
      const pad = 12, viewBottom = window.innerHeight - bar - pad;
      const popR = pop && pop.getBoundingClientRect();
      const mapR = map && map.getBoundingClientRect();
      if (popR && mapR && (popR.bottom - mapR.top) <= viewBottom - pad) go(window.scrollY + mapR.top - pad);
      else if (popR && popR.height <= viewBottom - pad) go(window.scrollY + popR.bottom - viewBottom);
      else if (popR) go(window.scrollY + popR.top - pad);
      else {
        const r = ex.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.5) go(window.scrollY + r.top - 12);
      }
    };
    const setCur = (key) => {
      $$('a.pk-b, .pk-row', pk).forEach((el) => {
        const on = el.dataset.key === key;
        el.classList.toggle('cur', on);
        if (on) el.setAttribute('aria-current', 'location'); else el.removeAttribute('aria-current');
      });
      const cur = blds.find((x) => x.dataset.key === key);
      $$('.pk-here', pk).forEach((h) => { h.hidden = !(cur && h.dataset.here === cur.dataset.pk); });
      const lg = $('.pk-lgcur', pk); if (lg) lg.hidden = !cur;
    };
    pk.addEventListener('csr-reveal', reveal);
    // v1.12 (Kila): klik na zgradu na renderu ili u popisu otvara tu zgradu odmah na njezinom Tlocrtu
    // (poveznica .../#tlocrt), na računalu i na mobitelu. Ako je to zgrada na kojoj se već nalazite,
    // stranica se samo pomakne do Tlocrta. Prije je mobitel samo punio karticu (.pk-sheet) izvan vidnog polja.
    const toPlan = (el, e) => {
      if (ex) return false;
      const href = el.getAttribute('href') || '';
      if (!/#tlocrt$/.test(href)) return false;
      const here = el.dataset.cur || el.classList.contains('cur');
      const tl = document.getElementById('tlocrt');
      if (!here || !tl) return false; // druga zgrada: preglednik otvara njezinu stranicu na #tlocrt
      e.preventDefault();
      mark(el.dataset.pk || null);
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, window.scrollY + tl.getBoundingClientRect().top - 12), behavior: calm ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#tlocrt');
      return true;
    };
    if (!ex) $$('.pk-row', pk).forEach((r) => r.addEventListener('click', (e) => toPlan(r, e)));
    const open = (el, e) => {
      if (!ex || !ex.csrSelect || !el.dataset.key) return false;
      if (!ex.csrSelect(el.dataset.key)) return false;
      e.preventDefault(); setCur(el.dataset.key); reveal();
      return true;
    };
    if (ex) {
      rows.forEach((r) => r.addEventListener('click', (e) => open(r, e)));
      $$('.pk-row:not([data-pk])', pk).forEach((r) => r.addEventListener('click', (e) => open(r, e)));
      const btn = sheet && $('[data-s=open]', sheet);
      if (btn) btn.addEventListener('click', (e) => { const cur = sheet.dataset.key && $(`a.pk-b[data-key="${sheet.dataset.key}"]`, pk); if (cur) open(cur, e); });
    }
    blds.forEach((b) => {
      b.addEventListener('mouseenter', () => { mark(b.dataset.pk); showTip(b); });
      b.addEventListener('mouseleave', hide);
      b.addEventListener('focus', () => { mark(b.dataset.pk); showTip(b); });
      b.addEventListener('blur', hide);
      b.addEventListener('click', (e) => { if (open(b, e)) { choose(b); return; } if (toPlan(b, e)) return; choose(b); });
    });
    rows.forEach((r) => {
      r.addEventListener('mouseenter', () => { mark(r.dataset.pk); showTip(get(r.dataset.pk)); });
      r.addEventListener('mouseleave', hide);
      r.addEventListener('focus', () => { mark(r.dataset.pk); showTip(get(r.dataset.pk)); });
      r.addEventListener('blur', hide);
    });
    pk.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
    // v1.9: početni vodoravni pomak pokazuje sve oznake ako stanu; inače lijevu (npr. R11) u cijelosti.
    const placeVp = () => {
      if (!vp) return;
      const sw = vp.scrollWidth, cw = vp.clientWidth;
      const stage = vp.closest('.pk-stage');
      const mark = () => {
        if (!stage) return;
        const sl = vp.scrollLeft;
        const xs = blds.map((b) => parseFloat(b.dataset.x) / 100 * vp.scrollWidth).filter((n) => !isNaN(n));
        const svg = vp.querySelector('svg');
        const vbW = (svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || vp.scrollWidth;
        const pinR = 22 * (vp.scrollWidth / vbW) * 1.5 + 3;
        if (!xs.length) {
          stage.classList.toggle('pk-more-l', sl > 2);
          stage.classList.toggle('pk-more-r', sl < vp.scrollWidth - vp.clientWidth - 2);
          return;
        }
        const minL = Math.min(...xs) - pinR, maxR = Math.max(...xs) + pinR;
        stage.classList.toggle('pk-more-l', sl > minL + 2);
        stage.classList.toggle('pk-more-r', sl + vp.clientWidth < maxR - 2);
      };
      if (sw <= cw) {
        vp.removeAttribute('tabindex'); vp.removeAttribute('role'); vp.removeAttribute('aria-label');
        if (stage) { stage.classList.remove('pk-more-l', 'pk-more-r'); }
        return;
      }
      const svg = vp.querySelector('svg');
      const vbW = (svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || sw;
      const pinR = 22 * (sw / vbW) * 1.5 + 3;
      const xs = blds.map((b) => parseFloat(b.dataset.x) / 100 * sw).filter((n) => !isNaN(n));
      const pad = 16;
      if (xs.length) {
        const minL = Math.min(...xs) - pinR, maxR = Math.max(...xs) + pinR;
        const need = maxR - minL + pad * 2;
        if (need <= cw) vp.scrollLeft = minL - pad - (cw - need) / 2;
        else vp.scrollLeft = Math.max(0, minL - pad);
      } else vp.scrollLeft = (sw - cw) / 2;
      mark();
      if (!vp.dataset.pkScroll) {
        vp.dataset.pkScroll = '1';
        vp.addEventListener('scroll', mark, { passive: true });
      }
    };
    placeVp();
    if (vp) {
      const img = vp.querySelector('img');
      if (img && !img.complete) img.addEventListener('load', placeVp, { once: true });
    }
  });
})();

(() => {
  document.querySelectorAll('.hero .p[data-href]').forEach((p) => {
    // v1.14: klik mišem na traku vodi na data-href; poveznice unutar trake (a.cta) rade same
    p.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.target.closest('a, button')) return;
      const href = p.getAttribute('data-href'); if (!href) return;
      if (e.ctrlKey || e.metaKey) window.open(href, '_blank', 'noopener'); else location.href = href;
    });
    p.addEventListener('keydown', (e) => {
      if (e.target !== p) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const href = p.getAttribute('data-href');
        if (href) location.href = href;
      }
    });
  });
  const hero = document.querySelector('.pg-home .hero');
  if (!hero) return;
  const cards = [...hero.querySelectorAll('.p')];
  if (cards.length < 2) return;
  const set = (el) => cards.forEach((c) => c.classList.toggle('on', c === el));
  // v1.4: traka se određuje prema STVARNIM granicama (getBoundingClientRect) u trenutku događaja,
  // ne prema fiksnim zonama početnog rasporeda (zbog toga se prije isticala kriva traka).
  const pick = (e) => {
    if (e.pointerType === 'touch') return;
    const x = e.clientX, y = e.clientY;
    let hit = null;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) { hit = c; break; }
    }
    if (hit) set(hit);
  };
  hero.addEventListener('pointermove', pick);
  hero.addEventListener('pointerleave', () => set(null));
})();

// v1.12: otvaranje stranice zgrade na #tlocrt – nakon učitavanja slika provjeri da je Tlocrt u vidnom polju
(() => {
  if (location.hash !== '#tlocrt') return;
  const tl = document.getElementById('tlocrt');
  if (!tl || !document.querySelector('[data-picker]')) return;
  let moved = false;
  const stop = () => { moved = true; };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { once: true, passive: true }));
  const fix = () => {
    if (moved) return;
    const top = tl.getBoundingClientRect().top;
    if (Math.abs(top - 12) > 24) window.scrollTo({ top: Math.max(0, window.scrollY + top - 12), behavior: 'auto' });
  };
  requestAnimationFrame(fix);
  window.addEventListener('load', fix, { once: true });
})();

// v1.21: karta (Google Maps) učitava se tek nakon klika – prije toga nema nikakve veze s Googleom.
(function () {
  document.querySelectorAll('[data-map-src]').forEach((box) => {
    const btn = box.querySelector('[data-map-load]'); if (!btn) return;
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = box.dataset.mapSrc; f.title = box.dataset.mapTitle || ''; f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      box.classList.remove('lm-ph'); box.innerHTML = ''; box.appendChild(f);
    });
  });
})();
