import { EXTRA, STRETCH } from './exercises-extra.js';
// Biblioteca de ejercicios. Cada ejercicio sale de una plantilla de movimiento que define
// la señal que marca el recorrido, cuándo cuenta una rep y qué comprobaciones puntúan.
// Landmarks BlazePose (33 puntos) en píxeles; distancias en cm estimando el tronco en TORSO_CM.

export let TORSO_CM = 52;
// Escala real: torso medido en la calibración o estimado con la altura (0,288 × altura)
export function setBodyScale(cm) { TORSO_CM = cm > 30 && cm < 80 ? cm : 52; }
export const deg = r => r * 180 / Math.PI;
export function ang(a, b, c) {
  const v1x = a.x - b.x, v1y = a.y - b.y, v2x = c.x - b.x, v2y = c.y - b.y;
  const d = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1;
  return deg(Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / d))));
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });
const tilt = (lo, hi) => deg(Math.atan2(Math.abs(hi.x - lo.x), Math.abs(lo.y - hi.y) || 1e-6)); // 0 vertical, 90 horizontal
export const lin = (v, good, bad) => { if (v == null || isNaN(v)) return 1; const t = (v - good) / (bad - good); return Math.max(0, Math.min(1, 1 - t)); };

const L = { sh: 11, el: 13, wr: 15, hip: 23, kn: 25, an: 27, ft: 31, ear: 7 };
const Rr = { sh: 12, el: 14, wr: 16, hip: 24, kn: 26, an: 28, ft: 32, ear: 8 };
function sideOf(P) {
  const s = k => [k.sh, k.el, k.wr, k.hip, k.kn, k.an].reduce((a, i) => a + P[i].v, 0);
  const k = s(L) >= s(Rr) ? L : Rr; const o = { nose: P[0] };
  for (const n in k) o[n] = P[k[n]];
  o.K = TORSO_CM / (dist(o.sh, o.hip) || 1);
  return o;
}
function both(P) {
  const o = { nose: P[0] }; for (const n in L) { o[n + 'L'] = P[L[n]]; o[n + 'R'] = P[Rr[n]]; }
  o.K = TORSO_CM / (dist(mid(o.shL, o.shR), mid(o.hipL, o.hipR)) || 1);
  return o;
}
const C = (id, label, w, m, g, b, u, cue) => ({ id, label, w, m, g, b, u, cue });

// Curvatura de la espalda con la silueta (máscara de segmentación) en vista de perfil.
// MediaPipe no da puntos de la columna: se busca el borde de la espalda en 15 alturas entre hombros y cadera y se ajusta una
// parábola. curv = cuánto sobresale el centro respecto a los extremos, en cm: + redondeada, − lumbar arqueada.
// Una espalda neutra NO es recta (tiene la curva lumbar), así que curv se compara siempre con la neutra de cada persona:
// NEUTRAL es solo la de partida, hasta medir la suya de pie (learnNeutral en app.js).
// Cada cm equivale a unos 9-10° de flexión de columna. Medido con el modelo 3D (scripts/precision-espalda.cjs).
export const NEUTRAL = -3.5;
const segDist = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(p.x - a.x - x * t, p.y - a.y - y * t); };
// circunferencia que mejor pasa por unos puntos
function circleFit(q) {
  const n = q.length, mx = q.reduce((a, p) => a + p.x, 0) / n, my = q.reduce((a, p) => a + p.y, 0) / n; let uu = 0, uv = 0, vv = 0, a = 0, b = 0;
  for (const p of q) { const u = p.x - mx, v = p.y - my, r = u * u + v * v; uu += u * u; uv += u * v; vv += v * v; a += u * r; b += v * r; }
  const D = uu * vv - uv * uv; if (Math.abs(D) < 1e-6) return null;
  const x = (a * vv - b * uv) / D / 2, y = (b * uu - a * uv) / D / 2; return { x: x + mx, y: y + my, r: Math.sqrt(x * x + y * y + (uu + vv) / n) };
}
// parábola h(u) = a + b·u + c·u² por mínimos cuadrados, u de −1 (hombros) a 1 (cadera)
function parabola(q) {
  const s = [0, 0, 0, 0, 0], y = [0, 0, 0]; for (const p of q) { let w = 1; for (let e = 0; e < 5; e++) { s[e] += w; if (e < 3) y[e] += w * p.h; w *= p.u; } }
  const A = [[s[0], s[1], s[2], y[0]], [s[1], s[2], s[3], y[1]], [s[2], s[3], s[4], y[2]]];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const f = A[j][i] / A[i][i]; for (let e = i; e < 4; e++) A[j][e] -= f * A[i][e]; }
  const c = A[2][3] / A[2][2], b = (A[1][3] - A[1][2] * c) / A[1][1], a = (A[0][3] - A[0][1] * b - A[0][2] * c) / A[0][0]; return { a, b, c };
}
// null = en este fotograma no se puede medir bien (girado, tapado por un disco o un brazo…); mejor no medir que dar un dato falso
export function backCurve(P, mask, W, H) {
  if (!mask) return null;
  const s = sideOf(P); if (s.sh.v < .5 || s.hip.v < .5) return null;
  const S0 = mid(P[11], P[12]), H0 = mid(P[23], P[24]), ax = H0.x - S0.x, ay = H0.y - S0.y, len = Math.hypot(ax, ay); if (len < 20) return null;
  if (dist(P[11], P[12]) / len > .36) return null; // girado más de ~25°: el borde ya no es el de la espalda
  const K = TORSO_CM / len, tiltDeg = deg(Math.atan2(Math.abs(ax), Math.abs(ay)));
  // hacia dónde miras: con el tronco inclinado lo dice el hombro respecto a la cadera (la cabeza agachada engaña); de pie, la cara o los pies
  const dirX = Math.abs(ax) > len * .5 ? Math.sign(-ax) : Math.sign((s.nose.x - (s.ear?.x ?? s.sh.x)) || (s.ft.x - s.an.x) || 1);
  const nx = -ay / len * dirX, ny = ax / len * dirX; // normal hacia la espalda, válida también con el tronco horizontal
  const { w: mw, h: mh, d } = mask, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[Math.min(mh - 1, Math.round(y * mh / H)) * mw + Math.min(mw - 1, Math.round(x * mw / W))] || 0;
  // el borde de un brazo que queda detrás del tronco no es la espalda
  const onArm = p => [L, Rr].some(z => P[z.el].v > .3 && (segDist(p, P[z.sh], P[z.el]) * K < 7 && dist(p, P[z.sh]) * K > 6 || P[z.wr].v > .3 && segDist(p, P[z.el], P[z.wr]) * K < 7));
  const N = 15, st = Math.max(1, W / mw), mx = len * .6, pts = [];
  for (let i = 0; i < N; i++) {
    const u = -1 + 2 * i / (N - 1), t = .55 + .35 * u, bx = S0.x + ax * t, by = S0.y + ay * t; let k = 0;
    if (at(bx, by) < .5) { pts.push(null); continue; }
    while (k < mx && at(bx + nx * k, by + ny * k) >= .5) k += st;
    if (k >= mx) { pts.push(null); continue; }
    const a = at(bx + nx * (k - st), by + ny * (k - st)), b = at(bx + nx * k, by + ny * k); k -= st * (1 - (a - .5) / ((a - b) || 1)); // borde por debajo del píxel
    const p = { x: bx + nx * k, y: by + ny * k, u, h: k * K }; pts.push(onArm(p) ? null : p);
  }
  // disco: un tramo en arco de circunferencia centrado en las manos
  const hubs = [mid(P[15], P[16]), P[15], P[16]], disc = new Set();
  for (let i = 0; i + 6 <= N; i++) { const q = pts.slice(i, i + 6).filter(Boolean); if (q.length < 5) continue; const c = circleFit(q); if (c && c.r * K > 12 && c.r * K < 34 && hubs.some(z => dist(z, c) * K < 9)) for (let j = i; j < i + 6; j++) disc.add(j); }
  for (const j of disc) pts[j] = null;
  // ajuste quitando los puntos que se salen; hacen falta 8 puntos repartidos por casi media espalda o más
  let q = pts.filter(Boolean); const enough = () => q.length >= 8 && q.at(-1).u - q[0].u >= 1.28;
  if (!enough()) return null;
  let f = parabola(q);
  for (let z = 0; z < 3; z++) { const r = q.map(p => Math.abs(p.h - f.a - f.b * p.u - f.c * p.u * p.u)), m = Math.max(...r); if (m < 2.2) break; q = q.filter((_, i) => r[i] < Math.max(2.2, m * .7)); if (!enough()) return null; f = parabola(q); }
  if (-f.c > 6.5 || f.c > 11) return null; // ninguna espalda se curva tanto
  return { curv: -f.c, pts: q, fit: f, n: { x: nx / K, y: ny / K }, tilt: tiltDeg };
}
// redondeo y arco en cm respecto a tu espalda neutra, con la desviación de cada punto y la línea neutra para dibujarla
export function backVsNeutral(b, neutral = NEUTRAL, curv = b.curv) {
  const e = b.fit.a + b.fit.c, dev = b.pts.map(p => p.h - e - b.fit.b * p.u - neutral * (1 - p.u * p.u));
  return { ...b, dev, ref: b.pts.map((p, i) => ({ x: p.x - b.n.x * dev[i], y: p.y - b.n.y * dev[i] })), round: Math.max(0, curv - neutral), arch: Math.max(0, neutral - curv) };
}
// Tronco con cámara de frente: al inclinarte hacia delante o hacia atrás el tronco se ve más corto respecto a la cadera.
// La referencia es la postura más erguida de los últimos segundos; la profundidad (z) de MediaPipe dice hacia qué lado.
const FL = { base: 0, t: 0, z: 0 };
export function frontLean(b) {
  if (b.hipL.v < .5 || b.hipR.v < .5 || b.shL.v < .5 || b.shR.v < .5) return { lean: NaN, leanDir: 0 };
  const sh = mid(b.shL, b.shR), hp = mid(b.hipL, b.hipR), w = (Math.abs(b.hipL.x - b.hipR.x) + Math.abs(b.shL.x - b.shR.x)) / 2;
  if (w < 5) return { lean: NaN, leanDir: 0 };
  const r = dist(sh, hp) / w, now = performance.now() / 1000;
  if (now - FL.t > 4) { FL.base = r; FL.z = 0; }
  FL.t = now; FL.base = Math.max(FL.base * 0.99995, r);
  const dz = ((b.shL.z ?? 0) + (b.shR.z ?? 0) - (b.hipL.z ?? 0) - (b.hipR.z ?? 0)) / 2; FL.z += (dz - FL.z) * .2;
  return { lean: deg(Math.acos(Math.min(1, r / FL.base))), leanDir: FL.z > 0 ? 1 : -1 }; // 1 = hacia atrás
}
const leanCue = (back, fwd) => R => (R.mean('leanDir') > 0 ? back : fwd);
const leanC = (g, b, back, fwd = 'No inclines el tronco hacia delante: mantente erguido') => ({ ...C('lean', 'Tronco recto (inclinación)', 2, R => R.max('lean'), g, b, '°', leanCue(back, fwd)), safe: true });
// comprobaciones de espalda (solo cuentan si se ha podido medir; si no, no penalizan). sus = valor mantenido, no el pico de un fotograma
const backChecks = (rg = 2.5, rb = 5, ag = 5, ab = 8) => [
  C('backRound', 'Espalda neutra (no redondeada)', 2, R => R.sus('backRound'), rg, rb, 'cm', 'Espalda redondeada: saca pecho y bloquea la zona lumbar'),
  C('backArch', 'Zona lumbar sin arquear de más', 1, R => R.sus('backArch'), ag, ab, 'cm', 'Arqueas demasiado la zona lumbar: aprieta abdomen y glúteo'),
];
const ecc = (g = 1.2, b = 0.5, cue = 'Baja más despacio, controlando el peso') => C('ecc', 'Tiempo de bajada', 1, R => R.ecc, g, b, 's', cue);
const holdC = target => C('dur', 'Tiempo aguantado', 3, R => R.hold, target, Math.max(2, target * 0.3), 's', 'Aguanta más tiempo en la posición');

