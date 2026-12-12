// Mapa muscular (frente y espalda), versión hombre y mujer, y medallas dinámicas en SVG.
let uid = 0;

// ---------- Cuerpo ----------
// Se dibuja la mitad derecha (x >= 100, coordenadas absolutas) y se refleja.
const SIL = 'M100 10Q114 10 115 28Q115 42 109 48L110 54Q120 58 132 60Q148 62 153 76Q157 90 155 104Q160 118 160 132Q162 140 163 146Q168 160 168 176Q166 192 162 204Q168 212 167 224Q164 236 157 234Q152 228 153 214Q148 190 147 176Q146 160 146 150Q142 136 141 122Q140 112 137 106Q134 112 133 124Q130 144 128 162Q130 176 134 190Q140 210 140 232Q138 260 131 282Q131 292 133 302Q138 320 134 342Q130 360 126 372Q130 380 130 388Q120 392 110 389Q109 380 112 372Q109 350 109 330Q108 310 109 300Q107 290 107 282Q104 262 104 244Q102 220 100 208';
const DELT = 'M133 62Q149 63 153 78Q156 92 153 104Q146 98 141 90Q136 80 132 68Z';
const FORE = ['M154 145Q164 150 165 166Q165 186 160 200Q154 192 152 178Q150 160 154 145Z', 'M147 150Q151 156 151 170Q151 186 155 198Q148 190 146 174Q145 160 147 150Z'];
const FRONT = {
  trapecio: ['M110 55Q120 58 131 61Q120 64 112 64Q110 60 110 55Z'],
  hombros: [DELT],
  pecho: ['M103 64L130 66Q136 74 139 86Q122 84 103 84Z', 'M103 87L139 89Q138 100 128 106Q114 110 103 106Z'],
  biceps: ['M141 95Q153 98 156 112Q157 128 152 140Q144 136 141 122Q139 108 141 95Z'],
  antebrazo: FORE,
  abdomen: ['M102 110L114 110Q117 110 117 113L117 122Q117 124 114 124L102 124Z', 'M102 127L114 127Q117 127 117 130L117 139Q117 141 114 141L102 141Z', 'M102 144L114 144Q117 144 117 147L117 156Q117 158 114 158L102 158Z',
    'M102 161L115 161Q118 162 117 168L114 182Q110 192 102 196Z', 'M121 108Q132 114 132 136Q131 160 125 180Q121 172 121 150Q120 128 121 108Z', 'M131 108Q138 110 140 116Q136 118 132 116Z', 'M131 119Q137 121 138 127Q134 129 131 127Z'],
  cuadriceps: ['M124 196Q138 204 139 232Q138 262 130 282Q124 266 123 240Q122 214 124 196Z', 'M109 200Q121 196 122 216Q123 248 119 274Q112 262 110 240Z', 'M106 252Q116 256 118 274Q115 288 107 284Q103 270 106 252Z'],
  aductores: ['M101 206L107 204Q108 230 105 250Q101 238 101 222Z'],
  gemelos: ['M117 300Q130 302 132 320Q132 344 126 362Q119 348 117 326Z', 'M110 304Q115 310 114 336Q110 326 110 304Z'],
};
const BACK = {
  trapecio: ['M100 46L110 52Q120 58 132 62Q122 70 114 82L100 114Z'],
  hombros: [DELT],
  espalda: ['M115 85Q126 73 136 75Q136 87 126 92Q118 92 115 85Z', 'M102 117L114 95Q124 99 136 95L138 104Q134 132 110 156Q103 138 102 117Z'],
  triceps: ['M141 95Q153 98 156 114Q156 130 151 140Q144 130 141 116Z'],
  antebrazo: FORE,
  lumbar: ['M101 159Q112 159 124 147Q127 166 122 184L101 186Z'],
  gluteo: ['M101 190Q118 184 130 194Q138 206 134 220Q120 230 101 226Z', 'M124 186Q133 186 136 197Q131 193 125 191Z'],
  isquios: ['M104 230Q118 226 120 242Q120 268 114 284Q106 272 104 252Z', 'M122 230Q135 228 137 244Q136 268 128 286Q122 268 122 246Z'],
  gemelos: ['M111 296Q120 292 121 306Q121 326 116 340Q110 330 110 312Z', 'M122 294Q132 294 133 312Q132 332 125 344Q122 326 122 306Z', 'M114 346Q123 348 124 364Q118 368 114 362Z'],
};
// Mujer: silueta y músculos propios (cintura estrecha, cadera y glúteo anchos, piernas llenas)
const FSIL = 'M100 10Q113 10 114 28Q113 41 108 47L108 54Q118 57 128 59Q143 62 147 76Q150 90 148 102Q152 116 154 132Q157 144 160 154Q166 170 167 186Q166 196 164 204Q170 212 169 224Q166 236 159 234Q154 228 155 214Q152 204 152 196Q149 180 146 166Q144 154 143 144Q140 128 139 116Q138 108 136 104Q132 112 131 124Q128 144 126 158Q129 176 137 190Q146 206 146 226Q144 254 134 280Q131 290 132 300Q136 318 130 340Q125 360 116 374Q120 382 120 388Q112 392 105 389Q104 380 106 372Q104 350 104 330Q103 312 104 300Q103 290 103 282Q101 260 101 240Q100 222 100 206';
const FDELT = 'M129 61Q143 62 147 77Q150 90 147 101Q141 95 137 88Q132 79 128 68Z';
const FFORE = ['M151 147Q160 152 163 168Q164 186 161 199Q155 192 153 178Q150 160 151 147Z', 'M145 150Q149 157 150 171Q151 186 154 197Q148 189 146 174Q144 160 145 150Z'];
const FFRONT = {
  trapecio: ['M109 55Q118 58 127 60Q118 63 111 63Z'],
  hombros: [FDELT],
  pecho: ['M103 64L127 66Q133 73 135 82Q120 80 103 80Z', 'M104 84Q120 82 134 89Q135 103 121 108Q109 108 104 100Z'],
  biceps: ['M139 96Q149 99 152 112Q153 127 150 140Q143 136 140 122Q138 108 139 96Z'],
  antebrazo: FFORE,
  abdomen: ['M102 110L112 110Q114 110 114 112L114 121Q114 123 112 123L102 123Z', 'M102 126L112 126Q114 126 114 128L114 137Q114 139 112 139L102 139Z', 'M102 142L112 142Q114 142 114 144L114 153Q114 155 112 155L102 155Z',
    'M102 158L114 158Q116 160 115 166L112 182Q108 192 102 198Z', 'M118 108Q127 116 126 136Q124 154 121 174Q118 164 118 148Q117 128 118 108Z'],
  cuadriceps: ['M127 200Q143 210 143 236Q141 262 131 282Q125 266 124 242Q123 218 127 200Z', 'M110 204Q123 200 124 220Q125 250 120 276Q113 262 111 242Z', 'M105 254Q115 258 117 276Q114 288 106 284Q102 270 105 254Z'],
  aductores: ['M101 210L108 208Q109 232 105 252Q101 240 101 226Z'],
  gemelos: ['M117 300Q130 304 130 322Q129 344 122 362Q117 348 116 326Z', 'M107 304Q112 310 111 336Q107 326 107 304Z'],
};
const FBACK = {
  trapecio: ['M100 46L109 52Q118 57 128 61Q119 69 112 80L100 112Z'],
  hombros: [FDELT],
  espalda: ['M113 84Q123 73 133 75Q133 86 124 91Q117 91 113 84Z', 'M102 116L113 94Q122 98 133 94L135 104Q131 128 108 152Q103 136 102 116Z'],
  triceps: ['M139 96Q149 99 152 114Q152 129 149 140Q142 130 139 116Z'],
  antebrazo: FFORE,
  lumbar: ['M101 156Q111 156 122 146Q125 164 121 180L101 182Z'],
  gluteo: ['M101 186Q122 178 136 192Q146 210 138 228Q122 240 101 234Z', 'M124 182Q134 183 138 194Q132 189 126 187Z'],
  isquios: ['M104 240Q118 236 121 252Q121 272 115 286Q107 274 104 258Z', 'M123 240Q137 236 141 252Q139 272 130 288Q124 272 123 254Z'],
  gemelos: ['M110 296Q120 292 121 306Q121 326 116 340Q109 330 109 312Z', 'M122 294Q132 296 132 314Q131 332 124 344Q122 326 122 306Z', 'M113 346Q122 348 122 364Q117 368 113 362Z'],
};
const HAIR_F = 'M85 30Q84 8 100 7Q116 8 115 30Q114 40 112 45Q112 24 100 19Q88 24 88 45Q86 40 85 30ZM110 11Q123 6 125 18Q126 32 120 46Q119 31 114 21Z';
const HAIR_B = 'M86 28Q86 8 100 7Q114 8 114 28Q113 41 107 45L93 45Q87 41 86 28ZM97 14Q90 30 93 52Q97 64 103 58Q107 44 104 22Z';

