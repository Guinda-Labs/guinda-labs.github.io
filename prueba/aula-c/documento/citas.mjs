// Módulo puro: los diagnósticos son datos para que el visor decida cómo mostrarlos.
export const NORMAS = ['apa', 'ieee'];
const CAMPOS = new Set('clave tipo autores anio titulo revista editorial volumen numero paginas edicion ciudad doi url sitio consultado libro editores'.split(' '));
const ALIAS = { año: 'anio', título: 'titulo', vol: 'volumen', no: 'numero', pp: 'paginas', edición: 'edicion' };
const TIPOS = { artículo: 'articulo', capítulo: 'capitulo', 'pagina web': 'web', 'página web': 'web' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const comparar = (a, b) => String(a).localeCompare(String(b), 'es', { sensitivity: 'base' });
const paginas = (s) => String(s ?? '').replace(/([a-z\d])\s*[-–—]\s*(?=[a-z\d])/gi, '$1–');
const prefijoPaginas = (s) => /[a-z\d]\s*(?:[-–—,]|\s+a\s+)\s*[a-z\d]/i.test(String(s ?? '')) ? 'pp.' : 'p.';
const personas = (s) => s.split(';').map((p) => p.trim()).filter(Boolean).map((p) => {
  const coma = p.indexOf(',');
  return coma < 0 ? { corporativo: p } : { apellidos: p.slice(0, coma).trim(), iniciales: p.slice(coma + 1).trim() };
});

export function parseReferencias(lineas, lineaBase = 1) {
  const entradas = [], diagnosticos = [], claves = new Set();
  let entrada;
  const diagnostico = (nivel, linea, mensaje) => diagnosticos.push({ nivel, linea, mensaje });
  for (const [i, texto] of lineas.entries()) {
    const linea = lineaBase + i;
    if (!texto.trim()) continue;
    const inicio = /^\s*-\s*(.*)$/.exec(texto);
    if (inicio) {
      entrada = { clave: '', tipo: '', autores: [], editores: [], linea };
      entradas.push(entrada);
    }
    const campo = /^(?:\s*-\s*|\s+)([^:]+):\s*(.*)$/.exec(texto);
    if (!entrada || !campo) {
      diagnostico('error', linea, 'Línea de referencia no entendida');
      continue;
    }
    const nombre = campo[1].trim().toLowerCase();
    const k = ALIAS[nombre] || nombre;
    let valor = campo[2].trim();
    if (!CAMPOS.has(k)) {
      diagnostico('aviso', linea, `Campo desconocido: ${nombre}`);
      continue;
    }
    if (k === 'tipo') valor = TIPOS[valor.toLowerCase()] || valor.toLowerCase();
    if (k === 'doi') valor = valor.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '');
    entrada[k] = k === 'autores' || k === 'editores' ? personas(valor) : valor;
  }
  for (const e of entradas) {
    if (!e.clave) diagnostico('error', e.linea, 'Entrada sin clave');
    else if (claves.has(e.clave)) diagnostico('error', e.linea, `Clave repetida: ${e.clave}`);
    claves.add(e.clave);
    if (!['articulo', 'libro', 'web', 'capitulo'].includes(e.tipo)) diagnostico('error', e.linea, `Tipo desconocido: ${e.tipo}`);
  }
  return { entradas, diagnosticos };
}

export const RE_CITA = /\[@[^\s\[\];,@]+(?:\s*,\s*[^\[\];]+)?(?:\s*;\s*@[^\s\[\];,@]+(?:\s*,\s*[^\[\];]+)?)*\s*\]/g;

export function leerCita(texto) {
  if (!/^\[.*\]$/.test(texto)) return [];
  const items = texto.slice(1, -1).split(';').map((parte) => /^\s*@([^\s,@\[\];]+)\s*(?:,\s*(.+?))?\s*$/.exec(parte));
  return items.every(Boolean) ? items.map((m) => ({ clave: m[1], loc: m[2]?.trim() || '' })) : [];
}

const nombreAutor = (p) => p.corporativo || p.apellidos || '';
const primerAutor = (e) => nombreAutor((e.autores || [])[0] || {}) || e.titulo || '';
const ordenAPA = (a, b) => comparar(primerAutor(a), primerAutor(b)) || comparar(a.anio || '', b.anio || '') || comparar(a.titulo || '', b.titulo || '');

