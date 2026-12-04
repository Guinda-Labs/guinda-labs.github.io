// Monte Carlo reproducible y sin dependencias (navegador y Node >= 18).

// Congruencial lineal del oráculo (Numerical Recipes). Devuelve u() en [0, 1).
export function azar(semilla) {
  let s = semilla >>> 0;
  return () => ((s = (1664525 * s + 1013904223) >>> 0) / 4294967296);
}

// Un valor con tolerancia relativa `tol`.
//  - 'uniforme': valor·(1 + tol·(2u()−1)); consume UN sorteo.
//  - 'gauss': Box–Muller con σ = tol/3 recortada a ±tol; consume DOS sorteos, en este orden: u1 y luego u2;
//    z = sqrt(−2 ln u1)·cos(2π u2) (si u1 = 0 se usa 1 − u1 para evitar ln 0).
export function variar(valor, tol, dist = 'uniforme', u = Math.random) {
  if (dist === 'uniforme') return valor * (1 + tol * (2 * u() - 1));
  if (dist === 'gauss' || dist === 'gaussiana') {
    const u1 = u(), u2 = u(), z = Math.sqrt(-2 * Math.log(u1 > 0 ? u1 : 1 - u1)) * Math.cos(2 * Math.PI * u2);
    const d = Math.max(-tol, Math.min(tol, z * tol / 3));
    return valor * (1 + d);
  }
  throw new Error(`Distribución desconocida: ${dist} (use 'uniforme' o 'gauss')`);
}

// reglas = {R:0.05, C:0.05, L:..., porId:{RF:0.01}}. Se recorren los componentes en su orden y se sortea SOLO a los que
// tienen regla (porId tiene prioridad sobre el tipo). V, I, X y E nunca se tocan. Devuelve copias; no modifica la entrada.
export function aplicarTolerancias(componentes, reglas = {}, u = Math.random, dist = 'uniforme') {
  return componentes.map((c) => {
    if (!['R', 'C', 'L'].includes(c.type)) return { ...c };
    const tol = reglas.porId?.[c.id] ?? reglas[c.type];
    if (tol === undefined || tol === null) return { ...c };
    if (!(tol >= 0) || !Number.isFinite(c.value)) throw new Error(`Tolerancia o valor inválido en ${c.id}`);
    return { ...c, value: variar(c.value, tol, dist, u) };
  });
}

// Estadística con desviación muestral (n−1); n=1 da desv 0.
export function estadistica(a) {
  const n = a.length;
  if (!n) throw new Error('estadistica: arreglo vacío');
  const prom = a.reduce((s, x) => s + x, 0) / n;
  return { n, min: Math.min(...a), max: Math.max(...a), prom, desv: n > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - prom) ** 2, 0) / (n - 1)) : 0 };
}

// Cuenta los valores dentro de {nominal, tol_rel} (|x−nominal| <= tol_rel·|nominal|) o de {min, max} (ambos inclusive).
export function dentro(a, lim = {}) {
  let lo, hi;
  if (lim.nominal !== undefined) { const d = Math.abs(lim.nominal) * lim.tol_rel; lo = lim.nominal - d; hi = lim.nominal + d; }
  else { lo = lim.min; hi = lim.max; }
  if (!(Number.isFinite(lo) && Number.isFinite(hi))) throw new Error('dentro: use {nominal, tol_rel} o {min, max}');
  return a.filter((x) => x >= lo && x <= hi).length;
}

// n corridas; en cada una se aplican tolerancias (mismo generador, en orden de corrida y de componente) y se llama
// `corrida(comps, i)` → {clave: valor}. Devuelve {corridas, est:{clave: estadistica}}. Misma semilla ⇒ mismos resultados.
export async function montecarlo({ componentes, n, semilla = 1, dist = 'uniforme', reglas = {}, corrida } = {}) {
  if (!Array.isArray(componentes) || !(n >= 1) || typeof corrida !== 'function') throw new Error('montecarlo: se requieren componentes, n >= 1 y corrida');
  const u = azar(semilla), corridas = [];
  for (let i = 0; i < n; i++) corridas.push(await corrida(aplicarTolerancias(componentes, reglas, u, dist), i));
  const est = {};
  for (const k of Object.keys(corridas[0] ?? {})) {
    const v = corridas.map((c) => c[k]);
    if (v.every((x) => typeof x === 'number' && Number.isFinite(x))) est[k] = estadistica(v);
  }
  return { corridas, est };
}
