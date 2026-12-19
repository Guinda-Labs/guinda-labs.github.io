import datos from './calorimetria-datos.json' with { type: 'json' };
import { mezclaMetal, neutralizacion, temperaturaReal, C_VASO, K_REAL } from './calorimetria.mjs';

const $ = (id) => document.getElementById(id);
const selector = $('instrumento-selector');
const host = document.createElement('div');
host.id = 'vista-calorimetria'; host.hidden = true;
host.innerHTML = `<header class="subtitulo"><h1>Calorimetría de vaso: calor específico y neutralización</h1></header><section class="instrumento calorimetria instruments" aria-label="Calorimetría de vaso"><section class="controls panel aux-panel"><div class="panel-head"><h2>Ensayo</h2><span id="cal-estado">Configura la mezcla</span></div><label for="cal-caso">Caso</label><select id="cal-caso"><option value="metal">Calor específico de metal</option><option value="neutralizacion">Neutralización HCl + NaOH 1 M</option></select><label for="cal-sustancia">Metal</label><select id="cal-sustancia"><option value="cobre">Cobre</option><option value="aluminio">Aluminio</option><option value="hierro">Hierro</option></select><label for="cal-masa">Masa del metal (g) <output id="cal-masa-v"></output></label><input id="cal-masa" type="range" min="20" max="150" value="80"><label for="cal-agua">Agua (g o mL) <output id="cal-agua-v"></output></label><input id="cal-agua" type="range" min="50" max="200" value="100"><label for="cal-tmetal">T inicial del metal (°C) <output id="cal-tmetal-v"></output></label><input id="cal-tmetal" type="range" min="40" max="100" value="80"><label for="cal-tag">T inicial del agua / reactivos (°C) <output id="cal-tag-v"></output></label><input id="cal-tag" type="range" min="10" max="35" value="20"><details class="model-info"><summary>Ficha del modelo</summary><p class="supuesto">Supuestos: balance concentrado, agua de densidad 1 g/mL y cp constante; capacidad provisional del vaso 12 J/K. Neutralización completa, reactivos equimolares a 1 M. Rango: 10–100 °C, masas 20–200 g. Incertidumbre didáctica: ±0,5 °C y ±1 g.</p><p class="supuesto">Real: dT/dt = −k(T−T_amb), k = 0,002 s⁻¹ declarado, ambiente 22 °C. Propiedades «por verificar» limitan la exactitud.</p><small><a href="./calorimetria-datos.json">Datos y fuentes</a></small></details></section><section class="cylinder panel mount-panel"><div class="panel-head"><h2>Vaso de unicel con tapa</h2><span id="cal-temperatura"></span></div><div class="cal-equipment"><div class="cal-tools"><div id="cal-bloque" draggable="true" role="button" tabindex="0" aria-label="Bloque metálico"></div><div id="cal-probeta" draggable="true" role="button" tabindex="0">Probeta HCl + NaOH</div><p>Arrastra el bloque o vierte la probeta en el vaso.</p></div><div id="cal-vaso" class="vaso" role="button" tabindex="0" aria-label="Vaso, soltar para mezclar"><div></div><span>Mezclar aquí</span></div></div></section><section class="chart panel scope-panel"><div class="panel-head"><h2>Lecturas T–t</h2><button id="cal-borrar" type="button">Borrar lecturas</button></div><svg id="cal-plot" viewBox="0 0 520 280" role="img" aria-label="Temperatura frente al tiempo construida con lecturas"></svg><div id="cal-calculo" class="cal-tabla-wrap"><table class="cal-tabla"><thead><tr><th>Lectura</th><th>Valor</th><th>Referencia</th></tr></thead><tbody id="cal-calculo-filas"></tbody></table></div><p id="cal-resultado" class="incertidumbre"></p></section></section>`;
document.querySelector('.work').append(host);
host.querySelector('.scope-panel .panel-head').after(document.querySelector('.cal-auto-opcion'));
host.querySelector('.cal-tools > p').remove();
host.querySelector('#cal-vaso span').remove();
host.querySelector('#cal-vaso').innerHTML='<svg class="cal-dibujo" viewBox="0 0 240 260" role="img" aria-label="Vaso de unicel con tapa, liquido, termometro con escala y agitador"><defs><clipPath id="cal-copa"><path d="M42 52h156l-18 184q-60 18-120 0Z"/></clipPath></defs><path class="cal-cuerpo" d="M42 52h156l-18 184q-60 18-120 0Z"/><path class="cal-liquido" clip-path="url(#cal-copa)" d="M45 132q75-8 150 0l-15 120q-60 18-120 0Z"/><path class="cal-tapa" d="M34 48h172v14H34z"/><path class="cal-sonda" d="M142 12v126"/><path class="cal-escala" d="M136 30h12m-12 18h8m-8 18h12m-12 18h8m-8 18h12m-12 18h8"/><circle cx="142" cy="140" r="8" fill="var(--ipn-acento-fuerte)"/><path class="cal-agitador" d="M92 83v107m-12 0h24"/><text class="cal-escala-texto" x="152" y="35">30</text><text class="cal-escala-texto" x="152" y="71">25</text><text class="cal-escala-texto" x="152" y="107">20</text></svg><output class="cal-lectura" id="cal-lectura"></output>';
host.querySelector('#cal-bloque').insertAdjacentHTML('beforebegin','<div class="cal-fuente"><svg viewBox="0 0 80 44" aria-label="Parrilla de calentamiento"><path d="M12 25h56l-6 12H18zM18 21h44M24 18v-7m16 7V7m16 11v-7"/><path class="cal-calor" d="M28 7q-5-5 0-9m12 9q-5-5 0-9m12 9q-5-5 0-9"/></svg><span>Fuente de calor</span></div>');
host.querySelector('.cal-fuente').append(host.querySelector('#cal-bloque'));
host.querySelector('#cal-bloque').insertAdjacentHTML('afterend','<span class="cal-bloque-datos">Cobre · 80 g · 80 °C</span>');
host.querySelector('#cal-bloque').insertAdjacentHTML('afterend','<div class="cal-balanza"><svg viewBox="0 0 100 54" aria-label="Balanza"><path d="M50 12v29M30 20h40M18 20l-8 17h24l-8-17m40 0-8 17h24l-8-17M36 45h28"/><rect x="38" y="4" width="24" height="13" rx="2"/></svg><span>Balanza</span><output id="cal-masa-lectura"></output></div>');
host.querySelector('#cal-probeta').innerHTML='<svg viewBox="0 0 72 108" role="img" aria-label="Probeta con solucion"><path d="M20 8h32M25 9v74q0 9 11 9t11-9V9M27 62h18m-18-12h9m-9-12h18m-18-12h9"/><path class="cal-probeta-liquido" d="M27 59h18v24q0 8-9 8t-9-8Z"/><text x="29" y="20">100</text><text x="29" y="40">50</text></svg><span>Probeta con NaOH</span>';
const rail = document.querySelector('.instrument-rail');
const gasRail = rail.innerHTML;
const heatTools = [['vaso','Vaso'],['termometro','Termómetro'],['agitador','Agitador'],['balanza','Balanza'],['probeta','Probeta'],['cronometro','Cronómetro'],['calor','Fuente de calor']];
function updateRail() {
  if (selector.value === 'espectrofotometria' && window.aulacSpectroRail) { window.aulacSpectroRail(); return; }
  if (selector.value !== 'calorimetria') { rail.innerHTML = gasRail; return; }
  const drawings={vaso:'M5 5h14l-2 16H7L5 5ZM4 4h16M8 9h8',termometro:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Zm2-7v10',agitador:'M12 3v15m-4 0h8m-6 3h4',balanza:'M12 4v15m-7 2h14M5 8h14M7 8l-3 7h6L7 8Zm10 0-3 7h6l-3-7ZM9 4h6',probeta:'M8 3h8M9 4v15a3 3 0 0 0 6 0V4m-6 11h6m-6-4h3m-3-4h6',cronometro:'M9 3h6m-3 0v3m6 1 2-2M12 7a8 8 0 1 0 8 8 8 8 0 0 0-8-8Zm0 3v5l3 2',calor:'M4 19h16M6 17h12l-2 2H8l-2-2Zm3-3c-2-2 2-3 0-5m3 5c-2-2 2-3 0-5m3 5c-2-2 2-3 0-5'};
  rail.innerHTML = `<section><h2>Equipo</h2>${heatTools.map(([id,label],i)=>`<button class="tool-button${i===0?' selected':''}" data-tool="${id}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${drawings[id]}"/></svg><span>${label}</span></button>`).join('')}</section><section><h2>Instrumentos</h2><div class="rail-instruments"><span>Termómetro</span><span>Balanza</span><span>Cronómetro</span></div></section><section><h2>Ayuda</h2><details class="help"><summary>Montaje</summary><p>Calienta el bloque y transfiérelo al vaso. En neutralización, vierte la probeta.</p></details></section>`;
}
updateRail();
const gas = $('vista-gases'), eq = $('vista-equilibrio');
const nativeChange = selector.onchange;
selector.addEventListener('change', () => { const id = selector.value; gas.hidden = id !== 'gases'; eq.hidden = id !== 'equilibrio'; host.hidden = id !== 'calorimetria'; document.body.classList.toggle('calorimetria-activa', id === 'calorimetria'); document.querySelector('.cal-auto-opcion').hidden = id !== 'calorimetria'; updateRail(); });
// La primera vista aún se renderiza antes que esta y el módulo de equilibrio escucha change.
const tools = [...document.querySelectorAll('[data-tool]')];
tools.forEach((b) => b.addEventListener('click', () => tools.forEach((x) => { x.classList.toggle('selected', x === b); x.setAttribute('aria-pressed', String(x === b)); })));
let readings = [], seconds = 0, mixed = false, initial = 20, final = 20, caseResult;
const realMode = () => document.querySelector('[data-model="real"]').getAttribute('aria-pressed') === 'true';
function render() {
  const isMetal = $('cal-caso').value === 'metal';
  $('cal-sustancia').disabled = !isMetal; $('cal-masa').disabled = !isMetal;
  $('cal-bloque').hidden = !isMetal; $('cal-probeta').hidden = isMetal;
  for (const id of ['masa','agua','tmetal','tag']) $(`cal-${id}-v`).value = $(`cal-${id}`).value;
  if (isMetal) caseResult = mezclaMetal({ masaMetalG:+$('cal-masa').value, temperaturaMetalC:+$('cal-tmetal').value, masaAguaG:+$('cal-agua').value, temperaturaAguaC:+$('cal-tag').value, cpMetal:datos.metales[$('cal-sustancia').value].valor });
  else caseResult = neutralizacion({ volumenAcidoMl:+$('cal-agua').value, volumenBaseMl:+$('cal-agua').value, temperaturaInicialC:+$('cal-tag').value, deltaH:datos.neutralizacion.deltaH });
  initial = isMetal ? +$('cal-tag').value : +$('cal-tag').value; final = caseResult.finalC;
  $('cal-temperatura').textContent = `${final.toFixed(1)} °C`;
  $('cal-lectura').textContent = `${final.toFixed(1)} °C`;
  $('cal-masa-lectura').textContent = `${$('cal-masa').value} g`;
  $('cal-bloque').style.setProperty('--metal-color', {cobre:'#b87333',aluminio:'#aeb8c2',hierro:'#65717c'}[$('cal-sustancia').value]);
  draw();
}
function temp(t) { return realMode() ? temperaturaReal({ temperaturaInicialC:final, segundos:t, k:K_REAL }) : final; }
function draw() {
  const posteriores=readings.filter(q=>q.t>0);
  const ajuste=posteriores.length>=2?(()=>{const mt=posteriores.reduce((a,q)=>a+q.t,0)/posteriores.length,mT=posteriores.reduce((a,q)=>a+q.T,0)/posteriores.length,s=posteriores.reduce((a,q)=>a+(q.t-mt)*(q.T-mT),0)/posteriores.reduce((a,q)=>a+(q.t-mt)**2,0);return{cero:mT-s*mt,pendiente:s};})():null;
  const extrap=ajuste?.cero??null;
  const svg=$('cal-plot'), W=520,H=280,l=50,r=12,top=18,b=40,modelo=Array.from({length:71},(_,i)=>{const t=i-10;return{t,T:t<0?final+(initial-final)*Math.exp(-(t+10)/1.5):mixed?temp(t):initial}}),valores=[...modelo.map(q=>q.T),...readings.map(q=>q.T),...(extrap===null?[]:[extrap,initial])],maxT=Math.max(30,...valores)+1,minT=Math.min(15,...valores)-1,maxX=Math.max(60,...readings.map(x=>x.t)),minX=-10;
  const x=t=>l+(t-minX)/(maxX-minX)*(W-l-r), y=v=>H-b-(v-minT)/(maxT-minT)*(H-top-b);
  let p=[`<path d="M${l} ${top}V${H-b}H${W-r}" fill="none" stroke="var(--ipn-texto)"/>`];
  for(let i=0;i<=4;i++){const v=minT+(maxT-minT)*i/4;p.push(`<path d="M${l} ${y(v)}H${W-r}" stroke="var(--ipn-linea)"/><text x="${l-5}" y="${y(v)+4}" text-anchor="end" fill="var(--ipn-tenue)" font-size="10">${v.toFixed(0)}</text>`)}
  p.push(`<text x="${W/2}" y="${H-5}" text-anchor="middle" fill="var(--ipn-texto)" font-size="11">Tiempo (s)</text><text transform="translate(12 ${H/2}) rotate(-90)" text-anchor="middle" fill="var(--ipn-texto)" font-size="11">Temperatura (°C)</text>`);
  p.push(`<path class="cal-model-curve" d="${modelo.map((q,i)=>`${i?'L':'M'}${x(q.t)} ${y(q.T)}`).join(' ')}" fill="none" stroke="var(--aulac-canal2)" stroke-width="2.5"/>`);
  if(readings.length) p.push(...readings.map(q=>`<circle class="cal-student-reading" cx="${x(q.t)}" cy="${y(q.T)}" r="4.5" fill="var(--ipn-acento)" stroke="var(--ipn-superficie)" stroke-width="1.5"/>`));
  if(ajuste) p.push(`<path d="M${x(0)} ${y(extrap)}L${x(maxX)} ${y(extrap+ajuste.pendiente*maxX)}" fill="none" stroke="var(--aulac-canal2)" stroke-width="2" stroke-dasharray="6 4"/><path d="M${x(0)+8} ${y(initial)}h8M${x(0)+16} ${y(initial)}V${y(extrap)}M${x(0)+8} ${y(extrap)}h8" fill="none" stroke="var(--ipn-acento-fuerte)" stroke-width="2"/><text x="${x(0)+20}" y="${(y(initial)+y(extrap))/2}" fill="var(--ipn-acento-fuerte)" font-size="11">ΔT ${(extrap-initial).toFixed(1)} °C</text><text x="${x(0)+4}" y="${y(extrap)-6}" fill="var(--aulac-canal2)" font-size="10">T mezcla ${extrap.toFixed(1)} °C</text>`);
  svg.innerHTML=p.join('');
  const mezclaObservada = Math.round((extrap ?? final) * 2) / 2;
  const deltaObservada = mezclaObservada - initial;
  const cpEstimado = ((Number($('cal-agua').value) * datos.cpAgua.valor + C_VASO) * deltaObservada) / (Number($('cal-masa').value) * (Number($('cal-tmetal').value) - mezclaObservada));
  const filas = caseResult.qMetalJ
    ? [['Q agua', `~${(Math.abs(Number($('cal-agua').value) * datos.cpAgua.valor * deltaObservada) / 1000).toFixed(1)} kJ`, `${$('cal-agua').value} g · 4.184 J/(g K)`], ['Q vaso', `~${Math.round(Math.abs(C_VASO * deltaObservada) / 10) * 10} J`, `C vaso = ${C_VASO} J/K`], ['c metal', `${cpEstimado.toFixed(2)} J/(g K)`, `${datos.metales[$('cal-sustancia').value].valor.toFixed(3)} J/(g K) · error ${(Math.abs(Number(cpEstimado.toFixed(2))-datos.metales[$('cal-sustancia').value].valor)/datos.metales[$('cal-sustancia').value].valor*100).toFixed(1)} %`]]
    : [['Q reacción', `${Math.abs(caseResult.qRxnJ).toFixed(0)} J`, `${caseResult.moles.toFixed(3)} mol · ΔH = ${datos.neutralizacion.deltaH} kJ/mol`], ['Q solución', `${Math.abs(caseResult.qSolucionJ).toFixed(0)} J`, `${$('cal-agua').value * 2} g · 4.184 J/(g K)`], ['Q vaso', `${Math.abs(caseResult.qVasoJ).toFixed(0)} J`, `C vaso = ${C_VASO} J/K`]];
  $('cal-calculo-filas').innerHTML = filas.map(([nombre, valor, referencia]) => `<tr><th scope="row">${nombre}</th><td>${valor}</td><td>${referencia}</td></tr>`).join('');
  $('cal-resultado').textContent=extrap===null?'':`Ajuste lineal de ${posteriores.length} lecturas posteriores; ΔT respecto al agua inicial. Incertidumbre: ±0.5 °C.`;
}
let automatico = 0;
function detenerAutomatico() { clearInterval(automatico); automatico = 0; }
function tomarLectura() { if (!mixed) return; seconds+=10; const lectura=temp(seconds); readings.push({t:seconds,T:lectura}); $('cal-lectura').textContent=`${lectura.toFixed(1)} °C`; $('cal-estado').textContent=`Lectura t = ${seconds} s`; draw(); }
function mix() { mixed=true; seconds=0; readings=[]; $('cal-estado').textContent='Mezcla en t = 0 s'; render(); readings.push({t:0,T:temp(0)}); draw(); detenerAutomatico(); if($('cal-auto').checked) automatico=setInterval(tomarLectura,10000); }
for(const el of document.querySelectorAll('#vista-calorimetria input:not(#cal-auto),#vista-calorimetria select')) el.addEventListener('input',()=>{mixed=false;detenerAutomatico();render()});
for(const [id,type] of [['cal-bloque','metal'],['cal-probeta','neutralizacion']]) { $(id).addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',type);$(id).classList.add('inclinada')}); $(id).addEventListener('dragend',()=>$(id).classList.remove('inclinada')); $(id).addEventListener('click',()=>{if(type===$('cal-caso').value)mix()}); }
const cup=$('cal-vaso'); cup.addEventListener('dragover',e=>{e.preventDefault();cup.classList.add('destino-activo')}); cup.addEventListener('dragleave',()=>cup.classList.remove('destino-activo')); cup.addEventListener('drop',e=>{e.preventDefault();cup.classList.remove('destino-activo');if(e.dataTransfer.getData('text/plain')===$('cal-caso').value)mix()}); cup.addEventListener('click',()=>mix());
document.addEventListener('fq-tomar-calorimetria',tomarLectura);
$('cal-auto').addEventListener('change',()=>{detenerAutomatico();if($('cal-auto').checked&&mixed)automatico=setInterval(tomarLectura,10000)});
$('cal-borrar').addEventListener('click',()=>{detenerAutomatico();readings=[];mixed=false;seconds=0;draw();$('cal-estado').textContent='Configura la mezcla'});
render();
