// Convierte los ejercicios de la app en poses ya calculadas para la web (assets/poses.json).
// La web solo interpola giros de huesos, sin cinemática inversa, y por eso va fluida en el móvil.
// Uso, desde la raíz del repo y con Playwright instalado: node web/herramientas/hornear-poses.cjs
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(__dirname, '../assets/poses.json');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' };
// n: fotogramas por repetición. mal: grados (rad) que se dobla cada vértebra en la versión incorrecta
const JOBS = [
  { id: 'pm-rumano', n: 13, brazos: true, mal: { Spine: .16, Spine1: .27, Spine2: .33, Neck: .12 } },
  { id: 'sentadilla', n: 13 }, { id: 'press-banca', n: 11 }, { id: 'dominadas', n: 11 },
  { id: 'press-militar', n: 11 }, { id: 'curl-barra', n: 11 }, { id: 'kettlebell-swing', n: 25 }, { id: 'arrancada', n: 33 },
];

const server = http.createServer((q, s) => {
  const u = q.url.split('?')[0], f = path.join(ROOT, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => {
    if (e) { s.writeHead(404); return s.end(); }
    if (u === '/app.js') b += '\n;window.__t = { maniInner, EX, EX_MUSCLES };';
    if (u === '/mani3d.js') b += '\nexport { THREE };';
    s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(b);
  });
});

server.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 300, height: 300 } });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.addInitScript(() => { localStorage.setItem('pt.obSeen', 'true'); localStorage.setItem('pt.askBody', 'true'); });
  await p.goto(`http://localhost:${server.address().port}/`);
  await p.waitForFunction(() => window.__t);
  const data = await p.evaluate(async JOBS => {
    const { Demo3D, THREE: T } = await import('/mani3d.js');
    document.body.innerHTML = '<canvas id="c" style="width:64px;height:64px"></canvas>';
    const D = new Demo3D(document.getElementById('c')); await D.ready;
    const V = T.Vector3, B = D.B, names = Object.keys(B), r = v => Math.round(v * 1e4) / 1e4, wp = n => B[n].getWorldPosition(new V);
    // línea de la espalda: 11 vértices del borde posterior, de la pelvis a la nuca
    const mesh = D.surf, y0 = wp('Hips').y + .06, y1 = wp('Neck').y + .03, cnt = mesh.geometry.attributes.position.count, v = new V;
    const best = Array.from({ length: 11 }, () => [1e9, 0]);
    for (let i = 0; i < cnt; i++) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      if (Math.abs(v.x) > .035) continue;
      best.forEach((e, k) => { const s = Math.abs(v.y - (y0 + (y1 - y0) * k / 10)) * 4 + Math.abs(v.x) * 2 + v.z; if (s < e[0]) { e[0] = s; e[1] = i; } });
    }
    const spine = () => best.flatMap(([, i]) => mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).toArray().map(r));
    const tr = o => [...o.position.toArray(), ...o.quaternion.toArray()].map(r);
    const snap = () => ({ q: names.map(n => B[n].quaternion.toArray().map(r)), h: B.Hips.position.toArray().map(r), s: spine(), bar: D.bar ? tr(D.bar) : D.P.kbL ? tr(D.P.kbL) : null });
    const out = { huesos: names, ej: {} };
    for (const j of JOBS) {
      const ex = { ...__t.EX(j.id) }, E = out.ej[j.id] = { musculos: __t.EX_MUSCLES[j.id], ok: [] }; if (j.mal) E.mal = [];
      D.camFit = null; D.exId = null;
      for (let f = 0; f < j.n; f++) {
        const k = f / (j.n - 1), o = {}; __t.maniInner(ex, k, { ph: 0, out: o }); D.frame(o, { p: [], s: [] }); D.root.updateMatrixWorld(true);
        if (j.brazos) { // en el peso muerto los brazos van estirados: la barra cuelga de los hombros
          const sh = ['Left', 'Right'].map(m => wp(m + 'Arm')), ha = ['Left', 'Right'].map(m => wp(m + 'Hand'));
          const L = sh[0].distanceTo(wp('LeftForeArm')) + wp('LeftForeArm').distanceTo(ha[0]), dx = ha[0].x - sh[0].x, dz = ha[0].z - sh[0].z;
          const dy = sh[0].y - Math.sqrt((L * .985) ** 2 - dx * dx - dz * dz) - ha[0].y;
          ['Left', 'Right'].forEach((m, i) => D.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], ha[i].setY(ha[i].y + dy), wp(m + 'ForeArm')));
          D.root.updateMatrixWorld(true); D.bar.position.y += dy;
        }
        E.ok.push(snap());
        if (f === 0) {
          const st = E.fijo = {};
          if (D.P.hbar) st.barraFija = { t: tr(D.P.hbar) };
          if (D.P.bench) st.banco = { t: tr(D.P.bench) };
        }
        if (!j.mal) continue;
        // espalda redondeada: dobla cada vértebra y vuelve a llevar las manos a la barra, que cuelga de los hombros
        const mid = (a, b) => wp(a).add(wp(b)).multiplyScalar(.5), s0 = mid('LeftArm', 'RightArm'), lat = wp('LeftUpLeg').sub(wp('RightUpLeg')).normalize();
        const off = ['Left', 'Right'].map(m => wp(m + 'Hand').sub(s0));
        for (const [n, a] of Object.entries(j.mal)) { D.rotWorld(B[n], new T.Quaternion().setFromAxisAngle(lat, a * (.25 + .75 * k))); D.root.updateMatrixWorld(true); }
        const s1 = mid('LeftArm', 'RightArm'), barD = D.bar.position.clone().sub(s0), tgt = s1.clone().add(barD); tgt.z = tgt.z * .35 + D.bar.position.z * .65; tgt.y = Math.max(.24, tgt.y);
        const mv = tgt.clone().sub(s0).sub(barD);
        ['Left', 'Right'].forEach((m, i) => D.ik(B[m + 'Arm'], B[m + 'ForeArm'], B[m + 'Hand'], s0.clone().add(off[i]).add(mv), wp(m + 'ForeArm')));
        D.root.updateMatrixWorld(true); D.bar.position.copy(tgt);
        E.mal.push(snap());
      }
    }
    return out;
  }, JOBS);
  // los huesos que no se mueven (dedos) se guardan una sola vez por ejercicio
  for (const E of Object.values(data.ej)) {
    const F = [...E.ok, ...(E.mal || [])], mov = data.huesos.map((_, i) => F.some(f => f.q[i].some((x, c) => Math.abs(x - F[0].q[i][c]) > 2e-3)));
    E.quietos = Object.fromEntries(data.huesos.map((_, i) => i).filter(i => !mov[i]).map(i => [i, F[0].q[i]]));
    E.mueve = data.huesos.map((_, i) => i).filter(i => mov[i]);
    for (const f of F) f.q = E.mueve.flatMap(i => f.q[i]);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(data));
  console.log(OUT, Math.round(fs.statSync(OUT).size / 1024) + ' KB');
  await b.close(); server.close();
});
