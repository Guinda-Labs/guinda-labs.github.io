// SPDX-License-Identifier: MIT
// Fuente única compartida por curso, modelo, interfaz y verificador. Valores SI.
export const CONTEXTO = Object.freeze({id: 'cdmx-20', altitud: 2240, Patm: 77200, g: 9.81, temperatura: 20});
export function normalizarContexto(dato = 'cdmx-20') {
  if (dato === 'cdmx-20') return CONTEXTO;
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) throw Error('contexto: usa "cdmx-20" o un objeto con altitud, Patm, temperatura y g en SI.');
  const c = {...CONTEXTO,...dato};
  const limites = {altitud:[-500,9000],Patm:[25000,110000],temperatura:[-80,60],g:[9.7,9.9]};
  for (const [clave,[min,max]] of Object.entries(limites)) if (!Number.isFinite(c[clave]) || c[clave]<min || c[clave]>max) throw Error(`contexto.${clave}: escribe un número entre ${min} y ${max} (${clave==='temperatura'?'°C':'SI'}).`);
  if (Object.keys(dato).some(k=>!['id',...Object.keys(limites)].includes(k))) throw Error('contexto: dato desconocido; usa id, altitud, Patm, temperatura y g.');
  if (typeof c.id !== 'string' || !c.id.trim()) throw Error('contexto.id: escribe el nombre del contexto.');
  return Object.freeze(c);
}
export const UNIDADES = Object.freeze({
  Pa: {factor: 1, dimension: 'presion'}, kPa: {factor: 1000, dimension: 'presion'},
  m: {factor: 1, dimension: 'longitud'}, cm: {factor: 0.01, dimension: 'longitud'},
  'kg/m³': {factor: 1, dimension: 'densidad'}, 'm/s²': {factor: 1, dimension: 'aceleracion'},
  '°C': {factor: 1, dimension: 'temperatura'}
});
export function convertir(valor, origen, destino) {
  const a = UNIDADES[origen], b = UNIDADES[destino];
  if (!Number.isFinite(valor) || !a || !b || a.dimension !== b.dimension) throw new Error('Unidades incompatibles o valor no finito.');
  return valor * a.factor / b.factor;
}
export const formato = (valor, cifras = 4) => Number(valor.toPrecision(cifras)).toLocaleString('en-US', {maximumSignificantDigits: cifras}).replaceAll(',', '\u202f');
