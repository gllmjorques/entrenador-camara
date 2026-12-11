import { EXERCISES, FIGURES } from './exercises.js';
import { lin } from './exercises.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pt.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pt.' + k, JSON.stringify(v)); } catch { } },
};
const COL = { ok: '#c6f432', mid: '#ffb020', bad: '#ff3d7f', cy: '#22e3ff', vio: '#8f7cff' };
const st = s => s >= 0.8 ? 'ok' : s >= 0.5 ? 'mid' : 'bad';
const scoreCol = v => v >= 80 ? COL.ok : v >= 60 ? COL.mid : COL.bad;
const fmt = (v, u) => v == null || isNaN(v) ? '–' : u === 's' ? v.toFixed(1) + ' s' : u === 'cm' ? Math.round(v) + ' cm' : Math.round(v) + '°';
const norm = c => (c.g < c.b ? '≤ ' : '≥ ') + fmt(c.g, c.u);

/* ---------- Biblioteca ---------- */
const FRONT = {
  press: [{ h: [50, 14], sL: [40, 26], sR: [60, 26], eL: [28, 28], eR: [72, 28], wL: [28, 16], wR: [72, 16], hL: [44, 54], hR: [56, 54], kL: [44, 72], kR: [56, 72], aL: [44, 90], aR: [56, 90] },
          { h: [50, 14], sL: [40, 26], sR: [60, 26], eL: [36, 14], eR: [64, 14], wL: [42, 3], wR: [58, 3], hL: [44, 54], hR: [56, 54], kL: [44, 72], kR: [56, 72], aL: [44, 90], aR: [56, 90] }],
  raise: [{ h: [50, 14], sL: [40, 26], sR: [60, 26], eL: [37, 40], eR: [63, 40], wL: [36, 52], wR: [64, 52], hL: [44, 54], hR: [56, 54], kL: [44, 72], kR: [56, 72], aL: [44, 90], aR: [56, 90] },
          { h: [50, 14], sL: [40, 26], sR: [60, 26], eL: [26, 27], eR: [74, 27], wL: [13, 29], wR: [87, 29], hL: [44, 54], hR: [56, 54], kL: [44, 72], kR: [56, 72], aL: [44, 90], aR: [56, 90] }],
};
const SIDE_SEG = [['s', 'e', 1], ['e', 'w', 1], ['s', 'hp', 0], ['hp', 'k', 1], ['k', 'a', 1]];
const FRONT_SEG = [['sL', 'sR', 0], ['sL', 'eL', 1], ['eL', 'wL', 1], ['sR', 'eR', 1], ['eR', 'wR', 1], ['sL', 'hL', 0], ['sR', 'hR', 0], ['hL', 'hR', 0], ['hL', 'kL', 1], ['kL', 'aL', 1], ['hR', 'kR', 1], ['kR', 'aR', 1]];
function figPoses(id) { const f = FIGURES[id]; return typeof f === 'string' ? { poses: FRONT[f], seg: FRONT_SEG } : { poses: f, seg: f[0].k2 ? [...SIDE_SEG, ['hp', 'k2', 1], ['k2', 'a2', 1]] : SIDE_SEG }; }
function figSVG(id) {
  const { seg, poses: [a, b] } = figPoses(id);
  const joints = [...new Set(seg.flatMap(s => [s[0], s[1]]))];
  const ln = (P, anim) => seg.map(([p, q, l], i) => `<line ${anim ? `data-i="${i}"` : ''} stroke="${anim ? (l ? COL.ok : COL.bad) : '#1f2c4d'}" x1="${P[p][0]}" y1="${P[p][1]}" x2="${P[q][0]}" y2="${P[q][1]}"/>`).join('');
  return `<svg class="fig" viewBox="-4 0 108 100" data-fig="${id}" aria-hidden="true">
    <g stroke-width="2" stroke-linecap="round">${ln(b)}</g>
    <g stroke-width="2.6" stroke-linecap="round">${ln(a, 1)}</g>
    <circle data-h r="4.8" cx="${a.h[0]}" cy="${a.h[1]}" fill="none" stroke="${COL.cy}" stroke-width="2"/>
    <g fill="#eef3ff">${joints.map(j => `<circle data-j="${j}" r="2.2" cx="${a[j][0]}" cy="${a[j][1]}"/>`).join('')}</g></svg>`;
}
function animateFigures(t) {
  const k = (1 - Math.cos(t / 1100)) / 2;
  for (const svg of document.querySelectorAll('svg[data-fig]')) {
    const { poses: [a, b], seg } = figPoses(svg.dataset.fig);
    const P = n => [a[n][0] + (b[n][0] - a[n][0]) * k, a[n][1] + (b[n][1] - a[n][1]) * k];
    svg.querySelectorAll('line[data-i]').forEach(l => { const [p, q] = seg[l.dataset.i]; const A = P(p), B = P(q); l.setAttribute('x1', A[0]); l.setAttribute('y1', A[1]); l.setAttribute('x2', B[0]); l.setAttribute('y2', B[1]); });
    svg.querySelectorAll('circle[data-j]').forEach(c => { const p = P(c.dataset.j); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); });
    const h = P('h'), c = svg.querySelector('circle[data-h]'); c.setAttribute('cx', h[0]); c.setAttribute('cy', h[1]);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !$('library').hidden) requestAnimationFrame(animateFigures);
}
let filter = 'Todos';
function renderLibrary() {
  const groups = ['Todos', ...new Set(EXERCISES.map(e => e.group))];
  $('filters').innerHTML = groups.map(g => `<button aria-pressed="${g === filter}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
  const hist = store.get('hist', []);
  const recent = hist.slice(-10), avg = recent.length ? Math.round(recent.reduce((s, h) => s + h.avg, 0) / recent.length) : null;
  const lastH = hist.at(-1), lastEx = lastH && EXERCISES.find(e => e.id === lastH.ex);
  $('kpis').innerHTML = `<div><small>Series analizadas</small><span class="num" style="color:var(--cy)">${hist.length}</span><span class="sub">${hist.length ? 'en este dispositivo' : 'aún sin datos'}</span></div>
    <div><small>Nota media de técnica</small><span class="num" style="color:${avg != null ? scoreCol(avg) : 'var(--ink)'}">${avg ?? '–'}</span><span class="sub">${avg != null ? 'últimas ' + recent.length + ' series, sobre 100' : 'sobre 100'}</span></div>
    <div><small>Último entrenamiento</small><span class="num">${lastH ? esc(lastH.date.replace(/\/\d{4}$/, '')) : '–'}</span><span class="sub">${lastEx ? esc(lastEx.name) : 'haz tu primera serie'}</span></div>`;
  const list = EXERCISES.filter(e => filter === 'Todos' || e.group === filter);
  $('count').textContent = list.length + ' ejercicios · ' + list.reduce((a, e) => a + e.checks.length, 0) + ' comprobaciones';
  $('grid').innerHTML = list.map(e => {
    const last = hist.filter(h => h.ex === e.id).at(-1);
    const lastTxt = last ? `${last.weight ? last.weight + ' kg × ' : ''}${last.reps} reps` : 'Sin registros';
    return `<button class="row" data-id="${e.id}">${figSVG(e.id)}
      <span><b>${esc(e.name)}</b><span class="m">${esc(e.group)} · ${esc(e.muscles)} · ${e.checks.length} comprobaciones</span><span class="m2">Vista ${esc(e.view)} · ${esc(lastTxt)}</span></span>
      <span class="c3 m">Vista ${esc(e.view)}</span>
      <span class="c4 m">${esc(lastTxt)}${last ? `<br><span style="color:var(--dim)">${esc(last.date)}</span>` : ''}</span>
      <span class="sc" style="color:${last ? scoreCol(last.avg) : 'var(--dim)'}">${last ? last.avg : '–'}</span>
      <svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></button>`;
  }).join('');
  requestAnimationFrame(animateFigures);
}
$('filters').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { filter = b.dataset.g; renderLibrary(); } });
$('grid').addEventListener('click', e => { const c = e.target.closest('.row'); if (c) openExercise(c.dataset.id); });

/* ---------- Modelo de postura ---------- */
let landmarker = null, lastTs = 0;
async function loadModel() {
  if (landmarker) return landmarker;
  $('loader').hidden = false;
  const { FilesetResolver, PoseLandmarker } = await import('./mp/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(new URL('./mp/wasm', location.href).href);
  // El modelo se lee como .task; donde no se puede servir ese tipo (páginas de Claude) se carga embebido en un .js
  let buf;
  try { const r = await fetch('./models/pose_landmarker_full.task'); if (!r.ok) throw 0; buf = new Uint8Array(await r.arrayBuffer()); }
  catch { const { MODEL_B64 } = await import('./models/pose_model.js'); const s = atob(MODEL_B64); buf = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) buf[i] = s.charCodeAt(i); }
  const opts = d => ({ baseOptions: { modelAssetBuffer: buf, delegate: d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  try { landmarker = await PoseLandmarker.createFromOptions(files, opts('GPU')); }
  catch { landmarker = await PoseLandmarker.createFromOptions(files, opts('CPU')); }
  $('loader').hidden = true;
  return landmarker;
}

/* ---------- Sesión ---------- */
const CONN = [[11, 12, 0], [11, 23, 0], [12, 24, 0], [23, 24, 0], [11, 13, 1], [13, 15, 1], [12, 14, 1], [14, 16, 1], [23, 25, 1], [25, 27, 1], [24, 26, 1], [26, 28, 1], [27, 31, 1], [28, 32, 1]];
const S = { ex: null, stream: null, facing: 'environment', mode: null, running: false, smooth: null, eng: null, reps: [], hist: [], trail: [], lastVT: -1, voice: store.get('voice', true), lostSince: 0, frames: 0, posed: 0, prevPt: null, v: 0, lastCue: null };
const vid = $('vid'), out = $('out'), ctx = out.getContext('2d');

function openExercise(id) {
  const ex = EXERCISES.find(e => e.id === id); S.ex = ex;
  $('library').hidden = true; $('session').hidden = false;
  $('exName').textContent = ex.name;
  $('camHint').textContent = ex.camera;
  $('tips').innerHTML = ex.tips.map(t => `<li>${esc(t)}</li>`).join('');
  const w = store.get('w.' + id, null);
  $('weight').value = w ?? ''; $('weight').closest('label').hidden = !ex.loaded;
  resetSet(); scrollTo(0, 0);
}
function resetSet() {
  const ex = S.ex;
  S.eng = new RepEngine(ex); S.reps = []; S.hist = []; S.trail = []; S.frames = 0; S.posed = 0; S.prevPt = null; S.v = 0; S.lastCue = null;
  $('exMeta').textContent = `vista ${ex.view} · ${ex.group.toLowerCase()} · sin reps aún`;
  $('lastScore').textContent = '–'; $('lastScore').style.color = '';
  $('tabs').innerHTML = ex.phases.map(p => `<span>${esc(p)}</span>`).join('');
  $('reps').innerHTML = [1, 2, 3].map(i => `<div class="rep"><small>rep ${i}</small><div class="num" style="color:var(--dim)">–</div><div class="bars">${ex.checks.map(() => '<i></i>').join('')}</div></div>`).join('');
  $('numsTitle').textContent = 'Cifras de la rep';
  renderNums(null);
  $('checksTitle').textContent = 'Comprobaciones';
  $('checks').innerHTML = ex.checks.map(c => `<li class="wait"><i></i><span>${esc(c.label)}</span><span>esperando</span></li>`).join('');
  $('metrics').innerHTML = ex.show.map(([k, l], i) => `<li><span class="badge" style="${i === 0 ? 'background:var(--vio);color:#fff' : ''}">${i + 1}</span><span>${esc(l)}</span><span class="num" data-k="${k}">–</span></li>`).join('');
  $('banner').hidden = true; $('spd').textContent = '0.00'; $('spdState').textContent = 'quieto';
  $('endBtn').disabled = !S.running;
  setPhase(0); drawGraph();
}
function renderNums(r) {
  const first = S.reps[0];
  const cells = [
    ['Tiempo de subida', r ? r.con.toFixed(1) + ' s' : '…'], ['Tiempo de bajada', r ? r.ecc.toFixed(1) + ' s' : '…'],
    ['Velocidad pico', r ? r.vpk.toFixed(2) + ' m/s' : '…'], ['Velocidad media subida', r ? r.vavg.toFixed(2) + ' m/s' : '…'],
    ['Pausa en el punto final', r ? r.hold.toFixed(1) + ' s' : '…'], ['Pico frente a la rep 1', r && first && first !== r && first.vpk > 0.05 ? ((r.vpk / first.vpk - 1) * 100 > 0 ? '+' : '') + Math.round((r.vpk / first.vpk - 1) * 100) + '%' : '…'],
  ];
  $('nums').innerHTML = cells.map(([l, v]) => `<div><small>${l}</small><span class="num">${v}</span></div>`).join('');
}
function setPhase(i) { [...$('tabs').children].forEach((t, j) => t.classList.toggle('on', j === i)); }
function stopMedia() {
  S.running = false;
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  vid.pause(); vid.removeAttribute('src'); vid.srcObject = null;
}
$('back').onclick = () => { stopMedia(); $('session').hidden = true; $('library').hidden = false; $('emptyStage').hidden = false; out.style.display = 'none'; renderLibrary(); };

async function startCamera() {
  stopMedia();
  try {
    await loadModel();
    S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) {
    $('loader').hidden = true;
    showCue(e.name === 'NotAllowedError' || e.name === 'SecurityError' || !navigator.mediaDevices ? 'Aquí no hay acceso a la cámara. Usa «Analizar vídeo» o abre la app desde su enlace web.' : 'No se pudo abrir la cámara: ' + (e.message || e.name), false, 8000);
    return;
  }
  vid.srcObject = S.stream; S.mode = 'live';
  await vid.play(); begin();
}
async function startFile(file) {
  stopMedia();
  try { await loadModel(); } catch (e) { $('loader').hidden = true; showCue('No se pudo cargar el modelo: ' + e.message, false, 8000); return; }
  vid.src = URL.createObjectURL(file); S.mode = 'file';
  vid.onended = () => { if (S.mode === 'file' && S.running) { S.running = false; endSet(); } };
  await vid.play(); begin();
}
function begin() {
  out.width = vid.videoWidth || 640; out.height = vid.videoHeight || 480;
  out.style.display = 'block'; $('emptyStage').hidden = true;
  $('flipBtn').hidden = S.mode !== 'live';
  S.running = true; resetSet(); S.smooth = null; S.lastVT = -1; $('endBtn').disabled = false;
  showCue(S.mode === 'live' ? 'Colócate: ' + S.ex.camera : 'Analizando vídeo…', true, 3500);
  requestAnimationFrame(loop);
}
$('camBtn').onclick = startCamera;
$('flipBtn').onclick = () => { S.facing = S.facing === 'user' ? 'environment' : 'user'; startCamera(); };
$('file').onchange = e => { const f = e.target.files[0]; if (f) startFile(f); e.target.value = ''; };
$('fileLbl').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
const setVoice = () => { $('voiceBtn').textContent = S.voice ? 'Voz activada' : 'Voz desactivada'; $('voiceBtn').setAttribute('aria-pressed', S.voice); };
$('voiceBtn').onclick = () => { S.voice = !S.voice; store.set('voice', S.voice); setVoice(); }; setVoice();
$('endBtn').onclick = () => endSet();
$('weight').onchange = () => store.set('w.' + S.ex.id, +$('weight').value || null);

function loop() {
  if (!S.running) return;
  if (vid.readyState >= 2 && vid.currentTime !== S.lastVT) {
    S.lastVT = vid.currentTime;
    const ts = Math.max(lastTs + 1, performance.now()); lastTs = ts;
    let res = null;
    try { res = landmarker.detectForVideo(vid, ts); } catch (e) { console.warn(e); }
    const t = S.mode === 'file' ? vid.currentTime : performance.now() / 1000;
    frame(res && res.landmarks && res.landmarks[0], t);
  }
  requestAnimationFrame(loop);
}

function frame(raw, t) {
  const W = out.width, H = out.height, mirror = S.mode === 'live' && S.facing === 'user';
  S.frames++;
  ctx.save(); if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.drawImage(vid, 0, 0, W, H);
  if (!raw) { ctx.restore(); lost(t); return; }
  S.posed++;
  const P = raw.map(p => ({ x: p.x * W, y: p.y * H, v: p.visibility ?? 1 }));
  if (S.smooth) P.forEach((p, i) => { const o = S.smooth[i]; p.x = o.x + (p.x - o.x) * 0.55; p.y = o.y + (p.y - o.y) * 0.55; });
  S.smooth = P;
  const ex = S.ex, m = ex.metrics(P), parts = m.s || m.b;
  const vis = Math.min(...ex.need.map(k => parts[k] ? parts[k].v : 1));
  const sig = ex.sig(m);
  // velocidad vertical estimada del punto de referencia (m/s, positiva hacia arriba)
  const pt = parts[ex.spd];
  if (S.prevPt && t > S.prevPt.t) { const vy = -(pt.y - S.prevPt.y) * parts.K / 100 / (t - S.prevPt.t); S.v += (vy - S.v) * 0.35; }
  S.prevPt = { x: pt.x, y: pt.y, t };
  S.trail.push({ x: pt.x, y: pt.y }); if (S.trail.length > 90) S.trail.shift();
  drawTrail(); drawSkeleton(P); drawMarkers(m, mirror);
  ctx.restore();
  if (vis < 0.45) { lost(t); return; }
  S.lostSince = 0;
  updateLive(m);
  const ev = S.eng.push(t, m, sig, Math.abs(S.v));
  S.hist.push({ t, p: S.eng.p, v: Math.abs(S.v) }); while (S.hist.length && t - S.hist[0].t > 12) S.hist.shift();
  setPhase(S.eng.phase());
  if (ev) onRep(ev);
  drawGraph();
}
function lost(t) {
  if (!S.lostSince) S.lostSince = t;
  if (t - S.lostSince > 1.2) { showCue('No te veo bien. ' + S.ex.camera, false, 2500); S.lostSince = t + 2; }
}
const U = () => Math.max(2, out.width / 260);
function drawSkeleton(P) {
  const s = U(); ctx.lineCap = 'round';
  for (const [a, b, limb] of CONN) {
    if (P[a].v < 0.35 || P[b].v < 0.35) continue;
    ctx.strokeStyle = limb ? COL.ok : COL.bad; ctx.lineWidth = s * 1.5;
    ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke();
  }
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) if (P[i].v > 0.35) {
    ctx.beginPath(); ctx.arc(P[i].x, P[i].y, s * 2.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = s * 0.8; ctx.strokeStyle = '#000'; ctx.stroke();
  }
}
function drawTrail() {
  const s = U(), tr = S.trail; if (tr.length < 2) return;
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  tr.forEach((p, i) => { if (i % 2) return; ctx.globalAlpha = 0.25 + 0.75 * i / tr.length; ctx.beginPath(); ctx.arc(p.x, p.y, s * 1.1, 0, 7); ctx.fill(); });
  ctx.globalAlpha = 1;
  const c = tr.at(-1); ctx.strokeStyle = COL.cy; ctx.lineWidth = s * 1.2;
  ctx.beginPath(); ctx.arc(c.x, c.y, s * 6, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(c.x, c.y, s * 3.5, 0, 7); ctx.stroke();
}
function drawMarkers(m, mirror) {
  const parts = m.s || m.b, s = U();
  S.ex.show.forEach(([k, , , j], i) => {
    const p = parts[j]; if (!p || p.v < 0.35) return;
    const x = p.x + s * 14, y = p.y - s * 2;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = s * 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, s * 5.5, 0, 7); ctx.fillStyle = i === 0 ? COL.vio : COL.ok; ctx.fill(); ctx.lineWidth = s * 0.8; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.save(); ctx.translate(x, y); if (mirror) ctx.scale(-1, 1);
    ctx.fillStyle = i === 0 ? '#fff' : '#0b1200'; ctx.font = `700 ${Math.round(s * 7.5)}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), 0, s * 0.4);
    if (i === 0) { const txt = fmt(m[k], S.ex.show[0][2]); ctx.textAlign = 'left'; ctx.font = `700 ${Math.round(s * 10)}px "Barlow Condensed", sans-serif`; const w = ctx.measureText(txt).width; ctx.fillStyle = 'rgba(7,10,18,.85)'; ctx.fillRect(s * 8, -s * 7, w + s * 6, s * 14); ctx.fillStyle = COL.cy; ctx.fillText(txt, s * 11, s * 0.5); }
    ctx.restore();
  });
}
function updateLive(m) {
  for (const el of $('metrics').querySelectorAll('[data-k]')) {
    const def = S.ex.show.find(x => x[0] === el.dataset.k); el.textContent = fmt(m[el.dataset.k], def[2]);
  }
  const v = Math.abs(S.v); $('spd').textContent = v.toFixed(2);
  $('spdState').textContent = v < 0.05 ? 'quieto' : S.v > 0 ? 'subiendo' : 'bajando';
}

