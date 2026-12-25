// Genera thumbs/*.webp (figura 3D de cada ejercicio, fondo transparente) y thumbs.js (medidas y línea de la espalda).
// Volver a lanzarlo al añadir ejercicios o cambiar sus poses. Necesita Playwright con Chromium.
// Uso: node scripts/miniaturas.cjs [id…]  (con ids, solo regenera esos)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const only = process.argv.slice(2), root = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const srv = http.createServer((q, s) => {
  const u = q.url.split('?')[0], f = path.join(root, u === '/' ? 'index.html' : u);
  fs.readFile(f, (e, b) => {
    if (e) { s.writeHead(404); return s.end(); }
    if (u === '/app.js') b = b + '\n;window.__mini={maniInner,EX_MUSCLES,EXERCISES,DEMO_OF};';
    if (u === '/mani3d.js') b = String(b).replace('const grid = ', 'const grid = this.grid = ').replace('const disc = ', 'const disc = this.disc = ') + '\nexport { THREE };';
    s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(b);
  });
}).listen(0);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await br.newPage({ viewport: { width: 1000, height: 1000 } });
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__mini);
  const list = await p.evaluate(async () => {
    const m = window.__m = await import('/mani3d.js');
    document.body.innerHTML = '<canvas id="c" style="position:fixed;left:0;top:0;width:1000px;height:1000px"></canvas>';
    const i = window.__i = new m.Demo3D(document.getElementById('c')); await i.ready; i.grid.visible = i.disc.visible = false;
    return window.__mini.EXERCISES.filter(e => !e.nodemo).map(e => e.id);
  }).then(l => only.length ? l.filter(id => only.includes(id)) : l);
  const out = path.join(root, 'thumbs'); if (!only.length) fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const meta = only.length ? (await import(path.join(root, 'thumbs.js'))).THUMBS : {};
  for (const id of only) { delete meta[id + '-mal']; fs.rmSync(path.join(out, id + '-mal.webp'), { force: true }); }
   let bytes = 0;
  for (const id of list) {
    const r = await p.evaluate(async id => {
      const { maniInner, EX_MUSCLES, EXERCISES } = window.__mini, V = window.__m.THREE.Vector3, Q = window.__m.THREE.Quaternion, i = window.__i;
      const e0 = EXERCISES.find(e => e.id === id), side = ['deadlift', 'rdl', 'pull', 'row', 'swing'].includes(e0.fig) && !window.__mini.DEMO_OF[id], bent = !!(e0.spine || e0.backNA) && (side || e0.fig === 'squat');
      const ex = side ? { ...e0, ang: 90 } : e0, res = {};
      // en los remos, a medio tirón: al final el codo lejano asoma por detrás de la espalda y parece un bulto
      const pose = ['snatch', 'clean', 'jerk', 'deadlift'].includes(ex.fig) ? 0 : ex.id.includes('remo') && ['row', 'cablerow'].includes(ex.fig) ? .35 : 1;
      const shot = async bad => {
        i.exId = null; i.camFit = null; i.painted = null; const o = {};
        maniInner(ex, pose, { ph: 0, out: o }); o.bad = bad ? ['Spine', 'Spine1', 'Spine2'] : [];
        i.frame(o, EX_MUSCLES[id] || { p: [], s: [] });
        if (bad) {
          const w = n => i.B[n].getWorldPosition(new V()), lat = w('LeftUpLeg').sub(w('RightUpLeg')).normalize();
          for (const [n, a] of [['Spine', .12], ['Spine1', .22], ['Spine2', .3], ['Neck', .1]]) { i.rotWorld(i.B[n], new Q().setFromAxisAngle(lat, a)); i.root.updateMatrixWorld(true); }
          i.r.render(i.scene, i.cam);
        }
        const C = i.canvas, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = C.width; c.height = C.height; x.drawImage(C, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
        for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) if (d[(y * c.width + k) * 4 + 3] > 8) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(1, 560 / Math.max(w, h)), W = Math.round(w * s), H = Math.round(h * s);
        let line = null;
        if (side) { // borde de la espalda: el punto más alto del tronco (sin brazos ni discos, que lo tapan en los remos) entre la cadera y el cuello
          const pj = v => { v.project(i.cam); return [(v.x + 1) / 2 * c.width, (1 - v.y) / 2 * c.height]; }, px = n => pj(i.B[n].getWorldPosition(new V()))[0], a = px('Hips'), b = px('Neck');
          if (Math.abs(b - a) > 90) {
            const sf = i.surf, ps = sf.geometry.attributes.position, top = new Float32Array(c.width).fill(1e9), v = new V();
            sf.skeleton.update();
            for (let k = 0; k < ps.count; k++) { if (!/^(Hips|Spine\d?|Neck)$/.test(i.vb[k].b)) continue; v.fromBufferAttribute(ps, k); sf.applyBoneTransform(k, v); const [X, Y] = pj(v.applyMatrix4(sf.matrixWorld)), r = Math.round(X); if (r >= 0 && r < c.width) top[r] = Math.min(top[r], Y); }
            line = [];
            for (let k = 0; k < 9; k++) { const X = Math.round(a + (b - a) * (.12 + .84 * k / 8)); let y = 1e9; for (let q = -7; q <= 7; q++) y = Math.min(y, top[X + q] ?? 1e9); if (y < 1e9) line.push([Math.round((X - x0) * s), Math.round((y - y0) * s)]); }
            if (line.length < 7) line = null;
          }
        }
        const o2 = document.createElement('canvas'); o2.width = W; o2.height = H; const y = o2.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, x0, y0, w, h, 0, 0, W, H);
        return { url: o2.toDataURL('image/webp', .8), m: line ? [W, H, line] : [W, H] };
      };
      res.ok = await shot(false); if (bent) res.mal = await shot(true); return res;
    }, id);
    for (const [k, v] of Object.entries(r)) { const n = k === 'ok' ? id : id + '-mal', b = Buffer.from(v.url.split(',')[1], 'base64'); bytes += b.length; fs.writeFileSync(path.join(out, n + '.webp'), b); meta[n] = v.m; }
  }
  fs.writeFileSync(path.join(root, 'thumbs.js'), '// Generado por scripts/miniaturas.cjs: [ancho, alto, línea de la espalda]\nexport const THUMBS = ' + JSON.stringify(meta).replace(/("[^"]+":\[\d+)/g, '\n$1') + ';\n');
  console.log(Object.keys(meta).length, 'miniaturas', (bytes / 1e6).toFixed(1), 'MB'); await br.close(); srv.close();
})();
