// PRUEBA TEMPORAL: Servicios, Propuesta B (diseño híbrido).
// Lee nombres, textos y fotos de la Propuesta A (solo lectura), para que ambas digan lo mismo.
// Se carga antes que script.js: así el botón queda conectado al mismo formulario de Contacto.
(() => {
  const root = document.querySelector('.hyb-grid');
  const source = [...document.querySelectorAll('#servicios .svc')];
  if (!root || !source.length) return;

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
  const large = src => src.replace('.webp', '-grande.webp');

  root.innerHTML = `
    <article class="hyb-main">
      <div class="hyb-photo">
        ${services.map(s => `<img src="${large(s.photo)}" alt="${s.alt}" width="1200" height="900" loading="lazy">`).join('')}
        <svg class="hyb-arc" viewBox="0 0 560 76" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#0A2D52" d="M0 76V58C150 4 370-8 560 34V76z"/>
          <path fill="#F2AE30" d="M0 58C150 4 370-8 560 34 370-3 150 9 0 58z"/>
        </svg>
      </div>
      <div class="hyb-info">
        <div class="hyb-stack" aria-live="polite">
          ${services.map(s => `<div class="hyb-text"><h3>${s.name}</h3><p>${s.desc}</p><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}
        </div>
        <a href="#contacto" class="hyb-cta">Consultar servicio<span class="sr-only"></span></a>
      </div>
    </article>
    <div class="hyb-side">
      ${[0, 1, 2].map(k => {
        // Las secundarias siguen el orden original sin el activo: el lugar k solo puede mostrar k o k+1
        const pair = [services[k], services[k + 1]];
        return `<button type="button" class="hyb-card">
          <span class="hyb-photo">${pair.map(s => `<img src="${s.photo}" alt="" width="960" height="480" loading="lazy">`).join('')}</span>
          <span class="hyb-body hyb-stack">${pair.map(s => `<span class="hyb-text"><span class="hyb-name">${s.name}</span><span class="hyb-desc">${s.desc}</span></span>`).join('')}</span>
          <span class="hyb-go" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </button>`;
      }).join('')}
    </div>`;

  const main = root.querySelector('.hyb-main');
  const cta = root.querySelector('.hyb-cta');
  const cards = [...root.querySelectorAll('.hyb-card')];
  let active = 0;

  const show = (box, n) => ['.hyb-photo img', '.hyb-text'].forEach(q =>
    box.querySelectorAll(q).forEach((el, i) => {
      el.classList.toggle('is-on', i === n);
      if (el.tagName === 'IMG') el.setAttribute('aria-hidden', i !== n);
    }));
  const render = () => {
    show(main, active);
    cards.forEach((card, k) => show(card, k < active ? 0 : 1));
    cta.dataset.consult = services[active].name;
    cta.querySelector('.sr-only').textContent = ': ' + services[active].name;
  };
  cards.forEach((card, k) => card.addEventListener('click', () => {
    active = k < active ? k : k + 1;
    render();
    // En celular la principal queda más arriba: la mostramos si no está a la vista
    if (window.innerWidth <= 900 && main.getBoundingClientRect().top < 60) main.scrollIntoView();
  }));
  render();
})();