export function prepararCitas(textos, entradas, norma) {
  const estado = { norma, numeros: new Map(), citadas: new Set(), sufijos: new Map() };
  for (const texto of textos) {
    // Una copia evita que lastIndex de la expresión exportada afecte al documento siguiente.
    for (const m of texto.matchAll(new RegExp(RE_CITA.source, 'g'))) {
      for (const { clave } of leerCita(m[0])) {
        estado.citadas.add(clave);
        if (norma === 'ieee' && entradas.some((e) => e.clave === clave) && !estado.numeros.has(clave)) estado.numeros.set(clave, estado.numeros.size + 1);
      }
    }
  }
  if (norma === 'ieee') {
    for (const e of entradas) if (!estado.numeros.has(e.clave)) estado.numeros.set(e.clave, estado.numeros.size + 1);
  } else {
    const grupos = [];
    for (const e of entradas) {
      estado.sufijos.set(e.clave, '');
      // Las iniciales distinguen personas que comparten los mismos apellidos.
      const identidad = (r) => r.autores?.length ? persona(r.autores[0]) : r.titulo || '';
      let grupo = grupos.find((g) => comparar(identidad(g[0]), identidad(e)) === 0 && String(g[0].anio || '') === String(e.anio || ''));
      if (!grupo) grupos.push(grupo = []);
      grupo.push(e);
    }
    for (const grupo of grupos) if (grupo.length > 1) {
      grupo.sort((a, b) => comparar(a.titulo || '', b.titulo || '')).forEach((e, i) => {
        let sufijo = '', n = i + 1;
        while (n) { n--; sufijo = String.fromCharCode(97 + n % 26) + sufijo; n = Math.floor(n / 26); }
        estado.sufijos.set(e.clave, sufijo);
      });
    }
  }
  return estado;
}

const unir = (nombres) => nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`;
const persona = (p, inverso = false) => p.corporativo || (inverso ? [p.iniciales, p.apellidos] : [p.apellidos, p.iniciales]).filter(Boolean).join(inverso ? ' ' : ', ');
function autoresAPA(autores = []) {
  const nombres = autores.map((p) => persona(p));
  return nombres.length > 20 ? `${nombres.slice(0, 19).join(', ')}, …, ${nombres.at(-1)}` : unir(nombres);
}
function autoresIEEE(autores = []) {
  return autores.length > 6 ? `${persona(autores[0], true)} et al.` : unir(autores.map((p) => persona(p, true)));
}
const anioAPA = (e, estado) => `${e.anio || 's. f.'}${estado?.sufijos.get(e.clave) || ''}`;

export function formatearCita(items, estado, entradas) {
  const datos = items.map((item) => ({ ...item, entrada: entradas.find((e) => e.clave === item.clave) }));
  // IEEE: varias citas en un corchete van en orden numérico ascendente ([2], [3]).
  if (estado.norma === 'ieee') return datos.sort((a, b) => (estado.numeros.get(a.clave) ?? Infinity) - (estado.numeros.get(b.clave) ?? Infinity)).map((d) => `[${estado.numeros.get(d.clave) ?? '@' + d.clave}${d.loc ? ', ' + paginas(d.loc) : ''}]`).join(', ');
  datos.sort((a, b) => a.entrada && b.entrada ? ordenAPA(a.entrada, b.entrada) : comparar(a.clave, b.clave));
  return '(' + datos.map((d) => {
    if (!d.entrada) return `@${d.clave}${d.loc ? ', ' + paginas(d.loc) : ''}`;
    const e = d.entrada, autores = e.autores || [];
    const autor = autores.length > 2 ? `${nombreAutor(autores[0])} et al.` : unir(autores.map(nombreAutor)) || e.titulo || e.clave;
    return `${autor}, ${anioAPA(e, estado)}${d.loc ? ', ' + paginas(d.loc) : ''}`;
  }).join('; ') + ')';
}

const punto = (s) => !s || /[.!?]$/.test(s) ? s : s + '.';
function edicion(e) {
  const valor = String(e.edicion || '').trim();
  if (!valor || /^1(?:\D|$)/.test(valor)) return '';
  return /^\d+$/.test(valor) ? `${valor}.ª ed.` : /ed\.$/.test(valor) ? valor : `${valor} ed.`;
}
const enlace = (e) => e.doi ? `https://doi.org/${String(e.doi).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')}` : e.url || '';
function fechaConsulta(valor) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor || '');
  if (!m) return valor || '';
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fecha = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return fecha.getUTCFullYear() === +m[1] && fecha.getUTCMonth() === +m[2] - 1 && fecha.getUTCDate() === +m[3] ? `${+m[3]} de ${meses[+m[2] - 1]} de ${m[1]}` : valor;
}

