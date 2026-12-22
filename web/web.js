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
  { id: 'sentadilla', n: 'Sentadilla', mira: 'Mide si bajas lo suficiente, cuánto inclinas el tronco y si la cadera sube antes que el pecho.', az: -48, y: .88, z: 0, h: 2.35, w: 1.9, s: 1.5 },
  { id: 'press-banca', n: 'Press de banca', mira: 'Mide el recorrido del codo, el bloqueo arriba y si el antebrazo cae vertical.', az: -62, y: .62, z: .1, h: 2.1, w: 2.1, s: 1.4 },
  { id: 'dominadas', n: 'Dominadas', mira: 'Comprueba que cuelgas del todo, que la barbilla pasa la barra y que no te balanceas.', az: -152, y: 1.5, z: 0, h: 2.75, w: 1.7, s: 1.5 },
  { id: 'press-militar', n: 'Press militar', mira: 'Mide el bloqueo, el desnivel entre las manos y si echas el tronco hacia atrás.', az: -32, y: 1.14, z: 0, h: 2.8, w: 2.1, s: 1.4 },
  { id: 'kettlebell-swing', n: 'Swing', mira: 'Mide la bisagra de cadera, que la rodilla apenas se mueva y que la espalda siga recta.', az: -78, y: .95, z: .1, h: 2.4, w: 1.9, s: 2 },
  { id: 'arrancada', n: 'Arrancada', mira: 'Sigue la barra pegada al cuerpo, la extensión de cadera y los codos en la recepción.', az: -58, y: 1.14, z: 0, h: 3, w: 2.2, s: 3 },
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
const repPaths = [...$('reps').querySelectorAll('svg')];

$('fichas').innerHTML = EJERCICIOS.map((e, i) => `<button type="button" data-i="${i}" aria-pressed="false">${e.n}</button>`).join('');

