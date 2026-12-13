// Demo 3D con un humanoide articulado (X Bot de Mixamo, uso libre de royalties) movido con las
// mismas poses 3D del maniquí: cada hueso se orienta hacia la articulación objetivo.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

let modelP = null;
const loadModel = () => modelP ??= new Promise((ok, ko) => new GLTFLoader().load(new URL('./models/xbot.glb', import.meta.url).href, ok, undefined, ko));

// Huesos por grupo muscular (para teñir lo que trabaja). front: true = cara delantera
const MUS_BONES = {
  cuadriceps: [['UpLeg', 'f']], isquios: [['UpLeg', 'b']], aductores: [['UpLeg', 'i']], gemelos: [['Leg', 'b']],
  gluteo: [['Hips', 'b']], abdomen: [['Spine', 'f'], ['Hips', 'f']], lumbar: [['Spine', 'b']],
  pecho: [['Spine2', 'f']], espalda: [['Spine1', 'b'], ['Spine2', 'b']], trapecio: [['Neck', 'b'], ['Shoulder', 'b']],
  hombros: [['Shoulder', 'a'], ['Arm', 'top']], biceps: [['Arm', 'f']], triceps: [['Arm', 'b']], antebrazo: [['ForeArm', 'a']],
};
const BASE = new THREE.Color('#58b6ee'), LIME = new THREE.Color('#c6ff3d'), RED = new THREE.Color('#ff2d55'), DARK = new THREE.Color('#0b1a33');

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
      if (bad.some(j => v.full === j)) c.copy(RED);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }
  // J: articulaciones del maniquí ([lat, y hacia abajo, delante]), low: altura del suelo en esas unidades
  pose(J, low, ang) {
    if (!this.root) return;
    const B = this.B; for (const b of Object.values(B)) b.quaternion.copy(b.userData.q0);
    const leg = (J.hL && J.kL && J.aL) ? Math.hypot(...J.hL.map((v, i) => v - J.kL[i])) + Math.hypot(...J.kL.map((v, i) => v - J.aL[i])) : 40;
    const k = this.legLen / leg, V = q => new THREE.Vector3(q[0] * k, (low - q[1]) * k + .08, q[2] * k), T = {};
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
      const a = T['a' + s]; this.aim(B[m + 'Foot'], B[m + 'Toe_End'], a, a.clone().add(new THREE.Vector3(0, -.03, .18)));
    }
    // agarre: la barra va a las manos, salvo en sentadilla trasera, donde descansa en los trapecios
    this.root.updateMatrixWorld(true);
    let hands = [B.LeftHand, B.RightHand].map(b => b.getWorldPosition(new THREE.Vector3()));
    if (this.bar) {
      const up = nek.clone().sub(pel).normalize(), lat = T.hR.clone().sub(T.hL).normalize(), fwd = new THREE.Vector3().crossVectors(lat, up).normalize();
      let c = hands[0].clone().add(hands[1]).multiplyScalar(.5);
      if (this.grip === 'back') c = B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(-.07)).add(up.clone().multiplyScalar(-.05));
      if (this.grip === 'rack') c = B.Neck.getWorldPosition(new THREE.Vector3()).add(fwd.clone().multiplyScalar(.09)).add(up.clone().multiplyScalar(-.06));
      const gw = this.grip ? .4 : this.fig === 'bench' ? .38 : .24;
      this.barC = c; this.barLat = lat;
      for (const [m, sg] of [['Left', 1], ['Right', -1]]) {
        const g = c.clone().add(lat.clone().multiplyScalar(sg * gw));
        this.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], g, T['e' + (m === 'Left' ? 'R' : 'L')]);
      }
      this.root.updateMatrixWorld(true);
    }
    // dedos cerrados agarrando
    for (const m of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const i of [1, 2, 3]) { const b = B[m + 'Hand' + f + i]; if (b) b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (m === 'Left' ? 1 : -1) * 1.2)); }
    this.root.updateMatrixWorld(true);
    this.hands = [B.LeftHand, B.RightHand].map(b => b.getWorldPosition(new THREE.Vector3()));
    this.T = T; this.k = k; this.low = low;
    // cámara
    const th = ang * Math.PI / 180, c = new THREE.Vector3(0, 0, 0);
    if (!this.camFit) { const ys = Object.values(T).map(v => v.y), xs = Object.values(T).map(v => v.x), zs = Object.values(T).map(v => v.z); this.camFit = { cy: (Math.max(...ys) + .15) / 2, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cz: (Math.min(...zs) + Math.max(...zs)) / 2, h: Math.max(...ys) + .35, w: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs), this.bar ? 2.2 : 0) + .3 }; this.camFit.cx = this.bar ? 0 : this.camFit.cx; }
    const f = this.camFit; c.set(f.cx, f.cy, f.cz);
    const dist = Math.max(f.h, f.w * .75) / (2 * Math.tan(this.cam.fov * Math.PI / 360)) * 1.18;
    this.cam.position.set(c.x - Math.sin(th) * dist * .94, c.y + dist * .3, c.z + Math.cos(th) * dist * .94); this.cam.lookAt(c);
  }
  // IK de dos huesos: lleva la mano a g manteniendo el codo hacia el lado del codo del maniquí (pole)
  ik(a, b, c, g, pole) {
    a.updateWorldMatrix(true, true);
    const pa = a.getWorldPosition(new THREE.Vector3()), pb = b.getWorldPosition(new THREE.Vector3()), pc = c.getWorldPosition(new THREE.Vector3());
    const l1 = pa.distanceTo(pb), l2 = pb.distanceTo(pc), d = Math.min(l1 + l2 - 1e-3, Math.max(1e-3, pa.distanceTo(g)));
    const dir = g.clone().sub(pa).normalize(), pl = pole.clone().sub(pa); pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize();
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
    this.rotWorld(bone, new THREE.Quaternion().setFromUnitVectors(pc, pt));
  }
  rotWorld(bone, q) {
    const wq = bone.getWorldQuaternion(new THREE.Quaternion()), pq = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(pq.invert().multiply(q.multiply(wq)));
    bone.updateWorldMatrix(false, true);
  }
  propsFor(fig, eq) {
    const key = fig + '|' + eq; if (key === this.propKey) return; this.propKey = key;
    this.props.clear();
    const metal = new THREE.MeshStandardMaterial({ color: '#cfd8ea', metalness: .8, roughness: .3 }), plate = new THREE.MeshStandardMaterial({ color: '#c6ff3d', roughness: .4, emissive: '#3d5a00', emissiveIntensity: .4 });
    if (eq === 'barra') {
      const bar = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 2.1, 16), metal); shaft.rotation.z = Math.PI / 2; bar.add(shaft);
      for (const x of [-.82, .82]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.225, .225, .06, 40), plate); p.rotation.z = Math.PI / 2; p.position.x = x; bar.add(p); }
      bar.userData.bar = true; this.props.add(bar); this.bar = bar;
    } else this.bar = null;
    if (fig === 'bench') {
      const m = new THREE.MeshStandardMaterial({ color: '#1c2a48', roughness: .7 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, 1.2), m); top.userData.bench = true; this.props.add(top); this.bench = top;
      for (const z of [-.45, .4]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .05), m); l.userData.leg = z; this.props.add(l); }
    } else this.bench = null;
  }
  frame(out, mus) {
    if (!this.root) return false;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (w && (w !== this.w || h !== this.h)) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    if (out.id !== this.exId) { this.exId = out.id; this.camFit = null; }
    this.grip = out.grip; this.fig = out.fig;
    this.propsFor(out.fig, out.eq);
    this.pose(out.J, out.low, out.ang);
    this.paint(mus, out.bad || []);
    if (this.bar) { this.bar.position.copy(this.barC); this.bar.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), this.barLat); }
    if (this.bench) {
      const t = this.T, y = Math.min(t.hL.y, t.sL.y) - .07, z = (t.hL.z + t.sL.z) / 2 - .05;
      this.bench.position.set(0, y, z);
      for (const o of this.props.children) if (o.userData.leg != null) o.position.set(0, (y - .04) / 2, z + o.userData.leg);
      for (const o of this.props.children) if (o.userData.leg != null) o.scale.y = Math.max(.01, y - .04);
    }
    this.r.render(this.scene, this.cam);
    return true;
  }
  // posición en pantalla (px del canvas) de una articulación del maniquí
  screen(n) {
    const T = this.T; if (!T) return null;
    const v = (n === 'hip' ? T.hL : T[n]); if (!v) return null;
    const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h];
  }
}