// Intensidad: de verde apagado a lima eléctrico
const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const STOPS = [[0, [34, 74, 78]], [0.5, [72, 196, 110]], [1, [198, 255, 61]]];
export function heat(f) {
  if (!(f > 0)) return '#3b4558';
  f = Math.min(1, f); for (let i = 1; i < STOPS.length; i++) if (f <= STOPS[i][0]) return hex(lerp(STOPS[i - 1][1], STOPS[i][1], (f - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0])));
  return hex(STOPS.at(-1)[1]);
}
const centroid = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x = 0, y = 0, c = 0; for (let i = 0; i + 1 < n.length; i += 2) { if (n[i] < 98 || n[i] > 170) continue; x += n[i]; y += n[i + 1]; c++; } return c ? [x / c, y / c] : [110, 100]; };
const mirror = d => `<g transform="translate(200 0) scale(-1 1)">${d}</g>`;

// levels: { músculo: 0..1 }; names: nombres visibles; colorOf: color fijo por músculo (rangos); sex: 'm' | 'f'
export function bodySVG(levels, names = {}, colorOf = null, sex = 'm') {
  const fem = sex === 'f', W = d => d, sil = fem ? FSIL : SIL;
  const view = (base, label, back) => {
    const id = 'bd' + (++uid), map = base;
    const parts = Object.entries(map).map(([k, ds]) => {
      const f = Math.min(1, levels[k] || 0), on = f > 0 && (!colorOf || colorOf(k));
      const col = on ? (colorOf ? colorOf(k) : heat(f)) : null, dd = ds.map(W);
      const shapes = dd.map(d => `<path d="${d}"/>`).join('');
      const glow = on && (colorOf || f > 0.66);
      return { k, f, on, col, c: centroid(dd[0]),
        g: `<g class="mus${on ? ' on' : ''}${glow ? ' hot' : ''}" data-m="${k}"${on ? ` style="--c:${col};fill:${col}"` : ''}><title>${names[k] || k}${on && !colorOf ? ' · ' + Math.round(f * 100) + '%' : ''}</title>${shapes}</g>` };
    });
    const top = colorOf ? [] : parts.filter(p => p.on).sort((a, b) => b.f - a.f).slice(0, 3), used = [];
    const callouts = top.map((p, i) => {
      const left = i === 1, [cx0, cy] = p.c, cx = left ? 200 - cx0 : cx0;
      let ty = Math.max(22, Math.min(372, cy)); while (used.some(u => u.l === left && Math.abs(u.y - ty) < 26)) ty += 26; used.push({ l: left, y: ty });
      const x1 = left ? 16 : 184, x2 = left ? -36 : 236, anchor = left ? 'start' : 'end';
      return `<g class="call" style="animation-delay:${(0.2 + i * 0.15).toFixed(2)}s"><path d="M${cx.toFixed(1)} ${cy.toFixed(1)}L${x1} ${ty.toFixed(1)}H${x2}" fill="none" stroke="${p.col}" stroke-width=".7"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2" fill="${p.col}"/>
        <text x="${x2}" y="${(ty - 3).toFixed(1)}" text-anchor="${anchor}" class="cl">${(names[p.k] || p.k).toUpperCase()}</text><text x="${x2}" y="${(ty + 10).toFixed(1)}" text-anchor="${anchor}" class="cv" fill="${p.col}">${Math.round(p.f * 100)}%</text></g>`;
    }).join('');
    const half = parts.map(p => p.g).join(''), head = `<ellipse cx="100" cy="28" rx="${fem ? 13.5 : 14.5}" ry="18"/>`;
    return `<svg viewBox="-40 0 280 400" class="bodyv" role="img" aria-label="Músculos, vista ${label}"><defs>
      <pattern id="${id}h" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0V2.6" stroke="#000" stroke-opacity=".22" stroke-width=".6"/></pattern>
      <filter id="${id}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <clipPath id="${id}c"><path d="${sil}"/><path d="${sil}" transform="translate(200 0) scale(-1 1)"/>${head}</clipPath></defs>
      <g class="sil">${head}<path d="${sil}"/>${mirror(`<path d="${sil}"/>`)}</g>
      <g class="hotg" filter="url(#${id}g)">${parts.filter(p => p.on).map(p => `<g style="fill:${p.col}" opacity="${colorOf ? .35 : (0.15 + 0.45 * p.f).toFixed(2)}">${map[p.k].map(d => `<path d="${W(d)}"/>`).join('')}</g>`).join('').replace(/^(.*)$/, m => m + mirror(m))}</g>
      <g class="musg">${half}${mirror(half)}</g>
      <g clip-path="url(#${id}c)" fill="url(#${id}h)" class="fib">${parts.map(p => p.g.replace(/<title>.*?<\/title>/, '').replace(/ style="[^"]*"/, '').replace(/class="[^"]*"/, '')).join('')}${mirror(parts.map(p => p.g.replace(/<title>.*?<\/title>/, '').replace(/ style="[^"]*"/, '').replace(/class="[^"]*"/, '')).join(''))}</g>
      <g class="outl">${head}<path d="${sil}"/>${mirror(`<path d="${sil}"/>`)}</g>
      ${fem ? `<path class="hair" d="${back ? HAIR_B : HAIR_F}"/>` : ''}
      ${callouts}
      <text x="100" y="398" text-anchor="middle" class="vl">${label.toUpperCase()}</text></svg>`;
  };
  return `<div class="body3d"><div class="bodyrot">${view(fem ? FFRONT : FRONT, 'frente', false)}${view(fem ? FBACK : BACK, 'espalda', true)}</div></div>`;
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
