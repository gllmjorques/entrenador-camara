// Biblioteca de ejercicios: cada uno define cómo se mide (señal), cuándo cuenta una rep
// y qué comprobaciones de técnica puntúan cada repetición.
// Landmarks BlazePose (33 puntos). Coordenadas en píxeles del vídeo.
// Las distancias se pasan a cm estimando el tronco (hombro-cadera) en TORSO_CM.

export const TORSO_CM = 52;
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
function sideOf(P) {
  const s = k => [k.sh, k.el, k.wr, k.hip, k.kn, k.an].reduce((a, i) => a + P[i].v, 0);
  const k = s(L) >= s(Rr) ? L : Rr;
  const o = {}; for (const n in k) o[n] = P[k[n]];
  o.K = TORSO_CM / (dist(o.sh, o.hip) || 1);
  return o;
}
function both(P) {
  const o = {}; for (const n in L) { o[n + 'L'] = P[L[n]]; o[n + 'R'] = P[Rr[n]]; }
  o.K = TORSO_CM / (dist(mid(o.shL, o.shR), mid(o.hipL, o.hipR)) || 1);
  return o;
}

// Comprobación: m(R) = valor medido, g = objetivo, b = fallo claro, u = unidad
const C = (id, label, w, m, g, b, u, cue) => ({ id, label, w, m, g, b, u, cue });
const T = { ecc: R => R.ecc, hold: R => R.hold };

