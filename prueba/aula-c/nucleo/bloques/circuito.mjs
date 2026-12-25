import { montar } from './contrato.mjs';

// Alojamos el editor existente del laboratorio; el modelo eléctrico sigue siendo lab/.
export function montarCircuito(elemento, estado = {}, anfitrion = {}) {
  return montar(elemento, { version: 1, modo: 'incrustado', ...estado }, anfitrion, (host, s, api) => {
    const iframe = document.createElement('iframe');
    iframe.title = 'Circuito de Laboratorios';
    iframe.src = new URL('../../lab/index.html?incrustado=1', import.meta.url).href;
    iframe.dataset.modo = api.modo;
    iframe.style.cssText = 'display:block;width:100%;height:230px;border:0';
    iframe.hidden = api.modo === 'miniatura';
    iframe.addEventListener('load', () => iframe.contentWindow?.postMessage({ tipo: 'aulac:bloque', estado: s }, location.origin));
    const recibir = (e) => {
      if (e.source !== iframe.contentWindow || e.origin !== location.origin || !['aulac:laboratorio', 'aulac:simulacion'].includes(e.data?.tipo)) return;
      api.publicar({ clave: `${s.archivo || 'circuito'}:${e.data.tipo}`, valor: e.data, unidad: '', origen: 'Laboratorios' });
      anfitrion.actualizar?.(e.data, s);
    };
    window.addEventListener('message', recibir);
    const ampliar = document.createElement('button'); ampliar.type = 'button'; ampliar.className = 'btn'; ampliar.dataset.bloqueAccion = '1'; ampliar.textContent = 'Abrir en Laboratorios';
    host.dataset.archivoCircuito = s.archivo || '';
    ampliar.addEventListener('click', () => { if (api.modo === 'miniatura') { iframe.hidden = false; iframe.focus(); } api.pedirAmpliar?.(); });
    const vista = document.createElement('div'); vista.className = 'bloque-circuito-vista';
    if (s.esquemaSVG) vista.innerHTML = s.esquemaSVG;
    const origen = host.closest('.bl')?.querySelector('.origen');
    if (origen) { ampliar.classList.add('btn'); origen.append(ampliar); host.replaceChildren(vista, iframe); }
    else host.replaceChildren(vista, ampliar, iframe);
  });
}
