import { leerAulac, escribirAulac } from '../nucleo/aulac-archivo.mjs';
import { parse, verificar } from '../documento/formato.mjs';
import { montarCircuito } from '../nucleo/bloques/circuito.mjs';
import { montarFigura } from '../nucleo/bloques/figura.mjs';
import { crearAnfitrion } from '../app-local/anfitrion.mjs';
import { exportarTex } from '../documento/exportar-tex.mjs';

const $ = (s, r = globalThis.document) => r?.querySelector(s);
const hoja = $('#canvas'), estado = $('#guardado');
const esquemaInicial = $('#svg-cir')?.innerHTML || '';
const STORE = 'aulac-folio-autoguardado-v1';
const DEFAULT = `---\naulac: 1\ntitulo: Práctica 5\n---\n\n# Práctica 5\n\n## 1. Introducción\n\nUn circuito RLC serie con salida en el capacitor se comporta como un filtro pasa bajas de segundo orden.\n\n## 2. Desarrollo\n\nSe armó el circuito de la Figura 1 con {{R1:calc:kΩ:1}}, L = 100 mH y C = 100 nF.\n\n\`\`\`circuito id=RLC analisis=ac\nV1 vin 0 1 ac=1\nR1 vin n1 1.6k\nL1 n1 n2 100m\nC1 n2 0 100n\n.control\nac dec 20 10 100k\n.endc\n\`\`\`\n\n![Respuesta en magnitud](capturas/bode.svg "Respuesta en magnitud del circuito RLC serie")\n`;
let nombre = 'practica-5-rlc.aulac', fuente = '', circuitos = {}, capturas = {}, dirty = false, timer;
let metaAulac = 'aulac: 1\ntitulo: Práctica 5';
let anfitrionPromesa, anfitrionActual, archivoLocal = null, guardando = false;
let enlacesActuales = [];
const obtenerAnfitrion = () => anfitrionPromesa ??= crearAnfitrion().then(anfitrion => (anfitrionActual = anfitrion));
const errorFolio = (code, message) => Object.assign(new Error(message), { code });
const encoder = new TextEncoder();
// En la app de escritorio la ventana administra archivos y versiones mediante `aulacPantalla`; aquí no se guarda borrador.
const enEscritorio = new URLSearchParams(globalThis.location?.search || '').get('escritorio') === '1';
if (enEscritorio) globalThis.document.documentElement.dataset.escritorio = '1';
const pantalla = enEscritorio ? { alCambiar: null, alGuardar: null, alAbrir: null, alNuevo: null } : null;

// Estas operaciones no dependen del DOM y conservan la versión sólo tras una lectura válida.
export async function leerFolioProyecto(anfitrion, ruta) {
  if (!/\.aulac$/i.test(ruta)) throw errorFolio('E_FORMATO', 'Seleccione un archivo .aulac.');
  const proyecto = await anfitrion.proyecto.actual();
  if (!proyecto) throw errorFolio('E_SIN_PROYECTO', 'Abra una carpeta de proyecto primero.');
  const archivo = await anfitrion.archivos.leer(ruta, { binario: true });
  const contenido = await leerAulac(new Uint8Array(archivo.contenido));
  if ((await anfitrion.proyecto.actual())?.ruta !== proyecto.ruta) throw errorFolio('E_PROYECTO_CAMBIO', 'El proyecto cambió durante la lectura. Vuelva a abrir el archivo.');
  return { ...contenido, ruta, version: archivo.version, proyecto: proyecto.ruta };
}

export async function guardarFolioProyecto(anfitrion, ruta, bytes, anterior = null) {
  const proyecto = await anfitrion.proyecto.actual();
  if (!proyecto) throw errorFolio('E_SIN_PROYECTO', 'Abra una carpeta de proyecto primero.');
  if (anterior && anterior.proyecto !== proyecto.ruta) throw errorFolio('E_PROYECTO_CAMBIO', 'El proyecto cambió. Vuelva a abrir el documento antes de guardar.');
  if (!/\.aulac$/i.test(ruta)) throw errorFolio('E_FORMATO', 'Use un nombre terminado en .aulac.');
  const resultado = await anfitrion.archivos.guardar(ruta, bytes, { version: anterior?.version ?? null });
  return { ruta, version: resultado.version, proyecto: proyecto.ruta };
}

