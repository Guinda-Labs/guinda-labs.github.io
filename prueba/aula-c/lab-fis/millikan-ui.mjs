import { crearGotas, e, estimarE, estimarRadio, velocidadStokes, cargaDesdeVelocidad, voltajeSuspension } from './millikan.mjs';
const $ = (id) => document.getElementById(id), drops = crearGotas(), readings = [];
let active = drops[0], real = false, field = false;
const svg = $('montaje');
svg.innerHTML = `<defs><radialGradient id="oilGlow"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ffe88a"/><stop offset="1" stop-color="#e7a41c" stop-opacity=".2"/></radialGradient></defs>
<g fill="none" stroke="var(--ipn-linea)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
<path d="M80 100h55v72H80zM108 78v22m27 38h34M115 172v95h145M270 185v120M270 185h330M270 305h330"/>
<path d="M260 185h24M260 305h24M470 170l45 30v90l-45 30M515 200h72"/>
<circle cx="652" cy="245" r="105"/><path d="M652 140v210m-105-105h210M578 171l148 148m0-148L578 319" stroke-width="2"/>
<path d="M552 245h200M652 140v210" stroke-dasharray="3 14" stroke-width="4"/>
<rect x="656" y="105" width="90" height="46" rx="7"/><path d="M670 116v24m12-24v24m12-24v24m12-24v24m12-24v24m12-24v24" stroke-width="2"/>
</g><g id="drops"></g><g id="scope-drops"></g>
<g fill="var(--ipn-texto)" font-family="var(--aulac-sans)" font-size="26"><text x="108" y="205" text-anchor="middle">Atomizador</text><text x="270" y="345" text-anchor="middle">Placas horizontales</text><text x="495" y="150" text-anchor="middle">Microscopio</text><text x="652" y="380" text-anchor="middle">Retícula</text><text x="701" y="92" text-anchor="middle">Cronómetro</text></g>`;
const railButtons = [...document.querySelectorAll('.instrument-rail .tool-button')];
const icons = ['<path d="M8 4h8l-1 5 5 4-2 2-6-3-4 8-2-1 4-9-3-3z"/>', '<path d="M4 5h16v5H4zm0 9h16v5H4z"/>', '<path d="M3 5h7l3 4-3 4H3zm10 4h7v10h-7z"/>', '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l4 2M9 2h6"/>'];
railButtons.forEach((button, i) => { const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); icon.setAttribute('viewBox', '0 0 24 24'); icon.innerHTML = icons[i]; button.dataset.tool = ['atomizador', 'placas', 'microscopio', 'cronometro'][i]; button.prepend(icon); button.setAttribute('aria-label', button.textContent.trim()); });
document.querySelector('.instrument-rail details')?.removeAttribute('open');
function draw() {
  $('drops').innerHTML = drops.map((drop) => `<circle data-drop="${drop.id}" cx="270" cy="${192 + (drop.id - 1) * 13}" r="6" fill="var(--ipn-acento-fuerte)" tabindex="0"/>`).join('');
  $('scope-drops').innerHTML = drops.map((drop) => `<circle data-drop="${drop.id}" cx="${652 + (drop.id % 3 - 1) * 4}" cy="${245 + (drop.id % 4 - 1.5) * 4}" r="${drop.id === active.id ? 9 : 4}" fill="${drop.id === active.id ? 'url(#oilGlow)' : 'var(--ipn-acento-fuerte)'}" tabindex="0"><title>Gota ${drop.id}</title>${drop.id === active.id ? '<animate attributeName="cy" values="237;253;237" dur="1.8s" repeatCount="indefinite"/>' : ''}</circle>`).join('');
  svg.querySelectorAll('[data-drop]').forEach((circle) => circle.addEventListener('click', () => select(Number(circle.dataset.drop))));
  const plot = $('plot'), lines = Array.from({ length: 9 }, (_, i) => `<path d="M55 ${250 - i * 25}H505" stroke="var(--ipn-acento)" stroke-opacity=".2"/><text x="48" y="${254 - i * 25}" text-anchor="end" fill="var(--ipn-tenue)" font-size="20">${i}e</text>`);
  readings.forEach((reading, i) => lines.push(`<circle class="reading" data-n="${reading.n.toFixed(3)}" cx="${90 + i * 65}" cy="${250 - reading.n * 25}" r="8" fill="var(--ipn-acento-fuerte)" stroke="var(--ipn-texto)" stroke-width="2"/>`));
  plot.innerHTML = lines.join('');
}
function select(id) { active = drops[id - 1]; $('gota-activa').textContent = id; $('estado').textContent = `Gota ${id} seleccionada`; }
function measurement() {
  const velocity = velocidadStokes(active.radio, real), radius = estimarRadio(velocity, real), voltage = Number($('voltaje').value);
  $('velocidad').textContent = `${(velocity * 1e6).toFixed(1)} µm/s`; $('radio').textContent = `${(radius * 1e6).toFixed(3)} µm`;
  const q = field && voltage ? cargaDesdeVelocidad(velocity, radius, voltage, real) : 0;
  $('carga').textContent = q ? `${(q / e).toFixed(2)} e · ${(q / 1e-19).toFixed(2)} × 10⁻¹⁹ C` : 'Activa el campo para medir q';
  $('voltaje-valor').textContent = `${voltage} V`;
}
$('instrumento-selector').innerHTML = '<option value="./">Efecto fotoeléctrico</option><option value="#millikan" selected>Gota de aceite de Millikan</option>';
$('instrumento-selector').addEventListener('change', () => { location.href = './'; });
document.querySelectorAll('[data-model]').forEach((button) => button.addEventListener('click', () => { real = button.dataset.model === 'real'; document.querySelectorAll('[data-model]').forEach((item) => item.setAttribute('aria-pressed', String(item === button))); measurement(); }));
$('atomizar').addEventListener('click', () => { $('estado').textContent = 'Gotas liberadas'; });
$('voltaje').addEventListener('input', () => { field = Number($('voltaje').value) > 0; $('campo').textContent = field ? 'Campo activo' : 'Campo apagado'; measurement(); });
$('campo').addEventListener('click', () => { field = !field; $('campo').textContent = field ? 'Campo activo' : 'Campo apagado'; $('voltaje').value = field ? voltajeSuspension(active.radio, active.n, real).toFixed(0) : 0; measurement(); });
$('tomar').addEventListener('click', () => {
  const velocity = velocidadStokes(active.radio, real), voltage = Number($('voltaje').value);
  if (!field) {
    const elapsed = .0005 / velocity;
    $('timer').textContent = `Cronómetro ${elapsed.toFixed(1)} s · v_caída ${(0.5 / elapsed).toFixed(1)} µm/s`;
    $('estado').textContent = 'Caída cronometrada';
  } else if (voltage) {
    const suspensionVoltage = voltajeSuspension(active.radio, active.n, real);
    $('voltaje').value = suspensionVoltage.toFixed(0);
    const q = cargaDesdeVelocidad(velocity, active.radio, suspensionVoltage, real), n = q / e;
    readings.push({ q, n, id: active.id });
    $('timer').textContent = `Suspensión registrada · ${suspensionVoltage.toFixed(0)} V`;
    $('estado').textContent = 'Carga registrada';
    $('carga').textContent = `${n.toFixed(2)} e · ${(q / 1e-19).toFixed(2)} × 10⁻¹⁹ C`;
  }
  measurement(); draw();
  if (readings.length >= 2) { const fit = estimarE(readings.map((reading) => reading.q)); $('estimacion').textContent = `e estimada = ${(fit.e / 1e-19).toFixed(2)} × 10⁻¹⁹ C · error ${fit.errorPorcentaje.toFixed(2)} %`; }
});
draw(); select(1); measurement();
