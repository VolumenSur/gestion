// Página que ve el cliente: baja un archivo cifrado y lo abre con la clave que viene en el link
import { html, fecha, ub64u, claveRaw, descifrar, ESTUDIO as E } from './core.js';
import { membrete, pie, docPresupuesto } from './doc.js';
import { vistaClima } from './clima.js';
import { vistaCodigo } from './codigo.js';
const r = document.getElementById('raiz'), wa = t => `https://wa.me/${E.wa}?text=${encodeURIComponent(t)}`;
const parrafos = t => String(t || '').split('\n').filter(s => s.trim()).map(l => html`<p>${l}</p>`);
function vista(o) {
  const t = o.trabajo, et = o.etapas || [], av = et.length ? Math.round(100 * et.reduce((a, e) => a + (e.estado === 'Terminada' ? 1 : e.estado === 'En curso' ? .5 : 0), 0) / et.length) : null, p = o.pres;
  document.title = t.nombre + ' · Volumen Sur';
  return html`<main class="cliente"><div class="doc">${membrete(html`<span>Actualizado el ${fecha(o.act)}</span>`)}<h2>${t.nombre}</h2><p class="para">${[o.cliente, t.direccion].filter(Boolean).join(' · ')}</p>
  <dl class="dl">${[['Trabajo', t.tipo], ['Estado', t.estado], ['Inicio', fecha(t.inicio)], ['Entrega prevista', fecha(t.fin)]].filter(x => x[1]).map(x => html`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl>
  ${et.length ? html`<section><h3>Avance: ${av} %</h3><div class="bar"><i style="width:${av}%"></i></div><ol class="pasos">${et.map(e => html`<li class="${e.estado === 'Terminada' ? 'si' : e.estado === 'En curso' ? 'ya' : ''}"><b>${e.n}</b><span>${e.estado}</span></li>`)}</ol></section>` : ''}
  ${o.avances?.length ? html`<section><h3>Novedades</h3>${o.avances.map(a => html`<article class="nov"><small>${fecha(a.fecha)} · ${a.tipo}</small>${parrafos(a.texto)}${a.fotos.length ? html`<div class="fotos">${a.fotos.map((f, i) => html`<img src="${f}" alt="Foto ${i + 1} del ${fecha(a.fecha)}" loading="lazy">`)}</div>` : ''}</article>`)}</section>` : ''}
  ${o.codigo ? html`<section><h3 style="font-size:20px">Lo que permite el código urbano</h3>${vistaCodigo(o.codigo)}</section>` : ''}
  ${o.clima ? html`<section><h3 style="font-size:20px">El clima del lugar</h3>${vistaClima(o.clima)}</section>` : ''}
  ${p ? '' : pie()}</div>${p ? html`<div class="noimp" style="height:18px"></div>${docPresupuesto(p, o.cli, t)}` : ''}
  <div class="noimp accion">${p && p.estado === 'Enviado' ? html`<a class="b p" href="${wa(`Hola Agustín, apruebo el presupuesto ${p.numero}${p.titulo ? ' (' + p.titulo + ')' : ''}.`)}" target="_blank" rel="noopener">Aprobar por WhatsApp</a>` : ''}<a class="b" href="${wa('Hola Agustín, una consulta sobre ' + t.nombre + ': ')}" target="_blank" rel="noopener">Hacer una consulta</a><button class="b" id="imp">Imprimir o guardar PDF</button></div></main>`;
}
async function ir() {
  const m = location.hash.match(/^#([\w-]{16})\.([\w-]{43})$/);
  try {
    if (!m) throw 0;
    const f = await fetch(`datos/${m[1]}.json`, { cache: 'no-cache' }); if (!f.ok) throw 0;
    r.innerHTML = String(vista(await descifrar(await claveRaw(ub64u(m[2])), await f.json()))); document.getElementById('imp').onclick = () => print();
  } catch { r.innerHTML = String(html`<main class="cliente"><div class="doc">${membrete('')}<h2>Este link no está disponible</h2><p>Puede ser que la página recién se haya creado: probá de nuevo en un par de minutos. Si sigue igual, pedinos un link nuevo.</p><p style="margin-top:14px"><a class="b" href="${wa('Hola Agustín, no me abre el link de mi obra.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a></p></div></main>`) }
}
addEventListener('hashchange', ir); ir();
