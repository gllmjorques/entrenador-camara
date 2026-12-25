// Demos 3D de máquinas, poleas y bancos: postura, material, ángulo de cámara y avisos de cada variante.
// Solo afecta al muñeco de la demo; la cámara sigue usando `fig` y las reglas de cada ejercicio (exercises.js).
// Al cambiar algo aquí, regenera las imágenes: node scripts/miniaturas.cjs id…
//
// Ejes: x hacia fuera, y hacia abajo, z hacia delante. Unidades: tronco 28, brazo 14, antebrazo 12,5, muslo y tibia 20.
// Inclinación del tronco en grados: 0 = vertical, + hacia delante, 90 = boca abajo, −90 = boca arriba.

const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const put = (p, v, l) => { const u = unit(v); return p.map((x, i) => x + u[i] * l); };
// piernas: [cadera, rodilla, tobillo] como [fuera, y, z]
const LEGS = {
  stand: [[4.6, 50, 0], [5.4, 70, 1], [5.4, 90, 0]],
  hinge: [[4.6, 52, -7], [5.6, 71, 1.5], [5.6, 90, 0]],
  deep: [[4.6, 54, -12], [5.8, 71.5, 1], [5.8, 90, 0]],
  seat: [[4.6, 61, 0], [6, 62, 19], [6, 81, 21]],
  wide: [[4.6, 61, 0], [11, 62, 17.5], [12, 81, 19]],
  kneel: [[4.6, 71, 0], [5, 90, 2], [5, 90, -17]],
  heels: [[4.6, 76, -9], [6, 90, 5], [6, 90, -14]],       // de rodillas, sentado hacia los talones
  prone: [[4.6, 60, 0], [4.8, 61, -20], [4.8, 62, -39]],
  flat: [[4.6, 60, 0], [5, 44, 13], [5, 60, 25]],          // boca arriba en el suelo, pies apoyados
  hook: [[4.6, 60, 0], [6, 55, 19], [6, 73, 26]],          // banco declinado, tobillos bajo el rodillo
  long: [[4.6, 60, 0], [5, 60, 20], [5, 61, 39]],
  up: [[4.6, 60, 0], [5, 41, 5], [5, 40, 25]],             // boca arriba, rodillas a 90°
};
// d = [brazo, antebrazo] (direcciones); con {L, R} cada lado lleva las suyas (x en dirección hacia fuera de ese lado)
const B = (legs, tilt, d) => {
  const [hp, kn, an] = Array.isArray(legs) ? legs : LEGS[legs], t = tilt * Math.PI / 180, s = [0, -Math.cos(t), Math.sin(t)], j = { h: [0, hp[1] + s[1] * 38, hp[2] + s[2] * 38] };
  for (const [k, g] of [['L', -1], ['R', 1]]) {
    const [du, df] = d[k] || d, m = v => [g * v[0], v[1], v[2]], sh = [7.2 * g, hp[1] + s[1] * 28, hp[2] + s[2] * 28], e = put(sh, m(du), 14);
    Object.assign(j, { ['s' + k]: sh, ['e' + k]: e, ['w' + k]: put(e, m(df || du), 12.5), ['h' + k]: m(hp), ['k' + k]: m(kn), ['a' + k]: m(an) });
  }
  return { j3: j };
};
// tumbado de lado: gira el cuerpo 90° sobre su eje largo (z)
const side = p => ({ j3: Object.fromEntries(Object.entries(p.j3).map(([k, [x, y, z]]) => [k, [60 - y, 60 - x, z]])) });
const mix = (p, o) => ({ j3: { ...p.j3, ...o } });

// cuerpo en línea recta desde los pies
const line = (t, y = 88) => { const a = t * Math.PI / 180, q = d => [4.6, y - d * Math.cos(a), d * Math.sin(a)]; return [q(40), q(20), q(0)]; };
const REST = [[.2, 1, .25], [-.05, .75, .8]], THIGH = [[.15, 1, .4], [0, .4, 1]], SIDE = [[.12, 1, 0], [.05, 1, .1]];
const one = (d, o = REST) => ({ R: d, L: o });
const UPR = d => [B('stand', 3, d[0]), B('stand', 3, d[1])];
const OHP = [[[.85, .5, .2], [-.05, -1, .05]], [[.3, -1, 0], [-.08, -1, 0]]];
const BP = [[[.22, -1, .06], [-.08, -1, 0]], [[.8, .5, .3], [-.02, -1, 0]]], FLY = [[[.15, -1, 0], [-.12, -1, 0]], [[1, .05, .1], [.85, -.55, 0]]];
const PULL = [[[.5, -1, .1], [.15, -1, .1]], [[.7, .8, .1], [.05, -.8, .45]]], NARROW = [[[.12, -1, .3], [-.12, -1, .15]], [[.2, 1, -.05], [-.18, -.5, 1]]];
const ROW = [[[.12, .35, 1], [-.05, .1, 1]], [[.25, .75, -.65], [-.08, .05, 1]]], WROW = [[[.35, .2, 1], [.05, .05, 1]], [[1, .3, -.55], [-.15, -.02, 1]]];
const HANG = [[.08, 1, 0], [0, 1, 0]], CURL = [[[.12, 1, .02], [.08, 1, .12]], [[.12, 1, .08], [-.02, -.75, .75]]];
const REAR = [HANG, [[1, .12, 0], [1, -.02, 0]]];
const OVH = [[[.15, -1, .1], [-.1, .45, -1]], [[.15, -1, .1], [-.1, -1, .05]]];
const LAT = [[[.12, 1, .05], [.02, 1, .1]], [[1, 0, .15], [1, .02, .15]]], FRONT = [[[.1, 1, .1], [.02, 1, .1]], [[.12, -.03, 1], [.02, -.03, 1]]];
const GRIP = [[.3, 1, .1], [-.05, 1, .3]];
const HEAD = [[.45, .75, .55], [-.35, -1, -.05]], ARMS = [[.12, .1, 1], [-.1, .1, 1]];

const two = (legs, t, d) => [B(legs, t, d[0]), B(legs, t, d[1])];
const Q = (...c) => Object.fromEntries(c.map((x, i) => [i + 1, x]).filter(x => x[1]));

