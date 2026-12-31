// Inicio 1 e Inicio 2: el mismo diseño, con dos formas de expandir las tarjetas.
// inicio.js entrega el contenedor y los datos, que salen de las tarjetas de index.html.
(() => {
  const PRIME = 0, OVER = 1, TERR = 2, INTL = 3, GAP = 24;
  const FOCUS = [45, 28, 72, 40]; // altura del motivo en cada foto, para que el recorte no lo corte
  const box = (x, y, w, h) => ({ x, y, w, h });
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // Paneles flexibles: Prime a la izquierda, Overnight arriba a la derecha y dos abajo.
  // left: ancho de Prime; top: alto de Overnight; terr: ancho de Terrestre.
  const panels = (W, H, left, top, terr) => {
    const x = left + GAP, right = W - x, y = top + GAP;
    return [box(0, 0, left, H), box(x, 0, right, top), box(x, y, terr, H - y), box(x + terr + GAP, y, right - terr - GAP, H - y)];
  };
  const initial = (W, H) => {
    const left = (W - GAP) * 0.48;
    return panels(W, H, left, (H - GAP) * 0.45, (W - left - GAP * 2) / 2);
  };

  // Inicio 1: se mueven los límites entre paneles; nadie cambia de sector
  const enSuLugar = (W, H, active) => {
    const small = clamp(W * 0.255, 216, 290);
    if (active === PRIME) {
      const right = clamp(W * 0.36, 348, 412);
      return panels(W, H, W - GAP - right, H * 0.4, (right - GAP) / 2);
    }
    const right = W - small - GAP;
    if (active === OVER) return panels(W, H, small, H * 0.62, (right - GAP) / 2);
    const mate = clamp(right * 0.28, 178, 232);
    return panels(W, H, small, H * 0.22, active === TERR ? right - GAP - mate : mate);
  };

  // Inicio 2: la elegida ocupa una franja grande y las otras tres se reordenan a su alrededor
  const reordena = (W, H, active) => {
    const r = [];
    if (active === PRIME || active === OVER) {
      const side = clamp(W * 0.36, 330, 412), big = W - side - GAP, h = (H - GAP * 2) / 3;
      r[active] = box(active === PRIME ? 0 : side + GAP, 0, big, H);
      const others = active === PRIME ? [OVER, TERR, INTL] : [PRIME, TERR, INTL];
      others.forEach((c, i) => { r[c] = box(active === PRIME ? big + GAP : 0, i * (h + GAP), side, h); });
      return r;
    }
    const big = H * 0.62, h = H - big - GAP, w = (W - GAP * 2) / 3;
    r[active] = box(0, active === INTL ? 0 : h + GAP, W, big);
    const others = active === INTL ? [PRIME, TERR, OVER] : [PRIME, OVER, INTL];
    others.forEach((c, i) => { r[c] = box(i * (w + GAP), active === INTL ? big + GAP : 0, w, h); });
    return r;
  };

  const montar = distribute => (root, services) => {
    const large = src => src.replace('.webp', '-grande.webp');
    const icon = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    root.innerHTML = `
      <div class="bto-stage">${services.map((s, i) => `
        <article class="bto-card">
          <div class="bto-photo">
            <img src="${large(s.photo)}" alt="${s.alt}" width="1200" height="900" style="object-position:50% ${FOCUS[i]}%">
          </div>
          <svg class="bto-arc bto-arc-h" viewBox="0 0 560 72" preserveAspectRatio="none" aria-hidden="true"><path fill="#0A2D52" d="M0 72V54C150 2 370-8 560 32V72z"/><path fill="#F2AE30" d="M0 54C150 2 370-8 560 32 370-3 150 7 0 54z"/></svg>
          <svg class="bto-arc bto-arc-v" viewBox="0 0 72 370" preserveAspectRatio="none" aria-hidden="true"><path fill="#0A2D52" d="M72 0H54C2 100-8 245 32 370H72z"/><path fill="#F2AE30" d="M54 0C2 100-8 245 32 370-3 245 7 100 54 0z"/></svg>
          <button type="button" class="bto-hit" aria-pressed="false" aria-label="${s.name}. ${s.desc}"></button>
          <div class="bto-text bto-mini" aria-hidden="true"><b>${s.name}</b><span>${s.desc}</span></div>
          <div class="bto-text bto-full"><h3>${s.name}</h3><p>${s.desc}</p><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>
            <a href="#contacto" class="bto-cta" data-consult="${s.name}">Consultar servicio<span class="sr-only">: ${s.name}</span></a></div>
          <span class="bto-go" aria-hidden="true">${icon('M5 12h14M13 6l6 6-6 6')}</span>
          <span class="bto-less" aria-hidden="true">${icon('M6 6l12 12M18 6L6 18')}</span>
        </article>`).join('')}
      </div>
      <div class="bto-foot"><button type="button" class="bto-reset">${icon('M4 4h7v16H4zM15 4h5v6h-5zM15 14h5v6h-5z')}Ver todos</button></div>`;

    const stage = root.querySelector('.bto-stage'), reset = root.querySelector('.bto-reset');
    const cards = [...root.querySelectorAll('.bto-card')].map((el, i) => ({
      el, room: services[i].long ? 0.62 : 0.5, // parte de la tarjeta que puede ocupar el texto
      photo: el.querySelector('.bto-photo'), hit: el.querySelector('.bto-hit'),
      mini: el.querySelector('.bto-mini'), full: el.querySelector('.bto-full'), now: null, speed: {}, goal: null,
    }));
    const stageH = { now: null, speed: {}, goal: null };
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    let active = null;

    // Alto del texto con un ancho dado
    const tall = (el, w) => { el.style.width = w + 'px'; return el.offsetHeight; };

    // Distribución interna: foto arriba (columna) o a la izquierda (fila), y dónde va el texto
    const inside = (card, r, hero, row) => {
      if (hero) {
        const pad = r.w < 420 ? 24 : 34;
        if (row) {
          const pw = Math.round(r.w * 0.54), tw = r.w - pw - pad - 12;
          return { ...r, pw, ph: r.h, tx: pw + 12, ty: (r.h - tall(card.full, tw)) / 2, tw };
        }
        const tw = r.w - pad * 2, th = tall(card.full, tw), ph = r.h - th - 36;
        return { ...r, pw: r.w, ph, tx: pad, ty: ph + 4, tw };
      }
      const fit = desc => { card.mini.classList.toggle('no-desc', !desc); };
      if (row) {
        const pw = Math.round(r.w * (r.w <= 500 ? 0.4 : r.h > 124 ? 0.5 : 0.3)), pad = r.w > 500 ? 24 : 18, tw = r.w - pw - pad * 2 + 4;
        fit(true);
        let th = tall(card.mini, tw);
        if (th > r.h - 62) { fit(false); th = tall(card.mini, tw); }
        return { ...r, pw, ph: r.h, tx: pw + pad, ty: Math.max(14, (r.h - th) / 2 - (r.h < 230 ? 12 : 0)), tw, go: true };
      }
      const go = r.w >= 216, pad = go ? 20 : 15, tw = r.w - pad * 2 - (go ? 40 : 0);
      fit(true);
      let th = tall(card.mini, tw);
      if (!go || th + 36 > r.h * card.room) { fit(false); th = tall(card.mini, tw); }
      const ph = r.h - Math.max(th, go ? 34 : 0) - 34;
      return { ...r, pw: r.w, ph, tx: pad, ty: ph + 16, tw, go };
    };

    const plan = () => {
      const W = stage.clientWidth;
      const heroAt = active === null ? PRIME : active;
      if (matchMedia('(max-width:900px)').matches) { // lista vertical: cada una se abre en su lugar
        let y = 0;
        const goals = cards.map((c, i) => {
          const hero = i === heroAt, row = !hero || W > 620;
          const pad = W < 420 ? 24 : 34;
          const h = !hero ? 124 : row ? 340 : tall(c.full, W - pad * 2) + 36 + clamp(W * 0.58, 180, 300);
          const g = { ...inside(c, box(0, y, W, h), hero, row), hero, row };
          y += h + 14;
          return g;
        });
        return { goals, H: y - 14 };
      }
      const H = 600;
      const rects = active === null ? initial(W, H) : distribute(W, H, active);
      return { H, goals: cards.map((c, i) => {
        const r = rects[i], hero = i === heroAt, row = r.w / r.h > (hero ? 1.75 : 1.25);
        return { ...inside(c, r, hero, row), hero, row };
      }) };
    };

    const KEYS = ['x', 'y', 'w', 'h', 'pw', 'ph', 'tx', 'ty', 'tw'];
    const paint = () => {
      cards.forEach(({ el, photo, mini, full, now, goal }) => {
        el.style.transform = `translate(${now.x}px,${now.y}px)`;
        el.style.width = now.w + 'px';
        el.style.height = now.h + 'px';
        photo.style.width = now.pw + 'px';
        photo.style.height = now.ph + 'px';
        el.style.setProperty('--pw', now.pw + 'px');
        el.style.setProperty('--ph', now.ph + 'px');
        mini.style.transform = full.style.transform = `translate(${now.tx}px,${now.ty}px)`;
        if (!goal.hero) mini.style.width = now.tw + 'px';
      });
      stage.style.height = stageH.now.h + 'px';
    };

    // Resorte amortiguado: conserva la velocidad si se elige otra tarjeta a mitad de camino
    const STIFF = 105, DAMP = 19.5;
    const move = (o, keys, dt) => {
      let still = true;
      keys.forEach(k => {
        let v = o.speed[k] || 0, x = o.now[k];
        for (let t = 0; t < dt; t += 0.004) {
          v += ((o.goal[k] - x) * STIFF - v * DAMP) * 0.004;
          x += v * 0.004;
        }
        if (Math.abs(o.goal[k] - x) < 0.2 && Math.abs(v) < 4) { x = o.goal[k]; v = 0; } else still = false;
        o.now[k] = x;
        o.speed[k] = v;
      });
      return still;
    };
    let frame = 0, last = 0, hold = null;
    const step = t => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const still = [...cards.map(c => move(c, KEYS, dt)), move(stageH, ['h'], dt)].every(Boolean);
      paint();
      // En la lista, la tarjeta tocada queda quieta en pantalla aunque se cierre otra más arriba
      if (hold) window.scrollTo({ top: hold.scroll + hold.card.now.y - hold.y, behavior: 'instant' });
      frame = still ? 0 : requestAnimationFrame(step);
      if (still) hold = null;
    };
    ['wheel', 'touchmove'].forEach(e => addEventListener(e, () => { hold = null; }, { passive: true }));

    const update = animate => {
      const { goals, H } = plan();
      cards.forEach((c, i) => {
        const g = goals[i], cl = c.el.classList;
        c.goal = g;
        cl.toggle('is-hero', g.hero);
        cl.toggle('is-active', i === active);
        cl.toggle('is-row', g.row);
        cl.toggle('is-col', !g.row);
        cl.toggle('has-go', !g.hero && !!g.go);
        c.mini.classList.toggle('is-on', !g.hero);
        c.full.classList.toggle('is-on', g.hero);
        c.hit.setAttribute('aria-pressed', i === active);
      });
      stageH.goal = { h: H };
      reset.classList.toggle('is-on', active !== null);
      if (!animate || calm.matches || !stageH.now) {
        cancelAnimationFrame(frame);
        frame = 0;
        cards.forEach(c => { c.now = { ...c.goal }; c.speed = {}; });
        stageH.now = { h: H };
        stageH.speed = {};
        paint();
        if (hold) window.scrollTo({ top: hold.scroll + hold.card.now.y - hold.y, behavior: 'instant' });
        hold = null;
      } else {
        paint(); // las mediciones tocaron los anchos: se restituyen antes de animar
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
      }
    };

    const select = i => {
      const list = matchMedia('(max-width:900px)').matches;
      cards.forEach((c, n) => { c.el.style.zIndex = n === i ? 3 : n === active ? 2 : 1; });
      active = i === active ? null : i;
      hold = list && active !== null ? { card: cards[i], y: cards[i].now.y, scroll: scrollY } : null;
      update(true);
    };
    cards.forEach((c, i) => c.hit.addEventListener('click', () => select(i)));
    reset.addEventListener('click', () => {
      const back = cards[active].hit;
      select(active);
      back.focus({ preventScroll: true }); // el botón se oculta: el foco vuelve a la tarjeta
    });

    let width = 0;
    new ResizeObserver(() => {
      if (stage.clientWidth === width) return;
      width = stage.clientWidth;
      update(false);
    }).observe(stage);
    width = stage.clientWidth;
    update(false);
    if (document.fonts) document.fonts.ready.then(() => { if (!frame) update(false); });
  };

  Servicios[1] = { clase: 'bto', montar: montar(enSuLugar) };
  Servicios[2] = { clase: 'bto', montar: montar(reordena) };
})();
