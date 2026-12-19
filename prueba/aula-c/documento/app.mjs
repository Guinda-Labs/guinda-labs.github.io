// Interfaz del prototipo: abre un .aulac, muestra fuente + verificación a la izquierda y el documento a la derecha.
// Calcula en el navegador: celdas Octave (evaluador JS), medidos y DC/AC/tran/Monte Carlo (ngspice-web o MNA).
import { parse, verificar } from './formato.mjs';
import { renderDocumento, ESTILOS, activarEscenarios, ajustarPaginas } from './render.mjs';
import { calcularOctave, medidosDeTablas, propuestos, simularCircuito, simularMonteCarlo, sustituciones, reemplazarCelda } from './simulacion.mjs';
import { importarDocx, camposDePortada } from './portada-docx.mjs';
import { leerAulac, escribirAulac } from '../nucleo/aulac-archivo.mjs';
import { motorNgspice, elegirMotor } from './motores.mjs';
import { MotorNgspiceWeb } from '../lab/motor/ngspice-web.mjs';
import { exportarTex } from './exportar-tex.mjs';
import { crearProyectoLatex } from '../nucleo/proyectos-latex.mjs';
import { motorMNA } from './motores.mjs';
import { instalarPasos } from './pasos.mjs';

const $ = (s) => document.querySelector(s);
const fuente = $('#fuente'), lista = $('#verif'), hoja = $('#doc'), estado = $('#estado'), resumen = $('#resumen'), der = $('.der');
let manifiestoClase = null;
const parametrosInicio = new URLSearchParams(location.search);
if (parametrosInicio.has('clase')) document.body.classList.add('modo-clase');
$('#toggle-paneles').addEventListener('click', (e) => {
  const mostrar = !document.body.classList.contains('paneles-visibles');
  document.body.classList.toggle('paneles-visibles', mostrar);
  e.currentTarget.setAttribute('aria-expanded', String(mostrar));
  e.currentTarget.textContent = mostrar ? 'Ocultar fuente y verificación' : 'Mostrar fuente y verificación';
});
const VER = 3; // sube al cambiar los ejemplos para no restaurar copias viejas
const CLAVE = 'aulac-documento', CLAVE_ZOOM = 'aulac-zoom', CLAVE_PORTADAS = 'aulac-portadas';
let baseVars = {}, esquemas = {}, adjuntos = { circuitos: {}, capturas: {} }, nombre = 'sin-titulo.aulac', origen = 'archivo', temporizador = 0;
const cache = new Map(); // clave de circuito+valores → {vars, diag, motor, hora}
const simEstado = {}; // idCircuito → {estado, motor, hora, mensaje}
let motorElegido = null, clienteNgspice = null, genSim = 0;

const almacen = {
  leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};

const estilo = document.createElement('style');
estilo.textContent = ESTILOS;
document.head.appendChild(estilo);
activarEscenarios(hoja);

// ---------- portadas importadas (.docx), solo en este navegador ----------
let portadas = almacen.leer(CLAVE_PORTADAS);
if (!portadas || typeof portadas.items !== 'object' || !portadas.items) portadas = { sel: '', items: {} };
function dibujarGaleria() {
  const g = $('#galeria'); g.replaceChildren();
  const opcion = (valor, texto) => {
    const l = document.createElement('label'); l.className = 'chip';
    const r = document.createElement('input'); r.type = 'radio'; r.name = 'portada'; r.value = valor; r.checked = (portadas.sel || '') === valor;
    r.addEventListener('change', () => { portadas.sel = valor; almacen.guardar(CLAVE_PORTADAS, portadas); dibujar(false); });
    l.append(r, document.createTextNode(' ' + texto)); g.append(l);
  };
  opcion('', 'Clásica UPIITA');
  for (const n of Object.keys(portadas.items)) opcion(n, n);
}
async function importarPortada(f) {
  try {
    const doc = parse(fuente.value);
    const r = await importarDocx(new Uint8Array(await f.arrayBuffer()), camposDePortada(doc.meta.portada));
    // con el mismo nombre que pide el documento se guarda con esa clave; con otro nombre queda en la galería
    portadas.items[f.name] = r.html; portadas.sel = f.name;
    almacen.guardar(CLAVE_PORTADAS, portadas);
    dibujarGaleria(); dibujar(false);
    estado.textContent = `Portada «${f.name}» importada · campos: ${r.campos.join(', ') || 'ninguno'}${r.avisos.length ? ' · ' + r.avisos.join('; ') : ''}`;
  } catch (e) { estado.textContent = 'No se pudo importar la portada: ' + e.message; }
}
$('#portada-docx').addEventListener('change', (e) => { if (e.target.files[0]) importarPortada(e.target.files[0]); e.target.value = ''; });

