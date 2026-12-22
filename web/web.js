// Web de Repscope: una sola escena 3D cuya cámara, colores y postura dependen del scroll.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

/* ---------- Lo que se edita a menudo ---------- */
// Al publicar la app, pega aquí sus enlaces: los botones dejan de poner «Próximamente» y pasan a enlazar.
const TIENDAS = { ios: '', android: '' };
// Provisionales, a falta de que Guillem los confirme.
const PLANES = {
  mes: { importe: '6,99 €', periodo: 'al mes', nota: '7 días de prueba gratis. Lo cancelas cuando quieras.' },
  ano: { importe: '39,99 €', periodo: 'al año', nota: '7 días de prueba gratis. Sale a 3,33 € al mes.' },
  vida: { importe: '99,99 €', periodo: 'una sola vez', nota: 'Pagas una vez y es tuya para siempre.' },
};
const EJERCICIOS = [
  { id: 'sentadilla', n: 'Sentadilla', mira: 'Mide si bajas lo suficiente, cuánto inclinas el tronco y si la cadera sube antes que el pecho.', az: -48, y: .88, z: 0, s: 1.5 },
  { id: 'press-banca', n: 'Press de banca', mira: 'Mide el recorrido del codo, el bloqueo arriba y si el antebrazo cae vertical.', az: -62, y: .62, z: .1, s: 1.4 },
  { id: 'dominadas', n: 'Dominadas', mira: 'Comprueba que cuelgas del todo, que la barbilla pasa la barra y que no te balanceas.', az: -152, y: 1.5, z: 0, s: 1.5 },
  { id: 'arrancada', n: 'Arrancada', mira: 'Sigue la barra pegada al cuerpo, la extensión de cadera y los codos en la recepción.', az: -58, y: 1.14, z: 0, s: 3 },
];

/* ---------- Texto y controles ---------- */
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
root.classList.add('js');