export async function abrirFolio(ruta) {
  if (pantalla?.alAbrir) return pantalla.alAbrir();
  const anfitrion = anfitrionActual || await obtenerAnfitrion();
  if (anfitrion.modo === 'web') { archivo.click(); return; }
  if (!(await anfitrion.proyecto.actual()) && !(await anfitrion.proyecto.abrir())) return;
  if (!ruta) {
    const documentos = (await anfitrion.proyecto.listar()).filter(f => !f.carpeta && /\.aulac$/i.test(f.ruta));
    if (documentos.length !== 1) throw errorFolio('E_SELECCION', 'Seleccione un archivo .aulac de la carpeta del proyecto.');
    ruta = documentos[0].ruta;
  }
  const contenido = await leerFolioProyecto(anfitrion, ruta);
  instalarFuente(contenido.documento, { ...contenido, nombre: ruta.split('/').at(-1) });
  archivoLocal = contenido; autoguardar();
}

function limpiarInline(n) {
  if (n.nodeType === Node.TEXT_NODE) return n.nodeValue.replace(/\\([\\*_])/g, '$1');
  if (n.nodeType !== Node.ELEMENT_NODE) return '';
  if (n.dataset.enlace) return `{{enlace:${n.dataset.enlace}}}`;
  if (n.matches('.men[data-v]')) {
    const texto = n.textContent.trim(), key = texto.replace(/^@/, '');
    return texto === n.dataset.etiqueta ? `{{${n.dataset.expr}}}` : `{{${key}:calc}}`;
  }
  if (n.matches('.ref[data-ref]')) return `Figura ${n.textContent.replace(/\D/g, '') || '1'}`;
  const c = [...n.childNodes].map(limpiarInline).join('');
  if (n.tagName === 'I' || n.tagName === 'EM') return `*${c}*`;
  if (n.tagName === 'B' || n.tagName === 'STRONG') return `**${c}**`;
  if (n.tagName === 'SUB') return `~${c}~`;
  if (n.tagName === 'SUP') return `^${c}^`;
  return c;
}

