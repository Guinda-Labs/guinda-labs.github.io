import { crearProyectoLatex, proyectosRecientes } from '../nucleo/proyectos-latex.mjs';

// Miniatura didáctica: circuito RLC serie con escalón de 5 V e integración RK4.
{
  const svg = document.querySelector('#graf'), control = document.querySelector('#rr');
  if (svg && control) {
    const NS = 'http://www.w3.org/2000/svg', L = .01, C = 1e-6, V = 5, T = .002, N = 400;
    const m = { l: 44, r: 12, t: 12, b: 50 }, W = 480, H = 240, pw = W - m.l - m.r, ph = H - m.t - m.b;
    const X = t => m.l + pw * t / T, Y = v => m.t + ph * (1 - v / 10);
    const el = (name, attrs, value) => { const node = document.createElementNS(NS, name); for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val); if (value !== undefined) node.textContent = value; return node; };
    const fmt = (n, d) => n.toFixed(d).replace('.', ',');
    const curves = { A: t => V * (1 - Math.exp(-t / .00025)), B: t => V * (1 - Math.exp(-t / .0005) * Math.cos(2 * Math.PI * t / .00065)), C: t => V * (1 - Math.cos(2 * Math.PI * t / .00063)) };
    function points(R) {
      const dt = T / N, result = [[0, 0]]; let vc = 0, i = 0;
      const f = (v, current) => [current / C, (V - R * current - v) / L];
      for (let k = 1; k <= N; k++) {
        const a = f(vc, i), b = f(vc + dt * a[0] / 2, i + dt * a[1] / 2), c = f(vc + dt * b[0] / 2, i + dt * b[1] / 2), d = f(vc + dt * c[0], i + dt * c[1]);
        vc += dt / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); i += dt / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); result.push([k * dt, vc]);
      }
      return result;
    }
    function draw() {
      const R = Number(control.value), selected = document.querySelector('input[name="pred"]:checked')?.value;
      document.querySelector('#rrv').textContent = `${R} Ω`; document.querySelector('#esq-rt').textContent = `R = ${R} Ω`;
      const sim = points(R), peak = Math.max(...sim.map(p => p[1])), zeta = R / 2 * Math.sqrt(C / L), real = zeta < 1 ? 'B' : 'A';
      const route = ps => ps.map((p, k) => `${k ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
      svg.replaceChildren(); const grid = 'var(--ipn-linea)', muted = 'var(--ipn-tenue)';
      for (const v of [0, 5, 10]) { svg.append(el('line', { x1: m.l, x2: W-m.r, y1: Y(v), y2: Y(v), stroke: grid })); svg.append(el('text', { x: m.l-6, y: Y(v)+4, 'text-anchor': 'end', fill: muted, 'font-size': 15 }, String(v))); }
      for (const t of [0, .5, 1, 1.5, 2]) svg.append(el('text', { x: X(t*.001), y: H-28, 'text-anchor': 'middle', fill: muted, 'font-size': 15 }, fmt(t, 1)));
      svg.append(el('text', { x: m.l+pw/2, y: H-6, 'text-anchor': 'middle', fill: muted, 'font-size': 15 }, 't (ms)'), el('text', { x: 4, y: m.t+4, fill: muted, 'font-size': 15 }, 'V'));
      svg.append(el('line', { x1: m.l, x2: W-m.r, y1: Y(V), y2: Y(V), stroke: muted, 'stroke-width': 2, 'stroke-dasharray': '2 4' }));
      if (selected) svg.append(el('path', { d: route(Array.from({ length: N+1 }, (_, k) => [k*T/N, curves[selected](k*T/N)])), fill: 'none', stroke: 'var(--aulac-canal2)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
      svg.append(el('path', { d: route(sim), fill: 'none', stroke: 'var(--ipn-acento)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      const overshoot = Math.max(0, (peak-V)/V*100), detail = `R = ${R} Ω · ζ = ${fmt(zeta, 2)} · pico ${fmt(peak, 1)} V${overshoot > .5 ? ` (sobretiro ${Math.round(overshoot)} %)` : ' (sin sobretiro)'}. `;
      const status = document.querySelector('#lectura');
      if (!selected) status.textContent = detail + 'Elige una predicción para compararla.';
      else if (selected === 'C') status.textContent = detail + 'No: con R mayor que 0 la resistencia disipa energía y la oscilación se apaga.';
      else if (selected === real) status.textContent = detail + `Coincide: ${real === 'B' ? 'ζ < 1, el circuito es subamortiguado.' : 'ζ ≥ 1, el circuito no oscila (R ≥ 200 Ω).'}`;
      else status.textContent = detail + `No coincide: ${real === 'B' ? 'ζ < 1, así que oscila antes de estabilizarse.' : 'ζ ≥ 1, así que no oscila (R ≥ 200 Ω).'}`;
    }
    control.addEventListener('input', draw); document.querySelectorAll('input[name="pred"]').forEach(input => input.addEventListener('change', draw)); draw();
  }
}

const list = document.querySelector('#recientes');
const siteBase = '/prueba/aula-c/';
const seccion = document.createElement('section');
seccion.className = 'crear';
seccion.setAttribute('aria-label', 'Crear documento LaTeX');
seccion.innerHTML = '<h2>Crear</h2><label for="plantilla-latex">Documento LaTeX</label> <select id="plantilla-latex"><option value="ejemplo">Proyecto de ejemplo</option><option value="reporte-practica">Reporte de práctica</option></select> <button id="crear-latex" type="button">Crear documento</button> <output id="latex-state" role="status" aria-live="polite"></output>';
document.querySelector('.recientes')?.append(seccion);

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
    const leccion = document.createElement('li'), enlace = document.createElement('a');
    enlace.href = './clases/equilibrio-b1/';
    enlace.textContent = 'Cuando una reacción puede ir hacia atrás · Equilibrio químico B1';
    leccion.append(enlace); list.append(leccion);
    const leccionB2 = document.createElement('li'), enlaceB2 = document.createElement('a');
    enlaceB2.href = './clases/equilibrio-b2/';
    enlaceB2.textContent = 'Q frente a K y el lago de Berthollet · Equilibrio químico B2';
    leccionB2.append(enlaceB2); list.append(leccionB2);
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
