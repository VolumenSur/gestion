// Datos: viven en datos.json dentro de un repositorio PRIVADO de GitHub.
// En el dispositivo queda una copia cifrada con la clave, para trabajar sin señal.
import { b64, ub64, utf8, deutf8, claveDe, claveRaw, cifrar, descifrar, uid, b64u, ub64u } from './core.js';

const API = 'https://api.github.com', K_CFG = 'vs-gestion-cfg', K_DATOS = 'vs-gestion-datos', ARCH = 'datos.json';
export const COLS = ['clientes', 'seguimientos', 'trabajos', 'tareas', 'presupuestos', 'comprobantes', 'cfg'];
export const SITIO = { owner: 'VolumenSur', repo: 'gestion' };
const vacio = () => ({ v: 1, col: Object.fromEntries(COLS.map(c => [c, {}])) });

let db = vacio(), con = null, key = null, sha = null, sucio = false, corriendo = false, otra = false, timer = null, prox = null;
let avisar = () => { };
export const onCambio = f => { avisar = f };
let estado = 'listo';
const poner = (e, cambio) => { estado = e; avisar(e, cambio) };
export const estadoSync = () => estado;
export const abierto = () => !!con;
export const conexion = () => con && { owner: con.owner, repo: con.repo };
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }, del: k => { try { localStorage.removeItem(k) } catch { } } };
export const configurado = () => !!ls.get(K_CFG);

/* ---------- registros ---------- */
export const lista = c => Object.values(db.col[c] || {}).filter(r => !r.del);
export const uno = (c, id) => { const r = db.col[c]?.[id]; return r && !r.del ? r : null };
export const ajustes = () => uno('cfg', 'cfg') || { id: 'cfg' };
export function guardar(c, r) {
  const prev = r.id && db.col[c][r.id];
  const n = { ...prev, ...r, id: r.id || uid(), cre: prev?.cre || r.cre || Date.now(), upd: Math.max(Date.now(), (prev?.upd || 0) + 1) };
  delete n.del; db.col[c][n.id] = n; tocar(); return n;
}
export function borrar(c, id) { const p = db.col[c][id]; if (p) { db.col[c][id] = { id, del: true, upd: Math.max(Date.now(), p.upd + 1) }; tocar() } }
function tocar() { sucio = true; copiaLocal(); poner('pendiente'); clearTimeout(timer); timer = setTimeout(sync, 1500) }
export const hayPendiente = () => sucio || corriendo;

let escribiendo = Promise.resolve();
function copiaLocal() { // en fila, para que una copia vieja no pise a una nueva
  escribiendo = escribiendo.then(async () => { if (key) ls.set(K_DATOS, { ...(await cifrar(key, { db, sucio })) }) }).catch(() => { });
  return escribiendo;
}
// Se mezcla registro por registro: gana la modificación más reciente
export function mezclar(a, b) {
  const r = vacio(); let cambio = false;
  for (const c of COLS) {
    const A = a.col[c] || {}, B = b.col?.[c] || {}; r.col[c] = { ...A };
    for (const id in B) if (!A[id] || (B[id].upd || 0) > (A[id].upd || 0)) { r.col[c][id] = B[id]; cambio = true }
  }
  return { db: r, cambio };
}
export const respaldo = () => JSON.stringify(db, null, 1);
export function importar(txt) {
  const o = JSON.parse(txt);
  if (!o || typeof o.col !== 'object') throw new Error('Ese archivo no es un respaldo del sistema.');
  let n = 0; for (const c of COLS) n += Object.values(o.col[c] || {}).filter(r => r && r.id && !r.del && !db.col[c][r.id]).length;
  db = mezclar(db, o).db; tocar(); return n;
}

/* ---------- GitHub ---------- */
export class ErrorGH extends Error { constructor(m, st) { super(m); this.st = st } }
async function gh(path, opt = {}, token = con.token) {
  let r;
  try {
    r = await fetch(API + path, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) }, body: opt.body && JSON.stringify(opt.body) });
  } catch { throw new ErrorGH('Sin conexión', 0) }
  if (r.ok) return r.status === 204 ? null : r.json();
  const msg = { 401: 'GitHub no acepta la clave de acceso: venció o fue borrada. Cargá una nueva en Ajustes.', 403: 'La clave de acceso no tiene permiso para esto.', 404: 'No se encontró en GitHub.' }[r.status] || 'GitHub respondió con un error (' + r.status + ').';
  throw new ErrorGH(msg, r.status);
}
const rp = (o = con) => `/repos/${encodeURIComponent(o.owner)}/${encodeURIComponent(o.repo)}`;
const ruta = p => p.split('/').map(encodeURIComponent).join('/');
async function blob(s) { return ub64((await gh(`${rp()}/git/blobs/${s}`)).content) }

