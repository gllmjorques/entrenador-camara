// Pantalla encendida mientras se entrena (Screen Wake Lock).
// En iPhone: Safari desde iOS 16.4 y app añadida a la pantalla de inicio desde iOS 18.4 (https://webkit.org/b/254545).
// Safari puede exigir un toque para concederlo, y el sistema lo suelta al cambiar de app: por eso se reintenta en cada toque,
// al volver a la app y cada pocos segundos.
const IDLE = 30 * 60000; // sin tocar nada este tiempo, se deja apagar (entreno olvidado abierto)
let lock = null, busy = false, last = Date.now(), fails = 0, warned = false, want = () => false, warn = () => { };

// Antes de iOS 18.4, la app de la pantalla de inicio acepta la petición pero la pantalla se apaga igual
function oldHomeScreenApp() {
  const m = /(?:iPhone|iPad).* OS (\d+)_(\d+)/.exec(navigator.userAgent);
  return !!navigator.standalone && !!m && (+m[1] < 18 || (+m[1] === 18 && +m[2] < 4));
}
function tell() { if (!warned) { warned = true; warn(); } }

export async function wakeSync(tap = false) {
  const now = Date.now(), w = document.visibilityState === 'visible' ? want() : false; // false | true | 'always'
  if (w === 'always') last = now;
  const need = !!w && now - last < IDLE;
  if (busy) return;
  if (!need) { const l = lock; lock = null; l?.release().catch(() => { }); return; }
  if (!('wakeLock' in navigator) || oldHomeScreenApp()) tell();
  if (lock || !('wakeLock' in navigator)) return;
  busy = true;
  try {
    const l = lock = await navigator.wakeLock.request('screen'); fails = 0;
    l.addEventListener('release', () => { if (lock === l) lock = null; });
  } catch { if (tap && ++fails >= 3) tell(); }
  busy = false;
  if (lock && !(document.visibilityState === 'visible' && want())) wakeSync(); // dejó de hacer falta mientras se pedía
}

// wantFn: false = no hace falta, true = mientras haya actividad, 'always' = sin límite de inactividad
export function wakeInit(wantFn, warnFn) {
  want = wantFn; warn = warnFn;
  for (const ev of ['touchstart', 'input']) document.addEventListener(ev, () => { last = Date.now(); }, { capture: true, passive: true });
  // al terminar el clic, cuando la pantalla ya ha cambiado pero el toque sigue valiendo como permiso
  document.addEventListener('click', () => { last = Date.now(); setTimeout(() => wakeSync(true), 0); }, true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') last = Date.now(); wakeSync(); });
  setInterval(() => wakeSync(), 5000);
}
