import datos from './equilibrio-datos.json' with { type: 'json' };

export function kp(temperaturaK) {
  const [min, max] = datos.rangoTemperaturaK;
  if (!Number.isFinite(temperaturaK) || temperaturaK < min || temperaturaK > max) throw new RangeError('Temperatura fuera del rango declarado.');
  const deltaH = datos.entalpiaReaccionKJMol * 1000;
  const deltaS = datos.entropiaReaccionJMolK;
  return Math.exp(deltaS / datos.constanteGasJMolK - deltaH / (datos.constanteGasJMolK * temperaturaK));
}

export function fraccionNO2({ temperaturaK, presionBar }) {
  const [, pMax] = datos.rangoPresionBar;
  if (!Number.isFinite(presionBar) || presionBar < 0 || presionBar > pMax) throw new RangeError('Presión fuera del rango declarado.');
  if (presionBar === 0) return 1;
  const equilibrio = kp(temperaturaK);
  const presionRelativa = presionBar / datos.presionEstandarBar;
  // Kp = x^2(P/p°)/(1-x); esta forma evita cancelar cuando P/Kp es grande.
  return 2 / (1 + Math.sqrt(1 + 4 * presionRelativa / equilibrio));
}

export function cocienteReaccion({ temperaturaK, presionBar, fraccion }) {
  if (!Number.isFinite(fraccion) || fraccion < 0 || fraccion >= 1) throw new RangeError('Fracción molar fuera de [0, 1).');
  return fraccion ** 2 * presionBar / (datos.presionEstandarBar * (1 - fraccion));
}

export { datos };
