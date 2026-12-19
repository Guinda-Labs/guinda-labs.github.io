import { datos, kp, fraccionNO2, cocienteReaccion } from './equilibrio.mjs';
import { AYUDA, accionTecla } from '../lab/atajos.mjs';

const $ = (id) => document.getElementById(id);
const selector = $('instrumento-selector');
const gases = $('vista-gases');
const equilibrio = $('vista-equilibrio');
const rail = [...document.querySelectorAll('[data-experiment]')];
const modelos = [...document.querySelectorAll('[data-model]')];
const T = $('eq-temperatura'), P = $('eq-presion');
const lecturas = [];
let fraccionActual = fraccionNO2({ temperaturaK: Number(T.value), presionBar: Number(P.value) });
const fmt = (value, digits = 3) => Number(value).toLocaleString('es-MX', { maximumSignificantDigits: digits, useGrouping: false });

function elegirInstrumento(id) {
  const isEq = id === 'equilibrio';
  selector.value = id;
  gases.hidden = isEq;
  equilibrio.hidden = !isEq;
  const assembly = document.querySelector('.assembly');
  if (assembly) assembly.textContent = 'AULA-C ▾';
  rail.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.experiment === id)));
}
selector.addEventListener('change', () => elegirInstrumento(selector.value));
rail.forEach((button) => button.addEventListener('click', () => elegirInstrumento(button.dataset.experiment)));
modelos.forEach((button) => button.addEventListener('click', () => {
  modelos.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  document.documentElement.dataset.modelo = button.dataset.model;
  $('eq-real-aviso').hidden = button.dataset.model !== 'real';
}));

const fractionLabel = document.createElement('label');
fractionLabel.htmlFor = 'eq-composicion';
fractionLabel.innerHTML = 'Composición actual x(NO₂) <output id="eq-composicion-valor"></output>';
const fractionInput = document.createElement('input');
fractionInput.id = 'eq-composicion';
fractionInput.type = 'range'; fractionInput.min = '0'; fractionInput.max = '0.999'; fractionInput.step = '0.001';
const reset = document.createElement('button');
reset.id = 'eq-equilibrar'; reset.type = 'button'; reset.textContent = 'Llevar al equilibrio';
const realNotice = document.createElement('p');
realNotice.id = 'eq-real-aviso'; realNotice.className = 'supuesto'; realNotice.hidden = true;
realNotice.textContent = 'Corrección de gas real: por verificar. No hay parámetros de fugacidad de la mezcla con fuente citada; Qp usa presión parcial ideal.';
const meter = document.querySelector('.eq-meter');
const ns = 'http://www.w3.org/2000/svg';
const bath = document.createElementNS(ns, 'rect');
bath.setAttribute('x', '25'); bath.setAttribute('y', '76'); bath.setAttribute('width', '130'); bath.setAttribute('height', '192');
bath.setAttribute('rx', '14'); bath.setAttribute('fill', 'none'); bath.setAttribute('stroke', 'var(--aulac-canal2)');
bath.setAttribute('stroke-width', '4'); bath.setAttribute('stroke-dasharray', '5 4');
$('eq-gas').ownerSVGElement.insertBefore(bath, $('eq-gas'));
// Mantiene la etiqueta del baño fuera del recorrido del émbolo y las graduaciones.
const thermometer = document.createElementNS(ns, 'g');
thermometer.setAttribute('aria-label', 'Termómetro del baño térmico');
thermometer.setAttribute('transform', 'translate(-80 -20) scale(.8)');
thermometer.innerHTML = '<path d="M160 95v105a12 12 0 1 0 14 0V95a7 7 0 0 0-14 0Z" fill="var(--ipn-superficie)" stroke="var(--ipn-linea)" stroke-width="3"/><path id="eq-termometro-columna" d="M167 202V160" stroke="var(--ipn-acento)" stroke-width="5" stroke-linecap="round"/><circle cx="167" cy="210" r="7" fill="var(--ipn-acento)"/><path d="M151 115h7m-7 26h7m-7 26h7" stroke="var(--ipn-texto)" stroke-width="2"/><text x="145" y="119" text-anchor="end" fill="var(--ipn-tenue)" font-size="9">500</text><text x="145" y="148" text-anchor="end" fill="var(--ipn-tenue)" font-size="9">375</text><text x="151" y="177" text-anchor="end" fill="var(--ipn-tenue)" font-size="9">250 K</text><text id="eq-termometro-lectura" x="165" y="70" text-anchor="middle" fill="var(--ipn-texto)" font-size="10">298 K</text>';
$('eq-gas').ownerSVGElement.append(thermometer);
const manometer = document.createElementNS(ns, 'svg');
manometer.setAttribute('id', 'eq-manometro'); manometer.setAttribute('viewBox', '0 0 200 140');
manometer.setAttribute('role', 'img'); manometer.setAttribute('aria-label', 'Manómetro de presión total');
manometer.innerHTML = '<path d="M20 105a80 80 0 1 1 160 0" fill="none" stroke="var(--ipn-linea)" stroke-width="8"/><g id="eq-marcas" stroke="var(--ipn-tenue)" stroke-width="2"></g><path id="eq-aguja" d="M100 105V40" stroke="var(--ipn-acento)" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="105" r="6" fill="var(--ipn-acento)"/><text x="100" y="131" text-anchor="middle" fill="var(--ipn-texto)" font-size="13">0 bar</text>';
meter.prepend(manometer);
for (let i = 0; i <= 10; i++) {
  const angle = (-180 + i * 18) * Math.PI / 180;
  const mark = document.createElementNS(ns, 'path');
  mark.setAttribute('d', `M${100 + Math.cos(angle) * 68} ${105 + Math.sin(angle) * 68}L${100 + Math.cos(angle) * 77} ${105 + Math.sin(angle) * 77}`);
  $('eq-marcas').append(mark);
  const label = document.createElementNS(ns, 'text');
  label.setAttribute('x', String(100 + Math.cos(angle) * 55)); label.setAttribute('y', String(108 + Math.sin(angle) * 55));
  label.setAttribute('text-anchor', 'middle'); label.setAttribute('fill', 'var(--ipn-texto)'); label.setAttribute('font-size', '11'); label.textContent = String(i * 2); label.style.visibility = i % 2 ? 'hidden' : 'visible';
  manometer.append(label);
}
meter.append(realNotice);
const eqControls = document.querySelector('#vista-equilibrio .controls');
eqControls.append(fractionLabel, fractionInput, reset);
const help = document.querySelector('.instrument-rail .help');
help.lastChild.textContent = '';
const shortcutList = document.createElement('ul');
shortcutList.className = 'shortcut-list';
shortcutList.replaceChildren(...AYUDA.map(([key, action]) => {
  const item = document.createElement('li'); item.textContent = `${key}: ${action}`; return item;
}));
help.append(shortcutList);
document.addEventListener('keydown', (event) => {
  if (event.target.matches('input,select,textarea,[contenteditable=true]')) return;
  const action = accionTecla(event);
  if (action === 'ayuda') { event.preventDefault(); help.open = !help.open; }
  if (action === 'instrumentos') elegirInstrumento(selector.value === 'gases' ? 'equilibrio' : 'gases');
  if (action === 'paleta') { event.preventDefault(); (selector.value === 'gases' ? $('gas') : T).focus(); }
});

