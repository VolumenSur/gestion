import { html, hoy, iso, fecha, sumaDias, num, n0, plata, sumar, totales, MES, LOGO, ESTUDIO, uid } from './core.js';
import * as S from './store.js';
import { docPresupuesto, totalPres, membrete, pie } from './doc.js';
import { vistaClima, sugerir, ESTACIONES } from './clima.js';
import { barras, leyenda } from './charts.js';
import { CODIGOS, INTERV, CAMPOS_NUM, localidadDe, vistaCodigo, resumenCodigo } from './codigo.js';
import { planificar, hayCirculo, gantt, ordenar, entre } from './crono.js';
import { tramitesDe, FUENTE } from './tramites.js';

const $ = s => document.querySelector(s), raiz = $('#raiz'), dlg = $('#dlg');
const { lista, uno, guardar } = S;

/* ---------- opciones ---------- */
const E_CLI = ['Consulta', 'Presupuestado', 'Activo', 'Terminado', 'Perdido'];
const E_TRA = ['Por empezar', 'En curso', 'En pausa', 'Terminado'];
const E_TAR = ['Pendiente', 'En curso', 'Hecha'];
const E_PRE = ['Borrador', 'Enviado', 'Aprobado', 'Rechazado'];
const E_ETA = ['Pendiente', 'En curso', 'Terminada'];
const T_SEG = ['WhatsApp', 'Llamada', 'Reunión', 'Visita', 'Avance de obra', 'Mail', 'Nota'];
const T_TRA = ['Proyecto', 'Dirección de obra', 'Proyecto y dirección', 'Reforma', 'Regularización de planos', 'Diagnóstico bioclimático', 'Consulta', 'Otro'];
const T_COM = ['Factura C', 'Factura B', 'Factura A', 'Nota de crédito', 'Ticket', 'Remito', 'Otro'];
const LOCS = ['Trelew', 'Rawson', 'Playa Unión', 'Gaiman', 'Puerto Madryn', 'Trevelin', 'Esquel', 'Comodoro Rivadavia', 'CABA'];
const tono = e => ({ Activo: 'ok', Aprobado: 'ok', Hecha: 'ok', Terminado: 'ok', Terminada: 'ok', 'En curso': 'av', Enviado: 'av', Presupuestado: 'av', Rechazado: 'mal', Perdido: 'mal' }[e] || '');
const et = (e, t) => html`<span class="et ${t ?? tono(e)}">${e}</span>`;
const porFecha = (k = 'fecha') => (a, b) => String(b[k] || '').localeCompare(String(a[k] || '')) || b.cre - a.cre;
const nomCli = id => uno('clientes', id)?.nombre || '', nomTra = id => uno('trabajos', id)?.nombre || '';
const quien = r => [nomCli(r.clienteId || uno('trabajos', r.trabajoId)?.clienteId), nomTra(r.trabajoId)].filter(Boolean).join(' · ');
const deCli = (c, id) => lista(c).filter(r => r.clienteId === id || (r.trabajoId && uno('trabajos', r.trabajoId)?.clienteId === id));

/* ---------- avisos ---------- */
let tT; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tT); tT = setTimeout(() => t.hidden = true, 4500) }
const abrir = c => { dlg.innerHTML = String(c); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0 };
const cerrar = () => { if (dlg.open) dlg.close(); dlg.innerHTML = '' };
function confirmar(titulo, texto, boton, fn) {
  abrir(html`<div class="dlg"><h2>${titulo}</h2><p>${texto}</p><p class="err" hidden></p><div class="pie"><button class="b" data-a="cerrar">Cancelar</button><button class="b p" id="si">${boton}</button></div></div>`);
  $('#si').onclick = async e => { e.target.disabled = true; try { await fn(); cerrar(); pintar() } catch (x) { e.target.disabled = false; const p = dlg.querySelector('.err'); p.textContent = x.message; p.hidden = false } };
}

/* ---------- formularios ---------- */
// campo: [clave, etiqueta, tipo, extra]  tipos: txt num date sel area ck cli tra adj
const val = (r, k) => r[k] ?? '';
function campo([k, l, t = 'txt', x], r) {
  const v = val(r, k), id = 'f-' + k; let c;
  const op = (o, vac) => html`${vac != null ? html`<option value="">${vac}</option>` : ''}${o.map(q => { const [i, n] = Array.isArray(q) ? q : [q, q]; return html`<option value="${i}" ${i === v ? html`selected` : ''}>${n}</option>` })}`;
  if (t === 'ck') return html`<label class="ck f w" style="flex-direction:row"><input type="checkbox" name="${k}" ${v ? html`checked` : ''}>${l}</label>`;
  if (t === 'area') c = html`<textarea id="${id}" name="${k}" placeholder="${x || ''}">${v}</textarea>`;
  else if (t === 'sel') c = html`<select id="${id}" name="${k}">${op(v && !x.some(q => (Array.isArray(q) ? q[0] : q) === v) ? [v, ...x] : x)}</select>`;
  else if (t === 'cli') c = html`<select id="${id}" name="${k}">${op(lista('clientes').sort((a, b) => a.nombre.localeCompare(b.nombre)).map(q => [q.id, q.nombre]), '—')}</select>`;
  else if (t === 'tra') c = html`<select id="${id}" name="${k}">${op(lista('trabajos').filter(q => q.estado !== 'Terminado' || q.id === v).map(q => [q.id, [q.nombre, nomCli(q.clienteId)].filter(Boolean).join(' · ')]), '—')}</select>`;
  else if (t === 'adj') return html`<div class="f w"><label for="${id}">${l}</label>${(r[k] || []).map(a => html`<label class="ck"><input type="checkbox" name="adj-ok" value="${a.sha}" checked>${a.n}</label>`)}<input id="${id}" type="file" name="${k}" multiple accept="image/*,application/pdf"></div>`;
  else c = html`<input id="${id}" name="${k}" type="${t === 'date' ? 'date' : 'text'}" ${t === 'num' ? html`inputmode="decimal"` : ''} ${x?.req ? html`required` : ''} ${x?.lista ? html`list="${id}-l"` : ''} value="${t === 'num' && v !== '' ? n0(v, v % 1 ? 2 : 0) : v}">${x?.lista ? html`<datalist id="${id}-l">${x.lista.map(o => html`<option value="${o}">`)}</datalist>` : ''}`;
  return html`<div class="f ${t === 'area' || x?.w ? 'w' : ''}"><label for="${id}">${l}</label>${c}</div>`;
}
function leer(form, campos, r) {
  const o = {};
  for (const [k, , t] of campos) {
    if (t === 'adj') continue; const el = form.elements[k];
    o[k] = t === 'ck' ? el.checked : t === 'num' ? num(el.value) : el.value.trim();
  } return o;
}
function formulario({ titulo, campos, r = {}, col, antes, listo, borrar, nota }) {
  abrir(html`<form novalidate><h2>${titulo}</h2>${nota ? html`<p><small>${nota}</small></p>` : ''}<div class="fg">${campos.map(c => campo(c, r))}</div><p class="err" hidden></p>
  <div class="pie">${r.id && borrar !== false ? html`<button type="button" class="l rojo" id="del">Eliminar</button>` : ''}<button type="button" class="b" data-a="cerrar">Cancelar</button><button class="b p">Guardar</button></div></form>`);
  const f = dlg.querySelector('form'), err = m => { const p = f.querySelector('.err'); p.textContent = m; p.hidden = !m };
  f.querySelector('input:not([type=checkbox]):not([type=file]),select')?.focus();
  f.onsubmit = async e => {
    e.preventDefault(); err('');
    const falta = campos.find(c => c[3]?.req && !f.elements[c[0]].value.trim()); if (falta) { f.elements[falta[0]].focus(); return err('Falta completar: ' + falta[1] + '.') }
    const b = f.querySelector('.b.p'); b.disabled = true;
    try {
      const o = leer(f, campos, r), ca = campos.find(c => c[2] === 'adj');
      if (ca) {
        const ok = new Set([...f.querySelectorAll('[name=adj-ok]:checked')].map(i => i.value)); o.adj = (r.adj || []).filter(a => ok.has(a.sha));
        const fs = [...f.elements[ca[0]].files]; for (let i = 0; i < fs.length; i++) { b.textContent = `Subiendo ${i + 1} de ${fs.length}…`; o.adj.push(await S.subirAdjunto(fs[i])) }
        f.elements[ca[0]].value = '';
      }
      const g = { ...(r.id ? { id: r.id } : r), ...o }; const m = antes?.(g, r); if (m) throw new Error(m);
      const n = guardar(col, g); cerrar(); listo?.(n); pintar();
    } catch (x) { b.disabled = false; b.textContent = 'Guardar'; err(x.message) }
  };
  const d = $('#del'); if (d) d.onclick = () => typeof borrar === 'function' ? borrar(r) : confirmar('¿Eliminar?', 'Se borra de todos tus dispositivos.', 'Eliminar', () => S.borrar(col, r.id));
}

