// SPDX-License-Identifier: AGPL-3.0-or-later
// Conversión inicial y sin dependencias del formato de texto .aulac a un proyecto LaTeX.
export function escapeTex(text) {
  const map = { '%': '\\%', '_': '\\_', '&': '\\&', '#': '\\#', '$': '\\$', '{': '\\{', '}': '\\}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}', '\\': '\\textbackslash{}' };
  return String(text).replace(/[%_&#${}~^\\]/g, (c) => map[c]);
}

function lineaTex(linea) {
  const encabezado = /^(#{1,6})\s+(.+)$/.exec(linea);
  if (encabezado) return `\\${['section', 'subsection', 'subsubsection', 'paragraph', 'subparagraph', 'subparagraph'][encabezado[1].length - 1]}{${escapeTex(encabezado[2])}}`;
  const elemento = /^\s*[-*+]\s+(.+)$/.exec(linea);
  if (elemento) return `\\begin{itemize}\n\\item ${escapeTex(elemento[1])}\n\\end{itemize}`;
  const numerado = /^\s*\d+\.\s+(.+)$/.exec(linea);
  if (numerado) return `\\begin{enumerate}\n\\item ${escapeTex(numerado[1])}\n\\end{enumerate}`;
  if (!linea.trim()) return '';
  return escapeTex(linea.trim());
}

export function exportarTex(texto, nombre = 'Documento AULA-C', { enlaces = [] } = {}) {
  const fuente = String(texto).replace(/\r\n?/g, '\n');
  const partes = fuente.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)([\s\S]*)$/);
  const cuerpo = partes ? partes[2] : fuente;
  const subtitulo = partes?.[1].match(/^\s*subtitulo:\s*(.+)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g, '');
  const titulo = subtitulo || cuerpo.match(/^#\s+(.+)$/m)?.[1] || nombre;
  const bloques = [];
  let codigo = false;
  let lineasCodigo = [];
  for (const linea of cuerpo.split('\n')) {
    if (/^\s*```/.test(linea)) {
      if (codigo) { bloques.push(`\\begin{verbatim}\n${lineasCodigo.join('\n')}\n\\end{verbatim}`); lineasCodigo = []; }
      codigo = !codigo;
    } else if (codigo) lineasCodigo.push(linea);
    else bloques.push(lineaTex(linea.replace(/\{\{enlace:([A-Za-z][A-Za-z0-9_]*)\}\}/g, (_, id) => {
      const e = enlaces.find(e => e.id === id);
      if (e?.reporte.tipo !== 'valor' || !Number.isFinite(e.estado?.actual)) throw new Error(`No se puede exportar el enlace ${id}: falta un valor vigente.`);
      return String(e.estado.actual) + (e.reporte.unidad ? ` ${e.reporte.unidad}` : '');
    })));
  }
  if (lineasCodigo.length) bloques.push(`\\begin{verbatim}\n${lineasCodigo.join('\n')}\n\\end{verbatim}`);
  const main = [
    '\\documentclass[12pt]{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage[T1]{fontenc}',
    '\\usepackage[spanish,mexico]{babel}',
    '\\usepackage{geometry}',
    '\\geometry{letterpaper,margin=2.5cm}',
    '\\usepackage{amsmath}',
    '\\title{' + escapeTex(titulo) + '}',
    '\\begin{document}',
    '\\maketitle',
    '\\input{datos/datos.tex}',
    bloques.filter(Boolean).join('\n\n'),
    '\\end{document}',
    '',
  ].join('\n');
  const nombreProyecto = String(nombre).replace(/\.aulac(?:\.md)?$/i, '') || 'Documento AULA-C';
  const procedencia = { version: 1, formato: '.aulac', archivo: String(nombre), exportado: new Date().toISOString() };
  return {
    nombre: nombreProyecto,
    principal: 'main.tex',
    archivos: [
      { ruta: 'aulac.json', contenido: JSON.stringify({ version_esquema: 1, formato_origen: '.aulac', nombre: nombreProyecto }, null, 2) + '\n' },
      { ruta: 'main.tex', contenido: main },
      { ruta: 'datos/datos.tex', contenido: '% Datos derivados del documento AULA-C.\n' },
      { ruta: 'datos/PROCEDENCIA.json', contenido: JSON.stringify(procedencia, null, 2) + '\n' },
    ],
  };
}
