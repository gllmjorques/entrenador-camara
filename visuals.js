// Mapa corporal (frente y espalda) y medallas de logros en SVG con relieve.
let uid = 0;
const bevel = (id, z = 3) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>
  <feSpecularLighting in="b" surfaceScale="${z}" specularConstant=".9" specularExponent="16" lighting-color="#ffffff" result="s"><fePointLight x="-40" y="-60" z="140"/></feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".55" k4="0"/></filter>`;

// Medio cuerpo derecho; la otra mitad se dibuja en espejo
const FRONT = {
  _: '<ellipse cx="100" cy="30" rx="16" ry="20"/><path d="M93 48h14v10H93z"/><ellipse cx="151" cy="214" rx="6" ry="10"/><ellipse cx="118" cy="282" rx="9" ry="8"/><ellipse cx="118" cy="368" rx="8" ry="6"/><path d="M100 182h18q2 8-14 14l-4 2z"/>',
  trapecio: 'M104 56L120 62L104 66Z',
  hombros: 'M122 62Q140 60 147 76Q150 92 143 102Q134 90 124 82Q120 72 122 62Z',
  pecho: 'M102 68L121 66Q126 80 135 92Q130 104 114 106Q104 106 102 102Z',
  biceps: 'M137 104Q147 100 151 114Q152 132 145 142Q137 134 136 120Z',
  antebrazo: 'M145 146Q155 148 157 166Q156 188 151 202Q143 190 141 170Q141 154 145 146Z',
  abdomen: 'M102 108L118 108Q121 140 117 180L102 182ZM120 110Q131 116 130 142Q127 166 119 180Q123 142 120 110Z',
  cuadriceps: 'M104 196Q122 188 132 200Q137 236 129 270Q118 278 109 270Q103 238 104 196Z',
  aductores: 'M101 194L103 197Q102 232 107 258Q101 246 101 226Z',
  gemelos: 'M111 294Q124 290 126 306Q126 336 121 358Q113 354 111 334Z',
};
const BACK = {
  _: '<ellipse cx="100" cy="30" rx="16" ry="20"/><path d="M93 46h14v8H93z"/><ellipse cx="151" cy="214" rx="6" ry="10"/><ellipse cx="118" cy="282" rx="9" ry="7"/><ellipse cx="118" cy="368" rx="8" ry="6"/>',
  trapecio: 'M100 50L108 56Q124 60 128 66L114 74L100 100Z',
  hombros: 'M122 62Q140 60 147 76Q150 92 143 102Q134 90 124 82Q120 72 122 62Z',
  espalda: 'M102 102L114 76L128 70Q138 82 135 106Q129 136 105 150Z',
  triceps: 'M137 102Q148 100 151 116Q150 134 144 142Q136 132 135 116Z',
  antebrazo: 'M145 146Q155 148 157 166Q156 188 151 202Q143 190 141 170Q141 154 145 146Z',
  lumbar: 'M102 152L119 140Q122 162 118 178L102 180Z',
  gluteo: 'M101 182L119 178Q135 188 133 210Q120 224 101 218Z',
  isquios: 'M104 222Q125 218 132 226Q135 254 127 274Q115 280 109 272Q102 248 104 222Z',
  gemelos: 'M110 290Q127 284 129 306Q127 330 121 346Q111 342 108 322Q107 302 110 290Z',
};
export function heat(f) {
  if (!(f > 0)) return '#1a2440';
  return f < 0.34 ? '#22e3ff' : f < 0.67 ? '#ffb020' : '#ff3d7f';
}
// levels: { músculo: 0..1 }, colorOf opcional para colorear por rango
export function bodySVG(levels, names = {}, colorOf = null) {
  const half = (map, tag) => Object.entries(map).filter(([k]) => k !== '_').map(([k, d]) => {
    const f = levels[k] || 0, col = colorOf ? colorOf(k) : heat(f);
    return `<path d="${d}" fill="${col}" fill-opacity="${f > 0 || colorOf ? 0.55 + 0.45 * Math.min(1, f || 0.6) : 1}" data-m="${k}"><title>${names[k] || k}</title></path>`;
  }).join('');
  const view = (map, label) => { const id = 'bv' + (++uid);
    return `<svg viewBox="0 0 200 394" class="bodyv" role="img" aria-label="Músculos, vista ${label}"><defs>${bevel(id, 4)}</defs>
      <g filter="url(#${id})" stroke="#070a12" stroke-width="1.2" stroke-linejoin="round">
        <g fill="#2a3556">${map._}</g><g transform="translate(200 0) scale(-1 1)"><g fill="#2a3556">${map._}</g>${half(map)}</g>${half(map)}
      </g><text x="100" y="391" text-anchor="middle" fill="#58668c" font-size="11" font-family="Inter">${label}</text></svg>`; };
  return `<div class="body3d"><div class="bodyrot">${view(FRONT, 'frente')}${view(BACK, 'espalda')}</div></div>`;
}

const METAL = {
  bronce: ['#ffd2a8', '#c8763c', '#6b3412', '#ff9c5a'],
  plata: ['#ffffff', '#c3cde0', '#56627a', '#e8eeff'],
  oro: ['#fff6c4', '#f4b62e', '#7a4d00', '#ffd54d'],
  platino: ['#f0ffff', '#86f1ff', '#1f6f8a', '#22e3ff'],
};
const ICONS = {
  play: '<path d="M9 6v12l10-6z"/>', bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke-width="2.4"/><circle cx="12" cy="12" r="3.2"/>',
  check: '<path d="M4 12.5l5 5L20 6.5" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>', star: '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>',
  up: '<path d="M12 3l7 8h-4.5v9h-5v-9H5z"/>', grid: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>', bar: '<path d="M1 10h3v4H1zM20 10h3v4h-3zM4 7h3v10H4zM17 7h3v10h-3zM7 11h10v2H7z"/>',
  hold: '<circle cx="5" cy="9" r="2.5"/><path d="M7 10.5l14 2v2.2L7 13z"/><path d="M8 13v6h2v-5z"/>', sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M4.2 19.8L7 17M17 7l2.8-2.8" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  moon: '<path d="M20 15A9 9 0 019 4a8 8 0 1011 11z"/>', flag: '<path d="M5 2v20h2.4v-8h9l-1.6-3.5L16.4 7H7.4V2z"/>', medal: '<circle cx="12" cy="14" r="6.5"/><path d="M8 2h3l2 5h-3zM16 2h-3l-2 5h3z"/>',
  cal: '<path d="M3 5h18v16H3z" fill="none" stroke-width="2.2"/><path d="M3 5h18v4H3zM7 2v4M17 2v4" stroke-width="2.2"/><path d="M7 12h3v3H7zM14 12h3v3h-3z"/>',
};
export function medalSVG(a, unlocked) {
  const [, name, , metal, icon] = a, m = METAL[metal], id = 'md' + (++uid);
  const glyph = ICONS[icon] ? `<g transform="translate(42 62) scale(1.5)" fill="${unlocked ? m[2] : '#3a4668'}" stroke="${unlocked ? m[2] : '#3a4668'}">${ICONS[icon]}</g>`
    : `<text x="60" y="${icon.length > 2 ? 89 : 92}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${icon.length > 2 ? 26 : 32}" fill="${unlocked ? m[2] : '#3a4668'}">${icon}</text>`;
  return `<svg viewBox="0 0 120 140" class="medal-svg" role="img" aria-label="${name}${unlocked ? '' : ' (bloqueado)'}"><defs>
    <radialGradient id="${id}g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${unlocked ? m[0] : '#2a3556'}"/><stop offset=".55" stop-color="${unlocked ? m[1] : '#1a2440'}"/><stop offset="1" stop-color="${unlocked ? m[2] : '#0c111d'}"/></radialGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${unlocked ? m[2] : '#111829'}"/><stop offset=".5" stop-color="${unlocked ? m[0] : '#2a3556'}"/><stop offset="1" stop-color="${unlocked ? m[2] : '#111829'}"/></linearGradient>
    ${bevel(id + 'f', 2.5)}</defs>
    <path d="M38 4h18l12 38H50z" fill="${unlocked ? m[3] : '#1d2742'}"/><path d="M82 4H64L52 42h18z" fill="${unlocked ? '#111829' : '#18213a'}"/><path d="M44 4h6l12 38h-6z" fill="${unlocked ? '#fff' : '#222c48'}" opacity=".5"/>
    <g filter="url(#${id}f)"><circle cx="60" cy="84" r="46" fill="url(#${id}r)"/><circle cx="60" cy="84" r="38" fill="url(#${id}g)"/>
    <circle cx="60" cy="84" r="33" fill="none" stroke="${unlocked ? m[2] : '#2a3556'}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="2 3"/>${glyph}</g>
    ${unlocked ? `<ellipse cx="45" cy="64" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 45 64)"/>` : ''}</svg>`;
}
