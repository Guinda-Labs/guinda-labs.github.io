import { datos, presion } from './modelo.mjs';
import './equilibrio-ui.mjs';
import './espectrofotometria-ui.mjs';

const $ = (id) => document.getElementById(id);
const gasInput = $('gas'), tempInput = $('temperatura'), volInput = $('volumen');
const toolButtons = [...document.querySelectorAll('[data-tool]')];
function selectTool(tool) {
  toolButtons.forEach((button) => {
    const selected = button.dataset.tool === tool;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  const target = tool === 'termometro' || tool === 'bano' ? tempInput : tool === 'cilindro' || tool === 'jeringa' ? volInput : tool === 'cronometro' ? $('eq-temperatura') : null;
  if (target && !target.closest('[hidden]')) target.focus({ preventScroll: true });
}
toolButtons.forEach((button) => button.addEventListener('click', () => selectTool(button.dataset.tool)));
document.querySelectorAll('[data-model]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-model]').forEach((option) => {
    const selected = option === button;
    option.setAttribute('aria-pressed', String(selected));
    option.classList.toggle('selected', selected);
  });
}));
document.querySelector('.assembly').addEventListener('click', () => $('instrumento-selector').focus());
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
  const tool = toolButtons[Number(event.key) - 1];
  if (tool) { event.preventDefault(); selectTool(tool.dataset.tool); }
});
let lecturas = [], modelosVisibles = false;
const [tMin, tMax] = datos.rangoTemperaturaK;
const [vMin, vMax] = datos.rangoVolumenVisibleL;
tempInput.min = tMin; tempInput.max = tMax; tempInput.value = datos.temperaturaInicialK;
volInput.min = vMin; volInput.max = vMax; volInput.value = datos.volumenInicialL;
gasInput.value = datos.gasInicial;
$('supuesto-ideal').textContent = `Ideal: ${datos.ficha.ideal} Rango mostrado: ${tMin}\u2013${tMax} K y ${vMin}\u2013${vMax} L.`;
$('supuesto-real').textContent = `Van der Waals: ${datos.ficha.real} Dominio: V > n\u00b7b.`;
const gasPorEntrada = (value) => datos.gases.find((gas) => gas.id === value);
for (const gas of datos.gases) { const option = document.createElement('option'); option.value = gas.id; option.textContent = `${gas.nombre} (${gas.formula})`; gasInput.append(option); }

function estado() {
  const gas = gasPorEntrada(gasInput.value);
  if (!gas) { $('estado').textContent = 'Elige un gas con datos'; return null; }
  const temperaturaK = Number(tempInput.value), volumenL = Number(volInput.value);
  const minReal = Math.max(vMin, datos.rangoVolumenL[0], gas.b + 0.001);
  volInput.min = minReal.toFixed(3);
  if (volumenL <= gas.b) { volInput.value = minReal.toFixed(2); return estado(); }
  const ideal = presion({ modelo: 'ideal', gasId: gas.id, temperaturaK, volumenL });
  const real = presion({ modelo: 'real', gasId: gas.id, temperaturaK, volumenL });
  $('temperatura-valor').value = `${temperaturaK} K`;
  $('volumen-valor').value = `${volumenL.toFixed(2)} L`;
  $('fuente-gas').innerHTML = `a = ${gas.a} L\u00b2\u00b7bar/mol\u00b2; b = ${gas.b} L/mol \u00b7 <a href="${gas.url}" target="_blank" rel="noreferrer">${gas.fuente}</a>`;
  $('p-ideal').textContent = `${ideal.toFixed(3)} bar`;
  $('p-real').textContent = `${real.toFixed(3)} bar`;
  const diferencia = (real - ideal) / ideal * 100;
  const tipo = diferencia < 0 ? 'menos (las moléculas se atraen)' : 'más (ocupan volumen)';
  $('diferencia').textContent = `El gas real empuja ${Math.abs(diferencia).toFixed(1)} % ${tipo}`;
  $('gauge-value').textContent = `${real.toFixed(2)} bar`;
  const maxGauge = escalaManometro(gas, volumenL);
  $('gauge-max').textContent = `${maxGauge} bar`;
  updateGaugeLabels(maxGauge);
  $('needle').setAttribute('transform', `rotate(${-90 + Math.min(1, Math.max(0, real / maxGauge)) * 180} 95 126)`);
  $('estado').textContent = `T = ${temperaturaK} K · V = ${volumenL.toFixed(2)} L`;
  placePiston(volumenL); drawMolecules(volumenL, temperaturaK); drawPlot(gas);
  return { gas, temperaturaK, volumenL, ideal, real };
}

