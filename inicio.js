// Arma la sección Servicios oficial con los datos y fotos de index.html.
(() => {
  const base = document.querySelector('#servicios');
  const services = [...base.querySelectorAll('.svc')].map(s => {
    const img = s.querySelector('.svc-photo img');
    return {
      name: s.dataset.service,
      desc: s.querySelector('.svc-body > p').textContent,
      items: [...s.querySelectorAll('.svc-more li')].map(li => li.textContent),
      photo: img.getAttribute('src'),
      alt: img.alt,
    };
  });
  const terrestre = services.find(s => s.name === 'Transporte Expreso Terrestre');
  terrestre.desc = 'Una alternativa terrestre para envíos que no requieren entrega urgente. Plazo de 4 a 5 días hábiles.';
  terrestre.long = true;
  const section = document.createElement('section');
  section.className = 'bto';
  section.innerHTML = `<div class="container">
    <div class="svc-head">
      <div><span class="eyebrow">Lo que hacemos</span><h2>Nuestros servicios</h2></div>
      <div><p>Transporte aéreo, terrestre e internacional para tu carga.</p><p class="bto-hint">Selecciona un servicio para conocer más.</p></div>
    </div>
    <div class="bto-wrap"></div></div>`;
  // Reemplaza a la de index.html y toma su id: "Servicios" en el menú lleva a ella
  base.replaceWith(section);
  section.id = 'servicios';
  Servicios.montar(section.querySelector('.bto-wrap'), services);
})();