const ICONO = { error: '✗', aviso: '⚠', ok: '✓' };

// ---------- zoom ----------
let zoom = almacen.leer(CLAVE_ZOOM) ?? 'ajustar'; // 'ajustar' o porcentaje
const PASOS = [50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200];
const ANCHO_HOJA = 816; // 8.5 in a 96 dpi
function escalaActual() {
  if (zoom !== 'ajustar') return zoom / 100;
  if (matchMedia('(max-width:8.9in)').matches) return 1; // en pantallas angostas la hoja ya es fluida
  return Math.min(1, Math.max(0.3, (der.clientWidth - 24) / ANCHO_HOJA));
}
function aplicarZoom() {
  const e = escalaActual();
  hoja.style.zoom = String(e);
  $('#zoomval').textContent = zoom === 'ajustar' ? `Ancho · ${Math.round(e * 100)} %` : `${Math.round(e * 100)} %`;
  $('#zoomfit').setAttribute('aria-pressed', String(zoom === 'ajustar'));
}
function paso(dir) {
  const pct = Math.round(escalaActual() * 100);
  const sig = dir > 0 ? PASOS.find((p) => p > pct) ?? PASOS.at(-1) : [...PASOS].reverse().find((p) => p < pct) ?? PASOS[0];
  zoom = sig; almacen.guardar(CLAVE_ZOOM, zoom); aplicarZoom();
}
$('#zoommas').addEventListener('click', () => paso(1));
$('#zoommenos').addEventListener('click', () => paso(-1));
$('#zoomfit').addEventListener('click', () => { zoom = 'ajustar'; almacen.guardar(CLAVE_ZOOM, zoom); aplicarZoom(); });
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (zoom === 'ajustar') aplicarZoom(); }).observe(der);
window.addEventListener('beforeprint', () => { hoja.style.zoom = '1'; ajustarPaginas(hoja); });
window.addEventListener('afterprint', () => { ajustarPaginas(hoja); aplicarZoom(); });

// ---------- simulación ----------
const claveCircuito = (doc, c) => JSON.stringify([c.id, c.analisis, c.elementos, c.sondas, c.medidas, c.ac, c.tran, c.mc, c.specs, c.escenarios.map((e) => [e.nombre, sustituciones(doc, e).valores])]);
const cederDibujo = () => new Promise((resolve) => setTimeout(resolve, 0));

async function motor(c) {
  if (!motorElegido) {
    motorElegido = (async () => {
      clienteNgspice ||= new MotorNgspiceWeb();
      const ng = motorNgspice(clienteNgspice);
      // Una sola carga por sesión; la elección de respaldo se hace por bloque.
      const disponible = await ng.disponible();
      return { ...ng, disponible: async () => disponible };
    })();
  }
  return elegirMotor(await motorElegido, c);
}

async function simularPendientes(doc) {
  const mi = ++genSim;
  const pendientes = doc.circuitos.filter((c) => !cache.has(claveCircuito(doc, c)) || c.mc && !cache.get(claveCircuito(doc, c)).mcListo);
  if (!pendientes.length) return;
  for (const c of pendientes) simEstado[c.id] = { estado: 'ejecutando' };
  dibujar(false);
  for (const c of pendientes) {
    const anterior = cache.get(claveCircuito(doc, c));
    if (anterior) { simEstado[c.id] = { estado: 'listo', motor: anterior.motor, hora: anterior.hora }; continue; }
    try {
      const { motor: m, aviso } = await motor(c);
      const r = await simularCircuito(doc, c, m);
      if (mi !== genSim) return;
      if (aviso) r.diag.unshift({ nivel: 'aviso', mensaje: aviso });
      cache.set(claveCircuito(doc, c), r);
      simEstado[c.id] = r.diag.some((d) => d.nivel === 'error') ? { estado: 'error', mensaje: r.diag.find((d) => d.nivel === 'error').mensaje } : { estado: 'listo', motor: r.motor, hora: r.hora };
    } catch (e) {
      simEstado[c.id] = { estado: 'error', mensaje: e.message };
    }
    if (mi !== genSim) return; // llegó una edición más nueva: ella relanzará lo que falte
    dibujar(false);
    await cederDibujo();
  }
  for (const c of pendientes.filter((x) => x.mc && simEstado[x.id]?.estado === 'listo')) {
    if (mi !== genSim) return;
    const { motor: m } = await motor(c);
    const r = await simularMonteCarlo(doc, c, m, {
      cancelar: () => mi !== genSim,
      progreso: async (n, total) => {
        if (mi !== genSim) return;
        simEstado[c.id] = { estado: 'ejecutando', mensaje: `MC ${n}/${total}` };
        dibujar(false); await cederDibujo();
      },
    });
    if (mi !== genSim) return;
    const nominal = cache.get(claveCircuito(doc, c));
    Object.assign(nominal.vars, r.vars); nominal.diag.push(...r.diag); nominal.mcListo = true;
    simEstado[c.id] = r.diag.some((d) => d.nivel === 'error') ? { estado: 'error', mensaje: r.diag.find((d) => d.nivel === 'error').mensaje } : { estado: 'listo', motor: r.motor, hora: r.hora };
    dibujar(false);
  }
  dibujar(false);
}