for (const box of document.querySelectorAll('[data-tiendas]')) {
  for (const [key, icon, name, live] of [['ios', 'i-apple', 'App Store', 'Descárgala en'], ['android', 'i-play', 'Google Play', 'Disponible en']]) {
    const url = TIENDAS[key], el = document.createElement(url ? 'a' : 'div');
    el.className = 'tienda'; if (url) el.href = url;
    el.innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg><span><small>${url ? live : 'Próximamente en'}</small><b>${name}</b></span>`;
    box.append(el);
  }
}

const showPlan = () => { const p = PLANES[document.querySelector('[name=plan]:checked').value]; $('importe').textContent = p.importe; $('periodo').textContent = p.periodo; $('notaPlan').textContent = p.nota; };
document.querySelectorAll('[name=plan]').forEach(r => r.addEventListener('change', showPlan)); showPlan();

const NOTAS = [91, 90, 88, 87, 86, 85, 55, 82, 86, 88];
$('reps').innerHTML = NOTAS.map((n, i) => {
  const c = n < 70 ? '#ff5c93' : '#c6ff3d', b = n < 70 ? 21 : 3 + (i * 7) % 4;
  return `<svg viewBox="0 0 34 132" role="img" aria-label="Rep ${i + 1}: nota ${n}${n < 70 ? ', no cuenta' : ''}"><path stroke="${c}" d="M9 4C${9 + b} 34 ${9 + b} 72 9 102" pathLength="1"/><text x="15" y="128" fill="${c}">${n}</text></svg>`;
}).join('');
// valor de hoy, objetivo y las cinco últimas sesiones, como en el informe de la app
$('fichasMetricas').innerHTML = [
  ['Técnica', '84', '', 'Objetivo 85 a 100', '#ffb020', [71, 76, 78, 82, 84]], ['Recorrido', '94', ' %', 'Objetivo 90 a 100', '#c6ff3d', [84, 88, 91, 91, 94]],
  ['Caída de velocidad', '14', ' %', 'Objetivo 0 a 10', '#ffb020', [24, 21, 19, 15, 14]], ['Velocidad', '0,60', ' m/s', 'Más alta, más explosivo', '#22e3ff', [.48, .52, .55, .6, .6]],
].map(([n, v, u, t, c, h]) => { const a = Math.min(...h), b = Math.max(...h), P = h.map((x, i) => [6 + i * 27, 34 - (x - a) / (b - a) * 26]); return `<div><span>${n}</span><b style="color:${c}">${v}<small>${u}</small></b><svg viewBox="0 0 120 40" aria-hidden="true"><polyline points="${P.map(q => q.join()).join(' ')}"/><circle cx="${P[4][0]}" cy="${P[4][1]}" r="4.5" fill="${c}"/></svg><span>${t}</span></div>`; }).join('');

$('fichas').innerHTML = EJERCICIOS.map((e, i) => `<button type="button" data-i="${i}" aria-pressed="false">${e.n}</button>`).join('');

/* ---------- Guion: qué se ve en cada punto del scroll ---------- */
const LIMA = '#c6ff3d', ROSA = '#ff3d7f', NOCHE = '#080d1c', TINTA = '#0b1226', AZUL = '#58b6ee', PIEDRA = '#8e98ad', BLANCO = '#ffffff';
// az/el: ángulo de la cámara (0 de frente, -90 de perfil). La distancia y el centrado los calcula frameAll() para que el cuerpo
// entre entero en el hueco que deja el texto. Solo «movil» los fija a mano: d, ox/oy y, en vertical, pox/poy.
// k: punto de la repetición (0 de pie, 1 abajo). mal: espalda redondeada. esp/esq/movil: línea de espalda, esqueleto y teléfono. lado: tronco ladeado. ver: opacidad del 3D.
const BASE = { az: -90, el: 4, y: .95, z: .05, k: 1, mal: 0, bg: NOCHE, fig: PIEDRA, disco: PIEDRA, esp: 0, espC: BLANCO, guia: 0, esq: 0, movil: 0, foco: 0, sombra: .3, mus: 0, lado: 0, ver: 1, d: 0, ex: 0, dist: 3.5, ox: 0, oy: 0 };
const LAB = { fig: AZUL, disco: LIMA, esp: 1, espC: ROSA, guia: 1, esq: 1, foco: .5 }; // la vista de la cámara de la app
const GUION = [
  ['inicio', 0, { az: -128, el: 9, k: .8, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, y: .9 }],
  ['inicio', 1, { az: -118, el: 7, k: .1, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, y: 1 }],
  ['espejo', 0, { az: 0, el: 3, k: .1, foco: 1, y: .95 }],
  ['espejo', 1, { az: 0, el: 3, k: 1, mal: 1, foco: 1, y: .9 }],
  ['perfil', 0, { az: -90, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1 }],
  ['perfil', 1, { az: -80, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1 }],
  ['movil', 0, { az: -94.6, vaz: -88.9, pox: .1, el: 1, k: .15, mal: 0, movil: 1, foco: 1, d: 1.35, y: 1, ox: .07, oy: 0, poy: .1 }],
  ['movil', .6, { az: -93.6, vaz: -89.3, pox: .06, el: .5, k: .5, mal: .2, movil: 1, foco: 1, d: 1.0, y: 1, ox: .05, oy: 0, poy: .12 }],
  ['movil', 1, { az: -90, el: 0, k: .9, mal: 1, movil: 1, foco: 1, d: .55, y: 1, ox: 0, oy: 0, poy: 0 }],
  ['mide', 0, { k: 1, mal: 1, el: 0, ...LAB, y: .92 }],
  ['mide', .22, { k: .08, mal: 1, el: 2, ...LAB }],
  ['mide', .44, { k: 1, mal: 1, el: 2, ...LAB }],
  ['mide', .6, { id: 'sentadilla', az: -4, k: .95, el: 3, ...LAB, esp: 0, guia: 0, lado: 1 }],
  ['mide', .8, { id: 'sentadilla', az: 6, k: .1, el: 3, ...LAB, esp: 0, guia: 0, lado: 1 }],
  ['mide', 1, { id: 'sentadilla', az: 10, k: .8, el: 3, ...LAB, esp: 0, guia: 0, lado: 1 }],
  ['corrige', 0, { az: -86, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, y: .9 }],
  ['corrige', .32, { az: -88, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, y: .9 }],
  ['corrige', .6, { az: -92, el: 2, k: 1, mal: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, y: .92 }],
  ['corrige', 1, { az: -100, el: 4, k: .3, mal: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, y: .98 }],
  ['informe', -.12, { az: -110, el: 4, k: 0, fig: AZUL, disco: LIMA, ver: 0 }],
  ['informe', 1, { az: -70, el: 4, k: 0, fig: AZUL, disco: LIMA, ver: 0 }],
  ['ejercicios', 0, { ex: 1, fig: AZUL, disco: LIMA, foco: .8, mus: 1 }],
  ['ejercicios', 1, { ex: 1, fig: AZUL, disco: LIMA, foco: .8, mus: 1 }],
  ['descargar', -1.4, { az: -140, el: 8, k: .5, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1 }],
  ['descargar', 0, { az: -140, el: 8, k: .5, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1 }],
  ['descargar', 1, { az: -152, el: 6, k: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1 }],
].map(([sec, at, o]) => ({ sec, at, ...BASE, ...o }));
for (const g of GUION) g.wide = { az: g.az, ox: g.ox, oy: g.oy }; // valores de pantalla ancha; en vertical mandan vaz, pox y poy
const COLORS = ['bg', 'fig', 'disco', 'espC'];
for (const g of GUION) for (const c of COLORS) g[c] = new THREE.Color(g[c]);

const acts = [...document.querySelectorAll('.acto')].map(el => ({ el, id: el.id, plane: el.firstElementChild }));
let vh = 1, portrait = false, solid = [0, 0];
function measure() {
  vh = acts[0].plane.offsetHeight; portrait = innerWidth < 761 || innerHeight > innerWidth;
  for (const a of acts) { a.top = a.el.offsetTop; a.len = a.el.offsetHeight - vh; }
  for (const g of GUION) { const a = acts.find(x => x.id === g.sec); g.px = a.top + g.at * a.len; }
  hojaH = $('hoja').offsetHeight - $('hoja').parentElement.clientHeight; frameAll(); tangents();
  const s = document.querySelector('.solido'); solid = [s.offsetTop, s.offsetTop + s.offsetHeight];
}
const progress = (id, y) => { const a = acts.find(x => x.id === id); return (y - a.top) / a.len; };
const st = { ...BASE }; for (const c of COLORS) st[c] = new THREE.Color();
const NUM = Object.keys(BASE).filter(q => !COLORS.includes(q));
// Pendiente de cada valor en cada punto del guion (cúbica monótona): la cámara no se para al pasar de un plano a otro
function tangents() {
  for (const q of NUM) for (let i = 0; i < GUION.length; i++) {
    const g = GUION[i], a = GUION[i - 1], b = GUION[i + 1]; g.m ??= {};
    if (!a || !b) { g.m[q] = 0; continue; }
    const h0 = Math.max(1, g.px - a.px), h1 = Math.max(1, b.px - g.px), d0 = (g[q] - a[q]) / h0, d1 = (b[q] - g[q]) / h1;
    g.m[q] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  }
}
function script(y) {
  let i = 0; while (i < GUION.length - 2 && GUION[i + 1].px <= y) i++;
  const a = GUION[i], b = GUION[i + 1], h = Math.max(1, b.px - a.px), t = clamp((y - a.px) / h), t2 = t * t, t3 = t2 * t;
  for (const q of NUM) st[q] = (2 * t3 - 3 * t2 + 1) * a[q] + (t3 - 2 * t2 + t) * h * a.m[q] + (3 * t2 - 2 * t3) * b[q] + (t3 - t2) * h * b.m[q];
  for (const c of COLORS) st[c].copy(a[c]).lerp(b[c], smooth(t));
}
// con «reducir movimiento», cada acto es un plano fijo en vez de un recorrido de cámara
function calmY(y) {
  let a = acts[0]; for (const x of acts) if (y >= x.top - vh / 2) a = x;
  const p = (y - a.top) / a.len;
  return a.top + a.len * (a.id === 'corrige' ? (p < .46 ? .2 : .75) : a.id === 'mide' ? (p < .5 ? .44 : .6) : a.id === 'movil' ? .5 : a.id === 'inicio' ? 0 : a.id === 'ejercicios' ? clamp(p) : 1);
}

/* ---------- Escena ---------- */
const V3 = THREE.Vector3, canvas = $('escena');
let R, scene, cam, fig, phone, spine, skel, props, pool, floor, key, rimA, rimB, eyes, eyeCam, poses, bones, uni, geo, tags;

const shade = {}; // materiales que cambian de color con el guion
function build() {
  R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, .03, 40);
  scene.add(shade.hemi = new THREE.HemisphereLight('#dfeaff', '#1b2440', 1.5));
  key = new THREE.DirectionalLight('#fff', 2.6); key.position.set(-2.2, 4.6, 2.4); key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.2, bottom: -3.2, near: .5, far: 12 }); key.shadow.radius = 7; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  rimA = new THREE.DirectionalLight('#8fdcff', 3); rimA.position.set(-2, 2.4, -3.4);
  rimB = new THREE.DirectionalLight('#ffffff', 1.6); rimB.position.set(3, 1.6, -2);
  scene.add(key, rimA, rimB);
  floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: '#04060d' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // charco de luz en el suelo para las escenas oscuras
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [o, a] of [[0, 1], [.35, .62], [.7, .17], [1, 0]]) gr.addColorStop(o, `rgba(255,255,255,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#34436d', transparent: true, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = -.002; pool.renderOrder = -1; scene.add(pool);
}

// Zonas de la malla que corresponden a cada músculo: [hueso, cara]
const MUS = {
  cuadriceps: [['UpLeg', 'f']], isquios: [['UpLeg', 'b']], aductores: [['UpLeg', 'i']], gluteo: [['Hips', 'b']], abdomen: [['Spine', 'f'], ['Hips', 'f']], lumbar: [['Spine', 'b']],
  pecho: [['Spine2', 'f']], espalda: [['Spine1', 'b'], ['Spine2', 'b']], trapecio: [['Neck', 'b'], ['Shoulder', 'b']], hombros: [['Shoulder', 'a'], ['Arm', 't']], biceps: [['Arm', 'f']], triceps: [['Arm', 'b']], antebrazo: [['ForeArm', 'a']],
};
function setupFigure(gltf) {
  fig = gltf.scene; scene.add(fig); bones = {};
  fig.traverse(o => { if (o.isBone) bones[o.name.replace('mixamorig', '')] = o; });
  fig.traverse(o => {
    if (!o.isSkinnedMesh) return;
    o.frustumCulled = false; o.castShadow = o.receiveShadow = true; geo = o.geometry; geo.computeVertexNormals();
    const { skinIndex: si, skinWeight: sw, normal: nor, position } = geo.attributes; tags = [];
    for (let i = 0; i < position.count; i++) {
      let b = 0, w = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > w) { w = sw.getComponent(i, k); b = si.getComponent(i, k); }
      const n = o.skeleton.bones[b].name.replace('mixamorig', ''), side = n.startsWith('Left') ? 1 : n.startsWith('Right') ? -1 : 0, nz = nor.getZ(i);
      tags.push([n.replace(/^(Left|Right)/, ''), 'a' + (nz > .25 ? 'f' : nz < -.25 ? 'b' : '') + (side && nor.getX(i) * side < -.3 ? 'i' : '') + (nor.getY(i) > .3 ? 't' : '')]);
    }
    geo.setAttribute('aMus', new THREE.BufferAttribute(new Float32Array(position.count), 1));
    uni = { uMus: { value: 0 }, uMusC: { value: new THREE.Color(LIMA) } };
    const m = o.material = new THREE.MeshStandardMaterial({ roughness: .42, metalness: .12 }); shade.fig = m;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = 'attribute float aMus;varying float vMus;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMus=aMus;');
      s.fragmentShader = 'varying float vMus;uniform float uMus;uniform vec3 uMusC;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uMusC,vMus*uMus);');
    };
  });
  poses.nodes = poses.huesos.map(n => bones[n]);
}
const painted = {}; // pintar cuesta unos milisegundos: se hace una vez por ejercicio, al cargar
function paint(id) {
  if (painted[id]) { geo.attributes.aMus.array.set(painted[id]); geo.attributes.aMus.needsUpdate = true; return; }
  const lv = {}, m = poses.ej[id].musculos, a = geo.attributes.aMus;
  for (const [l, set] of [[.4, m.s], [.92, m.p]]) for (const x of set) for (const [b, s] of MUS[x] || []) lv[b + s] = l;
  tags.forEach(([b, s], i) => { let l = 0; for (const c of s) l = Math.max(l, lv[b + c] || 0); a.array[i] = l; });
  // suaviza el borde de cada músculo promediando con los vértices vecinos
  const ix = geo.index.array, n = a.count, sum = new Float32Array(n), num = new Uint16Array(n);
  for (let pass = 0; pass < 3; pass++) {
    sum.fill(0); num.fill(0);
    for (let i = 0; i < ix.length; i += 3) { const x = ix[i], y = ix[i + 1], z = ix[i + 2], t = a.array[x] + a.array[y] + a.array[z]; sum[x] += t; sum[y] += t; sum[z] += t; num[x] += 3; num[y] += 3; num[z] += 3; }
    for (let i = 0; i < n; i++) if (num[i]) a.array[i] = sum[i] / num[i];
  }
  painted[id] = a.array.slice(); a.needsUpdate = true;
}