/* ---------- Guion: qué se ve en cada punto del scroll ---------- */
const LIMA = '#c6ff3d', ROSA = '#ff3d7f', NOCHE = '#080d1c', TINTA = '#0b1226', AZUL = '#58b6ee', PIEDRA = '#8e98ad', BLANCO = '#ffffff';
// az/el: ángulo de la cámara (0 de frente, -90 de perfil). h/w: metros visibles. sx/sy: desplazamiento en pantalla. v*: en vertical.
// k: punto de la repetición (0 de pie, 1 abajo). mal: espalda redondeada. esp/esq/movil: línea de espalda, esqueleto y teléfono.
const BASE = { az: -90, el: 4, y: .95, z: .05, h: 2.1, w: 2, sx: .2, sy: 0, vh: 2.6, vw: 1.5, vx: 0, vy: .17, k: 1, mal: 0, bg: NOCHE, fig: PIEDRA, disco: PIEDRA, esp: 0, espC: BLANCO, guia: 0, esq: 0, movil: 0, foco: 0, sombra: .3, mus: 0, extra: 0, cifra: 0, cifraC: ROSA, d: 0, ex: 0 };
const GUION = [
  ['inicio', 0, { az: -128, el: 9, k: .8, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 1.85, w: 2.05, y: .9, vw: 1.5, vy: .2, sx: .18 }],
  ['inicio', 1, { az: -118, el: 7, k: .1, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 2.1, y: 1, vy: .2 }],
  ['espejo', 0, { az: 0, el: 3, k: .1, foco: 1, y: .95, w: 2.5, vw: 2.3, h: 2.2, sx: .21 }],
  ['espejo', 1, { az: 0, el: 3, k: 1, mal: 1, foco: 1, y: .9, w: 2.5, vw: 2.3, h: 2.1, sx: .21 }],
  ['perfil', 0, { az: -90, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, h: 1.75, w: 1.9, vw: 1.35, vy: .15 }],
  ['perfil', 1, { az: -80, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, h: 1.6, w: 1.8, vw: 1.3, vy: .15 }],
  ...[.05, 1, .05, 1, .05, 1, .4].map((k, i) => ['repite', i / 6, { az: -90 - i * 3, el: 3, k, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, cifra: 1, cifraC: '#d81e5e', h: 2.3, vh: 2.7, vw: 1.5, vy: .16 }]),
  ['movil', 0, { az: -94.6, vaz: -88.9, vx: .1, el: 3, k: .15, mal: 0, movil: 1, foco: 1, d: 1.35, y: 1, sx: .07, vy: .1 }],
  ['movil', .6, { az: -93.6, vaz: -89.3, vx: .06, el: 2, k: .5, mal: .2, movil: 1, foco: 1, d: 1.0, y: 1, sx: .05, vy: .12 }],
  ['movil', 1, { az: -90, el: 0, k: .9, mal: 1, movil: 1, foco: 1, d: .55, y: 1, sx: 0, vy: 0 }],
  ['mide', 0, { az: -90, el: 0, k: 1, mal: 1, fig: AZUL, disco: LIMA, esp: 1, espC: ROSA, guia: 1, esq: 1, y: .92, vh: 2.9, vy: .05 }],
  ['mide', .5, { az: -90, el: 2, k: .35, mal: 1, fig: AZUL, disco: LIMA, esp: 1, espC: ROSA, guia: 1, esq: 1, y: .95, vh: 2.9, vy: .05 }],
  ['mide', 1, { az: -90, el: 2, k: 1, mal: 1, fig: AZUL, disco: LIMA, esp: 1, espC: ROSA, guia: 1, esq: 1, y: .92, vh: 2.9, vy: .05 }],
  ['corrige', 0, { az: -86, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, h: 1.75, y: .9, vw: 1.35 }],
  ['corrige', .32, { az: -88, el: 2, k: 1, mal: 1, bg: ROSA, fig: TINTA, disco: TINTA, esp: 1, guia: 1, h: 1.7, y: .9, vw: 1.35 }],
  ['corrige', .6, { az: -92, el: 2, k: 1, mal: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 1.7, y: .92, vw: 1.35 }],
  ['corrige', 1, { az: -100, el: 4, k: .3, mal: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 1.95, y: .98, vw: 1.5 }],
  ...[0, 1, 0, 1, 0].map((k, i) => ['cuenta', i / 4, { az: -118 + i * 8, el: 5, k, fig: AZUL, disco: LIMA, esp: 1, espC: LIMA, foco: .8, h: 2.3, vh: 4.4, vw: 1.9, vy: .27, mus: .9 }]),
  ['peso', 0, { az: -34, el: 6, k: 0, bg: LIMA, fig: TINTA, disco: TINTA, cifra: 1, cifraC: '#a9e01c', h: 2.2, w: 2.7, vw: 2.5, vh: 2.9, vy: .19 }],
  ['peso', .45, { az: -40, el: 6, k: 0, extra: 1, bg: LIMA, fig: TINTA, disco: TINTA, cifra: 1, cifraC: '#a9e01c', h: 2.1, w: 2.6, vw: 2.4, vh: 2.9, vy: .19 }],
  ['peso', 1, { az: -62, el: 5, k: .75, extra: 1, bg: LIMA, fig: TINTA, disco: TINTA, cifra: 1, cifraC: '#a9e01c', h: 2, w: 2.4, vw: 1.9, vh: 2.9, vy: .19 }],
  ['ejercicios', 0, { ex: 1, fig: AZUL, disco: LIMA, foco: .8, mus: 1, vy: .2 }],
  ['ejercicios', 1, { ex: 1, fig: AZUL, disco: LIMA, foco: .8, mus: 1, vy: .2 }],
  ['descargar', -1.4, { az: -140, el: 8, k: .5, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 2, w: 2, vw: 1.5, vy: .2 }],
  ['descargar', 0, { az: -140, el: 8, k: .5, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 2, w: 2, vw: 1.5, vy: .2 }],
  ['descargar', 1, { az: -152, el: 6, k: 0, bg: LIMA, fig: TINTA, disco: TINTA, esp: 1, h: 2.1, w: 2, vw: 1.5, vh: 2.9, vy: .19 }],
].map(([sec, at, o]) => ({ sec, at, ...BASE, vaz: o.az ?? BASE.az, ...o }));
const COLORS = ['bg', 'fig', 'disco', 'espC', 'cifraC'];
for (const g of GUION) for (const c of COLORS) g[c] = new THREE.Color(g[c]);

