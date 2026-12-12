// Panel web para gimnasios: socios, entrenadores y programas personalizados asignados a cada socio.
// Usa la misma biblioteca de ejercicios y el mismo formato de programa que la app del móvil.
import { EXERCISES, DISCIPLINES } from '../exercises.js';
import { PROGRAMS, progWeeks } from '../programs.js';
import { store } from './store.js';

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EXN = Object.fromEntries(EXERCISES.map(e => [e.id, e.name]));
const DISC = Object.fromEntries(DISCIPLINES.map(d => [d.id, d]));
const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];
const LIB = PROGRAMS.map(p => ({ ...p, id: 'lib:' + p.id, lib: true }));
const view = $('#view');

let S = {}; // caché de datos
async function refresh() {
  const [gym, coaches, members, programs, assignments] = await Promise.all([store.gym(), store.coaches(), store.members(), store.programs(), store.assignments()]);
  S = { gym, coaches, members, programs, assignments };
}
const allPrograms = () => [...S.programs, ...LIB];
const progById = id => allPrograms().find(p => p.id === id);
const coachName = id => S.coaches.find(c => c.id === id)?.name ?? 'Sin entrenador';
const assignOf = mid => S.assignments.find(a => a.memberId === mid);

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
function discTag(d) { const x = DISC[d]; return x ? `<span class="tag" style="color:${x.color}"><i></i>${esc(x.name)}</span>` : ''; }
function fmtDate(d) { return d ? new Date(d + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '—'; }
function daysSince(d) { return d ? Math.floor((Date.now() - new Date(d + 'T12:00')) / 864e5) : Infinity; }
function status(m) {
  const n = daysSince(m.lastSession);
  if (n <= 3) return `<span class="tag dot-ok"><i></i>Activo</span>`;
  if (n <= 7) return `<span class="tag dot-warn"><i></i>Hace ${n} días</span>`;
  return `<span class="tag dot-off"><i></i>${n === Infinity ? 'Sin empezar' : 'Inactivo ' + n + ' d'}</span>`;
}
function weekOf(a, p) {
  if (!a || !p) return '';
  const w = Math.floor(daysSince(a.start) / 7) + 1, t = progWeeks(p);
  return w > t ? 'Terminado' : `Semana ${Math.max(1, w)} de ${t}`;
}

// ---------- Rutas ----------
const routes = { resumen, socios, socio, programas, programa, entrenadores };
async function route() {
  const [name, id] = (location.hash.slice(1) || 'resumen').split('/');
  const fn = routes[name] || resumen;
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', false));
  const nav = { socio: 'socios', programa: 'programas' }[name] || name;
  document.querySelector(`[data-nav="${nav}"]`)?.setAttribute('aria-current', 'page');
  await refresh();
  $('#gymName').textContent = S.gym.name;
  view.innerHTML = fn(id ? decodeURIComponent(id) : undefined) || '';
  view.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('button,a,select,input')) return; location.hash = el.dataset.go; }));
  fn.bind?.(id ? decodeURIComponent(id) : undefined);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ---------- Resumen ----------