const F = {
  cliente: (r = {}) => formulario({
    titulo: r.id ? 'Editar cliente' : 'Nuevo cliente', col: 'clientes', r: { estado: 'Consulta', ...r },
    campos: [['nombre', 'Nombre', 'txt', { req: 1, w: 1 }], ['tel', 'Teléfono / WhatsApp'], ['mail', 'Mail'], ['direccion', 'Dirección'], ['localidad', 'Localidad', 'txt', { lista: LOCS }], ['estado', 'Estado', 'sel', E_CLI], ['origen', 'Cómo llegó', 'txt', { lista: ['Instagram', 'Recomendación', 'Web', 'Local', 'LinkedIn'] }], ['cuit', 'CUIT / DNI para facturar'], ['notas', 'Notas', 'area']],
    listo: n => { if (!r.id) location.hash = '#/cliente/' + n.id },
    borrar: q => deCli('trabajos', q.id).length || deCli('presupuestos', q.id).length || deCli('comprobantes', q.id).length ? confirmar('No se puede eliminar', 'Este cliente tiene trabajos, presupuestos o comprobantes. Si ya no lo atendés, pasalo a "Perdido" o "Terminado".', 'Entendido', () => { }) : confirmar('¿Eliminar a ' + q.nombre + '?', 'También se borran sus seguimientos y tareas.', 'Eliminar', () => { for (const c of ['seguimientos', 'tareas']) deCli(c, q.id).forEach(x => S.borrar(c, x.id)); S.borrar('clientes', q.id); location.hash = '#/clientes' })
  }),
  seguimiento: (r = {}) => formulario({
    titulo: r.id ? 'Editar seguimiento' : 'Nuevo seguimiento', col: 'seguimientos', r: { fecha: hoy(), tipo: 'WhatsApp', ...r },
    campos: [['clienteId', 'Cliente', 'cli', { req: 1 }], ['trabajoId', 'Trabajo', 'tra'], ['fecha', 'Fecha', 'date', { req: 1 }], ['tipo', 'Tipo', 'sel', T_SEG], ['texto', 'Qué pasó', 'area'], ['proximo', 'Próximo contacto', 'date'], ['proxTxt', 'Qué hay que hacer'], ['adj', 'Fotos o PDF', 'adj'], ['visible', 'Mostrarlo en la página del cliente', 'ck']],
    antes: g => { const t = uno('trabajos', g.trabajoId); if (t && t.clienteId !== g.clienteId) return 'Ese trabajo es de otro cliente.'; if (g.visible && !g.trabajoId) return 'Para mostrarlo al cliente, elegí el trabajo.'; if (r.proximo !== g.proximo) g.hecho = false }
  }),
  trabajo: (r = {}) => formulario({
    titulo: r.id ? 'Editar trabajo' : 'Nuevo trabajo', col: 'trabajos', r: { estado: 'Por empezar', tipo: 'Proyecto', ...r, interv: r.codigo?.int || '' }, nota: r.id ? '' : 'Si elegís "Obra nueva", se cargan solos los trámites en orden.',
    campos: [['nombre', 'Nombre', 'txt', { req: 1, w: 1 }], ['clienteId', 'Cliente', 'cli', { req: 1 }], ['tipo', 'Tipo', 'sel', T_TRA], ['estado', 'Estado', 'sel', E_TRA], ['interv', 'Intervención', 'sel', [['', 'Sin definir'], ...INTERV]], ['direccion', 'Dirección de la obra'], ['inicio', 'Inicio', 'date'], ['fin', 'Entrega prevista', 'date'], ['notas', 'Notas internas', 'area']],
    antes: g => { const it = g.interv; delete g.interv; if (it && it !== r.codigo?.int) g.codigo = { ...r.codigo, int: it }; const c = uno('clientes', g.clienteId); if (!r.id && c && ['Consulta', 'Presupuestado'].includes(c.estado)) guardar('clientes', { id: c.id, estado: 'Activo' }) },
    listo: n => { if (n.codigo?.int === 'nueva' && r.codigo?.int !== 'nueva' && !tramites(n.id).length) { const k = cargarTramites(n.id); toast(k + ' trámites de obra nueva cargados. Están en Tareas y en Cronograma.') } if (!r.id) location.hash = '#/trabajo/' + n.id },
    borrar: q => confirmar('¿Eliminar "' + q.nombre + '"?', 'Se borran sus tareas. Los presupuestos y comprobantes quedan en el cliente. Si está compartido, primero dejá de compartirlo.', 'Eliminar', () => { if (q.portal?.pub) throw new Error('Está compartido con el cliente: dejá de compartirlo primero.'); lista('tareas').filter(x => x.trabajoId === q.id).forEach(x => S.borrar('tareas', x.id)); ['presupuestos', 'comprobantes', 'seguimientos'].forEach(c => lista(c).filter(x => x.trabajoId === q.id).forEach(x => guardar(c, { id: x.id, trabajoId: '', clienteId: x.clienteId || q.clienteId }))); S.borrar('trabajos', q.id); location.hash = '#/trabajos' })
  }),
  tarea: (r = {}) => {
    const P = r.trabajoId && r.id ? cronoDe(r.trabajoId) : null;
    formulario({
      titulo: r.id ? 'Editar actividad' : 'Nueva tarea', col: 'tareas', r: { estado: 'Pendiente', prioridad: 'Normal', ...r },
      campos: [['titulo', 'Tarea o actividad', 'txt', { req: 1, w: 1 }], ['trabajoId', 'Trabajo', 'tra'], ['clienteId', 'Cliente (si no hay trabajo)', 'cli'], ['estado', 'Estado', 'sel', E_TAR], ['prioridad', 'Prioridad', 'sel', ['Alta', 'Normal', 'Baja']], ['dias', 'Duración estimada (días hábiles)', 'num'], ['ini', 'No empezar antes del', 'date'], ['vence', 'Vencimiento', 'date'], ['quien', 'Quién la hace', 'txt', { lista: ['Estudio', 'Comitente', 'Municipio', 'Cooperativa', 'Colegio de Arquitectos', 'Agrimensor', 'Contratista'] }], ['grupo', 'Fase', 'txt', { lista: FASES }], ...(r.estado === 'Hecha' ? [['hecha', 'Terminada el', 'date']] : []), ['notas', 'Notas', 'area']],
      nota: P?.de(r.id) ? `En el cronograma: del ${fecha(P.de(r.id).ini)} al ${fecha(P.de(r.id).fin)}.` : '',
      antes: g => { if (g.dias != null && (g.dias < 1 || g.dias > 2000)) return 'La duración va de 1 a 2.000 días.'; Object.assign(g, pasoA(r, g.estado, g.hecha)); if (r.id && g.trabajoId !== r.trabajoId) { g.tras = []; g.orden = undefined } }
    })
  },
  comprobante: (r = {}) => {
    const em = r.clase !== 'proveedor', remito = r.tipo === 'Remito';
    formulario({
      titulo: (r.id ? 'Editar ' : 'Cargar ') + (remito ? 'remito' : em ? 'comprobante emitido' : 'comprobante de proveedor'), col: 'comprobantes', r: { clase: 'emitida', tipo: 'Factura C', fecha: hoy(), moneda: 'ARS', ...r },
      nota: em && !remito ? 'Esto lleva el registro. La factura legal se emite en ARCA.' : '',
      campos: [['tipo', 'Tipo', 'sel', T_COM], ['numero', 'Número'], ...(em ? [] : [['proveedor', 'Proveedor', 'txt', { req: 1, lista: [...new Set(lista('comprobantes').map(c => c.proveedor).filter(Boolean))] }]]), ['fecha', 'Fecha', 'date', { req: 1 }], ...(em ? [['clienteId', 'Cliente', 'cli']] : []), ['trabajoId', 'Trabajo / obra', 'tra'], ['concepto', 'Concepto', 'txt', { w: 1 }], ['monto', remito ? 'Monto (opcional)' : 'Monto', 'num'], ['moneda', 'Moneda', 'sel', [['ARS', 'Pesos'], ['USD', 'Dólares']]], ['vence', 'Vencimiento', 'date'], ['fechaPago', em ? 'Fecha de cobro (vacío = pendiente)' : 'Fecha de pago (vacío = pendiente)', 'date'], ['adj', 'Foto o PDF', 'adj']],
      antes: g => { g.clase = em ? 'emitida' : 'proveedor'; if (g.tipo !== 'Remito' && !g.monto) return 'Falta el monto.'; if (em && !g.clienteId) g.clienteId = uno('trabajos', g.trabajoId)?.clienteId || '' }
    })
  }
};

/* ---------- cuentas ---------- */
const signo = c => c.tipo === 'Remito' ? 0 : (c.tipo === 'Nota de crédito' ? -1 : 1) * (Number(c.monto) || 0);
const pendientes = (cl, l = lista('comprobantes')) => l.filter(c => c.clase === cl && c.tipo !== 'Remito' && !c.fechaPago);
const cant = l => l.length + (l.length === 1 ? ' pendiente' : ' pendientes');
function ultimosMeses(n) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n + 1); return Array.from({ length: n }, () => { const k = iso(d).slice(0, 7); d.setMonth(d.getMonth() + 1); return k }) }
const facturado12 = () => { const ms = new Set(ultimosMeses(12)); return sumar(lista('comprobantes').filter(c => c.clase === 'emitida' && /^(Factura|Nota)/.test(c.tipo) && ms.has(c.fecha.slice(0, 7))), signo) };
const avance = t => { const e = t.etapas || []; return e.length ? Math.round(100 * e.reduce((a, x) => a + (x.estado === 'Terminada' ? 1 : x.estado === 'En curso' ? .5 : 0), 0) / e.length) : null };

/* ---------- cronograma y trámites ---------- */
const FASES = ['Documentación', 'Planos', 'Permiso', 'Inicio de obra', 'Obra', 'Final de obra'];
const tareasDe = id => lista('tareas').filter(t => t.trabajoId === id), tramites = id => tareasDe(id).filter(t => t.tram);
const memoP = new Map(); // se vacía en cada dibujo
function cronoDe(id) { if (!memoP.has(id)) { const t = uno('trabajos', id); memoP.set(id, planificar(tareasDe(id), t?.inicio || t?.cron)) } return memoP.get(id) }
// Fechas reales al cambiar de estado
const pasoA = (t, estado, hecha) => estado === 'Hecha' ? { estado, hecha: hecha || t.hecha || hoy() } : { estado, hecha: '', iniR: estado === 'En curso' ? t.iniR || hoy() : '' };
const setEstado = (id, e) => guardar('tareas', { id, ...pasoA(uno('tareas', id), e) });
const finDe = t => t.vence || (t.trabajoId && t.dias && t.estado !== 'Hecha' ? cronoDe(t.trabajoId).de(t.id)?.fin : '') || '';
const lista4 = t => !t.trabajoId || !t.tras?.length || cronoDe(t.trabajoId).de(t.id)?.lista; // ¿ya se puede empezar?
function cargarTramites(id) {
  const t = uno('trabajos', id), d = codDe(t), prev = tramites(id), ya = new Set(prev.map(x => x.tram)), ids = Object.fromEntries(prev.map(x => [x.tram, x.id])), l = tramitesDe(d.int, d.loc); let k = 0;
  l.forEach(f => { ids[f.k] ||= uid() });
  l.forEach((f, i) => { if (ya.has(f.k)) return; guardar('tareas', { id: ids[f.k], titulo: f.titulo, grupo: f.grupo, quien: f.quien, dias: f.dias, tras: f.tras.map(p => ids[p]), notas: f.notas, tram: f.k, orden: (i + 1) * 10, trabajoId: id, clienteId: '', estado: 'Pendiente', prioridad: 'Normal', vence: '', ini: '' }); k++ });
  if (!t.inicio && !t.cron) guardar('trabajos', { id, cron: hoy() }); memoP.clear(); return k;
}
function cajaTramites(t) {
  const l = ordenar(tramites(t.id)), d = codDe(t), def = t.codigo?.int, h = l.filter(x => x.estado === 'Hecha').length, sig = l.filter(x => x.estado !== 'Hecha' && lista4(x)).slice(0, 5);
  if (!l.length) return html`<section class="c"><header><h2>Trámites y permisos</h2></header><p>Carga en orden la encomienda, las planillas, la cooperativa, los planos y el permiso, con tiempos estimados.</p><div class="adj">${(def ? INTERV.filter(i => i[0] === def) : INTERV).map(i => html`<button class="b" data-a="tramites" data-id="${t.id}" data-int="${i[0]}">Cargar: ${i[1].toLowerCase()}</button>`)}</div></section>`;
  const P = cronoDe(t.id);
  return html`<section class="c"><header><h2>Trámites y permisos</h2><a class="b" href="#/cronograma/${t.id}">Ver cronograma</a></header><div class="bar" role="img" aria-label="${h} de ${l.length} hechos"><i style="width:${100 * h / l.length}%"></i></div><p style="margin:8px 0 4px"><small>${h} de ${l.length} hechos · todo el trabajo termina el ${fecha(P.fin)} según lo estimado</small></p>${sig.length ? html`<h3 style="margin-top:10px">Lo que sigue</h3>${sig.map(itTarea)}` : html`<p class="vacio">No queda nada pendiente.</p>`}
  <p style="margin:10px 0 0"><small>${d.loc === 'trelew' ? html`La documentación municipal sale del <a href="${FUENTE.url}" target="_blank" rel="noopener">${FUENTE.t}</a>.` : 'Lista general: confirmá los requisitos en Obras Particulares de esa localidad.'} Los días son estimaciones: cambialos en el cronograma.</small></p></section>`;
}

