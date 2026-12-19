import { ajuste, corte, e, frecuencia, corriente, metales } from './modelo.mjs';
const $ = (id) => document.getElementById(id);
const lecturas = [];
let modelo = 'ideal';
const knob = $('volt-knob');
const millikanOption = document.createElement('option'); millikanOption.value = '#millikan'; millikanOption.textContent = 'Gota de aceite de Millikan'; $('instrumento-selector').append(millikanOption);
$('instrumento-selector').addEventListener('change', async (event) => {
  if (event.target.value === '#millikan') {
    const response = await fetch('./millikan.html');
    const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
    const sharedBar = document.querySelector('.bar-mount');
    document.body.innerHTML = parsed.body.innerHTML;
    document.body.prepend(sharedBar);
    document.title = parsed.title;
    const stylesheet = document.createElement('link'); stylesheet.rel = 'stylesheet'; stylesheet.href = './millikan.css'; document.head.append(stylesheet);
    await import('./millikan-ui.mjs');
    return;
  }
  location.href = './';
});

document.querySelectorAll('[data-tool]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-tool]').forEach((tool) => {
    const selected = tool === button;
    tool.classList.toggle('selected', selected);
    tool.setAttribute('aria-pressed', String(selected));
  });
  const target = button.dataset.tool === 'filtros' ? $('lambda') : button.dataset.tool === 'fotocelda' ? $('metal') : button.dataset.tool === 'fuente' ? knob : button.dataset.tool === 'pico' ? $('intensidad') : null;
  if (target) target.focus({ preventScroll: true });
}));

const v0 = () => corte(Number($('lambda').value), metales[$('metal').value].phiEv);
function pintar() {
  const lambdaNm = Number($('lambda').value), metal = metales[$('metal').value];
  const voltage = Number(knob.getAttribute('aria-valuenow')), intensity = Number($('intensidad').value) / 100;
  const cut = v0(), amps = corriente({ lambdaNm, phiEv: metal.phiEv, intensidad: intensity, voltaje: voltage, modelo });
  $('phi').textContent = `φ = ${metal.phiEv.toFixed(2)} eV`;
  $('metal-dibujo').textContent = metal.nombre;
  $('filtro-dibujo').textContent = `${lambdaNm} nm`;
  $('v0').textContent = `${Math.max(0, cut).toFixed(3)} V`;
  $('corriente').textContent = (amps * 1000).toFixed(1);
  $('aguja-texto').textContent = `${(amps * 1000).toFixed(1)} pA`;
  $('v-knob').textContent = `${voltage.toFixed(2)} V`;
  $('intensidad-valor').textContent = `${Math.round(intensity * 100)} %`;
  knob.setAttribute('aria-valuenow', voltage.toFixed(2));
  $('perilla').setAttribute('transform', `rotate(${Math.min(135, voltage / 3 * 270) - 135} 650 350)`);

  const wavelengthColor = ({365:'#8b78b8',405:'#7865c4',436:'#4169d8',546:'#279b55',578:'#d5a500'})[lambdaNm];
  for (const id of ['haz-entrada', 'haz-salida']) {
    $(id).setAttribute('stroke', wavelengthColor);
    $(id).setAttribute('stroke-opacity', lambdaNm === 365 ? '.32' : '.62');
    $(id).setAttribute('stroke-dasharray', lambdaNm === 365 ? '3 9' : 'none');
  }
  $('uv-nota').setAttribute('visibility', lambdaNm === 365 ? 'visible' : 'hidden');
  $('rayos').setAttribute('fill', wavelengthColor);
  const electrons = $('electrones'); electrons.innerHTML = '';
  const electronesEnTransito = cut > 0 && voltage < cut;
  if (cut > 0) for (let i = 0; i < 4; i++) {
    const path = electronesEnTransito ? `470;${470 + Math.max(8, (1 - voltage / cut) * 76)}` : '500;470;500';
    electrons.insertAdjacentHTML('beforeend', `<circle cy="${193 + i * 14}" r="4"><animate attributeName="cx" values="${path}" dur="${(1.2 + i * .17).toFixed(2)}s" repeatCount="indefinite"/></circle>`);
  }
  $('corriente-cero').textContent = cut > 0 && voltage >= cut ? 'Corriente cero: V ≥ V₀' : '';
  drawPlot();
}