function placePiston(volume) {
  const bottom = 335, height = 250;
  const y = bottom - (volume / vMax) * height;
  const group = $('piston');
  group.querySelector('#piston-cabeza').setAttribute('y', y - 11);
  group.querySelector('#piston-sello').setAttribute('d', `M76 ${y}h112v13H76Z`);
  group.querySelector('#piston-vastago').setAttribute('d', `M132 ${y - 11}V43`);
  group.querySelector('#piston-mango').setAttribute('cy', Math.max(39, y - 249));
  $('gas-column').setAttribute('d', `M76 ${y + 1}h112v${bottom - y - 1}q0 7-8 7H84q-8 0-8-7Z`);
  group.setAttribute('aria-valuemin', volInput.min);
  group.setAttribute('aria-valuenow', volume.toFixed(2));
}

function drawMolecules(volume, temperatureK) {
  const group = $('moleculas');
  const bottom = 335, top = bottom - (volume / vMax) * 250;
  const parts = [];
  const count = 50, cols = 5, rows = 10, height = Math.max(2, bottom - top - 10), width = 92;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols), col = i % cols;
    const x = 86 + col * width / (cols - 1) + ((row * 7 + col * 3) % 5 - 2) * 2;
    const y = bottom - 7 - row * height / (rows - 1) - ((row * 11 + col * 5) % 7);
    const radius = 1.7 + (i % 3) * 0.15;
    parts.push(`<circle class="molecula" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(2)}"/>`);
  }
  group.innerHTML = parts.join('');
  const speed = Math.sqrt(temperatureK / 280);
  const duration = (900 / speed).toFixed(0);
  group.querySelectorAll('circle').forEach((circle, i) => { circle.style.setProperty('--fase', `${(i % 7) * -0.23}s`); circle.style.setProperty('--duracion', `${duration}ms`); circle.style.setProperty('--agitacion', `${(1.2 * speed).toFixed(2)}px`); });
}

function makeGraduation() {
  const group = $('graduacion');
  for (let liter = 0; liter <= vMax; liter++) {
    const y = 335 - liter / vMax * 250;
    group.insertAdjacentHTML('beforeend', `<path d="M42 ${y}h20" stroke="var(--ipn-texto)" stroke-opacity=".72"/><text x="38" y="${y + 4}" text-anchor="end" fill="var(--ipn-tenue)" font-size="11">${liter}</text>`);
  }
  group.insertAdjacentHTML('beforeend', '<text x="40" y="58" text-anchor="end" fill="var(--ipn-tenue)" font-size="10">L</text>');
}

function escalaManometro(gas, volumenL) {
  const maxPossible = presion({ modelo: 'real', gasId: gas.id, temperaturaK: tMax, volumenL });
  return [10, 25, 50, 100].find((max) => max >= maxPossible) || 100;
}

