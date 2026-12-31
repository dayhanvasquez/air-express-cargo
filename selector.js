// PRUEBA: selector de versiones. Es independiente del header: para comparar otras versiones basta con cambiar VERSIONES.
// Deja la versión abierta en <html data-inicio="N">, que leen headers.js y headers.css. Va en el <head>, junto a selector.css.
(() => {
  const VERSIONES = { 1: 'Camioncito', 2: 'Paquete', 3: 'Paquete 3D' };
  const ANTIGUAS = { 4: '3' }; // enlaces ya compartidos: el Paquete 3D era Inicio 4

  const html = document.documentElement;
  const showBar = !document.currentScript.hasAttribute('data-sin-barra'); // el cotizador y Nosotros solo conservan la versión
  const param = new URLSearchParams(location.search).get('inicio');
  const asked = ANTIGUAS[param] || param;
  const version = VERSIONES[asked] ? asked : '1';
  html.dataset.inicio = version;

  document.addEventListener('DOMContentLoaded', () => {
    // Al ir al cotizador o a Nosotros y volver, se mantiene la versión
    if (VERSIONES[asked]) {
      document.querySelectorAll('a[href^="index.html"],a[href^="cotizar.html"],a[href^="nosotros.html"]').forEach(a => {
        const [page, hash] = a.getAttribute('href').split('#');
        a.setAttribute('href', `${page}?inicio=${asked}${hash ? '#' + hash : ''}`);
      });
    }
    if (!showBar) return;
    const bar = document.createElement('nav');
    bar.className = 'selector';
    bar.setAttribute('aria-label', 'Versión de Inicio');
    bar.innerHTML = `<div class="inicio-pick">${Object.entries(VERSIONES).map(([n, name]) =>
      `<a href="?inicio=${n}&v=${html.dataset.version}"${n === version ? ' aria-current="page"' : ''}><span>Inicio </span>${n}<span> — ${name}</span></a>`).join('')}</div>`;
    document.body.prepend(bar);
  });
})();
