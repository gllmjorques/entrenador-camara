// Informe de sesión como archivo PDF real, generado en el móvil (sin imprimir ni librerías).
// Cada página A4 se dibuja en un canvas y se mete en el PDF como imagen JPEG.
// Todo es síncrono para poder llamar a navigator.share() dentro del mismo toque (Safari lo exige).

const PW = 1240, PH = 1754, M = 84;            // A4 a 150 ppp, márgenes
const LIME = '#c6ff3d';
// dos estilos: oscuro (el de la app, por defecto) y claro (para imprimir)
const THEMES = {
  dark: { INK: '#eef2f7', MUTE: '#8b95a7', LINE: '#263042', GREEN: '#c6ff3d', AMB: '#ffb020', RED: '#ff3d7f', BLUE: '#22e3ff', BG: '#0a0d14', CARD: '#121822', CARD2: '#0e131c', KB: '#222b3a', RECB: '#2a2310', SUB: '#b8c0cc', GRAY: '#5d6778', BAND: 'rgba(198,255,61,.12)', LO: [24, 40, 12] },
  light: { INK: '#11151f', MUTE: '#5b6475', LINE: '#e3e7ee', GREEN: '#1a9e55', AMB: '#c98a00', RED: '#d1344b', BLUE: '#0a7fa8', BG: '#ffffff', CARD: '#f7f9fb', CARD2: '#ffffff', KB: '#dde2ea', RECB: '#fff6dd', SUB: '#33394a', GRAY: '#9aa3b2', BAND: 'rgba(26,158,85,.12)', LO: [46, 125, 10] },
};
let INK, MUTE, LINE, GREEN, AMB, RED, BLUE, BG, CARD, CARD2, KB, RECB, SUB, GRAY, BAND, LO;
const setTheme = t => ({ INK, MUTE, LINE, GREEN, AMB, RED, BLUE, BG, CARD, CARD2, KB, RECB, SUB, GRAY, BAND, LO } = THEMES[t] || THEMES.dark);
const COND = '"Barlow Condensed", "Arial Narrow", sans-serif', SANS = 'Inter, system-ui, sans-serif';

// ---------- PDF mínimo con páginas JPEG ----------
function pdfFromJpegs(pages) {
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0; const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; };
  const obj = (n, body, stream) => { offs[n] = len; push(`${n} 0 obj\n${body}\n`); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const W = 595.28, H = 841.89, n = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${n} >>`);
  pages.forEach((pg, i) => {
    const p = 3 + i * 3, c = p + 1, im = p + 2, cs = enc.encode(`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`);
    obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${c} 0 R >>`);
    obj(c, `<< /Length ${cs.length} >>`, cs);
    obj(im, `<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.data.length} >>`, pg.data);
  });
  const total = 3 + n * 3, xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
const jpegOf = cv => { const b = atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return { data: u, w: cv.width, h: cv.height }; };

// ---------- Maquetación ----------
function wrap(x, text, maxW) {
  const out = []; for (const para of String(text).split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } out.push(line); }
  return out;
}

