export const KW = 1e-14;
export const KA_ACETICO = 10 ** -4.756;
const log10 = (x) => Math.log(x) / Math.LN10;

export function volumenEquivalencia({ acidoM = .1, volumenAcidoL = .025, baseM = .1 } = {}) {
  if (![acidoM, volumenAcidoL, baseM].every((x) => Number.isFinite(x) && x > 0)) throw new RangeError('Concentraciones y volumen deben ser positivos.');
  return acidoM * volumenAcidoL / baseM;
}

export function pHExacto({ acido = 'fuerte', acidoM = .1, volumenAcidoL = .025, baseM = .1, volumenBaseL = 0, ka = KA_ACETICO } = {}) {
  if (![acidoM, volumenAcidoL, baseM, volumenBaseL].every((x) => Number.isFinite(x)) || acidoM <= 0 || volumenAcidoL <= 0 || baseM <= 0 || volumenBaseL < 0) throw new RangeError('Estado de titulación inválido.');
  if (acido !== 'fuerte' && acido !== 'debil') throw new RangeError('Tipo de ácido desconocido.');
  const v = volumenAcidoL + volumenBaseL;
  const ct = acidoM * volumenAcidoL / v;
  const sodio = baseM * volumenBaseL / v;
  const cloruro = acido === 'fuerte' ? acidoM * volumenAcidoL / v : 0;
  // Balance de carga: H+ + Na+ = OH- + Cl- + A-. Se resuelve en log[H+] para cubrir todo el intervalo de pH.
  const balance = (logH) => {
    const h = 10 ** logH;
    const a = acido === 'fuerte' ? 0 : ct * ka / (h + ka);
    return h + sodio - KW / h - cloruro - a;
  };
  let lo = -14, hi = 0;
  for (let i = 0; i < 180; i++) {
    const mid = (lo + hi) / 2;
    if (balance(mid) > 0) hi = mid; else lo = mid;
  }
  return -((lo + hi) / 2);
}
