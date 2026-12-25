/* Modelo puro: sin DOM ni reloj. Membrana de Hodgkin y Huxley (J. Physiol. 117:500-544, 1952), axón gigante de calamar.
   Unidades: ms, mV, µA/cm², mS/cm², µF/cm², cm. Convención moderna: V = dentro − fuera, reposo −65 mV
   (en 1952 escribían el desplazamiento desde el reposo y con signo contrario; las tasas son las mismas).
   Un «empujón» es un salto instantáneo de voltaje dV: carga puesta de golpe, como el choque breve de sus experimentos. */
(function (raiz) {
  const M = { REPOSO: -65, C: 1, gNa: 120, gK: 36, gL: .3, ENa: 50, EK: -77, EL: -54.387, TEMP: 6.3, RADIO: .0238, RI: .0354 }; // RI en kΩ·cm
  const cero = (x, y) => (Math.abs(x / y) < 1e-6 ? y * (1 + x / y / 2) : x / (1 - Math.exp(-x / y)));
  const fi = (temp) => Math.pow(3, ((temp ?? M.TEMP) - 6.3) / 10);
  M.tasas = (V) => [.1 * cero(V + 40, 10), 4 * Math.exp(-(V + 65) / 18), .07 * Math.exp(-(V + 65) / 20), 1 / (1 + Math.exp(-(V + 35) / 10)), .01 * cero(V + 55, 10), .125 * Math.exp(-(V + 65) / 80)];
  M.quieta = (V = M.REPOSO) => { const [am, bm, ah, bh, an, bn] = M.tasas(V); return [V, am / (am + bm), ah / (ah + bh), an / (an + bn)]; };
  const deriva = (e, I, f, s) => {
    const V = e[0], m = e[1], h = e[2], n = e[3], [am, bm, ah, bh, an, bn] = M.tasas(V);
    s[0] = (I - M.gNa * m * m * m * h * (V - M.ENa) - M.gK * n * n * n * n * (V - M.EK) - M.gL * (V - M.EL)) / M.C;
    s[1] = f * (am * (1 - m) - bm * m); s[2] = f * (ah * (1 - h) - bh * h); s[3] = f * (an * (1 - n) - bn * n); return s;
  };
  /* Un paso de Runge-Kutta 4 para un tramo que se mueve todo junto. Cambia e en su lugar. */
  const a = [0, 0, 0, 0], b = [0, 0, 0, 0], c = [0, 0, 0, 0], d = [0, 0, 0, 0], q = [0, 0, 0, 0];
  M.paso = (e, dt, I = 0, temp) => {
    const f = fi(temp); deriva(e, I, f, a); for (let k = 0; k < 4; k++) q[k] = e[k] + a[k] * dt / 2; deriva(q, I, f, b); for (let k = 0; k < 4; k++) q[k] = e[k] + b[k] * dt / 2; deriva(q, I, f, c);
    for (let k = 0; k < 4; k++) q[k] = e[k] + c[k] * dt; deriva(q, I, f, d); for (let k = 0; k < 4; k++) e[k] += dt * (a[k] + 2 * b[k] + 2 * c[k] + d[k]) / 6; return e;
  };
  M.abiertas = (e) => e[1] * e[1] * e[1] * e[2];                       // fracción de puertas de sodio abiertas
  /* Respuesta de un tramo. empujones: [{t, dV}] · I: corriente sostenida desde t = 0. Devuelve una muestra cada `cada` ms. */
  M.responde = ({ T, empujones = [], I = 0, dt = .02, cada = .1, temp }) => {
    const n = Math.round(T / cada), por = Math.round(cada / dt), r = { cada, V: new Float32Array(n + 1), na: new Float32Array(n + 1), h: new Float32Array(n + 1) }, e = M.quieta();
    const saltos = empujones.map((p) => ({ k: Math.round(p.t / dt), dV: p.dV }));
    for (let i = 0; i <= n; i++) for (let j = 0; j < por; j++) {
      const k = i * por + j; for (const s of saltos) if (s.k === k) e[0] += s.dV;
      if (j === 0) { r.V[i] = e[0]; r.na[i] = M.abiertas(e); r.h[i] = e[2]; } M.paso(e, dt, I, temp);
    }
    return r;
  };
  M.cima = (r, desde = 0, hasta = Infinity) => { let k = Math.round(desde / r.cada), f = Math.min(r.V.length - 1, Math.round(hasta / r.cada)), m = k; for (; k <= f; k++) if (r.V[k] > r.V[m]) m = k; return { t: m * r.cada, V: r.V[m] }; };
  /* Impulsos: subidas por 0 mV con su cima. */
  M.impulsos = (r) => { const s = []; for (let k = 1; k < r.V.length; k++) if (r.V[k - 1] < 0 && r.V[k] >= 0) { let j = k; while (j + 1 < r.V.length && r.V[j + 1] > r.V[j]) j++; if (j < r.V.length - 1) s.push({ t: j * r.cada, V: r.V[j] }); } return s; };
  M.dispara = (dV) => M.cima(M.responde({ T: 25, empujones: [{ t: 0, dV }] }), .2).V > 0;
  M.umbral = (tol = 1e-4) => { let lo = 1, hi = 20; while (hi - lo > tol) { const m = (lo + hi) / 2; M.dispara(m) ? (hi = m) : (lo = m); } return [lo, hi]; };

  /* Cable: el mismo axón partido en `n` pedazos de largo dx (cm), extremos sellados. Voltaje implícito (Euler hacia atrás,
     sistema tridiagonal) y puertas con paso exponencial exacto: estable para cualquier dt. puertas(i) ∈ [0,1] escala gNa.
     empujones: [{t, de, a, dV}] en pedazos. Las tasas se leen de una tabla de 0.1 mV con interpolación. */
  const V0 = -120, PASO = .1, N = 2400, tablas = new Map();
  const tabla = (dt, temp) => { const k = dt + "|" + temp; if (tablas.has(k)) return tablas.get(k); const f = fi(temp), t = new Float64Array(6 * (N + 2));
    for (let i = 0; i < N + 2; i++) { const [am, bm, ah, bh, an, bn] = M.tasas(V0 + i * PASO); [[am, bm], [ah, bh], [an, bn]].forEach(([x, y], j) => { t[i * 6 + 2 * j] = x / (x + y); t[i * 6 + 2 * j + 1] = Math.exp(-dt * f * (x + y)); }); } tablas.set(k, t); return t; };
  M.cable = ({ n, dx, T, empujones = [], puertas = () => 1, dt = .025, cada = .1, temp = M.TEMP, radio = M.RADIO }) => {
    const pasos = Math.round(T / dt), por = Math.round(cada / dt), filas = Math.floor(pasos / por) + 1, r = { cada, n, dx, filas, V: new Float32Array(filas * n), na: new Float32Array(filas * n) };
    const t = tabla(dt, temp), [, m0, h0, n0] = M.quieta(), V = new Float64Array(n).fill(M.REPOSO), m = new Float64Array(n).fill(m0), h = new Float64Array(n).fill(h0), w = new Float64Array(n).fill(n0), al = Float64Array.from({ length: n }, (_, i) => puertas(i)), cp = new Float64Array(n), dp = new Float64Array(n);
    const gc = radio / (2 * M.RI * dx * dx), saltos = empujones.map((p) => ({ ...p, k: Math.round(p.t / dt) }));
    for (let k = 0; k <= pasos; k++) {
      for (const s of saltos) if (s.k === k) for (let i = s.de; i <= s.a; i++) V[i] += s.dV;
      if (k % por === 0) { const f = (k / por) * n; for (let i = 0; i < n; i++) { r.V[f + i] = V[i]; r.na[f + i] = al[i] * m[i] * m[i] * m[i] * h[i]; } }
      for (let i = 0; i < n; i++) {
        let u = (V[i] - V0) / PASO; u = u < 0 ? 0 : u > N ? N : u; const j = u | 0, x = u - j, o = j * 6, L = (z) => t[o + z] + x * (t[o + z + 6] - t[o + z]);
        let z = L(0); m[i] = z + (m[i] - z) * L(1); z = L(2); h[i] = z + (h[i] - z) * L(3); z = L(4); w[i] = z + (w[i] - z) * L(5);
        const gn = M.gNa * al[i] * m[i] * m[i] * m[i] * h[i], w2 = w[i] * w[i], gk = M.gK * w2 * w2, vec = (i > 0) + (i < n - 1);
        const diag = M.C / dt + gn + gk + M.gL + gc * vec, der = M.C / dt * V[i] + gn * M.ENa + gk * M.EK + M.gL * M.EL, den = diag + (i ? gc * cp[i - 1] : 0);
        cp[i] = -gc / den; dp[i] = (der + (i ? gc * dp[i - 1] : 0)) / den;
      }
      for (let i = n - 1, s = 0; i >= 0; i--) { s = dp[i] - (i < n - 1 ? cp[i] * s : 0); V[i] = s; }
    }
    return r;
  };
  M.cimaEn = (r, i) => { let m = 0; for (let k = 1; k < r.filas; k++) if (r.V[k * r.n + i] > r.V[m * r.n + i]) m = k; return { t: m * r.cada, V: r.V[m * r.n + i] }; };
  M.llegada = (r, i, nivel = -20) => { for (let k = 1; k < r.filas; k++) { const a = r.V[(k - 1) * r.n + i], b = r.V[k * r.n + i]; if (a < nivel && b >= nivel) return (k - 1 + (nivel - a) / (b - a)) * r.cada; } return null; };
  M.velocidad = (r, i, j) => { const a = M.llegada(r, i), b = M.llegada(r, j); return a === null || b === null ? null : ((j - i) * r.dx) / (b - a) * 10; }; // cm/ms → m/s
  raiz.Modelo = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window === "undefined" ? globalThis : window);