function drawPlot(gas) {
  const plot = $('plot'), W = 520, H = 280, left = 48, right = 10, top = 12, bottom = 34, xMin = 0;
  const readings = lecturas.filter((item) => item.gasId === gas.id);
  const currentT = Number(tempInput.value);
  const sampled = [];
  for (const model of ['ideal', 'real']) for (let i = 0; i <= 160; i++) {
    const v = Math.max(vMin + (vMax - vMin) * i / 160, gas.b + 0.003);
    sampled.push(presion({ modelo: model, gasId: gas.id, temperaturaK: currentT, volumenL: v }));
  }
  for (const item of readings) sampled.push(item.ideal, item.real);
  const maxP = Math.max(1, ...sampled.filter(Number.isFinite));
  const pStep = 10 ** Math.floor(Math.log10(maxP) - 0.3);
  const pMax = Math.ceil(maxP / pStep * 1.12) * pStep;
  const x = (v) => left + (v - xMin) / (vMax - xMin) * (W - left - right);
  const y = (p) => H - bottom - Math.max(0, p) / pMax * (H - top - bottom);
  const parts = [`<rect width="${W}" height="${H}" fill="transparent"/>`];
  for (let p = 0; p <= pMax; p += pStep) parts.push(`<path d="M${left} ${y(p)}H${W-right}" stroke="var(--ipn-linea)" stroke-opacity=".55"/>${Math.round(p/pStep)%2===0?`<text x="${left-8}" y="${y(p)+4}" text-anchor="end" fill="var(--ipn-tenue)" font-size="11">${Number(p.toPrecision(3))}</text>`:''}`);
  for (let v = 0; v <= vMax; v += 1) parts.push(`<path d="M${x(v)} ${top}V${H-bottom}" stroke="var(--ipn-linea)" stroke-opacity=".3"/><text x="${x(v)}" y="${H-30}" text-anchor="middle" fill="var(--ipn-tenue)" font-size="11">${v}</text>`);
  parts.push(`<path d="M${left} ${top}V${H-bottom}H${W-right}" fill="none" stroke="var(--ipn-texto)"/><text x="${(left+W-right)/2}" y="${H-1}" text-anchor="middle" fill="var(--ipn-texto)" font-size="12">Volumen (L)</text><text transform="translate(-10 ${(H-bottom+top)/2}) rotate(-90)" text-anchor="middle" fill="var(--ipn-texto)" font-size="12">Presión (bar)</text>`);
  {
    const curves = {};
    for (const model of ['ideal', 'real']) {
      curves[model] = [];
      for (let i = 0; i <= 160; i++) {
        const v = Math.max(vMin + (vMax - vMin) * i / 160, gas.b + 0.003);
        const p = presion({ modelo: model, gasId: gas.id, temperaturaK: currentT, volumenL: v });
        curves[model].push({ v, p });
      }
    }
    const differing = curves.ideal.map((point, i) => ({ ...point, real: curves.real[i].p })).filter((point) => Math.abs(point.real - point.p) / point.p > 0.05);
    if (differing.length > 1) {
      const upper = differing.map((q, i) => `${i ? 'L' : 'M'}${x(q.v).toFixed(1)} ${y(q.p).toFixed(1)}`).join(' ');
      const lower = [...differing].reverse().map((q) => `L${x(q.v).toFixed(1)} ${y(q.real).toFixed(1)}`).join(' ');
      const label = differing[Math.floor(differing.length * 0.3)];
      parts.push(`<path d="${upper} ${lower} Z" fill="var(--aulac-canal2)" fill-opacity=".16" stroke="none"/><text x="${x(label.v)}" y="${Math.max(top+14, y((label.p + label.real) / 2) - 8)}" text-anchor="middle" fill="var(--ipn-acento-fuerte)" font-size="12">aquí difieren</text>`);
    }
    for (const [model, color] of [['ideal', 'var(--ipn-acento)'], ['real', 'var(--aulac-canal2)']]) {
      const path = curves[model].map((q, i) => `${i ? 'L' : 'M'}${x(q.v).toFixed(1)} ${y(q.p).toFixed(1)}`).join(' ');
      parts.push(`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5"/>`);
    }
  }
  const current = estadoPlotState(gas, currentT);
  parts.push(`<circle class="gas-current-point" cx="${x(current.volumenL)}" cy="${y(current.ideal)}" r="5" fill="var(--ipn-acento)" stroke="var(--ipn-superficie)" stroke-width="2"/><circle class="gas-current-point" cx="${x(current.volumenL)}" cy="${y(current.real)}" r="5" fill="var(--aulac-canal2)" stroke="var(--ipn-superficie)" stroke-width="2"/>`);
  for (const item of readings) parts.push(`<circle cx="${x(item.volumenL)}" cy="${y(item.ideal)}" r="4" fill="var(--ipn-acento)" stroke="var(--ipn-superficie)" stroke-width="1"/><circle cx="${x(item.volumenL)}" cy="${y(item.real)}" r="4" fill="var(--aulac-canal2)" stroke="var(--ipn-superficie)" stroke-width="1"/>`);
  plot.innerHTML = parts.join('');
}

function estadoPlotState(gas, temperaturaK) {
  return { volumenL: Number(volInput.value), ideal: presion({ modelo: 'ideal', gasId: gas.id, temperaturaK, volumenL: Number(volInput.value) }), real: presion({ modelo: 'real', gasId: gas.id, temperaturaK, volumenL: Number(volInput.value) }) };
}

