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
  'plancha-lateral': M('abdomen', 'gluteo hombros'), 'plancha-alta': M('abdomen hombros', 'pecho triceps'),
  'kb-goblet': M('cuadriceps gluteo', 'abdomen aductores'), 'kb-sentadilla-rack': M('cuadriceps gluteo', 'abdomen trapecio aductores'),
  'kb-cargada': M('gluteo isquios trapecio', 'antebrazo lumbar hombros'), 'kb-arrancada': M('gluteo isquios hombros', 'trapecio lumbar abdomen'),
  'kb-press': M('hombros triceps', 'abdomen trapecio'), 'kb-push-press': M('hombros triceps', 'cuadriceps gluteo abdomen'),
  'kb-remo': M('espalda', 'biceps trapecio antebrazo'), 'kb-rumano': M('isquios gluteo', 'lumbar antebrazo'),
  'kb-peso-muerto-sumo': M('gluteo aductores', 'isquios cuadriceps lumbar'), 'kb-zancada': M('cuadriceps gluteo', 'aductores isquios'),
  'kb-bulgara': M('cuadriceps gluteo', 'aductores'), 'kb-press-suelo': M('pecho triceps', 'hombros'),
  'kb-tiron-alto': M('trapecio gluteo', 'hombros isquios'), 'kb-sentadilla-overhead': M('cuadriceps gluteo hombros', 'abdomen trapecio'),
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
  'arrancada-colgante': M('gluteo hombros trapecio', 'isquios lumbar triceps'), 'cargada-colgante': M('gluteo trapecio isquios', 'cuadriceps lumbar antebrazo'),
  'push-jerk': M('hombros triceps', 'cuadriceps gluteo abdomen'), 'tiron-cargada': M('isquios gluteo trapecio', 'lumbar antebrazo cuadriceps'), 'snatch-balance': M('cuadriceps hombros', 'gluteo abdomen trapecio'),
  'sentadilla-hack': M('cuadriceps', 'gluteo'), 'sentadilla-smith': M('cuadriceps gluteo', 'aductores'), 'sentadilla-sumo': M('aductores gluteo', 'cuadriceps'), 'sentadilla-pausa': M('cuadriceps gluteo', 'aductores lumbar abdomen'),
  'sentadilla-aire': M('cuadriceps gluteo'), 'zancada-inversa': M('gluteo cuadriceps', 'isquios aductores'), 'step-up': M('cuadriceps gluteo'), 'curl-femoral-sentado': M('isquios'),
  'buenos-dias': M('isquios lumbar', 'gluteo'), 'peso-muerto-sumo': M('gluteo aductores isquios', 'cuadriceps lumbar trapecio'), 'peso-muerto-hexagonal': M('cuadriceps gluteo isquios', 'trapecio lumbar antebrazo'),
  'kettlebell-swing': M('gluteo isquios', 'lumbar abdomen hombros'), 'hiperextension': M('lumbar gluteo', 'isquios'), 'puente-gluteo': M('gluteo', 'isquios'), 'hip-thrust-maquina': M('gluteo', 'isquios'),
  'gemelos-pie': M('gemelos'), 'gemelos-sentado': M('gemelos'),
  'press-banca-mancuernas': M('pecho', 'triceps hombros'), 'press-declinado': M('pecho triceps'), 'press-cerrado': M('triceps pecho', 'hombros'), 'press-inclinado-maquina': M('pecho hombros', 'triceps'),
  'press-arnold': M('hombros', 'triceps'), 'press-hombro-maquina': M('hombros triceps'), 'elevaciones-polea': M('hombros'), 'face-pull': M('hombros trapecio', 'espalda'),
  'jalon-estrecho': M('espalda', 'biceps'), 'dominadas-lastradas': M('espalda biceps', 'antebrazo abdomen'), 'dominadas-asistidas': M('espalda', 'biceps'), 'remo-pendlay': M('espalda trapecio', 'biceps lumbar'),
  'remo-t': M('espalda trapecio', 'biceps'), 'remo-maquina': M('espalda', 'biceps trapecio'),
  'curl-predicador': M('biceps'), 'curl-concentrado': M('biceps'), 'curl-polea': M('biceps', 'antebrazo'), 'curl-inclinado': M('biceps'), 'triceps-cuerda': M('triceps'), 'triceps-overhead': M('triceps'), 'patada-triceps': M('triceps'),
  'flexiones-diamante': M('triceps pecho', 'hombros'), 'flexiones-inclinadas': M('pecho', 'triceps'), 'flexiones-declinadas': M('pecho hombros', 'triceps'), 'fondos-banco': M('triceps', 'pecho hombros'),
  'flexiones-pino': M('hombros triceps', 'trapecio'), 'elevacion-piernas': M('abdomen'), 'rodillas-pecho': M('abdomen'), 'colgado': M('antebrazo', 'espalda'), 'hollow': M('abdomen'), 'sentadilla-isometrica': M('cuadriceps', 'gluteo'),
};

// Estándares para los rangos. kind 'bw': 1RM estimado / peso corporal; 'reps': reps en una serie; 'hold': segundos aguantados.
// Umbrales de Bronce, Plata, Oro, Platino y Élite.
export const RANKS = ['Novato', 'Bronce', 'Plata', 'Oro', 'Platino', 'Élite'];
export const RANK_COL = ['#58668c', '#cd7f45', '#c9d3e6', '#ffc83d', '#7ff3ff', '#ff3d7f'];
export const STANDARDS = {
  'kettlebell-swing': ['bw', 0.2, 0.3, 0.4, 0.5, 0.65], 'kb-goblet': ['bw', 0.2, 0.3, 0.4, 0.5, 0.6], 'kb-press': ['bw', 0.1, 0.17, 0.25, 0.33, 0.42], 'kb-arrancada': ['bw', 0.1, 0.2, 0.3, 0.4, 0.5],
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
  'peso-muerto-sumo': ['bw', 1, 1.5, 2, 2.5, 3], 'peso-muerto-hexagonal': ['bw', 1.1, 1.6, 2.1, 2.6, 3.1], 'press-banca-mancuernas': ['bw', 0.2, 0.3, 0.4, 0.55, 0.7], 'press-cerrado': ['bw', 0.4, 0.65, 0.9, 1.25, 1.6],
  'remo-pendlay': ['bw', 0.5, 0.75, 1, 1.25, 1.5], 'sentadilla-pausa': ['bw', 0.65, 1.1, 1.35, 1.8, 2.2], 'dominadas-lastradas': ['bw', 0.05, 0.2, 0.35, 0.55, 0.8], 'gemelos-pie': ['bw', 0.5, 1, 1.5, 2, 2.5],
  'flexiones-diamante': ['reps', 3, 10, 20, 30, 45], 'flexiones-pino': ['reps', 1, 3, 6, 10, 15], 'elevacion-piernas': ['reps', 3, 8, 12, 18, 25], 'sentadilla-aire': ['reps', 10, 25, 40, 60, 80],
  'colgado': ['hold', 15, 30, 60, 90, 120], 'hollow': ['hold', 15, 30, 60, 90, 120], 'sentadilla-isometrica': ['hold', 30, 60, 90, 120, 180],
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
