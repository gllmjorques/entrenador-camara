// Holograma corporal (frente y espalda) y medallas dinámicas en SVG.
let uid = 0;

// ---------- Cuerpo ----------
// Se dibuja la mitad derecha (x >= 100) y se refleja. Cada músculo puede tener varias cabezas.
const SIL = 'M107 46Q108 54 112 57Q122 60 131 62Q146 66 150 82Q153 96 153 110Q156 126 157 140Q161 158 160 176Q159 192 155 205Q160 212 159 222Q156 232 151 230Q147 222 147 210Q144 196 142 178Q139 160 139 148Q136 132 135 116L133 106Q129 112 128 122Q126 146 123 170Q124 182 129 192Q135 210 135 232Q134 258 128 282Q126 290 128 300Q131 318 128 340Q125 356 122 368Q126 378 127 384Q116 388 108 386Q107 376 110 366Q108 344 107 322Q107 300 106 290Q104 270 104 248Q102 222 100 204';
const FRONT = {
  trapecio: ['M108 52Q118 58 130 62L113 63Q109 58 108 52Z'],
  hombros: ['M128 63Q144 64 149 79Q152 92 147 104Q141 95 136 88Q130 80 126 70Z'],
  pecho: ['M103 66L126 66Q132 74 135 84L104 80Z', 'M104 82L135 86Q134 98 124 104Q112 108 104 104Z'],
  biceps: ['M136 99Q148 98 151 112Q152 127 147 139Q140 135 137 121Q135 108 136 99Z'],
  antebrazo: ['M148 143Q157 147 158 164Q158 184 155 201Q149 194 146 178Q143 158 148 143Z', 'M141 146Q146 150 146 166Q145 182 147 196Q142 186 140 168Z'],
  abdomen: ['M102 108h12q3 0 3 3v10q0 3-3 3h-12Z', 'M102 127h12q3 0 3 3v10q0 3-3 3h-12Z', 'M102 146h12q3 0 3 3v10q0 3-3 3h-12Z', 'M102 165h13q2 0 1 4l-3 12q-3 6-11 9Z', 'M121 108Q130 116 128 140Q126 160 120 178Q122 142 119 112Z'],
  cuadriceps: ['M119 196Q132 200 134 226Q133 256 126 280Q120 262 119 236Z', 'M108 199Q118 196 119 214Q120 246 116 272Q110 258 108 236Z', 'M106 250Q114 254 116 272Q113 284 106 280Q103 266 106 250Z'],
  aductores: ['M101 202L106 203Q106 228 105 247Q101 236 101 218Z'],
  gemelos: ['M115 296Q126 294 127 312Q127 336 122 356Q116 346 115 328Z', 'M108 301Q113 305 112 330Q109 322 108 301Z'],
};
const BACK = {
  trapecio: ['M100 46L108 50Q119 58 131 63Q120 70 112 80L100 110Z'],
  hombros: ['M128 63Q144 64 149 79Q152 92 147 104Q141 95 136 88Q130 80 126 70Z'],
  espalda: ['M113 76Q125 68 132 72Q131 84 121 89Q114 85 113 76Z', 'M103 112L114 84Q120 92 131 90L134 100Q130 128 108 150Q103 132 103 112Z'],
  triceps: ['M136 99Q148 98 151 114Q151 129 146 139Q140 128 137 116Z', 'M141 104Q146 112 145 126Q142 118 141 104Z'],
  antebrazo: ['M148 143Q157 147 158 164Q158 184 155 201Q149 194 146 178Q143 158 148 143Z', 'M141 146Q146 150 146 166Q145 182 147 196Q142 186 140 168Z'],
  lumbar: ['M101 152Q111 152 121 142Q123 160 119 180L101 182Z'],
  gluteo: ['M101 185Q118 178 128 188Q136 200 132 214Q120 224 101 220Z'],
  isquios: ['M104 224Q116 220 118 236Q118 262 113 278Q106 266 104 248Z', 'M119 224Q131 222 133 236Q132 262 125 280Q120 262 119 240Z'],
  gemelos: ['M110 290Q119 286 119 300Q119 322 115 336Q109 326 109 308Z', 'M120 288Q130 288 130 306Q129 326 123 340Q120 320 120 300Z', 'M113 342Q121 344 122 360Q117 364 113 358Z'],
};
// Líneas de detalle (definición muscular, articulaciones)
const DET_F = 'M104 80Q118 82 135 85M126 70Q132 84 137 96M119 236Q122 256 120 276M113 63Q118 66 126 66M126 286Q118 292 110 286';
const DET_B = 'M113 76Q120 80 131 72M126 286Q118 292 110 286M101 220Q116 226 132 214';

