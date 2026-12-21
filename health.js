// Relojes, pulseras y pulsómetros, sin depender de ninguna marca.
// 1) Pulso en directo: perfil Bluetooth estándar de frecuencia cardiaca (servicio 0x180D, medida 0x2A37).
//    Lo emiten las bandas de pecho y brazo (Amazfit Helio Strap, Polar, Garmin HRM, Wahoo…) y muchos relojes en modo «emitir pulso».
//    App empaquetada: plugin @capacitor-community/bluetooth-le. Web: Web Bluetooth (solo Chrome en Android y escritorio).
// 2) Después del entreno: Apple Salud (iPhone) y Health Connect (Android), donde vuelcan sus datos todas las marcas
//    (Zepp, Garmin Connect, Samsung Health, Fitbit, Polar Flow…). Solo en la app empaquetada: plugin @capgo/capacitor-health.
// Si nada de esto existe (navegador normal), todas las funciones devuelven «no disponible» y la app sigue igual.

const cap = () => window.Capacitor;
export const isNative = () => !!cap()?.isNativePlatform?.();
const plug = n => cap()?.Plugins?.[n];

/* ---------- Pulso en directo ---------- */
const HR_SVC = '0000180d-0000-1000-8000-00805f9b34fb', HR_CHR = '00002a37-0000-1000-8000-00805f9b34fb';
export const hr = { bpm: null, t: 0, name: null, status: 'off', samples: [], on: new Set() };
// Medida de frecuencia cardiaca: bit 0 de las banderas = valor en 16 bits
export function parseHR(dv) { const f = dv.getUint8(0); return f & 1 ? dv.getUint16(1, true) : dv.getUint8(1); }
const hexDV = h => { const s = String(h).replace(/[^0-9a-f]/gi, ''), u = new Uint8Array(s.length / 2); for (let i = 0; i < u.length; i++) u[i] = parseInt(s.substr(i * 2, 2), 16); return new DataView(u.buffer); };
const emit = () => hr.on.forEach(f => { try { f(hr); } catch { } });
export function hrFeed(b) { push(b); }
function push(b) {
  if (!(b > 25 && b < 250)) return;
  hr.bpm = b; hr.t = Date.now(); hr.samples.push([hr.t, b]);
  const cut = hr.t - 4 * 3600e3; while (hr.samples.length && hr.samples[0][0] < cut) hr.samples.shift();
  emit();
}
export const hrAvailable = () => isNative() ? !!plug('BluetoothLe') : !!navigator.bluetooth;
export const hrLive = () => hr.bpm != null && Date.now() - hr.t < 5000;
export async function hrConnect() {
  hr.status = 'connecting'; emit();
  try {
    if (isNative()) {
      const B = plug('BluetoothLe'); await B.initialize({});
      const d = await B.requestDevice({ services: [HR_SVC] });
      await B.addListener(`disconnected|${d.deviceId}`, () => { hr.status = 'off'; emit(); });
      await B.connect({ deviceId: d.deviceId });
      await B.addListener(`notification|${d.deviceId}|${HR_SVC}|${HR_CHR}`, ev => push(parseHR(typeof ev.value === 'string' ? hexDV(ev.value) : ev.value)));
      await B.startNotifications({ deviceId: d.deviceId, service: HR_SVC, characteristic: HR_CHR });
      hr.name = d.name || 'Pulsómetro';
    } else {
      const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
      dev.addEventListener('gattserverdisconnected', () => { hr.status = 'off'; emit(); });
      const srv = await dev.gatt.connect(), ch = await (await srv.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
      ch.addEventListener('characteristicvaluechanged', e => push(parseHR(e.target.value)));
      await ch.startNotifications(); hr.name = dev.name || 'Pulsómetro';
    }
    hr.status = 'on'; emit(); return true;
  } catch (e) { hr.status = 'off'; emit(); throw e; }
}
// pulso medio y máximo entre dos instantes (ms)
export function hrStats(t0, t1 = Date.now()) {
  const v = hr.samples.filter(([t]) => t >= t0 && t <= t1).map(x => x[1]);
  return v.length >= 3 ? { avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length), max: Math.max(...v), min: Math.min(...v) } : null;
}
// zona por % de la frecuencia máxima estimada (Tanaka: 208 − 0,7 × edad)
export const hrMax = age => age > 10 && age < 100 ? Math.round(208 - 0.7 * age) : 190;
export function hrZone(b, age) { const p = b / hrMax(age); return p < .6 ? 1 : p < .7 ? 2 : p < .8 ? 3 : p < .9 ? 4 : 5; }

/* ---------- Apple Salud / Health Connect ---------- */
const READ = ['heartRate', 'calories', 'sleep', 'restingHeartRate', 'heartRateVariability'];
export const healthAvailable = () => isNative() && !!plug('Health');
export async function healthConnect() {
  const H = plug('Health'), a = await H.isAvailable(); if (!a.available) throw new Error(a.reason || 'Salud no disponible');
  await H.requestAuthorization({ read: READ, write: [] }); return true;
}
const iso = t => new Date(t).toISOString();
async function samples(dataType, t0, t1, limit = 5000) { try { return (await plug('Health').readSamples({ dataType, startDate: iso(t0), endDate: iso(t1), limit })).samples || []; } catch { return []; } }
const val = s => +(s.value ?? s.quantity ?? 0);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
// datos del reloj durante el entreno
export async function healthWorkout(t0, t1) {
  if (!healthAvailable()) return null;
  const [h, c] = await Promise.all([samples('heartRate', t0, t1), samples('calories', t0, t1)]);
  const v = h.map(val).filter(x => x > 25);
  const kcal = c.reduce((a, s) => a + val(s), 0);
  return v.length || kcal ? { avg: v.length ? Math.round(mean(v)) : null, max: v.length ? Math.max(...v) : null, kcal: kcal ? Math.round(kcal) : null } : null;
}
// recuperación: sueño de la última noche, pulso en reposo y variabilidad frente a tu media de 7 días
export async function healthReadiness(now = Date.now()) {
  if (!healthAvailable()) return null;
  const day = 864e5, [sl, rhr, hrv] = await Promise.all([samples('sleep', now - day, now), samples('restingHeartRate', now - 8 * day, now), samples('heartRateVariability', now - 8 * day, now)]);
  const asleep = sl.filter(s => !/awake|inbed|in_bed/i.test(s.sleepState || s.state || '')).reduce((a, s) => a + val(s), 0);
  const last = a => a.length ? val(a.at(-1)) : null, base = a => mean(a.slice(0, -1).map(val));
  const r = { sleepMin: asleep ? Math.round(asleep) : null, rhr: last(rhr), rhrBase: base(rhr), hrv: last(hrv), hrvBase: base(hrv) };
  const why = [];
  if (r.sleepMin != null && r.sleepMin < 360) why.push(`has dormido ${Math.floor(r.sleepMin / 60)} h ${r.sleepMin % 60} min`);
  if (r.rhr && r.rhrBase && r.rhr > r.rhrBase + 5) why.push(`tu pulso en reposo está ${Math.round(r.rhr - r.rhrBase)} lpm por encima de lo normal`);
  if (r.hrv && r.hrvBase && r.hrv < r.hrvBase * .85) why.push(`tu variabilidad cardiaca está un ${Math.round((1 - r.hrv / r.hrvBase) * 100)} % baja`);
  r.low = why.length > 0; r.why = why;
  return r;
}
