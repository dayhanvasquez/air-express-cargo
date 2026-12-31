// Air Express Cargo — interacciones del sitio
const CONTACT_EMAIL = 'contacto@airexpresscargo.cl';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Año del footer
$$('#year').forEach(el => (el.textContent = new Date().getFullYear()));

// ---------- Header "Ruta + Sticky" ----------
const header = $('#header');
const nav = $('#nav');
const menuBtn = $('#menuBtn');
const clientPop = $('#clientPop');
const clientBtns = $$('[data-client-access]');

// Compacta la barra al bajar
const updateSticky = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', updateSticky, { passive: true });
updateSticky();

// Panel del menú (celular y tablet) y aviso de acceso clientes
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}
function toggleClientPop(open) {
  clientPop.hidden = !open;
  clientBtns.forEach(b => b.setAttribute('aria-expanded', open));
}
menuBtn.addEventListener('click', () => {
  toggleClientPop(false);
  toggleMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) $('.nav-link', nav).focus({ preventScroll: true });
});
clientBtns.forEach(b => b.addEventListener('click', () => {
  toggleClientPop(clientPop.hidden);
}));
// Al tocar una sección el panel sigue abierto, para ver viajar al furgón.
// Se cierra con la X, tocando fuera o al deslizar la página con el dedo.
document.addEventListener('click', e => {
  if (!e.target.closest('.nav, #menuBtn')) toggleMenu(false);
  if (e.target.closest('.nav-link') || !e.target.closest('.header')) toggleClientPop(false);
});
['touchmove', 'wheel'].forEach(ev => document.addEventListener(ev, e => {
  if (nav.classList.contains('open') && !e.target.closest('.header')) toggleMenu(false);
}, { passive: true }));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (nav.classList.contains('open')) { toggleMenu(false); menuBtn.focus(); }
  if (!clientPop.hidden) { toggleClientPop(false); clientBtns.find(b => b.offsetParent)?.focus(); }
});

// Furgón: --stop es la parada (0 a 4); el CSS anima el recorrido en 900 ms
const navLinks = $$('.nav-link');
const route = $('.route');
const vanTrack = $('.van-track');
let currentStop = 0;
let vanTimer;
function goToStop(i) {
  navLinks.forEach((a, n) => {
    a.classList.toggle('active', n === i);
    if (n === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
  if (i === currentStop) return;
  navLinks.forEach((a, n) => a.classList.toggle('is-here', n === i));
  vanTrack.classList.toggle('is-reverse', i < currentStop);
  vanTrack.classList.add('is-moving');
  route.style.setProperty('--stop', i);
  currentStop = i;
  clearTimeout(vanTimer);
  vanTimer = setTimeout(() => vanTrack.classList.remove('is-moving', 'is-reverse'), 900);
}

// Sección visible -> parada. Solo en la portada: el cotizador no es una parada de la ruta.
if ($('#rastrear')) {
  const stops = navLinks
    .map((a, i) => ({ i, el: document.getElementById(a.dataset.section || a.hash.slice(1) || 'rastrear') }))
    .filter(s => s.el)
    .sort((a, b) => a.el.offsetTop - b.el.offsetTop); // orden real en la página
  const visibleStop = () => {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return stops[stops.length - 1].i;
    const y = window.innerHeight * 0.4;
    return stops.reduce((cur, s) => (s.el.getBoundingClientRect().top <= y ? s.i : cur), stops[0].i);
  };
  let traveling = false; // true mientras dura el scroll iniciado por un enlace
  let settleTimer, spyTimer, candidate = null;
  const settle = ms => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { traveling = false; goToStop(visibleStop()); }, ms);
  };
  // Al elegir un destino, el furgón va directo, sin detenerse en las secciones intermedias
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    // Contacto y Cobertura no tienen parada propia: el furgón va a la anterior
    const target = a && document.getElementById(a.hash.slice(1) || 'rastrear');
    const stop = target && stops.filter(s => s.el.offsetTop <= target.offsetTop).pop();
    if (!stop) return;
    traveling = true;
    clearTimeout(spyTimer); candidate = null;
    goToStop(stop.i);
    settle(400);
  });
  window.addEventListener('scroll', () => {
    if (traveling) return settle(150);
    const v = visibleStop();
    if (v === candidate) return;
    candidate = v;
    clearTimeout(spyTimer);
    spyTimer = setTimeout(() => { goToStop(v); candidate = null; }, 120);
  }, { passive: true });
  goToStop(0);
  window.addEventListener('load', () => goToStop(visibleStop()));
}