/* Objetos: barra, barra fija, banco y pesa rusa */
function setupProps() {
  props = {}; const G = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const metal = new THREE.MeshStandardMaterial({ color: '#c4cede', metalness: .75, roughness: .32 }), iron = new THREE.MeshStandardMaterial({ color: '#2b3859', metalness: 0, roughness: .85 });
  shade.plate = new THREE.MeshStandardMaterial({ roughness: .5 }); shade.metal = metal;
  const cyl = (r, l, m, n = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, n), m); o.castShadow = true; return o; };
  const lying = (r, l, m, x, n) => { const o = cyl(r, l, m, n); o.rotation.z = Math.PI / 2; o.position.x = x; return o; };
  const box = (x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), m); o.castShadow = true; return o; };
  const bar = props.bar = G(); bar.add(lying(.0145, 2.1, metal, 0));
  for (const s of [-1, 1]) {
    const pts = [[.03, -.03], [.19, -.03], [.2, -.018], [.212, -.03], [.225, -.022], [.225, .022], [.212, .03], [.2, .018], [.19, .03], [.03, .03]].map(p => new THREE.Vector2(...p));
    const p = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), shade.plate); p.rotation.z = Math.PI / 2; p.position.x = s * .82; p.castShadow = true; bar.add(p, lying(.034, .09, metal, s * .82, 24));
  }
  const h = props.hbar = G(); h.add(lying(.018, 1.5, metal, 0)); for (const x of [-.75, .75]) { const p = box(.06, 2.28, .06, iron); p.position.set(x, -1.14, 0); h.add(p); }
  const b = props.bench = G(); const top = box(.3, .08, 1.2, iron); b.add(top); for (const z of [-.5, .5]) { const l = box(.05, .42, .05, iron); l.position.set(0, -.23, z); b.add(l); }
  const k = props.kb = G(); const ball = new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 20), shade.plate); ball.castShadow = true; k.add(ball); const ha = new THREE.Mesh(new THREE.TorusGeometry(.055, .013, 10, 28, Math.PI), metal); ha.position.y = .09; k.add(ha);
  Object.assign(props, { sBar: 1, sH: 0, sBench: 0, sKb: 0 });
}

