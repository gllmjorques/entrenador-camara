// Demo 3D con un humanoide articulado (X Bot de Mixamo, uso libre de royalties) movido con las
// mismas poses 3D del maniquí: cada hueso se orienta hacia la articulación objetivo.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

let modelP = null;
// el .glb; si no se puede servir (vista previa), el mismo modelo embebido en un módulo JS
const loadModel = () => modelP ??= new Promise((ok, ko) => new GLTFLoader().load(new URL('./models/fitmale.glb', import.meta.url).href, ok, undefined, () =>
  import('./models/fitmale_glb.js').then(m => { const b = Uint8Array.from(atob(m.default), c => c.charCodeAt(0)); new GLTFLoader().parse(b.buffer, '', ok, ko); }).catch(ko)));

// Huesos por grupo muscular (para teñir lo que trabaja). front: true = cara delantera
const MUS_BONES = {
  cuadriceps: [['UpLeg', 'f']], isquios: [['UpLeg', 'b']], aductores: [['UpLeg', 'i']], gemelos: [['Leg', 'b']],
  gluteo: [['Hips', 'b']], abdomen: [['Spine', 'f'], ['Hips', 'f']], lumbar: [['Spine', 'b']],
  pecho: [['Spine2', 'f']], espalda: [['Spine1', 'b'], ['Spine2', 'b']], trapecio: [['Neck', 'b'], ['Shoulder', 'b']],
  hombros: [['Shoulder', 'a'], ['Arm', 'top']], biceps: [['Arm', 'f']], triceps: [['Arm', 'b']], antebrazo: [['ForeArm', 'a']],
};
const BASE = new THREE.Color('#58b6ee'), LIME = new THREE.Color('#c6ff3d'), RED = new THREE.Color('#ff2d55'), DARK = new THREE.Color('#0b1a33');

