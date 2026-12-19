import { montar } from './contrato.mjs';

export function montarFigura(elemento, estado = {}, anfitrion = {}) {
  return montar(elemento, { version: 1, modo: 'incrustado', origen: 'Octave · figura.svg', ...estado }, anfitrion, (host, s) => {
    const actualizar = document.createElement('button'); actualizar.type = 'button'; actualizar.textContent = 'Actualizar';
    actualizar.addEventListener('click', () => { const svg = host.querySelector('svg'); if (svg) anfitrion.actualizar?.(s.origen, svg); });
    const contenido = document.createElement('div'); contenido.className = 'bloque-figura';
    if (s.svg) contenido.innerHTML = s.svg;
    const cabecera = host.closest('.bl')?.querySelector('.origen');
    if (cabecera) { actualizar.className = 'btn'; cabecera.append(actualizar); host.replaceChildren(contenido); }
    else {
      const etiqueta = document.createElement('div'); etiqueta.className = 'origen';
      const origen = document.createElement('span'); origen.className = 'est'; origen.textContent = s.origen;
      actualizar.className = 'btn'; etiqueta.append(origen, actualizar); host.replaceChildren(etiqueta, contenido);
    }
  });
}
