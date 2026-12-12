// Mapa muscular (frente y espalda), versión hombre y mujer, y medallas dinámicas en SVG.
import { BODY, BODY_META } from './bodymap.js';
let uid = 0;

// ---------- Cuerpo ----------
// Siluetas anatómicas de hombre y mujer (ver bodymap.js). Estilo: músculos separados por líneas blancas,
// contorno blanco grueso, cabeza, manos y pies en negro.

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
  const sx = sex === 'f' ? 'f' : 'm';
  const view = (side, label) => {
    const V = BODY[sx][side], M = BODY_META[sx + side], id = 'bd' + (++uid);
    // mismo encuadre para todas las figuras: la altura del cuerpo ocupa siempre lo mismo
    const [bx, by, bw, bh] = M.bb, k = bh / 380, VH = bh * 1.1, VW = VH * 0.92, vx = M.cx - VW / 2, vy = by - 0.03 * bh, mx = (VW - bw) / 2;
    const vb = [vx, vy, VW, VH].map(v => +v.toFixed(1)).join(' ');
    const val = m => Math.min(1, levels[m] || 0), isOn = m => val(m) > 0 && (!colorOf || colorOf(m)), col = m => colorOf ? colorOf(m) : heat(val(m));
    const mus = V.parts.filter(p => !p[0].startsWith('deco'));
    const deco = V.parts.filter(p => /deco:(head|hair|neck|hands|feet)/.test(p[0]));
    const P = d => `<path d="${d}"/>`;
    const musG = mus.map(([m, d]) => { const on = isOn(m), c = on ? col(m) : null, glow = on && (colorOf || val(m) > 0.66);
      return `<path class="mus${on ? ' on' : ''}${glow ? ' hot' : ''}" data-m="${m}" d="${d}"${on ? ` style="--c:${c};fill:${c}"` : ''}><title>${names[m] || m}${on && !colorOf ? ' · ' + Math.round(val(m) * 100) + '%' : ''}</title></path>`; }).join('');
    const hot = mus.filter(([m]) => isOn(m)).map(([m, d]) => `<path d="${d}" style="fill:${col(m)}" opacity="${colorOf ? .3 : (0.12 + 0.4 * val(m)).toFixed(2)}"/>`).join('');
    const ids = [...new Set(mus.map(p => p[0]))];
    const top = colorOf ? [] : ids.filter(isOn).sort((a, b) => val(b) - val(a)).slice(0, 3), used = [];
    const callouts = top.map((m, i) => {
      const left = i === 1, c = M.C[m] || [M.cx, by + bh / 2], cx = left ? 2 * M.cx - c[0] : c[0], cy = c[1];
      let ty = Math.max(by + 10 * k, Math.min(by + bh - 10 * k, cy)); while (used.some(u => u.l === left && Math.abs(u.y - ty) < 26 * k)) ty += 26 * k; used.push({ l: left, y: ty });
      const x1 = left ? M.cx - bw / 2 - mx * 0.1 : M.cx + bw / 2 + mx * 0.1, x2 = left ? vx + 3 * k : vx + VW - 3 * k, anchor = left ? 'start' : 'end', cc = col(m);
      return `<g class="call" style="animation-delay:${(0.2 + i * 0.15).toFixed(2)}s"><path d="M${cx} ${cy}L${x1.toFixed(1)} ${ty.toFixed(1)}H${x2.toFixed(1)}" fill="none" stroke="${cc}" stroke-width="${(.8 * k).toFixed(2)}"/><circle cx="${cx}" cy="${cy}" r="${(2.4 * k).toFixed(1)}" fill="${cc}"/>
        <text x="${x2.toFixed(1)}" y="${(ty - 3.5 * k).toFixed(1)}" text-anchor="${anchor}" class="cl" style="font-size:${(8.5 * k).toFixed(1)}px;letter-spacing:${(.8 * k).toFixed(1)}px">${(names[m] || m).toUpperCase()}</text><text x="${x2.toFixed(1)}" y="${(ty + 11 * k).toFixed(1)}" text-anchor="${anchor}" class="cv" fill="${cc}" style="font-size:${(13 * k).toFixed(1)}px">${Math.round(val(m) * 100)}%</text></g>`;
    }).join('');
    const allMus = mus.map(p => P(p[1])).join(''), lw = (.5 * k).toFixed(2), bwid = (1 * k).toFixed(2);
    const brk = (x, y, dx, dy) => `M${x} ${y + dy}V${y}H${x + dx}`, L = 14 * k, x0 = M.cx - bw / 2 - 6 * k, y0 = by - 6 * k, x1 = M.cx + bw / 2 + 6 * k, y1 = by + bh + 6 * k;
    return `<svg viewBox="${vb}" class="bodyv lab" role="img" aria-label="Músculos, vista ${label}"><defs>
      <pattern id="${id}h" width="${(2.4 * k).toFixed(1)}" height="${(2.4 * k).toFixed(1)}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0V${(2.4 * k).toFixed(1)}" stroke="#fff" stroke-opacity=".10" stroke-width="${(.4 * k).toFixed(2)}"/></pattern>
      <pattern id="${id}d" width="${(10 * k).toFixed(1)}" height="${(10 * k).toFixed(1)}" patternUnits="userSpaceOnUse"><circle cx="${(1 * k).toFixed(1)}" cy="${(1 * k).toFixed(1)}" r="${(.45 * k).toFixed(2)}" fill="#22e3ff" fill-opacity=".28"/></pattern>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22e3ff" stop-opacity="0"/><stop offset=".85" stop-color="#22e3ff" stop-opacity=".28"/><stop offset="1" stop-color="#e9fdff" stop-opacity=".9"/></linearGradient>
      <filter id="${id}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${(3 * k).toFixed(1)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${id}o" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(1.4 * k).toFixed(1)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <clipPath id="${id}c">${allMus}${deco.map(p => P(p[1])).join('')}<path d="${V.border}"/></clipPath></defs>
      <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${id}d)" class="grid"/>
      <path class="hud" d="${brk(x0, y0, L, L)}${brk(x1, y0, -L, L)}${brk(x0, y1, L, -L)}${brk(x1, y1, -L, -L)}" stroke-width="${bwid}"/>
      <g class="silf">${allMus}${deco.map(p => P(p[1])).join('')}</g>
      <g class="hotg" filter="url(#${id}g)">${hot}</g>
      <g class="musg" style="stroke-width:${lw}">${musG}</g>
      <g clip-path="url(#${id}c)" fill="url(#${id}h)" class="fib">${allMus}</g>
      <g class="ends" style="stroke-width:${lw}">${deco.map(p => P(p[1])).join('')}</g>
      <path class="edge" d="${V.border}" stroke-width="${bwid}" filter="url(#${id}o)"/>
      <g clip-path="url(#${id}c)" class="scanw"><rect class="scan" x="${bx - 10}" y="${by}" width="${bw + 20}" height="${(46 * k).toFixed(1)}" fill="url(#${id}s)"><animate attributeName="y" values="${(by - 50 * k).toFixed(1)};${(by + bh).toFixed(1)}" dur="3.6s" repeatCount="indefinite"/></rect></g>
      ${callouts}
      <text x="${M.cx}" y="${(by + bh + 22 * k).toFixed(1)}" text-anchor="middle" class="vl" style="font-size:${(9 * k).toFixed(1)}px;letter-spacing:${(3 * k).toFixed(1)}px">${label.toUpperCase()}</text></svg>`;
  };
  return `<div class="body3d flip" data-ang="0"><div class="bodyrot"><div class="face fr">${view('front', 'frente')}</div><div class="face bk">${view('back', 'espalda')}</div></div>
    <div class="flipbar"><button type="button" class="flipbtn" data-flip><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 0115.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 01-15.5 6.2L3 16M3 21v-5h5"/></svg><span>Ver espalda</span></button><small>o arrastra para girar</small></div></div>`;
}
// Girar la figura en 3D: arrastrando (ratón o dedo) o con el botón
if (typeof document !== 'undefined' && !window.__flipInit) {
  window.__flipInit = true;
  const setAng = (el, a, anim = true) => { el.classList.toggle('drag', !anim); el.dataset.ang = a; el.querySelector('.bodyrot').style.transform = `rotateY(${a}deg)`; const t = el.querySelector('.flipbtn span'); if (t && anim) t.textContent = ((a % 360) + 360) % 360 === 180 ? 'Ver frente' : 'Ver espalda'; };
  const isBack = el => ((+el.dataset.ang || 0) % 360 + 360) % 360 === 180;
  let drag = null;
  document.addEventListener('click', e => { const b = e.target.closest('[data-flip]'); if (!b) return; const el = b.closest('.body3d.flip'); setAng(el, (+el.dataset.ang || 0) + 180); });
  document.addEventListener('pointerdown', e => { const el = e.target.closest('.body3d.flip'); if (!el || e.target.closest('[data-flip]') || e.button > 0) return; drag = { el, x: e.clientX, y: e.clientY, a0: +el.dataset.ang || 0, moved: false }; });
  document.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) < 8) return; if (!drag.moved && Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; } drag.moved = true;
    const lim = Math.max(-180, Math.min(180, dx * 0.8)); setAng(drag.el, drag.a0 + lim, false); });
  const end = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved) return; const delta = (+d.el.dataset.ang) - d.a0;
    setAng(d.el, Math.abs(delta) < 45 ? d.a0 : d.a0 + (delta > 0 ? 180 : -180)); };
  // tras girar, deja el ángulo en 0 o 180 sin animación para que el siguiente giro sea limpio
  document.addEventListener('transitionend', e => { const r = e.target; if (!r.classList?.contains('bodyrot')) return; const el = r.closest('.body3d.flip'), a = +el.dataset.ang; const n = ((a % 360) + 360) % 360; if (n !== a) { setAng(el, n, false); requestAnimationFrame(() => el.classList.remove('drag')); } });
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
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
