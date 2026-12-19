export const C_VASO = 12; // J/K, valor didáctico provisional.
export const K_REAL = 0.002; // s^-1, pérdida al ambiente declarada.

export function mezclaMetal({ masaMetalG, temperaturaMetalC, masaAguaG, temperaturaAguaC, cpMetal, cpAgua = 4.184, capacidadVaso = C_VASO }) {
  const cMetal = masaMetalG * cpMetal, cAgua = masaAguaG * cpAgua;
  const finalC = (cMetal * temperaturaMetalC + (cAgua + capacidadVaso) * temperaturaAguaC) / (cMetal + cAgua + capacidadVaso);
  return { finalC, qMetalJ: cMetal * (finalC - temperaturaMetalC), qAguaJ: cAgua * (finalC - temperaturaAguaC), qVasoJ: capacidadVaso * (finalC - temperaturaAguaC), balanceJ: cMetal * (temperaturaMetalC - finalC) - cAgua * (finalC - temperaturaAguaC) - capacidadVaso * (finalC - temperaturaAguaC) };
}

export function neutralizacion({ volumenAcidoMl, volumenBaseMl, temperaturaInicialC, deltaH = -57.3, capacidadVaso = C_VASO }) {
  const moles = Math.min(volumenAcidoMl, volumenBaseMl) / 1000;
  const qRxn = moles * deltaH * 1000;
  const finalC = temperaturaInicialC - qRxn / (4.184 * (volumenAcidoMl + volumenBaseMl) + capacidadVaso);
  return { moles, qRxnJ: qRxn, finalC, qSolucionJ: 4.184 * (volumenAcidoMl + volumenBaseMl) * (finalC - temperaturaInicialC), qVasoJ: capacidadVaso * (finalC - temperaturaInicialC) };
}

export function temperaturaReal({ temperaturaInicialC, ambienteC = 22, segundos, k = K_REAL }) {
  return ambienteC + (temperaturaInicialC - ambienteC) * Math.exp(-k * segundos);
}

export function extrapolarMezcla(lecturas, ambienteC = 22, k = K_REAL) {
  if (lecturas.length < 2) throw new RangeError('Se requieren al menos dos lecturas posteriores a la mezcla');
  const ys = lecturas.map(({ t, T }) => Math.log(Math.abs(T - ambienteC)) + k * t);
  return ys.reduce((a, b) => a + b, 0) / ys.length;
}
