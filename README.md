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

## Prueba comparativa de Inicio (temporal)

Es una sola página, `index.html`, con el mismo header, portada, secciones, contacto y footer. La dirección decide qué Servicios se muestra:

| Dirección | Servicios | Archivos |
|---|---|---|
| `/` o `?inicio=1` | Tarjetas que se expanden en su lugar | `servicios-bento.css` y `.js` |
| `?inicio=2` | Las mismas tarjetas, que se reorganizan | `servicios-bento.css` y `.js` |
| `?inicio=3` | Centro de rutas | `servicios-centro-rutas.css` y `.js` |
| `?inicio=4` | Ruta dinámica (guardada, fuera del selector) | `index.html`, `styles.css`, `script.js` |

`inicio.js` toma los datos de las tarjetas de `index.html`, reemplaza la sección cuando corresponde, dibuja el selector y mantiene la versión al ir y volver del cotizador.

Las tarjetas de `index.html` son la fuente de los datos de todas las versiones. Al elegir una, pasar su sección a `index.html` como definitiva y borrar lo marcado `PRUEBA`, `inicio.*` y los archivos de las otras.
