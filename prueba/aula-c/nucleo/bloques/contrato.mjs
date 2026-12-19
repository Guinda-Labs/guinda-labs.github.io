// Contrato único de montaje para los bloques que alojan los estudios.
export function montar(elemento, estado = {}, anfitrion = {}, render) {
  if (!elemento || typeof elemento.replaceChildren !== 'function') throw new TypeError('El bloque requiere un elemento anfitrión');
  const modo = estado.modo || 'incrustado';
  if (!['completo', 'incrustado', 'miniatura'].includes(modo)) throw new TypeError(`Modo de bloque inválido: ${modo}`);
  let actual = structuredClone(estado);
  let destruido = false;
  const resultados = [];
  const publicar = (resultado) => { resultados.push(resultado); anfitrion.publicar?.(resultado.clave, resultado.valor, resultado.unidad, resultado.origen); };
  const dibujar = () => { if (!destruido) render?.(elemento, actual, { ...anfitrion, publicar, modo }); };
  dibujar();
  return {
    estado: () => structuredClone(actual),
    actualizar(cambios = {}) { if (destruido) throw new Error('El bloque ya fue destruido'); actual = { ...actual, ...structuredClone(cambios) }; dibujar(); return structuredClone(actual); },
    publicar,
    destruir() { if (destruido) return; destruido = true; elemento.replaceChildren(); },
    resultados,
  };
}