// Pestañas del hero
function openTab(name) {
  $$('.tab').forEach(t => {
    const on = t.dataset.tab === name;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on);
  });
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
}
$$('.tab').forEach(t => t.addEventListener('click', () => openTab(t.dataset.tab)));
$$('[data-open-tab]').forEach(a => a.addEventListener('click', () => openTab(a.dataset.openTab)));

// Rastreo (sin backend: deriva al ejecutivo)
const trackForm = $('#trackForm');
if (trackForm) {
  trackForm.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#trackNum').value.trim();
    const box = $('#trackResult');
    box.innerHTML = `<strong>Guía ${n.replace(/[<>&"]/g, '')}</strong><br>El seguimiento en línea estará disponible pronto. Mientras tanto, escríbenos a <a href="mailto:${CONTACT_EMAIL}?subject=Seguimiento%20${encodeURIComponent(n)}" style="color:#005BAA;font-weight:600">${CONTACT_EMAIL}</a> y te informamos el estado.`;
    box.classList.add('show');
  });
}

// Contacto
const contactForm = $('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const service = contactForm.dataset.service || '';
    const body = `${service ? `Servicio consultado: ${service}\n` : ''}Nombre: ${$('#cName').value}\nEmpresa: ${$('#cCompany').value}\nCorreo: ${$('#cEmail').value}\nTeléfono: ${$('#cPhone').value}\n\n${$('#cMsg').value}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contacto web - ' + (service ? service + ' - ' : '') + $('#cName').value)}&body=${encodeURIComponent(body)}`;
    $('#contactOk').style.display = 'block';
  });
}

// ---------- Cotizador ----------
// VALORES FICTICIOS DE PRUEBA: reemplazar por la tabla real de tarifas.
const SERVICES = [
  { id: 'terrestre', name: 'Envío terrestre', badge: 'Más económico', base: 6000, perKg: 450,
    time: '4 a 5 días hábiles', detail: 'Salida todos los viernes. La opción más barata cuando no hay apuro.', maxKg: null },
  { id: 'prime', name: 'Aéreo Prime', badge: null, base: 12000, perKg: 1400,
    time: '24 a 48 horas', detail: 'Por avión, desde el retiro de tu carga.', maxKg: 110 },
  { id: 'overnight', name: 'Aéreo Overnight', badge: 'Más rápido', base: 16000, perKg: 1900,
    time: 'Menos de 24 horas', detail: 'Llega al día siguiente. Bultos de hasta 25 kg.', maxKg: 25 },
];
// Factor ficticio por ciudad (lejanía / acceso)
const CITY_FACTOR = { 'Santiago': 1, 'Punta Arenas': 1, 'Puerto Natales': 1.15, 'Porvenir': 1.2, 'Puerto Williams': 1.45, 'Coyhaique': 0.9 };
const clp = n => '$' + (Math.round(n / 10) * 10).toLocaleString('es-CL');