/* Líneas y puntos: una sola malla instanciada para la espalda y otra para el esqueleto */
class Lines {
  constructor(nSeg, nPt, r, rp) {
    const mk = (g, n) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), n); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; };
    this.seg = mk(new THREE.CylinderGeometry(r, r, 1, 8), nSeg); this.pt = mk(new THREE.SphereGeometry(rp, 14, 10), nPt); this.pt.renderOrder = 6;
    this.o = new THREE.Object3D(); this.up = new V3(0, 1, 0); this.d = new V3();
  }
  line(i, a, b, w = 1) { const { o, d } = this; d.subVectors(b, a); const l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(this.up, d.divideScalar(l || 1)); o.scale.set(w, l, w); o.updateMatrix(); this.seg.setMatrixAt(i, o.matrix); }
  dot(i, p, s = 1) { const { o } = this; o.position.copy(p); o.quaternion.identity(); o.scale.setScalar(s); o.updateMatrix(); this.pt.setMatrixAt(i, o.matrix); }
  done() { this.seg.instanceMatrix.needsUpdate = this.pt.instanceMatrix.needsUpdate = true; }
  look(op, seg, pt) { for (const [m, c] of [[this.seg, seg], [this.pt, pt]]) { m.visible = op > .01; m.material.opacity = op; m.material.color.copy(c); } }
}
const SK = ['LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightArm', 'RightForeArm', 'RightHand', 'RightUpLeg', 'RightLeg', 'RightFoot', 'Head'];
const SL = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [6, 7], [7, 8], [9, 10], [10, 11], [6, 9], [6, 12], [0, 6], [3, 9]];
const jp = SK.map(() => new V3()), sp = Array.from({ length: 11 }, () => new V3());

/* Teléfono sobre un trípode, con una pantalla que enseña lo que ve su cámara */
const PW = .135, PH = .285;
function rounded(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
function flat(w, h, r) { const g = new THREE.ShapeGeometry(rounded(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
function setupPhone() {
  phone = new THREE.Group(); phone.rotation.y = -Math.PI / 2; scene.add(phone); phone.userData.mats = [];
  const M = m => { m.transparent = true; phone.userData.mats.push(m); return m; };
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(PW + .012, PH + .012, .026), { depth: .01, bevelSize: .0025, bevelThickness: .0025, bevelSegments: 4, curveSegments: 16 }), M(new THREE.MeshStandardMaterial({ color: '#6f7c99', metalness: .8, roughness: .28 }))); body.position.z = -.0135;
  eyes = new THREE.WebGLRenderTarget(420, 886, { samples: 2, type: THREE.HalfFloatType });
  const scr = new THREE.Mesh(flat(PW, PH, .021), M(new THREE.MeshBasicMaterial({ map: eyes.texture, toneMapped: false }))); scr.position.z = .0006;
  const c = document.createElement('canvas'); c.width = 560; c.height = 1182; phone.userData.hud = c;
  const tex = phone.userData.tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const hud = new THREE.Mesh(flat(PW, PH, .021), M(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))); hud.position.z = .001; hud.renderOrder = 2;
  phone.add(body, scr, hud);
  const steel = M(new THREE.MeshStandardMaterial({ color: '#55617f', metalness: .6, roughness: .4 }));
  const rod = (a, b, r) => { const d = new V3().subVectors(b, a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), steel); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); phone.add(o); };
  rod(new V3(0, -PH / 2, -.006), new V3(0, -.62, -.006), .007); for (const a of [0, 2.09, 4.19]) rod(new V3(0, -.6, -.006), new V3(Math.sin(a) * .22, -.995, Math.cos(a) * .22 - .006), .006);
  eyeCam = new THREE.PerspectiveCamera(50, PW / PH, .1, 20);
}
let hudKey = '';
function drawHud(bad) {
  const k = String(bad); if (k === hudKey) return; hudKey = k;
  const c = phone.userData.hud, g = c.getContext('2d'), F = (s, w = 700) => g.font = `${w} ${s}px "Barlow Condensed", sans-serif`;
  g.clearRect(0, 0, 560, 1182);
  if (bad) { g.fillStyle = ROSA; g.fillRect(0, 0, 560, 300); }
  g.fillStyle = bad ? '#14030a' : '#fff'; F(290); g.textBaseline = 'alphabetic'; g.fillText(bad ? '7' : '6', 36, 272);
  g.textAlign = 'right'; g.fillStyle = bad ? '#14030a' : LIMA; F(130); g.fillText(bad ? '55' : '86', 524, 200); F(38, 600); g.fillStyle = bad ? '#14030a' : '#fff'; g.fillText(bad ? 'No cuenta' : 'Rep válida', 524, 252);
  g.textAlign = 'center'; g.fillStyle = bad ? '#ff5c93' : LIMA; F(bad ? 112 : 98); g.fillText(bad ? 'Saca pecho' : 'Espalda recta', 280, 1092); g.textAlign = 'left';
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(205, 18, 150, 40, 20); g.fill();
  phone.userData.tex.needsUpdate = true;
}

