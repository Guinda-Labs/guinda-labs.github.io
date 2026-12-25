/* Cuentas y jueces de «Rectificador y envolvente», sin pantalla.
   Voltajes en V, tiempos en ms, frecuencias en Hz, R en kΩ, C en µF, corriente en mA.
   kΩ · µF = ms. Diodo de silicio nominal: caída V_D = 0.6 V. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.VD = 0.6;
  /* Diodo solo con carga resistiva: no conduce abajo de V_D. */
  M.diodo = (v, vd = M.VD) => Math.max(0, v - vd);
  /* Rectificador de precisión inversor con R1 = R2: entrega los medios ciclos negativos volteados hacia arriba. */
  M.rect = (v) => Math.max(0, -v);
  /* Salida del primer amplificador antes de D2: paga V_D cuando v_entr < 0 y se frena en −V_D por D1 cuando v_entr > 0. */
  M.vop = (v, vd = M.VD) => (v < 0 ? -v + vd : v > 0 ? -vd : 0);
  /* Promedio de media onda senoidal de pico A, ganancia del no inversor y salida promedio final. */
  M.promMedia = (A) => A / Math.PI;
  M.ganancia = (Ra, Rb) => 1 + Rb / Ra;
  M.salidaProm = (A, K) => K * M.promMedia(A);
  M.corte = (R, C) => 1000 / (PI2 * R * C);
  M.t90 = (R, C) => Math.LN10 * R * C;
  M.baja = (f, fc) => 1 / Math.hypot(1, f / fc);

  /* Integra tau * dv/dt = ent(t) - v con RK4 (tau en ms; tauOff opcional para descarga por R3 + R2). */
  M.integra = (ent, tau, ms, N, v0 = 0, tauOff = tau) => {
    const h = ms / N, y = [v0];
    const d = (t, v) => { const e = ent(t); return (e - v) / (e > 0 ? tau : tauOff); };
    let v = v0;
    for (let k = 0; k < N; k++) {
      const t = k * h, a = d(t, v), b = d(t + h / 2, v + h * a / 2), c = d(t + h / 2, v + h * b / 2), e = d(t + h, v + h * c);
      v += h * (a + 2 * b + 2 * c + e) / 6; y.push(v);
    }
    return y;
  };
  /* Régimen permanente exacto del pasabajas de primer orden tras media onda senoidal A * max(0, sin(2π f t / 1000)). */
  M.ondaEnv = (t, A, f, fc) => {
    const T = 1000 / f, tau = 1000 / (PI2 * fc), w = f / fc, c = w / (1 + w * w);
    const u = ((t % T) + T) % T, v0 = A * c / (Math.exp(T / (2 * tau)) - 1);
    if (u <= T / 2) {
      const ang = PI2 * u / T, vp = A * (Math.sin(ang) - w * Math.cos(ang)) / (1 + w * w);
      return vp + (v0 + A * c) * Math.exp(-u / tau);
    }
    return v0 * Math.exp((T - u) / tau);
  };
  /* Amplitud del temblor en régimen permanente: mitad de pico a pico, con ganancia K. */
  M.temblor = (A, f, fc, K = 1) => {
    const T = 1000 / f, N = 400; let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < N; k++) { const v = M.ondaEnv(k * T / N, A, f, fc); if (v < lo) lo = v; if (v > hi) hi = v; }
    return K * (hi - lo) / 2;
  };
  /* Ráfaga de esfuerzo: reposo, contracción entre t0 y t1 (ms) a f Hz, reposo. */
  M.rafaga = (t, A = 1.5, f = 100, t0 = 50, t1 = 250) => (t >= t0 && t <= t1 ? Math.max(0, -A * Math.sin(PI2 * f * (t - t0) / 1000)) : 0);
  /* Envolvente completa de la ráfaga en 400 ms con ganancia K, integrada con RK4 alineado a medios ciclos de 5 ms. */
  M.envRafaga = (fc, K = 3, A = 1.5, N = 1600) => {
    const tau = 1000 / (PI2 * fc), y = M.integra((t) => M.rafaga(t, A, 100, 50, 250), tau, 400, N, 0);
    return y.map((v) => K * v);
  };

  /* Decisión comercial de C con R3 = 100 kΩ y K = 3. */
  M.R3 = 100;
  M.capacitores = [1, 0.33, 0.1];
  M.pide = { A: 1.5, f: 100, K: 3, maxT90: 100, maxTemblor: 0.15 };
  M.cumple = (C) => {
    const fc = M.corte(M.R3, C);
    return { rapido: M.t90(M.R3, C) <= M.pide.maxT90, suave: M.temblor(M.pide.A, M.pide.f, fc, M.pide.K) <= M.pide.maxTemblor };
  };

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { mA: { ma: 1, "µa": 1e-3, "μa": 1e-3, ua: 1e-3, a: 1000 }, V: { v: 1, mv: 1e-3 }, Hz: { hz: 1, khz: 1000 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  M.casos = {
    promedio: { A: 1.5, Asuave: 0.4, f: 100, fc: 2 },
    diodo: { A: 1.5, R: 10 },
    perdida: { A: 1.5, R: 10 },
    recupera: { A: 0.4, R1: 1, R2: 1 },
    vop: { A: 0.8, R1: 1, R2: 1 },
    media: { A: 1.5, f: 100 },
    completa: { Afuerte: 1.5, A: 0.4, Ra: 10, Rb: 20, K: 3 },
    ejercicio: { A: 1.0, Ra: 10, Rb: 30, K: 4 },
    ejerciciob: { A: 0.8, Ra: 10, Rb: 15, K: 2.5 },
    decide: { R3: 100, C: 0.33, Ra: 10, Rb: 20, K: 3 },
    recuerda1: { A: 0.35, R: 10 }
  };

  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4;
  const propio = (A, Ra, Rb) => {
    const K = M.ganancia(Ra, Rb), k1 = Rb / Ra;
    return p("V", v4(M.salidaProm(A, K)), {
      sinK: v4(M.promMedia(A)),
      sinUno: v4(k1 * M.promMedia(A)),
      dosPi: v4(K * A / PI2),
      diodo: v4(K * M.promMedia(M.diodo(A))),
      sinProm: v4(K * A),
      multi: v4(K * A * Math.PI),
      entra: A,
      doble: v4(2 * M.salidaProm(A, K))
    }, A >= 1 ? 0.025 : 0.02);
  };

  /* Nota sobre c2: se ajusta la tolerancia de ±0.02 V a ±0.01 V porque el error previsto `comp` (0.382 V)
     caía dentro de 0.40 ± 0.02 V y quedaba indistinguible del acierto. */
  M.preguntas = {
    promedio: p("V", 0, { pico: 1.5, mitad: 0.75, pp: 3, media: v4(1.5 / Math.PI), neg: -1.5 }, 0.03),
    perdida: p("V", 0.9, { entra: 1.5, suma: 2.1, diodo: 0.6, corrSin: 0.15, corr: 0.09 }, 0.03),
    vop: p("V", 1.4, { rect: 0.8, resta: 0.2, diodo: 0.6, entra: -0.8, neg: -1.4 }, 0.05),
    completa: p("V", v4(M.salidaProm(0.4, 3)), {
      sinK: v4(M.promMedia(0.4)), sinProm: 1.2, sinUno: v4(2 * M.promMedia(0.4)),
      entra: 0.4, cero: 0, multi: v4(3 * 0.4 * Math.PI), fuerte: v4(M.salidaProm(1.5, 3))
    }, 0.015),
    ejercicio: propio(1.0, 10, 30),
    ejerciciob: propio(0.8, 10, 15),
    fc1: p("Hz", v4(M.corte(100, 0.33)), {
      khz: v4(M.corte(100, 0.33) / 1000), diez: v4(M.corte(10, 0.33)), sin: v4(1000 / 33),
      inverso: v4(PI2 * 33), cien: v4(M.corte(1, 0.33)), tau: 33
    }, 0.08),
    recuerda1: p("V", 0, { prec: 0.35, resta: -0.25, abs: 0.25, media: v4(0.35 / Math.PI) }, 0.02),
    c1: p("V", 0, { pasa: 0.4, resta: -0.2, abs: 0.2 }, 0.02),
    c2: p("V", 0.4, { cero: 0, vop: 1.0, media: v4(0.4 / Math.PI), comp: v4(M.salidaProm(0.4, 3)) }, 0.01),
    c3: p("V", 1.435, {
      sinK: v4(M.promMedia(1.5)), sinProm: 4.5, entra: 1.5, sinUno: v4(2 * M.promMedia(1.5)),
      diodo: v4(3 * M.promMedia(0.9)), suave: v4(M.salidaProm(0.4, 3)), doble: v4(2 * M.salidaProm(1.5, 3))
    }, 0.035)
  };

  /* Para errores muy chicos (como 0.00482 kHz) acota la tolerancia para no confundir 0 con ese caso. */
  M.tolError = (v) => (v ? Math.max(Math.min(0.0051, Math.abs(v) * 0.25), Math.abs(v) * 0.02) : 0.0051);
  M.juzgar = (id, v) => {
    const q = M.preguntas[id]; if (v === null) return "ilegible";
    if (Math.abs(v - q.bien) <= q.tol) return "bien";
    let mejor = "otro", d = Infinity;
    for (const k in q.casos) {
      const e = Math.abs(v - q.casos[k]);
      if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; }
    }
    return mejor;
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
