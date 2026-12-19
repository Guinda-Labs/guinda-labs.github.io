export const e = 1.602e-19;
export const rho = 886;
export const eta = 1.81e-5;
export const g = 9.81;
export const d = 0.005;
export const semilla = 46;
const random = (seed) => { let x = seed >>> 0; return () => ((x = (1664525 * x + 1013904223) >>> 0) / 4294967296); };
export function crearGotas(cantidad = 8, seed = semilla) {
  const rnd = random(seed);
  return Array.from({ length: cantidad }, (_, i) => {
    const n = 1 + Math.floor(rnd() * 8);
    // At 25 V, choose a radius whose Stokes mass gives the seeded integer charge.
    const radio = Math.cbrt(3 * n * e * 25 / (4 * Math.PI * rho * g * d));
    return { id: i + 1, n, radio, y: 90 + i * 34 };
  });
}
export function velocidadStokes(radio, real = false) {
  const base = 2 * rho * g * radio ** 2 / (9 * eta);
  if (!real) return base;
  const lambda = 6.6e-8;
  return base * (1 + lambda / radio * (1.257 + 0.4 * Math.exp(-1.1 * radio / lambda)));
}
export function cargaDesdeVelocidad(v, radio, voltage, real = false) {
  const radius = estimarRadio(v, real);
  const mass = (4 / 3) * Math.PI * radius ** 3 * rho;
  return mass * g * d / voltage;
}
export function voltajeSuspension(radio, n, real = false) {
  const mass = (4 / 3) * Math.PI * rho * estimarRadio(velocidadStokes(radio, real), real) ** 3;
  return mass * g * d / (n * e);
}
export function estimarRadio(v, real = false) {
  let r = Math.sqrt(9 * eta * v / (2 * rho * g));
  if (real) for (let i = 0; i < 8; i++) r = Math.sqrt(9 * eta * v / (2 * rho * g * (1 + 6.6e-8 / r * (1.257 + 0.4 * Math.exp(-1.1 * r / 6.6e-8)))));
  return r;
}
export function estimarE(cargas) {
  const ratios = cargas.filter((q) => q > 0).map((q) => q / e);
  if (!ratios.length) return null;
  const units = ratios.map((x) => Math.max(1, Math.round(x)));
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const divisor = units.reduce((a, b) => gcd(a, b));
  const estimate = cargas.reduce((s, q, i) => s + q / Math.max(1, Math.round(ratios[i] / divisor)), 0) / cargas.length;
  return { e: estimate, errorPorcentaje: Math.abs(estimate - e) / e * 100, divisor };
}