// ---------- dibujo ----------
function dibujar(simular = true) {
  const doc = parse(fuente.value);
  const oct = calcularOctave(doc);
  const simVars = {}, simDiag = [];
  for (const c of doc.circuitos) {
    const r = cache.get(claveCircuito(doc, c));
    if (r) { Object.assign(simVars, r.vars); simDiag.push(...r.diag.map((d) => ({ linea: c.elementos[0]?.linea || 1, ...d }))); }
  }
  const sondas = new Set([...doc.sondas, ...doc.circuitos.flatMap((c) => c.medidas.map((m) => m.nombre))]);
  const base = Object.fromEntries(Object.entries(baseVars).filter(([k]) => !(k.includes('@') && sondas.has(k.split('@')[0]))));
  const variables = { ...base, ...propuestos(doc), ...medidosDeTablas(doc), ...oct.vars, ...simVars };
  const items = verificar(doc, variables, { ejecutadas: oct.ejecutadas, extra: [...oct.diag, ...simDiag], portadas });
  const y = der.scrollTop;
  hoja.innerHTML = renderDocumento(doc, { variables, esquemas, salidas: oct.salidas, simulacion: simEstado, portadas, modoClase: document.body.classList.contains('modo-clase') });
  instalarPasos(hoja);
  instalarIntegraciones();
  requestAnimationFrame(() => { ajustarPaginas(hoja); aplicarZoom(); der.scrollTop = y; });
  const cuenta = (n) => items.filter((x) => x.nivel === n).length;
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  resumen.textContent = `${pl(cuenta('error'), 'error', 'errores')} · ${pl(cuenta('aviso'), 'aviso', 'avisos')} · ${pl(cuenta('ok'), 'correcto', 'correctos')}`;
  lista.replaceChildren(...items.map((it) => {
    const li = document.createElement('li');
    li.className = it.nivel;
    li.innerHTML = `<span class="ic" aria-hidden="true">${ICONO[it.nivel]}</span><span class="msg"></span><button type="button" class="ln" title="Ir a la línea">L${it.linea}</button>`;
    li.querySelector('.msg').textContent = it.mensaje;
    li.querySelector('.ln').addEventListener('click', () => irALinea(it.linea));
    return li;
  }));
  $('#nombre').textContent = nombre;
  const pedida = doc.meta.portada && typeof doc.meta.portada === 'object' ? doc.meta.portada.archivo : '';
  const falta = !!pedida && !portadas.items[pedida]; // el documento pide una portada .docx que aún no se importó
  $('#portada-docx').labels[0]?.classList.toggle('pide', falta);
  estado.textContent = `${doc.bloques.length} bloques · ${Object.keys(variables).length} variables${falta ? ` · Falta la portada «${pedida}»: use «Importar mi portada (.docx)»` : ''}`;
  almacen.guardar(CLAVE, { ver: VER, origen, nombre, texto: fuente.value, vars: origen === 'ejemplo' ? undefined : baseVars });
  if (simular && doc.circuitos.length) simularPendientes(doc);
}

