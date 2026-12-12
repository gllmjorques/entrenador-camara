// Capa de datos del panel. Ahora guarda todo en este navegador (modo demo) con datos de ejemplo.
// La interfaz es asíncrona a propósito: el backend real (Supabase, D1…) solo tiene que implementar
// estas mismas funciones y el resto del panel no cambia.
//
// Modelo:
//   gym      { id, name }
//   coach    { id, name, email }
//   member   { id, name, email, coachId, goal, level, notes, active, lastSession, sessions7d }
//   program  { id, name, disc, level, days, desc, phases:[{ name, weeks, focus, sessions:[{ name, items:[{ ex, sets, reps, rest, note }] }] }] }
//            (mismo formato que programs.js de la app, así el móvil lo usa tal cual)
//   assignment { id, memberId, programId, start (YYYY-MM-DD), note }

const KEY = 'pt.panel.v1';
const uid = p => p + '_' + Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

function seed() {
  const coaches = [
    { id: 'c_marta', name: 'Marta Ferrer', email: 'marta@gimnasio.demo' },
    { id: 'c_jordi', name: 'Jordi Puig', email: 'jordi@gimnasio.demo' },
  ];
  const m = (name, coachId, goal, level, last, s7) => ({ id: uid('m'), name, email: name.split(' ')[0].toLowerCase() + '@correo.demo', coachId, goal, level, notes: '', active: true, lastSession: last, sessions7d: s7 });
  const members = [
    m('Laura Gómez', 'c_marta', 'Hipertrofia', 'Intermedio', daysAgo(1), 3),
    m('Pau Martí', 'c_marta', 'Halterofilia', 'Principiante', daysAgo(2), 2),
    m('Nerea Sanz', 'c_jordi', 'Fuerza', 'Avanzado', daysAgo(0), 4),
    m('Iván Ruiz', 'c_jordi', 'Calistenia', 'Principiante', daysAgo(9), 0),
    m('Clara Vidal', 'c_marta', 'Hipertrofia', 'Principiante', null, 0),
    m('Hugo Navarro', 'c_jordi', 'Fuerza', 'Intermedio', daysAgo(3), 2),
  ];
  const E = (ex, sets, reps, rest = 90, note = '') => ({ ex, sets, reps: String(reps), rest, note });
  const programs = [{
    id: 'gp_fuerza_base', name: 'Fuerza base 3 días (gimnasio)', disc: 'fuerza', level: 'Intermedio', days: 3,
    desc: 'Programa propio del gimnasio: tres básicos por sesión con progresión lineal.',
    phases: [{ name: 'Base', weeks: 4, focus: 'Técnica y volumen moderado', sessions: [
      { name: 'Día A', items: [E('sentadilla', 5, 5, 180), E('press-banca', 5, 5, 150), E('remo-barra', 3, 8, 90)] },
      { name: 'Día B', items: [E('peso-muerto', 3, 5, 180), E('press-militar', 4, 6, 120), E('dominadas', 3, '6-8', 90)] },
    ] }],
  }];
  const assignments = [
    { id: uid('a'), memberId: members[2].id, programId: 'gp_fuerza_base', start: daysAgo(14), note: 'Sube 2,5 kg cada semana si todas las reps salen limpias.' },
    { id: uid('a'), memberId: members[5].id, programId: 'gp_fuerza_base', start: daysAgo(7), note: '' },
    { id: uid('a'), memberId: members[0].id, programId: 'lib:ppl', start: daysAgo(10), note: '' },
  ];
  return { gym: { id: 'g_demo', name: 'Gimnasio demo' }, coaches, members, programs, assignments };
}

let db;
function load() {
  if (db) return db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db) { db = seed(); save(); }
  return db;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { } }
const clone = o => JSON.parse(JSON.stringify(o));

export const store = {
  mode: 'demo',
  async gym() { return clone(load().gym); },
  async coaches() { return clone(load().coaches); },
  async saveCoach(c) {
    const d = load(); if (!c.id) { c.id = uid('c'); d.coaches.push(c); } else Object.assign(d.coaches.find(x => x.id === c.id), c);
    save(); return clone(c);
  },
  async members() { return clone(load().members); },
  async saveMember(mb) {
    const d = load();
    if (!mb.id) { mb = { active: true, lastSession: null, sessions7d: 0, notes: '', ...mb, id: uid('m') }; d.members.push(mb); }
    else Object.assign(d.members.find(x => x.id === mb.id), mb);
    save(); return clone(mb);
  },
  async programs() { return clone(load().programs); },
  async saveProgram(p) {
    const d = load(); if (!p.id) { p.id = uid('gp'); d.programs.push(p); }
    else { const i = d.programs.findIndex(x => x.id === p.id); if (i < 0) d.programs.push(p); else d.programs[i] = p; }
    save(); return clone(p);
  },
  async deleteProgram(id) {
    const d = load(); d.programs = d.programs.filter(p => p.id !== id);
    d.assignments = d.assignments.filter(a => a.programId !== id); save();
  },
  async assignments() { return clone(load().assignments); },
  async assign(memberId, programId, start = today(), note = '') {
    const d = load(); d.assignments = d.assignments.filter(a => a.memberId !== memberId);
    const a = { id: uid('a'), memberId, programId, start, note }; d.assignments.push(a); save(); return clone(a);
  },
  async unassign(memberId) { const d = load(); d.assignments = d.assignments.filter(a => a.memberId !== memberId); save(); },
  async reset() { db = seed(); save(); },
};