/* ---------- Plantillas de movimiento ---------- */
const T = {
  squat: o => ({
    view: 'lateral', camera: 'Cámara de perfil, a la altura de la cadera, cuerpo entero visible.',
    start: 165, end: o.end ?? 90, concentricFirst: false, need: ['hip', 'kn', 'an', 'sh'], spd: 'hip', phases: ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) { const s = sideOf(P); return { s, knee: ang(s.hip, s.kn, s.an), hipA: ang(s.sh, s.hip, s.kn), torso: tilt(s.hip, s.sh), el: ang(s.sh, s.el, s.wr), arm: Math.abs(s.wr.x - (s.an.x + s.ft.x) / 2) * s.K }; },
    sig: m => m.knee, fig: 'squat',
    show: [['knee', 'Rodilla', '°', 'kn'], ['hipA', 'Cadera', '°', 'hip'], ['torso', 'Inclinación del tronco', '°', 'sh']],
    checks: [
      C('depth', 'Profundidad (rodilla)', 3, R => R.min('knee'), o.depth ?? 100, (o.depth ?? 100) + 30, '°', 'Baja más: busca el muslo paralelo al suelo o más'),
      C('torso', 'Inclinación del tronco abajo', 2, R => R.max('torso'), o.torso ?? 45, (o.torso ?? 45) + 17, '°', 'Mantén el pecho más arriba, te inclinas demasiado'),
      C('hips', 'Cadera adelanta al pecho al subir', 2, R => R.max('torso', 2) - R.turn('torso'), 6, 15, '°', 'No subas primero la cadera: empuja pecho y cadera a la vez'),
      C('lock', 'Extensión arriba', 1, R => R.max('knee'), 160, 145, '°', 'Termina la rep extendiendo del todo las piernas'),
      ...(o.overhead ? [C('ohlock', 'Codos bloqueados arriba', 2, R => R.min('el'), 165, 145, '°', 'Bloquea los codos: la barra no debe bajar'), C('ohbar', 'Barra sobre el medio del pie', 2, R => R.max('arm'), 8, 20, 'cm', 'Mantén la barra encima de la nuca, sobre el medio del pie')] : []),
      ...backChecks(),
      ecc(1.5, 0.6, 'Baja más despacio, entre 1,5 y 2 segundos'),
    ],
    spine: true,
  }),
  knee: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil, piernas enteras visibles.',
    start: o.start ?? 165, end: o.end ?? 90, concentricFirst: !!o.cf, need: ['hip', 'kn', 'an'], spd: o.spd ?? 'kn', phases: o.phases ?? ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) { const b = both(P), s = sideOf(P); const kL = ang(b.hipL, b.knL, b.anL), kR = ang(b.hipR, b.knR, b.anR); return { s, knee: o.minKnee ? Math.min(kL, kR) : ang(s.hip, s.kn, s.an), torso: tilt(s.hip, s.sh), hipX: s.hip.x * s.K }; },
    sig: m => m.knee, fig: o.fig ?? 'lunge',
    show: [['knee', 'Rodilla', '°', 'kn'], ['torso', 'Tronco', '°', 'sh']],
    checks: [
      C('range', o.rangeLabel ?? 'Profundidad (rodilla)', 3, R => o.cf ? R.max('knee') : R.min('knee'), o.rg, o.rb, '°', o.rangeCue ?? 'Haz el recorrido completo'),
      C('lock', o.lockLabel ?? 'Extensión arriba', 1, R => o.cf ? R.min('knee') : R.max('knee'), o.lg ?? 158, o.lb ?? 140, '°', o.lockCue ?? 'Completa la extensión antes de la siguiente'),
      ...(o.torsoMax ? [C('torso', 'Inclinación del tronco', 2, R => R.max('torso'), o.torsoMax, o.torsoMax + 14, '°', 'Mantén el tronco más vertical')] : []),
      ...(o.balance ? [C('bal', 'Estabilidad de la cadera', 1, R => R.range('hipX'), 6, 16, 'cm', 'Controla el equilibrio, la cadera se desplaza mucho')] : []),
      ecc(o.ecc ?? 1.2, 0.5),
      ...((o.fig ?? 'lunge') === 'lunge' ? backChecks(3, 6, 5, 9) : []),
    ],
    spine: (o.fig ?? 'lunge') === 'lunge',
  }),
  hinge: o => ({
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero y la barra o pesas visibles.',
    start: o.start ?? 168, end: o.end ?? 100, concentricFirst: !!o.cf, need: ['sh', 'hip', 'kn', 'wr'], spd: o.spd ?? 'wr', phases: o.cf ? ['Abajo', 'Subida', 'Arriba', 'Bajada'] : ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) { const s = sideOf(P); return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), bar: Math.abs(s.wr.x - (s.an.x + s.ft.x) / 2) * s.K, torso: tilt(s.hip, s.sh) }; },
    sig: m => m.hipA, fig: o.fig ?? 'rdl',
    show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn'], ['bar', 'Barra al medio del pie', 'cm', 'wr']],
    checks: [
      C('hinge', 'Profundidad de bisagra (cadera)', 3, R => R.min('hipA'), o.depth ?? 112, (o.depth ?? 112) + 26, '°', 'Lleva la cadera más atrás para bajar más'),
      ...(o.kneeMin ? [C('knees', 'Rodilla casi fija', 2, R => R.min('knee'), o.kneeMin, o.kneeMin - 25, '°', 'Flexionas mucho la rodilla: es bisagra de cadera, no sentadilla')] : []),
      C('bar', 'Barra pegada a las piernas', 2, R => R.max('bar'), o.barG ?? 12, (o.barG ?? 12) + 15, 'cm', 'Mantén la barra pegada a las piernas, sobre el medio del pie'),
      C('lock', 'Cadera extendida arriba', 1, R => R.max('hipA'), 165, 150, '°', 'Termina arriba extendiendo la cadera y apretando glúteo'),
      ...backChecks(),
      ecc(o.ecc ?? 1.2, 0.5, 'Baja controlando, sin dejar caer el peso'),
    ],
    spine: true, backTilt: 25,
  }),
  hipthrust: () => ({
    view: 'lateral', camera: 'Cámara de perfil, a ras de suelo, de hombros a pies.',
    start: 128, end: 172, concentricFirst: true, need: ['sh', 'hip', 'kn', 'an'], spd: 'hip', phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an) }; },
    sig: m => m.hipA, fig: 'bridge',
    show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn']],
    checks: [
      C('ext', 'Extensión de cadera', 3, R => R.max('hipA'), 166, 150, '°', 'Sube la cadera hasta alinear hombro, cadera y rodilla'),
      C('hold', 'Pausa arriba', 2, R => R.hold, 0.8, 0.1, 's', 'Aguanta arriba apretando el glúteo'),
      C('feet', 'Desvío de la rodilla respecto a 90°', 1, R => Math.abs(R.turn('knee') - 90), 15, 35, '°', R => R.turn('knee') > 90 ? 'Acerca los pies: rodilla a 90° arriba' : 'Aleja un poco los pies: rodilla a 90° arriba'),
      ecc(1.0, 0.4),
    ],
  }),
  pushH: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil a la altura del banco, brazo y tronco visibles.',
    start: o.start ?? 160, end: o.end ?? 85, concentricFirst: false, need: o.need ?? ['sh', 'el', 'wr'], spd: o.spd ?? 'wr', phases: ['Arriba', 'Bajada', 'Abajo', 'Empuje'],
    metrics(P) {
      const s = sideOf(P); const t = (s.hip.x - s.sh.x) / ((s.an.x - s.sh.x) || 1e-6);
      return { s, elbow: ang(s.sh, s.el, s.wr), line: ang(s.sh, s.hip, s.an), sag: (s.hip.y - (s.sh.y + t * (s.an.y - s.sh.y))) * s.K, forearm: tilt(s.el, s.wr), torso: tilt(s.hip, s.sh) };
    },
    sig: m => m.elbow, fig: o.fig ?? 'bench',
    show: [['elbow', 'Codo', '°', 'el'], o.body ? ['line', 'Línea del cuerpo', '°', 'hip'] : ['forearm', 'Antebrazo respecto a la vertical', '°', 'wr']],
    checks: [
      C('depth', 'Profundidad (codo)', 3, R => R.min('elbow'), o.depth ?? 90, (o.depth ?? 90) + 25, '°', o.depthCue ?? 'Baja más, hasta rozar el pecho'),
      C('lock', 'Bloqueo arriba', 1, R => R.max('elbow'), 158, 138, '°', 'Estira los brazos del todo arriba'),
      ...(o.body ? [C('line', 'Cuerpo en línea', 3, R => R.min('line'), 162, 142, '°', R => R.mean('sag') > 0 ? 'Cadera caída: aprieta glúteo y abdomen' : 'Cadera demasiado alta: alinea el cuerpo')] : []),
      ...(o.forearm ? [C('fore', 'Antebrazo vertical abajo', 2, R => R.turn('forearm'), 12, 28, '°', 'Coloca el codo bajo la muñeca: antebrazo vertical en el punto bajo')] : []),
      ...(o.dips ? [C('lean', 'Inclinación del tronco', 1, R => R.max('torso'), 35, 55, '°', 'Demasiada inclinación: mantén el tronco más estable')] : []),
      ecc(o.ecc ?? 1.2, 0.5),
    ],
  }),
  pushV: () => ({
    view: 'frontal', camera: 'Cámara de frente, de muslos para arriba (la cadera tiene que verse) con margen sobre la cabeza.',
    start: 90, end: 162, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'wrL', 'wrR'], spd: 'wrL', phases: ['Abajo', 'Empuje', 'Bloqueo', 'Bajada'],
    metrics(P) { const b = both(P); return { b, elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, asym: Math.abs(b.wrL.y - b.wrR.y) * b.K, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) * b.K, ...frontLean(b) }; },
    sig: m => m.elbow, fig: 'press',
    show: [['elbow', 'Codos', '°', 'elL'], ['asym', 'Desnivel entre manos', 'cm', 'wrR'], ['lean', 'Inclinación del tronco', '°', 'shR']],
    checks: [
      C('lock', 'Codo en el bloqueo', 2, R => R.max('elbow'), 166, 145, '°', 'Estira del todo los codos arriba'),
      C('range', 'Recorrido abajo (codo)', 2, R => R.min('elbow'), 98, 122, '°', 'Baja hasta la altura de la barbilla'),
      C('sym', 'Desnivel entre manos', 2, R => R.max('asym'), 6, 16, 'cm', 'Sube los dos brazos a la vez, uno se queda atrás'),
      C('sway', 'Desplazamiento lateral del tronco', 1, R => R.max('sway'), 4, 11, 'cm', 'No te inclines a un lado: aprieta abdomen'),
      leanC(7, 15, 'Te echas atrás y arqueas la zona lumbar: aprieta glúteo y abdomen'),
      ecc(1.2, 0.5),
    ],
  }),
  pullV: o => ({
    view: 'frontal', camera: o.camera ?? 'Cámara de frente, barra y cuerpo entero visibles.',
    start: 160, end: o.end ?? 75, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'wrL', 'wrR'], spd: 'shL', phases: o.machine ? ['Arriba', 'Tirón', 'Pecho', 'Vuelta'] : ['Colgado', 'Tirón', 'Arriba', 'Bajada'],
    metrics(P) { const b = both(P); const w = mid(b.wrL, b.wrR); return { b, elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, chin: (w.y - b.nose.y) * b.K, swing: mid(b.hipL, b.hipR).x * b.K, asym: Math.abs(b.shL.y - b.shR.y) * b.K, ...frontLean(b) }; },
    sig: m => m.elbow, fig: o.fig ?? 'pullup',
    show: [['elbow', 'Codos', '°', 'elL'], ['chin', o.machine ? 'Manos respecto a la barbilla' : 'Barbilla sobre la barra', 'cm', 'wrR']],
    checks: [
      C('hang', o.machine ? 'Brazos estirados arriba' : 'Colgado completo (codo)', 2, R => R.max('elbow'), 155, 135, '°', 'Estira los brazos del todo antes de cada rep'),
      o.machine ? C('pull', 'Barra hasta el pecho (codo)', 3, R => R.min('elbow'), 80, 105, '°', 'Lleva la barra hasta la parte alta del pecho')
        : C('chin', 'Barbilla sobre la barra', 3, R => R.max('chin'), 3, -10, 'cm', 'Sube hasta pasar la barbilla por encima de la barra'),
      C('swing', o.machine ? 'Balanceo del tronco' : 'Balanceo (kipping)', 2, R => R.range('swing'), o.machine ? 8 : 10, o.machine ? 18 : 25, 'cm', o.machine ? 'No te eches atrás para bajar la barra' : 'Sin balanceo: controla el cuerpo'),
      C('sym', 'Hombros nivelados', 1, R => R.max('asym'), 4, 10, 'cm', 'Tira igual con los dos brazos'),
      { ...leanC(o.machine ? 22 : 20, o.machine ? 35 : 32, o.machine ? 'Te echas demasiado atrás: tira con la espalda, no con el peso del cuerpo' : 'Arqueas de más: mantén el abdomen firme'), safe: false },
      ecc(1.5, 0.6, 'Baja más lento, controlando la bajada'),
    ],
  }),
  row: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil del lado que trabaja, brazo y tronco visibles.',
    start: 160, end: o.end ?? 80, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'], spd: 'wr', phases: ['Estirado', 'Tirón', 'Apretar', 'Vuelta'],
    metrics(P) { const s = sideOf(P); return { s, elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh), hipX: s.hip.x * s.K, hipY: s.hip.y * s.K, line: ang(s.sh, s.hip, s.an) }; },
    sig: m => m.elbow, fig: o.fig ?? 'row',
    show: [['elbow', 'Codo', '°', 'el'], ['torso', 'Tronco', '°', 'sh']],
    checks: [
      C('stretch', 'Estiramiento (codo)', 2, R => R.max('elbow'), 150, 125, '°', 'Estira del todo el brazo'),
      C('pull', 'Tirón completo (codo)', 3, R => R.min('elbow'), 90, 115, '°', 'Tira más: lleva el codo por detrás del torso'),
      C('torso', 'Movimiento del tronco', 2, R => R.range('torso'), o.torsoTol ?? 8, (o.torsoTol ?? 8) + 10, '°', 'No uses el tronco: mantén la espalda quieta'),
      o.body ? C('line', 'Cuerpo en línea', 2, R => R.min('line'), 160, 140, '°', 'Cuerpo recto: no dejes caer la cadera') : C('hips', 'Movimiento de cadera', 1, R => Math.max(R.range('hipX'), R.range('hipY')), 4, 10, 'cm', 'Mantén la cadera fija'),
      C('squeeze', 'Pausa en la contracción', 1, R => R.hold, 0.3, 0, 's', 'Aprieta un instante antes de soltar'),
      ...(o.body ? [] : backChecks()),
      ecc(1.2, 0.5),
    ],
    spine: !o.body, backTilt: (o.fig ?? 'row') === 'row' ? 25 : 0,
  }),
  // pullover en polea: brazos casi rectos y tronco inclinado (es la postura correcta, no se penaliza); la rep la marca el ángulo del brazo con el tronco
  armPull: () => ({
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero visible con los brazos estirados.',
    start: 145, end: 50, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip', 'kn'], spd: 'wr', phases: ['Estirado', 'Tirón', 'Muslos', 'Vuelta'],
    metrics(P) { const s = sideOf(P); return { s, arm: ang(s.hip, s.sh, s.wr), elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh) }; },
    sig: m => m.arm, fig: 'pulldown',
    show: [['arm', 'Brazo respecto al tronco', '°', 'sh'], ['elbow', 'Codo', '°', 'el'], ['torso', 'Inclinación del tronco', '°', 'hip']],
    checks: [
      C('stretch', 'Estiramiento arriba (brazo)', 2, R => R.max('arm'), 130, 108, '°', 'Deja subir los brazos hasta estirar el dorsal'),
      C('pull', 'Manos hasta los muslos (brazo)', 3, R => R.min('arm'), 45, 65, '°', 'Lleva las manos hasta los muslos'),
      C('elbow', 'Brazos casi rectos (codo)', 2, R => R.min('elbow'), 140, 110, '°', 'No dobles los codos: tira con el dorsal, no con los tríceps'),
      C('torso', 'Tronco sin balanceo', 1, R => R.range('torso'), 25, 45, '°', 'No subas y bajes el tronco para mover el peso'),
      ...backChecks(),
      ecc(1.2, 0.5, 'Sube más lento, controlando la vuelta'),
    ],
    spine: true, backTilt: 25,
  }),
  elbow: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil, de rodillas para arriba.',
    start: o.start ?? 155, end: o.end ?? 55, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'], spd: 'wr', phases: o.phases ?? ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, elbow: ang(s.sh, s.el, s.wr), drift: tilt(s.el, s.sh), torso: tilt(s.hip, s.sh) }; },
    sig: m => m.elbow, fig: o.fig ?? 'curl',
    show: [['elbow', 'Codo', '°', 'el'], ['drift', 'Brazo respecto a la vertical', '°', 'sh'], ['torso', 'Tronco', '°', 'hip']],
    checks: [
      C('a', o.aLabel ?? 'Extensión abajo (codo)', 2, R => (o.start ?? 155) > (o.end ?? 55) ? R.max('elbow') : R.min('elbow'), o.ag ?? 148, o.ab ?? 125, '°', o.aCue ?? 'Estira el brazo del todo'),
      C('b', o.bLabel ?? 'Contracción arriba (codo)', 2, R => (o.start ?? 155) > (o.end ?? 55) ? R.min('elbow') : R.max('elbow'), o.bg ?? 60, o.bb ?? 85, '°', o.bCue ?? 'Completa el recorrido arriba'),
      C('elbow', 'Codo quieto', 2, R => R.range('drift'), o.driftTol ?? 15, (o.driftTol ?? 15) + 20, '°', 'Mantén el codo fijo, no lo muevas'),
      C('swing', 'Balanceo del tronco', 2, R => R.range('torso'), 6, 15, '°', 'No balancees el cuerpo para mover el peso'),
      ecc(1.5, 0.6),
      // de pie (curl, extensiones en polea): echarse atrás arquea la zona lumbar
      ...(['curl', 'pushdown'].includes(o.fig ?? 'curl') ? backChecks(3.5, 7) : []),
    ],
    spine: ['curl', 'pushdown'].includes(o.fig ?? 'curl'),
  }),
  // Máquina de aductores/abductores, sentado y de frente: apertura entre rodillas en % de la anchura de cadera
  hipmachine: o => ({
    view: 'frontal', camera: 'Cámara de frente a la altura de las rodillas, a unos 2 m: hombros, cadera y rodillas visibles.',
    start: o.start, end: o.end, concentricFirst: true, need: ['shL', 'shR', 'hipL', 'hipR', 'knL', 'knR'], spd: 'knL', phases: o.phases, fig: o.fig,
    metrics(P) { const b = both(P), hm = mid(b.hipL, b.hipR), hw = Math.abs(b.hipL.x - b.hipR.x) || 1, dL = Math.abs(b.knL.x - hm.x), dR = Math.abs(b.knR.x - hm.x);
      return { b, sp: Math.abs(b.knL.x - b.knR.x) / hw * 100, asym: Math.abs(dL - dR) / hw * 100, sway: Math.abs(mid(b.shL, b.shR).x - hm.x) * b.K }; },
    sig: m => m.sp,
    show: [['sp', 'Apertura entre rodillas', '%', 'knL'], ['asym', 'Diferencia entre piernas', '%', 'knR'], ['sway', 'Movimiento del tronco', 'cm', 'shL']],
    checks: o.checks.concat([
      C('sym', 'Las dos piernas a la vez', 2, R => R.max('asym'), 14, 30, '%', 'Mueve las dos piernas igual, sin adelantar una'),
      C('sway', 'Tronco quieto', 1, R => R.max('sway'), 3, 7, 'cm', 'Espalda apoyada: no te balancees para mover el peso'),
      ecc(1.5, 0.6, 'Vuelve más despacio, sin que las placas choquen'),
    ]),
  }),
  raise: () => ({
    view: 'frontal', camera: 'Cámara de frente, de rodillas para arriba, brazos abiertos visibles.',
    start: 22, end: 85, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'hipL', 'hipR'], spd: 'wrL', phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const b = both(P); const aL = ang(b.hipL, b.shL, b.elL), aR = ang(b.hipR, b.shR, b.elR); return { b, abd: (aL + aR) / 2, diff: Math.abs(aL - aR), elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) * b.K, ...frontLean(b) }; },
    sig: m => m.abd, fig: 'raise',
    show: [['abd', 'Elevación de brazos', '°', 'shL'], ['diff', 'Diferencia entre brazos', '°', 'shR'], ['lean', 'Inclinación del tronco', '°', 'hipR']],
    checks: [
      C('height', 'Altura arriba', 3, R => R.max('abd'), 78, 58, '°', 'Sube hasta la altura de los hombros'),
      C('over', 'Sin pasar del hombro', 1, R => R.max('abd'), 102, 122, '°', 'No subas por encima de los hombros'),
      C('elbow', 'Codo casi recto', 1, R => R.min('elbow'), 140, 110, '°', 'Brazos casi rectos, solo un poco de flexión'),
      C('sym', 'Diferencia entre brazos', 2, R => R.max('diff'), 12, 26, '°', 'Sube los dos brazos a la misma altura'),
      C('sway', 'Impulso del tronco', 1, R => R.max('sway'), 4, 9, 'cm', 'Sin impulso: no balancees el cuerpo'),
      leanC(8, 16, 'Te echas atrás para subir el peso: baja el peso y aprieta abdomen'),
      ecc(1.5, 0.6),
    ],
  }),
  muscleup: () => ({
    view: 'lateral', camera: 'Cámara de perfil, barra y cuerpo entero visibles con margen arriba.',
    start: 45, end: -35, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'], spd: 'sh', phases: ['Colgado', 'Tirón', 'Transición', 'Apoyo'],
    metrics(P) { const s = sideOf(P); return { s, wrs: (s.wr.y - s.sh.y) * s.K * -1, elbow: ang(s.sh, s.el, s.wr), swing: s.hip.x * s.K, kneeA: ang(s.hip, s.kn, s.an) }; },
    sig: m => m.wrs, fig: 'muscleup',
    show: [['wrs', 'Manos respecto a los hombros', 'cm', 'wr'], ['elbow', 'Codo', '°', 'el']],
    checks: [
      C('hang', 'Colgado completo (codo)', 2, R => R.max('elbow', 1), 155, 135, '°', 'Empieza cada rep con los brazos estirados'),
      C('lock', 'Bloqueo en el apoyo (codo)', 3, R => R.max('elbow', 2), 160, 140, '°', 'Termina arriba con los codos bloqueados'),
      C('trans', 'Transición rápida', 2, R => R.con, 1.2, 2.5, 's', 'Tira más explosivo para pasar la barra sin pararte'),
      C('kip', 'Balanceo', 1, R => R.range('swing'), 25, 50, 'cm', 'Controla el balanceo: tira más con la espalda'),
      C('legs', 'Piernas juntas y estiradas', 1, R => R.min('kneeA'), 150, 110, '°', 'Evita patear: piernas juntas y estiradas'),
    ],
  }),
  hold: o => ({
    mode: 'hold', target: o.target, view: 'lateral', camera: o.camera, need: o.need ?? ['sh', 'hip', 'an'], spd: 'hip', phases: ['Preparado', 'En posición', 'Aguantando', 'Fin'],
    metrics(P) { const s = sideOf(P); return { s, line: ang(s.sh, s.hip, s.an), hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh), shOpen: ang(s.hip, s.sh, s.el), lean: Math.abs(s.sh.x - s.wr.x) * s.K, hipH: (s.sh.y - s.hip.y) * s.K, inv: s.an.y < s.sh.y, hang: s.wr.y < s.sh.y, sag: s.hip.y - (s.sh.y + s.an.y) / 2 }; },
    sig: m => m.line, fig: o.fig, cond: o.cond, show: o.show,
    checks: [holdC(o.target), ...o.checks],
  }),
  calf: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil a ras de suelo, piernas y pies visibles.', start: 98, end: 124, concentricFirst: true, need: ['kn', 'an', 'ft'], spd: 'an', phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, ankle: ang(s.kn, s.an, s.ft), knee: ang(s.hip, s.kn, s.an) }; },
    sig: m => m.ankle, fig: o.fig ?? 'calf', show: [['ankle', 'Tobillo', '°', 'an'], ['knee', 'Rodilla', '°', 'kn']],
    checks: [C('top', 'Subida completa (tobillo)', 3, R => R.max('ankle'), 128, 114, '°', 'Sube más alto, sobre la punta del pie'), C('bottom', 'Estiramiento abajo (tobillo)', 2, R => R.min('ankle'), 96, 108, '°', 'Baja más el talón para estirar el gemelo'), C('hold', 'Pausa arriba', 1, R => R.hold, 0.6, 0.1, 's', 'Aguanta un instante arriba'), C('knee', 'Rodilla estable', 1, R => R.range('knee'), 6, 15, '°', 'No rebotes con las rodillas'), ecc(1.2, 0.4)],
  }),
  legraise: o => ({
    view: 'lateral', camera: o.camera ?? 'Cámara de perfil, barra y cuerpo entero visibles.', start: 165, end: o.end ?? 95, concentricFirst: true, need: ['sh', 'hip', 'kn', 'an'], spd: 'an', phases: ['Colgado', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), swing: s.hip.x * s.K }; },
    sig: m => m.hipA, fig: o.fig ?? 'legraise', show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn']],
    checks: [C('range', 'Piernas a la horizontal (cadera)', 3, R => R.min('hipA'), 95, 120, '°', 'Sube las piernas hasta la horizontal o más'), C('knee', 'Rodillas estiradas', 2, R => R.min('knee'), o.kneeG ?? 150, (o.kneeG ?? 150) - 30, '°', 'Estira más las rodillas'), C('swing', 'Sin balanceo', 2, R => R.range('swing'), 8, 20, 'cm', 'Controla el balanceo: sube sin impulso'), ecc(1.2, 0.4)],
  }),
  lift: o => ({
    view: 'lateral', camera: 'Cámara de perfil a 3–4 m, a la altura de la cadera; atleta, barra y discos enteros en plano.',
    start: o.start ?? -48, end: o.end, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip', 'kn', 'an'], spd: 'wr', phases: o.phases ?? ['Primer tirón', 'Segundo tirón', 'Recepción', 'Recuperación'],
    metrics(P) { const s = sideOf(P); const mf = (s.an.x + s.ft.x) / 2; const dir = Math.sign((s.ft.x - s.an.x) || 1); return { s, wrs: (s.sh.y - s.wr.y) * s.K, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh), bar: Math.abs(s.wr.x - mf) * s.K, armV: tilt(s.sh, s.wr), elH: (s.sh.y - s.el.y) * s.K, shBar: (s.sh.x - s.wr.x) * s.K * dir }; },
    sig: m => m.wrs, fig: o.fig, segments: o.jerk ? jerkSegments : liftSegments,
    show: [['knee', 'Rodilla', '°', 'kn'], ['hipA', 'Cadera', '°', 'hip'], ['bar', 'Barra al medio del pie', 'cm', 'wr'], ['elbow', 'Codo', '°', 'el']],
    checks: [...o.checks, ...backChecks()], spine: true, backTilt: 25,
  }),
};

