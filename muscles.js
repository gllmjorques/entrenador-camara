// Grupos musculares, qué trabaja cada ejercicio, estándares de fuerza para los rangos y logros.
export const MUSCLES = [
  { id: 'pecho', name: 'Pecho', side: 'f' }, { id: 'hombros', name: 'Hombros', side: 'fb' }, { id: 'biceps', name: 'Bíceps', side: 'f' },
  { id: 'triceps', name: 'Tríceps', side: 'b' }, { id: 'antebrazo', name: 'Antebrazo', side: 'fb' }, { id: 'abdomen', name: 'Abdomen', side: 'f' },
  { id: 'trapecio', name: 'Trapecio', side: 'b' }, { id: 'espalda', name: 'Dorsal', side: 'b' }, { id: 'lumbar', name: 'Lumbar', side: 'b' },
  { id: 'gluteo', name: 'Glúteo', side: 'b' }, { id: 'cuadriceps', name: 'Cuádriceps', side: 'f' }, { id: 'isquios', name: 'Isquios', side: 'b' },
  { id: 'aductores', name: 'Aductores', side: 'f' }, { id: 'gemelos', name: 'Gemelos', side: 'fb' },
];
// p: principales, s: secundarios
const M = (p, s = '') => ({ p: p.split(' '), s: s ? s.split(' ') : [] });
export const EX_MUSCLES = {
  'arrancada': M('cuadriceps gluteo hombros trapecio', 'isquios lumbar triceps abdomen'),
  'power-snatch': M('gluteo hombros trapecio', 'cuadriceps isquios lumbar triceps'),
  'cargada': M('cuadriceps gluteo trapecio', 'isquios lumbar antebrazo abdomen'),
  'power-clean': M('gluteo trapecio isquios', 'cuadriceps lumbar antebrazo'),
  'jerk': M('hombros triceps cuadriceps', 'gluteo abdomen trapecio'),
  'push-press': M('hombros triceps', 'cuadriceps gluteo abdomen'),
  'sentadilla-overhead': M('cuadriceps gluteo hombros', 'abdomen trapecio aductores'),
  'sentadilla-frontal': M('cuadriceps gluteo', 'abdomen aductores lumbar'),
  'tiron-arrancada': M('isquios gluteo trapecio', 'lumbar antebrazo cuadriceps'),
  'sentadilla': M('cuadriceps gluteo', 'aductores lumbar abdomen'),
  'goblet': M('cuadriceps gluteo', 'abdomen aductores'),
  'peso-muerto': M('isquios gluteo lumbar', 'trapecio antebrazo cuadriceps espalda'),
  'pm-rumano': M('isquios gluteo', 'lumbar antebrazo'),
  'pm-rumano-mancuernas': M('isquios gluteo', 'lumbar antebrazo'),
  'hip-thrust': M('gluteo', 'isquios'),
  'prensa': M('cuadriceps gluteo', 'aductores'),
  'extension-cuadriceps': M('cuadriceps'),
  'curl-femoral': M('isquios', 'gemelos'),
  'bulgara': M('cuadriceps gluteo', 'aductores'),
  'zancada': M('cuadriceps gluteo', 'aductores isquios'),
  'press-banca': M('pecho triceps', 'hombros'),
  'press-inclinado': M('pecho hombros', 'triceps'),
  'press-pecho-maquina': M('pecho', 'triceps hombros'),
  'press-militar': M('hombros triceps', 'trapecio abdomen'),
  'press-mancuernas': M('hombros', 'triceps'),
  'elevaciones': M('hombros', 'trapecio'),
  'jalon': M('espalda', 'biceps antebrazo'),
  'remo-polea': M('espalda', 'biceps trapecio'),
  'remo': M('espalda', 'biceps trapecio'),
  'remo-barra': M('espalda trapecio', 'biceps lumbar'),
  'curl': M('biceps', 'antebrazo'), 'curl-barra': M('biceps', 'antebrazo'), 'curl-martillo': M('biceps antebrazo'),
  'triceps-polea': M('triceps'), 'press-frances': M('triceps'),
  'dominadas': M('espalda biceps', 'antebrazo abdomen'), 'chin-up': M('biceps espalda', 'antebrazo'), 'negativas': M('espalda biceps', 'antebrazo'),
  'remo-australiano': M('espalda', 'biceps trapecio'),
  'flexiones': M('pecho triceps', 'hombros abdomen'), 'fondos': M('triceps pecho', 'hombros'), 'pike-pushup': M('hombros triceps', 'trapecio'),
  'muscle-up': M('espalda triceps', 'biceps pecho abdomen'), 'pistol': M('cuadriceps gluteo', 'abdomen gemelos'),
  'plancha': M('abdomen', 'hombros gluteo'), 'l-sit': M('abdomen', 'triceps cuadriceps'), 'pino': M('hombros triceps', 'trapecio abdomen'),
  'front-lever': M('espalda abdomen', 'biceps lumbar'), 'planche': M('hombros pecho', 'abdomen triceps biceps'),
};

