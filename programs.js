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
  // ---------- Ampliación ----------
  {
    id: 'colgantes', name: 'Halterofilia colgante', disc: 'halterofilia', level: 'Principiante', days: 2, equip: ['barra'],
    desc: 'Dos días con arrancada y cargada desde colgado, la forma más sencilla de aprender el segundo tirón y la recepción.',
    phases: [P('Segundo tirón', 4, 'Extensión explosiva y recepción rápida', [
      S('Arrancada colgante', [E('arrancada-colgante', 6, 2, 120, 'Graba cada serie'), E('sentadilla-overhead', 4, 3, 120), E('buenos-dias', 3, 8, 90)]),
      S('Cargada colgante', [E('cargada-colgante', 6, 2, 120), E('push-jerk', 4, 3, 120), E('sentadilla-frontal', 4, 5, 150)]),
    ])],
  },
  {
    id: 'fuerza-halterofilia', name: 'Fuerza para halterofilia', disc: 'halterofilia', level: 'Intermedio', days: 4, equip: ['barra'],
    desc: 'Bloque de fuerza específica: sentadillas, tirones y empujes para que la arrancada y el dos tiempos suban de peso.',
    phases: [P('Fuerza específica', 6, 'Tirones pesados y sentadilla frontal', [
      S('Sentadilla y tirón', [E('sentadilla', 5, 4, 180), E('tiron-arrancada', 4, 3, 150), E('buenos-dias', 3, 6, 120)]),
      S('Empuje', [E('push-press', 5, 3, 150), E('push-jerk', 4, 2, 150), E('dominadas', 4, '6-8', 120)]),
      S('Frontal y cargada', [E('sentadilla-frontal', 5, 3, 180), E('tiron-cargada', 4, 3, 150), E('peso-muerto', 3, 3, 180)]),
      S('Técnica ligera', [E('snatch-balance', 5, 2, 120), E('arrancada-colgante', 5, 2, 120), E('cargada-colgante', 5, 2, 120)]),
    ])],
  },
  {
    id: 'core-acero', name: 'Core de acero', disc: 'calistenia', level: 'Principiante', days: 3, equip: ['peso corporal', 'barra de dominadas'],
    desc: 'Abdomen y zona media con posiciones aguantadas y elevaciones de piernas. Base para el L-sit y el front lever.',
    phases: [
      P('Estabilidad', 2, 'Posiciones aguantadas', [S('Isométricos', [E('plancha', 3, '45s', 60), E('hollow', 3, '20s', 60), E('colgado', 3, '30s', 60), E('rodillas-pecho', 3, '8-12', 60)])]),
      P('Fuerza', 3, 'Elevaciones y L-sit', [S('Core fuerte', [E('elevacion-piernas', 4, '6-10', 90), E('l-sit', 4, '10s', 90), E('hollow', 3, '30s', 60), E('plancha', 2, '60s', 60)])]),
    ],
  },
  {
    id: 'pistol-squat', name: 'Pistol squat', disc: 'calistenia', level: 'Intermedio', days: 3, equip: ['peso corporal'],
    desc: 'Fuerza y movilidad de pierna para llegar a la sentadilla a una pierna sin apoyo.',
    phases: [
      P('Base', 2, 'Sentadilla profunda y unilateral', [S('Pierna', [E('sentadilla-aire', 4, '15-20', 60), E('zancada-inversa', 3, '10', 60), E('step-up', 3, '10', 60), E('sentadilla-isometrica', 2, '45s', 60)])]),
      P('Pistol', 4, 'Pistol asistida y completa', [S('Pistol', [E('pistol', 5, '3-5', 90, 'Con apoyo al principio'), E('zancada-inversa', 3, 12, 60), E('gemelos-pie', 3, 15, 45)])]),
    ],
  },
  {
    id: 'hspu', name: 'Flexiones en pino', disc: 'calistenia', level: 'Avanzado', days: 3, equip: ['peso corporal'],
    desc: 'De flexiones pike a flexiones en pino contra la pared con recorrido completo.',
    phases: [
      P('Pike', 3, 'Empuje vertical con pies elevados', [S('Pike', [E('pike-pushup', 5, '6-10', 90), E('pino', 4, '30s', 90, 'Contra la pared'), E('flexiones-declinadas', 3, '10', 90)])]),
      P('HSPU', 3, 'Negativas y reps completas', [S('HSPU', [E('flexiones-pino', 5, '2-5', 150), E('pino', 3, '40s', 90), E('fondos', 3, '8-12', 120)])]),
    ],
  },
  {
    id: 'calistenia-intermedia', name: 'Calistenia intermedia', disc: 'calistenia', level: 'Intermedio', days: 4, equip: ['peso corporal', 'barra de dominadas', 'paralelas'],
    desc: 'Empuje y tirón con más volumen y variantes difíciles: dominadas, fondos, diamante y core.',
    phases: [P('Volumen', 6, 'Más reps y variantes duras', [
      S('Tirón', [E('dominadas', 5, '6-10', 120), E('remo-australiano', 4, '12-15', 90), E('chin-up', 3, '8-10', 90), E('elevacion-piernas', 3, '8-12', 60)]),
      S('Empuje', [E('fondos', 5, '8-12', 120), E('flexiones-diamante', 4, '10-15', 90), E('pike-pushup', 3, '8-12', 90), E('l-sit', 3, '15s', 60)]),
      S('Pierna y core', [E('pistol', 4, '4-6', 90), E('zancada-inversa', 3, 12, 60), E('hollow', 3, '30s', 60), E('plancha', 3, '60s', 60)]),
    ])],
  },
  {
    id: 'gluteo-pierna', name: 'Glúteo y pierna', disc: 'hipertrofia', level: 'Principiante', days: 3, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Tres días centrados en glúteo y pierna con hip thrust, bisagras y trabajo unilateral.',
    phases: [P('Glúteo', 6, 'Tensión y rango completo', [
      S('Glúteo A', [E('hip-thrust', 4, '8-12', 120), E('pm-rumano', 3, '8-10', 120), E('bulgara', 3, 10, 90), E('hiperextension', 3, 15, 60)]),
      S('Pierna', [E('sentadilla-hack', 4, '8-12', 120), E('prensa', 3, 12, 90), E('curl-femoral-sentado', 3, 12, 60), E('gemelos-pie', 4, 15, 45)]),
      S('Glúteo B', [E('hip-thrust-maquina', 4, '10-12', 90), E('sentadilla-sumo', 3, 12, 90), E('zancada-inversa', 3, 10, 90), E('kettlebell-swing', 3, 15, 60)]),
    ])],
  },
  {
    id: 'brazos', name: 'Brazos XL', disc: 'hipertrofia', level: 'Intermedio', days: 2, equip: ['mancuernas', 'polea', 'barra'],
    desc: 'Dos sesiones extra de bíceps y tríceps para añadir a tu rutina.',
    phases: [P('Brazos', 6, 'Bombeo y rango completo', [
      S('Bíceps y tríceps A', [E('curl-barra', 4, '8-10', 90), E('press-cerrado', 4, '6-10', 120), E('curl-inclinado', 3, 12, 60), E('triceps-cuerda', 3, 12, 60), E('curl-martillo', 3, 12, 60)]),
      S('Bíceps y tríceps B', [E('curl-predicador', 4, 10, 90), E('triceps-overhead', 4, 10, 90), E('curl-concentrado', 3, 12, 60), E('patada-triceps', 3, 12, 60), E('curl-polea', 3, 15, 60)]),
    ])],
  },
  {
    id: 'maquinas', name: 'Cuerpo completo en máquinas', disc: 'hipertrofia', level: 'Principiante', days: 3, equip: ['máquina', 'polea'],
    desc: 'Ideal para empezar en el gimnasio: máquinas guiadas y poleas, fáciles de aprender y seguras.',
    phases: [P('Inicio', 6, 'Aprender el recorrido y progresar', [
      S('Día A', [E('prensa', 3, '10-12', 90), E('press-pecho-maquina', 3, '10-12', 90), E('jalon', 3, '10-12', 90), E('press-hombro-maquina', 3, 12, 60), E('curl-femoral', 3, 12, 60)]),
      S('Día B', [E('sentadilla-hack', 3, '10-12', 90), E('press-inclinado-maquina', 3, '10-12', 90), E('remo-maquina', 3, 12, 90), E('elevaciones-polea', 3, 15, 60), E('extension-cuadriceps', 3, 15, 60)]),
    ])],
  },
  {
    id: 'arnold-split', name: 'Arnold split', disc: 'hipertrofia', level: 'Avanzado', days: 6, equip: ['barra', 'mancuernas', 'máquina', 'polea'],
    desc: 'Pecho y espalda, hombros y brazos, y pierna, dos veces por semana. Volumen alto para avanzados.',
    phases: [P('Volumen alto', 6, 'Mucho volumen por grupo', [
      S('Pecho y espalda', [E('press-banca', 4, '6-10', 150), E('dominadas', 4, '8-10', 120), E('press-inclinado', 3, 10, 90), E('remo-t', 3, 10, 90), E('flexiones-declinadas', 2, 15, 60)]),
      S('Hombros y brazos', [E('press-militar', 4, '6-10', 150), E('elevaciones', 4, 15, 60), E('face-pull', 3, 15, 60), E('curl-barra', 3, 10, 60), E('press-frances', 3, 10, 60)]),
      S('Pierna', [E('sentadilla', 4, '6-10', 180), E('pm-rumano', 3, '8-10', 120), E('prensa', 3, 12, 90), E('curl-femoral', 3, 12, 60), E('gemelos-pie', 4, 15, 45)]),
    ])],
  },
  {
    id: 'fuerza-inicio', name: 'Iniciación a la fuerza 3×5', disc: 'fuerza', level: 'Principiante', days: 3, equip: ['barra'],
    desc: 'Tres series de cinco en los básicos, alternando dos sesiones. Para tus primeros meses con barra.',
    phases: [P('Lineal', 8, 'Sumar peso cada sesión con técnica limpia', [
      S('Día A', [E('sentadilla', 3, 5, 180), E('press-banca', 3, 5, 180), E('peso-muerto', 1, 5, 240)]),
      S('Día B', [E('sentadilla', 3, 5, 180), E('press-militar', 3, 5, 180), E('power-clean', 5, 3, 120)]),
    ])],
  },
  {
    id: '531', name: 'Fuerza 5/3/1', disc: 'fuerza', level: 'Intermedio', days: 4, equip: ['barra', 'barra de dominadas'],
    desc: 'Un básico por día con series de 5, 3 y 1 en ondas mensuales, más accesorios. Progreso lento y constante.',
    phases: [
      P('Semana 5s', 1, 'Series de 5 al 65–85%', [S('Press militar', [E('press-militar', 3, 5, 180), E('dominadas', 5, '5-10', 90), E('fondos', 5, 10, 90)]), S('Peso muerto', [E('peso-muerto', 3, 5, 240), E('buenos-dias', 3, 8, 90), E('elevacion-piernas', 3, 10, 60)]), S('Banca', [E('press-banca', 3, 5, 180), E('remo-pendlay', 5, 8, 90), E('flexiones-diamante', 3, 12, 60)]), S('Sentadilla', [E('sentadilla', 3, 5, 240), E('zancada-inversa', 3, 10, 90), E('hollow', 3, '30s', 60)])]),
      P('Semana 3s', 1, 'Series de 3 al 70–90%', [S('Press militar', [E('press-militar', 3, 3, 180), E('dominadas', 5, '5-10', 90), E('fondos', 5, 10, 90)]), S('Peso muerto', [E('peso-muerto', 3, 3, 240), E('buenos-dias', 3, 8, 90), E('elevacion-piernas', 3, 10, 60)]), S('Banca', [E('press-banca', 3, 3, 180), E('remo-pendlay', 5, 8, 90), E('flexiones-diamante', 3, 12, 60)]), S('Sentadilla', [E('sentadilla', 3, 3, 240), E('zancada-inversa', 3, 10, 90), E('hollow', 3, '30s', 60)])]),
      P('Semana 5/3/1', 1, 'Series de 5, 3 y 1 al 75–95%', [S('Press militar', [E('press-militar', 3, '1-5', 180), E('dominadas', 5, '5-10', 90)]), S('Peso muerto', [E('peso-muerto', 3, '1-5', 240), E('buenos-dias', 3, 8, 90)]), S('Banca', [E('press-banca', 3, '1-5', 180), E('remo-pendlay', 5, 8, 90)]), S('Sentadilla', [E('sentadilla', 3, '1-5', 240), E('zancada-inversa', 3, 10, 90)])]),
      P('Descarga', 1, 'Series ligeras al 40–60%', [S('Superior', [E('press-militar', 3, 5, 120), E('press-banca', 3, 5, 120)]), S('Inferior', [E('sentadilla', 3, 5, 120), E('peso-muerto', 3, 5, 120)])]),
    ],
  },
  {
    id: 'powerlifting-pico', name: 'Pico de powerlifting', disc: 'fuerza', level: 'Avanzado', days: 4, equip: ['barra'],
    desc: 'Preparación de 6 semanas para competir o probar tus máximos en sentadilla, banca y peso muerto.',
    phases: [
      P('Intensificación', 4, 'Series de 2–4 al 80–90%', [S('Sentadilla', [E('sentadilla', 5, '2-4', 240), E('sentadilla-pausa', 3, 3, 180)]), S('Banca', [E('press-banca', 5, '2-4', 240), E('press-cerrado', 3, 5, 150)]), S('Peso muerto', [E('peso-muerto', 4, '2-3', 300), E('remo-pendlay', 3, 6, 120)]), S('Banca ligera', [E('press-banca', 4, 5, 150), E('press-militar', 3, 5, 150), E('dominadas-lastradas', 3, 5, 120)])]),
      P('Pico', 2, 'Singles pesados y descarga', [S('Sentadilla', [E('sentadilla', 3, 1, 300)]), S('Banca', [E('press-banca', 3, 1, 300)]), S('Peso muerto', [E('peso-muerto', 2, 1, 300)])]),
    ],
  },
  {
    id: 'fuerza-casa', name: 'Fuerza en casa con mancuernas', disc: 'fuerza', level: 'Principiante', days: 3, equip: ['mancuernas'],
    desc: 'Fuerza básica sin gimnasio: mancuernas pesadas, unilateral y tempo lento.',
    phases: [P('Fuerza', 6, '5–8 reps con control', [
      S('Día A', [E('goblet', 4, '6-8', 120), E('press-banca-mancuernas', 4, '6-8', 120), E('remo', 4, '6-8', 90), E('plancha', 3, '45s', 60)]),
      S('Día B', [E('pm-rumano-mancuernas', 4, '6-8', 120), E('press-mancuernas', 4, '6-8', 120), E('bulgara', 3, 8, 90), E('kettlebell-swing', 3, 12, 60)]),
    ])],
  },
  // ---------- 5 días ----------
  {
    id: 'hipertrofia-inicio-5', name: 'Gimnasio 5 días para empezar', disc: 'hipertrofia', level: 'Principiante', days: 5, equip: ['máquina', 'mancuernas', 'polea'],
    desc: 'Cinco sesiones cortas con máquinas y mancuernas: torso, pierna, empuje, tirón y cuerpo completo. Ideal para coger el hábito sin pasarte de volumen.',
    phases: [
      P('Adaptación', 3, 'Técnica y peso cómodo, lejos del fallo', [
        S('Torso', [E('press-banca-mancuernas', 3, '10-12', 90), E('jalon', 3, '10-12', 90), E('elevaciones', 3, 15, 60), E('remo-maquina', 3, 12, 75)]),
        S('Pierna', [E('prensa', 3, '10-12', 120), E('curl-femoral', 3, 12, 60), E('extension-cuadriceps', 3, 15, 60), E('plancha', 3, '30s', 45)]),
        S('Empuje', [E('press-hombro-maquina', 3, '10-12', 90), E('press-inclinado', 3, '10-12', 90), E('triceps-polea', 3, 12, 60)]),
        S('Tirón', [E('remo-polea', 3, 12, 90), E('jalon', 3, '10-12', 90), E('face-pull', 3, 15, 60), E('curl-martillo', 3, 12, 60)]),
        S('Cuerpo completo', [E('prensa', 3, 12, 90), E('press-banca-mancuernas', 3, 12, 90), E('remo-maquina', 3, 12, 75), E('hip-thrust', 3, 12, 75)]),
      ]),
      P('Progresión', 5, 'Sube peso cuando completes todas las reps', [
        S('Torso', [E('press-banca-mancuernas', 4, '8-10', 90), E('jalon', 4, '8-10', 90), E('elevaciones', 3, 15, 60), E('remo-maquina', 3, 10, 75)]),
        S('Pierna', [E('prensa', 4, '8-10', 120), E('hip-thrust', 3, 10, 90), E('curl-femoral', 3, 12, 60), E('extension-cuadriceps', 3, 12, 60)]),
        S('Empuje', [E('press-hombro-maquina', 4, '8-10', 90), E('press-inclinado', 3, '8-10', 90), E('triceps-polea', 3, 12, 60)]),
        S('Tirón', [E('remo-polea', 4, 10, 90), E('jalon', 3, '8-10', 90), E('face-pull', 3, 15, 60), E('curl-barra', 3, 10, 60)]),
        S('Cuerpo completo', [E('prensa', 3, 10, 90), E('press-banca-mancuernas', 3, 10, 90), E('remo-maquina', 3, 10, 75), E('plancha', 3, '45s', 45)]),
      ]),
    ],
  },
  {
    id: 'calistenia-5', name: 'Calistenia 5 días', disc: 'calistenia', level: 'Intermedio', days: 5, equip: ['peso corporal', 'barra de dominadas', 'paralelas'],
    desc: 'Tirón, empuje, pierna, skills y core repartidos en cinco días para progresar rápido en calistenia.',
    phases: [P('Volumen', 6, 'Más reps y variantes duras', [
      S('Tirón', [E('dominadas', 5, '6-10', 120), E('remo-australiano', 4, '12-15', 90), E('chin-up', 3, '8-10', 90)]),
      S('Empuje', [E('fondos', 5, '8-12', 120), E('flexiones-diamante', 4, '10-15', 90), E('pike-pushup', 3, '8-12', 90)]),
      S('Pierna', [E('pistol', 4, '4-6', 90), E('zancada-inversa', 3, 12, 60), E('zancada', 3, 12, 60)]),
      S('Skills', [E('l-sit', 4, '15s', 60), E('negativas', 4, '4-6', 120), E('pike-pushup', 3, '6-10', 90)]),
      S('Core', [E('elevacion-piernas', 4, '8-12', 60), E('hollow', 3, '30s', 60), E('plancha', 3, '60s', 60)]),
    ])],
  },
  {
    id: 'guillem-5-2pierna', name: 'Rutina 5 días (2 días pierna)', disc: 'hipertrofia', level: 'Intermedio', days: 5, equip: ['máquina', 'mancuernas', 'barra', 'polea'],
    desc: 'De lunes a viernes: empujes, pierna, tracción, pierna y torso (pierna martes y jueves). Mucha máquina y polea para trabajar cerca del fallo con buena técnica, y un press de pecho al final de los días de pierna.',
    phases: [
      P('Hipertrofia', 8, 'Sube peso cuando hagas todas las reps válidas con nota 85 o más', [
        S('Lunes · Empujes', [E('press-banca-mancuernas', 3, '8-12', 90), E('press-mancuernas-sentado', 3, '8-12', 90), E('press-inclinado-maquina', 3, '8-12', 90), E('pec-deck', 3, '10-15', 60), E('triceps-polea', 3, '10-15', 60), E('elevaciones', 3, '12-15', 60)]),
        S('Martes · Pierna (cuádriceps)', [E('sentadilla-hack', 3, '8-12', 120), E('prensa', 3, '10-12', 120), E('zancada-mancuernas', 3, '10-12', 90), E('extension-cuadriceps', 3, '12-15', 60), E('aductores-maquina', 3, '12-15', 60), E('press-banca', 3, '8-10', 120)]),
        S('Miércoles · Tracción', [E('remo-t', 3, '8-12', 90), E('jalon', 3, '8-12', 90), E('remo-maquina', 3, '8-12', 75), E('pullover-polea', 3, '10-15', 60), E('curl-polea', 3, '10-12', 60), E('curl', 3, '10-12', 60)]),
        S('Jueves · Pierna (femoral y glúteo)', [E('pm-piernas-rigidas', 3, '8-10', 120), E('hip-thrust-maquina', 3, '10-12', 90), E('curl-femoral-sentado', 3, '10-12', 60), E('abductores-maquina', 3, '12-15', 60), E('gemelos-sentado', 3, '12-15', 60), E('press-inclinado-smith', 3, '8-10', 90)]),
        S('Viernes · Torso', [E('press-pecho-maquina', 3, '8-12', 90), E('jalon-maquina', 3, '8-12', 90), E('press-hombro-maquina', 3, '8-12', 90), E('remo-polea', 3, '10-12', 75), E('fondos-maquina', 3, '10-12', 75), E('curl', 3, '10-12', 60), E('press-banca', 3, '8-10', 120)]),
      ]),
    ],
  },
  {
    id: 'ppl-torso-pierna-5', name: 'Push / Pull / Legs + Torso / Pierna', disc: 'hipertrofia', level: 'Intermedio', days: 5, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Cinco días: empuje, tirón y pierna, y después torso y pierna. Cada músculo se entrena dos veces por semana con el fin de semana libre.',
    phases: [
      P('Volumen', 4, 'Reps altas y progresar en repeticiones', [
        S('Push', [E('press-banca', 4, '6-10', 150), E('press-militar', 3, '8-10', 120), E('press-inclinado', 3, '10-12', 90), E('elevaciones', 4, '12-15', 60), E('triceps-polea', 3, 12, 60)]),
        S('Pull', [E('dominadas', 4, '6-10', 120), E('remo-barra', 3, '8-10', 120), E('remo-polea', 3, 12, 90), E('face-pull', 3, 15, 60), E('curl-barra', 3, 10, 60)]),
        S('Legs', [E('sentadilla', 4, '6-10', 180), E('pm-rumano', 3, '8-10', 120), E('prensa', 3, 12, 90), E('curl-femoral', 3, 12, 60), E('gemelos-pie', 4, 15, 60)]),
        S('Torso', [E('press-banca-mancuernas', 3, '8-12', 90), E('jalon', 3, '10-12', 90), E('press-arnold', 3, '10-12', 90), E('remo-maquina', 3, 12, 75), E('curl-martillo', 3, 12, 60), E('triceps-cuerda', 3, 12, 60)]),
        S('Pierna', [E('sentadilla-hack', 4, '8-12', 120), E('hip-thrust', 3, 10, 90), E('bulgara', 3, 10, 90), E('extension-cuadriceps', 3, 15, 60), E('curl-femoral-sentado', 3, 12, 60), E('plancha', 3, '45s', 45)]),
      ]),
      P('Intensidad', 4, 'Más peso, menos reps', [
        S('Push pesado', [E('press-banca', 5, '4-6', 180), E('press-militar', 4, '5-8', 150), E('fondos', 3, '8-10', 90), E('elevaciones-polea', 3, 15, 60)]),
        S('Pull pesado', [E('dominadas-lastradas', 5, '4-6', 150), E('remo-pendlay', 4, '5-8', 150), E('jalon-estrecho', 3, 10, 90), E('curl-predicador', 3, 10, 60)]),
        S('Legs pesado', [E('sentadilla', 5, '4-6', 210), E('peso-muerto', 3, 5, 210), E('prensa', 3, 10, 120), E('gemelos-sentado', 4, 15, 60)]),
        S('Torso', [E('press-inclinado', 4, '6-8', 120), E('remo-t', 4, '8-10', 120), E('press-hombro-maquina', 3, 10, 90), E('curl-inclinado', 3, 10, 60), E('press-frances', 3, 10, 60)]),
        S('Pierna', [E('sentadilla-frontal', 4, '6-8', 150), E('pm-rumano', 4, '6-8', 150), E('zancada', 3, 10, 90), E('curl-femoral', 3, 10, 60), E('elevacion-piernas', 3, 12, 60)]),
      ]),
    ],
  },
  {
    id: 'torso-pierna-5', name: 'Tren superior / Tren inferior 5 días', disc: 'hipertrofia', level: 'Intermedio', days: 5, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Alterna tren superior e inferior cinco días a la semana: tres de torso y dos de pierna, y a la semana siguiente al revés.',
    phases: [
      P('Base', 3, 'Técnica y volumen moderado', [
        S('Tren superior A', [E('press-banca', 4, '6-8', 150), E('remo-barra', 4, '6-8', 150), E('press-mancuernas', 3, '8-10', 90), E('jalon', 3, '10-12', 90), E('curl', 3, 12, 60), E('triceps-polea', 3, 12, 60)]),
        S('Tren inferior A', [E('sentadilla', 4, '6-8', 180), E('pm-rumano', 3, '8-10', 120), E('prensa', 3, 12, 90), E('curl-femoral', 3, 12, 60), E('gemelos-pie', 4, 12, 60)]),
        S('Tren superior B', [E('press-inclinado', 4, '8-10', 120), E('dominadas', 4, '6-10', 120), E('press-arnold', 3, 10, 90), E('remo-polea', 3, 12, 90), E('elevaciones', 3, 15, 60), E('face-pull', 3, 15, 60)]),
        S('Tren inferior B', [E('peso-muerto', 3, '5', 210), E('sentadilla-hack', 3, '8-10', 120), E('hip-thrust', 3, 10, 90), E('extension-cuadriceps', 3, 15, 60), E('plancha-lateral', 3, '30s', 45)]),
        S('Tren superior C', [E('press-banca-mancuernas', 3, '10-12', 90), E('remo', 3, '10-12', 90), E('fondos', 3, '8-12', 90), E('jalon-estrecho', 3, 12, 75), E('curl-martillo', 3, 12, 60), E('triceps-cuerda', 3, 12, 60)]),
      ]),
      P('Progresión', 4, 'Sube peso cuando completes el rango alto', [
        S('Tren superior A', [E('press-banca', 5, '5-7', 180), E('remo-pendlay', 4, '6-8', 150), E('press-militar', 3, '6-8', 120), E('jalon', 3, 10, 90), E('curl-barra', 3, 10, 60), E('press-frances', 3, 10, 60)]),
        S('Tren inferior A', [E('sentadilla', 5, '5-7', 210), E('pm-rumano', 4, '6-8', 150), E('bulgara', 3, 10, 90), E('curl-femoral-sentado', 3, 12, 60), E('gemelos-sentado', 4, 15, 60)]),
        S('Tren superior B', [E('press-inclinado-maquina', 4, '8-10', 120), E('dominadas-lastradas', 4, '5-8', 150), E('press-hombro-maquina', 3, 10, 90), E('remo-t', 3, 10, 90), E('elevaciones-polea', 3, 15, 60)]),
        S('Tren inferior B', [E('peso-muerto', 4, '3-5', 240), E('sentadilla-frontal', 3, '6-8', 150), E('hip-thrust-maquina', 3, 12, 90), E('extension-cuadriceps', 3, 15, 60), E('elevacion-piernas', 3, 12, 60)]),
        S('Tren superior C', [E('press-cerrado', 4, '6-8', 120), E('remo-maquina', 4, '10-12', 90), E('press-mancuernas', 3, 12, 75), E('curl-inclinado', 3, 12, 60), E('triceps-overhead', 3, 12, 60)]),
      ]),
    ],
  },
  {
    id: 'split-5', name: 'Rutina dividida 5 días', disc: 'hipertrofia', level: 'Intermedio', days: 5, equip: ['máquina', 'barra', 'mancuernas'],
    desc: 'Un grupo muscular por día: pecho, espalda, pierna, hombro y brazos. Mucho volumen por músculo y sesiones enfocadas.',
    phases: [
      P('Volumen', 6, '8–12 reps con control', [
        S('Pecho', [E('press-banca', 4, '6-10', 150), E('press-inclinado', 4, '8-10', 120), E('press-pecho-maquina', 3, 12, 90), E('fondos', 3, '8-12', 90), E('plancha', 3, '45s', 45)]),
        S('Espalda', [E('dominadas', 4, '6-10', 120), E('remo-barra', 4, '8-10', 120), E('jalon', 3, 12, 90), E('remo-polea', 3, 12, 90), E('hiperextension', 3, 15, 60)]),
        S('Pierna', [E('sentadilla', 4, '6-10', 180), E('prensa', 4, 12, 120), E('pm-rumano', 3, 10, 120), E('extension-cuadriceps', 3, 15, 60), E('curl-femoral', 3, 12, 60), E('gemelos-pie', 4, 15, 60)]),
        S('Hombro', [E('press-militar', 4, '6-10', 150), E('press-arnold', 3, 10, 90), E('elevaciones', 4, '12-15', 60), E('elevaciones-polea', 3, 15, 60), E('face-pull', 3, 15, 60), E('elevacion-piernas', 3, 12, 60)]),
        S('Brazos', [E('curl-barra', 4, '8-10', 75), E('press-frances', 4, '8-10', 75), E('curl-inclinado', 3, 12, 60), E('triceps-cuerda', 3, 12, 60), E('curl-martillo', 3, 12, 60), E('patada-triceps', 3, 12, 60)]),
      ]),
    ],
  },
  {
    id: 'fuerza-hipertrofia-5', name: 'Fuerza + hipertrofia 5 días', disc: 'fuerza', level: 'Avanzado', days: 5, equip: ['barra', 'máquina', 'mancuernas'],
    desc: 'Dos días pesados de torso y pierna para la fuerza y tres días de empuje, tirón y pierna para el músculo.',
    phases: [
      P('Bloque', 6, 'Pesado 3–5 reps, volumen 8–12', [
        S('Torso pesado', [E('press-banca', 5, '3-5', 210), E('remo-pendlay', 5, '3-5', 180), E('press-militar', 3, '5', 150), E('dominadas-lastradas', 3, '5', 150)]),
        S('Pierna pesado', [E('sentadilla', 5, '3-5', 240), E('peso-muerto', 3, '3', 240), E('prensa', 3, 8, 120), E('plancha', 3, '60s', 60)]),
        S('Empuje volumen', [E('press-inclinado', 4, '8-12', 90), E('press-mancuernas', 3, 12, 75), E('elevaciones', 4, 15, 60), E('triceps-cuerda', 3, 12, 60)]),
        S('Tirón volumen', [E('jalon', 4, '8-12', 90), E('remo-polea', 3, 12, 75), E('face-pull', 3, 15, 60), E('curl-inclinado', 3, 12, 60)]),
        S('Pierna volumen', [E('sentadilla-hack', 4, '8-12', 120), E('pm-rumano', 3, 10, 120), E('extension-cuadriceps', 3, 15, 60), E('curl-femoral', 3, 12, 60), E('gemelos-pie', 4, 15, 60)]),
      ]),
    ],
  },
  // ---------- Core ----------
  {
    id: 'core-diario', name: 'Core 10 minutos, 5 días', disc: 'calistenia', level: 'Principiante', days: 5, equip: ['peso corporal'],
    desc: 'Diez minutos al día para un core fuerte: planchas, hollow y puente. Se puede añadir al final de cualquier entreno.',
    phases: [
      P('Activación', 2, 'Aguantar la posición perfecta', [
        S('Frontal', [E('plancha', 3, '30s', 30), E('hollow', 3, '20s', 30)]),
        S('Lateral', [E('plancha-lateral', 4, '20s', 30, 'Alterna lados'), E('puente-gluteo', 3, 15, 30)]),
        S('Antiextensión', [E('plancha-alta', 3, '30s', 30), E('hollow', 3, '20s', 30)]),
      ]),
      P('Resistencia', 4, 'Sumar segundos cada semana', [
        S('Frontal', [E('plancha', 3, '60s', 30), E('hollow', 3, '40s', 30), E('plancha-lateral', 2, '30s', 30)]),
        S('Lateral', [E('plancha-lateral', 4, '40s', 30, 'Alterna lados'), E('puente-gluteo', 3, 20, 30), E('plancha-alta', 2, '45s', 30)]),
        S('Mixto', [E('hollow', 4, '30s', 30), E('plancha', 3, '45s', 30), E('hiperextension', 3, 15, 30)]),
      ]),
    ],
  },
  {
    id: 'core-avanzado', name: 'Core avanzado: L-sit y elevaciones', disc: 'calistenia', level: 'Intermedio', days: 3, equip: ['barra de dominadas', 'paralelas'],
    desc: 'Abdominales colgado, L-sit y hollow largos. El core que necesitas para front lever y planche.',
    phases: [
      P('Compresión', 3, 'Levantar las piernas sin balanceo', [
        S('Colgado', [E('rodillas-pecho', 4, 12, 75), E('elevacion-piernas', 3, '6-8', 90), E('hollow', 3, '30s', 45)]),
        S('Isométrico', [E('l-sit', 5, '10s', 60), E('plancha-alta', 3, '45s', 45), E('plancha-lateral', 3, '40s', 45)]),
      ]),
      P('Fuerza', 3, 'Rango completo y más tiempo', [
        S('Colgado', [E('elevacion-piernas', 5, '8-12', 90), E('l-sit', 4, '15s', 60), E('hollow', 3, '45s', 45)]),
        S('Isométrico', [E('l-sit', 6, '20s', 60), E('plancha', 3, '90s', 60), E('plancha-lateral', 3, '60s', 45)]),
      ]),
    ],
  },
  {
    id: 'core-gimnasio', name: 'Abdomen y core en el gimnasio', disc: 'hipertrofia', level: 'Principiante', days: 3, equip: ['peso corporal', 'barra de dominadas', 'kettlebell'],
    desc: 'Bloque corto para añadir tras tu rutina: estabilidad, abdominales colgado y cadena posterior.',
    phases: [
      P('Estabilidad', 3, 'Postura y control', [
        S('Core A', [E('plancha', 3, '45s', 45), E('rodillas-pecho', 3, 12, 60), E('plancha-lateral', 2, '30s', 30)]),
        S('Core B', [E('hollow', 3, '30s', 45), E('hiperextension', 3, 15, 60), E('kettlebell-swing', 3, 15, 60)]),
        S('Core C', [E('plancha-alta', 3, '45s', 45), E('elevacion-piernas', 3, 10, 60), E('puente-gluteo', 3, 15, 45)]),
      ]),
      P('Fuerza', 3, 'Más carga y más tiempo', [
        S('Core A', [E('plancha', 3, '75s', 45), E('elevacion-piernas', 4, 12, 60), E('plancha-lateral', 3, '45s', 30)]),
        S('Core B', [E('hollow', 4, '40s', 45), E('hiperextension', 3, 20, 60), E('kb-goblet', 3, 12, 75)]),
        S('Core C', [E('l-sit', 4, '10s', 60), E('kettlebell-swing', 4, 20, 60), E('plancha-alta', 3, '60s', 45)]),
      ]),
    ],
  },
  // ---------- Kettlebell ----------
  {
    id: 'kb-base', name: 'Kettlebell desde cero', disc: 'kettlebell', level: 'Principiante', days: 3, equip: ['kettlebell'],
    desc: 'Aprende los básicos con una sola pesa: swing, goblet, cargada y press. Técnica primero, luego densidad.',
    phases: [
      P('Patrones', 2, 'Bisagra de cadera y rack limpio', [
        S('Bisagra', [E('kb-rumano', 3, 10, 75), E('kettlebell-swing', 5, 10, 60, 'Cadera explosiva, brazos relajados'), E('kb-goblet', 3, 10, 90), E('plancha', 3, '30s', 45)]),
        S('Rack y press', [E('kb-cargada', 4, '5/lado', 75), E('kb-press', 4, '6/lado', 90), E('kb-remo', 3, '10/lado', 60), E('kb-halo', 3, '8/lado', 45)]),
      ]),
      P('Densidad', 3, 'Más trabajo en menos tiempo', [
        S('Potencia', [E('kettlebell-swing', 8, 15, 45), E('kb-zancada', 3, '8/lado', 75), E('kb-push-press', 4, '6/lado', 75)]),
        S('Fuerza', [E('kb-goblet', 4, 12, 75), E('kb-press', 4, '8/lado', 75), E('kb-peso-muerto-sumo', 3, 12, 60), E('kb-paseo-granjero', 3, '40s', 60)]),
      ]),
    ],
  },
  {
    id: 'kb-potencia', name: 'Potencia con kettlebell', disc: 'kettlebell', level: 'Intermedio', days: 3, equip: ['kettlebell'],
    desc: 'Arrancadas, cargadas y doble rack para potencia y acondicionamiento. Sesiones cortas e intensas.',
    phases: [
      P('Balísticos', 3, 'Arrancada y cargada limpias', [
        S('Arrancada', [E('kb-arrancada', 6, '5/lado', 75), E('kb-sentadilla-rack', 4, 8, 90), E('kb-tiron-alto', 3, 10, 60)]),
        S('Cargada y press', [E('kb-cargada', 5, '5/lado', 75), E('kb-push-press', 5, '5/lado', 90), E('kb-bulgara', 3, '8/lado', 75), E('kb-turkish-getup', 3, '2/lado', 90)]),
      ]),
      P('Complejos', 3, 'Encadenar sin soltar la pesa', [
        S('Complejo A', [E('kettlebell-swing', 5, 20, 60), E('kb-arrancada', 5, '6/lado', 75), E('kb-sentadilla-overhead', 3, '5/lado', 90)]),
        S('Complejo B', [E('kb-cargada', 5, '6/lado', 60), E('kb-sentadilla-rack', 4, 10, 90), E('kb-remo-gorila', 4, '8/lado', 75), E('kb-molino', 3, '5/lado', 60)]),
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