function instalarIntegraciones(){
 hoja.querySelectorAll('.indice-unidades,.navegacion-unidad').forEach(n=>n.remove());
 const q=new URLSearchParams(location.search),clase=q.get('clase');
 if(clase&&manifiestoClase){const unidades=manifiestoClase.unidades||[],actual=unidades.findIndex(u=>String(u.id)===q.get('unidad'));const nav=document.createElement('nav');nav.className='indice-unidades';nav.setAttribute('aria-label','Índice de unidades');for(const u of unidades){const a=document.createElement('a');a.href=`?clase=${encodeURIComponent(clase)}&unidad=${encodeURIComponent(u.id)}`;a.textContent=`${u.id} · ${u.titulo}`;if(String(u.id)===q.get('unidad'))a.setAttribute('aria-current','page');nav.append(a)}if((manifiestoClase.documentos||[]).some(d=>typeof d==='object'&&String(d.unidad)==='interactiva')){const a=document.createElement('a');a.href='?clase=opamps&unidad=interactiva';a.textContent='Lección interactiva: inversor';nav.append(a)}hoja.prepend(nav);const pie=document.createElement('nav');pie.className='navegacion-unidad';pie.setAttribute('aria-label','Navegación entre unidades');if(actual>0){const a=document.createElement('a');a.href=`?clase=${encodeURIComponent(clase)}&unidad=${encodeURIComponent(unidades[actual-1].id)}`;a.textContent='Anterior';pie.append(a)}if(actual>=0&&actual<unidades.length-1){const a=document.createElement('a');a.href=`?clase=${encodeURIComponent(clase)}&unidad=${encodeURIComponent(unidades[actual+1].id)}`;a.textContent='Siguiente';pie.append(a)}if(pie.childElementCount)hoja.append(pie);}
 hoja.querySelectorAll('[data-abrir-laboratorio]').forEach(b=>b.onclick=()=>{if(!['127.0.0.1','localhost'].includes(location.hostname)){b.nextElementSibling.textContent='Este bloque requiere el escritorio AULA-C.';return}location.href=`../lab/?clase=${encodeURIComponent(clase||'opamps')}&lab=${encodeURIComponent(b.dataset.abrirLaboratorio)}`});
 hoja.querySelectorAll('.bloque-estudio').forEach(async box=>{if(location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){box.querySelector('.estudio-aviso').textContent='Este bloque de estudio requiere el escritorio AULA-C.';return}const target=box.querySelector('.estudio-contenido');try{for(const id of (box.dataset.preguntas||'').split(',').filter(Boolean)){const p=await fetch(`/api/clase-estudio/${encodeURIComponent(clase||'opamps')}/preguntas/${id}`).then(r=>{if(!r.ok)throw Error();return r.json()});const article=document.createElement('article');article.innerHTML=`<h3>${p.objetivo}</h3><button type="button">Generar pregunta</button><p class="enunciado"></p><label>Respuesta <input aria-label="Respuesta"></label><button type="button" class="responder">Calificar</button><p role="status"></p><details><summary>Procedimiento</summary><ol></ol></details>`;const [gen,statement,input,answer,status,list]=[article.querySelector('button'),article.querySelector('.enunciado'),article.querySelector('input'),article.querySelector('.responder'),article.querySelector('[role=status]'),article.querySelector('ol')];gen.onclick=async()=>{const inst=await fetch(`/api/clase-estudio/${clase}/preguntas/${id}/generar`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({semilla:Date.now()>>>0})}).then(r=>r.json());statement.textContent=inst.enunciado;article.dataset.semilla=inst.semilla;list.replaceChildren(...inst.procedimiento.map(x=>Object.assign(document.createElement('li'),{textContent:x})));};answer.onclick=async()=>{const result=await fetch(`/api/clase-estudio/${clase}/preguntas/${id}/responder`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({semilla:Number(article.dataset.semilla),respuesta:input.value})}).then(r=>r.json());status.textContent=result.correcta?'Correcta.':result.diagnostico;};target.append(article)}for(const id of (box.dataset.tarjetas||'').split(',').filter(Boolean)){const card=await fetch(`/api/clase-estudio/${clase}/tarjetas/${id}`).then(r=>{if(!r.ok)throw Error();return r.json()});const a=document.createElement('article');a.innerHTML=`<h3>Tarjeta de repaso</h3><p></p><button>Mostrar respuesta</button><div hidden></div><label>Calificación <select><option>otra vez</option><option>bien</option><option>fácil</option></select></label><button class="calificar">Guardar</button><p role="status"></p>`;a.querySelector('p').textContent=card.pregunta;a.querySelector('button').onclick=()=>{a.querySelector('div').hidden=false;a.querySelector('div').textContent=card.respuesta};a.querySelector('.calificar').onclick=async()=>{await fetch(`/api/clase-estudio/${clase}/tarjetas/${id}/repasar`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({valor:a.querySelector('select').value})});a.querySelector('[role=status]').textContent='Calificación guardada.'};target.append(a)}}catch{box.querySelector('.estudio-aviso').textContent='No se pudo cargar la actividad de estudio.'}});
}