const acts = [...document.querySelectorAll('.acto')].map(el => ({ el, id: el.id, plane: el.firstElementChild }));
let vh = 1, portrait = false, solid = [0, 0];
function measure() {
  vh = acts[0].plane.offsetHeight; portrait = innerWidth < 761 || innerHeight > innerWidth;
  for (const a of acts) { a.top = a.el.offsetTop; a.len = a.el.offsetHeight - vh; }
  for (const g of GUION) { const a = acts.find(x => x.id === g.sec); g.px = a.top + g.at * a.len; }
  const s = document.querySelector('.solido'); solid = [s.offsetTop, s.offsetTop + s.offsetHeight];
}
const progress = (id, y) => { const a = acts.find(x => x.id === id); return (y - a.top) / a.len; };
const st = { ...BASE }; for (const c of COLORS) st[c] = new THREE.Color();
function script(y) {
  let i = 0; while (i < GUION.length - 2 && GUION[i + 1].px <= y) i++;
  const a = GUION[i], b = GUION[i + 1], t = smooth(clamp((y - a.px) / Math.max(1, b.px - a.px)));
  for (const key in BASE) COLORS.includes(key) ? st[key].copy(a[key]).lerp(b[key], t) : st[key] = lerp(a[key], b[key], t);
  st.vaz = lerp(a.vaz, b.vaz, t);
}
// con «reducir movimiento», cada acto es un plano fijo en vez de un recorrido de cámara
function calmY(y) {
  let a = acts[0]; for (const x of acts) if (y >= x.top - vh / 2) a = x;
  const p = (y - a.top) / a.len;
  return a.top + a.len * (a.id === 'corrige' ? (p < .46 ? .2 : .75) : a.id === 'peso' ? .6 : a.id === 'repite' ? 1 / 6 : a.id === 'movil' ? .5 : a.id === 'inicio' ? 0 : a.id === 'ejercicios' ? clamp(p) : 1);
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
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.4, bottom: -1.6, near: 1, far: 9 }); key.shadow.radius = 7; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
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
function paint(id) {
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
  a.needsUpdate = true;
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
    const e = lying(.105, .028, shade.plate, s * .9, 40); e.userData.side = s; bar.add(e); (props.extra ??= []).push(e);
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
const SL = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [6, 7], [7, 8], [9, 10], [10, 11], [6, 9], [6, 12]];
const jp = SK.map(() => new V3()), sp = Array.from({ length: 11 }, () => new V3());

/* Teléfono sobre un trípode, con una pantalla que enseña lo que ve su cámara */
const PW = .135, PH = .285;
function rounded(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
function flat(w, h, r) { const g = new THREE.ShapeGeometry(rounded(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
function setupPhone() {
  phone = new THREE.Group(); phone.rotation.y = -Math.PI / 2; scene.add(phone); phone.userData.mats = [];
  const M = m => { m.transparent = true; phone.userData.mats.push(m); return m; };
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(PW + .012, PH + .012, .026), { depth: .01, bevelSize: .0025, bevelThickness: .0025, bevelSegments: 4, curveSegments: 16 }), M(new THREE.MeshStandardMaterial({ color: '#6f7c99', metalness: .8, roughness: .28 }))); body.position.z = -.0135;
  eyes = new THREE.WebGLRenderTarget(560, 1182, { samples: 4, type: THREE.HalfFloatType });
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
let now, from, mix = 1, exId = 'pm-rumano';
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
  dds.espalda.textContent = curveCm().toFixed(1).replace('.', ',') + ' cm';
}

/* ---------- Bucle ---------- */
let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), sy = scrollY, last = 0, dirty = true, phase = 0, exIdx = -1, theme = '', slow = 0;
const ec = { az: -48, y: .9, z: 0, h: 2.4, w: 2 }, barra = $('barra'), cifra = $('cifra'), meta = document.querySelector('meta[name=theme-color]');
function resize() {
  measure(); dirty = true; if (!R) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && Math.abs(h - H) < 2) return;
  W = w; H = h; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
}
const T = Math.tan(17 * Math.PI / 180), fit = (h, w) => Math.max(h / (2 * T), w / (2 * T * (W / H)));
const phoneAt = () => (portrait ? fit(2.6, 1.5) : fit(2.1, 2)) + .28; // el móvil queda justo delante del plano «Ve lo que tú no ves»