function drawPlot() {
  const svg = $('plot'), W = 520, H = 280, l = 58, r = 12, top = 16, b = 54;
  const points = lecturas, xmin = 5e14, xmax = 9e14;
  const ys = points.map((p) => p.v0), ymin = Math.min(0, ...ys), ymax = Math.max(1, ...ys) * 1.12;
  const x = (v) => l + (v - xmin) / (xmax - xmin) * (W - l - r);
  const y = (v) => H - b - (v - ymin) / (ymax - ymin) * (H - top - b);
  const parts = [];
  for (let i = 0; i <= 4; i++) {
    const yy = top + i * (H - top - b) / 4;
    const label = ymax - (yy - top) / (H - top - b) * (ymax - ymin);
    parts.push(`<path d="M${l} ${yy}H${W-r}" stroke="var(--ipn-linea)"/><text x="${l-6}" y="${yy+4}" text-anchor="end" fill="var(--ipn-tenue)">${label.toFixed(1)}</text>`);
  }
  for (let i = 0; i <= 4; i++) {
    const xx = l + i * (W - l - r) / 4;
    parts.push(`<path d="M${xx} ${top}V${H-b}" stroke="var(--ipn-linea)" stroke-opacity=".35"/><text x="${xx}" y="${H-b+18}" text-anchor="middle" fill="var(--ipn-tenue)">${5+i}</text>`);
  }
  parts.push(`<path d="M${l} ${top}V${H-b}H${W-r}" fill="none" stroke="var(--ipn-texto)"/><text x="${(l+W-r)/2}" y="${H-6}" text-anchor="middle" fill="var(--ipn-texto)">f (10¹⁴ Hz)</text><text transform="translate(14 ${(H-b+top)/2}) rotate(-90)" text-anchor="middle" fill="var(--ipn-texto)">eV₀ (eV)</text>`);
  if (points.length > 1) {
    const fit = ajuste(points), y1 = (fit.h*xmin-fit.phi*e)/e, y2 = (fit.h*xmax-fit.phi*e)/e;
    parts.push(`<path d="M${x(xmin)} ${y(y1)}L${x(xmax)} ${y(y2)}" stroke="var(--aulac-canal2)" stroke-width="2.5"/>`);
  }
  const mercury = [365, 405, 436, 546, 578].map((lambdaNm) => ({ lambdaNm, frequency: frecuencia(lambdaNm) }));
  for (const line of mercury) {
    const xx = x(line.frequency);
    parts.push(`<path class="hg-mark" data-lambda="${line.lambdaNm}" d="M${xx} ${H-b-8}v8" stroke="var(--ipn-acento-fuerte)" stroke-opacity=".48" stroke-width="2"><title>${line.lambdaNm} nm · Hg</title></path>`);
  }
  for (const p of points) parts.push(`<circle cx="${x(p.frecuencia)}" cy="${y(p.v0)}" r="5" fill="var(--ipn-acento)"/>`);
  svg.innerHTML = parts.join('');
  if (points.length > 1) {
    const fit = ajuste(points);
    $('fit').textContent = `h = ${fit.h.toExponential(4)} J·s · error ${fit.errorPorcentaje.toFixed(3)} % · ordenada = −φ = ${(-fit.phi).toFixed(3)} eV`;
  } else $('fit').textContent = `Lecturas: ${points.length}. Registra al menos dos longitudes de onda para ajustar la recta.`;
}

for (const input of [$('lambda'), $('metal'), $('intensidad')]) input.addEventListener('input', pintar);
document.querySelectorAll('[data-model]').forEach((button) => button.addEventListener('click', () => {
  modelo = button.dataset.model;
  document.querySelectorAll('[data-model]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  pintar();
}));

function setVoltage(value) {
  knob.setAttribute('aria-valuenow', Math.max(0, Math.min(3, value)).toFixed(2));
  pintar();
}
let dragging = false;
function pointerVoltage(event) {
  const svg = $('montaje'), point = svg.createSVGPoint();
  point.x = event.clientX; point.y = event.clientY;
  const position = point.matrixTransform(svg.getScreenCTM().inverse());
  const dx = position.x - 650, dy = position.y - 350;
  const angle = Math.max(-135, Math.min(135, Math.atan2(dx, -dy) * 180 / Math.PI));
  setVoltage((angle + 135) / 270 * 3);
}
knob.addEventListener('pointerdown', (event) => { dragging = true; knob.setPointerCapture(event.pointerId); pointerVoltage(event); });
knob.addEventListener('pointermove', (event) => { if (dragging) pointerVoltage(event); });
knob.addEventListener('pointerup', () => { dragging = false; });
knob.addEventListener('keydown', (event) => {
  const value = Number(knob.getAttribute('aria-valuenow'));
  const steps = { ArrowRight: .01, ArrowUp: .01, ArrowLeft: -.01, ArrowDown: -.01, PageUp: .1, PageDown: -.1 };
  if (event.key in steps) { event.preventDefault(); setVoltage(value + steps[event.key]); }
  else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); setVoltage(event.key === 'Home' ? 0 : 3); }
});
$('tomar').addEventListener('click', () => {
  const lambdaNm = Number($('lambda').value), cut = Math.max(0, v0());
  setVoltage(cut);
  const prior = lecturas.find((point) => point.lambdaNm === lambdaNm);
  if (prior) prior.v0 = cut; else lecturas.push({ lambdaNm, frecuencia: frecuencia(lambdaNm), v0: cut });
  $('estado').textContent = `V₀ registrado: ${lambdaNm} nm`;
  drawPlot();
});
$('limpiar').addEventListener('click', () => { lecturas.splice(0); $('estado').textContent = 'Lecturas borradas'; drawPlot(); });
pintar();