const HACK_T = .3; // inclinación de la plataforma de la hack
export class Demo3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, 1, .05, 50);
    this.scene.add(new THREE.HemisphereLight('#bfefff', '#0a1430', 1.6));
    const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(2, 4, 3); this.scene.add(key);
    const rim = new THREE.DirectionalLight('#22e3ff', 3.2); rim.position.set(-3, 2.5, -3); this.scene.add(rim);
    const rim2 = new THREE.DirectionalLight('#c6ff3d', 1.2); rim2.position.set(3, 1.5, -2.5); this.scene.add(rim2);
    // suelo de laboratorio
    const grid = new THREE.GridHelper(3, 12, 0x22e3ff, 0x22e3ff); grid.material.transparent = true; grid.material.opacity = .22; this.scene.add(grid);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(.75, 48), new THREE.MeshBasicMaterial({ color: 0x22e3ff, transparent: true, opacity: .1 })); disc.rotation.x = -Math.PI / 2; disc.position.y = .002; this.scene.add(disc);
    this.props = new THREE.Group(); this.scene.add(this.props);
    this.ready = loadModel().then(g => this.setup(g));
  }
  setup(g) {
    const root = g.scene; this.root = root; this.scene.add(root);
    this.B = {}; root.traverse(o => { if (o.isBone) this.B[o.name.replace('mixamorig', '')] = o; });
    for (const b of Object.values(this.B)) b.userData.q0 = b.quaternion.clone();
    this.hips0 = this.B.Hips.position.clone();
    root.updateMatrixWorld(true);
    const wp = n => this.B[n].getWorldPosition(new THREE.Vector3());
    this.legLen = wp('LeftUpLeg').distanceTo(wp('LeftLeg')) + wp('LeftLeg').distanceTo(wp('LeftFoot'));
    root.traverse(o => {
      if (!o.isSkinnedMesh) return;
      if (o.name === 'Beta_Joints') { o.material = new THREE.MeshStandardMaterial({ color: DARK, roughness: .5, metalness: .3 }); return; }
      const geo = o.geometry, n = geo.attributes.position.count;
      if (!geo.attributes.normal) geo.computeVertexNormals();
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      o.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .15, emissive: new THREE.Color('#0a2c48'), emissiveIntensity: .6 });
      this.surf = o;
      // hueso dominante por vértice y lado (delante/detrás/dentro) en la pose de reposo
      const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, pos = geo.attributes.position, nor = geo.attributes.normal, bones = o.skeleton.bones;
      this.vb = new Array(n);
      for (let i = 0; i < n; i++) {
        let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
        const name = bones[best].name.replace('mixamorig', ''), side = name.startsWith('Left') ? 1 : name.startsWith('Right') ? -1 : 0;
        const nz = nor.getZ(i), nx = nor.getX(i), ny = nor.getY(i);
        this.vb[i] = { b: name.replace(/^(Left|Right)/, ''), full: name, f: nz > .25, bk: nz < -.25, in: side ? nx * side < -.3 : false, top: ny > .3, side };
      }
      // cuerpo atlético: más hombro, pecho, espalda y brazo; cadera más estrecha (mezclando los pesos de piel)
      const AMT = { Spine2: .03, Spine1: .016, Neck: .018, Shoulder: .034, Arm: .024, ForeArm: .013, UpLeg: .008, Leg: .006 };
      if (o.name === 'Fit_Body') geo.userData.athletic = true;
      if (!geo.userData.athletic) for (let i = 0; i < n; i++) {
        let a = 0, hip = 0;
        for (let k = 0; k < 4; k++) {
          const w = sw.getComponent(i, k); if (!w) continue;
          const bn = bones[si.getComponent(i, k)].name.replace('mixamorig', '').replace(/^(Left|Right)/, '');
          a += w * (AMT[bn] || 0); if (bn === 'Hips') hip += w;
        }
        const nl = Math.hypot(nor.getX(i), nor.getY(i), nor.getZ(i)) || 1, nx = nor.getX(i) / nl, ny = nor.getY(i) / nl, nz = nor.getZ(i) / nl;
        if (this.vb[i].b === 'Spine2' && nz > .3) a += .012;           // pectoral
        if (this.vb[i].b === 'Arm' && Math.abs(nz) > .3) a += .006;     // bíceps y tríceps
        if (this.vb[i].b === 'Leg' && nz < -.3) a += .01;              // gemelo
        pos.setXYZ(i, pos.getX(i) * (1 - .17 * hip) + nx * a, pos.getY(i) + ny * a, pos.getZ(i) + nz * a * (1 - .4 * hip));
      }
      geo.userData.athletic = true; pos.needsUpdate = true; geo.computeBoundingSphere();
    });
    this.paint({ p: [], s: [] }, []);
  }
  paint(mus, bad) {
    if (!this.surf) return;
    const key = JSON.stringify([mus, bad]); if (key === this.painted) return; this.painted = key;
    const col = this.surf.geometry.attributes.color, lvl = new Map();
    for (const [id, l] of [...mus.s.map(x => [x, 1]), ...mus.p.map(x => [x, 2])]) for (const [b, sd] of MUS_BONES[id] || []) lvl.set(b + sd, Math.max(lvl.get(b + sd) || 0, l));
    const c = new THREE.Color();
    for (let i = 0; i < this.vb.length; i++) {
      const v = this.vb[i]; let l = 0;
      for (const sd of ['a', v.f && 'f', v.bk && 'b', v.in && 'i', v.top && 'top']) if (sd) l = Math.max(l, lvl.get(v.b + sd) || 0);
      c.copy(BASE); if (l) c.lerp(LIME, l === 2 ? .92 : .45);
      if (bad.some(j => v.full === j)) c.lerp(RED, .85);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }
  // J: articulaciones del maniquí ([lat, y hacia abajo, delante]), low: altura del suelo en esas unidades
  pose(J, low, ang) {
    if (!this.root) return;
    const B = this.B; for (const b of Object.values(B)) b.quaternion.copy(b.userData.q0);
    // escala fija: los dibujos 2D no conservan el largo de pierna en todas las poses
    const k = this.legLen / 39, V = q => new THREE.Vector3(q[0] * k, (low - q[1]) * k + .08, q[2] * k), T = {};
    for (const n in J) T[n] = V(J[n]);
    const mid = (a, b) => a.clone().add(b).multiplyScalar(.5), pel = mid(T.hL, T.hR), nek = mid(T.sL, T.sR);
    // cadera: posición y orientación (arriba = hacia el cuello, lateral = de cadera izquierda a derecha)
    this.root.updateMatrixWorld(true);
    const hp = B.Hips.parent.worldToLocal(pel.clone().add(new THREE.Vector3(0, .03, 0)));
    B.Hips.position.copy(hp);
    this.aim(B.Hips, B.Neck, pel, nek);
    this.twist(B.Hips, B.LeftUpLeg, B.RightUpLeg, T.hR.clone().sub(T.hL), nek.clone().sub(pel));
    this.aim(B.Spine, B.Neck, pel, nek);
    this.aim(B.Neck, B.HeadTop_End, nek, T.h.clone().add(T.h.clone().sub(nek).multiplyScalar(.35)));
    // modelo izquierda = maniquí R (el maniquí tiene la izquierda en x negativa)
    for (const [m, s] of [['Left', 'R'], ['Right', 'L']]) {
      this.aim(B[m + 'Arm'], B[m + 'ForeArm'], T['s' + s], T['e' + s]);
      this.aim(B[m + 'ForeArm'], B[m + 'Hand'], T['e' + s], T['w' + s]);
      this.aim(B[m + 'UpLeg'], B[m + 'Leg'], T['h' + s], T['k' + s]);
      this.aim(B[m + 'Leg'], B[m + 'Foot'], T['k' + s], T['a' + s]);
      // pie: hacia delante de pie; con la pierna tumbada (flexiones, plancha), punta apoyada en el suelo
      const a = T['a' + s], dl = a.clone().sub(T['k' + s]).normalize();
      this.aim(B[m + 'Foot'], B[m + 'Toe_End'], a, this.hang ? a.clone().add(dl.clone().multiplyScalar(.18)) : this.fig === 'hack' ? a.clone().add(new THREE.Vector3(0, -.03 + .18 * HACK_T, .18)) : Math.abs(dl.y) < .55 ? a.clone().add(new THREE.Vector3(0, -.16, 0)).add(dl.multiplyScalar(.06)) : a.clone().add(new THREE.Vector3(0, -.03, .18)));
    }
    // apoyo: los pies (o lo que toque el suelo) a ras de suelo; colgado, las manos a la altura de la barra
    this.root.updateMatrixWorld(true);
    {
      const wb = n => B[n].getWorldPosition(new THREE.Vector3());
      let dy;
      if (this.hang) dy = this.hang - (wb('LeftHand').y + wb('RightHand').y) / 2;
      else {
        let mn = Infinity;
        for (const [n, o] of [['LeftToe_End', .02], ['RightToe_End', .02], ['LeftFoot', .08], ['RightFoot', .08], ['LeftHand', .03], ['RightHand', .03], ['LeftLeg', .06], ['RightLeg', .06], ['Hips', .1], ['HeadTop_End', .02], ['Head', .1], ['LeftForeArm', .04], ['RightForeArm', .04]]) if (B[n] && !(this.seated && /Hips/.test(n))) mn = Math.min(mn, wb(n).y - o);
        dy = .005 - mn;
      }
      B.Hips.position.copy(B.Hips.parent.worldToLocal(wb('Hips').add(new THREE.Vector3(0, dy, 0))));
      for (const n in T) T[n].y += dy;
      this.root.updateMatrixWorld(true);
    }
    // agarre: la barra va a las manos, salvo en sentadilla trasera, donde descansa en los trapecios
    this.root.updateMatrixWorld(true);
    let hands = [B.LeftHand, B.RightHand].map(b => b.getWorldPosition(new THREE.Vector3()));
    if (this.bar) {
      const up = nek.clone().sub(pel).normalize(), lat = T.hR.clone().sub(T.hL).normalize(), fwd = new THREE.Vector3().crossVectors(lat, up).normalize();
      let c = hands[0].clone().add(hands[1]).multiplyScalar(.5);
      // cargada: la barra sigue las muñecas del maniquí (posiciones), no la mano del modelo, que se descontrola cuando el codo va de lado
      if (this.poleP) c = T.wL.clone().add(T.wR).multiplyScalar(.5);
      if (this.rackW) c.lerp(B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(.09)).add(up.clone().multiplyScalar(-.06)), this.rackW);
      if (this.grip === 'back') c = B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(-.13)).add(up.clone().multiplyScalar(-.03));
      if (this.grip === 'rack') c = B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(.09)).add(up.clone().multiplyScalar(-.06));
      const gw = this.grip === 'rack' ? .23 : this.grip ? .4 : ({ bench: .38, snatch: .42, ohs: .42, press: .26, curl: .2, frenchpress: .12, row: .26, raise: .2, calf: .3, lunge: .4 })[this.fig] ?? .24;
      this.barC = c; this.barLat = lat;
      for (const [m, sg] of [['Left', 1], ['Right', -1]]) {
        const g = c.clone().add(lat.clone().multiplyScalar(sg * gw));
        const sh = B[m + 'Arm'].getWorldPosition(new THREE.Vector3());
        // rack: codos altos y hacia delante; trasera: codos abajo y atrás; si no, el codo del maniquí
        const pole = this.poleP ? sh.clone().add(fwd.clone().multiplyScalar(this.poleP[0])).add(up.clone().multiplyScalar(this.poleP[1])).add(lat.clone().multiplyScalar(sg * this.poleP[2])) : this.grip === 'rack' ? sh.clone().add(fwd.clone().multiplyScalar(.3)).add(up.clone().multiplyScalar(-.6)) : this.grip === 'back' ? sh.clone().add(up.clone().multiplyScalar(-.5)).add(fwd.clone().multiplyScalar(-.15)) : T['e' + (m === 'Left' ? 'R' : 'L')];
        const fb = fwd.clone().multiplyScalar(-.7).add(lat.clone().multiplyScalar(sg * .5)).add(up.clone().multiplyScalar(-.5));
        this.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], g, pole, this.poleP ? null : fb);
        // segunda pasada: que la palma (no la muñeca) quede sobre la barra
        this.root.updateMatrixWorld(true);
        const pv = B[m + 'HandMiddle1'].getWorldPosition(new THREE.Vector3()).sub(B[m + 'Hand'].getWorldPosition(new THREE.Vector3())).multiplyScalar(.8);
        this.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], g.clone().sub(pv), pole, this.poleP ? null : fb);
      }
      this.root.updateMatrixWorld(true);
    } else if (this.poleP) {
      // cargada con kettlebell o mancuernas: cada mano va a la muñeca del maniquí, con los codos por fuera en el giro y delante en el rack
      const up = nek.clone().sub(pel).normalize(), lat = T.hR.clone().sub(T.hL).normalize(), fwd = new THREE.Vector3().crossVectors(lat, up).normalize();
      const rk = B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(.12)).add(up.clone().multiplyScalar(-.1));
      for (const [m, sg, s] of [['Left', 1, 'R'], ['Right', -1, 'L']]) {
        const g = T['w' + s].clone();
        if (this.rackW) g.lerp(rk.clone().add(lat.clone().multiplyScalar(sg * .17)), this.rackW);
        const sh = B[m + 'Arm'].getWorldPosition(new THREE.Vector3());
        const pole = sh.clone().add(fwd.clone().multiplyScalar(this.poleP[0])).add(up.clone().multiplyScalar(this.poleP[1])).add(lat.clone().multiplyScalar(sg * this.poleP[2]));
        this.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], g, pole);
      }
      this.root.updateMatrixWorld(true);
    }
    // muñeca estable: fija el giro del antebrazo para que la mano no rote entre fotogramas
    // (prono por defecto: meñique hacia fuera; supino en curl: pulgar hacia fuera)
    {
      const wp = n => B[n].getWorldPosition(new THREE.Vector3());
      const latB = wp('LeftUpLeg').sub(wp('RightUpLeg')).normalize(), sup = this.fig === 'curl';
      const fwdB = new THREE.Vector3().crossVectors(latB, wp('Neck').sub(wp('Hips')).normalize()).normalize();
      for (const m of ['Left', 'Right']) {
        if (!B[m + 'HandPinky1'] || !B[m + 'HandIndex1']) continue;
        const sg = m === 'Left' ? 1 : -1, ax = wp(m + 'Hand').sub(wp(m + 'ForeArm')).normalize();
        // con el brazo hacia el lado (elevaciones, halo) el lateral no sirve de referencia: se mezcla con «hacia atrás» de forma continua
        const c = Math.abs(latB.dot(ax)), w = this.fig === 'raise' ? 1 : Math.min(1, Math.max(0, (c - .5) / .4));
        const out = latB.clone().multiplyScalar((sup ? -sg : sg) * (1 - w)).add(fwdB.clone().multiplyScalar(-w));
        this.twist(B[m + 'ForeArm'], B[m + 'HandPinky1'], B[m + 'HandIndex1'], out, ax);
      }
      this.root.updateMatrixWorld(true);
    }
    // dedos cerrados agarrando
    for (const m of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const i of [1, 2, 3]) { const b = B[m + 'Hand' + f + i]; if (b) { const fx = window.__fax || [0, 0, 1, 1, -1]; b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(fx[0], fx[1], fx[2]), (m === 'Left' ? fx[3] : fx[4]) * 1.2)); } }
    this.root.updateMatrixWorld(true);
    this.hands = [B.LeftHand, B.RightHand].map(b => b.getWorldPosition(new THREE.Vector3()));
    this.T = T; this.k = k; this.low = low;
    // cámara
    const th = ang * Math.PI / 180, c = new THREE.Vector3(0, 0, 0);
    if (!this.camFit) {
      const ps = Object.values(B).map(b => b.getWorldPosition(new THREE.Vector3())), ys = ps.map(v => v.y), xs = ps.map(v => v.x), zs = ps.map(v => v.z);
      const top = Math.max(Math.max(...ys) + .12, ['snatch', 'clean', 'jerk', 'ohs', 'press'].includes(this.fig) ? 2.3 : 0, this.hang ? this.hang + .45 : 0), bot = Math.min(0, ...ys);
      this.camFit = { cy: (top + bot) / 2, cx: this.bar ? 0 : (Math.min(...xs) + Math.max(...xs)) / 2, cz: (Math.min(...zs) + Math.max(...zs)) / 2, h: top - bot + .3, w: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs), this.bar ? 2.2 : 0) + .35 };
    }
    const f = this.camFit; c.set(f.cx, f.cy, f.cz);
    const t2 = 2 * Math.tan(this.cam.fov * Math.PI / 360), dist = Math.max(f.h, f.w * .95) / t2 * 1.22 * ({ pike: 1.6, legcurl: 1.3, frenchpress: 1.2, pistol: 1.2 }[this.fig] || 1);
    this.cam.position.set(c.x - Math.sin(th) * dist * .94, c.y + dist * .3, c.z + Math.cos(th) * dist * .94); this.cam.lookAt(c);
  }
  // IK de dos huesos: lleva la mano a g manteniendo el codo hacia el lado del codo del maniquí (pole)
  ik(a, b, c, g, pole, fb) {
    a.updateWorldMatrix(true, true);
    const pa = a.getWorldPosition(new THREE.Vector3()), pb = b.getWorldPosition(new THREE.Vector3()), pc = c.getWorldPosition(new THREE.Vector3());
    const l1 = pa.distanceTo(pb), l2 = pb.distanceTo(pc), d = Math.min(l1 + l2 - 1e-3, Math.max(1e-3, pa.distanceTo(g)));
    const dir = g.clone().sub(pa).normalize(), pl = pole.clone().sub(pa); pl.sub(dir.clone().multiplyScalar(pl.dot(dir)));
    // con el brazo casi recto el codo del maniquí cae sobre la línea hombro-mano y el codo saltaría de lado: se mezcla con una dirección por defecto
    if (fb) { const fp = fb.clone().sub(dir.clone().multiplyScalar(fb.dot(dir))).normalize(); pl.add(fp.multiplyScalar(.6 * l1)); }
    pl.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const elbow = pa.clone().add(dir.clone().multiplyScalar(x)).add(pl.multiplyScalar(y));
    this.aim(a, b, pa, elbow); this.aim(b, c, elbow, pa.clone().add(dir.multiplyScalar(d)));
  }
  // gira el hueso para que la recta hueso→hijo apunte de a a b
  aim(bone, child, a, b) {
    if (!bone || !child) return;
    bone.updateWorldMatrix(true, true);
    const p0 = bone.getWorldPosition(new THREE.Vector3()), p1 = child.getWorldPosition(new THREE.Vector3());
    const cur = p1.sub(p0).normalize(), tgt = b.clone().sub(a).normalize();
    if (cur.lengthSq() < 1e-6 || tgt.lengthSq() < 1e-6) return;
    this.rotWorld(bone, new THREE.Quaternion().setFromUnitVectors(cur, tgt));
  }
  twist(bone, l, r, tgtLat, up) {
    bone.updateWorldMatrix(true, true);
    const u = up.clone().normalize(), cur = l.getWorldPosition(new THREE.Vector3()).sub(r.getWorldPosition(new THREE.Vector3()));
    const pc = cur.sub(u.clone().multiplyScalar(cur.dot(u))).normalize(), pt = tgtLat.clone().sub(u.clone().multiplyScalar(tgtLat.dot(u))).normalize();
    if (pc.lengthSq() < 1e-6 || pt.lengthSq() < 1e-6) return;
    // giro alrededor del eje u (con setFromUnitVectors, si pc y pt son opuestos, el eje sería cualquiera y el hueso saltaría)
    const ang = Math.atan2(new THREE.Vector3().crossVectors(pc, pt).dot(u), pc.dot(pt));
    this.rotWorld(bone, new THREE.Quaternion().setFromAxisAngle(u, ang));
  }
  rotWorld(bone, q) {
    const wq = bone.getWorldQuaternion(new THREE.Quaternion()), pq = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(pq.invert().multiply(q.multiply(wq)));
    bone.updateWorldMatrix(false, true);
  }
  propsFor(fig, eq) {
    const key = fig + '|' + eq; if (key === this.propKey) return; this.propKey = key;
    this.props.clear(); this.bar = null; this.P = {};
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, ...o });
    const metal = M('#cfd8ea', { metalness: .8, roughness: .3 }), plate = M('#c6ff3d', { roughness: .4, emissive: '#3d5a00', emissiveIntensity: .4 }), dark = M('#1c2a48', { roughness: .7 }), iron = M('#26324a', { metalness: .6, roughness: .35 });
    const cyl = (r, l, m, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, seg), m), box = (x, y, z, m) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), m);
    const add = (k, o) => { this.P[k] = o; this.props.add(o); return o; };
    const NOBAR = ['pushup', 'dip', 'plank', 'pike', 'pullup', 'muscleup', 'frontlever', 'legraise', 'invrow', 'lsit', 'handstand', 'planche'];
    if (eq === 'barra' && !NOBAR.includes(fig)) {
      const bar = new THREE.Group();
      const shaft = cyl(.014, 2.1, metal); shaft.rotation.z = Math.PI / 2; bar.add(shaft);
      for (const x of [-.82, .82]) { const p = cyl(.225, .06, plate, 40); p.rotation.z = Math.PI / 2; p.position.x = x; bar.add(p); }
      this.props.add(bar); this.bar = bar;
    }
    // barra fija (dominadas) o baja (remo australiano), con dos postes
    if (eq === 'barra de dominadas' || eq === 'barra baja' || (['pullup', 'muscleup', 'frontlever'].includes(fig) && eq !== 'máquina') || (fig === 'legraise' && eq === 'barra')) {
      const g = new THREE.Group(), sh = cyl(.018, 1.5, metal); sh.rotation.z = Math.PI / 2; g.add(sh);
      for (const x of [-.75, .75]) { const p = box(.06, 1, .06, iron); p.position.x = x; p.userData.post = true; g.add(p); }
      add('hbar', g);
    }
    // paralelas
    if (eq === 'paralelas' || (['dip', 'lsit'].includes(fig) && eq !== 'máquina' && eq !== 'anillas')) for (const s of ['L', 'R']) {
      const g = new THREE.Group(), sh = cyl(.022, .9, metal); sh.rotation.x = Math.PI / 2; g.add(sh);
      for (const z of [-.38, .38]) { const p = box(.05, 1, .05, iron); p.position.z = z; p.userData.post = true; g.add(p); }
      add('pb' + s, g);
    }
    if (eq === 'mancuernas') for (const s of ['L', 'R']) {
      const g = new THREE.Group(), h = cyl(.016, .15, metal); h.rotation.z = Math.PI / 2; g.add(h);
      for (const x of [-.1, .1]) { const w = cyl(.05, .06, iron, 20); w.rotation.z = Math.PI / 2; w.position.x = x; g.add(w); const r = cyl(.052, .012, plate, 20); r.rotation.z = Math.PI / 2; r.position.x = x * 1.35; g.add(r); }
      add('db' + s, g);
    }
    if (eq === 'kettlebell') for (const s of ['L', 'R']) {
      const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 16), iron); b.scale.y = .92; g.add(b);
      const h = new THREE.Mesh(new THREE.TorusGeometry(.055, .012, 8, 24, Math.PI), metal); h.position.y = .1; g.add(h);
      const band = cyl(.101, .03, plate, 24); band.position.y = .02; g.add(band);
      add('kb' + s, g);
    }
    const TWO = ['fly', 'flyhi', 'flylo', 'cablepress', 'revflystand'];
    if (TWO.includes(fig)) for (const s of ['L', 'R']) {
      add('cab' + s, cyl(.006, 1, M('#22e3ff', { emissive: '#22e3ff', emissiveIntensity: .8 }), 8));
      add('pul' + s, new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 8, 24), iron));
      add('hd' + s, cyl(.016, .13, metal));
      const tw = box(.06, 2.3, .06, iron); tw.position.y = 1.15; add('tw' + s, tw);
    } else if (eq === 'polea' || ['pushdown', 'pulldown', 'cablerow'].includes(fig)) {
      add('cable', cyl(.006, 1, M('#22e3ff', { emissive: '#22e3ff', emissiveIntensity: .8 }), 8));
      add('pulley', new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 8, 24), iron));
      const hd = cyl(.014, 1, metal); add('handle', hd);
    }
    // banco tumbado / asiento / respaldo
    const bench = (len, wd = .3) => { const g = new THREE.Group(), t = box(wd, .08, len, dark); g.add(t); for (const z of [-len / 2 + .1, len / 2 - .1]) { const l = box(.05, 1, .05, iron); l.position.z = z; l.userData.post = true; g.add(l); } return g; };
    if (['bench', 'frenchpress', 'legcurl'].includes(fig)) add('bench', bench(1.2));
    if (fig === 'thrust') add('shb', bench(1, .34));
    if (['abduct', 'adduct', 'legext', 'seatcurl', 'legpress', 'cablerow', 'seatpress', 'seatfly', 'revfly', 'seatcalf'].includes(fig)) { add('seat', bench(.42, .44)); if (['abduct', 'adduct', 'legext', 'seatcurl', 'legpress', 'seatpress', 'seatfly'].includes(fig)) add('back', box(.44, .62, .07, dark)); if (fig === 'revfly') add('chest', box(.36, .5, .07, dark)); }
    // contractora: almohadillas en los antebrazos; press y pájaro en máquina: asas en las manos
    if (fig === 'seatfly') for (const s of ['L', 'R']) add('pad' + s, box(.07, .3, .08, dark));
    if (['seatpress', 'revfly'].includes(fig)) for (const s of ['L', 'R']) add('hd' + s, cyl(.016, .13, metal));
    if (fig === 'seatcalf') add('knee', box(.5, .06, .16, dark));
    if (fig === 'legpress') add('plat', box(.6, .04, .5, iron));
    // sentadilla hack: respaldo con hombreras y asas que sube y baja por dos raíles, y plataforma inclinada para los pies
    if (fig === 'hack') { add('back', box(.4, .78, .07, dark)); add('hplat', box(.62, .04, .46, iron)); for (const s of ['L', 'R']) { add('rail' + s, cyl(.022, 1.5, metal)); add('sp' + s, box(.13, .09, .24, dark)); add('hd' + s, cyl(.016, .13, metal)); } }
  }
  place() {
    const B = this.B, P = this.P, wb = n => B[n].getWorldPosition(new THREE.Vector3()), V3 = THREE.Vector3;
    const Y = new V3(0, 1, 0), floor = (g, top) => { for (const o of g.children) if (o.userData.post) { const h = Math.max(.01, top - .02); o.scale.y = h; o.position.y = -h / 2; } };
    const orient = (o, dir, ax = new V3(1, 0, 0)) => o.quaternion.setFromUnitVectors(ax, dir.clone().normalize());
    const yaw = (o, dir) => { o.rotation.set(0, Math.atan2(dir.x, dir.z), 0); };
    const hL = wb('RightHand'), hR = wb('LeftHand'), hm = hL.clone().add(hR).multiplyScalar(.5);
    const hips = wb('Hips'), neck = wb('Neck'), up = neck.clone().sub(hips).normalize();
    const lat = wb('LeftUpLeg').sub(wb('RightUpLeg')).normalize(), fwd = new V3().crossVectors(lat, up).normalize(), sh0 = wb('LeftArm').add(wb('RightArm')).multiplyScalar(.5);
    const palm = (m) => wb(m + 'HandMiddle1').sub(wb(m + 'Hand')), close = hL.distanceTo(hR) < .22;
    if (P.hbar) { const hd = hR.clone().sub(hL).setY(0), l = hd.length() > .15 ? hd.normalize() : lat.clone().setY(0).normalize(); P.hbar.position.copy(hm).add(new V3(0, .03, 0)); P.hbar.rotation.set(0, Math.atan2(-l.z, l.x), 0); /* la barra va de mano a mano */ floor(P.hbar, P.hbar.position.y); }
    for (const [s, h] of [['L', hL], ['R', hR]]) {
      if (P['pb' + s]) { const f = fwd.clone().setY(0).normalize(); P['pb' + s].position.copy(h).add(new V3(0, -.03, 0)); yaw(P['pb' + s], f); floor(P['pb' + s], P['pb' + s].position.y); }
      const m = s === 'L' ? 'Right' : 'Left', db = P['db' + s], kb = P['kb' + s];
      if (db) { db.visible = !(close && s === 'R'); db.position.copy(close ? hm : h).add(palm(m).multiplyScalar(close ? .6 : 1)); if (close) orient(db, Y); else orient(db, wb(m + 'HandIndex1').sub(wb(m + 'HandPinky1'))); }
      if (kb) { kb.visible = !(close && s === 'R') && !(this.exId === 'kb-paseo-maleta' && s === 'L'); const dir = (close ? hm.clone().sub(wb('LeftForeArm').add(wb('RightForeArm')).multiplyScalar(.5)) : h.clone().sub(wb(m + 'ForeArm'))).normalize(); kb.position.copy(close ? hm : h).add(dir.clone().multiplyScalar(.15)); const ky = dir.clone().negate(), kx = lat.clone().sub(ky.clone().multiplyScalar(lat.dot(ky))); if (kx.lengthSq() < 1e-4) kx.copy(fwd); kx.normalize(); kb.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(kx, ky, new V3().crossVectors(kx, ky))); }
    }
    for (const [s, h] of [['L', hL], ['R', hR]]) {
      const m = s === 'L' ? 'Right' : 'Left', side = Math.sign(h.clone().sub(hips).dot(lat)) || (s === 'L' ? -1 : 1), L2 = lat.clone().multiplyScalar(side);
      if (P['cab' + s]) {
        const f = fwd.clone().setY(0).normalize(), base = hips.clone().setY(0);
        const an = this.fig === 'flyhi' ? base.clone().add(L2.clone().multiplyScalar(1)).setY(2.2) : this.fig === 'flylo' ? base.clone().add(L2.clone().multiplyScalar(.9)).setY(.15)
          : this.fig === 'cablepress' ? base.clone().add(L2.clone().multiplyScalar(.75)).add(f.clone().multiplyScalar(-.7)).setY(sh0.y - .05)
          : this.fig === 'revflystand' ? base.clone().add(L2.clone().multiplyScalar(-.9)).add(f.clone().multiplyScalar(.8)).setY(sh0.y)
          : base.clone().add(L2.clone().multiplyScalar(1.05)).setY(sh0.y);
        const d = an.clone().sub(h); P['cab' + s].position.copy(h).add(d.clone().multiplyScalar(.5)); P['cab' + s].scale.y = d.length(); orient(P['cab' + s], d, Y);
        P['pul' + s].position.copy(an); yaw(P['pul' + s], f);
        P['tw' + s].position.set(an.x, 1.15, an.z); P['tw' + s].position.add(d.clone().setY(0).normalize().multiplyScalar(-.08));
      }
      if (P['hd' + s]) { P['hd' + s].position.copy(h).add(palm(m).multiplyScalar(.8)); orient(P['hd' + s], wb(m + 'HandIndex1').sub(wb(m + 'HandPinky1')), Y); }
      if (P['pad' + s]) { const e = wb(m + 'ForeArm'), mid = e.clone().lerp(h, .45), d = h.clone().sub(e); P['pad' + s].position.copy(mid).add(fwd.clone().multiplyScalar(.05)); orient(P['pad' + s], d, Y); }
    }
    if (P.chest) { P.chest.position.copy(hips).add(up.clone().multiplyScalar(.36)).add(fwd.clone().multiplyScalar(.17)); P.chest.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lat, up, fwd)); }
    if (P.knee) { const kn = wb('LeftLeg').add(wb('RightLeg')).multiplyScalar(.5); P.knee.position.copy(kn).add(new V3(0, .08, 0)); yaw(P.knee, fwd.clone().setY(0)); }
    if (P.cable) {
      const f = fwd.clone().setY(0).normalize();
      // patada de glúteo: el cable va del tobillo de la pierna de trabajo a la polea baja de delante
      if (this.fig === 'kickback') { const ft = wb('RightFoot'), an = ft.clone().add(f.clone().multiplyScalar(.7)).setY(.12), d = an.clone().sub(ft); P.cable.position.copy(ft).add(d.clone().multiplyScalar(.5)); P.cable.scale.y = d.length(); orient(P.cable, d, Y); P.pulley.position.copy(an); yaw(P.pulley, lat); P.handle.position.copy(ft); P.handle.scale.y = .14; orient(P.handle, lat, Y); }
      else {
      const an = this.fig === 'facepull' ? hips.clone().add(f.clone().multiplyScalar(1.3)).setY(neck.y + .12) : this.fig === 'frontraise' ? hips.clone().add(f.clone().multiplyScalar(-.25)).setY(.12) : this.fig === 'pulldown' ? hm.clone().setY(Math.max(hm.y + .4, 2.3)) : this.fig === 'pushdown' ? hm.clone().add(f.clone().multiplyScalar(.25)).setY(2.2) : this.fig === 'cablerow' ? hm.clone().add(f.clone().multiplyScalar(1.1)) : hm.clone().add(f.clone().multiplyScalar(.55)).setY(.12);
      const d = an.clone().sub(hm); P.cable.position.copy(hm).add(d.clone().multiplyScalar(.5)); P.cable.scale.y = d.length(); orient(P.cable, d, Y);
      P.pulley.position.copy(an); yaw(P.pulley, lat);
      const hd = hR.clone().sub(hL), ln = Math.max(.14, hd.length() + .08); P.handle.position.copy(hm); P.handle.scale.y = ln; orient(P.handle, hd.lengthSq() > 1e-4 ? hd : lat, Y);
    }
    }
    const sh = wb('LeftArm').add(wb('RightArm')).multiplyScalar(.5);
    if (P.bench) { const top = Math.min(hips.y, sh.y) - .13, c = hips.clone().add(sh).multiplyScalar(.5), d = sh.clone().sub(hips).setY(0); P.bench.position.set(c.x, top, c.z); yaw(P.bench, d.lengthSq() > 1e-4 ? d : fwd); floor(P.bench, top); }
    if (P.shb) { const top = sh.y - .14; P.shb.position.set(sh.x, top, sh.z); yaw(P.shb, lat); floor(P.shb, top); }
    if (P.seat) { const kn = wb('LeftLeg').add(wb('RightLeg')).multiplyScalar(.5), c = hips.clone().lerp(kn, .3), top = hips.y - .12; P.seat.position.set(c.x, top, c.z); yaw(P.seat, fwd.clone().setY(0)); floor(P.seat, top); }
    if (P.back) { P.back.position.copy(hips).add(up.clone().multiplyScalar(.33)).add(fwd.clone().multiplyScalar(-.15)); P.back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lat, up, fwd)); }
    if (P.hplat) {
      const f = fwd.clone().setY(0).normalize(), ft = wb('LeftFoot').add(wb('RightFoot')).add(wb('LeftToe_End')).add(wb('RightToe_End')).multiplyScalar(.25), n = Y.clone().add(f.clone().multiplyScalar(-HACK_T)).normalize(), q = new THREE.Matrix4();
      P.hplat.position.copy(ft).add(n.clone().multiplyScalar(-.075)); P.hplat.quaternion.setFromRotationMatrix(q.makeBasis(new V3().crossVectors(n, new V3().crossVectors(lat, n)).normalize(), n, new V3().crossVectors(lat, n).normalize()));
      // los raíles no se mueven: pasan por detrás del respaldo y llegan al suelo
      const b = P.back.position.clone().add(fwd.clone().multiplyScalar(-.07)), g = b.clone().add(up.clone().multiplyScalar(-b.y / up.y));
      for (const [s, k] of [['L', -1], ['R', 1]]) {
        P['rail' + s].position.copy(g).add(up.clone().multiplyScalar(.75)).add(lat.clone().multiplyScalar(k * .15)); orient(P['rail' + s], up, Y);
        P['sp' + s].position.copy(wb(k > 0 ? 'LeftArm' : 'RightArm')).add(up.clone().multiplyScalar(.11)).add(lat.clone().multiplyScalar(-k * .03)); P['sp' + s].quaternion.copy(P.back.quaternion);
      }
    }
    if (P.plat) { const ft = wb('LeftToe_End').add(wb('RightToe_End')).multiplyScalar(.5).lerp(wb('LeftFoot').add(wb('RightFoot')).multiplyScalar(.5), .5), n = hips.clone().sub(ft).normalize(); P.plat.position.copy(ft).add(n.clone().multiplyScalar(-.06)); P.plat.quaternion.setFromUnitVectors(Y, n); }
  }
  frame(out, mus) {
    if (!this.root) return false;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (w && (w !== this.w || h !== this.h)) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    if (out.id !== this.exId) { this.exId = out.id; this.camFit = null; }
    this.grip = out.grip; this.fig = out.fig; this.poleP = out.pole; this.rackW = out.rackW || 0;
    const hb = out.eq === 'barra de dominadas' || (['pullup', 'muscleup', 'frontlever'].includes(out.fig) && out.eq !== 'máquina') || (out.fig === 'legraise' && out.eq === 'barra');
    const pb = out.eq === 'paralelas' || (['dip', 'lsit'].includes(out.fig) && !['máquina', 'anillas'].includes(out.eq));
    this.hang = hb ? 2.25 : pb ? 1.15 : 0;
    this.seated = ['abduct', 'adduct', 'legext', 'seatcurl', 'legpress', 'cablerow', 'seatpress', 'seatfly', 'revfly', 'seatcalf'].includes(out.fig);
    this.propsFor(out.fig, out.eq);
    this.pose(out.J, out.low, out.ang);
    this.paint(mus, out.bad || []);
    if (this.bar) { this.bar.position.copy(this.barC); this.bar.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), this.barLat); }
    this.place();
    this.r.render(this.scene, this.cam);
    return true;
  }
  // posición en pantalla (px del canvas) de una articulación del maniquí
  screen(n) {
    if (!this.B || !this.w) return null;
    let b = { h: 'Head', hip: 'Hips' }[n];
    if (!b) { const t = { s: 'Arm', e: 'ForeArm', w: 'Hand', h: 'UpLeg', k: 'Leg', a: 'Foot' }[n[0]]; if (!t) return null; b = (n[1] === 'L' ? 'Right' : 'Left') + t; }
    if (!this.B[b]) return null;
    const p = this.B[b].getWorldPosition(new THREE.Vector3()).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h];
  }

}