// Estándares para los rangos. kind 'bw': 1RM estimado / peso corporal; 'reps': reps en una serie; 'hold': segundos aguantados.
// Umbrales de Bronce, Plata, Oro, Platino y Élite.
export const RANKS = ['Novato', 'Bronce', 'Plata', 'Oro', 'Platino', 'Élite'];
export const RANK_COL = ['#58668c', '#cd7f45', '#c9d3e6', '#ffc83d', '#7ff3ff', '#ff3d7f'];
export const STANDARDS = {
  'sentadilla': ['bw', 0.75, 1.25, 1.5, 2, 2.5], 'sentadilla-frontal': ['bw', 0.6, 1, 1.3, 1.7, 2.1], 'sentadilla-overhead': ['bw', 0.4, 0.7, 1, 1.3, 1.6],
  'peso-muerto': ['bw', 1, 1.5, 2, 2.5, 3], 'pm-rumano': ['bw', 0.7, 1.1, 1.5, 1.9, 2.3], 'hip-thrust': ['bw', 1, 1.5, 2, 2.6, 3.2], 'prensa': ['bw', 1.5, 2.5, 3.5, 4.5, 5.5],
  'press-banca': ['bw', 0.5, 0.75, 1, 1.5, 2], 'press-inclinado': ['bw', 0.2, 0.3, 0.4, 0.55, 0.7], 'press-militar': ['bw', 0.35, 0.55, 0.75, 1, 1.25], 'press-mancuernas': ['bw', 0.15, 0.25, 0.35, 0.45, 0.55],
  'remo-barra': ['bw', 0.5, 0.75, 1, 1.25, 1.5], 'remo': ['bw', 0.2, 0.35, 0.5, 0.65, 0.8], 'jalon': ['bw', 0.5, 0.75, 1, 1.25, 1.5], 'remo-polea': ['bw', 0.5, 0.75, 1, 1.25, 1.5],
  'curl': ['bw', 0.1, 0.17, 0.25, 0.33, 0.42], 'curl-barra': ['bw', 0.25, 0.4, 0.6, 0.8, 1], 'triceps-polea': ['bw', 0.2, 0.35, 0.5, 0.7, 0.9], 'elevaciones': ['bw', 0.05, 0.1, 0.15, 0.2, 0.25],
  'arrancada': ['bw', 0.5, 0.75, 1, 1.3, 1.5], 'power-snatch': ['bw', 0.45, 0.65, 0.85, 1.1, 1.3], 'cargada': ['bw', 0.7, 1, 1.3, 1.6, 1.9], 'power-clean': ['bw', 0.6, 0.9, 1.15, 1.4, 1.7],
  'jerk': ['bw', 0.7, 1, 1.3, 1.6, 1.9], 'push-press': ['bw', 0.5, 0.75, 1, 1.25, 1.5],
  'extension-cuadriceps': ['bw', 0.4, 0.7, 1, 1.3, 1.6], 'curl-femoral': ['bw', 0.3, 0.5, 0.7, 0.9, 1.1], 'goblet': ['bw', 0.2, 0.35, 0.5, 0.65, 0.8], 'bulgara': ['bw', 0.2, 0.35, 0.5, 0.7, 0.9],
  'dominadas': ['reps', 1, 5, 10, 15, 22], 'chin-up': ['reps', 1, 6, 12, 17, 24], 'fondos': ['reps', 3, 10, 20, 30, 40], 'flexiones': ['reps', 5, 15, 30, 45, 60],
  'remo-australiano': ['reps', 5, 12, 20, 28, 35], 'pike-pushup': ['reps', 3, 8, 15, 22, 30], 'muscle-up': ['reps', 1, 3, 6, 10, 15], 'pistol': ['reps', 1, 4, 8, 12, 18],
  'plancha': ['hold', 30, 60, 90, 150, 240], 'l-sit': ['hold', 5, 10, 20, 30, 45], 'pino': ['hold', 5, 15, 30, 45, 60], 'front-lever': ['hold', 2, 5, 10, 15, 20], 'planche': ['hold', 2, 5, 10, 15, 20],
};
// Puntuación continua de rango (0 = novato, 5 = élite) para un valor y un estándar
export function rankScore(std, v) {
  const t = std.slice(1); if (!(v > 0)) return 0;
  if (v >= t[4]) return 5;
  let i = 0; while (v >= t[i]) i++;
  const lo = i === 0 ? 0 : t[i - 1];
  return i + (v - lo) / (t[i] - lo);
}

