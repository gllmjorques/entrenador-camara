// Piezas visuales compartidas del rediseño: figura 3D de cada ejercicio y «columna» de cada repetición.
import { THUMBS } from './thumbs.js';

const LIME = '#c6ff3d', AMB = '#ffb020', PINK = '#ff3d7f';
// mismos límites que la comprobación «Espalda neutra» (2,5 cm bien, 5 cm fallo): verde, a medias o fallo
export const backCol = v => v <= 3 ? LIME : v <= 3.75 ? AMB : PINK;
export const backBad = v => v > 3.75;

const smooth = P => {
  let d = `M${P[0]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)], f = v => v.toFixed(1);
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
};
// Columna: recta = espalda neutra; cuanto más curvada, más cm de redondeo
export function spineSVG(cm, { h = 80, w = 32, c = backCol(cm) } = {}) {
  const n = 7, x0 = w * .3, amp = Math.min(9, Math.max(0, cm)) * h / 34, P = Array.from({ length: n }, (_, i) => [x0 + Math.sin(Math.PI * i / (n - 1)) * amp, 5 + (h - 10) * i / (n - 1)]);
  return `<svg class="spn" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${x0} 0V${h}" stroke="#3b4a70" stroke-width="1.5" stroke-dasharray="3 4"/><path d="${smooth(P)}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>${P.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.8" fill="${c}"/>`).join('')}</svg>`;
}
// Una serie: una columna por rep si se midió la espalda; si no, una barra con la altura de la nota
export function repStrip(scores, backs, { h = 80, nums = false } = {}) {
  const hasB = backs?.some(b => b != null), n = scores.length, w = Math.min(32, Math.floor(330 / Math.max(1, n)));
  return `<div class="repstrip" role="img" aria-label="${scores.map((s, i) => `Rep ${i + 1}: nota ${s}${backs?.[i] != null ? `, espalda ${String(backs[i]).replace('.', ',')} cm` : ''}`).join('. ')}">${scores.map((s, i) => {
    const c = s >= 80 ? LIME : s >= 60 ? AMB : PINK;
    const g = hasB ? (backs[i] != null ? spineSVG(backs[i], { h, w }) : `<i class="nob" style="height:${h}px"></i>`) : `<i class="rbar" style="height:${h}px"><b style="height:${Math.max(6, s)}%;background:${c}"></b></i>`;
    return `<div>${g}${nums ? `<span class="num"${s < 70 ? ` style="color:${PINK}"` : ''}>${s}</span>` : ''}</div>`;
  }).join('')}</div>`;
}
// Figura 3D ya dibujada (thumbs/). line: dibuja la línea de la espalda; mal: versión con la espalda redondeada
export function fig3(id, { line = false, mal = false, cls = '', eager = false } = {}) {
  const k = mal ? id + '-mal' : id, m = THUMBS[k]; if (!m) return '';
  const [w, h, L] = m, c = mal ? PINK : LIME, P = L?.map(p => [p[0], p[1] - 9]);
  return `<span class="fig3 ${cls}" style="aspect-ratio:${w}/${h}"><img src="thumbs/${k}.webp" width="${w}" height="${h}" alt="" ${eager ? '' : 'loading="lazy" '}decoding="async">${line && P ? `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${smooth(P)}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>${P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#fff" stroke="${c}" stroke-width="3.5"/>`).join('')}</svg>` : ''}</span>`;
}
export const hasFig = id => !!THUMBS[id];
export const hasLine = id => !!THUMBS[id]?.[2];
export const hasMal = id => !!THUMBS[id + '-mal'];
