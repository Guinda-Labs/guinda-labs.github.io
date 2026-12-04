// Importa una portada .docx en el navegador (todo local): ZIP común + XML mínimo → HTML de hoja carta.
// Sin dependencias; usa DecompressionStream('deflate-raw') (navegadores actuales y Node ≥ 18).
// El HTML guardado lleva marcadores {{campo}} que se llenan con los valores del front matter (llenarPortada).
import { leerZip } from '../nucleo/aulac-archivo.mjs';

const dec = new TextDecoder('utf-8');
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export { leerZip };

// ---------- XML mínimo ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const desescapar = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m));
export function parseXML(xml) {
  const raiz = { n: '#', a: {}, c: [] }; const pila = [raiz];
  for (const m of xml.matchAll(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g)) {
    const cur = pila[pila.length - 1];
    if (m[1] !== undefined) cur.c.push({ n: '#t', t: m[1] });
    else if (m[3]) {
      if (m[2]) { if (pila.length > 1) pila.pop(); continue; }
      const a = {};
      for (const x of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[x[1]] = desescapar(x[2] ?? x[3]);
      const nodo = { n: m[3], a, c: [] }; cur.c.push(nodo);
      if (!m[5]) pila.push(nodo);
    } else if (m[6] !== undefined) cur.c.push({ n: '#t', t: desescapar(m[6]) });
  }
  return raiz;
}
const hijos = (x, n) => x.c.filter((h) => h.n === n);
const hijo = (x, n) => x.c.find((h) => h.n === n);
const buscar = (x, n, out = []) => { for (const h of x.c || []) { if (h.n === n) out.push(h); buscar(h, n, out); } return out; };

// ---------- docx → HTML ----------
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
const aBase64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const activo = (el) => !!el && el.a['w:val'] !== '0' && el.a['w:val'] !== 'false' && el.a['w:val'] !== 'none';

/** Reglas por defecto: texto genérico de portada → campo del front matter. */
export const REGLAS_CAMPOS = [
  [/Pr[aá]ctica\s*#?\s*\d+/i, 'Práctica #{{numero}}', 'numero'],
  [/\bT[ií]tulo del (?:trabajo|ensayo|resumen|reporte|documento|proyecto)\b/i, '{{titulo}}', 'titulo'],
  [/Nombre del alumno|Nombre del estudiante/i, '{{alumno}}', 'alumno'],
  [/Nombre de la profesora|Nombre del profesor(?:a)?/i, '{{profesora}}', 'profesora'],
  [/Nombre de la carrera/i, '{{carrera}}', 'carrera'],
  [/Nombre de la (?:materia|asignatura|unidad de aprendizaje)/i, '{{curso}}', 'curso'],
  [/Subt[ií]tulo(?: de la pr[aá]ctica)?/i, '{{subtitulo}}', 'subtitulo'],
  [/\bGrupo\s+\w*\d\w*/i, '{{grupo}}', 'grupo'],
  [/\d{1,2}\s+de\s+[a-záéíóúñ]+\s+de\s+\d{4}|Fecha de entrega/i, '{{fecha}}', 'fecha'],
];
function cambiarTexto(txt, valores, usados) {
  let t = txt;
  // textos que ya coinciden con valores del documento (de más largo a más corto)
  const vs = Object.entries(valores || {}).filter(([, v]) => String(v ?? '').trim().length >= 3).sort((a, b) => String(b[1]).length - String(a[1]).length);
  for (const [k, v] of vs) { const val = String(v).trim(); if (t.includes(val)) { t = t.replaceAll(val, `{{${k}}}`); usados.add(k); } }
  for (const [re, nuevo, campo] of REGLAS_CAMPOS) {
    const g = new RegExp(re.source, re.flags.replace('g', '') + 'g');
    const sin = t.replace(/\{\{\w+\}\}/g, '');
    if (g.test(sin)) {
      // reemplazar solo fuera de marcadores ya puestos
      t = t.split(/(\{\{\w+\}\})/).map((trozo) => (trozo.startsWith('{{') ? trozo : trozo.replace(g, nuevo))).join('');
      usados.add(campo);
    }
  }
  for (const m of t.matchAll(/\{\{(\w+)\}\}/g)) usados.add(m[1]);
  return t;
}

function fuenteDe(r) {
  const pr = hijo(r, 'w:rPr');
  const f = { b: false, i: false, u: false, sz: 0, fam: '', color: '' };
  if (pr) {
    f.b = activo(hijo(pr, 'w:b')); f.i = activo(hijo(pr, 'w:i')); f.u = activo(hijo(pr, 'w:u'));
    const sz = hijo(pr, 'w:sz'); if (sz) f.sz = (+sz.a['w:val'] || 0) / 2;
    const rf = hijo(pr, 'w:rFonts'); if (rf) f.fam = (rf.a['w:ascii'] || rf.a['w:hAnsi'] || '').replace(/[^\w \-]/g, '');
    const co = hijo(pr, 'w:color'); if (co && /^[0-9a-f]{6}$/i.test(co.a['w:val'] || '')) f.color = '#' + co.a['w:val'];
  }
  return f;
}
/** Descendientes con ese nombre sin entrar en los que ya coinciden (p. ej. cuadros de texto anidados). */
const buscarNivel = (x, n, out = []) => { for (const h of x.c || []) { if (h.n === n) out.push(h); else buscarNivel(h, n, out); } return out; };
const textoDe = (x) => (x && x.c ? x.c.map((h) => h.t || '').join('').trim() : '');

// Las coordenadas del HTML parten del área imprimible: carta con márgenes de 1 in.
function posicionAncla(cont, eje) {
  const p = hijo(cont, 'wp:position' + eje);
  const offset = p && hijo(p, 'wp:posOffset');
  return { desde: p?.a.relativeFrom || (eje === 'H' ? 'margin' : 'paragraph'),
    offset: offset && Number.isFinite(+textoDe(offset)) ? +textoDe(offset) / 914400 : null,
    alinea: p ? textoDe(hijo(p, 'wp:align')) : '' };
}
function coordenada(pos, tamano, espacio) {
  const factor = { left: 0, top: 0, inside: 0, center: 0.5, right: 1, bottom: 1, outside: 1 }[pos.alinea] || 0;
  return (pos.desde === 'page' ? -1 : 0) + (pos.offset ?? (espacio - tamano) * factor);
}
const pulgadas = (n) => +n.toFixed(6);

/** Imagen por relación (r:embed / r:id) → {img, w} o null (con aviso si no se puede leer). */
function imagenDe(id, ancho, ctx) {
  if (!id || !ctx.rels[id]) return null;
  const ruta = ctx.rels[id], datos = ctx.zip.get(ruta);
  const e = (ruta.split('.').pop() || '').toLowerCase();
  if (datos && MIME[e]) return { img: `data:${MIME[e]};base64,${aBase64(datos)}`, w: ancho };
  ctx.avisos.push(`Imagen «${ruta}» no se pudo leer o su formato no se admite`);
  return null;
}
/** Texto de cuadros de texto (w:txbxContent) → un solo bloque HTML por cuadro. */
function cuadros(x, ctx, salida) {
  for (const t of buscarNivel(x, 'w:txbxContent')) { const html = contenido(t, ctx); if (textoDe({ c: buscar(t, '#t') }) || /<img/.test(html)) salida.push({ caja: html }); }
}
/** wp:inline / wp:anchor dentro de w:drawing: imagen (con su posición si está anclada) y cuadros de texto. */
function dibujo(d, ctx, salida) {
  const anc = hijo(d, 'wp:anchor'), cont = anc || hijo(d, 'wp:inline');
  if (!cont) return;
  const ext = hijo(cont, 'wp:extent');
  const bl = buscar(cont, 'a:blip')[0];
  const im = imagenDe(bl && (bl.a['r:embed'] || bl.a['r:link']), ext ? Math.round((+ext.a.cx || 0) / 9525) : 0, ctx);
  if (im) {
    if (anc) {
      im.ancla = { horizontal: posicionAncla(anc, 'H'), vertical: posicionAncla(anc, 'V'),
        ancho: (+ext?.a.cx || 0) / 914400, alto: (+ext?.a.cy || 0) / 914400 };
    }
    salida.push(im);
  }
  cuadros(cont, ctx, salida);
}
/** w:pict (VML): v:imagedata r:id da imagen; v:textbox > w:txbxContent da texto. */
function pict(x, ctx, salida) {
  for (const sh of buscar(x, 'v:shape')) for (const im of buscar(sh, 'v:imagedata')) {
    const w = sh && /width:\s*([\d.]+)pt/.exec(sh.a.style || '');
    const r = imagenDe(im.a['r:id'] || im.a['r:embed'], w ? Math.round(+w[1] * 4 / 3) : 0, ctx);
    if (r) {
      const estilo = sh?.a.style || '';
      const x = /(?:^|;)\s*(?:margin-left|left):\s*(-?[\d.]+)pt/i.exec(estilo);
      const y = /(?:^|;)\s*(?:margin-top|top):\s*(-?[\d.]+)pt/i.exec(estilo);
      const alto = /(?:^|;)\s*height:\s*([\d.]+)pt/i.exec(estilo);
      if (x || y) r.ancla = { horizontal: { desde: 'margin', offset: x ? +x[1] / 72 : 0 },
        vertical: { desde: 'paragraph', offset: y ? +y[1] / 72 : 0 }, ancho: w ? +w[1] / 72 : 0, alto: alto ? +alto[1] / 72 : 0 };
      salida.push(r);
    }
  }
  cuadros(x, ctx, salida);
}
/** Contenido de un w:r (o de un Choice/Fallback): texto, saltos, dibujos, VML. */
function contenidoRun(r, f, ctx, salida) {
  for (const h of r.c) {
    if (h.n === 'w:t') salida.push({ f, t: h.c.map((x) => x.t || '').join('') });
    else if (h.n === 'w:tab') salida.push({ f, t: '\t' });
    else if (h.n === 'w:br' || h.n === 'w:cr') salida.push({ f, br: true });
    else if (h.n === 'w:drawing') dibujo(h, ctx, salida);
    else if (h.n === 'w:pict') pict(h, ctx, salida);
    else if (h.n === 'mc:AlternateContent') alterno(h, f, ctx, salida);
  }
}
/** mc:AlternateContent: se usa Choice; Fallback solo si Choice no aportó nada (así nada sale dos veces). */
function alterno(a, f, ctx, salida) {
  const tmp = [];
  const ch = hijo(a, 'mc:Choice'), fb = hijo(a, 'mc:Fallback');
  if (ch) contenidoRun(ch, f, ctx, tmp);
  if (!tmp.length && fb) contenidoRun(fb, f, ctx, tmp);
  salida.push(...tmp);
}
const CONTENEDORES_RUN = new Set(['w:hyperlink', 'w:smartTag', 'w:ins', 'w:fldSimple', 'w:customXml']);
/** Recorre un párrafo (o un w:sdtContent dentro de él) en orden de documento. */
function runs(p, ctx, salida = []) {
  for (const h of p.c) {
    if (h.n === 'w:r') contenidoRun(h, fuenteDe(h), ctx, salida);
    else if (h.n === 'mc:AlternateContent') alterno(h, fuenteDe({ c: [] }), ctx, salida);
    else if (h.n === 'w:sdt') { const sc = hijo(h, 'w:sdtContent'); if (sc) runs(sc, ctx, salida); }
    else if (CONTENEDORES_RUN.has(h.n)) runs(h, ctx, salida);
  }
  return salida;
}
const igualF = (a, b) => a.b === b.b && a.i === b.i && a.u === b.u && a.sz === b.sz && a.fam === b.fam && a.color === b.color;

function parrafo(p, ctx) {
  const pr = hijo(p, 'w:pPr');
  const jc = pr && hijo(pr, 'w:jc')?.a['w:val'];
  const align = { center: 'center', right: 'right', end: 'right', both: 'justify', left: 'left', start: 'left' }[jc] || '';
  const sp = pr && hijo(pr, 'w:spacing');
  const antes = sp ? (+sp.a['w:before'] || 0) / 20 : 0, desp = sp ? (+sp.a['w:after'] || 0) / 20 : 0;
  // fusionar runs de texto con el mismo formato (Word los parte arbitrariamente)
  const fus = [], anclas = [], cajas = [];
  for (const r of runs(p, ctx)) {
    if (r.caja !== undefined) { cajas.push(r.caja); continue; }
    if (r.img && r.ancla) {
      anclas.push(r);
      // left:auto conserva la posición horizontal del carácter en el flujo del párrafo.
      if (r.ancla.horizontal.desde !== 'character') continue;
    }
    const u = fus[fus.length - 1];
    if (r.t !== undefined && u && u.t !== undefined && igualF(u.f, r.f)) u.t += r.t; else fus.push({ ...r });
  }
  const alto = Math.max(0, ...anclas.map((r) => r.ancla.alto));
  const etiquetaImg = (r) => {
    if (!r.ancla) return `<img src="${r.img}" alt=""${r.w ? ` style="width:${Math.min(r.w, 624)}px;max-width:100%;height:auto"` : ' style="max-width:100%;height:auto"'}>`;
    const a = r.ancla, h = a.horizontal, v = a.vertical;
    const x = coordenada(h, a.ancho, h.desde === 'page' ? 8.5 : h.desde === 'character' ? 0 : 6.5);
    const y = coordenada(v, a.alto, v.desde === 'page' ? 11 : v.desde === 'margin' ? 9 : alto);
    const html = `<img src="${r.img}" alt="" data-desde="${esc(h.desde)}" style="position:absolute;${h.desde === 'character' ? `left:auto;margin-left:${pulgadas(x)}in` : `left:${pulgadas(x)}in`};top:${pulgadas(y)}in;${a.ancho ? `width:${pulgadas(a.ancho)}in` : 'max-width:100%'};height:auto">`;
    // Página y margen usan el origen de la hoja, aunque el párrafo esté más abajo.
    if (v.desde === 'page' || v.desde === 'margin') { ctx.anclasHoja.push(html); return ''; }
    return html;
  };
  let fila = '';
  if (anclas.length) {
    fila = anclas.filter((r) => r.ancla.horizontal.desde !== 'character').map(etiquetaImg).join('');
  }
  let html = '';
  for (const r of fus) {
    if (r.img) { html += etiquetaImg(r); continue; }
    if (r.br) { html += '<br>'; continue; }
    const t = cambiarTexto(r.t, ctx.valores, ctx.usados);
    if (!t) continue;
    const st = [];
    if (r.f.b) st.push('font-weight:700');
    if (r.f.i) st.push('font-style:italic');
    if (r.f.u) st.push('text-decoration:underline');
    if (r.f.sz) st.push(`font-size:${r.f.sz}pt`);
    if (r.f.fam) st.push(`font-family:'${r.f.fam}',sans-serif`);
    if (r.f.color) st.push(`color:${r.f.color}`);
    const txt = esc(t).replaceAll('\t', '&emsp;');
    html += st.length ? `<span style="${st.join(';')}">${txt}</span>` : txt;
  }
  const st = [`margin:${antes}pt 0 ${desp}pt`];
  if (align) st.push(`text-align:${align}`);
  const cuadrosHTML = cajas.map((c) => `<div style="margin:2pt 0">${c}</div>`).join('');
  if (anclas.length) return `<div style="position:relative;height:${pulgadas(alto)}in;margin:${antes}pt 0 ${desp}pt">${fila}${html ? `<p style="margin:0${align ? ';text-align:' + align : ''}">${html}</p>` : ''}</div>${cuadrosHTML}`;
  if (!html && cuadrosHTML) return cuadrosHTML;
  return `<p style="${st.join(';')}">${html || '&nbsp;'}</p>${cuadrosHTML}`;
}
function tabla(t, ctx) {
  const bordes = hijo(hijo(t, 'w:tblPr') || { c: [] }, 'w:tblBorders');
  const hay = !!bordes && bordes.c.some((b) => b.a['w:val'] && b.a['w:val'] !== 'nil' && b.a['w:val'] !== 'none');
  const filas = hijos(t, 'w:tr').map((tr) => `<tr>${hijos(tr, 'w:tc').map((tc) => {
    const gs = hijo(hijo(tc, 'w:tcPr') || { c: [] }, 'w:gridSpan');
    return `<td${gs ? ` colspan="${+gs.a['w:val'] || 1}"` : ''} style="${hay ? 'border:1px solid #000;' : ''}padding:2pt 6pt;vertical-align:top">${contenido(tc, ctx)}</td>`;
  }).join('')}</tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%;margin:6pt 0">${filas}</table>`;
}
function contenido(x, ctx) {
  let h = '';
  for (const e of x.c) {
    if (e.n === 'w:p') h += parrafo(e, ctx);
    else if (e.n === 'w:tbl') h += tabla(e, ctx);
    else if (e.n === 'w:sdt') { const sc = hijo(e, 'w:sdtContent'); if (sc) h += contenido(sc, ctx); }
  }
  return h;
}

/**
 * Entradas del ZIP → {html, campos, avisos}. `valores` (opcional): {campo: valor} del front matter para
 * reconocer textos que ya coinciden con los datos del documento.
 */
export function docxAHTML(zip, valores = {}) {
  const doc = zip.get('word/document.xml');
  if (!doc) throw new Error('El archivo no tiene word/document.xml: ¿es un .docx?');
  const rels = {};
  const rx = zip.get('word/_rels/document.xml.rels');
  if (rx) for (const r of buscar(parseXML(dec.decode(rx)), 'Relationship')) if (r.a.Id && r.a.Target) rels[r.a.Id] = r.a.Target.startsWith('/') ? r.a.Target.slice(1) : 'word/' + r.a.Target.replace(/^\.\//, '');
  const ctx = { zip, rels, valores, usados: new Set(), avisos: [], anclasHoja: [] };
  const cuerpo = buscar(parseXML(dec.decode(doc)), 'w:body')[0];
  if (!cuerpo) throw new Error('word/document.xml no tiene cuerpo');
  let html = contenido(cuerpo, ctx);
  if (ctx.anclasHoja.length) html = `<div style="position:relative;display:flow-root">${html}${ctx.anclasHoja.join('')}</div>`;
  if (!html.trim()) ctx.avisos.push('La portada importada quedó vacía');
  return { html, campos: [...ctx.usados], avisos: ctx.avisos };
}

/** Bytes de un .docx → {html, campos, avisos}. */
export async function importarDocx(bytes, valores = {}) { return docxAHTML(await leerZip(bytes), valores); }

// ---------- sustitución de campos ----------
/** Valores de portada del front matter (meta.portada) → {campo: texto}. */
export function camposDePortada(p) {
  const o = typeof p === 'object' && p ? p : {};
  const c = Object.fromEntries(['numero', 'titulo', 'subtitulo', 'grupo', 'curso', 'materia', 'alumno', 'profesora', 'carrera', 'unidad', 'fecha'].filter((k) => o[k] !== undefined && o[k] !== '').map((k) => [k, String(o[k])]));
  if (c.materia && !c.curso) c.curso = c.materia; // «Nombre de la materia» de la portada se llena con {{curso}}
  return c;
}
/** Sustituye {{campo}} por el valor (escapado). Campos sin dato quedan como marca gris editable. */
export function llenarPortada(html, campos) {
  return html.replace(/\{\{(\w+)\}\}/g, (m, k) => (campos[k] !== undefined && campos[k] !== ''
    ? `<span contenteditable="plaintext-only" data-campo="${k}">${esc(campos[k])}</span>`
    : `<span contenteditable="plaintext-only" data-campo="${k}" data-ph="${esc(k)}"></span>`));
}
/** Portada importada de este documento: «archivo:» del front matter si existe; si no, la elegida en la galería. */
export function portadaImportada(meta, almacen) {
  const items = (almacen && almacen.items) || {};
  const p = meta && meta.portada;
  const archivo = p && typeof p === 'object' ? p.archivo : '';
  if (archivo && items[archivo]) return { nombre: archivo, html: items[archivo] };
  const sel = almacen && almacen.sel;
  if (!archivo && sel && items[sel]) return { nombre: sel, html: items[sel] };
  return null;
}
