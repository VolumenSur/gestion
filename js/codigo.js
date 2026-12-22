// Código urbano por localidad. Valores copiados de las ordenanzas oficiales el 22/12/2026.
// Para corregir o sumar una zona, editar la lista de su localidad.
import { html, n0 } from './core.js';

const z = (c, n, fos, fot, h, x = {}) => ({ c, n, fos, fot, h, ...x });
const TW = { rf: 1.5, rc: 3, sm: 250, lm: 10, hs: 13 }, MULTI = 'Multifamiliar';
export const CODIGOS = {
  trelew: {
    n: 'Trelew', norma: 'Ordenanza 11.701 de Uso del Suelo, con las tablas IV y VI según Ordenanza 14.023 (Boletín Oficial 981, 10/3/2026)', url: 'https://trelew.gob.ar/wp-content/uploads/2026/03/Boletin-981-10-3-26.pdf',
    plano: 'La zona sale del Anexo Gráfico II. Como los límites cambiaron en 2026, pedí el certificado de uso de suelo en Planificación.',
    zonas: [
      z('RE', 'Residencial exclusivo', .35, .7, 9, { hs: 13, rf: 5, rl: 3, rc: 5, viv: 1, sm: 1000, lm: 30 }),
      z('R1', 'Residencial exclusivo', .5, .7, 9, { hs: 13, rf: 3, rc: 3, viv: 1, vivT: '1, más uso complementario de hasta 4 m de altura', sm: 700, lm: 17 }),
      z('R2a', 'Residencial semiexclusivo, densidad baja', .7, 1, 9, { ...TW, viv: 2 }),
      z('R2b', 'Residencial semiexclusivo, densidad media', .7, 1.2, 9, { ...TW, vivT: MULTI, nota: 'El art. 34 del texto de 2012 eliminaba el retiro de frente en R2b, pero la tabla de 2026 marca 1,50 m: confirmalo en Obras Particulares.' }),
      z('R2c', 'Residencial semiexclusivo, densidad media alta', .8, 2, 12, { ...TW, hs: 16, psl: 2.5, pl: 3, vivT: MULTI }),
      z('R2d1', 'Residencial semiexclusivo, densidad media baja', .8, 2, 12, { ...TW, hs: 16, psl: 2.5, pl: 3, vivT: MULTI }),
      z('R2d2', 'Residencial semiexclusivo, densidad media baja', .8, 1.2, 9, { ...TW, vivT: MULTI, nota: 'En la tabla de 2026 esta fila figura sin nombre, debajo de R2d; en el texto anterior es R2d2.' }),
      z('R2e', 'Residencial general agrupado', .8, 1.2, 9, { ...TW, vivT: MULTI }),
      z('R3', 'Residencial general y servicios', .8, 2, 9, { ...TW, vivT: MULTI }),
      z('R4', 'Residencial social y servicios', .7, .5, 6, { hs: 9, rf: 3, rc: 3, viv: 2, sm: 250, lm: 10 }),
      z('R5', 'Residencial a zonificar', .7, 1, 9, { hs: 13, rf: 3, rc: 3, viv: 1, sm: 500, lm: 15 }),
      z('C1', 'Comercial central exclusivo', 1, 4, 22, { hs: 26, psl: 5, pl: 6, hpl: 36, vivT: MULTI, sm: 250, lm: 10 }),
      z('C2', 'Comercial central general', 1, 4, 22, { hs: 26, psl: 5, pl: 6, hpl: 36, vivT: MULTI, sm: 250, lm: 10 }),
      z('C3', 'Comercial', 1, 2, 9, { hs: 13, psl: 2.5, pl: 3, vivT: MULTI, sm: 250, lm: 10 }),
      z('C4', 'Comercial general (incluye C4a)', 1, 4, 22, { hs: 26, psl: 5, pl: 6, hpl: 36, vivT: MULTI, sm: 350, lm: 10 }),
      z('C5', 'Corredor comercial general', .7, 1.5, 9, { hs: 13, psl: 2, pl: 2.5, viv: 1, sm: 450, lm: 12 }),
      z('C6', 'Comercial residencial (incluye C6a)', 1, 2, 12, { hs: 16, psl: 2.5, pl: 3, vivT: MULTI, sm: 300, lm: 10 }),
      z('C7', 'Comercial', .6, 1, 9, { hs: 13, rf: 5, rl: 3, rc: 5, viv: 1, sm: 1000, lm: 20 }),
      z('E', 'Equipamiento', .7, 1, 6, { hs: 9, hpl: 13, rc: 4, viv: 1, sm: 1000, lm: 20, nota: 'El boletín imprime el FOS como "07"; se tomó 0,7.' }),
      z('I1 / I2', 'Industria liviana', .8, 1, 8, { rf: 5, viv: 1, vivT: '1, complementaria del uso principal', sm: 1200, lm: 20 }),
      z('AP', 'Avenida Parque', .2, 1, 9, { hs: 13, rf: 5, rl: 5, rc: 5, viv: 1, nota: 'La tabla da el FOT solo para edificios de perímetro libre. El lote mínimo lo define Planificación.' })
    ],
    coch: (u, d) => d.hp > 10 ? 'Edificio en altura: 1 cada 2 unidades de hasta 90 m² y 1 por unidad más grande. En C1 y C2, sin exigencia hasta 50 m², 1 cada 3 entre 50 y 90 m² y 1 cada 2 si son mayores (Tabla IX).' : `${u} (una por unidad, hasta planta baja y 2 pisos, y 10 m de altura). Módulo de 2,50 × 5,00 m, art. 46.`,
    reglas: {
      todas: ['El FOS y el FOT no cuentan cocheras, balcones con dos lados abiertos separados más de 0,60 m del eje medianero, ni cajas de escalera contra incendio (art. 47).', 'Patios auxiliares hasta 10 m de altura: lado mínimo 3 m y 10 m² (art. 32).', 'La sobrealtura es solo para servicios (tanques, escaleras, máquinas) y va retirada 4 m de la fachada (art. 36).', 'El art. 31 pide que la línea de frente interno quede a 4 m del fondo, y la Tabla VI marca 3 m de contrafrente. Confirmá cuál te exigen.'],
      nueva: ['El retiro de frente tiene que ir parquizado o con tratamiento paisajístico (art. 34).', 'En viviendas unifamiliares o dúplex se puede construir un uso complementario sobre la línea de fondo: hasta 4 m de profundidad y 4 m de altura, dejando 3 m libres con la casa (art. 35).', 'En zonas R2, más de 3 unidades requieren un proyecto particularizado aprobado por Planeamiento (art. 29).'],
      ampliacion: ['Si en el lote hay una sola unidad y la zona admite más, la segunda vivienda no necesita cochera cuando no supera los 90 m² y cumple los indicadores (art. 46).', 'Si el uso existente no se ajusta a la zona, Planeamiento evalúa la ampliación (art. 51.11.2).'],
      reforma: ['Si el uso o la ocupación existentes no se ajustan a la zona, se pueden conservar mientras no generen un conflicto grave, y Planeamiento evalúa la reforma (art. 51.11.2).'],
      regularizacion: ['La Ordenanza 14.243/26 exime de derechos y multas hasta el 31/05/2027. Confirmá que la obra entre en su alcance.']
    }
  },
  rawson: {
    n: 'Rawson y Playa Unión', norma: 'Código Urbano, Ordenanza 9262 (2025), con la Tabla 1 según Ordenanza 9511 (2026)', url: 'https://digesto.hcdrw.gov.ar/?op=digesto&ord=9511',
    plano: 'El plano de zonificación 2026 está en la página de la Ordenanza 9511.',
    zonas: [
      z('CCC', 'Centro cívico comercial', .8, 7, 35, { niv: '10 niveles', rfT: 'Al menos 50 % alineado a la línea municipal en los 2 primeros niveles', vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('R1', 'Residencial mixta', .8, 1.5, 13, { niv: '4 niveles', rfT: 'Al menos 50 % alineado a la línea municipal en los 2 primeros niveles', rc12: 1, vivT: 'Multivivienda', sm: 300, lm: 12 }),
      z('R2', 'Residencial densidad media/baja', .7, 1.3, 10, { niv: '3 niveles', rfT: 'Al menos 50 % alineado a la línea municipal en los 2 primeros niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('R2 avenidas', 'R2 sobre avenida, desde 900 m²', .7, 3, 18, { niv: '6 niveles', rfT: 'Al menos 50 % alineado a la línea municipal en los 2 primeros niveles', rlT: '3 m a partir de los 7 m de altura', rc12: 1, vivT: 'Multivivienda', sm: 900, lm: 20 }),
      z('R3', 'Residencial de interés social', .8, 1.2, 7, { niv: '2 niveles', rc12: 1, viv: 2, sm: 200, lm: 10 }),
      z('R4', 'Residencial Playa Unión y Magagna', .6, 1.5, 9, { niv: '3 niveles', rf: 3, comp: 1, rc12: 1, vivT: 'Multivivienda', sm: 300, lm: 12 }),
      z('R4 El Elsa', 'Residencial El Elsa', .6, 1.5, 7, { niv: '2 niveles', rf: 3, comp: 1, rc12: 1, viv: 1, sm: 300, lm: 12 }),
      z('R5', 'Residencial Barrio Puerto', .8, 1.2, 7, { niv: '2 niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('R6', 'Residencial baja densidad', .7, 1.5, 9, { niv: '3 niveles', rf: 3, comp: 1, rc12: 1, viv: 1, sm: 400, lm: 12 }),
      z('EU', 'Extra urbano', .5, .8, 8, { niv: '2 niveles', rf: 5, rl: 3, rc: 5, viv: 1, sm: 800, lm: 16 }),
      z('CES1', 'Comercial, equipamiento y servicios 1', .8, 6, 27, { niv: '9 niveles', rc12: 1, vivT: 'Multivivienda', sm: 300, lm: 10 }),
      z('CES2', 'Comercial, equipamiento y servicios 2', .8, 3, 15, { niv: '5 niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('CES3', 'Comercial, equipamiento y servicios 3 (avenidas)', .8, 3, 9, { niv: '3 niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('CES4', 'Comercial, equipamiento y servicios 4', .8, 3, 15, { niv: '5 niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('CES5', 'Comercial, equipamiento y servicios 5 (costanera)', .8, 2, 7, { niv: '2 niveles', rc12: 1, vivT: 'Multivivienda', sm: 300, lm: 12 }),
      z('CES6', 'Comercial, equipamiento y servicios 6', .8, 2, 12, { niv: '4 niveles', rc12: 1, vivT: 'Multivivienda', sm: 250, lm: 10 }),
      z('PIR', 'Parque Industrial Rawson', .6, 2, 9, { niv: '2 niveles', rf: 6, rl: 3, rc: 3, viv: 1 })
    ],
    abs: () => .5, absT: 'La mitad del terreno libre tiene que ser absorbente y parquizada (art. 83).',
    coch: u => u <= 4 ? `${u} (una por vivienda, de 2,50 × 6,00 m, art. 71)` : 'Más de 4 unidades: 1 cada 2 si son de hasta 60 m² y 1 cada 1,5 si tienen entre 60 y 90 m² (art. 71). Para unidades más grandes, consultá el artículo.',
    reglas: {
      todas: ['Los aleros y voladizos de más de 0,30 m cuentan para el FOS (art. 83).', 'La Tabla 1 de 2026 pide un fondo del 12 % de la profundidad desde los 6 m de altura, pero el art. 85 habla de 20 % y 5 m como mínimo. Confirmá cuál te exigen.', 'Las zonas de urbanización diferida (UD) y los parques industriales liviano y pesquero requieren un proyecto especial con estudio de impacto.'],
      nueva: ['Si se demuele para hacer obra nueva, el edificio tiene que ajustarse por completo al código actual (art. 93).', 'Donde el retiro de frente es compensable, se puede ocupar hasta el 35 % de su superficie si se libera la misma área detrás; en ese caso la altura máxima baja 3 m (art. 90).', 'En lotes más chicos que el mínimo, el FOS se corrige con la fórmula del art. 83.'],
      ampliacion: ['En edificios aprobados que no cumplen con la zona, solo se aprueban modificaciones que busquen ajustarse al código (art. 93).', 'Si es una ampliación para vivienda en un edificio de uso mixto sin lugar para el auto, no se exige estacionamiento (art. 71).'],
      reforma: ['El código define reformar como modificar un edificio sin aumentar la superficie cubierta.', 'Los edificios aprobados que no cumplen con la zona se pueden mantener como están; solo se aprueban cambios que busquen ajustarse al código (art. 93).'],
      regularizacion: ['Lo construido se compara con los indicadores actuales de la zona. Los edificios aprobados antes del código se rigen por el art. 93.']
    }
  },
  madryn: {
    n: 'Puerto Madryn', norma: 'Código de Planeamiento Urbano, Ordenanza 12.523 (2022), Anexo I b', url: 'https://www.madryn.gob.ar/codigo-de-planeamiento/', cc: true,
    plano: 'El plano de zonificación está en la página oficial del código. Consultá si hubo modificaciones después de 2022.',
    zonas: [
      z('C1', 'Comercial 1', .7, 3, 28.5, { fosC: 1, niv: 'PB + 8', x60: 1, sm: 300, lm: 10 }), z('C2', 'Comercial 2', .7, 2.5, 19.5, { fosC: 1, niv: 'PB + 5', x60: 1, sm: 300, lm: 10 }),
      z('R1a', 'Residencial 1a', .6, 1.5, 13.5, { niv: 'PB + 3', rf: 3, x60: 1, sm: 300, lm: 10 }), z('R1b', 'Residencial 1b', .6, 1.5, 13.5, { niv: 'PB + 3', x60: 1, sm: 300, lm: 10 }),
      z('R2a', 'Residencial 2a', .6, 1.2, 10.5, { niv: 'PB + 2', rf: 3, x60: 1, sm: 300, lm: 10 }), z('R2b', 'Residencial 2b', .6, 1.2, 10.5, { niv: 'PB + 2', x60: 1, sm: 300, lm: 10 }),
      z('R3', 'Residencial 3', .5, 1, 8.5, { niv: 'PB + 1', rf: 3, viv: 1, sm: 375, lm: 12.5 }), z('R4', 'Residencial 4', .5, 1, 9, { niv: 'PB + 2', rf: 3, viv: 2, sm: 375, lm: 12.5 }),
      z('R5', 'Residencial 5', .6, 1, 9, { niv: 'PB + 2', x70: 3, sm: 300, lm: 10 }), z('R6', 'Residencial 6', .6, 1.2, 9, { niv: 'PB + 2', x70: 3, sm: 250, lm: 10 }), z('R7', 'Residencial 7', .7, 1.2, 9, { niv: 'PB + 2', x70: 3, sm: 300, lm: 10 }),
      z('R8a', 'Residencial 8a', .5, .75, 8.5, { niv: 'PB + 1', rf: 3, viv: 1, sm: 500, lm: 12.5 }), z('R8b', 'Residencial 8b', .5, .75, 8.5, { niv: 'PB + 1', rf: 3, viv: 1, sm: 525, lm: 15 }), z('R8c', 'Residencial 8c', .4, .4, 7, { niv: 'PB + 1', rf: 3, rl: 3, viv: 1, sm: 1250, lm: 25, sinCM: 1 }),
      z('R9', 'Residencial 9 (Solana)', .5, 1, 8.5, { niv: 'PB + 1', rf: 3, viv: 1, sm: 375, lm: 12.5 }), z('R10', 'Residencial 10 (Quintas del Mirador)', .2, .2, 8.5, { niv: 'PB + 1', rf: 3, vivT: '1 vivienda, 1 comercio y 1 vivienda de casero de hasta 70 m²', sm: 2500, lm: 50 }),
      z('R11', 'Residencial 11', .6, 1.5, 8.5, { niv: 'PB + 1', rf: 3, viv: 1, sm: 300, lm: 10 }), z('R12', 'Residencial 12', .5, 1, 7, { niv: 'PB + 1', rf: 3, viv: 1, sm: 625, lm: 12.5 }), z('R13', 'Residencial 13', .5, 1, 7, { niv: 'PB + 1', rf: 3, viv: 1, sm: 600, lm: 20 }),
      z('STR', 'Servicio turístico recreativo', .6, 2, 7.5, { fosC: .8, niv: 'PB + 1', rf: 3, x70: 3, sm: 600, lm: 15 })
    ],
    coch: () => 'Se exige según el uso. El requisito está en el Código de Edificación: consultalo en Obras Particulares.',
    reglas: {
      todas: ['El centro libre de manzana se define con el gráfico 4.2.3 de la ordenanza.', 'El FOT no cuenta las cocheras exigidas ni las circulaciones comunes.', 'Los distritos industriales, de ruta, costeros y comerciales especiales no están cargados: usá "Otra localidad o zona".'],
      nueva: ['Los proyectos nuevos tienen que ajustarse por completo al código (art. 2.4.2).'],
      ampliacion: ['Si el uso existente no es conforme con el distrito, el código tiene un régimen propio que limita ampliar (punto 5.5, Usos no conformes).'],
      reforma: ['El código define reformar como modificar un edificio sin aumentar el volumen edificado y sin cambiar el uso.', 'Si cambia el uso sin ampliar, se considera transformación: verificá que el uso nuevo esté permitido en el distrito.'],
      regularizacion: ['Lo que no se ajusta se considera "volumen no conforme". Consultá en Obras Particulares cómo se tramita.']
    }
  },
  trevelin: {
    n: 'Trevelin', norma: 'Plan de Desarrollo Territorial, Ordenanza 2.118/23, Anexo I, Capítulo VII', url: 'https://trevelin.gob.ar/sites/default/files/pdt_2023_-_ord_2118-23_promulgado.pdf',
    plano: 'Las zonas están en el Anexo 1 y el Plano 1 del plan.',
    zonas: [
      z('Central', 'Zona Central', .7, 1.7, 13, { hm: 8.5, perm: .5, dens: 400, sm: 312.5, lm: 12.5 }), z('Residencial 1', 'Multifamiliar, densidad media', .7, 1.2, 11, { hm: 6, perm: .7, dens: 400, sm: 312.5, lm: 12.5 }),
      z('Residencial 2', 'Unifamiliar, densidad baja', .4, .7, 9, { hm: 3.5, perm: .7, dens: 250, rf: 3, sm: 450, lm: 15 }), z('Mixta Industrial', 'Producción y vivienda', .7, 1.2, 11, { hm: 6, perm: .5, dens: 250, sm: 450, lm: 15 }),
      z('Industrial Municipal', 'Producción de baja molestia', .7, 1.2, 11, { hm: 6, perm: .5, sm: 312.5, lm: 12.5 }), z('Parque Industrial', 'Parcelas medianas', .7, .7, 12, { hm: 3.5, perm: .5, sm: 1250, lm: 25 }),
      z('Subrural 1 a 5 ha', 'Vivienda y turismo', .1, .12, 12, { perm: .9, dens: 24, rf: 5, rl: 5, rc: 5, sm: 10000, lm: 50 }), z('Subrural desde 5 ha', 'Vivienda y turismo', .04, .05, 12, { perm: .95, dens: 16, rf: 20, rl: 20, rc: 20, sm: 50000, lm: 120 })
    ],
    abs: (zn, lote) => lote >= 250 ? zn.perm : null, absT: 'Porcentaje del terreno libre que tiene que quedar permeable y parquizado, en lotes desde 250 m² (IV.13).',
    coch: u => u > 1 ? `${Math.ceil(u / 2)} (una cada dos viviendas, IV.32)` : '1 (una por vivienda, IV.32)',
    reglas: {
      todas: ['Los voladizos y aleros de menos de 0,60 m no cuentan para el FOS (IV.11).', 'Para la densidad se cuentan 2 habitantes por dormitorio o monoambiente (IV.18).', 'También se aplica el ángulo de asoleamiento para el volumen edificable (IV.21).'],
      nueva: [], ampliacion: ['El FOT y la densidad se aplican también a las remodelaciones que cambian la superficie o la cantidad de locales (IV.14).', 'Si el uso existente es disconforme con la zona, no se puede ampliar ni reformar sin evaluación previa (V.60).'],
      reforma: ['Si la reforma cambia la superficie o la cantidad de locales, se aplican el FOT y la densidad (IV.14).', 'Si el uso existente es disconforme con la zona, la reforma requiere evaluación previa (V.60).'],
      regularizacion: ['Lo construido se compara con los indicadores actuales de la zona.']
    }
  },
  otra: { n: 'Otra localidad o zona', manual: true, zonas: [], reglas: { todas: ['Estos indicadores los cargaste vos. Guardá la referencia de la ordenanza en Observaciones.'], nueva: [], ampliacion: [], reforma: [], regularizacion: [] } }
};
export const INTERV = [['nueva', 'Obra nueva'], ['ampliacion', 'Ampliación'], ['reforma', 'Reforma sin ampliar'], ['regularizacion', 'Regularización']];
const GEN = {
  nueva: 'Se verifica todo el proyecto: superficies, altura, retiros y cocheras.', ampliacion: 'Lo existente y lo nuevo se suman: el total no puede superar el FOS ni el FOT.',
  reforma: 'Sin superficie nueva, el FOS y el FOT no cambian. Igual conviene saber si lo existente cumple y si el uso está permitido.', regularizacion: 'Se compara lo ya construido con lo que permite la zona, para saber si entra o requiere una excepción.'
};
export function localidadDe(t) { const s = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return /trelew/.test(s) ? 'trelew' : /rawson|playa union|magagna/.test(s) ? 'rawson' : /madryn/.test(s) ? 'madryn' : /trevelin/.test(s) ? 'trevelin' : '' }
export const CAMPOS_NUM = ['lote', 'frente', 'fondo', 'exPB', 'exT', 'nPB', 'nT', 'hp', 'uni', 'calle', 'mFos', 'mFot', 'mH', 'mRf', 'mRl', 'mRc', 'mViv'];

// Datos del trabajo -> zona vigente para el caso (tipología, uso, corredor o carga manual)
export function zonaDe(d) {
  const C = CODIGOS[d.loc]; if (!C) return null;
  if (C.manual) return d.mFos || d.mFot || d.mH ? { c: d.mZona || 'Zona', n: '', fos: d.mFos ? (d.mFos > 1 ? d.mFos / 100 : d.mFos) : null, fot: d.mFot, h: d.mH, rf: d.mRf, rl: d.mRl, rc: d.mRc, viv: d.mViv } : null;
  const b = C.zonas.find(q => q.c === d.zona); if (!b) return null; const r = { ...b, avisos: [] };
  if (d.tip === 'PSL' || d.tip === 'PL') { const k = d.tip === 'PSL' ? 'psl' : 'pl'; if (r[k]) r.fot = r[k]; else r.avisos.push('La tabla no da un FOT para esa tipología en esta zona: se usa el de entre medianeras.'); if (d.tip === 'PL') { if (r.hpl) { r.h = r.hpl; r.hs = r.hpl === 36 ? 40 : null } } }
  if (d.uso === 'mixto' && r.fosC) r.fos = r.fosC;
  if (C.cc && d.cc) { r.fot = +(r.fot * 1.2).toFixed(3); r.h += 3; r.niv = r.niv ? r.niv + ' (+1 por corredor)' : ''; r.rf = 0; if (d.uso === 'mixto') r.fos = 1; r.cor = true }
  if (r.x60 && d.lote) { r.viv = Math.floor(d.lote * r.fot / 60); r.vivT = `${r.viv} (una cada 60 m² edificables)` }
  if (r.x70) { r.viv = r.x70 + (d.lote > r.sm ? Math.floor((d.lote - r.sm) / 70) : 0); r.vivT = `${r.viv} (3, más una cada 70 m² sobre el lote mínimo)` }
  return r;
}
export function evaluar(d) {
  const C = CODIGOS[d.loc], Z = zonaDe(d); if (!Z) return null;
  const ref = d.int === 'reforma', nueva = d.int === 'nueva', L = d.lote || (d.frente && d.fondo ? d.frente * d.fondo : null);
  const pb = (nueva ? 0 : d.exPB || 0) + (ref ? 0 : d.nPB || 0), tot = (nueva ? 0 : d.exT || 0) + (ref ? 0 : d.nT || 0), F = [];
  const fila = (n, lim, act, u, ok) => F.push({ n, lim, act: act ? n0(act, act % 1 ? (u === '' ? 0 : 2) : 0) + (u ? ' ' + u : '') : '', e: act && ok != null ? (ok ? 'Cumple' : 'Excede') : '' });
  const m = v => n0(v, v % 1 ? 1 : 0), eps = .005;
  const sF = Z.fos != null && L ? Z.fos * L : null, sT = Z.fot != null && L ? Z.fot * L : null;
  fila('Ocupación del suelo (FOS)', Z.fos == null ? '—' : n0(Z.fos, 2) + (sF ? ` = ${m(sF)} m²` : ''), pb, 'm²', sF == null ? null : pb <= sF + eps);
  fila('Superficie total (FOT)', Z.fot == null ? '—' : n0(Z.fot, 2) + (sT ? ` = ${m(sT)} m²` : ''), tot, 'm²', sT == null ? null : tot <= sT + eps);
  fila('Altura máxima', [Z.h ? n0(Z.h, Z.h % 1 ? 1 : 0) + ' m' : '—', Z.niv, Z.hs && `sobrealtura de servicios hasta ${Z.hs} m`, Z.hm && `en medianera ${n0(Z.hm, Z.hm % 1 ? 1 : 0)} m`].filter(Boolean).join(' · '), d.hp, 'm', Z.h ? d.hp <= Z.h + eps : null);
  fila('Viviendas por lote', Z.vivT || (Z.viv ? String(Z.viv) : Z.dens && L ? `Densidad ${Z.dens} hab/ha: ${Math.floor(Z.dens * L / 1e4)} habitantes` : '—'), d.uni, '', Z.viv ? d.uni <= Z.viv : null);
  const no = C.manual ? 'Sin cargar' : 'No exige', rfT = Z.rfT || (Z.rf ? n0(Z.rf, Z.rf % 1 ? 2 : 0) + ' m' + (Z.comp ? ' (compensable)' : '') : no), rcT = Z.rc12 ? '12 % de la profundidad' + (d.fondo ? ` = ${n0(d.fondo * .12, 2)} m` : '') + ', desde los 6 m de altura' : Z.rc ? m(Z.rc) + ' m' : d.loc === 'madryn' && !Z.sinCM ? 'Según centro libre de manzana' : no;
  fila('Retiro de frente', rfT); fila('Retiro lateral', Z.rlT || (Z.rl ? m(Z.rl) + ' m' : no)); fila('Retiro de fondo', rcT);
  const kA = C.abs?.(Z, L || 1e9), usado = pb || sF || 0; if (kA && L) fila('Suelo absorbente', `${n0(kA * 100)} % del terreno libre = ${m(kA * Math.max(0, L - usado))} m² como mínimo`);
  if (C.coch && !ref) fila('Cocheras', C.coch(Math.max(1, d.uni || 1), d));
  if (Z.sm) fila('Lote mínimo de la zona', `${m(Z.sm)} m² · ${m(Z.lm)} m de frente`, L, 'm²', null);
  const av = [...(Z.avisos || [])]; if (Z.nota) av.push(Z.nota);
  if (Z.cor) av.push('Corredor comercial: se suma 20 % al FOT, 3 m y un nivel. Verificá que el lote sea frentista al corredor.');
  if (Z.sm && L && L < Z.sm) av.push('El lote es más chico que el mínimo de la zona: suele aceptarse si ya existía, pero no se puede subdividir.');
  if (d.loc === 'trelew' && d.calle && d.tip !== 'PL') { const t = d.calle < 10 ? [6, 10] : d.calle < 15 ? [9, 13] : d.calle < 20 ? [12, 16] : [18, 22]; if (t[0] < Z.h) av.push(`Por el ancho de calle (${m(d.calle)} m), la Tabla VIII limita la altura a ${t[0]} m, con sobrealtura hasta ${t[1]} m.`); if (t[0] < Z.h && d.hp > t[0] + eps && F[2].e === 'Cumple') F[2].e = 'Revisar' }
  if (d.frente && d.fondo && L && Math.abs(d.frente * d.fondo - L) / L > .05) av.push(`Frente por fondo da ${m(d.frente * d.fondo)} m² y cargaste ${m(L)} m². Revisalo si el lote es regular.`);
  let banda = ''; if (d.frente && d.fondo && !d.esq && !Z.rfT) { const a = d.frente - 2 * (Z.rl || 0), b = d.fondo - (Z.rf || 0) - (Z.rc || 0); if (a > 0 && b > 0 && (Z.rf || Z.rl || Z.rc)) banda = `Descontados los retiros en metros queda una franja edificable de ${n0(a, 2)} × ${n0(b, 2)} m (${m(a * b)} m²).` }
  if (banda && sF) banda += sF < (d.frente - 2 * (Z.rl || 0)) * (d.fondo - (Z.rf || 0) - (Z.rc || 0)) ? ' Dentro de ella, el límite lo pone el FOS.' : ' La franja limita más que el FOS.';
  return { C, Z, F, av, banda, L, restaPB: sF == null ? null : sF - pb, restaT: sT == null ? null : sT - tot, pb, tot, excede: F.filter(f => f.e === 'Excede').map(f => f.n) };
}
const colr = e => e === 'Cumple' ? 'ok' : e === 'Excede' ? 'mal' : e === 'Revisar' ? 'av' : '';
export function resumenCodigo(d) { const r = evaluar(d); return r ? { t: `${r.C.manual ? d.mLoc || 'Otra localidad' : r.C.n} · ${r.Z.c}`, i: INTERV.find(x => x[0] === d.int)?.[1] || '', r } : null }

export function vistaCodigo(d) {
  const C = CODIGOS[d.loc], r = evaluar(d); if (!C) return html`<p class="vacio">Elegí la localidad y la zona.</p>`;
  if (!r) return html`<p class="vacio">${C.manual ? 'Cargá al menos el FOS, el FOT o la altura.' : 'Elegí la zona para ver qué permite el código.'}</p>${C.manual ? '' : tablaZonas(d)}`;
  const { Z, F } = r, reg = [GEN[d.int], ...(C.reglas[d.int] || []), ...C.reglas.todas].filter(Boolean), hay = F.some(f => f.act);
  return html`<div class="cod"><p class="fuente"><b>${C.manual ? d.mLoc || 'Localidad sin nombre' : C.n} · ${Z.c}</b>${Z.n ? ' · ' + Z.n : ''} · ${INTERV.find(x => x[0] === d.int)?.[1]}${d.conf ? ' · zona confirmada' : ''}</p>
  ${r.L ? html`<div class="kpis"><div class="kpi"><span>Se puede ocupar</span><b>${Z.fos != null ? n0(Z.fos * r.L, 1) + ' m²' : '—'}</b><small>en planta (FOS)</small></div><div class="kpi"><span>Se puede construir</span><b>${Z.fot != null ? n0(Z.fot * r.L, 1) + ' m²' : '—'}</b><small>en total (FOT)</small></div>${r.tot && r.restaT != null ? html`<div class="kpi"><span>${r.restaT >= 0 ? 'Quedan disponibles' : 'Se pasa por'}</span><b>${n0(Math.abs(r.restaT), 1)} m²</b><small>de FOT</small></div>` : ''}${r.pb && r.restaPB != null ? html`<div class="kpi"><span>${r.restaPB >= 0 ? 'Quedan disponibles' : 'Se pasa por'}</span><b>${n0(Math.abs(r.restaPB), 1)} m²</b><small>de FOS</small></div>` : ''}</div>` : html`<p class="vacio">Cargá la superficie del lote para calcular los metros.</p>`}
  <div class="scroll"><table class="tb"><thead><tr><th>Indicador</th><th>Lo que permite</th>${hay ? html`<th>${d.int === 'reforma' || d.int === 'regularizacion' ? 'Existente' : 'Proyecto'}</th><th></th>` : ''}</tr></thead><tbody>${F.map(f => html`<tr><td>${f.n}</td><td>${f.lim}</td>${hay ? html`<td>${f.act}</td><td>${f.e ? html`<span class="et ${colr(f.e)}">${f.e}</span>` : ''}</td>` : ''}</tr>`)}</tbody></table></div>
  ${r.banda ? html`<p style="margin-top:10px">${r.banda}</p>` : ''}
  ${r.av.length ? html`<section><h3>Para revisar</h3><ul class="lst">${r.av.map(a => html`<li>${a}</li>`)}</ul></section>` : ''}
  <section><h3>Qué tener en cuenta</h3><ul class="lst">${reg.map(a => html`<li>${a}</li>`)}</ul></section>
  ${d.nom || d.obs ? html`<section><h3>Datos del lote</h3>${d.nom ? html`<p>Nomenclatura: ${d.nom}</p>` : ''}${d.obs ? html`<p class="tx">${d.obs}</p>` : ''}</section>` : ''}
  <p class="nota">${C.norma ? html`Fuente: <a href="${C.url}" target="_blank" rel="noopener">${C.norma}</a>, consultada el 22/12/2026. ${C.plano} ` : ''}Es una verificación preliminar: la zona y los valores definitivos los certifica el municipio.</p>${C.manual ? '' : tablaZonas(d)}</div>`;
}
const tablaZonas = d => html`<details class="noimp" style="margin-top:14px"><summary>Comparar todas las zonas de ${CODIGOS[d.loc].n}</summary><div class="scroll"><table class="tb"><thead><tr><th>Zona</th><th class="n">FOS</th><th class="n">FOT</th><th class="n">Altura</th><th class="n">Frente</th><th class="n">Fondo</th><th>Viviendas</th></tr></thead><tbody>${CODIGOS[d.loc].zonas.map(q => html`<tr><td><b>${q.c}</b> <small>${q.n}</small></td><td class="n">${n0(q.fos, 2)}</td><td class="n">${n0(q.fot, 2)}</td><td class="n">${n0(q.h, q.h % 1 ? 1 : 0)} m</td><td class="n">${q.rfT ? 'alineado' : q.rf ? n0(q.rf, q.rf % 1 ? 2 : 0) + ' m' : '—'}</td><td class="n">${q.rc12 ? '12 %' : q.rc ? n0(q.rc) + ' m' : '—'}</td><td>${q.vivT || q.viv || (q.x60 ? '1 cada 60 m²' : q.x70 ? '3 o más' : q.dens ? q.dens + ' hab/ha' : '—')}</td></tr>`)}</tbody></table></div></details>`;