// p: posturas de inicio y fin; ang: cámara (0 de frente, 90 perfil, 180 de espaldas); like: avisos y error típico de otra figura; q: avisos propios.
// Material (kit): seat, back, chest, board (1 = tabla detrás de la espalda, −1 = delante del pecho), roller, tower, cab [fuera, alto, delante] en metros,
// cab2 = una polea por lado, rope, hd = asas, lev [x, y, z] = brazos de la máquina, smith, grip, hipY = altura de la cadera si no tocan los pies…
export const RIGS = {
  jalon: { p: two('seat', -7, PULL), ang: 148, like: 'pulldown', kit: { seat: 1, roller: 1, tower: 1, cab: [0, 2.12, .3], top: 2.2 } },
  jalonCerrado: { p: two('seat', -9, NARROW), ang: 140, like: 'pulldown', kit: { seat: 1, roller: 1, tower: 1, cab: [0, 2.12, .3], top: 2.2 } },
  jalonUna: { p: two('seat', -7, [one(NARROW[0], THIGH), one(NARROW[1], THIGH)]), ang: 148, like: 'pulldown', kit: { seat: 1, roller: 1, tower: 1, cab: [.12, 2.12, .3], hand: 'R', top: 2.2 } },
  jalonMaquina: { p: two('seat', -5, PULL), ang: 148, like: 'pulldown', kit: { seat: 1, roller: 1, hd: 1, lev: [.3, 2.05, .75], post: .8, top: 2.2 } },
  jalonRodillas: { p: two('kneel', 4, NARROW), ang: 140, like: 'pulldown', kit: { tower: 1, cab: [0, 2, .5] } },
  jalonRodillasUna: { p: two('kneel', 4, [one(NARROW[0], SIDE), one(NARROW[1], SIDE)]), ang: 140, like: 'pulldown', kit: { tower: 1, cab: [.12, 2, .5], hand: 'R' } },
  // pullover en polea alta: cadera atrás, tronco muy inclinado y brazos casi rectos; de delante de la cabeza a los muslos
  pullover: { p: [B('deep', 58, [[.14, -.42, 1], [-.05, -.6, 1]]), B('hinge', 38, [[.16, 1, -.12], [.02, 1, .02]])], ang: 118, kit: { tower: 1, cab: [0, 2.1, 1.05], rope: 1, top: 1.9 },
    q: Q(['e', 'Codos fijos, casi rectos'], ['w', 'Cuerda hasta los muslos'], ['s', 'Estira el dorsal, sin perder la inclinación']) },
  pulloverBarra: { p: [B('hinge', 32, [[.2, -.5, 1], [0, -.6, 1]]), B('hinge', 24, [[.18, 1, 0], [.02, 1, .08]])], ang: 118, kit: { tower: 1, cab: [0, 2.1, 1], top: 1.9 },
    q: Q(['e', 'Codos fijos, casi rectos'], ['w', 'Barra hasta los muslos'], ['s', 'Estira el dorsal al subir']) },
  pulloverBanco: { p: [B('wide', -90, [[.12, -.25, -1], [-.15, -.35, -1]]), B('wide', -90, [[.12, -1, 0], [-.2, -1, 0]])], ang: 60, kit: { flat: 1, gw: .16 },
    q: Q(['e', 'Codos fijos, algo doblados'], ['w', 'Hasta encima del pecho'], ['s', 'Baja por detrás de la cabeza']) },

  remoMaquina: { p: two('seat', 4, ROW), ang: 118, like: 'cablerow', kit: { seat: 1, chest: 1, hd: 1, lev: [.26, .35, .85], post: .85 } },
  remoAltoMaquina: { p: two('seat', 4, [[[.25, -.6, 1], [.02, -.5, 1]], ROW[1]]), ang: 118, like: 'cablerow', kit: { seat: 1, chest: 1, hd: 1, lev: [.3, 1.85, .7], post: .75 } },
  remoAbierto: { p: two([[4.6, 61, 0], [5, 58, 19.5], [5, 66, 38]], 0, WROW), ang: 125, like: 'cablerow', kit: { seat: 1, foot: 1, tower: 1, cab: [0, .75, 1.35] } },
  remoPolea: { p: two([[4.6, 61, 0], [5, 58, 19.5], [5, 66, 38]], 0, ROW), ang: 118, like: 'cablerow', kit: { seat: 1, foot: 1, tower: 1, cab: [0, .6, 1.35] } },
  remoCuello: { p: two([[4.6, 61, 0], [5, 58, 19.5], [5, 66, 38]], 0, [WROW[0], [[1, -.1, -.35], [-.35, -.3, 1]]]), ang: 125, like: 'facepull', kit: { seat: 1, foot: 1, tower: 1, cab: [0, 1.1, 1.35], rope: 1 } },
  remoUnaSentado: { p: two([[4.6, 61, 0], [5, 58, 19.5], [5, 66, 38]], 0, [one(ROW[0], THIGH), one(ROW[1], THIGH)]), ang: 118, like: 'cablerow', kit: { seat: 1, foot: 1, tower: 1, cab: [.15, .6, 1.35], hand: 'R' } },
  remoUnaPie: { p: two('hinge', 28, [one([[.05, .75, 1], [0, .5, 1]], THIGH), one(ROW[1], THIGH)]), ang: 115, like: 'row', kit: { tower: 1, cab: [.15, .15, 1.25], hand: 'R' } },
  remoT: { p: two('hinge', 50, [[[-.12, 1, .05], [-.25, 1, .05]], [[.38, .62, -.72], [-.5, .9, .45]]]), ang: 98, like: 'row', kit: { tbar: 1 } },
  remoPecho: { p: two([[4.6, 56, -4], [6, 73, -13], [6, 90, -20]], 48, [HANG, [[.55, .1, -.8], [-.05, 1, .1]]]), ang: 60, like: 'row', kit: { board: -1 }, bad: 0 },
  remoTumbado: { p: two('prone', 86, [HANG, [[.75, -.1, -.35], [-.05, 1, .05]]]), ang: 55, like: 'row', kit: { board: -1, hipY: .92 }, bad: 0 },
  remoBanco: { p: two('hinge', 74, [one(HANG, [[.05, 1, .15], [0, 1, .1]]), one([[.3, -.15, -1], [0, 1, .05]], [[.05, 1, .15], [0, 1, .1]])]), ang: -55, like: 'row', kit: { hand: 'R', prop: 'L' } },
  remoSmith: { p: two('hinge', 48, [HANG, [[.6, .25, -.8], [-.05, 1, .1]]]), ang: 55, like: 'row', kit: { smith: 1, gw: .28 } },

  hombroSentado: { p: two('seat', -6, OHP), ang: 35, like: 'press', q: Q(['s', 'Espalda pegada al respaldo'], ['w', 'Arriba, sin chocar las pesas'], ['e', 'Baja hasta la altura de las orejas']), kit: { seat: 1, back: 1, gw: .32 } },
  hombroSuelo: { p: two([[4.6, 60, 0], [8, 59, 19.5], [9, 60, 39]], 0, OHP), ang: 35, like: 'press', q: Q(['s', 'Pecho alto, tronco quieto'], ['w', 'Bloquea arriba'], ['e', 'Baja controlado']), kit: { hipY: .13 } },
  hombroMaquina: { p: two('seat', -6, OHP), ang: 42, like: 'press', q: Q(['s', 'Espalda pegada al respaldo'], ['w', 'Empuja sin bloquear de golpe'], ['e', 'Baja hasta la altura de las orejas']), kit: { seat: 1, back: 1, hd: 1, lev: [.34, 1.1, -.45], post: -.5 } },
  hombroSmith: { p: two('seat', -4, OHP), ang: 38, like: 'press', q: Q(['s', 'Espalda pegada al respaldo'], ['w', 'Bloquea sin encoger los hombros'], ['e', 'Baja hasta la barbilla']), kit: { seat: 1, back: 1, smith: 1, gw: .34 } },
  hombroPolea: { p: UPR(OHP), ang: 28, like: 'press', q: Q(['hip', 'Glúteo y abdomen apretados'], ['w', 'Estira arriba'], ['e', 'Baja controlado']), kit: { cab2: [.5, .15, .15], hd: 1 } },
  fondosMaquina: { p: two('seat', 4, [[[.35, .45, -.85], [0, .75, .75]], [[.28, 1, .02], [-.05, 1, .12]]]), ang: 50, like: 'dip', q: Q(['s', 'Hombros abajo, pecho fuera'], ['e', 'Estira sin bloquear de golpe'], ['e', 'Vuelve hasta 90°']), kit: { seat: 1, back: 1, hd: 1, lev: [.32, .5, -.5], post: -.55 } },
  hipMaquina: { fig: 'thrust', ang: 62, kit: { hipPad: 1 } },
  hipSmith: { fig: 'thrust', ang: 55, kit: { smith: 1, gw: .3 } },

  pressInclinado: { p: two('wide', -48, BP), ang: 50, like: 'bench', kit: { seat: 1, board: 1, gw: .38 } },
  pressInclinadoSmith: { p: two('wide', -48, BP), ang: 50, like: 'bench', kit: { seat: 1, board: 1, smith: 1, gw: .38 } },
  pressInclinadoPolea: { p: two('wide', -45, BP), ang: 45, like: 'bench', kit: { seat: 1, board: 1, cab2: [.85, .15, -.2], hd: 1 } },
  pressInclinadoMaquina: { p: two('seat', -24, [[[.2, -.55, 1], [-.1, -.6, 1]], [[.75, .3, -.45], [0, -.55, 1]]]), ang: 55, like: 'seatpress', kit: { seat: 1, back: 1, hd: 1, lev: [.36, .35, -.35], post: -.6 } },
  pressPalanca: { p: two('seat', -5, [[[.2, .1, 1], [-.12, 0, 1]], [[.7, .35, -.6], [.05, -.05, 1]]]), ang: 55, like: 'seatpress', kit: { seat: 1, back: 1, hd: 1, lev: [.42, .5, -.4], post: -.6 } },
  pressDeclinadoMaquina: { p: two('seat', -8, [[[.2, .6, 1], [-.1, .55, 1]], [[.7, .3, -.6], [.05, .4, 1]]]), ang: 55, like: 'seatpress', kit: { seat: 1, back: 1, hd: 1, lev: [.42, .5, -.4], post: -.6 } },
  pressDeclinado: { p: two('hook', -108, BP), ang: 50, like: 'bench', kit: { board: 1, hook: 1, hipY: .62, gw: .38 } },
  pressDeclinadoSmith: { p: two('hook', -108, BP), ang: 50, like: 'bench', kit: { board: 1, hook: 1, hipY: .62, smith: 1, gw: .38 } },
  pressSmith: { p: two('wide', -90, BP), ang: 50, like: 'bench', kit: { flat: 1, smith: 1, gw: .38 } },
  pressCerradoSmith: { p: two('wide', -90, [BP[0], [[.3, .6, .85], [-.02, -1, 0]]]), ang: 50, like: 'bench', q: Q(['w', 'Baja controlado al pecho'], ['e', 'Codos pegados al cuerpo'], ['w', 'Empuja en línea recta']), kit: { flat: 1, smith: 1, gw: .2 } },
  escapular: { p: two('wide', -48, [BP[0], BP[0]]).map((q, i) => i ? { j3: Object.fromEntries(Object.entries(q.j3).map(([k, [x, y, z]]) => [k, /^[sew]/.test(k) ? [x, y - 2.5, z] : [x, y, z]])) } : q), ang: 50, like: 'bench', q: Q(['w', 'Brazos rectos todo el tiempo'], ['s', 'Lleva los hombros hacia arriba'], ['s', 'Vuelve sin doblar los codos']), kit: { seat: 1, board: 1, gw: .38 }, bad: 0 },
  aperturasUna: { p: two('wide', -90, [one(FLY[0]), one(FLY[1])]), ang: 35, like: 'fly', kit: { flat: 1, hand: 'R' } },
  aperturasPolea: { p: two('wide', -90, FLY), ang: 35, like: 'fly', kit: { flat: 1, cab2: [1.25, .2, -.45], hd: 1 } },
  aperturasInclinado: { p: two('wide', -48, FLY), ang: 35, like: 'fly', kit: { seat: 1, board: 1 } },
  aperturasInclinadoPolea: { p: two('wide', -48, FLY), ang: 35, like: 'fly', kit: { seat: 1, board: 1, cab2: [1.25, .2, -.3], hd: 1 } },
  aperturasDeclinado: { p: two('hook', -108, FLY), ang: 40, like: 'fly', kit: { board: 1, hook: 1, hipY: .62 } },
  cruceUna: { p: UPR([one([[.1, .35, 1], [-.75, .1, 1]], SIDE), one([[1, .2, -.05], [1, .05, .2]], SIDE)]), ang: 25, like: 'fly', kit: { tower: 'side', cab: [1.15, 1.3, 0], hand: 'R' } },
  cruzHierro: { p: UPR([[[.22, 1, .15], [0, 1, .1]], [[1, -.15, 0], [1, -.15, 0]]]), ang: 15, like: 'flyhi', kit: { cab2: [1.15, 2.1, 0], hd: 1 } },
  pallof: { p: UPR([[[.2, .9, .4], [-.75, -.1, .8]], [[-.12, .12, 1], [-.35, .05, 1]]]), ang: 30, q: Q(['hip', 'Cadera y hombros de frente'], ['w', 'Aguanta sin que te gire'], ['w', 'Vuelve al pecho despacio']), kit: { tower: 'side', cab: [1.2, 1.2, .2] } },
  pallofGiro: { p: UPR([{ R: [[.5, .12, 1], [.4, .05, 1]], L: [[-.75, .12, 1], [-.85, .05, .9]] }, { R: [[-.75, .12, 1], [-.85, .05, .9]], L: [[.5, .12, 1], [.4, .05, 1]] }]), ang: 25, q: Q(['w', 'Brazos rectos al frente'], ['s', 'Gira el tronco, no los brazos'], ['hip', 'Cadera de frente']), kit: { tower: 'side', cab: [1.2, 1.2, .2] } },

  // brazos
  curlSentado: { p: two('seat', -4, CURL), ang: 38, like: 'curl', kit: { seat: 1, back: 1, sup: 1 } },
  curlInclinado: { p: two('wide', -38, CURL), ang: 55, like: 'curl', kit: { seat: 1, board: 1, sup: 1 } },
  martilloInclinado: { p: two('wide', -38, CURL), ang: 55, like: 'curl', kit: { seat: 1, board: 1, neu: 1 } },
  pronoInclinado: { p: two('wide', -38, CURL), ang: 55, like: 'curl', kit: { seat: 1, board: 1 } },
  internoInclinado: { p: two('wide', -38, [[[.3, 1, 0], [.35, 1, .1]], [[.3, 1, .05], [.7, -.7, .5]]]), ang: 35, like: 'curl', kit: { seat: 1, board: 1, sup: 1 } },
  concentrado: { p: two('wide', 42, [{ R: [[.05, 1, .12], [0, 1, .05]], L: [[.45, 1, .35], [0, .6, .3]] }, { R: [[.05, 1, .12], [-.35, -.75, .55]], L: [[.45, 1, .35], [0, .6, .3]] }]), ang: 30, like: 'curl', q: Q(['e', 'Codo apoyado en el muslo'], ['w', 'Aprieta arriba'], ['w', 'Baja lento hasta estirar']), kit: { seat: 1, hand: 'R', sup: 1 } },
  concentradoPie: { p: two('hinge', 62, [one([[.02, 1, .05], [0, 1, 0]], [[.2, 1, -.3], [0, .8, -.2]]), one([[.02, 1, .05], [-.3, -.6, .75]], [[.2, 1, -.3], [0, .8, -.2]])]), ang: 45, like: 'curl', kit: { hand: 'R', sup: 1 } },
  predicador: { p: two('seat', 12, [[[.02, .8, .8], [0, .75, .8]], [[.02, .8, .8], [-.02, -1, .2]]]), ang: 62, like: 'curl', q: Q(['e', 'Brazos pegados al apoyo'], ['w', 'Aprieta arriba'], ['w', 'Baja sin llegar a rebotar']), kit: { seat: 1, scott: 1, sup: 1, gw: .17 } },
  predicadorProno: { p: two('seat', 12, [[[.02, .8, .8], [0, .75, .8]], [[.02, .8, .8], [-.02, -1, .2]]]), ang: 62, like: 'curl', q: Q(['e', 'Brazos pegados al apoyo'], ['w', 'Nudillos hacia arriba'], ['w', 'Baja lento']), kit: { seat: 1, scott: 1, gw: .17 } },
  predicadorNeutro: { p: two('seat', 12, [[[.02, .8, .8], [0, .75, .8]], [[.02, .8, .8], [-.02, -1, .2]]]), ang: 62, like: 'curl', q: Q(['e', 'Brazos pegados al apoyo'], ['w', 'Pulgares hacia arriba'], ['w', 'Baja lento']), kit: { seat: 1, scott: 1, neu: 1 } },
  predicadorUna: { p: two('seat', 12, [one([[.02, .8, .8], [0, .75, .8]], THIGH), one([[.02, .8, .8], [-.02, -1, .2]], THIGH)]), ang: 62, like: 'curl', q: Q(['e', 'Brazo pegado al apoyo'], ['w', 'Aprieta arriba'], ['w', 'Baja lento']), kit: { seat: 1, scott: 1, hand: 'R', sup: 1 } },
  predicadorPolea: { p: two('seat', 12, [[[.02, .8, .8], [0, .75, .8]], [[.02, .8, .8], [-.02, -1, .2]]]), ang: 62, like: 'curl', q: Q(['e', 'Brazos pegados al apoyo'], ['w', 'Aprieta arriba'], ['w', 'Baja lento']), kit: { seat: 1, scott: 1, tower: 1, cab: [0, .2, 1.4], sup: 1 } },
  predicadorMaquina: { p: two('seat', 10, [[[.02, .7, .85], [0, .65, .85]], [[.02, .7, .85], [-.02, -1, .15]]]), ang: 62, like: 'curl', q: Q(['e', 'Brazos pegados al apoyo'], ['w', 'Aprieta arriba'], ['w', 'Baja lento']), kit: { seat: 1, scott: 1, hd: 1, sup: 1, lev: 'elbow' } },
  arana: { p: two([[4.6, 56, -4], [6, 73, -13], [6, 90, -20]], 48, [HANG, [[.05, 1, .05], [-.02, -.45, .9]]]), ang: 62, like: 'curl', q: Q(['e', 'Codos quietos, apuntando al suelo'], ['w', 'Aprieta arriba'], ['w', 'Baja lento']), kit: { board: -1, sup: 1, gw: .17 } },
  curlPoleaUna: { p: UPR([one(CURL[0], SIDE), one(CURL[1], SIDE)]), ang: 40, like: 'curl', kit: { tower: 1, cab: [.15, .15, .9], hand: 'R', sup: 1 } },
  curlCuerda: { p: UPR(CURL), ang: 40, like: 'curl', kit: { tower: 1, cab: [0, .15, .85], rope: 1, neu: 1 } },
  curlPolea: { p: UPR(CURL), ang: 40, like: 'curl', kit: { tower: 1, cab: [0, .15, .85], sup: 1 } },
  curlPoleaProno: { p: UPR(CURL), ang: 40, like: 'curl', kit: { tower: 1, cab: [0, .15, .85] } },
  bayesiano: { p: UPR([one([[.12, 1, -.45], [.05, 1, -.35]], SIDE), one([[.12, 1, -.4], [-.02, -.55, .8]], SIDE)]), ang: 62, like: 'curl', q: Q(['e', 'Codo por detrás del cuerpo, fijo'], ['w', 'Aprieta arriba'], ['w', 'Baja hasta estirar el bíceps']), kit: { tower: 1, cab: [.2, .15, -1], hand: 'R', sup: 1 } },
  curlPoleaAlta: { p: UPR([[[1, -.02, .05], [1, -.05, .1]], [[1, -.02, .05], [-.75, -.7, .1]]]), ang: 15, like: 'curl', q: Q(['e', 'Codos altos y quietos'], ['w', 'Manos hacia las orejas'], ['w', 'Estira controlado']), kit: { cab2: [1.2, 1.6, .05], hd: 1, sup: 1 } },
  curlPoleaAltaUna: { p: UPR([one([[1, -.02, .05], [1, -.05, .1]], SIDE), one([[1, -.02, .05], [-.75, -.7, .1]], SIDE)]), ang: 20, like: 'curl', q: Q(['e', 'Codo alto y quieto'], ['w', 'Mano hacia la oreja'], ['w', 'Estira controlado']), kit: { tower: 'side', cab: [1.2, 1.6, .05], hand: 'R', sup: 1 } },
  curlTumbado: { p: two('flat', -90, [[[.15, .02, 1], [.05, -.05, 1]], [[.15, .02, 1], [-.05, -1, -.35]]]), ang: 65, like: 'curl', kit: { hipY: .13, tower: 1, cab: [0, .2, 1.5], sup: 1 } },
  muneca: { p: two('seat', 34, [[[.02, 1, .15], [0, .28, 1]], [[.02, 1, .15], [0, .02, 1]]]), ang: 60, q: Q(['e', 'Antebrazos apoyados en los muslos'], ['w', 'Mueve solo la muñeca'], ['w', 'Baja controlado']), kit: { seat: 1, sup: 1, gw: .15 } },
  munecaProno: { p: two('seat', 34, [[[.02, 1, .15], [0, .28, 1]], [[.02, 1, .15], [0, .02, 1]]]), ang: 60, q: Q(['e', 'Antebrazos apoyados en los muslos'], ['w', 'Mueve solo la muñeca'], ['w', 'Baja controlado']), kit: { seat: 1, gw: .15 } },
  tricepsUna: { p: UPR([one([[.1, 1, .08], [0, -.35, 1]], SIDE), one([[.1, 1, .02], [0, 1, .1]], SIDE)]), ang: 45, like: 'pushdown', kit: { tower: 1, cab: [.12, 2.1, .5], hand: 'R' } },
  tricepsCuerda: { p: UPR([[[.1, 1, .08], [-.2, -.35, 1]], [[.1, 1, .02], [.12, 1, .1]]]), ang: 45, like: 'pushdown', kit: { tower: 1, cab: [0, 2.1, .5], rope: 1, neu: 1 } },
  tricepsBarra: { p: UPR([[[.1, 1, .08], [-.08, -.35, 1]], [[.1, 1, .02], [-.05, 1, .12]]]), ang: 45, like: 'pushdown', kit: { tower: 1, cab: [0, 2.1, .5] } },
  tricepsMaquina: { p: two('seat', 3, [[[.05, .75, .75], [0, -.7, .7]], [[.05, .75, .75], [0, .8, .7]]]), ang: 60, like: 'pushdown', q: Q(['e', 'Codos apoyados y quietos'], ['w', 'Extiende del todo'], ['w', 'Vuelve controlado']), kit: { seat: 1, back: 1, scott: 1, hd: 1, lev: 'elbow' } },
  tricepsInclinado: { p: two('wide', -42, [[[.12, -1, .15], [-.05, -1, .1]], [[.12, .55, 1], [0, .6, 1]]]), ang: 60, like: 'pulldown', q: Q(['e', 'Brazos casi rectos'], ['w', 'Baja hasta los muslos'], ['w', 'Sube controlado']), kit: { seat: 1, board: 1, tower: 1, cab: [0, 2.1, -.75], top: 1.9 }, bad: 0 },
  overheadPolea: { p: two('hinge', 28, [[[.12, -.75, .8], [-.08, -.35, -1]], [[.12, -.75, .8], [-.05, -.55, 1]]]), ang: 65, like: 'frenchpress', q: Q(['e', 'Codos fijos junto a la cabeza'], ['w', 'Estira al frente del todo'], ['w', 'Vuelve hasta estirar el tríceps']), kit: { tower: 1, cab: [0, 1.75, -.95], rope: 1, neu: 1 } },
  overheadRodillas: { p: two('kneel', 30, [[[.12, -.75, .8], [-.08, -.35, -1]], [[.12, -.75, .8], [-.05, -.55, 1]]]), ang: 65, like: 'frenchpress', q: Q(['e', 'Codos fijos junto a la cabeza'], ['w', 'Estira al frente del todo'], ['w', 'Vuelve controlado']), kit: { tower: 1, cab: [0, 1.5, -1], rope: 1, neu: 1 } },
  overheadSentado: { p: two('seat', -3, OVH), ang: 55, like: 'frenchpress', q: Q(['e', 'Codos fijos hacia el techo'], ['w', 'Extiende del todo'], ['w', 'Baja por detrás de la cabeza']), kit: { seat: 1, back: 1, gw: .12 } },
  francesPolea: { p: two('wide', -90, [[[.1, -1, -.15], [-.05, .15, -1]], [[.1, -1, -.15], [-.05, -1, -.1]]]), ang: 60, like: 'frenchpress', kit: { flat: 1, tower: 1, cab: [0, .2, -1.55] } },
  francesInclinado: { p: two('wide', -48, [[[.1, -1, -.1], [-.05, .15, -1]], [[.1, -1, -.1], [-.05, -1, 0]]]), ang: 60, like: 'frenchpress', kit: { seat: 1, board: 1, gw: .12 } },
  francesDeclinado: { p: two('hook', -108, [[[.1, -1, -.2], [-.05, .1, -1]], [[.1, -1, -.2], [-.05, -1, -.05]]]), ang: 60, like: 'frenchpress', kit: { board: 1, hook: 1, hipY: .62, gw: .12 } },
  patadaSentado: { p: two('seat', 68, [[[.12, -.3, -1], [0, 1, .1]], [[.12, -.3, -1], [0, -.25, -1]]]), ang: 65, q: Q(['e', 'Codos altos y quietos'], ['w', 'Extiende del todo'], ['w', 'Vuelve controlado']), kit: { seat: 1 } },

  // hombro
  lateralSentado: { p: two('seat', 0, LAT), ang: 20, like: 'raise', kit: { seat: 1 } },
  lateralPolea: { p: UPR([one([[.02, 1, .2], [-.35, 1, .15]], SIDE), one(LAT[1], SIDE)]), ang: 15, like: 'raise', kit: { tower: 'side', cab: [-.95, .15, .2], hand: 'R' } },
  lateralInclinado: { p: two('long', -90, [one([[-.05, 1, .5], [-.05, 1, .5]], [[.1, 0, 1], [0, 0, 1]]), one([[1, 0, .35], [1, 0, .35]], [[.1, 0, 1], [0, 0, 1]])]).map(side), ang: -50, q: Q(['e', 'Codo casi recto'], ['w', 'Sube hasta la vertical'], ['w', 'Baja controlado']), kit: { sideBench: 1, hipY: .62, hand: 'R' } },
  frontalInclinado: { p: two('wide', -42, [[[.1, 1, .05], [0, 1, .1]], [[.12, -.7, 1], [0, -.7, 1]]]), ang: 60, like: 'frontraise', kit: { seat: 1, board: 1 } },
  frontalPolea: { p: UPR(FRONT), ang: 55, like: 'frontraise', kit: { tower: 1, cab: [0, .15, -.6] } },
  posteriorSentado: { p: two('seat', 70, REAR), ang: 30, like: 'revfly', kit: { seat: 1 } },
  posteriorTumbado: { p: two('prone', 84, REAR), ang: 35, like: 'revfly', kit: { board: -1, hipY: .92 } },
  posteriorApoyado: { p: two('deep', 76, REAR), ang: 35, like: 'revfly', kit: { headRest: 1 } },
  posteriorPie: { p: two('deep', 72, REAR), ang: 30, like: 'revfly' },
  posteriorPoleaBaja: { p: two('deep', 72, [[[-.25, 1, 0], [-.3, 1, 0]], REAR[1]]), ang: 30, like: 'revfly', kit: { cab2: [-.95, .15, .35], hd: 1 } },
  posteriorLateral: { p: two('long', -90, [one([[.05, -1, .1], [.05, -1, .1]], [[.1, 0, 1], [0, 0, 1]]), one([[1, 0, 0], [1, 0, 0]], [[.1, 0, 1], [0, 0, 1]])]).map(side), ang: -50, like: 'revfly', kit: { sideBench: 1, hipY: .62, hand: 'R' } },
  mentonBarra: { p: UPR([[[.15, 1, .12], [-.1, 1, .12]], [[1, -.25, .25], [-.8, .35, .3]]]), ang: 22, like: 'raise', q: Q(['e', 'Codos por encima de las manos'], ['e', 'Hasta la altura del hombro'], ['w', 'Baja controlado']), kit: { gw: .16 } },
  mentonSmith: { p: UPR([[[.15, 1, .12], [-.1, 1, .12]], [[1, -.25, .25], [-.8, .35, .3]]]), ang: 28, like: 'raise', q: Q(['e', 'Codos por encima de las manos'], ['e', 'Hasta la altura del hombro'], ['w', 'Baja controlado']), kit: { gw: .16, smith: 1 } },
  mentonPolea: { p: UPR([[[.15, 1, .12], [-.1, 1, .12]], [[1, -.25, .25], [-.8, .35, .3]]]), ang: 28, like: 'raise', q: Q(['e', 'Codos por encima de las manos'], ['e', 'Hasta la altura del hombro'], ['w', 'Baja controlado']), kit: { tower: 1, cab: [0, .15, .55] } },
  encogPolea: { fig: 'shrug', ang: 30, kit: { tower: 1, cab: [0, .15, .55] } },
  encogMaquina: { fig: 'shrug', ang: 40, kit: { hd: 1, lev: [.3, .6, -.7], post: -.7 } },
  rotInterna: { p: UPR([one([[.12, 1, 0], [1, .02, .35]], SIDE), one([[.12, 1, 0], [-.8, .02, .7]], SIDE)]), ang: 20, q: Q(['e', 'Codo pegado al costado, a 90°'], ['w', 'Gira hacia el abdomen'], ['w', 'Vuelve despacio']), kit: { tower: 'side', cab: [1.2, 1.12, .15], hand: 'R' } },
  rotExterna: { p: UPR([one([[.12, 1, 0], [-.8, .02, .7]], SIDE), one([[.12, 1, 0], [1, .02, .35]], SIDE)]), ang: 20, q: Q(['e', 'Codo pegado al costado, a 90°'], ['w', 'Gira hacia fuera'], ['w', 'Vuelve despacio']), kit: { tower: 'side', cab: [-1.1, 1.12, .3], hand: 'R' } },

  // pierna
  extension: { p: [15, 38.5].map((z, i) => B([[4.6, 61, 0], [6, 62, 19], [6, i ? 58 : 81.5, z]], -10, GRIP)), ang: 62, like: 'legext', kit: { seat: 1, back: 1, shin: 1, hipY: .66 } },
  extensionUna: { p: [15, 38.5].map((z, i) => mix(B([[4.6, 61, 0], [6, 62, 19], [6, 81.5, 15]], -10, GRIP), { aR: [6, i ? 58 : 81.5, z] })), ang: 62, like: 'legext', kit: { seat: 1, back: 1, shin: 'R', hipY: .66 } },
  curlFemoralSentado: { p: [38, 9].map((z, i) => B([[4.6, 61, 0], [6, 62, 19], [6, i ? 79 : 66, z]], -10, GRIP)), ang: 62, like: 'legcurl', q: Q(['a', 'Lleva los talones bajo el asiento'], ['k', 'Muslos sujetos por el rodillo'], ['a', 'Vuelve despacio hasta estirar']), kit: { seat: 1, back: 1, roller: 1, shin: -1, hipY: .66 } },
  gemeloPie: { fig: 'calf', ang: 55, kit: { shPads: 1, rails: 1 }, arms: [[.55, .75, .5], [-.15, -1, .25]] },
  gemeloSmith: { fig: 'calf', ang: 45, kit: { smith: 1, grip: 'back' } },
  gemeloPrensa: { p: [B([[4.6, 74, -10], [5, 60, 4], [5, 45, 17.3]], -50, [[.35, 1, .5], [0, .5, .9]]), B([[4.6, 74, -10], [5, 60, 4.2], [5, 43.5, 19.4]], -50, [[.35, 1, .5], [0, .5, .9]])], ang: 65, like: 'calf', q: Q(['a', 'Empuja con la punta'], ['a', 'Pausa al estirar'], ['a', 'Vuelve hasta notar el gemelo']), kit: { seat: 1, back: 1, plat: 1, hipY: .45 } },
  gemeloSentadoPeso: { fig: 'seatcalf', ang: 60, kit: { seat: 1, gw: .16 } },
  sentadillaSmith: { fig: 'squat', ang: 38, kit: { smith: 1, grip: 'back' } },
  sentadillaBanco: { fig: 'squat', ang: 45, kit: { box: 1 } },
  bulgara: { p: [B('stand', 6, SIDE), B([[4.6, 64, -3], [5.4, 72, 15], [5.4, 90, 13]], 14, SIDE)].map((q, i) => mix(q, i ? { hL: [-4.6, 64, -3], kL: [-5.4, 72, 15], aL: [-5.4, 90, 13], hR: [4.6, 65, -4], kR: [5, 84, -11], aR: [5, 71, -29] } : { kL: [-5.4, 70, 7], aL: [-5.4, 90, 13], kR: [5, 69, -9], aR: [5, 71, -29] })), ang: 60, like: 'lunge', kit: { footBench: 1 } },
  bulgaraSmith: { p: null, of: 'bulgara', ang: 55, like: 'lunge', kit: { footBench: 1, smith: 1, grip: 'back' } },
  rumanoSmith: { fig: 'rdl', ang: 50, kit: { smith: 1 } },
  // hiperextensión: apoyo a la altura de la cadera y tobillos sujetos; baja y sube hasta quedar en línea
  hiper: { p: [B([[4.6, 56, 0], [5, 70, -14], [5, 84, -28]], 45, [[.35, .7, .75], [-.9, -.35, .1]]), B([[4.6, 56, 0], [5, 70, -14], [5, 84, -28]], 118, [[.35, -.1, 1], [-.9, .3, -.1]])], ang: 68, like: 'rdl', q: Q(['s', 'Baja con la espalda recta'], ['hip', 'Apoyo justo por debajo de la cadera'], ['hip', 'Sube hasta la línea, sin pasarte']), kit: { hyper: 1, hipY: .95 }, bad: 0 },
  hiperSuelo: { p: two('prone', 90, [[[.7, 0, 1], [-.5, 0, .9]], [[.7, 0, 1], [-.5, 0, .9]]]).map((q, i) => i ? B([[4.6, 60, 0], [4.8, 57, -20], [4.8, 52, -39]], 72, [[.7, -.2, 1], [-.5, -.3, .9]]) : q), ang: 60, q: Q(['s', 'Despega el pecho del suelo'], ['hip', 'Aprieta el glúteo'], ['s', 'Baja controlado']), kit: { hipY: .13 } },
  hiperInversa: { p: [B([[4.6, 60, 0], [5, 79, -5], [5, 98, -8]], 88, [[.3, 1, .4], [-.1, .3, 1]]), B([[4.6, 60, 0], [5, 59, -20], [5, 58, -40]], 88, [[.3, 1, .4], [-.1, .3, 1]])], ang: 65, q: Q(['hip', 'Cadera en el borde del banco'], ['a', 'Piernas en línea con el tronco'], ['a', 'Baja sin balanceo']), kit: { board: -1, hipY: 1 } },
  buenosDiasSentado: { p: [B('wide', 2, [[.8, .8, -.4], [-.2, -1, .1]]), B('wide', 52, [[.8, .5, -.8], [-.2, -.6, .8]])], ang: 55, like: 'rdl', q: Q(['s', 'Espalda recta al bajar'], ['hip', 'Dobla solo la cadera'], ['s', 'Sube sin redondear']), kit: { seat: 1, grip: 'back' }, bad: 0 },
  inclinacionLateral: { p: UPR([one(SIDE, HEAD), one(SIDE, HEAD)]).map((q, i) => ({ j3: Object.fromEntries(Object.entries(q.j3).map(([k, [x, y, z]]) => { const a = (i ? .42 : -.12) * Math.max(0, Math.min(1, (50 - y) / 12)); return /^[ka]/.test(k) ? [k, [x, y, z]] : [k, [x * Math.cos(a) + (50 - y) * Math.sin(a), 50 - (50 - y) * Math.cos(a) + x * Math.sin(a), z]]; })) })), ang: 12, q: Q(['s', 'Inclínate solo de lado'], ['hip', 'Cadera quieta'], ['s', 'Vuelve controlado']), kit: { tower: 'side', cab: [1, 2.1, 0], hand: 'R' } },
  pullThrough: { p: [B('stand', 0, [[.05, 1, .12], [-.25, 1, .1]]), B('deep', 68, [[0, 1, -.35], [-.2, .75, -.8]])], ang: 65, like: 'rdl', kit: { tower: 1, cab: [0, .2, -1.2], rope: 1 } },
  muertoPolea: { fig: 'deadlift', ang: 60, kit: { tower: 1, cab: [0, .06, .28], top: 1.85 } },
  muertoPalanca: { fig: 'deadlift', ang: 60, kit: { hd: 1, lev: [.42, .25, -1], top: 1.85 } },
  aductorPolea: { p: UPR([SIDE, SIDE]).map((q, i) => mix(q, i ? { kR: [1, 70, 5], aR: [-2.5, 88, 8] } : { kR: [11, 69, 1], aR: [17, 88, 1] })), ang: 15, q: Q(['a', 'Cruza por delante'], ['hip', 'Cadera quieta'], ['a', 'Vuelve controlado']), kit: { tower: 'side', cab: [1.1, .15, .05], ankle: 1 } },
  dominadaAsistida: { p: [B([[4.6, 52, 0], [5, 71, 5], [5, 74, -14]], 0, PULL[0]), B([[4.6, 52, 0], [5, 71, 5], [5, 74, -14]], -4, [PULL[1][0], [.05, -1, .1]])], ang: 145, like: 'pullup', q: Q(['e', 'Codos hacia las costillas'], ['h', 'Barbilla por encima de las manos'], ['w', 'Baja hasta estirar los brazos']), kit: { hbar: 1, kneePad: 1 } },
  fondosBanco: { p: [B([[4.6, 60, 0], [5, 68, 18.5], [5, 80, 34]], 0, [[.18, 1, -.2], [0, 1, -.05]]), B([[4.6, 73, 1], [5, 68, 20], [5, 80, 35]], 4, [[.15, .2, -1], [0, 1, .1]])], ang: 55, like: 'dip', kit: { handBench: 1 } },

  flexionInclinada: { p: [B(line(50), 50, [[.25, 1, 0], [0, 1, 0]]), B(line(63), 63, [[.6, -.25, -.75], [-.1, 1, .12]])], ang: 58, like: 'pushup', kit: { handBench: 1 } },
  flexionDeclinada: { p: [B(line(84, 70), 84, [[.25, 1, .03], [0, 1, .03]]), B(line(96, 70), 96, [[.6, -.25, -.75], [-.1, 1, .12]])], ang: 58, like: 'pushup', kit: { footBench: 1 } },

  // tronco
  crunchMaquina: { p: [B('seat', -6, HEAD), B('seat', 42, [[.4, 1, .1], [-.3, -.75, .65]])], ang: 55, q: Q(['s', 'Costillas hacia la cadera'], ['s', 'Suelta el aire abajo'], ['s', 'Vuelve despacio']), kit: { seat: 1, back: 'fixed', hd: 1, lev: [.3, 1.5, -.35], post: -.4 } },
  crunchPolea: { p: [B('heels', 22, HEAD), B('heels', 92, [[.4, .8, .1], [-.3, -.35, .9]])], ang: 62, q: Q(['s', 'Enrolla la espalda, no la cadera'], ['e', 'Codos hacia los muslos'], ['s', 'Sube despacio']), kit: { tower: 1, cab: [0, 2, .75], rope: 1, top: 2 } },
  crunchPie: { p: [B('stand', 4, HEAD), B('hinge', 52, [[.4, .9, .1], [-.3, -.6, .75]])], ang: 62, q: Q(['s', 'Enrolla la espalda'], ['hip', 'Cadera quieta'], ['s', 'Sube despacio']), kit: { tower: 1, cab: [0, 2.1, -.45], rope: 1 } },
  crunchSentado: { p: [B('seat', -6, HEAD), B('seat', 46, [[.4, .9, .1], [-.3, -.6, .75]])], ang: 60, q: Q(['s', 'Costillas hacia la cadera'], ['s', 'Suelta el aire abajo'], ['s', 'Vuelve despacio']), kit: { seat: 1, tower: 1, cab: [0, 1.95, -.6], rope: 1, top: 1.9 } },
  crunchSuelo: { p: [B('flat', -88, [[.9, .1, -.4], [-.75, -.15, -.65]]), B('flat', -58, [[.9, -.3, -.2], [-.75, -.3, -.6]])], ang: 62, q: Q(['s', 'Despega los hombros del suelo'], ['hip', 'Lumbar pegada al suelo'], ['s', 'Baja despacio']), kit: { hipY: .13 } },
  crunchDeclinado: { p: [B('hook', -108, [[.9, .1, -.4], [-.75, -.15, -.65]]), B('hook', -62, [[.9, -.3, -.2], [-.75, -.3, -.6]])], ang: 62, q: Q(['s', 'Enrolla desde las costillas'], ['s', 'Suelta el aire arriba'], ['s', 'Baja despacio']), kit: { board: 'decline', hook: 1, hipY: .62 } },
  inversoSuelo: { p: [B('up', -90, [[.35, .12, 1], [0, .05, 1]]), B([[4.6, 57, -1], [5, 39, -10], [5, 25, 4]], -99, [[.35, .1, 1], [0, .1, 1]])], ang: 62, q: Q(['hip', 'Despega la cadera del suelo'], ['k', 'Rodillas hacia el pecho'], ['hip', 'Baja sin balanceo']), kit: { hipY: .13 } },
  inversoBanco: { p: [B([[4.6, 60, 0], [5, 59, 20], [5, 60, 39]], -90, [[.25, -.1, -1], [-.15, .3, -1]]), B([[4.6, 58, 0], [5, 39, 3], [5, 20, 6]], -92, [[.25, -.1, -1], [-.15, .3, -1]])], ang: 62, q: Q(['a', 'Sube las piernas juntas'], ['hip', 'Lumbar pegada al banco'], ['a', 'Baja sin tocar']), kit: { flat: 1, hipY: .6 } },
  inversoDeclinado: { p: [B([[4.6, 60, 0], [5, 65, 19], [5, 70, 38]], -68, [[.2, -1, -.6], [-.1, -.7, -1]]), B([[4.6, 57, -1], [5, 38, 3], [5, 34, 22]], -70, [[.2, -1, -.6], [-.1, -.7, -1]])], ang: 62, q: Q(['k', 'Rodillas hacia el pecho'], ['hip', 'Despega la cadera'], ['a', 'Baja despacio']), kit: { board: 1, hipY: .6 } },
  inversoPolea: { p: [B([[4.6, 60, 0], [5, 50, 17], [5, 60, 34]], -90, [[.35, .12, 1], [0, .05, 1]]), B([[4.6, 57, -1], [5, 39, -8], [5, 38, 12]], -96, [[.35, .1, 1], [0, .1, 1]])], ang: 62, q: Q(['k', 'Rodillas hacia el pecho'], ['hip', 'Despega la cadera'], ['a', 'Baja despacio']), kit: { hipY: .13, tower: 1, cab: [0, .2, 1.5], ankle: 1 } },
  recogimiento: { p: [B([[4.6, 60, 0], [5, 62, 20], [5, 66, 39]], -48, [[.3, 1, -.25], [0, 1, .1]]), B([[4.6, 60, 0], [5, 42, 9], [5, 55, 24]], -22, [[.3, 1, -.5], [0, 1, -.1]])], ang: 62, q: Q(['k', 'Rodillas y pecho se juntan'], ['hip', 'Equilibrio sobre la cadera'], ['a', 'Estira sin apoyar los pies']), kit: { flatSeat: 1, hipY: .6 } },
  recogimientoSuelo: { of: 'recogimiento', ang: 62, q: Q(['k', 'Rodillas y pecho se juntan'], ['hip', 'Equilibrio sobre la cadera'], ['a', 'Estira sin apoyar los pies']), kit: { hipY: .13 } },
  dragon: { p: [B([[4.6, 60, 0], [5, 60, 20], [5, 60, 40]], -90, [[.25, -.3, -1], [-.15, .4, -1]]), B([[4.6, 42, 5], [5, 25, 15], [5, 9, 26]], -146, [[.25, -.3, -1], [-.15, .4, -1]])], ang: 65, q: Q(['hip', 'Cuerpo recto de hombros a pies'], ['s', 'Apoya solo los hombros'], ['a', 'Baja muy despacio']), kit: { flatBody: 1, hipY: .6, top: 1.6 } },
  lenador: { p: UPR([{ R: [[.55, -.9, .5], [.45, -.9, .5]], L: [[-.75, -.6, .8], [-.8, -.7, .6]] }, { R: [[-.45, .9, .7], [-.6, .9, .4]], L: [[.45, 1, .3], [.2, 1, .3]] }]), ang: 20, q: Q(['w', 'De arriba a la cadera contraria'], ['s', 'Gira el tronco, brazos casi rectos'], ['w', 'Vuelve despacio']), kit: { tower: 'side', cab: [1.05, 2.1, .1] } },
  lenadorSube: { p: UPR([{ R: [[.45, 1, .3], [.2, 1, .3]], L: [[-.45, .9, .7], [-.6, .9, .4]] }, { R: [[-.75, -.6, .8], [-.8, -.7, .6]], L: [[.55, -.9, .5], [.45, -.9, .5]] }]), ang: 20, q: Q(['w', 'De la cadera al hombro contrario'], ['s', 'Gira el tronco, brazos casi rectos'], ['w', 'Vuelve despacio']), kit: { tower: 'side', cab: [1.05, .15, .1] } },
  giroSentado: { p: [35, -35].map(d => spin(B('wide', 2, [[.8, .8, -.4], [-.2, -1, .1]]), d)), ang: 25, q: Q(['s', 'Gira desde las costillas'], ['hip', 'Cadera quieta en el banco'], ['s', 'Sin tirones']), kit: { seat: 1, grip: 'back' } },
};
for (const r of Object.values(RIGS)) if (r.of) r.p = RIGS[r.of].p;

