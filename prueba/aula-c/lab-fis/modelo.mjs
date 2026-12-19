export const h = 6.62607015e-34;
export const c = 299792458;
export const e = 1.602176634e-19;
export const longitudesNm = [365, 405, 436, 546, 578];
export const metales = {
  potasio: { nombre: 'Potasio', phiEv: 2.30, estado: 'por verificar' },
  sodio: { nombre: 'Sodio', phiEv: 2.28, estado: 'por verificar' },
  cesio: { nombre: 'Cesio', phiEv: 2.10, estado: 'por verificar' }
};
export function frecuencia(lambdaNm) { return c / (lambdaNm * 1e-9); }
export function corte(lambdaNm, phiEv) { return h * frecuencia(lambdaNm) / e - phiEv; }
export function corriente({ lambdaNm, phiEv, intensidad = 1, voltaje = 0, modelo = 'ideal' }) {
  const v0 = corte(lambdaNm, phiEv);
  if (v0 <= 0) return modelo === 'ideal' ? 0 : -0.015 + (Math.random() - 0.5) * 0.002;
  const escala = 0.12 * intensidad;
  if (modelo === 'ideal') return voltaje >= v0 ? 0 : escala * Math.max(0, 1 - Math.max(0, voltaje) / v0);
  const curva = escala / (1 + Math.exp(Math.min(40, (voltaje - v0) * 18)));
  const inversa = voltaje > v0 ? -0.004 * (1 - Math.exp(-(voltaje - v0))) : 0;
  return curva + inversa + 0.002 + (Math.random() - 0.5) * 0.001;
}
export function ajuste(lecturas) {
  if (lecturas.length < 2) return null;
  const xs = lecturas.map((p) => p.frecuencia), ys = lecturas.map((p) => p.v0 * e);
  const xm = xs.reduce((a, b) => a + b, 0) / xs.length, ym = ys.reduce((a, b) => a + b, 0) / ys.length;
  const slope = xs.reduce((s, x, i) => s + (x - xm) * (ys[i] - ym), 0) / xs.reduce((s, x) => s + (x - xm) ** 2, 0);
  const intercept = ym - slope * xm;
  return { h: slope, phi: -intercept / e, errorPorcentaje: Math.abs((slope - h) / h) * 100 };
}
