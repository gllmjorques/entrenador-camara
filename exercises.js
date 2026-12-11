// Biblioteca de ejercicios: cada uno define cómo se mide (señal), cuándo cuenta una rep
// y qué comprobaciones de técnica puntúan cada repetición.
// Landmarks BlazePose (33 puntos). Coordenadas en píxeles del vídeo.

export const deg = r => r * 180 / Math.PI;
export function ang(a, b, c) {
  const v1x = a.x - b.x, v1y = a.y - b.y, v2x = c.x - b.x, v2y = c.y - b.y;
  const d = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1;
  return deg(Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / d))));
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });
// inclinación respecto a la vertical (0 = de pie, 90 = horizontal)
const tilt = (lo, hi) => deg(Math.atan2(Math.abs(hi.x - lo.x), Math.abs(lo.y - hi.y) || 1e-6));
// 1 si v está en el lado bueno de "good", 0 más allá de "bad", lineal entre medias
export const lin = (v, good, bad) => {
  if (v == null || isNaN(v)) return 1;
  const t = (v - good) / (bad - good);
  return Math.max(0, Math.min(1, 1 - t));
};

const L = { sh: 11, el: 13, wr: 15, hip: 23, kn: 25, an: 27, ft: 31, ear: 7 };
const Rr = { sh: 12, el: 14, wr: 16, hip: 24, kn: 26, an: 28, ft: 32, ear: 8 };

// Elige el lado más visible a la cámara (vista lateral)
function sideOf(P) {
  const s = k => [k.sh, k.el, k.wr, k.hip, k.kn, k.an].reduce((a, i) => a + P[i].v, 0);
  const k = s(L) >= s(Rr) ? L : Rr;
  const o = {}; for (const n in k) o[n] = P[k[n]];
  return o;
}
function both(P) {
  const o = {}; for (const n in L) { o[n + 'L'] = P[L[n]]; o[n + 'R'] = P[Rr[n]]; }
  return o;
}

