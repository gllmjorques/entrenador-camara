# Empaquetado seguro con Capacitor

Lista para el momento de crear los proyectos de iOS y Android. Complementa `docs/capacitor-salud.md`.

## Cómo se empaqueta
```bash
npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
node scripts/build-www.mjs     # copia a www/ solo los archivos de la app
npx cap add ios && npx cap add android
npx cap sync
```
`capacitor.config.json` ya está preparado:
- **La app va dentro del paquete** (`webDir: www`). No hay `server.url`: nunca se carga desde internet, así que nadie puede cambiar el código que ejecuta el móvil.
- `allowNavigation` vacío: la vista web no puede navegar a otras webs. Los enlaces externos (YouTube, AEPD) se abren en el navegador del sistema.
- Depuración de la vista web apagada en las versiones publicadas (`webContentsDebuggingEnabled: false`). Para depurar en local, actívala solo en tu copia.
- Sin contenido mixto http en Android, y `CapacitorHttp` y `CapacitorCookies` desactivados porque no se usan.
- `appId` provisional `com.repscope.app`: cámbialo por el definitivo antes de crear los proyectos, porque después no se puede cambiar en las tiendas.

## Política de seguridad del contenido (CSP)
`index.html` lleva la misma CSP que `_headers` en una etiqueta `<meta>`, porque dentro de la app no hay servidor que mande cabeceras. Solo deja ejecutar código de la propia app (`'self'`), WebAssembly para MediaPipe (`'wasm-unsafe-eval'`) y el importmap por su huella sha256.
- **Si cambias el importmap**, recalcula su huella y cámbiala en `index.html` y `_headers`:
  `python3 -c "import hashlib,base64,re;s=open('index.html').read();m=re.search(r'<script type=\"importmap\">(.*?)</script>',s,re.S);print(base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode())"`
- No añadas `<script>` con código dentro del HTML ni `onclick="…"`: no funcionarían. Pon el código en un `.js`.

## Permisos: pedir solo lo que se usa
| iOS (`Info.plist`) | Android (`AndroidManifest.xml`) | Para qué |
|---|---|---|
| `NSCameraUsageDescription`: «Para ver tu postura y contar repeticiones. La imagen se analiza en el móvil y no se guarda ni se envía.» | `CAMERA` | Cámara |
| `NSMotionUsageDescription` | (no hace falta) | Comprobar que el móvil está recto |
| `NSBluetoothAlwaysUsageDescription` | `BLUETOOTH_SCAN` (con `neverForLocation`), `BLUETOOTH_CONNECT` | Pulsómetro |
| `NSHealthShareUsageDescription` (+ `NSHealthUpdateUsageDescription`) | Permisos de lectura de Health Connect | Salud |
- **No** pidas micrófono, ubicación, contactos ni fotos: la app no los usa (la cámara se abre con `audio: false`).
- En Android quita los permisos que añadan los plugins y no se usen (por ejemplo `ACCESS_FINE_LOCATION` en Android 12+).

## Datos en el móvil
- Hoy todo se guarda en `localStorage` de la vista web. iOS puede borrarlo si el móvil se queda sin espacio. Antes de publicar en tiendas, pasar a `@capacitor/preferences` o SQLite (los datos de la app nativa no se borran solos). Mientras tanto, la app pide almacenamiento persistente y tiene **Exportar copia / Importar copia** en Progreso → Privacidad y datos.
- Para que la copia de iCloud o de Google no suba datos de salud sin avisar, excluye el almacenamiento de la copia (iOS: `isExcludedFromBackup`; Android: `android:fullBackupContent` / `dataExtractionRules`) o explícalo en la política de privacidad.

## Tiendas
- **Política de privacidad**: `privacidad.html` (se publica en la web). Rellena los campos en ámbar (responsable, NIF, dirección y email) y pon su URL en App Store Connect y Google Play.
- **Etiquetas de privacidad de Apple** y **sección de Seguridad de los datos de Google Play**: con la app actual, «no se recogen datos» (todo se queda en el móvil). Cambia en cuanto haya login, Sentry o analítica.
- HealthKit: no se pueden usar los datos de salud para publicidad ni guardarlos en iCloud. Health Connect pide rellenar su declaración en Play Console.

## Antes del lanzamiento (cuando haya servidor)
- **Login**: Supabase con RLS en todas las tablas, región UE, sesión en el llavero (Keychain/Keystore) y no en `localStorage`, «Iniciar sesión con Apple» si hay Google, y borrar cuenta dentro de la app.
- **Pagos**: RevenueCat validado en el servidor (webhooks); en la app solo la clave pública del SDK.
- **Actualizaciones en vivo**: firmadas, solo HTML/JS, con vuelta atrás.
- **Sentry / PostHog**: sin grabación de pantalla, sin datos de salud, región UE y con permiso para la analítica.
- **RGPD**: consentimiento explícito aparte para salud, evaluación de impacto (EIPD), contratos con cada proveedor y edad mínima de 14 años.
