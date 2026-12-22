// Trámites por tipo de intervención, en orden cronológico.
// Trelew: documentación del instructivo municipal "Visado Digital". Los días hábiles son estimaciones para ajustar.
// Fila: [clave, grupo, título, quién, días, después de, nota, obligatorio]
const T = [
  ['contrato', 'Documentación', 'Firmar contrato y encomienda con el comitente', 'Estudio', 2, [], 'Define tareas, honorarios y quién paga tasas y visados.'],
  ['habil', 'Documentación', 'Certificado de Habilitación Profesional', 'Colegio de Arquitectos', 2, ['contrato'], '', 1],
  ['titulo', 'Documentación', 'Reunir título, datos catastrales y DNI', 'Comitente', 3, ['contrato'], 'Incluí el número de padrón: el visado digital lo usa para nombrar los archivos.'],
  ['zona', 'Documentación', 'Confirmar zonificación e indicadores', 'Municipio', 5, ['titulo'], 'Cargalos en Código urbano.'],
  ['dominial', 'Documentación', 'Planilla de Situación Dominial y Catastral', 'Municipio', 3, ['titulo'], '', 1],
  ['tributaria', 'Documentación', 'Planilla de Situación Tributaria', 'Municipio', 3, ['titulo'], '', 1],
  ['mensura', 'Documentación', 'Certificado de amojonamiento o mensura vigente', 'Agrimensor', 10, ['titulo'], '', 1],
  ['linea', 'Documentación', 'Certificado de Línea y Nivel', 'Municipio', 5, ['mensura'], ''],
  ['factE', 'Documentación', 'Pedir factibilidad eléctrica', 'Cooperativa', 10, ['titulo'], ''],
  ['redAC', 'Documentación', 'Pedir informe de estado de la red de agua y cloacas', 'Cooperativa', 5, ['titulo'], ''],
  ['relev', 'Planos', 'Relevamiento de lo construido', 'Estudio', 3, ['titulo'], ''],
  ['pGral', 'Planos', 'Plano general de obra', 'Estudio', 10, ['zona', 'relev'], '', 1],
  ['pTas', 'Planos', 'Planilla de Tasación', 'Estudio', 2, ['pGral'], ''],
  ['memoria', 'Planos', 'Memoria descriptiva de las tareas', 'Estudio', 2, ['pGral'], ''],
  ['pEst', 'Planos', 'Plano de estructura', 'Estudio', 7, ['pGral'], '', 1],
  ['pSan', 'Planos', 'Plano sanitario', 'Estudio', 4, ['pGral', 'redAC'], 'Necesita la aprobación de la cooperativa antes de la entrega final.'],
  ['pEle', 'Planos', 'Plano eléctrico', 'Estudio', 3, ['pGral', 'factE'], ''],
  ['colegio', 'Permiso', 'Presentar encomienda y planos para visado del Colegio', 'Colegio de Arquitectos', 4, ['pGral', 'pEst'], 'Confirmá con el Colegio si visa antes o después del visado municipal.'],
  ['envio', 'Permiso', 'Enviar los planos en PDF al visado digital', 'Municipio', 1, ['colegio', 'pGral', 'pEst', 'pEle', 'pSan', 'memoria', 'pTas'], 'A visadodigital@trelew.gov.ar, un archivo por plano, a escala y a 600 dpi. Asunto: número de padrón y {ASUNTO}.'],
  ['carpeta', 'Permiso', 'Presentar la carpeta de obra', 'Municipio', 1, ['envio', 'dominial', 'tributaria', 'mensura', 'linea', 'habil', 'factE'], 'En el mostrador de Obras Particulares. Si está completa, se asigna el número de expediente.'],
  ['visado', 'Permiso', 'Visado y correcciones', 'Municipio', 15, ['carpeta'], 'Si sale observado, se corrige y se reenvía por mail con el asunto "padrón CORRECCIÓN".'],
  ['aprSan', 'Permiso', 'Aprobación del plano sanitario', 'Cooperativa', 10, ['visado'], 'El visado de otros organismos se pide una vez que el plano tiene VISADO OK.'],
  ['copias', 'Permiso', 'Entregar la versión final y las copias en papel', 'Municipio', 2, ['visado', 'aprSan'], 'El municipio se queda con dos copias en color.'],
  ['derechos', 'Permiso', 'Pagar los derechos {DERECHOS}', 'Comitente', 2, ['copias'], ''],
  ['retiro', 'Permiso', 'Retirar el plano {APROBADO}', 'Municipio', 5, ['derechos'], ''],
  ['seguros', 'Inicio de obra', 'Seguros, ART, higiene y seguridad y cartel de obra', 'Contratista', 3, ['retiro'], ''],
  ['conex', 'Inicio de obra', 'Pedir conexión de obra: luz y agua', 'Cooperativa', 10, ['retiro'], 'Para agua y cloacas piden los planos sanitarios aprobados.'],
  ['obra', 'Obra', 'Ejecución de la obra', 'Contratista', 180, ['seguros', 'conex'], 'Ajustá la duración o dividila en actividades.'],
  ['conforme', 'Final de obra', 'Plano conforme a obra y Planilla de Tasación', 'Estudio', 10, ['obra'], 'Se ingresan en el expediente aprobado, con la Planilla de Situación Tributaria.'],
  ['final', 'Final de obra', 'Solicitud de Final de Obra', 'Municipio', 10, ['conforme'], '']
];
const FUERA = {
  nueva: ['pTas', 'relev', 'memoria'],
  ampliacion: ['pTas', 'memoria', 'linea', 'factE', 'redAC', 'pSan', 'aprSan', 'conex'],
  reforma: ['pTas', 'linea', 'factE', 'redAC', 'pEst', 'pSan', 'pEle', 'aprSan', 'conex'],
  regularizacion: ['memoria', 'linea', 'factE', 'redAC', 'pEst', 'pSan', 'pEle', 'aprSan', 'conex', 'seguros', 'obra', 'conforme', 'final']
};
const DIAS = { ampliacion: { obra: 90, pGral: 8 }, reforma: { obra: 45, pGral: 5 }, regularizacion: { pGral: 5 } };
export const FUENTE = { url: 'https://trelew.gob.ar/wp-content/uploads/2025/03/VISADO-DIGITAL.pdf', t: 'instructivo de Visado Digital de la Municipalidad de Trelew' };