function makeGaugeMarks() {
  const group = $('marcas');
  for (let value = 0; value <= 10; value++) {
    const angle = (-180 + value * 18) * Math.PI / 180;
    const x1 = 95 + Math.cos(angle) * 58, y1 = 126 + Math.sin(angle) * 58;
    const x2 = 95 + Math.cos(angle) * 67, y2 = 126 + Math.sin(angle) * 67;
    group.insertAdjacentHTML('beforeend', `<path d="M${x1} ${y1}L${x2} ${y2}"/>`);
    const tx = 95 + Math.cos(angle) * 47, ty = 126 + Math.sin(angle) * 47 + 3;
    group.insertAdjacentHTML('beforeend', `<text class="gauge-label" data-step="${value}" x="${tx}" y="${ty}" text-anchor="middle" stroke="none" fill="var(--ipn-texto)" font-size="9"></text>`);
  }
  updateGaugeLabels(10);
}

function updateGaugeLabels(max) {
  $('marcas').querySelectorAll('.gauge-label').forEach((label) => { const step = Number(label.dataset.step); const value = step * max / 10; label.textContent = Number.isInteger(value) ? value : value.toFixed(1); label.style.visibility = step > 0 && step < 10 && step % 4 === 0 ? 'visible' : 'hidden'; });
}

for (const input of [gasInput, tempInput, volInput]) input.addEventListener('input', estado);
document.querySelectorAll('[data-model]').forEach((button) => button.addEventListener('click', () => {
  const ideal = button.dataset.model === 'ideal';
  document.querySelectorAll('.pressures p').forEach((row, index) => { row.style.opacity = String(index === (ideal ? 0 : 1) ? 1 : 0.5); });
}));
$('tomar').addEventListener('click', () => {
  if ($('instrumento-selector').value === 'titulacion') { document.dispatchEvent(new Event('fq-tomar-titulacion')); return; }
  if ($('instrumento-selector').value === 'calorimetria') { document.dispatchEvent(new Event('fq-tomar-calorimetria')); return; }
  if ($('instrumento-selector').value === 'espectrofotometria') { document.dispatchEvent(new Event('fq-tomar-espectro')); return; }
  if ($('instrumento-selector').value === 'equilibrio') { document.dispatchEvent(new Event('fq-tomar-equilibrio')); return; }
  const current = estado(); if (!current) return;
  lecturas.push({ gasId: current.gas.id, temperaturaK: current.temperaturaK, volumenL: current.volumenL, ideal: current.ideal, real: current.real });
  $('mostrar-modelos').disabled = lecturas.filter((item) => item.gasId === current.gas.id).length < 3;
  $('estado').textContent = `Lectura ${lecturas.length}: ${current.volumenL.toFixed(2)} L`;
  drawPlot(current.gas);
});
$('mostrar-modelos').addEventListener('click', () => { modelosVisibles = true; const current = estado(); if (current) drawPlot(current.gas); });
$('limpiar').addEventListener('click', () => { lecturas = []; modelosVisibles = false; $('mostrar-modelos').disabled = true; estado(); });
const piston = $('piston');
piston.addEventListener('keydown', (event) => {
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const step = event.shiftKey ? 1 : 0.25;
  volInput.value = event.key === 'Home' ? volInput.min : event.key === 'End' ? volInput.max : String(Math.min(vMax, Math.max(Number(volInput.min), Number(volInput.value) + (event.key === 'ArrowUp' ? step : -step))));
  estado();
});
let dragging = false;
piston.addEventListener('pointerdown', (event) => { dragging = true; piston.setPointerCapture(event.pointerId); });
piston.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  const box = $('piston').ownerSVGElement.getBoundingClientRect();
  const viewY = 20 + (event.clientY - box.top) / box.height * 360;
  volInput.value = String(Math.min(vMax, Math.max(Number(volInput.min), ((335 - viewY) / 250) * vMax)));
  estado();
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) piston.addEventListener(event, () => { dragging = false; });
makeGaugeMarks(); makeGraduation();
$('gauge-value').setAttribute('y', '145');
$('gauge-max').setAttribute('x', '188'); $('gauge-max').setAttribute('y', '180');
const inicial = estado();
lecturas.push({ gasId: inicial.gas.id, temperaturaK: inicial.temperaturaK, volumenL: inicial.volumenL, ideal: inicial.ideal, real: inicial.real });
drawPlot(inicial.gas);
