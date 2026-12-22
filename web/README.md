# Web de Repscope

Página de presentación: una escena 3D (three.js) cuya cámara, colores y postura avanzan con el scroll. No tiene compilación.

- Verla en local: `npx serve web`
- Precios y enlaces de las tiendas: al principio de `web.js` (`PLANES` y `TIENDAS`). Los precios también están escritos en `index.html`. Con un enlace en `TIENDAS`, el botón deja de poner «Próximamente».
- Guion de la película (cámara, colores y repetición en cada punto): `GUION`, en `web.js`.
- Poses de los ejercicios: `assets/poses.json`, generado desde la app con `node web/herramientas/hornear-poses.cjs`.
- `assets/atleta.glb` es `models/fitmale.glb` de la app, comprimido (gltf-transform: weld y quantize).
- La app no publica esta carpeta: está en su `.assetsignore`. La web tiene su propio `wrangler.jsonc`.
