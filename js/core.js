// Utilidades compartidas entre el sistema de gestión y la página de clientes
class Raw { constructor(s) { this.s = s } toString() { return this.s } }
export const raw = s => new Raw(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : (v == null || v === false || v === true) ? '' : esc(v);
// Plantilla que escapa todo lo que no sea html`` o raw()
export const html = (st, ...v) => new Raw(st.reduce((a, s, i) => a + s + (i < v.length ? out(v[i]) : ''), ''));

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const hoy = () => iso(new Date());
export const sumaDias = (f, n) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() + Number(n || 0)); return iso(d) };
export const fecha = f => f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : '';
export const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

// "1.200.000,50", "1200000.5" y "1200000" se leen bien
export function num(s) {
  if (typeof s === 'number') return s;
  s = String(s ?? '').replace(/[^\d.,-]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s); return Number.isFinite(n) ? n : null;
}
export const n0 = (v, d = 0) => v == null || Number.isNaN(v) ? '—' : Number(v).toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const plata = (v, m = 'ARS') => (m === 'USD' ? 'USD ' : '$ ') + n0(v, v % 1 ? 2 : 0);
// {ARS: x, USD: y} -> "$ x + USD y"
export const totales = t => { const p = ['ARS', 'USD'].filter(m => t[m]).map(m => plata(t[m], m)); return p.length ? p.join(' + ') : '$ 0' };
export const sumar = (list, f = x => x.monto) => list.reduce((a, x) => { const m = x.moneda || 'ARS'; a[m] = (a[m] || 0) + (Number(f(x)) || 0); return a }, {});

export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s) };
export const ub64 = t => Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0));
export const b64u = u8 => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const ub64u = t => ub64(t.replace(/-/g, '+').replace(/_/g, '/'));
export const utf8 = s => new TextEncoder().encode(s), deutf8 = u => new TextDecoder().decode(u);

export async function claveDe(pass, salt) {
  const base = await crypto.subtle.importKey('raw', utf8(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export const claveRaw = u8 => crypto.subtle.importKey('raw', u8, 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function cifrar(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, utf8(JSON.stringify(obj)));
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
export async function descifrar(key, o) {
  return JSON.parse(deutf8(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(o.iv) }, key, ub64(o.ct))));
}

export const LOGO = raw('<svg viewBox="10 16 308 294" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M277 89 21 251M49 98 306 243M165 27 163 299M275 89 278 228M279 222 162 297M233 199 115 270M50 99 52 235M163 28 50 97M103 196 174 236M51 231 121 270M104 127 107 200M108 199 154 227M166 231 165 282M230 157 229 203"/></svg>');
export const ESTUDIO = { nombre: 'Volumen Sur', bajada: 'estudio de arquitectura', firma: 'Arq. Agustín Weinberg', mat: 'MP 1087', dir: 'Belgrano 247, Local 3, Trelew, Chubut', wa: '5492805092204', tel: '280 509-2204', web: 'volumensur.com.ar' };