function dibujarGrafica() {
  const svg = $('eq-plot'), W = 520, H = 280, l = 48, r = 12, t = 12, b = 52;
  const eixo = $('eq-eje').value;
  const lo = eixo === 'presion' ? .05 : 250, hi = eixo === 'presion' ? 20 : 500;
  const x = (v) => l + (v - lo) / (hi - lo || 1) * (W - l - r);
  const y = (v) => H - b - v * (H - t - b);
  const parts = [`<path d="M${l} ${t}V${H-b}H${W-r}" fill="none" stroke="var(--ipn-texto)"/>`,
    `<text x="${(l+W-r)/2}" y="${H-5}" text-anchor="middle" fill="var(--ipn-texto)" font-size="12">${eixo === 'presion' ? 'Presión (bar)' : 'Temperatura (K)'}</text>`,
    `<text transform="translate(4 ${(H-b+t)/2}) rotate(-90)" text-anchor="middle" fill="var(--ipn-texto)" font-size="12">x(NO₂)</text>`];
  for (let i = 0; i <= 4; i++) {
    const fy = i / 4;
    parts.push(`<path d="M${l} ${y(fy)}H${W-r}" stroke="var(--ipn-linea)" stroke-opacity=".45"/><text x="${l+8}" y="${y(fy)+4}" text-anchor="end" fill="var(--ipn-tenue)" font-size="11">${fy.toFixed(2)}</text>`);
  }
  for (let i = 0; i <= 4; i++) {
    const value = lo + (hi - lo) * i / 4;
    if (i) parts.push(`<path d="M${x(value)} ${H-b}v5" stroke="var(--ipn-texto)"/><text x="${x(value)}" y="${H-b+17}" text-anchor="middle" fill="var(--ipn-tenue)" font-size="11">${eixo === 'presion' ? value.toFixed(1) : value}</text>`);
  }
  const curva = [];
  for (let i = 0; i <= 120; i++) {
    const value = lo + (hi - lo) * i / 120;
    const fraccion = eixo === 'presion'
      ? fraccionNO2({ temperaturaK: Number(T.value), presionBar: value })
      : fraccionNO2({ temperaturaK: value, presionBar: Number(P.value) });
    curva.push(`${i ? 'L' : 'M'}${x(value).toFixed(1)} ${y(fraccion).toFixed(1)}`);
  }
  parts.push(`<path d="${curva.join(' ')}" fill="none" stroke="var(--ipn-acento)" stroke-width="2.5"/><circle class="eq-current-point" cx="${x(eixo === 'presion' ? Number(P.value) : Number(T.value))}" cy="${y(fraccionNO2({ temperaturaK: Number(T.value), presionBar: Number(P.value) }))}" r="6" fill="var(--aulac-canal2)" stroke="var(--ipn-superficie)" stroke-width="2"/>`);
  for (const item of lecturas) {
    const value = eixo === 'presion' ? item.presionBar : item.temperaturaK;
    parts.push(`<circle cx="${x(value)}" cy="${y(item.fraccion)}" r="5" fill="var(--ipn-acento)"/><text x="${x(value)+7}" y="${y(item.fraccion)-7}" fill="var(--ipn-texto)" font-size="10">${lecturas.indexOf(item)+1}</text>`);
  }
  svg.innerHTML = parts.join('');
}