export const EXERCISES = [
  {
    id: 'sentadilla', name: 'Sentadilla', group: 'Pierna', muscles: 'Cuádriceps, glúteo, aductores',
    view: 'lateral', camera: 'Cámara de perfil, a la altura de la cadera, cuerpo entero visible.',
    tips: ['Pies a la anchura de hombros, puntas algo abiertas', 'Rodillas siguen la dirección de los pies', 'Baja hasta muslo paralelo o más', 'Pecho alto y espalda neutra'],
    loaded: true, step: 2.5, start: 165, end: 90, concentricFirst: false, need: ['hip', 'kn', 'an', 'sh'],
    metrics(P) {
      const s = sideOf(P);
      return { s, knee: ang(s.hip, s.kn, s.an), hipA: ang(s.sh, s.hip, s.kn), torso: tilt(s.hip, s.sh) };
    },
    sig: m => m.knee,
    show: [['knee', 'Rodilla', '°'], ['hipA', 'Cadera', '°'], ['torso', 'Inclinación torso', '°']],
    checks: [
      { id: 'depth', label: 'Profundidad (muslo paralelo)', w: 3, f: R => lin(R.min('knee'), 100, 130), cue: 'Baja más: busca el muslo paralelo al suelo' },
      { id: 'torso', label: 'Pecho erguido', w: 2, f: R => lin(R.max('torso'), 45, 62), cue: 'Mantén el pecho más arriba, te inclinas demasiado' },
      { id: 'hips', label: 'Cadera y pecho suben a la vez', w: 2, f: R => lin(R.max('torso', 2) - R.turn('torso'), 6, 15), cue: 'No subas primero la cadera: empuja pecho y cadera a la vez' },
      { id: 'lock', label: 'Extensión completa arriba', w: 1, f: R => lin(R.max('knee'), 160, 145), cue: 'Termina la rep extendiendo del todo las piernas' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Baja más despacio, al menos 1 segundo' },
    ],
  },
  {
    id: 'pm-rumano', name: 'Peso muerto rumano', group: 'Pierna', muscles: 'Isquios, glúteo, erectores',
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero y pesas visibles.',
    tips: ['Rodillas ligeramente flexionadas y fijas', 'Lleva la cadera atrás, no abajo', 'Pesas pegadas a las piernas', 'Espalda neutra todo el recorrido'],
    loaded: true, step: 2.5, start: 168, end: 100, concentricFirst: false, need: ['sh', 'hip', 'kn', 'wr'],
    metrics(P) {
      const s = sideOf(P), tl = dist(s.sh, s.hip) || 1;
      return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), bar: Math.abs(s.wr.x - s.kn.x) / tl };
    },
    sig: m => m.hipA,
    show: [['hipA', 'Cadera', '°'], ['knee', 'Rodilla', '°'], ['bar', 'Pesas–pierna', 'xT']],
    checks: [
      { id: 'hinge', label: 'Bisagra profunda', w: 3, f: R => lin(R.min('hipA'), 112, 138), cue: 'Lleva la cadera más atrás para bajar más' },
      { id: 'knees', label: 'Rodillas casi fijas', w: 2, f: R => lin(R.min('knee'), 140, 115), cue: 'Flexionas mucho la rodilla: es bisagra de cadera, no sentadilla' },
      { id: 'bar', label: 'Pesas pegadas a las piernas', w: 2, f: R => lin(R.max('bar'), 0.3, 0.6), cue: 'Mantén las pesas rozando las piernas' },
      { id: 'lock', label: 'Cadera extendida arriba', w: 1, f: R => lin(R.max('hipA'), 163, 148), cue: 'Termina arriba extendiendo la cadera y apretando glúteo' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.2, 0.5), cue: 'Baja más despacio, notando el estiramiento' },
    ],
  },
  {
    id: 'press-militar', name: 'Press militar con mancuernas', group: 'Hombro', muscles: 'Deltoides, tríceps',
    view: 'frontal', camera: 'Cámara de frente, de cintura para arriba con margen sobre la cabeza.',
    tips: ['Empieza con las pesas a la altura de la barbilla', 'Empuja vertical y bloquea arriba', 'Glúteo y abdomen apretados', 'Los dos brazos al mismo ritmo'],
    loaded: true, step: 1, start: 90, end: 162, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'wrL', 'wrR'],
    metrics(P) {
      const b = both(P), sw = dist(b.shL, b.shR) || 1;
      const eL = ang(b.shL, b.elL, b.wrL), eR = ang(b.shR, b.elR, b.wrR);
      return { b, elbow: (eL + eR) / 2, asym: Math.abs(b.wrL.y - b.wrR.y) / sw, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) / sw };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codos', '°'], ['asym', 'Asimetría', 'xH'], ['sway', 'Inclinación lateral', 'xH']],
    checks: [
      { id: 'lock', label: 'Bloqueo arriba', w: 2, f: R => lin(R.max('elbow'), 158, 138), cue: 'Estira del todo los codos arriba' },
      { id: 'range', label: 'Recorrido completo abajo', w: 2, f: R => lin(R.min('elbow'), 98, 122), cue: 'Baja las pesas hasta la altura de la barbilla' },
      { id: 'sym', label: 'Brazos a la vez', w: 2, f: R => lin(R.max('asym'), 0.18, 0.45), cue: 'Sube los dos brazos a la vez, uno se queda atrás' },
      { id: 'sway', label: 'Tronco estable', w: 1, f: R => lin(R.max('sway'), 0.12, 0.3), cue: 'No te inclines a un lado: aprieta abdomen' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Controla la bajada, no dejes caer las pesas' },
    ],
  },
  {
    id: 'curl', name: 'Curl de bíceps', group: 'Brazo', muscles: 'Bíceps, braquial',
    view: 'lateral', camera: 'Cámara de perfil, de rodillas para arriba.',
    tips: ['Codos pegados al costado', 'Estira del todo abajo', 'Sube sin balancear el cuerpo', 'Baja en 2 segundos'],
    loaded: true, step: 1, start: 155, end: 55, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'],
    metrics(P) {
      const s = sideOf(P), ua = dist(s.sh, s.el) || 1;
      return { s, elbow: ang(s.sh, s.el, s.wr), drift: Math.abs(s.el.x - s.sh.x) / ua, torso: tilt(s.hip, s.sh) };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°'], ['drift', 'Codo adelantado', ''], ['torso', 'Torso', '°']],
    checks: [
      { id: 'ext', label: 'Extensión completa abajo', w: 2, f: R => lin(R.max('elbow'), 148, 125), cue: 'Estira el brazo del todo abajo' },
      { id: 'top', label: 'Contracción arriba', w: 2, f: R => lin(R.min('elbow'), 60, 85), cue: 'Sube más la mancuerna' },
      { id: 'elbow', label: 'Codo fijo', w: 2, f: R => lin(R.max('drift'), 0.35, 0.7), cue: 'Codo pegado al costado, no lo adelantes' },
      { id: 'swing', label: 'Sin balanceo', w: 2, f: R => lin(R.range('torso'), 6, 15), cue: 'No balancees el cuerpo para subir el peso' },
      { id: 'ecc', label: 'Bajada lenta', w: 1, f: R => lin(R.ecc, 1.2, 0.5), cue: 'Baja más lento, unos 2 segundos' },
    ],
  },
  {
    id: 'remo', name: 'Remo con mancuerna', group: 'Espalda', muscles: 'Dorsal, romboides, bíceps',
    view: 'lateral', camera: 'Cámara de perfil del lado del brazo que trabaja, banco entero visible.',
    tips: ['Espalda paralela al suelo y quieta', 'Tira con el codo hacia la cadera', 'Aprieta arriba un instante', 'Estira del todo abajo'],
    loaded: true, step: 2, start: 160, end: 80, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'],
    metrics(P) {
      const s = sideOf(P), tl = dist(s.sh, s.hip) || 1;
      return { s, elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh), hipX: s.hip.x / tl, hipY: s.hip.y / tl };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°'], ['torso', 'Torso', '°']],
    checks: [
      { id: 'stretch', label: 'Estiramiento abajo', w: 2, f: R => lin(R.max('elbow'), 150, 125), cue: 'Estira del todo el brazo abajo' },
      { id: 'pull', label: 'Mancuerna hasta la cadera', w: 3, f: R => lin(R.min('elbow'), 90, 115), cue: 'Tira más: lleva el codo por detrás del torso' },
      { id: 'torso', label: 'Torso quieto', w: 2, f: R => lin(R.range('torso'), 8, 18), cue: 'No gires ni levantes el pecho al tirar' },
      { id: 'hips', label: 'Cadera quieta', w: 1, f: R => lin(Math.max(R.range('hipX'), R.range('hipY')), 0.06, 0.15), cue: 'Mantén la cadera fija en el banco' },
      { id: 'squeeze', label: 'Pausa arriba', w: 1, f: R => lin(R.hold, 0.25, 0), cue: 'Aprieta arriba un instante antes de bajar' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Baja la mancuerna más despacio' },
    ],
  },
  {
    id: 'flexiones', name: 'Flexiones', group: 'Pecho', muscles: 'Pectoral, tríceps, core',
    view: 'lateral', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.',
    tips: ['Manos algo más abiertas que los hombros', 'Cuerpo recto de cabeza a talones', 'Pecho casi al suelo', 'Codos a unos 45° del cuerpo'],
    loaded: false, step: 0, start: 160, end: 88, concentricFirst: false, need: ['sh', 'el', 'wr', 'hip', 'an'],
    metrics(P) {
      const s = sideOf(P);
      const line = ang(s.sh, s.hip, s.an);
      // signo: hip por debajo (en pantalla, y mayor) de la recta hombro-tobillo = cadera caída
      const t = (s.hip.x - s.sh.x) / ((s.an.x - s.sh.x) || 1e-6);
      const yLine = s.sh.y + t * (s.an.y - s.sh.y);
      return { s, elbow: ang(s.sh, s.el, s.wr), line, sag: s.hip.y - yLine };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°'], ['line', 'Línea del cuerpo', '°']],
    checks: [
      { id: 'depth', label: 'Pecho cerca del suelo', w: 3, f: R => lin(R.min('elbow'), 95, 120), cue: 'Baja el pecho más cerca del suelo' },
      { id: 'lock', label: 'Brazos estirados arriba', w: 1, f: R => lin(R.max('elbow'), 155, 135), cue: 'Estira los brazos del todo arriba' },
      { id: 'line', label: 'Cuerpo en línea', w: 3, f: R => lin(R.min('line'), 162, 142), cue: R => R.mean('sag') > 0 ? 'Cadera caída: aprieta glúteo y abdomen' : 'Cadera demasiado alta: alinea el cuerpo' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Baja más despacio' },
    ],
  },
  {
    id: 'zancada', name: 'Zancada', group: 'Pierna', muscles: 'Cuádriceps, glúteo',
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero visible.',
    tips: ['Paso largo, tronco vertical', 'Rodilla trasera casi al suelo', 'Rodilla delantera sobre el pie', 'Empuja con el talón delantero'],
    loaded: true, step: 2, start: 165, end: 92, concentricFirst: false, need: ['hip', 'kn', 'an', 'sh'],
    metrics(P) {
      const b = both(P), s = sideOf(P);
      const kL = ang(b.hipL, b.knL, b.anL), kR = ang(b.hipR, b.knR, b.anR);
      return { s, knee: Math.min(kL, kR), torso: tilt(mid(b.hipL, b.hipR), mid(b.shL, b.shR)) };
    },
    sig: m => m.knee,
    show: [['knee', 'Rodilla delantera', '°'], ['torso', 'Tronco', '°']],
    checks: [
      { id: 'depth', label: 'Profundidad', w: 3, f: R => lin(R.min('knee'), 100, 128), cue: 'Baja más: rodilla trasera cerca del suelo' },
      { id: 'torso', label: 'Tronco vertical', w: 2, f: R => lin(R.max('torso'), 18, 32), cue: 'Mantén el tronco más vertical' },
      { id: 'lock', label: 'Subida completa', w: 1, f: R => lin(R.max('knee'), 158, 140), cue: 'Sube del todo antes de la siguiente' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Baja más controlado' },
    ],
  },
  {
    id: 'elevaciones', name: 'Elevaciones laterales', group: 'Hombro', muscles: 'Deltoides lateral',
    view: 'frontal', camera: 'Cámara de frente, de rodillas para arriba, brazos abiertos visibles.',
    tips: ['Codos ligeramente flexionados', 'Sube hasta la altura de los hombros', 'Sin impulso ni encoger hombros', 'Baja en 2 segundos'],
    loaded: true, step: 1, start: 22, end: 85, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'hipL', 'hipR'],
    metrics(P) {
      const b = both(P), sw = dist(b.shL, b.shR) || 1;
      const aL = ang(b.hipL, b.shL, b.elL), aR = ang(b.hipR, b.shR, b.elR);
      return { b, abd: (aL + aR) / 2, diff: Math.abs(aL - aR), elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) / sw };
    },
    sig: m => m.abd,
    show: [['abd', 'Brazos', '°'], ['diff', 'Diferencia', '°'], ['elbow', 'Codos', '°']],
    checks: [
      { id: 'height', label: 'Altura de hombros', w: 3, f: R => lin(R.max('abd'), 78, 58), cue: 'Sube hasta la altura de los hombros' },
      { id: 'over', label: 'Sin pasarte de altura', w: 1, f: R => lin(R.max('abd'), 102, 122), cue: 'No subas por encima de los hombros' },
      { id: 'elbow', label: 'Brazos casi rectos', w: 1, f: R => lin(R.min('elbow'), 140, 110), cue: 'Brazos casi rectos, solo un poco de flexión' },
      { id: 'sym', label: 'Simetría', w: 2, f: R => lin(R.max('diff'), 12, 26), cue: 'Sube los dos brazos a la misma altura' },
      { id: 'sway', label: 'Sin impulso', w: 1, f: R => lin(R.max('sway'), 0.1, 0.25), cue: 'Sin impulso: no balancees el cuerpo' },
      { id: 'ecc', label: 'Bajada lenta', w: 1, f: R => lin(R.ecc, 1.2, 0.5), cue: 'Baja más despacio' },
    ],
  },
  {
    id: 'puente', name: 'Puente de glúteo / hip thrust', group: 'Glúteo', muscles: 'Glúteo mayor, isquios',
    view: 'lateral', camera: 'Cámara de perfil, a ras de suelo, de hombros a pies.',
    tips: ['Pies a la anchura de la cadera', 'Arriba: hombro, cadera y rodilla en línea', 'Aprieta glúteo 1 segundo arriba', 'Barbilla hacia el pecho'],
    loaded: true, step: 5, start: 128, end: 172, concentricFirst: true, need: ['sh', 'hip', 'kn', 'an'],
    metrics(P) {
      const s = sideOf(P);
      return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an) };
    },
    sig: m => m.hipA,
    show: [['hipA', 'Cadera', '°'], ['knee', 'Rodilla', '°']],
    checks: [
      { id: 'ext', label: 'Extensión de cadera', w: 3, f: R => lin(R.max('hipA'), 166, 150), cue: 'Sube la cadera hasta alinear hombro, cadera y rodilla' },
      { id: 'hold', label: 'Pausa apretando arriba', w: 2, f: R => lin(R.hold, 0.6, 0.1), cue: 'Aguanta arriba apretando el glúteo' },
      { id: 'feet', label: 'Posición de pies', w: 1, f: R => lin(Math.abs(R.at('knee', 'turn') - 90), 15, 35), cue: R => R.at('knee', 'turn') > 90 ? 'Acerca los pies: rodilla a 90° arriba' : 'Aleja un poco los pies: rodilla a 90° arriba' },
      { id: 'ecc', label: 'Bajada controlada', w: 1, f: R => lin(R.ecc, 1.0, 0.4), cue: 'Baja más despacio' },
    ],
  },
];