/* ---------- piezas ---------- */
const adjs = r => r.adj?.length ? html`<div class="adj">${r.adj.map(a => html`<button data-a="adj" data-sha="${a.sha}" data-p="${a.p}" data-n="${a.n}" data-t="${a.tipo}">${a.n}</button>`)}</div>` : '';
const venc = f => !f ? '' : f < hoy() ? et('Venció ' + fecha(f), 'mal') : f === hoy() ? et('Hoy', 'av') : html`<small>${fecha(f)}</small>`;
const itTarea = t => html`<div class="it"><input type="checkbox" data-c="hecha" data-id="${t.id}" aria-label="Marcar hecha" ${t.estado === 'Hecha' ? html`checked` : ''}><div><button class="t l" style="color:inherit;text-decoration:none;padding:0" data-a="e-tarea" data-id="${t.id}"><b>${t.titulo}</b></button><small>${[quien(t), t.quien, t.prioridad === 'Alta' && 'Prioridad alta'].filter(Boolean).join(' · ')}</small></div><div class="der">${t.estado === 'Hecha' ? '' : venc(finDe(t))}</div></div>`;
const itSeg = (s, con = true) => html`<div class="it" style="align-items:flex-start"><div><b>${s.tipo}</b> <small style="display:inline">${fecha(s.fecha)}${con && quien(s) ? ' · ' + quien(s) : ''}</small>${s.visible ? html` ${et('Lo ve el cliente', '')}` : ''}<div class="tx">${s.texto}</div>${adjs(s)}${s.proximo ? html`<label class="ck" style="font-size:14px"><input type="checkbox" data-c="segHecho" data-id="${s.id}" ${s.hecho ? html`checked` : ''}>Próximo contacto ${fecha(s.proximo)}${s.proxTxt ? ': ' + s.proxTxt : ''}</label>` : ''}</div><button class="l" data-a="e-seguimiento" data-id="${s.id}">Editar</button></div>`;
const itPre = p => html`<a class="it" href="#/presupuesto/${p.id}"><div><b>${p.numero} · ${p.titulo || 'Sin título'}</b><small>${[quien(p), fecha(p.fecha)].filter(Boolean).join(' · ')}</small></div><div class="der">${totalPres(p)}<br>${et(p.estado)}</div></a>`;
const itCom = c => html`<div class="it" style="align-items:flex-start"><div><button class="l" style="color:inherit;text-decoration:none;padding:0;min-height:0" data-a="e-comprobante" data-id="${c.id}"><b>${c.tipo} ${c.numero}${c.clase === 'proveedor' ? ' · ' + c.proveedor : ''}</b></button><small>${[fecha(c.fecha), quien(c), c.concepto].filter(Boolean).join(' · ')}</small>${adjs(c)}</div><div class="der">${c.monto ? plata(c.tipo === 'Nota de crédito' ? -c.monto : c.monto, c.moneda) : ''}<br>${c.tipo === 'Remito' ? et('Remito', '') : c.fechaPago ? et((c.clase === 'emitida' ? 'Cobrada ' : 'Pagada ') + fecha(c.fechaPago), 'ok') : html`<button class="l" data-a="pagada" data-id="${c.id}">${c.clase === 'emitida' ? 'Marcar cobrada' : 'Marcar pagada'}</button>`}</div></div>`;
const itTra = t => { const a = avance(t); return html`<a class="it" href="#/trabajo/${t.id}"><div><b>${t.nombre}</b><small>${[nomCli(t.clienteId), t.tipo, t.fin && 'entrega ' + fecha(t.fin)].filter(Boolean).join(' · ')}</small>${a != null ? html`<div class="bar" style="margin-top:7px" role="img" aria-label="Avance ${a} %"><i style="width:${a}%"></i></div>` : ''}</div><div class="der">${et(t.estado)}${a != null ? html`<br><small>${a} %</small>` : ''}</div></a>` };
const caja = (t, b, l, vacio) => html`<section class="c"><header><h2>${t}</h2>${b || ''}</header>${l.length ? l : html`<p class="vacio">${vacio}</p>`}</section>`;
const kpi = (t, v, s, h) => html`<a class="kpi" href="${h}"><span>${t}</span><b>${v}</b><small>${s}</small></a>`;
const mas = (a, t, d = {}) => html`<button class="b" data-a="${a}" ${Object.entries(d).map(([k, v]) => html` data-${k}="${v}"`)}>+ ${t}</button>`;
const cab = (t, b) => html`<div class="cab"><h1>${t}</h1><div class="acc">${b || ''}</div></div>`;