// Segmentos de arrancada / cargada: tirón hasta la extensión máxima, recepción y recuperación
function liftSegments(fr, ex) {
  const iUp = fr.findIndex(f => f.m.wrs > ex.end * 0.4 + ex.start * 0.6);
  const lim = iUp > 0 ? iUp : fr.length - 1;
  let iExt = 0; for (let i = 0; i <= lim; i++) if (fr[i].m.hipA > fr[iExt].m.hipA) iExt = i;
  const ic = fr.findIndex((f, i) => i > iExt && f.p >= 0.8); const c0 = ic < 0 ? iExt : ic;
  let iLow = c0; for (let i = c0; i < fr.length; i++) { if (fr[i].p < 0.6) break; if (fr[i].m.knee < fr[iLow].m.knee) iLow = i; }
  let iEnd = iLow; while (iEnd + 1 < fr.length && fr[iEnd + 1].p >= 0.6) iEnd++;
  return { start: fr.slice(0, Math.max(1, Math.min(4, iExt))), pull: fr.slice(0, iExt + 1), catch: fr.slice(c0, iLow + 1), recover: fr.slice(iLow, iEnd + 1), turnover: fr[c0].t - fr[iExt].t };
}
// Envión / push press: fondo, impulso y recepción
function jerkSegments(fr) {
  const iUp = fr.findIndex(f => f.p > 0.3); const lim = iUp > 0 ? iUp : fr.length - 1;
  let iDip = 0; for (let i = 0; i <= lim; i++) if (fr[i].m.knee < fr[iDip].m.knee) iDip = i;
  const ic = fr.findIndex(f => f.p >= 0.85); const c0 = ic < 0 ? fr.length - 1 : ic;
  let iLow = c0; for (let i = c0; i < fr.length; i++) { if (fr[i].p < 0.7) break; if (fr[i].m.knee < fr[iLow].m.knee) iLow = i; }
  let iEnd = iLow; while (iEnd + 1 < fr.length && fr[iEnd + 1].p >= 0.7) iEnd++;
  return { start: fr.slice(0, 3), dip: fr.slice(0, iDip + 1), drive: fr.slice(iDip, c0 + 1), catch: fr.slice(c0, iLow + 1), recover: fr.slice(iLow, iEnd + 1), turnover: fr[c0].t - fr[iDip].t };
}
const pullChecks = [
  C('start', 'Hombros por delante de la barra al inicio', 1, R => R.mean('shBar', 'start'), 3, -6, 'cm', 'Empieza con los hombros por delante de la barra'),
  C('arms', 'Brazos estirados en el tirón (codo)', 2, R => R.min('elbow', 'pull'), 160, 140, '°', 'No tires con los brazos antes de extender la cadera'),
  C('ext', 'Extensión completa de cadera', 3, R => R.max('hipA', 'pull'), 172, 155, '°', 'Termina el segundo tirón: extiende del todo cadera y rodillas'),
  C('bar', 'Barra pegada al cuerpo en el tirón', 2, R => R.max('bar', 'pull'), 10, 24, 'cm', 'Barra pegada: la alejas del cuerpo en el tirón'),
  C('turn', 'Velocidad de la recepción', 2, R => R.seg.turnover, 0.45, 0.9, 's', 'Métete más rápido debajo de la barra'),
];
const ohChecks = [
  C('lockOH', 'Codos bloqueados en la recepción', 2, R => R.min('elbow', 'catch'), 165, 145, '°', 'Bloquea los codos al recibir: brazos firmes'),
  C('armV', 'Brazo vertical arriba', 2, R => R.mean('armV', 'recover'), 8, 20, '°', 'Termina con la barra encima de la nuca, brazo vertical'),
];

export const DISCIPLINES = [
  { id: 'halterofilia', name: 'Halterofilia', color: '#ff7a1a', desc: 'Arrancada, dos tiempos y auxiliares. Analiza tirón, extensión y recepción.', fig: 'snatch' },
  { id: 'calistenia', name: 'Calistenia', color: '#22e3ff', desc: 'Dominadas, fondos, muscle-up y skills con progresiones por nivel.', fig: 'muscleup' },
  { id: 'hipertrofia', name: 'Hipertrofia', color: '#ff3d7f', desc: 'Máquinas, poleas, mancuernas y barra: rango completo y control.', fig: 'curl' },
  { id: 'fuerza', name: 'Fuerza', color: '#8f7cff', desc: 'Sentadilla, banca, peso muerto y press: series pesadas con técnica.', fig: 'squat' },
  { id: 'kettlebell', name: 'Kettlebell', color: '#ffb020', desc: 'Swing, cargada, arrancada, press y goblet con pesa rusa: potencia y cadera explosiva.', fig: 'rdl' },
  { id: 'movilidad', name: 'Movilidad', color: '#4de8b0', desc: 'Estiramientos y movilidad para calentar y recuperar. Sin cámara.', fig: 'plank' },
  { id: 'atletico', name: 'Pliometría y cardio', color: '#ff5a5a', desc: 'Saltos, lanzamientos y cardio para potencia y condición física. Sin cámara.', fig: 'squat' },
];