function irALinea(n) {
  const lineas = fuente.value.split('\n');
  let pos = 0;
  for (let k = 0; k < n - 1 && k < lineas.length; k++) pos += lineas[k].length + 1;
  fuente.focus();
  fuente.setSelectionRange(pos, pos + (lineas[n - 1] || '').length);
  const alto = parseFloat(getComputedStyle(fuente).lineHeight) || 18;
  fuente.scrollTop = Math.max(0, (n - 4) * alto);
}

function programar() { clearTimeout(temporizador); temporizador = setTimeout(dibujar, 250); }
fuente.addEventListener('input', programar);

// Celdas «Valor medido» editables en el documento → se reescribe la fuente y se recalcula.
hoja.addEventListener('focusout', (e) => {
  const ed = e.target.closest && e.target.closest('.ed');
  if (!ed) return;
  const nuevo = ed.textContent.trim().replace(/\s+/g, ' ');
  if (nuevo === (ed.dataset.orig === 'nominal' || ed.dataset.orig === '?' ? '' : ed.dataset.orig)) return;
  fuente.value = reemplazarCelda(fuente.value, +ed.dataset.linea, +ed.dataset.col, nuevo || (ed.dataset.orig === '?' ? '?' : 'nominal'));
  dibujar();
});
hoja.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.ed')) { e.preventDefault(); e.target.blur(); } });
hoja.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.sim-btn');
  if (!b) return;
  const doc = parse(fuente.value);
  for (const c of doc.circuitos) cache.delete(claveCircuito(doc, c));
  motorElegido = null;
  simularPendientes(doc);
});

// ---------- archivos ----------
async function abrirArchivo(f) {
  const bytes = new Uint8Array(await f.arrayBuffer());
  if (/\.json$/i.test(f.name)) { try { baseVars = JSON.parse(new TextDecoder().decode(bytes)); } catch { alert('El JSON de variables no es válido.'); return; } }
  else {
    try {
      const a = await leerAulac(bytes);
      if (!/\.aulac(?:\.md)?$/i.test(f.name)) throw new Error('Elija un archivo .aulac o .aulac');
      fuente.value = a.documento; nombre = f.name; origen = 'archivo'; esquemas = {};
      adjuntos = { circuitos: a.circuitos, capturas: a.capturas };
    } catch (e) { alert(`No se pudo abrir el documento: ${e.message}`); return; }
  }
  dibujar();
}
$('#abrir').addEventListener('change', (e) => { if (e.target.files[0]) abrirArchivo(e.target.files[0]); e.target.value = ''; });
$('#vars').addEventListener('change', (e) => { if (e.target.files[0]) abrirArchivo(e.target.files[0]); e.target.value = ''; });
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => { e.preventDefault(); for (const f of e.dataTransfer.files) abrirArchivo(f); });
$('#pdf').addEventListener('click', () => window.print());
$('#abrir-folio').addEventListener('click', async () => {
  const proyecto = exportarTex(fuente.value, nombre);
  const folio = new URL('../folio/', location.href);
  const boton = $('#abrir-folio');
  boton.disabled = true;
  estado.textContent = 'Preparando el proyecto LaTeX…';
  try {
    let disponible = false;
    try {
      const respuesta = await fetch(folio.href, { headers: { Accept: 'text/html' }, cache: 'no-store', signal: AbortSignal.timeout(6000) });
      disponible = respuesta.ok;
      await respuesta.arrayBuffer();
    } catch { /* si la ruta no responde, se entrega la exportación .tex */ }
    if (!disponible) {
      const main = proyecto.archivos.find((a) => a.ruta === proyecto.principal).contenido;
      const url = URL.createObjectURL(new Blob([main], { type: 'application/x-tex;charset=utf-8' }));
      const enlace = document.createElement('a'); enlace.href = url; enlace.download = `${proyecto.nombre || 'documento'}.tex`; enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      estado.textContent = 'Estudio LaTeX no disponible; se descargó el archivo .tex.';
      return;
    }
    const creado = await crearProyectoLatex(proyecto);
    location.assign(`${folio.href}#/proyecto/${encodeURIComponent(creado.id)}`);
  } catch (error) {
    console.error('AULA-C: fallo al crear o abrir el proyecto LaTeX en Folio', { nombre: proyecto.nombre, message: error.message, stack: error.stack });
    estado.textContent = `No se pudo abrir el proyecto en Folio: ${error.message}`;
  } finally {
    boton.disabled = false;
  }
});
$('#guardar').addEventListener('click', async () => {
  try {
    const bytes = await escribirAulac({ documento: fuente.value, ...adjuntos });
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.aulac+zip' }));
    const a = document.createElement('a'); a.href = url; a.download = `${nombre.replace(/\.aulac(?:\.md)?$/i, '') || 'documento'}.aulac`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) { alert(`No se pudo guardar el documento: ${e.message}`); }
});
$('#ejemplo').addEventListener('click', () => cargarEjemplo(true));

