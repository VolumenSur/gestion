// Cronograma tipo Project: calcula fechas en días hábiles (lunes a viernes) y dibuja las barras
import { html, hoy, iso, fecha, MES } from './core.js';

const D = f => new Date(f + 'T12:00'), mas1 = (f, n = 1) => { const d = D(f); d.setDate(d.getDate() + n); return iso(d) };
export const habil = f => { while ([0, 6].includes(D(f).getDay())) f = mas1(f); return f };
export const sumaHab = (f, n) => { f = habil(f); while (n-- > 0) f = habil(mas1(f)); return f };
export const entre = (a, b) => { let n = 0; for (let f = a; f <= b; f = mas1(f)) if (![0, 6].includes(D(f).getDay())) n++; return n };
const dif = (a, b) => Math.round((D(b) - D(a)) / 864e5), max = (...f) => f.filter(Boolean).sort().at(-1);

// Las actividades propias van al final de su fase
export function ordenar(l) {
  const ult = {}; for (const t of l) if (t.orden != null) ult[t.grupo] = Math.max(ult[t.grupo] ?? -1, t.orden);
  const o = t => t.orden ?? (ult[t.grupo] != null ? ult[t.grupo] + .5 : 1e6);
  return [...l].sort((a, b) => o(a) - o(b) || String(a.grupo || '').localeCompare(b.grupo || '') || a.cre - b.cre);
}
// Cada actividad empieza cuando terminan las anteriores. Si una anterior está atrasada, corre a las que siguen.
export function planificar(tareas, base) {
  const l = ordenar(tareas), por = new Map(l.map(t => [t.id, t])), m = new Map(), yendo = new Set(), H = hoy(); base = habil(base || H);
  const calc = t => {
    if (m.has(t.id)) return m.get(t.id); if (yendo.has(t.id)) return null; yendo.add(t.id);
    const ant = (t.tras || []).map(i => por.get(i)).filter(Boolean).map(calc).filter(Boolean), dias = Math.max(1, Math.round(t.dias || 1));
    let ini, fin;
    if (t.iniR) ini = habil(t.iniR);
    else if (!t.dias && t.vence && !ant.length && !t.ini) ini = t.vence;
    else ini = habil(max(t.ini, ...ant.map(a => sumaHab(a.t.estado === 'Hecha' ? a.fin : max(a.fin, H), 1)), !ant.length && !t.ini ? base : null));
    fin = sumaHab(ini, dias - 1); if (!t.dias && t.vence && !ant.length && !t.ini && !t.iniR) fin = t.vence;
    if (t.estado === 'Hecha') { fin = t.hecha || (fin > H ? H : fin); if (ini > fin) ini = fin }
    const r = { t, ini, fin, dias, atr: t.estado !== 'Hecha' && fin < H, tarde: !!t.vence && t.estado !== 'Hecha' && max(fin, H) > t.vence, lista: ant.every(a => a.t.estado === 'Hecha') };
    yendo.delete(t.id); m.set(t.id, r); return r;
  };
  const f = l.map(calc); f.forEach((r, i) => r.n = i + 1);
  return { filas: f, de: id => m.get(id), ini: f.length ? f.map(r => r.ini).sort()[0] : base, fin: f.length ? f.map(r => r.t.estado === 'Hecha' ? r.fin : max(r.fin, H)).sort().at(-1) : base };
}
// true si agregar esas anteriores arma un círculo
export function hayCirculo(tareas, id, tras) {
  const por = new Map(tareas.map(t => [t.id, t.id === id ? tras : t.tras || []])), v = new Set(), ir = x => x === id || (!v.has(x) && (v.add(x), (por.get(x) || []).some(ir)));
  return tras.some(ir);
}
const corta = f => f.slice(8, 10) + '/' + f.slice(5, 7);
// filas: [{tipo:'g'|'t', ...}]
export function gantt(P, { px = 9, editar = true, ancho, link } = {}) {
  const d0 = mas1(P.ini, -((D(P.ini).getDay() + 6) % 7) - (editar ? 7 : 0)), dN = mas1(P.fin, editar ? 21 : 5), N = dif(d0, dN) + 1; if (ancho) px = ancho / N;
  const x = f => +(dif(d0, f) * px).toFixed(1), W = Math.ceil(N * px), H = hoy(), R = []; let g = null;
  for (const r of P.filas) { const k = r.t.grupo || 'Otras actividades'; if (k !== g) { R.push({ g: g = k }); } R.push({ r }) }
  const ALTO = ancho ? Math.max(14, Math.min(26, Math.floor(520 / R.length))) : 38, bh = ancho ? Math.min(12, ALTO - 6) : 18, by = (ALTO - bh) / 2; // al imprimir, entra en una hoja
  const y = new Map(); R.forEach((q, i) => q.r && y.set(q.r.t.id, i));
  const meses = []; for (let f = d0; f <= dN;) { const s = f.slice(0, 7), fin = [iso(new Date(+s.slice(0, 4), +s.slice(5), 0, 12)), dN].sort()[0]; meses.push([f, fin]); f = mas1(fin) }
  const sem = []; if (px >= 4) for (let f = d0; f <= dN; f = mas1(f, 7)) sem.push(f);
  const flechas = P.filas.flatMap(r => (r.t.tras || []).map(i => P.de(i)).filter(Boolean).map(a => { const x1 = x(a.fin) + px, y1 = y.get(a.t.id) * ALTO + ALTO / 2, x2 = x(r.ini), y2 = y.get(r.t.id) * ALTO + ALTO / 2, xm = Math.max(x1 + 5, Math.min(x2 - 5, x1 + 9)); return x2 - 5 >= x1 + 5 ? `M${x1} ${y1}H${xm}V${y2}H${x2 - 1}` : `M${x1} ${y1}h5V${y1 + (y2 > y1 ? 1 : -1) * ALTO / 2}H${x2 - 7}V${y2}h6` }));
  const est = r => r.t.estado === 'Hecha' ? 'he' : r.atr ? 'at' : r.t.estado === 'En curso' ? 'cu' : '';
  return html`<div class="gan ${editar ? '' : 'fijo'}" style="--w:${W}px;--h:${ALTO}px">
  <div class="gf gcab"><div class="gi"><span class="gn">N°</span><span class="ga">Actividad</span><span class="gd">Días</span><span class="gx">Inicio</span><span class="gx">Fin</span><span class="gp">Después de</span></div><div class="gt">${meses.map(([a, b]) => html`<b style="left:${x(a)}px;width:${(dif(a, b) + 1) * px}px">${(dif(a, b) + 1) * px > 34 ? MES[a.slice(5, 7) - 1] + ((dif(a, b) + 1) * px > 70 ? ' ' + a.slice(0, 4) : '') : ''}</b>`)}${sem.map(f => html`<i style="left:${x(f)}px">${px * 7 > 26 ? f.slice(8, 10) : ''}</i>`)}</div></div>
  <div class="gcu">${R.map(q => q.g ? html`<div class="gf gg"><div class="gi">${q.g}</div><div class="gt"></div></div>` : html`<div class="gf"><div class="gi"><span class="gn">${q.r.n}</span><span class="ga">${editar ? html`<button data-a="e-tarea" data-id="${q.r.t.id}" title="${q.r.t.titulo}">${q.r.t.titulo}</button>` : link ? html`<a href="${link + q.r.t.id}">${q.r.t.titulo}</a>` : q.r.t.titulo}<small>${q.r.t.quien || ''}</small></span><span class="gd">${editar ? html`<input data-c="cDias" data-id="${q.r.t.id}" inputmode="numeric" value="${q.r.dias}" aria-label="Días hábiles de ${q.r.t.titulo}">` : q.r.dias}</span><span class="gx">${corta(q.r.ini)}</span><span class="gx">${corta(q.r.fin)}</span><span class="gp">${editar ? html`<input data-c="cTras" data-id="${q.r.t.id}" value="${numeros(P, q.r.t)}" aria-label="Actividades anteriores a ${q.r.t.titulo}">` : numeros(P, q.r.t)}</span></div><div class="gt"></div></div>`)}
  <svg class="gsvg" width="${W}" height="${R.length * ALTO}" viewBox="0 0 ${W} ${R.length * ALTO}" role="img" aria-label="Barras del cronograma, del ${fecha(P.ini)} al ${fecha(P.fin)}">
  ${sem.map(f => html`<line class="gl" x1="${x(f)}" x2="${x(f)}" y1="0" y2="${R.length * ALTO}"/>`)}${H >= d0 && H <= dN ? html`<line class="hoy" x1="${x(H) + px / 2}" x2="${x(H) + px / 2}" y1="0" y2="${R.length * ALTO}"/>` : ''}
  ${flechas.map(f => html`<path class="fl" d="${f}"/>`)}
  ${R.map((q, i) => { if (!q.r) return ''; const r = q.r, w = Math.max(5, (dif(r.ini, r.fin) + 1) * px), Y = i * ALTO + by, xx = x(r.ini); return html`<g class="hov" tabindex="0" data-tip="${r.t.titulo}: ${fecha(r.ini)} al ${fecha(r.fin)}, ${r.dias} ${r.dias === 1 ? 'día hábil' : 'días hábiles'}${r.t.estado === 'Hecha' ? ' (hecha)' : r.atr ? ' (atrasada)' : ''}${r.tarde ? '. Se pasa del vencimiento ' + fecha(r.t.vence) : ''}"><rect x="${xx}" y="${i * ALTO + 2}" width="${Math.max(w, 18)}" height="${ALTO - 4}" fill="transparent"/>${r.atr ? html`<rect class="ex" x="${xx}" y="${Y + bh / 2 - 3}" width="${(dif(r.ini, H) + 1) * px}" height="6"/>` : ''}<rect class="ba ${est(r)}" x="${xx}" y="${Y}" width="${w}" height="${bh}" rx="${Math.min(4, bh / 3)}"/></g>${r.t.vence && r.t.dias && r.t.vence >= d0 && r.t.vence <= dN ? html`<path class="ve ${r.tarde ? 'mal' : ''}" d="M${x(r.t.vence) + px} ${i * ALTO + ALTO / 2 - 7}l6 7-6 7-6-7z"/>` : ''}` })}</svg></div></div>`;
}
export const numeros = (P, t) => (t.tras || []).map(i => P.de(i)?.n).filter(Boolean).sort((a, b) => a - b).join(', ');