// Muñeco de cada tarjeta: dos poses (inicio / final) en una caja 100x100
const SIDE = (h, s, e, w, hp, k, a) => ({ h, s, e, w, hp, k, a });
export const FIGURES = {
  sentadilla: [SIDE([48, 12], [48, 22], [58, 30], [66, 30], [46, 52], [50, 71], [48, 90]), SIDE([56, 32], [54, 41], [64, 46], [72, 46], [32, 64], [58, 66], [48, 90])],
  'pm-rumano': [SIDE([50, 12], [50, 22], [50, 37], [50, 50], [50, 50], [51, 70], [50, 90]), SIDE([74, 36], [66, 40], [64, 55], [62, 68], [38, 50], [44, 70], [42, 90])],
  'press-militar': 'press', elevaciones: 'raise',
  curl: [SIDE([50, 12], [50, 22], [50, 37], [52, 52], [50, 50], [50, 70], [50, 90]), SIDE([50, 12], [50, 22], [50, 37], [56, 26], [50, 50], [50, 70], [50, 90])],
  remo: [SIDE([80, 38], [72, 42], [72, 56], [72, 70], [40, 42], [38, 64], [28, 66]), SIDE([80, 38], [72, 42], [58, 34], [60, 46], [40, 42], [38, 64], [28, 66])],
  flexiones: [SIDE([84, 48], [76, 52], [76, 66], [76, 80], [50, 62], [32, 70], [14, 78]), SIDE([84, 66], [76, 70], [66, 64], [76, 80], [50, 74], [32, 77], [14, 80])],
  zancada: [{ ...SIDE([50, 12], [50, 22], [52, 37], [53, 51], [50, 50], [56, 70], [58, 90]), k2: [47, 70], a2: [45, 90] }, { ...SIDE([50, 26], [50, 36], [52, 50], [53, 63], [50, 63], [66, 72], [66, 90]), k2: [40, 84], a2: [26, 90] }],
  puente: [SIDE([14, 78], [22, 80], [30, 86], [40, 88], [48, 86], [64, 66], [74, 88]), SIDE([14, 78], [22, 80], [30, 86], [40, 88], [46, 68], [64, 62], [74, 88])],
};