/* ---------- Detector de repeticiones ---------- */
class RepEngine {
  constructor(ex) { this.ex = ex; this.state = 'start'; this.frames = []; this.tLeave = 0; this.peak = 0; this.tPeak = 0; this.p = 0; this.ps = null; }
  phase() { if (this.state === 'start') return 0; if (this.state === 'back') return 3; return this.p >= this.peak - 0.06 && this.p > 0.8 ? 2 : 1; }
  push(t, m, sig, spd) {
    const ex = this.ex;
    const pr = Math.max(-0.3, Math.min(1.3, (sig - ex.start) / (ex.end - ex.start)));
    this.ps = this.ps == null ? pr : this.ps + (pr - this.ps) * 0.5; const p = this.p = this.ps;
    const f = { t, p, m, sig, spd };
    if (this.state === 'start') {
      if (p < 0.12) { this.tLeave = t; this.frames = []; }
      this.frames.push(f);
      if (p > 0.3) { this.state = 'go'; this.peak = p; this.tPeak = t; }
      return null;
    }
    this.frames.push(f);
    if (p > this.peak) { this.peak = p; this.tPeak = t; if (this.state === 'back') this.state = 'go'; }
    if (this.state === 'go' && p < this.peak - 0.15) this.state = 'back';
    if (t - this.tLeave > 15) { this.state = 'start'; this.frames = []; return null; }
    if (this.state === 'back' && p < 0.15) {
      const rep = this.finish(t); this.state = 'start'; this.tLeave = t; this.frames = [f];
      return rep;
    }
    return null;
  }
  finish(tEnd) {
    const ex = this.ex, fr = this.frames, tp = this.tPeak, peak = this.peak;
    if (peak < 0.45) return { partial: true };
    const ph1 = tp - this.tLeave, ph2 = tEnd - tp;
    const near = fr.filter(f => f.p >= peak - 0.07);
    const hold = near.length ? near.at(-1).t - near[0].t : 0;
    const vals = (k, ph) => fr.filter(f => !ph || (ph === 1 ? f.t <= tp : f.t >= tp)).map(f => f.m[k]).filter(v => v != null && !isNaN(v));
    const turnF = fr.reduce((a, f) => Math.abs(f.t - tp) < Math.abs(a.t - tp) ? f : a, fr[0]);
    const R = {
      min: (k, ph) => Math.min(...vals(k, ph)), max: (k, ph) => Math.max(...vals(k, ph)),
      range: (k, ph) => { const v = vals(k, ph); return Math.max(...v) - Math.min(...v); },
      mean: (k, ph) => { const v = vals(k, ph); return v.reduce((a, b) => a + b, 0) / (v.length || 1); },
      turn: k => turnF.m[k],
      ecc: ex.concentricFirst ? ph2 : ph1, con: ex.concentricFirst ? ph1 : ph2, hold,
    };
    const cf = fr.filter(f => ex.concentricFirst ? f.t <= tp : f.t >= tp).map(f => f.spd);
    const vpk = cf.length ? Math.max(...cf) : 0, vavg = cf.length ? cf.reduce((a, b) => a + b, 0) / cf.length : 0;
    const checks = ex.checks.map(c => { const v = c.m(R); const s = lin(v, c.g, c.b); return { id: c.id, label: c.label, v, s, w: c.w, cue: typeof c.cue === 'function' ? c.cue(R) : c.cue }; });
    const score = Math.round(100 * checks.reduce((a, c) => a + c.s * c.w, 0) / checks.reduce((a, c) => a + c.w, 0));
    return { score, checks, ecc: R.ecc, con: R.con, hold, vpk, vavg };
  }
}

