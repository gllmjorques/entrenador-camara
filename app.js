import { EXERCISES, FIGURES, DISCIPLINES, lin, setBodyScale, backCurve, backVsNeutral, NEUTRAL } from './exercises.js';
import { RIGS, DEMO_OF, DEMO_FIG } from './demos.js';
import { PROGRAMS, progPosition, progWeeks, sessionMinutes } from './programs.js';
import { MUSCLES, EX_MUSCLES, STANDARDS, RANKS, RANK_COL, rankScore, ACHIEVEMENTS, ACH2 } from './muscles.js';
import { bodySVG, medalSVG, medalBackSVG, heat } from './visuals.js';
import { BODY, BODY_META } from './bodymap.js';
import * as HL from './health.js';
import { reportPDF, deliverPDF } from './reportpdf.js';
import { fig3, hasFig, hasLine, hasMal, repStrip, spineSVG, backCol, backBad } from './ui.js';
import { wakeInit } from './wake.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pt.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pt.' + k, JSON.stringify(v)); } catch { } },
  del(k) { try { localStorage.removeItem('pt.' + k); } catch { } },
};
const COL = { ok: '#c6f432', mid: '#ffb020', bad: '#ff3d7f', cy: '#22e3ff', vio: '#8f7cff' };
const st = s => s >= 0.8 ? 'ok' : s >= 0.5 ? 'mid' : 'bad';
const scoreCol = v => v >= 80 ? COL.ok : v >= 60 ? COL.mid : COL.bad;
const fmt = (v, u) => v == null || isNaN(v) ? '–' : u === 's' ? v.toFixed(1) + ' s' : u === 'cm' ? Math.round(v) + ' cm' : Math.round(v) + '°';
const norm = c => (c.g < c.b ? '≤ ' : '≥ ') + fmt(c.g, c.u);
const EX = id => EXERCISES.find(e => e.id === id);
const DISC = id => DISCIPLINES.find(d => d.id === id);
const PROG = id => PROGRAMS.find(p => p.id === id);
const kgf = v => (Math.round(v * 10) / 10).toLocaleString('es-ES');
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const monday = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const e1rm = (kg, r) => kg * (1 + r / 30);
const repRange = s => { const m = String(s).match(/(\d+)(?:-(\d+))?/); return m ? [+m[1], +(m[2] || m[1])] : [8, 12]; };
const isHoldTarget = s => /s$/.test(String(s));
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];
const lvBars = l => `<span class="lv2" aria-label="${esc(l)}">${[0, 1, 2].map(i => `<i class="${i <= LEVELS.indexOf(l) ? 'on' : ''}"></i>`).join('')}</span>`;
const ICON = {
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 10l5-3v10l-5-3z"/><rect x="3" y="6" width="12" height="12" rx="2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
};

/* ---------- Figuras animadas ---------- */
const FP = (h, sL, sR, eL, eR, wL, wR, hL, hR, kL, kR, aL, aR) => ({ h, sL, sR, eL, eR, wL, wR, hL, hR, kL, kR, aL, aR });
const FRONT = {
  ad: [FP([50, 22], [41, 32], [59, 32], [35, 44], [65, 44], [34, 56], [66, 56], [45, 58], [55, 58], [28, 62], [72, 62], [30, 80], [70, 80]),
       FP([50, 22], [41, 32], [59, 32], [35, 44], [65, 44], [34, 56], [66, 56], [45, 58], [55, 58], [44, 62], [56, 62], [44, 80], [56, 80])],
  ab: [FP([50, 22], [41, 32], [59, 32], [35, 44], [65, 44], [34, 56], [66, 56], [45, 58], [55, 58], [44, 62], [56, 62], [44, 80], [56, 80]),
       FP([50, 22], [41, 32], [59, 32], [35, 44], [65, 44], [34, 56], [66, 56], [45, 58], [55, 58], [28, 62], [72, 62], [30, 80], [70, 80])],
  press: [FP([50, 14], [40, 26], [60, 26], [28, 28], [72, 28], [28, 16], [72, 16], [44, 54], [56, 54], [44, 72], [56, 72], [44, 90], [56, 90]),
          FP([50, 14], [40, 26], [60, 26], [36, 14], [64, 14], [42, 3], [58, 3], [44, 54], [56, 54], [44, 72], [56, 72], [44, 90], [56, 90])],
  raise: [FP([50, 14], [40, 26], [60, 26], [37, 40], [63, 40], [36, 52], [64, 52], [44, 54], [56, 54], [44, 72], [56, 72], [44, 90], [56, 90]),
          FP([50, 14], [40, 26], [60, 26], [26, 27], [74, 27], [13, 29], [87, 29], [44, 54], [56, 54], [44, 72], [56, 72], [44, 90], [56, 90])],
  pullup: [FP([50, 24], [41, 32], [59, 32], [35, 19], [65, 19], [33, 6], [67, 6], [45, 58], [55, 58], [45, 76], [55, 76], [45, 94], [55, 94]),
           FP([50, 6], [41, 15], [59, 15], [27, 21], [73, 21], [33, 6], [67, 6], [45, 42], [55, 42], [45, 60], [55, 60], [45, 78], [55, 78])],
};
const SIDE_SEG = [['s', 'e', 1], ['e', 'w', 1], ['s', 'hp', 0], ['hp', 'k', 1], ['k', 'a', 1]];
const FRONT_SEG = [['sL', 'sR', 0], ['sL', 'eL', 1], ['eL', 'wL', 1], ['sR', 'eR', 1], ['eR', 'wR', 1], ['sL', 'hL', 0], ['sR', 'hR', 0], ['hL', 'hR', 0], ['hL', 'kL', 1], ['kL', 'aL', 1], ['hR', 'kR', 1], ['kR', 'aR', 1]];
function j3Thumb(key) {
  const th = (MANI_ANG[key] ?? 30) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
  return MANI_3D[key].map(({ j3 }) => Object.fromEntries(Object.entries(j3).map(([n, q]) => [n, [Math.round((50 + q[0] * c + q[2] * sn) * 10) / 10, q[1]]])));
}
function figPoses(key) { if (!FIGURES[key] && MANI_3D[key]) return { poses: j3Thumb(key), seg: FRONT_SEG }; const f = FIGURES[key] || FIGURES.squat; return typeof f === 'string' ? { poses: FRONT[f], seg: FRONT_SEG } : { poses: f, seg: f[0].k2 ? [...SIDE_SEG, ['hp', 'k2', 1], ['k2', 'a2', 1]] : SIDE_SEG }; }
function figSVG(key, accent) {
  const { seg, poses: [a, b] } = figPoses(key);
  const joints = [...new Set(seg.flatMap(s => [s[0], s[1]]))];
  const ln = (P, anim) => seg.map(([p, q, l], i) => `<line ${anim ? `data-i="${i}"` : ''} stroke="${anim ? (l ? (accent || COL.ok) : COL.bad) : '#1f2c4d'}" x1="${P[p][0]}" y1="${P[p][1]}" x2="${P[q][0]}" y2="${P[q][1]}"/>`).join('');
  return `<svg class="fig" viewBox="-4 0 108 100" data-fig="${key}" aria-hidden="true">
    <g stroke-width="2" stroke-linecap="round">${ln(b)}</g>
    <g stroke-width="2.6" stroke-linecap="round">${ln(a, 1)}</g>
    <circle data-h r="4.8" cx="${a.h[0]}" cy="${a.h[1]}" fill="none" stroke="${COL.cy}" stroke-width="2"/>
    <g fill="#eef3ff">${joints.map(j => `<circle data-j="${j}" r="2.2" cx="${a[j][0]}" cy="${a[j][1]}"/>`).join('')}</g></svg>`;
}
const exFig = (ex, accent) => hasFig(ex.id) ? fig3(ex.id, { cls: 'fig' }) : figSVG(ex.fig, accent);
// «Jueves · Pierna (femoral y glúteo)» → «Femoral y glúteo»; el día se enseña aparte
const DAYRE = /^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s*·\s*/i;
const sName = n => { const t = String(n).replace(DAYRE, ''), m = t.match(/^[^(]+\(([^)]{6,})\)$/), o = m ? m[1] : t; return o[0].toUpperCase() + o.slice(1); };
const sDay = n => { const m = String(n).match(DAYRE); return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : ''; };
// Aspecto del bloque de inicio: 'noche' (fondo oscuro) o 'lima' (fondo lima). Es lo único que hay que tocar para cambiarlo.
const HOME_STYLE = 'noche';
let animOn = false;
function animateFigures(t) {
  const k = (1 - Math.cos(t / 1100)) / 2;
  for (const svg of document.querySelectorAll('[data-view]:not([hidden]) svg[data-fig]')) {
    const { poses: [a, b], seg } = figPoses(svg.dataset.fig);
    const P = n => [a[n][0] + (b[n][0] - a[n][0]) * k, a[n][1] + (b[n][1] - a[n][1]) * k];
    svg.querySelectorAll('line[data-i]').forEach(l => { const [p, q] = seg[l.dataset.i]; const A = P(p), B = P(q); l.setAttribute('x1', A[0]); l.setAttribute('y1', A[1]); l.setAttribute('x2', B[0]); l.setAttribute('y2', B[1]); });
    svg.querySelectorAll('circle[data-j]').forEach(c => { const p = P(c.dataset.j); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); });
    const h = P('h'), c = svg.querySelector('circle[data-h]'); c.setAttribute('cx', h[0]); c.setAttribute('cy', h[1]);
    if (svg.dataset.ph) { const ph = svg.dataset.ph.split('|'), lb = svg.parentNode.querySelector('.dph'), up = Math.sin(t / 1100) > 0;
      if (lb) lb.textContent = svg.dataset.hold ? ph[2] : k < 0.1 ? ph[0] : k > 0.9 ? ph[2] : up ? ph[1] : ph[3]; }
  }
  requestAnimationFrame(animateFigures);
}
function startAnim() { if (animOn || matchMedia('(prefers-reduced-motion: reduce)').matches) return; animOn = true; requestAnimationFrame(animateFigures); }

/* ---------- Navegación ---------- */
let view = 'home';
function go(v, opt) {
  if (v !== 'session' && typeof stopMedia === 'function' && view === 'session') stopMedia();
  view = v;
  document.querySelectorAll('[data-view]').forEach(s => { s.hidden = s.id !== (v === 'session' ? 'session' : 'v-' + v); });
  const tab = { program: 'programs', day: 'programs', builder: 'programs' }[v] || v;
  document.querySelectorAll('#nav [data-go]').forEach(b => b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.body.dataset.v = v;
  document.body.classList.toggle('focus', v === 'workout' || v === 'session' || v === 'builder');
  ({ home: renderHome, programs: renderPrograms, program: () => renderProgram(opt), day: () => renderDay(opt), library: renderLibrary, progress: renderProgress, workout: renderWorkout, builder: renderBuilder })[v]?.();
  scrollTo(0, 0); startAnim();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
// cámara a un toque: el ejercicio que toca en el entreno abierto; si no, elegir uno
$('navCam').onclick = () => {
  const wo = store.get('wo', null), i = wo && wo.type !== 'amrap' ? (wo.items[wo.cur] && !itemDone(wo.items[wo.cur]) ? wo.cur : nextPending(wo)) : -1;
  if (i >= 0 && !EX(wo.items[i].ex).nocam) { const it = wo.items[i], j = Math.max(0, it.sets.findIndex(x => !x.done)); openExercise(it.ex, { i, j, kg: it.sets[j].kg, reps: it.reps }); return; }
  libTab = 'all'; go('library'); toast('Elige el ejercicio que quieres analizar');
};

/* ---------- Datos de actividad ---------- */
const workouts = () => store.get('workouts', []);
function activeDays() {
  const s = new Set(workouts().map(w => w.d));
  for (const h of store.get('hist', [])) if (h.d) s.add(h.d);
  return s;
}
function streakWeeks(days) {
  let wk = monday(), n = 0;
  const has = m => { for (let i = 0; i < 7; i++) { const d = new Date(m); d.setDate(d.getDate() + i); if (days.has(isoDay(d))) return true; } return false; };
  if (!has(wk)) wk.setDate(wk.getDate() - 7);
  while (has(wk)) { n++; wk.setDate(wk.getDate() - 7); }
  return n;
}
/* ---------- Músculos, rangos y logros ---------- */
const MNAME = Object.fromEntries(MUSCLES.map(m => [m.id, m.name]));
const bodyOf = (lv, cf = null, back = false) => bodySVG(lv, MNAME, cf, store.get('profile', null)?.sex === 'f' ? 'f' : 'm', back);
// ¿el músculo principal se ve mejor de espaldas? (dorsal, glúteo, femoral…)
const backFirst = m => { const side = id => MUSCLES.find(x => x.id === id)?.side || 'f'; const p = m.p || []; return p.length > 0 && p.filter(k => side(k) === 'b').length > p.filter(k => side(k) === 'f').length; };
// tgt: series que cuentan como «muy duro» (semana ≈ 16, un entreno ≈ 8). Sin tgt, relativo al más trabajado.
function muscleLoad(sets, tgt = 0) {
  const L = {}; for (const s of sets) { const m = EX_MUSCLES[s.ex]; if (!m) continue; m.p.forEach(k => L[k] = (L[k] || 0) + 1); m.s.forEach(k => L[k] = (L[k] || 0) + 0.5); }
  const mx = tgt || Math.max(1, ...Object.values(L)); return { rel: Object.fromEntries(Object.entries(L).map(([k, v]) => [k, Math.min(1, v / mx)])), raw: L };
}
function weekSets() {
  const m0 = isoDay(monday()), out = [];
  workouts().filter(w => w.d >= m0).forEach(w => out.push(...w.sets));
  store.get('hist', []).filter(h => h.d && h.d >= m0 && !h.wo).forEach(h => out.push({ ex: h.ex }));
  return out;
}
// Muchos ejercicios no tienen tabla de rangos propia: se estima a partir de otro del mismo músculo principal,
// corrigiendo por el material (con mancuernas o kettlebell se mueve menos peso por mano que con barra).
(function fillStandards() {
  const EQF = { barra: 1, máquina: .9, polea: .75, mancuernas: .45, kettlebell: .45 }, f = e => (/smith/.test(e.id) ? .95 : EQF[e.equip] ?? 1);
  const refs = {}; for (const e of EXERCISES) { const sd = STANDARDS[e.id], p = EX_MUSCLES[e.id]?.p?.[0]; if (sd && p) (refs[p + '|' + sd[0]] ??= []).push(e); }
  for (const e of EXERCISES) {
    if (STANDARDS[e.id] || e.nomodel) continue; const p = EX_MUSCLES[e.id]?.p?.[0]; if (!p) continue;
    const kind = e.mode === 'hold' ? 'hold' : e.loaded ? 'bw' : 'reps', cand = refs[p + '|' + kind]; if (!cand?.length) continue;
    const r = cand.find(x => x.equip === e.equip) || cand[0], sd = STANDARDS[r.id];
    STANDARDS[e.id] = kind === 'bw' ? ['bw', ...sd.slice(1).map(v => Math.round(v * f(e) / f(r) * 100) / 100)] : [...sd];
  }
})();
// Rango personal por músculo. Se guarda en pt.ranks con versión, peso corporal y fecha para poder subirlo a un ranking global más adelante.
function computeRanks() {
  const bw = store.get('profile', null)?.bw || 75, best = {};
  const put = (ex, v) => { if (v > 0 && (!best[ex] || v > best[ex])) best[ex] = v; };
  for (const w of workouts()) for (const x of w.sets) { if (x.score != null && x.score < 60) continue; const sd = STANDARDS[x.ex]; if (!sd) continue;
    if (sd[0] === 'bw') { if (x.kg && x.reps) put(x.ex, e1rm(x.kg, x.reps) / bw); } else if (x.reps) put(x.ex, x.reps); }
  for (const h of store.get('hist', [])) { const sd = STANDARDS[h.ex]; if (!sd || h.avg < 60) continue;
    if (sd[0] === 'bw') { if (h.weight && h.reps) put(h.ex, e1rm(h.weight, h.reps) / bw); } else if (sd[0] === 'hold') { if (h.best) put(h.ex, h.best); } else put(h.ex, h.reps); }
  const muscles = {}, src = {};
  for (const [ex, v] of Object.entries(best)) { const sc = rankScore(STANDARDS[ex], v); for (const k of EX_MUSCLES[ex]?.p || []) if (muscles[k] == null || sc > muscles[k]) { muscles[k] = sc; src[k] = ex; } }
  const r = { v: 1, bw, updated: Date.now(), muscles, src }; store.set('ranks', r); return r;
}
let achProg = {};
function checkAchievements() {
  const got = store.get('ach', {}), wos = workouts(), hist = store.get('hist', []), days = activeDays(), sw = streakWeeks(days), ranks = computeRanks();
  const tot = wos.reduce((a, w) => a + (w.vol || 0), 0), discs = new Set([...wos.map(w => w.disc), ...hist.flatMap(h => EX(h.ex)?.disc || [])].filter(Boolean));
  const act = store.get('active', null), goal = PROG(act?.id)?.days || store.get('profile', null)?.days || 3;
  const byWeek = {}; for (const d of days) { const k = isoDay(monday(new Date(d + 'T12:00'))); byWeek[k] = (byWeek[k] || 0) + 1; }
  const hrs = wos.map(w => new Date(w.ts).getHours()), rk = Object.values(ranks.muscles), has = ids => hist.some(h => ids.includes(h.ex));
  const holdOk = hist.some(h => h.best && EX(h.ex)?.target && h.best >= EX(h.ex).target) || wos.some(w => w.sets.some(x => EX(x.ex)?.mode === 'hold' && x.reps >= EX(x.ex).target));
  const pf = act && PROG(act.id) && progPosition(PROG(act.id), act.done).finished, prc = store.get('prCount', 0);
  const C = { 'primer-entreno': wos.length >= 1, 'entrenos-10': wos.length >= 10, 'entrenos-50': wos.length >= 50, 'entrenos-100': wos.length >= 100,
    'racha-2': sw >= 2, 'racha-4': sw >= 4, 'racha-12': sw >= 12, 'semana-perfecta': Object.values(byWeek).some(n => n >= goal),
    'primer-analisis': hist.length >= 1, 'analisis-25': hist.length >= 25, 'analisis-100': hist.length >= 100, 'serie-limpia': hist.some(h => h.avg >= 90), 'tecnica-95': hist.some(h => h.avg >= 95),
    'primer-record': prc >= 1, 'records-10': prc >= 10, 'toneladas-10': wos.some(w => w.vol >= 10000), 'toneladas-100': tot >= 100000, 'atleta-completo': discs.size >= 4,
    'olimpico': has(['arrancada', 'power-snatch']) && has(['cargada', 'power-clean']), 'gravedad-cero': holdOk, 'madrugador': hrs.some(h => h < 8), 'nocturno': hrs.some(h => h >= 22),
    'programa': !!pf, 'rango-oro': rk.some(v => v >= 3), 'rango-elite': rk.some(v => v >= 5) };
  const fr = (v, t) => Math.min(1, (v || 0) / t), bestWeek = Math.max(0, ...Object.values(byWeek)), bestAvg = Math.max(0, ...hist.map(h => h.avg || 0)), bestVol = Math.max(0, ...wos.map(w => w.vol || 0)), bestRk = Math.max(0, ...rk);
  achProg = { 'primer-entreno': fr(wos.length, 1), 'entrenos-10': fr(wos.length, 10), 'entrenos-50': fr(wos.length, 50), 'entrenos-100': fr(wos.length, 100),
    'racha-2': fr(sw, 2), 'racha-4': fr(sw, 4), 'racha-12': fr(sw, 12), 'semana-perfecta': fr(bestWeek, goal), 'primer-analisis': fr(hist.length, 1), 'analisis-25': fr(hist.length, 25), 'analisis-100': fr(hist.length, 100),
    'serie-limpia': fr(bestAvg, 90), 'tecnica-95': fr(bestAvg, 95), 'primer-record': fr(prc, 1), 'records-10': fr(prc, 10), 'toneladas-10': fr(bestVol, 10000), 'toneladas-100': fr(tot, 100000), 'atleta-completo': fr(discs.size, 4),
    'olimpico': (has(['arrancada', 'power-snatch']) ? 0.5 : 0) + (has(['cargada', 'power-clean']) ? 0.5 : 0), 'rango-oro': fr(bestRk, 3), 'rango-elite': fr(bestRk, 5),
    'programa': act && PROG(act.id) ? fr(act.done, progWeeks(PROG(act.id)) * PROG(act.id).days) : 0 };
  // estadísticas de biometría para los logros ampliados
  const St = { camN: hist.length, camReps: hist.reduce((a, h) => a + (h.reps || 0), 0), clean90: hist.filter(h => h.avg >= 90).length, bestAvg, wos: wos.length, streak: sw, maxVol: bestVol, totVol: tot, prc,
    rk2: rk.filter(v => v >= 2).length, rk3: rk.filter(v => v >= 3).length };
  let run = 0; St.cleanRun = 0; for (const h of hist) { run = h.avg >= 85 ? run + 1 : 0; St.cleanRun = Math.max(St.cleanRun, run); }
  const byEx = {}; for (const h of hist) (byEx[h.ex] ||= []).push(h);
  St.improve = Math.max(0, ...Object.values(byEx).filter(a => a.length > 1).map(a => Math.max(...a.map(h => h.avg || 0)) - (a[0].avg || 0)));
  St.mastered = Object.values(byEx).filter(a => a.filter(h => h.avg >= 85).length >= 5).length; St.distinctEx = Object.keys(byEx).length;
  St.musclesCam = new Set(Object.keys(byEx).flatMap(id => EX_MUSCLES[id]?.p || [])).size; St.views = new Set(Object.keys(byEx).map(id => EX(id)?.view).filter(Boolean)).size;
  St.holdSec = hist.filter(h => EX(h.ex)?.mode === 'hold').reduce((a, h) => a + (h.best || 0), 0);
  for (const h of hist) for (const d of EX(h.ex)?.disc || []) St['disc:' + d] = (St['disc:' + d] || 0) + 1;
  for (const [id, a] of Object.entries(byEx)) { const e = EX(id); St['best:' + id] = Math.max(...a.map(h => h.avg || 0)); St['skill:' + id] = a.some(h => e?.mode === 'hold' ? (h.best || 0) >= (e.target || 0) : h.reps >= 1 && h.avg >= 70) ? 1 : 0; }
  for (const [id, , , , , st, n] of ACH2) { C[id] = (St[st] || 0) >= n; achProg[id] = fr(St[st], n); }
  const fresh = []; for (const a of ACHIEVEMENTS) if (C[a[0]] && !got[a[0]]) { got[a[0]] = isoDay(); fresh.push(a); }
  if (fresh.length) store.set('ach', got);
  return fresh;
}
const achStrip = list => list.length ? `<h3 style="color:var(--amb);margin:18px 0 4px;text-align:center">${list.length === 1 ? 'Logro desbloqueado' : list.length + ' logros desbloqueados'}</h3><div class="achstrip">${list.map(a => `<div class="medal mspin"><div class="m3d"><div class="mt">${medalSVG(a, true)}</div></div><b>${esc(a[1])}</b><span>${esc(a[2])}</span></div>`).join('')}</div>` : '';
const rankChip = sc => { const l = Math.min(5, Math.floor(sc)); return `<span class="chip" style="color:${RANK_COL[l]};border-color:${RANK_COL[l]}">${RANKS[l]}</span>`; };
function musclesList(raw) {
  return Object.entries(raw).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `<span class="chip"><i style="background:${heat(v / Math.max(...Object.values(raw)))}"></i>${esc(MNAME[k])} · ${kgf(v)} ${v === 1 ? 'serie' : 'series'}</span>`).join('');
}
// Zonas del cuerpo que mide cada comprobación: nombre corto y cómo se dice en «Hoy vigila…»
const ZONES = { espalda: ['Espalda y tronco', 'la espalda', /^(backRound|backArch|lean|torso|torsoR|dipTorso|line|horiz|sway|swing)$/], rodillas: ['Rodillas', 'las rodillas', /^(knee|kneeL|knees|feet|drive|dip|catchK)$/], codos: ['Codos y brazos', 'los codos', /^(arms|lockOH|ohlock|elbow|rack|fore|armV|a|b|sym)$/], cadera: ['Cadera', 'la cadera', /^(hinge|hips|ext|hip|bal)$/], rango: ['Rango', 'el recorrido', /^(range|depth|lock|stretch|hang|pull|height|top|bottom|close|open|chin|stand)$/] };
const zoneOf = id => Object.keys(ZONES).find(z => ZONES[z][2].test(id));
// Lo que se guarda de cada serie para dibujar la postura después: nota y cm de espalda por rep, y nota media por zona
function postureData(reps) {
  const Z = {}, rb = reps.map(r => { const c = r.checks.find(c => c.id === 'backRound'); return c && isFinite(c.v) ? Math.round(c.v * 10) / 10 : null; });
  for (const r of reps) for (const c of r.checks) { const z = zoneOf(c.id); if (z && !isNaN(c.v)) (Z[z] ??= []).push(c.s * 100); }
  return { rs: reps.map(r => r.score), ...(rb.some(b => b != null) ? { rb, rv: 2 } : {}), zn: Object.fromEntries(Object.entries(Z).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)])) };
}
const worstZone = h => { const e = Object.entries(h?.zn || {}).filter(x => x[1] < 80).sort((a, b) => a[1] - b[1])[0]; return e ? e[0] : null; };
// figuras tumbadas o anchas: en el inicio se colocan de otra forma
const THUMB_WIDE = id => { const m = fig3(id).match(/aspect-ratio:(\d+)\/(\d+)/); return !!m && +m[1] / +m[2] > 1.05; };
function profileDisc() { return store.get('profile', null)?.goal; }
function recommendPrograms(prof) {
  if (!prof) return [];
  const eqOk = p => prof.equip === 'gym' || (prof.equip === 'mancuernas' ? p.equip.every(e => ['mancuernas', 'kettlebell', 'peso corporal'].includes(e)) : p.equip.every(e => ['peso corporal', 'barra de dominadas'].includes(e)));
  return PROGRAMS.map(p => ({ p, s: (p.disc === prof.goal ? 6 : 0) + (p.level === prof.level ? 2 : LEVELS.indexOf(p.level) < LEVELS.indexOf(prof.level) ? 1 : -1) + (eqOk(p) ? 2 : -3) + (p.days === prof.days ? 3 : -Math.abs(p.days - prof.days) * 1.2) }))
    .sort((a, b) => b.s - a.s).filter(x => x.s > 2).map(x => x.p);
}

/* ---------- Inicio ---------- */
// Entreno del programa activo hecho hoy (por su fecha d, así que si se mueve a otro día deja de contar), o null
let homeAhead = null; // «Adelantar el siguiente»: solo para hoy
// Tiene que ser la última sesión hecha del plan: uno anterior al que se le puso la fecha de hoy no tapa el que toca
function doneToday(act) {
  const p = act && PROG(act.id); if (!p || !act.done) return null;
  const t = isoDay(), last = progPosition(p, act.done - 1).session.name, known = new Set(p.phases.flatMap(f => f.sessions.map(x => x.name)));
  return workouts().filter(w => w.prog === act.id && w.d === t && (w.name === last || !known.has(w.name))).at(-1) || null;
}
const longDay = d => { const t = new Date(d + 'T12:00'), n = Math.round((new Date(isoDay() + 'T12:00') - t) / 864e5), w = t.toLocaleDateString('es-ES', { weekday: 'long' }); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : n < 7 ? `El ${w}` : n < 14 ? `El ${w} de la semana pasada` : `El ${t.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}`; };
// Qué vigilar hoy: de los ejercicios que tocan, la serie grabada más reciente de cada uno; manda la que peor salió
function postureFocus(ids, today) {
  const hist = store.get('hist', []).filter(h => !today || h.d === isoDay()), L = ids.map(id => hist.filter(h => h.ex === id && h.rs?.length).at(-1)).filter(Boolean);
  const cost = h => (h.rb?.filter(b => b != null && backBad(b)).length || 0) * 100 + (100 - h.avg);
  return L.sort((a, b) => cost(b) - cost(a))[0] || null;
}
// done: el entreno de hoy ya está hecho; se enseña cómo salió, no qué vigilar
function renderFocus(ids, done = false) {
  const h = postureFocus(ids, done), box = $('focusBox');
  if (h) {
    const e = EX(h.ex), bad = (h.rb || []).filter(b => b != null && backBad(b)).length, inval = h.rs.filter(x => x < VALID).length, z = worstZone(h), sg = suggestion({ ex: h.ex, sets: 3, reps: '8-12' });
    const n = h.rs.length, title = done ? (bad ? 'La próxima vez, vigila la espalda' : inval ? 'Tu postura de hoy' : 'Tu postura de hoy, muy bien') : bad ? 'Hoy vigila la espalda' : h.avg < UP_AVG && z ? `Hoy vigila ${ZONES[z][1]}` : 'Tu última postura, muy bien';
    const txt = bad ? `${longDay(h.d)} se redondeó en ${bad} de ${n} reps de ${e.name.toLowerCase()}.` : inval ? `${longDay(h.d)}, ${inval} de ${n} reps de ${e.name.toLowerCase()} no fueron válidas.` : `${longDay(h.d)}, nota ${h.avg} en ${e.name.toLowerCase()} con todas las reps válidas.`;
    box.innerHTML = `<h2>${title}</h2><p>${esc(txt)}${sg.down ? ` ${done ? 'La próxima vez' : 'Hoy'} bajas de ${kgf(sg.from)} a ${kgf(sg.kg)} kg.` : ''}</p>${repStrip(h.rs, h.rb, { h: 74 })}<div class="rsx"><span>Rep 1</span><span>Rep ${n}</span></div>`;
  } else {
    const e = !done && ids.map(EX).find(x => x && !x.nocam);
    box.innerHTML = e ? `<h2>Hoy vigila la postura</h2><p>${esc(e.name)}: ${esc(e.tips[0][0].toLowerCase() + e.tips[0].slice(1))}. Graba la primera serie y aquí verás cómo salió cada rep.</p>` : '';
  }
  box.hidden = !box.innerHTML;
}
function renderHome() {
  const prof = store.get('profile', null), act = store.get('active', null), wo = store.get('wo', null), wos = workouts();
  // semana
  const days = activeDays(), m = monday(), today = isoDay();
  const prog = act && PROG(act.id), goal = prog?.days || prof?.days || 3;
  let doneWeek = 0;
  const cells = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => { const d = new Date(m); d.setDate(d.getDate() + i); const k = isoDay(d), done = days.has(k); if (done) doneWeek++; return `<div class="${done ? 'done' : ''} ${k === today ? 'today' : ''}"><span>${l}</span><b></b></div>`; }).join('');
  const sw = streakWeeks(days), nAch = Object.keys(store.get('ach', {})).length;
  $('weekBox').innerHTML = `<div class="top"><h2>${doneWeek} de ${goal} entrenos</h2><small>esta semana</small></div><div class="days">${cells}</div>
    <button class="achline" data-go="progress"><span class="mini">${medalSVG(ACHIEVEMENTS.find(a => store.get('ach', {})[a[0]]) || ACHIEVEMENTS[0], !!nAch)}</span><span><b>${nAch} de ${ACHIEVEMENTS.length} logros</b><small>Medallas, rangos por músculo y récords</small></span><span style="color:var(--cy)">›</span></button>`;
  // hoy toca
  const hero = ({ title, sub, btn, ex, long }) => `<div class="hoy ${HOME_STYLE}">${ex ? `<div class="hfig${THUMB_WIDE(ex) ? ' wide' : ''}">${fig3(ex, { line: true, eager: true })}</div>` : ''}
    <div class="htop"><svg class="hlogo" viewBox="0 0 512 512" aria-label="Repscope"><rect width="512" height="512" rx="112" fill="var(--lb)"/><path d="M196 400V236Q196 162 270 162H318" fill="none" stroke="var(--lf)" stroke-width="52" stroke-linecap="round"/><circle cx="196" cy="236" r="30" fill="var(--lb)" stroke="var(--lf)" stroke-width="18"/><circle cx="330" cy="162" r="32" fill="var(--lf)"/></svg><span>${sw ? `${sw} ${sw === 1 ? 'semana seguida' : 'semanas seguidas'}` : ''}</span></div>
    <h1${long ? ' class="long"' : ''}>${esc(title)}</h1><p>${sub.map(esc).join('<br>')}</p><div class="hcta">${btn}</div></div>`;
  const firstFig = ids => ids.find(hasLine) || ids.find(hasFig);
  let html, ids = [], today1 = false;
  if (wo) {
    const d = wo.items.reduce((a, it) => a + it.sets.filter(s => s.done).length, 0), t = wo.items.reduce((a, it) => a + it.sets.length, 0);
    ids = wo.items.map(it => it.ex); const cur = wo.items[wo.cur]?.ex;
    html = hero({ title: sName(wo.name), sub: wo.type === 'amrap' ? ['En curso'] : ['En curso', `${d} de ${t} series`], ex: cur && hasFig(cur) ? cur : firstFig(ids), long: sName(wo.name).length > 22, btn: `<button class="btn pri big" id="resumeWo">Continuar entreno</button>` });
  } else if (prog) {
    const pos = progPosition(prog, act.done), dt = doneToday(act);
    if (dt && homeAhead !== isoDay()) {
      const sc = dt.sets.filter(x => x.score != null), avg = sc.length ? Math.round(sc.reduce((a, x) => a + x.score, 0) / sc.length) : null, nm = sName(dt.name);
      today1 = true; ids = [...new Set(dt.sets.map(x => x.ex))];
      html = hero({ title: nm, sub: ['Hecho hoy', `${Math.max(1, Math.round((dt.dur || 0) / 60000))} min`, `${dt.nSets ?? dt.sets.length} series`, ...(avg != null ? [`Nota ${avg}`] : [])], ex: firstFig(ids), long: nm.length > 22, btn: `<button class="btn pri big" data-rep="${dt.ts}">Ver informe</button>` })
        + `<div class="nextup"><p>${pos.finished ? 'Has completado el programa.' : `Lo siguiente: <b>${esc(sName(pos.session.name))}</b>`}</p><button class="btn" ${pos.finished ? 'data-go="programs">Elegir otro' : 'id="homeAhead">Adelantarlo a hoy'}</button></div>`;
    } else if (pos.finished) html = hero({ title: 'Programa completado', sub: [`${pos.total} semanas hechas`], ex: 'sentadilla', btn: '<button class="btn pri big" data-go="programs">Elegir el siguiente</button>' });
    else {
      const s = pos.session; ids = s.items.map(it => it.ex);
      const dn = sDay(s.name);
      html = hero({ title: sName(s.name), sub: [...(dn ? [dn] : []), `${s.items.length} ejercicios`, `${sessionMinutes(s)} minutos`], ex: firstFig(ids), long: sName(s.name).length > 22, btn: '<button class="btn pri big" id="startToday">Empezar entreno</button>' });
    }
  } else {
    const recs = recommendPrograms(prof).slice(0, 3);
    html = hero({ title: prof ? 'Elige tu programa' : 'Crea tu plan', sub: prof ? ['Según tu objetivo,', 'nivel y material'] : ['Dinos tu objetivo', 'y te decimos qué', 'toca cada día'], ex: 'peso-muerto', btn: prof ? '<button class="btn pri big" data-go="programs">Ver los programas</button>' : '<button class="btn pri big" id="openOb">Configurar en 30 segundos</button>' })
      + (recs.length ? `<ul class="recl">${recs.map(p => `<li><button data-prog="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.level)}, ${p.days} días por semana, ${progWeeks(p)} semanas</span></button></li>`).join('')}</ul>` : '');
  }
  $('todayBox').innerHTML = html; renderFocus(ids, today1);
  $('quickBox').innerHTML = `<button class="btn" id="hCustom">Crear entreno</button><button class="btn" id="hAmrap">AMRAP</button>${customs().slice(0, 2).map(c => `<button class="btn" data-cstart="${c.id}">${ICON.play}${esc(c.name)}</button>`).join('')}`;
  $('hCustom').onclick = () => openBuilder(); $('hAmrap').onclick = () => openBuilder(null, 'amrap');
  $('quickBox').querySelectorAll('[data-cstart]').forEach(b => b.onclick = () => startCustom(customs().find(c => c.id === b.dataset.cstart)));
  $('resumeWo')?.addEventListener('click', () => go('workout'));
  $('homeAhead')?.addEventListener('click', () => { homeAhead = isoDay(); renderHome(); });
  $('startToday')?.addEventListener('click', () => startWorkout(prog, progPosition(prog, act.done)));
  $('openOb')?.addEventListener('click', () => openOnboarding());
  $('todayBox').querySelectorAll('[data-prog]').forEach(li => li.onclick = () => go('program', li.dataset.prog));
  // análisis rápido: lo último analizado + ejercicios de su disciplina
  const hist = store.get('hist', []), seen = [...new Set(hist.slice().reverse().map(h => h.ex))].filter(EX);
  const disc = profileDisc(), base = ['sentadilla', 'press-banca', 'dominadas', 'peso-muerto', 'arrancada', 'flexiones', 'cargada', 'curl'];
  const pick = [...new Set([...seen, ...EXERCISES.filter(e => disc && e.disc.includes(disc)).map(e => e.id), ...base])].slice(0, 10).map(EX);
  $('quick').innerHTML = pick.map(e => { const last = hist.filter(h => h.ex === e.id).at(-1); return `<button class="qcard" data-ex="${e.id}">${exFig(e, DISC(e.disc[0]).color)}<b>${esc(e.name)}</b><span>${last ? `Última nota <b style="color:${scoreCol(last.avg)}">${last.avg}</b>` : 'Vista ' + esc(e.view)}</span></button>`; }).join('');
  $('quick').querySelectorAll('[data-ex]').forEach(b => b.onclick = () => openExercise(b.dataset.ex));
  // últimos
  const rec = [...wos.map(w => ({ wo: 1, ts: w.ts, d: w.d, t: w.name, s: `${w.progName || 'Entreno libre'} · ${mmss(w.dur / 1000).replace(/:\d+$/, '')} min · ${w.nSets} series${w.vol ? ' · ' + kgf(w.vol) + ' kg' : ''}`, sc: w.tech })),
    ...hist.filter(h => h.d && !h.wo).map(h => ({ ts: h.ts || 0, d: h.d, t: EX(h.ex)?.name || h.ex, s: `Análisis · ${h.weight ? h.weight + ' kg × ' : ''}${h.reps} reps`, sc: h.avg }))].sort((a, b) => b.ts - a.ts).slice(0, 5);
  $('recent').innerHTML = rec.length ? rec.map(r => { const dt = new Date(r.d + 'T12:00'); return `<li${r.wo ? ` data-rep="${r.ts}" class="tap" role="button" tabindex="0" aria-label="Ver informe de ${esc(r.t)}"` : ''}><div class="d"><span class="num">${dt.getDate()}</span><small>${dt.toLocaleDateString('es-ES', { month: 'short' })}</small></div><div><b>${esc(r.t)}</b><span>${esc(r.s)}</span></div><span class="sc" style="color:${r.sc != null ? scoreCol(r.sc) : 'var(--dim)'}">${r.sc ?? '–'}</span></li>`; }).join('')
    : '<li class="emptyc" style="display:block">Aún no hay entrenos. Empieza el de hoy o analiza un ejercicio con la cámara.</li>';
}

/* ---------- Programas ---------- */
let pFilter = 'all';
function progCard(p, tag) {
  const d = DISC(p.disc), act = store.get('active', null);
  return `<button class="pcard" style="--dc:${d.color}" data-prog="${p.id}">
    <div class="hd"><div><div class="chips" style="margin-bottom:8px"><span class="chip"><i style="background:${d.color}"></i>${esc(d.name)}</span><span class="chip">${esc(p.level)} ${lvBars(p.level)}</span>${act?.id === p.id ? '<span class="chip act-tag">Activo</span>' : tag ? `<span class="chip rec-tag">${tag}</span>` : ''}</div><h3>${esc(p.name)}</h3></div>${figSVG(d.fig, d.color)}</div>
    <p>${esc(p.desc)}</p>
    <div class="pmeta"><div><span class="num">${p.days}</span><small>días/sem</small></div><div><span class="num">${progWeeks(p)}</span><small>semanas</small></div><div><span class="num">${sessionMinutes(p.phases[0].sessions[0])}</span><small>min/sesión</small></div><div><span class="num">${p.phases.length}</span><small>${p.phases.length === 1 ? 'fase' : 'fases'}</small></div></div>
    <div class="chips">${p.equip.map(e => `<span class="chip">${esc(e)}</span>`).join('')}</div></button>`;
}
// Entreno guardado del día n del programa. Se empareja hacia atrás por el nombre de la sesión, así un día saltado o borrado queda vacío y no descoloca a los demás
function dayWorkout(p, act, n) {
  if (n >= act.done) return null;
  const W = workouts().filter(x => x.prog === p.id), known = new Set(p.phases.flatMap(f => f.sessions.map(x => x.name)));
  for (let m = act.done - 1, i = W.length - 1; m >= n && i >= 0; m--) {
    const ok = W[i].name === progPosition(p, m).session.name || !known.has(W[i].name);
    if (m === n) return ok ? W[i] : null;
    if (ok) i--;
  }
  return null;
}
function renderWeek() {
  const act = store.get('active', null), p = act && PROG(act.id), box = $('pWeek');
  if (!p) { box.innerHTML = '<h1 class="pgt">Plan</h1><p class="lead">Elige un programa y aquí verás qué toca cada día, con la nota de cada entreno.</p>'; return; }
  // si el de hoy ya está hecho, la semana se queda en él hasta que cambie el día
  const dt = homeAhead !== isoDay() && act.done > 0 ? doneToday(act) : null, nd = act.done - (dt ? 1 : 0), pos = progPosition(p, nd);
  if (pos.finished) { box.innerHTML = `<h1 class="pgt">Programa completado</h1><p class="lead">${esc(p.name)}. Elige el siguiente aquí abajo.</p>`; return; }
  const wk = pos.week - 1, k = nd % p.days, before = p.phases.slice(0, pos.pi).reduce((a, f) => a + f.weeks, 0), S0 = pos.phase.sessions;
  const rows = Array.from({ length: p.days }, (_, i) => {
    const s = S0[((wk - before) * p.days + i) % S0.length], dn = sDay(s.name), let1 = dn ? (dn === 'Miércoles' ? 'X' : dn[0]) : i + 1, w = i < k ? dayWorkout(p, act, nd - k + i) : null, info = `${s.items.length} ejercicios, ${sessionMinutes(s)} min`;
    if (i === k) { const ids = s.items.map(x => x.ex), f = ids.find(hasLine) || ids.find(hasFig); return `<li class="now" data-pday="${nd}"><div><span class="dl num">${let1}</span><h2>${esc(sName(s.name))}</h2><p>${dt ? 'Hecho hoy' : info}</p><button class="btn pri" ${dt ? `data-rep="${dt.ts}">Ver informe` : `id="pwStart">${store.get('wo', null) ? 'Continuar' : 'Empezar'}`}</button><button class="btn sec" data-pday="${nd}">Ver ejercicios</button></div>${f ? fig3(f, { line: true, eager: true }) : ''}</li>`; }
    return `<li class="${i < k ? 'done' : ''}" data-pday="${nd - k + i}" role="button" tabindex="0" aria-label="Ver los ejercicios de ${esc(s.name)}"><span class="dl num">${let1}</span><div><b>${esc(sName(s.name))}</b><span>${w ? `${s.items.length} ejercicios, ${Math.max(1, Math.round(w.dur / 60000))} min` : info}</span></div>${i < k ? `<span class="num sc" style="color:${!w ? 'var(--dim)' : w.tech != null ? scoreCol(w.tech) : 'var(--lime)'}">${w ? w.tech ?? ICON.check : '–'}</span>` : ''}</li>`;
  }).join('');
  box.innerHTML = `<div class="pwh"><h1 class="pgt">Semana ${pos.week} de ${pos.total}</h1><button class="rbtn" id="pwMore" aria-label="Ver el programa completo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button></div><p class="lead">${esc(p.name)}, fase de ${esc(pos.phase.name.toLowerCase())}</p>
    <div class="wkseg" aria-hidden="true">${Array.from({ length: pos.total }, (_, i) => `<i><b style="width:${i < wk ? 100 : i === wk ? k / p.days * 100 : 0}%"></b></i>`).join('')}</div><ul class="wkl">${rows}</ul>`;
  $('pwMore').onclick = () => go('program', p.id);
  if (!dt) $('pwStart').onclick = () => store.get('wo', null) ? go('workout') : startWorkout(p, pos);
}
// Un día del programa: n = número de entreno desde el principio. Los hechos enseñan lo que hiciste; los demás, lo que toca con el peso previsto
let lastDay = 0;
function renderDay(n = lastDay) {
  const act = store.get('active', null), p = act && PROG(act.id); if (!p) return go('programs');
  const max = progWeeks(p) * p.days - 1; n = lastDay = Math.max(0, Math.min(max, n));
  const at = i => progPosition(p, i), pos = at(n), s = pos.session, dt = homeAhead !== isoDay() && act.done > 0 ? doneToday(act) : null, cur = act.done - (dt ? 1 : 0);
  const done = n < act.done, w = dayWorkout(p, act, n), now = n === act.done && !dt, name = w?.name || s.name, wo = store.get('wo', null);
  const nav = (i, dir) => { if (i < 0 || i > max) return '<span></span>'; const x = at(i).session.name, ar = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="${dir < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg>`, t = `<span><small>${dir < 0 ? 'Anterior' : 'Siguiente'}</small><b>${esc(sDay(x) || sName(x))}</b></span>`; return `<button type="button" class="${dir < 0 ? 'prev' : 'next'}" data-pday="${i}" aria-label="${dir < 0 ? 'Día anterior' : 'Día siguiente'}: ${esc(x)}">${dir < 0 ? ar + t : t + ar}</button>`; };
  const li = (id, txt, right = '') => { const e = EX(id); return `<li data-ex="${id}" role="button" tabindex="0" aria-label="Ver ${esc(e.name)}">${exFig(e, DISC(p.disc).color)}<div><b>${esc(e.name)}</b>${txt}</div>${right}</li>`; };
  let status, rows;
  if (w) {
    const by = {}; w.sets.forEach(x => { if (EX(x.ex)) (by[x.ex] ??= []).push(x); });
    status = `${longDay(w.d)}, ${Math.max(1, Math.round((w.dur || 0) / 60000))} min, ${w.nSets ?? w.sets.length} series`;
    rows = Object.entries(by).map(([id, L]) => { const sc = L.filter(x => x.score != null), a = sc.length ? Math.round(sc.reduce((t, x) => t + x.score, 0) / sc.length) : null, hold = EX(id).mode === 'hold';
      return li(id, `<span>${L.map(x => x.kg ? `${kgf(x.kg)} kg × ${x.reps}` : hold ? `${x.reps} s` : `${x.reps} reps`).join(', ')}</span>`, a != null ? `<span class="v" style="color:${scoreCol(a)}"><b class="num">${a}</b><small>nota</small></span>` : ''); }).join('');
  } else {
    const items = [...s.items, ...progExtras(p.id, s.name)].filter(it => EX(it.ex)), d = n - cur;
    status = `${done ? 'Sin entreno guardado' : now ? 'Es el que toca ahora' : d === 1 ? 'Es el siguiente entreno' : `Dentro de ${d} entrenos`}, ${items.length} ejercicios, ${sessionMinutes({ items })} min`;
    rows = items.map(it => { const b = done ? null : buildItem(it), ks = b ? b.sets.map(x => x.kg).filter(Boolean) : [], lo = Math.min(...ks), hi = Math.max(...ks), r = String(it.reps);
      return li(it.ex, `<span>${it.sets} × ${/s$/.test(r) ? esc(r.slice(0, -1)) + ' s' : esc(r) + ' reps'}, descanso ${mmss(it.rest)}</span>${it.note ? `<span>${esc(it.note)}</span>` : ''}`, ks.length ? `<span class="v"><b class="num">${lo === hi ? kgf(hi) : `${kgf(lo)}-${kgf(hi)}`}</b><small${b.up ? ' class="up"' : b.down ? ' class="down"' : ''}>${b.up ? 'kg, subes' : b.down ? 'kg, bajas' : 'kg'}</small></span>` : ''); }).join('');
  }
  $('dayBox').innerHTML = `<nav class="daynav" aria-label="Cambiar de día">${nav(n - 1, -1)}${nav(n + 1, 1)}</nav>
    <p class="lead">Semana ${pos.week} de ${pos.total}${sDay(name) ? `, ${sDay(name).toLowerCase()}` : ''}</p><h1 class="pgt">${esc(sName(name))}</h1><p class="lead">${esc(status)}</p>
    ${!done ? (wo ? `<p class="note">Tienes abierto «${esc(sName(wo.name))}». Termínalo o descártalo para empezar otro.</p><button class="btn pri big" id="dayStart">Ir al entreno abierto</button>` : `<button class="btn pri big" id="dayStart">${now ? 'Empezar entreno' : 'Entrenar este día'}</button>${n > act.done ? '<p class="note">El plan seguirá desde este día. Los que te saltas quedan sin entreno.</p>' : ''}`) : w ? `<button class="btn big" data-rep="${w.ts}">Ver informe</button>` : ''}
    <ul class="dayl">${rows}</ul>${!done && rows.includes('class="v"') ? '<p class="note">El peso es el previsto según tu última sesión de cada ejercicio.</p>' : ''}`;
  $('dayStart')?.addEventListener('click', () => store.get('wo', null) ? go('workout') : startWorkout(p, pos, n));
}
const dayTap = e => {
  const t = e.target.closest?.('[data-pday], #dayBox [data-ex], button'); if (!t) return false;
  if (t.dataset.pday != null) go('day', +t.dataset.pday); else if (t.matches('#dayBox [data-ex]')) openExercise(t.dataset.ex); else return false;
  return true;
};
document.addEventListener('click', dayTap);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-pday], #dayBox li') && dayTap(e)) e.preventDefault(); });
function renderPrograms() {
  renderWeek();
  const opts = [['all', 'Todos'], ...DISCIPLINES.map(d => [d.id, d.name])];
  $('pFilters').innerHTML = opts.map(([id, n]) => `<button aria-pressed="${pFilter === id}" data-f="${id}">${esc(n)}</button>`).join('');
  const recs = recommendPrograms(store.get('profile', null)).slice(0, 2);
  const list = PROGRAMS.filter(p => pFilter === 'all' || p.disc === pFilter);
  $('pRec').innerHTML = pFilter === 'all' && recs.length ? `<h3 class="subh">Para ti</h3><div class="pgrid">${recs.map(p => progCard(p, 'Recomendado')).join('')}</div><h3 class="subh">Todos</h3>` : '';
  $('pGrid').innerHTML = list.map(p => progCard(p)).join('');
  const cs = customs();
  $('pMine').innerHTML = `<div class="shead"><h2>Mis entrenos</h2></div><div class="mine">${cs.map(c => `<div class="mcard"><button class="mmain" data-edit="${c.id}"><b>${esc(c.name)}</b><span>${c.type === 'amrap' ? `<em class="amtag">AMRAP ${c.min}′</em> ${c.items.length} ejercicios por ronda · ` : `${c.items.length} ejercicios · ${c.items.reduce((a, it) => a + (+it.sets || 0), 0)} series · `}${c.items.slice(0, 3).map(it => esc(EX(it.ex)?.name || '')).join(', ')}${c.items.length > 3 ? '…' : ''}</span></button><button class="btn pri" data-start="${c.id}">${ICON.play}Empezar</button></div>`).join('')}
    <button class="mnew" id="newCustom"><span>+</span><b>Crear entreno</b><small>Elige tus ejercicios, series y descansos</small></button><button class="mnew am" id="newAmrap"><span>⏱</span><b>Crear AMRAP</b><small>Circuito contra el reloj: tantas rondas como puedas</small></button></div>`;
  $('newCustom').onclick = () => openBuilder(); $('newAmrap').onclick = () => openBuilder(null, 'amrap');
  $('pMine').querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openBuilder(b.dataset.edit));
  $('pMine').querySelectorAll('[data-start]').forEach(b => b.onclick = () => startCustom(customs().find(c => c.id === b.dataset.start)));
  document.querySelectorAll('#v-programs [data-prog]').forEach(b => b.onclick = () => go('program', b.dataset.prog));
}
$('pFilters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { pFilter = b.dataset.f; renderPrograms(); } });
let lastProg = null;
function renderProgram(id) {
  const p = PROG(id); if (!p) return go('programs'); lastProg = id;
  const d = DISC(p.disc), act = store.get('active', null), isAct = act?.id === p.id, pos = isAct ? progPosition(p, act.done) : null;
  const allEx = new Set(p.phases.flatMap(f => f.sessions.flatMap(s => s.items.map(i => i.ex))));
  $('pDetail').innerHTML = `<div class="phero" style="--dc:${d.color}"><div class="chips"><span class="chip"><i style="background:${d.color}"></i>${esc(d.name)}</span><span class="chip">${esc(p.level)} ${lvBars(p.level)}</span>${p.equip.map(e => `<span class="chip">${esc(e)}</span>`).join('')}</div>
    <h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p>
    <div class="meta3"><div><span class="num">${progWeeks(p)}</span><small>semanas</small></div><div><span class="num">${p.days}</span><small>días por semana</small></div><div><span class="num">${sessionMinutes(p.phases[0].sessions[0])}</span><small>min por sesión</small></div><div><span class="num">${allEx.size}</span><small>ejercicios</small></div>${isAct ? `<div><span class="num" style="color:${d.color}">${act.done}</span><small>entrenos hechos</small></div>` : ''}</div>
    <div class="cta">${isAct ? `<button class="btn pri big" id="pStartNext">${ICON.play}Empezar: ${esc(pos.session.name)}</button><button class="btn" id="pRestart">Reiniciar programa</button>` : `<button class="btn pri big" id="pActivate">Empezar este programa</button>`}</div></div>
    <div class="shead"><h2>Fases</h2></div>
    <div class="phases" style="--dc:${d.color}">${p.phases.map((f, i) => `<div class="phase ${pos && pos.pi === i ? 'cur' : ''}"><small>Fase ${i + 1} · ${f.weeks} ${f.weeks === 1 ? 'semana' : 'semanas'}</small><b>${esc(f.name)}</b><span>${esc(f.focus)}</span></div>`).join('')}</div>
    ${p.phases.map((f, i) => `<div class="sess"><div class="shead"><h2 style="font-size:24px">Fase ${i + 1}: ${esc(f.name)}</h2></div>${f.sessions.map(s => `<h3>${esc(s.name)} <span>${sessionMinutes(s)} min · ${s.items.reduce((a, it) => a + it.sets, 0)} series</span></h3>
      <ul class="exl">${s.items.map(it => { const e = EX(it.ex); return `<li data-ex="${e.id}">${exFig(e, d.color)}<div><b>${esc(e.name)}</b><br><span>${esc(e.muscles)}${it.note ? ' · ' + esc(it.note) : ''} · descanso ${mmss(it.rest)}</span></div><span class="num">${it.sets}×${esc(it.reps)}</span></li>`; }).join('')}</ul>`).join('')}</div>`).join('')}`;
  $('pDetail').querySelectorAll('[data-ex]').forEach(li => li.onclick = () => openExercise(li.dataset.ex));
  $('pActivate')?.addEventListener('click', () => { store.set('active', { id: p.id, done: 0, start: isoDay() }); go('home'); });
  $('pRestart')?.addEventListener('click', () => { store.set('active', { id: p.id, done: 0, start: isoDay() }); renderProgram(p.id); });
  $('pStartNext')?.addEventListener('click', () => startWorkout(p, pos));
}

/* ---------- Ejercicios ---------- */
let libTab = null, libOpen = false;
let filter = 'all', eqF = 'all', musF = new Set(), query = '', showNC = false;
const NC_DISC = ['movilidad', 'atletico'];
const camOk = (e, disc) => showNC || !e.nocam || NC_DISC.includes(disc);
const moreNC = (n, disc) => NC_DISC.includes(disc) ? '' : showNC ? `<button type="button" class="morenc" data-morenc>Ocultar ejercicios sin cámara</button>` : n ? `<button type="button" class="morenc" data-morenc>Ver más ejercicios (sin cámara) · ${n}</button>` : '';
const EQ = [['all', 'Todo el material'], ['barra', 'Barra'], ['mancuernas', 'Mancuernas'], ['kettlebell', 'Kettlebell'], ['maq', 'Máquinas y poleas'], ['pc', 'Peso corporal']];
const eqMatch = (e, f) => f === 'all' || (f === 'maq' ? ['máquina', 'polea'].includes(e.equip) : f === 'pc' ? ['peso corporal', 'barra de dominadas', 'barra baja', 'paralelas'].includes(e.equip) : e.equip === f);
const MUSG = [['all', 'Todos los músculos'], ['pecho', 'Pecho', ['pecho']], ['espalda', 'Espalda', ['espalda', 'trapecio', 'lumbar']], ['hombros', 'Hombros', ['hombros']], ['biceps', 'Bíceps', ['biceps']], ['triceps', 'Tríceps', ['triceps']], ['antebrazo', 'Antebrazo', ['antebrazo']], ['abdomen', 'Abdomen y core', ['abdomen']], ['gluteo', 'Glúteo', ['gluteo']], ['cuadriceps', 'Cuádriceps', ['cuadriceps']], ['isquios', 'Isquios', ['isquios']], ['aductores', 'Aductores', ['aductores']], ['gemelos', 'Gemelos', ['gemelos']]];
const musMatch = (e, f) => { if (!f.size) return true; const m = EX_MUSCLES[e.id]; return !!m && MUSG.some(g => f.has(g[0]) && m.p.some(k => g[2].includes(k))); };
const MUS_SIDE = { pecho: 'front', abdomen: 'front', biceps: 'front', hombros: 'front', antebrazo: 'front', cuadriceps: 'front', aductores: 'front', espalda: 'back', triceps: 'back', gluteo: 'back', isquios: 'back', gemelos: 'back' };
const musTileCache = {};
function musTileSVG(gid) {
  const sex = store.get('profile', null)?.sex === 'f' ? 'f' : 'm', key = sex + gid; if (musTileCache[key]) return musTileCache[key];
  const g = MUSG.find(x => x[0] === gid), side = MUS_SIDE[gid], B = BODY[sex][side], M = BODY_META[sex + side];
  const c = M.C[gid] || M.C[g[2][0]], S = M.bb[3] * 0.46, x = M.cx - S / 2, y = Math.max(M.bb[1], Math.min(c[1] - S / 2, M.bb[1] + M.bb[3] - S));
  return musTileCache[key] = `<svg viewBox="${x} ${y} ${S} ${S}" aria-hidden="true"><path d="${B.border}" fill="#0d1424" stroke="#22e3ff" stroke-opacity=".5" stroke-width="${S / 120}"/>${B.parts.map(([id, d]) => `<path d="${d}" fill="${g[2].includes(id) ? '#c6ff3d' : id.startsWith('deco') ? 'none' : '#26324d'}" stroke="${g[2].includes(id) ? '#eaffd0' : '#3b4a6e'}" stroke-width="${S / 260}"/>`).join('')}</svg>`;
}
const musOpen = {};
function musSel(box, cur) {
  const names = MUSG.filter(g => cur.has(g[0])).map(g => g[1]);
  return `<div class="musbar"><button type="button" class="musbtn" data-mtoggle aria-expanded="${!!musOpen[box]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="4.5" r="2.5"/><path d="M12 7v7m-5-5 5 2 5-2M9 22l3-8 3 8"/></svg>Músculo: <b>${esc(names.length ? names.join(', ') : 'Todos')}</b></button>${cur.size ? '<button type="button" class="musclr" data-mclear>Quitar</button>' : ''}</div>`
    + (musOpen[box] ? `<div class="musgrid">${MUSG.slice(1).map(([id, n]) => `<button type="button" class="mtile" data-mg="${id}" aria-pressed="${cur.has(id)}">${musTileSVG(id)}<span>${esc(n)}</span></button>`).join('')}</div>` : '');
}
function musWire(boxId, get, set) {
  $(boxId).addEventListener('click', e => {
    if (e.target.closest('[data-mtoggle]')) { musOpen[boxId] = !musOpen[boxId]; set(get()); return; }
    if (e.target.closest('[data-mclear]')) { set(new Set()); return; }
    const t = e.target.closest('[data-mg]'); if (!t) return;
    const cur = new Set(get()); cur.has(t.dataset.mg) ? cur.delete(t.dataset.mg) : cur.add(t.dataset.mg); set(cur);
  });
}
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const LIBT = [['mejorar', 'Para mejorar'], ['mios', 'Míos'], ['all', 'Todos'], ['nc', 'Sin cámara']];
// última serie grabada de cada ejercicio
const lastBy = () => { const L = {}; for (const h of store.get('hist', [])) L[h.ex] = h; return L; };
function mineIds() {
  const act = store.get('active', null), p = act && PROG(act.id), ids = new Set(Object.keys(lastBy()));
  workouts().forEach(w => w.sets.forEach(s => ids.add(s.ex))); customs().forEach(c => c.items.forEach(i => ids.add(i.ex)));
  if (p && !progPosition(p, act.done).finished) progPosition(p, act.done).phase.sessions.forEach(s => s.items.forEach(i => ids.add(i.ex)));
  return ids;
}
function renderLibrary() {
  if (!libTab) libTab = Object.values(lastBy()).some(h => h.avg < UP_AVG) ? 'mejorar' : 'all';
  $('filters').innerHTML = [['all', 'Todas'], ...DISCIPLINES.map(d => [d.id, d.name])].map(([id, n]) => `<button aria-pressed="${filter === id}" data-g="${id}">${esc(n)}</button>`).join('');
  $('eqFilters').innerHTML = EQ.map(([id, n]) => `<button class="fbtn" aria-pressed="${eqF === id}" data-eq="${id}">${esc(n)}</button>`).join('');
  $('musFilters').innerHTML = musSel('musFilters', musF);
  const n = (filter !== 'all') + (eqF !== 'all') + (musF.size > 0);
  $('libFilters').hidden = !libOpen; $('libFilt').setAttribute('aria-expanded', libOpen); $('libFiltL').textContent = n ? `Filtros: ${n}` : 'Filtrar'; $('libFilt').classList.toggle('on', n > 0);
  $('libTabs').innerHTML = LIBT.map(([id, t]) => `<button data-lt="${id}" aria-pressed="${libTab === id}">${t}</button>`).join('');
  renderList();
}
$('libFilt').onclick = () => { libOpen = !libOpen; renderLibrary(); };
$('libTabs').addEventListener('click', e => { const b = e.target.closest('[data-lt]'); if (b) { libTab = b.dataset.lt; renderLibrary(); } });
function renderList() {
  const last = lastBy(), q = fold(query.trim()), mine = libTab === 'mios' ? mineIds() : null;
  const all = EXERCISES.filter(e => (filter === 'all' || e.disc.includes(filter)) && eqMatch(e, eqF) && musMatch(e, musF) && (!q || fold(e.name + ' ' + e.muscles + ' ' + e.group).includes(q)));
  // al buscar se mira en todos los ejercicios, sea cual sea la pestaña
  const list = q ? [...all].sort((a, b) => !!a.nocam - !!b.nocam) : libTab === 'mejorar' ? all.filter(e => last[e.id] && last[e.id].avg < UP_AVG).sort((a, b) => last[a.id].avg - last[b.id].avg) : mine ? all.filter(e => mine.has(e.id)) : libTab === 'nc' ? all.filter(e => e.nocam) : all.filter(e => !e.nocam || NC_DISC.includes(filter));
  $('count').textContent = q || libTab !== 'mejorar' ? `${list.length} ${list.length === 1 ? 'ejercicio' : 'ejercicios'}` : list.length ? 'Con nota menor de 85 en la última serie, de peor a mejor.' : '';
  $('grid').innerHTML = list.length ? list.map(e => {
    const h = last[e.id], z = h && worstZone(h);
    return `<button class="excard" data-id="${e.id}"><span class="exf3">${exFig(e, DISC(e.disc[0]).color)}</span><b>${esc(e.name)}</b><span class="ex2"${h ? ` style="color:${scoreCol(h.avg)}"` : ''}>${h ? `Nota ${h.avg}${z ? `, ${ZONES[z][0].split(' ')[0].toLowerCase()}` : ''}` : e.nocam ? 'Sin cámara' : esc(e.group)}</span></button>`;
  }).join('') : `<div class="emptyc">${!q && libTab === 'mejorar' ? 'Nada por mejorar todavía: graba una serie con la cámara y aquí saldrán los ejercicios con nota menor de 85.' : 'Nada coincide. Prueba con otro nombre o quita algún filtro.'}</div>`;
}
$('filters').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { filter = b.dataset.g; renderLibrary(); } });
musWire('musFilters', () => musF, v => { musF = v; renderLibrary(); });
$('eqFilters').addEventListener('click', e => { const b = e.target.closest('[data-eq]'); if (b) { eqF = b.dataset.eq; renderLibrary(); } });
$('q').addEventListener('input', e => { query = e.target.value; renderList(); });
$('grid').addEventListener('click', e => { const c = e.target.closest('.excard'); if (c) openExercise(c.dataset.id); });

/* ---------- Progreso ---------- */
// Evolución de pesos por ejercicio
// En ejercicios con peso se sigue el peso; en los demás, las reps o los segundos
const kgUnit = id => { const e = EX(id); return e.loaded && e.mode !== 'hold' ? 'kg' : e.mode === 'hold' ? 's' : 'reps'; };
function kgLog(wos, hist) {
  const L = {};
  const add = (ex, d, kg, reps, src) => {
    if (!reps || !EX(ex)) return; if (kgUnit(ex) !== 'kg') { kg = Math.round(reps); reps = 1; } if (!kg) return; const v = e1rm(kg, reps), a = (L[ex] ??= []); let x = a.find(y => y.d === d);
    if (!x) a.push(x = { d, kg, reps, v, top: kg, tr: reps, n: 1, sets: [], wo: src === 'wo' });
    else { x.n++; if (kg > x.top) { x.top = kg; x.tr = reps; } else if (kg === x.top) x.tr = Math.max(x.tr, reps); if (v > x.v) Object.assign(x, { kg, reps, v }); }
    // una serie de cámara hecha dentro de un entreno ya está en el entreno: no se lista dos veces
    if (src === 'wo' || src === 'free' || !x.wo) x.sets.push({ kg, reps });
  };
  wos.forEach(w => w.sets.forEach(s => add(s.ex, w.d, s.kg, s.reps, 'wo')));
  hist.forEach(h => add(h.ex, h.d, h.weight, h.best ?? h.reps, h.wo === false ? 'free' : 'cam'));
  for (const a of Object.values(L)) a.sort((x, y) => (x.d < y.d ? -1 : 1));
  return L;
}
// «Tus pesos» en la ficha del ejercicio: última vez serie a serie, récord, 1RM estimado y evolución del peso máximo
function renderMyKg(ex) {
  const box = $('myKgSec'); if (!box) return;
  const L = kgLog(workouts(), store.get('hist', []))[ex.id] || [];
  if (!ex.loaded || ex.mode === 'hold') { box.hidden = true; return; }
  box.hidden = false;
  if (!L.length) { $('myKg').innerHTML = '<p class="note">Aún no hay pesos de este ejercicio. Cuando apuntes los kg de una serie, la próxima vez empezarás desde ahí.</p>'; return; }
  const last = lastSetsFor(ex.id), rec = Math.max(...L.map(x => x.top)), best = L.reduce((m, x) => (x.v > m.v ? x : m)), pts = L.slice(-12);
  const mx = Math.max(...pts.map(x => x.top)), mn = Math.min(...pts.map(x => x.top)), sp = mx - mn || 1;
  const path = pts.map((x, i) => `${pts.length > 1 ? (i / (pts.length - 1) * 100).toFixed(1) : 50},${(34 - (x.top - mn) / sp * 28).toFixed(1)}`).join(' ');
  const sug = suggestion({ ex: ex.id, sets: last.length || 3, reps: '8-12' }), fd = d => new Date(d + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  $('myKg').innerHTML = `<div class="mykg">
    <div><small>Última vez · ${fd(L.at(-1).d)}</small><b>${last.length ? last.map(s => `${kgf(s.kg || 0)}×${s.reps ?? '–'}`).join(' · ') : kgf(L.at(-1).top) + ' kg'}</b></div>
    <div><small>Récord</small><span class="num">${kgf(rec)}</span> kg</div><div><small>1RM estimado</small><span class="num">${kgf(Math.round(best.v))}</span> kg</div>
    ${sug.kg ? `<div class="nx"><small>Próxima vez empiezas con${sug.up ? ' <em class="up">▲ toca subir</em>' : sug.down ? ' <em class="dn">▼ toca bajar</em>' : ''}</small><span class="num" style="color:var(--cy)">${last.length ? last.map(x => kgf(sug.down ? Math.min(x.kg || sug.kg, sug.kg) : (x.kg || sug.kg) + (sug.up ? ex.step || 2.5 : 0))).join(' · ') : kgf(sug.kg)}</span> kg</div>` : ''}
  </div>${pts.length > 1 ? `<svg class="mykgsp" viewBox="-3 0 106 40" preserveAspectRatio="none" aria-label="Peso máximo por sesión"><polyline points="${path}" fill="none" stroke="var(--cy)" stroke-width="1.6" vector-effect="non-scaling-stroke"/>${pts.map((x, i) => `<circle cx="${(i / (pts.length - 1) * 100).toFixed(1)}" cy="${(34 - (x.top - mn) / sp * 28).toFixed(1)}" r="1.4" fill="var(--cy)"/>`).join('')}</svg><p class="note" style="margin:2px 0 0">Peso máximo de tus últimas ${pts.length} sesiones (${kgf(mn)}–${kgf(mx)} kg)</p>` : ''}`;
}
// Tus ejercicios en Progreso: resumen, todos los del programa activo por días, lista completa por músculo y pantalla de cada ejercicio
const KG_MAX = 5, kgVal = (id, x) => `${kgf(x.top)} ${kgUnit(id)}`, KG_ST = { up: 'Suben', eq: 'Igual', down: 'Bajan' };
const KG_GRP = { 'Cadena posterior': 'Femoral y glúteo', 'Glúteo': 'Femoral y glúteo', 'Hombros y piernas': 'Cuerpo completo', 'Piernas y hombros': 'Cuerpo completo', 'Cuerpo superior': 'Cuerpo completo' };
const KG_ORD = ['Pecho', 'Espalda', 'Hombros', 'Brazos', 'Piernas', 'Femoral y glúteo', 'Core', 'Cuerpo completo'];
const KG_ASSIST = new Set(['dominadas-asistidas']); // aquí los kg son ayuda: menos es mejor
const kgLoad = () => kgLog(workouts(), store.get('hist', []));
const kgDay = d => { const t = new Date(d + 'T12:00'); return t.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', ...(t.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }); };
const kgBefore = n => isoDay(new Date(Date.now() - n * 864e5));
const kgBetter = (id, x, y) => (x.top !== y.top ? (x.top > y.top) !== KG_ASSIST.has(id) : x.tr > y.tr);
// Compara la última sesión con la anterior al periodo (o con la primera del periodo): manda el peso más alto y, a igual peso, las reps (una arriba o abajo es lo normal)
function kgTrend(id, a, days = 30) {
  const z = a.at(-1), from = kgBefore(days); if (z.d < from) return { k: 'old' };
  const base = a.filter(x => x.d < from).at(-1) || a[0]; if (base === z) return { k: 'new' };
  const dk = z.top - base.top, dr = z.tr - base.tr, sg = n => (n > 0 ? '+' : '−');
  if (dk ? kgUnit(id) !== 'kg' && Math.abs(dk) < 2 : Math.abs(dr) < 2) return { k: 'eq', t: 'Igual', base };
  return { k: kgBetter(id, z, base) ? 'up' : 'down', t: dk ? `${sg(dk)}${kgf(Math.abs(dk))} ${kgUnit(id)}` : `${sg(dr)}${Math.abs(dr)} reps`, base };
}
const kgPins = L => store.get('kgPins', []).filter(id => L[id]);
// Sin programa: los fijados y, hasta completar cinco, los que más haces
function kgMain(L) {
  const pins = kgPins(L), rest = Object.keys(L).filter(id => !pins.includes(id)).sort((a, b) => L[b].length - L[a].length || (L[b].at(-1).d > L[a].at(-1).d ? 1 : L[b].at(-1).d < L[a].at(-1).d ? -1 : L[b].at(-1).v - L[a].at(-1).v));
  return [...pins, ...rest.slice(0, Math.max(0, KG_MAX - pins.length))];
}
// Programa activo: los días de la fase actual con todos sus ejercicios (también los que añadiste tú) y cuál toca hoy
function kgProg() {
  const act = store.get('active', null), p = act && PROG(act.id); if (!p) return null;
  const nd = Math.max(0, act.done - (doneToday(act) ? 1 : 0)), pos = progPosition(p, nd), S = pos.phase.sessions, names = new Set();
  const days = S.filter(x => !names.has(x.name) && names.add(x.name)).map(x => ({ name: x.name, ids: [...new Set([...x.items, ...progExtras(p.id, x.name)].map(i => i.ex))].filter(EX) }));
  return { p, days, ids: [...new Set(days.flatMap(d => d.ids))], now: pos.finished ? null : pos.session.name };
}
function kgSpark(a) {
  const p = a.slice(-10); if (p.length < 2) return '<i class="kgsp"></i>';
  const vs = p.map(x => x.top), lo = Math.min(...vs), sp = Math.max(...vs) - lo, Y = v => (sp ? 25 - (v - lo) / sp * 20 : 15).toFixed(1), X = i => (3 + i / (p.length - 1) * 56).toFixed(1);
  return `<svg class="kgsp" viewBox="0 0 62 30" aria-hidden="true"><polyline points="${p.map((x, i) => `${X(i)},${Y(x.top)}`).join(' ')}" fill="none" stroke="var(--data)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(p.length - 1)}" cy="${Y(vs.at(-1))}" r="3" fill="var(--data)"/></svg>`;
}
function kgRow(id, a) {
  const z = a.at(-1), t = kgTrend(id, a), sub = t.k === 'new' ? 'Primera vez' : t.k === 'old' ? kgDay(z.d) : t.t;
  return `<button type="button" class="kgrow" data-kgopen="${id}"><span class="nm">${esc(EX(id).name)}</span>${kgSpark(a)}<span class="v"><b class="num">${kgVal(id, z)}</b><small class="${t.k}">${sub}</small></span></button>`;
}
function kgCount(L, ids = Object.keys(L)) { const c = { up: 0, eq: 0, down: 0 }; for (const id of ids) if (L[id]) { const k = kgTrend(id, L[id]).k; if (k in c) c[k]++; } return c; }
const kgOpenDays = new Map();
function kgDayBox(d, L, now, tried) {
  const c = kgCount(L, d.ids), has = d.ids.filter(id => L[id]).length, day = sDay(d.name);
  const st = [c.up && `<i class="up">${c.up} ${c.up === 1 ? 'sube' : 'suben'}</i>`, c.eq && `<i>${c.eq} igual</i>`, c.down && `<i class="down">${c.down} ${c.down === 1 ? 'baja' : 'bajan'}</i>`].filter(Boolean).join('') || `<i>${has ? `${has} de ${d.ids.length} con marca` : 'Pendiente'}</i>`;
  return `<details class="kggrp kgday" data-day="${esc(d.name)}" ${kgOpenDays.get(d.name) ?? d.name === now ? 'open' : ''}><summary><div><b>${day ? `${day}, ${esc(sName(d.name)[0].toLowerCase() + sName(d.name).slice(1))}` : esc(sName(d.name))}</b><span class="st">${st}</span></div></summary><div class="kgrows">${d.ids.map(id => L[id] ? kgRow(id, L[id]) : `<div class="kgrow none"><span class="nm">${esc(EX(id).name)}</span><small>${tried.has(id) ? 'Sin kilos apuntados' : 'Pendiente'}</small></div>`).join('')}</div></details>`;
}
function renderKgEvo(wos, hist) {
  const L = kgLog(wos, hist), all = Object.keys(L), P = kgProg(), ids = P ? P.ids : all;
  if (!all.length && !P) { $('kgEvo').innerHTML = '<h2>Tus ejercicios</h2><p class="lead">Apunta los kg de cada serie en el entreno y aquí verás si subes, mantienes o bajas.</p>'; return; }
  const c = kgCount(L, ids), n = c.up + c.eq + c.down, has = ids.filter(id => L[id]).length, tot = P ? ids.length : n, exs = x => `${x} ${x === 1 ? 'ejercicio' : 'ejercicios'}`;
  const h = !n ? (P ? 'Tu programa' : 'Tus ejercicios') : c.up ? `Subes en ${c.up} de ${exs(tot)}` : c.down ? `Bajas en ${c.down} de ${exs(tot)}` : 'Mantienes tus marcas', left = tot - n;
  const lead = n ? `Tu última sesión frente a la de hace un mes, o a la primera si llevas menos.${P && left ? ` ${left === 1 ? 'Falta 1 por comparar' : `Faltan ${left} por comparar`}.` : ''}`
    : P ? `${has ? `Ya tienes marca en ${has} de ${exs(tot)}` : `${exs(tot)} por estrenar`}. Cuando los repitas, aquí verás si subes, mantienes o bajas.` : all.some(id => L[id].length > 1) ? 'Este mes aún no has repetido ningún ejercicio.' : 'Son tus primeras marcas. Cuando repitas un ejercicio, aquí verás si subes, mantienes o bajas.';
  const pins = P ? kgPins(L).filter(id => !ids.includes(id)) : [], tried = new Set(wos.flatMap(w => w.sets.map(x => x.ex)));
  $('kgEvo').innerHTML = `<h2>${h}</h2><p class="lead">${P ? `${esc(P.p.name)}. ` : ''}${lead}</p>
    ${n ? `<div class="kgsum">${Object.entries(KG_ST).map(([k, l]) => `<button type="button" data-kgall="${k}" ${P ? 'data-prog="1"' : ''} ${c[k] ? '' : 'disabled'}><b class="num ${k}">${c[k]}</b><span>${l}</span></button>`).join('')}</div>` : ''}
    ${P ? `<button type="button" class="kgexp" id="kgExp"></button><div class="kgdays">${P.days.map(d => kgDayBox(d, L, P.now, tried)).join('')}</div>${pins.length ? `<h3 class="kgout">Fuera del programa</h3><div class="kgrows">${pins.map(id => kgRow(id, L[id])).join('')}</div>` : ''}` : `<div class="kgrows">${kgMain(L).map(id => kgRow(id, L[id])).join('')}</div>`}
    ${(P ? all.some(id => !ids.includes(id)) : all.length > KG_MAX) ? `<button type="button" class="btn kgmore" data-kgall="">Ver los ${exs(all.length)} que has hecho</button>` : ''}`;
  kgExpLabel();
}
const kgDaysOpen = () => [...$('kgEvo').querySelectorAll('.kgday')].every(d => d.open);
const kgExpLabel = () => { if ($('kgExp')) $('kgExp').textContent = kgDaysOpen() ? 'Plegar todos los días' : 'Desplegar todos los días'; };
$('kgEvo').addEventListener('toggle', e => { const d = e.target.dataset?.day; if (d) { kgOpenDays.set(d, e.target.open); kgExpLabel(); } }, true);
$('kgEvo').addEventListener('click', e => { if (e.target.id !== 'kgExp') return; const o = !kgDaysOpen(); $('kgEvo').querySelectorAll('.kgday').forEach(d => { d.open = o; }); });
// Lista completa
const kgL = { q: '', k: '', prog: false, open: new Set() };
const kgScope = L => { const P = kgL.prog && kgProg(); return P ? P.ids.filter(id => L[id]) : Object.keys(L); };
function openKgList(k = '', prog = false) { kgL.q = ''; kgL.k = k; kgL.prog = prog; kgL.open.clear(); const ids = kgScope(kgLoad()); $('kgListT').textContent = prog ? 'Tu programa' : 'Todos tus ejercicios'; if (ids.length <= 12) ids.forEach(id => kgL.open.add(KG_GRP[EX(id).group] || EX(id).group)); $('kgQ').value = ''; renderKgList(); $('kgList').showModal(); $('kgList').scrollTop = 0; }
function renderKgList() {
  const L = kgLoad(), sc = kgScope(L), c = kgCount(L, sc), q = fold(kgL.q.trim()), grp = id => KG_GRP[EX(id).group] || EX(id).group;
  const ids = sc.filter(id => (!kgL.k || kgTrend(id, L[id]).k === kgL.k) && (!q || fold(EX(id).name + ' ' + grp(id)).includes(q))).sort((a, b) => (L[a].at(-1).d < L[b].at(-1).d ? 1 : L[a].at(-1).d > L[b].at(-1).d ? -1 : 0));
  $('kgTabs').hidden = !(c.up + c.eq + c.down);
  $('kgTabs').innerHTML = [['', 'Todos', sc.length], ...Object.entries(KG_ST).map(([k, l]) => [k, l, c[k]])].map(([k, l, n]) => `<button type="button" data-kgk="${k}" aria-pressed="${kgL.k === k}">${l} ${n}</button>`).join('');
  if (!ids.length) { $('kgAll').innerHTML = `<p class="lead">${q ? 'Ningún ejercicio coincide. Prueba con otro nombre o con el músculo.' : 'No hay ejercicios en este grupo este mes.'}</p>`; return; }
  if (q || kgL.k) { $('kgAll').innerHTML = `<div class="kgrows">${ids.map(id => kgRow(id, L[id])).join('')}</div>`; return; }
  const G = {}; ids.forEach(id => (G[grp(id)] ??= []).push(id));
  $('kgAll').innerHTML = Object.keys(G).sort((a, b) => (KG_ORD.indexOf(a) + 99) % 99 - (KG_ORD.indexOf(b) + 99) % 99).map(g => `<details class="kggrp" data-g="${esc(g)}" ${kgL.open.has(g) ? 'open' : ''}><summary><b>${esc(g)}</b><span>${G[g].length}</span></summary><div class="kgrows">${G[g].map(id => kgRow(id, L[id])).join('')}</div></details>`).join('');
}
$('kgAll').addEventListener('toggle', e => { const g = e.target.dataset?.g; if (g) kgL.open[e.target.open ? 'add' : 'delete'](g); }, true);
$('kgQ').addEventListener('input', e => { kgL.q = e.target.value; renderKgList(); });
$('kgTabs').addEventListener('click', e => { const b = e.target.closest('[data-kgk]'); if (b) { kgL.k = b.dataset.kgk; renderKgList(); } });
$('kgListX').onclick = () => $('kgList').close();
// Un ejercicio
const KG_PER = [[30, '1 mes'], [91, '3 meses'], [365, '1 año'], [0, 'Todo']], kgE = { id: null, per: 91, sel: null, all: false };
function openKgEx(id) {
  const a = kgLoad()[id]; if (!a) return;
  Object.assign(kgE, { id, sel: null, all: false, per: (KG_PER.find(([d]) => !d || d > 30 && a.filter(x => x.d >= kgBefore(d)).length >= 4) || KG_PER[3])[0] });
  renderKgEx(); $('kgEx').showModal(); $('kgEx').scrollTop = 0;
}
function renderKgEx() {
  const { id } = kgE, a = kgLoad()[id], z = a.at(-1), rec = a.reduce((m, x) => (kgBetter(id, x, m) ? x : m)), pin = store.get('kgPins', []).includes(id), U = kgUnit(id), kg = U === 'kg', rp = x => (kg ? `${x.tr} reps, ` : '');
  const span = (new Date(z.d) - new Date(a[0].d)) / 864e5, p = kgE.per ? a.filter(x => x.d >= kgBefore(kgE.per)) : a, f = p[0], l = p.at(-1), dk = p.length > 1 ? l.top - f.top : 0, dr = p.length > 1 && Math.abs(l.tr - f.tr) > 1 ? l.tr - f.tr : 0, same = p.length > 1 && !kg && Math.abs(dk) < 2;
  $('kgPin').hidden = !!kgProg()?.ids.includes(id); $('kgPin').setAttribute('aria-pressed', pin); $('kgPin').textContent = pin ? 'Fijado en Progreso' : 'Fijar en Progreso';
  const per = { 30: 'en el último mes', 91: 'en 3 meses', 365: 'en un año', 0: 'desde que empezaste' }[kgE.per], good = !same && (dk || dr) ? kgBetter(id, l, f) : null, ab = Math.abs(dk || dr);
  const msg = a.length < 2 ? 'Es tu primera sesión. Con la próxima saldrá aquí la gráfica.' : p.length < 2 ? (p.length ? 'Solo hay una sesión en este periodo.' : 'No hay sesiones en este periodo.') : good == null ? `Igual ${per}` : `<b class="${good ? 'up' : 'down'}">${(dk || dr) > 0 ? '+' : '−'}${kgf(ab)} ${dk ? U : 'reps'}</b> ${per}`;
  const months = {}, shown = a.slice().reverse().slice(0, kgE.all ? undefined : 8);
  shown.forEach(x => (months[x.d.slice(0, 7)] ??= []).push(x));
  $('kgExB').innerHTML = `<h1 class="pgt" id="kgExT">${esc(EX(id).name)}</h1>
    <div class="kgnow"><b class="num" id="kgNowV">${kgVal(id, z)}</b><span id="kgNowS">${rp(z)}${kgDay(z.d)}</span></div><p class="kgmsg">${msg}</p>
    ${a.length > 1 ? `${span > 30 || kgE.per === 0 && z.d < kgBefore(30) ? `<div class="seg kgper" role="group" aria-label="Periodo">${KG_PER.map(([d, t]) => `<button type="button" data-kgper="${d}" aria-pressed="${kgE.per === d}">${t}</button>`).join('')}</div>` : ''}${p.length > 1 ? kgChart(p, rec) : ''}` : ''}
    <dl class="kgfacts"><div><dt>${KG_ASSIST.has(id) ? 'Menos ayuda' : 'Récord'}</dt><dd><b class="num">${kgVal(id, rec)}${kg ? ` × ${rec.tr}` : ''}</b><span>${kgDay(rec.d)}</span></dd></div>${KG_ASSIST.has(id) || !kg ? '' : `<div><dt>Máximo estimado a 1 rep</dt><dd><b class="num">${kgf(Math.round(Math.max(...a.map(x => x.v))))} kg</b></dd></div>`}<div><dt>Sesiones</dt><dd><b class="num">${a.length}</b></dd></div></dl>
    <h2>Historial</h2>${Object.entries(months).map(([m, xs]) => `<h3 class="kgmon">${new Date(m + '-15T12:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h3>${xs.map(x => `<div class="kgses"><span>${new Date(x.d + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}</span><span class="st">${x.sets.map(s => `<i>${kgf(s.kg)}<small>${kg ? `×${s.reps}` : ` ${U}`}</small></i>`).join('')}</span>${x === rec && a.length > 1 ? '<em>Récord</em>' : ''}</div>`).join('')}`).join('')}
    ${shown.length < a.length ? `<button type="button" class="btn kgmore" id="kgHistAll">Ver las ${a.length} sesiones</button>` : ''}`;
}
function kgChart(p, rec) {
  const W = 360, H = 200, pl = 36, pr = 12, pt = 16, pb = 28, vs = p.map(x => x.top); let lo = Math.min(...vs), hi = Math.max(...vs);
  const st = [1, 2, 2.5, 5, 10, 20, 25, 50, 100].find(s => (hi - lo) / s <= 3) || 100; lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi === lo) { lo = Math.max(0, lo - st); hi += st; }
  const t0 = +new Date(p[0].d), t1 = +new Date(p.at(-1).d), X = d => pl + (+new Date(d) - t0) / (t1 - t0 || 1) * (W - pl - pr), Y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb), ticks = []; for (let v = lo; v <= hi + 1e-6; v += st) ticks.push(v);
  const s = p.find(x => x.d === kgE.sel);
  return `<svg class="kgc" id="kgChart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mejor marca por sesión, de ${kgVal(kgE.id, p[0])} a ${kgVal(kgE.id, p.at(-1))}">
    ${ticks.map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--s2)"/><text x="${pl - 8}" y="${(Y(v) + 4.5).toFixed(1)}" text-anchor="end">${kgf(v)}</text>`).join('')}
    <text x="${pl}" y="${H - 5}">${kgDay(p[0].d)}</text><text x="${W - pr}" y="${H - 5}" text-anchor="end">${kgDay(p.at(-1).d)}</text>
    ${s ? `<line x1="${X(s.d).toFixed(1)}" x2="${X(s.d).toFixed(1)}" y1="${pt}" y2="${H - pb}" stroke="var(--mute)"/>` : ''}
    <polyline points="${p.map(x => `${X(x.d).toFixed(1)},${Y(x.top).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--data)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${p.length <= 30 ? p.map(x => `<circle cx="${X(x.d).toFixed(1)}" cy="${Y(x.top).toFixed(1)}" r="3.5" fill="var(--data)"/>`).join('') : ''}
    ${p.includes(rec) ? `<circle cx="${X(rec.d).toFixed(1)}" cy="${Y(rec.top).toFixed(1)}" r="6" fill="var(--cy)" stroke="var(--bg)" stroke-width="2"/>` : ''}
    ${s ? `<circle cx="${X(s.d).toFixed(1)}" cy="${Y(s.top).toFixed(1)}" r="7" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>` : ''}
  </svg>${p.includes(rec) ? '<p class="kgleg"><i></i>Récord. Toca la gráfica para ver cada sesión.</p>' : '<p class="kgleg">Toca la gráfica para ver cada sesión.</p>'}`;
}
$('kgExB').addEventListener('click', e => {
  const b = e.target.closest('[data-kgper]'); if (b) { kgE.per = +b.dataset.kgper; kgE.sel = null; return renderKgEx(); }
  if (e.target.id === 'kgHistAll') { kgE.all = true; return renderKgEx(); }
  const c = e.target.closest('#kgChart'); if (!c) return;
  const a = kgLoad()[kgE.id], p = kgE.per ? a.filter(x => x.d >= kgBefore(kgE.per)) : a, r = c.getBoundingClientRect(), f = Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width * 360 - 36) / 312)), t0 = +new Date(p[0].d), t = t0 + f * (+new Date(p.at(-1).d) - t0);
  const x = p.reduce((m, y) => (Math.abs(+new Date(y.d) - t) < Math.abs(+new Date(m.d) - t) ? y : m)); kgE.sel = x.d; renderKgEx();
  $('kgNowV').textContent = kgVal(kgE.id, x); $('kgNowS').textContent = `${kgUnit(kgE.id) === 'kg' ? `${x.tr} reps, ` : ''}${kgDay(x.d)}`;
});
$('kgExX').onclick = () => $('kgEx').close();
$('kgPin').onclick = () => {
  const pins = kgPins(kgLoad()), i = pins.indexOf(kgE.id); if (i >= 0) pins.splice(i, 1); else pins.push(kgE.id);
  store.set('kgPins', pins); renderKgEx(); renderKgEvo(workouts(), store.get('hist', []));
};
document.addEventListener('click', e => {
  const o = e.target.closest('[data-kgopen]'); if (o) return openKgEx(o.dataset.kgopen);
  const l = e.target.closest('[data-kgall]'); if (l) return openKgList(l.dataset.kgall, !!l.dataset.prog);
  const tr = e.target.closest('#records tr[data-kgex]'); if (tr) openKgEx(tr.dataset.kgex);
});

// Comparativa del periodo con el anterior: radar de 6 ejes (cada eje escalado al mayor de los dos periodos, salvo la técnica) y cifras con su cambio
let cmpMode = 'm', cmpOff = 0;
function periodOf(mode, off) {
  const n = new Date();
  if (mode === 'm') { const a = new Date(n.getFullYear(), n.getMonth() - off, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), pa = new Date(a.getFullYear(), a.getMonth() - 1, 1); return { a, b, pa, pb: a, title: a.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }), prevName: pa.toLocaleDateString('es-ES', { month: 'long' }) }; }
  const y = n.getFullYear() - off; return { a: new Date(y, 0, 1), b: new Date(y + 1, 0, 1), pa: new Date(y - 1, 0, 1), pb: new Date(y, 0, 1), title: String(y), prevName: String(y - 1) };
}
// Notas de técnica: la de cada entreno y la de cada serie suelta grabada con la cámara fuera de un entreno
const techNotes = (wos, hist) => [...wos.filter(w => w.tech != null).map(w => w.tech), ...hist.filter(h => !h.wo).map(h => h.avg)];
function periodStats(wos, a, b) {
  const inP = x => { const t = new Date(x.d + 'T12:00'); return t >= a && t < b; }, ws = wos.filter(inP);
  const sets = ws.flatMap(w => w.sets), best = {};
  sets.forEach(s => { if (s.kg && s.reps) best[s.ex] = Math.max(best[s.ex] || 0, e1rm(s.kg, s.reps)); });
  const tech = techNotes(ws, store.get('hist', []).filter(inP));
  return { n: ws.length, days: new Set(ws.map(w => w.d)).size, vol: ws.reduce((x, w) => x + (w.vol || 0), 0), sets: sets.length, min: Math.round(ws.reduce((x, w) => x + (w.dur || 0), 0) / 60000), tech: tech.length ? tech.reduce((x, y) => x + y, 0) / tech.length : null, best, ws };
}
function renderCompare(wos) {
  const P = periodOf(cmpMode, cmpOff), C = periodStats(wos, P.a, P.b), Q = periodStats(wos, P.pa, P.pb);
  // fuerza: media del 1RM estimado en los ejercicios hechos en los dos periodos (si no hay comunes, todos)
  const common = Object.keys(C.best).filter(k => Q.best[k]), fz = (S, ks) => ks.length ? ks.reduce((x, k) => x + (S.best[k] || 0), 0) / ks.length : 0;
  const fC = fz(C, common.length ? common : Object.keys(C.best)), fQ = fz(Q, common.length ? common : Object.keys(Q.best));
  const AX = [['Fuerza', fC, fQ, v => kgf(Math.round(v)) + ' kg', 'media 1RM est.'], ['Volumen', C.vol, Q.vol, v => v >= 10000 ? kgf(Math.round(v / 100) / 10) + ' t' : kgf(Math.round(v)) + ' kg', 'kg levantados'], ['Técnica', C.tech ?? 0, Q.tech ?? 0, v => v ? Math.round(v) + '' : '–', 'nota media'],
    ['Constancia', C.days, Q.days, v => v + ' días', 'días entrenados'], ['Resistencia', C.min, Q.min, v => v + ' min', 'tiempo entrenando'], ['Series', C.sets, Q.sets, v => v + '', 'series hechas']];
  $('cmpTitle').textContent = P.title.replace(/^./, c => c.toUpperCase()); $('cmpSub').textContent = cmpMode === 'm' ? 'mes a mes' : 'año a año'; $('cmpNext').disabled = cmpOff === 0;
  const R = 100, cx = 150, cy = 130, pt = (i, f) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; };
  // la técnica es una nota sobre 100: se dibuja en su escala, no comparada con el otro periodo
  const fr = AX.map(([l, c, q]) => { const m = l === 'Técnica' ? 100 : Math.max(c, q) * 1.12 || 1; return [Math.max(.04, c / m), Math.max(.04, q / m)]; });
  const poly = j => fr.map((f, i) => pt(i, f[j]).map(v => v.toFixed(1)).join(',')).join(' ');
  $('cmpRadar').innerHTML = `<svg viewBox="-46 0 392 268" role="img" aria-label="Radar: ${esc(P.title)} frente a ${esc(P.prevName)}">
    ${[.25, .5, .75, 1].map(f => `<polygon points="${AX.map((_, i) => pt(i, f).join(',')).join(' ')}" fill="none" stroke="rgba(255,255,255,${f === 1 ? .22 : .08})"/>`).join('')}
    ${AX.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0]}" y2="${pt(i, 1)[1]}" stroke="rgba(255,255,255,.08)"/>`).join('')}
    <polygon points="${poly(1)}" fill="rgba(255,255,255,.06)" stroke="#9aa6c0" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polygon points="${poly(0)}" fill="rgba(198,255,61,.16)" stroke="var(--cy)" stroke-width="2.2" style="filter:drop-shadow(0 0 6px rgba(198,255,61,.6))"/>
    ${AX.map(([l], i) => { const [x, y] = pt(i, 1.2); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(x - cx) < 5 ? 'middle' : x > cx ? 'start' : 'end'}" fill="#9fb0c8" font-size="11" font-weight="700" letter-spacing=".08em">${l.toUpperCase()}</text>`; }).join('')}
  </svg><div class="cmpleg"><span><i style="background:var(--cy)"></i>${esc(P.title)}</span><span><i style="background:#9aa6c0"></i>${esc(P.prevName)}</span></div>`;
  const delta = (c, q) => { if (!q && !c) return '<em class="eq">=</em>'; if (!q) return '<em class="up">nuevo</em>'; const d = Math.round((c - q) / q * 100); return `<em class="${d > 0 ? 'up' : d < 0 ? 'dn' : 'eq'}">${d > 0 ? '▲ +' : d < 0 ? '▼ ' : ''}${d}%</em>`; };
  $('cmpStats').innerHTML = (C.n || Q.n) ? `<div class="cst">${AX.map(([l, c, q, f, sub]) => `<div><small title="${esc(sub)}">${l}</small><span class="num">${f(c)}</span>${delta(c, q)}</div>`).join('')}</div><p class="note" style="margin-top:8px">Cambio frente a ${esc(P.prevName)}. La fuerza compara el 1RM estimado de los ejercicios que hiciste en los dos periodos.</p>`
    : `<p class="note">No hay entrenos en ${esc(P.title)} ni en ${esc(P.prevName)}. Cuando entrenes, aquí verás cuánto mejoras.</p>`;
  // en el año, días entrenados por mes
  if (cmpMode === 'y') { const y = P.a.getFullYear(), per = Array.from({ length: 12 }, (_, i) => new Set(C.ws.filter(w => new Date(w.d + 'T12:00').getMonth() === i).map(w => w.d)).size), mx = Math.max(1, ...per), nm = new Date();
    $('cmpBars').innerHTML = `<h3 style="margin:16px 0 0;font-size:16px">Días entrenados por mes</h3><div class="cbars">${per.map((v, i) => `<div class="${y === nm.getFullYear() && i === nm.getMonth() ? 'cur' : ''}" title="${v} días"><i style="height:${Math.round(v / mx * 100)}%"></i><span>${'EFMAMJJASOND'[i]}</span></div>`).join('')}</div>`; }
  else $('cmpBars').innerHTML = '';
}
$('cmpMode').addEventListener('click', e => { const b = e.target.closest('[data-cm]'); if (!b) return; cmpMode = b.dataset.cm; cmpOff = 0; $('cmpMode').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderCompare(workouts()); });
$('cmpPrev').onclick = () => { cmpOff++; renderCompare(workouts()); };
$('cmpNext').onclick = () => { cmpOff = Math.max(0, cmpOff - 1); renderCompare(workouts()); };
function toast(msg, ms = 3200) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, ms); }
function toastUndo(msg, undo) { const t = $('toast'); t.textContent = msg + ' '; const b = document.createElement('button'); b.type = 'button'; b.className = 'tundo'; b.textContent = 'Deshacer'; b.onclick = () => { t.hidden = true; undo(); }; t.append(b); t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 6000); }
// Quitar un ejercicio solo de la sesión de hoy (el programa no cambia). Si ya hay series hechas, se quitan solo las pendientes.
function dropToday(i) {
  const before = JSON.parse(JSON.stringify(store.get('wo'))), it = before.items[i]; if (!it) return;
  const name = EX(it.ex).name, partial = it.sets.some(s => s.done);
  woMutate(w => { if (partial) w.items[i].sets = w.items[i].sets.filter(s => s.done); else w.items.splice(i, 1);
    (w.dropped ??= []).push(it.ex); if (!partial && w.cur > i) w.cur--; if (w.cur >= w.items.length || itemDone(w.items[w.cur] || { sets: [] })) { const n = nextPending(w); w.cur = n >= 0 ? n : Math.max(0, Math.min(w.cur, w.items.length - 1)); } });
  renderWorkoutKeepScroll();
  toastUndo(partial ? `${name}: series pendientes quitadas hoy.` : `${name} quitado de hoy. La próxima vez volverá a salir.`, () => { store.set('wo', before); renderWorkoutKeepScroll(); });
}
/* ---------- Resumen para compartir (historias tipo «wrapped») ---------- */
function wrapData(mode, off) {
  const P = periodOf(mode, off), wos = workouts(), C = periodStats(wos, P.a, P.b), Q = periodStats(wos, P.pa, P.pb);
  const sets = C.ws.flatMap(w => w.sets), cnt = {}, mus = {}, first = {}, last = {};
  sets.forEach(s => { if (!EX(s.ex)) return; cnt[s.ex] = (cnt[s.ex] || 0) + 1; (EX_MUSCLES[s.ex]?.p || []).forEach(m => { mus[m] = (mus[m] || 0) + 1; }); });
  C.ws.slice().sort((a, b) => (a.d < b.d ? -1 : 1)).forEach(w => w.sets.forEach(s => { if (!s.kg || !EX(s.ex)) return; const top = Math.max(...w.sets.filter(x => x.ex === s.ex).map(x => x.kg || 0)); first[s.ex] ??= top; last[s.ex] = top; }));
  const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ name: EX(id).name, n }));
  const gains = Object.keys(first).map(id => ({ name: EX(id).name, a: first[id], b: last[id], d: last[id] - first[id] })).filter(g => g.d > 0).sort((x, y) => y.d - x.d);
  const prBest = Object.entries(C.best).map(([id, v]) => ({ id, v, q: Q.best[id] || 0 })).filter(x => x.q && x.v > x.q).sort((x, y) => (y.v / y.q) - (x.v / x.q))[0];
  const topMus = Object.entries(mus).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => MUSCLES.find(m => m.id === id)?.name || id);
  const scores = sets.filter(s => s.score != null).map(s => s.score), reps = sets.reduce((x, s) => x + (s.reps || 0), 0);
  const days = [...new Set(C.ws.map(w => w.d))].sort(); let streak = 0, run = 0, prev = null;
  days.forEach(d => { const t = new Date(d + 'T12:00'); run = prev && (t - prev) / 864e5 <= 1.5 ? run + 1 : 1; streak = Math.max(streak, run); prev = t; });
  const wd = [0, 0, 0, 0, 0, 0, 0]; days.forEach(d => wd[new Date(d + 'T12:00').getDay()]++);
  const favDay = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'][wd.indexOf(Math.max(...wd))];
  const favDay1 = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][wd.indexOf(Math.max(...wd))];
  return { P, C, Q, fav, gains, prBest, topMus, tech: C.tech, bestScore: scores.length ? Math.max(...scores) : null, camSets: scores.length, reps, streak, favDay, favDay1, mode };
}
function wrapStories(D) {
  const L = '#c6ff3d', K = '#070a12', W = '#f3f6ff', M = '#9fb0c8', per = D.mode === 'm' ? 'este mes' : 'este año', T = D.P.title.replace(/^./, c => c.toUpperCase());
  const vol = D.C.vol >= 1000 ? kgf(Math.round(D.C.vol / 100) / 10) + ' t' : kgf(Math.round(D.C.vol)) + ' kg', cars = D.C.vol / 1500;
  const pct = (c, q) => (q ? Math.round((c - q) / q * 100) : null);
  const S = [
    { bg: L, ink: K, k: 'intro', lines: [['REPSCOPE', 54, 600, .16], [D.mode === 'm' ? 'Tu mes' : 'Tu año', 150, 700, .42], ['en el gimnasio', 92, 700, .5], [T, 74, 600, .62]], foot: 'Toca para empezar' },
    { bg: K, ink: W, acc: L, big: D.C.n, unit: D.C.n === 1 ? 'entreno' : 'entrenos', pre: `${T}: has entrenado`, post: `${D.C.days} días · ${Math.floor(D.C.min / 60)} h ${D.C.min % 60} min`, delta: pct(D.C.n, D.Q.n), extra: D.streak > 1 ? `Racha máxima: ${D.streak} días seguidos` : `Tu día favorito: los ${D.favDay}` },
    { bg: '#1b1240', ink: W, acc: '#c8b6ff', bigTxt: vol, pre: 'Has levantado', post: cars >= 1 ? `como ${kgf(Math.round(cars * 10) / 10)} ${cars >= 1.95 ? 'coches' : 'coche'}` : `${kgf(D.C.sets)} series · ${kgf(D.reps)} reps`, delta: pct(D.C.vol, D.Q.vol), extra: `${kgf(D.C.sets)} series y ${kgf(D.reps)} repeticiones` },
    D.fav.length && { bg: '#ff3d7f', ink: K, k: 'list', pre: 'Tu ejercicio número 1', title: D.fav[0].name, list: D.fav.map((f, i) => `${i + 1}. ${f.name} · ${f.n} series`) },
    (D.gains.length || D.prBest) && { bg: K, ink: W, acc: '#22e3ff', k: 'gain', pre: 'Tu mayor mejora', title: D.gains[0]?.name || EX(D.prBest.id).name, bigTxt: D.gains[0] ? `+${kgf(D.gains[0].d)} kg` : `+${Math.round((D.prBest.v / D.prBest.q - 1) * 100)} %`, post: D.gains[0] ? `de ${kgf(D.gains[0].a)} a ${kgf(D.gains[0].b)} kg ${per}` : '1RM estimado frente al periodo anterior', list: D.gains.slice(1, 4).map(g => `${g.name}  +${kgf(g.d)} kg`) },
    D.tech != null && { bg: '#ffb020', ink: K, big: Math.round(D.tech), unit: '/100', pre: 'Tu técnica media con cámara', post: `${D.camSets} series analizadas · mejor serie ${D.bestScore}`, delta: pct(D.tech, D.Q.tech) },
    D.topMus.length && { bg: '#0b2a33', ink: W, acc: '#22e3ff', k: 'list', pre: 'El músculo que más has trabajado', title: D.topMus[0], list: D.topMus.slice(1).map((m, i) => `${i + 2}. ${m}`) },
    { bg: K, ink: W, acc: L, k: 'final' },
  ].filter(Boolean);
  return S;
}
function drawStory(cv, s, D, t) {
  const K = '#070a12', W = '#f3f6ff', M = '#9fb0c8', x = cv.getContext('2d'), Wd = 1080, H = 1920, e = 1 - Math.pow(1 - Math.min(1, t), 3), F = (w, sz) => `${w} ${sz}px "Barlow Condensed", Inter, sans-serif`;
  x.globalAlpha = 1; x.fillStyle = s.bg; x.fillRect(0, 0, Wd, H);
  // rejilla técnica y formas de fondo
  x.save(); x.globalAlpha = .08; x.fillStyle = s.ink; for (let i = 60; i < Wd; i += 60) for (let j = 60; j < H; j += 60) x.fillRect(i, j, 3, 3); x.restore();
  const acc = s.acc || s.ink;
  x.save(); x.globalAlpha = .18 * e; x.strokeStyle = acc; x.lineWidth = 46; x.beginPath(); x.arc(Wd * .92, H * .1, 300 + 60 * e, 0, Math.PI * 2); x.stroke(); x.lineWidth = 18; x.beginPath(); x.arc(Wd * .05, H * .93, 220, -1, 2.4 * e); x.stroke(); x.restore();
  const txt = (str, y, sz, w = 700, col = s.ink, al = 'left', mx = 960) => { x.fillStyle = col; x.textAlign = al; let f = sz; x.font = F(w, f); while (x.measureText(str).width > mx && f > 20) { f -= 4; x.font = F(w, f); } x.fillText(str, al === 'center' ? Wd / 2 : 60, y); };
  const up = (y, d = 40) => y + (1 - e) * d;
  x.globalAlpha = Math.min(1, t * 2.2);
  // marca
  x.fillStyle = s.bg === '#c6ff3d' ? K : '#c6ff3d'; x.beginPath(); x.roundRect(60, 1760, 92, 92, 22); x.fill();
  x.fillStyle = s.bg === '#c6ff3d' ? '#c6ff3d' : K; x.font = F(700, 88); x.textAlign = 'center'; x.fillText('r', 106, 1832);
  x.textAlign = 'left'; x.fillStyle = s.ink; x.font = F(700, 50); x.fillText('REPSCOPE', 176, 1826);
  x.font = F(600, 34); x.globalAlpha *= .7; x.fillText(D.P.title.replace(/^./, c => c.toUpperCase()), 176, 1866); x.globalAlpha = Math.min(1, t * 2.2);
  if (s.k === 'intro') { s.lines.forEach(([l, sz, w, y], i) => txt(l, up(H * y, 60 + i * 20), sz, w)); x.globalAlpha = .7; txt(s.foot, H * .8, 40, 600); return; }
  if (s.k === 'final') {
    txt('Mi resumen', up(250), 110, 700, acc); txt(D.P.title.replace(/^./, c => c.toUpperCase()), up(330), 64, 600, M);
    const vol = D.C.vol >= 1000 ? kgf(Math.round(D.C.vol / 100) / 10) + ' t' : kgf(Math.round(D.C.vol)) + ' kg';
    const cells = [['Entrenos', String(D.C.n)], ['Días', String(D.C.days)], ['Kilos', vol], ['Tiempo', `${Math.floor(D.C.min / 60)}h ${D.C.min % 60}m`], ['Técnica', D.tech != null ? Math.round(D.tech) + '/100' : '–'], D.streak > 1 ? ['Racha', D.streak + ' días'] : ['Día top', D.favDay1]];
    cells.forEach(([l, v], i) => { const cx = 60 + (i % 2) * 490, cy = 440 + Math.floor(i / 2) * 300; x.globalAlpha = .1; x.fillStyle = W; x.beginPath(); x.roundRect(cx, up(cy, 30 + i * 12), 470, 270, 34); x.fill(); x.globalAlpha = 1; x.fillStyle = M; x.font = F(600, 40); x.textAlign = 'left'; x.fillText(l.toUpperCase(), cx + 36, up(cy + 70, 30 + i * 12)); x.fillStyle = i % 3 === 0 ? acc : W; x.font = F(700, 120); let f = 120; while (x.measureText(v).width > 410) { f -= 6; x.font = F(700, f); } x.fillText(v, cx + 36, up(cy + 210, 30 + i * 12)); });
    if (D.fav[0]) { txt('Ejercicio top', up(1400), 40, 600, M); txt(D.fav[0].name, up(1470), 70, 700, W); }
    if (D.gains[0]) { txt('Mayor mejora', up(1560), 40, 600, M); txt(`${D.gains[0].name} +${kgf(D.gains[0].d)} kg`, up(1630), 70, 700, acc); }
    return;
  }
  txt(s.pre, up(560), 64, 600, s.ink);
  if (s.title) txt(s.title, up(700, 60), 110, 700, s.k === 'gain' ? W : s.ink);
  const yb = s.title ? 980 : 900;
  if (s.big != null) { const v = Math.round(s.big * e); x.fillStyle = acc; x.textAlign = 'left'; x.font = F(700, 380); x.fillText(String(v), 52, up(yb)); const w = x.measureText(String(v)).width; x.font = F(700, 110); x.fillText(s.unit || '', 80 + w, up(yb)); }
  if (s.bigTxt) { x.fillStyle = acc; x.textAlign = 'left'; let f = 300; x.font = F(700, f); while (x.measureText(s.bigTxt).width > 960) { f -= 10; x.font = F(700, f); } x.fillText(s.bigTxt, 56, up(yb)); }
  if (s.post) txt(s.post, up(yb + 120), 60, 600, s.ink);
  if (s.delta > 0) { const d = s.delta, c = d > 0 ? (s.bg === '#ffb020' || s.bg === '#ff3d7f' ? K : '#c6ff3d') : d < 0 ? (s.ink === K ? K : '#ff3d7f') : s.ink; x.globalAlpha = .14; x.fillStyle = s.ink; x.beginPath(); x.roundRect(60, up(yb + 180), 600, 96, 48); x.fill(); x.globalAlpha = 1; txt(`${d > 0 ? '▲ +' : d < 0 ? '▼ ' : ''}${d} % vs ${D.P.prevName}`, up(yb + 246), 52, 700, c); }
  if (s.extra) txt(s.extra, up(yb + (s.delta > 0 ? 380 : 260)), 52, 600, s.ink);
  if (s.list) s.list.forEach((l, i) => { x.globalAlpha = Math.max(0, Math.min(1, t * 2.2 - .3 - i * .25)); txt(l, up(s.k === 'list' ? 900 + i * 110 : yb + 300 + i * 90, 50), s.k === 'list' ? 66 : 54, 600, s.ink); });
}
let wrapSt = null;
function openWrap(mode, off) {
  const D = wrapData(mode, off);
  if (!D.C.n) { toast(`No hay entrenos en ${D.P.title}. Entrena y vuelve a mirar tu resumen.`); return; }
  const S = wrapStories(D), el = $('wrap');
  el.hidden = false; document.body.style.overflow = 'hidden';
  $('wrapBars').innerHTML = S.map(() => '<i><b></b></i>').join('');
  wrapSt = { D, S, i: 0, t0: performance.now(), paused: false };
  document.fonts?.load('700 100px "Barlow Condensed"').finally(() => wrapTick());
}
function wrapGo(d) { if (!wrapSt) return; const n = wrapSt.i + d; if (n < 0) return; if (n >= wrapSt.S.length) return closeWrap(); wrapSt.i = n; wrapSt.t0 = performance.now(); }
function closeWrap() { wrapSt = null; $('wrap').hidden = true; document.body.style.overflow = ''; }
function wrapTick() {
  if (!wrapSt) return; const { S, D, i, t0 } = wrapSt, now = performance.now(), t = (now - t0) / 1000, cv = $('wrapCv');
  drawStory(cv, S[i], D, window.__wrapT ?? Math.min(1, t / 1.1));
  [...$('wrapBars').children].forEach((b, j) => { b.firstChild.style.width = (j < i ? 100 : j > i ? 0 : Math.min(100, t / 6 * 100)) + '%'; });
  if (t > 6 && !wrapSt.paused && i < S.length - 1 && window.__wrapT == null) wrapGo(1);
  requestAnimationFrame(wrapTick);
}
async function shareWrap(all) {
  if (!wrapSt) return; const { S, D } = wrapSt, idx = all ? S.map((_, i) => i) : [wrapSt.i];
  const files = await Promise.all(idx.map(i => new Promise(res => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; drawStory(c, S[i], D, 1); c.toBlob(b => res(new File([b], `repscope-${D.P.title.replace(/\s+/g, '-')}-${i + 1}.png`, { type: 'image/png' })), 'image/png'); })));
  const text = `Mi ${D.mode === 'm' ? 'mes' : 'año'} entrenando con REPSCOPE`;
  if (navigator.canShare?.({ files })) { try { await navigator.share({ files, text }); } catch (e) { } return; }
  files.forEach(f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  toast(files.length > 1 ? 'Imágenes descargadas' : 'Imagen descargada');
}
$('wrapBtn').onclick = () => openWrap(cmpMode, cmpOff);
$('wrapCv').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); wrapGo(e.clientX - r.left < r.width * .3 ? -1 : 1); });
$('wrapCv').addEventListener('pointerdown', () => { if (wrapSt) wrapSt.paused = true; });
$('wrapCv').addEventListener('pointerup', () => { if (wrapSt) wrapSt.paused = false; });
$('wrapX').onclick = closeWrap; $('wrapShare').onclick = () => shareWrap(false); $('wrapAll').onclick = () => shareWrap(true);
document.addEventListener('keydown', e => { if (!wrapSt) return; if (e.key === 'Escape') closeWrap(); if (e.key === 'ArrowRight') wrapGo(1); if (e.key === 'ArrowLeft') wrapGo(-1); });

// Reloj y pulsómetro: pulso en directo por Bluetooth y datos de Apple Salud / Health Connect (solo en la app empaquetada)
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
function renderHW() {
  const c = $('hwCard'); if (!c) return;
  const hrA = HL.hrAvailable(), hA = HL.healthAvailable(), hs = store.get('healthOn', false), on = HL.hr.status === 'on';
  const help = !hrA && !hA ? 'En la app para iPhone y Android verás aquí tu pulso en directo con cualquier banda o reloj que emita el pulso por Bluetooth (Amazfit Helio Strap, Polar, Garmin…), y la app leerá de Apple Salud o Health Connect tu sueño, tu recuperación y las calorías reales.'
    : `${hrA ? 'Activa en tu reloj o banda la opción de emitir el pulso por Bluetooth (en Amazfit, desde la app Zepp) y pulsa «Conectar pulsómetro».' : ''} ${hA ? 'Con Salud conectada, el informe añade el pulso y las calorías de tu reloj, y al empezar te avisa si has dormido o recuperado mal.' : ''}`;
  c.innerHTML = `<div class="hwh"><b>Reloj y pulsómetro</b><span>${HL.hrLive() ? `♥ ${HL.hr.bpm} lpm · ${esc(HL.hr.name || '')}` : HL.hr.status === 'connecting' ? 'Conectando…' : ''}</span></div>
    ${hrA || hA ? `<div class="hwrow">${hrA ? `<button class="btn" id="hwHR"${on ? ' disabled' : ''}>${on ? 'Pulsómetro conectado' : 'Conectar pulsómetro'}</button>` : ''}${hA ? `<button class="btn" id="hwHealth"${hs ? ' disabled' : ''}>${hs ? 'Salud conectada' : IOS ? 'Conectar Apple Salud' : 'Conectar Health Connect'}</button>` : ''}</div>` : ''}
    <p class="note">${help}</p>
    <div class="hwrow" style="margin-top:10px"><button class="btn" id="hwWatch" aria-pressed="${store.get('watchCtl', false)}">${store.get('watchCtl', false) ? '✓ Control con el reloj activado' : 'Controlar con el reloj'}</button></div>
    <p class="note">Usa los botones de música de cualquier reloj o auriculares: ▶/⏸ o ⏭ hace lo siguiente que toque (Listo, Terminar serie, Siguiente serie o Saltar descanso) y ⏮ repite la serie. En la pantalla de música del reloj verás qué hará el botón. Mientras está activado, la app se queda con los controles de música, así que pausa la música de otras apps.</p>`;
}
$('hwCard')?.addEventListener('click', async e => {
  if (e.target.closest('#hwHR')) { if (!await askHealthConsent()) return; try { await HL.hrConnect(); toast('Pulsómetro conectado'); } catch (er) { if (er?.name !== 'NotFoundError') toast('No se pudo conectar: ¿está emitiendo el pulso?'); } renderHW(); }
  if (e.target.closest('#hwWatch')) { const v = !store.get('watchCtl', false); store.set('watchCtl', v); if (v) { watchStart(); toast('Control con el reloj activado: abre los controles de música del reloj'); } else watchStop(); renderHW(); }
  if (e.target.closest('#hwHealth')) { if (!await askHealthConsent()) return; try { await HL.healthConnect(); store.set('healthOn', true); toast('Salud conectada'); } catch { toast('No se pudo conectar con Salud'); } renderHW(); }
});
// Consentimiento explícito para datos de salud (pulso, Salud / Health Connect): RGPD art. 9.2.a
const CONSENT_V = 1;
const healthConsent = () => { const c = store.get('consent', null); return c?.v === CONSENT_V && c.health ? c : null; };
function askHealthConsent() {
  if (healthConsent()) return Promise.resolve(true);
  return new Promise(res => {
    const d = $('consentDlg'); let done = false;
    const end = ok => { if (done) return; done = true; if (ok) store.set('consent', { v: CONSENT_V, health: new Date().toISOString() }); d.close(); renderPriv(); res(ok); };
    $('csYes').onclick = () => end(true); $('csNo').onclick = () => end(false); d.onclose = () => end(false);
    d.showModal();
  });
}
// Quita del historial todo lo que viene del pulsómetro o de Salud
const HEALTH_KEYS = new Set(['hr', 'watch', 'ready']);
const stripHealth = v => Array.isArray(v) ? v.map(stripHealth) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !HEALTH_KEYS.has(k)).map(([k, x]) => [k, stripHealth(x)])) : v;
function revokeHealth() {
  store.del('consent'); store.set('healthOn', false);
  for (const k of ['workouts', 'wo', 'hist']) { const v = store.get(k, null); if (v != null) store.set(k, stripHealth(v)); }
  HL.hr.samples.length = 0; HL.hr.bpm = null;
  toast('Permiso retirado y datos de pulso borrados'); renderHW(); renderPriv();
}
// Copia de seguridad: todo lo de la app (claves pt.*) en un JSON que guarda el propio usuario
const BACKUP_APP = 'repscope', BACKUP_V = 1;
function exportData() {
  const data = {}; Object.keys(localStorage).filter(k => k.startsWith('pt.')).forEach(k => { try { data[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } catch { } });
  const name = `repscope-copia-${isoDay()}.json`, blob = new Blob([JSON.stringify({ app: BACKUP_APP, v: BACKUP_V, exported: new Date().toISOString(), data })], { type: 'application/json' });
  const f = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { navigator.share({ files: [f], title: 'Copia de Repscope' }).catch(() => { }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Copia descargada');
}
let pendingImport = null;
async function readBackup(file) {
  if (!file) return; if (file.size > 20e6) { toast('Ese archivo es demasiado grande para ser una copia'); return; }
  let j; try { j = JSON.parse(await file.text()); } catch { toast('Ese archivo no es una copia de Repscope'); return; }
  const ok = j && j.app === BACKUP_APP && Number.isInteger(j.v) && j.v <= BACKUP_V && j.data && typeof j.data === 'object' && !Array.isArray(j.data) && Object.keys(j.data).every(k => /^[a-zA-Z][a-zA-Z0-9.]{0,40}$/.test(k));
  if (!ok) { toast('Ese archivo no es una copia de Repscope'); return; }
  pendingImport = j; renderPriv();
}
function applyImport() {
  const j = pendingImport; pendingImport = null; if (!j) return;
  Object.keys(localStorage).filter(k => k.startsWith('pt.')).forEach(k => localStorage.removeItem(k));
  // los datos de salud solo vuelven si hay consentimiento vigente en la copia
  const data = j.data.consent?.v === CONSENT_V && j.data.consent.health ? j.data : stripHealth(j.data);
  for (const [k, v] of Object.entries(data)) store.set(k, v);
  location.reload();
}
function renderPriv() {
  const el = $('pvConsent'); if (!el) return; const c = healthConsent();
  if (pendingImport) {
    const when = new Date(pendingImport.exported || 0);
    el.innerHTML = `<b>¿Reemplazar tus datos por la copia${isNaN(when) ? '' : ' del ' + esc(when.toLocaleDateString('es-ES'))}?</b> Se borrará lo que hay ahora en este móvil.<span class="hwrow" style="margin-top:8px;display:flex"><button class="btn pri" id="pvImpOk" type="button">Reemplazar</button><button class="btn ghost" id="pvImpNo" type="button">Cancelar</button></span>`;
    return;
  }
  el.innerHTML = c ? `Permiso para datos de salud dado el ${esc(new Date(c.health).toLocaleDateString('es-ES'))}. <button class="btn ghost" id="pvRevoke" type="button" style="margin-top:6px">Retirar permiso y borrar datos de pulso</button>`
    : 'No has dado permiso para usar datos de salud. Se te pedirá al conectar un pulsómetro o Salud.';
}
$('privCard')?.addEventListener('click', e => {
  if (e.target.closest('#pvExport')) exportData();
  if (e.target.closest('#pvRevoke')) { const b = e.target.closest('#pvRevoke'); if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = 'Pulsa otra vez para confirmar'; return; } revokeHealth(); }
  if (e.target.closest('#pvImpOk')) applyImport();
  if (e.target.closest('#pvImpNo')) { pendingImport = null; renderPriv(); }
});
$('pvImportL')?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('pvImport').click(); } });
$('pvImport')?.addEventListener('change', e => { readBackup(e.target.files[0]); e.target.value = ''; });
// Pide al navegador que no borre los datos por falta de espacio (en iPhone y Android lo concede si la app está instalada)
navigator.storage?.persist?.().catch(() => { });

// Control desde el reloj o los auriculares: botones de música (Media Session). Una pista silenciosa en bucle
// convierte la app en «lo que suena», y así cualquier reloj (Apple Watch, Amazfit, Garmin, Wear OS…) puede pulsar ▶ ⏸ ⏭ ⏮.
const WR = { el: null, t: 0, last: '' };
function silentWav() {
  const sr = 8000, n = sr * 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
const watchOn = () => store.get('watchCtl', false) && 'mediaSession' in navigator;
function watchStart() {
  if (!watchOn()) return;
  if (!WR.el) { WR.el = new Audio(silentWav()); WR.el.loop = true; }
  WR.el.play().catch(() => { });
  const ms = navigator.mediaSession; ms.playbackState = 'playing';
  for (const a of ['play', 'pause', 'nexttrack']) try { ms.setActionHandler(a, () => watchGo()); } catch { }
  try { ms.setActionHandler('previoustrack', () => watchBack()); } catch { }
  clearInterval(WR.t); WR.t = setInterval(watchMeta, 1000); watchMeta();
}
function watchStop() { clearInterval(WR.t); WR.el?.pause(); if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'none'; navigator.mediaSession.metadata = null; } }
// lo que hará el botón ahora mismo
function watchAction() {
  if ($('report').open) return ['Siguiente serie', '⏮ Repetir serie'];
  if (rest) return [rest.onGo || rest.goNext ? 'Empezar serie' : 'Saltar descanso', 'Descanso · ' + (rest.next || '')];
  if (document.body.classList.contains('live')) return S.ready ? ['Terminar serie', `${S.reps?.length || 0} reps`] : ['Listo, empezar', 'Colócate'];
  if (view === 'session' && S.ex && !S.ex.nocam) return ['Abrir cámara', S.ex.name];
  return ['REPSCOPE', ''];
}
function watchMeta() {
  if (!watchOn()) return; const [a, b] = watchAction(), k = a + b; if (k === WR.last) return; WR.last = k;
  try { navigator.mediaSession.metadata = new MediaMetadata({ title: '▶ ' + a, artist: b || (S.ex?.name ?? ''), album: 'REPSCOPE', artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch { }
  navigator.mediaSession.playbackState = 'playing'; if (WR.el?.paused) WR.el.play().catch(() => { });
}
function watchGo() {
  beep(1000, 80); try { navigator.vibrate?.(60); } catch { }
  if ($('report').open) { $('nextSet').click(); }
  else if (rest) { if (guide) guideNext(); else { const go = rest.onGo || rest.goNext; stopRest(); go?.(); } }
  else if (document.body.classList.contains('live')) {
    if (!S.ready) { S.cd = null; S.ready = true; $('setupBox').hidden = true; document.body.classList.remove('setting'); $('hudPhase').textContent = S.ex.phases[0]; farMsg('¡Ya!', 'good', 1500, true); speak('Empezamos'); }
    else endSet();
  } else if (view === 'session' && S.ex && !S.ex.nocam) startCamera();
  WR.last = ''; setTimeout(watchMeta, 300);
}
function watchBack() { if ($('report').open) $('closeRep').click(); WR.last = ''; setTimeout(watchMeta, 300); }
const ZCOL = ['', '#8e9bbd', '#22e3ff', '#c6ff3d', '#ffb020', '#ff3d7f'];
let hwT = 0;
HL.hr.on.add(h => {
  const live = HL.hrLive(), z = live ? HL.hrZone(h.bpm, (store.get('profile', null) || {}).age) : 0;
  $('farHR').hidden = !live; if (live) { $('farHRn').textContent = '♥ ' + h.bpm; $('farHR').style.color = ZCOL[z]; }
  $('restHR').hidden = !live; if (live) $('restHR').textContent = `♥ ${h.bpm} lpm`;
  if (view === 'progress' && Date.now() - hwT > 2000) { hwT = Date.now(); renderHW(); }
});
// Postura semana a semana y nota por zona del mes
function renderPosture() {
  const hist = store.get('hist', []), M0 = monday(), wkOf = d => Math.round((M0 - monday(new Date(d + 'T12:00'))) / 6048e5), mean = a => a.reduce((x, y) => x + y, 0) / a.length, c1 = v => v.toFixed(1).replace('.', ',');
  // rv 2 = medida respecto a la espalda neutra (desde el 22/12/2026); los cm anteriores se medían de otra forma y no se comparan
  const W = Array.from({ length: 8 }, () => []); for (const h of hist) { const k = wkOf(h.d), b = (h.rv === 2 && h.rb || []).filter(x => x != null); if (k >= 0 && k < 8 && b.length) W[7 - k].push(...b); }
  const L = W.map((a, i) => a.length ? { i, v: mean(a) } : null).filter(Boolean), a = L[0], z = L.at(-1), df = L.length > 1 ? a.v - z.v : 0;
  $('prBack').innerHTML = L.length ? `<h1 class="pgt">${L.length < 2 ? 'Tu espalda' : df > .3 ? 'Tu espalda, más recta' : df < -.3 ? 'Tu espalda se redondea más' : 'Tu espalda, estable'}</h1><p class="lead">Redondeo medio en las series grabadas de perfil, ${L.length > 1 ? 'semana a semana' : 'esta semana'}.${L.length < 2 ? ' Con otra semana de entrenos verás si mejora.' : ''}</p><div class="wkback">${L.map(x => spineSVG(x.v, { h: 140, w: 38 })).join('')}</div><div class="wkb2"><b class="num" style="color:${backCol(a.v)}">${c1(a.v)} cm</b>${L.length > 1 ? `<b class="num" style="color:${backCol(z.v)}">${c1(z.v)} cm</b>` : ''}</div>`
    : '<h1 class="pgt">Tu postura</h1><p class="lead">Graba de perfil un peso muerto, un remo o una sentadilla y aquí verás cómo cambia tu espalda cada semana.</p>';
  const m0 = isoDay(new Date(Date.now() - 30 * 864e5)), Z = {}; for (const h of hist) if (h.d >= m0) for (const [k, v] of Object.entries(h.zn || {})) (Z[k] ??= []).push(v);
  const zs = Object.keys(ZONES).filter(k => Z[k]);
  $('prZones').innerHTML = zs.length ? `<h2>Nota por zona, últimos 30 días</h2>${zs.map(k => { const v = Math.round(mean(Z[k])), c = scoreCol(v); return `<div class="zrow"><span>${ZONES[k][0]}</span><i><b style="width:${v}%;background:${c}"></b></i><span class="num" style="color:${c}">${v}</span></div>`; }).join('')}` : '';
}
function renderProgress() {
  renderHW(); renderPriv(); renderHistory(); renderCamSets(); renderPosture();
  const wos = workouts(), hist = store.get('hist', []), days = activeDays();
  const m0 = monday(), wkKey = d => isoDay(monday(new Date(d + 'T12:00')));
  const volBy = {}; wos.forEach(w => { const k = wkKey(w.d); volBy[k] = (volBy[k] || 0) + (w.vol || 0); });
  const weeks = Array.from({ length: 12 }, (_, i) => { const d = new Date(m0); d.setDate(d.getDate() - 7 * (11 - i)); return { k: isoDay(d), d }; });
  const vmax = Math.max(1, ...weeks.map(w => volBy[w.k] || 0));
  const thisVol = volBy[isoDay(m0)] || 0, techs = techNotes(wos, hist).slice(-20);
  const techAvg = techs.length ? Math.round(techs.reduce((a, b) => a + b, 0) / techs.length) : null;
  $('prSub').textContent = wos.length ? `${wos.length} entrenos y ${hist.length} series analizadas con la cámara en este dispositivo.` : 'Aquí verás tu volumen, tus récords y cómo mejora tu técnica.';
  $('prKpis').innerHTML = `<div><small>Entrenos</small><span class="num" style="color:var(--cy)">${wos.length}</span><span class="u">en total</span></div>
    <div><small>Racha</small><span class="num" style="color:var(--amb)">${streakWeeks(days)}</span><span class="u">semanas seguidas</span></div>
    <div><small>Volumen esta semana</small><span class="num">${thisVol >= 10000 ? kgf(thisVol / 1000) + 't' : kgf(thisVol)}</span><span class="u">${thisVol >= 10000 ? 'toneladas' : 'kg'}</span></div>
    <div><small>Técnica media</small><span class="num" style="color:${techAvg != null ? scoreCol(techAvg) : 'var(--ink)'}">${techAvg ?? '–'}</span><span class="u">sobre 100</span></div>`;
  renderCompare(wos);
  $('vchart').innerHTML = weeks.map((w, i) => `<div class="${i === 11 ? 'cur' : ''}" title="${kgf(volBy[w.k] || 0)} kg"><i style="height:${Math.round((volBy[w.k] || 0) / vmax * 100)}%"></i><span>${w.d.getDate()}/${w.d.getMonth() + 1}</span></div>`).join('');
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1), nDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
  const woDays = new Set(wos.map(w => w.d));
  $('calTitle').textContent = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
  $('cal').innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(l => `<span class="h">${l}</span>`).join('') + Array.from({ length: off }, () => '<span class="c o">.</span>').join('')
    + Array.from({ length: nDays }, (_, i) => { const k = isoDay(new Date(now.getFullYear(), now.getMonth(), i + 1)); return `<span class="c ${woDays.has(k) ? 'x' : days.has(k) ? 'a' : ''} ${k === isoDay() ? 't' : ''}">${i + 1}</span>`; }).join('');
  // récords por ejercicio
  const best = {};
  wos.forEach(w => w.sets.forEach(s => { if (!s.kg || !s.reps) return; const v = e1rm(s.kg, s.reps); if (!best[s.ex] || v > best[s.ex].v) best[s.ex] = { v, kg: s.kg, reps: s.reps, d: w.d }; }));
  const recs = Object.entries(best).sort((a, b) => b[1].v - a[1].v).slice(0, 8);
  $('records').innerHTML = recs.length ? `<table><thead><tr><th>Ejercicio</th><th>Mejor serie</th><th style="text-align:right">1RM est.</th></tr></thead><tbody>${recs.map(([id, r]) => `<tr data-kgex="${id}"><td>${esc(EX(id)?.name || id)}</td><td class="n">${kgf(r.kg)} kg × ${r.reps}</td><td class="n" style="text-align:right;font-family:'Barlow Condensed';font-size:22px;font-weight:700;color:var(--amb)">${kgf(Math.round(r.v))} kg</td></tr>`).join('')}</tbody></table>` : '<p class="note">Completa series con peso en un entreno y aparecerán tus récords.</p>';
  renderKgEvo(wos, hist);
  // técnica por disciplina
  $('techDisc').innerHTML = DISCIPLINES.map(d => { const hs = hist.filter(h => EX(h.ex)?.disc.includes(d.id)); const a = hs.length ? Math.round(hs.reduce((s, h) => s + h.avg, 0) / hs.length) : null;
    return `<div class="dbar"><span>${esc(d.name)}</span><span class="tr"><i style="width:${a ?? 0}%;background:${d.color};box-shadow:0 0 10px ${d.color}"></i></span><span class="num" style="color:${a != null ? scoreCol(a) : 'var(--dim)'}">${a ?? '–'}</span></div>`; }).join('') + '<p class="note">Sale de las series grabadas con la cámara.</p>';
  // músculos de la semana
  const wl = muscleLoad(weekSets(), 16), sex = store.get('profile', null)?.sex === 'f' ? 'f' : 'm';
  $('bodyWeek').innerHTML = `<div class="bhead"><span class="note" style="margin:0">Intensidad según las series de la semana</span><div class="seg sexsw" role="group" aria-label="Tipo de cuerpo"><button type="button" data-sex="m" aria-pressed="${sex === 'm'}">Hombre</button><button type="button" data-sex="f" aria-pressed="${sex === 'f'}">Mujer</button></div></div>` + bodyOf(wl.rel) + (Object.keys(wl.raw).length ? `<div class="chips" style="margin-top:10px">${musclesList(wl.raw)}</div>` : '<p class="note">Entrena esta semana y verás aquí qué músculos has trabajado.</p>')
    + '<p class="ilegend">suave <i></i> muy duro (16+ series)</p>';
  // rangos
  checkAchievements(); const rk = store.get('ranks', { muscles: {}, src: {} });
  $('bwIn').value = store.get('profile', null)?.bw || '';
  $('rankBody').innerHTML = bodyOf(Object.fromEntries(MUSCLES.map(m => [m.id, rk.muscles[m.id] != null ? 1 : 0])), k => rk.muscles[k] != null ? RANK_COL[Math.min(5, Math.floor(rk.muscles[k]))] : null)
    + `<div class="rlegend">${RANKS.map((r, i) => `<span><i style="background:${RANK_COL[i]}"></i>${r}</span>`).join('')}</div>`;
  $('ranks').innerHTML = MUSCLES.map(m => ({ m, sc: rk.muscles[m.id] })).sort((a, b) => (b.sc ?? -1) - (a.sc ?? -1)).map(({ m, sc }) => {
    if (sc == null) return `<div class="rk"><span>${esc(m.name)}</span><span class="tr"><i style="width:0"></i></span><span class="note">sin datos</span></div>`;
    const l = Math.min(5, Math.floor(sc)), frac = l === 5 ? 1 : sc - l;
    return `<div class="rk"><span>${esc(m.name)}<small>${esc(EX(rk.src[m.id])?.name || '')}</small></span><span class="tr" title="${Math.round(frac * 100)}% hacia ${RANKS[Math.min(5, l + 1)]}"><i style="width:${frac * 100}%;background:${RANK_COL[l]};box-shadow:0 0 10px ${RANK_COL[l]}"></i></span>${rankChip(sc)}</div>`;
  }).join('');
  // logros
  const got = store.get('ach', {});
  $('achCount').textContent = `${Object.keys(got).length} de ${ACHIEVEMENTS.length}`;
  const order = [...ACHIEVEMENTS].sort((a, b) => (got[b[0]] ? 2 : achProg[b[0]] || 0) - (got[a[0]] ? 2 : achProg[a[0]] || 0));
  $('medals').innerHTML = order.map((a, i) => { const d = got[a[0]], pr = achProg[a[0]] || 0;
    return `<button class="medal ${d ? '' : 'locked'}" data-ach="${a[0]}" style="--i:${i}"><div class="m3d"><div class="mt">${medalSVG(a, !!d, pr)}</div></div><b>${esc(a[1])}</b>${d ? `<span>${fmtAch(d)}</span>` : `<span>${esc(a[2])}</span>${pr > 0 ? `<span class="pc">${Math.round(pr * 100)}%</span>` : ''}`}</button>`; }).join('');
}
$('bwIn').addEventListener('change', () => { const p = store.get('profile', {}) || {}; const v = parseFloat($('bwIn').value.replace(',', '.')); p.bw = v > 25 && v < 300 ? v : undefined; store.set('profile', p); renderProgress(); });
// relieve 3D al mover el dedo o el ratón sobre el cuerpo o una medalla
document.addEventListener('pointermove', e => {
  const el = e.target.closest('.body3d, .m3d'); if (!el) return;
  const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.firstElementChild.style.transform = `rotateY(${x * (el.classList.contains('m3d') ? 50 : 24)}deg) rotateX(${-y * 14}deg)`;
});
document.addEventListener('pointerout', e => { const el = e.target.closest('.body3d, .m3d'); if (el && !el.contains(e.relatedTarget)) el.firstElementChild.style.transform = ''; });

/* ---------- Entreno guiado ---------- */
function lastSetsFor(exId) {
  const w = workouts().slice().reverse().find(w => w.sets.some(s => s.ex === exId));
  return w ? w.sets.filter(s => s.ex === exId) : [];
}
function suggestion(item) {
  const e = EX(item.ex), prev = lastSetsFor(item.ex), [, hi] = repRange(item.reps);
  if (!e.loaded || e.mode === 'hold') return { kg: null, up: false, prev };
  if (!prev.length) return { kg: store.get('w.' + e.id, null), up: false, prev };
  const P = workouts().slice().reverse().find(w => w.sets.some(s => s.ex === item.ex))?.plan?.find(x => x.ex === item.ex), from = Math.max(...prev.map(s => s.kg || 0)), to = Math.round((P?.kg || 0) * 2) / 2;
  if (P?.k === 'down' && to > 0 && to < from) return { kg: to, up: false, down: true, from, why: P.why, prev };
  const kg = Math.max(...prev.map(s => s.kg || 0)), allTop = prev.length >= item.sets && prev.every(s => s.reps >= hi && (s.score == null || s.score >= 85));
  return allTop && kg ? { kg: kg + (e.step || 2.5), up: true, prev } : { kg: kg || null, up: false, prev };
}
function buildItem(it) {
  const sug = suggestion(it), [lo] = repRange(it.reps), step = EX(it.ex)?.step || 2.5;
  // cada serie arranca con el peso que hiciste en esa misma serie la última vez (respeta pirámides); si toca subir, + un escalón
  const kgOf = i => { const p = sug.prev[i]?.kg; return p ? (sug.up ? p + step : sug.down ? Math.min(p, sug.kg) : p) : sug.kg; };
  return { ex: it.ex, reps: String(it.reps), rest: it.rest, repRest: +it.repRest || 0, note: it.note || '', up: sug.up, ...(sug.down ? { down: { from: sug.from, kg: sug.kg, why: sug.why } } : {}), ...(it.extra ? { extra: it.extra } : {}), sets: Array.from({ length: it.sets }, (_, i) => ({ kg: kgOf(i), reps: null, score: null, done: false, prev: sug.prev[i] ? { kg: sug.prev[i].kg, reps: sug.prev[i].reps } : null, target: lo })) };
}
function startSession(meta, items) {
  if (HL.healthAvailable() && store.get('healthOn', false) && healthConsent()) HL.healthReadiness().then(r => { if (r?.low) { toast(`Recuperación baja: ${r.why[0]}. Hoy mejor mantén los pesos.`); speakWo?.('Recuperación baja. Hoy mejor mantén los pesos'); } }).catch(() => { });
  const wo = { ...meta, start: Date.now(), cur: 0, items: items.map(buildItem) };
  store.set('wo', wo); stopRest(); go('workout');
}
// ejercicios extra que el usuario guardó en una sesión de programa: { [programa]: { [sesión]: [items] } }
const progExtras = (pid, sname) => (store.get('progExtras', {})[pid] || {})[sname] || [];
function setProgExtras(pid, sname, list) { const all = store.get('progExtras', {}); all[pid] = { ...(all[pid] || {}), [sname]: list }; if (!list.length) delete all[pid][sname]; store.set('progExtras', all); }
const extraDef = it => ({ ex: it.ex, sets: it.sets.length, reps: it.reps, rest: it.rest, repRest: it.repRest || 0, note: it.note || '' });
function startWorkout(prog, pos, n = null) { // n: día elegido a mano en el plan
  startSession({ prog: prog.id, progName: prog.name, disc: prog.disc, name: pos.session.name, phase: pos.phase.name, week: pos.week, ...(n != null ? { n } : {}) }, [...pos.session.items, ...progExtras(prog.id, pos.session.name).map(x => ({ ...x, extra: 'saved' }))]);
}
function startCustom(tpl) {
  if (tpl.type === 'amrap') return startAmrap(tpl);
  startSession({ prog: null, custom: tpl.id, progName: 'Mi entreno', disc: EX(tpl.items[0]?.ex)?.disc[0] || 'hipertrofia', name: tpl.name }, tpl.items);
}
const itemDone = it => it.sets.every(s => s.done);
// siguiente ejercicio pendiente: primero el de menor posición que quede sin terminar (así vuelve al que saltaste)
function nextPending(wo, except = -1) { const i = wo.items.findIndex((it, k) => k !== except && !itemDone(it)); return i; }
let clockT = 0, woSet = false, woEdit = false;
const REST_OPTS = [0, 15, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300], REPREST_OPTS = [0, 2, 3, 5, 10, 15, 20, 30];
// Peso de la serie actual, en grande y con +/- (lo que más se olvida apuntar)
function kgBig(it, i, e) {
  const j = it.sets.findIndex(s => !s.done), k = j < 0 ? it.sets.length - 1 : j, s = it.sets[k], st = e.step || 2.5;
  return `<div class="kgbig" data-i="${i}" data-j="${k}"><button type="button" data-kgd="-${st}" aria-label="Quitar ${kgf(st)} kg">−</button>
    <div class="kgv"><small>${j < 0 ? 'Última serie' : 'Serie ' + (k + 1) + ' de ' + it.sets.length}</small><span><input inputmode="decimal" aria-label="Kilos de la serie ${k + 1}" data-kgbig value="${s.kg ?? ''}" placeholder="0"><em>kg</em></span>${s.kg == null ? '<b class="kgwarn">Apunta el peso</b>' : ''}</div>
    <button type="button" data-kgd="${st}" aria-label="Añadir ${kgf(st)} kg">+</button></div>`;
}
function setKg(i, j, v) { woMutate(wo => { const a = wo.items[i].sets; a[j].kg = v; a.forEach((s, k) => { if (k > j && !s.done) s.kg = v; }); }); renderWorkoutKeepScroll(); }
function setRows(it, e, hold) {
  return it.sets.map((s, j) => `<div class="srow ${s.done ? 'done' : ''}" role="row" data-j="${j}">
    <span class="n">${j + 1}</span>
    <span class="pv">${s.prev ? `${s.prev.kg ? kgf(s.prev.kg) + ' × ' : ''}${s.prev.reps}` : '—'}</span>
    <input inputmode="decimal" aria-label="Kilos serie ${j + 1}" data-f="kg" value="${s.kg ?? ''}" placeholder="${hold ? '—' : e.loaded ? 'kg' : '0'}" ${hold ? 'disabled' : ''}>
    <input inputmode="numeric" aria-label="${hold ? 'Segundos' : 'Repeticiones'} serie ${j + 1}" data-f="reps" value="${s.reps ?? ''}" placeholder="${hold ? parseInt(it.reps) : s.target}">
    ${e.nocam ? '<span class="tq nc" title="Sin cámara: apunta kilos y reps"></span>' : `<button class="tq" data-cam="${j}" aria-label="Grabar serie ${j + 1} con la cámara" style="${s.score != null ? `color:${scoreCol(s.score)};border-style:solid` : ''}">${s.score != null ? s.score : ICON.cam}</button>`}
    <button class="ck" data-ck="${j}" aria-label="Marcar serie ${j + 1} como hecha" aria-pressed="${s.done}">${ICON.check}</button></div>`).join('');
}
function renderWorkout() {
  const wo = store.get('wo', null); if (!wo) return go('home');
  $('woStats').hidden = wo.type === 'amrap'; if (wo.type === 'amrap') return renderAmrap(wo);
  if (wo.cur == null || !wo.items[wo.cur]) wo.cur = Math.max(0, nextPending(wo));
  $('woProg').textContent = sName(wo.name); $('woName').textContent = `Ejercicio ${wo.cur + 1} de ${wo.items.length}`;
  const dc = DISC(wo.disc)?.color || COL.cy, cur = wo.cur, it = wo.items[cur];
  let html = '';
  if (it) {
    const e = EX(it.ex), hold = e.mode === 'hold' || isHoldTarget(it.reps), noKg = hold || !e.loaded, d = it.sets.filter(s => s.done).length;
    const j0 = it.sets.findIndex(s => !s.done), up = it.up, dn = it.down, cam = !e.nocam, prev = it.sets.map(s => s.prev).filter(Boolean), pl = cam ? camPlan(e) : null, all = j0 < 0, editing = woEdit || !cam;
    const why = dn ? `<p class="why"><b style="color:var(--pink)">Bajas ${kgf(dn.from - dn.kg)} kg.</b> ${esc(dn.why)}.</p>` : up ? `<p class="why"><b style="color:var(--lime)">Subes ${kgf(e.step || 2.5)} kg.</b> La última vez salieron todas las reps.</p>` : prev.length ? `<p class="why">La última vez: ${prev.map(p => `${p.kg ? kgf(p.kg) + ' × ' : ''}${p.reps}`).join(', ')}.</p>` : '';
    html += `<div class="exc now ${all ? 'alldone' : ''}" data-i="${cur}" style="--dc:${dc}">
      <div class="exhero"><button class="exname" data-open="${cur}" aria-label="Ver la demostración de ${esc(e.name)}"><h1 class="${e.name.length > 26 ? 'long' : ''}">${esc(e.name)}</h1><span>Ver cómo se hace</span></button>${hasFig(e.id) ? fig3(e.id, { line: true, eager: true }) : exFig(e, dc)}</div>
      ${it.extra ? `<em class="xtag">${it.extra === 'saved' ? 'Extra guardado' : 'Extra'}</em>` : ''}${it.note ? `<p class="why">${esc(it.note)}</p>` : ''}
      ${noKg ? '' : kgBig(it, cur, e)}${why}
      <div class="stiles">${it.sets.map((s, j) => `<button type="button" class="${s.done ? 'done' : j === j0 ? 'cur' : ''}" data-edit><small>Serie ${j + 1}</small><b class="num">${s.done ? `${s.reps ?? '–'}${s.score != null ? `<i style="color:${scoreCol(s.score)}">${s.score}</i>` : ''}` : esc(String(it.reps).replace('-', ' a '))}</b></button>`).join('')}</div>
      ${it.scheme ? `<div class="blks">${blocksChips(it.scheme)}</div>` : ''}
      <button type="button" class="wotgl" data-woset aria-expanded="${woSet}">Descanso ${mmss(it.rest)}${it.scheme ? ', serie especial' : ''}${+it.repRest ? `, pausa ${it.repRest} s` : ''}<span>${woSet ? 'Cerrar' : 'Cambiar'}</span></button>
      <div class="rsel"${woSet ? '' : ' hidden'}>${schemeCtl(it, cur, hold)}<label>Descanso entre series<select data-rest="${cur}">${REST_OPTS.map(v => `<option value="${v}" ${+it.rest === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></label>${hold ? '' : `<label>Pausa entre reps<select data-rrest="${cur}">${REPREST_OPTS.map(v => `<option value="${v}" ${(+it.repRest || 0) === v ? 'selected' : ''}>${v ? v + ' s' : 'Sin pausa'}</option>`).join('')}</select></label>`}</div>
      ${pl && !all ? `<p class="camtip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/></svg>${pl.lat ? 'De perfil' : 'De frente'}, a ${pl.dist}. Móvil recto y ${pl.h}.</p>` : ''}
      ${editing ? `<div class="sets" role="table" aria-label="Series de ${esc(e.name)}">
        <div class="srow h" role="row"><span>#</span><span>Previa</span><span>${noKg ? (e.loaded ? 'Kg' : 'Lastre') : 'Kg'}</span><span>${hold ? 'Seg' : 'Reps'}</span><span>Nota</span><span>Hecha</span></div>
        ${setRows(it, e, hold)}
      </div>` : ''}
      <div class="exf">${cam && !all ? `<button class="btn pri big" data-rec="${cur}">${ICON.cam}Abrir cámara</button>` : ''}${all && nextPending(wo, cur) >= 0 ? `<button class="btn pri big" data-now="${nextPending(wo, cur)}">Siguiente ejercicio</button>` : ''}${it.scheme && !all ? `<button class="btn" data-guide="${cur}">Guiar serie sin cámara</button>` : ''}${cam ? `<button class="btn ghost" data-edit>${editing ? 'Ocultar la tabla de series' : 'Apuntar sin cámara'}</button>` : ''}</div>
      <div class="exf sm"><button class="btn ghost" data-add="${cur}">Añadir serie</button>${wo.items.some((x, k) => k !== cur && !itemDone(x)) && !all ? `<button class="btn ghost" data-skip="${cur}">Saltar por ahora</button>` : ''}${it.extra === 'saved' && wo.prog ? `<button class="btn ghost" data-unsave="${cur}">Quitar del programa</button>` : ''}${wo.items.length > 1 || d ? `<button class="btn ghost drop" data-drop="${cur}">${d ? 'Terminar aquí' : 'Quitar de hoy'}</button>` : ''}</div></div>`;
  }
  const pend = wo.items.map((x, k) => ({ x, k })).filter(({ x, k }) => k !== cur && !itemDone(x)), done = wo.items.map((x, k) => ({ x, k })).filter(({ x, k }) => k !== cur && itemDone(x));
  const mini = ({ x, k }, isDone) => { const e = EX(x.ex), d = x.sets.filter(s => s.done).length;
    return `<div class="exmini ${isDone ? 'ok' : ''}" data-i="${k}">${exFig(e, dc)}<div><b>${esc(e.name)}</b>${x.extra ? '<em class="xtag">Extra</em>' : ''}<span>${x.sets.length} × ${esc(x.reps)} · ${d ? d + ' de ' + x.sets.length + ' hechas' : 'pendiente'}</span></div>${isDone ? `<span class="okc">${ICON.check}</span>` : `<button class="btn" data-now="${k}">Hacer ahora</button><button class="hbtn sm xdrop" data-drop="${k}" aria-label="Quitar ${esc(e.name)} de hoy" title="Quitar de hoy">✕</button>`}</div>`; };
  if (pend.length) html += `<div class="wosec"><h2>Siguientes</h2><span class="note">¿Máquina ocupada? Pulsa «Hacer ahora» en otro y vuelve después.</span></div>${pend.map(p => mini(p)).join('')}`;
  if (done.length) html += `<div class="wosec"><h2>Hechos</h2></div>${done.map(p => mini(p, true)).join('')}`;
  html += `<button class="btn ghost addex" id="woAddEx">Añadir ejercicio</button>`;
  $('woList').innerHTML = html;
  $('woAddEx').onclick = () => openPicker('wo');
  updateWoBar(wo);
  clearInterval(clockT); const tick = () => { const w = store.get('wo', null); if (!w) return; const t = woTimes(w); $('woClock').textContent = mmss(t.total / 1000); $('wsAct').textContent = mmss(t.active / 1000); $('wsRest').textContent = mmss(t.rest / 1000);
    const resting = !!w.restFrom; $('woStats').dataset.state = resting ? 'rest' : 'work'; $('wsState').textContent = resting ? 'Descansando' : 'Entrenando'; }; tick(); clockT = setInterval(tick, 1000);
}
function updateWoBar(wo) {
  const t = wo.items.reduce((a, it) => a + it.sets.length, 0), d = wo.items.reduce((a, it) => a + it.sets.filter(s => s.done).length, 0);
  $('woBar').style.width = (t ? d / t * 100 : 0) + '%';
}
function woMutate(fn) { const wo = store.get('wo', null); if (!wo) return; const n = w => w.items.reduce((a, it) => a + it.sets.filter(s => s.done).length, 0), n0 = n(wo); fn(wo); wo.t = Date.now(); if (n(wo) !== n0) wo.tSet = wo.t; store.set('wo', wo); return wo; } // tSet: última serie marcada
$('woList').addEventListener('change', e => {
  const sc = e.target.closest('[data-scheme]');
  if (sc) { const i = +sc.dataset.scheme; if (sc.value === 'custom') { openSchemeEditor(i); sc.value = store.get('wo').items[i].scheme?.type || 'normal'; return; } setScheme(i, sc.value === 'normal' ? null : { type: sc.value, blocks: SCHEMES[sc.value].make() }); return; }
  const rs = e.target.closest('[data-rest],[data-rrest]');
  if (rs) { const i = +(rs.dataset.rest ?? rs.dataset.rrest), v = +rs.value; woMutate(wo => { if (rs.dataset.rest != null) wo.items[i].rest = v; else wo.items[i].repRest = v; }); return; }
  const kb = e.target.closest('input[data-kgbig]');
  if (kb) { const w = kb.closest('.kgbig'), v = parseFloat(kb.value.replace(',', '.')); setKg(+w.dataset.i, +w.dataset.j, isNaN(v) ? null : Math.max(0, v)); return; }
  const inp = e.target.closest('input[data-f]'); if (!inp) return;
  const i = +inp.closest('.exc').dataset.i, j = +inp.closest('.srow').dataset.j;
  woMutate(wo => { const v = parseFloat(inp.value.replace(',', '.')); wo.items[i].sets[j][inp.dataset.f] = isNaN(v) ? null : v;
    // el peso escrito se propaga a las series siguientes sin hacer
    if (inp.dataset.f === 'kg') wo.items[i].sets.forEach((s, k) => { if (k > j && !s.done) s.kg = isNaN(v) ? s.kg : v; }); });
  if (inp.dataset.f === 'kg') renderWorkoutKeepScroll();
});
$('woList').addEventListener('click', e => {
  const dr = e.target.closest('[data-drop]'); if (dr) { dropToday(+dr.dataset.drop); return; }
  const un = e.target.closest('[data-unsave]');
  if (un) { const wo = store.get('wo'), i = +un.dataset.unsave, it = wo.items[i]; let n = 0;
    setProgExtras(wo.prog, wo.name, progExtras(wo.prog, wo.name).filter(x => x.ex !== it.ex || n++));
    woMutate(w => { w.items[i].extra = true; }); renderWorkoutKeepScroll(); return; }
  if (e.target.closest('[data-woset]')) { woSet = !woSet; renderWorkoutKeepScroll(); return; }
  if (e.target.closest('[data-edit]')) { woEdit = !woEdit; renderWorkoutKeepScroll(); return; }
  const kd = e.target.closest('[data-kgd]');
  if (kd) { const w = kd.closest('.kgbig'), i = +w.dataset.i, j = +w.dataset.j, cur = store.get('wo').items[i].sets[j].kg || 0; setKg(i, j, Math.max(0, Math.round((cur + +kd.dataset.kgd) * 100) / 100)); return; }
  const now = e.target.closest('[data-now]'), mini = e.target.closest('.exmini');
  if (now || mini) { const k = +(now ? now.dataset.now : mini.dataset.i); woMutate(wo => { wo.cur = k; }); renderWorkout(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const exc = e.target.closest('.exc'); if (!exc) return; const i = +exc.dataset.i;
  const gd = e.target.closest('[data-guide]'); if (gd) { startGuide(+gd.dataset.guide); return; }
  const es = e.target.closest('[data-editscheme]'); if (es) { openSchemeEditor(+es.dataset.editscheme); return; }
  const ck = e.target.closest('[data-ck]'), cam = e.target.closest('[data-cam]'), rec = e.target.closest('[data-rec]'), add = e.target.closest('[data-add]'), open = e.target.closest('[data-open]'), skip = e.target.closest('[data-skip]');
  if (ck) {
    const j = +ck.dataset.ck; let started = false;
    const wo = woMutate(wo => { const it = wo.items[i], s = it.sets[j]; s.done = !s.done; if (s.done) { if (s.reps == null) s.reps = isHoldTarget(it.reps) ? parseInt(it.reps) : s.target; started = true; } });
    if (started) startRest(wo, i, j);
    renderWorkoutKeepScroll();
  } else if (skip) {
    woMutate(wo => { const n = wo.items.findIndex((x, k) => k > i && !itemDone(x)); wo.cur = n >= 0 ? n : nextPending(wo, i); });
    renderWorkout(); scrollTo({ top: 0, behavior: 'smooth' });
  } else if (cam || rec) {
    const wo = store.get('wo', null), it = wo.items[i];
    const j = cam ? +cam.dataset.cam : Math.max(0, it.sets.findIndex(s => !s.done));
    openExercise(it.ex, { i, j, kg: it.sets[j].kg, reps: it.reps }); startCamera();
  } else if (add) {
    woMutate(wo => { const s = wo.items[i].sets.at(-1); wo.items[i].sets.push({ kg: s.kg, reps: null, score: null, done: false, prev: null, target: s.target }); });
    renderWorkoutKeepScroll();
  } else if (open) { const it = store.get('wo').items[i]; openExercise(it.ex, { i, j: Math.max(0, it.sets.findIndex(s => !s.done)), kg: null, reps: it.reps }); }
});
function renderWorkoutKeepScroll() { const y = scrollY; renderWorkout(); scrollTo(0, y); }
// temporizador de descanso
let rest = null;
function startRest(wo, i, j, reps = null) {
  const it = wo.items[i]; let next, kind = 'set', total = it.rest;
  const nj = it.sets.findIndex(s => !s.done);
  let ti = i;
  if (nj >= 0) next = `${EX(it.ex).name} · serie ${nj + 1}`;
  else { const n = nextPending(wo, i); ti = n; if (n >= 0) { woMutate(w => { w.cur = n; }); wo.cur = n; kind = 'ex'; total = store.get('restEx', 120); } next = n >= 0 ? EX(wo.items[n].ex).name : 'Terminar entreno'; }
  closeRest(); woMutate(w => { w.restFrom = Date.now(); });
  // manos libres: si la serie se hizo con cámara, al acabar el descanso se abre sola la cámara de la siguiente serie
  // solo si esta serie se acaba de grabar con la cámara (reps): marcar ✓ a mano nunca abre nada solo
  const hfGo = reps && S.hfAuto && ti >= 0 && !EX(wo.items[ti].ex).nocam ? () => { const w = store.get('wo', null), x = w?.items[ti]; if (!x) return; const j = x.sets.findIndex(q => !q.done); if (j < 0) return; openExercise(x.ex, { i: ti, j, kg: x.sets[j].kg, reps: x.reps }); startCamera(); } : null;
  const goNext = ti >= 0 && !EX(wo.items[ti].ex).nocam ? () => { const w = store.get('wo', null), x = w?.items[ti]; if (!x) return; const j = x.sets.findIndex(q => !q.done); if (j < 0) return; openExercise(x.ex, { i: ti, j, kg: x.sets[j].kg, reps: x.reps }); startCamera(); } : null;
  runRest(total, next, kind, hfGo, reps, i); if (hfGo) rest.auto = true; rest.goNext = goNext;
}
// Descanso grande (se lee a 3 m): entre series usa el descanso del ejercicio; entre ejercicios, el suyo propio (2 min por defecto).
// Los ±15 s se recuerdan para la próxima vez. Pitidos en 3-2-1 y al terminar, y voz a los 10 s y al acabar.
let audioCtx = null;
function beep(f = 880, ms = 140, vol = .25) { try { audioCtx ??= new (window.AudioContext || window.webkitAudioContext)(); const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = f; g.gain.value = vol; o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + ms / 1000); } catch { } }
function runRest(total, next, kind, onGo = null, reps = null, item = null) {
  rest = { end: Date.now() + total * 1000, total, next, kind, onGo, item, said: {} };
  $('restLbl').textContent = kind === 'ex' ? 'Descanso entre ejercicios · siguiente' : 'Descanso entre series · siguiente';
  $('restBar').classList.remove('over'); $('restSkip').textContent = 'Saltar';
  $('restNext').textContent = next; $('restBar').hidden = false; $('restBar').classList.toggle('big', store.get('restBig', true));
  const R = reps?.filter(r => r.vpk != null) || [];
  $('restSum').innerHTML = R.length ? `<div class="rsh"><span><b class="num">${R.length}</b> reps</span><span><b class="num" style="color:${scoreCol(Math.round(R.reduce((a, r) => a + r.score, 0) / R.length))}">${Math.round(R.reduce((a, r) => a + r.score, 0) / R.length)}</b> nota</span><span><b class="num">${R[0].vpk.toFixed(2).replace('.', ',')}</b> → <b class="num">${R.at(-1).vpk.toFixed(2).replace('.', ',')}</b> m/s</span></div>
    <div class="rsb">${R.map((r, k) => { const mx = Math.max(...R.map(x => x.vpk)) || 1; return `<i style="height:${Math.max(8, r.vpk / mx * 100).toFixed(0)}%;background:${scoreCol(r.score)}"><em>${k + 1}</em></i>`; }).join('')}</div><small>Velocidad de cada rep (color = nota)</small>` : '';
  tickRest();
}
// Suma al descanso acumulado el tramo abierto (desde que acabó la última serie)
function closeRest() { const w = store.get('wo', null); if (!w?.restFrom) return; woMutate(x => { x.restMs = (x.restMs || 0) + Math.min(Date.now() - x.restFrom, 36e5); x.restFrom = null; }); }
function woTimes(w, now = Date.now()) { const total = now - w.start, rst = (w.restMs || 0) + (w.restFrom ? now - w.restFrom : 0); return { total, rest: Math.min(total, rst), active: Math.max(0, total - rst) }; }
function tickRest() {
  if (!rest) return;
  const left = (rest.end - Date.now()) / 1000;
  if (left <= 0) {
    if (!rest.over) { rest.over = true; try { navigator.vibrate?.([200, 100, 200]); } catch { } beep(1320, 420, .35); speakWo('Descanso terminado. Siguiente: ' + rest.next); if (rest.auto && rest.onGo) { const r0 = rest; setTimeout(() => { if (rest === r0) { const go = rest.onGo; stopRest(); go(); } }, 3000); } $('restBar').classList.add('over'); $('restSkip').textContent = 'Empezar serie'; $('restNext').textContent = 'Tiempo extra · ' + rest.next; }
    $('restT').textContent = '+' + mmss(-left); $('restTr').style.width = '100%';
  } else { $('restT').textContent = mmss(left); $('restTr').style.width = (left / rest.total * 100) + '%'; const s = Math.ceil(left);
    if (s <= 3 && !rest.said[s]) { rest.said[s] = 1; beep(880, 120); } if (s === 10 && !rest.said[10] && rest.total > 15) { rest.said[10] = 1; speakWo('10 segundos'); } }
  rest.t = setTimeout(tickRest, 250);
}
function stopRest() { if (guide) { clearTimeout(guide.t); guide = null; $('restBar').classList.remove('guide'); } if (rest) clearTimeout(rest.t); rest = null; $('restBar').hidden = true; $('restBar').classList.remove('over'); closeRest(); }
$('restSkip').onclick = () => { if (guide) return guideNext(); const go = rest?.onGo; stopRest(); go?.(); };
const restSave = () => { if (!rest) return; const t = Math.max(15, Math.round(rest.total)); if (rest.kind === 'ex') store.set('restEx', t); else if (rest.kind === 'free') store.set('restFree', t); else if (rest.item != null && store.get('wo', null)) woMutate(w => { if (w.items[rest.item]) w.items[rest.item].rest = t; }); };
$('restClose').onclick = () => stopRest();
$('restSize').onclick = () => { const b = !$('restBar').classList.contains('big'); $('restBar').classList.toggle('big', b); store.set('restBig', b); };
$('restPlus').onclick = () => { if (rest) { rest.end += 15000; rest.total += 15; restSave(); } };
$('restMinus').onclick = () => { if (rest) { rest.end -= 15000; rest.total = Math.max(15, rest.total - 15); restSave(); } };
$('woBack').onclick = () => { stopRest(); clearInterval(clockT); go('home'); };
$('woDiscard').onclick = () => { if ($('woDiscard').dataset.sure) { store.del('wo'); stopRest(); clearInterval(clockT); go('home'); } else { $('woDiscard').dataset.sure = 1; $('woDiscard').textContent = 'Pulsa otra vez para descartar'; setTimeout(() => { delete $('woDiscard').dataset.sure; $('woDiscard').textContent = 'Descartar'; }, 3000); } };
$('woFinish').onclick = () => reviewKg();
// Antes de cerrar: revisar los kg de cada serie hecha (series ascendentes, pesos olvidados)
function reviewKg() {
  const wo = store.get('wo', null); if (!wo) return;
  const items = wo.items.map((it, i) => ({ it, i, e: EX(it.ex) })).filter(({ it, e }) => e.loaded && e.mode !== 'hold' && !isHoldTarget(it.reps) && it.sets.some(s => s.done));
  if (!items.length) return finishWorkout();
  const miss = items.reduce((a, { it }) => a + it.sets.filter(s => s.done && !s.kg).length, 0);
  $('kgRevBody').innerHTML = `${miss ? `<p class="kgmiss">${miss === 1 ? 'Hay 1 serie sin peso' : `Hay ${miss} series sin peso`}. Apúntalo para que cuente en tu progreso.</p>` : '<p class="note">Comprueba que los kilos de cada serie son los que hiciste. Si subiste de peso en cada serie, cámbialo aquí.</p>'}
    ${items.map(({ it, i, e }) => `<div class="kgr"><b>${esc(e.name)}</b>${it.sets.map((s, j) => s.done ? `<label class="${s.kg ? '' : 'miss'}"><small>Serie ${j + 1}${s.reps ? ' · ' + s.reps + ' reps' : ''}</small><span><input inputmode="decimal" data-ri="${i}" data-rj="${j}" value="${s.kg ?? ''}" placeholder="kg" aria-label="Kilos ${esc(e.name)} serie ${j + 1}"><em>kg</em></span></label>` : '').join('')}</div>`).join('')}`;
  $('kgRev').showModal();
}
$('kgRevBody').addEventListener('input', e => { const inp = e.target.closest('input[data-ri]'); if (!inp) return; inp.closest('label').classList.toggle('miss', !(parseFloat(inp.value.replace(',', '.')) > 0)); });
$('kgRevOk').onclick = () => {
  if (!store.get('wo', null)) return;
  woMutate(w => $('kgRevBody').querySelectorAll('input[data-ri]').forEach(inp => { const v = parseFloat(inp.value.replace(',', '.')); w.items[+inp.dataset.ri].sets[+inp.dataset.rj].kg = isNaN(v) ? null : Math.max(0, v); }));
  $('kgRev').close(); finishWorkout();
};
$('kgRevBack').onclick = () => { $('kgRev').close(); renderWorkoutKeepScroll(); };
// Plan para la próxima sesión, ejercicio a ejercicio: sube / mantén / baja, con los datos de biometría y la mejora frente a la última vez.
function exPlan(exId, sets, target, prevWos) {
  const e = EX(exId), hold = e.mode === 'hold', [, hi] = repRange(target ?? '8-12'), step = e.step || 2.5;
  const kgs = sets.map(s => s.kg || 0), top = Math.max(0, ...kgs), cam = sets.filter(s => s.score != null), B = sets.map(s => s.bio).filter(Boolean);
  const reps = sets.reduce((a, s) => a + (s.reps || 0), 0), valid = B.length ? B.reduce((a, b) => a + (b.valid ?? 0), 0) + sets.filter(s => !s.bio).reduce((a, s) => a + (s.reps || 0), 0) : null;
  const avg = cam.length ? Math.round(cam.reduce((a, s) => a + s.score, 0) / cam.length) : null;
  const mean = k => { const v = B.map(b => b[k]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100 : null; };
  const rnd = v => v == null ? null : Math.round(v);
  const H = B.map(b => b.hr).filter(Boolean);
  const bio = { hr: H.length ? { avg: Math.round(H.reduce((a, h) => a + h.avg, 0) / H.length), max: Math.max(...H.map(h => h.max)) } : null, rom: rnd(mean('rom')), loss: rnd(mean('loss')), v0: mean('v0'), back: B.some(b => b.back != null) ? Math.max(...B.map(b => b.back ?? 0)) : null, valid, reps, avg };
  const down = sets.find(s => s.bio?.rk === 'down'), fails = [...new Set(B.flatMap(b => b.fails || []))];
  const allTop = sets.every(s => (s.bio ? s.bio.valid : s.reps) >= hi);
  let k, kg = top, t, why;
  if (down) { k = 'down'; kg = Math.min(...sets.filter(s => s.bio?.rk === 'down').map(s => s.bio.rw ?? top * .9)); why = (down.bio.back ?? 0) >= 6.5 ? 'La espalda se redondeó con este peso' : avg != null && avg < 65 ? `Nota media ${avg}: la técnica se rompe` : 'No llegaste al rango con buena técnica'; }
  else if (allTop && (avg == null || avg >= UP_AVG)) { k = 'up'; kg = top + step; why = avg != null ? `Todas las reps válidas y nota ${avg}` : `Completaste ${hi} reps en todas las series (sin cámara)`; }
  else { k = 'keep'; why = avg != null && avg < UP_AVG ? `Nota ${avg}: para subir necesitas ${UP_AVG}` + (fails[0] ? `. Corrige: ${fails[0].toLowerCase()}` : '') : `Llega a ${hi} reps válidas en todas las series`; }
  const loaded = e.loaded && !hold && top > 0;
  t = !loaded ? { up: hold ? 'Sube el tiempo o la variante' : 'Sube reps o variante', keep: 'Mantén la variante', down: 'Variante más fácil' }[k]
    : { up: `Sube ${kgf(step)} kg → ${kgf(kg)} kg`, keep: `Mantén ${kgf(kg)} kg`, down: `Baja a ${kgf(Math.round(kg * 2) / 2)} kg` }[k];
  // mejora frente a la última sesión de este ejercicio
  const last = prevWos.slice().reverse().find(w => w.sets.some(s => s.ex === exId)), ls = last ? last.sets.filter(s => s.ex === exId) : [];
  const best = ss => Math.max(0, ...ss.filter(s => s.kg && s.reps).map(s => e1rm(s.kg, s.reps))), lsc = ls.filter(s => s.score != null);
  const cmp = last ? { d: last.d, rm: best(sets) && best(ls) ? Math.round((best(sets) - best(ls)) * 10) / 10 : null, sc: avg != null && lsc.length ? avg - Math.round(lsc.reduce((a, s) => a + s.score, 0) / lsc.length) : null, top: top - Math.max(0, ...ls.map(s => s.kg || 0)) } : null;
  // tendencia: los mismos datos en las últimas sesiones de este ejercicio (la actual, al final)
  const hist = { avg: [], rom: [], loss: [], back: [], v0: [] };
  for (const w of [...prevWos.filter(w => w.sets.some(s => s.ex === exId)).slice(-5), { sets: sets.map(s => ({ ...s, ex: exId })) }]) {
    const ss = w.sets.filter(s => s.ex === exId), sc = ss.filter(s => s.score != null), bb = ss.map(s => s.bio).filter(Boolean);
    const mn = k => { const v = bb.map(b => b[k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    hist.avg.push(sc.length ? Math.round(sc.reduce((a, s) => a + s.score, 0) / sc.length) : null); hist.rom.push(rnd(mn('rom'))); hist.loss.push(rnd(mn('loss')));
    hist.back.push(bb.some(b => b.back != null) ? Math.max(...bb.map(b => b.back ?? 0)) : null); hist.v0.push(mn('v0') == null ? null : Math.round(mn('v0') * 100) / 100);
  }
  return { ex: exId, name: e.name, k, kg, t, why, bio, cmp, hist, sets: sets.map(s => ({ kg: s.kg, reps: s.reps, score: s.score })), hold, fails };
}
// tarjetas de métricas del informe: cifra grande, rango objetivo y tendencia frente a sesiones anteriores
const MCARD = [
  { k: 'avg', lab: 'Técnica', u: '', tgt: [85, 100], up: 1 },
  { k: 'rom', lab: 'Rango de movimiento', u: '%', tgt: [90, 100], up: 1 },
  { k: 'loss', lab: 'Caída de velocidad', u: '%', tgt: [0, 10], up: -1 },
  { k: 'v0', lab: 'Velocidad', u: ' m/s', tgt: null, up: 1, dec: 2 },
  { k: 'back', lab: 'Curva de espalda', u: ' cm', tgt: [0, 3], up: -1, dec: 1 },
];
function metricCards(P) {
  const b = P.bio || {}, H = P.hist || {};
  return MCARD.filter(d => b[d.k] != null).map(d => {
    const v = b[d.k], h = (H[d.k] || []).filter(x => x != null), prev = h.length > 1 ? h[h.length - 2] : null;
    const inT = d.tgt ? v >= d.tgt[0] && v <= d.tgt[1] : null, near = d.tgt ? (d.up > 0 ? v >= d.tgt[0] - 10 : v <= d.tgt[1] * 2) : null;
    const col = inT == null ? COL.cy : inT ? COL.ok : near ? COL.mid : COL.bad;
    const f = d.dec ? 10 ** d.dec : 1, dl = prev == null ? null : Math.round((v - prev) * f) / f || 0;
    return { ...d, v, h: h.length ? h : [v], dl, dcol: dl == null || dl === 0 ? 'rgba(255,255,255,.55)' : dl * d.up > 0 ? COL.ok : COL.bad, col };
  });
}
const fmtM = (v, d) => (d.dec ? (+v).toFixed(d.dec).replace('.', ',') : String(Math.round(v)));
function spark(h, d, col, w = 96, hh = 30) {
  const all = [...h, ...(d.tgt || [])], lo = Math.min(...all), hi = Math.max(...all), sp = hi - lo || 1, X = i => h.length < 2 ? w - 4 : 4 + i * (w - 8) / (h.length - 1), Y = v => hh - 4 - (v - lo) / sp * (hh - 8);
  const band = d.tgt ? `<rect x="0" y="${Y(Math.min(d.tgt[1], hi)).toFixed(1)}" width="${w}" height="${Math.max(1, Y(Math.max(d.tgt[0], lo)) - Y(Math.min(d.tgt[1], hi))).toFixed(1)}" fill="${COL.ok}" opacity=".12"/>` : '';
  const pts = h.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  return `<svg class="spk" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" aria-hidden="true">${band}${h.length > 1 ? `<polyline points="${pts}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.6"/>` : ''}${h.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${i === h.length - 1 ? 3.6 : 2}" fill="${i === h.length - 1 ? col : 'rgba(255,255,255,.6)'}"/>`).join('')}</svg>`;
}
function mcardsHTML(P) {
  const C = metricCards(P); if (!C.length) return '';
  return `<div class="mcards">${C.map(c => `<div class="mc" style="--mc:${c.col}"><small>${c.lab}</small><div class="mv"><b>${fmtM(c.v, c)}</b><span>${c.u.trim()}</span>${c.dl != null ? `<em style="color:${c.dcol}">${c.dl > 0 ? '+' : c.dl < 0 ? '−' : '±'}${fmtM(Math.abs(c.dl), c)}</em>` : ''}</div>${spark(c.h, c, c.col)}<p>${c.tgt ? `Objetivo ${c.tgt[0]}–${c.tgt[1]}${c.u}` : 'Más alta = más explosivo'}</p></div>`).join('')}</div>`;
}
function planCard(P) {
  const col = { up: 'var(--lime)', keep: 'var(--cy2,#22e3ff)', down: 'var(--pink,#ff3d7f)' }[P.k], ic = { up: '▲', keep: '=', down: '▼' }[P.k], b = P.bio, sg = v => (v > 0 ? '+' : '') + kgf(v);
  let m = [b.avg != null && ['Técnica', `<b style="color:${scoreCol(b.avg)}">${b.avg}</b>`], b.valid != null && ['Reps válidas', `${b.valid}/${b.reps}`], b.rom != null && ['Rango', `${b.rom}%`],
    b.loss != null && ['Caída veloc.', `<b style="color:${b.loss > 20 ? COL.bad : b.loss > 10 ? COL.mid : COL.ok}">${b.loss}%</b>`], b.v0 != null && ['Velocidad', `${kgf(b.v0)} m/s`], b.hr && ['Pulso', `<b style="color:#ff3d7f">${b.hr.avg}</b> <small>máx ${b.hr.max}</small>`], b.back != null && ['Espalda', `<b style="color:${b.back > 6.5 ? COL.bad : b.back > 3 ? COL.mid : COL.ok}">${kgf(b.back)} cm</b>`]].filter(Boolean);
  const c = P.cmp, imp = c ? [c.rm != null && c.rm !== 0 && `1RM ${sg(c.rm)} kg`, c.sc && `técnica ${c.sc > 0 ? '+' : ''}${c.sc}`, c.top && `peso ${sg(c.top)} kg`].filter(Boolean) : [];
  return `<div class="plan ${P.k}" style="--pc:${col}"><div class="plh"><b>${esc(P.name)}</b><span class="plv">${ic} ${esc(P.t)}</span></div>
    <div class="pls">${P.sets.map(s => `<span>${s.kg ? kgf(s.kg) + '×' : ''}${s.reps ?? '–'}${s.score != null ? `<i style="background:${scoreCol(s.score)}"></i>` : ''}</span>`).join('')}</div>
    ${mcardsHTML(P)}${(m = m.filter(([l]) => !['Técnica', 'Rango', 'Caída veloc.', 'Velocidad', 'Espalda'].includes(l))).length ? `<div class="plm">${m.map(([l, v]) => `<div><small>${l}</small><span>${v}</span></div>`).join('')}</div>` : ''}
    <p class="plw">${esc(P.why)}.${imp.length ? ` <em>Frente a la última vez: ${imp.join(' · ')}.</em>` : c ? '' : ' <em>Primera vez que lo registras.</em>'}</p></div>`;
}
// imagen para compartir (1080 de ancho, alto según ejercicios)
function planImage(rec) {
  const P = rec.plan || [], H = Math.max(1350, 640 + P.length * 250), c = document.createElement('canvas'); c.width = 1080; c.height = Math.min(H, 4000); const x = c.getContext('2d'), F = (w, s) => `${w} ${s}px "Barlow Condensed", Inter, sans-serif`;
  x.fillStyle = '#070a12'; x.fillRect(0, 0, 1080, c.height); x.globalAlpha = .07; x.fillStyle = '#fff'; for (let i = 40; i < 1080; i += 40) for (let j = 40; j < c.height; j += 40) x.fillRect(i, j, 2, 2); x.globalAlpha = 1;
  x.fillStyle = '#c6ff3d'; x.beginPath(); x.roundRect(60, 60, 84, 84, 20); x.fill(); x.fillStyle = '#070a12'; x.font = F(700, 80); x.textAlign = 'center'; x.fillText('r', 102, 130); x.textAlign = 'left';
  x.fillStyle = '#fff'; x.font = F(700, 46); x.fillText('REPSCOPE', 166, 116); x.fillStyle = '#9fb0c8'; x.font = F(600, 30); x.fillText(new Date(rec.ts).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), 166, 150);
  x.fillStyle = '#fff'; x.font = F(700, 84); x.fillText(rec.name.toUpperCase().slice(0, 26), 60, 260);
  const kp = [['MIN', Math.round(rec.dur / 60000)], ['SERIES', rec.nSets], ['KG', kgf(rec.vol)], ['TÉCNICA', rec.tech ?? '–']];
  kp.forEach(([l, v], i) => { const cx = 60 + i * 245; x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(cx, 300, 225, 150, 24); x.fill(); x.fillStyle = '#9fb0c8'; x.font = F(600, 28); x.fillText(l, cx + 24, 342); x.fillStyle = i === 3 && rec.tech != null ? scoreCol(rec.tech) : '#fff'; x.font = F(700, 72); x.fillText(String(v), cx + 24, 426); });
  x.fillStyle = '#c6ff3d'; x.font = F(700, 40); x.fillText('PRÓXIMA SESIÓN', 60, 520);
  P.forEach((p, i) => { const y = 560 + i * 250, col = { up: '#c6ff3d', keep: '#22e3ff', down: '#ff3d7f' }[p.k]; if (y + 220 > c.height) return;
    x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.roundRect(60, y, 960, 220, 24); x.fill(); x.fillStyle = col; x.fillRect(60, y, 10, 220);
    x.fillStyle = '#fff'; x.font = F(700, 46); let nm = p.name; while (x.measureText(nm).width > 900 && nm.length > 4) nm = nm.slice(0, -2); x.fillText(nm, 96, y + 62);
    x.fillStyle = col; x.font = F(700, 58); x.fillText({ up: '▲ ', keep: '= ', down: '▼ ' }[p.k] + p.t, 96, y + 130);
    const b = p.bio, info = [b.avg != null && `Técnica ${b.avg}`, b.valid != null && `${b.valid}/${b.reps} válidas`, b.rom != null && `Rango ${b.rom}%`, b.loss != null && `Caída ${b.loss}%`, b.back != null && `Espalda ${kgf(b.back)} cm`].filter(Boolean).join('  ·  ') || p.sets.map(s => `${s.kg ? kgf(s.kg) + '×' : ''}${s.reps}`).join('  ');
    x.fillStyle = '#9fb0c8'; let fs = 34; x.font = F(600, fs); while (x.measureText(info).width > 910 && fs > 22) x.font = F(600, --fs); x.fillText(info, 96, y + 190, 910); });
  const more = P.filter((p, i) => 560 + i * 250 + 220 > c.height).length; if (more) { x.fillStyle = '#9fb0c8'; x.font = F(600, 32); x.fillText(`+${more} ejercicio${more > 1 ? 's' : ''} más en el informe`, 60, c.height - 40); }
  return c;
}
async function sharePlan(rec) {
  const c = planImage(rec), blob = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([blob], `repscope-${rec.d}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: `Mi entreno «${rec.name}» con REPSCOPE` }); } catch { } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Imagen descargada');
}
function finishWorkout() {
  const wo = store.get('wo', null); if (!wo) return;
  const sets = wo.items.flatMap(it => it.sets.filter(s => s.done).map(s => ({ ex: it.ex, kg: s.kg || 0, reps: s.reps || 0, score: s.score, ...(s.fix ? { fix: s.fix } : {}), ...(s.bio ? { bio: s.bio } : {}) })));
  if (!sets.length) { $('woFinish').textContent = 'Marca al menos una serie'; setTimeout(() => $('woFinish').textContent = 'Terminar entreno', 2500); return; }
  // un entreno que se quedó abierto (3 h sin marcar series) se guarda con el día y la hora en que se hizo, no con los de ahora
  const now = Date.now(), last = wo.tSet || wo.t, end = last && now - last > 3 * 36e5 ? last : now;
  stopRest(); clearInterval(clockT);
  const dur = end - wo.start, vol = sets.reduce((a, s) => a + (EX(s.ex).mode === 'hold' ? 0 : s.kg * s.reps), 0);
  const scored = sets.filter(s => s.score != null), tech = scored.length ? Math.round(scored.reduce((a, s) => a + s.score, 0) / scored.length) : null;
  // récords: mejor 1RM estimado frente a todo lo anterior
  const prevBest = {}; workouts().forEach(w => w.sets.forEach(s => { if (s.kg && s.reps) prevBest[s.ex] = Math.max(prevBest[s.ex] || 0, e1rm(s.kg, s.reps)); }));
  const prs = []; const seen = new Set();
  sets.filter(s => s.kg && s.reps).sort((a, b) => e1rm(b.kg, b.reps) - e1rm(a.kg, a.reps)).forEach(s => { if (seen.has(s.ex)) return; seen.add(s.ex); const v = e1rm(s.kg, s.reps); if (prevBest[s.ex] != null && v > prevBest[s.ex] + 0.01) prs.push({ ex: s.ex, kg: s.kg, reps: s.reps, v, d: v - prevBest[s.ex] }); });
  closeRest(); const tm = woTimes(end < now ? { ...wo, restFrom: null } : store.get('wo', wo), end);
  const rec = { ts: end, start: wo.start, d: isoDay(new Date(end)), prog: wo.prog, progName: wo.progName, disc: wo.disc, name: wo.name, dur, restMs: tm.rest, activeMs: tm.active, sets, nSets: sets.length, vol: Math.round(vol), tech, ...(wo.type === 'amrap' ? { amrap: amrapScore(wo) } : {}) };
  rec.hr = HL.hrStats(wo.start);
  if (prs.length) rec.prs = prs;
  const prevW = workouts(); rec.plan = wo.items.filter(it => it.sets.some(s => s.done)).map(it => exPlan(it.ex, rec.sets.filter(s => s.ex === it.ex), it.reps, prevW));
  const all = workouts(); all.push(rec); store.set('workouts', all.slice(-300));
  const act = store.get('active', null); if (act && act.id === wo.prog) { act.done = Math.max(act.done, wo.n ?? 0) + 1; store.set('active', act); }
  pendExtras = wo.prog ? { pid: wo.prog, sname: wo.name, items: wo.items.filter(x => x.extra === true).map(extraDef) } : null;
  if (pendExtras && !pendExtras.items.length) pendExtras = null;
  store.del('wo'); if (prs.length) store.set('prCount', store.get('prCount', 0) + prs.length);
  const days = activeDays(), fresh = checkAchievements(), ml = muscleLoad(sets, 8), kcal = kcalOf(dur / 60000, !!rec.amrap); if (kcal != null) { rec.kcal = kcal; store.set('workouts', all.slice(-300)); }
  $('finWrap').innerHTML = `<span class="eyebrow">Entreno completado</span><h1>${esc(wo.name)}</h1><p class="note">${esc(wo.progName || '')}</p>
    ${rec.amrap ? `<div class="amres"><small>Resultado AMRAP ${rec.amrap.min} min</small><span class="num">${rec.amrap.rounds}</span><span class="u">${rec.amrap.rounds === 1 ? 'ronda' : 'rondas'}${rec.amrap.extra ? ` + ${rec.amrap.extra} reps` : ''}</span>${rec.amrap.best != null ? `<em>${rec.amrap.best < rec.amrap.rounds * 1000 + rec.amrap.extra ? 'Mejor marca en este AMRAP' : `Tu mejor: ${Math.floor(rec.amrap.best / 1000)} rondas + ${rec.amrap.best % 1000}`}</em>` : ''}</div>` : ''}
    <div class="pkpis"><div><small>Duración</small><span class="num">${Math.round(dur / 60000)}</span><span class="u">min</span></div><div><small>Series</small><span class="num" style="color:var(--lime)">${sets.length}</span><span class="u">hechas</span></div>
    <div><small>Volumen</small><span class="num">${kgf(vol)}</span><span class="u">kg</span></div>${kcal != null ? `<div><small>Calorías</small><span class="num" style="color:var(--amb)">≈${kcal}</span><span class="u">kcal</span></div>` : ''}<div><small>Técnica</small><span class="num" style="color:${tech != null ? scoreCol(tech) : 'var(--dim)'}">${tech ?? '–'}</span><span class="u">${tech != null ? scored.length + ' series grabadas' : 'graba series para medirla'}</span></div></div>
    ${prs.length ? `<h3 style="margin-bottom:6px;color:var(--amb)">${prs.length === 1 ? 'Nuevo récord' : prs.length + ' récords nuevos'}</h3><ul class="prs">${prs.map(p => `<li><span>${esc(EX(p.ex).name)} · ${kgf(p.kg)} kg × ${p.reps}</span><span class="num">+${kgf(Math.round(p.d * 10) / 10)} kg</span></li>`).join('')}</ul>` : ''}
    ${rec.plan.length ? `<h3 class="planh">Plan para la próxima sesión</h3><div class="plans">${rec.plan.map(planCard).join('')}</div>` : ''}
    <h3 style="margin:6px 0 8px">Músculos trabajados hoy</h3><div class="finbody">${bodyOf(ml.rel)}</div><div class="chips" style="justify-content:center;margin-top:8px">${musclesList(ml.raw)}</div>
    ${pendExtras ? `<div class="xsave" id="xsave"><b>Has añadido ${pendExtras.items.length === 1 ? '1 ejercicio' : pendExtras.items.length + ' ejercicios'} a «${esc(wo.name)}»</b><span>${pendExtras.items.map(x => esc(EX(x.ex).name)).join(' · ')}</span><button class="btn pri" id="xsaveBtn" type="button">Guardar en el programa</button><small>Saldrán siempre en esta sesión. Puedes quitarlos desde el entreno con «Quitar del programa».</small></div>` : ''}
    ${achStrip(fresh)}
    <p style="color:var(--mute)">Racha: <b style="color:var(--amb)">${streakWeeks(days)} ${streakWeeks(days) === 1 ? 'semana' : 'semanas'}</b>. ${act && act.id === wo.prog ? `Llevas ${act.done} entrenos de ${esc(wo.progName)}.` : ''}</p>`;
  lastRec = { rec, prs, ml }; showFinDate(rec); $('finish').showModal();
  if (rec.hr) $('finWrap').querySelector('.pkpis')?.insertAdjacentHTML('beforeend', `<div><small>Pulso medio</small><span class="num" style="color:#ff3d7f">${rec.hr.avg}</span><span class="u">máx ${rec.hr.max} lpm</span></div>`);
  if (HL.healthAvailable() && store.get('healthOn', false) && healthConsent()) Promise.all([HL.healthWorkout(rec.start || rec.ts - dur, rec.ts), HL.healthReadiness()]).then(([w, r]) => {
    if (!w && !r) return; rec.watch = w; rec.ready = r;
    const all2 = workouts(), k = all2.findIndex(x => x.ts === rec.ts); if (k >= 0) { all2[k] = rec; store.set('workouts', all2); }
    const parts = [w?.avg && `pulso medio <b>${w.avg}</b> lpm (máx ${w.max})`, w?.kcal && `<b>${w.kcal}</b> kcal según tu reloj`, r?.sleepMin && `sueño <b>${Math.floor(r.sleepMin / 60)} h ${r.sleepMin % 60} min</b>`, r?.rhr && `pulso en reposo <b>${Math.round(r.rhr)}</b>`, r?.hrv && `variabilidad <b>${Math.round(r.hrv)}</b> ms`].filter(Boolean);
    $('finWrap').querySelector('.planh')?.insertAdjacentHTML('beforebegin', `<div class="hwfin${r?.low ? ' low' : ''}"><small class="eyebrow">Datos de tu reloj</small><p>${parts.join(' · ')}.</p>${r?.low ? `<p>Ojo: ${esc(r.why.join(' y '))}. Si en la próxima sesión sigues así, mantén los pesos aunque toque subir.</p>` : ''}</div>`);
  }).catch(() => { });
}
let lastRec = null, pendExtras = null;
$('finWrap').addEventListener('click', e => {
  if (!e.target.closest('#xsaveBtn') || !pendExtras) return;
  const { pid, sname, items } = pendExtras; setProgExtras(pid, sname, [...progExtras(pid, sname), ...items]); pendExtras = null;
  $('xsave').innerHTML = `<b>${ICON.check} Guardado en el programa</b><span>La próxima vez que toque «${esc(sname)}» aparecerán al final.</span>`;
});
// Informe en PDF: primero se ve en pantalla (página a página) y desde ahí se comparte o se guarda
let pdfCur = null;
function buildPdf() {
  const r = lastRec.rec, theme = store.get('pdfTheme', 'dark');
  const blob = reportPDF(lastRec, { EX, kgf, mmss, e1rm, MNAME, metricCards, fmtM, theme });
  pdfCur = { blob, name: `REPSCOPE ${r.d} ${r.name}.pdf`.replace(/[\\/:*?"<>|]/g, '-') };
  $('pdfPages').innerHTML = blob.pages.map((cv, i) => `<img src="${cv.toDataURL('image/jpeg', .85)}" alt="Página ${i + 1} del informe">`).join('');
  $('pdfPages').classList.toggle('lt', theme === 'light');
  for (const bt of document.querySelectorAll('#pdfView [data-th]')) bt.setAttribute('aria-pressed', bt.dataset.th === theme);
}
$('finPdf').onclick = () => {
  if (!lastRec) return;
  try { buildPdf(); $('pdfView').showModal(); $('pdfPages').scrollTop = 0; }
  catch (e) { console.error(e); printReport(lastRec); }
};
$('pdfShare').onclick = () => { if (pdfCur) deliverPDF(pdfCur.blob, pdfCur.name, toast); };
$('pdfClose').onclick = () => $('pdfView').close();
for (const bt of document.querySelectorAll('#pdfView [data-th]')) bt.onclick = () => { store.set('pdfTheme', bt.dataset.th); buildPdf(); };
$('finShare').onclick = () => { if (lastRec) sharePlan(lastRec.rec); };
$('finOk').onclick = () => { $('finish').close(); if (!lastRec?.past) go('home'); };
// Informe de un entreno ya hecho (desde Inicio → Últimos entrenos o Progreso → Historial)
function openPastReport(ts) {
  const rec = workouts().find(w => w.ts === ts); if (!rec) return;
  const ml = muscleLoad(rec.sets, 8), prs = rec.prs || [], dt = new Date(rec.start || rec.ts);
  const byEx = []; rec.sets.forEach(s => { let g = byEx.find(q => q.ex === s.ex); if (!g) byEx.push(g = { ex: s.ex, sets: [] }); g.sets.push(s); });
  $('finWrap').innerHTML = `<span class="eyebrow">Informe · ${esc(dt.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</span><h1 id="finTitle">${esc(rec.name)}</h1><p class="note">${esc(rec.progName || 'Entreno libre')}</p>
    <div class="pkpis"><div><small>Duración</small><span class="num">${Math.round(rec.dur / 60000)}</span><span class="u">min</span></div><div><small>Series</small><span class="num" style="color:var(--lime)">${rec.nSets ?? rec.sets.length}</span><span class="u">hechas</span></div>
    <div><small>Volumen</small><span class="num">${kgf(rec.vol || 0)}</span><span class="u">kg</span></div>${rec.kcal != null ? `<div><small>Calorías</small><span class="num" style="color:var(--amb)">≈${rec.kcal}</span><span class="u">kcal</span></div>` : ''}<div><small>Técnica</small><span class="num" style="color:${rec.tech != null ? scoreCol(rec.tech) : 'var(--dim)'}">${rec.tech ?? '–'}</span><span class="u">${rec.tech != null ? 'media /100' : 'sin cámara'}</span></div>${rec.hr ? `<div><small>Pulso medio</small><span class="num" style="color:#ff3d7f">${rec.hr.avg}</span><span class="u">máx ${rec.hr.max} lpm</span></div>` : ''}</div>
    ${rec.plan?.length ? `<h3 class="planh">Plan para la siguiente sesión</h3><div class="plans">${rec.plan.map(planCard).join('')}</div>` : ''}
    <h3 style="margin:10px 0 6px">Series</h3><div class="pastsets">${byEx.map(g => `<div><b>${esc(EX(g.ex).name)}</b><span>${g.sets.map(s => `${s.kg ? kgf(s.kg) + ' kg × ' : ''}${s.reps}${s.score != null ? ` <i style="color:${scoreCol(s.score)}">${s.score}</i>` : ''}`).join(' · ')}</span></div>`).join('')}</div>
    <h3 style="margin:10px 0 8px">Músculos trabajados</h3><div class="finbody">${bodyOf(ml.rel)}</div><div class="chips" style="justify-content:center;margin-top:8px">${musclesList(ml.raw)}</div>`;
  $('finOk').textContent = 'Cerrar'; $('finDel').hidden = false;
  lastRec = { rec, prs, ml, past: true }; showFinDate(rec); $('finish').showModal(); $('finish').scrollTop = 0;
}
// Fecha del entreno: se puede cambiar (p. ej. apuntar hoy el entreno de ayer). Mueve también las series con cámara de ese entreno
function showFinDate(rec) { const i = $('finDate'); i.value = rec.d || isoDay(new Date(rec.ts)); i.max = isoDay(); $('finDateMsg').hidden = true; }
function setWoDate(ts, d) {
  const all = workouts(), w = all.find(x => x.ts === ts); if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(d) || d === w.d) return null;
  const old = new Date(w.ts), nw = new Date(d + 'T12:00'); nw.setHours(old.getHours(), old.getMinutes(), old.getSeconds(), old.getMilliseconds());
  const dt = nw - old, t0 = w.start || w.ts - (w.dur || 0);
  w.d = d; w.ts += dt; if (w.start) w.start += dt;
  while (all.some(x => x !== w && x.ts === w.ts)) w.ts++; // ts sirve de identificador
  all.sort((a, b) => a.ts - b.ts); store.set('workouts', all);
  const hist = store.get('hist', []); let moved = 0;
  for (const h of hist) if (h.wo && h.ts >= t0 - 6e4 && h.ts <= ts + 6e4) { h.ts += dt; h.d = d; const nd = new Date(h.ts); if (h.date) h.date = nd.toLocaleDateString('es-ES'); moved++; }
  if (moved) { hist.sort((a, b) => (a.ts || 0) - (b.ts || 0)); store.set('hist', hist); }
  return w;
}
$('finDate').addEventListener('change', () => {
  if (!lastRec?.rec) return; const from = lastRec.rec.d, w = setWoDate(lastRec.rec.ts, $('finDate').value); if (!w) return;
  const nice = d => new Date(d0(d)).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), m = $('finDateMsg');
  m.innerHTML = `Cambiada del ${nice(from)} al ${nice(w.d)}. <button type="button" class="tundo">Deshacer</button>`; m.hidden = false;
  m.querySelector('button').onclick = () => { $('finDate').value = from; $('finDate').dispatchEvent(new Event('change')); m.hidden = true; };
  lastRec.rec = w; const eb = $('finWrap').querySelector('.eyebrow');
  if (eb && lastRec.past) eb.textContent = 'Informe · ' + new Date(w.ts).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  toast('Entreno guardado el ' + new Date(d0(w.d)).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
  if ($('v-home') && !$('v-home').hidden) renderHome?.(); if (typeof renderProgress === 'function' && $('v-progress') && !$('v-progress').hidden) renderProgress();
});
const d0 = d => d + 'T12:00';
/* ---------- Borrar series o entrenos (p. ej. los que ha hecho otra persona con tu móvil) ---------- */
// guarda una copia de lo que toca y devuelve la función que lo deshace
function snapshot(keys) { const o = keys.map(k => [k, JSON.stringify(store.get(k, null))]); return () => { for (const [k, v] of o) if (v === 'null') localStorage.removeItem('pt.' + k); else store.set(k, JSON.parse(v)); }; }
const sameSet = (s, h) => s.ex === h.ex && s.score === h.avg && (s.reps || 0) === (h.best != null ? Math.round(h.best) : h.reps);
// recalcula los totales de un entreno guardado tras quitarle series
function retotal(w) {
  const sc = w.sets.filter(s => s.score != null), exs = new Set(w.sets.map(s => s.ex));
  w.nSets = w.sets.length; w.vol = Math.round(w.sets.reduce((a, s) => a + (EX(s.ex)?.mode === 'hold' ? 0 : (s.kg || 0) * (s.reps || 0)), 0));
  w.tech = sc.length ? Math.round(sc.reduce((a, s) => a + s.score, 0) / sc.length) : null;
  if (w.prs) { w.prs = w.prs.filter(p => w.sets.some(s => s.ex === p.ex && s.kg === p.kg && s.reps === p.reps)); if (!w.prs.length) delete w.prs; }
  if (w.plan) w.plan = w.plan.filter(p => exs.has(p.ex));
}
// el peso sugerido salió de la serie borrada: vuelve al de la última que queda
function reWeight(ex, hist) { const h = hist.filter(h => h.ex === ex).at(-1); if (h?.weight) store.set('w.' + ex, h.weight); else localStorage.removeItem('pt.w.' + ex); }
function deleteSet(ts) {
  const hist = store.get('hist', []), i = hist.findIndex(h => h.ts === ts); if (i < 0) return null;
  const h = hist[i], undo = snapshot(['hist', 'workouts', 'wo', 'w.' + h.ex]); hist.splice(i, 1); store.set('hist', hist); reWeight(h.ex, hist);
  if (h.wo) {
    const wos = workouts(), w = wos.find(w => h.ts >= (w.start || w.ts - (w.dur || 0)) - 6e4 && h.ts <= w.ts + 6e4), k = w ? w.sets.findIndex(s => sameSet(s, h)) : -1;
    if (k >= 0) { w.sets.splice(k, 1); if (w.sets.length) retotal(w); store.set('workouts', wos.filter(x => x !== w || w.sets.length)); }
    else { const wo = store.get('wo', null); for (const it of wo?.items || []) { const s = it.sets?.find(s => s.done && sameSet({ ...s, ex: it.ex }, h)); if (s && h.ts >= wo.start - 6e4) { Object.assign(s, { done: false, reps: null, score: null, fix: null, bio: null }); store.set('wo', wo); break; } } }
  }
  return undo;
}
function deleteWorkout(ts) {
  const wos = workouts(), w = wos.find(x => x.ts === ts); if (!w) return null;
  const t0 = w.start || w.ts - (w.dur || 0), mine = h => h.wo && h.ts >= t0 - 6e4 && h.ts <= w.ts + 6e4, hist = store.get('hist', []), exs = [...new Set(hist.filter(mine).map(h => h.ex))], undo = snapshot(['hist', 'workouts', ...exs.map(x => 'w.' + x)]);
  const left = hist.filter(h => !mine(h)); store.set('workouts', wos.filter(x => x !== w)); store.set('hist', left); exs.forEach(x => reWeight(x, left)); return undo;
}
let camN = 5;
function camRow(h) {
  const dt = new Date(h.ts);
  return `<li class="camset"><div class="d"><span class="num">${dt.getDate()}</span><small>${dt.toLocaleDateString('es-ES', { month: 'short' })}</small></div><div><b>${esc(EX(h.ex).name)}</b><span>${dt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} · ${h.weight ? kgf(h.weight) + ' kg × ' : ''}${h.reps} ${h.reps === 1 ? 'rep' : 'reps'} · nota <b class="num" style="display:inline;color:${scoreCol(h.avg)}">${h.avg}</b></span></div><button class="btn ghost" type="button" data-delset="${h.ts}" aria-label="Borrar la serie de ${esc(EX(h.ex).name)}">Borrar</button></li>`;
}
// en la ficha del ejercicio: sus últimas series grabadas, para borrar la que no sea tuya
function renderExSets(id) {
  const el = $('exSets'), L = store.get('hist', []).filter(h => h.ts && h.ex === id).sort((a, b) => b.ts - a.ts); el.hidden = !L.length;
  el.innerHTML = L.length ? `<h3 style="margin:0 0 6px">Tus series grabadas</h3><ul class="recent">${L.slice(0, 10).map(camRow).join('')}</ul>` : '';
}
function renderCamSets() {
  const el = $('prCam'); if (!el) return; const L = store.get('hist', []).filter(h => h.ts && EX(h.ex)).sort((a, b) => b.ts - a.ts); el.hidden = !L.length;
  el.innerHTML = `<div class="shead" style="margin:0 0 6px"><h2 style="font-size:22px">Series grabadas</h2><span class="note">${L.length} con la cámara</span></div><p class="note" style="padding:0 16px">¿La ha hecho otra persona o salió mal? Bórrala y deja de contar en tu técnica.</p><ul class="recent">${L.slice(0, camN).map(camRow).join('')}</ul>${L.length > camN ? '<button class="btn ghost" id="camMore" type="button" style="width:100%">Ver más series</button>' : ''}`;
  $('camMore')?.addEventListener('click', () => { camN += 20; renderCamSets(); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-delset]'); if (!b) return; const h = store.get('hist', []).find(h => h.ts === +b.dataset.delset), undo = deleteSet(+b.dataset.delset); if (!undo) return;
  const re = () => { if (view === 'session') { renderExSets(h.ex); renderMyKg(EX(h.ex)); $('weight').value = store.get('w.' + h.ex, null) ?? ''; } else if (view === 'library') renderLibrary(); else renderProgress(); };
  re(); toastUndo(`Serie de ${EX(h.ex).name} borrada.`, () => { undo(); re(); });
});
$('finDel').onclick = () => {
  const b = $('finDel'); if (!lastRec?.past) return;
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Pulsa otra vez para borrar'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Borrar entreno'; }, 3000); return; }
  const undo = deleteWorkout(lastRec.rec.ts); $('finish').close(); if (!undo) return; const re = () => view === 'progress' ? renderProgress() : view === 'home' ? renderHome() : view === 'day' ? renderDay() : 0; re(); toastUndo('Entreno borrado.', () => { undo(); re(); });
};
$('finish').addEventListener('close', () => { $('finOk').textContent = 'Hecho'; $('finDel').hidden = true; });
document.addEventListener('click', e => { const li = e.target.closest('[data-rep]'); if (li) openPastReport(+li.dataset.rep); });
document.addEventListener('keydown', e => { const li = e.target.closest?.('[data-rep]'); if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPastReport(+li.dataset.rep); } });
function renderHistory() {
  const el = $('prHist'); if (!el) return; const wos = workouts().slice().sort((a, b) => b.ts - a.ts);
  el.innerHTML = `<div class="shead" style="margin:0 0 6px"><h2 style="font-size:22px">Historial de entrenos</h2><span class="note">${wos.length} ${wos.length === 1 ? 'entreno' : 'entrenos'}</span></div>` + (wos.length ? `<ul class="recent">${wos.slice(0, histN).map(w => { const dt = new Date(w.d + 'T12:00'); return `<li data-rep="${w.ts}" class="tap" role="button" tabindex="0"><div class="d"><span class="num">${dt.getDate()}</span><small>${dt.toLocaleDateString('es-ES', { month: 'short' })}</small></div><div><b>${esc(w.name)}</b><span>${esc(w.progName || 'Entreno libre')} · ${w.nSets ?? w.sets.length} series${w.vol ? ' · ' + kgf(w.vol) + ' kg' : ''}</span></div><span class="sc" style="color:${w.tech != null ? scoreCol(w.tech) : 'var(--dim)'}">${w.tech ?? '–'}</span></li>`; }).join('')}</ul>${wos.length > histN ? `<button class="btn ghost" id="histMore" type="button" style="width:100%;margin-top:6px">Ver más</button>` : ''}` : '<p class="note">Aún no has terminado ningún entreno.</p>');
  $('histMore')?.addEventListener('click', () => { histN += 20; renderHistory(); });
}
let histN = 10;

/* ---------- Selector de ejercicios ---------- */
let pickMode = 'wo', pickSel = new Set(), pickDisc = 'all', pickEq = 'all', pickMus = new Set();
function openPicker(mode) {
  pickMode = mode; pickSel = new Set(); $('pkQ').value = ''; renderPicker(); $('picker').showModal(); setTimeout(() => $('pkQ').focus(), 50);
}
function renderPicker() {
  $('pkDisc').innerHTML = [['all', 'Todas'], ...DISCIPLINES.map(d => [d.id, d.name])].map(([id, n]) => `<button type="button" aria-pressed="${pickDisc === id}" data-d="${id}">${esc(n)}</button>`).join('');
  $('pkEq').innerHTML = EQ.map(([id, n]) => `<button type="button" class="fbtn" aria-pressed="${pickEq === id}" data-e="${id}">${esc(n)}</button>`).join('');
  $('pkMus').innerHTML = musSel('pkMus', pickMus);
  const q = fold($('pkQ').value.trim());
  const all = EXERCISES.filter(e => (pickDisc === 'all' || e.disc.includes(pickDisc)) && eqMatch(e, pickEq) && musMatch(e, pickMus) && (!q || fold(e.name + ' ' + e.muscles + ' ' + e.group).includes(q)));
  const list = all.filter(e => camOk(e, pickDisc) || pickSel.has(e.id)), more = moreNC(all.length - list.length, pickDisc);
  $('pkList').innerHTML = list.length ? list.map(e => `<label class="pkrow"><input type="checkbox" value="${e.id}" ${pickSel.has(e.id) ? 'checked' : ''}>${exFig(e, DISC(e.disc[0]).color)}<span><b>${esc(e.name)}</b><small>${esc(e.group)} · ${esc(e.equip)} · ${esc(e.level)}${e.nocam ? ' · sin cámara' : ''}</small></span><i class="pkck">${ICON.check}</i></label>`).join('') + more : (more || '<p class="emptyc">Nada coincide con la búsqueda.</p>');
  $('pkAdd').textContent = pickSel.size ? `Añadir ${pickSel.size} ${pickSel.size === 1 ? 'ejercicio' : 'ejercicios'}` : 'Elige ejercicios';
  $('pkAdd').disabled = !pickSel.size;
}
$('pkQ').addEventListener('input', renderPicker);
$('pkList').addEventListener('click', e => { if (e.target.closest('[data-morenc]')) { e.preventDefault(); showNC = !showNC; renderPicker(); } });
$('pkDisc').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { pickDisc = b.dataset.d; renderPicker(); } });
musWire('pkMus', () => pickMus, v => { pickMus = v; renderPicker(); });
$('pkEq').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) { pickEq = b.dataset.e; renderPicker(); } });
$('pkList').addEventListener('change', e => { const c = e.target.closest('input[type=checkbox]'); if (!c) return; c.checked ? pickSel.add(c.value) : pickSel.delete(c.value); $('pkAdd').textContent = pickSel.size ? `Añadir ${pickSel.size} ${pickSel.size === 1 ? 'ejercicio' : 'ejercicios'}` : 'Elige ejercicios'; $('pkAdd').disabled = !pickSel.size; });
$('pkClose').onclick = () => $('picker').close();
const defaultItem = id => { const e = EX(id); return { ex: id, sets: 3, reps: e.mode === 'hold' ? e.target + 's' : e.loaded ? '8-12' : '6-12', rest: e.mode === 'hold' ? 60 : e.loaded ? 90 : 90, note: '' }; };
$('pkAdd').onclick = () => {
  const ids = [...pickSel]; $('picker').close(); if (!ids.length) return;
  if (pickMode === 'wo') { const wo = woMutate(w => { ids.forEach(id => w.items.push(buildItem({ ...defaultItem(id), extra: true }))); }); renderWorkout(); }
  else { draft.items.push(...ids.map(id => { const d = defaultItem(id); if (draft.type === 'amrap' && !/s$/.test(d.reps)) d.reps = EX(id).loaded ? '10' : '8'; return d; })); renderBuilder(); }
};

/* ---------- Crear tu propio entreno ---------- */
let draft = null;
const customs = () => store.get('custom', []);
function openBuilder(id, type) {
  const t = id && customs().find(c => c.id === id);
  draft = t ? JSON.parse(JSON.stringify(t)) : { id: 'c' + Date.now().toString(36), name: '', items: [], ...(type === 'amrap' ? { type: 'amrap', min: 12 } : {}) };
  go('builder');
}
function renderBuilder() {
  if (!draft) draft = { id: 'c' + Date.now().toString(36), name: '', items: [] };
  $('bName').value = draft.name; const am = draft.type === 'amrap';
  $('bType').innerHTML = `<button type="button" data-type="series" aria-pressed="${!am}">Series</button><button type="button" data-type="amrap" aria-pressed="${am}">AMRAP</button>`;
  $('bMinW').hidden = !am; $('bMin').innerHTML = AMRAP_MIN.map(v => `<option value="${v}" ${+draft.min === v ? 'selected' : ''}>${v} min</option>`).join('');
  $('bEyebrow').textContent = am ? 'Crear AMRAP' : 'Crear entreno';
  if (am) { $('bMeta').textContent = draft.items.length ? `${draft.min} minutos · ${draft.items.length} ${draft.items.length === 1 ? 'ejercicio' : 'ejercicios'} por ronda. Tantas rondas como puedas.` : 'Elige los ejercicios del circuito y las reps de cada uno.';
    $('bList').innerHTML = draft.items.length ? draft.items.map((it, i) => { const e = EX(it.ex), hold = e.mode === 'hold';
      return `<div class="bitem" data-i="${i}">${exFig(e, DISC(e.disc[0]).color)}<div class="bmain"><b><span class="amn">${i + 1}</span> ${esc(e.name)}</b>
        <div class="bfields"><label>${hold ? 'Segundos' : 'Reps por ronda'}<input data-f="reps" inputmode="numeric" value="${esc(String(it.reps).replace(/s$/, ''))}"></label></div></div>
        <div class="bact"><button class="hbtn sm" data-mv="-1" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button class="hbtn sm" data-mv="1" aria-label="Bajar" ${i === draft.items.length - 1 ? 'disabled' : ''}>↓</button><button class="hbtn sm" data-rm aria-label="Quitar">✕</button></div></div>`; }).join('')
      : '<div class="emptyc">Tu AMRAP está vacío. Pulsa «Añadir ejercicios» y elige los que quieras.</div>';
    $('bSave').disabled = $('bStart').disabled = !draft.items.length; $('bDelete').hidden = !customs().some(c => c.id === draft.id); return; }
  const nSets = draft.items.reduce((a, it) => a + (+it.sets || 0), 0);
  $('bMeta').textContent = draft.items.length ? `${draft.items.length} ${draft.items.length === 1 ? 'ejercicio' : 'ejercicios'} · ${nSets} series · unos ${sessionMinutes({ items: draft.items.map(it => ({ sets: +it.sets || 0, rest: +it.rest || 60 })) })} min` : 'Añade ejercicios para empezar';
  $('bList').innerHTML = draft.items.length ? draft.items.map((it, i) => { const e = EX(it.ex), hold = e.mode === 'hold';
    return `<div class="bitem" data-i="${i}">${exFig(e, DISC(e.disc[0]).color)}<div class="bmain"><b>${esc(e.name)}</b>
      <div class="bfields"><label>Series<input data-f="sets" inputmode="numeric" value="${esc(it.sets)}"></label><label>${hold ? 'Segundos' : 'Reps'}<input data-f="reps" value="${esc(String(it.reps).replace(/s$/, ''))}"></label>
      <label>Descanso<select data-f="rest">${REST_OPTS.map(v => `<option value="${v}" ${+it.rest === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></label>${hold ? '' : `<label>Pausa reps<select data-f="repRest">${REPREST_OPTS.map(v => `<option value="${v}" ${(+it.repRest || 0) === v ? 'selected' : ''}>${v ? v + ' s' : 'No'}</option>`).join('')}</select></label>`}</div></div>
      <div class="bact"><button class="hbtn sm" data-mv="-1" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button class="hbtn sm" data-mv="1" aria-label="Bajar" ${i === draft.items.length - 1 ? 'disabled' : ''}>↓</button><button class="hbtn sm" data-rm aria-label="Quitar">✕</button></div></div>`; }).join('')
    : '<div class="emptyc">Tu entreno está vacío. Pulsa «Añadir ejercicios» y elige de la biblioteca.</div>';
  $('bSave').disabled = $('bStart').disabled = !draft.items.length;
  $('bDelete').hidden = !customs().some(c => c.id === draft.id);
}
$('bName').addEventListener('input', e => { draft.name = e.target.value; });
$('bList').addEventListener('change', e => {
  const f = e.target.closest('[data-f]'); if (!f) return; const i = +f.closest('.bitem').dataset.i, it = draft.items[i], e2 = EX(it.ex);
  if (f.dataset.f === 'reps' && draft.type === 'amrap' && e2.mode !== 'hold') it.reps = String(Math.max(1, parseInt(f.value) || 10));
  else if (f.dataset.f === 'reps') it.reps = e2.mode === 'hold' ? (parseInt(f.value) || e2.target) + 's' : f.value.replace(/[^\d-]/g, '') || '8';
  else if (f.dataset.f === 'repRest' || f.dataset.f === 'rest') it[f.dataset.f] = Math.max(0, parseInt(f.value) || 0);
  else it[f.dataset.f] = Math.max(1, parseInt(f.value) || 1);
  renderBuilder();
});
$('bList').addEventListener('click', e => {
  const b = e.target.closest('[data-mv],[data-rm]'); if (!b) return; const i = +b.closest('.bitem').dataset.i;
  if (b.dataset.rm != null) draft.items.splice(i, 1); else { const j = i + +b.dataset.mv; [draft.items[i], draft.items[j]] = [draft.items[j], draft.items[i]]; }
  renderBuilder();
});
$('bAdd').onclick = () => openPicker('builder');
$('bType').addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (!b) return; if (b.dataset.type === 'amrap') { draft.type = 'amrap'; draft.min = draft.min || 12; draft.items.forEach(it => { if (!/s$/.test(it.reps)) it.reps = String(repRange(it.reps)[1] || 10); }); } else delete draft.type; renderBuilder(); });
$('bMin').addEventListener('change', e => { draft.min = +e.target.value; renderBuilder(); });
function saveDraft() { if (!draft.name.trim()) draft.name = draft.type === 'amrap' ? `AMRAP ${draft.min} min` : 'Mi entreno ' + (customs().length + 1); const all = customs().filter(c => c.id !== draft.id); all.unshift(draft); store.set('custom', all); }
$('bSave').onclick = () => { saveDraft(); go('programs'); };
$('bStart').onclick = () => { saveDraft(); startCustom(draft); };
$('bDelete').onclick = () => { if (!$('bDelete').dataset.sure) { $('bDelete').dataset.sure = 1; $('bDelete').textContent = 'Pulsa otra vez para borrar'; setTimeout(() => { delete $('bDelete').dataset.sure; $('bDelete').textContent = 'Borrar'; }, 3000); return; } store.set('custom', customs().filter(c => c.id !== draft.id)); go('programs'); };

/* ---------- Primera vez ---------- */
let obEdit = false;
function openOnboarding(edit = false) {
  obEdit = edit === true; const prof = store.get('profile', null), f = $('obForm');
  $('obEye').textContent = obEdit ? 'Mi perfil' : 'Configura tu plan · 30 segundos';
  $('obTitle').textContent = obEdit ? 'Tus datos' : '¿Qué quieres conseguir?';
  $('obLead').textContent = obEdit ? 'Cambia lo que quieras. Tu historial, récords y logros se mantienen.' : 'Con esto elegimos tu programa y lo que toca cada día. Puedes cambiarlo cuando quieras desde el icono de perfil, arriba a la derecha.';
  $('obOk').textContent = obEdit ? 'Guardar cambios' : 'Ver mi plan'; $('obSkip').textContent = obEdit ? 'Cancelar' : 'Ahora no'; $('obNote').hidden = true;
  if (prof) { for (const k of ['sex', 'goal', 'level', 'equip', 'days']) { const r = f.querySelector(`input[name="${k}"][value="${prof[k]}"]`); if (r) r.checked = true; } f.querySelector('[name="bw"]').value = prof.bw || ''; f.querySelector('[name="h"]').value = prof.h || ''; f.querySelector('[name="age"]').value = prof.age || ''; }
  $('obCalSt').textContent = prof?.torsoCm ? `Calibrado el ${new Date(prof.calAt + 'T12:00').toLocaleDateString('es-ES')}: torso de ${kgf(prof.torsoCm)} cm.` : '';
  $('obReset').hidden = !obEdit; $('obResetBtn').textContent = 'Borrar datos y empezar de cero'; $('obResetBtn').dataset.armed = '';
  $('onboard').showModal();
}
$('obResetBtn').onclick = () => {
  const b = $('obResetBtn');
  if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Pulsa otra vez para borrarlo todo'; setTimeout(() => { if (b.dataset.armed) { b.dataset.armed = ''; b.textContent = 'Borrar datos y empezar de cero'; } }, 5000); return; }
  Object.keys(localStorage).filter(k => k.startsWith('pt.')).forEach(k => localStorage.removeItem(k));
  location.reload();
};
$('profBtn').onclick = () => openOnboarding(true);
// Medidas corporales y escala real de la cámara
function bodyFields(f) { const n = k => parseFloat(String(f.get(k) || '').replace(',', '.')), h = n('h'), age = n('age'); return { h: h >= 120 && h <= 230 ? Math.round(h) : undefined, age: age >= 12 && age <= 99 ? Math.round(age) : undefined }; }
function applyBody() { const p = store.get('profile', null) || {}; setBodyScale(p.torsoCm || (p.h ? p.h * 0.288 : 52)); }
applyBody();
const kcalOf = (min, amrap) => { const p = store.get('profile', null) || {}; if (!p.bw) return null; const met = amrap ? 8 : 5, f = p.sex === 'f' ? .92 : 1, a = p.age ? Math.max(.85, 1 - Math.max(0, p.age - 30) * .004) : 1; return Math.round(met * p.bw * (min / 60) * f * a); };
let calS = null;
function openCalib() { const p = store.get('profile', null) || {}; $('calRes').innerHTML = ''; $('calGo').disabled = false; $('calGo').textContent = 'Empezar';
  $('calSt').textContent = p.h ? 'Pulsa «Empezar» cuando estés listo' : 'Primero pon tu altura en el perfil: la calibración la necesita.'; $('calGo').hidden = !p.h;
  $('calib').classList.toggle('x', false); $('calib').showModal(); }
$('prCal').onclick = openCalib;
$('obCal').onclick = () => { const f = new FormData($('obForm')), b = bodyFields(f), p = store.get('profile', null) || {}; if (b.h) { p.h = b.h; store.set('profile', p); } openCalib(); };
function calStop() { if (calS?.st) calS.st.getTracks().forEach(t => t.stop()); calS = null; $('calGo').disabled = false; $('calCd').hidden = true; }
$('calClose').onclick = () => $('calib').close();
$('calib').addEventListener('close', () => { calStop(); if ($('onboard').open) { const p = store.get('profile', null); $('obCalSt').textContent = p?.torsoCm ? `Calibrado: torso de ${kgf(p.torsoCm)} cm.` : ''; } });
$('calGo').onclick = async () => {
  $('calGo').disabled = true; $('calRes').innerHTML = ''; $('calSt').textContent = 'Abriendo la cámara…';
  try {
    await loadModel(); const facing = store.get('facing', 'user');
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    calS = { st, samples: [] }; const v = $('calVid'); v.srcObject = st; await v.play(); $('calib').querySelector('.calv').classList.toggle('mir', facing === 'user'); requestAnimationFrame(calLoop);
  } catch (e) { $('calSt').textContent = 'No se ha podido abrir la cámara. Revisa los permisos.'; $('calGo').disabled = false; }
};
const CAL_NEED = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30];
function calSample(P, W, H) {
  if (!P || !CAL_NEED.every(i => (P[i].visibility ?? 1) > .6)) return null;
  const q = i => [P[i].x * W, P[i].y * H], d = (a, b) => Math.hypot(q(a)[0] - q(b)[0], q(a)[1] - q(b)[1]);
  const heel = (q(29)[1] + q(30)[1]) / 2, st = (heel - q(0)[1]) / 0.885; // nariz ≈ 92 % y talón ≈ 3 % de la estatura
  if (st < H * .4) return null; // demasiado lejos o recortado
  return { st, torso: (d(11, 23) + d(12, 24)) / 2, arm: (d(11, 13) + d(12, 14)) / 2, fore: (d(13, 15) + d(14, 16)) / 2, thigh: (d(23, 25) + d(24, 26)) / 2, shin: (d(25, 27) + d(26, 28)) / 2, shw: d(11, 12), hipw: d(23, 24) };
}
function calLoop() {
  if (!calS) return; const v = $('calVid'), cv = $('calCv');
  if (v.readyState >= 2 && v.currentTime !== calS.vt) {
    calS.vt = v.currentTime; const ts = Math.max(lastTs + 1, performance.now()); lastTs = ts; let r = null;
    try { r = landmarker.detectForVideo(v, ts); } catch (e) { }
    r?.segmentationMasks?.forEach(k => k.close());
    const P = r?.landmarks?.[0], W = v.videoWidth, H = v.videoHeight; cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
    const smp = calSample(P, W, H);
    if (P) { g.strokeStyle = smp ? '#22e3ff' : '#ffb020'; g.lineWidth = Math.max(2, W / 300); for (const [a, b] of [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]]) { g.beginPath(); g.moveTo(P[a].x * W, P[a].y * H); g.lineTo(P[b].x * W, P[b].y * H); g.stroke(); } }
    // cuenta atrás de 5 s con la persona entera y quieta; si se mueve o sale del encuadre, vuelve a empezar
    const now = performance.now(), still = smp && calS.lastSt && Math.abs(smp.st - calS.lastSt) / calS.lastSt < .035;
    if (smp) calS.lastSt = calS.lastSt ? calS.lastSt * .7 + smp.st * .3 : smp.st;
    if (!still) { if (calS.samples.length || calS.t0) { calS.samples = []; calS.t0 = null; } }
    else if (!calS.t0) calS.t0 = now;
    const left = calS.t0 ? 5 - (now - calS.t0) / 1000 : null, cd = $('calCd');
    if (left != null && left > 0) { const s_ = Math.ceil(left); cd.hidden = false; if (cd.textContent !== String(s_)) { cd.textContent = s_; navigator.vibrate?.(40); } }
    else cd.hidden = true;
    if (left != null && left <= 0) calS.samples.push(smp);
    const n = calS.samples.length;
    $('calSt').textContent = !smp ? 'Ponte de frente y que se te vea entero, de la cabeza a los pies' : !still ? 'Quédate quieto…' : left > 0 ? 'No te muevas, empiezo a medir en…' : `Midiendo… ${Math.min(100, Math.round(n / 45 * 100))} %`;
    if (n >= 45) { cd.hidden = true; navigator.vibrate?.([60, 60, 60]); return calDone(); }
  }
  requestAnimationFrame(calLoop);
}
function calDone() {
  const p = store.get('profile', null) || {}, med = k => { const a = calS.samples.map(s => s[k]).sort((x, y) => x - y); return a[a.length >> 1]; }, k = p.h / med('st');
  const r1 = v => Math.round(v * k * 10) / 10, B = { torso: r1(med('torso')), arm: r1(med('arm')), fore: r1(med('fore')), thigh: r1(med('thigh')), shin: r1(med('shin')), shw: r1(med('shw')), hipw: r1(med('hipw')) };
  calStop();
  if (!(B.torso > 30 && B.torso < 80)) { $('calSt').textContent = 'La medida ha salido rara. Aléjate un poco más y repite.'; $('calGo').textContent = 'Repetir'; return; }
  p.torsoCm = B.torso; p.body = B; p.calAt = isoDay(); store.set('profile', p); applyBody();
  const fem = B.thigh / B.torso, arms = (B.arm + B.fore) / B.torso;
  const notes = [fem > .92 ? 'Fémur largo respecto al tronco: en sentadilla es normal inclinar algo más el tronco. La app lo tiene en cuenta.' : fem < .78 ? 'Fémur corto respecto al tronco: te resultará fácil bajar en sentadilla con el tronco vertical.' : 'Proporción fémur-tronco media.',
    arms > 1.15 ? 'Brazos largos: el peso muerto te favorece y el press de banca tiene más recorrido.' : arms < .98 ? 'Brazos cortos: el press de banca te favorece por el recorrido corto.' : ''].filter(Boolean);
  $('calSt').textContent = 'Calibración guardada';
  $('calRes').innerHTML = `<div class="calres">${[['Torso', B.torso], ['Brazo', B.arm], ['Antebrazo', B.fore], ['Muslo', B.thigh], ['Pierna', B.shin], ['Hombros', B.shw]].map(([l, v]) => `<div><small>${l}</small><b>${kgf(v)} cm</b></div>`).join('')}</div>
    <p class="note" style="margin:10px 0 0">${notes.map(esc).join(' ')} Desde ahora la cámara usa tu torso de ${kgf(B.torso)} cm para medir en centímetros reales.</p>`;
  $('calGo').textContent = 'Repetir';
}
$('prEdit').onclick = () => openOnboarding(true);
$('obForm').addEventListener('change', () => { if (!obEdit) return; const act = store.get('active', null), g = $('obForm').querySelector('[name="goal"]:checked')?.value, p = act && PROGRAMS.find(x => x.id === act.id);
  $('obNote').hidden = !(p && g && p.disc !== g); $('obNote').textContent = 'Tu programa actual es de otra disciplina. Al guardar te enseño los programas recomendados para tu nuevo objetivo.'; });
$('onboard').addEventListener('close', () => {
  if ($('onboard').returnValue !== 'ok') { store.set('obSeen', true); if (view === 'home') renderHome(); return; }
  if (obEdit) { const f = new FormData($('obForm')), old = store.get('profile', {}) || {}, bw = parseFloat(String(f.get('bw') || '').replace(',', '.'));
    const prof = { ...old, sex: f.get('sex') === 'f' ? 'f' : 'm', goal: f.get('goal'), level: f.get('level'), equip: f.get('equip'), days: +f.get('days') || 3, bw: bw > 25 && bw < 300 ? bw : undefined, ...bodyFields(f) };
    store.set('profile', prof); applyBody(); store.set('obSeen', true); const act = store.get('active', null), p = act && PROGRAMS.find(x => x.id === act.id);
    if (p && p.disc !== prof.goal) { pFilter = 'all'; go('programs'); } else go(view); return; }
  const f = new FormData($('obForm'));
  const bw = parseFloat(String(f.get('bw') || '').replace(',', '.'));
  const prof = { ...(store.get('profile', null) || {}), sex: f.get('sex') === 'f' ? 'f' : 'm', goal: f.get('goal'), level: f.get('level'), equip: f.get('equip'), days: +f.get('days') || 3, bw: bw > 25 && bw < 300 ? bw : undefined, ...bodyFields(f) };
  store.set('profile', prof); applyBody(); store.set('obSeen', true);
  const rec = recommendPrograms(prof)[0];
  if (rec && !store.get('active', null)) { store.set('active', { id: rec.id, done: 0, start: isoDay() }); go('program', rec.id); } else go('home');
});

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
  const opts = d => ({ baseOptions: { modelAssetBuffer: buf, delegate: d }, runningMode: 'VIDEO', numPoses: 1, outputSegmentationMasks: false, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  try { landmarker = await PoseLandmarker.createFromOptions(files, opts('GPU')); }
  catch { landmarker = await PoseLandmarker.createFromOptions(files, opts('CPU')); }
  $('loader').hidden = true;
  return landmarker;
}

/* ---------- Sesión ---------- */
const CONN = [[11, 12, 0], [11, 23, 0], [12, 24, 0], [23, 24, 0], [11, 13, 1], [13, 15, 1], [12, 14, 1], [14, 16, 1], [23, 25, 1], [25, 27, 1], [24, 26, 1], [26, 28, 1], [27, 31, 1], [28, 32, 1]];
const S = { ctx: null, ex: null, stream: null, facing: store.get('facing', 'user'), mode: null, running: false, smooth: null, eng: null, reps: [], hist: [], trail: [], lastVT: -1, voice: store.get('voice', true), lostSince: 0, frames: 0, posed: 0, prevPt: null, v: 0, lastCue: null };
const vid = $('vid'), out = $('out'), ctx = out.getContext('2d');

/* ---------- Colocación de la cámara: guía paso a paso y comprobación en directo ---------- */
const LYING = new Set(['hollow', 'bench', 'frenchpress', 'pushup', 'plank', 'invrow', 'bridge', 'legcurl', 'planche', 'legpress', 'frontlever', 'pike']);
function camPlan(ex) {
  const full = ex.mode === 'hold' || ex.need.some(k => /^(an|kn)/.test(k)) || ['halterofilia'].some(d => ex.disc.includes(d));
  const lat = ex.view === 'lateral', lying = LYING.has(ex.fig);
  const dist = ex.disc.includes('halterofilia') && lat ? '3–4 m' : !full ? '1,5–2 m' : lat ? '2,5–3 m' : '2–3 m';
  const knee = ex.fig === 'adduct' || ex.fig === 'abduct' || /altura de las rodillas/.test(ex.camera);
  const ref = knee ? 'knee' : full || lying ? 'hip' : 'chest';
  const h = lying && !/banco|máquina/.test(ex.camera) ? 'a ras de suelo (20–40 cm)' : ref === 'knee' ? 'a la altura de las rodillas (~50 cm)' : ref === 'hip' ? 'a la altura de la cadera (~1 m)' : 'a la altura del pecho (~1,3 m)';
  return { full, lat, lying, dist, horiz: lat || lying, ref, h, floor: /suelo/.test(h) };
}
// punto del cuerpo que tiene que quedar a media altura del plano si el móvil está a la altura correcta y recto
function refPoint(P, ref) {
  const m = (a, b) => ({ x: (P[a].x + P[b].x) / 2, y: (P[a].y + P[b].y) / 2, v: Math.min(P[a].v, P[b].v) });
  if (ref === 'knee') return m(25, 26);
  const hp = m(23, 24); if (ref === 'hip') return hp;
  const sh = m(11, 12); return { x: (sh.x + hp.x) / 2, y: sh.y + (hp.y - sh.y) * .35, v: Math.min(sh.v, hp.v) };
}
// inclinación del móvil (sensor de orientación): 0 = recto, en vertical u horizontal
const TILT = { v: null };
function tiltOf(e) { if (e.beta == null) return null; const land = Math.abs(e.gamma) > 45 && Math.abs(e.beta) < 45 || Math.abs(e.beta) > 135; return land ? Math.abs(90 - Math.abs(e.gamma)) : Math.abs(90 - Math.abs(e.beta)); }
addEventListener('deviceorientation', e => { const v = tiltOf(e); if (v != null) TILT.v = TILT.v == null ? v : TILT.v + (v - TILT.v) * .2; TILT.t = performance.now(); });
async function askTilt() { try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch { } }
function planSVG(pl) {
  // vista desde arriba: móvil a la izquierda, persona a la derecha
  const person = pl.lat
    ? '<line x1="138" y1="60" x2="172" y2="60" stroke="#ff3d7f" stroke-width="5" stroke-linecap="round"/><circle cx="155" cy="60" r="8" fill="#22e3ff"/><path d="M155 52l0-10" stroke="#c6f432" stroke-width="2.5" stroke-linecap="round"/><text x="155" y="96" fill="#8e9bbd" font-size="10" text-anchor="middle" font-family="Inter">de perfil</text>'
    : '<line x1="155" y1="43" x2="155" y2="77" stroke="#ff3d7f" stroke-width="5" stroke-linecap="round"/><circle cx="155" cy="60" r="8" fill="#22e3ff"/><path d="M147 60h-10" stroke="#c6f432" stroke-width="2.5" stroke-linecap="round"/><text x="155" y="96" fill="#8e9bbd" font-size="10" text-anchor="middle" font-family="Inter">de frente</text>';
  return `<svg class="plan" viewBox="0 0 200 120" role="img" aria-label="Esquema visto desde arriba: móvil a ${pl.dist}, persona ${pl.lat ? 'de perfil' : 'de frente'}">
    <path d="M30 60L190 18V102Z" fill="rgba(34,227,255,.08)" stroke="rgba(34,227,255,.35)" stroke-dasharray="3 3"/>
    <rect x="${pl.horiz ? 18 : 22}" y="${pl.horiz ? 52 : 48}" width="${pl.horiz ? 14 : 8}" height="${pl.horiz ? 16 : 24}" rx="2" fill="#111829" stroke="#22e3ff" stroke-width="1.5"/>
    <path d="M40 30H140" stroke="#58668c" stroke-width="1"/><path d="M40 26v8M140 26v8" stroke="#58668c"/>
    <text x="90" y="24" fill="#eef3ff" font-size="13" font-weight="700" text-anchor="middle" font-family="Barlow Condensed">${pl.dist}</text>
    ${person}<text x="25" y="${pl.horiz ? 84 : 86}" fill="#8e9bbd" font-size="10" text-anchor="middle" font-family="Inter">móvil</text></svg>`;
}
function sideSVG(pl) {
  // vista lateral: móvil en el trípode a la altura del punto de referencia, línea recta hasta el cuerpo
  const gy = 108, yRef = pl.floor ? 98 : { knee: 88, hip: 70, chest: 52 }[pl.ref], lying = pl.lying && pl.floor;
  const body = lying ? `<g stroke="#ff3d7f" stroke-width="5" stroke-linecap="round"><path d="M120 98H185"/></g><circle cx="190" cy="96" r="6" fill="#22e3ff"/>`
    : `<g stroke="#ff3d7f" stroke-width="5" stroke-linecap="round" fill="none"><path d="M160 36V70M160 70L154 106M160 70L166 106M160 42L150 64M160 42L170 64"/></g><circle cx="160" cy="26" r="8" fill="#22e3ff"/>`;
  return `<svg class="plan" viewBox="0 0 200 120" role="img" aria-label="Esquema de lado: móvil recto ${esc(pl.h)}">
    <path d="M10 ${gy}H195" stroke="#58668c"/>
    <path d="M30 ${gy}V${yRef + 8}M22 ${gy}L30 ${yRef + 14}L38 ${gy}" stroke="#8e9bbd" stroke-width="1.5" fill="none"/>
    <rect x="25" y="${yRef - 9}" width="10" height="18" rx="2" fill="#111829" stroke="#22e3ff" stroke-width="1.5"/>
    <path d="M37 ${yRef}H${lying ? 118 : 150}" stroke="#c6ff3d" stroke-width="2" stroke-dasharray="4 3"/>
    ${body}
    <text x="${lying ? 80 : 92}" y="${yRef - 6}" fill="#c6ff3d" font-size="11" font-weight="700" text-anchor="middle" font-family="Barlow Condensed">RECTO</text>
    <text x="100" y="12" fill="#eef3ff" font-size="11" font-weight="700" text-anchor="middle" font-family="Barlow Condensed">${esc(pl.h.toUpperCase())}</text></svg>`;
}
function setupGuide(ex) {
  const pl = camPlan(ex);
  const steps = [
    `<b>Apoya el móvil en algo fijo</b> (trípode, banco, una botella). Si se mueve, los ángulos y la velocidad salen mal.`,
    `<b>Ponlo en ${pl.horiz ? 'horizontal' : 'vertical'}</b>, a <b>${pl.dist}</b> de ti y <b>${pl.h}</b>, recto: sin apuntar hacia arriba ni hacia abajo. ${ex.camera}`,
    pl.lat ? `<b>Colócate de perfil, a 90° de la cámara</b>, con el lado que trabaja hacia ella. Si te giras, la app mide ángulos falsos.` : `<b>Colócate de frente y centrado</b>, mirando al móvil, con los dos brazos a la vista.`,
    pl.full ? `<b>Que se vea el cuerpo entero</b> durante todo el recorrido: deja margen por encima de la cabeza y por debajo de los pies${ex.disc.includes('halterofilia') ? ', y la barra con los discos' : ''}.` : `<b>Que se vean cabeza, brazos y cadera</b> en todo el recorrido, con margen arriba.`,
    `<b>Luz de frente o de lado</b>, nunca una ventana detrás. Ropa ajustada y nadie más en el plano.`,
    ...(ex.spine ? [`<b>Quédate de pie, erguido y de perfil hasta el «Listo»</b>, con los brazos sueltos por delante: así la app aprende tu espalda neutra y mide el redondeo respecto a ella.`] : []),
    `Pulsa <b>Abrir cámara</b> y sigue las indicaciones en grande (ACÉRCATE, SUBE EL MÓVIL…) hasta el <b>«Listo»</b>: la app comprueba encuadre, distancia, altura, orientación y que el móvil esté recto antes de contar.`,
  ];
  return `<div class="gh"><h3>Coloca la cámara</h3><span>Vista ${esc(ex.view)}</span></div><div class="gw"><div class="plans2">${planSVG(pl)}${sideSVG(pl)}</div><ol class="steps">${steps.map(t => `<li><span>${t}</span></li>`).join('')}</ol></div>`;
}
function setupCheck(P, W, H, ex, keyVis, pre = false) {
  const pl = camPlan(ex), idx = pl.full ? [0, 11, 12, 23, 24, 25, 26, 27, 28] : [0, 11, 12, 13, 14, 15, 16, 23, 24];
  const vis = idx.filter(i => P[i].v > 0.5), xs = vis.map(i => P[i].x), ys = vis.map(i => P[i].y);
  const mx = W * 0.02, my = H * 0.02;
  const inFrame = vis.length >= (pl.lat ? 5 : 7) && Math.min(...xs) > mx && Math.max(...xs) < W - mx && Math.min(...ys) > my && Math.max(...ys) < H - my;
  const size = vis.length ? Math.max((Math.max(...ys) - Math.min(...ys)) / H, (Math.max(...xs) - Math.min(...xs)) / W) : 0;
  const mid2 = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const torso = Math.hypot(...Object.values(mid2(P[11], P[12])).map((v, i) => v - Object.values(mid2(P[23], P[24]))[i])) || 1;
  const shr = Math.hypot(P[11].x - P[12].x, P[11].y - P[12].y) / torso;
  const res = [
    ['frame', 'Cuerpo dentro del plano', inFrame, pl.full ? 'Aleja o baja el móvil: deben verse la cabeza y los pies' : 'Deben verse la cabeza, los brazos y la cadera'],
    ['dist', 'Distancia', size >= (pl.full ? 0.4 : 0.3) && size <= 0.96, size < (pl.full ? 0.4 : 0.3) ? 'Acércate: estás demasiado lejos' : 'Aléjate un poco de la cámara'],
    ['orient', pl.lat ? 'De perfil a la cámara' : 'De frente a la cámara', pl.lat ? shr < 0.5 : shr > 0.55, pl.lat ? 'Gírate de perfil: el lado que trabaja hacia la cámara' : 'Ponte de frente a la cámara'],
    ['vis', 'Articulaciones visibles', keyVis >= 0.5, 'No veo bien algunas articulaciones: mejora la luz o aparta lo que tape', 'Más luz'],
  ];
  res[0][4] = pl.full ? 'Que se te vea entero' : 'Que se vea la cadera'; res[1][4] = size < (pl.full ? 0.4 : 0.3) ? 'Acércate' : 'Aléjate'; res[2][4] = pl.lat ? 'Gírate de perfil' : 'Ponte de frente';
  if (pre && S.mode === 'live') {
    const tl = TILT.v != null && performance.now() - (TILT.t || 0) < 3000 ? TILT.v : null;
    if (tl != null) res.push(['level', 'Móvil recto, sin inclinar', tl < 12, `El móvil está inclinado ${Math.round(tl)}°: ponlo recto, sin apuntar hacia arriba ni hacia abajo`, 'Pon el móvil recto']);
    const rp = refPoint(P, pl.ref), part = { knee: 'las rodillas', hip: 'la cadera', chest: 'el pecho' }[pl.ref];
    if (rp.v > .5 && !pl.floor) { const fy = rp.y / H; res.push(['height', `Móvil a la altura de ${part}`, fy > .3 && fy < .7, fy >= .7 ? `Baja el móvil hasta la altura de ${part}` : `Sube el móvil hasta la altura de ${part}`, fy >= .7 ? 'Baja el móvil' : 'Sube el móvil']); S.refPt = { ...rp, ok: fy > .3 && fy < .7 }; } else S.refPt = null;
    if (!pl.lat && vis.length) { const cx = (Math.min(...xs) + Math.max(...xs)) / 2 / W; res.push(['center', 'Centrado en el plano', cx > .3 && cx < .7, 'Muévete hacia el centro del plano', 'Ponte en el centro']); }
  }
  return { res, ok: res.every(r => r[2]) };
}
function drawRefGuide(p, W, H, mirror) {
  const c = p.ok ? '#c6ff3d' : '#ffb020', x = mirror ? W - p.x : p.x, y0 = H * .5, u = Math.max(W, H) / 400;
  ctx.save(); ctx.lineWidth = 3 * u; ctx.strokeStyle = c; ctx.globalAlpha = .9; ctx.setLineDash([10 * u, 8 * u]);
  ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = .18; ctx.fillStyle = c; ctx.fillRect(0, H * .3, W, H * .4); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(x, p.y, 12 * u, 0, 7); ctx.lineWidth = 4 * u; ctx.stroke();
  if (!p.ok) { const d = Math.sign(y0 - p.y); ctx.beginPath(); ctx.moveTo(x, p.y + d * 18 * u); ctx.lineTo(x, y0 - d * 6 * u); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 9 * u, y0 - d * 16 * u); ctx.lineTo(x, y0 - d * 4 * u); ctx.lineTo(x + 9 * u, y0 - d * 16 * u); ctx.stroke(); }
  ctx.restore();
}
function showSetup(q) {
  const box = $('setupBox'); box.hidden = false; box.classList.toggle('ready', !!q?.ok);
  if (!q) { box.innerHTML = '<b>Comprobando colocación</b><div class="tip">No te veo: ponte delante de la cámara</div>'; return; }
  const fail = q.res.find(r => !r[2]);
  const late = S.setupT0 && performance.now() - S.setupT0 > 8000;
  box.innerHTML = `<b>${q.ok ? 'Listo: mantente así' : 'Comprobando colocación'}</b><ul>${q.res.map(r => `<li class="${r[2] ? 'ok' : ''}"><i></i>${r[1]}</li>`).join('')}</ul>${fail ? `<div class="tip">${fail[3]}</div>` : ''}${late && !q.ok ? '<button class="btn" data-force style="margin-top:10px;min-height:38px">Empezar igualmente</button>' : ''}`;
}
$('setupBox').addEventListener('click', e => { if (e.target.closest('[data-force]')) { S.ready = true; $('setupBox').hidden = true; document.body.classList.remove('setting'); showCue('Empezamos. Si la colocación falla, las cifras pueden no ser exactas', false, 3000); } });
// dice claramente cuándo la espalda no se ha medido, para que nadie lea «sin aviso» como «espalda bien»
function backNote(reps) {
  const ex = S.ex; if (ex?.backNA) return '<div class="warnbox"><b>Espalda sin medir:</b> con la barra en la nuca, los brazos y el disco la tapan. En este ejercicio se vigila la inclinación del tronco.</div>';
  if (!ex?.spine || !reps.length) return '';
  const no = reps.filter(r => { const c = r.checks?.find(c => c.id === 'backRound'); return c && !isFinite(c.v); }).length;
  if (no) return `<div class="warnbox"><b>Espalda sin medir en ${no} de ${reps.length} ${reps.length === 1 ? 'repetición' : 'repeticiones'}:</b> la tapaba un brazo o un disco, o no estabas de perfil del todo.</div>`;
  return S.back?.known ? '' : '<div class="warnbox"><b>Espalda aproximada:</b> aún no conozco tu espalda neutra. Antes de la próxima serie quédate de pie, erguido y de perfil hasta el «Listo».</div>';
}
function qualityWarn() {
  const q = S.q; if (!q || q.n < 10) return '';
  const pct = Math.round(q.ok / q.n * 100); if (pct >= 80) return '';
  const top = Object.entries(q.fails).sort((a, b) => b[1] - a[1])[0];
  return `<div class="warnbox"><b>Captura poco fiable:</b> la colocación fue correcta solo en el ${pct}% de los fotogramas. ${top ? esc(q.tips[top[0]]) + '.' : ''} Las cifras de esta serie pueden no ser exactas.</div>`;
}
const qualityLine = () => S.q && S.q.n >= 10 ? ` La colocación fue correcta en el <b>${Math.round(S.q.ok / S.q.n * 100)}%</b> de ellos.` : '';
function trackQuality(q) {
  S.q.n++; if (q.ok) S.q.ok++; else { const f = q.res.find(r => !r[2]); S.q.fails[f[0]] = (S.q.fails[f[0]] || 0) + 1; S.q.tips[f[0]] = f[3]; }
}
function openExercise(id, ctx = null) {
  const ex = EX(id); S.ex = ex; S.ctx = ctx; if (ctx) { if (rest) { clearTimeout(rest.t); rest = null; $('restBar').hidden = true; } closeRest(); } hideRepPause(); S.from = view === 'session' ? S.from : view;
  stopRest(); go('session');
  $('backLbl').textContent = ctx ? 'Volver al entreno' : { home: 'Inicio', program: 'Programa', day: 'Plan', library: 'Ejercicios' }[S.from] || 'Atrás';
  $('ctxNote').textContent = ctx ? `Serie ${ctx.j + 1} · objetivo ${ctx.reps}${/s$/.test(ctx.reps) ? '' : ' reps'}` : '';
  $('exName').textContent = ex.name;
  $('camHint').innerHTML = setupGuide(ex);
  $('tips').innerHTML = ex.tips.map(t => `<li>${esc(t)}</li>`).join('');
  $('session').classList.toggle('nocam', !!ex.nocam);
  renderDemo(ex); renderMyKg(ex); renderExSets(id);
  const w = ctx?.kg ?? store.get('w.' + id, null);
  $('weight').value = w ?? ''; $('weight').closest('label').hidden = !ex.loaded || ex.mode === 'hold';
  const hold = ex.mode === 'hold';
  $('rmin').closest('label').firstChild.textContent = hold ? 'Objetivo (s)' : 'Reps mínimas';
  $('rmax').closest('label').hidden = hold;
  if (hold) $('rmin').value = ctx ? parseInt(ctx.reps) || ex.target : ex.target;
  else if (ctx) { const [lo, hi] = repRange(ctx.reps); $('rmin').value = lo; $('rmax').value = hi; }
  $('emptyStage').hidden = false; out.style.display = 'none';
  resetSet(); scrollTo(0, 0);
}
function resetSet() {
  const ex = S.ex; S.blk = { i: 0, base: 0, part: 0, t0: Date.now(), done: false }; clearTimeout(S.blkT); hideRepPause(); setTimeout(updBlkHud, 0);
  S.eng = ex.mode === 'hold' ? new HoldEngine(ex) : new RepEngine(ex);
  S.ready = S.mode !== 'live'; S.setupT0 = performance.now(); S.okRun = 0; S.cd = null; S.liveT0 = Date.now(); S.autoEnding = false; S.lastRepT = 0; S.hfLost = 0; S.hfAuto = false; S.badSince = 0; S.q = { n: 0, ok: 0, fails: {}, tips: {} }; S.uiTick = 0; $('setupBox').hidden = true; S.reps = []; S.hist = []; S.trail = []; S.frames = 0; S.posed = 0; S.prevPt = null; S.v = 0; S.lastCue = null;
  $('exMeta').textContent = ex.nocam ? `${ex.group} · ${ex.equip} · ${ex.level} · ${ex.muscles}` : `vista ${ex.view} · ${ex.group.toLowerCase()} · sin reps aún`;
  $('lastScore').textContent = '–'; $('lastScore').style.color = '';
  $('tabs').innerHTML = ex.phases.map(p => `<span>${esc(p)}</span>`).join('');
  $('reps').innerHTML = [1, 2, 3].map(i => `<div class="rep"><small>rep ${i}</small><div class="num" style="color:var(--dim)">–</div><div class="bars">${ex.checks.map(() => '<i></i>').join('')}</div></div>`).join('');
  $('numsTitle').textContent = 'Cifras de la rep';
  renderNums(null);
  $('checksTitle').textContent = 'Comprobaciones';
  $('checks').innerHTML = ex.checks.map(c => `<li class="wait"><i></i><span>${esc(c.label)}</span><span>esperando</span></li>`).join('');
  $('metrics').innerHTML = ex.show.map(([k, l], i) => `<li><span class="badge" style="${i === 0 ? 'background:var(--vio);color:#fff' : ''}">${i + 1}</span><span>${esc(l)}</span><span class="num" data-k="${k}">–</span></li>`).join('');
  $('banner').hidden = true; $('spd').textContent = ex.mode === 'hold' ? '0.0' : '0.00'; $('spdState').textContent = ex.mode === 'hold' ? 'fuera de posición' : 'quieto';
  $('spdU').textContent = ex.mode === 'hold' ? 's' : 'm/s'; $('spdLbl').textContent = ex.mode === 'hold' ? `en posición · objetivo ${ex.target} s` : 'velocidad ahora';
  $('endBtn').disabled = !S.running;
  setPhase(0); drawGraph();
}
function renderNums(r) {
  const first = S.reps[0];
  if (S.ex.mode === 'hold') {
    const best = S.reps.length ? Math.max(...S.reps.map(x => x.hold)) : null;
    $('nums').innerHTML = [['Tiempo de este intento', r ? r.hold.toFixed(1) + ' s' : '…'], ['Mejor intento', best != null ? best.toFixed(1) + ' s' : '…'], ['Objetivo', S.ex.target + ' s'], ['Intentos', String(S.reps.length)]]
      .map(([l, v]) => `<div><small>${l}</small><span class="num">${v}</span></div>`).join('');
    return;
  }
  const cells = [
    ['Tiempo de subida', r ? r.con.toFixed(1) + ' s' : '…'], ['Tiempo de bajada', r ? r.ecc.toFixed(1) + ' s' : '…'],
    ['Velocidad pico', r ? r.vpk.toFixed(2) + ' m/s' : '…'], ['Velocidad media subida', r ? r.vavg.toFixed(2) + ' m/s' : '…'],
    ['Pausa en el punto final', r ? r.hold.toFixed(1) + ' s' : '…'], ['Pico frente a la rep 1', r && first && first !== r && first.vpk > 0.05 ? ((r.vpk / first.vpk - 1) * 100 > 0 ? '+' : '') + Math.round((r.vpk / first.vpk - 1) * 100) + '%' : '…'],
  ];
  $('nums').innerHTML = cells.map(([l, v]) => `<div><small>${l}</small><span class="num">${v}</span></div>`).join('');
}
// Franja de arriba en la vista de lejos: rosa cuando la rep no cuenta o la postura es peligrosa
let bandT = 0;
function band(kind, ms = 2600) { const c = document.body.classList; c.toggle('repbad', kind === 'bad'); clearTimeout(bandT); if (kind === 'bad') bandT = setTimeout(() => c.remove('repbad'), ms); }
// Encuadre automático (vista de lejos): mueve y amplía la imagen para que tu cuerpo quede entero entre la franja de arriba y el panel de abajo
function fitBody(P, W, H, mirror) {
  const on = S.ready && document.body.classList.contains('far') && !document.body.classList.contains('info'), o = out.style;
  if (!on) { if (S.fit) { S.fit = null; o.width = o.height = o.transform = o.position = o.left = o.top = o.maxHeight = ''; o.transformOrigin = ''; } return; }
  const now = performance.now();
  if (!S.zone || now - S.zoneT > 700) {
    const a = $('stage').getBoundingClientRect(), b = $('farBig').getBoundingClientRect(), c = $('hudPanel').getBoundingClientRect(), side = b.width < a.width * .6;
    S.zoneT = now; S.zone = side ? { x: b.right - a.left + 34, y: 10, w: c.left - b.right - 68, h: a.height - 20 } : { x: 36, y: b.bottom - a.top + 6, w: a.width - 72, h: c.top - b.bottom - 12 };
  }
  const Z = S.zone, v = P.filter(p => p && p.v > .4); if (v.length < 6 || Z.w < 60 || Z.h < 60) return;
  const xs = v.map(p => mirror ? W - p.x : p.x), ys = v.map(p => p.y), hgt = Math.max(...ys) - Math.min(...ys), wid = Math.max(...xs) - Math.min(...xs), pad = Math.max(hgt, wid) * .15;
  const n = [Math.min(...xs) - pad, Math.min(...ys) - pad * 1.2, Math.max(...xs) + pad, Math.max(...ys) + pad];
  // la caja crece rápido (para no cortar nada) y encoge despacio (para que la imagen no baile en cada rep)
  S.box = S.box ? S.box.map((q, i) => { const g = i < 2 ? n[i] < q : n[i] > q; return q + (n[i] - q) * (g ? .25 : .008); }) : n;
  const [x0, y0, x1, y1] = S.box, k0 = Math.min(Z.w / W, Z.h / H), k = Math.max(k0, Math.min(Z.w / (x1 - x0), Z.h / (y1 - y0), Math.max(k0, Math.max(Z.w / W, Z.h / H)) * 2.2)), tx = Z.x + Z.w / 2 - (x0 + x1) / 2 * k, ty = Z.y + Z.h / 2 - (y0 + y1) / 2 * k;
  S.fit = S.fit ? S.fit.map((q, i) => q + ([k, tx, ty][i] - q) * .2) : [k, tx, ty];
  if (o.position !== 'absolute') Object.assign(o, { position: 'absolute', left: '0', top: '0', maxHeight: 'none', transformOrigin: '0 0' });
  o.width = W + 'px'; o.height = H + 'px'; o.transform = `translate(${S.fit[1].toFixed(1)}px,${S.fit[2].toFixed(1)}px) scale(${S.fit[0].toFixed(4)})`;
}
function setPhase(i) { [...$('tabs').children].forEach((t, j) => t.classList.toggle('on', j === i)); if (S.ready !== false) { $('hudPhase').textContent = S.ex.phases[i] || ''; $('farPh').textContent = S.ex.phases[i] || ''; if (!$('farMsg').classList.contains('on')) $('farMsg').textContent = S.ex.phases[i] || ''; } }
function liveUI(on) {
  band(null); $('farLbl').textContent = ''; $('hudMenu').hidden = true; $('hudMore').setAttribute('aria-expanded', 'false'); S.box = S.zone = null; if (!on) fitBody([], 1, 1); $('farMsg').textContent = ''; $('farMsg').className = 'farmsg';
  document.body.classList.toggle('live', on); document.body.classList.toggle('far', on && S.far !== false); $('hudFar').setAttribute('aria-pressed', S.far !== false); $('hudHF').setAttribute('aria-pressed', store.get('handsFree', true)); if (on) { $('farReps').textContent = '0'; $('farScore').textContent = ''; $('farRing').style.borderColor = 'transparent'; $('farRomF').style.height = '0'; $('farSpdF').style.height = '0'; $('farSpdF').style.background = ''; $('farVn').textContent = ''; $('farVd').textContent = ''; $('farV').style.visibility = 'hidden'; for (const k of ['farRomP', 'farSpdP']) $(k).style.display = 'none'; S.romPk = 0; S.spdPk = 0; } document.body.classList.toggle('setting', on && !S.ready); if (!on) { document.body.classList.remove('info'); $('hudInfo').setAttribute('aria-pressed', 'false'); }
  if (on) { $('hudName').textContent = S.ex.name; $('hudReps').textContent = '0'; $('hudScore').textContent = '–'; $('hudScore').style.color = ''; $('hudRepsL').textContent = S.ex.mode === 'hold' ? 'intentos' : 'reps'; $('hudPhase').textContent = S.mode === 'live' ? 'Colocación' : 'Analizando'; $('hudFlip').hidden = S.mode !== 'live'; }
}
$('hudExit').onclick = () => { stopMedia(); liveUI(false); $('emptyStage').hidden = false; out.style.display = 'none'; };
$('hudEnd').onclick = () => endSet();
$('hudMore').onclick = () => { const h = !$('hudMenu').hidden; $('hudMenu').hidden = h; $('hudMore').setAttribute('aria-expanded', !h); S.zone = null; };
$('hudHF').onclick = () => { const v = !store.get('handsFree', true); store.set('handsFree', v); $('hudHF').setAttribute('aria-pressed', v); toast(v ? 'Manos libres: la serie empieza y termina sola' : 'Manos libres desactivado'); };
$('hudFlip').onclick = () => $('flipBtn').click();
$('hudVoice').onclick = () => $('voiceBtn').click();
$('hudInfo').onclick = () => { const on = !document.body.classList.contains('info'); document.body.classList.toggle('info', on); $('hudInfo').setAttribute('aria-pressed', on); if (on) drawGraph(); };
function stopMedia() {
  S.running = false; liveUI(false);
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  vid.pause(); vid.removeAttribute('src'); vid.srcObject = null;
}
function leaveSession() { stopMedia(); $('emptyStage').hidden = false; out.style.display = 'none'; if (S.ctx) go('workout'); else if (S.from === 'program' && lastProg) go('program', lastProg); else go(S.from && S.from !== 'workout' ? S.from : 'library'); }
$('back').onclick = leaveSession;

async function startCamera() {
  askTilt(); watchStart(); stopMedia();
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
  S.running = true; resetSet(); S.smooth = null; S.spine = null; S.back = { cal: [], buf: [], v: null, t: -9, neutral: null }; S.angV = {}; S.tagV = {}; S.lastVT = -1; $('endBtn').disabled = false; liveUI(true);
  if (S.mode === 'live') showSetup(null); else showCue('Analizando vídeo…', true, 3000);
  // la silueta (máscara) solo se calcula en los ejercicios que miden la espalda: en el resto ahorra trabajo al móvil
  const seg = !!S.ex?.spine;
  if (landmarker && landmarker.__seg !== seg && landmarker.setOptions) landmarker.setOptions({ outputSegmentationMasks: seg }).then(() => { landmarker.__seg = seg; }).catch(e => console.warn(e)).finally(() => requestAnimationFrame(loop));
  else requestAnimationFrame(loop);
}
$('camBtn').onclick = startCamera;
function setFacing(f) { S.facing = f; store.set('facing', f); $('camPick').querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', b.dataset.face === f)); }
setFacing(S.facing);
$('flipBtn').onclick = () => { setFacing(S.facing === 'user' ? 'environment' : 'user'); startCamera(); };
$('camPick').addEventListener('click', e => { const b = e.target.closest('[data-face]'); if (!b) return; setFacing(b.dataset.face); if (S.mode === 'live' && S.running) startCamera(); });
$('file').onchange = e => { const f = e.target.files[0]; if (f) startFile(f); e.target.value = ''; };
$('fileLbl').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
const setVoice = () => { $('voiceBtn').textContent = S.voice ? 'Voz activada' : 'Voz desactivada'; $('voiceBtn').setAttribute('aria-pressed', S.voice); $('hudVoice').setAttribute('aria-pressed', S.voice); $('hudVoice').setAttribute('aria-label', S.voice ? 'Voz activada' : 'Voz desactivada'); };
$('voiceBtn').onclick = () => { S.voice = !S.voice; store.set('voice', S.voice); setVoice(); }; setVoice();
$('endBtn').onclick = () => endSet();
$('weight').onchange = () => store.set('w.' + S.ex.id, +$('weight').value || null);
for (const [b, sg] of [['wMinus', -1], ['wPlus', 1]]) $(b).onclick = () => { const v = Math.max(0, Math.round(((+$('weight').value || 0) + sg * (S.ex?.step || 2.5)) * 100) / 100); $('weight').value = v; $('weight').onchange(); };

function loop() {
  if (!S.running) return;
  if (vid.readyState >= 2 && vid.currentTime !== S.lastVT) {
    S.lastVT = vid.currentTime;
    const ts = Math.max(lastTs + 1, performance.now()); lastTs = ts;
    let res = null;
    try { res = landmarker.detectForVideo(vid, ts); } catch (e) { console.warn(e); }
    const t = S.mode === 'file' ? vid.currentTime : performance.now() / 1000;
    // silueta para la curvatura de la espalda: solo se lee en los ejercicios que la usan
    let mask = null; const mk = res?.segmentationMasks?.[0];
    if (mk && S.ex?.spine) { try { mask = { w: mk.width, h: mk.height, d: mk.getAsFloat32Array() }; } catch (e) { } }
    res?.segmentationMasks?.forEach(k => k.close());
    frame(res && res.landmarks && res.landmarks[0], t, mask);
  }
  requestAnimationFrame(loop);
}

// Tu espalda neutra: la curva que tienes de pie y erguido mientras te colocas. Se guarda y se ajusta poco a poco;
// los límites evitan que quien se coloque encorvado haga pasar por buena una espalda redondeada.
function learnNeutral(B) {
  const old = store.get('backN', null), c = B.cal.sort((a, b) => a - b); B.neutral = old?.v ?? NEUTRAL; B.known = !!old;
  if (c.length < 8 || c[Math.floor(c.length * .8)] - c[Math.floor(c.length * .2)] > 2.5) return;
  const md = Math.max(-7, Math.min(-.5, c[c.length >> 1]));
  B.neutral = old ? old.v + Math.max(-1.5, Math.min(1.5, md - old.v)) : md; B.known = true;
  store.set('backN', { v: Math.round((old ? old.v + (B.neutral - old.v) * .4 : md) * 100) / 100, n: (old?.n || 0) + 1 });
}
function frame(raw, t, mask) {
  const W = out.width, H = out.height, mirror = S.mode === 'live' && S.facing === 'user';
  S.frames++;
  ctx.save(); if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.drawImage(vid, 0, 0, W, H);
  if (!raw) { ctx.restore(); if (!S.ready) { if (S.uiTick++ % 6 === 0) showSetup(null); S.okRun = 0; return; } lost(t); return; }
  S.posed++;
  const P = raw.map(p => ({ x: p.x * W, y: p.y * H, z: (p.z ?? 0) * W, v: p.visibility ?? 1 }));
  if (S.smooth) P.forEach((p, i) => { const o = S.smooth[i]; p.x = o.x + (p.x - o.x) * 0.55; p.y = o.y + (p.y - o.y) * 0.55; });
  S.smooth = P;
  const ex = S.ex, m = ex.metrics(P), parts = m.s || m.b;
  if (ex.spine) {
    const bc = backCurve(P, mask, W, H), B = S.back;
    if (bc && !S.ready && bc.tilt < 20) B.cal.push(bc.curv);
    if (S.ready && B.neutral == null) learnNeutral(B);
    // de pie y con la barra en las manos los brazos tapan la espalda: en bisagras y remos solo se mide inclinado, que es cuando carga
    if (bc && bc.tilt >= (ex.backTilt || 0)) {
      if (t - B.t > .6) { B.buf = []; B.v = null; }
      B.t = t; B.buf.push(bc.curv); if (B.buf.length > 5) B.buf.shift();
      const md = [...B.buf].sort((a, b) => a - b)[B.buf.length >> 1]; B.v = B.v == null ? md : B.v + (md - B.v) * .5; // mediana de 5: un fotograma malo no cuenta
      S.spine = backVsNeutral(bc, B.neutral ?? store.get('backN', null)?.v ?? NEUTRAL, B.v);
      if (B.buf.length >= 2) { m.backRound = S.spine.round; m.backArch = S.spine.arch; }
    } else S.spine = null;
  }
  const vis = Math.min(...ex.need.map(k => parts[k] ? parts[k].v : 1));
  const sig = ex.sig(m); farRom(sig);
  // aviso en directo, sin esperar al final de la rep: espalda redondeada (o lumbar muy arqueada) más de medio segundo
  if (S.ready && S.spine && S.running !== false) {
    const cR = ex.checks.find(c => c.id === 'backRound'), cA = ex.checks.find(c => c.id === 'backArch');
    const badR = cR && S.spine.round > (cR.g + cR.b) / 2, badA = cA && S.spine.arch > cA.b;
    if (badR || badA) { S.backBad ??= t; if (t - S.backBad > .5 && t > (S.backWarn || 0)) { S.backWarn = t + 3; farMsg(badR ? '¡Espalda recta!' : '¡No arquees!', 'bad', 2200, true); const r = $('farRing'); r.style.borderColor = COL.bad; r.style.color = COL.bad; r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); showCue(badR ? cR.cue : cA.cue, false, 2600); speak(badR ? 'Espalda recta' : 'No arquees la espalda'); } }
    else S.backBad = null;
  }
  // con cámara de frente: tronco inclinado (echarse atrás arqueando la zona lumbar) más de medio segundo
  const cL = S.ready && S.running !== false && isFinite(m.lean) && ex.checks.find(c => c.id === 'lean');
  if (cL && m.lean > cL.b) { S.leanBad ??= t; if (t - S.leanBad > .5 && t > (S.backWarn || 0)) { S.backWarn = t + 3; const bk = m.leanDir > 0; farMsg(bk ? '¡No te eches atrás!' : '¡Tronco recto!', 'bad', 2200, true); const r = $('farRing'); r.style.borderColor = COL.bad; r.style.color = COL.bad; r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); showCue(bk ? 'Te echas atrás: aprieta glúteo y abdomen' : 'No inclines el tronco hacia delante', false, 2600); speak(bk ? 'No te eches atrás' : 'Tronco recto'); } }
  else if (cL) S.leanBad = null;
  // velocidad vertical estimada del punto de referencia (m/s, positiva hacia arriba)
  const pt = parts[ex.spd];
  if (S.prevPt && t > S.prevPt.t) { const vy = -(pt.y - S.prevPt.y) * parts.K / 100 / (t - S.prevPt.t); S.v += (vy - S.v) * 0.35; }
  S.prevPt = { x: pt.x, y: pt.y, t };
  S.trail.push({ x: pt.x, y: pt.y }); if (S.trail.length > 90) S.trail.shift();
  drawTrail(); drawSkeleton(P); if (ex.spine && S.spine) drawSpine(S.spine); if (!S.angTags) drawMarkers(m, mirror, t);
  ctx.restore();
  drawAngleTags(P, ex, mirror); fitBody(P, W, H, mirror);
  const q = setupCheck(P, W, H, ex, vis, !S.ready);
  if (!S.ready && S.refPt) drawRefGuide(S.refPt, W, H, mirror);
  if (!S.ready) {
    S.okRun = q.ok ? S.okRun + 1 : 0;
    if (S.okRun >= 15 && HF() && !S.cd) { S.cd = { t0: t, n: 4 }; $('setupBox').hidden = true; speak('Listo. Colócate en la posición inicial'); }
    if (S.cd) { const k = 3 - Math.floor(t - S.cd.t0 - 1); if (k < S.cd.n && k >= 1) { S.cd.n = k; farMsg(String(k), 'good', 900, true); beep(880, 120); }
      if (t - S.cd.t0 >= 4) { S.cd = null; S.ready = true; $('hudPhase').textContent = S.ex.phases[0]; document.body.classList.remove('setting'); farMsg('¡Ya!', 'good', 1500, true); beep(1320, 300, .3); speak('Ya'); }
      return; }
    if (S.okRun >= 15) { S.ready = true; $('hudPhase').textContent = S.ex.phases[0]; $('setupBox').hidden = true; showCue('Listo: empieza cuando quieras', true, 2500); document.body.classList.remove('setting'); farMsg('¡Listo! Empieza', 'good', 2000, true); speak('Listo, empieza cuando quieras'); }
    else { if (S.uiTick++ % 4 === 0) { showSetup(q); const fl = q.res.find(r => !r[2]); if (fl) { farMsg(fl[4] || SHORT(fl[1]), 'mid', 1500); if (fl[1] !== S.lastFail || performance.now() - (S.lastFailT || 0) > 6000) { S.lastFail = fl[1]; S.lastFailT = performance.now(); speak(fl[3]); } } } return; }
  }
  trackQuality(q);
  if (!q.ok) { if (!S.badSince) S.badSince = t; else if (t - S.badSince > 1.5) { const fl = q.res.find(r => !r[2]); showCue(fl[3], false, 2600); farMsg(fl[4] || SHORT(fl[1]), 'mid'); speak(fl[3]); S.badSince = t + 2; } } else S.badSince = 0;
  if (vis < 0.45) { lost(t); return; }
  S.lostSince = 0;
  const ev = S.eng.push(t, m, sig, Math.abs(S.v));
  updateLive(m);
  S.hist.push({ t, p: S.eng.p, v: Math.abs(S.v) }); while (S.hist.length && t - S.hist[0].t > 12) S.hist.shift();
  setPhase(S.eng.phase());
  if (ev) onRep(ev);
  S.hfLost = 0; hfTick(t, S.eng.state === 'start' || S.eng.state === 'top');
  drawGraph();
}
// Manos libres: la serie termina sola cuando dejas de hacer reps (o sales del plano) y el informe pasa solo al descanso
const HF = () => S.mode === 'live' && store.get('handsFree', true);
function hfTick(t, still) {
  if (!HF() || !S.ready || S.autoEnding || S.running === false || !S.reps.length || S.ex.mode === 'hold' || S.ctx?.amrap) return;
  const idle = (performance.now() - S.lastRepT) / 1000, n = S.reps.length, rmin = +$('rmin').value || 8, rmax = Math.max(rmin, +$('rmax').value || 12);
  const lim = n >= rmax ? 3 : n >= rmin ? 6 : 12, gone = S.hfLost && t - S.hfLost > 4;
  if (gone || (still && idle > lim)) { S.autoEnding = true; S.hfAuto = true; farMsg('Serie terminada', 'good', 2500, true); beep(1320, 300, .3); speak(`Serie terminada. ${n} repeticiones`); setTimeout(() => { if (S.running !== false) { endSet(); hfReport(); } }, 1500); }
}
// tras el fin automático, el informe pasa solo al descanso en 6 s (tocar la pantalla lo para)
function hfReport() {
  if (!S.hfAuto || !$('report').open) return;
  const b = $('nextSet'), lbl = b.textContent; let k = 7; S.hfCancel = false; clearTimeout(S.hfT);
  const tick = () => { if (!$('report').open || S.hfCancel) { b.textContent = lbl; return; } if (--k <= 0) { b.textContent = lbl; b.click(); return; } b.textContent = `${lbl} · ${k}`; S.hfT = setTimeout(tick, 1000); };
  tick();
}
$('report').addEventListener('pointerdown', () => { S.hfCancel = true; });
function lost(t) {
  if (!S.hfLost) S.hfLost = t; hfTick(t, false);
  if (!S.lostSince) S.lostSince = t;
  if (t - S.lostSince > 1.2) { showCue('No te veo bien. ' + S.ex.camera, false, 2500); S.lostSince = t + 2; }
}
const U = () => Math.max(2, out.width / 260);
// puntos de la espalda: verde neutra, ámbar empieza a curvarse, rosa redondeada o arqueada de más
function drawSpine(sp) {
  const s = U(), pts = sp.pts.map((p, i) => p && { ...p, d: sp.dev[i] }).filter(Boolean);
  const col = d => d > 3.75 || d < -6.5 ? COL.bad : d > 3 || d < -5 ? '#ffb020' : COL.ok;
  ctx.lineWidth = s * 1.2; ctx.strokeStyle = 'rgba(34,227,255,.55)'; ctx.setLineDash([s * 2, s * 2]);
  ctx.beginPath(); sp.ref.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]); // línea discontinua: tu espalda neutra
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.strokeStyle = '#22e3ff'; ctx.lineWidth = s * 1.6; ctx.stroke();
  for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, s * 2.6, 0, 7); ctx.fillStyle = col(p.d); ctx.fill(); ctx.lineWidth = s; ctx.strokeStyle = '#0a0d14'; ctx.stroke(); }
}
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
// Ángulos sobre el cuerpo: arco en la articulación con su valor y velocidad angular (°/s); en ejercicios de frente, los dos lados y su diferencia
const NB = { kn: ['hip', 'an'], hip: ['sh', 'kn'], el: ['sh', 'wr'], sh: ['hip', 'el'], an: ['kn', 'ft'] };
const angAt = (p, a, c) => { const v1 = Math.atan2(a.y - p.y, a.x - p.x), v2 = Math.atan2(c.y - p.y, c.x - p.x); let d = Math.abs(v1 - v2) * 180 / Math.PI; return d > 180 ? 360 - d : d; };
function angVel(key, v, t) { const o = S.angV[key]; if (o && t > o.t) { const w = (v - o.v) / (t - o.t); S.angV[key] = { v, t, w: o.w + (w - o.w) * .3 }; } else S.angV[key] = { v, t, w: 0 }; return S.angV[key].w; }
function arcLabel(p, a, c, val, w, col, mirror, ref) {
  const s = U(), r = s * 15, t1 = Math.atan2(a.y - p.y, a.x - p.x), t2 = Math.atan2(c.y - p.y, c.x - p.x);
  let d = t2 - t1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  if (ref) { ctx.setLineDash([s * 2, s * 2]); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = s * .8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.setLineDash([]); }
  ctx.strokeStyle = col; ctx.lineWidth = s * 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, r, t1, t1 + d, d < 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(p.x, p.y, s * 2.4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = s; ctx.strokeStyle = col; ctx.stroke();
  // etiqueta en la bisectriz, por fuera del arco
  const bi = t1 + d / 2 + Math.PI, cl = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), lx = cl(p.x + Math.cos(bi) * r * 1.9, s * 16, out.width - s * 16), ly = cl(p.y + Math.sin(bi) * r * 1.9, s * 12, out.height - s * 12);
  ctx.save(); ctx.translate(lx, ly); if (mirror) ctx.scale(-1, 1);
  const big = `${Math.round(val)}°`, small = w != null && Math.abs(w) >= 5 ? `${w > 0 ? '+' : '−'}${Math.round(Math.abs(w))} °/s` : '';
  ctx.font = `800 ${Math.round(s * 11)}px "Barlow Condensed", sans-serif`; const bw = ctx.measureText(big).width;
  ctx.font = `600 ${Math.round(s * 6.5)}px "Barlow Condensed", sans-serif`; const sw = small ? ctx.measureText(small).width : 0;
  const W2 = Math.max(bw, sw) + s * 6, H2 = small ? s * 19 : s * 13;
  ctx.fillStyle = 'rgba(7,10,18,.82)'; ctx.beginPath(); ctx.roundRect(-W2 / 2, -H2 / 2, W2, H2, s * 3); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  ctx.font = `800 ${Math.round(s * 11)}px "Barlow Condensed", sans-serif`; ctx.fillText(big, 0, small ? -s * 3 : s * .5);
  if (small) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 ${Math.round(s * 6.5)}px "Barlow Condensed", sans-serif`; ctx.fillText(small, 0, s * 5.5); }
  ctx.restore();
}
function drawMarkers(m, mirror, t = 0) {
  const parts = m.s || m.b, s = U(), done = new Set(), cols = [COL.cy, '#b28cff', COL.ok];
  S.angV ??= {};
  S.ex.show.forEach(([k, , u, j], i) => {
    const base = j.replace(/[LR]$/, ''), nb = NB[base], col = cols[Math.min(i, 2)];
    if (u === '°' && nb && !done.has(base)) {
      if (m.b) {
        // de frente: cada lado con su ángulo; arriba, la diferencia entre ambos
        const vals = [];
        for (const sd of ['L', 'R']) { const p = parts[base + sd], a = parts[nb[0] + sd], c = parts[nb[1] + sd]; if (!p || !a || !c || Math.min(p.v, a.v, c.v) < .35) continue; const v = angAt(p, a, c); vals.push({ v, p }); arcLabel(p, a, c, v, i === 0 ? angVel(k + sd, v, t) : null, sd === 'L' ? COL.cy : '#b28cff', mirror); }
        if (vals.length === 2 && i === 0) { const mx = (vals[0].p.x + vals[1].p.x) / 2, my = Math.max(s * 10, Math.min(vals[0].p.y, vals[1].p.y) - s * 22), txt = `Dif. ${Math.abs(vals[0].v - vals[1].v).toFixed(1)}°`;
          ctx.save(); ctx.translate(mx, my); if (mirror) ctx.scale(-1, 1); ctx.font = `800 ${Math.round(s * 9)}px "Barlow Condensed", sans-serif`; const w = ctx.measureText(txt).width + s * 10; ctx.fillStyle = COL.ok; ctx.beginPath(); ctx.roundRect(-w / 2, -s * 7, w, s * 14, s * 7); ctx.fill(); ctx.fillStyle = '#0b1200'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, s * .6); ctx.restore(); }
        done.add(base); return;
      }
      const p = parts[base], a = parts[nb[0]], c = parts[nb[1]];
      if (p && a && c && Math.min(p.v, a.v, c.v) >= .35) {
        const v = angAt(p, a, c);
        if (Math.abs(v - m[k]) < 12) { arcLabel(p, a, c, m[k], i === 0 ? angVel(k, m[k], t) : null, col, mirror); done.add(base); return; }
        // inclinación respecto a la vertical (tronco): arco entre el segmento y una vertical discontinua
        const up = { x: a.x, y: a.y }, vert = { x: p.x, y: p.y + (a.y < p.y ? -1 : 1) * Math.hypot(a.x - p.x, a.y - p.y) };
        if (Math.abs(angAt(p, up, vert) - m[k]) < 12) { arcLabel(p, up, vert, m[k], null, col, mirror, true); done.add(base); return; }
      }
    }
    // resto de medidas: número en la articulación, como antes
    const p = parts[j]; if (!p || p.v < 0.35) return;
    const x = p.x + s * 14, y = p.y - s * 2;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = s * 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, s * 5.5, 0, 7); ctx.fillStyle = i === 0 ? COL.vio : COL.ok; ctx.fill(); ctx.lineWidth = s * 0.8; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.save(); ctx.translate(x, y); if (mirror) ctx.scale(-1, 1);
    ctx.fillStyle = i === 0 ? '#fff' : '#0b1200'; ctx.font = `700 ${Math.round(s * 7.5)}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), 0, s * 0.4);
    ctx.restore();
  });
}
/* ---------- Ángulos etiquetados en directo: cajita junto a cada articulación con su valor y su estado ---------- */
const TAG_SQUAT = new Set(['squat', 'ohs', 'lunge', 'pistol', 'clean', 'snatch', 'jerk', 'legpress', 'hack']);
const TAG_HINGE = new Set(['deadlift', 'rdl', 'pull', 'swing']);
const TAG_STAND = new Set(['curl', 'pushdown', 'facepull', 'revflystand', 'press']);
const TAG_LINE = new Set(['pushup', 'plank', 'handstand', 'frontlever', 'planche']);
const LMI = { sh: [11, 12], el: [13, 14], wr: [15, 16], hip: [23, 24], kn: [25, 26], an: [27, 28] };
function angleTags(P, ex) {
  const g = (k, i) => P[LMI[k][i]], ok = (...a) => a.every(p => p && p.v >= .5), T = [];
  const st = (v, a, b, okT, midT, badT) => v <= a ? [okT, COL.ok] : v <= b ? [midT, COL.mid] : [badT, COL.bad];
  if (ex.view === 'frontal') {
    const midX = (g('hip', 0).x + g('hip', 1).x) / 2;
    [0, 1].forEach(i => {
      const h = g('hip', i), k = g('kn', i), a = g('an', i), sd = i ? 'D' : 'I';
      if (!ok(h, k, a)) return;
      const dev = 180 - angAt(k, h, a), t = (k.y - h.y) / ((a.y - h.y) || 1), qx = h.x + (a.x - h.x) * t;
      const v = (Math.abs(k.x - midX) < Math.abs(qx - midX) ? 1 : -1) * dev;
      const [s, c] = v >= 0 ? st(v, 5, 10, 'NEUTRA', 'VALGO', 'VALGO') : st(-v, 5, 12, 'NEUTRA', 'VARO', 'VARO');
      T.push({ id: 'kn' + i, p: k, lab: 'Rodilla ' + sd, v, u: '°', s, c });
    });
    const pel = (a, b, lab, k, okT) => {
      if (!ok(a, b)) return;
      let d = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (d > 90) d -= 180; if (d < -90) d += 180;
      const v = Math.abs(d), [s, c] = st(v, 3, 6, okT, 'CAE ' + (a.y > b.y ? 'IZQ.' : 'DER.'), 'CAE ' + (a.y > b.y ? 'IZQ.' : 'DER.'));
      T.push({ id: k, p: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, lab, v, u: '°', s, c, col: k === 'pel' ? 'l' : 'r' });
    };
    pel(g('hip', 0), g('hip', 1), 'Pelvis', 'pel', 'NIVELADA');
    pel(g('sh', 0), g('sh', 1), 'Hombros', 'shl', 'NIVELADOS');
    if (!T.some(t => t.id.startsWith('kn'))) [0, 1].forEach(i => {
      const s = g('sh', i), e = g('el', i), w = g('wr', i); if (!ok(s, e, w)) return;
      T.push({ id: 'el' + i, p: e, lab: 'Codo ' + (i ? 'D' : 'I'), v: angAt(e, s, w), u: '°', s: 'ÁNGULO', c: COL.cy });
    });
    return T;
  }
  // de perfil: el lado más visible
  const i = (g('hip', 0)?.v ?? 0) + (g('sh', 0)?.v ?? 0) + (g('kn', 0)?.v ?? 0) >= (g('hip', 1)?.v ?? 0) + (g('sh', 1)?.v ?? 0) + (g('kn', 1)?.v ?? 0) ? 0 : 1;
  const sh = g('sh', i), el = g('el', i), wr = g('wr', i), hp = g('hip', i), kn = g('kn', i), an = g('an', i), f = ex.fig;
  const tilt = (a, b) => Math.abs(Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI); // inclinación de a→b respecto a la vertical
  if (TAG_SQUAT.has(f) || TAG_HINGE.has(f) || ['bridge', 'thrust', 'legext', 'legcurl', 'lsit', 'legraise'].includes(f)) {
    if (ok(hp, kn, an)) { const v = angAt(kn, hp, an); T.push({ id: 'kn', p: kn, lab: 'Rodilla', v, u: '°', s: v <= 90 ? 'PROFUNDA' : v >= 160 ? 'EXTENDIDA' : 'FLEXIÓN', c: v <= 90 && TAG_SQUAT.has(f) ? COL.ok : COL.cy }); }
    if (ok(sh, hp, kn)) { const v = angAt(hp, sh, kn); T.push({ id: 'hip', p: hp, lab: 'Cadera', v, u: '°', s: v >= 165 ? 'EXTENDIDA' : v <= 100 ? 'CERRADA' : 'FLEXIÓN', c: COL.cy }); }
    if (TAG_SQUAT.has(f) && ok(sh, hp, kn, an)) {
      const v = Math.abs(tilt(hp, sh) - tilt(an, kn)), [s, c] = st(v, 10, 20, 'ALINEADOS', 'ABIERTO', 'DESALINEADO');
      T.push({ id: 'tt', p: { x: (sh.x + hp.x) / 2, y: (sh.y + hp.y) / 2 }, lab: 'Tronco / tibia', v, u: '°', s, c });
    } else if (ok(sh, hp)) T.push({ id: 'tr', p: { x: (sh.x + hp.x) / 2, y: (sh.y + hp.y) / 2 }, lab: 'Tronco', v: tilt(hp, sh), u: '°', s: 'INCLINACIÓN', c: COL.cy });
    return T;
  }
  if (TAG_LINE.has(f) && ok(sh, hp, an)) {
    const v = 180 - angAt(hp, sh, an), t = (hp.x - sh.x) / ((an.x - sh.x) || 1), ly = sh.y + (an.y - sh.y) * t, low = hp.y > ly;
    const [s, c] = st(v, 10, 20, 'RECTA', low ? 'CADERA CAÍDA' : 'CADERA ALTA', low ? 'CADERA CAÍDA' : 'CADERA ALTA');
    T.push({ id: 'line', p: hp, lab: 'Alineación', v, u: '°', s, c });
  }
  if (ok(sh, el, wr)) { const v = angAt(el, sh, wr); T.push({ id: 'el', p: el, lab: 'Codo', v, u: '°', s: v <= 60 ? 'CERRADO' : v >= 160 ? 'EXTENDIDO' : 'FLEXIÓN', c: COL.cy }); }
  if (TAG_STAND.has(f) && ok(sh, hp)) {
    const v = tilt(hp, sh), [s, c] = st(v, 8, 15, 'ESTABLE', 'BALANCEO', 'BALANCEO');
    T.push({ id: 'tr', p: { x: (sh.x + hp.x) / 2, y: (sh.y + hp.y) / 2 }, lab: 'Tronco', v, u: '°', s, c });
  } else if (ok(el, sh, hp)) { const v = angAt(sh, el, hp); T.push({ id: 'sh', p: sh, lab: 'Hombro', v, u: '°', s: 'APERTURA', c: COL.cy }); }
  return T;
}
function drawAngleTags(P, ex, mirror) {
  if (!S.angTags || !P) return;
  // tamaños en píxeles de pantalla (r = píxeles del lienzo por píxel de pantalla); de lejos, más grandes y fuera de las barras laterales
  const W = out.width, H = out.height, r = W / (out.getBoundingClientRect().width || W), far = S.far && document.body.classList.contains('far'), mg = r * (far ? 48 : 8), tags = angleTags(P, ex);
  S.tagV ??= {};
  for (const t of tags) { const o = S.tagV[t.id]; S.tagV[t.id] = t.v = o == null || !isFinite(o) ? t.v : o + (t.v - o) * .3; }
  const strip = $('angStrip'), toStrip = [];
  if (!tags.length) { if (strip) strip.hidden = true; return; }
  // silueta del cuerpo en pantalla: las cajitas van en el hueco libre a cada lado, nunca encima
  const xs = P.filter(p => p && p.v >= .4).map(p => mirror ? W - p.x : p.x), pad = r * 10;
  const b0 = Math.min(...xs) - pad, b1 = Math.max(...xs) + pad;
  for (const t of tags) { t.sx = mirror ? W - t.p.x : t.p.x; t.sy = t.p.y; }
  const room = { l: b0 - mg, r: W - mg - b1 };
  // tamaño: completo si cabe; si no, compacto (solo cifra y estado); si tampoco, más pequeño y translúcido
  // solo cajitas completas y legibles; si no caben al lado del cuerpo, van a la franja de abajo (fuera de la postura)
  // en la vista de lejos van siempre en la franja de abajo
  const sizeFor = w => { if (far) return null; for (const k of [1.9, 1.6]) if (k * 50 * r <= w) return { s: k * r, full: true }; return null; };
  const cols = { l: [], r: [] };
  for (const t of tags) {
    let side = t.col || (t.sx < (b0 + b1) / 2 ? 'l' : 'r');
    if (!sizeFor(room[side]) && sizeFor(room[side === 'l' ? 'r' : 'l'])) side = side === 'l' ? 'r' : 'l';
    if (sizeFor(room[side])) cols[side].push(t); else toStrip.push(t);
  }
  for (const [side, arr] of Object.entries(cols)) {
    if (!arr.length) continue;
    const fit = sizeFor(room[side]), s = fit.s, full = true, ghost = false;
    const bw = s * (full ? 50 : 34), bh = s * (full ? 27 : 20), gap = s * 3, top = H * .04, bot = H * .97 - bh;
    arr.sort((a, b) => a.sy - b.sy);
    let y = top;
    for (const t of arr) { t.by = Math.max(y, Math.min(bot, t.sy - bh / 2)); y = t.by + bh + gap; }
    const over = arr[arr.length - 1].by - bot; if (over > 0) arr.forEach(t => t.by = Math.max(top, t.by - over));
    for (const t of arr) {
      const bx = side === 'l' ? mg : W - mg - bw, ex0 = side === 'l' ? bx + bw : bx, ey = t.by + bh / 2;
      ctx.save(); if (ghost) ctx.globalAlpha = .6;
      // conector fino que no tapa: solo hasta el borde de la silueta, y un anillo pequeño en la articulación
      const ed = side === 'l' ? Math.min(t.sx - s * 4, b0 + pad) : Math.max(t.sx + s * 4, b1 - pad);
      ctx.setLineDash([s * 2, s * 2]); ctx.strokeStyle = t.c; ctx.lineWidth = s * .6; ctx.globalAlpha *= .7;
      ctx.beginPath(); ctx.moveTo(ex0, ey); ctx.lineTo(ed, t.sy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = ghost ? .6 : 1;
      ctx.beginPath(); ctx.arc(t.sx, t.sy, s * 2.6, 0, 7); ctx.lineWidth = s * .9; ctx.stroke();
      ctx.fillStyle = 'rgba(7,10,18,.78)'; ctx.beginPath(); ctx.roundRect(bx, t.by, bw, bh, s * 3); ctx.fill();
      ctx.fillStyle = t.c; ctx.beginPath(); ctx.roundRect(side === 'l' ? bx : bx + bw - s * 1.6, t.by, s * 1.6, bh, s * .8); ctx.fill();
      const tx = side === 'l' ? bx + s * 4.5 : bx + s * 3.5;
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      const val = `${t.v < 0 ? '−' : ''}${Math.abs(t.v).toFixed(0)}${t.u}`;
      if (full) {
        ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = `700 ${Math.round(s * 5.6)}px "Barlow Condensed", sans-serif`; ctx.fillText(t.lab.toUpperCase(), tx, t.by + s * 7.5);
        ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(s * 13)}px "Barlow Condensed", sans-serif`; ctx.fillText(val, tx, t.by + s * 19.5);
        ctx.fillStyle = t.c; ctx.font = `800 ${Math.round(s * 5.6)}px "Barlow Condensed", sans-serif`; ctx.fillText(t.s, tx, t.by + s * 25);
      } else {
        ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(s * 11)}px "Barlow Condensed", sans-serif`; ctx.fillText(val, tx, t.by + s * 11);
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `700 ${Math.round(s * 4.8)}px "Barlow Condensed", sans-serif`; const lw = ctx.measureText(val).width; ctx.fillText(t.lab.split(' ')[0].toUpperCase().slice(0, 7), tx + lw + s * 2 > bx + bw - s * 3 ? tx : tx + Math.min(lw + s * 2, bw), t.by + s * 11);
        ctx.fillStyle = t.c; ctx.font = `800 ${Math.round(s * 5)}px "Barlow Condensed", sans-serif`; ctx.fillText(t.s, tx, t.by + s * 17.5);
      }
      ctx.restore();
    }
  }
  // franja: anillo de color en la articulación y la cifra abajo, en grande
  for (const t of toStrip) { ctx.save(); ctx.strokeStyle = t.c; ctx.lineWidth = r * 2.2; ctx.beginPath(); ctx.arc(t.sx, t.sy, r * 6, 0, 7); ctx.stroke(); ctx.restore(); }
  if (!strip) return;
  if (far && ex.spine && S.spine) { const c = backCol(S.spine.round); toStrip.push({ c, lab: 'Espalda', v: S.spine.round, u: ' cm', dec: 1, s: '' }); }
  if (strip.hidden !== !toStrip.length) { strip.hidden = !toStrip.length; S.zone = null; }
  const now = performance.now(); if (!toStrip.length || now - (S.stripT || 0) < 150) return; S.stripT = now;
  strip.classList.toggle('big', far);
  strip.innerHTML = toStrip.map(t => `<div style="--tc:${t.c}"><small>${esc(t.lab)}</small><b>${t.v < 0 ? '−' : ''}${Math.abs(t.v).toFixed(t.dec || 0).replace('.', ',')}${t.u}</b><em>${esc(t.s)}</em></div>`).join('');
}
function updateLive(m) {
  for (const el of $('metrics').querySelectorAll('[data-k]')) {
    const def = S.ex.show.find(x => x[0] === el.dataset.k); el.textContent = fmt(m[el.dataset.k], def[2]);
  }
  if (S.ex.mode === 'hold') { const e = S.eng; $('spd').textContent = e.cur.toFixed(1); $('spd').style.color = e.on ? (e.cur >= S.ex.target ? COL.ok : COL.cy) : ''; $('spdState').textContent = e.on ? (e.cur >= S.ex.target ? '¡objetivo!' : 'aguanta') : 'fuera de posición'; return; }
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
    let seg = {}; try { if (ex.segments) seg = ex.segments(fr, ex) || {}; } catch (e) { console.warn(e); }
    const pick = ph => typeof ph === 'string' ? (seg[ph]?.length ? seg[ph] : fr) : fr.filter(f => !ph || (ph === 1 ? f.t <= tp : f.t >= tp));
    const vals = (k, ph) => { const v = pick(ph).map(f => f.m[k]).filter(v => v != null && !isNaN(v)); return v.length ? v : [NaN]; };
    const turnF = fr.reduce((a, f) => Math.abs(f.t - tp) < Math.abs(a.t - tp) ? f : a, fr[0]);
    const R = {
      min: (k, ph) => Math.min(...vals(k, ph)), max: (k, ph) => Math.max(...vals(k, ph)),
      range: (k, ph) => { const v = vals(k, ph); return Math.max(...v) - Math.min(...v); },
      sus: k => sustained(fr.map(f => f.m[k])),
      mean: (k, ph) => { const v = vals(k, ph); return v.reduce((a, b) => a + b, 0) / (v.length || 1); },
      turn: k => turnF.m[k],
      ecc: ex.concentricFirst ? ph2 : ph1, con: ex.concentricFirst ? ph1 : ph2, hold, seg,
    };
    const cf = fr.filter(f => ex.concentricFirst ? f.t <= tp : f.t >= tp).map(f => f.spd);
    const vpk = cf.length ? Math.max(...cf) : 0, vavg = cf.length ? cf.reduce((a, b) => a + b, 0) / cf.length : 0;
    return { ...scoreChecks(ex, R), ecc: R.ecc, con: R.con, hold, vpk, vavg };
  }
}
// valor que se mantiene al menos el 10 % de lo medido; NaN si apenas se ha podido medir
function sustained(all) { const v = all.filter(x => x != null && !isNaN(x)).sort((a, b) => b - a); return v.length < 2 ? NaN : v[Math.floor(v.length * .1)]; }
function scoreChecks(ex, R) {
  const checks = ex.checks.map(c => { let v; try { v = c.m(R); } catch { v = NaN; } if (!isFinite(v)) v = NaN; const s = lin(v, c.g, c.b); return { id: c.id, label: c.label, v, s, w: c.w, safe: c.safe, cue: typeof c.cue === 'function' ? c.cue(R) : c.cue }; });
  let score = Math.round(100 * checks.reduce((a, c) => a + c.s * c.w, 0) / checks.reduce((a, c) => a + c.w, 0));
  // seguridad primero: con la espalda claramente redondeada la rep no puede salir bien, aunque el resto esté perfecto
  // modo estricto: un fallo claro en cualquier comprobación impide aprobar la rep; uno a medias impide que sea buena
  for (const c of checks) { if (isNaN(c.v)) continue; if (c.s < .3) score = Math.min(score, 59); else if (c.s < .6) score = Math.min(score, 79); }
  const back = checks.find(c => c.id === 'backRound');
  if (back && back.s < .5) { score = Math.min(score, 55); back.safety = true; }
  for (const c of checks) if (c.safe && !isNaN(c.v) && c.s < .5) { score = Math.min(score, 55); c.safety = true; }
  return { score, checks };
}
/* ---------- Detector de posiciones aguantadas (plancha, pino, front lever…) ---------- */
class HoldEngine {
  constructor(ex) { this.ex = ex; this.on = false; this.frames = []; this.t0 = 0; this.lastOk = 0; this.p = 0; this.cur = 0; }
  phase() { return !this.on ? 0 : this.cur < 1 ? 1 : this.cur < this.ex.target ? 2 : 3; }
  push(t, m, sig, spd) {
    let ok = false; try { ok = !!this.ex.cond(m); } catch { }
    if (ok) {
      if (!this.on) { this.on = true; this.t0 = t; this.frames = []; }
      this.lastOk = t; this.frames.push({ t, m, p: 1, sig, spd }); this.cur = t - this.t0; this.p = Math.min(1.1, this.cur / this.ex.target);
    } else if (this.on && t - this.lastOk > 0.7) return this.close();
    return null;
  }
  close() {
    if (!this.on) return null;
    this.on = false; const dur = this.lastOk - this.t0, fr = this.frames; this.p = 0; this.cur = 0;
    if (dur < 1 || fr.length < 3) return null;
    const vals = k => { const v = fr.map(f => f.m[k]).filter(v => v != null && !isNaN(v)); return v.length ? v : [NaN]; };
    const R = { min: k => Math.min(...vals(k)), max: k => Math.max(...vals(k)), sus: k => sustained(fr.map(f => f.m[k])), range: k => { const v = vals(k); return Math.max(...v) - Math.min(...v); }, mean: k => { const v = vals(k); return v.reduce((a, b) => a + b, 0) / v.length; }, turn: k => fr[fr.length >> 1].m[k], ecc: 0, con: 0, hold: dur, seg: {} };
    return { ...scoreChecks(this.ex, R), ecc: 0, con: 0, hold: dur, vpk: 0, vavg: 0 };
  }
}

/* ---------- Feedback por repetición ---------- */
let cueTimer = 0, lastSpeak = 0;
// vista de lejos: mensaje corto y enorme (2-4 palabras); la explicación larga va por voz
let farT = 0;
function farMsg(text, kind = 'bad', ms = 2400, prio = false) { if (!prio && performance.now() < (S.farHold || 0)) return; if (prio) S.farHold = performance.now() + ms; const m = $('farMsg'); m.textContent = text; m.className = 'farmsg on ' + kind; if (kind === 'bad') band('bad', ms); clearTimeout(farT); farT = setTimeout(() => { m.className = 'farmsg'; if (S.ready) m.textContent = $('farPh').textContent; }, ms); }
const SHORT = s => { let w = String(s).replace(/\(.*?\)/g, '').split(/[:,.]/)[0].trim().split(/\s+/); if (w.join(' ').length <= 24) return w.join(' '); w = w.slice(0, 4); while (w.length > 1 && /^(a|al|la|el|de|del|los|las|y|en|con|sin|que)$/i.test(w.at(-1))) w.pop(); return w.join(' '); };
// la orden en 2-3 palabras; si la comprobación no tiene una propia, se usa su nombre corto
const FIXMSG = { backRound: 'Saca pecho', backArch: 'Aprieta abdomen', lean: 'Tronco recto', bar: 'Barra pegada', ohbar: 'Barra al centro', arms: 'Brazos estirados', rack: 'Codos altos', knees: 'No dobles rodillas', feet: 'Corrige las rodillas', hinge: 'Cadera más atrás', fore: 'Antebrazo vertical',
  sway: 'No te balancees', swing: 'No te balancees', kip: 'Sin balanceo', sym: 'Los dos lados igual', ecc: 'Baja más lento', hold: 'Aguanta arriba', squeeze: 'Aguanta apretando', stretch: 'Estira más', hang: 'Estira los brazos', chin: 'Barbilla arriba', line: 'Cuerpo en línea', over: 'No tan arriba', height: 'Sube más', horiz: 'Espalda horizontal', still: 'No te muevas', armV: 'Brazo vertical', dipTorso: 'Tronco vertical', stand: 'Ponte de pie', trans: 'Más rápido', turn: 'Más rápido' };
const fixMsg = c => FIXMSG[c.id] || (/^Profundidad/.test(c.label) ? 'Baja más' : /^Cadera y hombros/.test(c.label) ? 'Cadera y hombros a la vez' : /^Cadera adelanta/.test(c.label) ? 'Sube el pecho antes' : /^Codo quieto/.test(c.label) ? 'Codo quieto' : /^(Rodillas? (extendidas?|estiradas?)|Extensión|Bloqueo|Codos? bloquead)/.test(c.label) ? 'Extiende del todo' : /^(Tirón|Barra hasta|Contracción|Flexión completa|Subida)/.test(c.label) ? 'Recorrido completo' : SHORT(c.label));
function farRep(n, score, worst) {
  $('farReps').textContent = n; const c = scoreCol(score); $('farScore').textContent = score; $('farScore').style.color = c; band(score < VALID ? 'bad' : null); $('farLbl').textContent = score < VALID ? 'No cuenta' : 'Rep válida';
  const r = $('farRing'); r.style.borderColor = c; r.style.color = c; r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop');
  farMsg(worst ? fixMsg(worst) : '¡Muy bien!', worst ? (score >= VALID ? 'mid' : 'bad') : 'good', worst ? 2600 : 1400, true);
}
// barras de lejos: rango (derecha) y velocidad (izquierda). La raya blanca marca el pico de la rep anterior.
function farSpeed() {
  if (!S.ex || S.ex.mode === 'hold') return; const ref = Math.max(.5, (S.reps[0]?.vpk || 0) * 1.25), v = Math.max(0, Math.abs(S.v || 0));
  S.spdPk = Math.max(S.spdPk || 0, v); $('farSpdF').style.height = Math.min(100, v / ref * 100).toFixed(1) + '%';
}
function farRepBars(rep) {
  const mark = (id, f) => { const el = $(id); el.style.display = 'block'; el.style.bottom = `calc(${(Math.min(1, f) * 100).toFixed(1)}% - 2px)`; };
  mark('farRomP', S.romPk || 0); S.romPk = 0;
  const ref = Math.max(.5, (S.reps[0]?.vpk || rep.vpk || 0) * 1.25); mark('farSpdP', (rep.vpk || 0) / ref); S.spdPk = 0;
  const v0 = S.reps[0]?.vpk, drop = v0 > .05 ? (v0 - rep.vpk) / v0 : 0, c = drop > .2 ? COL.bad : drop > .1 ? COL.mid : COL.ok;
  $('farV').style.visibility = '';
  $('farVn').textContent = (rep.vpk || 0).toFixed(2).replace('.', ','); $('farVn').style.color = c;
  $('farVd').textContent = S.reps.length > 1 ? (drop > .02 ? `▼ ${Math.round(drop * 100)} %` : '▲ =') : ''; $('farVd').style.color = c;
  $('farSpdF').style.background = c;
}
function farRom(sig) {
  const ex = S.ex; if (!ex || ex.mode === 'hold' || ex.start == null || ex.end == null || !isFinite(sig)) return;
  const f = Math.max(0, Math.min(1, (sig - ex.start) / (ex.end - ex.start))), el = $('farRomF'); S.romPk = Math.max(S.romPk || 0, f); farSpeed(); el.style.height = (f * 100).toFixed(1) + '%'; el.classList.toggle('full', f >= .86);
}
S.far = store.get('far', true);
S.angTags = store.get('angTags', true);
$('hudAng').setAttribute('aria-pressed', S.angTags);
$('hudAng').onclick = () => { S.angTags = !S.angTags; $('angStrip').hidden = true; store.set('angTags', S.angTags); $('hudAng').setAttribute('aria-pressed', S.angTags); };
$('hudFar').onclick = () => { S.far = !S.far; store.set('far', S.far); document.body.classList.toggle('far', S.far && document.body.classList.contains('live')); S.zone = null; $('hudFar').setAttribute('aria-pressed', S.far); };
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
  const bl = curBlock();
  if (rep.partial) {
    if (bl && bl.range && bl.range !== 'full') { S.blk.part++; $('hudReps').textContent = S.blk.part; $('farReps').textContent = S.blk.part; showCue(`Media rep ${S.blk.part}/${bl.reps}`, true, 900); speak(String(S.blk.part)); blockProgress(); return; }
    showCue('Rep incompleta, no cuenta: haz el recorrido entero', false); farMsg('Rango incompleto', 'bad'); speak('Recorrido incompleto'); return; }
  S.lastRepT = performance.now(); S.reps.push(rep); const n = S.reps.length, ex = S.ex, unit = ex.mode === 'hold' ? 'intento' : 'rep';
  if (S.ctx?.amrap && ex.mode !== 'hold' && n >= S.ctx.target) { showCue(`¡${n} reps! Siguiente ejercicio`, true, 900); speak('Siguiente'); setTimeout(() => { if (!S.running) return; endSet(); if (S.result) { $('report').close(); $('nextSet').click(); } }, 600); }
  else if (bl) blockProgress(); else { const rr = S.ctx ? +(store.get('wo', null)?.items[S.ctx.i]?.repRest || 0) : +(S.repRest || 0); if (rr > 0 && ex.mode !== 'hold') startRepPause(rr); }
  $('hudReps').textContent = n; $('hudScore').textContent = rep.score; $('hudScore').style.color = scoreCol(rep.score);
  $('lastScore').textContent = rep.score; $('lastScore').style.color = scoreCol(rep.score);
  $('exMeta').textContent = `vista ${ex.view} · ${unit} ${n}`;
  const worst = rep.checks.find(c => c.safety) || rep.checks.filter(c => c.s < 0.7).sort((a, b) => a.s * a.w - b.s * b.w)[0];
  const U1 = unit[0].toUpperCase() + unit.slice(1), extra = ex.mode === 'hold' ? ` (${rep.hold.toFixed(1)} s)` : '';
  rep.rom = S.romPk ?? null; farRep(n, rep.score, worst); if (ex.mode !== 'hold') farRepBars(rep);
  if (worst) { showCue(`${U1} ${n}${extra}: ${worst.cue}`, false, 3200); speak(`${n}. ${worst.cue}`); }
  else { showCue(`${U1} ${n}${extra}: ¡muy bien! ${rep.score}/100`, true); speak(String(n)); }
  const b = $('banner'); b.hidden = false; b.className = 'banner' + (worst ? '' : ' good'); b.textContent = worst ? worst.cue : 'Rep limpia: mantén esta técnica';
  $('numsTitle').textContent = `Cifras ${ex.mode === 'hold' ? 'del intento' : 'de la rep'} ${n}`; renderNums(rep);
  $('checksTitle').textContent = `Comprobaciones ${unit} ${n}`;
  $('checks').innerHTML = rep.checks.map((c, i) => `<li class="${st(c.s)}"><i></i><span>${esc(c.label)}</span><span>${fmt(c.v, ex.checks[i].u)}</span></li>`).join('');
  const shown = Math.max(3, n);
  $('reps').innerHTML = Array.from({ length: shown }, (_, i) => { const r = S.reps[i];
    return `<div class="rep ${i === n - 1 ? 'cur' : ''}"><small>${unit} ${i + 1}</small><div class="num" style="color:${r ? scoreCol(r.score) : 'var(--dim)'}">${r ? r.score : '–'}</div><div class="bars">${ex.checks.map((c, j) => `<i style="background:${r ? COL[st(r.checks[j].s)] : ''}"></i>`).join('')}</div></div>`; }).join('');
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
// Progresión estricta: solo cuentan las reps válidas (nota 70 o más). Se sube con todas las reps válidas, media 85 o más
// y ninguna con la espalda comprometida; se baja si la media cae de 65 o hay 2 reps con la espalda redondeada.
const VALID = 70, UP_AVG = 85;
function recommend(ex, reps, w, rmin, rmax, loss, avg) {
  const all = reps.length; if (!all) return null;
  const n = reps.filter(r => r.score >= VALID).length, unsafe = reps.filter(r => r.checks?.some(c => c.safety)).length;
  const s = ex.step || 1, nv = all - n, inv = nv ? ` (${nv} de ${all} no cuentan por técnica)` : '';
  if (unsafe >= 2 && ex.loaded && w) { const nw = roundTo(w * 0.9, s); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `${unsafe} reps con la espalda redondeada. Con este peso no proteges la espalda: baja un 10% y mantén la columna neutra.` }; }
  if (!ex.loaded || !w) {
    if (avg < 65) return { k: 'down', t: 'Variante más fácil', d: 'La técnica se rompe. Usa una versión más sencilla (por ejemplo, flexiones con rodillas apoyadas o inclinadas) hasta dominar el patrón.' };
    if (n >= rmax && avg >= UP_AVG && !unsafe) return { k: 'up', t: 'Variante más difícil', d: `Has hecho ${rmax} reps válidas con nota ${avg}. Añade lastre, pausa abajo o una variante más exigente.` };
    if (n < rmin) return { k: 'keep', t: 'Mantén y suma reps', d: `${n} reps válidas${inv}. Repite la serie buscando llegar a ${rmin} con buena técnica.` };
    return { k: 'keep', t: 'Mantén la variante', d: `Estás dentro del rango (${rmin}–${rmax}). Intenta 1 o 2 reps más la próxima vez.` };
  }
  if (avg < 65) { const nw = roundTo(w * 0.9, s); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Nota media ${avg}: con este peso la técnica se rompe. Baja un 10% y consolida el movimiento.` }; }
  if (n < rmin) { const nw = roundTo(w * (n < rmin - 2 ? 0.9 : 0.95), s); return { k: 'down', t: `Baja a ${nw} kg`, w: nw, d: `Solo ${n} reps válidas${inv} para un objetivo de ${rmin}–${rmax}. Baja el peso para hacerlas bien.` }; }
  if (n >= rmax && avg >= UP_AVG && !unsafe) {
    const inc = loss < 0.25 ? Math.max(s, roundTo(w * 0.05, s)) : s; const nw = w + inc;
    return { k: 'up', t: `Sube a ${nw} kg`, w: nw, d: `${n} reps con nota ${avg}${loss < 0.25 ? ' y la velocidad apenas cayó: te sobraban reps' : ''}. Sube ${inc} kg en la próxima serie.` };
  }
  if (loss > 0.45) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `La velocidad pico cayó un ${Math.round(loss * 100)}%: estás cerca del fallo. Mantén el peso hasta que salgan más reps.` };
  if (avg < UP_AVG) return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Reps en rango pero para subir necesitas nota ${UP_AVG} o más (tienes ${avg})${inv}. Corrige los puntos de abajo.` };
  return { k: 'keep', t: `Mantén ${w} kg`, w, d: `Dentro del rango${inv}. Llega a ${rmax} reps válidas con esta técnica y entonces sube.` };
}
function ring(r, i, ex) {
  const n = r.checks.length, R = 33;
  const ticks = r.checks.map((c, j) => { const a = -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / n; const c1 = Math.cos(a), s1 = Math.sin(a); return `<line x1="${50 + c1 * (R + 6)}" y1="${50 + s1 * (R + 6)}" x2="${50 + c1 * (R + 14)}" y2="${50 + s1 * (R + 14)}" stroke="${COL[st(c.s)]}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
  const arc = 2 * Math.PI * R;
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Rep ${i + 1}: ${r.score} de 100"><circle cx="50" cy="50" r="${R}" fill="#0c111d" stroke="#1d2742" stroke-width="3"/>
    <circle cx="50" cy="50" r="${R}" fill="none" stroke="${scoreCol(r.score)}" stroke-width="3" stroke-dasharray="${arc * r.score / 100} ${arc}" transform="rotate(-90 50 50)" stroke-linecap="round"/>${ticks}
    <text x="50" y="52" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="28" fill="#eef3ff">${r.score}</text><text x="50" y="66" text-anchor="middle" font-family="Inter" font-size="9" fill="#8e9bbd">rep ${i + 1}</text></svg>`;
}
function powerOf(ex, w, v) { const bw = store.get('profile', null)?.bw || 0, load = (ex.loaded ? w : 0) + (ex.bwFrac ?? (ex.loaded ? 0 : .7)) * bw; return load > 0 && v > .05 ? `; potencia media ≈ ${Math.round(load * 9.81 * v)} W` : ''; }
function endSet() {
  S.running = false; liveUI(false);
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  if (S.ex.mode === 'hold') { const r = S.eng.close(); if (r) onRep(r); }
  const ex = S.ex, reps = S.reps, n = reps.length, hold = ex.mode === 'hold';
  const w = hold ? 0 : +$('weight').value || 0, rmin = +$('rmin').value || 8, rmax = Math.max(rmin, +$('rmax').value || 12);
  const date = new Date().toLocaleDateString('es-ES');
  setReportActions();
  if (!n) {
    $('repWrap').innerHTML = `<div class="rtop"><div><small>Análisis de técnica</small><h1 id="repTitle">${esc(ex.name)}</h1><p>${hold ? 'No se ha detectado la posición durante al menos 1 segundo.' : 'No se ha detectado ninguna repetición completa.'} Revisa que la cámara vea todo el cuerpo${hold ? '' : ' y haz el recorrido entero'}.</p><p class="note" style="margin-top:8px">${esc(ex.camera)}</p></div></div>`;
    $('nextSet').textContent = 'Repetir'; $('report').showModal(); $('repWrap').focus(); return;
  }
  if (hold) return endHold(ex, reps, date);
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
  const hist = store.get('hist', []); hist.push({ ex: ex.id, date, d: isoDay(), ts: Date.now(), wo: !!S.ctx, weight: w, reps: n, avg, rec: rec?.t, ...postureData(reps) }); store.set('hist', hist.slice(-200));
  const backV = reps.flatMap(r => r.checks.filter(c => c.id === 'backRound' && isFinite(c.v)).map(c => c.v)), roms = reps.map(r => r.rom).filter(v => v != null);
  const bio = { hr: HL.hrStats(S.liveT0 || 0), valid: reps.filter(r => r.score >= VALID).length, loss: n >= 3 ? Math.round(loss * 100) : null, v0: useV ? +first.toFixed(2) : null, v1: useV ? +lastS.toFixed(2) : null, vavg: +vavg.toFixed(2),
    rom: roms.length ? Math.round(roms.reduce((a, b) => a + b, 0) / roms.length * 100) : null, back: backV.length ? +Math.max(...backV).toFixed(1) : null, fails: next.slice(0, 2).map(x => x.c.label), rk: rec?.k || null, rw: rec?.w ?? null };
  S.result = { bio, kg: w || null, reps: n, score: avg, next: rec?.w, fix: next[0] ? `${next[0].c.label}: ${next[0].cue || ''}`.trim().replace(/:$/, '') : null }; const fresh = checkAchievements();
  if (rec?.w) store.set('w.' + ex.id, rec.w);
  const past = hist.filter(h => h.ex === ex.id).slice(-6, -1).reverse();
  const repCols = reps.map((_, i) => `<th>Rep ${i + 1}</th>`).join('');
  $('repWrap').innerHTML = `${resultTop(ex, reps, rec, avg, next, sum, w)}
    <div class="rbody">${achStrip(fresh)}
      <div class="kp3">${bio.rom != null ? `<div><span class="num">${bio.rom}<i>%</i></span><small>Rango</small></div>` : ''}${n >= 3 ? `<div><span class="num" style="color:${loss > .2 ? 'var(--pink)' : loss > .1 ? 'var(--amb)' : 'inherit'}">${Math.round(loss * 100)}<i>%</i></span><small>Caída de velocidad</small></div>` : ''}<div><span class="num">${(reps.reduce((a, r) => a + r.ecc, 0) / n).toFixed(1).replace('.', ',')}<i>s</i></span><small>Bajada</small></div></div>
      ${qualityWarn()}${backNote(reps)}
      <details class="more"><summary>Ver todas las medidas</summary>
      <div class="strip">
        <div><span class="num">${n}</span><small>reps analizadas, cada fotograma</small></div>
        <div><span class="num" style="color:${scoreCol(avg)}">${avg}</span><small>nota media sobre 100 (${reps.slice(0, 6).map(r => r.score).join(', ')}${n > 6 ? '…' : ''})</small></div>
        <div class="rec"><span class="num" style="color:var(--vio)">${rec ? esc(rec.t) : '–'}</span><small>recomendación para la siguiente serie</small></div>
        <div><span class="num"><span style="color:var(--pink)">${fixes.length}</span> + <span style="color:var(--amb)">${borders.length}</span></span><small>a corregir: ${fixes.length} ${fixes.length === 1 ? 'error' : 'errores'}, ${borders.length} en el límite</small></div>
        <div><span class="num">${vavg.toFixed(2)} m/s</span><small>velocidad media de subida${n >= 3 ? `; el pico cae ${Math.round(loss * 100)}%` : ''}${powerOf(ex, w, vavg)}</small></div>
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
        <div><h3>Cómo se ha medido</h3><p>MediaPipe Pose Landmarker (modelo completo) encontró el cuerpo en <b>${S.posed} de ${S.frames}</b> fotogramas.${qualityLine()} Cada comprobación tiene una regla con objetivo y límite de fallo.</p><p>Los centímetros se escalan con la longitud de tu tronco (≈ 52 cm) y la velocidad sale del movimiento del punto de referencia y los tiempos reales de cada fotograma.</p></div>
        <div class="v"><h3>Series anteriores</h3>${past.length ? `<table><tbody>${past.map(h => `<tr><td>${esc(h.date)}</td><td class="n">${h.weight ? h.weight + ' kg' : '—'}</td><td class="n">${h.reps} reps</td><td class="n" style="color:${scoreCol(h.avg)}">${h.avg}</td></tr>`).join('')}</tbody></table>` : '<p>Es tu primera serie registrada de este ejercicio.</p>'}</div>
      </div>
      </details>
    </div>`;
  $('report').showModal(); $('repWrap').focus(); $('report').scrollTop = 0;
}
// Cabecera del resultado: qué hacer con el peso, cada rep dibujada y la rep que peor salió junto a cómo debe quedar
function resultTop(ex, reps, rec, avg, next, sum, kg) {
  const n = reps.length, D = postureData(reps), valid = D.rs.filter(x => x >= VALID).length, col = { up: 'var(--lime)', keep: 'var(--data)', down: 'var(--pink)' }[rec?.k] || 'var(--ink)';
  const f = next[0], wi = f ? f.ss.reduce((b, v, i) => (v < f.ss[b] ? i : b), 0) : -1, back = f?.c.id === 'backRound', low = s => s[0].toLowerCase() + s.slice(1);
  const fix = !f ? `<div class="fixp ok"><h2>Nada que corregir</h2><p>Las ${sum.length} comprobaciones están en objetivo. Repite esta técnica.</p></div>`
    : `<div class="fixp"><h2>${back ? `En la rep ${wi + 1} redondeaste la espalda` : `Corrige: ${esc(low(f.c.label.replace(/\s*\(.*?\)/g, '')))}`}</h2><p>${back ? '' : `Lo peor, en la rep ${wi + 1}: `}${fmt(f.vs[wi], f.c.u)}, objetivo ${norm(f.c)}. ${esc(f.cue)}.</p>
      ${back && hasMal(ex.id) ? `<div class="fixg"><div>${fig3(ex.id, { mal: true, line: true, eager: true })}<b style="color:var(--pink)">Espalda redondeada</b></div><div>${fig3(ex.id, { line: true, eager: true })}<b style="color:var(--lime)">Así debe quedar</b></div></div>` : ''}</div>`;
  return `<div class="rtop2"><p>${esc(ex.name)}${S.ctx && !S.ctx.amrap ? `, serie ${S.ctx.j + 1}` : ''}${kg ? `, ${kgf(kg)} kg` : ''}</p><h1 id="repTitle" style="color:${col}">${esc(rec?.t || `Nota ${avg}`)}</h1><p class="rs">${valid} de ${n} reps válidas y nota ${avg}. ${esc(rec?.d || '')}</p>${repStrip(D.rs, D.rb, { h: 112, nums: true })}</div>${fix}`;
}
function setReportActions() {
  S.result = null;
  $('nextSet').textContent = S.ctx?.amrap ? 'Guardar y seguir' : S.ctx ? `Guardar en la serie ${S.ctx.j + 1}` : 'Siguiente serie';
  $('closeRep').textContent = S.ctx ? 'Repetir la serie' : 'Volver';
}
$('nextSet').onclick = () => {
  $('report').close();
  if (S.ctx?.amrap && S.result) { const r = S.result; amrapDone(S.ctx.i, r.reps, r.score, r.kg); stopMedia(); go('workout'); return; }
  if (S.ctx && S.result) {
    const { i, j } = S.ctx, r = S.result; let woRef;
    woMutate(wo => { const it = wo.items[i]; if (!it) return; const s = it.sets[j]; if (r.kg != null) s.kg = r.kg; s.reps = r.reps; s.score = r.score; s.fix = r.fix || null; s.bio = r.bio || null; s.done = true;
      if (r.next) it.sets.forEach((x, k) => { if (k > j && !x.done) x.kg = r.next; }); woRef = wo; });
    const lastReps = S.reps.slice(); if (woRef) startRest(woRef, i, j, lastReps); stopMedia(); go('workout'); return;
  }
  const r = store.get('w.' + S.ex.id, null); if (r != null && !S.ctx) $('weight').value = r;
  const goOn = () => { if (S.mode === 'live') startCamera(); else resetSet(); };
  if (S.mode === 'live' && !S.ctx) { const lastReps = S.reps.slice(), au = S.hfAuto; stopMedia(); runRest(store.get('restFree', 90), `${S.ex.name} · otra serie`, 'free', goOn, lastReps); rest.auto = au; } else goOn();
};
$('closeRep').onclick = () => { $('report').close(); if (S.ctx) { resetSet(); if (S.mode === 'live') startCamera(); } else leaveSession(); };
function endHold(ex, reps, date) {
  const n = reps.length, best = Math.max(...reps.map(r => r.hold)), avg = Math.round(reps.reduce((a, r) => a + r.score, 0) / n), target = +$('rmin').value || ex.target;
  const tot = reps.reduce((a, r) => a + r.hold, 0);
  const rec = avg < 60 ? { k: 'down', t: 'Progresión más fácil', d: 'La posición se rompe. Usa una versión más sencilla (rodillas recogidas, apoyo o goma) hasta mantener la línea.' }
    : best >= target * 1.25 && avg >= 75 ? { k: 'up', t: 'Siguiente progresión', d: `Has aguantado ${best.toFixed(0)} s con buena técnica, por encima del objetivo de ${target} s. Pasa a una variante más exigente.` }
    : best < target ? { k: 'keep', t: `Mantén y suma tiempo`, d: `Tu mejor intento fue de ${best.toFixed(1)} s. Repite hasta llegar a ${target} s con la misma técnica.` }
    : { k: 'keep', t: 'Mantén la progresión', d: `Objetivo cumplido (${best.toFixed(1)} s). Consolida con varias series antes de subir de nivel.` };
  const sum = ex.checks.map((c, j) => { const ss = reps.map(r => r.checks[j].s), vs = reps.map(r => r.checks[j].v); const bad = ss.filter(s => s < 0.5).length, lim = Math.max(1, Math.ceil(n / 3)); const status = bad >= lim ? 'bad' : (bad || ss.filter(s => s < 0.8).length >= lim) ? 'mid' : 'ok'; return { c, ss, vs, status, cue: reps.map(r => r.checks[j]).sort((a, b) => a.s - b.s)[0].cue, cost: reps.reduce((a, r) => a + (1 - r.checks[j].s) * c.w, 0) }; });
  const next = sum.filter(x => x.status !== 'ok').sort((a, b) => b.cost - a.cost).slice(0, 3);
  const hist = store.get('hist', []); hist.push({ ex: ex.id, date, d: isoDay(), ts: Date.now(), wo: !!S.ctx, weight: 0, reps: n, avg, best, rec: rec.t, ...postureData(reps) }); store.set('hist', hist.slice(-200));
  S.result = { kg: null, reps: Math.round(best), score: avg }; const fresh = checkAchievements();
  $('repWrap').innerHTML = `<div class="rtop"><div><small>Análisis de técnica · posición aguantada</small><h1 id="repTitle">${esc(ex.name)}</h1><p>${n} ${n === 1 ? 'intento' : 'intentos'} · ${date}. Trabaja ${esc(ex.muscles.toLowerCase())}.</p></div><div class="rings">${reps.slice(0, 8).map((r, i) => ring(r, i, ex)).join('').replace(/>rep (\d+)</g, '>intento $1<')}</div></div>
    <div class="rbody">${achStrip(fresh)}<div class="strip" style="grid-template-columns:repeat(4,minmax(0,1fr))">
      <div><span class="num" style="color:${best >= target ? 'var(--lime)' : 'var(--cy)'}">${best.toFixed(1)} s</span><small>mejor intento · objetivo ${target} s</small></div>
      <div><span class="num">${tot.toFixed(0)} s</span><small>tiempo total en posición</small></div>
      <div><span class="num" style="color:${scoreCol(avg)}">${avg}</span><small>nota media de técnica</small></div>
      <div class="rec"><span class="num" style="color:var(--vio)">${esc(rec.t)}</span><small>recomendación</small></div></div>
      ${qualityWarn()}${backNote(reps)}<div class="recbox ${rec.k}"><span class="ic">${{ up: '↑', down: '↓', keep: '=' }[rec.k]}</span><span class="num">${esc(rec.t)}</span><p>${esc(rec.d)}</p></div>
      ${next.length ? `<h3 class="o">Próxima sesión: ${next.length} ${next.length === 1 ? 'cosa' : 'cosas'}</h3><ol class="next">${next.map((x, i) => `<li><span class="num">${i + 1}</span><p><b>${esc(x.cue)}.</b> <span>Objetivo ${norm(x.c)}.</span></p></li>`).join('')}</ol>` : ''}
      <h3>Qué mostró cada intento</h3><div class="scroll"><table><thead><tr><th>Comprobación</th>${reps.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Objetivo</th></tr></thead><tbody>
      ${sum.map(x => `<tr><td>${esc(x.c.label)}</td>${x.vs.map((v, i) => `<td class="n" style="color:${COL[st(x.ss[i])]}">${fmt(v, x.c.u)}</td>`).join('')}<td class="c"><span class="dot" style="background:${COL[x.status]}"></span>${norm(x.c)}</td></tr>`).join('')}</tbody></table></div>
      <p class="note" style="margin-top:14px">La pose se detectó en ${S.posed} de ${S.frames} fotogramas. Un intento cuenta desde que entras en la posición hasta que la pierdes más de 0,7 s.</p></div>`;
  $('report').showModal(); $('repWrap').focus(); $('report').scrollTop = 0;
}

out.style.display = 'none';
checkAchievements();
// Se pinta al terminar de cargar el módulo: el inicio puede dibujar figuras que usan MANI_3D, que se declara más abajo
// Con un entreno a medias y reciente se vuelve directo a él (el iPhone puede recargar la app al desbloquear)
queueMicrotask(() => { const w = store.get('wo', null); go(w && Date.now() - (w.t || w.start) < 3 * 36e5 ? 'workout' : 'home'); });
// La pantalla no se apaga entrenando: series a mano, descansos, ficha del ejercicio y cámara
wakeInit(() => {
  if (S.running) return 'always';
  const w = view === 'workout' ? store.get('wo', null) : null;
  if (w?.type === 'amrap' && w.amrapStart && amLeft(w) > 0) return 'always';
  return !!rest || view === 'workout' || view === 'session';
}, () => toast('Este móvil no deja que la app mantenga la pantalla encendida. Actualiza iOS a la última versión o pon Ajustes → Pantalla y brillo → Bloqueo automático → Nunca mientras entrenas.', 12000));
if (!store.get('obSeen', false) && !store.get('profile', null)) setTimeout(openOnboarding, 400);
else if (store.get('profile', null) && !store.get('profile', null).h && !store.get('askBody', false)) setTimeout(() => { const p = store.get('profile', null), f = $('baForm'); f.bw.value = p.bw || ''; f.age.value = p.age || ''; $('bodyAsk').showModal(); }, 700);
$('bodyAsk').addEventListener('close', () => {
  store.set('askBody', true); const rv = $('bodyAsk').returnValue; if (rv !== 'ok' && rv !== 'cal') return;
  const f = new FormData($('baForm')), p = store.get('profile', null) || {}, bw = parseFloat(String(f.get('bw') || '').replace(',', '.'));
  Object.assign(p, bodyFields(f)); if (bw > 25 && bw < 300) p.bw = bw; store.set('profile', p); applyBody(); if (view === 'progress') renderProgress();
  if (rv === 'cal') openCalib();
});
// fuera la pantalla de carga cuando la app ya está pintada
{ const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = rm ? 300 : Math.max(0, 3600 - (performance.now() - (window.__boot0 || 0)));
  setTimeout(() => { const b = $('boot'); if (!b) return; b.classList.add('out'); setTimeout(() => document.body.classList.add('enter'), 900); setTimeout(() => { b.remove(); }, 1400); setTimeout(() => document.body.classList.remove('enter'), 2200); }, wait); }
window.__pt = { HL, angleTags, watchGo, watchBack, watchAction, openExercise, blockDone, curBlock, showSetup, RepEngine, HoldEngine, EXERCISES, PROGRAMS, recommend, S, onRep, endSet, go, startWorkout, progPosition, store, exFig, startRest, finishWorkout, planImage, workouts }; // para pruebas

// ---------- Visor 3D de medallas ----------
function fmtAch(d) { return 'Conseguido el ' + new Date(d + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); }
const METAL_C = { bronce: '#ff9c5a', plata: '#9fe9ff', oro: '#ffd54d', platino: '#b98cff' };
let coin = { a: 0, v: 0, drag: false, x: 0, raf: 0 };
function spinLoop() {
  if (!coin.drag) { coin.v *= 0.965; coin.a += coin.v; if (Math.abs(coin.v) < 0.25) { const tgt = Math.round(coin.a / 180) * 180; coin.a += (tgt - coin.a) * 0.08; } }
  $('mdCoin').style.transform = `rotateY(${coin.a}deg) rotateX(${Math.sin(coin.a / 57) * 6}deg)`;
  if ($('medalDlg').open) coin.raf = requestAnimationFrame(spinLoop);
}
function openMedal(id) {
  const a = ACHIEVEMENTS.find(x => x[0] === id); if (!a) return;
  const d = store.get('ach', {})[id], pr = achProg[id] || 0, col = METAL_C[a[3]];
  $('medalDlg').style.setProperty('--mc', d ? col : '#3a4668');
  const layer = medalSVG(a, !!d, pr).replace('class="medal-svg"', 'class="medal-svg edge"');
  $('mdCoin').innerHTML = [-6, -4, -2, 0, 2, 4, 6].map(z => `<div class="face lay" style="transform:translateZ(${z}px)">${layer}</div>`).join('') + `<div class="face front"><div class="mt">${medalSVG(a, !!d, pr)}</div></div><div class="face back"><div class="mt">${d ? medalBackSVG(a, new Date(d + 'T12:00').toLocaleDateString('es-ES')) : medalSVG(a, false, pr)}</div></div>`;
  $('mdTitle').textContent = a[1]; $('mdDesc').textContent = a[2];
  $('mdWhen').textContent = d ? fmtAch(d) : `${Math.round(pr * 100)}% completado · ${a[3][0].toUpperCase() + a[3].slice(1)}`;
  $('mdBurst').innerHTML = d ? Array.from({ length: 22 }, (_, i) => { const ang = i / 22 * Math.PI * 2, r = 110 + Math.random() * 50; return `<i style="--x:${Math.cos(ang) * r}px;--y:${Math.sin(ang) * r}px;animation-delay:${Math.random() * 0.25}s"></i>`; }).join('') : '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  coin = { a: reduce ? 0 : -720, v: 0, drag: false, x: 0, raf: 0 };
  if (!reduce) coin.v = 0; // entra girando y se frena sola
  $('medalDlg').showModal(); cancelAnimationFrame(coin.raf);
  if (!reduce) { const t0 = performance.now(); const intro = t => { const k = Math.min(1, (t - t0) / 1400); coin.a = -720 * Math.pow(1 - k, 3); $('mdCoin').style.transform = `rotateY(${coin.a}deg)`; if (k < 1 && $('medalDlg').open) requestAnimationFrame(intro); else spinLoop(); }; requestAnimationFrame(intro); } else spinLoop();
}
$('medals').addEventListener('click', e => { const m = e.target.closest('[data-ach]'); if (m) openMedal(m.dataset.ach); });
$('mdClose').onclick = () => $('medalDlg').close();
$('medalDlg').addEventListener('close', () => cancelAnimationFrame(coin.raf));
const stg = $('mdStage');
stg.addEventListener('pointerdown', e => { coin.drag = true; coin.x = e.clientX; coin.v = 0; stg.setPointerCapture(e.pointerId); });
stg.addEventListener('pointermove', e => { if (!coin.drag) return; const dx = e.clientX - coin.x; coin.x = e.clientX; coin.a += dx * 0.8; coin.v = dx * 0.8; });
const endDrag = () => { coin.drag = false; }; stg.addEventListener('pointerup', endDrag); stg.addEventListener('pointercancel', endDrag);
// Inclinación de las medallas siguiendo el dedo o el ratón
$('medals').addEventListener('pointermove', e => { const m = e.target.closest('.medal:not(.locked)'); if (!m || e.pointerType === 'touch') return; const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; m.classList.add('tilt'); m.querySelector('.mt').style.transform = `rotateY(${x * 40}deg) rotateX(${-y * 30}deg) scale(1.06)`; });
$('medals').addEventListener('pointerout', e => { const m = e.target.closest('.medal'); if (m && !m.contains(e.relatedTarget)) { m.classList.remove('tilt'); m.querySelector('.mt').style.transform = ''; } });

$('bodyWeek').addEventListener('click', e => { const b = e.target.closest('[data-sex]'); if (!b) return; const p = store.get('profile', {}) || {}; p.sex = b.dataset.sex; store.set('profile', p); renderProgress(); });

// ---------- Pausa entre repeticiones ----------
let rp = null;
function startRepPause(sec, label = 'pausa', onEnd = null) {
  hideRepPause(); const end = Date.now() + sec * 1000; $('repPause').hidden = false; $('rpL').textContent = label;
  const tick = () => { const left = (end - Date.now()) / 1000;
    if (left <= 0) { hideRepPause(); try { navigator.vibrate?.(120); } catch { } if (onEnd) return onEnd(); if (S.voice) speak('Ya'); showCue('¡Siguiente rep!', true, 1200); return; }
    $('rpT').textContent = Math.ceil(left); $('rpRing').style.strokeDashoffset = String(113 * (1 - left / sec)); rp = setTimeout(tick, 100); };
  tick();
}
function hideRepPause() { clearTimeout(rp); rp = null; const el = $('repPause'); if (el) el.hidden = true; }

// ---------- Tipos de serie (bloques de reps + descanso) ----------
// bloque: { reps (0 = al fallo), rest s, drop % de peso, range 'full'|'low'|'high', every s (EMOM) }
const SCHEMES = {
  '3-7': { name: '3-7', make: () => [3, 4, 5, 6, 7].map((r, i, a) => ({ reps: r, rest: i < a.length - 1 ? 15 : 0 })) },
  restpause: { name: 'Rest-pause', make: () => [{ reps: 8, rest: 15 }, { reps: 0, rest: 15 }, { reps: 0, rest: 0 }] },
  cluster: { name: 'Clusters', make: () => Array.from({ length: 4 }, (_, i) => ({ reps: 3, rest: i < 3 ? 20 : 0 })) },
  drop: { name: 'Drop set', make: () => [{ reps: 8, rest: 10 }, { reps: 8, rest: 10, drop: 20 }, { reps: 8, rest: 0, drop: 20 }] },
  '21s': { name: '21s', make: () => [{ reps: 7, rest: 0, range: 'low' }, { reps: 7, rest: 0, range: 'high' }, { reps: 7, rest: 0, range: 'full' }] },
  emom: { name: 'EMOM', make: () => Array.from({ length: 5 }, () => ({ reps: 5, rest: 0, every: 60 })) },
  custom: { name: 'Personalizada', make: () => [{ reps: 5, rest: 15 }, { reps: 5, rest: 0 }] },
};
const RANGE_L = { full: 'completo', low: 'mitad baja', high: 'mitad alta' };
function schemeCtl(it, i, hold) {
  if (hold) return '';
  const t = it.scheme?.type || 'normal';
  return `<label>Tipo de serie<select data-scheme="${i}"><option value="normal">Normal</option>${Object.entries(SCHEMES).filter(([k]) => k !== 'custom').map(([k, v]) => `<option value="${k}" ${t === k ? 'selected' : ''}>${v.name}</option>`).join('')}<option value="custom" ${t === 'custom' ? 'selected' : ''}>Personalizada…</option></select></label>${it.scheme ? `<button type="button" class="btn ghost sm" data-editscheme="${i}">Editar bloques</button>` : ''}`;
}
const blockTxt = b => `${b.reps ? b.reps : 'fallo'}${b.range && b.range !== 'full' ? ' ' + (b.range === 'low' ? '½↓' : '½↑') : ''}${b.drop ? ` <em>−${b.drop}%</em>` : ''}`;
function blocksChips(sc) {
  return sc.blocks.map((b, k) => `<span class="blk">${blockTxt(b)}</span>${k < sc.blocks.length - 1 ? `<span class="brest">${b.every ? 'cada ' + b.every + ' s' : b.rest ? b.rest + ' s' : '·'}</span>` : ''}`).join('');
}
const schemeTotal = sc => sc.blocks.some(b => !b.reps) ? null : sc.blocks.reduce((a, b) => a + b.reps, 0);
function setScheme(i, sc) {
  woMutate(w => { const it = w.items[i]; it.scheme = sc; const tot = sc && schemeTotal(sc); it.sets.forEach(st => { if (!st.done) st.target = sc ? (tot ?? st.target) : repRange(it.reps)[0]; }); });
  renderWorkoutKeepScroll();
}
let schemeEdit = null;
function openSchemeEditor(i) {
  const it = store.get('wo').items[i]; schemeEdit = { i, sc: JSON.parse(JSON.stringify(it.scheme || { type: 'custom', blocks: SCHEMES.custom.make() })) };
  $('scTitle').textContent = `Bloques · ${EX(it.ex).name}`; renderSchemeEditor(); $('schemeDlg').showModal();
}
function renderSchemeEditor() {
  const sc = schemeEdit.sc, emom = sc.blocks.some(b => b.every);
  $('scList').innerHTML = sc.blocks.map((b, k) => `<div class="scrow" data-k="${k}"><span class="n">${k + 1}</span>
    <label>Reps<input data-b="reps" inputmode="numeric" value="${b.reps || ''}" placeholder="fallo"></label>
    <label>${emom ? 'Cada (s)' : 'Descanso s'}<input data-b="${emom ? 'every' : 'rest'}" inputmode="numeric" value="${emom ? b.every : b.rest || 0}"></label>
    <label>Bajar peso<select data-b="drop">${[0, 10, 15, 20, 25, 30, 40, 50].map(v => `<option value="${v}" ${(b.drop || 0) === v ? 'selected' : ''}>${v ? '−' + v + '%' : 'No'}</option>`).join('')}</select></label>
    <label>Recorrido<select data-b="range">${Object.entries(RANGE_L).map(([v, n]) => `<option value="${v}" ${(b.range || 'full') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button type="button" class="hbtn sm" data-brm aria-label="Quitar bloque" ${sc.blocks.length < 2 ? 'disabled' : ''}>✕</button></div>`).join('');
  const tot = schemeTotal(sc); $('scSum').innerHTML = `${blocksChips(sc)}<small>${sc.blocks.length} bloques${tot ? ` · ${tot} reps en total` : ''}. Deja las reps en blanco para «al fallo».</small>`;
}
$('scList').addEventListener('change', e => { const f = e.target.closest('[data-b]'); if (!f) return; const b = schemeEdit.sc.blocks[+f.closest('.scrow').dataset.k], k = f.dataset.b;
  if (k === 'range') { if (f.value === 'full') delete b.range; else b.range = f.value; } else { const v = Math.max(0, parseInt(f.value) || 0); if (v) b[k] = v; else if (k === 'reps' || k === 'rest') b[k] = 0; else delete b[k]; }
  schemeEdit.sc.type = 'custom'; renderSchemeEditor(); });
$('scList').addEventListener('click', e => { if (!e.target.closest('[data-brm]')) return; schemeEdit.sc.blocks.splice(+e.target.closest('.scrow').dataset.k, 1); schemeEdit.sc.type = 'custom'; renderSchemeEditor(); });
$('scAdd').onclick = () => { const bs = schemeEdit.sc.blocks, last = bs.at(-1) || { reps: 5, rest: 15 }; if (!last.rest && !last.every) last.rest = 15; bs.push({ ...last }); schemeEdit.sc.type = 'custom'; renderSchemeEditor(); };
$('scSave').onclick = () => { setScheme(schemeEdit.i, schemeEdit.sc); $('schemeDlg').close(); };
$('scNone').onclick = () => { setScheme(schemeEdit.i, null); $('schemeDlg').close(); };
$('scClose').onclick = () => $('schemeDlg').close();

// Bloques durante la grabación con cámara
function curScheme() { if (!S.ctx) return null; return store.get('wo', null)?.items[S.ctx.i]?.scheme || null; }
function curBlock() { const sc = curScheme(); return sc && S.blk && !S.blk.done ? sc.blocks[S.blk.i] : null; }
function updBlkHud() {
  const el = $('blkHud'); if (!el) return; const sc = curScheme();
  if (!sc || !S.blk) { el.hidden = true; return; }
  const b = sc.blocks[S.blk.i]; el.hidden = false;
  el.innerHTML = S.blk.done ? '<b>Serie completa</b>' : `<small>Bloque ${S.blk.i + 1}/${sc.blocks.length}</small><b>${b.reps ? b.reps + ' reps' : 'Al fallo'}${b.range && b.range !== 'full' ? ' · ' + RANGE_L[b.range] : ''}${b.drop ? ' · −' + b.drop + '% peso' : ''}</b>`;
}
function blockCount() { const b = curBlock(); return b && b.range && b.range !== 'full' ? S.blk.part : S.reps.length - S.blk.base; }
function blockProgress() {
  const b = curBlock(); if (!b) return;
  const n = blockCount(); clearTimeout(S.blkT);
  if (b.reps && n >= b.reps) return blockDone();
  if (!b.reps && n > 0) S.blkT = setTimeout(blockDone, 4000); // al fallo: 4 s sin reps cierra el bloque
}
function blockDone() {
  const sc = curScheme(); if (!sc || S.blk.done) return; clearTimeout(S.blkT);
  const b = sc.blocks[S.blk.i], last = S.blk.i >= sc.blocks.length - 1;
  if (last) { S.blk.done = true; updBlkHud(); speak('Serie completa'); showCue('Serie completa', true, 1800); setTimeout(() => { if (S.reps.length) endSet(); }, 1500); return; }
  const nb = sc.blocks[S.blk.i + 1];
  const secs = b.every ? Math.max(0, Math.round(b.every - (Date.now() - S.blk.t0) / 1000)) : (b.rest || 0);
  const nextTxt = `${nb.reps ? nb.reps + ' reps' : 'al fallo'}${nb.drop ? ', baja un ' + nb.drop + '%' : ''}${nb.range && nb.range !== 'full' ? ', ' + RANGE_L[nb.range] : ''}`;
  const go2 = () => { S.blk.i++; S.blk.base = S.reps.length; S.blk.part = 0; S.blk.t0 = Date.now(); updBlkHud(); speak('Ahora ' + nextTxt); showCue('Ahora ' + nextTxt, true, 1800); };
  if (secs > 0) { speak(`Descansa ${secs} segundos. Después ${nextTxt}`); showCue(`Descanso ${secs} s · después ${nextTxt}`, true, 2200); startRepPause(secs, nb.drop ? 'baja peso' : 'descanso', go2); }
  else go2();
}

// Serie guiada sin cámara (usa la barra inferior)
let guide = null;
function startGuide(i) {
  const w = store.get('wo'), it = w.items[i], j = it.sets.findIndex(s => !s.done); if (j < 0 || !it.scheme) return;
  stopRest(); guide = { i, j, k: 0, phase: 'work', end: 0, sc: it.scheme }; $('restBar').hidden = false; $('restBar').classList.add('guide'); guideShow();
}
function guideShow() {
  const g = guide; if (!g) return; const b = g.sc.blocks[g.k], n = g.sc.blocks.length;
  if (g.phase === 'work') { clearTimeout(g.t); $('restT').textContent = b.reps || '∞'; $('restTr').style.width = (g.k / n * 100) + '%';
    $('restNext').textContent = `Bloque ${g.k + 1}/${n} · ${b.reps ? b.reps + ' reps' : 'al fallo'}${b.drop ? ' · −' + b.drop + '% peso' : ''}${b.range && b.range !== 'full' ? ' · ' + RANGE_L[b.range] : ''}`; $('restSkip').textContent = 'Hecho'; $('restLbl').textContent = 'Ahora · haz estas reps'; g.t0 = Date.now(); }
  else { const left = (g.end - Date.now()) / 1000;
    if (left <= 0) { try { navigator.vibrate?.([150, 80, 150]); } catch { } g.phase = 'work'; g.k++; return guideShow(); }
    $('restT').textContent = mmss(left); $('restLbl').textContent = 'Descanso entre bloques'; $('restNext').textContent = `Luego bloque ${g.k + 2}/${n} · ${g.sc.blocks[g.k + 1]?.reps || 'al fallo'} reps`; $('restSkip').textContent = 'Seguir ya'; g.t = setTimeout(guideShow, 250); }
}
function guideNext() {
  const g = guide, b = g.sc.blocks[g.k];
  if (g.phase === 'rest') { g.end = 0; return guideShow(); }
  if (g.k >= g.sc.blocks.length - 1) { const tot = schemeTotal(g.sc); clearTimeout(g.t); guide = null; $('restBar').classList.remove('guide');
    woMutate(w => { const st = w.items[g.i].sets[g.j]; st.done = true; if (st.reps == null && tot) st.reps = tot; }); renderWorkoutKeepScroll(); startRest(store.get('wo'), g.i, g.j); return; }
  const secs = b.every ? Math.max(0, Math.round(b.every - (Date.now() - g.t0) / 1000)) : (b.rest || 0);
  if (secs > 0) { g.phase = 'rest'; g.end = Date.now() + secs * 1000; guideShow(); } else { g.k++; guideShow(); }
}

/* ---------- AMRAP: tantas rondas como puedas en X minutos ---------- */
const AMRAP_MIN = [5, 6, 8, 10, 12, 15, 18, 20, 25, 30];
function startAmrap(tpl) {
  const wo = { type: 'amrap', min: +tpl.min || 12, amrapStart: null, rounds: 0, pos: 0, prog: null, custom: tpl.id, progName: `AMRAP ${+tpl.min || 12} min`, disc: EX(tpl.items[0]?.ex)?.disc[0] || 'hipertrofia', name: tpl.name, start: Date.now(), cur: 0,
    items: tpl.items.map(it => ({ ex: it.ex, reps: String(it.reps), rest: 0, kg: null, sets: [] })) };
  store.set('wo', wo); stopRest(); go('workout');
}
const amLeft = w => w.amrapStart ? w.min * 60000 - (Date.now() - w.amrapStart) : w.min * 60000;
const amTarget = it => parseInt(it.reps) || 10;
function amrapScore(w) {
  const extra = w.items.slice(0, w.pos).reduce((a, it) => a + amTarget(it), 0);
  const prev = workouts().filter(x => x.amrap && x.name === w.name && x.amrap.min === w.min).map(x => x.amrap.rounds * 1000 + x.amrap.extra);
  return { min: w.min, rounds: w.rounds, extra, best: prev.length ? Math.max(...prev) : null };
}
function amrapDone(i, reps, score, kg) {
  let newRound = false;
  const w = woMutate(w => { const it = w.items[i]; if (!it) return; it.sets.push({ kg: kg ?? it.kg ?? null, reps: reps ?? amTarget(it), score: score ?? null, done: true, round: w.rounds + 1, prev: null, target: amTarget(it) });
    if (i === w.pos) { w.pos++; if (w.pos >= w.items.length) { w.pos = 0; w.rounds++; newRound = true; } } });
  try { navigator.vibrate?.(newRound ? [120, 60, 120, 60, 200] : 60); } catch { }
  if (newRound) speakWo(`Ronda ${w.rounds}`); else if (w) speakWo(EX(w.items[w.pos].ex).name);
  if (view === 'workout') renderWorkout();
}
function speakWo(t) { if (!S.voice || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.speak(u); } catch { } }
function renderAmrap(w) {
  const dc = DISC(w.disc)?.color || COL.cy, started = !!w.amrapStart, left = amLeft(w), it = w.items[w.pos], e = EX(it.ex), hold = e.mode === 'hold';
  $('woProg').textContent = w.progName; $('woName').textContent = w.name;
  const circuit = w.items.map((x, k) => { const ex = EX(x.ex), h = ex.mode === 'hold';
    return `<div class="amrow ${started && k === w.pos ? 'on' : ''} ${started && k < w.pos ? 'ok' : ''}" data-i="${k}"><span class="amn">${k + 1}</span>${exFig(ex, dc)}<div><b>${esc(ex.name)}</b><span>${amTarget(x)} ${h ? 's' : 'reps'}</span></div>${ex.loaded ? `<label class="amkg"><input inputmode="decimal" data-amkg="${k}" value="${x.kg ?? ''}" placeholder="kg" aria-label="Kilos ${esc(ex.name)}"></label>` : ''}</div>`; }).join('');
  let html = `<div class="amclock ${started ? '' : 'idle'}" style="--dc:${dc}"><small>${started ? (left > 0 ? 'Tiempo restante' : '¡Tiempo!') : `AMRAP · ${w.min} minutos`}</small><span class="num" id="amT">${mmss(Math.max(0, (started ? left : w.min * 60000)) / 1000)}</span>
    <div class="amtr"><i id="amTr" style="width:${started ? Math.min(100, (1 - left / (w.min * 60000)) * 100) : 0}%"></i></div>
    <div class="amsc"><div><small>Rondas</small><span class="num" id="amR">${w.rounds}</span></div><div><small>Reps extra</small><span class="num">${w.items.slice(0, w.pos).reduce((a, x) => a + amTarget(x), 0)}</span></div><div><small>Ejercicio</small><span class="num">${w.pos + 1}/${w.items.length}</span></div></div></div>`;
  if (!started) html += `<button class="btn pri big amgo" id="amGo">${ICON.play}Empezar AMRAP</button><p class="note" style="text-align:center">Cuenta atrás de 3 s. Al acabar cada ejercicio pulsa «Hecho» o deja que la cámara cuente las reps y pase sola al siguiente.</p>`;
  else if (left > 0) html += `<div class="exc now amnow" data-i="${w.pos}" style="--dc:${dc}"><span class="eyebrow">Ahora · ronda ${w.rounds + 1}</span>
      <div class="exh">${exFig(e, dc)}<div><b>${esc(e.name)}</b><span>${it.kg ? kgf(it.kg) + ' kg · ' : ''}${esc(e.group)}</span></div><span class="cnt amreps">${amTarget(it)}<small>${hold ? 's' : 'reps'}</small></span></div>
      <div class="exf"><button class="btn pri big" data-amdone="${w.pos}">${ICON.check}Hecho</button><button class="btn" data-amcam="${w.pos}">${ICON.cam}Contar con cámara</button></div>
      <p class="note">Después: ${esc(EX(w.items[(w.pos + 1) % w.items.length].ex).name)}</p></div>`;
  html += `<div class="wosec"><span class="eyebrow">Circuito · ${w.items.length} ${w.items.length === 1 ? 'ejercicio' : 'ejercicios'}</span></div><div class="amlist">${circuit}</div>`;
  $('woList').innerHTML = html;
  const tot = w.items.length * Math.max(1, w.rounds + 1); $('woBar').style.width = (started ? Math.min(100, (1 - left / (w.min * 60000)) * 100) : 0) + '%';
  $('amGo')?.addEventListener('click', () => { woMutate(x => { x.amrapStart = Date.now() + 3000; x.start = Date.now(); }); speakWo('Tres, dos, uno'); renderWorkout(); });
  clearInterval(clockT); let lastS = -1;
  const tick = () => { const x = store.get('wo', null); if (!x || x.type !== 'amrap' || view !== 'workout') return; const el = Date.now() - x.start; $('woClock').textContent = mmss(el / 1000);
    if (!x.amrapStart) return; const l = amLeft(x), pre = x.amrapStart - Date.now();
    if (pre > 0) { $('amT').textContent = Math.ceil(pre / 1000); $('amT').parentElement.dataset.pre = 1; return; } delete $('amT').parentElement.dataset.pre;
    $('amT').textContent = mmss(Math.max(0, l) / 1000); $('amTr').style.width = Math.min(100, (1 - l / (x.min * 60000)) * 100) + '%';
    const sec = Math.ceil(l / 1000); if (sec !== lastS) { lastS = sec; if (sec === 60) speakWo('Último minuto'); if (sec <= 3 && sec > 0) speakWo(String(sec)); $('amT').parentElement.classList.toggle('late', sec <= 30); }
    if (l <= 0) { clearInterval(clockT); try { navigator.vibrate?.([300, 100, 300]); } catch { } speakWo('¡Tiempo!'); $('amT').parentElement.querySelector('small').textContent = '¡Tiempo!'; document.querySelector('.amnow')?.remove(); setTimeout(() => { if (store.get('wo', null)?.type === 'amrap') amrapFinish(); }, 1200); } };
  tick(); clockT = setInterval(tick, 250);
}
function amrapFinish() {
  const w = store.get('wo', null); if (!w) return;
  if (!w.items.some(it => it.sets.length)) { amrapDone(w.pos, 0); }
  finishWorkout();
}
$('woList').addEventListener('click', e => {
  const w = store.get('wo', null); if (!w || w.type !== 'amrap') return;
  const d = e.target.closest('[data-amdone]'), c = e.target.closest('[data-amcam]');
  if (d) { if (!w.amrapStart || Date.now() < w.amrapStart || amLeft(w) <= 0) return; amrapDone(+d.dataset.amdone); }
  else if (c) { const i = +c.dataset.amcam, it = w.items[i]; openExercise(it.ex, { i, j: it.sets.length, kg: it.kg, reps: it.reps, amrap: true, target: amTarget(it) }); }
});
$('woList').addEventListener('change', e => {
  const k = e.target.closest('[data-amkg]'); if (!k) return; const v = parseFloat(k.value.replace(',', '.'));
  woMutate(w => { if (w.items[+k.dataset.amkg]) w.items[+k.dataset.amkg].kg = isNaN(v) ? null : v; });
});

/* ---------- Informe de sesión (PDF por impresión) ---------- */
function printReport({ rec, prs, ml }) {
  const t0 = new Date(rec.start || rec.ts - rec.dur), when = t0.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + t0.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const prof = store.get('profile', null) || {};
  const byEx = []; rec.sets.forEach(s => { let g = byEx.find(x => x.ex === s.ex); if (!g) byEx.push(g = { ex: s.ex, sets: [] }); g.sets.push(s); });
  const reps = rec.sets.reduce((a, s) => a + (EX(s.ex).mode === 'hold' ? 0 : s.reps), 0);
  const sc = v => v == null ? '<span class="rp-dim">–</span>' : `<b style="color:${v >= 80 ? '#1a9e55' : v >= 60 ? '#c98a00' : '#d1344b'}">${v}</b>`;
  const fixes = []; rec.sets.forEach(s => { if (s.fix && !fixes.some(f => f.fix === s.fix)) fixes.push({ ex: s.ex, fix: s.fix }); });
  const exRows = byEx.map(g => { const e = EX(g.ex), hold = e.mode === 'hold', best = g.sets.filter(s => s.kg && s.reps).reduce((m, s) => Math.max(m, e1rm(s.kg, s.reps)), 0), vol = hold ? 0 : g.sets.reduce((a, s) => a + s.kg * s.reps, 0);
    return `<section class="rp-ex"><div class="rp-exh"><b>${esc(e.name)}</b><span>${esc(e.group || '')}${vol ? ` · ${kgf(vol)} kg de volumen` : ''}${best ? ` · 1RM estimado ${kgf(Math.round(best * 10) / 10)} kg` : ''}</span></div>
      <table><colgroup><col style="width:11%"><col style="width:17%"><col style="width:12%"><col style="width:13%"><col></colgroup><thead><tr><th>Serie</th><th>Peso</th><th>${hold ? 'Tiempo' : 'Reps'}</th><th>Técnica</th><th>Corrección principal</th></tr></thead><tbody>${g.sets.map((s, i) => `<tr><td>${i + 1}</td><td>${s.kg ? kgf(s.kg) + ' kg' : 'corporal'}</td><td>${s.reps}${hold ? ' s' : ''}</td><td>${sc(s.score)}</td><td>${s.fix ? esc(s.fix) : s.score != null ? 'Sin correcciones' : '<span class="rp-dim">Sin cámara</span>'}</td></tr>`).join('')}</tbody></table></section>`; }).join('');
  const k = (l, v, u) => `<div><small>${l}</small><b>${v}</b><span>${u}</span></div>`;
  $('printRep').innerHTML = `<header class="rp-top"><div class="rp-brand">${document.querySelector('.brand svg').outerHTML}<span>REPSCOPE</span></div><div class="rp-meta">Informe de sesión<br><small>${esc(when)}</small></div></header>
    <h1>${esc(rec.name)}</h1>${rec.progName ? `<p class="rp-sub">${esc(rec.progName)}${prof.level ? ` · ${esc(prof.level)}` : ''}</p>` : ''}
    <div class="rp-kpis">${k('Duración', mmss(rec.dur / 1000), 'min')}${k('Entrenando', mmss((rec.activeMs ?? rec.dur) / 1000), 'min')}${k('Descanso', mmss((rec.restMs || 0) / 1000), 'min')}${k('Series', rec.nSets, 'hechas')}${k('Reps', reps, 'totales')}${k('Volumen', kgf(rec.vol), 'kg')}${k('Técnica', rec.tech ?? '–', rec.tech != null ? 'media /100' : 'sin cámara')}</div>
    ${rec.amrap ? `<p class="rp-amrap">AMRAP ${rec.amrap.min} min: <b>${rec.amrap.rounds} ${rec.amrap.rounds === 1 ? 'ronda' : 'rondas'}${rec.amrap.extra ? ` + ${rec.amrap.extra} reps` : ''}</b></p>` : ''}
    ${prs.length ? `<div class="rp-prs"><b>${prs.length === 1 ? 'Nuevo récord' : prs.length + ' récords nuevos'}</b>${prs.map(p => `<span>${esc(EX(p.ex).name)}: ${kgf(p.kg)} kg × ${p.reps} (+${kgf(Math.round(p.d * 10) / 10)} kg de 1RM estimado)</span>`).join('')}</div>` : ''}
    ${rec.plan?.length ? `<h2>Plan para la próxima sesión</h2><table class="rp-plan"><colgroup><col style="width:23%"><col style="width:22%"><col style="width:27%"><col style="width:28%"></colgroup><thead><tr><th>Ejercicio</th><th>Próxima sesión</th><th>Biometría</th><th>Motivo</th></tr></thead><tbody>${rec.plan.map(P => { const bi = [['Técnica', P.bio.avg != null ? sc(P.bio.avg) : null], ['Válidas', P.bio.valid != null ? `${P.bio.valid}/${P.bio.reps}` : null], ['Rango', P.bio.rom != null ? P.bio.rom + '%' : null], ['Caída vel.', P.bio.loss != null ? P.bio.loss + '%' : null], ['Espalda', P.bio.back != null ? kgf(P.bio.back) + ' cm' : null]].filter(x => x[1] != null);
      return `<tr><td><b>${esc(P.name)}</b></td><td><b style="color:${{ up: '#1a9e55', keep: '#0a7fa8', down: '#d1344b' }[P.k]}">${{ up: '▲', keep: '=', down: '▼' }[P.k]} ${esc(P.t)}</b></td><td class="rp-bio">${bi.length ? bi.map(([l, v]) => `<span>${l}: <b>${v}</b></span>`).join('') : '<span class="rp-dim">Sin cámara</span>'}</td><td>${esc(P.why)}${P.cmp?.rm ? ` · 1RM ${P.cmp.rm > 0 ? '+' : ''}${kgf(P.cmp.rm)} kg` : ''}</td></tr>`; }).join('')}</tbody></table>` : ''}
    <h2>Ejercicios</h2>${exRows}
    <div class="rp-cols"><div><h2>Músculos trabajados</h2><div class="rp-body">${bodyOf(ml.rel)}</div><p class="rp-mus">${Object.entries(ml.raw).sort((a, b) => b[1] - a[1]).map(([m, v]) => `${esc(MNAME[m])} (${kgf(v)})`).join(' · ')}</p></div>
    <div><h2>Próxima sesión</h2>${fixes.length ? `<ol>${fixes.slice(0, 3).map(f => `<li><b>${esc(EX(f.ex).name)}:</b> ${esc(f.fix)}</li>`).join('')}</ol>` : '<p>Mantén la técnica y sube peso o reps en los ejercicios donde completaste todas las series.</p>'}</div></div>
    <footer>Generado por REPSCOPE · ${esc(new Date().toLocaleDateString('es-ES'))}</footer>`;
  // print() en el mismo toque: Safari en iPhone ignora la impresión si llega después (setTimeout)
  const title = document.title; document.title = `REPSCOPE ${rec.d} ${rec.name}`;
  window.addEventListener('afterprint', () => { document.title = title; }, { once: true });
  if (typeof window.print !== 'function') { document.title = title; toast('Este navegador no permite guardar en PDF. Usa «Compartir».'); return; }
  try { window.print(); } catch { document.title = title; toast('No se pudo abrir la impresión. Prueba desde Safari.'); }
}

/* ---------- Demo del ejercicio ---------- */
function renderDemo(ex) {
  const d = $('demo'), off = !ex.nocam && store.get('demoOff', false), m = EX_MUSCLES[ex.id] || { p: [], s: [] }, col = DISC(ex.disc[0]).color, hold = ex.mode === 'hold';
  const lv = Object.fromEntries(MUSCLES.map(x => [x.id, m.p.includes(x.id) ? 1 : m.s.includes(x.id) ? 0.45 : 0]));
  const fig = ex.nodemo ? '' : maniSVG(ex), use3d = !ex.nodemo;
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('cómo hacer ' + ex.name + ' técnica');
  d.className = 'demo' + (off ? ' off' : '');
  d.innerHTML = `<div class="dh"><h3>Cómo se hace</h3><span style="display:flex;gap:8px">${ex.nocam ? '' : `<button type="button" id="demoTg">${off ? 'Ver demo' : 'Ocultar'}</button>`}</span></div>
    ${ex.nocam ? `<p class="dnocam">${ICON.cam}<span>Este ejercicio no se analiza con cámara. Síguelo con la demo y apunta ${ex.mode === 'hold' ? 'los segundos' : 'kilos y reps'} en tu entreno.</span></p>` : ''}
    ${ex.nodemo ? '' : `<div class="dg"><div class="dfig${use3d ? ' m3d' : ''}"><span class="dph">${esc(ex.phases[0])}</span>${fig}${use3d ? '<canvas class="d3c"></canvas><svg class="d3cue"></svg><span class="d3load">Cargando 3D…</span>' : ''}<span class="dtempo">${hold ? `Aguanta ${ex.target} s` : 'Ritmo: 2 s en cada fase'}</span></div></div>`}
    <div class="drow"><div class="dmus">${bodyOf(lv, k => lv[k] ? (lv[k] === 1 ? '#c6ff3d' : '#c6ff3d66') : null, backFirst(m))}<p>${m.p.map(k => esc(MNAME[k])).join(', ')}${m.s.length ? `<br><span style="opacity:.7">y ${m.s.map(k => esc(MNAME[k]).toLowerCase()).join(', ')}</span>` : ''}</p></div>
    <ol>${ex.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
    <a class="dvid" href="${yt}" target="_blank" rel="noopener">${ICON.play}<span>Ver vídeos de ejemplo en YouTube</span></a>${use3d ? `<p class="dcred">Modelo 3D basado en <a href="https://sketchfab.com/3d-models/free-base-model-fit-male-type-character-5fba35bf8057445c826c0e2debfcc9ef" target="_blank" rel="noopener">«Free Base Model - Fit Male Type Character»</a> de <a href="https://sketchfab.com/michael.fry" target="_blank" rel="noopener">Michael Fry</a>, licencia <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Esqueleto de Mixamo (Adobe).</p>` : ''}`;
  if (!ex.nocam) $('demoTg').onclick = () => { store.set('demoOff', !off); renderDemo(ex); };
  $('tips').closest('.sec').hidden = !off;
  startAnim();
}

/* ---------- Maniquí 3D de la demo ---------- */
// Ángulo de cámara por figura: 0 = de frente, 90 = de perfil. ex.ang lo sobreescribe.
const MANI_ANG = { squat: 35, ohs: 30, swing: 115, rdl: 50, deadlift: 125, pull: 70, press: 25, raise: 20, pullup: 20, pulldown: 25, bench: 55, curl: 30, pushdown: 35, frenchpress: 60,
  row: 55, cablerow: 60, invrow: 60, pushup: 55, dip: 40, pike: 60, lunge: 40, pistol: 45, legpress: 65, hack: 55, legext: 65, legcurl: 65, thrust: 60, bridge: 60, plank: 55, lsit: 55,
  handstand: 45, frontlever: 60, planche: 55, muscleup: 55, snatch: 75, clean: 75, calf: 40, legraise: 55, jerk: 70, adduct: 25, abduct: 25,
  fly: 18, flyhi: 18, flylo: 18, cablepress: 50, seatpress: 55, seatfly: 40, revfly: 150, revflystand: 150, facepull: 60, frontraise: 55, seatcalf: 70, seatcurl: 65, kickback: 55, carry: 20, shrug: 15, hollow: 60, standcurl: 70, nordic: 75 };
const SEAT3 = (kx, ax) => { const j = { h: [0, 22, -4] }; for (const [s, g] of [['L', -1], ['R', 1]]) Object.assign(j, { ['s' + s]: [7.2 * g, 32, -5], ['e' + s]: [10 * g, 46, -3], ['w' + s]: [11 * g, 58, 1], ['h' + s]: [4.6 * g, 60, 0], ['k' + s]: [kx * g, 61, 18], ['a' + s]: [ax * g, 78, 21] }); return { j3: j }; };
// brazos por dirección: [fuera, abajo, delante] del brazo y del antebrazo (lado derecho; el izquierdo en espejo)
const ARM3 = (j, du, df) => {
  const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, u = n(du), f = n(df);
  for (const [s, g] of [['L', -1], ['R', 1]]) { const sh = j['s' + s], e = [sh[0] + g * u[0] * 14, sh[1] + u[1] * 14, sh[2] + u[2] * 14]; j['e' + s] = e; j['w' + s] = [e[0] + g * f[0] * 12.5, e[1] + f[1] * 12.5, e[2] + f[2] * 12.5]; }
  return { j3: j };
};
const STAND0 = (lean = 2) => { const j = { h: [0, 12, lean + 1] }; for (const [s, g] of [['L', -1], ['R', 1]]) Object.assign(j, { ['s' + s]: [7.2 * g, 22, lean], ['h' + s]: [4.6 * g, 50, 0], ['k' + s]: [5.4 * g, 70, 1], ['a' + s]: [5.4 * g, 90, 0] }); return j; };
const SEAT0 = (lean = -5) => { const j = SEAT3(6, 6).j3; j.h = [0, 22, lean + 1]; for (const s of ['L', 'R']) j['s' + s][2] = lean; return j; };
const STANDA = (du, df, lean) => ARM3(STAND0(lean), du, df), SEATA = (du, df, lean) => ARM3(SEAT0(lean), du, df);
const SEATCALF = up => { const j = SEAT3(6, 6).j3; for (const s of ['L', 'R']) { j['k' + s][1] -= up; j['a' + s][1] -= up; j['w' + s] = [j['k' + s][0], j['k' + s][1] - 2, j['k' + s][2] - 2]; j['e' + s] = [j['s' + s][0] * 1.4, 46, 4]; } return { j3: j }; };
// sentadilla hack: espalda en el respaldo inclinado 30°, que se desliza por los raíles; pies fijos en la plataforma y manos en las asas de los hombros
const HACK = (hip, kn) => { const [y, z] = hip, u = [-.866, -.5], at = (d, f = 0) => [y + u[0] * d - f * .5, z + u[1] * d + f * .866], j = { h: [0, ...at(38, 1)] };
  for (const [s, g] of [['L', -1], ['R', 1]]) Object.assign(j, { ['s' + s]: [7.2 * g, ...at(28)], ['e' + s]: [12 * g, ...at(16, 5)], ['w' + s]: [9.5 * g, ...at(26, 12)], ['h' + s]: [4.6 * g, y, z], ['k' + s]: [6 * g, ...kn], ['a' + s]: [5.6 * g, 86, 19] });
  return { j3: j }; };
const MANI_3D = {
  hack: [HACK([57.3, -6.5], [67.9, 10.4]), HACK([72, 2], [66, 21])],
  adduct: [SEAT3(17, 18), SEAT3(5.5, 5.5)], abduct: [SEAT3(5.5, 5.5), SEAT3(17, 18)],
  // cruce de poleas a media altura, desde arriba y desde abajo: brazos casi rectos, se juntan delante
  fly: [STANDA([.25, .3, 1], [-.8, .05, 1], 3), STANDA([1, .25, -.1], [1, .05, .25], 3)],
  flyhi: [STANDA([.25, .9, .7], [-.55, .7, .6], 4), STANDA([1, -.4, -.1], [1, -.25, .2], 4)],
  flylo: [STANDA([.25, -.05, 1], [-.6, -.45, .9], 2), STANDA([.9, .9, 0], [.75, .8, .3], 2)],
  // press de pecho en polea (de pie) y en máquina (sentado)
  cablepress: [STANDA([.15, .15, 1], [-.3, .05, 1], 3), STANDA([.6, .5, -.65], [.1, -.05, 1], 3)],
  seatpress: [SEATA([.2, .1, 1], [-.12, 0, 1]), SEATA([.7, .35, -.6], [.05, -.05, 1])],
  // contractora (pec deck): codos a 90°, los brazos se cierran delante
  seatfly: [SEATA([.15, .08, 1], [0, -1, .15]), SEATA([1, .05, -.15], [0, -1, .1])],
  // pájaro en máquina / en polea: de delante hacia fuera con los brazos casi rectos
  revfly: [SEATA([.15, .05, 1], [-.1, .05, 1], -2), SEATA([1, .05, -.2], [1, .05, -.05], -2)],
  revflystand: [STANDA([.15, .1, 1], [-.1, .05, 1], 4), STANDA([1, .1, -.2], [1, .05, -.05], 4)],
  // face pull: de brazos estirados a manos junto a las orejas con codos altos
  facepull: [STANDA([.15, -.25, 1], [0, -.05, 1], 1), STANDA([1, -.1, -.3], [-.45, -.6, .65], 1)],
  // elevación frontal en polea baja
  frontraise: [STANDA([.12, 1, .12], [.04, 1, .1], 1), STANDA([.12, -.05, 1], [.04, -.05, 1], 1)],
  seatcalf: [SEATCALF(0), SEATCALF(3)],
};
// Demo 3D con humanoide real (el maniquí SVG queda solo de reserva si el móvil no tiene WebGL)
const BAD3D = { torso: ['Hips', 'Spine', 'Spine1', 'Spine2'] };
const badBones = js => js.flatMap(j => { if (BAD3D[j]) return BAD3D[j]; const m = j.endsWith('L') ? 'Right' : 'Left', b = j[0]; return { k: ['UpLeg', 'Leg'], e: ['Arm', 'ForeArm'], s: ['Shoulder', 'Arm'], h: ['UpLeg'], a: ['Leg', 'Foot'], w: ['ForeArm', 'Hand'] }[b]?.map(x => m + x) || []; });
let d3 = null, d3Mod = null;
function draw3D(box, ex, k, ph, err) {
  const cv = box.querySelector('.d3c'); if (!cv) return;
  if (!d3Mod) { d3Mod = import('./mani3d.js').catch(e => { console.warn(e); box.classList.remove('m3d'); }); return; }
  if (!d3 || d3.cv !== cv) {
    if (d3?.inst) { d3.inst.r.dispose(); d3.inst.r.forceContextLoss?.(); }
    d3 = { cv, inst: null }; d3Mod.then(m => { if (d3.cv === cv && m) d3.inst = new m.Demo3D(cv); }); return;
  }
  if (!d3.inst) return;
  window.__d3 = d3.inst;   const out = {}; maniInner(ex, k, { ph, err, out }); out.bad = badBones(out.bad);
  if (!d3.inst.frame(out, EX_MUSCLES[ex.id] || { p: [], s: [] })) return;
  box.querySelector('.d3load')?.remove();
  const sv = box.querySelector('.d3cue'), w = d3.inst.w, h = d3.inst.h; if (!w || !h) return; sv.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const c = out.cue, p = c && d3.inst.screen(c.j);
  if (!p) { sv.innerHTML = ''; return; }
  // el rótulo se parte en líneas cortas y va en el hueco que menos tape del cuerpo y de las manos; solo se recoloca al cambiar de aviso
  const fs = 13, lh = 16, lines = c.t.split(' ').reduce((a, x) => { const l = a.at(-1); if (l && (l + ' ' + x).length <= 15) a[a.length - 1] = l + ' ' + x; else a.push(x); return a; }, []);
  const tw = Math.max(...lines.map(l => l.length)) * fs * .56 + 16, th = lines.length * lh + 10, key = ex.id + c.t + w;
  if (d3.key !== key) {
    d3.key = key; const S = n => d3.inst.screen(n), pts = [];
    for (const [a, b, r] of [['h', 'h', 20], ['sL', 'sR', 14], ['hL', 'hR', 16], ...['L', 'R'].flatMap(s => [['s' + s, 'h' + s, 14], ['s' + s, 'e' + s, 12], ['e' + s, 'w' + s, 12], ['w' + s, 'w' + s, 20], ['h' + s, 'k' + s, 13], ['k' + s, 'a' + s, 11], ['a' + s, 'a' + s, 16]])]) { const p0 = S(a), p1 = S(b); if (p0 && p1) for (let i = 0; i <= 6; i++) pts.push([p0[0] + (p1[0] - p0[0]) * i / 6, p0[1] + (p1[1] - p0[1]) * i / 6, r]); }
    let best = 1e9;
    for (let y = 38; y <= h - th - 30; y += 8) for (const x of [8, 20, w - tw - 20, w - tw - 8]) {
      const over = pts.reduce((n, [a, b, r]) => n + (a > x - r && a < x + tw + r && b > y - r && b < y + th + r), 0), sc = over * 60 + Math.hypot(x + tw / 2 - p[0], y + th / 2 - p[1]);
      if (sc < best) { best = sc; d3.lab = [x, y]; }
    }
  }
  const [bx, by] = d3.lab, ex_ = Math.max(bx, Math.min(bx + tw, p[0])), ey_ = Math.max(by, Math.min(by + th, p[1]));
  sv.innerHTML = `<path d="M${p[0]} ${p[1]}L${ex_} ${ey_}" stroke="${c.col}" stroke-width="1.5"/><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="none" stroke="${c.col}" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${c.col}"/><rect x="${bx}" y="${by}" width="${tw}" height="${th}" rx="7" fill="#07101f" fill-opacity=".9" stroke="${c.col}" stroke-width="1.5"/><text font-size="${fs}" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="${c.col}">${lines.map((l, i) => `<tspan x="${bx + 8}" y="${by + 17 + i * lh}">${esc(l)}</tspan>`).join('')}</text>`;
}
const MANI_PITCH = { adduct: .55, abduct: .55 };
const KB2 = ['swing', 'squat', 'rdl', 'deadlift', 'legraise'];
// Levantamientos técnicos: secuencia de fotogramas (perfil, mirando a +x) para que la barra siga su trayectoria real
const KS = (h, s, e, w, hp, k, a, k2, a2) => k2 ? { h, s, e, w, hp, k, a, k2, a2 } : { h, s, e, w, hp, k, a };
const PULL1 = [KS([63, 37], [59, 45], [57, 58], [55, 72], [36, 64], [56, 74], [48, 90]), KS([59, 28], [56, 36], [55, 50], [54, 63], [34, 56], [50, 72], [48, 90]),
  KS([48, 14], [46, 23], [47, 36], [48, 50], [40, 52], [52, 71], [48, 90]), KS([42, 12], [42, 21], [44, 34], [47, 48], [45, 50], [48, 70], [50, 88])];
const SW_TOP = KS([50, 12], [50, 22], [60, 25], [70, 27], [50, 50], [51, 70], [50, 90]);
const MANI_KEYS = {
  swing: { loop: true, ph: [0, 1, 2, 3, 0], keys: [SW_TOP, KS([51, 13], [50, 23], [55, 35], [57, 46], [49, 51], [51, 70], [50, 90]),
    KS([64, 27], [58, 33], [52, 46], [46, 58], [38, 53], [48, 70], [48, 90]), KS([57, 16], [54, 25], [58, 37], [63, 47], [46, 51], [50, 70], [50, 90]), SW_TOP] },
  snatch: { ph: [0, 0, 1, 1, 1, 2, 2, 3], keys: [...PULL1, KS([43, 19], [41, 28], [35, 19], [49, 24], [40, 58], [54, 72], [48, 90]), KS([45, 27], [43, 36], [39, 26], [47, 15], [38, 64], [57, 72], [48, 90]),
    KS([50, 36], [48, 44], [44, 32], [42, 20], [34, 66], [58, 66], [48, 90]), KS([48, 14], [48, 24], [46, 12], [44, 1], [47, 52], [50, 71], [48, 90])] },
  clean: { ph: [0, 0, 1, 1, 1, 2, 3], keys: [...PULL1, KS([46, 20], [44, 29], [44, 27], [50, 34], [41, 58], [54, 72], [48, 90]),
    KS([51, 33], [48, 42], [60, 44], [53, 39], [34, 66], [58, 66], [48, 90]), KS([49, 13], [48, 22], [58, 25], [53, 19], [46, 52], [50, 71], [48, 90])] },
  jerk: { ph: [0, 1, 1, 2, 3], keys: [KS([50, 12], [50, 22], [58, 26], [54, 18], [50, 50], [52, 70], [50, 90], [48, 70], [48, 90]), KS([50, 18], [50, 28], [58, 32], [54, 24], [50, 56], [58, 72], [50, 90], [56, 72], [48, 90]),
    KS([47, 11], [50, 21], [56, 18], [56, 9], [50, 49], [51, 69], [51, 88], [49, 69], [49, 88]), KS([50, 22], [50, 32], [48, 18], [46, 6], [50, 58], [62, 72], [68, 90], [40, 76], [28, 90]),
    KS([50, 12], [50, 22], [49, 9], [48, -2], [50, 50], [51, 70], [50, 90], [49, 70], [49, 90])] },
  muscleup: { ph: [0, 1, 2, 3], keys: [KS([53, 22], [50, 28], [50, 17], [50, 6], [48, 55], [50, 71], [50, 86]), KS([42, 5], [44, 12], [40, 17], [50, 6], [46, 40], [52, 55], [52, 70]),
    KS([56, -3], [52, 3], [42, 0], [50, 6], [46, 30], [50, 46], [48, 60]), KS([53, -25], [51, -17], [51, -5], [50, 6], [48, 13], [50, 29], [50, 44])] },
};
// la demo puede llevar una variante propia (máquina, polea, banco…) distinta de la figura que usa la cámara
const rigOf = ex => RIGS[DEMO_OF[ex.id]];
const demoErr = ex => { const r = rigOf(ex); return r ? (r.bad === 0 || (r.q && r.like === 'curl') ? null : MANI_ERR[r.like || r.fig]) : MANI_ERR[DEMO_FIG[ex.id] || ex.fig]; };
const maniCache = {};
// Esqueleto 3D [lateral, vertical, adelante] a partir de la pose 2D (perfil o frente)
function mani3D(p, front, fig, eq, grip) {
  if (p.j3) return Object.fromEntries(Object.entries(p.j3).map(([k, v]) => [k, [...v]]));
  const J = {};
  if (front) {
    const v = (q, f = 0) => [q[0] - 50, q[1], f];
    for (const s of ['L', 'R']) { J['s' + s] = v(p['s' + s]); J['e' + s] = v(p['e' + s], 1); J['w' + s] = v(p['w' + s], 2); J['h' + s] = v(p['h' + s]); J['k' + s] = v(p['k' + s], 1); J['a' + s] = v(p['a' + s]); }
    J.h = v(p.h, .5);
  } else {
    const two = (eq === 'kettlebell' && KB2.includes(fig)) || grip === 'goblet', barW = eq === 'barra' && !['pushup', 'dip', 'plank', 'pike'].includes(fig);
    if (grip) { const [x, y] = p.s, G = { back: [[-9, 6], [-4, -1]], rack: [[10, 4], [5, -2]], goblet: [[5, 13], [6, 7]] }[grip]; p = { ...p, e: [x + G[0][0], y + G[0][1]], w: [x + G[1][0], y + G[1][1]] }; }
    const v = (q, l) => [l, q[1], q[0] - 50];
    J.h = v(p.h, 0);
    for (const [s, sg] of [['L', -1], ['R', 1]]) {
      J['s' + s] = v(p.s, 7.2 * sg); J['e' + s] = v(p.e, (two ? 6 : barW ? 9 : 8) * sg); J['w' + s] = v(p.w, (two ? 1.8 : barW ? 10 : 7.4) * sg);
      J['h' + s] = v(p.hp, 4.6 * sg); J['k' + s] = v(p.k, 5 * sg); J['a' + s] = v(p.a, 4.6 * sg);
    }
    if (p.k2) { J.kR = v(p.k2, 5); J.aR = v(p.a2, 4.6); }
    if (fig === 'pistol') { const hp = p.hp; J.kR = [5, hp[1] + 1, hp[0] - 50 + 17]; J.aR = [5, hp[1] + 2, hp[0] - 50 + 34]; }
  }
  return J;
}
// Avisos de técnica por fase [articulación, texto] y error típico (pose modificada, en rojo)
const MANI_CUES = {
  hack: { 1: ['k', 'Rodillas en línea con los pies'], 2: ['hip', 'Espalda y cadera pegadas al respaldo'], 3: ['a', 'Empuja con todo el pie'] },
  squat: { 1: ['k', 'Rodillas hacia fuera'], 2: ['hip', 'Cadera a la altura de la rodilla'], 3: ['s', 'Pecho arriba, empuja el suelo'] },
  bench: { 1: ['w', 'Baja controlado al pecho'], 2: ['e', 'Codos a unos 45°'], 3: ['w', 'Empuja en línea recta'] },
  deadlift: { 0: ['s', 'Espalda neutra, barra pegada'], 1: ['hip', 'Empuja el suelo con las piernas'], 2: ['hip', 'Bloquea la cadera arriba'], 3: ['w', 'Barra pegada a las piernas'] },
  swing: { 0: ['w', 'Brazos relajados, altura del pecho'], 1: ['hip', 'Cadera atrás, no sentadilla'], 2: ['w', 'Pesa entre las piernas'], 3: ['hip', 'Explota con la cadera'] },
  curl: { 1: ['e', 'Codos pegados al cuerpo'], 2: ['w', 'Aprieta arriba'], 3: ['w', 'Baja lento hasta estirar'] },
  lunge: { 1: ['k', 'Rodilla en línea con el pie'], 2: ['hip', 'Tronco recto, baja vertical'], 3: ['a', 'Empuja con el talón delantero'] },
  row: { 0: ['s', 'Espalda recta, pecho fuera'], 1: ['e', 'Tira con los codos'], 2: ['s', 'Junta las escápulas'], 3: ['w', 'Estira controlado'] },
  press: { 0: ['hip', 'Glúteo y abdomen apretados'], 1: ['w', 'Barra en línea recta'], 2: ['e', 'Bloquea los codos arriba'], 3: ['e', 'Baja hasta la barbilla'] },
  pulldown: { 1: ['e', 'Codos hacia abajo y atrás'], 2: ['w', 'Barra al pecho'], 3: ['w', 'Sube controlado'] },
  pullup: { 0: ['s', 'Hombros activos'], 1: ['e', 'Codos hacia las costillas'], 2: ['h', 'Barbilla sobre la barra'], 3: ['w', 'Baja hasta estirar los brazos'] },
  rdl: { 1: ['hip', 'Cadera atrás, rodillas casi fijas'], 2: ['w', 'Barra pegada, espalda neutra'], 3: ['hip', 'Empuja la cadera adelante'] },
  cablerow: { 1: ['e', 'Tira con los codos pegados'], 2: ['s', 'Junta las escápulas'], 3: ['w', 'Estira sin encorvarte'] },
  pushup: { 1: ['hip', 'Cuerpo recto como una tabla'], 2: ['e', 'Codos a 45°, pecho cerca'], 3: ['w', 'Empuja el suelo'] },
  raise: { 1: ['e', 'Codos un poco flexionados'], 2: ['w', 'Hasta la altura del hombro'], 3: ['w', 'Baja controlado'] },
  plank: { 1: ['h', 'Cuello neutro'], 2: ['hip', 'Glúteo y abdomen apretados'] },
  calf: { 1: ['a', 'Sube sobre la punta'], 2: ['a', 'Pausa arriba'], 3: ['a', 'Baja hasta estirar'] },
  fly: { 1: ['e', 'Codos un poco flexionados, fijos'], 2: ['s', 'Abre hasta estirar el pecho'], 3: ['w', 'Junta las manos delante del pecho'] },
  flyhi: { 1: ['e', 'Codos fijos, sin doblar más'], 2: ['s', 'Abre controlando arriba'], 3: ['w', 'Cierra hacia abajo, delante de la cadera'] },
  flylo: { 1: ['e', 'Codos fijos, sin doblar más'], 2: ['s', 'Abre controlando abajo'], 3: ['w', 'Sube y junta a la altura del pecho'] },
  cablepress: { 1: ['e', 'Codos a unos 45°'], 2: ['s', 'Pecho fuera, hombros atrás'], 3: ['w', 'Empuja y junta delante'] },
  seatpress: { 1: ['e', 'Codos a unos 45°'], 2: ['s', 'Espalda pegada al respaldo'], 3: ['w', 'Empuja sin bloquear los codos'] },
  seatfly: { 1: ['e', 'Codos a la altura del hombro'], 2: ['s', 'Abre hasta notar el estiramiento'], 3: ['e', 'Junta los codos delante'] },
  revfly: { 1: ['w', 'Brazos casi rectos'], 2: ['s', 'Junta las escápulas'], 3: ['w', 'Vuelve controlado'] },
  revflystand: { 1: ['w', 'Brazos casi rectos'], 2: ['s', 'Junta las escápulas'], 3: ['w', 'Vuelve controlado'] },
  facepull: { 1: ['e', 'Codos altos'], 2: ['w', 'Manos junto a las orejas'], 3: ['w', 'Estira controlado'] },
  frontraise: { 1: ['e', 'Codos un poco flexionados'], 2: ['w', 'Hasta la altura del hombro'], 3: ['w', 'Baja controlado'] },
  seatcalf: { 1: ['a', 'Sube sobre la punta'], 2: ['a', 'Pausa arriba'], 3: ['a', 'Baja hasta estirar'] },
  pushdown: { 1: ['e', 'Codos fijos y pegados'], 2: ['w', 'Extiende del todo'], 3: ['w', 'Sube controlado'] },
  frenchpress: { 1: ['e', 'Codos fijos hacia el techo'], 2: ['w', 'Extiende del todo'], 3: ['w', 'Baja controlado'] },
  dip: { 1: ['s', 'Hombros abajo, pecho adelante'], 2: ['e', 'Codos a 90°'], 3: ['w', 'Empuja hasta bloquear'] },
  pike: { 1: ['h', 'Cabeza por delante de las manos'], 2: ['e', 'Codos hacia atrás'], 3: ['w', 'Empuja hasta bloquear'] },
  bridge: { 0: ['h', 'Barbilla al pecho'], 1: ['a', 'Empuja con los talones'], 2: ['hip', 'Aprieta el glúteo arriba'], 3: ['hip', 'Baja controlado'] },
  thrust: { 0: ['h', 'Barbilla al pecho'], 1: ['a', 'Empuja con los talones'], 2: ['hip', 'Aprieta el glúteo arriba'], 3: ['hip', 'Baja controlado'] },
  legraise: { 1: ['hip', 'Sube sin balancearte'], 2: ['a', 'Piernas a la altura de la cadera'], 3: ['a', 'Baja lento'] },
  ohs: { 1: ['w', 'Barra sobre la mitad del pie'], 2: ['k', 'Rodillas hacia fuera'], 3: ['s', 'Pecho arriba, brazos bloqueados'] },
  pull: { 1: ['hip', 'Extiende la cadera explosivo'], 2: ['s', 'Encoge los hombros arriba'], 3: ['w', 'Barra pegada al bajar'] },
  legext: { 1: ['a', 'Extiende del todo'], 2: ['k', 'Pausa arriba'], 3: ['a', 'Baja controlado'] },
  legpress: { 1: ['k', 'Rodillas en línea con los pies'], 2: ['hip', 'Lumbar pegada al respaldo'], 3: ['a', 'Empuja sin bloquear'] },
  legcurl: { 1: ['a', 'Flexiona hasta el glúteo'], 2: ['hip', 'Cadera pegada al banco'], 3: ['a', 'Baja lento'] },
  invrow: { 1: ['e', 'Tira con los codos'], 2: ['s', 'Pecho a la barra'], 3: ['hip', 'Cuerpo recto'] },
  pistol: { 1: ['k', 'Rodilla en línea con el pie'], 2: ['hip', 'Baja con control'], 3: ['a', 'Empuja con todo el pie'] },
  frontlever: { 2: ['hip', 'Cuerpo recto y horizontal'] }, planche: { 2: ['s', 'Hombros por delante de las manos'] },
  lsit: { 2: ['a', 'Piernas rectas y arriba'] }, handstand: { 2: ['hip', 'Cuerpo en línea, abdomen firme'] },
  snatch: { 0: ['s', 'Hombros por delante de la barra'], 1: ['hip', 'Extiende cadera y rodillas'], 2: ['w', 'Brazos bloqueados arriba'], 3: ['hip', 'Levántate con la barra estable'] },
  clean: { 0: ['s', 'Hombros por delante de la barra'], 1: ['hip', 'Extiende cadera y rodillas'], 2: ['e', 'Codos altos en el rack'], 3: ['hip', 'Levántate con el pecho arriba'] },
  jerk: { 0: ['e', 'Codos altos, barra en los hombros'], 1: ['k', 'Fondo corto y vertical'], 2: ['w', 'Bloquea los brazos'], 3: ['a', 'Junta los pies con la barra arriba'] },
  muscleup: { 1: ['hip', 'Tirón explosivo'], 2: ['w', 'Muñecas sobre la barra'], 3: ['e', 'Empuja hasta bloquear'] },
  abduct: { 1: ['k', 'Abre con el glúteo'], 2: ['k', 'Pausa abierto'], 3: ['k', 'Cierra controlado'] },
  adduct: { 1: ['k', 'Cierra apretando'], 2: ['k', 'Pausa cerrado'], 3: ['k', 'Abre controlado'] },
};
// Errores típicos: modificadores de la pose (b = profundidad del movimiento, 0..1)
const mvJ = (re, dx, dy, dz, useB = true) => (n, q, b) => re.test(n) ? [q[0] + dx * (useB ? b : 1), q[1] + dy * (useB ? b : 1), q[2] + dz * (useB ? b : 1)] : q;
const outJ = (j, d, useB = true) => (n, q, b) => n === j + 'L' ? [q[0] - d * (useB ? b : 1), q[1], q[2]] : n === j + 'R' ? [q[0] + d * (useB ? b : 1), q[1], q[2]] : q;
const allJ = (...fs) => (n, q, b) => fs.reduce((r, f) => f(n, r, b), q);
const UPPER = /^[sew][LR]$|^h$/;
const MANI_ERR = {
  hack: { t: 'Rodillas hacia dentro', j: ['kL', 'kR'], at: 'k', c: 1, mod: outJ('k', -3, false) },
  squat: { t: 'Rodillas hacia dentro', j: ['kL', 'kR'], at: 'k', mod: outJ('k', -3.6) },
  bench: { t: 'Codos demasiado abiertos', j: ['eL', 'eR'], at: 'e', mod: allJ(outJ('e', 4.5), mvJ(/^e[LR]$/, 0, -1.5, 2)) },
  deadlift: { t: 'Espalda redondeada', j: ['torso'], at: 's', curve: b => -2.8 * b, mod: (n, q, b) => UPPER.test(n) ? [q[0], q[1] + 2.6 * b, q[2] + (n === 'h' ? 2.4 : 1.2) * b] : q },
  swing: { t: 'Sentadilla en vez de bisagra', j: ['kL', 'kR', 'hL', 'hR'], at: 'k', mod: allJ(mvJ(/^k[LR]$/, 0, 1.2, 5.5), mvJ(/^h[LR]$/, 0, 3, 1.5)) },
  curl: { t: 'Codos se van hacia delante', j: ['eL', 'eR'], at: 'e', mod: allJ(mvJ(/^e[LR]$/, 0, -2, 5), mvJ(/^w[LR]$/, 0, -2, 3)) },
  lunge: { t: 'Rodilla hacia dentro', j: ['kL', 'kR'], at: 'k', mod: outJ('k', -3.2) },
  row: { t: 'Espalda redondeada', j: ['torso'], at: 's', c: 1, curve: () => -2.6, mod: mvJ(UPPER, 0, 2, 1, false) },
  press: { t: 'Arquear la zona lumbar', j: ['torso'], at: 'hip', c: 1, curve: () => 2.4, mod: mvJ(UPPER, 0, 0, -3, false) },
  pulldown: { t: 'Echarse atrás para tirar', j: ['torso'], at: 's', mod: mvJ(UPPER, 0, 0, -4.5) },
  pullup: { t: 'Balanceo con las piernas', j: ['kL', 'kR', 'aL', 'aR'], at: 'k', mod: allJ(mvJ(/^k[LR]$/, 0, -2, 5), mvJ(/^a[LR]$/, 0, -3, 7)) },
  rdl: { t: 'Rodillas demasiado dobladas', j: ['kL', 'kR', 'hL', 'hR'], at: 'k', mod: allJ(mvJ(/^k[LR]$/, 0, 1, 4.5), mvJ(/^h[LR]$/, 0, 2.5, 1)) },
  cablerow: { t: 'Balancear el tronco', j: ['torso'], at: 's', mod: mvJ(UPPER, 0, 0, -4.5) },
  pushup: { t: 'Cadera hundida', j: ['torso', 'hL', 'hR'], at: 'hip', c: 1, mod: allJ(mvJ(/^h[LR]$/, 0, 3.4, 0, false), mvJ(/^k[LR]$/, 0, 1.6, 0, false)) },
  plank: { t: 'Cadera hundida', j: ['torso', 'hL', 'hR'], at: 'hip', c: 1, mod: allJ(mvJ(/^h[LR]$/, 0, 3.4, 0, false), mvJ(/^k[LR]$/, 0, 1.6, 0, false)) },
  raise: { t: 'Subir los hombros', j: ['sL', 'sR'], at: 's', mod: mvJ(/^s[LR]$|^h$/, 0, -2.2, 0) },
  pushdown: { t: 'Codos se separan del cuerpo', j: ['eL', 'eR'], at: 'e', c: 1, mod: allJ(mvJ(/^e[LR]$/, 0, -2.5, 3.5, false), outJ('e', 2.5, false)) },
  frenchpress: { t: 'Codos abiertos', j: ['eL', 'eR'], at: 'e', c: 1, mod: outJ('e', 3.5, false) },
  dip: { t: 'Hombros encogidos', j: ['sL', 'sR'], at: 's', c: 1, mod: mvJ(/^s[LR]$|^h$/, 0, -2.5, 0, false) },
  bridge: { t: 'No subir la cadera del todo', j: ['hL', 'hR', 'torso'], at: 'hip', c: 1, mod: mvJ(/^h[LR]$/, 0, 3.2, 0, false) },
  thrust: { t: 'No subir la cadera del todo', j: ['hL', 'hR', 'torso'], at: 'hip', c: 1, mod: mvJ(/^h[LR]$/, 0, 3.2, 0, false) },
  ohs: { t: 'Barra adelantada', j: ['wL', 'wR', 'eL', 'eR'], at: 'w', c: 1, mod: allJ(mvJ(/^w[LR]$/, 0, 1, 5, false), mvJ(/^e[LR]$/, 0, .5, 2.5, false)) },
  legpress: { t: 'Rodillas hacia dentro', j: ['kL', 'kR'], at: 'k', c: 1, mod: outJ('k', -3, false) },
  frontlever: { t: 'Cadera caída', j: ['torso', 'hL', 'hR'], at: 'hip', c: 1, mod: allJ(mvJ(/^h[LR]$/, 0, 3.5, 0, false), mvJ(/^[ka][LR]$/, 0, 5, 0, false)) },
  planche: { t: 'Cadera caída', j: ['torso', 'hL', 'hR'], at: 'hip', c: 1, mod: allJ(mvJ(/^h[LR]$/, 0, 3.5, 0, false), mvJ(/^[ka][LR]$/, 0, 5, 0, false)) },
  lsit: { t: 'Piernas caídas', j: ['kL', 'kR', 'aL', 'aR'], at: 'a', c: 1, mod: allJ(mvJ(/^k[LR]$/, 0, 2, 0, false), mvJ(/^a[LR]$/, 0, 5, -2, false)) },
  handstand: { t: 'Espalda arqueada', j: ['torso'], at: 'hip', c: 1, curve: () => 2.6, mod: mvJ(/^[ka][LR]$/, 0, 0, -3.5, false) },
  invrow: { t: 'Cadera hundida', j: ['torso', 'hL', 'hR'], at: 'hip', c: 1, mod: mvJ(/^h[LR]$/, 0, 3.2, 0, false) },
  snatch: { t: 'Barra lejos del cuerpo', j: ['wL', 'wR', 'eL', 'eR'], at: 'w', c: 1, mod: allJ(mvJ(/^w[LR]$/, 0, 0, 5, false), mvJ(/^e[LR]$/, 0, 0, 2.5, false)) },
  clean: { t: 'Barra lejos del cuerpo', j: ['wL', 'wR', 'eL', 'eR'], at: 'w', c: 1, mod: allJ(mvJ(/^w[LR]$/, 0, 0, 5, false), mvJ(/^e[LR]$/, 0, 0, 2.5, false)) },
  jerk: { t: 'Codos bajos en el rack', j: ['eL', 'eR'], at: 'e', c: 1, mod: mvJ(/^e[LR]$/, 0, 3, -2.5, false) },
};
// codos del modelo 3D en la cargada: [delante, arriba, fuera] respecto al hombro, por tramo de la animación.
// En el giro bajo la barra los codos pasan por fuera (no por dentro ni por detrás) y acaban altos y delante en el rack.
const POLE_PLAN = { clean: [[-.4, -.5, .5], [-.4, -.5, .5], [-.3, -.4, .6], [-.2, 0, .7], [0, .5, .8], [.5, -.2, .5], [.6, -.3, .4], [.6, -.3, .4]] };
function polePlan(fig, seg, u) {
  const P = POLE_PLAN[fig]; if (!P || seg < 0) return null;
  const a = P[Math.min(seg, P.length - 1)], b = P[Math.min(seg + 1, P.length - 1)];
  return a.map((v, i) => v + (b[i] - v) * u);
}
function maniInner(ex, k, opt = {}) {
  const rig = rigOf(ex), kit = rig?.kit, fig = rig ? rig.fig || 'rig' : DEMO_FIG[ex.id] || ex.fig, eq = kit?.smith ? 'barra' : kit?.tbar ? 'máquina' : kit?.cab && ex.equip === 'barra' ? 'polea' : ex.equip, KF = MANI_KEYS[fig];
  let pa, pb, kk = k;
  let seg = -1, segU = 0;
  if (KF) { const n = KF.keys.length - 1, x = Math.min(k, .9999) * n, i = Math.floor(x), u = x - i; pa = KF.keys[i]; pb = KF.keys[i + 1]; kk = u * u * (3 - 2 * u); seg = i; segU = kk; }
  else [pa, pb] = rig?.p || MANI_3D[fig] || figPoses(fig).poses;
  const front = !pa.s, grip = kit?.grip ? kit.grip : fig === 'squat' ? (eq === 'barra' ? (/frontal|zercher/.test(ex.id) ? 'rack' : 'back') : (eq === 'kettlebell' || /goblet|plie|copa/.test(ex.id) ? 'goblet' : null)) : null;
  const ang = rig?.ang ?? ex.ang ?? MANI_ANG[fig] ?? 40, th = ang * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th), f1 = v => Math.round(v * 10) / 10;
  const A = mani3D(pa, front, fig, eq, grip), B = mani3D(pb, front, fig, eq, grip);
  if (rig?.arms) for (const j of [A, B]) ARM3(j, ...rig.arms);
  const pitch = MANI_PITCH[fig] ?? .18, prj = q => { const d = q[2] * cs - q[0] * sn; return [50 + q[0] * cs + q[2] * sn, q[1] + d * pitch, d]; };
  let fit = maniCache[ex.id];
  if (!fit) {
    const ps = (KF ? KF.keys.map(p => mani3D(p, false, fig, eq)) : [A, B]).flatMap(J => Object.values(J).map(prj)), xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys) - 6, y1 = Math.max(...ys) + 4;
    const hys = (KF ? KF.keys.map(p => mani3D(p, false, fig, eq)) : [A, B]).map(Q => (Q.hL[1] + Q.hR[1]) / 2);
    fit = maniCache[ex.id] = { hy0: Math.min(...hys), hyR: Math.max(...hys) - Math.min(...hys), xc: (x0 + x1) / 2, yc: (y0 + y1) / 2, sc: Math.min(1.3, 90 / (y1 - y0), 84 / (x1 - x0 + 10)), low: Math.max(...(KF ? KF.keys.map(p => mani3D(p, false, fig, eq)) : [A, B]).flatMap(J => Object.values(J).map(q => q[1]))) };
  }
  const P3b = n => A[n].map((v, i) => v + (B[n][i] - v) * kk);
  const hyN = (P3b('hL')[1] + P3b('hR')[1]) / 2, bf = fit.hyR > 1 ? Math.min(1, Math.max(0, (hyN - fit.hy0) / fit.hyR)) : kk;
  const ER = opt.err ? demoErr(ex) : null, P3 = ER ? n => ER.mod(n, P3b(n), bf) : P3b, curve = ER?.curve ? ER.curve(bf) : 0;
  const V3 = [-sn * .9, -.42, cs * .9], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ad3 = (a, b, m = 1) => a.map((v, i) => v + b[i] * m);
  const MU = EX_MUSCLES[ex.id] || { p: [], s: [] }, mlev = id => MU.p.includes(id) ? 2 : MU.s.includes(id) ? 1 : 0;
  const pr = q => { const r = prj(q); return [50 + (r[0] - fit.xc) * fit.sc, 47 + (r[1] - fit.yc) * fit.sc, r[2]]; };
  const J = {}; for (const n in A) J[n] = pr(P3(n));
  const items = [], add = (d, svg) => items.push([d, svg]);
  const z = fit.sc, C = (p, r0, ry0 = r0) => { const r = r0 * z, ry = ry0 * z; return `M${f1(p[0] - r)} ${f1(p[1])}a${f1(r)} ${f1(ry)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(ry)} 0 1 0 ${f1(-2 * r)} 0Z`; };
  const limbD = (a, b, ra0, rb0, bulge = 0) => {
    const ra = ra0 * z, rb = rb0 * z;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = [a[0] + dx * .35, a[1] + dy * .35], rm = Math.max(ra, rb) * (1 + bulge) * 1.08;
    return `M${f1(a[0] + nx * ra)} ${f1(a[1] + ny * ra)} Q${f1(m[0] + nx * rm)} ${f1(m[1] + ny * rm)} ${f1(b[0] + nx * rb)} ${f1(b[1] + ny * rb)} L${f1(b[0] - nx * rb)} ${f1(b[1] - ny * rb)} Q${f1(m[0] - nx * rm)} ${f1(m[1] - ny * rm)} ${f1(a[0] - nx * ra)} ${f1(a[1] - ny * ra)}Z|${C(a, ra0 * .97)} ${C(b, rb0 * .97)}`;
  };
  const sil = [];
  const mid3 = (p, q) => p.map((v, i) => (v + q[i]) / 2);
  const pel = mid3(P3('hL'), P3('hR')), nek = mid3(P3('sL'), P3('sR'));
  // tronco: secciones elípticas a lo largo de la columna, proyectadas y unidas por su contorno
  const U0 = nek.map((v, i) => v - pel[i]), UL = Math.hypot(...U0) || 1, U = U0.map(v => v / UL);
  let F = [0, U[2], -U[1]]; const FL = Math.hypot(...F) || 1; F = F.map(v => v / FL);
  const lv = [[0, 4.9, 3.5, -.6], [.14, 5.1, 4.1, -1.1], [.4, 4.1, 3.1, 0], [.66, 6.7, 4.7, 1], [.88, 8.1, 4.2, .6], [1, 7.1, 3, 0]];
  const pN = pr(nek), pP = pr(pel), ax = [pN[0] - pP[0], pN[1] - pP[1]], axL = Math.hypot(...ax) || 1, nS = [-ax[1] / axL, ax[0] / axL];
  const Lt = [], Rt = [];
  for (const [t, rl, rf, of] of lv) {
    const c = pel.map((v, i) => v + U0[i] * t + F[i] * (of + curve * Math.sin(Math.PI * t))), pc = pr(c); let lo = [1e9], hi = [-1e9];
    for (let i = 0; i < 18; i++) { const f = i / 18 * Math.PI * 2, q = pr([c[0] + rl * Math.cos(f), c[1] + F[1] * rf * Math.sin(f), c[2] + F[2] * rf * Math.sin(f)]), s = (q[0] - pc[0]) * nS[0] + (q[1] - pc[1]) * nS[1]; if (s < lo[0]) lo = [s, q]; if (s > hi[0]) hi = [s, q]; }
    Lt.push(lo[1]); Rt.push(hi[1]);
  }
  const ring = [...Rt, ...Lt.reverse()], mp = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let tor = `M${f1(mp(ring.at(-1), ring[0])[0])} ${f1(mp(ring.at(-1), ring[0])[1])}`;
  ring.forEach((p, i) => { const m = mp(p, ring[(i + 1) % ring.length]); tor += ` Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`; });
  tor += 'Z'; const dT = pr(mid3(pel, nek))[2];
  // capas por profundidad: lejos (oscuro), tronco, cerca (claro)
  const tone = d => d < dT - 1.5 ? 'url(#mgF)' : d > dT + 1.5 ? 'url(#mgN)' : 'url(#mgS)';
  const part = (d, path, fill, names) => { const [q, j] = path.split('|'), bad = ER && names && names.some(n => ER.j.includes(n)), f = bad ? 'url(#mgE)' : fill || tone(d); sil.push(q + (j || '')); add(d, `<path d="${q}" fill="${f}" stroke="${bad ? '#ff2d55' : '#07101f'}" stroke-width="${bad ? 1 : .7}"/>${j ? `<path d="${j}" fill="${f}"/>` : ''}`); };
  part(dT, tor, 'url(#mgS)', ['torso']);
  // músculos: parches sobre la superficie (verde lima si trabajan en el ejercicio)
  const smooth = pts => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s0 = m(pts.at(-1), pts[0]); let dd = `M${f1(s0[0])} ${f1(s0[1])}`; pts.forEach((p, i) => { const q = m(p, pts[(i + 1) % pts.length]); dd += ` Q${f1(p[0])} ${f1(p[1])} ${f1(q[0])} ${f1(q[1])}`; }); return dd + 'Z'; };
  const patch = (c, u, v, lu, lw, n, d, id, far) => {
    const fc = dot(n, V3); if (fc < 0) return;
    const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pts.push(pr(ad3(ad3(c, u, Math.cos(a) * lu), v, Math.sin(a) * lw))); }
    const lv_ = mlev(id), o = Math.min(1, .35 + fc * 2.2) * (far ? .55 : 1);
    add(d, `<path d="${smooth(pts)}" fill="${lv_ ? '#c6ff3d' : '#e8fdff'}" fill-opacity="${f1((lv_ === 2 ? .9 : lv_ ? .45 : .14) * o * 100) / 100}" stroke="${lv_ ? '#eaffb0' : '#e8fdff'}" stroke-opacity="${f1((lv_ ? .7 : .28) * o * 100) / 100}" stroke-width=".35"/>`);
  };
  const perp = (dir, ax) => { for (const d0 of [dir, [0, -1, 0], [0, 0, 1], [1, 0, 0]]) { const q = ad3(d0, ax, -dot(d0, ax)); if (Math.hypot(...q) > .3) return nrm(q); } return [0, 0, 1]; };
  const sideOf = (a, b, c, def) => { const ax = nrm(ad3(b, a, -1)), dv = ad3(c, b, -1), pd = ad3(dv, ax, -dot(dv, ax)); return Math.hypot(...pd) > 2.5 ? nrm(pd) : perp(def, ax); };
  const limbM = (a, b, n, r, lf, wf, id, d, tc = .45) => { const ax = nrm(ad3(b, a, -1)), L = Math.hypot(...ad3(b, a, -1)), bi = nrm(crs(ax, n)); patch(ad3(ad3(a, ax, L * tc), n, r * .8), ax, bi, L * lf * 1.45, r * wf * 1.55, n, d + .02, id, d < dT - 1.5); };
  const tAt = t => { let i = 0; while (i < lv.length - 2 && lv[i + 1][0] < t) i++; const a = lv[i], b = lv[i + 1], u = (t - a[0]) / (b[0] - a[0]); return a.map((x, j) => x + (b[j] - x) * u); };
  const tPt = (t, lat, fr) => { const [, rl, rf, of] = tAt(t); return ad3(ad3(ad3(pel, U0, t), F, of + curve * Math.sin(Math.PI * t) + fr * rf * .95 * Math.sqrt(Math.max(.05, 1 - (lat / rl) ** 2))), [1, 0, 0], lat); };
  const Fm = F.map(v => -v), Xv = [1, 0, 0];
  for (const sg of [-1, 1]) {
    patch(tPt(.8, sg * 2.7, 1), Xv, U, 3, 2.1, nrm(ad3(F, Xv, sg * .45)), dT + .05, 'pecho');
    patch(tPt(.62, sg * 3.6, -1), U, Xv, 3.6, 2, nrm(ad3(Fm, Xv, sg * .8)), dT + .05, 'espalda');
    patch(tPt(.22, sg * 1.5, -1), U, Xv, 2.2, 1.1, nrm(ad3(Fm, Xv, sg * .5)), dT + .05, 'lumbar');
    patch(tPt(.04, sg * 2.5, -1), Xv, U, 2.8, 3, nrm(ad3(Fm, Xv, sg * .75)), dT + .05, 'gluteo');
  }
  patch(tPt(.4, 0, 1), Xv, U, 2.6, 3.6, F, dT + .05, 'abdomen');
  patch(tPt(.94, 0, -1), Xv, U, 3.6, 1.3, Fm, dT + .05, 'trapecio');
  for (const s of ['L', 'R']) {
    const S = J['s' + s], E = J['e' + s], W = J['w' + s], H = J['h' + s], K = J['k' + s], An = J['a' + s];
    part((H[2] + K[2]) / 2, limbD(H, K, 3.9, 2.5, .2), null, ['h' + s, 'k' + s]); part((K[2] + An[2]) / 2, limbD(K, An, 2.5, 1.45, .38), null, ['k' + s, 'a' + s]);
    { const H3 = P3('h' + s), K3 = P3('k' + s), A3 = P3('a' + s), S3 = P3('s' + s), E3 = P3('e' + s), W3 = P3('w' + s), sg = s === 'L' ? -1 : 1, dth = (H[2] + K[2]) / 2;
      const ham = sideOf(H3, K3, A3, [0, 0, -1]), calf = sideOf(A3, K3, H3, [0, 0, -1]), bic = sideOf(S3, E3, W3, [0, 0, 1]);
      limbM(H3, K3, ham.map(v => -v), 3.3, .32, .6, 'cuadriceps', dth); limbM(H3, K3, ham, 3.3, .3, .55, 'isquios', dth);
      limbM(H3, K3, perp([-sg, 0, 0], nrm(ad3(K3, H3, -1))), 3.1, .26, .45, 'aductores', dth, .35);
      limbM(K3, A3, calf, 2.3, .22, .62, 'gemelos', (K[2] + An[2]) / 2, .3);
      const dua = (S[2] + E[2]) / 2 + .2; limbM(S3, E3, bic, 3.1, .3, .62, 'biceps', dua); limbM(S3, E3, bic.map(v => -v), 3.1, .3, .62, 'triceps', dua);
      limbM(E3, W3, perp(bic, nrm(ad3(W3, E3, -1))), 2.1, .28, .55, 'antebrazo', (E[2] + W[2]) / 2 + .2, .32); }
    const kn = P3('k' + s), an3 = P3('a' + s), sh = [an3[0] - kn[0], an3[1] - kn[1], an3[2] - kn[2]], sl = Math.hypot(sh[1], sh[2]) || 1;
    const toe = pr([an3[0] + (s === 'L' ? -.6 : .6), an3[1] - sh[2] / sl * 5.5 + 1, an3[2] + sh[1] / sl * 5.5]);
    part(An[2] + .2, limbD(An, toe, 1.9, 1.3));
    part(S[2] + .3, C(S, 4.1), null, ['s' + s]); { const lvd = mlev('hombros'); if (lvd) add(S[2] + .32, `<path d="${C(S, 3.4)}" fill="#c6ff3d" fill-opacity="${lvd === 2 ? .8 : .35}" stroke="#eaffb0" stroke-opacity=".6" stroke-width=".35"/>`); }
    part((S[2] + E[2]) / 2 + .2, limbD(S, E, 3.5, 2.4, .34), null, ['s' + s, 'e' + s]); part((E[2] + W[2]) / 2 + .2, limbD(E, W, 2.5, 1.5, .3), null, ['e' + s, 'w' + s]); part(W[2] + .3, C(W, 2), null, ['w' + s]);
  }
  const hd = J.h, nb = pr(nek); part(Math.min(dT + .1, hd[2] + .3), limbD([nb[0], nb[1]], hd, 2.3, 2)); part(hd[2] + .5, C(hd, 4.6, 5.3), 'url(#mgH)');
  // material en 3D
  const wL = P3('wL'), wR = P3('wR'), wm = mid3(wL, wR), feetY = fit.low;
  const plate = (q, r, col) => { const p = pr(q); add(p[2], `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(Math.max(1, r * sn) * z)}" ry="${f1(r * z)}" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="1"/>`); };
  const seg3 = (p, q, w, col, d) => { const a = pr(p), b = pr(q); add(d ?? (a[2] + b[2]) / 2, `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`); };
  if (eq === 'barra' && !['pushup', 'dip', 'plank', 'pike'].includes(fig)) {
    const at = l => [l, wm[1], wm[2]]; seg3(at(-17), at(17), 1.5, '#cfd8ea'); plate(at(-14), 6.5, '#c6ff3d'); plate(at(14), 6.5, '#c6ff3d');
  } else if (eq === 'mancuernas') for (const w of [wL, wR]) { seg3([w[0] - 3.2, w[1], w[2]], [w[0] + 3.2, w[1], w[2]], 1.4, '#cfd8ea'); plate([w[0] - 3, w[1], w[2]], 2.8, '#c6ff3d'); plate([w[0] + 3, w[1], w[2]], 2.8, '#c6ff3d'); }
  else if (eq === 'kettlebell') {
    const near = J.wL[2] > J.wR[2] ? wL : wR, c = KB2.includes(fig) || front ? wm : near, p = pr([c[0], c[1] + 5, c[2]]), h = pr(c);
    add(p[2] + .4, `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(4.6 * z)}" fill="#ffb020" stroke="#07101f" stroke-width=".6"/><path d="M${f1(h[0] - 2.6)} ${f1(h[1] + 1.8)} Q${f1(h[0])} ${f1(h[1] - 2.6)} ${f1(h[0] + 2.6)} ${f1(h[1] + 1.8)}" fill="none" stroke="#ffb020" stroke-width="1.5"/>`);
  } else if (eq === 'polea') {
    const anc = ['pushdown', 'pulldown', 'pullup'].includes(fig) ? [wm[0], -4, wm[2]] : fig === 'cablerow' ? [wm[0], wm[1], wm[2] + 48] : [wm[0], feetY, wm[2] + 30];
    seg3(wm, anc, .8, '#8aa0c8', -50); const q = pr(anc); add(-50, `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2" fill="none" stroke="#8aa0c8" stroke-width=".8"/>`);
    seg3([wm[0] - 4, wm[1], wm[2]], [wm[0] + 4, wm[1], wm[2]], 1.4, '#cfd8ea', J.wL[2] + .5);
  }
  if (fig === 'dip') for (const l of [-9.5, 9.5]) { seg3([l, wm[1] + 1, wm[2] - 16], [l, wm[1] + 1, wm[2] + 16], 2, '#8aa0c8'); for (const f of [-13, 13]) seg3([l, wm[1] + 1, wm[2] + f], [l, feetY + 3, wm[2] + f], 1.4, '#5a6f99', -45); }
  if (fig === 'invrow') { seg3([-24, wm[1] - 1, wm[2]], [24, wm[1] - 1, wm[2]], 2.2, '#8aa0c8', -40); for (const l of [-22, 22]) seg3([l, wm[1] - 1, wm[2]], [l, feetY + 3, wm[2]], 1.4, '#5a6f99', -45); }
  if (fig === 'pullup' || fig === 'pulldown' || fig === 'muscleup' || eq === 'barra de dominadas') { const fy = Math.min(A.wL[1], B.wL[1]) - 1; seg3([-24, fy, wm[2]], [24, fy, wm[2]], 2.2, '#8aa0c8', -40); }
  // banco y suelo
  const box = (f0, f1_, l, yT, yB, d = -60) => {
    const q = [[-l, yT, f0], [l, yT, f0], [l, yT, f1_], [-l, yT, f1_]].map(pr), qb = [[-l, yB, f0], [l, yB, f0], [l, yB, f1_], [-l, yB, f1_]].map(pr);
    const poly = ps => ps.map(p => `${f1(p[0])},${f1(p[1])}`).join(' ');
    const sides = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([i, j]) => [i, j, (q[i][2] + q[j][2]) / 2]).sort((a, b) => a[2] - b[2]);
    add(d, sides.map(([i, j]) => `<polygon points="${poly([q[i], q[j], qb[j], qb[i]])}" fill="#16213a" stroke="#2f4470" stroke-width=".5"/>`).join('') + `<polygon points="${poly(q)}" fill="#1c2a48" stroke="#3d5688" stroke-width=".6"/>`);
  };
  if (fig === 'bench' || fig === 'frenchpress') { const yT = pa.hp[1] + 3; box(-42, 16, 6, yT, yT + 4); seg3([0, yT + 4, -34], [0, feetY + 3, -34], 2.2, '#2f4470', -61); seg3([0, yT + 4, 8], [0, feetY + 3, 8], 2.2, '#2f4470', -61); }
  if (fig === 'thrust') box(-48, -22, 7, pa.s[1] + 4, feetY + 3);
  const X0 = q => q[0] - 50;
  if (MANI_3D[fig] || kit?.seat) {
    box(-6, 10, 8, 62.5, feetY + 3); box(-10, -6.5, 7.5, 28, 62.5, -59);
    for (const s of ['L', 'R']) { const kq = P3('k' + s), g = s === 'L' ? -1 : 1, side = fig === 'abduct' ? 1 : -1, c = pr([kq[0] + g * side * 3.4, kq[1] - .5, kq[2] - 2]); add(c[2], `<rect x="${f1(c[0] - 2.2 * z)}" y="${f1(c[1] - 3.2 * z)}" width="${f1(4.4 * z)}" height="${f1(6.4 * z)}" rx="${f1(1.6 * z)}" fill="#c6ff3d" fill-opacity=".55" stroke="#c6ff3d" stroke-width=".7"/>`); }
  }
  if (fig === 'legext') box(X0(pa.hp) - 10, X0(pa.k) + 1, 6, pa.hp[1] + 4, feetY + 3);
  if (fig === 'legcurl') box(Math.min(X0(pa.s), X0(pa.k)) - 4, Math.max(X0(pa.s), X0(pa.k)) + 2, 6, Math.max(pa.hp[1], pa.s[1]) + 3, feetY + 3);
  if (fig === 'legpress') box(Math.min(X0(pa.s), X0(pa.hp)) - 2, X0(pa.hp) + 6, 6, pa.hp[1] + 4, feetY + 3);
  const fy = feetY + 3, G = [[-26, fy, -26], [26, fy, -26], [26, fy, 26], [-26, fy, 26]].map(q => { const p = pr(q); return [p[0], p[1]]; });
  let floor = `<polygon points="${G.map(p => p.map(f1).join(',')).join(' ')}" fill="#22e3ff" fill-opacity=".05" stroke="#22e3ff" stroke-opacity=".28" stroke-width=".5"/>`;
  for (const t of [-13, 0, 13]) { const a = pr([t, fy, -26]), b = pr([t, fy, 26]), c = pr([-26, fy, t]), d = pr([26, fy, t]); floor += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}M${f1(c[0])} ${f1(c[1])}L${f1(d[0])} ${f1(d[1])}" stroke="#22e3ff" stroke-opacity=".12" stroke-width=".4"/>`; }
  const sc = pr([pel[0], fy, pel[2]]); floor += `<ellipse cx="${f1(sc[0])}" cy="${f1(sc[1])}" rx="15" ry="3.2" fill="#22e3ff" opacity=".14"/>`;
  // trayectoria de la articulación que más se mueve (lado cercano)
  const nearS = pr(P3('sL'))[2] > pr(P3('sR'))[2] ? 'L' : 'R';
  const mv = ['w', 'e', 'h', 'k', 'a', 's'].map(j => j === 'h' ? 'h' : j + nearS).map(j => [j, Math.hypot(...A[j].map((v, i) => v - B[j][i]))]).sort((x, y) => y[1] - x[1])[0];
  let arrow = '';
  if (KF) { const pts = KF.keys.map(p => { const J3 = mani3D(p, false, fig, eq); return pr(mid3(J3.wL, J3.wR)); }); arrow = `<path d="M${pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}" fill="none" stroke="#c6ff3d" stroke-width=".8" stroke-dasharray="2 1.6" stroke-linejoin="round" marker-end="url(#mgA)" opacity=".85"/>`; }
  else if (mv[1] > 6) { const a = pr(A[mv[0]]), b = pr(B[mv[0]]); arrow = `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="#c6ff3d" stroke-width=".9" stroke-dasharray="2.5 2" marker-start="url(#mgA)" marker-end="url(#mgA)" opacity=".9"/>`; }
  items.sort((x, y) => x[0] - y[0]);
  const dots = ['e', 'w', 'k', 'a'].map(j => J[j + nearS]).map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r=".8" fill="#e8fdff"/>`).join('');
  let cue = '';
  const CU = rig?.q || MANI_CUES[rig?.like || fig];
  if (CU) {
    const call = (jn, text, col) => {
      const p = jn === 'hip' ? (() => { const a = J['h' + nearS]; return a; })() : jn === 'h' ? J.h : J[jn + nearS];
      const fs = 3.5, w = text.length * fs * .52 + 4, h = fs + 3, rt = p[0] >= 50;
      const bx = rt ? Math.min(104 - w, p[0] + 9) : Math.max(-3, p[0] - 9 - w), by = Math.max(4.5, Math.min(97 - h, p[1] - 11)), ex_ = rt ? bx : bx + w;
      return `<g><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.4" fill="none" stroke="${col}" stroke-width=".6"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r=".9" fill="${col}"/><path d="M${f1(p[0])} ${f1(p[1])}L${f1(ex_)} ${f1(by + h / 2)}" stroke="${col}" stroke-width=".45"/><rect x="${f1(bx)}" y="${f1(by)}" width="${f1(w)}" height="${f1(h)}" rx="1.6" fill="#07101f" fill-opacity=".9" stroke="${col}" stroke-width=".5"/><text x="${f1(bx + 2)}" y="${f1(by + h - 2.05)}" font-size="${fs}" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="${col}">${text}</text></g>`;
    };
    const badge = (t, col) => `<g><rect x="-3" y="-3" width="${f1(t.length * 1.75 + 5)}" height="5.6" rx="1.4" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-width=".4"/><text x="-.6" y="1.05" font-size="3" font-weight="700" letter-spacing=".15" font-family="Inter,system-ui,sans-serif" fill="${col}">${t}</text></g>`;
    if (ER) cue = ER.c || bf > .25 ? call(ER.at, '✕ ' + ER.t, '#ff2d55') : '';
    else { const c = CU[opt.ph]; if (c) cue = call(c[0], c[1], '#c6ff3d'); }
  }
  if (opt.out) {
    const c = ER ? [ER.at, '✕ ' + ER.t, '#ff2d55', ER.c || bf > .25] : CU?.[opt.ph] ? [CU[opt.ph][0], CU[opt.ph][1], '#c6ff3d', true] : null;
    const jn = c && (c[0] === 'hip' ? 'h' + nearS : c[0] === 'h' ? 'h' : c[0] + nearS);
    Object.assign(opt.out, { id: ex.id, fig, eq, grip, pole: polePlan(fig, seg, segU), rackW: fig === 'clean' ? (seg >= 5 ? 1 : seg === 4 ? segU : 0) : 0, low: fit.low, ang, kit, rig: DEMO_OF[ex.id], up0: rig?.p ? ['h', 's'].map(n => ['L', 'R'].reduce((a, s) => a.map((v, i) => v + A[n + s][i] / 2), [0, 0, 0])) : null, J: Object.fromEntries(Object.keys(A).map(n => [n, P3(n)])), bad: ER ? ER.j : [], cue: c && c[3] ? { j: jn, t: c[1], col: c[2] } : null });
  }
  return (fig === 'muscleup' ? '' : floor) + `<g fill="none" stroke="${ER ? '#ff6d85' : '#7fe8ff'}" stroke-width="1.8" stroke-opacity=".75" stroke-linejoin="round" filter="url(#mgG)">${sil.map(d => `<path d="${d.replace('|', ' ')}"/>`).join('')}</g>`
    + items.map(x => x[1]).join('') + dots + arrow + cue;
}
function maniSVG(ex) {
  return `<svg class="mani" viewBox="-4 -4 108 104" data-mani="${ex.id}" aria-hidden="true"><defs>
    <linearGradient id="mgS" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#7fe8ff"/><stop offset="1" stop-color="#3b8fd6"/></linearGradient>
    <linearGradient id="mgT" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="30" y2="100"><stop offset="0" stop-color="#9ff2ff"/><stop offset="1" stop-color="#2d6fb8"/></linearGradient>
    <radialGradient id="mgH" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#c8f7ff"/><stop offset="1" stop-color="#4aa6e0"/></radialGradient>
    <linearGradient id="mgN" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#b6f4ff"/><stop offset="1" stop-color="#55b4ee"/></linearGradient>
    <linearGradient id="mgE" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#ff8aa0"/><stop offset="1" stop-color="#d81e45"/></linearGradient>
    <linearGradient id="mgF" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#2f5a98"/><stop offset="1" stop-color="#1e3766"/></linearGradient>
    <filter id="mgG" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="b"/><feFlood flood-color="#22e3ff" flood-opacity=".45"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <marker id="mgA" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L6 3L0 6z" fill="#22e3ff"/></marker></defs>
    <g class="mg">${maniInner(ex, 0)}</g></svg>`;
}
function animateManis(t) {
  for (const svg of document.querySelectorAll('[data-view]:not([hidden]) svg[data-mani]')) {
    const ex = EX(svg.dataset.mani), KF = MANI_KEYS[ex.fig], ER = demoErr(ex), ph = ex.phases, g = svg.querySelector('.mg'), lb = svg.parentNode.querySelector('.dph');
    let k = window.__maniK, op = 1, label, pi, cyc;
    if (KF) {
      const n = KF.keys.length - 1, hold = KF.loop ? 0 : 1800, P = (KF.loop ? 850 : 1150) * n + hold, x = (t % P) / P, tk = (P - hold) / P;
      cyc = Math.floor(t / (KF.loop ? P * 2 : P));
      if (k == null) { k = x < tk ? x / tk : 1; if (!KF.loop) op = x > .93 ? (1 - x) / .07 : x < .03 ? x / .03 : 1; }
      pi = KF.ph[Math.round(k * n)] ?? ph.length - 1;
    } else {
      cyc = Math.floor(t / (Math.PI * 2 * 1700));
      if (k == null) k = (1 - Math.cos(t / 1700)) / 2;
      pi = ex.mode === 'hold' ? 2 : k < 0.1 ? 0 : k > 0.9 ? 2 : Math.sin(t / 1700) > 0 ? 1 : 3;
    }
    if (window.__maniPh != null) pi = window.__maniPh;
    const err = !!ER && (window.__maniErr ?? cyc % 2 === 1);
    label = err ? 'Error típico: ' + ER.t : ph[pi] ?? ph.at(-1);
    const box = svg.parentNode;
    if (box.classList.contains('m3d')) { if (!S.running) draw3D(box, ex, k, pi, err); g.style.opacity = op; } // con la cámara en marcha, la demo 3D se pausa
    else { g.innerHTML = maniInner(ex, k, { ph: pi, err }); g.style.opacity = op; }
    if (lb) { lb.textContent = label; lb.classList.toggle('bad', err); }
  }
  requestAnimationFrame(animateManis);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(animateManis);
