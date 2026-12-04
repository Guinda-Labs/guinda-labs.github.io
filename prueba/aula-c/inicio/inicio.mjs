import { crearProyectoLatex, proyectosRecientes } from '../nucleo/proyectos-latex.mjs';

const list = document.querySelector('#recientes');
const siteBase = '/prueba/aula-c/';
const seccion = document.createElement('section');
seccion.className = 'crear';
seccion.setAttribute('aria-label', 'Crear documento LaTeX');
seccion.innerHTML = '<h2>Crear</h2><label for="plantilla-latex">Documento LaTeX</label> <select id="plantilla-latex"><option value="ejemplo">Proyecto de ejemplo</option><option value="reporte-practica">Reporte de práctica</option></select> <button id="crear-latex" type="button">Crear documento</button> <output id="latex-state" role="status" aria-live="polite"></output>';
document.querySelector('main > section')?.before(seccion);

async function render() {
  let recent = [];
  try {
    recent = await proyectosRecientes();
    const local = JSON.parse(localStorage.getItem('aulac-recientes') || '[]');
    if (Array.isArray(local)) recent = [...recent, ...local];
  } catch { /* El tablero sigue disponible si Folio aún no creó su base local. */ }
  if (!Array.isArray(recent)) recent = [];
  list.replaceChildren();
  for (const p of recent.slice(0, 8)) {
    if (!p || typeof (p.nombre || p.title) !== 'string' || !/^\/?folio\/#\/proyecto\/[\w-]+$/.test(p.url || '')) continue;
    const li = document.createElement('li'), a = document.createElement('a');
    a.textContent = p.nombre || p.title; a.href = new URL(p.url.replace(/^\//, ''), new URL(siteBase, location.origin)).href;
    a.onclick = (e) => { e.preventDefault(); window.open(a.href, `aulac-${p.url.slice(1, 12)}`, 'width=1440,height=960,resizable=yes,scrollbars=yes')?.focus(); };
    li.append(a); list.append(li);
  }
  if (!list.children.length) list.textContent = 'Todavía no hay proyectos recientes.';
}

async function renderClases() {
  const section = document.querySelector('#clases');
  try {
    const response = await fetch(new URL('../lab/b309/indice.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const practices = await response.json();
    const list = document.createElement('ul');
    list.id = 'clases-practicas';
    for (const practice of practices) {
      const item = document.createElement('li'), link = document.createElement('a');
      link.href = `./lab/?practica=${encodeURIComponent(practice.id)}`;
      link.textContent = practice.title;
      item.append(link); list.append(item);
    }
    section.querySelector(':scope > a')?.remove();
    section.append(list);
  } catch (error) {
    console.error('AULA-C: no se pudo cargar el índice de laboratorios B309', { message: error.message, stack: error.stack });
  }
}

function proyectoEjemplo() {
  return { nombre: 'Proyecto de ejemplo', plantilla: 'aulac', principal: 'main.tex', archivos: [{ ruta: 'main.tex', contenido: String.raw`\documentclass{article}
\begin{document}
Proyecto de ejemplo para editar y compilar en Folio.
\end{document}
` }] };
}

async function proyectoReporte() {
  const base = new URL(`${siteBase}folio/plantillas/reporte-practica/`, location.origin);
  const rutas = ['main.tex', 'desarrollo.tex', 'referencias.bib', 'LICENCIA'];
  const archivos = await Promise.all(rutas.map(async (ruta) => {
    const respuesta = await fetch(new URL(ruta, base));
    if (!respuesta.ok) throw new Error(`No se pudo leer la plantilla de Folio (${ruta}, HTTP ${respuesta.status}).`);
    return { ruta, contenido: await respuesta.text() };
  }));
  return { nombre: 'Reporte de práctica', plantilla: 'aulac', principal: 'main.tex', archivos };
}

document.querySelector('#crear-latex').addEventListener('click', async (event) => {
  const boton = event.currentTarget, estado = document.querySelector('#latex-state');
  boton.disabled = true; estado.textContent = 'Creando el proyecto…';
  try {
    const exportacion = document.querySelector('#plantilla-latex').value === 'reporte-practica' ? await proyectoReporte() : proyectoEjemplo();
    const creado = await crearProyectoLatex(exportacion);
    location.assign(`${siteBase}folio/#/proyecto/${encodeURIComponent(creado.id)}`);
  } catch (error) {
    console.error('AULA-C: no se pudo crear el proyecto LaTeX', { message: error.message, stack: error.stack });
    estado.textContent = `No se pudo crear el proyecto: ${error.message}`;
  } finally { boton.disabled = false; }
});

render();
renderClases();
window.addEventListener('focus', render);
window.addEventListener('storage', (e) => { if (e.key === 'aulac-recientes') render(); });