/* ---------- vistas ---------- */
const filtros = {}; let monG = 'ARS';
const V = {
  tablero() {
    const cs = lista('comprobantes'), cob = pendientes('emitida'), pag = pendientes('proveedor'), env = lista('presupuestos').filter(p => p.estado === 'Enviado'), sem = sumaDias(hoy(), 7);
    const tar = lista('tareas').filter(t => t.estado !== 'Hecha' && finDe(t) && finDe(t) <= sem && lista4(t)).sort((a, b) => finDe(a).localeCompare(finDe(b))), seg = lista('seguimientos').filter(s => s.proximo && !s.hecho && s.proximo <= sem).sort((a, b) => a.proximo.localeCompare(b.proximo));
    const ms = ultimosMeses(12), pago = (cl, m) => cs.filter(c => c.clase === cl && c.fechaPago?.startsWith(m) && (c.moneda || 'ARS') === monG).reduce((a, c) => a + signo(c), 0);
    const ser = [{ n: 'Cobrado', c: 'var(--s1)', v: ms.map(m => Math.max(0, pago('emitida', m))) }, { n: 'Pagado', c: 'var(--s2)', v: ms.map(m => Math.max(0, pago('proveedor', m))) }], hay = ser.some(s => s.v.some(Boolean)), et2 = ms.map(m => MES[m.slice(5) - 1]);
    const corto = v => v >= 1e6 ? n0(v / 1e6, v % 1e6 ? 1 : 0) + ' M' : v >= 1e4 ? n0(v / 1e3) + ' mil' : n0(v), venC = cob.filter(c => c.vence && c.vence < hoy()).length;
    const tot = t => totales(sumar(t, signo)), cur = lista('trabajos').filter(t => t.estado === 'En curso');
    if (!lista('clientes').length) return html`${cab('Tablero')}<section class="c"><h2>Empecemos</h2><p style="margin-top:8px">Cargá tu primer cliente. Después le agregás seguimientos, presupuestos, trabajos y comprobantes, y este tablero se arma solo.</p><p>Si tenés un archivo con datos iniciales, importalo desde <a href="#/ajustes">Ajustes</a>.</p><button class="b p" data-a="n-cliente">+ Nuevo cliente</button></section>`;
    return html`${cab('Tablero', html`${mas('n-seguimiento', 'Seguimiento')}${mas('n-tarea', 'Tarea')}${mas('n-presupuesto', 'Presupuesto')}`)}
    <div class="kpis">${kpi('Por cobrar', tot(cob), venC ? venC + (venC > 1 ? ' vencidas' : ' vencida') : cant(cob), '#/comprobantes')}${kpi('Por pagar', tot(pag), cant(pag), '#/comprobantes')}${kpi('Presupuestos enviados', env.length, totales(sumar(env.flatMap(p => p.items || []))), '#/presupuestos')}${kpi('Facturado en 12 meses', totales(facturado12()), 'para seguir tu categoría de monotributo', '#/comprobantes')}</div>
    <div class="g2">${caja('Tareas de la semana', html`<a href="#/tareas">Ver todas</a>`, tar.map(itTarea), 'Nada vence en los próximos 7 días.')}${caja('Contactos pendientes', html`<a href="#/seguimientos">Ver todos</a>`, seg.map(s => html`<div class="it"><input type="checkbox" data-c="segHecho" data-id="${s.id}" aria-label="Marcar hecho"><div><a href="#/cliente/${s.clienteId}" style="text-decoration:none"><b>${nomCli(s.clienteId)}</b></a><small>${s.proxTxt || 'Retomar contacto'}</small></div><div class="der">${venc(s.proximo)}</div></div>`), 'No hay contactos agendados para esta semana.')}</div>
    <section class="c"><header><h2>Cobros y pagos por mes</h2><select data-c="moneda" aria-label="Moneda" style="width:auto"><option value="ARS">Pesos</option><option value="USD" ${monG === 'USD' ? html`selected` : ''}>Dólares</option></select></header>
    ${hay ? html`${leyenda(ser)}<div class="scroll ancho">${barras({ cats: et2, series: ser, fmt: corto, ancho: 900, alto: 240, desc: 'Cobros y pagos de los últimos doce meses' })}</div><details style="margin-top:8px"><summary>Ver como tabla</summary><div class="scroll"><table class="tb"><thead><tr><th>Mes</th><th class="n">Cobrado</th><th class="n">Pagado</th><th class="n">Diferencia</th></tr></thead><tbody>${ms.map((m, i) => html`<tr><td>${et2[i]} ${m.slice(0, 4)}</td>${[ser[0].v[i], ser[1].v[i], ser[0].v[i] - ser[1].v[i]].map(v => html`<td class="n">${plata(v, monG)}</td>`)}</tr>`)}</tbody></table></div></details>` : html`<p class="vacio">Aparece cuando cargues comprobantes cobrados o pagados en ${monG === 'USD' ? 'dólares' : 'pesos'}.</p>`}</section>
    <div class="g2">${caja('Trabajos en curso', html`<a href="#/trabajos">Ver todos</a>`, cur.map(itTra), 'No hay trabajos en curso.')}
    <section class="c"><header><h2>Clientes por estado</h2></header>${E_CLI.map(e => { const n = lista('clientes').filter(c => c.estado === e).length; return html`<a class="it" href="#/clientes" data-a="filtraCli" data-e="${e}"><div><b>${e}</b></div><div class="der">${n}</div></a>` })}</section></div>`;
  },
  clientes() {
    const f = filtros.cli ||= { q: '', e: '' }, l = lista('clientes').filter(c => (!f.e || c.estado === f.e) && (!f.q || [c.nombre, c.localidad, c.tel, c.notas].join(' ').toLowerCase().includes(f.q.toLowerCase()))).sort((a, b) => a.nombre.localeCompare(b.nombre));
    return html`${cab('Clientes', html`<button class="b p" data-a="n-cliente">+ Nuevo cliente</button>`)}<div class="fil"><input type="search" data-f="cli.q" value="${f.q}" placeholder="Buscar por nombre, localidad o teléfono" aria-label="Buscar cliente"><select data-f="cli.e" aria-label="Estado"><option value="">Todos los estados</option>${E_CLI.map(e => html`<option ${f.e === e ? html`selected` : ''}>${e}</option>`)}</select></div>
    <section class="c">${l.map(c => { const u = deCli('seguimientos', c.id).sort(porFecha())[0]; return html`<a class="it" href="#/cliente/${c.id}"><div><b>${c.nombre}</b><small>${[c.localidad, u && 'último contacto ' + fecha(u.fecha)].filter(Boolean).join(' · ')}</small></div><div class="der">${et(c.estado)}</div></a>` })}${l.length ? '' : html`<p class="vacio">${f.q || f.e ? 'Ningún cliente coincide.' : 'Todavía no cargaste clientes.'}</p>`}</section>`;
  },
  cliente(id, tab = 'seguimiento') {
    const c = uno('clientes', id); if (!c) return V.nada();
    const w = String(c.tel || '').replace(/\D/g, ''), wa = w.length === 10 ? '549' + w : w, T = [['seguimiento', 'Seguimiento'], ['trabajos', 'Trabajos'], ['presupuestos', 'Presupuestos'], ['comprobantes', 'Comprobantes'], ['clima', 'Análisis climático']], d = { cli: id };
    const cuerpo = { seguimiento: () => html`<div class="g2">${caja('Seguimiento', mas('n-seguimiento', 'Seguimiento', d), deCli('seguimientos', id).sort(porFecha()).map(s => itSeg(s)), 'Anotá acá llamadas, mensajes, reuniones y visitas.')}<div>${caja('Tareas', mas('n-tarea', 'Tarea', d), deCli('tareas', id).sort((a, b) => (a.estado === 'Hecha') - (b.estado === 'Hecha') || String(a.vence || '9').localeCompare(b.vence || '9')).map(itTarea), 'Sin tareas.')}</div></div>`,
      trabajos: () => caja('Trabajos', mas('n-trabajo', 'Trabajo', d), deCli('trabajos', id).map(itTra), 'Todavía no hay trabajos.'),
      presupuestos: () => caja('Presupuestos', mas('n-presupuesto', 'Presupuesto', d), deCli('presupuestos', id).sort(porFecha()).map(itPre), 'Todavía no hay presupuestos.'),
      comprobantes: () => { const l = deCli('comprobantes', id).sort(porFecha()); return html`<div class="kpis">${kpi('Facturado', totales(sumar(l.filter(x => x.clase === 'emitida'), signo)), 'a este cliente', '#/comprobantes')}${kpi('Por cobrar', totales(sumar(pendientes('emitida', l), signo)), 'pendiente', '#/comprobantes')}${kpi('Gastos', totales(sumar(l.filter(x => x.clase === 'proveedor'), signo)), 'en sus obras', '#/comprobantes')}</div>${caja('Comprobantes', html`<div class="adj">${mas('n-emitida', 'Emitido', d)}</div>`, l.map(itCom), 'Sin comprobantes. Los gastos de obra se cargan desde el trabajo.')}` },
      clima: () => climaCliente(c) }[tab]?.() || '';
    return html`<p class="miga"><a href="#/clientes">Clientes</a></p>${cab(html`${c.nombre} ${et(c.estado)}`, html`${wa ? html`<a class="b" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="b" data-a="e-cliente" data-id="${id}">Editar</button>`)}
    <section class="c"><dl class="dl">${[['Teléfono', c.tel], ['Mail', c.mail], ['Dirección', [c.direccion, c.localidad].filter(Boolean).join(', ')], ['Cómo llegó', c.origen], ['CUIT / DNI', c.cuit]].filter(x => x[1]).map(x => html`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl>${c.notas ? html`<p class="tx" style="margin:10px 0 0">${c.notas}</p>` : ''}</section>
    <nav class="tabs">${T.map(t => html`<a href="#/cliente/${id}/${t[0]}" ${t[0] === tab ? html`aria-current="page"` : ''}>${t[1]}</a>`)}</nav>${cuerpo}`;
  },
  clima(id) {
    const c = uno('clientes', id); if (!c?.clima?.est) return V.nada();
    return html`<p class="miga"><a href="#/cliente/${id}/clima">${c.nombre}</a></p>${cab('Informe climático', html`<button class="b p" data-a="imprimir" data-t="Informe climático ${c.nombre}">Imprimir o guardar PDF</button>`)}<article class="doc clim">${membrete(html`<b>Análisis climático</b><span>${fecha(hoy())}</span>`)}<h2>${c.nombre}</h2><p class="para">${[c.direccion, c.localidad].filter(Boolean).join(', ')}</p>${vistaClima(c.clima)}${pie()}</article>`;
  },
  seguimientos() {
    const f = filtros.seg ||= { q: '', p: '' }, l = lista('seguimientos').filter(s => (!f.p || (s.proximo && !s.hecho)) && (!f.q || [quien(s), s.texto, s.tipo].join(' ').toLowerCase().includes(f.q.toLowerCase()))).sort(f.p ? (a, b) => a.proximo.localeCompare(b.proximo) : porFecha());
    return html`${cab('Seguimientos', html`<button class="b p" data-a="n-seguimiento">+ Nuevo seguimiento</button>`)}<div class="fil"><input type="search" data-f="seg.q" value="${f.q}" placeholder="Buscar" aria-label="Buscar seguimiento"><select data-f="seg.p" aria-label="Mostrar"><option value="">Todos</option><option value="1" ${f.p ? html`selected` : ''}>Con contacto pendiente</option></select></div><section class="c">${l.length ? l.slice(0, 200).map(s => itSeg(s)) : html`<p class="vacio">No hay seguimientos para mostrar.</p>`}</section>`;
  },
  trabajos() {
    return html`${cab('Trabajos', html`<button class="b p" data-a="n-trabajo">+ Nuevo trabajo</button>`)}${kanban('trabajos', E_TRA, lista('trabajos').sort((a, b) => String(a.fin || '9').localeCompare(b.fin || '9')), t => { const a = avance(t); return html`<a class="t" href="#/trabajo/${t.id}">${t.nombre}</a><small>${[nomCli(t.clienteId), t.tipo].filter(Boolean).join(' · ')}</small>${t.fin && t.estado !== 'Terminado' ? html`<small>Entrega ${fecha(t.fin)}</small>` : ''}${a != null ? html`<div class="bar" style="margin-top:8px"><i style="width:${a}%"></i></div>` : ''}` })}`;
  },
  tareas() {
    const f = filtros.tar ||= { t: '' }, l = lista('tareas').filter(t => !f.t || t.trabajoId === f.t).sort((a, b) => String(finDe(a) || '9').localeCompare(finDe(b) || '9')), esp = f.t ? [] : l.filter(t => t.estado === 'Pendiente' && !lista4(t)), ve = l.filter(t => !esp.includes(t));
    return html`${cab('Tareas', html`<button class="b p" data-a="n-tarea" data-tra="${f.t}">+ Nueva tarea</button>`)}<div class="fil"><select data-f="tar.t" aria-label="Trabajo"><option value="">Todos los trabajos</option>${lista('trabajos').map(t => html`<option value="${t.id}" ${f.t === t.id ? html`selected` : ''}>${t.nombre}</option>`)}</select></div>
    ${esp.length ? html`<p><small>${esp.length} ${esp.length === 1 ? 'actividad espera' : 'actividades esperan'} a que termine otra anterior. Elegí un trabajo para verlas, o abrí el <a href="#/cronograma">Cronograma</a>.</small></p>` : ''}${kanban('tareas', E_TAR, ve.filter(t => t.estado !== 'Hecha').concat(l.filter(t => t.estado === 'Hecha').sort((a, b) => b.upd - a.upd).slice(0, 25)), t => html`<button class="t" data-a="e-tarea" data-id="${t.id}">${t.titulo}</button><small>${quien(t)}</small>${t.estado !== 'Hecha' && (finDe(t) || t.prioridad === 'Alta') ? html`<div style="margin-top:4px">${venc(finDe(t))} ${t.prioridad === 'Alta' ? et('Alta', 'mal') : ''}</div>` : ''}`)}`;
  },
  trabajo(id) {
    const t = uno('trabajos', id); if (!t) return V.nada();
    const cs = lista('comprobantes').filter(c => c.trabajoId === id).sort(porFecha()), ps = lista('presupuestos').filter(p => p.trabajoId === id).sort(porFecha()), em = cs.filter(c => c.clase === 'emitida'), ga = cs.filter(c => c.clase === 'proveedor'), a = avance(t), d = { tra: id, cli: t.clienteId };
    return html`<p class="miga"><a href="#/trabajos">Trabajos</a> · <a href="#/cliente/${t.clienteId}">${nomCli(t.clienteId)}</a></p>${cab(html`${t.nombre} ${et(t.estado)}`, html`<a class="b" href="#/cronograma/${id}">Cronograma</a><button class="b" data-a="compartir" data-id="${id}">Página del cliente</button><button class="b" data-a="e-trabajo" data-id="${id}">Editar</button>`)}
    <div class="kpis">${kpi('Aprobado', totales(sumar(ps.filter(p => p.estado === 'Aprobado').flatMap(p => p.items || []))), 'en presupuestos', '#/trabajo/' + id)}${kpi('Facturado', totales(sumar(em, signo)), 'por cobrar: ' + totales(sumar(pendientes('emitida', em), signo)), '#/trabajo/' + id)}${kpi('Gastos', totales(sumar(ga, signo)), 'por pagar: ' + totales(sumar(pendientes('proveedor', ga), signo)), '#/trabajo/' + id)}${a != null ? kpi('Avance', a + ' %', (t.etapas || []).filter(e => e.estado === 'Terminada').length + ' de ' + t.etapas.length + ' etapas', '#/trabajo/' + id) : ''}</div>
    ${t.direccion || t.inicio || t.fin || t.notas ? html`<section class="c"><dl class="dl">${[['Tipo', t.tipo], ['Dirección', t.direccion], ['Inicio', fecha(t.inicio)], ['Entrega prevista', fecha(t.fin)]].filter(x => x[1]).map(x => html`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl>${t.notas ? html`<p class="tx" style="margin:10px 0 0">${t.notas}</p>` : ''}</section>` : ''}
    ${cajaTramites(t)}${codigoCaja(t)}
    <div class="g2"><section class="c"><header><h2>Etapas</h2><button class="b" data-a="etapaMas" data-id="${id}">+ Etapa</button></header>${(t.etapas || []).map((e, i) => html`<div class="etp"><input data-c="etapaN" data-id="${id}" data-i="${i}" value="${e.n}" aria-label="Nombre de la etapa"><select data-c="etapaE" data-id="${id}" data-i="${i}" aria-label="Estado de la etapa">${E_ETA.map(x => html`<option ${e.estado === x ? html`selected` : ''}>${x}</option>`)}</select><button class="l rojo" data-a="etapaDel" data-id="${id}" data-i="${i}">Quitar</button></div>`)}${t.etapas?.length ? '' : html`<p class="vacio">Dividí el trabajo en etapas para medir el avance.</p>`}</section>
    ${caja('Tareas', mas('n-tarea', 'Tarea', d), tareasDe(id).filter(x => !x.tram).sort((x, y) => (x.estado === 'Hecha') - (y.estado === 'Hecha') || String(x.vence || '9').localeCompare(y.vence || '9')).map(itTarea), 'Sin tareas.')}</div>
    ${caja('Seguimiento de obra', mas('n-seguimiento', 'Seguimiento', d), lista('seguimientos').filter(s => s.trabajoId === id).sort(porFecha()).map(s => itSeg(s, false)), 'Registrá visitas y avances, con fotos.')}
    ${caja('Presupuestos', mas('n-presupuesto', 'Presupuesto', d), ps.map(itPre), 'Sin presupuestos.')}
    ${caja('Facturas, remitos y gastos', html`<div class="adj">${mas('n-emitida', 'Emitido', d)}${mas('n-proveedor', 'Proveedor', d)}${mas('n-remito', 'Remito', d)}</div>`, cs.map(itCom), 'Sin comprobantes.')}`;
  },
  codigo(id, ver) {
    const t = uno('trabajos', id); if (!t) return V.nada(); const d = codDe(t), c = uno('clientes', t.clienteId);
    if (ver) return html`<p class="miga"><a href="#/codigo/${id}">Código urbano</a></p>${cab('Informe de código', html`<button class="b p" data-a="imprimir" data-t="Código urbano ${t.nombre}">Imprimir o guardar PDF</button>`)}<article class="doc clim">${membrete(html`<b>Código urbano</b><span>${fecha(hoy())}</span>`)}<h2>${t.nombre}</h2><p class="para">${[c?.nombre, t.direccion].filter(Boolean).join(' · ')}</p>${vistaCodigo({ ...d, obs: '' })}${pie()}</article>`;
    return html`<p class="miga"><a href="#/trabajos">Trabajos</a> · <a href="#/trabajo/${id}">${t.nombre}</a></p>${cab('Código urbano', html`<a class="b" href="#/codigo/${id}/ver">Informe para imprimir</a>`)}${codForm(id, d)}<section class="c" id="codV">${vistaCodigo(d)}</section>`;
  },
  cronograma(id, ver) {
    const ts = lista('trabajos'), z = filtros.cro ||= { z: 'sem' }, esc = !id && !z.tocado ? 'mes' : z.z, px = { dia: 24, sem: 9, mes: 3.2 }[z.z];
    const sel = html`<select data-c="croT" aria-label="Trabajo"><option value="">Todos los trabajos</option>${ts.map(t => html`<option value="${t.id}" ${t.id === id ? html`selected` : ''}>${t.nombre}</option>`)}</select>`, zo = html`<select data-f="cro.z" aria-label="Escala">${[['dia', 'Días'], ['sem', 'Semanas'], ['mes', 'Meses']].map(o => html`<option value="${o[0]}" ${esc === o[0] ? html`selected` : ''}>${o[1]}</option>`)}</select>`;
    if (!id) {
      const con = ts.filter(t => t.estado !== 'Terminado' && tareasDe(t.id).length).map(t => ({ t, P: cronoDe(t.id) })).sort((a, b) => a.P.ini.localeCompare(b.P.ini));
      const filas = con.map(({ t, P }, i) => ({ t: { id: t.id, titulo: t.nombre, grupo: 'Trabajos', quien: nomCli(t.clienteId), estado: P.filas.every(r => r.t.estado === 'Hecha') ? 'Hecha' : P.filas.some(r => r.t.estado !== 'Pendiente') ? 'En curso' : 'Pendiente' }, n: i + 1, ini: P.ini, fin: P.fin, dias: entre(P.ini, P.fin), h: P.filas.filter(r => r.t.estado === 'Hecha').length, tot: P.filas.length }));
      const G = filas.length && { filas, de: () => null, ini: filas.map(q => q.ini).sort()[0], fin: filas.map(q => q.fin).sort().at(-1) };
      return html`${cab('Cronograma')}<div class="fil">${sel}${zo}</div>${G ? html`<section class="c gc">${gantt(G, { px: z.tocado ? px : 3.2, editar: false, link: '#/cronograma/' })}</section><section class="c">${filas.map(q => html`<a class="it" href="#/cronograma/${q.t.id}"><div><b>${q.t.titulo}</b><small>${q.h} de ${q.tot} actividades hechas</small></div><div class="der">${fecha(q.ini)} al ${fecha(q.fin)}</div></a>`)}</section>` : html`<section class="c"><p class="vacio">Todavía no hay actividades. Elegí un trabajo y cargá sus trámites o tareas.</p></section>`}`;
    }
    const t = uno('trabajos', id); if (!t) return V.nada(); const P = cronoDe(id), F = P.filas, h = F.filter(r => r.t.estado === 'Hecha').length, at = F.filter(r => r.atr).length;
    if (ver) return html`<p class="miga"><a href="#/cronograma/${id}">Cronograma</a></p>${cab('Cronograma para imprimir', html`<button class="b p" data-a="imprimir" data-t="Cronograma ${t.nombre}">Imprimir o guardar PDF</button>`)}<div class="scroll"><article class="doc apais">${membrete(html`<b>Cronograma</b><span>${fecha(hoy())}</span>`)}<h2>${t.nombre}</h2><p class="para">${[nomCli(t.clienteId), t.direccion].filter(Boolean).join(' · ')} · ${fecha(P.ini)} al ${fecha(P.fin)}</p>${gantt(P, { editar: false, ancho: 500 })}<p class="fuente" style="margin-top:12px">Días hábiles, de lunes a viernes, sin descontar feriados. Los tiempos son estimados.</p></article></div>`;
    return html`<p class="miga"><a href="#/trabajo/${id}">${t.nombre}</a></p>${cab('Cronograma', html`${mas('n-actividad', 'Actividad', { tra: id })}${F.length ? html`<a class="b" href="#/cronograma/${id}/ver">Imprimir</a>` : ''}`)}<div class="fil">${sel}${zo}<label class="croi">Inicio <input type="date" data-c="croI" data-id="${id}" value="${t.inicio || t.cron || hoy()}"></label></div>
    ${F.length ? html`<div class="kpis"><div class="kpi"><span>Termina</span><b>${fecha(P.fin)}</b><small>${entre(P.ini, P.fin)} días hábiles en total</small></div><div class="kpi"><span>Hechas</span><b>${h} de ${F.length}</b><small>actividades</small></div><div class="kpi"><span>Atrasadas</span><b>${at}</b><small>${at ? 'corren a las que siguen' : 'todo en fecha'}</small></div></div><section class="c gc">${gantt(P, { px })}<div class="ley" style="margin:12px 0 0;flex-wrap:wrap"><span><i style="background:var(--s1)"></i>Pendiente</span><span><i style="background:var(--ac)"></i>En curso</span><span><i style="background:var(--ok)"></i>Hecha</span><span><i style="background:var(--mal)"></i>Atrasada</span></div></section>
    <p><small>Los días son hábiles, de lunes a viernes, y no descuentan feriados. En "Después de" escribí los números de las actividades que tienen que terminar antes, separados por comas. Tocá un nombre para editarla o marcarla como hecha.</small></p>` : ''}${tramites(id).length ? html`<button class="l rojo" data-a="tramQuita" data-id="${id}">Quitar los trámites pendientes</button>` : cajaTramites(t)}`;
  },
  presupuestos() {
    const f = filtros.pre ||= { e: '' }, l = lista('presupuestos').filter(p => !f.e || p.estado === f.e).sort(porFecha()), t = lista('presupuestos').filter(p => ['Aprobado', 'Rechazado'].includes(p.estado)), ap = t.filter(p => p.estado === 'Aprobado').length;
    return html`${cab('Presupuestos', html`<button class="b p" data-a="n-presupuesto">+ Nuevo presupuesto</button>`)}<div class="fil"><select data-f="pre.e" aria-label="Estado"><option value="">Todos los estados</option>${E_PRE.map(e => html`<option ${f.e === e ? html`selected` : ''}>${e}</option>`)}</select>${t.length ? html`<small style="align-self:center">Aprobados: ${ap} de ${t.length} respondidos</small>` : ''}</div><section class="c">${l.length ? l.map(itPre) : html`<p class="vacio">No hay presupuestos para mostrar.</p>`}</section>`;
  },
  presupuesto(id, ver) {
    const p = uno('presupuestos', id); if (!p) return V.nada(); const cli = uno('clientes', p.clienteId), tra = uno('trabajos', p.trabajoId);
    if (ver) { const m = `Hola${cli ? ' ' + cli.nombre.split(' ')[0] : ''}, te paso el presupuesto ${p.numero}${p.titulo ? ' (' + p.titulo + ')' : ''}. Total: ${totalPres(p)}.`, w = String(cli?.tel || '').replace(/\D/g, '');
      return html`<p class="miga"><a href="#/presupuesto/${id}">Editar presupuesto</a></p>${cab(p.numero, html`<a class="b" target="_blank" rel="noopener" href="https://wa.me/${w.length === 10 ? '549' + w : w}?text=${encodeURIComponent(m)}">Avisar por WhatsApp</a><button class="b p" data-a="imprimir" data-t="Presupuesto ${p.numero} ${cli?.nombre || ''}">Imprimir o guardar PDF</button>`)}${docPresupuesto(p, cli, tra)}` }
    const packs = S.ajustes().packs || [], i = (k, l, t, x) => campo([k, l, t, x], p);
    return html`<p class="miga"><a href="#/presupuestos">Presupuestos</a></p>${cab(html`${p.numero} ${et(p.estado)}`, html`<button class="b" data-a="dupPre" data-id="${id}">Duplicar</button><a class="b p" href="#/presupuesto/${id}/ver">Ver y descargar</a>`)}
    <form id="pre" data-id="${id}"><section class="c"><div class="fg">${i('titulo', 'Título', 'txt', { w: 1 })}${i('clienteId', 'Cliente', 'cli')}${i('trabajoId', 'Trabajo (opcional)', 'tra')}${i('fecha', 'Fecha', 'date')}${i('validez', 'Válido por (días)', 'num')}${i('estado', 'Estado', 'sel', E_PRE)}</div>
    ${p.estado === 'Aprobado' && !p.trabajoId ? html`<p style="margin:14px 0 0"><button type="button" class="b" data-a="preTrabajo" data-id="${id}">Crear el trabajo con estas etapas</button></p>` : ''}</section>
    <section class="c"><header><h2>Honorarios</h2><div class="adj"><button type="button" class="b" data-a="renMas" data-t="etapa">+ Etapa</button><button type="button" class="b" data-a="renMas" data-t="item">+ Servicio</button>${packs.length ? html`<select data-c="pack" aria-label="Agregar pack" style="width:auto;min-height:40px"><option value="">+ Pack…</option>${packs.map((q, k) => html`<option value="${k}">${q.n} · ${plata(q.monto, q.moneda)}</option>`)}</select>` : ''}</div></header>
    ${(p.items || []).map((x, k) => html`<div class="ren" data-k="${k}"><input name="i-desc" value="${x.desc}" placeholder="${x.tipo === 'etapa' ? 'Nombre de la etapa' : 'Servicio'}" aria-label="Descripción"><input name="i-monto" inputmode="decimal" value="${x.monto == null ? '' : n0(x.monto, x.monto % 1 ? 2 : 0)}" placeholder="Monto" aria-label="Monto" style="text-align:right"><select name="i-mon" aria-label="Moneda"><option value="ARS">$</option><option ${x.moneda === 'USD' ? html`selected` : ''}>USD</option></select><textarea name="i-det" placeholder="Detalle (opcional)" aria-label="Detalle">${x.detalle}</textarea><div class="rb"><button type="button" class="l" data-a="renSube" data-i="${k}" ${k ? '' : html`hidden`}>Subir</button><button type="button" class="l rojo" data-a="renDel" data-i="${k}">Quitar</button></div></div>`)}
    ${p.items?.length ? '' : html`<p class="vacio">Agregá etapas, servicios o un pack. Cada renglón puede ir en pesos o en dólares.</p>`}<p style="margin:12px 0 0;text-align:right">Total <b id="tot" style="font-size:19px">${totalPres(p)}</b></p></section>
    <section class="c"><h2 style="margin-bottom:10px">Textos</h2><div class="fg">${i('intro', 'Presentación', 'area')}${i('incluye', 'Incluye (un renglón por ítem)', 'area')}${i('noIncluye', 'No incluye (un renglón por ítem)', 'area')}${i('pago', 'Forma de pago', 'area')}${i('notas', 'Aclaraciones', 'area')}</div></section></form>
    <button class="l rojo" data-a="delPre" data-id="${id}">Eliminar presupuesto</button>`;
  },
  comprobantes() {
    const f = filtros.com ||= { c: '', m: '', t: '' }, todos = lista('comprobantes'), l = filtrarCom(), meses = [...new Set(todos.map(c => c.fecha.slice(0, 7)))].sort().reverse();
    return html`${cab('Facturas y remitos', html`${mas('n-remito', 'Remito')}${mas('n-proveedor', 'De proveedor')}<button class="b p" data-a="n-emitida">+ Emitida</button>`)}
    <div class="fil"><select data-f="com.c" aria-label="Mostrar">${[['', 'Todos'], ['emitida', 'Emitidas'], ['proveedor', 'De proveedores'], ['remito', 'Remitos'], ['cobrar', 'Por cobrar'], ['pagar', 'Por pagar']].map(o => html`<option value="${o[0]}" ${f.c === o[0] ? html`selected` : ''}>${o[1]}</option>`)}</select><select data-f="com.m" aria-label="Mes"><option value="">Todos los meses</option>${meses.map(m => html`<option value="${m}" ${f.m === m ? html`selected` : ''}>${MES[m.slice(5) - 1]} ${m.slice(0, 4)}</option>`)}</select><select data-f="com.t" aria-label="Trabajo"><option value="">Todos los trabajos</option>${lista('trabajos').map(t => html`<option value="${t.id}" ${f.t === t.id ? html`selected` : ''}>${t.nombre}</option>`)}</select><button class="b" data-a="csv">Descargar planilla</button></div>
    <div class="kpis">${kpi('Emitido', totales(sumar(l.filter(c => c.clase === 'emitida'), signo)), 'en lo que estás viendo', '#/comprobantes')}${kpi('De proveedores', totales(sumar(l.filter(c => c.clase === 'proveedor'), signo)), 'en lo que estás viendo', '#/comprobantes')}</div><section class="c">${l.length ? l.map(itCom) : html`<p class="vacio">No hay comprobantes para mostrar.</p>`}</section>`;
  },
  ajustes() {
    const a = S.ajustes(), c = S.conexion();
    return html`${cab('Ajustes')}
    <section class="c"><header><h2>Packs con precio fijo</h2><button class="b" data-a="packMas">+ Pack</button></header>${(a.packs || []).map((p, i) => html`<button class="it l" style="text-decoration:none;color:inherit" data-a="packEd" data-i="${i}"><div><b>${p.n}</b></div><div class="der">${plata(p.monto, p.moneda)}</div></button>`)}${a.packs?.length ? '' : html`<p class="vacio">Los packs aparecen para elegir al armar un presupuesto.</p>`}</section>
    <section class="c"><h2>Textos de cada presupuesto nuevo</h2><p><small>Se copian al crear uno y ahí los podés cambiar.</small></p><form id="cfg"><div class="fg">${[['validez', 'Validez (días)', 'num'], ['intro', 'Presentación', 'area'], ['noIncluye', 'No incluye', 'area'], ['pago', 'Forma de pago', 'area'], ['notas', 'Aclaraciones', 'area']].map(x => campo(x, a))}</div><div class="pie"><button class="b p">Guardar textos</button></div></form></section>
    <section class="c"><h2>Datos</h2><p style="margin-top:8px">Se guardan en <b>${c.owner}/${c.repo}</b>, tu repositorio privado de GitHub. Cada cambio queda en el historial.</p><div class="adj"><button class="b" data-a="respaldo">Descargar respaldo</button><label class="b" style="color:inherit;font-size:16px">Importar archivo<input type="file" data-c="importar" accept=".json,application/json" hidden></label></div></section>
    <section class="c"><h2>Este dispositivo</h2><div class="adj" style="margin-top:10px"><button class="b" data-a="token">Cambiar clave de GitHub</button><button class="b" data-a="tema">Cambiar entre claro y oscuro</button><button class="b" data-a="bloquear">Bloquear</button><button class="b" data-a="olvidar">Desvincular este dispositivo</button></div></section>`;
  },
  nada: () => html`${cab('No está acá')}<p>Puede que se haya eliminado. <a href="#/tablero">Volver al tablero</a></p>`
};
function filtrarCom() { const f = filtros.com || {}; return lista('comprobantes').filter(c => (!f.m || c.fecha.startsWith(f.m)) && (!f.t || c.trabajoId === f.t) && ({ emitida: c.clase === 'emitida' && c.tipo !== 'Remito', proveedor: c.clase === 'proveedor' && c.tipo !== 'Remito', remito: c.tipo === 'Remito', cobrar: c.clase === 'emitida' && c.tipo !== 'Remito' && !c.fechaPago, pagar: c.clase === 'proveedor' && c.tipo !== 'Remito' && !c.fechaPago }[f.c] ?? true)).sort(porFecha()) }
const kanban = (col, est, l, fn) => html`<div class="kan" style="--n:${est.length}">${est.map(e => { const q = l.filter(x => x.estado === e); return html`<section class="col" data-col="${col}" data-e="${e}"><h2>${e}<span>${q.length}</span></h2>${q.map(x => html`<div class="tj" draggable="true" data-id="${x.id}">${fn(x)}<select data-c="mover" data-col="${col}" data-id="${x.id}" aria-label="Mover a otro estado">${est.map(o => html`<option ${o === e ? html`selected` : ''}>${o}</option>`)}</select></div>`)}</section>` })}</div>`;
function climaCliente(c) {
  const s = sugerir(c.localidad), k = { est: s?.id || 'TRELEW AERO', ...c.clima };
  if (!c.clima) return html`<section class="c"><h2>Análisis climático</h2><p style="margin-top:8px">Temperaturas, viento y lluvia de la estación del SMN más representativa, confort de Evans, estrategias de diseño, aleros y sol sobre cada fachada.</p>${campoEst(k.est)}<p><small>${s ? s.exacta ? 'Es la estación de ' + c.localidad + '.' : c.localidad + ' no tiene estación propia en estas normales: te sugiero la más cercana.' : 'Elegí la estación más parecida al lugar de la obra.'}</small></p><button class="b p" data-a="climaOk" data-id="${c.id}">Hacer el análisis</button></section>`;
  const g = (n, l, t, x) => campo([n, l, t, x], k);
  return html`<section class="c"><header><h2>Análisis climático</h2><a class="b" href="#/clima/${c.id}">Informe para imprimir</a></header><form id="clima" data-id="${c.id}"><div class="fg">${campoEst(k.est)}${g('frente', 'Orientación del frente', 'sel', ['', 'Norte', 'Noreste', 'Este', 'Sureste', 'Sur', 'Suroeste', 'Oeste', 'Noroeste'])}${g('zona', 'Zona bioambiental IRAM 11603', 'sel', ['', 'I', 'II', 'III', 'IV', 'V', 'VI'])}${g('viento', 'Viento dominante y exposición')}${g('sombras', 'Sombras del entorno', 'txt', { w: 1 })}${g('notas', 'Observaciones del terreno', 'area')}</div></form></section><section class="c" id="climaV">${vistaClima(k, { calculadora: true })}</section>`;
}
const campoEst = v => html`<div class="f w" style="margin:10px 0"><label for="f-est">Estación meteorológica de referencia</label><select id="f-est" name="est">${ESTACIONES.map(e => html`<option value="${e.id}" ${e.id === v ? html`selected` : ''}>${e.n}</option>`)}</select></div>`;

const codDe = t => ({ int: /reforma/i.test(t.tipo) ? 'reforma' : /regulariz/i.test(t.tipo) ? 'regularizacion' : 'nueva', loc: localidadDe(t.direccion) || localidadDe(uno('clientes', t.clienteId)?.localidad) || 'trelew', tip: 'EM', uso: 'res', ...t.codigo });
function codigoCaja(t) {
  const q = t.codigo && resumenCodigo(codDe(t));
  if (!q) return html`<section class="c"><header><h2>Código urbano</h2><a class="b" href="#/codigo/${t.id}">Cargar zona</a></header><p class="vacio">Indicá si es obra nueva o reforma y la zonificación, y te da FOS, FOT, altura, retiros y cocheras.</p></section>`;
  const { Z, L, excede } = q.r;
  return html`<section class="c"><header><h2>Código urbano</h2><a class="b" href="#/codigo/${t.id}">Ver detalle</a></header><p style="margin-bottom:10px">${q.t} · ${q.i} ${excede.length ? et('Excede: ' + excede.join(', '), 'mal') : ''}${t.codigo.conf ? '' : html` ${et('Zona sin confirmar', 'av')}`}</p><dl class="dl">${[['FOS', Z.fos != null && n0(Z.fos, 2) + (L ? ` (${n0(Z.fos * L)} m²)` : '')], ['FOT', Z.fot != null && n0(Z.fot, 2) + (L ? ` (${n0(Z.fot * L)} m²)` : '')], ['Altura', Z.h && n0(Z.h, Z.h % 1 ? 1 : 0) + ' m'], ...q.r.F.filter(f => /Retiro de/.test(f.n)).map(f => [f.n, f.lim])].filter(x => x[1]).map(x => html`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)}</dl></section>`;
}
function codForm(id, d) {
  const C = CODIGOS[d.loc], g = (k, l, t, x) => campo([k, l, t, x], d), n = (k, l) => g(k, l, 'num'), man = C.manual, ref = d.int === 'reforma', nu = d.int === 'nueva', reg = d.int === 'regularizacion';
  return html`<form id="cod" data-id="${id}"><section class="c"><div class="fg">${g('int', 'Tipo de intervención', 'sel', INTERV)}${g('loc', 'Localidad', 'sel', Object.entries(CODIGOS).map(([k, v]) => [k, v.n]))}
  ${man ? html`${g('mLoc', 'Nombre de la localidad')}${g('mZona', 'Zona')}${n('mFos', 'FOS')}${n('mFot', 'FOT')}${n('mH', 'Altura máxima (m)')}${n('mViv', 'Viviendas por lote')}${n('mRf', 'Retiro de frente (m)')}${n('mRl', 'Retiro lateral (m)')}${n('mRc', 'Retiro de fondo (m)')}` : g('zona', 'Zonificación', 'sel', [['', 'Elegí la zona'], ...C.zonas.map(q => [q.c, q.c + ' · ' + q.n])])}
  ${d.loc === 'trelew' ? html`${g('tip', 'Tipología', 'sel', [['EM', 'Entre medianeras'], ['PSL', 'Perímetro semilibre'], ['PL', 'Perímetro libre']])}${n('calle', 'Ancho de calle (m)')}` : ''}${d.loc === 'madryn' ? html`${g('uso', 'Uso', 'sel', [['res', 'Residencial'], ['mixto', 'Mixto o comercial']])}${g('cc', 'Da a un corredor comercial', 'ck')}` : ''}
  ${g('conf', 'Zona confirmada en el municipio', 'ck')}</div></section>
  <section class="c"><h2 style="margin-bottom:10px">Lote y superficies</h2><div class="fg">${n('lote', 'Superficie del lote (m²)')}${n('frente', 'Frente (m)')}${n('fondo', 'Fondo (m)')}${g('esq', 'Lote en esquina', 'ck')}
  ${nu ? '' : html`${n('exPB', 'Existente en planta baja (m²)')}${n('exT', 'Existente total (m²)')}`}${ref || reg ? '' : html`${n('nPB', nu ? 'Proyecto en planta baja (m²)' : 'Nuevo en planta baja (m²)')}${n('nT', nu ? 'Proyecto total (m²)' : 'Nuevo total (m²)')}`}${n('hp', ref || reg ? 'Altura existente (m)' : 'Altura proyectada (m)')}${n('uni', 'Cantidad de viviendas')}${g('nom', 'Nomenclatura catastral')}${g('obs', 'Observaciones', 'area')}</div></section></form>`;
}

/* ---------- marco ---------- */
const I = { tablero: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z', clientes: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', seguimientos: 'M4 5h16v11H9l-5 4z', trabajos: 'M4 21V10l8-6 8 6v11zM9.5 21v-6h5v6', tareas: 'M4 6l2 2 3-4M4 14l2 2 3-4M13 6h7M13 15h7', cronograma: 'M4 3v18h16M8 7h6M10 12h7M14 17h5', presupuestos: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', comprobantes: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' };
const MENU = [['tablero', 'Tablero'], ['clientes', 'Clientes'], ['seguimientos', 'Seguimientos'], ['trabajos', 'Trabajos'], ['tareas', 'Tareas'], ['cronograma', 'Cronograma'], ['presupuestos', 'Presupuestos'], ['comprobantes', 'Facturas'], ['ajustes', 'Ajustes']];
const PADRE = { cliente: 'clientes', clima: 'clientes', trabajo: 'trabajos', codigo: 'trabajos', presupuesto: 'presupuestos' };
const marca = () => html`<div class="marca">${LOGO}<div><b>Volumen Sur</b><span>gestión</span></div></div>`;
const txtEst = e => ({ listo: 'Todo guardado', pendiente: 'Guardando…', guardando: 'Guardando…', 'sin conexión': 'Sin conexión: guardado en este dispositivo' }[e] || e.replace('error: ', 'No se pudo guardar. '));
let ultima = '';
function pintar() {
  memoP.clear();
  if (!S.abierto()) return entrada();
  const [v = 'tablero', ...a] = location.hash.replace(/^#\//, '').split('/'), vista = Object.hasOwn(V, v) && v !== 'nada' ? v : 'tablero', act = PADRE[vista] || vista;
  if (!$('.app')) raiz.innerHTML = String(html`<div class="app"><aside class="lat">${marca()}<nav aria-label="Secciones">${MENU.map(m => html`<a href="#/${m[0]}" data-m="${m[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[m[0]]}"/></svg>${m[1]}</a>`)}</nav><button class="est" data-a="sync"></button></aside><main></main></div>`);
  document.querySelectorAll('[data-m]').forEach(x => { if (x.dataset.m === act) { x.setAttribute('aria-current', 'page'); if (innerWidth <= 860) x.parentNode.scrollLeft = x.offsetLeft - innerWidth / 2 + 40 } else x.removeAttribute('aria-current') });
  $('.est').textContent = txtEst(S.estadoSync());
  const y = scrollY, gx = $('.gan')?.scrollLeft, gy = $('.gan')?.scrollTop; $('main').innerHTML = String(V[vista](...a.map(decodeURIComponent))); if (ultima !== location.hash) scrollTo(0, 0); else scrollTo(0, y); if (ultima === location.hash && $('.gan')) { $('.gan').scrollLeft = gx; $('.gan').scrollTop = gy } ultima = location.hash; document.querySelectorAll('.ancho').forEach(x => x.scrollLeft = 9999);
}
let erroresVistos = '';
S.onCambio((e, cambio) => {
  const b = $('.est'); if (b) b.textContent = txtEst(e);
  if (e.startsWith('error') && e !== erroresVistos) toast(txtEst(e)); erroresVistos = e;
  if (cambio && !dlg.open && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) pintar();
});

/* ---------- entrada ---------- */
const LINKS = { repo: 'https://github.com/new?owner=VolumenSur&name=gestion-datos&visibility=private&description=Datos+del+sistema+de+gestion', token: 'https://github.com/settings/personal-access-tokens/new?name=gestion-volumen-sur&description=Sistema+de+gestion&target_name=VolumenSur&expires_in=365&contents=write' };
function entrada() {
  raiz.innerHTML = String(S.configurado() ? html`<div class="ent"><div>${marca()}<form id="entrar"><div class="f"><label for="k">Tu clave</label><input id="k" type="password" autocomplete="current-password" autofocus></div><p class="err" hidden></p><button class="b p">Entrar</button> <button type="button" class="l" data-a="olvidar" style="margin-left:12px">Olvidé la clave</button></form></div></div>`
    : html`<div class="ent"><div>${marca()}<section class="c"><h1 style="margin-bottom:12px">Conectar este dispositivo</h1><ol>
    <li><b>Repositorio privado para los datos.</b> Creá <b>gestion-datos</b> con la opción <b>Private</b>. Si ya lo hiciste, seguí.<br><a class="b" href="${LINKS.repo}" target="_blank" rel="noopener">Crear repositorio</a></li>
    <li><b>Clave de acceso de GitHub.</b> En "Repository access" elegí <b>Only select repositories</b> y marcá <b>gestion-datos</b> y <b>gestion</b>. En permisos, <b>Contents: Read and write</b>. Generala y copiala.<br><a class="b" href="${LINKS.token}" target="_blank" rel="noopener">Crear clave de acceso</a></li>
    <li><b>Pegala acá</b> y elegí una clave tuya para entrar todos los días.</li></ol>
    <form id="conectar"><div class="f"><label for="t">Clave de acceso de GitHub</label><input id="t" type="password" autocomplete="off" placeholder="github_pat_…"></div><div class="f"><label for="k1">Tu clave para entrar (8 caracteres o más)</label><input id="k1" type="password" autocomplete="new-password"></div><div class="f"><label for="k2">Repetila</label><input id="k2" type="password" autocomplete="new-password"></div><details style="margin-bottom:12px"><summary>Usar otro repositorio</summary><div class="f" style="margin-top:8px"><label for="rp">Usuario/repositorio</label><input id="rp" value="VolumenSur/gestion-datos"></div></details><p class="err" hidden></p><button class="b p">Conectar</button></form></section><p><small>La clave de GitHub queda cifrada en este dispositivo con tu clave. Si la olvidás, no se pierden datos: volvés a conectar.</small></p></div></div>`);
}
const enForm = async (f, fn) => { const b = f.querySelector('.b.p'), p = f.querySelector('.err'), t = b.textContent; b.disabled = true; b.textContent = 'Un momento…'; p.hidden = true; try { await fn(); pintar() } catch (e) { p.textContent = e.message; p.hidden = false; b.disabled = false; b.textContent = t } };

/* ---------- presupuesto en edición ---------- */
function leerPre() {
  const f = $('#pre'), p = f && uno('presupuestos', f.dataset.id); if (!p) return null; const o = { id: p.id };
  for (const k of ['titulo', 'clienteId', 'trabajoId', 'fecha', 'estado', 'intro', 'incluye', 'noIncluye', 'pago', 'notas']) o[k] = f.elements[k].value; o.validez = num(f.elements.validez.value);
  o.items = [...f.querySelectorAll('.ren')].map((r, k) => ({ ...p.items[k], desc: r.querySelector('[name=i-desc]').value, monto: num(r.querySelector('[name=i-monto]').value), moneda: r.querySelector('[name=i-mon]').value, detalle: r.querySelector('[name=i-det]').value }));
  return o;
}
function editarPre(fn) { const o = leerPre(); fn?.(o); guardar('presupuestos', o); pintar() }
function nuevoPre(d) {
  const a = S.ajustes(), y = hoy().slice(0, 4), n = Math.max(0, ...lista('presupuestos').map(p => p.numero?.startsWith(y + '-') ? +p.numero.slice(5) || 0 : 0)) + 1;
  const p = guardar('presupuestos', { numero: y + '-' + String(n).padStart(3, '0'), fecha: hoy(), estado: 'Borrador', validez: a.validez ?? 15, clienteId: d.cli || '', trabajoId: d.tra || '', titulo: '', items: [], intro: a.intro || '', incluye: '', noIncluye: a.noIncluye || '', pago: a.pago || '', notas: a.notas || '', ...d.copia });
  location.hash = '#/presupuesto/' + p.id; pintar();
}
const etapas = (id, fn) => { const t = uno('trabajos', id), e = (t.etapas || []).map(x => ({ ...x })); fn(e); guardar('trabajos', { id, etapas: e }) };
function packForm(i) {
  const l = [...(S.ajustes().packs || [])], r = l[i] || {}, cs = [['n', 'Nombre', 'txt', { w: 1 }], ['monto', 'Precio', 'num'], ['moneda', 'Moneda', 'sel', [['ARS', 'Pesos'], ['USD', 'Dólares']]], ['detalle', 'Detalle', 'area']];
  abrir(html`<form><h2>Pack</h2><div class="fg">${cs.map(c => campo(c, r))}</div><div class="pie">${l[i] ? html`<button type="button" class="l rojo" id="pd">Eliminar</button>` : ''}<button type="button" class="b" data-a="cerrar">Cancelar</button><button class="b p">Guardar</button></div></form>`);
  const g = x => { guardar('cfg', { id: 'cfg', packs: x }); cerrar(); pintar() };
  dlg.querySelector('form').onsubmit = e => { e.preventDefault(); const o = leer(e.target, cs); if (!o.n) return e.target.elements.n.focus(); if (l[i]) l[i] = o; else l.push(o); g(l) }; if (l[i]) $('#pd').onclick = () => g(l.filter((_, k) => k !== i));
}

/* ---------- página del cliente ---------- */
const linkPortal = p => new URL('obra/#' + p.id + '.' + p.key, location.href.split('#')[0].replace(/index\.html$/, '')).href;
function compartir(id) {
  const t = uno('trabajos', id), c = uno('clientes', t.clienteId), p = t.portal || {}, ps = lista('presupuestos').filter(x => (x.trabajoId === id || (!x.trabajoId && x.clienteId === t.clienteId)) && x.estado !== 'Borrador'), vis = lista('seguimientos').filter(s => s.trabajoId === id && s.visible).length, o = { etapas: true, avances: true, clima: false, codigo: false, presId: '', ...p.op }, hc = t.codigo && resumenCodigo(codDe(t));
  abrir(html`<form><h2>Página del cliente</h2><p>${c?.nombre || 'El cliente'} entra con un link, sin usuario ni contraseña, y ve solo lo que marques. Quien tenga el link puede verla.</p>
  <label class="ck"><input type="checkbox" name="etapas" ${o.etapas ? html`checked` : ''}>Etapas y avance</label><label class="ck"><input type="checkbox" name="avances" ${o.avances ? html`checked` : ''}>Avances con fotos (${vis} ${vis === 1 ? 'marcado' : 'marcados'} para mostrar)</label><label class="ck"><input type="checkbox" name="clima" ${o.clima ? html`checked` : ''} ${c?.clima ? '' : html`disabled`}>Análisis climático${c?.clima ? '' : ' (todavía no lo hiciste)'}</label>
  <label class="ck"><input type="checkbox" name="codigo" ${o.codigo ? html`checked` : ''} ${hc ? '' : html`disabled`}>Código urbano${hc ? '' : ' (todavía no lo cargaste)'}</label>
  <div class="f" style="margin-top:8px"><label for="pp">Presupuesto</label><select id="pp" name="presId"><option value="">No mostrar</option>${ps.map(x => html`<option value="${x.id}" ${o.presId === x.id ? html`selected` : ''}>${x.numero} · ${x.titulo} (${totalPres(x)})</option>`)}</select></div>
  ${p.pub ? html`<div class="f" style="margin-top:14px"><label for="lk">Link · actualizado el ${new Date(p.pub).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</label><input id="lk" readonly value="${linkPortal(p)}"></div><div class="adj"><button type="button" class="b" data-a="copiarLink">Copiar link</button><a class="b" target="_blank" rel="noopener" href="${linkPortal(p)}">Ver como cliente</a></div>` : ''}
  <p class="err" hidden></p><div class="pie">${p.pub ? html`<button type="button" class="l rojo" id="np">Dejar de compartir</button>` : ''}<button type="button" class="b" data-a="cerrar">Cerrar</button><button class="b p">${p.pub ? 'Actualizar página' : 'Crear página'}</button></div></form>`);
  const f = dlg.querySelector('form');
  f.onsubmit = e => {
    e.preventDefault(); const op = { etapas: f.elements.etapas.checked, avances: f.elements.avances.checked, clima: f.elements.clima.checked, codigo: f.elements.codigo.checked, presId: f.elements.presId.value }, b = f.querySelector('.b.p'), er = f.querySelector('.err'); b.disabled = true; b.textContent = 'Publicando…'; er.hidden = true;
    (async () => { const base = p.id ? { id: p.id, key: p.key } : S.nuevoPortal(); await S.publicar(base, await foto(t, c, op)); guardar('trabajos', { id, portal: { ...base, op, pub: Date.now() } }); compartir(id); pintar(); toast('Publicada. GitHub tarda uno o dos minutos en mostrar los cambios.') })().catch(x => { er.textContent = x.message; er.hidden = false; b.disabled = false; b.textContent = 'Reintentar' });
  };
  const n = $('#np'); if (n) n.onclick = () => confirmar('¿Dejar de compartir?', 'El link deja de funcionar en uno o dos minutos. Si volvés a compartir, se crea uno nuevo.', 'Dejar de compartir', async () => { await S.despublicar(p); guardar('trabajos', { id, portal: null }) });
}
async function foto(t, c, op) {
  const o = { v: 1, act: hoy(), cliente: c?.nombre || '', trabajo: { nombre: t.nombre, tipo: t.tipo, estado: t.estado, direccion: t.direccion, inicio: t.inicio, fin: t.fin } };
  if (op.etapas) o.etapas = (t.etapas || []).map(e => ({ n: e.n, estado: e.estado }));
  if (op.avances) {
    let q = 16; o.avances = []; // hasta 16 fotos, las más recientes
    for (const s of lista('seguimientos').filter(s => s.trabajoId === t.id && s.visible).sort(porFecha())) {
      const fotos = []; for (const a of s.adj || []) if (q > 0 && a.tipo.startsWith('image/')) { fotos.push(await S.aDataURL(await S.achicar(await S.verAdjunto(a), 1100, .72))); q-- }
      o.avances.push({ fecha: s.fecha, tipo: s.tipo, texto: s.texto, fotos });
    }
  }
  const p = op.presId && uno('presupuestos', op.presId); if (p) { const { numero, titulo, fecha, validez, items, intro, incluye, noIncluye, pago, notas, estado } = p; o.pres = { numero, titulo, fecha, validez, items, intro, incluye, noIncluye, pago, notas, estado }; o.cli = { nombre: c?.nombre, direccion: c?.direccion, localidad: c?.localidad } }
  if (op.codigo && t.codigo) { const { obs, ...cod } = codDe(t); o.codigo = cod }
  if (op.clima && c?.clima) o.clima = c.clima; return o;
}

/* ---------- acciones ---------- */
const bajarArchivo = (n, t, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: tipo })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) };
const pre = d => { const r = {}; if (d.cli) r.clienteId = d.cli; if (d.tra) { r.trabajoId = d.tra; r.clienteId ||= uno('trabajos', d.tra)?.clienteId } return r };
const A = {
  cerrar, sync: () => S.sync(),
  'n-actividad': d => F.tarea({ trabajoId: d.tra, dias: 5, grupo: 'Obra' }),
  tramites: d => { const t = uno('trabajos', d.id); if (t.codigo?.int !== d.int) guardar('trabajos', { id: d.id, codigo: { ...t.codigo, int: d.int } }); toast(cargarTramites(d.id) + ' trámites cargados, en orden'); pintar() },
  tramQuita: d => confirmar('¿Quitar los trámites pendientes?', 'Se borran los que no empezaste. Los hechos y en curso quedan. Después podés cargarlos de nuevo.', 'Quitar', () => tramites(d.id).filter(t => t.estado === 'Pendiente').forEach(t => S.borrar('tareas', t.id))),
  'n-cliente': () => F.cliente(), 'n-seguimiento': d => F.seguimiento({ ...pre(d), ...(d.tra ? { tipo: 'Avance de obra' } : {}) }), 'n-trabajo': d => F.trabajo(pre(d)), 'n-tarea': d => F.tarea(pre(d)), 'n-presupuesto': d => nuevoPre(d),
  'n-emitida': d => F.comprobante({ ...pre(d), clase: 'emitida' }), 'n-proveedor': d => F.comprobante({ ...pre(d), clase: 'proveedor' }), 'n-remito': d => F.comprobante({ ...pre(d), clase: 'proveedor', tipo: 'Remito' }),
  'e-cliente': d => F.cliente(uno('clientes', d.id)), 'e-seguimiento': d => F.seguimiento(uno('seguimientos', d.id)), 'e-trabajo': d => F.trabajo(uno('trabajos', d.id)), 'e-tarea': d => F.tarea(uno('tareas', d.id)), 'e-comprobante': d => F.comprobante(uno('comprobantes', d.id)),
  filtraCli: d => { filtros.cli = { q: '', e: d.e } },
  pagada: d => { const c = uno('comprobantes', d.id); guardar('comprobantes', { id: c.id, fechaPago: hoy() }); toast((c.clase === 'emitida' ? 'Cobrada' : 'Pagada') + ' con fecha de hoy. Tocá el comprobante para cambiarla.'); pintar() },
  async adj(d) { const w = open('', '_blank'); try { const b = await S.verAdjunto({ sha: d.sha, tipo: d.t }), u = URL.createObjectURL(b); if (w) w.location = u; else bajarArchivo(d.n, b, d.t) } catch (e) { w?.close(); toast('No se pudo abrir el adjunto. ' + e.message) } },
  etapaMas: d => { etapas(d.id, e => e.push({ n: '', estado: 'Pendiente' })); pintar(); [...document.querySelectorAll('[data-c=etapaN]')].at(-1)?.focus() }, etapaDel: d => { etapas(d.id, e => e.splice(d.i, 1)); pintar() },
  renMas: d => { editarPre(o => o.items.push({ tipo: d.t, desc: '', detalle: '', monto: null, moneda: o.items.at(-1)?.moneda || 'ARS' })); [...document.querySelectorAll('[name=i-desc]')].at(-1)?.focus() }, renDel: d => editarPre(o => o.items.splice(d.i, 1)), renSube: d => editarPre(o => { const i = +d.i;[o.items[i - 1], o.items[i]] = [o.items[i], o.items[i - 1]] }),
  dupPre: d => { const { id, numero, cre, upd, ...p } = uno('presupuestos', d.id); nuevoPre({ copia: { ...p, fecha: hoy(), estado: 'Borrador', items: p.items.map(x => ({ ...x })) } }) },
  delPre: d => confirmar('¿Eliminar este presupuesto?', 'Se borra de todos tus dispositivos.', 'Eliminar', () => { S.borrar('presupuestos', d.id); location.hash = '#/presupuestos' }),
  preTrabajo: d => { const p = uno('presupuestos', d.id); if (!p.clienteId) return toast('Primero elegí el cliente.'); const et = p.items.filter(i => i.tipo === 'etapa' && i.desc), t = guardar('trabajos', { nombre: p.titulo || nomCli(p.clienteId), clienteId: p.clienteId, tipo: 'Proyecto', estado: 'Por empezar', inicio: '', fin: '', direccion: '', notas: '', etapas: (et.length ? et : p.items.filter(i => i.desc)).map(i => ({ n: i.desc, estado: 'Pendiente' })) }); guardar('presupuestos', { id: p.id, trabajoId: t.id }); guardar('clientes', { id: p.clienteId, estado: 'Activo' }); location.hash = '#/trabajo/' + t.id },
  imprimir: d => { const t = document.title; document.title = d.t.trim(); print(); document.title = t },
  climaOk: d => { guardar('clientes', { id: d.id, clima: { est: $('#f-est').value, H: 1.4 } }); pintar() },
  compartir: d => compartir(d.id), copiarLink: async () => { const i = $('#lk'); try { await navigator.clipboard.writeText(i.value); toast('Link copiado') } catch { i.select() } },
  packMas: () => packForm(-1), packEd: d => packForm(+d.i),
  csv: () => { const q = v => { v = String(v ?? ''); if (/^[=+@-]/.test(v) && Number.isNaN(Number(v.replace(',', '.')))) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"' }; bajarArchivo(`comprobantes-${hoy()}.csv`, '\ufeff' + [['Fecha', 'Clase', 'Tipo', 'Número', 'Cliente', 'Proveedor', 'Trabajo', 'Concepto', 'Moneda', 'Monto', 'Vencimiento', 'Cobrado o pagado'], ...filtrarCom().map(c => [fecha(c.fecha), c.clase === 'emitida' ? 'Emitida' : 'Proveedor', c.tipo, c.numero, nomCli(c.clienteId), c.proveedor, nomTra(c.trabajoId), c.concepto, c.moneda, String((c.tipo === 'Nota de crédito' ? -1 : 1) * (c.monto || 0)).replace('.', ','), fecha(c.vence), fecha(c.fechaPago)])].map(r => r.map(q).join(';')).join('\r\n'), 'text/csv') },
  respaldo: () => bajarArchivo(`respaldo-volumen-sur-${hoy()}.json`, S.respaldo(), 'application/json'),
  token: () => { abrir(html`<form><h2>Cambiar clave de GitHub</h2><p>Creá una nueva con los mismos dos repositorios y pegala.</p><p><a href="${LINKS.token}" target="_blank" rel="noopener">Crear clave de acceso</a></p><div class="f"><label for="nt">Clave nueva</label><input id="nt" type="password" autocomplete="off"></div><p class="err" hidden></p><div class="pie"><button type="button" class="b" data-a="cerrar">Cancelar</button><button class="b p">Guardar</button></div></form>`); const f = dlg.querySelector('form'); f.onsubmit = e => { e.preventDefault(); enForm(f, async () => { await S.cambiarToken($('#nt').value.trim()); cerrar(); toast('Clave actualizada') }) } },
  tema: () => { const r = document.documentElement, o = getComputedStyle(r).colorScheme.includes('dark'); r.dataset.theme = o ? 'light' : 'dark'; try { localStorage.setItem('vs-tema', r.dataset.theme) } catch { } },
  bloquear: async () => { await S.sync(); location.reload() },
  olvidar: () => confirmar('¿Desvincular este dispositivo?', S.hayPendiente() || !S.abierto() ? 'Se borra la copia local. Los cambios hechos sin conexión que no llegaron a GitHub se pierden; todo lo demás sigue en tu repositorio privado.' : 'Se borran la clave y la copia de este dispositivo. Tus datos siguen en tu repositorio privado.', 'Desvincular', async () => { await S.olvidar(); location.reload() })
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { if (b.tagName === 'BUTTON') e.preventDefault(); A[b.dataset.a](b.dataset) } });
const mueve = (col, id, e) => { if (col === 'tareas') setEstado(id, e); else guardar(col, { id, estado: e }); pintar() };
const C = {
  hecha: e => { setEstado(e.dataset.id, e.checked ? 'Hecha' : 'Pendiente'); pintar() },
  croT: e => { location.hash = '#/cronograma' + (e.value ? '/' + e.value : '') }, croI: e => { if (e.value) { guardar('trabajos', { id: e.dataset.id, inicio: e.value }); pintar() } },
  cDias: e => { const v = Math.round(num(e.value)); if (v >= 1 && v <= 2000) guardar('tareas', { id: e.dataset.id, dias: v }); else toast('La duración va de 1 a 2.000 días.'); pintar() },
  cTras: e => {
    const t = uno('tareas', e.dataset.id), P = cronoDe(t.trabajoId), ns = e.value.split(/[^0-9]+/).filter(Boolean).map(Number), ids = [...new Set(ns.map(n => P.filas[n - 1]?.t.id))];
    if (ids.includes(undefined)) toast('Ese número no está en la lista.'); else if (hayCirculo(tareasDe(t.trabajoId), t.id, ids)) toast('No se puede: las actividades quedarían esperándose entre sí.'); else guardar('tareas', { id: t.id, tras: ids }); pintar();
  }, segHecho: e => { guardar('seguimientos', { id: e.dataset.id, hecho: e.checked }); pintar() },
  mover: e => mueve(e.dataset.col, e.dataset.id, e.value), moneda: e => { monG = e.value; pintar() },
  etapaN: e => etapas(e.dataset.id, l => l[e.dataset.i].n = e.value.trim()), etapaE: e => { etapas(e.dataset.id, l => l[e.dataset.i].estado = e.value); pintar() },
  pack: e => { const p = S.ajustes().packs[e.value]; if (p) editarPre(o => { o.items.push({ tipo: 'pack', desc: p.n, detalle: p.detalle || '', monto: p.monto, moneda: p.moneda }); o.titulo ||= p.n }) },
  importar: async e => { try { const n = S.importar(await e.files[0].text()); toast(n + ' registros nuevos importados'); pintar() } catch (x) { toast(x instanceof SyntaxError ? 'Ese archivo no es un respaldo del sistema.' : x.message) } e.value = '' }
};
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset.c; if (c && C[c]) return C[c](t);
  if (t.dataset.f) { const [a, b] = t.dataset.f.split('.'); filtros[a][b] = t.value; filtros[a].tocado = true; if (t.type !== 'search') pintar(); return }
  if (t.closest('#pre')) { const o = leerPre(), r = t.name === 'estado'; if (r && o.estado === 'Enviado' && uno('clientes', o.clienteId)?.estado === 'Consulta') guardar('clientes', { id: o.clienteId, estado: 'Presupuestado' }); guardar('presupuestos', o); if (r || t.name === 'clienteId') pintar(); return }
  const cf = t.closest('#cod');
  if (cf) {
    const id = cf.dataset.id, d = codDe(uno('trabajos', id));
    for (const el of cf.elements) if (el.name) d[el.name] = el.type === 'checkbox' ? el.checked : CAMPOS_NUM.includes(el.name) ? num(el.value) : el.value.trim();
    if (t.name === 'loc') { d.zona = ''; d.conf = false; d.cc = false } if (t.name === 'zona') d.conf = false;
    guardar('trabajos', { id, codigo: d }); if (['loc', 'int', 'zona'].includes(t.name)) { pintar(); $('#f-' + t.name)?.focus() } else $('#codV').innerHTML = String(vistaCodigo(d)); return;
  }
  const fc = t.closest('#clima') || (t.dataset.clima && $('#clima'));
  if (fc) { const c = uno('clientes', fc.dataset.id), k = { ...c.clima }; if (t.dataset.clima) k.H = Math.min(10, Math.max(.2, num(t.value) || 1.4)); else for (const n of ['est', 'frente', 'zona', 'viento', 'sombras', 'notas']) k[n] = fc.elements[n].value; guardar('clientes', { id: c.id, clima: k }); $('#climaV').innerHTML = String(vistaClima(k, { calculadora: true })) }
});
let tQ; document.addEventListener('input', e => {
  const t = e.target; if (t.type === 'search') { clearTimeout(tQ); tQ = setTimeout(() => { const [a, b] = t.dataset.f.split('.'); filtros[a][b] = t.value; const k = t.selectionStart; pintar(); const n = $(`[data-f="${a}.${b}"]`); n?.focus(); n?.setSelectionRange(k, k) }, 180) }
  if (t.closest('.ren')) $('#tot').textContent = totalPres(leerPre());
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'entrar') enForm(f, () => S.entrar($('#k').value));
  if (f.id === 'conectar') enForm(f, async () => { const [o, r] = $('#rp').value.trim().split('/'), k = $('#k1').value; if (!$('#t').value.trim()) throw new Error('Falta la clave de acceso de GitHub.'); if (k.length < 8) throw new Error('Tu clave tiene que tener 8 caracteres o más.'); if (k !== $('#k2').value) throw new Error('Las dos claves no coinciden.'); await S.configurar({ owner: o, repo: r, token: $('#t').value.trim() }, k) });
  if (f.id === 'cfg') { const o = { id: 'cfg' }; for (const k of ['intro', 'noIncluye', 'pago', 'notas']) o[k] = f.elements[k].value.trim(); o.validez = num(f.elements.validez.value); guardar('cfg', o); toast('Textos guardados') }
});
// arrastrar tarjetas entre columnas
let arr = null; document.addEventListener('dragstart', e => { arr = e.target.closest?.('.tj')?.dataset.id });
document.addEventListener('dragover', e => { const c = arr && e.target.closest('.col'); document.querySelectorAll('.sobre').forEach(x => x !== c && x.classList.remove('sobre')); if (c) { e.preventDefault(); c.classList.add('sobre') } });
document.addEventListener('drop', e => { const c = arr && e.target.closest('.col'); if (c) { e.preventDefault(); const id = arr; arr = null; mueve(c.dataset.col, id, c.dataset.e) } });
document.addEventListener('dragend', () => { arr = null; document.querySelectorAll('.sobre').forEach(x => x.classList.remove('sobre')) });
// etiqueta de los gráficos
const tip = $('#tip'), muestra = (g, x, y) => { tip.textContent = g.dataset.tip; tip.hidden = false; tip.style.left = Math.max(8, Math.min(x + 12, innerWidth - tip.offsetWidth - 8)) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px' };
document.addEventListener('pointermove', e => { const g = e.target.closest?.('[data-tip]'); g ? muestra(g, e.clientX, e.clientY) : tip.hidden = true });
document.addEventListener('focusin', e => { const g = e.target.closest?.('[data-tip]'); if (g) { const r = g.getBoundingClientRect(); muestra(g, r.x, r.y + 20) } else tip.hidden = true });

addEventListener('hashchange', () => { cerrar(); pintar() });
document.addEventListener('visibilitychange', () => { if (S.abierto()) S.sync() });
addEventListener('online', () => S.sync());
addEventListener('beforeunload', e => { if (S.hayPendiente() && S.estadoSync() !== 'sin conexión') e.preventDefault() });
setInterval(() => { if (S.abierto() && !document.hidden) S.sync() }, 120000);
try { const t = localStorage.getItem('vs-tema'); if (t) document.documentElement.dataset.theme = t } catch { }
pintar();
