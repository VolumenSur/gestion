// Análisis climático a partir de las normales SMN 1991-2020 + geometría solar por latitud
import { html, MES, n0 } from './core.js';
import { SMN } from './smn.js';
import { lineasTemp, barras, leyenda } from './charts.js';

const DIAS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], rad = Math.PI / 180;
const chica = new Set(['de', 'del', 'la', 'el', 'los', 'las']);
export const nombreEst = e => e.toLowerCase().split(' ').map((w, i) => w === 'b.a.' || w === '(mza)' ? w.toUpperCase() : i && chica.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
export const ESTACIONES = SMN.map(s => ({ id: s.e, n: nombreEst(s.e) + ' · ' + nombreEst(s.pr) }));
const sinAc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const CERCA = { RAWSON: 'TRELEW AERO', 'PLAYA UNION': 'TRELEW AERO', GAIMAN: 'TRELEW AERO', DOLAVON: 'TRELEW AERO', '28 DE JULIO': 'TRELEW AERO', 'PUERTO MADRYN': 'TRELEW AERO', MADRYN: 'TRELEW AERO', TREVELIN: 'ESQUEL AERO', CHOLILA: 'ESQUEL AERO', 'EL MAITEN': 'EL BOLSÓN AERO', 'LAGO PUELO': 'EL BOLSÓN AERO', 'RADA TILLY': 'COMODORO RIVADAVIA AERO', CABA: 'BUENOS AIRES OBSERVATORIO', 'CAPITAL FEDERAL': 'BUENOS AIRES OBSERVATORIO', 'BUENOS AIRES': 'BUENOS AIRES OBSERVATORIO', TIGRE: 'SAN FERNANDO AERO', BARILOCHE: 'BARILOCHE AERO' };
// Devuelve {id, exacta}: la estación de la localidad o la de referencia que le corresponde
export function sugerir(loc) {
  const l = sinAc(loc); if (!l) return null;
  const k = CERCA[l]; if (k && SMN.some(s => s.e === k)) return { id: k, exacta: sinAc(k).includes(l) };
  const h = SMN.find(s => sinAc(s.e).startsWith(l)); return h ? { id: h.e, exacta: true } : null;
}

/* ---------- sol ---------- */
const decl = n => 23.45 * Math.sin(rad * 360 * (284 + n) / 365);
export const alturaMediodia = (lat, d) => 90 - Math.abs(lat - d);
// Radiación diaria con cielo despejado (kWh/m²·día). az desde el norte hacia el este; inc 90 = vertical, 0 = horizontal
export function radiacion(lat, n, az, inc) {
  const d = decl(n) * rad, f = lat * rad, b = inc * rad, a = az * rad, E0 = 1 + .033 * Math.cos(rad * 360 * n / 365); let s = 0;
  for (let h = -12; h < 12; h += 1 / 6) {
    const w = (h + 1 / 12) * 15 * rad, sz = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(w); if (sz <= .02) continue;
    // vector al sol: este, norte, arriba
    const e = -Math.cos(d) * Math.sin(w), no = Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(w);
    const alt = Math.asin(sz) / rad, am = 1 / (sz + .50572 * (alt + 6.07995) ** -1.6364), dni = 1367 * E0 * .7 ** (am ** .678), dif = .1 * dni;
    const ci = Math.max(0, Math.sin(b) * (e * Math.sin(a) + no * Math.cos(a)) + Math.cos(b) * sz);
    s += dni * ci + dif * (1 + Math.cos(b)) / 2 + .2 * (dni * sz + dif) * (1 - Math.cos(b)) / 2;
  }
  return s / 6 / 1000;
}
export const alero = (H, lat, d) => H / Math.tan(alturaMediodia(lat, d) * rad);

/* ---------- mes a mes (triángulo de confort de Evans, actividad sedentaria: 18 a 28 °C) ---------- */
export function analizar(id) {
  const s = SMN.find(x => x.e === id); if (!s) return null;
  const meses = MES.map((m, i) => {
    let x = s.x?.[i], n = s.n?.[i], t = s.t?.[i];
    if (x == null && n != null && t != null) x = 2 * t - n; if (n == null && x != null && t != null) n = 2 * t - x;
    const med = x != null && n != null ? (x + n) / 2 : t, amp = x != null && n != null ? x - n : null, J = (amp ?? 0) / 3, lo = 18 + J / 2, hi = 28 - J / 2;
    const est = med == null ? 'Sin dato' : med < lo ? 'Frío' : med > hi ? 'Calor' : 'Confort', e = [];
    const v = s.v?.[i], h = s.h?.[i];
    if (est === 'Frío') { e.push('sol', 'inercia', 'aislacion'); if (lo - med > 10) e.push('calefaccion') }
    if (est === 'Calor') { if (amp >= 10) e.push('nocturna', 'inercia'); else e.push('cruzada'); if (h != null && h < 45) e.push('evaporativo') }
    if (est === 'Confort' && amp >= 10) e.push('inercia');
    if (x >= 27) e.push('sombra'); if (v >= 20 || (est === 'Frío' && v >= 15)) e.push('viento');
    return { m, x, n, med, amp, est, e, v, h, p: s.p?.[i], t: t ?? med };
  });
  const con = meses.filter(m => m.med != null), prom = k => { const v = meses.map(m => m[k]).filter(q => q != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
  const suma = k => meses.every(m => m[k] != null) ? meses.reduce((a, m) => a + m[k], 0) : null;
  return { s, meses, media: con.length === 12 ? prom('med') : null, amp: prom('amp'), viento: prom('v'), hum: prom('h'), lluvia: suma('p'), gd: con.length === 12 ? con.reduce((a, m, i) => a + Math.max(0, 18 - m.med) * DIAS[i], 0) : null, frio: con.length ? con.reduce((a, b) => b.med < a.med ? b : a) : null, calor: con.length ? con.reduce((a, b) => b.med > a.med ? b : a) : null };
}
const EST = {
  sol: ['Ganancia solar directa', 'Llevar los ambientes de uso diario y el vidrio principal al norte.'],
  inercia: ['Inercia térmica', 'Muros o pisos pesados del lado interior, para guardar el calor del día y suavizar la amplitud.'],
  aislacion: ['Aislación de la envolvente', 'Aislar por fuera techos y muros, con vidrio DVH y burletes.'],
  calefaccion: ['Calefacción auxiliar', 'En estos meses el sol y la inercia no alcanzan: prever un equipo eficiente.'],
  viento: ['Protección del viento', 'Reparar accesos y expansiones con chiflonera, muros o vegetación, y cuidar las infiltraciones.'],
  sombra: ['Protección solar de verano', 'Alero al norte y protección vertical o regulable al este y al oeste.'],
  nocturna: ['Ventilación nocturna', 'Abrir de noche para descargar el calor acumulado en la masa.'],
  cruzada: ['Ventilación cruzada', 'Aberturas enfrentadas para que el movimiento del aire refresque.'],
  evaporativo: ['Enfriamiento evaporativo', 'El aire seco permite refrescar con agua y vegetación.']
};
export const estrategias = a => Object.keys(EST).map(k => ({ k, n: EST[k][0], d: EST[k][1], m: a.meses.filter(m => m.e.includes(k)).map(m => m.m) })).filter(e => e.m.length).sort((x, y) => y.m.length - x.m.length);

function triangulo(a) {
  const W = 640, H = 300, L = 40, R = 12, T = 14, B = 40, pt = a.meses.filter(m => m.amp != null); if (!pt.length) return '';
  const x0 = Math.min(0, ...pt.map(p => p.med)) - 1, x1 = Math.max(30, ...pt.map(p => p.med + 1)), y1 = Math.max(20, ...pt.map(p => p.amp + 2)), x = v => +(L + (W - L - R) * (v - x0) / (x1 - x0)).toFixed(1), y = v => +(T + (H - T - B) * (1 - v / y1)).toFixed(1);
  const tx = []; for (let v = Math.ceil(x0 / 5) * 5; v <= x1; v += 5) tx.push(v); const ty = []; for (let v = 0; v <= y1; v += 5) ty.push(v);
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Triángulo de confort de Evans con los doce meses">
  ${ty.map(v => html`<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`)}
  ${tx.map(v => html`<text class="ax" x="${x(v)}" y="${H - B + 16}" text-anchor="middle">${v}</text>`)}
  <path class="tri" d="M${x(18)} ${y(0)}L${x(23)} ${y(10)}L${x(28)} ${y(0)}Z"/><text class="ax" x="${x(23)}" y="${y(3) + 4}" text-anchor="middle">confort</text>
  <text class="ax" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">Temperatura media (°C) · en vertical, amplitud diaria (°C)</text>
  ${pt.map(p => html`<g class="hov" tabindex="0" data-tip="${p.m}: media ${n0(p.med, 1)} °C, amplitud ${n0(p.amp, 1)} °C afuera y ${n0(p.amp / 3, 1)} °C con inercia (${p.est.toLowerCase()})"><rect x="${x(p.med) - 11}" y="${y(p.amp) - 18}" width="22" height="26" fill="transparent"/><circle class="pt" style="fill:var(--s2)" cx="${x(p.med)}" cy="${y(p.amp)}" r="4.5"/><circle class="pt" style="fill:var(--s1)" cx="${x(p.med)}" cy="${y(p.amp / 3)}" r="4.5"/></g>`)}
  ${[a.frio, a.calor].map(p => p.amp != null ? html`<text class="lb" x="${x(p.med)}" y="${y(p.amp) - 9}" text-anchor="middle">${p.m}</text>` : '')}</svg>`;
}

const OR = [['Norte', 0], ['NE / NO', 45], ['Este / Oeste', 90], ['SE / SO', 135], ['Sur', 180]];
// datos: {est, frente, zona, viento, sombras, notas, H}
export function vistaClima(d, { calculadora = false } = {}) {
  const a = analizar(d.est); if (!a) return html`<p class="vacio">Elegí una estación para ver el análisis.</p>`;
  const lat = a.s.la, sur = lat < -24, H = d.H || 1.4, es = estrategias(a), frios = a.meses.filter(m => m.est === 'Frío').length, conf = a.meses.filter(m => m.est === 'Confort').length, cal = a.meses.filter(m => m.est === 'Calor').length;
  const ho = alturaMediodia(lat, -23.45), hi = alturaMediodia(lat, 23.45), hf = alturaMediodia(lat, decl(51));
  const D1 = H / Math.tan(ho * rad), D2 = H / Math.tan(hf * rad), inv = D => Math.min(1, D * Math.tan(Math.max(0, hi) * rad) / H);
  const ser = [{ n: '21 de junio', c: 'var(--s1)', v: OR.map(o => radiacion(lat, 172, o[1], 90)) }, { n: '21 de diciembre', c: 'var(--s2)', v: OR.map(o => radiacion(lat, 355, o[1], 90)) }];
  const k = (t, v, s) => html`<div class="kpi"><span>${t}</span><b>${v}</b><small>${s}</small></div>`;
  const sitio = [['Frente', d.frente], ['Zona bioambiental (IRAM 11603)', d.zona], ['Viento', d.viento], ['Sombras del entorno', d.sombras], ['Observaciones', d.notas]].filter(x => x[1]);
  return html`<div class="clima">
  <p class="fuente">Estación <b>${nombreEst(a.s.e)}</b>, ${nombreEst(a.s.pr)} · ${n0(a.s.al)} m s.n.m. · latitud ${n0(Math.abs(lat), 1)}°. Normales 1991–2020 del Servicio Meteorológico Nacional.</p>
  <div class="kpis">${k('Mes más frío', a.frio?.n != null ? n0(a.frio.n, 1) + ' a ' + n0(a.frio.x, 1) + ' °C' : n0(a.frio?.med, 1) + ' °C', a.frio?.m || '')}${k('Mes más cálido', a.calor?.n != null ? n0(a.calor.n, 1) + ' a ' + n0(a.calor.x, 1) + ' °C' : n0(a.calor?.med, 1) + ' °C', a.calor?.m || '')}${k('Amplitud diaria', a.amp == null ? 's/d' : n0(a.amp, 1) + ' °C', 'promedio anual')}${k('Grados-día', n0(a.gd), 'calefacción, base 18 °C')}${k('Viento', a.viento == null ? 's/d' : n0(a.viento, 0) + ' km/h', 'velocidad media')}${k('Lluvia', a.lluvia == null ? 's/d' : n0(a.lluvia) + ' mm', 'por año')}</div>
  <p class="sint">${[frios && `${frios} ${frios > 1 ? 'meses fríos' : 'mes frío'}`, conf && `${conf} de confort`, cal && `${cal} de calor`].filter(Boolean).join(', ')} al año.</p>
  ${sitio.length ? html`<section><h3>El sitio</h3><dl class="dl">${sitio.map(x => html`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl></section>` : ''}
  <section><h3>Qué pide el clima</h3><ul class="estr">${es.map(e => html`<li><b>${e.n}</b><span>${e.d}</span><small>${e.m.length === 12 ? 'Todo el año' : e.m.join(', ')}</small></li>`)}</ul></section>
  <div class="dos"><section><h3>Temperaturas</h3>${lineasTemp({ x: a.meses.map(m => m.x), t: a.meses.map(m => m.med), n: a.meses.map(m => m.n) }, [18, 24])}</section>
  <section><h3>Triángulo de confort de Evans</h3>${leyenda([{ n: 'Exterior', c: 'var(--s2)' }, { n: 'Con inercia térmica', c: 'var(--s1)' }])}${triangulo(a)}</section></div>
  <section><h3>Sol y aleros al norte</h3>
  ${sur ? html`<div class="dos"><div><table class="tb"><thead><tr><th>Mediodía solar</th><th class="n">Altura del sol</th></tr></thead><tbody><tr><td>21 de diciembre</td><td class="n">${n0(ho)}°</td></tr><tr><td>Equinoccios</td><td class="n">${n0(alturaMediodia(lat, 0))}°</td></tr><tr><td>21 de junio</td><td class="n">${n0(hi)}°</td></tr></tbody></table>
  ${calculadora ? html`<label class="calc">Altura del alero sobre el antepecho (m)<input data-clima="H" inputmode="decimal" value="${n0(H, 2)}"></label>` : html`<p>Con el alero ${n0(H, 2)} m por encima del antepecho:</p>`}
  <table class="tb"><thead><tr><th>Alero al norte</th><th class="n">Salida</th><th class="n">Vidrio en sombra el 21/6</th></tr></thead><tbody><tr><td>Sombra total el 21/12</td><td class="n">${n0(D1, 2)} m</td><td class="n">${n0(inv(D1) * 100)} %</td></tr><tr><td>Sombra total del 20/10 al 20/2</td><td class="n">${n0(D2, 2)} m</td><td class="n">${n0(inv(D2) * 100)} %</td></tr></tbody></table></div>
  <div><h4>Sol sobre fachadas, día despejado (kWh/m² por día)</h4>${leyenda(ser)}${barras({ cats: OR.map(o => o[0]), series: ser, fmt: v => n0(v, 1), alto: 220, ancho: 520, desc: 'Radiación diaria por orientación en junio y diciembre' })}</div></div>` : html`<p>En esta latitud el sol de verano pasa casi vertical o por el sur al mediodía: el alero norte no se dimensiona con esta regla.</p>`}</section>
  <section><h3>Mes a mes</h3><div class="scroll"><table class="tb"><thead><tr><th>Mes</th><th class="n">Mín</th><th class="n">Media</th><th class="n">Máx</th><th class="n">Ampl.</th><th class="n">Hum. %</th><th class="n">Viento</th><th class="n">Lluvia</th><th>Evans</th></tr></thead><tbody>${a.meses.map(m => html`<tr><td>${m.m}</td>${[m.n, m.med, m.x, m.amp].map(v => html`<td class="n">${n0(v, 1)}</td>`)}<td class="n">${n0(m.h)}</td><td class="n">${n0(m.v)}</td><td class="n">${n0(m.p)}</td><td>${m.est}</td></tr>`)}</tbody></table></div></section>
  <p class="nota">Temperaturas en °C, viento en km/h, lluvia en mm. La media es el promedio entre máxima y mínima. El sol sobre fachadas es un cálculo geométrico con cielo claro: sirve para comparar orientaciones, no reemplaza una simulación. El SMN no publica la dirección del viento en estas normales.</p></div>`;
}