export function heat(f) {
  if (!(f > 0)) return '#1a2440';
  return f < 0.34 ? '#22e3ff' : f < 0.67 ? '#ffb020' : '#ff3d7f';
}
const centroid = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x = 0, y = 0, c = 0; for (let i = 0; i + 1 < n.length; i += 2) { if (n[i] < 98 || n[i] > 165) continue; x += n[i]; y += n[i + 1]; c++; } return c ? [x / c, y / c] : [110, 100]; };
const mirror = d => `<g transform="translate(200 0) scale(-1 1)">${d}</g>`;

// levels: { músculo: 0..1 }, names: nombres visibles, colorOf: color fijo por músculo (rangos)
export function bodySVG(levels, names = {}, colorOf = null) {
  const view = (map, det, label) => {
    const id = 'hb' + (++uid);
    const parts = Object.entries(map).map(([k, ds]) => {
      const f = Math.min(1, levels[k] || 0), col = colorOf ? colorOf(k) : heat(f), on = f > 0 && col !== '#1a2440';
      const shapes = ds.map(d => `<path d="${d}"/>`).join('');
      const g = on
        ? `<g class="mus on" data-m="${k}" style="fill:url(#${id}m${k});stroke:${col};animation-duration:${(3.2 - 1.8 * f).toFixed(2)}s"><title>${names[k] || k}</title>${shapes}<g fill="url(#${id}h)" stroke="none">${shapes}</g></g>`
        : `<g class="mus" data-m="${k}"><title>${names[k] || k}</title>${shapes}</g>`;
      const grad = on ? `<linearGradient id="${id}m${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${(0.6 + 0.4 * f).toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="${(0.3 + 0.35 * f).toFixed(2)}"/></linearGradient>` : '';
      return { k, f, on, col, g, grad, c: centroid(ds[0]) };
    });
    // Rótulos para los 3 músculos más trabajados de esta vista
    const top = parts.filter(p => p.on).sort((a, b) => b.f - a.f).slice(0, 3);
    const used = [];
    const callouts = top.map((p, i) => {
      const left = i === 1, [cx0, cy] = p.c, cx = left ? 200 - cx0 : cx0;
      let ty = Math.max(22, Math.min(372, cy)); while (used.some(u => u.l === left && Math.abs(u.y - ty) < 26)) ty += 26; used.push({ l: left, y: ty });
      const x1 = left ? 14 : 186, x2 = left ? -36 : 236, anchor = left ? 'start' : 'end';
      return `<g class="call" style="animation-delay:${(0.25 + i * 0.18).toFixed(2)}s"><path d="M${cx.toFixed(1)} ${cy.toFixed(1)}L${x1} ${ty.toFixed(1)}H${x2}" fill="none" stroke="${p.col}" stroke-width=".7" stroke-opacity=".85"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.2" fill="${p.col}"/>
        <text x="${x2}" y="${(ty - 3).toFixed(1)}" text-anchor="${anchor}" class="cl">${(names[p.k] || p.k).toUpperCase()}</text>${colorOf ? '' : `<text x="${x2}" y="${(ty + 10).toFixed(1)}" text-anchor="${anchor}" class="cv" fill="${p.col}">${Math.round(p.f * 100)}%</text>`}</g>`;
    }).join('');
    const half = parts.map(p => p.g).join('');
    return `<svg viewBox="-40 0 280 414" class="bodyv" role="img" aria-label="Músculos, vista ${label}"><defs>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22e3ff" stop-opacity=".16"/><stop offset="1" stop-color="#8b5cff" stop-opacity=".07"/></linearGradient>
      <pattern id="${id}h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0V3" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/></pattern>
      <pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#22e3ff" fill-opacity=".16"/></pattern>
      <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22e3ff" stop-opacity="0"/><stop offset=".85" stop-color="#22e3ff" stop-opacity=".3"/><stop offset="1" stop-color="#e8fdff" stop-opacity=".9"/></linearGradient>
      <filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <clipPath id="${id}c"><path d="${SIL}"/><path d="${SIL}" transform="translate(200 0) scale(-1 1)"/><ellipse cx="100" cy="28" rx="15" ry="19"/></clipPath>
      ${parts.map(p => p.grad).join('')}</defs>
      <rect x="-40" y="0" width="280" height="414" fill="url(#${id}d)"/>
      <path class="brk" d="M-36 14V2H-24M236 14V2H224M-36 400V412H-24M236 400V412H224"/>
      <g class="plat"><ellipse cx="100" cy="390" rx="56" ry="10" class="pr1"/><g transform="translate(100 390) scale(1 .19)"><circle r="74" class="pr2"/></g></g>
      <g class="sil"><path d="${SIL}" fill="url(#${id}s)"/>${mirror(`<path d="${SIL}" fill="url(#${id}s)"/>`)}<ellipse cx="100" cy="28" rx="15" ry="19" fill="url(#${id}s)"/></g>
      <g class="det"><path d="${det}"/>${mirror(`<path d="${det}"/>`)}</g>
      <g filter="url(#${id}g)" stroke-width=".8" stroke-linejoin="round">${half}${mirror(half)}</g>
      <g clip-path="url(#${id}c)"><rect class="scan" x="40" y="-60" width="120" height="60" fill="url(#${id}l)"/></g>
      ${callouts}
      <text x="100" y="411" text-anchor="middle" class="vl">${label.toUpperCase()}</text></svg>`;
  };
  return `<div class="body3d holo"><div class="bodyrot">${view(FRONT, DET_F, 'frente')}${view(BACK, DET_B, 'espalda')}</div></div>`;
}

