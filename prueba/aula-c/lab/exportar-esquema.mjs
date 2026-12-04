export function exportarEsquema(svg, Serializador = globalThis.XMLSerializer) {
  if (!svg?.cloneNode || typeof Serializador !== 'function') throw new TypeError('Se requiere un elemento SVG y XMLSerializer');
  const copia = svg.cloneNode(true);
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.removeAttribute('tabindex');
  const estilo = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'style');
  estilo.textContent = ':root{--aulac-fondo:#fff;--aulac-texto:#20242a;--aulac-acento:#7a1f45;--aulac-exito:#26744e;--aulac-tenue:#555;--aulac-superficie2:#e8ebef;--aulac-linea:#ccd2d9;--aulac-mono:ui-monospace,monospace}.body{fill:none;stroke:#26323d;stroke-width:2}.wire{fill:none;stroke:#26744e;stroke-width:3}.terminal{fill:#fff;stroke:#7a1f45;stroke-width:2}.component-label{fill:#20242a;stroke:#fff;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}.wire-hit{fill:none;stroke:transparent}.dot{fill:#7a1f45}';
  copia.insertBefore(estilo, copia.firstChild);
  return new Serializador().serializeToString(copia);
}