/* ---------- Feedback por repetición ---------- */
let cueTimer = 0, lastSpeak = 0;
function showCue(text, good, ms = 2600) {
  const c = $('cue'); c.textContent = text; c.className = 'cue on' + (good ? ' good' : '');
  clearTimeout(cueTimer); cueTimer = setTimeout(() => c.classList.remove('on'), ms);
}
function speak(text) {
  if (!S.voice || !('speechSynthesis' in window) || S.mode !== 'live') return;
  const now = performance.now(); if (now - lastSpeak < 1500) return; lastSpeak = now;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.speak(u); } catch { }
}
function onRep(rep) {
  if (rep.partial) { showCue('Rep incompleta, no cuenta: haz el recorrido entero', false); speak('Recorrido incompleto'); return; }
  S.reps.push(rep); const n = S.reps.length, ex = S.ex;
  $('lastScore').textContent = rep.score; $('lastScore').style.color = scoreCol(rep.score);
  $('exMeta').textContent = `vista ${ex.view} · rep ${n}`;
  const worst = rep.checks.filter(c => c.s < 0.7).sort((a, b) => a.s * a.w - b.s * b.w)[0];
  if (worst) { showCue(`Rep ${n}: ${worst.cue}`, false, 3200); speak(`${n}. ${worst.cue}`); }
  else { showCue(`Rep ${n}: ¡muy bien! ${rep.score}/100`, true); speak(String(n)); }
  const b = $('banner'); b.hidden = false; b.className = 'banner' + (worst ? '' : ' good'); b.textContent = worst ? worst.cue : 'Rep limpia: mantén esta técnica';
  $('numsTitle').textContent = `Cifras de la rep ${n}`; renderNums(rep);
  $('checksTitle').textContent = `Comprobaciones rep ${n}`;
  $('checks').innerHTML = rep.checks.map((c, i) => `<li class="${st(c.s)}"><i></i><span>${esc(c.label)}</span><span>${fmt(c.v, ex.checks[i].u)}</span></li>`).join('');
  const shown = Math.max(3, n);
  $('reps').innerHTML = Array.from({ length: shown }, (_, i) => { const r = S.reps[i];
    return `<div class="rep ${i === n - 1 ? 'cur' : ''}"><small>rep ${i + 1}</small><div class="num" style="color:${r ? scoreCol(r.score) : 'var(--dim)'}">${r ? r.score : '–'}</div><div class="bars">${ex.checks.map((c, j) => `<i style="background:${r ? COL[st(r.checks[j].s)] : ''}"></i>`).join('')}</div></div>`; }).join('');
  $('reps').children[n - 1].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function drawGraph() {
  const c = $('graph'), W = c.clientWidth, H = c.clientHeight; if (!W) return;
  const dpr = devicePixelRatio || 1; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const top = 8, mid = H * 0.68, bot = H - 4;
  g.strokeStyle = '#1d2742'; g.lineWidth = 1;
  for (let x = 0; x < W; x += W / 12) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }
  g.setLineDash([2, 4]); [top + 6, mid].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }); g.setLineDash([]);
  g.fillStyle = '#58668c'; g.font = '11px Inter, sans-serif'; g.fillText('final', 4, top + 18); g.fillText('m/s', 4, bot - 4);
  const h = S.hist; if (h.length < 2) return; const tN = h.at(-1).t;
  const X = t => W - (tN - t) / 12 * W, Y = p => mid - Math.max(0, Math.min(1.1, p)) * (mid - top - 6);
  const grad = g.createLinearGradient(0, top, 0, mid); grad.addColorStop(0, 'rgba(34,227,255,.45)'); grad.addColorStop(1, 'rgba(34,227,255,0)');
  g.beginPath(); h.forEach((f, i) => i ? g.lineTo(X(f.t), Y(f.p)) : g.moveTo(X(f.t), Y(f.p)));
  g.strokeStyle = COL.cy; g.lineWidth = 2.2; g.stroke();
  g.lineTo(X(tN), mid); g.lineTo(X(h[0].t), mid); g.closePath(); g.fillStyle = grad; g.fill();
  // velocidad abajo
  const vm = Math.max(0.5, ...h.map(f => f.v));
  g.beginPath(); g.moveTo(X(h[0].t), bot); h.forEach(f => g.lineTo(X(f.t), bot - f.v / vm * (bot - mid - 6))); g.lineTo(X(tN), bot); g.closePath(); g.fillStyle = 'rgba(255,61,127,.7)'; g.fill();
  const cx = X(tN), cy = Y(h.at(-1).p); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 1, top); g.lineTo(cx - 1, bot); g.stroke();
  g.beginPath(); g.arc(cx - 4, cy, 4, 0, 7); g.fillStyle = COL.cy; g.fill(); g.strokeStyle = '#fff'; g.stroke();
}
new ResizeObserver(drawGraph).observe($('graph'));