export function reportPDF({ rec, prs, ml }, H) {
  setTheme(H.theme || 'dark');
  const { EX, kgf, mmss, e1rm, MNAME } = H;
  const canvases = []; let x, y = 0;
  const page = () => { const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; x = cv.getContext('2d'); x.fillStyle = BG; x.fillRect(0, 0, PW, PH); x.textBaseline = 'alphabetic'; canvases.push(cv); y = M; };
  const need = h => { if (y + h > PH - M - 30) { page(); } };
  const font = (w, s, f = SANS) => { x.font = `${w} ${s}px ${f}`; };
  const text = (t, tx, ty, col = INK, align = 'left') => { x.fillStyle = col; x.textAlign = align; x.fillText(t, tx, ty); x.textAlign = 'left'; };
  const rr = (rx, ry, w, h, r, fill, stroke) => { x.beginPath(); x.roundRect(rx, ry, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 2; x.stroke(); } };
  const h2 = t => { need(90); y += 34; font(700, 34, COND); x.save(); x.letterSpacing = '2px'; text(t.toUpperCase(), M, y + 30); x.restore(); y += 52; };
  const scCol = v => v == null ? MUTE : v >= 80 ? GREEN : v >= 60 ? AMB : RED;
  page();

  // Cabecera
  const t0 = new Date(rec.start || rec.ts - rec.dur);
  const when = t0.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + t0.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  rr(M, y, 56, 56, 12, LIME); x.strokeStyle = '#06080f'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(M + 21, y + 44); x.lineTo(M + 21, y + 22); x.quadraticCurveTo(M + 21, y + 14, M + 36, y + 14); x.stroke(); x.beginPath(); x.arc(M + 21, y + 22, 3.5, 0, 7); x.fillStyle = LIME; x.fill();
  font(700, 40, COND); text('REPSCOPE', M + 72, y + 42);
  font(600, 22); text('Informe de sesión', PW - M, y + 22, INK, 'right'); font(400, 20); text(when, PW - M, y + 50, MUTE, 'right');
  y += 76; x.fillStyle = LIME; x.fillRect(M, y, PW - 2 * M, 6); y += 30;
  font(700, 64, COND); text(rec.name, M, y + 56); y += 70;
  if (rec.progName) { font(400, 22); text(rec.progName, M, y + 22, MUTE); y += 34; }

  // KPIs
  const reps = rec.sets.reduce((a, s) => a + (EX(s.ex).mode === 'hold' ? 0 : s.reps), 0);
  const K = [['Duración', mmss(rec.dur / 1000), 'min'], ['Entrenando', mmss((rec.activeMs ?? rec.dur) / 1000), 'min'], ['Series', rec.nSets ?? rec.sets.length, 'hechas'], ['Reps', reps, 'totales'], ['Volumen', kgf(rec.vol || 0), 'kg'], ['Técnica', rec.tech ?? '–', rec.tech != null ? 'media /100' : 'sin cámara']];
  if (rec.hr) K.push(['Pulso', rec.hr.avg, `máx ${rec.hr.max}`]);
  y += 18; const kw = (PW - 2 * M - (K.length - 1) * 12) / K.length;
  K.forEach(([l, v, u], i) => { const kx = M + i * (kw + 12); rr(kx, y, kw, 118, 14, CARD, KB); font(600, 16); text(l.toUpperCase(), kx + 16, y + 30, MUTE); font(700, 44, COND); text(String(v), kx + 16, y + 78, l === 'Técnica' ? scCol(rec.tech) : INK); font(400, 16); text(u, kx + 16, y + 102, MUTE); });
  y += 140;

  // Récords
  if (prs?.length) {
    font(400, 20); const lines = prs.map(p => `${EX(p.ex).name}: ${kgf(p.kg)} kg × ${p.reps} (+${kgf(Math.round(p.d * 10) / 10)} kg de 1RM estimado)`);
    const h = 50 + lines.length * 30; need(h); rr(M, y, PW - 2 * M, h, 12, RECB); x.fillStyle = '#ffb020'; x.fillRect(M, y, 8, h);
    font(700, 22); text(prs.length === 1 ? 'Nuevo récord' : `${prs.length} récords nuevos`, M + 26, y + 34); font(400, 20); lines.forEach((l, i) => text(l, M + 26, y + 66 + i * 30)); y += h + 10;
  }

  // Plan para la próxima sesión
  if (rec.plan?.length) {
    h2('Plan para la próxima sesión');
    for (const P of rec.plan) {
      const col = { up: GREEN, keep: BLUE, down: RED }[P.k] || INK, b = P.bio || {};
      const cards = H.metricCards ? H.metricCards(P) : [], pc = c => c === '#c6f432' ? GREEN : c === '#ffb020' ? AMB : c === '#ff3d7f' ? RED : BLUE;
      const bio = [!cards.length && b.avg != null && ['Técnica', String(b.avg), scCol(b.avg)], b.valid != null && ['Válidas', `${b.valid}/${b.reps}`, INK], !cards.length && b.rom != null && ['Rango', b.rom + '%', INK], !cards.length && b.loss != null && ['Caída vel.', b.loss + '%', b.loss > 20 ? RED : b.loss > 10 ? AMB : INK], !cards.length && b.back != null && ['Espalda', kgf(b.back) + ' cm', b.back >= 6.5 ? RED : b.back >= 3 ? AMB : INK], b.hr && ['Pulso', `${b.hr.avg} lpm (máx ${b.hr.max})`, RED]].filter(Boolean);
      font(400, 19); const why = wrap(x, (P.why || '') + (P.cmp?.rm ? ` · 1RM ${P.cmp.rm > 0 ? '+' : ''}${kgf(P.cmp.rm)} kg` : ''), PW - 2 * M - 40);
      const CH = 150, h = 96 + (cards.length ? CH + 14 : 0) + (bio.length ? 44 : 0) + why.length * 27 + 16; need(h);
      rr(M, y, PW - 2 * M, h, 14, CARD); x.fillStyle = col; x.fillRect(M, y, 8, h);
      font(700, 26); text(P.name, M + 26, y + 40);
      font(700, 34, COND); text(`${{ up: '▲', keep: '=', down: '▼' }[P.k] || ''} ${P.t}`, M + 26, y + 82, col);
      let yy = y + 96;
      if (cards.length) {
        const gw = 12, cw = (PW - 2 * M - 52 - gw * (cards.length - 1)) / cards.length;
        cards.forEach((c, i) => {
          const cx = M + 26 + i * (cw + gw), col = pc(c.col); rr(cx, yy, cw, CH, 10, CARD2, LINE); x.fillStyle = col; x.fillRect(cx, yy + 8, 4, CH - 16);
          font(600, 14); x.save(); x.letterSpacing = '1px'; text(c.lab.toUpperCase(), cx + 14, yy + 24, MUTE); x.restore();
          font(800, 44, COND); const vs = H.fmtM(c.v, c); text(vs, cx + 14, yy + 66, col); const vw = x.measureText(vs).width;
          font(700, 18, COND); text(c.u.trim(), cx + 18 + vw, yy + 66, MUTE);
          if (c.dl != null) { font(800, 20, COND); text(`${c.dl > 0 ? '+' : c.dl < 0 ? '−' : '±'}${H.fmtM(Math.abs(c.dl), c)}`, cx + cw - 12, yy + 66, c.dl === 0 ? MUTE : c.dl * c.up > 0 ? GREEN : RED, 'right'); }
          // minigráfica: banda del objetivo y sesiones anteriores
          const sx = cx + 14, sw = cw - 28, sy = yy + 80, sh = 38, all = [...c.h, ...(c.tgt || [])], lo = Math.min(...all), hi = Math.max(...all), sp = hi - lo || 1;
          const X = k => c.h.length < 2 ? sx + sw - 4 : sx + 4 + k * (sw - 8) / (c.h.length - 1), Y = v => sy + sh - 4 - (v - lo) / sp * (sh - 8);
          if (c.tgt) { const t1 = Y(Math.min(c.tgt[1], hi)), t0 = Y(Math.max(c.tgt[0], lo)); x.fillStyle = BAND; x.fillRect(sx, t1, sw, Math.max(2, t0 - t1)); }
          if (c.h.length > 1) { x.strokeStyle = GRAY; x.lineWidth = 2.5; x.beginPath(); c.h.forEach((v, k) => k ? x.lineTo(X(k), Y(v)) : x.moveTo(X(k), Y(v))); x.stroke(); }
          c.h.forEach((v, k) => { x.fillStyle = k === c.h.length - 1 ? col : GRAY; x.beginPath(); x.arc(X(k), Y(v), k === c.h.length - 1 ? 6 : 3.5, 0, 7); x.fill(); });
          font(400, 14); text(c.tgt ? `Objetivo ${c.tgt[0]}–${c.tgt[1]}${c.u}` : 'Más alta = más explosivo', cx + 14, yy + CH - 12, MUTE);
        });
        yy += CH + 14;
      }
      if (bio.length) { let bx = M + 26; for (const [l, v, c] of bio) { font(400, 18); text(l + ':', bx, yy + 28, MUTE); bx += x.measureText(l + ': ').width; font(700, 20); text(v, bx, yy + 28, c); bx += x.measureText(v).width + 30; } yy += 44; }
      font(400, 19); why.forEach((l, i) => text(l, M + 26, yy + 22 + i * 27, SUB));
      y += h + 12;
    }
  }

  // Ejercicios y series
  h2('Ejercicios');
  const byEx = []; rec.sets.forEach(s => { let g = byEx.find(q => q.ex === s.ex); if (!g) byEx.push(g = { ex: s.ex, sets: [] }); g.sets.push(s); });
  const cols = [M, M + 110, M + 270, M + 380, M + 500];
  for (const g of byEx) {
    const e = EX(g.ex), hold = e.mode === 'hold', best = g.sets.filter(s => s.kg && s.reps).reduce((m, s) => Math.max(m, e1rm(s.kg, s.reps)), 0), vol = hold ? 0 : g.sets.reduce((a, s) => a + (s.kg || 0) * s.reps, 0);
    need(140); font(700, 26); text(e.name, M, y + 30); font(400, 18); text([e.group, vol ? `${kgf(vol)} kg de volumen` : '', best ? `1RM est. ${kgf(Math.round(best * 10) / 10)} kg` : ''].filter(Boolean).join(' · '), PW - M, y + 30, MUTE, 'right');
    y += 44; font(600, 15); ['SERIE', 'PESO', hold ? 'TIEMPO' : 'REPS', 'TÉCNICA', 'CORRECCIÓN PRINCIPAL'].forEach((h, i) => text(h, cols[i], y + 18, MUTE)); y += 28;
    g.sets.forEach((s, i) => {
      font(400, 20); const fx = wrap(x, s.fix || (s.score != null ? 'Sin correcciones' : 'Sin cámara'), PW - M - cols[4]); const rh = 14 + fx.length * 28; need(rh + 4);
      x.fillStyle = LINE; x.fillRect(M, y, PW - 2 * M, 2);
      font(400, 21); text(String(i + 1), cols[0], y + 32); text(s.kg ? kgf(s.kg) + ' kg' : 'corporal', cols[1], y + 32); text(`${s.reps}${hold ? ' s' : ''}`, cols[2], y + 32);
      font(700, 22); text(s.score != null ? String(s.score) : '–', cols[3], y + 32, scCol(s.score));
      font(400, 20); fx.forEach((l, k) => text(l, cols[4], y + 32 + k * 28, s.fix ? INK : MUTE)); y += rh + 6;
    });
    y += 18;
  }

  // Músculos trabajados: reparto del trabajo (bloques proporcionales con el % de cada músculo)
  let mus = Object.entries(ml?.raw || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (mus.length) {
    const tot = mus.reduce((a, m) => a + m[1], 0), mx = mus[0][1];
    if (mus.length > 9) { const rest = mus.slice(8).reduce((a, m) => a + m[1], 0); mus = [...mus.slice(0, 8), ['__otros', rest]]; }
    const rows = mus.length <= 3 ? [mus] : [mus.slice(0, 3), mus.slice(3)], sums = rows.map(r => r.reduce((a, m) => a + m[1], 0));
    const W = PW - 2 * M, Hh = rows.length > 1 ? 440 : 230, gap = 10;
    need(Hh + 140); h2('Músculos trabajados');
    let yy = y;
    rows.forEach((row, ri) => {
      const rh = rows.length > 1 ? (Hh - gap) * Math.max(.38, Math.min(.62, sums[ri] / tot)) : Hh;
      const h = rows.length > 1 && ri === 1 ? Hh - gap - ((Hh - gap) * Math.max(.38, Math.min(.62, sums[0] / tot))) : rh;
      let xx = M; const aw = W - gap * (row.length - 1);
      row.forEach(([m, v]) => {
        const w = aw * v / sums[ri], t = m === '__otros' ? 0.15 : v / mx;
        rr(xx, yy, w, h, 14, `rgb(${[LO[0] + (198 - LO[0]) * t, LO[1] + (255 - LO[1]) * t, LO[2] + (61 - LO[2]) * t].map(Math.round).join(',')})`); const dk = t > .45 || LO[0] > 40, tc = dk ? '#0b1a00' : '#eef7d8', tc2 = dk ? '#1f3a00' : '#b9d48a';
        x.save(); x.beginPath(); x.rect(xx, yy, w, h); x.clip();
        const name = m === '__otros' ? 'Otros' : (MNAME[m] || m);
        font(700, w < 130 ? 18 : 22); text(name, xx + 14, yy + 34, tc);
        if (w >= 110) { font(400, 17); text(`${kgf(v)} series`, xx + 14, yy + 58, tc2); }
        const fs = Math.max(26, Math.min(64, w / 2.6, h / 2.6)); font(700, fs, COND); text(`${Math.round(v / tot * 100)}%`, xx + w - 14, yy + h - 16, tc, 'right');
        x.restore(); xx += w + gap;
      });
      yy += h + gap;
    });
    y = yy + 4; font(400, 18); text(`Reparto del trabajo de la sesión (${kgf(tot)} series efectivas).`, M, y + 20, MUTE); y += 34;
  }

  // Qué corregir
  const fixes = []; rec.sets.forEach(s => { if (s.fix && !fixes.some(f => f.fix === s.fix)) fixes.push({ ex: s.ex, fix: s.fix }); });
  h2('Próxima sesión');
  font(400, 21); const tips = fixes.length ? fixes.slice(0, 3).map((f, i) => `${i + 1}. ${EX(f.ex).name}: ${f.fix}`) : ['Mantén la técnica y sube peso o reps en los ejercicios donde completaste todas las series.'];
  for (const t of tips) { const ls = wrap(x, t, PW - 2 * M); need(ls.length * 30 + 10); ls.forEach(l => { text(l, M, y + 24); y += 30; }); y += 8; }

  // Pies de página
  const N = canvases.length, today = new Date().toLocaleDateString('es-ES');
  canvases.forEach((cv, i) => { const c = cv.getContext('2d'); c.fillStyle = LINE; c.fillRect(M, PH - M + 4, PW - 2 * M, 2); c.font = `400 17px ${SANS}`; c.fillStyle = GRAY; c.textAlign = 'left'; c.fillText(`Generado por REPSCOPE · ${today}`, M, PH - M + 36); c.textAlign = 'right'; c.fillText(`Página ${i + 1} de ${N}`, PW - M, PH - M + 36); });
  const blob = pdfFromJpegs(canvases.map(jpegOf)); blob.pages = canvases; return blob;
}

// Entrega: hoja de compartir en el móvil (Guardar en Archivos, WhatsApp…) o descarga normal.
export function deliverPDF(blob, name, toast) {
  const file = new File([blob], name, { type: 'application/pdf' });
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse && navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file], title: name.replace(/\.pdf$/, '') }).catch(e => { if (e?.name !== 'AbortError') download(blob, name, toast); });
    return;
  }
  download(blob, name, toast);
}
function download(blob, name, toast) {
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast?.('PDF descargado');
}