async function bajar() {
  let f;
  try { f = await gh(`${rp()}/contents/${ARCH}`) } catch (e) { if (e.st === 404) { sha = null; return null } throw e }
  if (f.sha === sha) return undefined; // sin novedades
  const u = f.content ? ub64(f.content) : await blob(f.sha);
  const o = JSON.parse(deutf8(u)); sha = f.sha; return o;
}
export async function sync() {
  if (!con) return;
  if (corriendo) { otra = true; return }
  corriendo = true; clearTimeout(timer); clearTimeout(prox);
  let cambio = false;
  try {
    poner('guardando');
    for (let i = 0; ; i++) {
      const rem = await bajar();
      if (rem) { const m = mezclar(db, rem); db = m.db; cambio ||= m.cambio }
      if (!sucio && sha) break;
      const texto = JSON.stringify(db, null, 1); sucio = false;
      try {
        const r = await gh(`${rp()}/contents/${ARCH}`, { method: 'PUT', body: { message: 'Actualización ' + new Date().toLocaleString('es-AR'), content: b64(utf8(texto)), ...(sha ? { sha } : {}) } });
        sha = r.content.sha; if (!sucio) break;
      } catch (e) { sucio = true; if ((e.st === 409 || e.st === 422) && i < 4) { sha = null; continue } throw e }
    }
    await copiaLocal(); poner('listo', cambio);
  } catch (e) {
    await copiaLocal(); poner(e.st === 0 ? 'sin conexión' : 'error: ' + e.message, cambio);
    if (sucio && (e.st === 0 || e.st >= 500)) prox = setTimeout(sync, 30000);
  } finally { corriendo = false; if (otra) { otra = false; sync() } }
}

/* ---------- entrar ---------- */
async function probar(c) {
  let r;
  try { r = await gh(rp(c), {}, c.token) } catch (e) { throw e.st === 404 ? new Error(`La clave no puede ver el repositorio ${c.owner}/${c.repo}. Revisá que exista y que la clave lo tenga seleccionado.`) : e }
  if (!r.private) throw new Error('Ese repositorio es PÚBLICO: los datos de tus clientes quedarían a la vista. Cambialo a privado en GitHub y volvé a probar.');
  if (r.permissions && !r.permissions.push) throw new Error('La clave puede leer pero no escribir. En GitHub, el permiso "Contents" tiene que estar en "Read and write".');
}
export async function configurar(c, pass) {
  await probar(c);
  const salt = crypto.getRandomValues(new Uint8Array(16)), k = await claveDe(pass, salt);
  if (!ls.set(K_CFG, { salt: b64(salt), ...(await cifrar(k, c)) })) throw new Error('Este navegador no deja guardar datos. Probá sin modo incógnito.');
  key = k; con = c; sha = null; await sync(); await copiaLocal();
}
export async function cambiarToken(token) {
  const c = { ...con, token }; await probar(c); const g = ls.get(K_CFG); con = c;
  ls.set(K_CFG, { salt: g.salt, ...(await cifrar(key, c)) }); await sync();
}
export async function entrar(pass) {
  const g = ls.get(K_CFG), k = await claveDe(pass, ub64(g.salt));
  let c; try { c = await descifrar(k, g) } catch { throw new Error('Clave incorrecta.') }
  key = k;
  const d = ls.get(K_DATOS); if (d) try { const o = await descifrar(k, d); db = mezclar(vacio(), o.db).db; sucio = !!o.sucio } catch { }
  con = c; const p = sync(); if (!d) await p;
}
export async function olvidar() { con = null; await escribiendo; key = null; ls.del(K_CFG); ls.del(K_DATOS) }

/* ---------- adjuntos ---------- */
const cache = new Map();
export async function subirAdjunto(file) {
  let b = file, nombre = file.name || 'foto.jpg';
  if (/^image\/(jpeg|png|webp)/.test(file.type)) { const j = await achicar(file, 2000, .82).catch(() => null); if (j && j.size < file.size) { b = j; nombre = nombre.replace(/\.\w+$/, '') + '.jpg' } }
  if (b.size > 15e6) throw new Error('El archivo pesa más de 15 MB.');
  nombre = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').slice(-60);
  const p = `adjuntos/${new Date().getFullYear()}/${uid()}-${nombre}`;
  const r = await gh(`${rp()}/contents/${ruta(p)}`, { method: 'PUT', body: { message: 'Adjunto ' + nombre, content: b64(new Uint8Array(await b.arrayBuffer())) } });
  return { p, n: nombre, sha: r.content.sha, tipo: b.type || 'application/octet-stream', t: b.size };
}
export async function verAdjunto(a) {
  if (!cache.has(a.sha)) cache.set(a.sha, new Blob([await blob(a.sha)], { type: a.tipo }));
  return cache.get(a.sha);
}
export async function achicar(file, max, q) {
  const im = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(im.width, im.height));
  const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', q));
}
export const aDataURL = async b => `data:${b.type};base64,` + b64(new Uint8Array(await b.arrayBuffer()));

/* ---------- página para clientes: se publica cifrada en el repositorio de la página ---------- */
export function nuevoPortal() { return { id: b64u(crypto.getRandomValues(new Uint8Array(12))), key: b64u(crypto.getRandomValues(new Uint8Array(32))) } }
async function shaPortal(id) { try { return (await gh(`${rp(SITIO)}/contents/obra/datos/${id}.json`)).sha } catch (e) { if (e.st === 404) return null; throw e } }
export async function publicar(portal, snap) {
  const c = await cifrar(await claveRaw(ub64u(portal.key)), snap), s = await shaPortal(portal.id);
  try {
    await gh(`${rp(SITIO)}/contents/obra/datos/${portal.id}.json`, { method: 'PUT', body: { message: 'Actualiza una página de cliente', content: b64(utf8(JSON.stringify(c))), ...(s ? { sha: s } : {}) } });
  } catch (e) { if (e.st === 403 || e.st === 404) throw new Error(`Para compartir con clientes, la clave de acceso también tiene que incluir el repositorio ${SITIO.repo} con permiso de escritura.`); throw e }
}
export async function despublicar(portal) {
  const s = await shaPortal(portal.id);
  if (s) await gh(`${rp(SITIO)}/contents/obra/datos/${portal.id}.json`, { method: 'DELETE', body: { message: 'Quita una página de cliente', sha: s } });
}