function resumen() {
  const act = S.members.filter(m => daysSince(m.lastSession) <= 7).length;
  const asg = S.assignments.length;
  const ses = S.members.reduce((a, m) => a + (m.sessions7d || 0), 0);
  const need = S.members.filter(m => !assignOf(m.id) || daysSince(m.lastSession) > 7);
  const byCoach = S.coaches.map(c => ({ c, n: S.members.filter(m => m.coachId === c.id).length, s: S.members.filter(m => m.coachId === c.id).reduce((a, m) => a + (m.sessions7d || 0), 0) }));
  const max = Math.max(1, ...byCoach.map(x => x.s));
  return `
  <div class="head"><div><h1>Resumen</h1><p>${esc(S.gym.name)} · últimos 7 días</p></div><div class="sp"></div>
    <a class="btn" href="#programa/nuevo">Nuevo programa</a><button class="btn pri" id="addMember">Añadir socio</button></div>
  <div class="kpis">
    <div class="kpi"><small>Socios</small><span class="num">${S.members.length}</span><span class="sub">${act} activos esta semana</span></div>
    <div class="kpi"><small>Con programa asignado</small><span class="num" style="color:var(--cy)">${asg}</span><span class="sub">${S.members.length - asg} sin programa</span></div>
    <div class="kpi"><small>Sesiones registradas</small><span class="num" style="color:var(--lime)">${ses}</span><span class="sub">con la cámara, esta semana</span></div>
    <div class="kpi"><small>Programas del gimnasio</small><span class="num" style="color:var(--vio)">${S.programs.length}</span><span class="sub">+ ${LIB.length} de la biblioteca</span></div>
  </div>
  <div class="grid2">
    <div><h2 style="margin-bottom:10px">Necesitan atención</h2>
      <div class="tbl">${need.length ? `<table><tbody>${need.map(m => `<tr class="click" data-go="socio/${m.id}">
        <td class="who"><b>${esc(m.name)}</b><span>${esc(coachName(m.coachId))}</span></td>
        <td>${assignOf(m.id) ? status(m) : '<span class="tag dot-warn"><i></i>Sin programa</span>'}</td>
        <td style="text-align:right"><a class="btn sm" href="#socio/${m.id}">${assignOf(m.id) ? 'Ver' : 'Asignar programa'}</a></td></tr>`).join('')}</tbody></table>`
        : '<div class="empty">Todos tus socios tienen programa y han entrenado esta semana.</div>'}</div></div>
    <div class="card"><h3>Sesiones por entrenador</h3><p class="muted" style="margin:4px 0 0;font-size:13px">Sesiones de sus socios esta semana</p>
      <div class="bars">${byCoach.map(x => `<div style="height:${x.s / max * 100}%" title="${x.s} sesiones"></div>`).join('')}</div>
      <div class="barlab">${byCoach.map(x => `<span>${esc(x.c.name.split(' ')[0])} · ${x.s}</span>`).join('')}</div>
    </div>
  </div>`;
}
resumen.bind = () => $('#addMember')?.addEventListener('click', memberDialog);

