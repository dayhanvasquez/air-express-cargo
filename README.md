# Air Express Cargo — Sitio web

Sitio estático (HTML, CSS y JavaScript) publicado con GitHub Pages.

- `index.html` — Inicio: hero con pestañas Rastrear | Cotizar, servicios, cómo funciona, nosotros y contacto.
- `cotizar.html` — Cotizador B2B en 3 pasos (ruta, carga con bultos/pallets opcionales, contacto) con resumen lateral. No calcula precio: genera un correo para que un ejecutivo envíe la tarifa.
- Header «Ruta + Sticky» (repetido en ambos HTML): el furgón marca la sección visible. «Cobertura» lleva a `#por-que` y «Ayuda» a `#como-funciona`; «Acceso clientes» muestra un aviso hasta tener la dirección del portal. En celular el panel queda abierto al elegir sección, para ver el recorrido del furgón.
- `img/logo.svg`, `img/logo-blanco.svg` — logo oficial vectorizado desde el PNG de alta resolución.
- `styles.css`, `script.js` — estilos e interacciones.

Para cambiar el correo de destino, edita `CONTACT_EMAIL` al inicio de `script.js`. Teléfono y correo de contacto en los HTML son provisorios.

## Sección Servicios

- Las tarjetas están en `index.html` (`#servicios`). La ruta horizontal se calcula en `script.js` desde la posición real de cada tarjeta, así que sigue unida al cambiar el ancho o el contenido.
- "Consultar servicio" lleva a Contacto y sugiere un mensaje; nunca reemplaza lo que el cliente ya escribió sin preguntarle, ni envía nada solo.
- Fotos provisorias en `img/servicios/` (960×480, WebP). Para usar fotos propias, reemplazar el archivo con el mismo nombre. Origen: Pexels 9749472 (retocada), 1098745, 8994766 y 18459049.

## Prueba comparativa de headers (temporal)

Es una sola página, `index.html`. La dirección decide qué indicador lleva el menú; todo lo demás es igual:

| Dirección | Header | Archivos |
|---|---|---|
| `/` o `?inicio=1` | Camioncito | `styles.css`, `script.js` |
| `?inicio=2` | Paquete con líneas de velocidad | `headers.css` y `.js` |
| `?inicio=3` | Paquete 3D, en perspectiva | `headers.css` y `.js` |

Las tres comparten la ruta y el movimiento de `script.js`; `headers.js` solo cambia el dibujo que la recorre. `selector.js` y `selector.css` son el selector: una franja fija sobre el header, independiente de él, que también mantiene la versión al ir y volver del cotizador. Para comparar otras versiones se cambia la lista `VERSIONES`. Los enlaces antiguos `?inicio=4` abren Inicio 3. `inicio.js` arma la sección Servicios oficial (`servicios-bento.*`) con los datos de `index.html`.

Las otras alternativas de Servicios (Reorganización, Centro de rutas) están en el historial, commit `7841437`.

El navegador guarda cada página hasta 10 minutos. Para que nadie vea una copia antigua, **en cada publicación** hay que subir el número de `version.txt` y el de `dataset.version` en `index.html` y `cotizar.html` (los tres iguales): la página lo compara al abrir y se recarga una vez si cambió.
