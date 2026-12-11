import { EXERCISES, FIGURES, lin } from './exercises.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pt.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pt.' + k, JSON.stringify(v)); } catch { } },
};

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
  const joints = [...new Set(seg.flat().filter(x => typeof x === 'string'))];
  const ln = (P, cls) => seg.map(([p, q], i) => `<line ${cls ? '' : `data-i="${i}"`} x1="${P[p][0]}" y1="${P[p][1]}" x2="${P[q][0]}" y2="${P[q][1]}"/>`).join('');
  return `<svg class="fig" viewBox="-4 0 108 100" data-fig="${id}" aria-hidden="true">
    <line x1="0" y1="93" x2="100" y2="93" stroke="#242a33" stroke-width="1"/>
    <g stroke="#2c333d" stroke-width="2" stroke-linecap="round">${ln(b, 1)}<circle cx="${b.h[0]}" cy="${b.h[1]}" r="4.5" fill="none"/></g>
    <g stroke="#e9ecef" stroke-width="2.2" stroke-linecap="round">${ln(a)}</g>
    <circle data-h r="4.5" cx="${a.h[0]}" cy="${a.h[1]}" fill="none" stroke="#e9ecef" stroke-width="2"/>
    <g fill="#34d399">${joints.map(j => `<circle data-j="${j}" r="2.6" cx="${a[j][0]}" cy="${a[j][1]}"/>`).join('')}</g></svg>`;
}
function animateFigures(t) {
  const k = (1 - Math.cos(t / 1300)) / 2;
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
  $('kpis').innerHTML = `<div><small>Series registradas</small><span class="num">${hist.length}</span><span class="sub">${hist.length ? 'en este dispositivo' : 'aún sin datos'}</span></div>
    <div><small>Nota media de técnica</small><span class="num">${avg ?? '–'}</span><span class="sub">${avg != null ? 'últimas ' + recent.length + ' series' : 'sobre 100'}</span></div>
    <div><small>Último entrenamiento</small><span class="num">${lastH ? esc(lastH.date.replace(/\/\d{4}$/, '')) : '–'}</span><span class="sub">${lastEx ? esc(lastEx.name) : 'haz tu primera serie'}</span></div>`;
  const list = EXERCISES.filter(e => filter === 'Todos' || e.group === filter);
  $('count').textContent = list.length + ' ejercicios';
  const col = s => s >= 80 ? 'var(--acc)' : s >= 60 ? 'var(--warn)' : 'var(--bad)';
  $('grid').innerHTML = list.map(e => {
    const last = hist.filter(h => h.ex === e.id).at(-1);
    const lastTxt = last ? `${last.weight ? last.weight + ' kg × ' : ''}${last.reps} reps` : 'Sin registros';
    return `<button class="row" data-id="${e.id}">${figSVG(e.id)}
      <span><b>${esc(e.name)}</b><span class="m">${esc(e.group)} · ${esc(e.muscles)}</span><span class="m2">Vista ${esc(e.view)} · ${esc(lastTxt)}</span></span>
      <span class="c3 m">Vista ${esc(e.view)}</span>
      <span class="c4 m">${esc(lastTxt)}${last ? `<br><span style="color:var(--dim)">${esc(last.date)}</span>` : ''}</span>
      <span class="sc">${last ? `<span class="dot" style="background:${col(last.avg)}"></span>${last.avg}` : '<span style="color:var(--dim)">–</span>'}</span>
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
  $('loader').hidden = false; $('loadMsg').textContent = 'Cargando modelo de postura…';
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
const JOINT = { sentadilla: ['kn'], 'pm-rumano': ['hip'], curl: ['el'], remo: ['el'], flexiones: ['el'], zancada: ['kn'], puente: ['hip'], 'press-militar': ['elL', 'elR'], elevaciones: ['shL', 'shR'] };
const CONN = [[11, 12, 0], [11, 23, 0], [12, 24, 0], [23, 24, 0], [11, 13, 1], [13, 15, 1], [12, 14, 1], [14, 16, 1], [23, 25, 1], [25, 27, 1], [24, 26, 1], [26, 28, 1], [27, 31, 1], [28, 32, 1]];
const S = { ex: null, stream: null, facing: 'environment', mode: null, running: false, smooth: null, eng: null, reps: [], hist: [], lastVT: -1, voice: store.get('voice', true), lostSince: 0, t0: 0 };
const vid = $('vid'), out = $('out'), ctx = out.getContext('2d');

function openExercise(id) {
  const ex = EXERCISES.find(e => e.id === id); S.ex = ex;
  $('library').hidden = true; $('session').hidden = false;
  $('exName').textContent = ex.name;
  $('exMeta').textContent = ex.group + ' · vista ' + ex.view;
  $('camHint').textContent = ex.camera;
  $('tips').innerHTML = ex.tips.map(t => `<li>${esc(t)}</li>`).join('');
  const w = store.get('w.' + id, null);
  $('weight').value = w ?? ''; $('weight').closest('label').hidden = !ex.loaded;
  resetSet();
  scrollTo(0, 0);
}
function resetSet() {
  S.eng = new RepEngine(S.ex); S.reps = []; S.hist = []; S.t0 = 0;
  $('repN').textContent = '0'; $('lastScore').textContent = '–'; $('phase').textContent = 'Preparado';
  $('reps').innerHTML = '<p class="note">Aquí aparecerá la nota de cada repetición.</p>';
  $('checksTitle').textContent = 'Comprobaciones';
  $('checks').innerHTML = S.ex.checks.map(c => `<li><i></i><span>${esc(c.label)}</span><span>–</span></li>`).join('');
  $('metrics').innerHTML = S.ex.show.map(([k, l]) => `<span>${esc(l)}</span><span class="num" data-k="${k}">–</span>`).join('');
  $('endBtn').disabled = true;
  drawGraph();
}
function stopMedia() {
  S.running = false;
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  vid.pause(); vid.removeAttribute('src'); vid.srcObject = null;
}
$('back').onclick = () => { stopMedia(); $('session').hidden = true; $('library').hidden = false; $('hud').hidden = true; $('emptyStage').hidden = false; out.style.display = 'none'; renderLibrary(); };

async function startCamera() {
  stopMedia();
  try {
    await loadModel();
    S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) {
    $('loader').hidden = true;
    showCue(e.name === 'NotAllowedError' || e.name === 'SecurityError' || !navigator.mediaDevices ? 'Aquí no hay acceso a la cámara. Usa «Analizar un vídeo» o abre la app desde su enlace de GitHub Pages.' : 'No se pudo abrir la cámara: ' + (e.message || e.name) + '. Prueba a analizar un vídeo grabado.', false, 8000);
    return;
  }
  vid.srcObject = S.stream; S.mode = 'live';
  await vid.play(); begin();
}
async function startFile(file) {
  stopMedia();
  try { await loadModel(); } catch (e) { $('loader').hidden = true; showCue('No se pudo cargar el modelo: ' + e.message, false, 8000); return; }
  vid.src = URL.createObjectURL(file); S.mode = 'file';
  vid.onended = () => { if (S.mode === 'file') { S.running = false; endSet(); } };
  await vid.play(); begin();
}
function begin() {
  out.width = vid.videoWidth || 640; out.height = vid.videoHeight || 480;
  out.style.display = 'block'; $('emptyStage').hidden = true; $('hud').hidden = false;
  $('flipBtn').hidden = S.mode !== 'live'; $('endBtn').disabled = false;
  resetSet(); S.smooth = null; S.running = true; S.lastVT = -1;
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
  ctx.save(); if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.drawImage(vid, 0, 0, W, H);
  if (!raw) { ctx.restore(); lost(t); return; }
  // suavizado exponencial
  const P = raw.map((p, i) => ({ x: p.x * W, y: p.y * H, v: p.visibility ?? 1 }));
  if (S.smooth) P.forEach((p, i) => { const o = S.smooth[i]; p.x = o.x + (p.x - o.x) * 0.55; p.y = o.y + (p.y - o.y) * 0.55; });
  S.smooth = P;
  drawSkeleton(P);
  const m = S.ex.metrics(P);
  const parts = m.s || m.b;
  const vis = Math.min(...S.ex.need.map(k => parts[k] ? parts[k].v : 1));
  const sig = S.ex.sig(m);
  drawAngle(P, m, sig, mirror);
  ctx.restore();
  if (vis < 0.45) { lost(t); return; }
  S.lostSince = 0;
  updateMetrics(m);
  const ev = S.eng.push(t, m, sig);
  S.hist.push({ t, p: S.eng.p }); while (S.hist.length && t - S.hist[0].t > 12) S.hist.shift();
  $('phase').textContent = S.eng.label();
  if (ev) onRep(ev);
  drawGraph();
}
function lost(t) {
  if (!S.lostSince) S.lostSince = t;
  if (t - S.lostSince > 1.2) { showCue('No te veo bien. ' + S.ex.camera, false, 2500); S.lostSince = t + 2; }
}
function drawSkeleton(P) {
  const s = Math.max(2, out.width / 260);
  ctx.lineCap = 'round';
  for (const [a, b, limb] of CONN) {
    if (P[a].v < 0.35 || P[b].v < 0.35) continue;
    ctx.strokeStyle = limb ? 'rgba(233,236,239,.92)' : 'rgba(233,236,239,.55)'; ctx.lineWidth = s * 1.3;
    ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke();
  }
  ctx.fillStyle = '#34d399';
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) if (P[i].v > 0.35) { ctx.beginPath(); ctx.arc(P[i].x, P[i].y, s * 1.8, 0, 7); ctx.fill(); }
}
function drawAngle(P, m, sig, mirror) {
  const parts = m.s || m.b, s = Math.max(2, out.width / 260);
  for (const k of JOINT[S.ex.id]) {
    const j = parts[k]; if (!j || j.v < 0.35) continue;
    const val = sig;
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = s; ctx.beginPath(); ctx.arc(j.x, j.y, s * 8, 0, 7); ctx.stroke();
    ctx.save(); ctx.translate(j.x, j.y); if (mirror) ctx.scale(-1, 1);
    ctx.font = `600 ${Math.round(s * 9)}px "Inter Tight", sans-serif`;
    const txt = Math.round(val) + '°', w = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(11,13,16,.82)'; ctx.fillRect(s * 10, -s * 11, w + s * 6, s * 13);
    ctx.fillStyle = '#e9ecef'; ctx.fillText(txt, s * 13, -s * 1.5);
    ctx.restore();
  }
}
function updateMetrics(m) {
  for (const el of $('metrics').querySelectorAll('[data-k]')) {
    const v = m[el.dataset.k]; if (v == null) continue;
    const unit = S.ex.show.find(x => x[0] === el.dataset.k)[2];
    el.textContent = unit === '°' ? Math.round(v) + '°' : v.toFixed(2);
  }
}

/* ---------- Detector de repeticiones ---------- */
class RepEngine {
  constructor(ex) { this.ex = ex; this.state = 'start'; this.frames = []; this.tLeave = 0; this.peak = 0; this.tPeak = 0; this.p = 0; this.ps = null; }
  label() { return this.state === 'start' ? 'Posición inicial' : (this.state === 'go') === this.ex.concentricFirst ? 'Subiendo' : 'Bajando'; }
  push(t, m, sig) {
    const ex = this.ex;
    const pr = Math.max(-0.3, Math.min(1.3, (sig - ex.start) / (ex.end - ex.start)));
    this.ps = this.ps == null ? pr : this.ps + (pr - this.ps) * 0.5; const p = this.p = this.ps;
    const f = { t, p, m, sig };
    if (this.state === 'start') {
      if (p < 0.12) { this.tLeave = t; this.frames = []; }
      this.frames.push(f);
      if (p > 0.3) { this.state = 'go'; this.peak = p; this.tPeak = t; }
      return null;
    }
    this.frames.push(f);
    if (p > this.peak) { this.peak = p; this.tPeak = t; if (this.state === 'back' && p > this.peak - 0.05) this.state = 'go'; }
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
      turn: k => turnF.m[k], at: (k) => turnF.m[k],
      last: k => { const v = vals(k).slice(-3); return v.reduce((a, b) => a + b, 0) / (v.length || 1); },
      ecc: ex.concentricFirst ? ph2 : ph1, con: ex.concentricFirst ? ph1 : ph2, hold,
    };
    // velocidad pico de la fase concéntrica (°/s)
    const cf = fr.filter(f => ex.concentricFirst ? f.t <= tp : f.t >= tp); let vmax = 0;
    for (let i = 1; i < cf.length; i++) { const dt = cf[i].t - cf[i - 1].t; if (dt > 0) vmax = Math.max(vmax, Math.abs(cf[i].sig - cf[i - 1].sig) / dt); }
    const checks = ex.checks.map(c => { const s = c.f(R); return { id: c.id, label: c.label, s, cue: typeof c.cue === 'function' ? c.cue(R) : c.cue, w: c.w }; });
    const score = Math.round(100 * checks.reduce((a, c) => a + c.s * c.w, 0) / checks.reduce((a, c) => a + c.w, 0));
    return { score, checks, ecc: R.ecc, con: R.con, hold, vmax, curve: fr.map(f => f.p) };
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
const cls = s => s >= 0.8 ? 'ok' : s >= 0.5 ? 'mid' : 'bad';
function onRep(rep) {
  if (rep.partial) { showCue('Rep incompleta, no cuenta: haz el recorrido entero', false); speak('Recorrido incompleto'); return; }
  S.reps.push(rep); const n = S.reps.length;
  $('repN').textContent = n; $('lastScore').textContent = rep.score;
  const worst = rep.checks.filter(c => c.s < 0.7).sort((a, b) => a.s * a.w - b.s * b.w)[0];
  if (worst) { showCue(`Rep ${n}: ${worst.cue}`, false, 3200); speak(`${n}. ${worst.cue}`); }
  else { showCue(`Rep ${n}: ¡muy bien! ${rep.score}/100`, true); speak(String(n)); }
  $('checksTitle').textContent = `Comprobaciones rep ${n}`;
  $('checks').innerHTML = rep.checks.map(c => `<li class="${cls(c.s)}"><i></i><span>${esc(c.label)}</span><span>${Math.round(c.s * 100)}</span></li>`).join('') +
    `<li><i style="background:var(--mute)"></i><span>Subida / bajada</span><span>${rep.con.toFixed(1)} s / ${rep.ecc.toFixed(1)} s</span></li>`;
  $('reps').innerHTML = S.reps.map((r, i) => `<div class="rep ${i === n - 1 ? 'cur' : ''}"><small>rep ${i + 1}</small><div class="num" style="color:var(--${r.score >= 80 ? 'ink' : r.score >= 60 ? 'warn' : 'bad'})">${r.score}</div><div class="bars">${r.checks.map(c => `<i style="background:var(--${c.s >= 0.8 ? 'acc' : c.s >= 0.5 ? 'warn' : 'bad'})"></i>`).join('')}</div></div>`).join('');
  $('reps').lastElementChild.scrollIntoView({ block: 'nearest', inline: 'end' });
}

function drawGraph() {
  const c = $('graph'), W = c.clientWidth, H = c.clientHeight; if (!W) return;
  const dpr = devicePixelRatio || 1; if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.strokeStyle = '#242a33'; g.setLineDash([2, 4]); g.lineWidth = 1;
  for (const y of [0, 1]) { const yy = H - 10 - y * (H - 24); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
  g.setLineDash([]); g.fillStyle = '#5d6571'; g.font = '12px Inter, sans-serif'; g.fillText('final', 4, 12); g.fillText('inicio', 4, H - 14);
  const h = S.hist; if (h.length < 2) return; const tN = h.at(-1).t;
  const X = t => W - (tN - t) / 12 * W, Y = p => H - 10 - Math.max(0, Math.min(1.1, p)) * (H - 24);
  g.beginPath(); h.forEach((f, i) => i ? g.lineTo(X(f.t), Y(f.p)) : g.moveTo(X(f.t), Y(f.p)));
  g.strokeStyle = '#e9ecef'; g.lineWidth = 1.8; g.stroke();
  g.lineTo(X(tN), H - 10); g.lineTo(X(h[0].t), H - 10); g.closePath(); g.fillStyle = 'rgba(52,211,153,.10)'; g.fill();
}
new ResizeObserver(drawGraph).observe($('graph'));

/* ---------- Informe y recomendación de peso ---------- */
const roundTo = (v, st) => Math.round(v / st) * st;
function recommend(ex, reps, w, rmin, rmax, loss, avg) {
  const n = reps.length;
  if (!n) return null;
  const st = ex.step || 1;
  if (!ex.loaded || !w) {
    if (avg < 60) return { k: 'down', t: 'Simplifica la variante', d: 'La técnica se rompe. Usa una versión más fácil (por ejemplo, flexiones con rodillas apoyadas o inclinadas) hasta dominar el patrón.' };
    if (n >= rmax && avg >= 75) return { k: 'up', t: 'Haz la variante más difícil', d: `Has superado ${rmax} reps con buena técnica. Añade lastre, pausa abajo o una variante más exigente.` };
    if (n < rmin) return { k: 'keep', t: 'Mantén y suma reps', d: `Te quedaste en ${n}. Repite la serie buscando llegar a ${rmin}.` };
    return { k: 'keep', t: 'Mantén la variante', d: `Estás dentro del rango (${rmin}–${rmax}). Intenta 1 o 2 reps más la próxima vez.` };
  }
  if (avg < 60) { const nw = roundTo(w * 0.9, st); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Nota media ${avg}: con este peso la técnica se rompe. Baja un 10% y consolida el movimiento.` }; }
  if (n < rmin) { const nw = roundTo(w * (n < rmin - 2 ? 0.9 : 0.95), st); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Solo ${n} reps para un objetivo de ${rmin}–${rmax}. Baja el peso para entrar en el rango.` }; }
  if (n >= rmax && avg >= 75) {
    const inc = loss < 0.25 ? Math.max(st, roundTo(w * 0.05, st)) : st; const nw = w + inc;
    return { k: 'up', t: `Sube a ${nw} kg`, w: nw, d: `Has llegado a ${n} reps con buena técnica (nota ${avg})${loss < 0.25 ? ' y la velocidad apenas cayó: te sobraban reps' : ''}. Sube ${inc} kg.` };
  }
  if (loss > 0.45) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `La velocidad cayó un ${Math.round(loss * 100)}%: estás cerca del fallo. Mantén el peso hasta que salgan más reps.` };
  if (avg < 75) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Reps en rango pero la técnica mejorable (nota ${avg}). Corrige los fallos de abajo antes de subir.` };
  return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Dentro del rango. Busca llegar a ${rmax} reps con esta técnica y entonces sube.` };
}
function endSet() {
  S.running = false;
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  const ex = S.ex, reps = S.reps, n = reps.length;
  const w = +$('weight').value || 0, rmin = +$('rmin').value || 8, rmax = Math.max(rmin, +$('rmax').value || 12);
  if (!n) { $('repMeta').textContent = ex.name; $('repBody').innerHTML = '<p>No se ha detectado ninguna repetición completa. Revisa que la cámara vea todo el cuerpo y haz el recorrido entero.</p><p class="note">' + esc(ex.camera) + '</p>'; $('report').showModal(); return; }
  const avg = Math.round(reps.reduce((a, r) => a + r.score, 0) / n);
  const sp = reps.map(r => 1 / Math.max(0.2, r.con));
  const first = Math.max(...sp.slice(0, 2)), lastS = sp.slice(-2).reduce((a, b) => a + b, 0) / Math.min(2, n);
  const loss = n >= 3 ? Math.max(0, 1 - lastS / first) : 0;
  const rir = n < 3 ? '–' : loss < 0.2 ? '4+' : loss < 0.3 ? '2–3' : loss < 0.45 ? '1–2' : '0–1';
  const rec = recommend(ex, reps, w, rmin, rmax, loss, avg);
  // fallos más frecuentes
  const faults = {}; reps.forEach(r => r.checks.forEach(c => { if (c.s < 0.7) { (faults[c.id] ??= { label: c.label, cue: c.cue, n: 0 }).n++; faults[c.id].cue = c.cue; } }));
  const fl = Object.values(faults).sort((a, b) => b.n - a.n);
  const hist = store.get('hist', []); hist.push({ ex: ex.id, date: new Date().toLocaleDateString('es-ES'), weight: w, reps: n, avg, rec: rec?.t }); store.set('hist', hist.slice(-200));
  if (rec?.w) store.set('w.' + ex.id, rec.w);
  const past = hist.filter(h => h.ex === ex.id).slice(-6, -1).reverse();
  $('repMeta').textContent = `${ex.name}${w ? ' · ' + w + ' kg' : ''} · objetivo ${rmin}–${rmax} reps · ${new Date().toLocaleDateString('es-ES')}`;
  const icon = { up: '↑', down: '↓', keep: '=' };
  $('repBody').innerHTML = `
    <div class="rk"><div><small>Repeticiones</small><span class="num">${n}</span></div><div><small>Nota media</small><span class="num">${avg}</span></div>
      <div><small>Caída de velocidad</small><span class="num">${n >= 3 ? Math.round(loss * 100) + '%' : '–'}</span></div><div><small>Reps en reserva (est.)</small><span class="num">${rir}</span></div></div>
    ${rec ? `<div class="rec ${rec.k}"><span class="ic">${icon[rec.k]}</span><span class="num">${esc(rec.t)}</span><p>${esc(rec.d)}</p></div>` : ''}
    <h3>Qué corregir</h3>
    ${fl.length ? `<ul class="faults">${fl.map(f => `<li><span class="cnt">${f.n}/${n}</span><span><b>${esc(f.label)}</b>${esc(f.cue)}</span></li>`).join('')}</ul>` : '<p>Sin fallos relevantes: técnica consistente en toda la serie.</p>'}
    <h3>Detalle por repetición</h3>
    <div class="scroll"><table><thead><tr><th>Rep</th><th class="n">Nota</th><th class="n">Subida</th><th class="n">Bajada</th><th>Fallo principal</th></tr></thead><tbody>
    ${reps.map((r, i) => { const wst = r.checks.filter(c => c.s < 0.7).sort((a, b) => a.s - b.s)[0]; return `<tr><td>${i + 1}</td><td class="n">${r.score}</td><td class="n">${r.con.toFixed(1)} s</td><td class="n">${r.ecc.toFixed(1)} s</td><td>${wst ? esc(wst.label) : '—'}</td></tr>`; }).join('')}
    </tbody></table></div>
    ${past.length ? `<h3>Series anteriores</h3><table><tbody>${past.map(h => `<tr><td>${esc(h.date)}</td><td class="n">${h.weight ? h.weight + ' kg' : '—'}</td><td class="n">${h.reps} reps</td><td class="n">nota ${h.avg}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="note" style="margin-top:14px">La caída de velocidad compara la subida de las últimas repeticiones con las primeras; las reps en reserva se estiman a partir de ella.</p>`;
  $('report').showModal();
}
$('nextSet').onclick = () => { $('report').close(); const r = store.get('w.' + S.ex.id, null); if (r != null) $('weight').value = r; resetSet(); if (S.mode === 'live') startCamera(); };
$('closeRep').onclick = () => { $('report').close(); $('back').click(); };

out.style.display = 'none';
renderLibrary();
window.__pt = { RepEngine, EXERCISES, recommend, S, onRep, endSet }; // para pruebas