const calcForm = $('#calcForm');
if (calcForm) {
  const num = id => parseFloat(($(id).value || '').replace(',', '.'));
  function calculate() {
    const origen = $('#qOrigen').value, destino = $('#qDestino').value;
    const alto = num('#qAlto'), largo = num('#qLargo'), ancho = num('#qAncho'), peso = num('#qPeso');
    const err = $('#calcError');
    let msg = '';
    if (origen === destino) msg = 'El origen y el destino deben ser distintos.';
    else if (![alto, largo, ancho, peso].every(v => v > 0)) msg = 'Ingresa alto, largo, ancho y peso mayores a cero.';
    err.textContent = msg; err.classList.toggle('show', !!msg);
    if (msg) { showResults(false); return false; }
    $('#ratesSub').textContent = `${origen} → ${destino}`;

    const volKg = (alto * largo * ancho) / 6000;
    const kg = Math.max(peso, volKg);
    const factor = Math.max(CITY_FACTOR[origen], CITY_FACTOR[destino]);
    const maxSide = Math.max(alto, largo, ancho);

    $('#rates').innerHTML = SERVICES.map(s => {
      let blocked = '';
      if (s.maxKg && peso > s.maxKg) blocked = `Disponible para bultos de hasta ${s.maxKg} kg.`;
      else if (s.id !== 'terrestre' && maxSide > 100) blocked = 'Por avión, ningún lado puede superar 1 metro.';
      const price = (s.base + kg * s.perKg) * factor;
      const subject = encodeURIComponent(`Solicitud ${s.name}: ${origen} → ${destino}`);
      const body = encodeURIComponent(`Servicio: ${s.name}\nRuta: ${origen} → ${destino}\nMedidas: ${alto} x ${largo} x ${ancho} cm\nPeso: ${peso} kg\nTarifa referencial: ${clp(price)}\n\nNombre:\nEmpresa:\nTeléfono:\nDirección de retiro:`);
      return `<article class="rate rate-${s.id}${blocked ? ' rate-off' : ''}">
        ${s.badge ? `<span class="rate-badge">${s.badge}</span>` : ''}
        <h3>${s.name}</h3>
        <p class="rate-time">${s.time}</p>
        ${blocked ? `<p class="rate-price rate-na">No disponible</p><p class="rate-detail">${blocked}</p>`
          : `<p class="rate-price">${clp(price)}</p><p class="rate-detail">${s.detail}</p>
             <a class="btn btn-primary rate-btn" href="mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}">Solicitar</a>`}
      </article>`;
    }).join('');
    $('#rates').insertAdjacentHTML('beforeend', `<p class="rate-kg">Peso cobrado: <strong>${kg.toLocaleString('es-CL', { maximumFractionDigits: 1 })} kg</strong>${volKg > peso ? ' (volumétrico)' : ''}</p>`);
    return true;
  }
  const results = $('#results');
  const submitBtn = $('.calc-btn', calcForm);
  function showResults(on) {
    results.hidden = !on;
    $('.calc-layout').classList.toggle('has-results', on);
    submitBtn.textContent = on ? 'Volver a cotizar' : 'Cotizar';
  }
  calcForm.addEventListener('submit', e => {
    e.preventDefault();
    if (calculate()) {
      showResults(true);
      // En pantallas angostas las tarifas quedan debajo: bajamos hasta ellas
      if (window.innerWidth <= 980) results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

// ---------- Servicios: ruta horizontal + bulto ----------
const svcMap = $('#svcMap');
if (svcMap) {
  const svcs = $$('.svc', svcMap);
  const box = $('.svc-box', svcMap);
  const line = $('.route-line', svcMap);
  const side = $('.route-side', svcMap);
  const tip = $('.route-tip', svcMap);
  let at = 0;
  let stops = [0, 0, 0, 0];

  // Traza la ruta con la posición real de las tarjetas. Pasa por detrás de ellas y deja
  // guardado en qué punto de la línea se detiene el bulto, siempre fuera de la tarjeta.
  function drawRoute() {
    const o = svcMap.getBoundingClientRect();
    const pageW = document.documentElement.clientWidth;
    const L = -o.left - 4, R = pageW - o.left;
    const c = svcs.map(s => {
      const r = s.getBoundingClientRect();
      const x = r.left - o.left, t = r.top - o.top;
      const gap = (r.height - parseFloat(getComputedStyle(s).getPropertyValue('--rest'))) / 2;
      return { l: x, r: x + r.width, t: t + gap, b: t + r.height - gap, top: t, bottom: t + r.height, at: f => x + r.width * f };
    });
    const [a, b, d, e] = c;
    const cols = a.top === d.top ? 4 : a.top === b.top ? 2 : 1; // según cómo las distribuyó el CSS
    const IN = 0.3, OUT = 0.68, CLEAR = 29; // CLEAR: del borde de la tarjeta expandida al centro del bulto
    const parts = [], marks = [];
    const go = s => parts.push(s);
    // El bulto para al llegar a una tarjeta (dir -1) o al salir de ella (dir 1), por arriba o por abajo
    const stop = (card, dir, side = 'top') => marks.push({ n: parts.length, card, dir, side });
    const arc = (x1, x2, y, k) => go(`C${x1} ${y + k} ${x2} ${y + k} ${x2} ${y}`);
    const pass = (x1, y1, x2, y2) => { const m = (y1 + y2) / 2; go(`C${x1} ${m} ${x2} ${m} ${x2} ${y2}`); };
    const edges = [], y0 = card => card.t - card.top + 80;

    if (cols === 1) {
      go(`M${L} ${a.top - 36}L${a.at(OUT) - 90} ${a.top - 36}`);
      go(`C${a.at(OUT) - 20} ${a.top - 36} ${a.at(OUT)} ${a.top - 36} ${a.at(OUT)} ${a.t}`); stop(a, -1);
      c.forEach((k, i) => {
        const x = k.at(i % 2 ? IN : OUT), next = c[i + 1];
        edges.push(['top', i % 2 ? IN : OUT]);
        go(`L${x} ${k.b}`);
        if (next) { pass(x, k.b, next.at(i % 2 ? OUT : IN), next.t); stop(next, -1); }
        else go(`C${x} ${k.b + 40} ${x + 60} ${k.b + 40} ${R + 4} ${k.b + 40}`);
      });
    } else {
      const y1 = a.t + 80;
      const LIFT = ((a.t - a.top + 62) * 4) / 3; // el arco sobresale 62 px de la tarjeta expandida
      go(`M${L} ${y1}L${a.l + 20} ${y1}`);
      go(`C${a.at(OUT)} ${y1} ${a.at(OUT)} ${y1} ${a.at(OUT)} ${a.t}`); stop(a, 1);
      arc(a.at(OUT), b.at(IN), a.t, -LIFT); stop(b, -1);
      edges.push(['left'], ['top', IN]);
      if (cols === 4) {
        pass(b.at(IN), b.t, b.at(OUT), b.b);
        arc(b.at(OUT), d.at(IN), b.b, LIFT); stop(d, -1, 'bottom');
        pass(d.at(IN), d.b, d.at(OUT), d.t);
        arc(d.at(OUT), e.at(IN), d.t, -LIFT); stop(e, -1);
        go(`C${e.at(IN)} ${y1} ${e.at(IN)} ${y1} ${e.r - 20} ${y1}`);
        edges.push(['bottom', IN], ['top', IN]);
      } else {
        go(`L${b.at(IN)} ${b.b}`);
        pass(b.at(IN), b.b, d.at(OUT), d.t); stop(d, -1);
        go(`L${d.at(OUT)} ${d.b}`);
        arc(d.at(OUT), e.at(IN), d.b, LIFT); stop(e, -1, 'bottom');
        go(`C${e.at(IN)} ${d.t + 80} ${e.at(IN)} ${d.t + 80} ${e.r - 20} ${d.t + 80}`);
        edges.push(['top', OUT], ['bottom', IN]);
      }
      // Sale hacia la derecha: con flecha si hay margen, o hasta el borde de la pantalla
      const y = cols === 4 ? y1 : d.t + 80, room = R - e.r, end = room > 70 ? e.r + Math.min(room - 24, 96) : R + 4;
      go(`L${end} ${y}`);
      tip.setAttribute('d', room > 70 ? `M${end - 9} ${y - 8}L${end} ${y}L${end - 9} ${y + 8}` : '');
    }
    if (cols === 1) tip.setAttribute('d', '');

    stops = marks.map((m, i) => {
      line.setAttribute('d', parts.slice(0, m.n + (m.dir > 0 ? 1 : 0)).join(''));
      const end = line.getTotalLength();
      line.setAttribute('d', parts.slice(0, m.n).join(''));
      const from = line.getTotalLength(), up = m.side === 'top' ? -1 : 1, edge = m.card[m.side];
      // Avanza por la curva hasta quedar a "far" px del borde de la tarjeta expandida
      const seek = far => {
        line.setAttribute('d', parts.slice(0, m.n + (m.dir > 0 ? 1 : 0)).join(''));
        let n = from;
        while (n > 0 && n <= end && (line.getPointAtLength(n).y - edge) * up < far) n += m.dir;
        return n;
      };
      const s = svcs[i], [side, x = 0] = edges[i];
      s.dataset.edge = side;
      s.style.setProperty('--ny', y0(m.card) + 'px');
      s.style.setProperty('--nx', x * 100 + '%');
      if (m.dir < 0) s.style.setProperty('--nx-on', line.getPointAtLength(seek(0)).x - m.card.l + 'px');
      return seek(CLEAR);
    });
    const path = parts.join('');
    line.setAttribute('d', path);
    // Segundo trazo: copia paralela a 5 px, para que la línea doble sea pareja en las curvas
    const total = line.getTotalLength(), pts = [];
    for (let n = 0; n <= total; n += 6) {
      const p = line.getPointAtLength(n), q = line.getPointAtLength(Math.min(n + 1, total)), z = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      pts.push(`${(p.x + ((q.y - p.y) / z) * 5).toFixed(1)} ${(p.y - ((q.x - p.x) / z) * 5).toFixed(1)}`);
    }
    side.setAttribute('d', 'M' + pts.join('L'));

    box.style.setProperty('--trip', '0s'); // al redimensionar se reubica sin animar
    box.style.offsetPath = `path("${path}")`;
    box.style.offsetDistance = stops[at] + 'px';
    box.classList.add('is-ready');
  }
  function selectService(i) {
    if (i === at) return;
    box.style.setProperty('--trip', [0, 1, 1.5, 1.9][Math.abs(i - at)] + 's');
    at = i;
    svcs.forEach((s, n) => {
      s.classList.toggle('is-active', n === i);
      $('.svc-name', s).setAttribute('aria-expanded', n === i);
    });
    box.style.offsetDistance = stops[i] + 'px';
  }
  svcs.forEach((s, i) => {
    let t;
    s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') t = setTimeout(() => selectService(i), 140); });
    s.addEventListener('pointerleave', () => clearTimeout(t));
    s.addEventListener('click', () => selectService(i));
    $('.svc-name', s).addEventListener('focus', e => { if (e.target.matches(':focus-visible')) selectService(i); });
  });
  new ResizeObserver(drawRoute).observe(svcMap);
}

// "Consultar servicio": usa el formulario de Contacto y nunca pisa lo que escribió el cliente
const consultTag = $('#consultTag');
if (consultTag) {
  const msg = $('#cMsg'), ask = $('#consultAsk');
  let suggested = '', pending = '';
  const setService = name => {
    contactForm.dataset.service = name;
    $('#consultName').textContent = name;
    consultTag.hidden = !name;
  };
  const fill = text => { msg.value = suggested = text; };
  $$('[data-consult]').forEach(a => a.addEventListener('click', e => {
    const name = a.dataset.consult;
    pending = a.dataset.consultMsg || `Hola, quisiera recibir más información sobre el servicio ${name} de Air Express Cargo. Me gustaría conocer las condiciones y disponibilidad del servicio.`;
    setService(name);
    const own = msg.value.trim() && msg.value !== suggested;
    if (!own) fill(pending);
    ask.hidden = !own || msg.value.includes(pending);
    // En celular el formulario queda bajo los datos de contacto: vamos directo a él
    if (window.innerWidth <= 980) { e.preventDefault(); contactForm.scrollIntoView(); }
  }));
  ask.addEventListener('click', e => {
    const choice = e.target.dataset.ask;
    if (!choice) return;
    if (choice === 'replace') fill(pending);
    if (choice === 'add') msg.value = msg.value.trimEnd() + '\n\n' + pending;
    ask.hidden = true;
    msg.focus();
  });
  $('#consultClear').addEventListener('click', () => {
    if (msg.value === suggested) fill('');
    setService('');
    ask.hidden = true;
    msg.focus();
  });
}