export function formatearReferencia(entrada, norma, estado) {
  // Se escapa cada dato antes de añadir el único marcado permitido: cursivas.
  const e = Object.fromEntries(Object.entries(entrada).map(([k, v]) => [k, typeof v === 'string' ? esc(v) : v]));
  const italica = (s) => s ? `<i>${s}</i>` : '';
  const ed = esc(edicion(entrada)), pp = esc(paginas(entrada.paginas)), prefijo = prefijoPaginas(entrada.paginas);
  if (norma === 'apa') {
    const autores = esc(autoresAPA(entrada.autores));
    const inicio = `${autores ? punto(autores) + ' ' : ''}(${esc(anioAPA(entrada, estado))}).`;
    let cuerpo;
    if (e.tipo === 'articulo') {
      const revista = [italica(e.revista), e.volumen ? italica(e.volumen) + (e.numero ? `(${e.numero})` : '') : e.numero ? `(${e.numero})` : '', pp].filter(Boolean).join(', ');
      cuerpo = [punto(e.titulo || ''), punto(revista)].filter(Boolean).join(' ');
    } else if (e.tipo === 'libro') {
      cuerpo = `${italica(e.titulo)}${ed ? ` (${ed})` : ''}.` + (e.editorial ? ` ${punto(e.editorial)}` : '');
    } else if (e.tipo === 'capitulo') {
      const editores = esc(unir((entrada.editores || []).map((p) => persona(p, true))));
      cuerpo = `${punto(e.titulo || '')} En ${editores ? `${editores} (${entrada.editores.length > 1 ? 'Eds.' : 'Ed.'}), ` : ''}${italica(e.libro)}${pp ? ` (${prefijo} ${pp})` : ''}.` + (e.editorial ? ` ${punto(e.editorial)}` : '');
    } else {
      const mismo = (entrada.autores || []).length === 1 && comparar(nombreAutor(entrada.autores[0]), entrada.sitio || '') === 0;
      cuerpo = `${italica(e.titulo)}.` + (e.sitio && !mismo ? ` ${punto(e.sitio)}` : '');
    }
    return `${inicio} ${cuerpo}${enlace(entrada) ? ' ' + esc(enlace(entrada)) : ''}`;
  }
  const autores = esc(autoresIEEE(entrada.autores));
  const inicio = autores ? `${autores}, ` : '';
  if (e.tipo === 'articulo') {
    const datos = [italica(e.revista), e.volumen ? `vol. ${e.volumen}` : '', e.numero ? `no. ${e.numero}` : '', pp ? `${prefijo} ${pp}` : '', e.anio, e.doi ? `doi: ${e.doi}` : e.url].filter(Boolean);
    return inicio + `“${e.titulo || ''},”` + (datos.length ? ' ' + datos.join(', ') : '') + '.';
  }
  const lugar = e.ciudad && e.editorial ? `${e.ciudad}: ${e.editorial}` : e.ciudad || e.editorial;
  if (e.tipo === 'libro') return inicio + italica(e.titulo) + (ed ? `, ${ed} ` : '. ') + [lugar, e.anio].filter(Boolean).join(', ') + '.';
  if (e.tipo === 'capitulo') {
    const editores = esc(unir((entrada.editores || []).map((p) => persona(p, true))));
    return inicio + `“${e.titulo || ''},” en ${italica(e.libro)}` + (editores ? `, ${editores}, ${entrada.editores.length > 1 ? 'Eds.' : 'Ed.'}` : '.') + ' ' + [lugar, e.anio, pp ? `${prefijo} ${pp}` : ''].filter(Boolean).join(', ') + '.';
  }
  return inicio + `“${e.titulo || ''},”` + (e.sitio ? ` ${e.sitio}` : '') + (e.anio ? `${e.sitio ? ',' : ''} ${e.anio}` : '') + '.' + (e.consultado ? ` Consultado: ${esc(fechaConsulta(entrada.consultado))}.` : '') + (e.url ? ` [En línea]. Disponible: ${e.url}` : '');
}

export function listaReferencias(entradas, estado) {
  const orden = [...entradas].sort(estado.norma === 'ieee' ? (a, b) => (estado.numeros.get(a.clave) ?? Infinity) - (estado.numeros.get(b.clave) ?? Infinity) : ordenAPA);
  return orden.map((e) => ({ clave: e.clave, numero: estado.norma === 'ieee' ? estado.numeros.get(e.clave) ?? null : null, html: formatearReferencia(e, estado.norma, estado) }));
}

const OBLIGATORIOS = {
  apa: { articulo: 'autores anio titulo revista volumen', libro: 'autores anio titulo editorial', web: 'titulo url', capitulo: 'autores anio titulo libro editorial paginas' },
  ieee: { articulo: 'autores titulo revista volumen anio', libro: 'autores titulo ciudad editorial anio', web: 'titulo url consultado', capitulo: 'autores titulo libro ciudad editorial anio' }
};
export function revisarCitas(estado, entradas, citasEncontradas) {
  const diagnosticos = [];
  for (const cita of citasEncontradas) if (!entradas.some((e) => e.clave === cita.clave)) diagnosticos.push({ nivel: 'error', linea: cita.linea, mensaje: `Cita sin referencia: @${cita.clave}` });
  for (const e of entradas) {
    if (!estado.citadas.has(e.clave)) diagnosticos.push({ nivel: 'aviso', linea: e.linea, mensaje: `Referencia sin citar: ${e.clave}` });
    for (const campo of (OBLIGATORIOS[estado.norma]?.[e.tipo] || '').split(' ').filter(Boolean)) {
      if (Array.isArray(e[campo]) ? !e[campo].length : !String(e[campo] ?? '').trim()) diagnosticos.push({ nivel: 'aviso', linea: e.linea, mensaje: `Referencia ${e.clave} (${e.tipo}, ${estado.norma.toUpperCase()}): falta ${campo}` });
    }
  }
  return diagnosticos;
}