export const EXERCISES = [
  {
    id: 'sentadilla', name: 'Sentadilla', group: 'Pierna', muscles: 'Cuádriceps, glúteo, aductores',
    view: 'lateral', camera: 'Cámara de perfil, a la altura de la cadera, cuerpo entero visible.',
    tips: ['Pies a la anchura de hombros, puntas algo abiertas', 'Rodillas siguen la dirección de los pies', 'Baja hasta muslo paralelo o más', 'Pecho alto y espalda neutra'],
    loaded: true, step: 2.5, start: 165, end: 90, concentricFirst: false, need: ['hip', 'kn', 'an', 'sh'], spd: 'hip',
    phases: ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) { const s = sideOf(P); return { s, knee: ang(s.hip, s.kn, s.an), hipA: ang(s.sh, s.hip, s.kn), torso: tilt(s.hip, s.sh) }; },
    sig: m => m.knee,
    show: [['knee', 'Rodilla', '°', 'kn'], ['hipA', 'Cadera', '°', 'hip'], ['torso', 'Inclinación del tronco', '°', 'sh']],
    checks: [
      C('depth', 'Profundidad (rodilla)', 3, R => R.min('knee'), 100, 130, '°', 'Baja más: busca el muslo paralelo al suelo'),
      C('torso', 'Inclinación del tronco abajo', 2, R => R.max('torso'), 45, 62, '°', 'Mantén el pecho más arriba, te inclinas demasiado'),
      C('hips', 'Cadera adelanta al pecho al subir', 2, R => R.max('torso', 2) - R.turn('torso'), 6, 15, '°', 'No subas primero la cadera: empuja pecho y cadera a la vez'),
      C('lock', 'Extensión arriba', 1, R => R.max('knee'), 160, 145, '°', 'Termina la rep extendiendo del todo las piernas'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.2, 0.5, 's', 'Baja más despacio, entre 1,5 y 2 segundos'),
    ],
  },
  {
    id: 'pm-rumano', name: 'Peso muerto rumano', group: 'Pierna', muscles: 'Isquios, glúteo, erectores',
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero y pesas visibles.',
    tips: ['Rodillas ligeramente flexionadas y fijas', 'Lleva la cadera atrás, no abajo', 'Pesas pegadas a las piernas', 'Espalda neutra todo el recorrido'],
    loaded: true, step: 2.5, start: 168, end: 100, concentricFirst: false, need: ['sh', 'hip', 'kn', 'wr'], spd: 'wr',
    phases: ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) { const s = sideOf(P); return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an), bar: Math.abs(s.wr.x - s.kn.x) * s.K }; },
    sig: m => m.hipA,
    show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn'], ['bar', 'Pesas a la pierna', 'cm', 'wr']],
    checks: [
      C('hinge', 'Profundidad de bisagra (cadera)', 3, R => R.min('hipA'), 112, 138, '°', 'Lleva la cadera más atrás para bajar más'),
      C('knees', 'Rodilla casi fija', 2, R => R.min('knee'), 140, 115, '°', 'Flexionas mucho la rodilla: es bisagra de cadera, no sentadilla'),
      C('bar', 'Pesas pegadas a las piernas', 2, R => R.max('bar'), 15, 30, 'cm', 'Mantén las pesas rozando las piernas'),
      C('lock', 'Cadera extendida arriba', 1, R => R.max('hipA'), 163, 148, '°', 'Termina arriba extendiendo la cadera y apretando glúteo'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.5, 0.6, 's', 'Baja más despacio, notando el estiramiento'),
    ],
  },
  {
    id: 'press-militar', name: 'Press militar con mancuernas', group: 'Hombro', muscles: 'Deltoides, tríceps',
    view: 'frontal', camera: 'Cámara de frente, de cintura para arriba con margen sobre la cabeza.',
    tips: ['Empieza con las pesas a la altura de la barbilla', 'Empuja vertical y bloquea arriba', 'Glúteo y abdomen apretados', 'Los dos brazos al mismo ritmo'],
    loaded: true, step: 1, start: 90, end: 162, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'wrL', 'wrR'], spd: 'wrL',
    phases: ['Abajo', 'Empuje', 'Bloqueo', 'Bajada'],
    metrics(P) {
      const b = both(P);
      return { b, elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, asym: Math.abs(b.wrL.y - b.wrR.y) * b.K, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) * b.K };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codos', '°', 'elL'], ['asym', 'Desnivel entre manos', 'cm', 'wrR'], ['sway', 'Desplazamiento lateral', 'cm', 'shR']],
    checks: [
      C('lock', 'Codo en el bloqueo', 2, R => R.max('elbow'), 166, 145, '°', 'Estira del todo los codos arriba'),
      C('range', 'Recorrido abajo (codo)', 2, R => R.min('elbow'), 98, 122, '°', 'Baja las pesas hasta la altura de la barbilla'),
      C('sym', 'Desnivel entre manos', 2, R => R.max('asym'), 6, 16, 'cm', 'Sube los dos brazos a la vez, uno se queda atrás'),
      C('sway', 'Desplazamiento lateral del tronco', 1, R => R.max('sway'), 4, 11, 'cm', 'No te inclines a un lado: aprieta abdomen'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.2, 0.5, 's', 'Controla la bajada, no dejes caer las pesas'),
    ],
  },
  {
    id: 'curl', name: 'Curl de bíceps', group: 'Brazo', muscles: 'Bíceps, braquial',
    view: 'lateral', camera: 'Cámara de perfil, de rodillas para arriba.',
    tips: ['Codos pegados al costado', 'Estira del todo abajo', 'Sube sin balancear el cuerpo', 'Baja en 2 segundos'],
    loaded: true, step: 1, start: 155, end: 55, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'], spd: 'wr',
    phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, elbow: ang(s.sh, s.el, s.wr), drift: deg(Math.atan2(Math.abs(s.el.x - s.sh.x), Math.abs(s.el.y - s.sh.y) || 1e-6)), torso: tilt(s.hip, s.sh) }; },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°', 'el'], ['drift', 'Brazo respecto a la vertical', '°', 'sh'], ['torso', 'Tronco', '°', 'hip']],
    checks: [
      C('ext', 'Extensión abajo (codo)', 2, R => R.max('elbow'), 148, 125, '°', 'Estira el brazo del todo abajo'),
      C('top', 'Contracción arriba (codo)', 2, R => R.min('elbow'), 60, 85, '°', 'Sube más la mancuerna'),
      C('elbow', 'Codo adelantado', 2, R => R.max('drift'), 20, 42, '°', 'Codo pegado al costado, no lo adelantes'),
      C('swing', 'Balanceo del tronco', 2, R => R.range('torso'), 6, 15, '°', 'No balancees el cuerpo para subir el peso'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.5, 0.6, 's', 'Baja más lento, unos 2 segundos'),
    ],
  },
  {
    id: 'remo', name: 'Remo con mancuerna', group: 'Espalda', muscles: 'Dorsal, romboides, bíceps',
    view: 'lateral', camera: 'Cámara de perfil del lado del brazo que trabaja, banco entero visible.',
    tips: ['Espalda paralela al suelo y quieta', 'Tira con el codo hacia la cadera', 'Aprieta arriba un instante', 'Estira del todo abajo'],
    loaded: true, step: 2, start: 160, end: 80, concentricFirst: true, need: ['sh', 'el', 'wr', 'hip'], spd: 'wr',
    phases: ['Estirado', 'Tirón', 'Apretar', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, elbow: ang(s.sh, s.el, s.wr), torso: tilt(s.hip, s.sh), hipX: s.hip.x * s.K, hipY: s.hip.y * s.K }; },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°', 'el'], ['torso', 'Tronco', '°', 'sh'], ['hipY', 'Cadera (altura)', 'cm', 'hip']],
    checks: [
      C('stretch', 'Estiramiento abajo (codo)', 2, R => R.max('elbow'), 150, 125, '°', 'Estira del todo el brazo abajo'),
      C('pull', 'Tirón hasta la cadera (codo)', 3, R => R.min('elbow'), 90, 115, '°', 'Tira más: lleva el codo por detrás del torso'),
      C('torso', 'Giro del tronco', 2, R => R.range('torso'), 8, 18, '°', 'No gires ni levantes el pecho al tirar'),
      C('hips', 'Movimiento de cadera', 1, R => Math.max(R.range('hipX'), R.range('hipY')), 3, 8, 'cm', 'Mantén la cadera fija en el banco'),
      C('squeeze', 'Pausa arriba', 1, T.hold, 0.3, 0, 's', 'Aprieta arriba un instante antes de bajar'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.2, 0.5, 's', 'Baja la mancuerna más despacio'),
    ],
  },
  {
    id: 'flexiones', name: 'Flexiones', group: 'Pecho', muscles: 'Pectoral, tríceps, core',
    view: 'lateral', camera: 'Cámara de perfil, a ras de suelo, cuerpo entero visible.',
    tips: ['Manos algo más abiertas que los hombros', 'Cuerpo recto de cabeza a talones', 'Pecho casi al suelo', 'Codos a unos 45° del cuerpo'],
    loaded: false, step: 0, start: 160, end: 88, concentricFirst: false, need: ['sh', 'el', 'wr', 'hip', 'an'], spd: 'sh',
    phases: ['Arriba', 'Bajada', 'Abajo', 'Empuje'],
    metrics(P) {
      const s = sideOf(P);
      const t = (s.hip.x - s.sh.x) / ((s.an.x - s.sh.x) || 1e-6);
      const yLine = s.sh.y + t * (s.an.y - s.sh.y);
      return { s, elbow: ang(s.sh, s.el, s.wr), line: ang(s.sh, s.hip, s.an), sag: (s.hip.y - yLine) * s.K };
    },
    sig: m => m.elbow,
    show: [['elbow', 'Codo', '°', 'el'], ['line', 'Línea hombro-cadera-tobillo', '°', 'hip'], ['sag', 'Cadera respecto a la línea', 'cm', 'an']],
    checks: [
      C('depth', 'Profundidad (codo)', 3, R => R.min('elbow'), 95, 120, '°', 'Baja el pecho más cerca del suelo'),
      C('lock', 'Brazos estirados arriba', 1, R => R.max('elbow'), 155, 135, '°', 'Estira los brazos del todo arriba'),
      C('line', 'Cuerpo en línea', 3, R => R.min('line'), 162, 142, '°', R => R.mean('sag') > 0 ? 'Cadera caída: aprieta glúteo y abdomen' : 'Cadera demasiado alta: alinea el cuerpo'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.0, 0.4, 's', 'Baja más despacio'),
    ],
  },
  {
    id: 'zancada', name: 'Zancada', group: 'Pierna', muscles: 'Cuádriceps, glúteo',
    view: 'lateral', camera: 'Cámara de perfil, cuerpo entero visible.',
    tips: ['Paso largo, tronco vertical', 'Rodilla trasera casi al suelo', 'Rodilla delantera sobre el pie', 'Empuja con el talón delantero'],
    loaded: true, step: 2, start: 165, end: 92, concentricFirst: false, need: ['hip', 'kn', 'an', 'sh'], spd: 'hip',
    phases: ['Arriba', 'Bajada', 'Abajo', 'Subida'],
    metrics(P) {
      const b = both(P), s = sideOf(P);
      return { s, knee: Math.min(ang(b.hipL, b.knL, b.anL), ang(b.hipR, b.knR, b.anR)), torso: tilt(mid(b.hipL, b.hipR), mid(b.shL, b.shR)) };
    },
    sig: m => m.knee,
    show: [['knee', 'Rodilla delantera', '°', 'kn'], ['torso', 'Tronco', '°', 'sh']],
    checks: [
      C('depth', 'Profundidad (rodilla)', 3, R => R.min('knee'), 100, 128, '°', 'Baja más: rodilla trasera cerca del suelo'),
      C('torso', 'Inclinación del tronco', 2, R => R.max('torso'), 18, 32, '°', 'Mantén el tronco más vertical'),
      C('lock', 'Extensión arriba', 1, R => R.max('knee'), 158, 140, '°', 'Sube del todo antes de la siguiente'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.2, 0.5, 's', 'Baja más controlado'),
    ],
  },
  {
    id: 'elevaciones', name: 'Elevaciones laterales', group: 'Hombro', muscles: 'Deltoides lateral',
    view: 'frontal', camera: 'Cámara de frente, de rodillas para arriba, brazos abiertos visibles.',
    tips: ['Codos ligeramente flexionados', 'Sube hasta la altura de los hombros', 'Sin impulso ni encoger hombros', 'Baja en 2 segundos'],
    loaded: true, step: 1, start: 22, end: 85, concentricFirst: true, need: ['shL', 'shR', 'elL', 'elR', 'hipL', 'hipR'], spd: 'wrL',
    phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) {
      const b = both(P);
      const aL = ang(b.hipL, b.shL, b.elL), aR = ang(b.hipR, b.shR, b.elR);
      return { b, abd: (aL + aR) / 2, diff: Math.abs(aL - aR), elbow: (ang(b.shL, b.elL, b.wrL) + ang(b.shR, b.elR, b.wrR)) / 2, sway: Math.abs(mid(b.shL, b.shR).x - mid(b.hipL, b.hipR).x) * b.K };
    },
    sig: m => m.abd,
    show: [['abd', 'Elevación de brazos', '°', 'shL'], ['diff', 'Diferencia entre brazos', '°', 'shR'], ['elbow', 'Codos', '°', 'elL']],
    checks: [
      C('height', 'Altura arriba', 3, R => R.max('abd'), 78, 58, '°', 'Sube hasta la altura de los hombros'),
      C('over', 'Sin pasar del hombro', 1, R => R.max('abd'), 102, 122, '°', 'No subas por encima de los hombros'),
      C('elbow', 'Codo casi recto', 1, R => R.min('elbow'), 140, 110, '°', 'Brazos casi rectos, solo un poco de flexión'),
      C('sym', 'Diferencia entre brazos', 2, R => R.max('diff'), 12, 26, '°', 'Sube los dos brazos a la misma altura'),
      C('sway', 'Impulso del tronco', 1, R => R.max('sway'), 4, 9, 'cm', 'Sin impulso: no balancees el cuerpo'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.5, 0.6, 's', 'Baja más despacio'),
    ],
  },
  {
    id: 'puente', name: 'Puente de glúteo / hip thrust', group: 'Glúteo', muscles: 'Glúteo mayor, isquios',
    view: 'lateral', camera: 'Cámara de perfil, a ras de suelo, de hombros a pies.',
    tips: ['Pies a la anchura de la cadera', 'Arriba: hombro, cadera y rodilla en línea', 'Aprieta glúteo 1 segundo arriba', 'Barbilla hacia el pecho'],
    loaded: true, step: 5, start: 128, end: 172, concentricFirst: true, need: ['sh', 'hip', 'kn', 'an'], spd: 'hip',
    phases: ['Abajo', 'Subida', 'Arriba', 'Bajada'],
    metrics(P) { const s = sideOf(P); return { s, hipA: ang(s.sh, s.hip, s.kn), knee: ang(s.hip, s.kn, s.an) }; },
    sig: m => m.hipA,
    show: [['hipA', 'Cadera', '°', 'hip'], ['knee', 'Rodilla', '°', 'kn']],
    checks: [
      C('ext', 'Extensión de cadera', 3, R => R.max('hipA'), 166, 150, '°', 'Sube la cadera hasta alinear hombro, cadera y rodilla'),
      C('hold', 'Pausa arriba', 2, T.hold, 0.8, 0.1, 's', 'Aguanta arriba apretando el glúteo'),
      C('feet', 'Desvío de la rodilla respecto a 90°', 1, R => Math.abs(R.turn('knee') - 90), 15, 35, '°', R => R.turn('knee') > 90 ? 'Acerca los pies: rodilla a 90° arriba' : 'Aleja un poco los pies: rodilla a 90° arriba'),
      C('ecc', 'Tiempo de bajada', 1, T.ecc, 1.0, 0.4, 's', 'Baja más despacio'),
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
