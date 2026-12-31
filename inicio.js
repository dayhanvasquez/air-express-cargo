// PRUEBA: versiones de Inicio. La dirección (?inicio=1, 2 o 3; la 4 es la ruta dinámica anterior, guardada) decide qué sección de Servicios se ve.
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
  pick.innerHTML = [['1', 'Expansión'], ['2', 'Reorganización'], ['3', 'Centro de rutas']]
    .map(([n, name]) => `<a href="?inicio=${n}"${n === version ? ' aria-current="page"' : ''}>Inicio ${n}<span> — ${name}</span></a>`).join('');
  document.body.append(pick);

  const design = Servicios[version];
  if (!design) return; // 4: la sección de index.html queda tal cual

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
  // Textos propios de Inicio 1; las otras versiones usan los de index.html
  let head = base.querySelector('.svc-head').outerHTML;
  if (version === '1') {
    head = `<div class="svc-head">
      <div><span class="eyebrow">Lo que hacemos</span><h2>Nuestros servicios</h2></div>
      <div><p>Transporte aéreo, terrestre e internacional para tu carga.</p><p class="bto-hint">Selecciona un servicio para conocer más.</p></div>
    </div>`;
    const terrestre = services.find(s => s.name === 'Transporte Expreso Terrestre');
    terrestre.desc = 'Una alternativa terrestre para envíos que no requieren entrega urgente. Plazo de 4 a 5 días hábiles.';
    terrestre.long = true;
  }
  const section = document.createElement('section');
  section.className = design.clase;
  section.innerHTML = `<div class="container">${head}<div class="${{ bto: 'bto-wrap', hub: 'hub-panel' }[design.clase]}"></div></div>`;
  const boxArt = base.querySelector('.svc-box svg').outerHTML;
  // La reemplaza y toma su id: "Servicios" en el menú siempre lleva a la que se ve
  base.replaceWith(section);
  section.id = 'servicios';
  design.montar(section.querySelector('.container').lastElementChild, services, boxArt);
})();
