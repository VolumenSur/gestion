// Gráficos SVG chicos, sin librerías. Las etiquetas van en title y en data-tip.
import { html, raw, MES, n0 } from './core.js';
const pasos = (min, max, n = 4) => { const r = (max - min) / n || 1, m = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= r); const o = []; for (let v = Math.ceil(min / s) * s; v <= max + s * .01; v += s) o.push(+v.toFixed(6)); return o };
const f1 = v => +v.toFixed(1);

// Barras agrupadas. cats: etiquetas; series: [{n, c, v:[...]}]
export function barras({ cats, series, fmt = n0, alto = 220, ancho = 640, desc }) {
  const L = 52, R = 8, T = 12, B = 26, max = Math.max(1e-9, ...series.flatMap(s => s.v)), tk = pasos(0, max), top = Math.max(tk.at(-1), max);
  const y = v => T + (alto - T - B) * (1 - v / top), g = (ancho - L - R) / cats.length, bw = Math.min(24, (g * .72 - 2 * (series.length - 1)) / series.length), tot = bw * series.length + 2 * (series.length - 1);
  return html`<svg class="chart" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${desc}">
  ${tk.map(t => html`<line class="gl" x1="${L}" x2="${ancho - R}" y1="${f1(y(t))}" y2="${f1(y(t))}"/><text class="ax" x="${L - 6}" y="${f1(y(t) + 4)}" text-anchor="end">${fmt(t)}</text>`)}
  ${cats.map((c, i) => { const x0 = L + g * i + (g - tot) / 2; return html`<g class="hov" tabindex="0" data-tip="${c}: ${series.map(s => (series.length > 1 ? s.n + ' ' : '') + fmt(s.v[i])).join(' · ')}"><rect x="${f1(L + g * i)}" y="${T}" width="${f1(g)}" height="${alto - T - B}" fill="transparent"/>
   ${series.map((s, k) => { const h = y(0) - y(s.v[i]), r = Math.min(4, h, bw / 2), x = x0 + k * (bw + 2); return h > .3 ? raw(`<path style="fill:${s.c}" d="M${f1(x)} ${f1(y(0))}v${f1(-(h - r))}q0 ${f1(-r)} ${f1(r)} ${f1(-r)}h${f1(bw - 2 * r)}q${f1(r)} 0 ${f1(r)} ${f1(r)}v${f1(h - r)}z"/>`) : '' })}
   <text class="ax" x="${f1(L + g * (i + .5))}" y="${alto - 8}" text-anchor="middle">${c}</text></g>` })}
  <line class="base" x1="${L}" x2="${ancho - R}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
}
export const leyenda = ss => html`<div class="ley">${ss.map(s => html`<span><i style="background:${s.c}"></i>${s.n}</span>`)}</div>`;

export function lineasTemp(s, banda) {
  const W = 640, H = 260, L = 34, R = 74, T = 12, B = 26, ser = [['Máxima', s.x, 'var(--s2)'], ['Media', s.t, 'var(--tinta2)'], ['Mínima', s.n, 'var(--s1)']].filter(a => a[1]?.some(v => v != null));
  const all = ser.flatMap(a => a[1]).filter(v => v != null).concat(banda), lo = Math.min(...all, 0), hi = Math.max(...all) + 1, tk = pasos(lo, hi, 5);
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo)), x = i => L + (W - L - R) * (i + .5) / 12;
  const linea = v => { let d = '', up = true; v.forEach((q, i) => { if (q == null) { up = true; return } d += (up ? 'M' : 'L') + f1(x(i)) + ' ' + f1(y(q)); up = false }); return d };
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperaturas mes a mes, con la franja de confort de ${banda[0]} a ${banda[1]} grados">
  <rect class="banda" x="${L}" width="${W - L - R}" y="${f1(y(banda[1]))}" height="${f1(y(banda[0]) - y(banda[1]))}"/><text class="ax" x="${L + 6}" y="${f1(y(banda[0]) - 6)}">confort ${banda[0]}–${banda[1]} °C</text>
  ${tk.map(t => html`<line class="gl" x1="${L}" x2="${W - R}" y1="${f1(y(t))}" y2="${f1(y(t))}"/><text class="ax" x="${L - 6}" y="${f1(y(t) + 4)}" text-anchor="end">${n0(t)}</text>`)}
  ${ser.map(a => html`<path style="stroke:${a[2]}" class="ln" d="${linea(a[1])}"/>${a[1][11] != null ? html`<text class="lb" x="${f1(x(11) + 10)}" y="${f1(y(a[1][11]) + 4)}">${a[0]}</text>` : ''}`)}
  ${MES.map((m, i) => html`<g class="hov" tabindex="0" data-tip="${m}: ${ser.map(a => a[0].toLowerCase() + ' ' + n0(a[1][i], 1) + ' °C').join(' · ')}"><rect x="${f1(x(i) - (W - L - R) / 24)}" y="${T}" width="${f1((W - L - R) / 12)}" height="${H - T - B}" fill="transparent"/>${ser.map(a => a[1][i] != null ? html`<circle class="pt" style="fill:${a[2]}" cx="${f1(x(i))}" cy="${f1(y(a[1][i]))}" r="4"/>` : '')}<text class="ax" x="${f1(x(i))}" y="${H - 8}" text-anchor="middle">${m}</text></g>`)}</svg>`;
}