function overlay(y) {
  for (const a of acts) {
    const p = (y - a.top) / a.len, f = .13; let o = clamp((p + .02) / f) * clamp((1.02 - p) / f);
    if (a.id === 'movil') o = clamp((p + .02) / f) * clamp((.84 - p) / f);
    if (a.id === 'inicio') o = clamp((1.02 - p) / .3); if (a.id === 'descargar') o = clamp((p + .3) / .4);
    if (a.o === o) continue; a.o = o; a.plane.style.setProperty('--ver', o.toFixed(3)); a.plane.classList.toggle('fuera', o <= 0);
  }
  const q = progress('cuenta', y); repPaths.forEach((s, i) => { s.style.opacity = clamp((q - .1 - i * .055) * 22, .16, 1); });
  const c = progress('corrige', y); $('antes').style.opacity = clamp((.5 - c) * 12); $('despues').style.opacity = clamp((c - .5) * 12);
  const num = progress('peso', y) > -.4 ? (progress('peso', y) < .3 ? '80' : '82,5') : ['8', '9', '10'][clamp(Math.floor(progress('repite', y) * 3), 0, 2)];
  if (cifra.textContent !== num) { cifra.textContent = num; cifra.style.fontSize = num.length > 2 ? 'min(60vh,46vw)' : num.length > 1 ? 'min(86vh,86vw)' : ''; }
}
function pickExercise(y) {
  const p = progress('ejercicios', y), inside = p > -.25 && y < solid[0] + 10, i = inside ? clamp(Math.floor(p * EJERCICIOS.length), 0, EJERCICIOS.length - 1) : -1;
  if (i === exIdx) return; exIdx = i;
  const id = i < 0 ? 'pm-rumano' : EJERCICIOS[i].id;
  if (i >= 0) { $('queMira').textContent = EJERCICIOS[i].mira; $('fichas').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const f = $('fichas'), b = f.children[i]; f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }
  if (!poses || !fig || id === exId) return;
  from.q.set(now.q); from.h.set(now.h); from.s.set(now.s); from.b.set(now.b); mix = calm ? 1 : 0; exId = id; phase = 0; paint(id);
}
$('fichas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = acts.find(x => x.id === 'ejercicios'); scrollTo({ top: a.top + a.len * (+b.dataset.i + .5) / EJERCICIOS.length, behavior: calm ? 'auto' : 'smooth' }); });

function lights(dark, figC, plateC) {
  shade.fig.color.copy(figC); shade.plate.color.copy(plateC); shade.hemi.intensity = lerp(1.5, 1.15, dark); key.intensity = lerp(2.6, 2.3, dark);
  rimA.intensity = lerp(1.2, 3.4, dark); rimB.intensity = lerp(2.4, 1.5, dark);
}
const cPink = new THREE.Color(ROSA), cLime = new THREE.Color(LIMA), cBlue = new THREE.Color(AZUL), cWhite = new THREE.Color('#fff'), cInk = new THREE.Color(TINTA), css = new THREE.Color();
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
  applyPose(now);
  // objetos que entran y salen
  const F = poses.ej[exId].fijo, want = { sBar: exId !== 'dominadas' && exId !== 'kettlebell-swing', sH: !!F.barraFija, sBench: !!F.banco, sKb: exId === 'kettlebell-swing' };
  let moving = mix < 1;
  for (const [s, o] of [['sBar', 'bar'], ['sH', 'hbar'], ['sBench', 'bench'], ['sKb', 'kb']]) { const g = +want[s]; props[s] = calm ? g : lerp(props[s], g, 1 - Math.exp(-dt * 9)); if (Math.abs(props[s] - g) < .003) props[s] = g; else moving = true; props[o].scale.setScalar(Math.max(.001, props[s])); props[o].visible = props[s] > .02; }
  if (F.barraFija) { props.hbar.position.fromArray(F.barraFija.t); props.hbar.quaternion.fromArray(F.barraFija.t, 3); } if (F.banco) { props.bench.position.fromArray(F.banco.t); props.bench.quaternion.fromArray(F.banco.t, 3); }
  props.extra.forEach(e => { e.visible = st.extra > .01; e.position.x = e.userData.side * lerp(1.32, .9, st.extra); e.scale.setScalar(clamp(st.extra * 2.5)); });
  // cámara
  if (inEx) for (const q in ec) { const d = E[q] - ec[q]; ec[q] = calm ? E[q] : ec[q] + d * (1 - Math.exp(-dt * 4)); if (Math.abs(d) > .002) moving = true; }
  const x = st.ex, L = (a, b) => lerp(a, b, x), az = L(portrait ? st.vaz : st.az, ec.az) * Math.PI / 180, el = L(st.el, 6) * Math.PI / 180, ty = L(st.y, ec.y), tz = L(st.z, ec.z);
  // con el móvil en escena, la distancia se cuenta desde el móvil para poder atravesar la pantalla
  const D = phoneAt(); let dist = fit(L(portrait ? st.vh : st.h, portrait ? ec.h * 1.62 : ec.h), L(portrait ? st.vw : st.w, portrait ? ec.w * .92 : ec.w));
  const m = st.movil; if (m > 0) dist = lerp(dist, D + st.d / m, m);
  const vx = portrait ? st.vx : st.sx, vy = portrait ? st.vy : st.sy;
  cam.position.set(Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, ty, tz);
  cam.setViewOffset(W, H, -vx * W, -vy * H, W, H); cam.updateMatrixWorld();
  // aspecto
  const lum = st.bg.r * .3 + st.bg.g * .6 + st.bg.b * .1, dark = clamp(1 - lum * 5);
  floor.material.opacity = lerp(.3, .55, dark); pool.material.opacity = st.foco * .75 + dark * .2; pool.visible = dark > .02;
  R.shadowMap.needsUpdate = true;
  const gone = clamp((-cam.position.x - D - .03) / .3), pOp = gone * clamp(m * 3 - .4);
  phone.visible = false;
  if (pOp > .01) { // lo que ve la cámara del móvil
    phone.position.set(-D, 1, .05); eyeCam.position.set(-D, 1, .05); eyeCam.lookAt(0, .95, .05); eyeCam.fov = 2 * Math.atan(1.42 / D) * 180 / Math.PI; eyeCam.updateProjectionMatrix();
    lights(1, cBlue, cLime); uni.uMus.value = .0; const bad = st.mal > .5; drawHud(bad); const c = bad ? cPink : cLime;
    spine.look(1, c, c); skel.look(1, cLime, cWhite); R.setRenderTarget(eyes); R.setClearColor(eyeBg, 1); R.clear(); R.render(scene, eyeCam); R.setRenderTarget(null); R.setClearColor(0, 0);
    phone.visible = true; for (const q of phone.userData.mats) q.opacity = pOp;
  }
  lights(dark, st.fig, st.disco); uni.uMus.value = st.mus * smooth(mix);
  spine.look(st.esp * (1 - x), st.espC, lum > .3 && dark < .5 ? cWhite : st.espC); spine.seg.material.opacity = st.esp * (1 - x); skel.look(st.esq, cLime, cWhite);
  R.render(scene, cam);
  if (st.esq > .3) readings(t);
  return moving || (inEx && !calm);
}
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  const goal = calm ? calmY(scrollY) : scrollY, d = goal - sy;
  if (Math.abs(d) < .3) { if (!dirty) return; sy = goal; } else sy = calm || Math.abs(d) > vh * 8 ? goal : sy + d * (1 - Math.exp(-dt * 7.5));
  dirty = Math.abs(goal - sy) > .3;
  overlay(calm ? scrollY : sy); pickExercise(calm ? scrollY : sy); script(sy);
  css.copy(st.bg); const bg = '#' + css.getHexString(); document.body.style.backgroundColor = bg;
  const lum = st.bg.r * .3 + st.bg.g * .6 + st.bg.b * .1, over = scrollY > solid[0] - 40 && scrollY < solid[1] - 40, light = over || lum > .16;
  barra.classList.toggle('claro', !light); barra.classList.toggle('fondo', over); if (theme !== (over ? '#ffffff' : bg)) meta.content = theme = over ? '#ffffff' : bg;
  cifra.style.opacity = st.cifra; if (st.cifra > 0) { cifra.style.color = '#' + st.cifraC.getHexString(); cifra.style.transform = portrait ? 'translateY(3%)' : 'translateX(19%)'; }
  if (!fig || (scrollY > solid[0] && scrollY < solid[1] - vh * 1.1)) return;
  if (render(t, dt)) dirty = true;
  // si el móvil no llega, baja la resolución antes que la fluidez
  if (dt > .024 && dt < .05) { if (++slow > 40 && dpr > 1.1) { dpr = Math.max(1, dpr - .35); slow = 0; W = 0; resize(); } } else slow = Math.max(0, slow - .5);
}

/* ---------- Arranque ---------- */
addEventListener('resize', resize); addEventListener('load', resize); document.fonts?.ready.then(resize);
measure(); requestAnimationFrame(frame);
const model = () => new Promise((ok, ko) => new GLTFLoader().load('assets/atleta.glb', ok, undefined, () => import('./assets/atleta_glb.js').then(m => new GLTFLoader().parse(Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer, '', ok, ko)).catch(ko)));
try {
  build();
  const [g, p] = await Promise.all([model(), fetch('assets/poses.json').then(r => r.json()), document.fonts?.load('700 40px "Barlow Condensed"')]);
  poses = p; setupFigure(g); setupProps(); setupPhone(); spine = new Lines(11, 11, .0055, .0125); skel = new Lines(SL.length, SK.length, .0065, .017); now = buf(); from = buf(); paint(exId); W = 0; exIdx = -2; resize();
  canvas.classList.add('lista');
  if (location.hostname === 'localhost') window.__web = { st, curveCm, render, script, get sy() { return sy; }, acts };
} catch (e) { console.warn('Sin escena 3D:', e); } // sin WebGL quedan los colores y el texto
