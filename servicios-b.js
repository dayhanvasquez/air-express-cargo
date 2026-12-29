// PRUEBA TEMPORAL: Servicios, Propuesta B (Centro de rutas).
// Lee nombres, textos y fotos de la Propuesta A (solo lectura), para que ambas digan lo mismo.
// Se carga antes que script.js: así el botón queda conectado al mismo formulario de Contacto.
(() => {
  const root = document.querySelector('.hub-panel');
  const source = [...document.querySelectorAll('#servicios .svc')];
  if (!root || !source.length) return;

  // Resumen corto de cada opción, tomado de la misma información de las tarjetas
  const brief = {
    'Aéreo Prime': '24 a 48 horas',
    'Aéreo Overnight': 'Menos de 24 horas',
    'Transporte Expreso Terrestre': '4 a 5 días hábiles',
    'Transporte Internacional': 'Importación y exportación',
  };
  const services = source.map(s => {
    const img = s.querySelector('.svc-photo img');
    return {
      name: s.dataset.service,
      desc: s.querySelector('.svc-body > p').textContent,
      items: [...s.querySelectorAll('.svc-more li')].map(li => li.textContent),
      photo: img.getAttribute('src'),
      alt: img.alt,
    };
  });

  root.innerHTML = `
    <div class="hub-side">
      <h3>¿Por qué ruta se mueve tu carga?</h3>
      <div class="hub-list">
        <span class="hub-glow" aria-hidden="true"></span>
        <svg class="hub-route" aria-hidden="true"><path class="hub-base"/><path class="hub-done"/>${services.map(() => '<circle r="6"/>').join('')}</svg>
        ${services.map(s => `<button type="button" class="hub-opt">
          <img src="${s.photo}" alt="" width="960" height="480" loading="lazy">
          <span><b>${s.name}</b><small>${brief[s.name] || ''}</small></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>`).join('')}
        <span class="hub-box" aria-hidden="true">${document.querySelector('#servicios .svc-box svg').outerHTML}</span>
      </div>
    </div>
    <div class="hub-detail">
      <div class="hub-photo">${services.map(s => `<img src="${s.photo.replace('.webp', '-grande.webp')}" alt="${s.alt}" width="1200" height="900" loading="lazy">`).join('')}</div>
      <div class="hub-texts" aria-live="polite">
        ${services.map(s => `<div class="hub-text"><h3>${s.name}</h3><p>${s.desc}</p><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}
      </div>
      <div class="hub-foot"><a href="#contacto" class="hub-cta">Consultar servicio<span class="sr-only"></span></a></div>
    </div>`;

  const all = q => [...root.querySelectorAll(q)];
  const opts = all('.hub-opt'), dots = all('.hub-route circle');
  const list = root.querySelector('.hub-list'), detail = root.querySelector('.hub-detail');
  const base = root.querySelector('.hub-base'), done = root.querySelector('.hub-done');
  const box = root.querySelector('.hub-box'), boxArt = box.firstElementChild;
  const cta = root.querySelector('.hub-cta'), glow = root.querySelector('.hub-glow');
  boxArt.setAttribute('width', 42);
  boxArt.setAttribute('height', 42);
  let active = 0, stops = [], total = 0;

  const place = secs => {
    list.style.setProperty('--trip', secs + 's');
    box.style.offsetDistance = stops[active] + 'px';
    done.style.strokeDashoffset = total - stops[active];
    glow.style.height = opts[active].offsetHeight + 'px';
    glow.style.transform = `translateY(${opts[active].offsetTop}px)`;
  };
  // Curva suave que pasa por el centro real de cada opción
  const draw = () => {
    const mid = root.querySelector('.hub-route').clientWidth / 2, sway = mid * 0.22;
    const pts = opts.map((o, i) => [mid + (i % 2 ? sway : -sway), o.offsetTop + o.offsetHeight / 2]);
    const seg = ([x1, y1], [x2, y2]) => `C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
    const first = [mid, 0], last = [mid, list.offsetHeight];
    let d = `M${first}`, prev = first;
    stops = pts.map((p, i) => {
      d += seg(prev, p);
      prev = p;
      dots[i].setAttribute('cx', p[0]);
      dots[i].setAttribute('cy', p[1]);
      base.setAttribute('d', d);
      return base.getTotalLength();
    });
    d += seg(prev, last);
    base.setAttribute('d', d);
    done.setAttribute('d', d);
    total = base.getTotalLength();
    done.style.strokeDasharray = `${total} ${total}`;
    box.style.offsetPath = `path("${d}")`;
    place(0);
  };
  const render = () => {
    opts.forEach((o, i) => o.setAttribute('aria-pressed', i === active));
    all('.hub-text').forEach((t, i) => t.classList.toggle('is-on', i === active));
    all('.hub-photo img').forEach((m, i) => {
      m.classList.toggle('is-on', i === active);
      m.setAttribute('aria-hidden', i !== active);
    });
    cta.dataset.consult = services[active].name;
    cta.querySelector('.sr-only').textContent = ': ' + services[active].name;
  };
  opts.forEach((o, i) => o.addEventListener('click', () => {
    const steps = Math.abs(i - active);
    active = i;
    render();
    if (steps) place(0.6 + steps * 0.2);
    // En pantallas angostas el detalle va debajo: se acerca lo justo para que se vea completo
    if (matchMedia('(max-width:860px)').matches) detail.scrollIntoView({ block: 'nearest' });
  }));
  render();
  new ResizeObserver(draw).observe(list);
})();