function render() {
  const temperaturaK = Number(T.value), presionBar = Number(P.value);
  const K = kp(temperaturaK);
  const Q = cocienteReaccion({ temperaturaK, presionBar, fraccion: fraccionActual });
  $('eq-temperatura-valor').value = `${temperaturaK} K`;
  $('eq-presion-valor').value = `${fmt(presionBar, 2)} bar`;
  $('eq-fraccion').textContent = fmt(fraccionActual, 4);
  $('eq-kp').textContent = fmt(K);
  $('eq-q').textContent = fmt(Q);
  $('eq-direccion').textContent = Math.abs(Q-K) <= Math.max(1e-8, K*1e-4) ? 'Q ≈ K: equilibrio' : Q < K ? 'Q < K: avanza hacia NO₂' : 'Q > K: avanza hacia N₂O₄';
  $('eq-estado').textContent = `T = ${temperaturaK} K`;
  $('eq-composicion-valor').value = fmt(fraccionActual, 4);
  fractionInput.value = fraccionActual;
  const color = `rgba(142, 69, 30, ${Math.min(.92, .08 + .82 * fraccionActual)})`;
  $('eq-gas').setAttribute('fill', color);
  $('eq-termometro-columna').setAttribute('d', `M167 202V${202 - (temperaturaK - datos.rangoTemperaturaK[0]) / (datos.rangoTemperaturaK[1] - datos.rangoTemperaturaK[0]) * 75}`);
  $('eq-termometro-lectura').textContent = `${temperaturaK} K`;
  $('eq-moleculas').replaceChildren(...Array.from({ length: 28 }, (_, i) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', String(50 + (i % 7) * 13)); circle.setAttribute('cy', String(64 + Math.floor(i / 7) * 43));
    circle.setAttribute('r', '3'); circle.setAttribute('fill', i / 28 < fraccionActual ? '#8e451e' : '#d8d5cb');
    return circle;
  }));
  $('eq-piston').setAttribute('transform', `translate(0 ${-Math.min(16, presionBar * .65)})`);
  $('eq-aguja').setAttribute('transform', `rotate(${-90 + Math.min(1, presionBar / 20) * 180} 100 105)`);
  manometer.querySelector('text').textContent = `${fmt(presionBar, 3)} bar`;
  dibujarGrafica();
}

for (const input of [T, P, fractionInput]) input.addEventListener('input', () => {
  if (input === fractionInput) fraccionActual = Number(input.value);
  else fraccionActual = fraccionNO2({ temperaturaK: Number(T.value), presionBar: Number(P.value) });
  render();
});
reset.addEventListener('click', () => { fraccionActual = fraccionNO2({ temperaturaK: Number(T.value), presionBar: Number(P.value) }); render(); });
$('eq-eje').addEventListener('change', dibujarGrafica);
document.addEventListener('fq-tomar-equilibrio', () => {
  lecturas.push({ temperaturaK: Number(T.value), presionBar: Number(P.value), fraccion: fraccionActual });
  $('eq-estado').textContent = `Lectura ${lecturas.length} · x(NO₂) = ${fmt(fraccionActual, 4)}`;
  dibujarGrafica();
});
$('eq-limpiar').addEventListener('click', () => { lecturas.length = 0; dibujarGrafica(); render(); });
render(); dibujarGrafica(); elegirInstrumento(selector.value);
