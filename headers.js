// PRUEBA: cambia el camioncito del menú por un paquete en Inicio 2, 3 y 4. El movimiento es el mismo de script.js.
(() => {
  // mid: centro de la caja dentro del dibujo, para que quede justo sobre la parada
  const packs = {
    // De frente, con líneas de velocidad que entran en la caja
    2: { mid: 36, w: 50, art: `
      <path class="pack-gap" fill="#fff" d="M6 9.5h18v9H6z"/>
      <path fill="#fff" stroke="#0A2D52" stroke-width="2" d="M24 9v16.5h24V9l-3.5-7h-17z"/>
      <path stroke="#0A2D52" stroke-width="2" d="M24 9h24"/>
      <path fill="#F2AE30" stroke="#0A2D52" stroke-width="1.5" d="M33.7 2h4.6l.7 7v6h-6V9z"/>
      <path stroke="#0A2D52" stroke-width="1.6" d="M27.5 19h3.4v3.2h-3.4zM41 22.2h3.5M41 19h3.5"/>
      <g class="van-speed pack-h" stroke="#005BAA" stroke-width="2"><path d="M10 12.5h18"/><path d="M14 16h12"/><path d="M8 21.5h12"/></g>` },
    // De frente, entre líneas de velocidad y una flecha
    3: { mid: 25, w: 56, art: `
      <path class="pack-gap" fill="#fff" d="M-2 8.5h16v11H-2z"/>
      <path fill="#fff" stroke="#0A2D52" stroke-width="2" d="M14 9v16.5h22V9l-3.2-7H17.2z"/>
      <path stroke="#0A2D52" stroke-width="2" d="M14 9h22"/>
      <path fill="#F2AE30" stroke="#0A2D52" stroke-width="1.5" d="M22.9 2h4.2l.7 7v6L25 13l-2.8 2V9z"/>
      <path stroke="#0A2D52" stroke-width="1.6" d="M29.5 19h3v3h-3z"/>
      <path class="pack-gap" fill="#fff" stroke="#fff" stroke-width="5" d="M40 11.5h5V7l8 7-8 7v-4.5h-5z"/>
      <path class="pack-h" fill="#005BAA" stroke="#005BAA" stroke-width="1.5" d="M40 11.5h5V7l8 7-8 7v-4.5h-5z"/>
      <g class="van-speed pack-h" stroke="#005BAA" stroke-width="2"><path d="M0 10.5h10"/><path d="M5 14h5"/><path d="M2.5 17.5h7.5"/></g>` },
    // En perspectiva, con el costado abierto hacia las líneas de velocidad
    4: { mid: 32, w: 46, top: [-1, 1.5], art: `
      <path class="pack-gap" fill="#fff" d="M2 8.5h18v11.5H2z"/>
      <path fill="#fff" d="M32 1.5 44 7v13.5L32 26.5 20 20.5V7z"/>
      <path fill="#E6EFF8" d="M32 12.5 44 7v13.5l-12 6z"/>
      <path fill="#F2AE30" d="m24.3 5 12 5.5v5.2l3.4-1.6V8.9L27.7 3.4z"/>
      <path stroke="#0A2D52" stroke-width="2" d="M20 9V7l12-5.5L44 7v13.5l-12 6-12-6v-1M20 7l12 5.5L44 7M32 12.5v14"/>
      <path class="pack-v" stroke="#0A2D52" stroke-width="2" d="M20 7v14"/>
      <g class="van-speed pack-h" stroke="#005BAA" stroke-width="2"><path d="M8 10.5h14"/><path d="M4 14.3h16"/><path d="M9 18h13"/></g>` },
  };
  // En el menú vertical del celular las líneas van a lo largo de la ruta, que pasa por el medio
  const lines = ({ mid }, y) => `<g class="van-speed pack-v" stroke="#005BAA" stroke-width="2">${
    [[-9, 6, y[1]], [-4.5, 10, y[0]], [4.5, 8, y[0]], [9, 5, y[1]]].map(([x, long, end]) => `<path d="M${mid + x} ${end - long}V${end}"/>`).join('')}</g>`;
  const pack = packs[document.documentElement.dataset.inicio];
  const van = document.querySelector('.van');
  if (!pack) { // Inicio 1: camioncito; en el menú vertical se ve desde arriba, con la cabina hacia adelante
    van.insertAdjacentHTML('beforeend', `<svg class="van-v" width="20" height="32" viewBox="0 0 20 32" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g class="van-speed" stroke="#F2AE30" stroke-width="2"><path d="M3 -8V-3"/><path d="M6.5 -11V-3"/><path d="M13.5 -10V-3"/><path d="M17 -7V-3"/></g>
      <path stroke="#0A2D52" stroke-width="2.4" d="M1.5 28.5h17"/>
      <path stroke="#0A2D52" stroke-width="2" d="M10 18v6"/>
      <rect x="1.5" y="-1" width="17" height="21" rx="1.8" fill="#005BAA"/>
      <rect x="4" y="1.5" width="12" height="16" rx=".8" stroke="#fff" stroke-opacity=".4"/>
      <path fill="#005BAA" d="M3 22.5h14V30a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>
      <path fill="#E6EFF8" d="M4.6 28q5.4 1.8 10.8 0l-.5 2.3q-.3 1-1.3 1.2-3.6.7-7.2 0-1-.2-1.3-1.2z"/></svg>`);
    return;
  }
  van.classList.add('pack');
  van.style.setProperty('--mid', -pack.mid + 'px');
  van.innerHTML = `<svg width="${pack.w}" height="28" viewBox="0 0 ${pack.w} 28" fill="none" stroke-linecap="round" stroke-linejoin="round">${pack.art}${lines(pack, pack.top || [-2, -2])}</svg>`;
})();