export function serializarFolio(root, meta = metaAulac) {
  const paginas = [...root.querySelectorAll('.hoja')];
  const salida = [];
  for (const pagina of paginas) {
    for (const el of [...pagina.querySelector('.cont').children]) {
      if (el.matches('.enc,.datos,.pie-hoja')) continue;
      if (el.matches('h1')) salida.push(`# ${limpiarInline(el).trim()}`);
      else if (el.matches('h2')) salida.push(`## ${limpiarInline(el).trim()}`);
      else if (el.matches('p')) salida.push(limpiarInline(el).trim());
      else if (el.matches('.bl[data-tipo="circuito"]')) salida.push(`\`\`\`circuito id=${el.dataset.id || 'RLC'} analisis=${el.dataset.analisis || 'ac'}\n${el.dataset.codigo || ''}\n\`\`\``);
      else if (el.matches('.bl[data-tipo="figura"]')) salida.push(`![${el.dataset.alt || 'Figura'}](${el.dataset.archivo || 'capturas/bode.svg'} "${el.dataset.pie || ''}")`);
      else if (el.matches('.bl[data-tipo="ecuacion"]')) salida.push(`$$${limpiarInline(el)}$$`);
      else if (el.matches('.bl[data-tipo="tabla"]')) {
        const rows = [...el.querySelectorAll('tr')].map(tr => `| ${[...tr.children].map(td => limpiarInline(td).trim()).join(' | ')} |`);
        if (rows.length) salida.push([rows[0], `| ${rows[0].slice(1, -1).split('|').map(() => '---').join('|')} |`, ...rows.slice(1), `${el.dataset.pie ? `: ${el.dataset.pie}` : ': Tabla' }${el.dataset.identificacion ? ` {#${el.dataset.identificacion}}` : ''}`].join('\n'));
      }
      else if (el.matches('table')) {
        const rows = [...el.querySelectorAll('tr')].map(tr => `| ${[...tr.children].map(td => limpiarInline(td).trim()).join(' | ')} |`);
        if (rows.length) salida.push([rows[0], `| ${rows[0].slice(1, -1).split('|').map(() => '---').join('|')} |`, ...rows.slice(1), ': Tabla'].join('\n'));
      }
      else if (el.matches('ul,ol')) salida.push([...el.children].map((li, i) => `${el.matches('ol') ? `${i + 1}.` : '-'} ${limpiarInline(li).trim()}`).join('\n'));
      else if (el.matches('[data-tipo="codigo"]')) salida.push(`\`\`\`${el.dataset.lenguaje || 'texto'}${el.dataset.atributos ? ` ${el.dataset.atributos}` : ''}\n${el.querySelector('pre')?.textContent || ''}\n\`\`\``);
      else if (el.matches('[data-tipo="contenedor"]')) salida.push(`::: ${el.dataset.nombre || 'nota'}\n${limpiarInline(el)}\n:::`);
    }
  }
  const body = salida.filter(Boolean).join('\n\n');
  const front = meta.startsWith('---') ? meta : `---\n${meta}\n---`;
  return `${front}\n\n${body}\n`;
}

function escape(s) { return s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
function inlineNodes(text, parent) {
  const re = /\{\{([^}]+)\}\}/g; let pos = 0, m;
  while ((m = re.exec(text))) {
    parent.append(document.createTextNode(text.slice(pos, m.index)));
    const expr = m[1], raw = expr.split(':')[0], span = document.createElement('span'); span.className = 'men'; span.contentEditable = 'true'; span.dataset.v = raw; span.dataset.expr = expr; span.dataset.etiqueta = `@${raw}`; span.textContent = span.dataset.etiqueta;
    if (/^enlace:[A-Za-z][A-Za-z0-9_]*$/.test(expr)) { span.dataset.enlace = expr.slice(7); span.contentEditable = 'false'; span.textContent = 'Enlace pendiente'; }
    parent.append(span); pos = re.lastIndex;
  }
  parent.append(document.createTextNode(text.slice(pos)));
}
function renderBasico(text) {
  const doc = parse(text);
  const errors = verificar(doc).filter(x => x.nivel === 'error');
  if (errors.length) throw new Error(errors.map(x => `L${x.linea}: ${x.mensaje}`).join('\n'));
  const cont = document.createElement('div'); cont.className = 'cont';
  for (const b of doc.bloques) {
    if (b.tipo === 'titulo') { const h = document.createElement(b.nivel === 1 ? 'h1' : 'h2'); h.textContent = b.texto; cont.append(h); }
    else if (b.tipo === 'parrafo') { const p = document.createElement('p'); inlineNodes(b.texto, p); cont.append(p); }
    else if (b.tipo === 'circuito') { const d = document.createElement('div'); d.className = 'bl fig circ-mini'; d.dataset.tipo = 'circuito'; d.dataset.id = b.circuito.id; d.dataset.analisis = b.circuito.analisis; d.dataset.codigo = b.codigo; d.innerHTML = '<div class="origen"><span class="est">Laboratorios · Circuito · al día</span></div><div class="bloque-montaje"></div><p class="cap">Circuito del documento.</p>'; cont.append(d); circuitos[b.circuito.id || 'RLC'] = b.circuito; }
    else if (b.tipo === 'figura') { const d = document.createElement('div'); d.className = 'bl fig'; d.dataset.tipo = 'figura'; d.dataset.archivo = b.destino; d.dataset.alt = b.alt; d.dataset.pie = b.pie; d.innerHTML = '<div class="bloque-montaje"></div><p class="cap"></p>'; d.querySelector('.cap').textContent = `${b.alt}. ${b.pie}`; cont.append(d); }
    else if (b.tipo === 'tabla') {
      const d = document.createElement('div'); d.className = 'bl tabla'; d.dataset.tipo = 'tabla'; d.dataset.identificacion = b.id || ''; d.dataset.pie = b.pie || ''; const table = document.createElement('table'); table.className = 'ap';
      const rows = [b.encabezado, ...b.filas.map(f => f.celdas)].filter(r => r?.length), head = document.createElement('thead'), trh = document.createElement('tr');
      for (const value of rows[0] || []) { const th = document.createElement('th'); inlineNodes(value, th); trh.append(th); } head.append(trh); table.append(head);
      const body = document.createElement('tbody');
      for (const row of rows.slice(1)) { const tr = document.createElement('tr'); for (const value of row) { const td = document.createElement('td'); inlineNodes(value, td); tr.append(td); } body.append(tr); }
      table.append(body); d.append(table); cont.append(d);
    }
    else if (b.tipo === 'lista') { const list = document.createElement(b.ordenada ? 'ol' : 'ul'); for (const item of b.items) { const li = document.createElement('li'); inlineNodes(item.texto, li); list.append(li); } cont.append(list); }
    else if (b.tipo === 'codigo') { const d = document.createElement('section'); d.dataset.tipo = 'codigo'; d.dataset.lenguaje = b.lenguaje; d.dataset.atributos = `${b.nombre ? `nombre=${JSON.stringify(b.nombre)} ` : ''}${b.produce.length ? `produce="${b.produce.join(' ')}" ` : ''}${b.pliega ? 'pliega ' : ''}${b.ejecuta ? 'ejecuta' : ''}`.trim(); const pre = document.createElement('pre'); pre.textContent = b.codigo; d.append(pre); cont.append(d); }
    else if (b.tipo === 'respuesta' || b.tipo === 'campo') { const d = document.createElement('aside'); d.dataset.tipo = 'contenedor'; d.dataset.nombre = b.nombre; d.textContent = b.texto || ''; cont.append(d); }
  }
  return { doc, cont };
}

function marcar(s = 'Cambios sin guardar') { dirty = true; estado.textContent = s; $('#doc-titulo')?.replaceChildren(document.createTextNode(nombre.replace(/\.aulac$/i, ''))); }
function adjuntarBloques(root) {
  for (const box of root.querySelectorAll('.bl[data-tipo="circuito"]')) {
    const host = box.querySelector('.bloque-montaje') || box.querySelector('#svg-cir');
    if (!host || host.dataset.montado) continue;
    box.querySelector('.origen [data-abrir="lab"]')?.remove();
    host.dataset.montado = '1'; host.style.minHeight = '230px';
    const id = box.dataset.id || 'RLC';
    const esquemaSVG = host.innerHTML || esquemaInicial;
    const bloque = montarCircuito(host, { modo: 'miniatura', archivo: '', id, netlist: box.dataset.codigo || '', esquemaSVG }, {
      pedirAmpliar: () => $('#n-lab')?.click(),
      actualizar: (resultado, estadoBloque) => { circuitos[`${id}.json`] = { ...estadoBloque, resultado }; autoguardar(); },
    });
    host._bloqueAulac = bloque;
  }
  for (const box of root.querySelectorAll('.bl[data-tipo="figura"]')) {
    const host = box.querySelector('.bloque-montaje') || box.querySelector('#svg-bode');
    if (!host || host.dataset.montado) continue;
    host.dataset.montado = '1';
    const svg = box.querySelector('svg')?.outerHTML || host.querySelector('svg')?.outerHTML || '';
    const path = box.dataset.archivo?.replace(/^capturas\//, '');
    const saved = path && capturas[path];
    const markup = saved ? new TextDecoder().decode(saved instanceof Uint8Array ? saved : new Uint8Array(saved)) : box.dataset.archivo?.includes('circuito') ? esquemaInicial : svg;
    montarFigura(host, { origen: 'Octave · bode.m', svg: markup || '<svg viewBox="0 0 480 150" role="img" aria-label="Figura vinculada"><path d="M10 140 C100 20 180 35 240 75 S380 125 470 130" fill="none" stroke="currentColor" stroke-width="3"/></svg>' }, { actualizar: (_origen, nuevo) => { capturas['bode.svg'] = encoder.encode(nuevo.outerHTML); marcar(); } });
  }
}

function instalarFuente(text, adj = {}) {
  const { doc, cont } = renderBasico(text); fuente = text; circuitos = adj.circuitos || circuitos; capturas = adj.capturas || capturas;
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/); if (front) metaAulac = front[1];
  hoja.replaceChildren();
  const pagina = document.createElement('section'); pagina.className = 'hoja'; pagina.contentEditable = 'true'; pagina.setAttribute('role', 'textbox'); pagina.append(cont); hoja.append(pagina);
  nombre = adj.nombre || nombre; document.querySelector('.doc-titulo').textContent = nombre.replace(/\.aulac$/i, '');
  adjuntarBloques(hoja); dirty = false; estado.textContent = 'Guardado';
  return doc;
}

function autoguardar() {
  if (pantalla) { marcar(); pantalla.alCambiar?.(); return; }
  clearTimeout(timer); marcar('Guardando…');
  timer = setTimeout(() => {
    fuente = serializarFolio(hoja);
    try { localStorage.setItem(STORE, JSON.stringify({ nombre, documento: fuente, circuitos, capturas: Object.fromEntries(Object.entries(capturas).map(([k,v]) => [k, Array.from(v)])) })); dirty = false; estado.textContent = 'Guardado'; }
    catch (e) { console.error('Folio: no se pudo guardar localmente', { message: e.message }); estado.textContent = 'No se pudo autoguardar'; }
  }, 500);
}

async function empaquetarFolio() {
  const documento = serializarFolio(hoja), doc = parse(documento);
  for (const c of doc.circuitos) circuitos[`${c.id}.json`] = { version: 1, id: c.id, analisis: c.analisis, netlist: c.codigo };
  return { documento, bytes: await escribirAulac({ documento, circuitos, capturas }) };
}

export async function guardarFolio() {
  if (pantalla?.alGuardar) return pantalla.alGuardar();
  if (guardando) throw errorFolio('E_OCUPADO', 'Espere a que termine el guardado en curso.');
  guardando = true;
  try {
    const { documento, bytes } = await empaquetarFolio();
    const anfitrion = await obtenerAnfitrion();
    if (anfitrion.modo !== 'web') {
      if (!(await anfitrion.proyecto.actual()) && !(await anfitrion.proyecto.abrir())) return;
      archivoLocal = await guardarFolioProyecto(anfitrion, archivoLocal?.ruta || nombre, bytes, archivoLocal);
    } else {
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.aulac+zip' }));
      const a = document.createElement('a'); a.href = url; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    fuente = documento; dirty = false; estado.textContent = 'Guardado';
  } finally { guardando = false; }
}

const archivo = globalThis.document?.createElement('input');
if (hoja) {
// Detectar al cargar permite conservar el gesto del selector web al pulsar Abrir.
obtenerAnfitrion().catch(error => console.error('Folio: no se pudo detectar el anfitrión', { code: error.code, message: error.message }));
archivo.type = 'file'; archivo.accept = '.aulac,.md,.txt,text/markdown'; archivo.hidden = true; document.body.append(archivo);
archivo.addEventListener('change', async () => {
  const f = archivo.files[0]; archivo.value = ''; if (!f) return;
  try { const a = await leerAulac(new Uint8Array(await f.arrayBuffer())); nombre = f.name; instalarFuente(a.documento, { ...a, nombre: f.name }); archivoLocal = null; autoguardar(); }
  catch (e) { console.error('Folio: fallo al abrir documento', { archivo: f.name, message: e.message, stack: e.stack }); estado.textContent = `No se pudo abrir: ${e.message}`; }
});

function descargarLatex() {
  const proyecto = exportarTex(serializarFolio(hoja), nombre, { enlaces: enlacesActuales });
  // El archivo de datos está vacío; la descarga individual debe compilar por sí sola.
  const tex = proyecto.archivos.find(a => a.ruta === 'main.tex').contenido.replace('\\input{datos/datos.tex}\n', '');
  const url = URL.createObjectURL(new Blob([tex], { type: 'text/x-tex' }));
  const a = document.createElement('a'); a.href = url; a.download = nombre.replace(/\.aulac$/i, '.tex'); a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function menuPropio(btn) {
  document.querySelector('.pop-folio')?.remove();
  const pop = document.createElement('div'); pop.className = 'pop pop-folio'; pop.setAttribute('role', 'menu');
  const items = btn.dataset.menu === 'exportar' ? [['Exportar PDF','pdf'],[pantalla?.textos?.exportarLatex || 'Exportar LaTeX','tex']] : [['Nuevo documento','nuevo'],['Abrir…','abrir'],['Guardar .aulac','guardar']];
  for (const [label, act] of items) { const b = document.createElement('button'); b.type = 'button'; b.className = 'it'; b.setAttribute('role','menuitem'); b.textContent = label; b.dataset.act = act; pop.append(b); }
  document.body.append(pop); const r = btn.getBoundingClientRect(); pop.style.top = `${r.bottom + 4}px`; pop.style.left = `${Math.min(r.left, innerWidth - 220)}px`;
  pop.addEventListener('click', e => { e.stopPropagation(); const act = e.target.closest('[data-act]')?.dataset.act; pop.remove(); if (act === 'abrir') abrirFolio().catch(mostrarError); if (act === 'guardar') guardarFolio().catch(mostrarError); if (act === 'pdf') print(); if (act === 'tex') { try { descargarLatex(); } catch (error) { mostrarError(error); } } if (act === 'nuevo' && pantalla?.alNuevo) pantalla.alNuevo(); else if (act === 'nuevo') { instalarFuente(DEFAULT, { nombre:'sin-titulo.aulac', circuitos:{}, capturas:{} }); archivoLocal = null; } });
}

function mostrarError(error) {
  console.error('Folio: operación de archivo fallida', { code: error.code, ruta: archivoLocal?.ruta || nombre, message: error.message, stack: error.stack });
  estado.textContent = error.message;
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-menu="archivo"],[data-menu="exportar"]'); if (!btn) return;
  e.stopImmediatePropagation(); e.preventDefault(); menuPropio(btn);
}, true);
document.addEventListener('click', e => { if (e.target.closest('#b-act')) { const svg = $('#svg-bode svg'); if (svg) capturas['bode.svg'] = encoder.encode(svg.outerHTML); } }, true);
hoja.addEventListener('input', autoguardar);
hoja.addEventListener('input', () => { try { parse(serializarFolio(hoja)); } catch (e) { estado.textContent = `Documento inválido: ${e.message}`; } });

// Guarda un borrador en este navegador; la descarga .aulac sigue siendo explícita.
try {
  const local = enEscritorio ? null : JSON.parse(localStorage.getItem(STORE) || 'null');
  if (local?.documento) { nombre = local.nombre || nombre; circuitos = local.circuitos || {}; capturas = Object.fromEntries(Object.entries(local.capturas || {}).map(([k,v]) => [k, new Uint8Array(v)])); instalarFuente(local.documento, { nombre, circuitos, capturas }); }
  else { adjuntarBloques(document); fuente = serializarFolio(hoja); }
} catch (e) { console.error('Folio: no se pudo recuperar el autoguardado', { message:e.message, stack:e.stack }); }

document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); guardarFolio().catch(mostrarError); } });