const X = (tpl, info) => ({ ...tpl, ...info, fig: info.fig || tpl.fig });
export const EXERCISES = [
  // ---------- Halterofilia ----------
  X(T.lift({ end: 50, fig: 'snatch', checks: [...pullChecks, C('depth', 'Profundidad en la recepción (rodilla)', 2, R => R.min('knee', 'catch'), 75, 100, '°', 'Recibe más abajo, en sentadilla completa'), ...ohChecks, C('stand', 'Recuperación completa', 1, R => R.max('knee', 'recover'), 165, 145, '°', 'Ponte de pie del todo con la barra bloqueada')] }),
    { id: 'arrancada', name: 'Arrancada', disc: ['halterofilia'], group: 'Cuerpo completo', equip: 'barra', level: 'Avanzado', muscles: 'Cadena posterior, piernas, hombros, trapecio', loaded: true, step: 1, tips: ['Hombros por delante de la barra al despegar', 'Brazos largos hasta la extensión', 'Barra pegada al cuerpo', 'Métete rápido debajo y bloquea arriba'] }),
  X(T.lift({ end: 50, fig: 'snatch', checks: [...pullChecks, C('depth', 'Recepción alta (rodilla, power)', 2, R => R.min('knee', 'catch'), 95, 75, '°', 'En power la recepción es más alta: rodilla por encima de 90°'), ...ohChecks] }),
    { id: 'power-snatch', name: 'Arrancada de fuerza (power)', disc: ['halterofilia'], group: 'Cuerpo completo', equip: 'barra', level: 'Intermedio', muscles: 'Cadena posterior, hombros, trapecio', loaded: true, step: 1, tips: ['Extensión completa antes de tirar con los brazos', 'Recepción por encima de la paralela', 'Codos bloqueados al recibir'] }),
  X(T.lift({ end: 2, fig: 'clean', phases: ['Primer tirón', 'Segundo tirón', 'Rack', 'Recuperación'], checks: [...pullChecks, C('depth', 'Profundidad en la recepción (rodilla)', 2, R => R.min('knee', 'catch'), 75, 100, '°', 'Recibe en sentadilla frontal completa'), C('rack', 'Codos altos en el rack', 2, R => R.mean('elH', 'recover'), -4, -18, 'cm', 'Codos arriba en el rack: que la barra descanse sobre los hombros'), C('torsoR', 'Tronco erguido en la recepción', 1, R => R.max('torso', 'catch'), 30, 45, '°', 'Pecho alto al recibir, no te dobles'), C('stand', 'Recuperación completa', 1, R => R.max('knee', 'recover'), 165, 145, '°', 'Levántate del todo con la barra en el rack')] }),
    { id: 'cargada', name: 'Cargada (clean)', disc: ['halterofilia'], group: 'Cuerpo completo', equip: 'barra', level: 'Intermedio', muscles: 'Cadena posterior, piernas, trapecio', loaded: true, step: 1, tips: ['Espalda firme y hombros sobre la barra', 'Brazos largos hasta extender', 'Codos rápidos al rack', 'Recibe en sentadilla frontal'] }),
  X(T.lift({ end: 2, fig: 'clean', phases: ['Primer tirón', 'Segundo tirón', 'Rack', 'Recuperación'], checks: [...pullChecks, C('depth', 'Recepción alta (rodilla, power)', 2, R => R.min('knee', 'catch'), 95, 75, '°', 'En power la recepción es más alta'), C('rack', 'Codos altos en el rack', 2, R => R.mean('elH', 'recover'), -4, -18, 'cm', 'Codos arriba en el rack')] }),
    { id: 'power-clean', name: 'Cargada de fuerza (power clean)', disc: ['halterofilia', 'fuerza'], group: 'Cuerpo completo', equip: 'barra', level: 'Intermedio', muscles: 'Cadena posterior, trapecio', loaded: true, step: 2.5, tips: ['Extiende antes de flexionar los brazos', 'Codos rápidos', 'Recibe por encima de la paralela'] }),
  X(T.lift({ jerk: true, start: 2, end: 50, fig: 'jerk', phases: ['Rack', 'Fondo e impulso', 'Recepción', 'Recuperación'], checks: [
    C('dip', 'Profundidad del fondo (rodilla)', 2, R => R.min('knee', 'dip'), 135, 115, '°', 'Fondo corto: la rodilla no debe bajar tanto'),
    C('dipTorso', 'Tronco vertical en el fondo', 2, R => R.range('torso', 'dip'), 5, 12, '°', 'Fondo recto hacia abajo, con el tronco vertical'),
    C('drive', 'Extensión de piernas en el impulso', 2, R => R.max('knee', 'drive'), 170, 155, '°', 'Extiende las piernas del todo antes de meterte debajo'),
    C('lockOH', 'Codos bloqueados arriba', 3, R => R.min('elbow', 'catch'), 166, 148, '°', 'Bloquea los codos al recibir la barra'),
    C('armV', 'Brazo vertical arriba', 2, R => R.mean('armV', 'recover'), 8, 20, '°', 'Barra sobre la nuca, brazo vertical'),
    C('turn', 'Velocidad del impulso a la recepción', 1, R => R.seg.turnover, 0.45, 0.9, 's', 'Impulso más explosivo y métete rápido debajo')] }),
    { id: 'jerk', name: 'Envión (jerk)', disc: ['halterofilia'], group: 'Hombros y piernas', equip: 'barra', level: 'Avanzado', muscles: 'Piernas, hombros, tríceps', loaded: true, step: 1, tips: ['Fondo corto y vertical', 'Impulso explosivo con las piernas', 'Recibe con codos bloqueados', 'Barra sobre la nuca'] }),
  X(T.lift({ jerk: true, start: 2, end: 50, fig: 'jerk', phases: ['Rack', 'Fondo', 'Empuje', 'Bloqueo'], checks: [
    C('dip', 'Profundidad del fondo (rodilla)', 2, R => R.min('knee', 'dip'), 140, 120, '°', 'Fondo corto, la rodilla no debe bajar tanto'),
    C('dipTorso', 'Tronco vertical en el fondo', 2, R => R.range('torso', 'dip'), 5, 12, '°', 'Fondo recto hacia abajo'),
    C('lockOH', 'Codos bloqueados arriba', 3, R => R.min('elbow', 'catch'), 166, 148, '°', 'Bloquea los codos arriba'),
    C('armV', 'Brazo vertical arriba', 2, R => R.mean('armV', 'recover'), 8, 20, '°', 'Barra sobre la nuca, brazo vertical')] }),
    { id: 'push-press', name: 'Push press', disc: ['halterofilia', 'fuerza'], group: 'Hombros', equip: 'barra', level: 'Intermedio', muscles: 'Hombros, tríceps, piernas', loaded: true, step: 2.5, tips: ['Fondo recto, rodillas adelante', 'Empuja con las piernas y luego con los brazos', 'Bloquea con la barra sobre el medio del pie'] }),
  X(T.squat({ end: 85, depth: 80, torso: 25, overhead: true }), { id: 'sentadilla-overhead', name: 'Sentadilla overhead', disc: ['halterofilia'], group: 'Piernas y hombros', equip: 'barra', level: 'Intermedio', muscles: 'Piernas, hombros, core', loaded: true, step: 1, fig: 'ohs', tips: ['Agarre de arrancada, codos bloqueados', 'Barra sobre la nuca y el medio del pie', 'Baja hasta abajo con el pecho alto'] }),
  X(T.squat({ end: 85, depth: 85, torso: 30 }), { id: 'sentadilla-frontal', name: 'Sentadilla frontal', disc: ['halterofilia', 'fuerza', 'hipertrofia'], group: 'Piernas', equip: 'barra', level: 'Intermedio', muscles: 'Cuádriceps, glúteo, core', loaded: true, step: 2.5, tips: ['Codos altos en el rack', 'Tronco muy vertical', 'Baja por debajo de la paralela'] }),
  X({ ...T.hinge({ cf: true, start: 75, end: 172 }), checks: [C('ext', 'Extensión completa de cadera', 3, R => R.max('hipA'), 172, 155, '°', 'Extiende del todo la cadera arriba'), C('bar', 'Barra pegada al cuerpo', 2, R => R.max('bar'), 8, 22, 'cm', 'Mantén la barra pegada al cuerpo'), C('knee', 'Rodillas extendidas arriba', 2, R => R.max('knee'), 168, 150, '°', 'Extiende también las rodillas'), ecc(1.0, 0.3, 'Baja la barra controlando')] },
    { id: 'tiron-arrancada', name: 'Tirón de arrancada', disc: ['halterofilia'], group: 'Cadena posterior', equip: 'barra', level: 'Intermedio', muscles: 'Isquios, glúteo, trapecio', loaded: true, step: 2.5, fig: 'pull', tips: ['Hombros por delante de la barra', 'Brazos largos', 'Extensión completa y encogimiento'] }),
  // ---------- Piernas ----------
  X(T.squat({}), { id: 'sentadilla', name: 'Sentadilla trasera', disc: ['fuerza', 'hipertrofia'], group: 'Piernas', equip: 'barra', level: 'Intermedio', muscles: 'Cuádriceps, glúteo, aductores', loaded: true, step: 2.5, tips: ['Pies a la anchura de hombros', 'Rodillas siguen la dirección de los pies', 'Baja hasta muslo paralelo o más', 'Pecho alto y espalda neutra'] }),
  X(T.squat({ torso: 35 }), { id: 'goblet', name: 'Sentadilla goblet', disc: ['hipertrofia'], group: 'Piernas', equip: 'mancuernas', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2, tips: ['Mancuerna pegada al pecho', 'Codos entre las rodillas abajo', 'Tronco erguido'] }),
  X({ ...T.hinge({ cf: true, start: 70, end: 170 }), segments: fr => ({ start: fr.slice(0, 3) }), checks: [C('lock', 'Bloqueo de cadera arriba', 3, R => R.max('hipA'), 168, 152, '°', 'Bloquea arriba extendiendo la cadera'), C('bar', 'Barra sobre el medio del pie', 2, R => R.max('bar'), 8, 20, 'cm', 'La barra se aleja: mantenla rozando las piernas'), C('hips', 'Cadera y hombros suben a la vez', 2, R => R.mean('torso', 'start') - R.min('torso', 1), 18, 8, '°', 'No subas primero la cadera: hombros y cadera a la vez'), C('kneeL', 'Rodillas extendidas arriba', 1, R => R.max('knee'), 165, 150, '°', 'Extiende del todo las rodillas'), backChecks()[0], ecc(0.8, 0.3, 'Baja la barra controlada, sin soltarla')] },
    { id: 'peso-muerto', name: 'Peso muerto', disc: ['fuerza', 'hipertrofia'], group: 'Cadena posterior', equip: 'barra', level: 'Intermedio', muscles: 'Isquios, glúteo, espalda', loaded: true, step: 2.5, fig: 'deadlift', tips: ['Barra sobre el medio del pie', 'Espalda neutra antes de tirar', 'Empuja el suelo con las piernas', 'Bloquea con cadera y rodillas a la vez'] }),
  X(T.hinge({ kneeMin: 140 }), { id: 'pm-rumano', name: 'Peso muerto rumano', disc: ['hipertrofia', 'fuerza'], group: 'Cadena posterior', equip: 'barra', level: 'Principiante', muscles: 'Isquios, glúteo, erectores', loaded: true, step: 2.5, tips: ['Rodillas ligeramente flexionadas y fijas', 'Lleva la cadera atrás', 'Barra pegada a las piernas'] }),
  X(T.hinge({ kneeMin: 140 }), { id: 'pm-rumano-mancuernas', name: 'Peso muerto rumano con mancuernas', disc: ['hipertrofia'], group: 'Cadena posterior', equip: 'mancuernas', level: 'Principiante', muscles: 'Isquios, glúteo', loaded: true, step: 2, tips: ['Mancuernas rozando las piernas', 'Cadera atrás, espalda neutra'] }),
  X({ ...T.hipthrust(), fig: 'thrust' }, { id: 'hip-thrust', name: 'Hip thrust', disc: ['hipertrofia', 'fuerza'], group: 'Glúteo', equip: 'barra', level: 'Principiante', muscles: 'Glúteo mayor, isquios', loaded: true, step: 5, tips: ['Espalda alta apoyada en el banco', 'Arriba: hombro, cadera y rodilla en línea', 'Aprieta 1 segundo arriba'] }),
  X(T.knee({ camera: 'Cámara de perfil a la altura de la máquina, pierna entera visible.', start: 160, end: 90, rg: 90, rb: 115, lg: 155, lb: 135, rangeCue: 'Baja más el carro: rodillas a 90° o menos', lockCue: 'Extiende casi del todo sin bloquear de golpe', fig: 'legpress' }), { id: 'prensa', name: 'Prensa de piernas', disc: ['hipertrofia', 'fuerza'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 5, tips: ['Espalda baja pegada al respaldo', 'Baja hasta 90° o más', 'No bloquees de golpe las rodillas'] }),
  X(T.knee({ camera: 'Cámara de perfil, sentado en la máquina, pierna entera visible.', start: 95, end: 165, cf: true, rg: 165, rb: 145, rangeLabel: 'Extensión completa (rodilla)', rangeCue: 'Extiende la pierna del todo arriba', lg: 95, lb: 115, lockLabel: 'Recorrido abajo (rodilla)', lockCue: 'Baja hasta 90° antes de volver a subir', phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'], fig: 'legext', ecc: 1.5 }), { id: 'extension-cuadriceps', name: 'Extensión de cuádriceps', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Cuádriceps', loaded: true, step: 5, tips: ['Rodilla alineada con el eje de la máquina', 'Extiende del todo y aprieta', 'Baja en 2 segundos'] }),
  X(T.knee({ camera: 'Cámara de perfil, pierna entera visible en la máquina.', start: 165, end: 70, cf: true, rg: 70, rb: 95, rangeLabel: 'Flexión completa (rodilla)', rangeCue: 'Lleva los talones más cerca del glúteo', lg: 160, lb: 140, lockLabel: 'Extensión al volver (rodilla)', lockCue: 'Estira la pierna casi del todo al volver', phases: ['Estirado', 'Flexión', 'Arriba', 'Vuelta'], fig: 'legcurl', ecc: 1.5 }), { id: 'curl-femoral', name: 'Curl femoral en máquina', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Isquios', loaded: true, step: 5, tips: ['Cadera pegada al banco', 'Flexiona del todo', 'Vuelve despacio'] }),
  X(T.knee({ minKnee: true, start: 165, end: 92, rg: 100, rb: 125, torsoMax: 20, rangeCue: 'Baja más: rodilla trasera cerca del suelo', camera: 'Cámara de perfil, cuerpo entero visible.' }), { id: 'bulgara', name: 'Sentadilla búlgara', disc: ['hipertrofia'], group: 'Piernas', equip: 'mancuernas', level: 'Intermedio', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2, tips: ['Pie trasero apoyado en el banco', 'Baja vertical', 'Rodilla delantera sobre el pie'] }),
  X(T.knee({ minKnee: true, start: 165, end: 92, rg: 100, rb: 128, torsoMax: 18, rangeCue: 'Baja más: rodilla trasera cerca del suelo', camera: 'Cámara de perfil, cuerpo entero visible.' }), { id: 'zancada', name: 'Zancada', disc: ['hipertrofia', 'calistenia'], group: 'Piernas', equip: 'mancuernas', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2, tips: ['Paso largo, tronco vertical', 'Rodilla trasera casi al suelo'] }),
  // ---------- Pecho y hombro ----------
  X(T.pushH({ forearm: true, depth: 85 }), { id: 'press-banca', name: 'Press de banca', disc: ['fuerza', 'hipertrofia'], group: 'Pecho', equip: 'barra', level: 'Intermedio', muscles: 'Pectoral, tríceps, deltoides anterior', loaded: true, step: 2.5, tips: ['Escápulas juntas y abajo', 'Barra al pecho bajo', 'Antebrazo vertical en el punto bajo', 'Pies firmes en el suelo'] }),
  X(T.pushH({ forearm: true, depth: 85 }), { id: 'press-inclinado', name: 'Press inclinado con mancuernas', disc: ['hipertrofia'], group: 'Pecho', equip: 'mancuernas', level: 'Principiante', muscles: 'Pectoral superior, deltoides', loaded: true, step: 2, tips: ['Banco a 30–45°', 'Baja hasta estirar el pecho', 'Sube en arco controlado'] }),
  X(T.pushH({ depth: 90, camera: 'Cámara de perfil a la altura de la máquina, brazo visible.' }), { id: 'press-pecho-maquina', name: 'Press de pecho en máquina', disc: ['hipertrofia'], group: 'Pecho', equip: 'máquina', level: 'Principiante', muscles: 'Pectoral, tríceps', loaded: true, step: 5, tips: ['Espalda pegada al respaldo', 'Recorrido completo', 'Baja en 2 segundos'] }),
  X(T.pushV(), { id: 'press-militar', name: 'Press militar con barra', disc: ['fuerza', 'hipertrofia'], group: 'Hombros', equip: 'barra', level: 'Intermedio', muscles: 'Deltoides, tríceps', loaded: true, step: 2.5, tips: ['Glúteo y abdomen apretados', 'Barra en línea vertical', 'Mete la cabeza al pasar la barra'] }),
  X(T.pushV(), { id: 'press-mancuernas', name: 'Press de hombro con mancuernas', disc: ['hipertrofia'], group: 'Hombros', equip: 'mancuernas', level: 'Principiante', muscles: 'Deltoides, tríceps', loaded: true, step: 1, tips: ['Mancuernas a la altura de la barbilla', 'Empuja vertical', 'Los dos brazos a la vez'] }),
  X(T.raise(), { id: 'elevaciones', name: 'Elevaciones laterales', disc: ['hipertrofia'], group: 'Hombros', equip: 'mancuernas', level: 'Principiante', muscles: 'Deltoides lateral', loaded: true, step: 1, tips: ['Codos ligeramente flexionados', 'Hasta la altura de los hombros', 'Sin impulso'] }),
  // ---------- Espalda ----------
  X(T.pullV({ machine: true, camera: 'Cámara de frente, sentado en la máquina: barra, brazos y cadera visibles.' }), { id: 'jalon', name: 'Jalón al pecho', disc: ['hipertrofia'], group: 'Espalda', equip: 'polea', level: 'Principiante', muscles: 'Dorsal, bíceps', loaded: true, step: 5, fig: 'pulldown', tips: ['Pecho alto', 'Lleva la barra a la parte alta del pecho', 'Sube controlando'] }),
  X(T.row({ torsoTol: 12, camera: 'Cámara de perfil, sentado en la polea, tronco y brazo visibles.', fig: 'cablerow' }), { id: 'remo-polea', name: 'Remo en polea sentado', disc: ['hipertrofia'], group: 'Espalda', equip: 'polea', level: 'Principiante', muscles: 'Dorsal, romboides', loaded: true, step: 5, tips: ['Tronco quieto y erguido', 'Codos pegados', 'Aprieta escápulas al final'] }),
  X(T.row({}), { id: 'remo', name: 'Remo con mancuerna', disc: ['hipertrofia'], group: 'Espalda', equip: 'mancuernas', level: 'Principiante', muscles: 'Dorsal, romboides, bíceps', loaded: true, step: 2, tips: ['Espalda paralela al suelo y quieta', 'Tira con el codo hacia la cadera', 'Aprieta arriba un instante'] }),
  X(T.row({ torsoTol: 10 }), { id: 'remo-barra', name: 'Remo con barra', disc: ['fuerza', 'hipertrofia'], group: 'Espalda', equip: 'barra', level: 'Intermedio', muscles: 'Dorsal, trapecio, romboides', loaded: true, step: 2.5, tips: ['Tronco a unos 45° y fijo', 'Barra al ombligo', 'Sin tirones de cadera'] }),
  // ---------- Brazos ----------
  X(T.elbow({}), { id: 'curl', name: 'Curl de bíceps con mancuernas', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Principiante', muscles: 'Bíceps, braquial', loaded: true, step: 1, tips: ['Codos pegados al costado', 'Estira del todo abajo', 'Baja en 2 segundos'] }),
  X(T.elbow({}), { id: 'curl-barra', name: 'Curl con barra', disc: ['hipertrofia'], group: 'Brazos', equip: 'barra', level: 'Principiante', muscles: 'Bíceps', loaded: true, step: 1, tips: ['Codos fijos', 'Sin balanceo', 'Recorrido completo'] }),
  X(T.elbow({}), { id: 'curl-martillo', name: 'Curl martillo', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Principiante', muscles: 'Braquial, braquiorradial', loaded: true, step: 1, tips: ['Agarre neutro', 'Codo pegado', 'Sin balanceo'] }),
  X(T.elbow({ start: 60, end: 160, ag: 70, ab: 95, aLabel: 'Flexión arriba (codo)', aCue: 'Deja subir la cuerda hasta unos 70° de codo', bg: 160, bb: 140, bLabel: 'Extensión completa (codo)', bCue: 'Extiende del todo el codo abajo', driftTol: 12, phases: ['Arriba', 'Extensión', 'Abajo', 'Vuelta'], fig: 'pushdown' }), { id: 'triceps-polea', name: 'Extensión de tríceps en polea', disc: ['hipertrofia'], group: 'Brazos', equip: 'polea', level: 'Principiante', muscles: 'Tríceps', loaded: true, step: 2.5, tips: ['Codos pegados al cuerpo', 'Extiende del todo', 'Sube controlando'] }),
  X(T.elbow({ start: 55, end: 160, ag: 65, ab: 90, aLabel: 'Flexión (codo)', aCue: 'Baja más la barra hacia la frente', bg: 160, bb: 140, bLabel: 'Extensión completa (codo)', bCue: 'Extiende del todo los brazos', driftTol: 12, phases: ['Abajo', 'Extensión', 'Arriba', 'Bajada'], fig: 'frenchpress', camera: 'Cámara de perfil a la altura del banco, brazos visibles.' }), { id: 'press-frances', name: 'Press francés', disc: ['hipertrofia'], group: 'Brazos', equip: 'barra', level: 'Intermedio', muscles: 'Tríceps', loaded: true, step: 1, tips: ['Codos apuntando al techo y quietos', 'Baja hasta la frente', 'Extiende del todo'] }),
  // ---------- Calistenia ----------
  X(T.pullV({}), { id: 'dominadas', name: 'Dominadas', disc: ['calistenia', 'fuerza'], group: 'Espalda', equip: 'barra de dominadas', level: 'Intermedio', muscles: 'Dorsal, bíceps, core', loaded: false, step: 2.5, tips: ['Empieza colgado con brazos estirados', 'Barbilla por encima de la barra', 'Sin balanceo', 'Baja controlando'] }),
  X(T.pullV({}), { id: 'chin-up', name: 'Dominadas supinas (chin-up)', disc: ['calistenia'], group: 'Espalda', equip: 'barra de dominadas', level: 'Principiante', muscles: 'Dorsal, bíceps', loaded: false, step: 2.5, tips: ['Palmas hacia ti', 'Pecho a la barra', 'Recorrido completo'] }),
  X({ ...T.pullV({}), concentricFirst: false, start: 75, end: 160, phases: ['Arriba', 'Bajada', 'Abajo', 'Salto'], checks: [C('hang', 'Colgado completo al final (codo)', 2, R => R.max('elbow'), 155, 135, '°', 'Baja hasta estirar del todo los brazos'), C('chin', 'Empieza con la barbilla sobre la barra', 2, R => R.max('chin'), 3, -10, 'cm', 'Empieza arriba, con la barbilla sobre la barra'), C('ecc', 'Tiempo de bajada', 3, R => R.ecc, 3, 1, 's', 'Baja más lento: 3 a 5 segundos')] },
    { id: 'negativas', name: 'Dominadas negativas', disc: ['calistenia'], group: 'Espalda', equip: 'barra de dominadas', level: 'Principiante', muscles: 'Dorsal, bíceps', loaded: false, step: 0, tips: ['Sube de un salto', 'Baja en 3–5 segundos', 'Termina colgado del todo'] }),
  X(T.row({ body: true, torsoTol: 10, camera: 'Cámara de perfil, cuerpo entero bajo la barra visible.', fig: 'invrow' }), { id: 'remo-australiano', name: 'Remo australiano', disc: ['calistenia'], group: 'Espalda', equip: 'barra baja', level: 'Principiante', muscles: 'Dorsal, romboides, bíceps', loaded: false, step: 0, tips: ['Cuerpo recto de hombros a talones', 'Pecho a la barra', 'Aprieta escápulas'] }),
  X(T.pushH({ body: true, depth: 95, need: ['sh', 'el', 'wr', 'hip', 'an'], spd: 'sh', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', fig: 'pushup', depthCue: 'Baja el pecho más cerca del suelo', ecc: 1.0 }), { id: 'flexiones', name: 'Flexiones', disc: ['calistenia', 'hipertrofia'], group: 'Pecho', equip: 'peso corporal', level: 'Principiante', muscles: 'Pectoral, tríceps, core', loaded: false, step: 0, tips: ['Cuerpo recto de cabeza a talones', 'Pecho casi al suelo', 'Codos a unos 45°'] }),
  X(T.pushH({ dips: true, depth: 95, spd: 'sh', camera: 'Cámara de perfil, paralelas y cuerpo entero visibles.', fig: 'dip', depthCue: 'Baja hasta que el hombro quede a la altura del codo', ecc: 1.0 }), { id: 'fondos', name: 'Fondos en paralelas', disc: ['calistenia', 'hipertrofia'], group: 'Pecho', equip: 'paralelas', level: 'Intermedio', muscles: 'Pectoral inferior, tríceps', loaded: false, step: 2.5, tips: ['Hombros abajo, lejos de las orejas', 'Baja hasta 90° de codo', 'Bloquea arriba'] }),
  X(T.pushH({ depth: 95, spd: 'sh', camera: 'Cámara de perfil, cuerpo entero visible.', fig: 'pike', depthCue: 'Baja hasta casi tocar el suelo con la cabeza' }), { id: 'pike-pushup', name: 'Flexiones pike', disc: ['calistenia'], group: 'Hombros', equip: 'peso corporal', level: 'Principiante', muscles: 'Deltoides, tríceps', loaded: false, step: 0, tips: ['Cadera alta, forma de V invertida', 'Cabeza por delante de las manos', 'Codos hacia atrás'] }),
  X(T.muscleup(), { id: 'muscle-up', name: 'Muscle-up en barra', disc: ['calistenia'], group: 'Cuerpo superior', equip: 'barra de dominadas', level: 'Avanzado', muscles: 'Dorsal, pectoral, tríceps', loaded: false, step: 0, tips: ['Tirón explosivo hasta el pecho', 'Codos rápidos sobre la barra', 'Termina con los brazos bloqueados'] }),
  X(T.knee({ start: 165, end: 70, rg: 75, rb: 100, torsoMax: 45, balance: true, rangeCue: 'Baja más: glúteo cerca del talón', camera: 'Cámara de perfil, cuerpo entero visible.', fig: 'pistol', ecc: 1.5 }), { id: 'pistol', name: 'Sentadilla pistol', disc: ['calistenia'], group: 'Piernas', equip: 'peso corporal', level: 'Avanzado', muscles: 'Cuádriceps, glúteo, equilibrio', loaded: false, step: 0, tips: ['Pierna libre estirada delante', 'Talón apoyado todo el recorrido', 'Brazos al frente para equilibrar'] }),
  X(T.hold({ target: 45, fig: 'plank', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', cond: m => m.torso > 55 && m.line > 140, show: [['line', 'Línea hombro-cadera-tobillo', '°', 'hip'], ['torso', 'Tronco respecto a la vertical', '°', 'sh']],
    checks: [C('line', 'Cuerpo en línea', 3, R => R.mean('line'), 170, 155, '°', R => R.mean('sag') > 0 ? 'Cadera caída: aprieta glúteo y abdomen' : 'Cadera alta: baja hasta alinear el cuerpo'), C('still', 'Estabilidad', 1, R => R.range('line'), 6, 15, '°', 'Mantén la posición sin moverte')] }),
    { id: 'plancha', name: 'Plancha abdominal', disc: ['calistenia', 'hipertrofia'], group: 'Core', equip: 'peso corporal', level: 'Principiante', muscles: 'Core, glúteo', loaded: false, step: 0, tips: ['Codos bajo los hombros', 'Cuerpo recto', 'Aprieta glúteo y abdomen'] }),
  X(T.hold({ target: 15, fig: 'lsit', camera: 'Cámara de perfil, paralelas o suelo y cuerpo entero visibles.', need: ['sh', 'hip', 'kn', 'an', 'wr'], cond: m => m.hipA < 125 && m.torso < 35, show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn']],
    checks: [C('hip', 'Piernas a 90° (cadera)', 3, R => R.mean('hipA'), 95, 115, '°', 'Sube más las piernas, hasta la horizontal'), C('knee', 'Rodillas estiradas', 2, R => R.mean('knee'), 165, 140, '°', 'Estira las rodillas'), C('elbow', 'Brazos bloqueados', 1, R => R.mean('elbow'), 165, 145, '°', 'Bloquea los codos y empuja hacia abajo')] }),
    { id: 'l-sit', name: 'L-sit', disc: ['calistenia'], group: 'Core', equip: 'paralelas', level: 'Intermedio', muscles: 'Core, flexores de cadera, tríceps', loaded: false, step: 0, tips: ['Hombros abajo, brazos bloqueados', 'Piernas juntas y estiradas', 'Piernas a la horizontal'] }),
  X(T.hold({ target: 20, fig: 'handstand', camera: 'Cámara de perfil, cuerpo entero con margen arriba y abajo.', need: ['sh', 'hip', 'an', 'el', 'wr'], cond: m => m.inv && m.torso < 40, show: [['line', 'Línea del cuerpo', '°', 'hip'], ['shOpen', 'Apertura de hombro', '°', 'sh'], ['elbow', 'Codo', '°', 'el']],
    checks: [C('line', 'Cuerpo alineado (sin banana)', 3, R => R.mean('line'), 170, 155, '°', 'Cierra costillas y aprieta glúteo: evita la forma de banana'), C('open', 'Hombros abiertos', 2, R => R.mean('shOpen'), 165, 145, '°', 'Empuja el suelo y abre más los hombros'), C('elbow', 'Brazos bloqueados', 2, R => R.mean('elbow'), 168, 150, '°', 'Bloquea los codos'), C('still', 'Estabilidad', 1, R => R.range('line'), 8, 18, '°', 'Corrige con los dedos, no con el cuerpo')] }),
    { id: 'pino', name: 'Pino (handstand)', disc: ['calistenia'], group: 'Hombros', equip: 'peso corporal', level: 'Avanzado', muscles: 'Hombros, core, antebrazos', loaded: false, step: 0, tips: ['Manos a la anchura de hombros', 'Empuja el suelo, hombros abiertos', 'Cuerpo en línea, glúteo apretado'] }),
  X(T.hold({ target: 10, fig: 'frontlever', camera: 'Cámara de perfil, barra y cuerpo entero visibles.', need: ['sh', 'hip', 'wr', 'el'], cond: m => m.hang && m.torso > 55, show: [['torso', 'Tronco respecto a la vertical', '°', 'sh'], ['elbow', 'Codo', '°', 'el'], ['hipA', 'Cadera', '°', 'hip']],
    checks: [C('horiz', 'Espalda horizontal', 3, R => Math.abs(90 - R.mean('torso')), 8, 22, '°', 'Sube la cadera hasta poner la espalda horizontal'), C('elbow', 'Brazos estirados', 2, R => R.mean('elbow'), 165, 145, '°', 'Brazos rectos: no flexiones los codos'), C('still', 'Estabilidad', 1, R => R.range('torso'), 8, 18, '°', 'Aguanta sin oscilar')] }),
    { id: 'front-lever', name: 'Front lever (tuck o completo)', disc: ['calistenia'], group: 'Espalda', equip: 'barra de dominadas', level: 'Avanzado', muscles: 'Dorsal, core, deltoides posterior', loaded: false, step: 0, tips: ['Brazos rectos, escápulas deprimidas', 'Espalda paralela al suelo', 'Progresa: tuck, avanzado, una pierna, completo'] }),
  X(T.hold({ target: 10, fig: 'planche', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', need: ['sh', 'hip', 'wr', 'el'], cond: m => !m.inv && !m.hang && m.torso > 50 && m.hipH > -25, show: [['lean', 'Hombros por delante de las manos', 'cm', 'sh'], ['elbow', 'Codo', '°', 'el'], ['hipH', 'Cadera respecto a hombros', 'cm', 'hip']],
    checks: [C('lean', 'Inclinación hacia delante', 3, R => R.mean('lean'), 10, 2, 'cm', 'Inclínate más: hombros por delante de las manos'), C('elbow', 'Brazos bloqueados', 2, R => R.mean('elbow'), 168, 150, '°', 'Bloquea los codos'), C('hips', 'Cadera a la altura de los hombros', 2, R => Math.abs(R.mean('hipH')), 8, 20, 'cm', 'Sube la cadera a la altura de los hombros')] }),
    { id: 'planche', name: 'Planche (tuck o completo)', disc: ['calistenia'], group: 'Hombros', equip: 'peso corporal', level: 'Avanzado', muscles: 'Deltoides anterior, core, bíceps', loaded: false, step: 0, tips: ['Brazos bloqueados', 'Protracción escapular', 'Inclínate hasta despegar los pies'] }),
  // ---------- Ampliación de la biblioteca ----------
  // Halterofilia
  X(T.lift({ end: 50, start: -10, fig: 'snatch', checks: [C('arms', 'Brazos estirados en el tirón (codo)', 2, R => R.min('elbow', 'pull'), 160, 140, '°', 'No tires con los brazos antes de extender la cadera'), C('ext', 'Extensión completa de cadera', 3, R => R.max('hipA', 'pull'), 172, 155, '°', 'Extiende del todo cadera y rodillas'), C('bar', 'Barra pegada al cuerpo', 2, R => R.max('bar', 'pull'), 10, 24, 'cm', 'Barra pegada: no la alejes'), C('turn', 'Velocidad de la recepción', 2, R => R.seg.turnover, 0.4, 0.8, 's', 'Métete más rápido debajo de la barra'), ...ohChecks] }),
    { id: 'arrancada-colgante', name: 'Arrancada colgante', disc: ['halterofilia'], group: 'Cuerpo completo', equip: 'barra', level: 'Intermedio', muscles: 'Cadena posterior, hombros, trapecio', loaded: true, step: 1, tips: ['Barra sobre las rodillas', 'Cadera atrás y hombros sobre la barra', 'Extensión explosiva', 'Recibe con los codos bloqueados'] }),
  X(T.lift({ end: 2, start: -10, fig: 'clean', phases: ['Colgado', 'Segundo tirón', 'Rack', 'Recuperación'], checks: [C('arms', 'Brazos estirados en el tirón (codo)', 2, R => R.min('elbow', 'pull'), 160, 140, '°', 'Brazos largos hasta extender'), C('ext', 'Extensión completa de cadera', 3, R => R.max('hipA', 'pull'), 172, 155, '°', 'Extiende del todo la cadera'), C('bar', 'Barra pegada al cuerpo', 2, R => R.max('bar', 'pull'), 10, 24, 'cm', 'Barra pegada al cuerpo'), C('rack', 'Codos altos en el rack', 2, R => R.mean('elH', 'recover'), -4, -18, 'cm', 'Codos arriba en el rack')] }),
    { id: 'cargada-colgante', name: 'Cargada colgante', disc: ['halterofilia'], group: 'Cuerpo completo', equip: 'barra', level: 'Intermedio', muscles: 'Cadena posterior, trapecio', loaded: true, step: 1, tips: ['Empieza con la barra sobre las rodillas', 'Extiende antes de flexionar los brazos', 'Codos rápidos al rack'] }),
  X(T.lift({ jerk: true, start: 2, end: 50, fig: 'jerk', phases: ['Rack', 'Fondo', 'Empuje', 'Recepción'], checks: [C('dip', 'Profundidad del fondo (rodilla)', 2, R => R.min('knee', 'dip'), 135, 115, '°', 'Fondo corto'), C('dipTorso', 'Tronco vertical en el fondo', 2, R => R.range('torso', 'dip'), 5, 12, '°', 'Fondo recto hacia abajo'), C('catchK', 'Recepción con rodillas flexionadas', 1, R => R.min('knee', 'catch'), 145, 165, '°', 'Recibe la barra flexionando las rodillas'), C('lockOH', 'Codos bloqueados', 3, R => R.min('elbow', 'catch'), 166, 148, '°', 'Bloquea los codos al recibir'), C('armV', 'Brazo vertical', 2, R => R.mean('armV', 'recover'), 8, 20, '°', 'Barra sobre la nuca')] }),
    { id: 'push-jerk', name: 'Push jerk', disc: ['halterofilia', 'fuerza'], group: 'Hombros y piernas', equip: 'barra', level: 'Intermedio', muscles: 'Hombros, tríceps, piernas', loaded: true, step: 2.5, tips: ['Fondo e impulso como en el push press', 'Métete debajo flexionando las rodillas', 'Bloquea y luego ponte de pie'] }),
  X({ ...T.hinge({ cf: true, start: 75, end: 172, fig: 'pull' }), checks: [C('ext', 'Extensión completa de cadera', 3, R => R.max('hipA'), 172, 155, '°', 'Extiende del todo la cadera'), C('bar', 'Barra pegada al cuerpo', 2, R => R.max('bar'), 8, 22, 'cm', 'Barra pegada'), C('knee', 'Rodillas extendidas arriba', 2, R => R.max('knee'), 168, 150, '°', 'Extiende también las rodillas'), ecc(1.0, 0.3, 'Baja la barra controlando')] },
    { id: 'tiron-cargada', name: 'Tirón de cargada', disc: ['halterofilia', 'fuerza'], group: 'Cadena posterior', equip: 'barra', level: 'Intermedio', muscles: 'Isquios, glúteo, trapecio', loaded: true, step: 2.5, tips: ['Agarre de cargada', 'Hombros por delante de la barra', 'Extensión y encogimiento'] }),
  X(T.squat({ end: 85, depth: 80, torso: 25, overhead: true }), { id: 'snatch-balance', name: 'Snatch balance', disc: ['halterofilia'], group: 'Piernas y hombros', equip: 'barra', level: 'Avanzado', muscles: 'Piernas, hombros, core', loaded: true, step: 1, fig: 'ohs', tips: ['Barra en la espalda, agarre de arrancada', 'Empuja y métete debajo rápido', 'Recibe en sentadilla con codos bloqueados'] }),
  // Piernas
  X(T.squat({ end: 85, depth: 90, torso: 30, camera: 'Cámara de perfil a la altura de la cadera, máquina y cuerpo entero visibles.' }), { id: 'sentadilla-hack', name: 'Sentadilla hack', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 5, tips: ['Espalda pegada al respaldo', 'Pies a media altura de la plataforma', 'Baja hasta 90° o más'] }),
  X(T.squat({ torso: 35 }), { id: 'sentadilla-smith', name: 'Sentadilla en multipower', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2.5, tips: ['Pies un poco adelantados', 'Baja controlando', 'Rodillas en la dirección de los pies'] }),
  X(T.squat({ torso: 30 }), { id: 'sentadilla-sumo', name: 'Sentadilla sumo con mancuerna', disc: ['hipertrofia'], group: 'Piernas', equip: 'mancuernas', level: 'Principiante', muscles: 'Aductores, glúteo, cuádriceps', loaded: true, step: 2, tips: ['Pies abiertos y puntas hacia fuera', 'Rodillas hacia fuera', 'Tronco erguido'] }),
  X(T.squat({ depth: 95 }), { id: 'sentadilla-pausa', name: 'Sentadilla con pausa', disc: ['fuerza'], group: 'Piernas', equip: 'barra', level: 'Intermedio', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2.5, tips: ['Pausa de 2 s abajo sin rebotar', 'Mantén la tensión', 'Sube con pecho y cadera a la vez'] }),
  X(T.squat({ torso: 30 }), { id: 'sentadilla-aire', name: 'Sentadilla sin peso', disc: ['calistenia'], group: 'Piernas', equip: 'peso corporal', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: false, step: 0, tips: ['Brazos al frente para equilibrar', 'Baja por debajo de la paralela', 'Talones apoyados'] }),
  X(T.knee({ minKnee: true, start: 165, end: 92, rg: 100, rb: 128, torsoMax: 18, rangeCue: 'Baja más: rodilla trasera cerca del suelo', camera: 'Cámara de perfil, cuerpo entero visible.' }), { id: 'zancada-inversa', name: 'Zancada inversa', disc: ['hipertrofia', 'calistenia'], group: 'Piernas', equip: 'mancuernas', level: 'Principiante', muscles: 'Glúteo, cuádriceps', loaded: true, step: 2, tips: ['Paso atrás largo', 'Tronco vertical', 'Empuja con el talón delantero'] }),
  X(T.knee({ start: 160, end: 95, rg: 100, rb: 125, torsoMax: 25, balance: true, rangeCue: 'Sube a un cajón más alto o baja más', camera: 'Cámara de perfil, cajón y cuerpo entero visibles.' }), { id: 'step-up', name: 'Subida al cajón', disc: ['hipertrofia'], group: 'Piernas', equip: 'mancuernas', level: 'Principiante', muscles: 'Cuádriceps, glúteo', loaded: true, step: 2, tips: ['Pie entero en el cajón', 'Sube sin impulsarte con la pierna de abajo', 'Baja controlando'] }),
  X(T.knee({ camera: 'Cámara de perfil, tumbado en la máquina, pierna entera visible.', start: 165, end: 70, cf: true, rg: 70, rb: 95, rangeLabel: 'Flexión completa (rodilla)', rangeCue: 'Lleva los talones más cerca del glúteo', lg: 160, lb: 140, lockLabel: 'Extensión al volver (rodilla)', lockCue: 'Estira casi del todo al volver', phases: ['Estirado', 'Flexión', 'Arriba', 'Vuelta'], fig: 'legcurl', ecc: 1.5 }), { id: 'curl-femoral-sentado', name: 'Curl femoral sentado', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Isquios', loaded: true, step: 5, tips: ['Rodilla alineada con el eje', 'Flexiona del todo', 'Vuelve en 2 segundos'] }),
  X(T.hinge({ kneeMin: 150, depth: 115 }), { id: 'buenos-dias', name: 'Buenos días', disc: ['fuerza', 'halterofilia'], group: 'Cadena posterior', equip: 'barra', level: 'Intermedio', muscles: 'Isquios, lumbar, glúteo', loaded: true, step: 2.5, tips: ['Barra en la espalda', 'Rodillas casi estiradas', 'Espalda neutra, cadera atrás'] }),
  X({ ...T.hinge({ cf: true, start: 75, end: 170, fig: 'deadlift' }), checks: [C('lock', 'Bloqueo de cadera arriba', 3, R => R.max('hipA'), 168, 152, '°', 'Bloquea arriba con glúteo'), C('bar', 'Barra sobre el medio del pie', 2, R => R.max('bar'), 8, 20, 'cm', 'Mantén la barra pegada'), C('torso', 'Tronco erguido al despegar', 2, R => R.max('torso', 1), 45, 60, '°', 'En sumo el tronco va más vertical: pecho arriba'), backChecks()[0], ecc(0.8, 0.3, 'Baja la barra controlada')] },
    { id: 'peso-muerto-sumo', name: 'Peso muerto sumo', disc: ['fuerza'], group: 'Cadena posterior', equip: 'barra', level: 'Intermedio', muscles: 'Glúteo, aductores, isquios', loaded: true, step: 2.5, tips: ['Pies muy abiertos, agarre por dentro', 'Rodillas hacia fuera', 'Pecho alto y empuja el suelo'] }),
  X({ ...T.hinge({ cf: true, start: 80, end: 170, fig: 'deadlift' }), checks: [C('lock', 'Bloqueo de cadera arriba', 3, R => R.max('hipA'), 168, 152, '°', 'Bloquea arriba con glúteo'), C('kneeL', 'Rodillas extendidas arriba', 2, R => R.max('knee'), 165, 150, '°', 'Extiende las rodillas'), backChecks()[0], ecc(0.8, 0.3, 'Baja controlando')] },
    { id: 'peso-muerto-hexagonal', name: 'Peso muerto con barra hexagonal', disc: ['fuerza', 'hipertrofia'], group: 'Cadena posterior', equip: 'barra', level: 'Principiante', muscles: 'Cuádriceps, glúteo, isquios', loaded: true, step: 2.5, tips: ['Colócate en el centro de la barra', 'Espalda neutra', 'Empuja con las piernas'] }),
  X(T.hinge({ kneeMin: 130, depth: 120, ecc: 0.5, barG: 30, fig: 'swing', camera: 'Cámara de perfil, cuerpo entero y la pesa rusa visibles.' }), { id: 'kettlebell-swing', name: 'Swing con kettlebell', disc: ['kettlebell', 'hipertrofia', 'fuerza'], group: 'Cadena posterior', equip: 'kettlebell', level: 'Principiante', muscles: 'Glúteo, isquios, core', loaded: true, step: 4, tips: ['Bisagra de cadera, no sentadilla', 'Golpe de cadera explosivo', 'La pesa sube hasta el pecho'] }),
  X(T.hinge({ depth: 110, kneeMin: 150, camera: 'Cámara de perfil, banco y cuerpo entero visibles.' }), { id: 'hiperextension', name: 'Hiperextensiones', disc: ['hipertrofia'], group: 'Cadena posterior', equip: 'máquina', level: 'Principiante', muscles: 'Lumbar, glúteo, isquios', loaded: true, step: 5, tips: ['Cadera apoyada en el borde', 'Sube hasta alinear el cuerpo', 'Sin hiperextender la lumbar'] }),
  X(T.hipthrust(), { id: 'puente-gluteo', name: 'Puente de glúteo', disc: ['calistenia', 'hipertrofia'], group: 'Glúteo', equip: 'peso corporal', level: 'Principiante', muscles: 'Glúteo, isquios', loaded: false, step: 0, tips: ['Tumbado boca arriba', 'Empuja con los talones', 'Aprieta arriba 1 segundo'] }),
  X(T.hipthrust(), { id: 'hip-thrust-maquina', name: 'Hip thrust en máquina', disc: ['hipertrofia'], group: 'Glúteo', equip: 'máquina', level: 'Principiante', muscles: 'Glúteo mayor', loaded: true, step: 5, tips: ['Espalda alta en el respaldo', 'Barbilla recogida', 'Aprieta arriba'] }),
  X(T.calf({}), { id: 'gemelos-pie', name: 'Elevación de talones de pie', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Gemelos, sóleo', loaded: true, step: 5, tips: ['Baja el talón para estirar', 'Sube del todo a la punta', 'Pausa arriba'] }),
  X(T.calf({ camera: 'Cámara de perfil, sentado en la máquina, pierna y pie visibles.' }), { id: 'gemelos-sentado', name: 'Gemelos sentado', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Sóleo, gemelos', loaded: true, step: 5, tips: ['Rodillas bajo el apoyo', 'Recorrido completo', 'Sin rebotes'] }),
  // Pecho y hombro
  X(T.pushH({ forearm: true, depth: 85 }), { id: 'press-banca-mancuernas', name: 'Press de banca con mancuernas', disc: ['hipertrofia'], group: 'Pecho', equip: 'mancuernas', level: 'Principiante', muscles: 'Pectoral, tríceps, deltoides', loaded: true, step: 2, tips: ['Escápulas atrás', 'Baja hasta estirar el pecho', 'Antebrazo vertical'] }),
  X(T.pushH({ forearm: true, depth: 85 }), { id: 'press-declinado', name: 'Press declinado', disc: ['hipertrofia'], group: 'Pecho', equip: 'barra', level: 'Intermedio', muscles: 'Pectoral inferior, tríceps', loaded: true, step: 2.5, tips: ['Pies sujetos', 'Barra a la parte baja del pecho', 'Controla la bajada'] }),
  X(T.pushH({ depth: 85 }), { id: 'press-cerrado', name: 'Press de banca agarre cerrado', disc: ['fuerza', 'hipertrofia'], group: 'Brazos', equip: 'barra', level: 'Intermedio', muscles: 'Tríceps, pectoral', loaded: true, step: 2.5, tips: ['Manos a la anchura de hombros', 'Codos pegados', 'Barra al esternón'] }),
  X(T.pushH({ depth: 90, camera: 'Cámara de perfil a la altura de la máquina, brazo visible.' }), { id: 'press-inclinado-maquina', name: 'Press inclinado en máquina', disc: ['hipertrofia'], group: 'Pecho', equip: 'máquina', level: 'Principiante', muscles: 'Pectoral superior, deltoides', loaded: true, step: 5, tips: ['Asiento a la altura del pecho alto', 'Espalda pegada', 'Sin bloquear de golpe'] }),
  X(T.pushV(), { id: 'press-arnold', name: 'Press Arnold', disc: ['hipertrofia'], group: 'Hombros', equip: 'mancuernas', level: 'Intermedio', muscles: 'Deltoides anterior y lateral', loaded: true, step: 1, tips: ['Empieza con palmas hacia ti', 'Gira mientras subes', 'Bloquea arriba'] }),
  X(T.pushV(), { id: 'press-hombro-maquina', name: 'Press de hombro en máquina', disc: ['hipertrofia'], group: 'Hombros', equip: 'máquina', level: 'Principiante', muscles: 'Deltoides, tríceps', loaded: true, step: 5, tips: ['Asiento con las asas a la altura de la barbilla', 'Espalda pegada', 'Recorrido completo'] }),
  X(T.raise(), { id: 'elevaciones-polea', name: 'Elevaciones laterales en polea', disc: ['hipertrofia'], group: 'Hombros', equip: 'polea', level: 'Intermedio', muscles: 'Deltoides lateral', loaded: true, step: 2.5, tips: ['Polea baja al lado contrario', 'Sube hasta el hombro', 'Baja en 2 segundos'] }),
  X(T.row({ torsoTol: 10, camera: 'Cámara de perfil, polea alta y brazo visibles.', fig: 'cablerow' }), { id: 'face-pull', name: 'Face pull', disc: ['hipertrofia'], group: 'Hombros', equip: 'polea', level: 'Principiante', muscles: 'Deltoides posterior, trapecio', loaded: true, step: 2.5, tips: ['Cuerda a la altura de la cara', 'Codos altos y hacia fuera', 'Rota hacia fuera al final'] }),
  // Espalda
  X(T.pullV({ machine: true, camera: 'Cámara de frente, sentado en la máquina: barra, brazos y cadera visibles.' }), { id: 'jalon-estrecho', name: 'Jalón agarre estrecho', disc: ['hipertrofia'], group: 'Espalda', equip: 'polea', level: 'Principiante', muscles: 'Dorsal, bíceps', loaded: true, step: 5, fig: 'pulldown', tips: ['Agarre neutro estrecho', 'Pecho alto', 'Codos hacia las costillas'] }),
  X(T.pullV({}), { id: 'dominadas-lastradas', name: 'Dominadas lastradas', disc: ['calistenia', 'fuerza'], group: 'Espalda', equip: 'barra de dominadas', level: 'Avanzado', muscles: 'Dorsal, bíceps', loaded: true, step: 2.5, tips: ['Cinturón o mochila con peso', 'Mismo recorrido que sin lastre', 'Sin balanceo'] }),
  X(T.pullV({ machine: true, camera: 'Cámara de frente, máquina y cuerpo entero visibles.' }), { id: 'dominadas-asistidas', name: 'Dominadas asistidas en máquina', disc: ['calistenia', 'hipertrofia'], group: 'Espalda', equip: 'máquina', level: 'Principiante', muscles: 'Dorsal, bíceps', loaded: true, step: 5, tips: ['Más peso = más ayuda', 'Recorrido completo', 'Baja controlando'] }),
  X(T.row({ torsoTol: 8 }), { id: 'remo-pendlay', name: 'Remo Pendlay', disc: ['fuerza'], group: 'Espalda', equip: 'barra', level: 'Intermedio', muscles: 'Dorsal, trapecio, romboides', loaded: true, step: 2.5, tips: ['Tronco paralelo al suelo', 'La barra vuelve al suelo en cada rep', 'Tirón explosivo al pecho bajo'] }),
  X(T.row({ torsoTol: 10 }), { id: 'remo-t', name: 'Remo en T', disc: ['hipertrofia', 'fuerza'], group: 'Espalda', equip: 'barra', level: 'Intermedio', muscles: 'Dorsal, romboides, trapecio', loaded: true, step: 2.5, tips: ['Tronco a 45° y fijo', 'Tira hacia el abdomen', 'Aprieta escápulas'] }),
  X(T.row({ torsoTol: 12, camera: 'Cámara de perfil, sentado en la máquina, tronco y brazo visibles.', fig: 'cablerow' }), { id: 'remo-maquina', name: 'Remo en máquina', disc: ['hipertrofia'], group: 'Espalda', equip: 'máquina', level: 'Principiante', muscles: 'Dorsal, romboides', loaded: true, step: 5, tips: ['Pecho apoyado', 'Codos atrás', 'Aprieta al final'] }),
  // Brazos
  X(T.elbow({ ag: 150, bg: 55 }), { id: 'curl-predicador', name: 'Curl predicador', disc: ['hipertrofia'], group: 'Brazos', equip: 'barra', level: 'Principiante', muscles: 'Bíceps', loaded: true, step: 1, tips: ['Axila pegada al banco', 'Estira casi del todo', 'Sin levantar los codos'] }),
  X(T.elbow({ driftTol: 10 }), { id: 'curl-concentrado', name: 'Curl concentrado', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Principiante', muscles: 'Bíceps', loaded: true, step: 1, tips: ['Codo apoyado en el muslo', 'Sube girando la muñeca', 'Baja lento'] }),
  X(T.elbow({}), { id: 'curl-polea', name: 'Curl en polea', disc: ['hipertrofia'], group: 'Brazos', equip: 'polea', level: 'Principiante', muscles: 'Bíceps', loaded: true, step: 2.5, tips: ['Codos fijos', 'Tensión constante', 'Recorrido completo'] }),
  X(T.elbow({ ag: 155 }), { id: 'curl-inclinado', name: 'Curl inclinado con mancuernas', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Intermedio', muscles: 'Bíceps (cabeza larga)', loaded: true, step: 1, tips: ['Banco a 45–60°', 'Brazos colgando por detrás del cuerpo', 'Sin adelantar el codo'] }),
  X(T.elbow({ start: 60, end: 160, ag: 70, ab: 95, aLabel: 'Flexión arriba (codo)', aCue: 'Deja subir la cuerda hasta unos 70°', bg: 160, bb: 140, bLabel: 'Extensión completa (codo)', bCue: 'Extiende del todo y separa la cuerda abajo', driftTol: 12, phases: ['Arriba', 'Extensión', 'Abajo', 'Vuelta'], fig: 'pushdown' }), { id: 'triceps-cuerda', name: 'Extensión de tríceps con cuerda', disc: ['hipertrofia'], group: 'Brazos', equip: 'polea', level: 'Principiante', muscles: 'Tríceps', loaded: true, step: 2.5, tips: ['Codos pegados', 'Abre la cuerda abajo', 'Sube controlando'] }),
  X(T.elbow({ start: 55, end: 160, ag: 65, ab: 90, aLabel: 'Flexión (codo)', aCue: 'Baja más la mancuerna detrás de la cabeza', bg: 160, bb: 140, bLabel: 'Extensión completa (codo)', bCue: 'Extiende del todo los brazos', driftTol: 15, phases: ['Abajo', 'Extensión', 'Arriba', 'Bajada'], fig: 'press', camera: 'Cámara de perfil, de cintura para arriba con margen sobre la cabeza.' }), { id: 'triceps-overhead', name: 'Extensión de tríceps sobre la cabeza', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Principiante', muscles: 'Tríceps (cabeza larga)', loaded: true, step: 1, tips: ['Codos apuntando arriba', 'Baja detrás de la cabeza', 'No abras los codos'] }),
  X(T.elbow({ start: 80, end: 165, ag: 90, ab: 110, aLabel: 'Flexión al inicio (codo)', aCue: 'Empieza con el codo a 90°', bg: 160, bb: 140, bLabel: 'Extensión completa (codo)', bCue: 'Estira del todo el brazo atrás', driftTol: 12, phases: ['Flexionado', 'Extensión', 'Atrás', 'Vuelta'], fig: 'row' }), { id: 'patada-triceps', name: 'Patada de tríceps', disc: ['hipertrofia'], group: 'Brazos', equip: 'mancuernas', level: 'Principiante', muscles: 'Tríceps', loaded: true, step: 1, tips: ['Tronco inclinado y brazo pegado', 'Solo se mueve el antebrazo', 'Aprieta al estirar'] }),
  // Calistenia
  X(T.pushH({ body: true, depth: 95, need: ['sh', 'el', 'wr', 'hip', 'an'], spd: 'sh', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', fig: 'pushup', depthCue: 'Baja el pecho hasta las manos', ecc: 1.0 }), { id: 'flexiones-diamante', name: 'Flexiones diamante', disc: ['calistenia'], group: 'Brazos', equip: 'peso corporal', level: 'Intermedio', muscles: 'Tríceps, pectoral', loaded: false, step: 0, tips: ['Manos juntas formando un rombo', 'Codos pegados', 'Cuerpo recto'] }),
  X(T.pushH({ body: true, depth: 95, need: ['sh', 'el', 'wr', 'hip', 'an'], spd: 'sh', camera: 'Cámara de perfil, banco y cuerpo entero visibles.', fig: 'pushup', ecc: 1.0 }), { id: 'flexiones-inclinadas', name: 'Flexiones inclinadas', disc: ['calistenia'], group: 'Pecho', equip: 'peso corporal', level: 'Principiante', muscles: 'Pectoral, tríceps', loaded: false, step: 0, tips: ['Manos en un banco o mesa', 'Cuerpo recto', 'Pecho al borde'] }),
  X(T.pushH({ body: true, depth: 95, need: ['sh', 'el', 'wr', 'hip', 'an'], spd: 'sh', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', fig: 'pushup', ecc: 1.2 }), { id: 'flexiones-declinadas', name: 'Flexiones con pies elevados', disc: ['calistenia'], group: 'Pecho', equip: 'peso corporal', level: 'Intermedio', muscles: 'Pectoral superior, hombros', loaded: false, step: 0, tips: ['Pies en un banco', 'Cuerpo recto', 'Baja hasta casi tocar'] }),
  X(T.pushH({ dips: true, depth: 95, spd: 'sh', camera: 'Cámara de perfil, banco y cuerpo entero visibles.', fig: 'dip', ecc: 1.0 }), { id: 'fondos-banco', name: 'Fondos en banco', disc: ['calistenia'], group: 'Brazos', equip: 'peso corporal', level: 'Principiante', muscles: 'Tríceps, pectoral', loaded: false, step: 0, tips: ['Manos en el borde del banco', 'Espalda cerca del banco', 'Baja hasta 90° de codo'] }),
  X(T.pushH({ depth: 95, spd: 'sh', camera: 'Cámara de perfil, pared y cuerpo entero visibles.', fig: 'pike', depthCue: 'Baja hasta tocar el suelo con la cabeza' }), { id: 'flexiones-pino', name: 'Flexiones en pino (HSPU)', disc: ['calistenia'], group: 'Hombros', equip: 'peso corporal', level: 'Avanzado', muscles: 'Deltoides, tríceps, trapecio', loaded: false, step: 0, tips: ['Pino contra la pared', 'Cabeza forma un triángulo con las manos', 'Bloquea arriba'] }),
  X(T.legraise({}), { id: 'elevacion-piernas', name: 'Elevación de piernas colgado', disc: ['calistenia', 'hipertrofia'], group: 'Core', equip: 'barra de dominadas', level: 'Intermedio', muscles: 'Abdomen, flexores de cadera', loaded: false, step: 0, tips: ['Colgado con hombros activos', 'Piernas estiradas', 'Sin balanceo'] }),
  X(T.legraise({ kneeG: 60, camera: 'Cámara de perfil, cuerpo entero visible.' }), { id: 'rodillas-pecho', name: 'Rodillas al pecho colgado', disc: ['calistenia'], group: 'Core', equip: 'barra de dominadas', level: 'Principiante', muscles: 'Abdomen', loaded: false, step: 0, tips: ['Sube las rodillas al pecho', 'Sin balanceo', 'Baja controlando'] }),
  X(T.hold({ target: 30, fig: 'pullup', camera: 'Cámara de perfil, barra y cuerpo entero visibles.', need: ['sh', 'el', 'wr', 'hip'], cond: m => m.hang && m.torso < 25, show: [['elbow', 'Codo', '°', 'el'], ['torso', 'Tronco', '°', 'sh']],
    checks: [C('elbow', 'Brazos estirados', 2, R => R.mean('elbow'), 160, 140, '°', 'Estira los brazos del todo'), C('still', 'Sin balanceo', 1, R => R.range('torso'), 5, 12, '°', 'Quédate quieto, sin balancearte')] }),
    { id: 'colgado', name: 'Colgado en barra', disc: ['calistenia'], group: 'Espalda', equip: 'barra de dominadas', level: 'Principiante', muscles: 'Antebrazo, dorsal', loaded: false, step: 0, tips: ['Agarre completo', 'Hombros activos', 'Respira tranquilo'] }),
  X(T.hold({ target: 30, fig: 'plank', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.', cond: m => m.torso > 60 && m.line > 135 && m.shOpen > 110, show: [['line', 'Línea del cuerpo', '°', 'hip'], ['shOpen', 'Brazos sobre la cabeza', '°', 'sh']],
    checks: [C('line', 'Cuerpo en forma de barca', 3, R => R.mean('line'), 160, 175, '°', 'Recoge más: costillas abajo y piernas despegadas'), C('still', 'Estabilidad', 1, R => R.range('line'), 6, 15, '°', 'Mantén la posición sin moverte')] }),
    { id: 'hollow', name: 'Hollow body', disc: ['calistenia'], group: 'Core', equip: 'peso corporal', level: 'Principiante', muscles: 'Abdomen', loaded: false, step: 0, tips: ['Lumbar pegada al suelo', 'Brazos y piernas despegados', 'Forma de barca'] }),
  X(T.hold({ target: 45, fig: 'squat', camera: 'Cámara de perfil, pared y cuerpo entero visibles.', need: ['hip', 'kn', 'an', 'sh'], cond: m => m.knee < 120 && m.knee > 65 && m.torso < 30, show: [['knee', 'Rodilla', '°', 'kn'], ['torso', 'Tronco', '°', 'sh']],
    checks: [C('knee', 'Rodillas a 90°', 3, R => Math.abs(R.mean('knee') - 90), 8, 22, '°', 'Ajusta la altura: muslos paralelos al suelo'), C('torso', 'Espalda en la pared', 1, R => R.mean('torso'), 10, 25, '°', 'Apoya toda la espalda en la pared')] }),
    { id: 'sentadilla-isometrica', name: 'Sentadilla isométrica en pared', disc: ['calistenia', 'hipertrofia'], group: 'Piernas', equip: 'peso corporal', level: 'Principiante', muscles: 'Cuádriceps', loaded: false, step: 0, tips: ['Espalda pegada a la pared', 'Rodillas a 90°', 'Peso en los talones'] }),
];

/* ---------- Figuras (dos poses en una caja 100x100) ---------- */
const S = (h, s, e, w, hp, k, a) => ({ h, s, e, w, hp, k, a });
// ---------- Kettlebell: variantes con pesa rusa que reutilizan el análisis del ejercicio base ----------
const KB = (base, info) => { const b = EXERCISES.find(e => e.id === base); if (b) EXERCISES.push({ ...b, disc: ['kettlebell'], equip: 'kettlebell', loaded: true, step: 2, camera: b.camera?.replace(/barra|mancuerna/gi, 'kettlebell'), ...info }); };
KB('goblet', { id: 'kb-goblet', name: 'Sentadilla goblet con kettlebell', level: 'Principiante', muscles: 'Cuádriceps, glúteo, core', tips: ['Kettlebell pegada al pecho, sujeta por los cuernos', 'Codos por dentro de las rodillas abajo', 'Pecho alto todo el recorrido'] });
KB('sentadilla-frontal', { id: 'kb-sentadilla-rack', name: 'Sentadilla con doble kettlebell en rack', level: 'Intermedio', muscles: 'Cuádriceps, glúteo, core, espalda alta', tips: ['Pesas en rack: muñecas rectas y codos pegados', 'Baja controlado con el tronco erguido', 'No dejes que las pesas tiren de ti hacia delante'] });
KB('power-clean', { id: 'kb-cargada', name: 'Cargada con kettlebell', level: 'Intermedio', muscles: 'Glúteo, isquios, trapecio, antebrazo', tips: ['La pesa viaja pegada al cuerpo, no en arco', 'Cadera explosiva y mano que «abraza» la pesa', 'Recibe en rack sin golpear el antebrazo'] });
KB('power-snatch', { id: 'kb-arrancada', name: 'Arrancada con kettlebell', level: 'Avanzado', muscles: 'Glúteo, isquios, hombros, trapecio', tips: ['Swing potente y tirón alto con el codo', 'Mete la mano y bloquea arriba sin que la pesa golpee', 'Bíceps junto a la oreja en el bloqueo'] });
KB('press-mancuernas', { id: 'kb-press', name: 'Press de hombro con kettlebell', level: 'Principiante', muscles: 'Hombros, tríceps, core', tips: ['Sale del rack con el antebrazo vertical', 'Glúteo y abdomen apretados, sin arquear', 'Bloquea arriba con el bíceps junto a la oreja'] });
KB('push-press', { id: 'kb-push-press', name: 'Push press con kettlebell', level: 'Intermedio', muscles: 'Hombros, tríceps, cuádriceps', tips: ['Flexión corta de rodillas, tronco vertical', 'Las piernas lanzan, los brazos terminan', 'Baja la pesa al rack amortiguando con las piernas'] });
KB('remo', { id: 'kb-remo', name: 'Remo a una mano con kettlebell', level: 'Principiante', muscles: 'Dorsal, bíceps, trapecio', tips: ['Espalda plana, apoyo firme', 'Lleva el codo hacia la cadera', 'Sin girar el tronco al subir'] });
KB('pm-rumano-mancuernas', { id: 'kb-rumano', name: 'Peso muerto rumano con kettlebell', level: 'Principiante', muscles: 'Isquios, glúteo, lumbar', tips: ['Rodillas suaves, cadera atrás', 'Pesas pegadas a las piernas', 'Espalda neutra hasta notar los isquios'] });
KB('peso-muerto-sumo', { id: 'kb-peso-muerto-sumo', name: 'Peso muerto sumo con kettlebell', level: 'Principiante', muscles: 'Glúteo, aductores, isquios', tips: ['Pies abiertos, pesa entre los talones', 'Pecho alto y espalda neutra', 'Empuja el suelo y aprieta glúteo arriba'] });
KB('zancada', { id: 'kb-zancada', name: 'Zancada con kettlebell', level: 'Principiante', muscles: 'Cuádriceps, glúteo', tips: ['Pesa en rack o goblet', 'Rodilla trasera casi al suelo', 'Tronco vertical al empujar'] });
KB('bulgara', { id: 'kb-bulgara', name: 'Búlgara con kettlebell', level: 'Intermedio', muscles: 'Cuádriceps, glúteo, aductores', tips: ['Pesa en goblet o a los lados', 'Baja vertical, sin irte hacia delante', 'Empuja con el talón delantero'] });
KB('press-banca-mancuernas', { id: 'kb-press-suelo', name: 'Press en suelo con kettlebell', level: 'Principiante', muscles: 'Pecho, tríceps, hombros', tips: ['Codos a 45° hasta tocar el suelo', 'Muñecas rectas, la pesa detrás de la mano', 'Pausa breve abajo y empuja'] });
KB('tiron-cargada', { id: 'kb-tiron-alto', name: 'Tirón alto sumo con kettlebell', level: 'Intermedio', muscles: 'Trapecio, glúteo, hombros', tips: ['Extiende la cadera primero', 'Codos altos y por fuera', 'Baja controlando, no dejes caer la pesa'] });
KB('sentadilla-overhead', { id: 'kb-sentadilla-overhead', name: 'Sentadilla overhead con kettlebell', level: 'Avanzado', muscles: 'Cuádriceps, glúteo, hombros, core', tips: ['Brazo bloqueado y vertical todo el recorrido', 'Mira la pesa o al frente, sin perder el bloqueo', 'Baja solo hasta donde mantengas el brazo firme'] });

// ---------- Core: variantes isométricas que reutilizan el análisis de la plancha ----------
const VAR = (base, info) => { const b = EXERCISES.find(e => e.id === base); if (b) EXERCISES.push({ ...b, ...info }); };
VAR('plancha', { id: 'plancha-lateral', name: 'Plancha lateral', disc: ['calistenia', 'hipertrofia'], level: 'Principiante', muscles: 'Oblicuos, glúteo medio, core', tips: ['Codo bajo el hombro', 'Cadera alta: hombro, cadera y tobillo en línea', 'Haz los dos lados el mismo tiempo'] });
VAR('plancha', { id: 'plancha-alta', name: 'Plancha con brazos extendidos', disc: ['calistenia', 'hipertrofia'], level: 'Principiante', muscles: 'Core, hombros, serrato', tips: ['Manos bajo los hombros, codos bloqueados', 'Empuja el suelo y separa las escápulas', 'Cuerpo recto, glúteo apretado'] });

// Más polea y máquinas de gimnasio
const G = (base, info) => VAR(base, { disc: ['hipertrofia'], ...info });
G('press-pecho-maquina', { id: 'cruce-poleas-alto', name: 'Cruce de poleas alto', equip: 'polea', group: 'Pecho', level: 'Principiante', muscles: 'Pecho (parte baja), hombros', camera: 'Cámara de frente, brazos y tronco visibles.', tips: ['Poleas arriba, un paso adelante', 'Codos algo flexionados y fijos', 'Junta las manos a la altura del ombligo'] });
G('press-pecho-maquina', { id: 'cruce-poleas-medio', name: 'Aperturas en polea a media altura', equip: 'polea', group: 'Pecho', level: 'Principiante', muscles: 'Pecho, hombros', camera: 'Cámara de frente, brazos y tronco visibles.', tips: ['Poleas a la altura del pecho', 'Abraza un árbol: codos fijos', 'Aprieta el pecho al juntar las manos'] });
G('press-pecho-maquina', { id: 'cruce-poleas-bajo', name: 'Cruce de poleas bajo', equip: 'polea', group: 'Pecho', level: 'Principiante', muscles: 'Pecho (parte alta), hombros', camera: 'Cámara de frente, brazos y tronco visibles.', tips: ['Poleas abajo, sube en diagonal', 'Manos juntas a la altura de la barbilla', 'Sin encoger los hombros'] });
G('press-pecho-maquina', { id: 'press-pecho-polea', name: 'Press de pecho en polea', equip: 'polea', group: 'Pecho', level: 'Principiante', muscles: 'Pecho, tríceps, hombros', tips: ['De pie, un pie adelantado', 'Empuja al frente y junta las manos', 'Vuelve despacio con los codos a 45°'] });
G('press-pecho-maquina', { id: 'pec-deck', name: 'Aperturas en máquina (pec deck)', equip: 'máquina', group: 'Pecho', level: 'Principiante', muscles: 'Pecho', tips: ['Asiento con las manos a la altura del pecho', 'Codos un poco flexionados', 'Pausa de un segundo al cerrar'] });
G('press-pecho-maquina', { id: 'press-inclinado-polea', name: 'Press inclinado en polea', equip: 'polea', group: 'Pecho', level: 'Intermedio', muscles: 'Pecho (parte alta), hombros, tríceps', tips: ['Banco inclinado entre dos poleas bajas', 'Empuja hacia arriba y al centro', 'Controla la bajada'] });
G('triceps-polea', { id: 'triceps-barra-v', name: 'Tríceps en polea con barra V', level: 'Principiante', tips: ['Codos pegados al cuerpo', 'Extiende del todo abajo', 'Sube sin que se muevan los codos'] });
G('triceps-polea', { id: 'triceps-polea-una-mano', name: 'Tríceps en polea a una mano', level: 'Principiante', tips: ['Agarre supino o neutro', 'Codo fijo junto al costado', 'Cambia de brazo con las mismas reps'] });
G('triceps-polea', { id: 'triceps-polea-invertido', name: 'Tríceps en polea con agarre invertido', level: 'Intermedio', tips: ['Palmas hacia arriba', 'Codos fijos', 'Peso moderado para no forzar muñecas'] });
G('curl-predicador', { id: 'predicador-maquina', name: 'Curl predicador en máquina', equip: 'máquina', level: 'Principiante', tips: ['Axila pegada al borde del banco', 'Baja casi hasta estirar', 'Sube sin levantar los codos'] });
G('curl-predicador', { id: 'predicador-mancuerna', name: 'Curl predicador con mancuerna', equip: 'mancuernas', level: 'Principiante', tips: ['Un brazo cada vez', 'Baja lento la última parte', 'Muñeca neutra'] });
G('curl-polea', { id: 'curl-bayesiano', name: 'Curl bayesiano en polea', level: 'Intermedio', tips: ['De espaldas a la polea baja', 'Brazo por detrás del cuerpo al empezar', 'Sube sin adelantar el codo'] });
G('curl-polea', { id: 'curl-cuerda-polea', name: 'Curl martillo con cuerda en polea', level: 'Principiante', tips: ['Agarre neutro con la cuerda', 'Codos pegados', 'Aprieta arriba'] });
G('jalon', { id: 'jalon-neutro', name: 'Jalón con agarre neutro', level: 'Principiante', tips: ['Agarre de palmas enfrentadas', 'Lleva el agarre a la parte alta del pecho', 'Pecho alto, sin balancearte'] });
G('jalon', { id: 'jalon-supino', name: 'Jalón con agarre supino', level: 'Principiante', tips: ['Palmas hacia ti, a la anchura de los hombros', 'Codos hacia las costillas', 'Sube controlando'] });
G('jalon', { id: 'jalon-una-mano', name: 'Jalón a una mano', level: 'Intermedio', tips: ['Codo hacia la cadera', 'Estira del todo arriba', 'Sin girar el tronco'] });
G('jalon', { id: 'jalon-maquina', name: 'Jalón en máquina', equip: 'máquina', level: 'Principiante', tips: ['Ajusta el rodillo a los muslos', 'Tira con los codos, no con las manos', 'Sube despacio'] });
G('jalon', { ...T.armPull(), id: 'pullover-polea', name: 'Pullover en polea', level: 'Intermedio', muscles: 'Dorsal, tríceps (cabeza larga)', tips: ['Con cuerda: cadera atrás y tronco inclinado', 'Brazos casi rectos, lleva la cuerda hasta los muslos', 'Siente el dorsal, no los tríceps'] });
G('remo-polea', { id: 'remo-polea-una-mano', name: 'Remo en polea a una mano', level: 'Principiante', tips: ['Tira del codo hacia la cadera', 'Estira el dorsal al volver', 'Tronco quieto'] });
G('remo-polea', { id: 'remo-polea-abierto', name: 'Remo en polea con agarre abierto', level: 'Principiante', muscles: 'Espalda alta, deltoides posterior, trapecio', tips: ['Barra larga y codos abiertos', 'Lleva la barra al pecho', 'Junta las escápulas'] });
G('remo-t', { id: 'remo-t-apoyado', name: 'Remo en T con pecho apoyado', equip: 'máquina', level: 'Principiante', tips: ['Pecho pegado al apoyo', 'Codos hacia atrás y escápulas juntas', 'Baja hasta estirar del todo'] });
G('remo-t', { id: 'remo-mancuerna-banco', name: 'Remo con mancuernas en banco inclinado', equip: 'mancuernas', level: 'Principiante', tips: ['Tumbado boca abajo en el banco', 'Codos hacia atrás', 'Pausa arriba'] });
G('face-pull', { id: 'posterior-polea', name: 'Pájaro en polea (deltoides posterior)', level: 'Principiante', muscles: 'Deltoides posterior, trapecio medio', tips: ['Cruza los cables a la altura de los hombros', 'Abre los brazos casi rectos', 'Sin encoger los hombros'] });
G('face-pull', { id: 'posterior-maquina', name: 'Deltoides posterior en máquina', equip: 'máquina', level: 'Principiante', muscles: 'Deltoides posterior, trapecio medio', tips: ['Pecho contra el apoyo', 'Abre con los codos ligeramente flexionados', 'Controla la vuelta'] });
G('elevaciones-polea', { id: 'elevaciones-frontales-polea', name: 'Elevaciones frontales en polea', level: 'Principiante', muscles: 'Deltoides anterior', tips: ['De espaldas a la polea baja', 'Sube hasta la altura de los hombros', 'Sin balancear el tronco'] });
G('elevaciones', { id: 'encogimientos', name: 'Encogimientos con mancuernas', level: 'Principiante', group: 'Espalda', muscles: 'Trapecio', camera: 'Cámara de frente, tronco visible.', tips: ['Sube los hombros hacia las orejas', 'Pausa arriba', 'Sin girar los hombros'] });
// Más kettlebell
KB('elevaciones', { id: 'kb-halo', name: 'Halo con kettlebell', level: 'Principiante', group: 'Hombros', muscles: 'Hombros, core, trapecio', camera: 'Cámara de frente, tronco y brazos visibles.', tips: ['Sujeta la pesa por los cuernos, boca abajo', 'Rodea la cabeza pegada al cuello, sin mover el tronco', 'Alterna el sentido en cada serie'] });
KB('kettlebell-swing', { id: 'kb-swing-una-mano', name: 'Swing a una mano con kettlebell', level: 'Intermedio', muscles: 'Glúteo, isquios, core, antebrazo', tips: ['Hombro «metido», sin dejar que la pesa tire de él', 'El tronco no gira', 'Cambia de mano en cada serie'] });
KB('kettlebell-swing', { id: 'kb-swing-americano', name: 'Swing americano con kettlebell', level: 'Intermedio', muscles: 'Glúteo, isquios, hombros, core', tips: ['La pesa sube por encima de la cabeza', 'Sin arquear la zona lumbar arriba', 'Usa menos peso que en el swing ruso'] });
KB('kettlebell-swing', { id: 'kb-figura-8', name: 'Figura en 8 con kettlebell', level: 'Intermedio', muscles: 'Glúteo, isquios, core, antebrazo', tips: ['Pasa la pesa entre las piernas de una mano a otra', 'Espalda neutra en la bisagra', 'Ritmo constante, sin tirones'] });
KB('kettlebell-swing', { id: 'kb-peso-muerto', name: 'Peso muerto con kettlebell', level: 'Principiante', muscles: 'Glúteo, isquios, lumbar', tips: ['Pesa entre los pies, a la altura del arco', 'Cadera atrás y espalda neutra', 'Termina apretando glúteo, sin echarte atrás'] });
KB('buenos-dias', { id: 'kb-molino', name: 'Molino (windmill) con kettlebell', level: 'Avanzado', group: 'Core', muscles: 'Oblicuos, hombros, isquios, glúteo', camera: 'Cámara de frente, cuerpo entero visible.', tips: ['Brazo de arriba bloqueado y vertical', 'Mira la pesa todo el recorrido', 'Cadera atrás hacia el lado de la pesa'] });
KB('zancada-inversa', { id: 'kb-turkish-getup', name: 'Levantamiento turco (Turkish get-up)', level: 'Avanzado', group: 'Cuerpo completo', muscles: 'Hombros, core, glúteo, cuádriceps', camera: 'Cámara de lado, cuerpo entero visible en el suelo y de pie.', tips: ['Brazo bloqueado y mirada en la pesa', 'Paso a paso: codo, mano, puente, rodilla, de pie', 'Cuenta 1 rep por subida y bajada completas'] });
KB('push-press', { id: 'kb-cargada-press', name: 'Cargada y press con kettlebell', level: 'Intermedio', muscles: 'Hombros, glúteo, isquios, tríceps', tips: ['Cargada suave hasta el rack', 'Press estricto sin arquear', 'Baja al rack y luego entre las piernas'] });
KB('sentadilla-frontal', { id: 'kb-thruster', name: 'Thruster con kettlebell', level: 'Intermedio', muscles: 'Cuádriceps, glúteo, hombros, tríceps', tips: ['Sentadilla con la pesa en rack', 'Sube y aprovecha el impulso para el press', 'Un solo movimiento continuo'] });
KB('remo-barra', { id: 'kb-remo-gorila', name: 'Remo gorila con kettlebell', level: 'Intermedio', muscles: 'Dorsal, trapecio, bíceps, lumbar', tips: ['Dos pesas en el suelo, bisagra y espalda plana', 'Rema alternando sin girar el tronco', 'La pesa que no sube empuja el suelo'] });
KB('remo', { id: 'kb-remo-renegado', name: 'Remo renegado con kettlebell', level: 'Avanzado', muscles: 'Dorsal, core, hombros, bíceps', tips: ['En plancha alta sobre las pesas', 'Pies abiertos para no girar la cadera', 'Rema despacio y apoya con control'] });
KB('press-mancuernas', { id: 'kb-press-bottoms-up', name: 'Press bottoms-up con kettlebell', level: 'Avanzado', muscles: 'Hombros, antebrazo, core', tips: ['Pesa boca abajo, apretando fuerte el asa', 'Muñeca recta y antebrazo vertical', 'Usa un peso ligero'] });
KB('elevacion-piernas', { id: 'kb-giro-ruso', name: 'Giro ruso con kettlebell', level: 'Principiante', group: 'Core', equip: 'kettlebell', muscles: 'Oblicuos, abdomen', camera: 'Cámara de frente, sentado en el suelo y entero visible.', tips: ['Sentado, tronco inclinado y espalda recta', 'Gira desde el tronco, no solo con los brazos', 'Pies en el suelo si es tu primera vez'] });
KB('plancha', { id: 'kb-paseo-granjero', name: 'Paseo del granjero con kettlebell', level: 'Principiante', group: 'Cuerpo completo', muscles: 'Antebrazo, trapecio, core, glúteo', camera: 'Cámara de lado, cuerpo entero visible.', tips: ['Una pesa en cada mano, hombros abajo', 'Tronco recto y pasos cortos', 'Cuenta el tiempo caminando'] });
KB('plancha', { id: 'kb-paseo-maleta', name: 'Paseo con maleta (una kettlebell)', level: 'Principiante', group: 'Core', muscles: 'Oblicuos, antebrazo, trapecio', camera: 'Cámara de frente, cuerpo entero visible.', tips: ['Una sola pesa a un lado', 'No te inclines hacia la pesa', 'Cambia de mano a mitad'] });
// Más máquinas para pierna
EXERCISES.push(X(T.hipmachine({ fig: 'abduct', start: 90, end: 190, phases: ['Cerrado', 'Abriendo', 'Abierto', 'Cerrando'], checks: [
  C('open', 'Apertura completa', 3, R => R.max('sp'), 220, 170, '%', 'Abre más: lleva las rodillas hacia fuera hasta el tope cómodo'),
  C('close', 'Vuelta controlada hasta cerrar', 1, R => R.min('sp'), 105, 140, '%', 'Cierra casi del todo antes de la siguiente'),
  C('hold', 'Pausa abierto', 2, R => R.hold, 0.6, 0.1, 's', 'Aguanta un segundo con las piernas abiertas')] }),
  { id: 'abductores-maquina', name: 'Abductores en máquina', disc: ['hipertrofia'], group: 'Glúteo', equip: 'máquina', level: 'Principiante', muscles: 'Glúteo medio, glúteo', loaded: true, step: 2.5, tips: ['Espalda apoyada y cadera fija', 'Abre controlando, pausa de un segundo', 'Sin rebotes al cerrar'] }));
EXERCISES.push(X(T.hipmachine({ fig: 'adduct', start: 190, end: 90, phases: ['Abierto', 'Cerrando', 'Cerrado', 'Abriendo'], checks: [
  C('close', 'Cierre completo', 3, R => R.min('sp'), 85, 130, '%', 'Cierra más: junta las rodillas hasta tocar las almohadillas'),
  C('open', 'Estiramiento al abrir', 1, R => R.max('sp'), 178, 140, '%', 'Abre más al volver para estirar los aductores'),
  C('hold', 'Pausa cerrado', 2, R => R.hold, 0.6, 0.1, 's', 'Aprieta un segundo con las rodillas juntas')] }),
  { id: 'aductores-maquina', name: 'Aductores en máquina', disc: ['hipertrofia'], group: 'Piernas', equip: 'máquina', level: 'Principiante', muscles: 'Aductores', loaded: true, step: 2.5, tips: ['Espalda apoyada', 'Cierra apretando y vuelve despacio', 'Abre solo hasta donde controles'] }));
VAR('sentadilla-hack', { id: 'sentadilla-pendulo', name: 'Sentadilla péndulo', level: 'Intermedio', muscles: 'Cuádriceps, glúteo', tips: ['Pies a media plataforma', 'Baja profundo con la espalda pegada', 'Sube sin bloquear del todo las rodillas'] });
VAR('extension-cuadriceps', { id: 'patada-gluteo-polea', name: 'Patada de glúteo en polea', equip: 'polea', level: 'Principiante', group: 'Glúteo', muscles: 'Glúteo', camera: 'Cámara de perfil, cuerpo entero visible.', tips: ['Tobillera en la polea baja', 'Lleva la pierna atrás sin arquear la lumbar', 'Aprieta el glúteo arriba'] });
VAR('gemelos-pie', { id: 'gemelos-prensa', name: 'Gemelos en prensa', equip: 'máquina', level: 'Principiante', muscles: 'Gemelos', tips: ['Solo la punta de los pies en la plataforma', 'Rodillas casi rectas', 'Estira abajo y sube del todo'] });

// Progresiones de skills de calistenia (con cámara)
const CAL = (base, info, drop = []) => { const b = EXERCISES.find(e => e.id === base); if (b) EXERCISES.push({ ...b, disc: ['calistenia'], ...info, checks: b.checks.filter(c => !drop.includes(c.id)) }); };
CAL('front-lever', { id: 'fl-tuck', name: 'Front lever tuck', level: 'Intermedio', target: 15, tips: ['Rodillas pegadas al pecho', 'Brazos rectos y escápulas abajo', 'Espalda horizontal, mira al techo'] });
CAL('front-lever', { id: 'fl-tuck-avanzado', name: 'Front lever tuck avanzado', level: 'Avanzado', target: 12, tips: ['Espalda plana, cadera abierta a 90°', 'Brazos rectos', 'Rodillas lejos del pecho'] });
CAL('front-lever', { id: 'fl-una-pierna', name: 'Front lever a una pierna', level: 'Avanzado', target: 10, tips: ['Una pierna estirada, la otra recogida', 'Cadera alineada con el tronco', 'Alterna la pierna en cada serie'] });
CAL('front-lever', { id: 'fl-straddle', name: 'Front lever straddle', level: 'Avanzado', target: 8, tips: ['Piernas abiertas y estiradas', 'Cuerpo en línea horizontal', 'Aprieta glúteo y abdomen'] });
CAL('planche', { id: 'planche-lean', name: 'Planche lean (inclinación)', level: 'Principiante', target: 20, tips: ['En plancha alta, lleva los hombros por delante de las manos', 'Brazos bloqueados', 'Dedos girados hacia fuera si molesta la muñeca'] });
CAL('planche', { id: 'planche-tuck', name: 'Planche tuck', level: 'Intermedio', target: 12, tips: ['Rodillas al pecho, pies en el aire', 'Espalda redondeada y hombros adelante', 'Brazos bloqueados'] });
CAL('planche', { id: 'planche-tuck-avanzado', name: 'Planche tuck avanzado', level: 'Avanzado', target: 10, tips: ['Espalda plana y cadera a la altura de los hombros', 'Rodillas lejos del pecho', 'Mucha protracción escapular'] });
CAL('planche', { id: 'planche-straddle', name: 'Planche straddle', level: 'Avanzado', target: 6, tips: ['Piernas abiertas y estiradas', 'Cadera a la altura de los hombros', 'Hombros muy por delante de las manos'] });
CAL('l-sit', { id: 'lsit-tuck', name: 'L-sit tuck (recogido)', level: 'Principiante', target: 20, tips: ['Rodillas recogidas al pecho', 'Hombros abajo, brazos bloqueados', 'Pies sin tocar el suelo'] }, ['knee']);
CAL('l-sit', { id: 'lsit-una-pierna', name: 'L-sit a una pierna', level: 'Intermedio', target: 15, tips: ['Una pierna estirada, la otra recogida', 'Alterna en cada serie', 'Empuja el suelo con las manos'] }, ['knee']);
CAL('l-sit', { id: 'v-sit', name: 'V-sit', level: 'Avanzado', target: 8, tips: ['Piernas por encima de la horizontal', 'Hombros detrás de las manos', 'Rodillas estiradas y puntas extendidas'] }, ['hip']);
CAL('pino', { id: 'pino-pared-pecho', name: 'Pino contra la pared (pecho a la pared)', level: 'Intermedio', target: 30, tips: ['Sube andando por la pared', 'Manos a un palmo de la pared', 'Cuerpo recto, mirada entre las manos'] });
CAL('pino', { id: 'pino-pared-espalda', name: 'Pino contra la pared (espalda a la pared)', level: 'Principiante', target: 30, tips: ['Patada controlada hasta apoyar talones', 'Empuja el suelo, hombros abiertos', 'Despega un talón para practicar equilibrio'] });
CAL('pike-pushup', { id: 'flexiones-pino-pared', name: 'Flexiones en pino contra la pared', level: 'Avanzado', tips: ['Baja hasta tocar suelo con la cabeza (o un cojín)', 'Codos a 45°, no abiertos', 'Empuja hasta bloquear brazos'] });
CAL('pistol', { id: 'pistol-cajon', name: 'Pistol a cajón', level: 'Intermedio', tips: ['Baja a una pierna hasta sentarte en el cajón', 'Levántate sin impulso', 'Baja la altura del cajón poco a poco'] });
CAL('pistol', { id: 'pistol-asistido', name: 'Pistol asistido (con apoyo)', level: 'Principiante', tips: ['Agárrate a un marco o una banda', 'Ayúdate lo mínimo con los brazos', 'Talón apoyado todo el recorrido'] });
CAL('muscle-up', { id: 'muscle-up-negativo', name: 'Muscle-up negativo', level: 'Intermedio', tips: ['Empieza arriba de la barra (salta)', 'Baja en 3-5 s pasando la transición', 'Termina en dominada abajo, lento'] });
CAL('muscle-up', { id: 'muscle-up-banda', name: 'Muscle-up con banda', level: 'Intermedio', tips: ['Banda en la barra bajo las rodillas o pies', 'Tirón explosivo a la cadera', 'Codos rápidos por encima de la barra'] });
CAL('dominadas', { id: 'dominada-pecho', name: 'Dominada explosiva al pecho', level: 'Intermedio', tips: ['Tira fuerte hasta tocar con el pecho', 'Ligero arco, mirada arriba', 'Base para el muscle-up'] });
CAL('dominadas', { id: 'dominada-arquero', name: 'Dominada arquero', level: 'Avanzado', tips: ['Agarre muy abierto', 'Sube hacia una mano, el otro brazo estirado', 'Alterna lado en cada rep'] });
CAL('dominadas', { id: 'dominada-l', name: 'Dominada en L', level: 'Avanzado', tips: ['Piernas a la horizontal todo el rato', 'Sube la barbilla por encima de la barra', 'Sin balanceo'] });
CAL('flexiones', { id: 'flexion-arquero', name: 'Flexión arquero', level: 'Intermedio', tips: ['Manos muy abiertas', 'Baja hacia una mano, el otro brazo estirado', 'Alterna lado en cada rep'] });
CAL('flexiones', { id: 'flexion-pseudo-planche', name: 'Flexión pseudo planche', level: 'Avanzado', tips: ['Manos a la altura de la cintura, dedos hacia fuera', 'Hombros por delante de las manos', 'Mantén la inclinación al subir'] });
CAL('fondos', { id: 'fondos-anillas', name: 'Fondos en anillas', equip: 'anillas', level: 'Avanzado', tips: ['Anillas pegadas al cuerpo', 'Baja hasta hombro por debajo del codo', 'Gira las anillas hacia fuera arriba'] });
CAL('elevacion-piernas', { id: 'dragon-flag', name: 'Dragon flag', equip: 'banco', level: 'Avanzado', tips: ['Agárrate detrás de la cabeza', 'Cuerpo recto de hombros a pies', 'Baja lento sin doblar la cadera'] });

// Biblioteca ampliada (free-exercise-db, sin cámara): hereda figura y fases del ejercicio base más parecido
// Con el mismo movimiento que su base medida: heredan las comprobaciones y se analizan con cámara
const CAM_OK = new Set(["zancada-barra", "zancada-caminando-barra", "zancada-mancuernas", "zancada-caminando", "zancada-atras-mancuernas", "zancada-estatica-mancuernas", "bulgara-smith", "step-up-barra", "step-up-mancuernas", "sentadilla-a-banco", "sentadilla-libre", "sentadilla-mancuernas", "sentadilla-pies-juntos", "sentadilla-abierta", "sentadilla-cajon", "sentadilla-velocidad", "sentadilla-plie", "sentadilla-zercher", "frontal-a-banco", "kb-frontal-doble", "hack-pies-juntos", "prensa-pies-juntos", "press-banca-smith", "press-banca-abierto", "press-inclinado-mancuernas", "press-inclinado-smith", "press-declinado-mancuernas", "press-mancuernas-neutro", "press-banca-maquina", "press-militar-sentado", "press-hombro-smith", "press-mancuernas-sentado", "press-arnold-sentado", "press-alterno-pie", "curl-alterno", "curl-sentado", "curl-ez", "curl-barra-cerrado", "curl-barra-abierto", "curl-martillo-alterno", "curl-zottman", "curl-concentrado-pie", "triceps-overhead-cuerda", "frances-mancuernas", "rompecraneos-ez", "pm-piernas-rigidas", "pm-piernas-rigidas-mancuernas", "rumano-smith", "pm-deficit", "remo-dos-mancuernas", "remo-mancuernas-neutro", "remo-una-mano", "remo-barra-supino", "remo-smith", "jalon-abierto", "jalon-agarre-cerrado", "jalon-supino-polea", "jalon-rango-completo", "remo-polea-una-mano-sentado", "remo-banco-barra-recta", "elevaciones-sentado", "gemelos-barra", "gemelos-smith", "gemelos-sobre-mancuerna", "flexiones-abiertas", "flexiones-pies-elevados", "puente-suelo", "puente-gluteo-barra", "elevacion-cadera-smith", "extension-una-pierna", "kb-cargada-doble", "kb-remo-doble", "kb-press-militar-doble", "dominada-barra-v"]);
for (const [base, info] of EXTRA) VAR(base, CAM_OK.has(info.id) ? info : { ...info, nocam: true, checks: [], show: [] });
const PL = EXERCISES.find(e => e.id === 'plancha');
for (const o of STRETCH) EXERCISES.push({ ...PL, ...o, disc: ['movilidad'], equip: 'peso corporal', loaded: false, target: 30, nocam: true, nodemo: true, checks: [], show: [], phases: ['Preparado', 'Estirando', 'Aguantando', 'Fin'] });

// figura de la demo y la miniatura para máquinas y poleas que no comparten movimiento con su plantilla de cámara
const FIG_FIX = { 'cruce-poleas-medio': 'fly', 'cruce-poleas-alto': 'flyhi', 'cruce-poleas-bajo': 'flylo', 'pec-deck': 'seatfly',
  'press-pecho-maquina': 'seatpress', 'press-inclinado-maquina': 'seatpress', 'press-pecho-polea': 'cablepress', 'press-inclinado-polea': 'cablepress',
  'face-pull': 'facepull', 'posterior-maquina': 'revfly', 'posterior-polea': 'revflystand', 'elevaciones-frontales-polea': 'frontraise', 'gemelos-sentado': 'seatcalf',
  'curl-femoral-sentado': 'seatcurl', 'patada-gluteo-polea': 'kickback', 'kb-paseo-granjero': 'carry', 'kb-paseo-maleta': 'carry', encogimientos: 'shrug', hollow: 'hollow',
  'curl-femoral-pie': 'standcurl', 'curl-nordico': 'nordic', 'nordico-suelo': 'nordic', ghr: 'nordic',
  'sentadilla-hack': 'hack', 'sentadilla-pendulo': 'hack', 'hack-pies-juntos': 'hack' };
for (const e of EXERCISES) if (FIG_FIX[e.id]) e.fig = FIG_FIX[e.id];

export const FIGURES = {
  squat: [S([48, 12], [48, 22], [58, 30], [66, 30], [46, 52], [50, 71], [48, 90]), S([56, 32], [54, 41], [64, 46], [72, 46], [32, 64], [58, 66], [48, 90])],
  ohs: [S([48, 14], [48, 24], [46, 12], [44, 1], [47, 52], [50, 71], [48, 90]), S([50, 36], [48, 44], [44, 32], [42, 20], [34, 66], [58, 66], [48, 90])],
  swing: [S([74, 36], [66, 40], [60, 54], [52, 64], [38, 50], [44, 70], [42, 90]), S([50, 12], [50, 22], [62, 27], [74, 27], [50, 50], [51, 70], [50, 90])],
  rdl: [S([50, 12], [50, 22], [50, 37], [50, 50], [50, 50], [51, 70], [50, 90]), S([74, 36], [66, 40], [64, 55], [62, 68], [38, 50], [44, 70], [42, 90])],
  deadlift: [S([66, 42], [60, 46], [58, 62], [56, 76], [40, 58], [54, 70], [48, 90]), S([50, 12], [50, 22], [50, 37], [50, 52], [50, 50], [51, 70], [50, 90])],
  pull: [S([66, 42], [60, 46], [58, 62], [56, 76], [40, 58], [54, 70], [48, 90]), S([46, 10], [47, 20], [52, 32], [54, 44], [50, 48], [50, 69], [52, 88])],
  press: 'press', raise: 'raise', adduct: 'ad', abduct: 'ab', pullup: 'pullup', pulldown: 'pullup',
  bench: [S([20, 54], [30, 56], [30, 44], [30, 32], [56, 56], [72, 58], [78, 84]), S([20, 54], [30, 56], [38, 62], [32, 50], [56, 56], [72, 58], [78, 84])],
  curl: [S([50, 12], [50, 22], [50, 37], [52, 52], [50, 50], [50, 70], [50, 90]), S([50, 12], [50, 22], [50, 37], [56, 26], [50, 50], [50, 70], [50, 90])],
  pushdown: [S([50, 12], [50, 22], [52, 37], [62, 30], [50, 50], [50, 70], [50, 90]), S([50, 12], [50, 22], [52, 37], [54, 52], [50, 50], [50, 70], [50, 90])],
  frenchpress: [S([20, 54], [30, 56], [26, 40], [16, 48], [56, 56], [72, 58], [78, 84]), S([20, 54], [30, 56], [26, 40], [24, 26], [56, 56], [72, 58], [78, 84])],
  row: [S([72, 30], [64, 34], [64, 48], [64, 61], [40, 46], [46, 68], [40, 90]), S([72, 30], [64, 34], [52, 40], [60, 48], [40, 46], [46, 68], [40, 90])],
  cablerow: [S([40, 30], [40, 40], [54, 44], [68, 44], [38, 66], [58, 62], [76, 66]), S([38, 30], [38, 40], [26, 46], [40, 46], [38, 66], [58, 62], [76, 66])],
  invrow: [S([16, 58], [24, 62], [24, 48], [24, 34], [48, 68], [68, 76], [88, 84]), S([18, 42], [26, 46], [34, 40], [24, 34], [50, 56], [70, 68], [88, 84])],
  pushup: [S([84, 48], [76, 52], [76, 66], [76, 80], [50, 62], [32, 70], [14, 78]), S([84, 66], [76, 70], [66, 64], [76, 80], [50, 74], [32, 77], [14, 80])],
  dip: [S([50, 10], [50, 20], [50, 34], [50, 46], [50, 46], [48, 64], [46, 80]), S([52, 26], [50, 36], [40, 34], [50, 46], [48, 62], [46, 78], [44, 92])],
  pike: [S([62, 58], [60, 66], [62, 78], [64, 90], [40, 36], [26, 62], [16, 88]), S([60, 80], [58, 72], [52, 82], [64, 90], [40, 38], [26, 62], [16, 88])],
  lunge: [{ ...S([50, 12], [50, 22], [52, 37], [53, 51], [50, 50], [56, 70], [58, 90]), k2: [47, 70], a2: [45, 90] }, { ...S([50, 26], [50, 36], [52, 50], [53, 63], [50, 63], [66, 72], [66, 90]), k2: [40, 84], a2: [26, 90] }],
  pistol: [S([50, 12], [50, 22], [56, 32], [64, 32], [50, 50], [50, 70], [50, 90]), S([50, 44], [50, 52], [62, 50], [74, 48], [38, 76], [56, 72], [48, 90])],
  legpress: [S([22, 44], [26, 52], [34, 58], [42, 60], [40, 74], [60, 58], [78, 40]), S([22, 44], [26, 52], [34, 58], [42, 60], [40, 74], [50, 48], [62, 34])],
  // curl femoral sentado: piernas estiradas al frente → talón bajo el asiento
  seatcurl: [S([40, 20], [40, 30], [44, 44], [50, 52], [40, 56], [60, 56], [82, 54]), S([40, 20], [40, 30], [44, 44], [50, 52], [40, 56], [60, 56], [52, 78])],
  // patada de glúteo en polea: de pie, inclinado y agarrado; la pierna de trabajo va atrás (k2/a2 = pierna de apoyo)
  kickback: [{ ...S([60, 16], [57, 26], [66, 34], [72, 40], [48, 50], [50, 70], [52, 90]), k2: [49, 70], a2: [48, 90] }, { ...S([62, 20], [58, 30], [67, 37], [72, 42], [48, 52], [32, 66], [18, 76]), k2: [49, 71], a2: [48, 90] }],
  // de pie, quieto con peso en las manos (paseo del granjero)
  carry: [S([50, 10], [50, 20], [50, 35], [50, 50], [50, 48], [50, 68], [50, 88]), S([50, 10], [50, 20], [50, 35], [50, 50], [50, 48], [51, 68], [50, 88])],
  // encogimientos: brazos abajo, los hombros suben hacia las orejas
  shrug: [S([50, 10], [50, 20], [50, 35], [50, 50], [50, 48], [50, 68], [50, 88]), S([50, 10], [50, 16], [50, 31], [50, 46], [50, 48], [50, 68], [50, 88])],
  // hollow: boca arriba, hombros y piernas despegados del suelo
  hollow: [S([16, 76], [24, 80], [14, 72], [6, 66], [50, 86], [70, 82], [90, 76]), S([16, 74], [24, 78], [14, 70], [6, 64], [50, 86], [70, 80], [90, 74])],
  // curl femoral de pie: pierna de apoyo recta (k2/a2) y la de trabajo lleva el talón al glúteo
  standcurl: [{ ...S([56, 12], [55, 22], [64, 30], [70, 34], [50, 50], [50, 70], [50, 90]), k2: [51, 70], a2: [52, 90] }, { ...S([56, 12], [55, 22], [64, 30], [70, 34], [50, 50], [48, 70], [30, 60]), k2: [51, 70], a2: [52, 90] }],
  // nórdico / GHR: de rodillas con los tobillos sujetos, el cuerpo recto cae hacia delante desde la rodilla
  nordic: [S([46, 14], [46, 24], [52, 34], [56, 26], [44, 52], [40, 86], [14, 90]), S([84, 54], [76, 58], [84, 66], [80, 54], [60, 70], [40, 86], [14, 90])],
  legext: [S([40, 20], [40, 30], [44, 44], [50, 52], [40, 56], [60, 56], [60, 80]), S([40, 20], [40, 30], [44, 44], [50, 52], [40, 56], [60, 56], [82, 54])],
  legcurl: [S([86, 60], [78, 62], [76, 72], [74, 80], [50, 64], [30, 66], [10, 66]), S([86, 60], [78, 62], [76, 72], [74, 80], [50, 64], [30, 66], [40, 46])],
  thrust: [S([12, 54], [22, 58], [32, 66], [42, 70], [44, 80], [64, 66], [70, 90]), S([12, 54], [22, 58], [32, 58], [42, 60], [44, 60], [64, 60], [70, 90])],
  bridge: [S([14, 78], [22, 80], [30, 86], [40, 88], [48, 86], [64, 66], [74, 88]), S([14, 78], [22, 80], [30, 86], [40, 88], [46, 68], [64, 62], [74, 88])],
  plank: [S([82, 60], [74, 64], [74, 78], [80, 80], [50, 66], [32, 72], [14, 78]), S([82, 61], [74, 65], [74, 78], [80, 80], [50, 68], [32, 73], [14, 78])],
  lsit: [S([46, 14], [46, 24], [44, 38], [44, 52], [46, 52], [66, 52], [86, 52]), S([46, 12], [46, 22], [44, 36], [44, 52], [46, 50], [66, 48], [86, 46])],
  handstand: [S([50, 80], [50, 70], [50, 80], [50, 90], [50, 44], [52, 26], [54, 8]), S([50, 80], [50, 70], [50, 80], [50, 90], [50, 44], [50, 26], [50, 8])],
  frontlever: [S([28, 30], [32, 22], [32, 12], [32, 4], [54, 30], [62, 40], [78, 34]), S([28, 26], [32, 20], [32, 12], [32, 4], [56, 22], [74, 22], [92, 22])],
  planche: [S([30, 60], [36, 62], [40, 72], [44, 82], [56, 64], [62, 76], [70, 70]), S([28, 58], [34, 62], [40, 72], [44, 82], [58, 62], [76, 62], [94, 62])],
  muscleup: [S([50, 24], [50, 30], [48, 18], [50, 6], [50, 56], [50, 74], [50, 90]), S([50, 2], [50, 12], [44, 18], [50, 24], [50, 38], [50, 56], [50, 72])],
  snatch: [S([66, 42], [60, 46], [58, 62], [56, 76], [40, 58], [54, 70], [48, 90]), S([52, 36], [50, 44], [46, 30], [44, 16], [34, 66], [58, 66], [48, 90])],
  clean: [S([66, 42], [60, 46], [58, 62], [56, 76], [40, 58], [54, 70], [48, 90]), S([52, 34], [50, 42], [60, 44], [56, 38], [34, 66], [58, 66], [48, 90])],
  calf: [S([50, 10], [50, 20], [50, 35], [50, 50], [50, 48], [50, 68], [50, 88]), S([50, 5], [50, 15], [50, 30], [50, 45], [50, 43], [50, 63], [50, 83])],
  legraise: [S([50, 24], [50, 32], [50, 18], [50, 6], [50, 56], [50, 74], [50, 92]), S([50, 24], [50, 32], [50, 18], [50, 6], [50, 56], [68, 54], [86, 52])],
  jerk: [{ ...S([50, 12], [50, 22], [58, 26], [54, 18], [50, 50], [52, 70], [50, 90]), k2: [48, 70], a2: [48, 90] }, { ...S([50, 22], [50, 32], [48, 18], [46, 6], [50, 58], [62, 72], [68, 90]), k2: [40, 76], a2: [28, 90] }],
};

// curvatura de la espalda en directo, en los ejercicios de perfil que la miden
// con la barra en la nuca, los brazos y el disco tapan la espalda vista de perfil: el borde que se ve no es el suyo, así que no se mide
const BAR_ON_BACK = e => (e.equip === 'barra' || /smith/.test(e.id)) && (/^buenos-dias/.test(e.id) || (e.fig === 'squat' && !/frontal|zercher|jefferson/.test(e.id)) || (e.fig === 'lunge' && !/lateral/.test(e.id)));
for (const e of EXERCISES) if (e.spine && BAR_ON_BACK(e)) { e.spine = false; e.backNA = true; e.checks = e.checks.filter(c => c.id !== 'backRound' && c.id !== 'backArch'); }
// tirones y demás ejercicios de cámara con comprobaciones propias: también se puntúa la espalda
for (const e of EXERCISES) if (e.spine && !e.nocam && !e.checks.some(c => c.id === 'backRound')) e.checks = [...e.checks, ...backChecks()];
for (const e of EXERCISES) if (e.spine && e.show && !e.show.some(r => r[0] === 'backRound')) e.show = [...e.show, ['backRound', 'Espalda redondeada', 'cm', 'sh']];