async function cargarEjemplo(conTexto = true) {
  try {
    const [md, vars, svg] = await Promise.all([
      conTexto ? fetch('ejemplos/kirchhoff.aulac').then((r) => r.text()) : Promise.resolve(null),
      fetch('ejemplos/kirchhoff.variables.json').then((r) => r.json()),
      fetch('ejemplos/kirchhoff.circ1.svg').then((r) => r.text()),
    ]);
    if (md !== null) { fuente.value = md; nombre = 'kirchhoff.aulac'; }
    baseVars = vars; esquemas = { circ1: svg }; adjuntos = { circuitos: {}, capturas: {} }; origen = 'ejemplo';
    dibujar();
  } catch {
    estado.textContent = 'No se pudo leer el ejemplo: abra esta página desde un servidor estático (no file://).';
  }
}

// ---------- arranque: último documento o ejemplo ----------
const previo = almacen.leer(CLAVE);
aplicarZoom();
dibujarGaleria();
const claseSolicitada = parametrosInicio.get('clase');
const practicaSolicitada = parametrosInicio.get('practica');
if (practicaSolicitada === 'tc-p1' || practicaSolicitada === 'tc-p2' || practicaSolicitada === 'tc-p3') {
  (async () => {
    const base = practicaSolicitada === 'tc-p1' ? '../lab/tc-kirchhoff/' : practicaSolicitada === 'tc-p2' ? '../lab/tc-mallas/' : '../lab/tc-nodos/';
    const documento = practicaSolicitada === 'tc-p1' ? 'practica-1.aulac' : practicaSolicitada === 'tc-p2' ? 'practica-2.aulac' : 'practica-3.aulac';
    const [respuesta, svg] = await Promise.all([fetch(base + documento), fetch(base + 'esquema.svg')]);
    if (!respuesta.ok || !svg.ok) throw Error('No se pudo cargar la práctica o su esquema');
    fuente.value = await respuesta.text();
    esquemas = { circ1: await svg.text() };
    nombre = practicaSolicitada === 'tc-p1' ? 'TC · Práctica 1 · Leyes de Kirchhoff' : practicaSolicitada === 'tc-p2' ? 'TC · Práctica 2 · Método de mallas' : 'TC · Práctica 3 · Método de nodos';
    origen = 'archivo';
    dibujar();
  })().catch(e => { estado.textContent = e.message; });
} else if (claseSolicitada) {
  (async()=>{const base=`../clases/${encodeURIComponent(claseSolicitada)}/`;const m=await fetch(base+'manifiesto.json').then(r=>{if(!r.ok)throw Error('No se pudo leer el manifiesto de la clase');return r.json()});manifiestoClase=m;const unit=parametrosInicio.get('unidad');const docs=m.documentos||[];const doc=unit===null?docs[0]:docs.find(d=>typeof d==='object'&&String(d.unidad)===String(unit));const file=typeof doc==='string'?doc:doc?.archivo;if(!file)throw Error('La unidad solicitada no está declarada en el manifiesto');const r=await fetch(base+file);if(!r.ok)throw Error('No se pudo abrir el documento de clase');fuente.value=await r.text();nombre=`${claseSolicitada}.aulac`;origen='archivo';dibujar()})().catch(e=>{estado.textContent=e.message});
} else if (previo && previo.ver === VER && typeof previo.texto === 'string' && previo.texto.trim()) {
  fuente.value = previo.texto; nombre = previo.nombre || nombre; origen = previo.origen || 'archivo';
  if (origen === 'ejemplo') cargarEjemplo(false); else { baseVars = previo.vars || {}; dibujar(); }
} else cargarEjemplo(true);
