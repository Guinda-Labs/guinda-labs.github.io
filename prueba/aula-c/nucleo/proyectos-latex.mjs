// SPDX-License-Identifier: AGPL-3.0-or-later
// Adaptador de lectura y escritura sobre la base que Folio ya abrió y migró.
export const NOMBRE_BD = 'ipn-folio';

function abrirBase(idb) {
  if (!idb) return Promise.reject(new Error('IndexedDB no está disponible.'));
  const request = idb.open(NOMBRE_BD);
  return new Promise((resolve, reject) => {
    request.onupgradeneeded = () => { request.transaction.abort(); };
    request.onerror = () => reject(new Error('No se pudo abrir la base existente de Folio.'));
    request.onsuccess = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('proyectos') || !db.objectStoreNames.contains('archivos')) {
        db.close(); reject(new Error('La base de Folio no tiene el esquema de proyectos y archivos.')); return;
      }
      if (!db.transaction('archivos', 'readonly').objectStore('archivos').indexNames.contains('porProyecto')) {
        db.close(); reject(new Error('La base de Folio no tiene el índice de archivos por proyecto.')); return;
      }
      resolve(db);
    };
  });
}

function esperar(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = tx.onerror = () => reject(new Error('La operación del proyecto LaTeX no se completó.'));
  });
}

function pedir(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Falló una consulta a la base de Folio.'));
  });
}

function prepararArchivo(archivo, proyectoId, ahora) {
  const ruta = String(archivo.ruta || '').replace(/\\/g, '/');
  if (!ruta || ruta.startsWith('/') || /^[a-z]:/i.test(ruta) || /[\u0000-\u001f\u007f]/.test(ruta) || ruta.split('/').some((p) => !p || p === '.' || p === '..' || !p.trim() || p.endsWith(' ') || p.endsWith('.'))) throw new Error(`Ruta de archivo inválida: ${ruta}`);
  const texto = /\.(?:tex|sty|cls|ltx|dtx|bib|bst|cfg|clo|def|fd|ist|txt|md|csv|dat|m|py)$/i.test(ruta);
  const entrada = archivo.contenido instanceof Uint8Array ? archivo.contenido : new TextEncoder().encode(String(archivo.contenido));
  const contenido = texto ? (typeof archivo.contenido === 'string' ? archivo.contenido : new TextDecoder('utf-8', { ignoreBOM: true }).decode(entrada)) : entrada;
  const tamano = typeof contenido === 'string' ? new TextEncoder().encode(contenido).byteLength : contenido.byteLength;
  return { proyectoId, ruta, tipo: texto ? 'texto' : 'binario', contenido, modificado: ahora(), tamano };
}

export async function crearProyectoLatex(exportacion, { indexedDB: idb = globalThis.indexedDB, ahora = Date.now, id = () => globalThis.crypto.randomUUID() } = {}) {
  const db = await abrirBase(idb);
  const t = ahora();
  const proyectoId = id();
  const principal = exportacion.principal || 'main.tex';
  const archivos = (exportacion.archivos || []).map((archivo) => prepararArchivo(archivo, proyectoId, () => t));
  const proyecto = { id: proyectoId, nombre: String(exportacion.nombre || 'Documento LaTeX').trim(), creado: t, modificado: t, principal, motor: 'pdflatex', plantilla: exportacion.plantilla || 'aulac' };
  try {
    const tx = db.transaction(['proyectos', 'archivos'], 'readwrite');
    tx.objectStore('proyectos').put(proyecto);
    for (const archivo of archivos) tx.objectStore('archivos').put(archivo);
    await esperar(tx);
    return proyecto;
  } finally { db.close(); }
}

export async function listarProyectosLatex({ indexedDB: idb = globalThis.indexedDB } = {}) {
  const db = await abrirBase(idb);
  try {
    const tx = db.transaction('proyectos', 'readonly');
    const proyectos = await pedir(tx.objectStore('proyectos').getAll());
    await esperar(tx);
    return proyectos.filter((p) => p.plantilla === 'aulac' && p.enPapelera === undefined).sort((a, b) => b.modificado - a.modificado || a.id.localeCompare(b.id));
  } finally { db.close(); }
}

export async function abrirProyectoLatex(id, { indexedDB: idb = globalThis.indexedDB } = {}) {
  const db = await abrirBase(idb);
  try {
    const tx = db.transaction(['proyectos', 'archivos'], 'readonly');
    const proyecto = await pedir(tx.objectStore('proyectos').get(id));
    if (!proyecto || proyecto.enPapelera !== undefined) throw new Error('El proyecto LaTeX no existe o está en la papelera.');
    const archivos = await pedir(tx.objectStore('archivos').index('porProyecto').getAll(id));
    await esperar(tx);
    return { proyecto, archivos };
  } finally { db.close(); }
}

export async function guardarProyectoLatex(id, archivos, { indexedDB: idb = globalThis.indexedDB, ahora = Date.now } = {}) {
  const db = await abrirBase(idb);
  try {
    const tx = db.transaction(['proyectos', 'archivos'], 'readwrite');
    const proyectos = tx.objectStore('proyectos');
    const proyecto = await pedir(proyectos.get(id));
    if (!proyecto || proyecto.enPapelera !== undefined) throw new Error('El proyecto LaTeX no existe o está en la papelera.');
    const store = tx.objectStore('archivos');
    const existentes = await pedir(store.index('porProyecto').getAllKeys(id));
    const preparados = archivos.map((archivo) => prepararArchivo(archivo, id, () => ahora()));
    for (const key of existentes) store.delete(key);
    const t = ahora();
    for (const archivo of preparados) store.put({ ...archivo, modificado: t });
    proyectos.put({ ...proyecto, modificado: t });
    await esperar(tx);
    return { ...proyecto, modificado: t };
  } finally { db.close(); }
}

// Interfaz de lectura pequeña para el tablero y otros módulos del mismo origen.
export async function proyectosRecientes(opciones) {
  return (await listarProyectosLatex(opciones)).slice(0, 8).map(({ id, nombre, modificado }) => ({ id, nombre, modificado, url: `/folio/#/proyecto/${encodeURIComponent(id)}` }));
}