/* ---------- Informe y recomendación de peso ---------- */
const roundTo = (v, s) => Math.round(v / s) * s;
function recommend(ex, reps, w, rmin, rmax, loss, avg) {
  const n = reps.length;
  if (!n) return null;
  const s = ex.step || 1;
  if (!ex.loaded || !w) {
    if (avg < 60) return { k: 'down', t: 'Variante más fácil', d: 'La técnica se rompe. Usa una versión más sencilla (por ejemplo, flexiones con rodillas apoyadas o inclinadas) hasta dominar el patrón.' };
    if (n >= rmax && avg >= 75) return { k: 'up', t: 'Variante más difícil', d: `Has superado ${rmax} reps con buena técnica. Añade lastre, pausa abajo o una variante más exigente.` };
    if (n < rmin) return { k: 'keep', t: 'Mantén y suma reps', d: `Te quedaste en ${n}. Repite la serie buscando llegar a ${rmin}.` };
    return { k: 'keep', t: 'Mantén la variante', d: `Estás dentro del rango (${rmin}–${rmax}). Intenta 1 o 2 reps más la próxima vez.` };
  }
  if (avg < 60) { const nw = roundTo(w * 0.9, s); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Nota media ${avg}: con este peso la técnica se rompe. Baja un 10% y consolida el movimiento.` }; }
  if (n < rmin) { const nw = roundTo(w * (n < rmin - 2 ? 0.9 : 0.95), s); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Solo ${n} reps para un objetivo de ${rmin}–${rmax}. Baja el peso para entrar en el rango.` }; }
  if (n >= rmax && avg >= 75) {
    const inc = loss < 0.25 ? Math.max(s, roundTo(w * 0.05, s)) : s; const nw = w + inc;
    return { k: 'up', t: `Sube a ${nw} kg`, w: nw, d: `${n} reps con nota ${avg}${loss < 0.25 ? ' y la velocidad apenas cayó: te sobraban reps' : ''}. Sube ${inc} kg en la próxima serie.` };
  }
  if (loss > 0.45) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `La velocidad pico cayó un ${Math.round(loss * 100)}%: estás cerca del fallo. Mantén el peso hasta que salgan más reps.` };
  if (avg < 75) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Reps en rango pero técnica mejorable (nota ${avg}). Corrige los puntos de abajo antes de subir.` };
  return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Dentro del rango. Llega a ${rmax} reps con esta técnica y entonces sube.` };
}
function ring(r, i, ex) {
  const n = r.checks.length, R = 33;
  const ticks = r.checks.map((c, j) => { const a = -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / n; const c1 = Math.cos(a), s1 = Math.sin(a); return `<line x1="${50 + c1 * (R + 6)}" y1="${50 + s1 * (R + 6)}" x2="${50 + c1 * (R + 14)}" y2="${50 + s1 * (R + 14)}" stroke="${COL[st(c.s)]}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
  const arc = 2 * Math.PI * R;
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Rep ${i + 1}: ${r.score} de 100"><circle cx="50" cy="50" r="${R}" fill="#0c111d" stroke="#1d2742" stroke-width="3"/>
    <circle cx="50" cy="50" r="${R}" fill="none" stroke="${scoreCol(r.score)}" stroke-width="3" stroke-dasharray="${arc * r.score / 100} ${arc}" transform="rotate(-90 50 50)" stroke-linecap="round"/>${ticks}
    <text x="50" y="52" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="28" fill="#eef3ff">${r.score}</text><text x="50" y="66" text-anchor="middle" font-family="Inter" font-size="9" fill="#8e9bbd">rep ${i + 1}</text></svg>`;
}
function endSet() {
  S.running = false;
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  const ex = S.ex, reps = S.reps, n = reps.length;
  const w = +$('weight').value || 0, rmin = +$('rmin').value || 8, rmax = Math.max(rmin, +$('rmax').value || 12);
  const date = new Date().toLocaleDateString('es-ES');
  if (!n) {
    $('repWrap').innerHTML = `<div class="rtop"><div><small>Análisis de técnica</small><h1 id="repTitle">${esc(ex.name)}</h1><p>No se ha detectado ninguna repetición completa. Revisa que la cámara vea todo el cuerpo y haz el recorrido entero.</p><p class="note" style="margin-top:8px">${esc(ex.camera)}</p></div></div>`;
    $('report').showModal(); $('repWrap').focus(); return;
  }
  const avg = Math.round(reps.reduce((a, r) => a + r.score, 0) / n);
  const useV = reps.every(r => r.vpk > 0.05);
  const sp = reps.map(r => useV ? r.vpk : 1 / Math.max(0.2, r.con));
  const first = Math.max(...sp.slice(0, 2)), lastS = sp.slice(-2).reduce((a, b) => a + b, 0) / Math.min(2, n);
  const loss = n >= 3 ? Math.max(0, 1 - lastS / first) : 0;
  const rir = n < 3 ? '–' : loss < 0.2 ? '4+' : loss < 0.3 ? '2–3' : loss < 0.45 ? '1–2' : '0–1';
  const rec = recommend(ex, reps, w, rmin, rmax, loss, avg);
  const vavg = reps.reduce((a, r) => a + r.vavg, 0) / n;
  // estado de cada comprobación en la serie
  const sum = ex.checks.map((c, j) => {
    const ss = reps.map(r => r.checks[j].s), vs = reps.map(r => r.checks[j].v);
    const bad = ss.filter(s => s < 0.5).length, mid = ss.filter(s => s >= 0.5 && s < 0.8).length, lim = Math.max(1, Math.ceil(n / 3));
    const status = bad >= lim ? 'bad' : (bad > 0 || mid >= lim) ? 'mid' : 'ok';
    const lo = Math.min(...vs), hi = Math.max(...vs), range = fmt(lo, c.u) === fmt(hi, c.u) ? fmt(lo, c.u) : `${fmt(lo, c.u).replace(/[^\d.,-]+$/, '')}–${fmt(hi, c.u)}`;
    const cost = reps.reduce((a, r) => a + (1 - r.checks[j].s) * c.w, 0);
    return { c, j, ss, vs, bad, mid, status, range, cost, cue: reps.map(r => r.checks[j]).sort((a, b) => a.s - b.s)[0].cue };
  });
  const fixes = sum.filter(x => x.status === 'bad'), borders = sum.filter(x => x.status === 'mid'), good = sum.filter(x => x.status === 'ok');
  const word = { ok: 'en objetivo', mid: 'límite', bad: 'corregir' };
  let verdict;
  if (!fixes.length && !borders.length) verdict = `<b>Veredicto:</b> técnica sólida y repetible. Las ${ex.checks.length} comprobaciones están dentro de objetivo en las ${n} reps.`;
  else {
    verdict = `<b>Veredicto:</b> ${avg >= 80 ? 'buena técnica de base.' : avg >= 60 ? 'técnica aceptable con puntos claros de mejora.' : 'la técnica se rompe en varias reps.'}`;
    if (fixes.length) { const f = fixes.sort((a, b) => b.cost - a.cost)[0]; verdict += ` El error principal aparece en ${f.bad} de ${n} reps: <b>${esc(f.c.label.toLowerCase())}</b> (${f.range}, objetivo ${norm(f.c)}).`; }
    if (borders.length) verdict += ` En el límite: ${borders.map(b => `<b>${esc(b.c.label.toLowerCase())}</b> (${b.range})`).join(', ')}.`;
    if (good.length) verdict += ` Bien: ${good.slice(0, 3).map(g => esc(g.c.label.toLowerCase())).join(', ')}.`;
  }
  if (n >= 3 && loss > 0.2) verdict += ` La velocidad pico cae un ${Math.round(loss * 100)}% hacia el final de la serie.`;
  const next = sum.filter(x => x.status !== 'ok').sort((a, b) => b.cost - a.cost).slice(0, 3);
  const hist = store.get('hist', []); hist.push({ ex: ex.id, date, weight: w, reps: n, avg, rec: rec?.t }); store.set('hist', hist.slice(-200));
  if (rec?.w) store.set('w.' + ex.id, rec.w);
  const past = hist.filter(h => h.ex === ex.id).slice(-6, -1).reverse();
  const repCols = reps.map((_, i) => `<th>Rep ${i + 1}</th>`).join('');
  $('repWrap').innerHTML = `
    <div class="rtop"><div><small>Análisis de técnica</small><h1 id="repTitle">${esc(ex.name)}</h1>
      <p>Vista ${esc(ex.view)}, ${n} reps en una serie${w ? ' con ' + w + ' kg' : ''} · ${date}.<br>Trabaja ${esc(ex.muscles.toLowerCase())}.</p></div>
      <div class="rings">${reps.slice(0, 8).map((r, i) => ring(r, i, ex)).join('')}</div></div>
    <div class="rbody">
      <div class="strip">
        <div><span class="num">${n}</span><small>reps analizadas, cada fotograma</small></div>
        <div><span class="num" style="color:${scoreCol(avg)}">${avg}</span><small>nota media sobre 100 (${reps.slice(0, 6).map(r => r.score).join(', ')}${n > 6 ? '…' : ''})</small></div>
        <div class="rec"><span class="num" style="color:var(--vio)">${rec ? esc(rec.t) : '–'}</span><small>recomendación para la siguiente serie</small></div>
        <div><span class="num"><span style="color:var(--pink)">${fixes.length}</span> + <span style="color:var(--amb)">${borders.length}</span></span><small>a corregir: ${fixes.length} ${fixes.length === 1 ? 'error' : 'errores'}, ${borders.length} en el límite</small></div>
        <div><span class="num">${vavg.toFixed(2)} m/s</span><small>velocidad media de subida${n >= 3 ? `; el pico cae ${Math.round(loss * 100)}%` : ''}</small></div>
      </div>
      <p class="verdict">${verdict}</p>
      ${rec ? `<div class="recbox ${rec.k}"><span class="ic">${{ up: '↑', down: '↓', keep: '=' }[rec.k]}</span><span class="num">${esc(rec.t)}</span><p>${esc(rec.d)} Reps en reserva estimadas: ${rir}.</p></div>` : ''}
      ${next.length ? `<h3 class="o">Próxima sesión: ${next.length} ${next.length === 1 ? 'cosa' : 'cosas'}</h3><ol class="next">${next.map((x, i) => `<li><span class="num">${i + 1}</span><p><b>${esc(x.cue)}.</b> <span>Ahora ${x.range}; objetivo ${norm(x.c)}.</span></p></li>`).join('')}</ol>` : ''}
      <h3>Qué mostró cada rep</h3>
      <p class="note">Vista ${esc(ex.view)}. Ángulos y tiempos salen directamente de la pose.</p>
      <div class="scroll"><table><thead><tr><th>Comprobación</th>${repCols}<th>Conclusión</th></tr></thead><tbody>
        ${sum.map(x => `<tr><td>${esc(x.c.label)}</td>${x.vs.map((v, i) => `<td class="n" style="color:${COL[st(x.ss[i])]}">${fmt(v, x.c.u)}</td>`).join('')}<td class="c"><span class="dot" style="background:${COL[x.status]}"></span><b>${word[x.status]}</b>, objetivo ${norm(x.c)}${x.bad ? ` · ${x.bad} de ${n} fuera` : ''}</td></tr>`).join('')}
        <tr><td>Tiempo de subida</td>${reps.map(r => `<td class="n">${r.con.toFixed(1)} s</td>`).join('')}<td class="c"><span class="dot" style="background:var(--dim)"></span>dato</td></tr>
        <tr><td>Velocidad pico</td>${reps.map(r => `<td class="n">${r.vpk.toFixed(2)} m/s</td>`).join('')}<td class="c"><span class="dot" style="background:var(--dim)"></span>${n >= 3 ? `cae ${Math.round(loss * 100)}% al final${loss > 0.2 ? ', fatiga' : ''}` : 'dato'}</td></tr>
      </tbody></table></div>
      ${good.length ? `<h3>Lo que funciona</h3><div class="scroll"><table><thead><tr><th>Elemento</th><th>Resultado</th><th>Norma</th><th></th></tr></thead><tbody>${good.map(g => `<tr><td>${esc(g.c.label)}</td><td class="n">${g.range}</td><td>${norm(g.c)}</td><td><span class="dot" style="background:var(--lime)"></span></td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="cols" style="margin-top:24px">
        <div><h3>Cómo se ha medido</h3><p>MediaPipe Pose Landmarker (modelo completo) encontró el cuerpo en <b>${S.posed} de ${S.frames}</b> fotogramas. Cada comprobación tiene una regla con objetivo y límite de fallo.</p><p>Los centímetros se escalan con la longitud de tu tronco (≈ 52 cm) y la velocidad sale del movimiento del punto de referencia y los tiempos reales de cada fotograma.</p></div>
        <div class="v"><h3>Series anteriores</h3>${past.length ? `<table><tbody>${past.map(h => `<tr><td>${esc(h.date)}</td><td class="n">${h.weight ? h.weight + ' kg' : '—'}</td><td class="n">${h.reps} reps</td><td class="n" style="color:${scoreCol(h.avg)}">${h.avg}</td></tr>`).join('')}</tbody></table>` : '<p>Es tu primera serie registrada de este ejercicio.</p>'}</div>
      </div>
    </div>`;
  $('report').showModal(); $('repWrap').focus(); $('report').scrollTop = 0;
}
$('nextSet').onclick = () => { $('report').close(); const r = store.get('w.' + S.ex.id, null); if (r != null) $('weight').value = r; if (S.mode === 'live') startCamera(); else resetSet(); };
$('closeRep').onclick = () => { $('report').close(); $('back').click(); };

out.style.display = 'none';
renderLibrary();
window.__pt = { RepEngine, EXERCISES, recommend, S, onRep, endSet }; // para pruebas
