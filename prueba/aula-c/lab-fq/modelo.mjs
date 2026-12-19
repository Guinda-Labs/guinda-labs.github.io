import datos from './datos.json' with { type: 'json' };

export function presion({ modelo, gasId = datos.gasInicial, temperaturaK, volumenL, cantidadMol = datos.cantidadMol }) {
  const gas = datos.gases.find(item => item.id === gasId);
  if (!gas) throw new RangeError(`Gas sin datos: ${gasId}`);
  if (!Number.isFinite(temperaturaK) || temperaturaK < datos.rangoTemperaturaK[0] || temperaturaK > datos.rangoTemperaturaK[1]) throw new RangeError('Temperatura fuera del rango declarado.');
  if (!Number.isFinite(cantidadMol) || cantidadMol <= 0 || !Number.isFinite(volumenL) || volumenL < datos.rangoVolumenL[0] || volumenL > datos.rangoVolumenL[1]) throw new RangeError('Cantidad o volumen fuera del dominio declarado.');
  const ideal = cantidadMol * datos.constanteGasLBarMolK * temperaturaK / volumenL;
  if (modelo === 'ideal') return ideal;
  if (modelo !== 'real') throw new RangeError(`Modelo desconocido: ${modelo}`);
  if (volumenL <= cantidadMol * gas.b) throw new RangeError('El volumen debe ser mayor que n·b.');
  return cantidadMol * datos.constanteGasLBarMolK * temperaturaK / (volumenL - cantidadMol * gas.b) - gas.a * cantidadMol ** 2 / volumenL ** 2;
}

export { datos };