if (pantalla) {
  const titulos = () => [...hoja.querySelectorAll('h1,h2,h3')];
  Object.assign(pantalla, {
    async poner(contenido, nombreArchivo) {
      const a = await leerAulac(contenido);
      instalarFuente(a.documento, { nombre: nombreArchivo, circuitos: a.circuitos || {}, capturas: a.capturas || {} });
      hoja.scrollTop = 0;
    },
    async contenido() { return (await empaquetarFolio()).bytes; },
    // Identidad barata del documento: permite saber si de verdad cambió respecto de lo guardado.
    huella: () => serializarFolio(hoja),
    guardado() { dirty = false; estado.textContent = 'Guardado'; },
    enlaces(lista) {
      enlacesActuales = lista;
      for (const n of hoja.querySelectorAll('[data-enlace]')) {
        const e = lista.find(e => e.id === n.dataset.enlace), s = e?.estado;
        n.toggleAttribute('data-figura', e?.reporte.tipo === 'figura');
        for (const img of n.querySelectorAll('img')) URL.revokeObjectURL(img.src);
        n.replaceChildren();
        if (!s || s.actual === undefined) { n.textContent = s?.error || 'Enlace roto: resultado no disponible'; continue; }
        n.title = s.error || s.origen || e.octave.archivo;
        const valor = (v, anterior) => {
          const nodo = document.createElement(anterior ? 'del' : 'span');
          if (e.reporte.tipo === 'figura') { const img = document.createElement('img'); img.src = URL.createObjectURL(new Blob([new Uint8Array(v)], { type: 'image/png' })); img.alt = `${anterior ? 'Figura anterior' : 'Figura actual'} de ${e.octave.archivo}`; img.style.maxWidth = '100%'; if (anterior) nodo.append('Figura anterior '); nodo.append(img); }
          else nodo.textContent = String(v) + (!anterior && e.reporte.unidad ? ` ${e.reporte.unidad}` : '');
          return nodo;
        };
        if (s.anterior !== undefined) n.append(valor(s.anterior, true), ' ');
        n.append(valor(s.actual, false));
        if (s.error) { const aviso = document.createElement('small'); aviso.textContent = ' · Desactualizado'; n.append(aviso); }
      }
    },
    // «Dónde te quedaste»: el último título que ya pasó por la parte alta de la hoja.
    posicion() {
      const borde = hoja.getBoundingClientRect().top + 120, titulo = titulos().filter(h => h.getBoundingClientRect().top <= borde).at(-1);
      return { etiqueta: titulo?.textContent.trim() || '', valor: Math.round(hoja.scrollTop) };
    },
    irA(valor) { hoja.scrollTop = Number(valor) || 0; }
  });
  document.addEventListener('click', () => setTimeout(() => pantalla.alCambiar?.(), 60));
  globalThis.aulacPantalla = pantalla;
}
}
