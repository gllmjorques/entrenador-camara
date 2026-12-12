// Programas de entrenamiento por disciplina. Cada programa tiene fases (semanas) y sesiones que rotan.
// Una línea de sesión: [id de ejercicio, series, reps (o segundos con "s"), descanso en s, nota opcional]
const E = (ex, sets, reps, rest = 90, note = '') => ({ ex, sets, reps: String(reps), rest, note });
const P = (name, weeks, focus, sessions) => ({ name, weeks, focus, sessions });
const S = (name, items) => ({ name, items });

export const PROGRAMS = [
  // ---------- Halterofilia ----------
  {
    id: 'tecnica-arrancada', name: 'Técnica de arrancada', disc: 'halterofilia', level: 'Principiante', days: 3, equip: ['barra'],
    desc: 'Construye la arrancada por partes: posición overhead, tirón y recepción. Pesos ligeros y muchas series cortas para grabar y depurar cada rep.',
    phases: [
      P('Posiciones', 2, 'Overhead estable y tirón con brazos largos', [
        S('Overhead y tirón', [E('sentadilla-overhead', 5, 3, 120, 'Pausa 2 s abajo'), E('tiron-arrancada', 4, 3, 120), E('pm-rumano', 3, 8, 90)]),
        S('Recepción', [E('power-snatch', 6, 2, 120, 'Barra vacía o muy ligera'), E('sentadilla-frontal', 4, 5, 150), E('plancha', 3, '40s', 60)]),
      ]),
      P('Velocidad', 2, 'Meterse rápido bajo la barra', [
        S('Power y tirón', [E('power-snatch', 6, 2, 120), E('tiron-arrancada', 4, 3, 120), E('sentadilla-overhead', 3, 3, 120)]),
        S('Arrancada completa', [E('arrancada', 8, 1, 120, 'Graba cada rep'), E('sentadilla-frontal', 4, 4, 150), E('remo-barra', 3, 8, 90)]),
      ]),
      P('Consolidar', 2, 'Subir carga sin perder la técnica', [
        S('Arrancada pesada', [E('arrancada', 8, 1, 150), E('tiron-arrancada', 4, 3, 120), E('sentadilla', 4, 4, 180)]),
        S('Volumen técnico', [E('power-snatch', 5, 2, 120), E('sentadilla-overhead', 4, 2, 120), E('pm-rumano', 3, 6, 90)]),
      ]),
    ],
  },
  {
    id: 'tecnica-dos-tiempos', name: 'Técnica de dos tiempos', disc: 'halterofilia', level: 'Intermedio', days: 3, equip: ['barra'],
    desc: 'Cargada y envión con progresiones: power clean, push press y jerk. Cada sesión empieza por la parte técnica, cuando estás fresco.',
    phases: [
      P('Rack y fondo', 2, 'Codos rápidos y fondo vertical', [
        S('Cargada', [E('power-clean', 6, 2, 120), E('sentadilla-frontal', 4, 5, 150), E('pm-rumano', 3, 8, 90)]),
        S('Envión', [E('push-press', 5, 3, 120), E('jerk', 5, 2, 120), E('dominadas', 3, '6-8', 90)]),
      ]),
      P('Movimiento completo', 3, 'Cargada completa y jerk recibido', [
        S('Cargada completa', [E('cargada', 6, 2, 150), E('sentadilla-frontal', 4, 4, 150), E('remo-barra', 3, 8, 90)]),
        S('Jerk pesado', [E('jerk', 6, 2, 150), E('push-press', 3, 4, 120), E('peso-muerto', 3, 3, 180)]),
        S('Dos tiempos', [E('cargada', 5, 1, 150, 'Cargada + jerk'), E('jerk', 5, 1, 150), E('sentadilla', 4, 3, 180)]),
      ]),
    ],
  },
  {
    id: 'halterofilia-completa', name: 'Halterofilia completa', disc: 'halterofilia', level: 'Avanzado', days: 4, equip: ['barra'],
    desc: 'Arrancada y dos tiempos cuatro días por semana con trabajo de fuerza de pierna y tirones. Para quien ya domina los dos movimientos.',
    phases: [
      P('Acumulación', 3, 'Volumen técnico al 70–80%', [
        S('Arrancada', [E('arrancada', 6, 2, 150), E('tiron-arrancada', 4, 3, 120), E('sentadilla', 5, 5, 180)]),
        S('Dos tiempos', [E('cargada', 6, 2, 150), E('jerk', 5, 2, 150), E('sentadilla-frontal', 4, 4, 150)]),
        S('Power', [E('power-snatch', 5, 2, 120), E('power-clean', 5, 2, 120), E('push-press', 4, 4, 120)]),
        S('Fuerza', [E('sentadilla', 5, 3, 180), E('peso-muerto', 4, 3, 180), E('sentadilla-overhead', 3, 3, 120)]),
      ]),
      P('Intensificación', 3, 'Singles pesados con técnica limpia', [
        S('Arrancada pesada', [E('arrancada', 8, 1, 180), E('tiron-arrancada', 3, 2, 150), E('sentadilla-frontal', 4, 3, 180)]),
        S('Dos tiempos pesado', [E('cargada', 6, 1, 180), E('jerk', 6, 1, 180), E('sentadilla', 4, 2, 180)]),
      ]),
    ],
  },
  // ---------- Calistenia ----------
  {
    id: 'calistenia-base', name: 'Calistenia desde cero', disc: 'calistenia', level: 'Principiante', days: 3, equip: ['peso corporal', 'barra de dominadas'],
    desc: 'Cuerpo completo con tu propio peso: empuje, tirón, pierna y core. La base para luego ir a por las skills.',
    phases: [
      P('Adaptación', 2, 'Técnica limpia y volumen moderado', [
        S('Cuerpo completo A', [E('remo-australiano', 3, '8-12', 90), E('flexiones', 3, '6-12', 90), E('zancada', 3, '10-12', 60), E('plancha', 3, '30s', 60)]),
        S('Cuerpo completo B', [E('negativas', 3, '3-5', 120), E('pike-pushup', 3, '6-10', 90), E('zancada', 3, '12', 60), E('plancha', 3, '40s', 60)]),
      ]),
      P('Fuerza básica', 4, 'Más reps y variantes más duras', [
        S('Tirón y empuje', [E('dominadas', 4, '3-6', 120), E('fondos', 3, '5-10', 120), E('remo-australiano', 3, '10-15', 90), E('l-sit', 3, '10s', 60)]),
        S('Pierna y core', [E('pistol', 3, '3-6', 90, 'Con apoyo si hace falta'), E('flexiones', 4, '10-20', 90), E('negativas', 3, '4-6', 120), E('plancha', 3, '60s', 60)]),
      ]),
    ],
  },
  {
    id: 'primera-dominada', name: 'Tu primera dominada', disc: 'calistenia', level: 'Principiante', days: 3, equip: ['barra de dominadas'],
    desc: 'De cero dominadas a varias seguidas en 6 semanas: remos australianos, negativas lentas y chin-ups.',
    phases: [
      P('Base de tirón', 2, 'Fortalecer espalda y bíceps', [
        S('Tirón horizontal', [E('remo-australiano', 4, '8-12', 90), E('negativas', 3, 3, 120, 'Baja en 5 s'), E('plancha', 3, '30s', 60)]),
      ]),
      P('Negativas', 2, 'Controlar la bajada', [
        S('Negativas lentas', [E('negativas', 5, '3-4', 120, 'Baja en 6–8 s'), E('remo-australiano', 3, '10-15', 90), E('l-sit', 3, '10s', 60)]),
      ]),
      P('Dominada', 2, 'Primeras reps completas', [
        S('Chin-up y dominada', [E('chin-up', 5, '1-3', 150), E('dominadas', 3, '1-3', 150), E('negativas', 2, 3, 120)]),
      ]),
    ],
  },
  {
    id: 'muscle-up', name: 'Muscle-up', disc: 'calistenia', level: 'Avanzado', days: 3, equip: ['barra de dominadas'],
    desc: 'Dominadas explosivas, fondos profundos y transición. Requisito: 8–10 dominadas estrictas y 10 fondos.',
    phases: [
      P('Tirón explosivo', 3, 'Dominadas al pecho rápidas', [
        S('Potencia de tirón', [E('dominadas', 6, 3, 150, 'Lo más rápido posible'), E('fondos', 4, '8-10', 120), E('l-sit', 3, '15s', 60)]),
        S('Fuerza', [E('chin-up', 4, '6-8', 120), E('fondos', 4, '10-12', 120), E('remo-australiano', 3, '12', 90)]),
      ]),
      P('Transición', 3, 'Unir tirón y empuje', [
        S('Muscle-up', [E('muscle-up', 6, '1-2', 180, 'Graba cada intento'), E('dominadas', 4, 4, 150), E('fondos', 3, 10, 120)]),
      ]),
    ],
  },
  {
    id: 'pino', name: 'Pino (handstand)', disc: 'calistenia', level: 'Intermedio', days: 4, equip: ['peso corporal'],
    desc: 'Fuerza de hombro y línea corporal para aguantar el pino contra la pared y luego libre.',
    phases: [
      P('Hombros', 2, 'Empuje vertical y línea', [
        S('Empuje vertical', [E('pike-pushup', 4, '6-10', 90), E('plancha', 3, '45s', 60), E('pino', 4, '20s', 90, 'Contra la pared')]),
      ]),
      P('Equilibrio', 4, 'Pino de cara a la pared y libre', [
        S('Línea', [E('pino', 6, '30s', 90, 'De cara a la pared'), E('pike-pushup', 3, '8-12', 90), E('l-sit', 3, '15s', 60)]),
        S('Libre', [E('pino', 8, '10s', 60, 'Intentos libres'), E('flexiones', 3, '12-15', 90)]),
      ]),
    ],
  },
  {
    id: 'front-lever', name: 'Front lever', disc: 'calistenia', level: 'Avanzado', days: 3, equip: ['barra de dominadas'],
    desc: 'Progresión tuck, advanced tuck y una pierna hasta el front lever completo, con dominadas y core.',
    phases: [
      P('Tuck', 3, 'Retracción escapular y cuerpo plegado', [
        S('Tuck front lever', [E('front-lever', 6, '10s', 120, 'Tuck'), E('dominadas', 4, '6-8', 120), E('l-sit', 3, '15s', 60)]),
      ]),
      P('Advanced tuck', 3, 'Abrir la cadera', [
        S('Advanced tuck', [E('front-lever', 6, '8s', 120, 'Espalda plana'), E('remo-australiano', 4, '10', 90, 'Lento'), E('dominadas', 3, 6, 120)]),
      ]),
    ],
  },
  {
    id: 'planche', name: 'Planche', disc: 'calistenia', level: 'Avanzado', days: 3, equip: ['peso corporal'],
    desc: 'Inclinación, protracción y fuerza de hombro para pasar de tuck planche a straddle.',
    phases: [
      P('Inclinación', 3, 'Planche lean y fondos', [
        S('Lean', [E('planche', 6, '15s', 90, 'Planche lean'), E('fondos', 4, '8-10', 120), E('flexiones', 3, '12', 90, 'Manos a la altura de la cadera')]),
      ]),
      P('Tuck planche', 3, 'Despegar los pies', [
        S('Tuck', [E('planche', 8, '8s', 120, 'Tuck'), E('pike-pushup', 3, 10, 90), E('plancha', 3, '45s', 60)]),
      ]),
    ],
  },
  // ---------- Hipertrofia ----------
  {
    id: 'full-body-mancuernas', name: 'Cuerpo completo con mancuernas', disc: 'hipertrofia', level: 'Principiante', days: 3, equip: ['mancuernas'],
    desc: 'Tres días con mancuernas y un banco. Rango de 8–12 reps y sobrecarga progresiva semana a semana.',
    phases: [
      P('Base', 6, 'Rango completo y control', [
        S('Día A', [E('goblet', 3, '8-12', 90), E('press-inclinado', 3, '8-12', 90), E('remo', 3, '10-12', 90), E('elevaciones', 3, '12-15', 60), E('curl', 2, '10-12', 60)]),
        S('Día B', [E('pm-rumano-mancuernas', 3, '8-12', 90), E('press-mancuernas', 3, '8-12', 90), E('remo', 3, '10-12', 90), E('bulgara', 3, '10', 90), E('curl-martillo', 2, 12, 60)]),
      ]),
    ],
  },
  {
    id: 'torso-pierna', name: 'Torso / Pierna', disc: 'hipertrofia', level: 'Intermedio', days: 4, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Cuatro días en el gimnasio alternando torso y pierna, con máquinas y peso libre.',
    phases: [
      P('Volumen', 4, '8–12 reps a 1–2 del fallo', [
        S('Torso A', [E('press-banca', 4, '6-10', 150), E('jalon', 4, '8-12', 90), E('press-mancuernas', 3, '8-12', 90), E('remo-polea', 3, '10-12', 90), E('triceps-polea', 3, 12, 60), E('curl', 3, 12, 60)]),
        S('Pierna A', [E('sentadilla', 4, '6-10', 150), E('pm-rumano', 3, '8-10', 120), E('prensa', 3, '10-12', 90), E('curl-femoral', 3, 12, 60), E('extension-cuadriceps', 3, 15, 60)]),
        S('Torso B', [E('press-inclinado', 4, '8-12', 90), E('remo-barra', 4, '8-10', 120), E('press-pecho-maquina', 3, '10-12', 90), E('elevaciones', 4, 15, 60), E('press-frances', 3, 10, 60), E('curl-martillo', 3, 12, 60)]),
        S('Pierna B', [E('hip-thrust', 4, '8-12', 120), E('bulgara', 3, 10, 90), E('prensa', 3, 15, 90), E('curl-femoral', 3, 12, 60), E('extension-cuadriceps', 3, 15, 60)]),
      ]),
    ],
  },
  {
    id: 'ppl', name: 'Push / Pull / Legs', disc: 'hipertrofia', level: 'Intermedio', days: 6, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Empuje, tirón y pierna dos veces por semana. Mucho volumen para ganar músculo.',
    phases: [
      P('Volumen', 6, 'Progresar reps y luego peso', [
        S('Push', [E('press-banca', 4, '6-10', 150), E('press-militar', 3, '8-10', 120), E('press-inclinado', 3, '10-12', 90), E('elevaciones', 4, '12-15', 60), E('triceps-polea', 3, 12, 60)]),
        S('Pull', [E('dominadas', 4, '6-10', 120), E('remo-barra', 3, '8-10', 120), E('remo-polea', 3, 12, 90), E('curl-barra', 3, 10, 60), E('curl-martillo', 3, 12, 60)]),
        S('Legs', [E('sentadilla', 4, '6-10', 180), E('pm-rumano', 3, '8-10', 120), E('prensa', 3, 12, 90), E('curl-femoral', 3, 12, 60), E('hip-thrust', 3, 10, 90)]),
      ]),
    ],
  },
  // ---------- Fuerza ----------
  {
    id: 'fuerza-5x5', name: 'Fuerza 5×5', disc: 'fuerza', level: 'Principiante', days: 3, equip: ['barra'],
    desc: 'Los básicos con barra en 5 series de 5. Sube el peso cada sesión mientras la técnica aguante.',
    phases: [
      P('Progresión lineal', 8, 'Sumar 2,5 kg por sesión', [
        S('Día A', [E('sentadilla', 5, 5, 180), E('press-banca', 5, 5, 180), E('remo-barra', 5, 5, 150)]),
        S('Día B', [E('sentadilla', 5, 5, 180), E('press-militar', 5, 5, 180), E('peso-muerto', 1, 5, 240)]),
      ]),
    ],
  },
  {
    id: 'powerbuilding', name: 'Powerbuilding', disc: 'fuerza', level: 'Intermedio', days: 4, equip: ['barra', 'máquina', 'mancuernas'],
    desc: 'Un básico pesado por día y trabajo de hipertrofia después. Fuerza y músculo a la vez.',
    phases: [
      P('Bloque 1', 4, 'Pesado 3–5 reps + accesorios 8–12', [
        S('Sentadilla', [E('sentadilla', 5, '3-5', 240), E('prensa', 3, '8-12', 90), E('curl-femoral', 3, 12, 60), E('plancha', 3, '45s', 60)]),
        S('Banca', [E('press-banca', 5, '3-5', 240), E('press-inclinado', 3, '8-12', 90), E('jalon', 3, '10-12', 90), E('triceps-polea', 3, 12, 60)]),
        S('Peso muerto', [E('peso-muerto', 4, '2-4', 240), E('remo-barra', 3, '6-8', 120), E('hip-thrust', 3, '8-10', 90), E('curl', 3, 12, 60)]),
        S('Press militar', [E('press-militar', 5, '3-5', 180), E('dominadas', 4, '5-8', 120), E('elevaciones', 3, 15, 60), E('press-frances', 3, 10, 60)]),
      ]),
    ],
  },
];

export const progWeeks = p => p.phases.reduce((a, f) => a + f.weeks, 0);
// Dónde va el usuario dentro del programa tras `done` entrenos
export function progPosition(p, done) {
  const week = Math.floor(done / p.days);
  let acc = 0, phase = p.phases.at(-1), pi = p.phases.length - 1, startDone = 0;
  for (let i = 0; i < p.phases.length; i++) {
    if (week < acc + p.phases[i].weeks) { phase = p.phases[i]; pi = i; break; }
    acc += p.phases[i].weeks;
  }
  for (let i = 0; i < pi; i++) startDone += p.phases[i].weeks * p.days;
  const inPhase = Math.max(0, done - startDone);
  return { week: week + 1, total: progWeeks(p), phase, pi, session: phase.sessions[inPhase % phase.sessions.length], finished: week >= progWeeks(p) };
}
export function sessionMinutes(s) {
  return Math.max(15, Math.round(s.items.reduce((a, it) => a + it.sets * (45 + it.rest), 0) / 60 / 5) * 5);
}