// ---------- Medallas ----------
const METAL = {
  bronce: ['#ffe0c2', '#d9884a', '#6b3412', '#ff9c5a'],
  plata: ['#ffffff', '#c3cde0', '#4c586f', '#9fe9ff'],
  oro: ['#fff6c4', '#f4b62e', '#7a4d00', '#ffd54d'],
  platino: ['#f0ffff', '#86f1ff', '#1b5f7a', '#b98cff'],
};
// Forma por metal: bronce círculo, plata hexágono, oro octógono, platino estrella de 12 puntas
const poly = (n, r, rot = 0, r2 = null) => { const pts = [], k = r2 ? n * 2 : n; for (let i = 0; i < k; i++) { const a = rot + (i * 2 * Math.PI) / k, rr = r2 && i % 2 ? r2 : r; pts.push(`${(60 + rr * Math.sin(a)).toFixed(1)} ${(60 - rr * Math.cos(a)).toFixed(1)}`); } return 'M' + pts.join('L') + 'Z'; };
const SHAPE = {
  bronce: r => `M${60 - r} 60a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  plata: r => poly(6, r * 1.08, 0),
  oro: r => poly(8, r * 1.05, Math.PI / 8),
  platino: r => poly(12, r * 1.1, 0, r * 0.95),
};
const ICONS = {
  play: '<path d="M9 6v12l10-6z"/>', bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke-width="2.4"/><circle cx="12" cy="12" r="3.2"/>',
  check: '<path d="M4 12.5l5 5L20 6.5" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>', star: '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>',
  up: '<path d="M12 3l7 8h-4.5v9h-5v-9H5z"/>', grid: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>', bar: '<path d="M1 10h3v4H1zM20 10h3v4h-3zM4 7h3v10H4zM17 7h3v10h-3zM7 11h10v2H7z"/>',
  hold: '<circle cx="5" cy="9" r="2.5"/><path d="M7 10.5l14 2v2.2L7 13z"/><path d="M8 13v6h2v-5z"/>', sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M4.2 19.8L7 17M17 7l2.8-2.8" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  moon: '<path d="M20 15A9 9 0 019 4a8 8 0 1011 11z"/>', flag: '<path d="M5 2v20h2.4v-8h9l-1.6-3.5L16.4 7H7.4V2z"/>', medal: '<circle cx="12" cy="14" r="6.5"/><path d="M8 2h3l2 5h-3zM16 2h-3l-2 5h3z"/>',
  cal: '<path d="M3 5h18v16H3z" fill="none" stroke-width="2.2"/><path d="M3 5h18v4H3zM7 2v4M17 2v4" stroke-width="2.2"/><path d="M7 12h3v3H7zM14 12h3v3h-3z"/>',
};
const glyphOf = (icon, col) => ICONS[icon]
  ? `<g transform="translate(41.4 41.4) scale(1.55)" fill="${col}" stroke="${col}">${ICONS[icon]}</g>`
  : `<text x="60" y="${icon.length > 2 ? 69 : 71}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${icon.length > 2 ? 26 : 32}" fill="${col}">${icon}</text>`;

// a: [id, nombre, desc, metal, icono]; prog: 0..1 de avance para las bloqueadas
export function medalSVG(a, unlocked, prog = 0) {
  const [, name, , metal, icon] = a, m = METAL[metal], id = 'md' + (++uid), S = SHAPE[metal];
  if (!unlocked) {
    const R = 54, C = 2 * Math.PI * R, p = Math.max(0, Math.min(1, prog));
    return `<svg viewBox="0 0 120 120" class="medal-svg lk" role="img" aria-label="${name} (bloqueado, ${Math.round(p * 100)}%)"><defs>
      <radialGradient id="${id}g" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="#1e2a4a"/><stop offset="1" stop-color="#070b16"/></radialGradient></defs>
      <circle cx="60" cy="60" r="${R}" fill="none" stroke="#1a2440" stroke-width="3"/>
      ${p > 0 ? `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${m[3]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)" class="pring"/>` : ''}
      <path d="${S(44)}" fill="url(#${id}g)" stroke="#2a3556" stroke-width="1.2"/><path d="${S(37)}" fill="none" stroke="#2a3556" stroke-dasharray="1.5 2.5"/>
      ${glyphOf(icon, '#33416a')}</svg>`;
  }
  return `<svg viewBox="0 0 120 120" class="medal-svg" role="img" aria-label="${name}"><defs>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m[0]}"/><stop offset=".35" stop-color="${m[1]}"/><stop offset=".6" stop-color="${m[2]}"/><stop offset=".8" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient>
    <radialGradient id="${id}f" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${m[0]}"/><stop offset=".5" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></radialGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${id}c"><path d="${S(52)}"/></clipPath>
    <filter id="${id}e" x="-20%" y="-20%" width="140%" height="140%"><feOffset in="SourceAlpha" dx="-.7" dy="-.9" result="hi"/><feFlood flood-color="#fff" flood-opacity=".7"/><feComposite in2="hi" operator="in" result="h"/><feMerge><feMergeNode in="h"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <circle class="aura" cx="60" cy="60" r="58" fill="none" stroke="${m[3]}" stroke-opacity=".45" stroke-width="1" stroke-dasharray="1 5"/>
    <path d="${S(52)}" fill="url(#${id}r)"/><path d="${S(52)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/>
    <path d="${S(44)}" fill="url(#${id}f)" stroke="${m[2]}" stroke-opacity=".6"/>
    <path d="${S(38)}" fill="none" stroke="${m[2]}" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="2 2.5"/>
    <g filter="url(#${id}e)">${glyphOf(icon, m[2])}</g>
    <g clip-path="url(#${id}c)"><rect class="shine" x="-40" y="-30" width="26" height="180" fill="url(#${id}s)" transform="rotate(22 60 60)"/></g>
    <g class="spark" fill="#fff"><circle cx="60" cy="3" r="1.6"/><circle cx="114" cy="74" r="1.1"/><circle cx="14" cy="98" r="1.3"/></g></svg>`;
}

// Reverso de la medalla para el visor 3D
export function medalBackSVG(a, date) {
  const [, name, , metal] = a, m = METAL[metal], id = 'mb' + (++uid), S = SHAPE[metal];
  const lines = []; let cur = '';
  for (const w of name.toUpperCase().split(' ')) { if (cur && (cur + ' ' + w).length > 12) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } lines.push(cur);
  const y0 = 56 - (lines.length - 1) * 6;
  return `<svg viewBox="0 0 120 120" class="medal-svg" aria-hidden="true"><defs>
    <linearGradient id="${id}r" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m[0]}"/><stop offset=".4" stop-color="${m[1]}"/><stop offset=".7" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[1]}"/></linearGradient>
    <radialGradient id="${id}f" cx="60%" cy="30%" r="85%"><stop offset="0" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></radialGradient></defs>
    <path d="${S(52)}" fill="url(#${id}r)"/><path d="${S(44)}" fill="url(#${id}f)"/>
    ${lines.map((l, i) => `<text x="60" y="${y0 + i * 12}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="11" fill="${m[0]}" letter-spacing="1">${l}</text>`).join('')}
    <path d="M44 ${y0 + lines.length * 12 - 6}h32" stroke="${m[0]}" stroke-opacity=".5"/>
    <text x="60" y="${y0 + lines.length * 12 + 4}" text-anchor="middle" font-family="Inter" font-size="6.5" fill="${m[0]}" opacity=".9">${date || ''}</text></svg>`;
}
