// PRUEBA: selector entre versiones de Inicio (?inicio=1 a 4), que cambian solo el header (headers.js).
// También arma la sección Servicios oficial con los datos y fotos de index.html.
(() => {
  const asked = new URLSearchParams(location.search).get('inicio');
  const version = document.documentElement.dataset.inicio || asked;

  // Al ir al cotizador y volver, se mantiene la versión
  if (/^[1-4]$/.test(asked)) {
    document.querySelectorAll('a[href^="index.html"],a[href^="cotizar.html"]').forEach(a => {
      const [page, hash] = a.getAttribute('href').split('#');
      a.setAttribute('href', `${page}?inicio=${asked}${hash ? '#' + hash : ''}`);
    });
  }

  const base = document.querySelector('#servicios');
  if (!base) return; // cotizar.html

  const pick = document.createElement('nav');
  pick.className = 'inicio-pick';
  pick.setAttribute('aria-label', 'Versión de Inicio');
  pick.innerHTML = [['1', 'Camioncito'], ['2', 'Paquete'], ['3', 'Paquete con flecha'], ['4', 'Paquete 3D']]
    .map(([n, name]) => `<a href="?inicio=${n}&v=${document.documentElement.dataset.version}"${n === version ? ' aria-current="page"' : ''}><span>Inicio </span>${n}<span> — ${name}</span></a>`).join('');
  document.body.append(pick);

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