// Logros: id, nombre, descripción, metal, icono
export const ACHIEVEMENTS = [
  ['primer-entreno', 'Primer entreno', 'Completa tu primer entreno', 'bronce', 'play'],
  ['entrenos-10', '10 entrenos', 'Completa 10 entrenos', 'plata', '10'],
  ['entrenos-50', '50 entrenos', 'Completa 50 entrenos', 'oro', '50'],
  ['entrenos-100', 'Centenario', 'Completa 100 entrenos', 'platino', '100'],
  ['racha-2', 'En marcha', '2 semanas seguidas entrenando', 'bronce', 'bolt'],
  ['racha-4', 'Constancia', '4 semanas seguidas entrenando', 'plata', 'bolt'],
  ['racha-12', 'Imparable', '12 semanas seguidas entrenando', 'oro', 'bolt'],
  ['semana-perfecta', 'Semana perfecta', 'Cumple tu objetivo de días en una semana', 'plata', 'cal'],
  ['primer-analisis', 'Ojo de laboratorio', 'Analiza tu primera serie con la cámara', 'bronce', 'eye'],
  ['analisis-25', 'Técnica en datos', 'Analiza 25 series con la cámara', 'plata', 'eye'],
  ['analisis-100', 'Biomecánico', 'Analiza 100 series con la cámara', 'oro', 'eye'],
  ['serie-limpia', 'Serie limpia', 'Una serie con nota media de 90 o más', 'plata', 'check'],
  ['tecnica-95', 'Técnica de laboratorio', 'Una serie con nota media de 95 o más', 'oro', 'star'],
  ['primer-record', 'Primer récord', 'Supera tu mejor marca en un ejercicio', 'bronce', 'up'],
  ['records-10', 'Coleccionista de récords', 'Consigue 10 récords', 'oro', 'up'],
  ['toneladas-10', '10 toneladas', 'Levanta 10.000 kg en un solo entreno', 'plata', 'kg'],
  ['toneladas-100', '100 toneladas', 'Levanta 100.000 kg en total', 'oro', 'kg'],
  ['atleta-completo', 'Atleta completo', 'Entrena las cuatro disciplinas', 'oro', 'grid'],
  ['olimpico', 'Levantador olímpico', 'Analiza una arrancada y una cargada', 'plata', 'bar'],
  ['gravedad-cero', 'Gravedad cero', 'Aguanta una posición de calistenia el tiempo objetivo', 'plata', 'hold'],
  ['madrugador', 'Madrugador', 'Termina un entreno antes de las 8:00', 'bronce', 'sun'],
  ['nocturno', 'Búho', 'Termina un entreno después de las 22:00', 'bronce', 'moon'],
  ['programa', 'Programa completado', 'Termina todas las semanas de un programa', 'platino', 'flag'],
  ['rango-oro', 'Músculo de oro', 'Llega a rango Oro en un grupo muscular', 'oro', 'medal'],
  ['rango-elite', 'Élite', 'Llega a rango Élite en un grupo muscular', 'platino', 'medal'],
];
