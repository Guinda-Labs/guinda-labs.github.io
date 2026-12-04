// SPDX-License-Identifier: AGPL-3.0-only
import { compilar } from '/folio/compilador/index.js';

const boton = document.querySelector('#compilar');
const estado = document.querySelector('#estado');
boton.dataset.modulo = 'listo';
boton.addEventListener('click', () => {
  estado.textContent = 'Compilando…';
  const entrada = {
    principal: 'main.tex',
    archivos: [{ ruta: 'main.tex', contenido: String.raw`\documentclass{article}
\begin{document}
Prueba AULA-C con el compilador de Folio.
\end{document}` }],
  };
  void compilar(entrada).then(({ pdf, bitacora }) => {
    estado.textContent = pdf
      ? `PDF generado: ${pdf.byteLength} bytes`
      : bitacora.map((problema) => problema.titulo).join('; ');
    estado.dataset.exito = String(!!pdf);
  }).catch((error) => {
    estado.textContent = `Error: ${error.message}`;
    estado.dataset.exito = 'false';
  });
});
