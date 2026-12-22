// Presupuesto en formato documento: lo usan el sistema (para imprimir) y la página de clientes
import { html, fecha, plata, sumar, totales, sumaDias, LOGO, ESTUDIO as E } from './core.js';

export const membrete = der => html`<header class="mem"><span class="logo">${LOGO}</span><div><b>${E.nombre}</b><span>${E.bajada}</span></div><div class="der">${der}</div></header>`;
export const pie = () => html`<footer class="piedoc"><b>${E.firma}</b> · ${E.mat}<br>${E.dir} · WhatsApp ${E.tel} · ${E.web}</footer>`;
const parrafos = t => String(t || '').split('\n').map(s => s.trim()).filter(Boolean);
const bloque = (t, x) => parrafos(x).length ? html`<section><h3>${t}</h3>${parrafos(x).length > 1 ? html`<ul>${parrafos(x).map(l => html`<li>${l}</li>`)}</ul>` : html`<p>${x}</p>`}</section>` : '';

export function docPresupuesto(p, cli, trab) {
  const items = (p.items || []).filter(i => i.desc), t = sumar(items), etapas = items.some(i => i.tipo === 'etapa');
  return html`<article class="doc">${membrete(html`<b>Presupuesto ${p.numero}</b><span>${fecha(p.fecha)}</span>`)}
  <h2>${p.titulo || 'Presupuesto'}</h2>
  <p class="para">Para <b>${cli?.nombre || '—'}</b>${trab?.direccion || cli?.direccion ? html`<br>${[trab?.direccion || cli.direccion, trab?.direccion ? '' : cli.localidad].filter(Boolean).join(', ')}` : ''}</p>
  ${parrafos(p.intro).map(l => html`<p>${l}</p>`)}
  <table class="items"><thead><tr><th>${etapas ? 'Etapa / servicio' : 'Servicio'}</th><th class="n">Honorarios</th></tr></thead><tbody>
  ${items.map(i => html`<tr><td><b>${i.desc}</b>${parrafos(i.detalle).map(l => html`<span>${l}</span>`)}</td><td class="n">${plata(i.monto || 0, i.moneda)}</td></tr>`)}</tbody>
  <tfoot>${Object.keys(t).filter(m => t[m]).map((m, k, a) => html`<tr><td>${a.length > 1 ? 'Total en ' + (m === 'USD' ? 'dólares' : 'pesos') : 'Total'}</td><td class="n">${plata(t[m], m)}</td></tr>`)}</tfoot></table>
  ${bloque('Incluye', p.incluye)}${bloque('No incluye', p.noIncluye)}${bloque('Forma de pago', p.pago)}${bloque('Aclaraciones', p.notas)}
  ${p.validez ? html`<p class="val">Presupuesto válido hasta el ${fecha(sumaDias(p.fecha, p.validez))}.</p>` : ''}${pie()}</article>`;
}
export const totalPres = p => totales(sumar(p.items || []));