/* ---------- Postura ---------- */
const buf = () => ({ q: new Float32Array(poses.huesos.length * 4), h: new Float32Array(3), s: new Float32Array(33), b: new Float32Array(7) });
let now, from, probe, mix = 1, exId = 'pm-rumano';
const mixArr = (out, a, b, t) => { for (let i = 0; i < out.length; i++) out[i] = lerp(a[i], b[i], t); };
function mixQ(o, i, a, ai, b, bi, t) { // interpola dos giros por el camino corto
  const s = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3] < 0 ? -1 : 1; let l = 0;
  for (let c = 0; c < 4; c++) { o[i + c] = lerp(a[ai + c], s * b[bi + c], t); l += o[i + c] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 4; c++) o[i + c] /= l;
}
const tmpQ = new Float32Array(4), zero7 = [0, 1, 0, 0, 0, 0, 1];
function samplePose(id, k, bad, out) {
  const E = poses.ej[id], n = E.ok.length - 1, x = clamp(k) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i, A = E.ok[i], B = E.ok[i + 1];
  for (const j in E.quietos) out.q.set(E.quietos[j], j * 4);
  const C = bad > 0 && E.mal ? E.mal[i] : null, D = C && E.mal[i + 1];
  E.mueve.forEach((j, m) => { mixQ(out.q, j * 4, A.q, m * 4, B.q, m * 4, u); if (C) { mixQ(tmpQ, 0, C.q, m * 4, D.q, m * 4, u); mixQ(out.q, j * 4, out.q, j * 4, tmpQ, 0, bad); } });
  const set = (o, a, b, c, d) => { for (let j = 0; j < o.length; j++) { o[j] = lerp(a[j], b[j], u); if (c) o[j] = lerp(o[j], lerp(c[j], d[j], u), bad); } };
  set(out.h, A.h, B.h, C?.h, D?.h); set(out.s, A.s, B.s, C?.s, D?.s);
  const a = A.bar || zero7, b = B.bar || zero7; set(out.b, a, b, C?.bar, D?.bar); mixQ(out.b, 3, out.b, 3, b, 3, 0);
}
function applyPose(p) {
  poses.nodes.forEach((b, i) => b.quaternion.fromArray(p.q, i * 4)); bones.Hips.position.fromArray(p.h); fig.updateMatrixWorld(true);
  for (const o of [props.bar, props.kb]) { o.position.fromArray(p.b); o.quaternion.fromArray(p.b, 3); }
  if (p.lado) { // ladea el tronco y la barra a la vez, alrededor de la columna
    const S = bones.Spine, c = S.getWorldPosition(new V3()), z = new V3(0, 0, 1), q = new THREE.Quaternion().setFromAxisAngle(z, p.lado * .11), w = S.getWorldQuaternion(new THREE.Quaternion()), P = S.parent.getWorldQuaternion(new THREE.Quaternion());
    S.quaternion.copy(P.invert().multiply(q.clone().multiply(w))); fig.updateMatrixWorld(true); props.bar.position.sub(c).applyQuaternion(q).add(c); props.bar.quaternion.premultiply(q);
  }
  SK.forEach((n, i) => bones[n].getWorldPosition(jp[i])); sp.forEach((v, i) => v.fromArray(p.s, i * 3));
  SL.forEach(([a, b], i) => skel.line(i, jp[a], jp[b], a > 5 ? .7 : 1)); jp.forEach((v, i) => skel.dot(i, v, i > 5 && i < 12 ? .75 : 1)); skel.done();
  // la línea va un poco por fuera del borde de la espalda
  const nrm = new V3().subVectors(sp[10], sp[0]).normalize(), out = new V3(0, -nrm.z, nrm.y).multiplyScalar(-.022);
  sp.forEach(v => v.add(out));
  for (let i = 0; i < 10; i++) spine.line(i, sp[i], sp[i + 1]); spine.line(10, sp[0], sp[10], Math.max(1e-4, .45 * st.guia)); sp.forEach((v, i) => spine.dot(i, v)); spine.done();
}
const angle = (a, b, c) => new V3().subVectors(a, b).angleTo(new V3().subVectors(c, b)) * 180 / Math.PI;
const dds = Object.fromEntries([...document.querySelectorAll('[data-m]')].map(e => [e.dataset.m, e])); let hudT = -999;
function curveCm() { const d = new V3().subVectors(sp[10], sp[0]).normalize(); let m = 0; for (const p of sp) { const v = new V3().subVectors(p, sp[0]); m = Math.max(m, v.addScaledVector(d, -v.dot(d)).length()); } return Math.max(0, m * 100 - 3.2); } // descuenta la curva natural del modelo
function readings(t) {
  if (t - hudT < 80) return; hudT = t;
  dds.cadera.textContent = Math.round(angle(jp[0], jp[3], jp[4])) + '°'; dds.rodilla.textContent = Math.round(angle(jp[3], jp[4], jp[5])) + '°';
  dds.tronco.textContent = Math.round(new V3().subVectors(jp[0], jp[3]).angleTo(new V3(0, 1, 0)) * 180 / Math.PI) + '°';
  const tilt = (a, b) => Math.abs(Math.atan2(a.y - b.y, Math.hypot(a.x - b.x, a.z - b.z)) * 180 / Math.PI), side = i => { const a = new V3().subVectors(jp[i], jp[i + 1]).setZ(0), b = new V3().subVectors(jp[i + 2], jp[i + 1]).setZ(0); return 180 - a.angleTo(b) * 180 / Math.PI; };
  dds.hombros.textContent = Math.round(tilt(jp[0], jp[6])) + '°'; dds.pelvis.textContent = Math.round(tilt(jp[3], jp[9])) + '°'; dds.izq.textContent = Math.round(side(3)) + '°'; dds.der.textContent = Math.round(side(9)) + '°';
  const ran = clamp(st.k) * 94, vel = 4 * clamp(st.k) * (1 - clamp(st.k)) * .6; $('bRan').style.transform = `scaleY(${ran / 100})`; $('bVel').style.transform = `scaleY(${vel / .7})`;
  $('tRan').textContent = Math.round(ran) + ' %'; $('tVel').textContent = vel.toFixed(2).replace('.', ',') + ' m/s';
  dds.espalda.textContent = curveCm().toFixed(1).replace('.', ',') + ' cm';
}

