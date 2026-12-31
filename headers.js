// PRUEBA: indicadores del menú en Inicio 2, 3 y 4. script.js avisa cada cambio de sección con el evento "stop".
(() => {
  const version = document.documentElement.dataset.inicio;
  if (!['2', '3', '4'].includes(version)) return; // Inicio 1: camioncito

  const route = document.querySelector('.route');
  const links = [...route.querySelectorAll('.nav-link')];
  const small = matchMedia('(max-width:1100px)'); // menú vertical
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const layer = document.createElement('div');
  layer.className = 'hdr';
  layer.setAttribute('aria-hidden', 'true');

  // Arranca, avanza y frena justo en la parada; si cambia el destino, conserva la velocidad
  const spring = (stiff, x = 0) => ({ x, v: 0, to: x, stiff });
  const run = (s, dt) => {
    const damp = 2 * Math.sqrt(s.stiff);
    for (let t = 0; t < dt; t += 0.004) {
      s.v += ((s.to - s.x) * s.stiff - s.v * damp) * 0.004;
      s.x += s.v * 0.004;
    }
    if (Math.abs(s.to - s.x) < 0.002 && Math.abs(s.v) < 0.01) { s.x = s.to; s.v = 0; return true; }
    return false;
  };
  // Centro de una parada (admite decimales) a lo largo del menú
  const along = p => small.matches ? (p + 0.5) * 46 : (p + 0.5) * route.clientWidth / 6;

  const designs = {
    // Contenedor aéreo (ULD) sobre una línea que se va completando
    2() {
      layer.innerHTML = `<span class="hdr-mark"><svg width="38" height="26" viewBox="0 0 38 26" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path fill="#fff" stroke="#fff" stroke-width="6" d="M3 3h32v13l-7 7H3z"/>
        <path fill="#E6EFF8" stroke="#0A2D52" stroke-width="2" d="M3 3h32v13l-7 7H3z"/>
        <path stroke="#0A2D52" stroke-width="1.5" d="M3 8h32M13.7 8v15M24.3 8v15"/>
        <path stroke="#F2AE30" stroke-width="2.4" d="M17 12.5h4"/></svg></span>`;
      const done = document.createElement('span');
      done.className = 'hdr-done';
      route.append(done);
      const mark = layer.firstChild, pos = spring(48);
      return {
        go(i) { pos.to = i; },
        springs: [pos],
        paint() {
          mark.style.top = small.matches ? '0' : 'var(--line-y)';
          mark.style.transform = small.matches ? `translate(33px,${along(pos.x)}px)` : `translateX(${along(pos.x)}px)`;
          route.style.setProperty('--done', pos.x / 5);
          links.forEach((a, n) => a.classList.toggle('is-past', n < pos.x - 0.1));
        },
      };
    },
    // Pallet aéreo con malla que vuela en arco de una parada a otra
    3() {
      layer.innerHTML = `<svg class="air-path" width="1" height="1"><path class="air-base"/><path class="air-trail"/></svg>
        <span class="hdr-mark"><svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path fill="#fff" stroke="#fff" stroke-width="5" d="M7 2h12l4 5v11H3V7z"/>
        <path fill="#0A2D52" stroke="#0A2D52" stroke-width="1.6" d="M7 2h12l4 5v8H3V7z"/>
        <path stroke="#fff" stroke-width=".9" opacity=".8" d="M3.5 9.5 10 2.5M4 15 16 2.5M10 15 21 4.5M16 15l6.5-6.5M22.5 9.5 16 2.5M22 15 10 2.5M16 15 5 4.5M10 15 3.5 8.5"/>
        <path stroke="#F2AE30" stroke-width="2.4" d="M2 18h22"/></svg></span>`;
      const [base, trail] = layer.querySelectorAll('path'), mark = layer.querySelector('.hdr-mark');
      const pos = spring(34);
      const trip = { from: 0, lift: 0, high: 0 };
      const LINE = 20;
      const lift = p => {
        const d = pos.to - trip.from;
        if (!d) return 0;
        const t = Math.max(0, Math.min(1, (p - trip.from) / d));
        return trip.lift * (1 - t) + trip.high * 4 * t * (1 - t);
      };
      const at = (p, h) => small.matches ? [33 - h * 1.5, along(p)] : [along(p), LINE - h];
      return {
        go(i) {
          trip.lift = lift(pos.x);
          trip.from = pos.x;
          pos.to = i;
          trip.high = Math.abs(i - pos.x) > 1.2 ? 12 : 9;
        },
        springs: [pos],
        paint(still) {
          let d = '';
          for (let i = 0; i < 5; i++) {
            const [x0, y0] = at(i, 0), [cx, cy] = at(i + 0.5, 18), [x1, y1] = at(i + 1, 0);
            d += `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
          }
          base.setAttribute('d', d);
          const [x, y] = at(pos.x, lift(pos.x));
          if (!still) {
            const pts = [];
            for (let k = 0; k <= 24; k++) { const p = trip.from + (pos.x - trip.from) * k / 24; pts.push(at(p, lift(p)).join(' ')); }
            trail.setAttribute('d', 'M' + pts.join('L'));
          }
          trail.classList.toggle('is-on', !still && Math.abs(pos.to - pos.x) > 0.06);
          const near = lift(pos.x + 0.02) - lift(pos.x - 0.02);
          const tilt = small.matches ? 0 : Math.max(-6, Math.min(6, -near * 9)) * Math.min(1, Math.abs(pos.v)); // nivelado al detenerse
          mark.style.transform = `translate(${x}px,${y}px) rotate(${tilt}deg)`;
        },
      };
    },
    // Cápsula inclinada como una cola de avión: el frente avanza y la parte de atrás lo alcanza
    4() {
      layer.innerHTML = `<span class="pill"><span class="pill-labels">${links.map(a => `<b>${a.textContent}</b>`).join('')}</span></span><span class="pill-dot"></span>`;
      const pill = layer.querySelector('.pill'), labels = layer.querySelector('.pill-labels'), dot = layer.querySelector('.pill-dot');
      const a = spring(60), b = spring(60);
      let stop = 0;
      const edges = i => {
        if (small.matches) return [i * 46 + 2, i * 46 + 44];
        const r = document.createRange();
        r.selectNodeContents(links[i]);
        const half = r.getBoundingClientRect().width / 2 + 15;
        return [along(i) - half, along(i) + half];
      };
      return {
        go(i) {
          const ahead = i >= stop;
          stop = i;
          [a.to, b.to] = edges(i);
          a.stiff = ahead ? 42 : 95;
          b.stiff = ahead ? 95 : 42;
        },
        springs: [a, b],
        resize() { [a.to, b.to] = edges(stop); },
        paint() {
          const size = b.x - a.x;
          if (small.matches) {
            Object.assign(pill.style, { width: '', height: size + 'px', transform: `translateY(${a.x}px)` });
            Object.assign(labels.style, { width: '', transform: `translateY(${-a.x}px)` });
            Object.assign(dot.style, { width: '', height: size + 'px', transform: `translateY(${a.x}px)` });
          } else {
            Object.assign(pill.style, { width: size + 'px', height: '', transform: `translateX(${a.x}px) skewX(-14deg)` });
            Object.assign(labels.style, { width: route.clientWidth + 'px', transform: `skewX(14deg) translateX(${-a.x}px)` });
            Object.assign(dot.style, { width: size - 16 + 'px', height: '', transform: `translateX(${a.x + 8}px)` });
          }
        },
      };
    },
  };

  const design = designs[version]();
  route.append(layer);
  let frame = 0, last = 0;
  const settle = () => {
    if (design.resize) design.resize();
    design.springs.forEach(s => { s.x = s.to; s.v = 0; });
    design.paint(true);
  };
  const step = t => {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    const still = design.springs.map(s => run(s, dt)).every(Boolean);
    design.paint(still);
    frame = still ? 0 : requestAnimationFrame(step);
  };
  route.addEventListener('stop', e => {
    design.go(e.detail);
    if (calm.matches) return settle();
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  });
  new ResizeObserver(() => { if (!frame) settle(); }).observe(route);
  small.addEventListener('change', settle);
  settle();
  if (document.fonts) document.fonts.ready.then(() => { if (!frame) settle(); });
})();