// giro del cuerpo sobre su eje vertical (las rodillas y los pies no se mueven)
function spin(p, deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { j3: Object.fromEntries(Object.entries(p.j3).map(([k, [x, y, z]]) => [k, /^[ka]./.test(k) ? [x, y, z] : [x * c + z * s, y, z * c - x * s]])) }; }

const map = (rig, ids) => ids.split(' ').map(i => [i, rig]);
export const DEMO_OF = Object.fromEntries([
  map('jalon', 'jalon jalon-rango-completo jalon-abierto'), map('jalonCerrado', 'jalon-estrecho jalon-neutro jalon-supino jalon-agarre-cerrado jalon-supino-polea'), map('jalonUna', 'jalon-una-mano'), map('jalonMaquina', 'jalon-maquina'),
  map('jalonRodillas', 'remo-polea-alta-rodillas'), map('jalonRodillasUna', 'remo-polea-alta-una-mano'), map('pullover', 'pullover-polea pulldown-cuerda-brazos-rectos'), map('pulloverBarra', 'pulldown-brazos-rectos'), map('pulloverBanco', 'pullover-barra pullover-mancuerna frontal-pullover pullover-brazos-rectos'),
  map('remoMaquina', 'remo-maquina remo-iso-maquina'), map('remoAltoMaquina', 'remo-alto-maquina'), map('remoPolea', 'remo-polea'), map('remoAbierto', 'remo-polea-abierto remo-polea-elevado remo-banco-barra-recta'), map('remoCuello', 'remo-polea-cuello remo-posterior-cuerda'), map('remoUnaSentado', 'remo-polea-una-mano remo-polea-una-mano-sentado'), map('remoUnaPie', 'remo-escopeta'),
  map('remoPecho', 'remo-t-apoyado remo-inclinado-pecho remo-banco-inclinado'), map('remoTumbado', 'remo-t-tumbado remo-barra-tumbado'), map('remoBanco', 'remo-mancuerna-banco'), map('remoT', 'remo-t'), map('extension', 'extension-cuadriceps'), map('extensionUna', 'extension-una-pierna'), map('curlFemoralSentado', 'curl-femoral-sentado'), map('remoSmith', 'remo-smith'),
  map('hombroSentado', 'press-mancuernas-sentado press-arnold-sentado press-militar-sentado'), map('hombroSuelo', 'kb-press-sentado'), map('hombroMaquina', 'press-hombro-maquina'), map('hombroSmith', 'press-hombro-smith'), map('hombroPolea', 'press-hombro-polea press-hombro-polea-alterno'),
  map('fondosMaquina', 'fondos-maquina'), map('hipMaquina', 'hip-thrust-maquina'), map('hipSmith', 'elevacion-cadera-smith'),
  map('pressInclinado', 'press-inclinado press-inclinado-neutro press-inclinado-palmas press-inclinado-mancuernas'), map('escapular', 'elevacion-escapular-inclinado'), map('pressInclinadoSmith', 'press-inclinado-smith'), map('pressInclinadoPolea', 'press-inclinado-polea-sentado'), map('pressInclinadoMaquina', 'press-inclinado-maquina'),
  map('pressPalanca', 'press-pecho-maquina press-pecho-palanca press-banca-maquina'), map('pressDeclinadoMaquina', 'press-declinado-maquina'), map('pressDeclinado', 'press-declinado press-declinado-mancuernas press-declinado-abierto'), map('pressDeclinadoSmith', 'press-declinado-smith'), map('pressSmith', 'press-banca-smith'), map('pressCerradoSmith', 'press-cerrado-smith'),
  map('aperturasUna', 'apertura-una-mano'), map('aperturasPolea', 'aperturas-polea-banco'), map('aperturasInclinado', 'aperturas-inclinado'), map('aperturasInclinadoPolea', 'aperturas-inclinado-polea'), map('aperturasDeclinado', 'aperturas-declinado'), map('cruceUna', 'cruce-polea-una-mano'), map('cruzHierro', 'cruz-de-hierro-polea'), map('pallof', 'pallof'), map('pallofGiro', 'pallof-rotacion giro-ruso-polea judo-flip-polea'),
  map('curlSentado', 'curl-sentado'), map('curlInclinado', 'curl-inclinado curl-inclinado-alterno'), map('martilloInclinado', 'curl-martillo-inclinado'), map('pronoInclinado', 'curl-prono-inclinado'), map('internoInclinado', 'curl-inclinado-interno'), map('concentrado', 'curl-concentrado'), map('concentradoPie', 'curl-concentrado-pie'),
  map('predicador', 'curl-predicador predicador-dos-mancuernas predicador-zottman'), map('predicadorProno', 'predicador-inverso'), map('predicadorNeutro', 'predicador-martillo'), map('predicadorUna', 'predicador-mancuerna predicador-una-mano'), map('predicadorPolea', 'predicador-polea'), map('predicadorMaquina', 'predicador-maquina curl-maquina'), map('arana', 'curl-arana curl-barra-banco-inclinado'),
  map('curlPoleaUna', 'curl-polea-una-mano'), map('curlCuerda', 'curl-cuerda-polea curl-martillo-polea'), map('curlPolea', 'curl-polea'), map('curlPoleaProno', 'curl-inverso-polea'), map('bayesiano', 'curl-bayesiano'), map('curlPoleaAlta', 'curl-polea-alta'), map('curlPoleaAltaUna', 'curl-polea-overhead'), map('curlTumbado', 'curl-polea-tumbado'), map('muneca', 'curl-muneca-supino curl-muneca-polea'), map('munecaProno', 'curl-muneca-prono'),
  map('tricepsUna', 'triceps-polea-una-mano'), map('tricepsCuerda', 'triceps-cuerda triceps-polea'), map('tricepsBarra', 'triceps-barra-v triceps-polea-invertido'), map('tricepsMaquina', 'triceps-maquina'), map('tricepsInclinado', 'pushdown-inclinado'), map('overheadPolea', 'triceps-overhead-cuerda'), map('overheadRodillas', 'triceps-polea-rodillas'), map('overheadSentado', 'triceps-overhead-sentado'), map('francesPolea', 'press-frances-polea triceps-polea-baja'), map('francesInclinado', 'frances-inclinado'), map('francesDeclinado', 'frances-declinado-ez declinado-cerrado-frances'), map('patadaSentado', 'patada-triceps-sentado'),
  map('lateralSentado', 'elevaciones-sentado'), map('lateralPolea', 'elevaciones-polea elevacion-lateral-polea-baja'), map('lateralInclinado', 'elevacion-lateral-inclinado'), map('frontalInclinado', 'frontal-inclinado'), map('frontalPolea', 'elevacion-frontal-polea-baja'), map('posteriorSentado', 'pajaro-sentado'), map('posteriorTumbado', 'pajaro-tumbado'), map('posteriorPie', 'pajaro pajaro-rotacion'), map('posteriorApoyado', 'pajaro-cabeza-apoyada'), map('posteriorPoleaBaja', 'pajaro-polea-baja elevaciones-polea-sentado'), map('posteriorLateral', 'pajaro-tumbado-lateral'),
  map('mentonBarra', 'remo-menton-barra remo-menton-mancuernas'), map('mentonSmith', 'remo-menton-smith'), map('mentonPolea', 'remo-menton-polea'), map('encogPolea', 'encogimientos-polea'), map('encogMaquina', 'encogimientos-maquina'), map('rotInterna', 'rotacion-interna-polea'), map('rotExterna', 'rotacion-externa-polea'),
  map('gemeloPie', 'gemelos-pie'), map('gemeloSmith', 'gemelos-smith'), map('gemeloPrensa', 'gemelos-prensa gemelos-prensa-horizontal'), map('gemeloSentadoPeso', 'gemelos-sentado-barra gemelo-sentado-una-pierna'), map('sentadillaSmith', 'sentadilla-smith'), map('sentadillaBanco', 'sentadilla-a-banco sentadilla-cajon frontal-a-banco sentadilla-silla'), map('bulgara', 'bulgara'), map('bulgaraSmith', 'bulgara-smith'), map('rumanoSmith', 'rumano-smith'),
  map('hiper', 'hiperextension'), map('hiperSuelo', 'hiperextension-sin-banco'), map('hiperInversa', 'hiperextension-inversa'), map('buenosDiasSentado', 'buenos-dias-sentado'), map('inclinacionLateral', 'inclinacion-polea-alta'), map('pullThrough', 'pull-through'), map('muertoPolea', 'peso-muerto-polea'), map('muertoPalanca', 'peso-muerto-palanca'), map('aductorPolea', 'aductor-polea'), map('flexionInclinada', 'flexiones-inclinadas'), map('flexionDeclinada', 'flexiones-declinadas'), map('dominadaAsistida', 'dominadas-asistidas'), map('fondosBanco', 'fondos-banco'),
  map('crunchMaquina', 'crunch-maquina'), map('crunchPolea', 'crunch-polea crunch-cuerda'), map('crunchPie', 'crunch-cuerda-pie'), map('crunchSentado', 'crunch-sentado-polea'), map('crunchSuelo', 'crunch crunch-cruzado crunch-oblicuo crunch-lastrado abd-tres-cuartos abdominal-janda abdominal-completo codo-rodilla toque-talones abdominal-rana'), map('crunchDeclinado', 'crunch-declinado crunch-oblicuo-declinado'), map('inversoSuelo', 'crunch-inverso bottoms-up-abdominal elevacion-cadera-rodillas capullo crunch-recogido'), map('inversoBanco', 'elevacion-piernas-banco'), map('inversoDeclinado', 'crunch-inverso-declinado'), map('inversoPolea', 'crunch-inverso-polea'), map('recogimiento', 'recogimiento-banco'), map('recogimientoSuelo', 'recogimiento-sentado navaja'), map('dragon', 'dragon-flag'), map('lenador', 'lenador'), map('lenadorSube', 'lenador-bajo-alto'), map('giroSentado', 'giro-barra-sentado'),
].flat());
// figuras que ya existían y encajan mejor que la que tenían
export const DEMO_FIG = { 'pajaro-maquina': 'revfly', 'pajaro-polea-cruzado': 'revflystand', 'cruce-polea-bajo-pie': 'flylo', 'patada-polea-una-pierna': 'kickback' };