/* ---------- Bucle ---------- */
let W = 0, H = 0, touch = matchMedia('(pointer: coarse)').matches, dpr = Math.min(touch ? 1.75 : 2, devicePixelRatio || 1), sy = scrollY, last = 0, dirty = true, phase = 0, exIdx = -1, theme = '', themeT = 0, slow = 0, seen = 0;
const ec = { az: -48, y: .9, z: 0, dist: 5, ox: 0, oy: 0 }, barra = $('barra'), meta = document.querySelector('meta[name=theme-color]');
function resize(onlyRes) {
  if (onlyRes !== true) measure(); dirty = true; if (!R) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && Math.abs(h - H) < 2) return;
  W = w; H = h; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / vh; cam.updateProjectionMatrix();
}
const T = Math.tan(17 * Math.PI / 180); let D = 4; // D: distancia del atleta al móvil
// Puntos que deben verse siempre: cabeza, manos, pies y extremos de la barra
function outline(id, k, bad, pts) {
  samplePose(id, k, bad, probe); applyPose(probe);
  for (const n of ['HeadTop_End', 'Head', 'LeftHand', 'RightHand', 'LeftToe_End', 'RightToe_End', 'LeftFoot', 'RightFoot', 'Hips']) if (bones[n]) pts.push(bones[n].getWorldPosition(new V3()));
  for (const n of ['LeftToe_End', 'RightToe_End']) pts.push(bones[n].getWorldPosition(new V3()).setY(0));
  // el contorno: espalda, glúteos, codos y rodillas también cuentan
  for (const v of sp) pts.push(v.clone().add(new V3(0, .03, -.03)));
  for (const n of ['LeftUpLeg', 'RightUpLeg']) { const v = bones[n].getWorldPosition(new V3()); pts.push(v.clone().add(new V3(0, 0, -.2)), v.add(new V3(0, .12, -.12))); }
  for (const n of ['LeftForeArm', 'RightForeArm', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm']) pts.push(bones[n].getWorldPosition(new V3()));
  const F = poses.ej[id].fijo, b = probe.b;
  if (F.barraFija) for (const x of [-.78, .78]) pts.push(new V3(x, F.barraFija.t[1] + .05, 0));
  else for (const x of id === 'kettlebell-swing' ? [0] : [-.92, .92]) for (const [y, z] of [[.225, 0], [-.225, 0], [0, .225], [0, -.225]]) pts.push(new V3(x, b[1] + y, b[2] + z));
  if (!F.barraFija && id !== 'kettlebell-swing') pts.push(new V3(-1.05, b[1], b[2]), new V3(1.05, b[1], b[2]));
}
// Hueco libre de cada plano, en píxeles: a la derecha del texto o, en vertical, debajo
function gap(id, bars = id === 'mide') {
  const a = acts.find(x => x.id === id), P = a.plane.getBoundingClientRect(), t = a.plane.querySelector('.texto').getBoundingClientRect(), m = a.plane.querySelector('.medidas'), side = bars ? 58 : 0; // sitio para las barras de velocidad y recorrido
  if (!portrait) return { x0: Math.min(t.right - P.left, innerWidth * .52) + side * 1.6, x1: innerWidth - 28 - side * 1.6, y0: 80, y1: vh - 26 };
  return { x0: 12 + side, x1: innerWidth - 12 - side, y0: Math.min(t.bottom - P.top + 16, vh * .6), y1: m ? m.getBoundingClientRect().top - P.top - 10 : vh - 22 };
}
function solve(pts, az, el, y, z, g) {
  az *= Math.PI / 180; el *= Math.PI / 180;
  const back = new V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), right = new V3(Math.cos(az), 0, -Math.sin(az)), up = new V3().crossVectors(back, right), c = new V3(0, y, z), px = vh / (2 * T), v = new V3();
  let dist = 4, x0, x1, y0, y1;
  for (let n = 0; n < 24; n++) {
    x0 = y0 = 1e9; x1 = y1 = -1e9;
    for (const p of pts) { v.subVectors(p, c); const w = px / Math.max(.4, dist - v.dot(back)), X = v.dot(right) * w, Y = -v.dot(up) * w; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    dist = clamp(dist * (.35 + .65 * Math.max((x1 - x0) / (g.x1 - g.x0), (y1 - y0) / (g.y1 - g.y0))), 1.6, 14);
  }
  return { dist, ox: (g.x0 + g.x1) / 2 - innerWidth / 2 - (x0 + x1) / 2, oy: (g.y0 + g.y1) / 2 - vh / 2 - (y0 + y1) / 2 };
}
function frameAll() {
  for (const g of GUION) { g.az = portrait ? g.vaz ?? g.wide.az : g.wide.az; g.ox = (portrait ? g.pox ?? 0 : g.wide.ox) * innerWidth; g.oy = (portrait ? g.poy ?? 0 : g.wide.oy) * vh; }
  if (!fig) return;
  const gaps = Object.fromEntries(acts.map(a => [a.id, gap(a.id)])), stand = []; outline('pm-rumano', 0, 0, stand);
  for (const g of GUION) {
    if (g.sec === 'movil') continue;
    if (g.sec === 'ejercicios') { g.dist = 5; continue; }
    // dentro de un mismo acto la cámara cuenta con el cuerpo de pie si en algún momento lo está
    const pts = []; const id = g.id || 'pm-rumano'; outline(id, g.k, g.mal, pts); if (g.id) outline(id, 0, 0, pts); else if (['mide', 'espejo'].includes(g.sec)) pts.push(...stand);
    Object.assign(g, solve(pts, g.az, g.el, g.y, g.z, g.id ? gap(g.sec, false) : gaps[g.sec]));
  }
  D = GUION.find(g => g.sec === 'mide').dist + .3; for (const g of GUION) if (g.sec === 'movil') g.dist = D + g.d;
  for (const E of EJERCICIOS) { const pts = []; for (let i = 0; i <= 8; i++) outline(E.id, i / 8, 0, pts); Object.assign(E, solve(pts, E.az, 6, E.y, E.z, gaps.ejercicios)); }
  const e = EJERCICIOS[Math.max(0, exIdx)]; for (const q in ec) ec[q] = e[q];
}
const pasos = [...document.querySelectorAll('[data-paso]')], hoja = $('hoja'); let hojaH = 0;
pasos.forEach(e => { const all = [...e.parentElement.children].filter(x => x.dataset.paso !== undefined && x.tagName === e.tagName); e.dataset.paso = all.indexOf(e); });
function overlay(y) {
  for (const a of acts) {
    const p = (y - a.top) / a.len, f = .13; let o = clamp((p + .02) / f) * clamp((1.02 - p) / f);
    if (a.id === 'movil') o = clamp((p + .02) / f) * clamp((.84 - p) / f);
    if (a.id === 'inicio') o = clamp((1.02 - p) / .3); if (a.id === 'descargar') o = clamp((p + .3) / .4);
    if (a.o === o) continue; a.o = o; a.plane.style.opacity = o.toFixed(3); a.plane.classList.toggle('fuera', o <= 0);
  }
  const c = progress('corrige', y); $('antes').style.opacity = clamp((.5 - c) * 12); $('despues').style.opacity = clamp((c - .5) * 12);
  const b = progress('mide', y); pasos.forEach(e => { e.style.opacity = clamp((e.dataset.paso === '0' ? .5 - b : b - .5) * 14); });
  const n = progress('informe', y), box = hoja.parentElement; hoja.style.transform = `translateY(${-Math.max(0, hojaH) * smooth(clamp((n - .16) / .68))}px)`;
  if (!portrait) box.style.transform = `perspective(1400px) rotateY(${-16 * (1 - clamp(n / .4))}deg)`; else box.style.transform = '';
}
function pickExercise(y) {
  const p = progress('ejercicios', y), b = progress('mide', y), inside = p > -.25 && y < solid[0] + 10, i = inside ? clamp(Math.floor(p * EJERCICIOS.length), 0, EJERCICIOS.length - 1) : b > .5 && b < 1.12 ? -2 : -1; // -1 peso muerto, -2 sentadilla de frente
  if (i === exIdx) return; exIdx = i;
  const id = i === -2 ? 'sentadilla' : i < 0 ? 'pm-rumano' : EJERCICIOS[i].id;
  if (i >= 0) { $('queMira').textContent = EJERCICIOS[i].mira; $('fichas').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const f = $('fichas'), b = f.children[i]; f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }
  if (!poses || !fig || id === exId) return;
  from.q.set(now.q); from.h.set(now.h); from.s.set(now.s); from.b.set(now.b); mix = calm ? 1 : 0; exId = id; phase = 0; paint(id);
}
$('fichas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = acts.find(x => x.id === 'ejercicios'); scrollTo({ top: a.top + a.len * (+b.dataset.i + .5) / EJERCICIOS.length, behavior: calm ? 'auto' : 'smooth' }); });

function lights(dark, figC, plateC) {
  shade.fig.color.copy(figC); shade.plate.color.copy(plateC); shade.hemi.intensity = lerp(1.5, 1.15, dark); key.intensity = lerp(2.6, 2.3, dark);
  rimA.intensity = lerp(1.2, 3.4, dark); rimB.intensity = lerp(2.4, 1.5, dark);
}
let bgNow = '', verNow = 1;
const cPink = new THREE.Color(ROSA), cLime = new THREE.Color(LIMA), cBlue = new THREE.Color(AZUL), cWhite = new THREE.Color('#fff'), cInk = new THREE.Color(TINTA), css = new THREE.Color();
let shadowSum = NaN, eyeOdd = 0;
const eyeBg = new THREE.Color('#111a33');
function render(t, dt) {
  const inEx = exIdx >= 0, E = EJERCICIOS[exIdx];
  let k = st.k;
  if (inEx) {
    if (!calm && mix > .7) phase += dt / E.s;
    if (calm) k = .85; else if (E.id === 'arrancada') { const c = phase % 1.75; k = c < 1 ? c : c < 1.35 ? 1 : 1 - smooth((c - 1.35) / .4); } else if (E.id === 'kettlebell-swing') k = phase % 1; else k = (1 - Math.cos(phase * Math.PI)) / 2;
  }
  samplePose(exId, k, st.mal, now);
  if (mix < 1) { mix = Math.min(1, mix + dt / .65); const e = smooth(mix); for (let i = 0; i < now.q.length; i += 4) mixQ(now.q, i, from.q, i, now.q, i, e); mixArr(now.h, from.h, now.h, e); mixArr(now.s, from.s, now.s, e); mixArr(now.b, from.b, now.b, e); mixQ(now.b, 3, now.b, 3, now.b, 3, 0); }
  now.lado = exId === 'sentadilla' ? st.lado * smooth(mix) : 0; applyPose(now);
  // objetos que entran y salen
  const F = poses.ej[exId].fijo, want = { sBar: exId !== 'dominadas' && exId !== 'kettlebell-swing', sH: !!F.barraFija, sBench: !!F.banco, sKb: exId === 'kettlebell-swing' };
  let moving = mix < 1;
  for (const [s, o] of [['sBar', 'bar'], ['sH', 'hbar'], ['sBench', 'bench'], ['sKb', 'kb']]) { const g = +want[s]; props[s] = calm ? g : lerp(props[s], g, 1 - Math.exp(-dt * 9)); if (Math.abs(props[s] - g) < .003) props[s] = g; else moving = true; props[o].scale.setScalar(Math.max(.001, props[s])); props[o].visible = props[s] > .02; }
  if (F.barraFija) { props.hbar.position.fromArray(F.barraFija.t); props.hbar.quaternion.fromArray(F.barraFija.t, 3); } if (F.banco) { props.bench.position.fromArray(F.banco.t); props.bench.quaternion.fromArray(F.banco.t, 3); }
  // cámara
  if (inEx) for (const q in ec) { const d = E[q] - ec[q]; ec[q] = calm ? E[q] : ec[q] + d * (1 - Math.exp(-dt * 4)); if (Math.abs(d) > (q === 'ox' || q === 'oy' ? .3 : .002)) moving = true; }
  const x = st.ex, L = (a, b) => lerp(a, b, x), az = L(st.az, ec.az) * Math.PI / 180, el = L(st.el, 6) * Math.PI / 180, ty = L(st.y, ec.y), tz = L(st.z, ec.z), dist = L(st.dist, ec.dist), m = st.movil;
  cam.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, ty, tz);
  cam.setViewOffset(W, vh, -L(st.ox, ec.ox), -L(st.oy, ec.oy), W, H); cam.updateMatrixWorld(); // vh: alto visible con la barra de Safari; H: alto total
  // aspecto
  const lum = st.bg.r * .3 + st.bg.g * .6 + st.bg.b * .1, dark = clamp(1 - lum * 5);
  floor.material.opacity = lerp(.3, .55, dark); pool.material.opacity = st.foco * .75 + dark * .2; pool.visible = dark > .02;
  let sum = st.lado * 5; for (let i = 0; i < 7; i++) sum += now.b[i] * (i + 1); for (const v of now.h) sum += v * 11; for (const q of ['sBar', 'sH', 'sBench', 'sKb']) sum += props[q];
  if (mix < 1 || !(Math.abs(sum - shadowSum) < 1e-4)) { shadowSum = sum; R.shadowMap.needsUpdate = true; } // si solo se mueve la cámara, la sombra vale
  const gone = clamp((-cam.position.x - D - .03) / .3), pOp = gone * clamp(m * 3 - .4);
  phone.visible = false;
  if (pOp > .01) { // lo que ve la cámara del móvil
    phone.position.set(-D, 1, .05); eyeCam.position.set(-D, 1, .05); eyeCam.lookAt(0, .95, .05); eyeCam.fov = 2 * Math.atan(1.42 / D) * 180 / Math.PI; eyeCam.updateProjectionMatrix();
    phone.visible = true; for (const q of phone.userData.mats) q.opacity = pOp;
    if (eyeOdd++ % 2 === 0 || calm) { phone.visible = false; lights(1, cBlue, cLime); uni.uMus.value = .0; const bad = st.mal > .5; drawHud(bad); const c = bad ? cPink : cLime;
    spine.look(1, c, c); skel.look(1, cLime, cWhite); R.setRenderTarget(eyes); R.setClearColor(eyeBg, 1); R.clear(); R.render(scene, eyeCam); R.setRenderTarget(null); R.setClearColor(0, 0); phone.visible = true; }
  }
  lights(dark, st.fig, st.disco); uni.uMus.value = st.mus * smooth(mix);
  spine.look(st.esp * (1 - x), st.espC, lum > .3 && dark < .5 ? cWhite : st.espC); spine.seg.material.opacity = st.esp * (1 - x); skel.look(st.esq, cLime, cWhite);
  R.render(scene, cam);
  if (st.esq > .3) readings(t);
  return moving || (inEx && !calm);
}
function frame(t) {
  requestAnimationFrame(frame);
  const raw = t - last, dt = Math.min(.1, raw / 1000 || .016); last = t;
  const goal = calm ? calmY(scrollY) : scrollY, d = goal - sy;
  if (Math.abs(d) < .3) { if (!dirty) return; sy = goal; } else sy = calm || Math.abs(d) > vh * 8 ? goal : sy + d * (1 - Math.exp(-dt * 7.5));
  dirty = Math.abs(goal - sy) > .3;
  overlay(calm ? scrollY : sy); pickExercise(calm ? scrollY : sy); script(sy);
  css.copy(st.bg); const bg = '#' + css.getHexString(); if (bg !== bgNow) document.body.style.backgroundColor = bgNow = bg;
  const lum = st.bg.r * .3 + st.bg.g * .6 + st.bg.b * .1, over = scrollY > solid[0] - 40 && scrollY < solid[1] - 40, light = over || lum > .16;
  barra.classList.toggle('claro', !light); barra.classList.toggle('fondo', over); if (t - themeT > 250 && theme !== (over ? '#ffffff' : bg)) { themeT = t; meta.content = theme = over ? '#ffffff' : bg; } // Safari repinta su barra en cada cambio
  if (!fig || (scrollY > solid[0] && scrollY < solid[1] - vh * 1.1)) return;
  if (st.ver !== verNow) canvas.style.opacity = verNow = +st.ver.toFixed(3);
  if (st.ver < .01) return;
  if (render(t, dt)) dirty = true;
  // si el móvil no llega, baja la resolución antes que la fluidez
  if (raw < 250) { slow += raw; if (++seen === 24) { const ms = slow / 24; slow = seen = 0; if (ms > 21 && dpr > 1) { dpr = Math.max(1, dpr - .3); W = 0; resize(true); } } }
}

/* ---------- Arranque ---------- */
addEventListener('resize', resize); addEventListener('load', resize); document.fonts?.ready.then(resize);
measure(); requestAnimationFrame(frame);
const model = () => new Promise((ok, ko) => new GLTFLoader().load('assets/atleta.glb', ok, undefined, () => import('./assets/atleta_glb.js').then(m => new GLTFLoader().parse(Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer, '', ok, ko)).catch(ko)));
try {
  build();
  const [g, p] = await Promise.all([model(), fetch('assets/poses.json').then(r => r.json()), document.fonts?.load('700 40px "Barlow Condensed"')]);
  poses = p; setupFigure(g); setupProps(); setupPhone(); spine = new Lines(11, 11, .0055, .0125); skel = new Lines(SL.length, SK.length, .0065, .017); now = buf(); from = buf(); probe = buf(); for (const e of Object.keys(poses.ej)) paint(e); paint(exId); W = 0; exIdx = -9; resize();
  // compila todos los materiales antes de empezar, para que no haya un parón la primera vez que salen
  for (const o of [phone, props.hbar, props.bench, props.kb]) o.visible = true; spine.look(1, cPink, cPink); skel.look(1, cPink, cPink); R.setRenderTarget(eyes); R.shadowMap.needsUpdate = true; R.render(scene, eyeCam); R.setRenderTarget(null); R.render(scene, cam); drawHud(false); R.initTexture(phone.userData.tex);
  canvas.classList.add('lista');
  if (location.hostname === 'localhost') window.__web = { st, curveCm, render, script, cam, sp, bones, props, get R() { return R; }, get sy() { return sy; }, acts };
} catch (e) { console.warn('Sin escena 3D:', e); } // sin WebGL quedan los colores y el texto
