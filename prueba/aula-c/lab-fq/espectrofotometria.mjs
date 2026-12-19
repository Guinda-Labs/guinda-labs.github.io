export const datosEspectrofotometria = Object.freeze({
  sustancia: 'Permanganato de potasio (modelo didáctico)',
  lambdaNm: 525,
  epsilonLmolCm: 2420,
  fuente: 'Ferrando Benítez (2013), ε525 = 2420 ± 10 L mol⁻¹ cm⁻¹.',
  url: 'https://diposit.ub.edu/server/api/core/bitstreams/662ed6d9-3a7d-4009-803c-218aa53abde6/content',
  celdaCm: 1,
  rangoMolL: [0, 0.002],
  luzParásita: 0.01,
  ruidoAbs: 0.002,
  desviacionAlta: 0.04
});

export function absorbancia(concentracionMolL, { modelo = 'ideal', epsilon = datosEspectrofotometria.epsilonLmolCm, longitudCm = 1, luzParasita = datosEspectrofotometria.luzParásita } = {}) {
  if (![concentracionMolL, epsilon, longitudCm, luzParasita].every(Number.isFinite) || concentracionMolL < 0 || epsilon <= 0 || longitudCm <= 0 || luzParasita < 0) throw new RangeError('Concentración y parámetros fuera de dominio.');
  const A = epsilon * longitudCm * concentracionMolL;
  if (modelo === 'ideal') return A;
  if (modelo !== 'real') throw new RangeError(`Modelo desconocido: ${modelo}`);
  const alta = datosEspectrofotometria.desviacionAlta * A * A / (1 + A * A);
  const transmitancia = (10 ** (-A) + luzParasita) / (1 + luzParasita);
  return -Math.log10(transmitancia) + alta;
}

export function ajustarLineal(puntos) {
  if (puntos.length < 2) throw new RangeError('Se requieren dos lecturas.');
  const mx = puntos.reduce((s,p)=>s+p.c,0)/puntos.length, my = puntos.reduce((s,p)=>s+p.A,0)/puntos.length;
  const xx = puntos.reduce((s,p)=>s+(p.c-mx)**2,0), xy = puntos.reduce((s,p)=>s+(p.c-mx)*(p.A-my),0);
  const pendiente=xy/xx, ordenada=my-pendiente*mx, ssTot=puntos.reduce((s,p)=>s+(p.A-my)**2,0), ssRes=puntos.reduce((s,p)=>s+(p.A-(pendiente*p.c+ordenada))**2,0);
  return { pendiente, ordenada, r2: 1-ssRes/ssTot };
}

export function concentracionDesconocida(A, ajuste, incertidumbreA = datosEspectrofotometria.ruidoAbs) {
  if (!(ajuste.pendiente > 0)) throw new RangeError('La pendiente debe ser positiva.');
  return { c: (A-ajuste.ordenada)/ajuste.pendiente, incertidumbre: incertidumbreA/ajuste.pendiente };
}