// ---------- Socios ----------
let filt = { q: '', coach: '' };
function socios() {
  return `
  <div class="head"><div><h1>Socios</h1><p>Asigna a cada socio su programa. Le aparece en la app del móvil al iniciar sesión.</p></div><div class="sp"></div>
    <button class="btn pri" id="addMember">Añadir socio</button></div>
  <div class="toolbar"><input type="search" id="q" placeholder="Buscar por nombre o email" value="${esc(filt.q)}" aria-label="Buscar socio">
    <select id="fc" aria-label="Filtrar por entrenador"><option value="">Todos los entrenadores</option>${S.coaches.map(c => `<option value="${c.id}" ${filt.coach === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
  <div class="tbl"><table><thead><tr><th>Socio</th><th>Entrenador</th><th>Programa</th><th>Progreso</th><th>Última sesión</th><th>Estado</th></tr></thead><tbody id="rows"></tbody></table></div>`;
}
function memberRows() {
  const q = filt.q.toLowerCase();
  const list = S.members.filter(m => (!filt.coach || m.coachId === filt.coach) && (!q || (m.name + ' ' + m.email).toLowerCase().includes(q)));
  $('#rows').innerHTML = list.map(m => {
    const a = assignOf(m.id), p = a && progById(a.programId);
    return `<tr class="click" data-go="socio/${m.id}" tabindex="0">
      <td class="who"><b>${esc(m.name)}</b><span>${esc(m.email)}</span></td>
      <td>${esc(coachName(m.coachId))}</td>
      <td>${p ? `<b>${esc(p.name)}</b>` : '<span class="dim">Sin asignar</span>'}</td>
      <td class="muted">${weekOf(a, p)}</td>
      <td class="muted">${fmtDate(m.lastSession)}</td>
      <td>${status(m)}</td></tr>`;
  }).join('') || '<tr><td colspan="6" class="empty">Ningún socio coincide con la búsqueda.</td></tr>';
  document.querySelectorAll('#rows [data-go]').forEach(el => {
    el.addEventListener('click', () => location.hash = el.dataset.go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') location.hash = el.dataset.go; });
  });
}
socios.bind = () => {
  memberRows();
  $('#q').addEventListener('input', e => { filt.q = e.target.value; memberRows(); });
  $('#fc').addEventListener('change', e => { filt.coach = e.target.value; memberRows(); });
  $('#addMember').addEventListener('click', memberDialog);
};

function memberDialog() {
  const d = $('#dlg');
  d.innerHTML = `<form method="dialog" id="mf"><h2 style="margin-bottom:14px">Añadir socio</h2>
    <label class="f"><span>Nombre</span><input type="text" name="name" required></label>
    <label class="f"><span>Email (con él inicia sesión en la app)</span><input type="email" name="email" required></label>
    <label class="f"><span>Entrenador</span><select name="coachId">${S.coaches.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    <div class="fields" style="grid-template-columns:1fr 1fr"><label class="f"><span>Objetivo</span><select name="goal">${DISCIPLINES.map(x => `<option>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="f"><span>Nivel</span><select name="level">${LEVELS.map(l => `<option>${l}</option>`).join('')}</select></label></div>
    <div class="acts"><button class="btn ghost" value="cancel" formnovalidate>Cancelar</button><button class="btn pri" value="ok">Añadir</button></div></form>`;
  d.showModal();
  d.onclose = async () => {
    if (d.returnValue !== 'ok') return;
    const f = Object.fromEntries(new FormData($('#mf')));
    const m = await store.saveMember(f); toast('Socio añadido'); location.hash = 'socio/' + m.id;
  };
}

// ---------- Ficha de socio ----------
function socio(id) {
  const m = S.members.find(x => x.id === id);
  if (!m) return `<a class="crumb" href="#socios">← Socios</a><div class="empty">No encuentro este socio.</div>`;
  const a = assignOf(id), p = a && progById(a.programId);
  const opt = (list, label) => `<optgroup label="${label}">${list.map(x => `<option value="${x.id}" ${a?.programId === x.id ? 'selected' : ''}>${esc(x.name)} · ${esc(x.level)} · ${x.days} días</option>`).join('')}</optgroup>`;
  return `
  <a class="crumb" href="#socios">← Socios</a>
  <div class="head"><div><h1>${esc(m.name)}</h1><p>${esc(m.email)} · objetivo ${esc(m.goal)} · ${esc(m.level)}</p></div><div class="sp"></div>${status(m)}</div>
  <div class="kpis">
    <div class="kpi"><small>Sesiones esta semana</small><span class="num">${m.sessions7d || 0}</span><span class="sub">objetivo: ${p?.days ?? '—'} días</span></div>
    <div class="kpi"><small>Última sesión</small><span class="num" style="font-size:40px">${fmtDate(m.lastSession)}</span><span class="sub">registrada con la cámara</span></div>
    <div class="kpi"><small>Programa</small><span class="num" style="font-size:28px;line-height:1.1">${p ? esc(p.name) : '—'}</span><span class="sub">${weekOf(a, p)}</span></div>
    <div class="kpi"><small>Entrenador</small><span class="num" style="font-size:28px;line-height:1.1">${esc(coachName(m.coachId))}</span></div>
  </div>
  <div class="grid2">
    <div class="card"><h3 style="margin-bottom:14px">Programa asignado</h3>
      <label class="f"><span>Programa</span><select id="prog"><option value="">— Sin programa —</option>${opt(S.programs, 'Del gimnasio')}${opt(LIB, 'Biblioteca de la app')}</select></label>
      <div class="fields" style="grid-template-columns:1fr 1fr">
        <label class="f"><span>Empieza el</span><input type="date" id="start" value="${a?.start ?? new Date().toISOString().slice(0, 10)}"></label>
        <label class="f"><span>Entrenador</span><select id="coach">${S.coaches.map(c => `<option value="${c.id}" ${m.coachId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      </div>
      <label class="f"><span>Nota para el socio (la verá en la app)</span><textarea id="note" placeholder="Ej.: sube 2,5 kg cada semana si todas las reps salen limpias">${esc(a?.note)}</textarea></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="saveA">Guardar asignación</button>
        <button class="btn" id="custom" ${p ? '' : 'disabled'}>Personalizar para ${esc(m.name.split(' ')[0])}</button>
        ${a ? '<button class="btn ghost danger" id="unA">Quitar programa</button>' : ''}</div>
      <label class="f" style="margin:18px 0 0"><span>Notas internas del entrenador (el socio no las ve)</span><textarea id="inotes">${esc(m.notes)}</textarea></label>
    </div>
    <div class="card prev" id="preview">${progPreview(p)}</div>
  </div>`;
}
function progPreview(p) {
  if (!p) return '<div class="empty">Elige un programa para ver sus fases y sesiones.</div>';
  return `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">${discTag(p.disc)}<span class="tag">${esc(p.level)}</span><span class="tag">${progWeeks(p)} semanas · ${p.days} días</span></div>
    <h3>${esc(p.name)}</h3>${p.phases.map(f => `<div class="ph"><b class="cond" style="font-size:17px">${esc(f.name)}</b> <span class="dim">· ${f.weeks} sem · ${esc(f.focus)}</span>
    ${f.sessions.map(s => `<div style="margin-top:6px"><span class="muted">${esc(s.name)}</span><ul>${s.items.map(it => `<li>${esc(EXN[it.ex] ?? it.ex)} — ${it.sets}×${esc(it.reps)}${it.note ? ` <span class="dim">(${esc(it.note)})</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>`).join('')}`;
}
socio.bind = id => {
  if (!$('#prog')) return;
  const m = S.members.find(x => x.id === id);
  $('#prog').addEventListener('change', e => { $('#preview').innerHTML = progPreview(progById(e.target.value)); $('#custom').disabled = !e.target.value; });
  $('#saveA').addEventListener('click', async () => {
    m.coachId = $('#coach').value; m.notes = $('#inotes').value; await store.saveMember(m);
    if ($('#prog').value) await store.assign(id, $('#prog').value, $('#start').value, $('#note').value); else await store.unassign(id);
    toast('Asignación guardada'); route();
  });
  $('#unA')?.addEventListener('click', async () => { await store.unassign(id); toast('Programa quitado'); route(); });
  $('#custom').addEventListener('click', async () => {
    const base = progById($('#prog').value); if (!base) return;
    const copy = JSON.parse(JSON.stringify(base)); delete copy.id; delete copy.lib;
    copy.name = `${base.name} · ${m.name.split(' ')[0]}`; copy.forMember = id;
    const saved = await store.saveProgram(copy);
    await store.assign(id, saved.id, $('#start').value, $('#note').value);
    location.hash = 'programa/' + saved.id;
  });
};

// ---------- Programas ----------
function programas() {
  const card = (p, lib) => `<div class="pcard" style="--c:${DISC[p.disc]?.color ?? 'var(--cy)'}">
    <div class="meta">${discTag(p.disc)}<span class="tag">${esc(p.level)}</span></div>
    <h3>${esc(p.name)}</h3><p>${esc(p.desc || '')}</p>
    <div class="dim" style="font-size:12px">${progWeeks(p)} semanas · ${p.days} días/sem · ${S.assignments.filter(a => a.programId === p.id).length} socios</div>
    <div class="acts">${lib ? `<button class="btn sm" data-dup="${p.id}">Copiar y editar</button>` : `<a class="btn sm" href="#programa/${encodeURIComponent(p.id)}">Editar</a><button class="btn sm ghost danger" data-del="${p.id}">Borrar</button>`}</div></div>`;
  return `
  <div class="head"><div><h1>Programas</h1><p>Crea programas propios o copia uno de la biblioteca de la app y adáptalo.</p></div><div class="sp"></div>
    <a class="btn pri" href="#programa/nuevo">Nuevo programa</a></div>
  <div class="sec"><h2>Del gimnasio</h2><small>${S.programs.length}</small></div>
  ${S.programs.length ? `<div class="progs">${S.programs.map(p => card(p)).join('')}</div>` : '<div class="card empty">Aún no tienes programas propios.</div>'}
  <div class="sec"><h2>Biblioteca de la app</h2><small>solo lectura · cópialos para editarlos</small></div>
  <div class="progs">${LIB.map(p => card(p, true)).join('')}</div>`;
}
programas.bind = () => {
  view.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', async () => {
    const c = JSON.parse(JSON.stringify(progById(b.dataset.dup))); delete c.id; delete c.lib; c.name += ' (gimnasio)';
    const s = await store.saveProgram(c); toast('Programa copiado'); location.hash = 'programa/' + s.id;
  }));
  view.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
    const n = S.assignments.filter(a => a.programId === b.dataset.del).length;
    const d = $('#dlg');
    d.innerHTML = `<form method="dialog"><h2>¿Borrar el programa?</h2><p class="muted">${n ? `Lo tienen asignado ${n} socios y se quedarán sin programa.` : 'Ningún socio lo tiene asignado.'}</p>
      <div class="acts"><button class="btn ghost" value="cancel">Cancelar</button><button class="btn danger" value="ok">Borrar</button></div></form>`;
    d.showModal(); d.onclose = async () => { if (d.returnValue === 'ok') { await store.deleteProgram(b.dataset.del); toast('Programa borrado'); route(); } };
  }));
};

// ---------- Editor de programa ----------
let draft;
const E = () => ({ ex: EXERCISES[0].id, sets: 3, reps: '10', rest: 90, note: '' });
function programa(id) {
  if (id === 'nuevo') draft = { name: '', disc: 'hipertrofia', level: 'Principiante', days: 3, desc: '', phases: [{ name: 'Fase 1', weeks: 4, focus: '', sessions: [{ name: 'Día A', items: [E()] }] }] };
  else { const p = S.programs.find(x => x.id === id); if (!p) return `<a class="crumb" href="#programas">← Programas</a><div class="empty">No encuentro este programa.</div>`; draft = JSON.parse(JSON.stringify(p)); }
  const forM = draft.forMember && S.members.find(m => m.id === draft.forMember);
  return `
  <a class="crumb" href="${forM ? '#socio/' + forM.id : '#programas'}">← ${forM ? esc(forM.name) : 'Programas'}</a>
  <div class="head"><div><h1>${id === 'nuevo' ? 'Nuevo programa' : 'Editar programa'}</h1><p>${forM ? `Versión personalizada para ${esc(forM.name)}` : 'Mismo formato que los programas de la app: fases por semanas y sesiones que rotan.'}</p></div><div class="sp"></div>
    <button class="btn pri" id="saveP">Guardar programa</button></div>
  <div class="card" style="margin-bottom:16px"><div class="fields">
    <label class="f w2"><span>Nombre</span><input type="text" data-k="name" value="${esc(draft.name)}" placeholder="Ej.: Hipertrofia 4 días para principiantes"></label>
    <label class="f"><span>Disciplina</span><select data-k="disc">${DISCIPLINES.map(d => `<option value="${d.id}" ${draft.disc === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
    <label class="f"><span>Nivel</span><select data-k="level">${LEVELS.map(l => `<option ${draft.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f"><span>Días por semana</span><input type="number" min="1" max="7" data-k="days" value="${draft.days}"></label>
    <label class="f w4" style="grid-column:2/-1"><span>Descripción (la ve el socio)</span><input type="text" data-k="desc" value="${esc(draft.desc)}"></label>
  </div></div>
  <div id="phases"></div>
  <button class="btn" id="addPh">+ Añadir fase</button>`;
}
const exOptions = sel => DISCIPLINES.map(d => `<optgroup label="${esc(d.name)}">${EXERCISES.filter(e => e.disc.includes(d.id)).map(e => `<option value="${e.id}" ${e.id === sel ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</optgroup>`).join('');
function renderPhases() {
  $('#phases').innerHTML = draft.phases.map((f, fi) => `<section class="phase">
    <header><label class="f"><span>Fase ${fi + 1}</span><input type="text" data-p="${fi}" data-k="name" value="${esc(f.name)}"></label>
      <label class="f"><span>Semanas</span><input type="number" min="1" max="52" data-p="${fi}" data-k="weeks" value="${f.weeks}"></label>
      <label class="f"><span>Enfoque</span><input type="text" data-p="${fi}" data-k="focus" value="${esc(f.focus)}" placeholder="Ej.: técnica y volumen moderado"></label>
      <button class="btn sm ghost danger" data-act="delPh" data-p="${fi}" ${draft.phases.length < 2 ? 'disabled' : ''}>Quitar fase</button></header>
    ${f.sessions.map((s, si) => `<div class="sess"><div class="top"><input type="text" data-p="${fi}" data-s="${si}" data-k="name" value="${esc(s.name)}" aria-label="Nombre de la sesión">
        <span class="dim" style="font-size:12px">${s.items.length} ejercicios</span><span style="flex:1"></span>
        <button class="btn sm ghost danger" data-act="delS" data-p="${fi}" data-s="${si}" ${f.sessions.length < 2 ? 'disabled' : ''}>Quitar sesión</button></div>
      <table class="items"><thead><tr><th>Ejercicio</th><th>Series</th><th>Reps / s</th><th>Descanso (s)</th><th>Nota</th><th></th></tr></thead><tbody>
      ${s.items.map((it, ii) => { const at = `data-p="${fi}" data-s="${si}" data-i="${ii}"`; return `<tr>
        <td><select ${at} data-k="ex" aria-label="Ejercicio">${exOptions(it.ex)}</select></td>
        <td class="n"><input type="number" min="1" max="20" ${at} data-k="sets" value="${it.sets}" aria-label="Series"></td>
        <td class="rr"><input type="text" ${at} data-k="reps" value="${esc(it.reps)}" aria-label="Repeticiones"></td>
        <td class="rr"><input type="number" min="0" step="15" ${at} data-k="rest" value="${it.rest}" aria-label="Descanso"></td>
        <td><input type="text" ${at} data-k="note" value="${esc(it.note)}" aria-label="Nota"></td>
        <td><button class="btn sm ghost danger" data-act="delI" ${at} aria-label="Quitar ejercicio">✕</button></td></tr>`; }).join('')}
      </tbody></table><button class="btn sm ghost" data-act="addI" data-p="${fi}" data-s="${si}">+ Ejercicio</button></div>`).join('')}
    <div class="addrow"><button class="btn sm" data-act="addS" data-p="${fi}">+ Sesión</button></div></section>`).join('');
}
programa.bind = id => {
  if (!$('#phases')) return;
  renderPhases();
  view.addEventListener('input', onEdit); view.addEventListener('change', onEdit);
  function onEdit(e) {
    const t = e.target, k = t.dataset.k; if (!k) return;
    const num = ['days', 'weeks', 'sets', 'rest'].includes(k);
    const v = num ? Math.max(0, parseInt(t.value) || 0) : t.value;
    const { p, s, i } = t.dataset;
    const obj = p == null ? draft : s == null ? draft.phases[p] : i == null ? draft.phases[p].sessions[s] : draft.phases[p].sessions[s].items[i];
    obj[k] = v;
  }
  $('#phases').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, p, s, i } = b.dataset, f = draft.phases[p];
    if (act === 'addI') f.sessions[s].items.push(E());
    if (act === 'delI') f.sessions[s].items.splice(i, 1);
    if (act === 'addS') f.sessions.push({ name: 'Día ' + String.fromCharCode(65 + f.sessions.length), items: [E()] });
    if (act === 'delS') f.sessions.splice(s, 1);
    if (act === 'delPh') draft.phases.splice(p, 1);
    renderPhases();
  });
  $('#addPh').addEventListener('click', () => { draft.phases.push({ name: 'Fase ' + (draft.phases.length + 1), weeks: 3, focus: '', sessions: [{ name: 'Día A', items: [E()] }] }); renderPhases(); });
  $('#saveP').addEventListener('click', async () => {
    if (!draft.name.trim()) { toast('Ponle un nombre al programa'); view.querySelector('[data-k=name]').focus(); return; }
    draft.phases.forEach(f => f.sessions = f.sessions.map(s => ({ ...s, items: s.items.filter(it => it.ex) })));
    const s = await store.saveProgram(draft); toast('Programa guardado');
    location.hash = draft.forMember ? 'socio/' + draft.forMember : 'programa/' + s.id;
  });
};

// ---------- Entrenadores ----------
function entrenadores() {
  return `
  <div class="head"><div><h1>Entrenadores</h1><p>Cada entrenador ve y gestiona a sus socios.</p></div><div class="sp"></div><button class="btn pri" id="addC">Añadir entrenador</button></div>
  <div class="tbl"><table><thead><tr><th>Entrenador</th><th>Socios</th><th>Con programa</th><th>Sesiones esta semana</th></tr></thead><tbody>
  ${S.coaches.map(c => { const ms = S.members.filter(m => m.coachId === c.id); return `<tr class="click" data-go="socios" data-coach="${c.id}">
    <td class="who"><b>${esc(c.name)}</b><span>${esc(c.email)}</span></td><td class="num cond" style="font-size:24px">${ms.length}</td>
    <td>${ms.filter(m => assignOf(m.id)).length}</td><td>${ms.reduce((a, m) => a + (m.sessions7d || 0), 0)}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
entrenadores.bind = () => {
  view.querySelectorAll('[data-coach]').forEach(r => r.addEventListener('click', () => { filt.coach = r.dataset.coach; }, true));
  $('#addC').addEventListener('click', () => {
    const d = $('#dlg');
    d.innerHTML = `<form method="dialog" id="cf"><h2 style="margin-bottom:14px">Añadir entrenador</h2>
      <label class="f"><span>Nombre</span><input type="text" name="name" required></label>
      <label class="f"><span>Email</span><input type="email" name="email" required></label>
      <div class="acts"><button class="btn ghost" value="cancel" formnovalidate>Cancelar</button><button class="btn pri" value="ok">Añadir</button></div></form>`;
    d.showModal(); d.onclose = async () => { if (d.returnValue !== 'ok') return; await store.saveCoach(Object.fromEntries(new FormData($('#cf')))); toast('Entrenador añadido'); route(); };
  });
};

// ---------- Inicio ----------
$('#mode').innerHTML = store.mode === 'demo'
  ? `<b>Modo demo</b><br>Los datos se guardan solo en este navegador. <button class="btn sm ghost" id="reset" style="padding:0;min-height:0;margin-top:6px">Restablecer datos de ejemplo</button>`
  : 'Conectado';
$('#reset')?.addEventListener('click', async () => { await store.reset(); toast('Datos de ejemplo restablecidos'); route(); });
route();