export function tramitesDe(int, loc) {
  const fuera = new Set(FUERA[int] || FUERA.nueva), tw = loc === 'trelew', reg = int === 'regularizacion', quedan = T.filter(f => !fuera.has(f[0]));
  const txt = s => s.replace('{ASUNTO}', { nueva: 'OBRA NUEVA', ampliacion: 'AMPLIACIÓN', reforma: 'REFACCIÓN', regularizacion: 'RELEVAMIENTO' }[int]).replace('{DERECHOS}', reg ? 'de regularización' : 'de construcción').replace('{APROBADO}', reg ? 'registrado' : 'aprobado');
  return quedan.map(([k, grupo, titulo, quien, dias, tras, nota, ob]) => {
    let tt = txt(titulo), nt = txt(nota);
    if (!tw) { // fuera de Trelew: mismos pasos, sin datos propios de ese municipio
      if (k === 'envio') { tt = 'Presentar los planos para visado previo'; nt = '' } if (['titulo', 'carpeta', 'visado', 'aprSan', 'copias', 'conex', 'conforme'].includes(k)) nt = '';
    }
    if (ob && tw) nt = [nt, 'Requisito mínimo para ingresar el trámite.'].filter(Boolean).join(' ');
    return { k, grupo, titulo: tt, quien, dias: DIAS[int]?.[k] ?? dias, tras: tras.filter(p => !fuera.has(p)), notas: nt };
  });
}
