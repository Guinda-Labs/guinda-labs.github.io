/* Cuentas y jueces de filtros de segundo orden, sin pantalla. Voltajes en V, tiempos en ms, frecuencias en Hz, R en kΩ, C en µF.
   kΩ · µF = ms. Dos etapas iguales en cascada y filtro Sallen-Key con R iguales y C iguales. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.f0 = (R, C) => 1000 / (PI2 * R * C);
  M.ganancia = (Ra, Rb) => 1 + Rb / Ra;
  M.factorQ = (K) => 1 / (3 - K);
  /* Parte que sale (comparada con lo muy lento): una etapa, dos etapas iguales en cascada y Sallen-Key. */
  M.unaEtapa = (f, f0) => 1 / Math.hypot(1, f / f0);
  M.dosEtapas = (f, f0) => 1 / (1 + (f / f0) ** 2);
  M.parteSK = (f, f0, Q) => { const r = f / f0; return 1 / Math.hypot(1 - r * r, r / Q); };
  M.faseSK = (f, f0, Q) => { const r = f / f0; return -Math.atan2(r / Q, 1 - r * r); };
  /* Suma de componentes [{ a, f }] en el instante t (ms); f = 0 es un nivel fijo. */
  M.entrada = (s, t) => s.reduce((v, q) => v + (q.f ? q.a * Math.sin(PI2 * q.f * t / 1000) : q.a), 0);
  M.sumaSK = (s, t, f0, K = 1, Q = .5) => s.reduce((v, q) => v + (q.f ? q.a * K * M.parteSK(q.f, f0, Q) * Math.sin(PI2 * q.f * t / 1000 + M.faseSK(q.f, f0, Q)) : q.a * K), 0);
  /* Integra τ² y'' + (3 − K) τ y' + y = K v_entr(t) con RK4, τ = R·C en ms (w = τ y'). Con K = 1 coincide con dos etapas iguales. */
  M.integraSK = (ent, R, C, K, ms, N, y0 = 0, w0 = 0) => {
    const h = ms / N, tau = R * C, c = 3 - K, ys = [y0]; let y = y0, w = w0;
    const f = (t, a, b) => [b / tau, (K * ent(t) - a - c * b) / tau];
    for (let k = 0; k < N; k++) {
      const t = k * h, [a1, b1] = f(t, y, w), [a2, b2] = f(t + h / 2, y + h * a1 / 2, w + h * b1 / 2), [a3, b3] = f(t + h / 2, y + h * a2 / 2, w + h * b2 / 2), [a4, b4] = f(t + h, y + h * a3, w + h * b3);
      y += h * (a1 + 2 * a2 + 2 * a3 + a4) / 6; w += h * (b1 + 2 * b2 + 2 * b3 + b4) / 6; ys.push(y);
    }
    return ys;
  };
  /* Integra dos pasabajas de primer orden iguales en cascada: τ v1' = v_entr − v1, τ v2' = v1 − v2. */
  M.integraDos = (ent, R, C, ms, N, v10 = 0, v20 = 0) => {
    const h = ms / N, tau = R * C, ys = [v20]; let u = v10, v = v20;
    const f = (t, a, b) => [(ent(t) - a) / tau, (a - b) / tau];
    for (let k = 0; k < N; k++) {
      const t = k * h, [a1, b1] = f(t, u, v), [a2, b2] = f(t + h / 2, u + h * a1 / 2, v + h * b1 / 2), [a3, b3] = f(t + h / 2, u + h * a2 / 2, v + h * b2 / 2), [a4, b4] = f(t + h, u + h * a3, v + h * b3);
      u += h * (a1 + 2 * a2 + 2 * a3 + a4) / 6; v += h * (b1 + 2 * b2 + 2 * b3 + b4) / 6; ys.push(v);
    }
    return ys;
  };

  /* Decisión comercial: Sallen-Key con R = 10 kΩ, R_a = 10 kΩ, R_b = 5.6 kΩ (K = 1.56, Q = 0.6944). */
  M.sk = { R: 10, Ra: 10, Rb: 5.6 };
  M.K = M.ganancia(M.sk.Ra, M.sk.Rb);
  M.Q = M.factorQ(M.K);
  M.capacitores = [.15, .1, .047];
  M.pide = { senal: 100, minimo: .8, ruido: 500, aruido: 1, asenal: 2, maximo: .3, tope: 8 };
  M.ruido = (c) => M.K * M.pide.aruido * M.parteSK(M.pide.ruido, M.f0(M.sk.R, c), M.Q);
  M.cumple = (c) => {
    const f0 = M.f0(M.sk.R, c), ps = M.parteSK(M.pide.senal, f0, M.Q), vr = M.ruido(c), vs = M.K * M.pide.asenal * ps;
    return { senal: ps >= M.pide.minimo, ruido: vr <= M.pide.maximo, tope: vs + vr < M.pide.tope };
  };

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, Hz: { hz: 1, khz: 1000 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  const F0 = M.f0(10, .1), r500 = 500 / F0, r100 = 100 / F0;
  M.casos = {
    limite: { R: 10, C: .1, f0: F0, f: 500 },
    mitad: { R: 10, C: .1, f0: F0 },
    completa: { R: 10, C: .1, f0: F0, f1: 500, f2: 100 },
    ejercicio: { A: 5, f0: 100, f: 200 },
    ejerciciob: { A: 6, f0: 200, f: 100 },
    ganancia_sk: { R: 10, C: .1, Ra: 10, Rb1: 10, A1: 3, Rb2: 15, A2: 2, tope: 8 },
    frecuencia_sk: { R: 15, C: .047, Ra: 10, Rb: 5.6 },
    decide: { R: 10, C: .1, Ra: 10, Rb: 5.6 },
    recuerda: { f0: 400, A: 6, f: 400 }
  };
  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4, v1 = (x) => Math.round(x * 10) / 10;
  /* r = f ÷ f_0 para dos etapas iguales en cascada. */
  const propio = (A, r) => p("V", v4(A / (1 + r * r)), {
    parte: v4(1 / (1 + r * r)), una: v4(A / Math.hypot(1, r)), sinCuadrado: v4(A / (1 + r)),
    sinUno: v4(A / (r * r)), invierte: v4(A / (1 + 1 / (r * r))), entra: A, multiplica: v4(A * (1 + r * r))
  }, .03);
  M.preguntas = {
    limite: p("", v4(M.unaEtapa(500, F0)), {
      sinRaiz: v4(M.dosEtapas(500, F0)), sinCuadrado: v4(1 / Math.sqrt(1 + r500)), ambos: v4(1 / (1 + r500)),
      sinUno: v4(1 / r500), razon: v4(r500), diagonal: v4(Math.hypot(1, r500)), invierte: v4(M.unaEtapa(F0, 500)), cien: v4(M.unaEtapa(100, F0))
    }, .008),
    mitad: p("", .5, { una: v4(Math.SQRT1_2), suma: v4(2 * Math.SQRT1_2), resta: .42, mitad: v4(Math.SQRT1_2 / 2), cuarto: .25 }, .012),
    completa: p("", v4(M.dosEtapas(100, F0)), {
      una: v4(M.unaEtapa(100, F0)), sinCuadrado: v4(1 / (1 + r100)), sinUno: v4(1 / (r100 * r100)),
      denominador: v4(1 + r100 * r100), invierte: v4(M.dosEtapas(F0, 100)), quinientos: v4(M.dosEtapas(500, F0))
    }, .008),
    ejercicio: propio(5, 2),
    ejerciciob: propio(6, .5),
    ganancia_sk: p("V", 10, { sinQ: 5, sinK: 4, sinUno: 6, tope: 8, entra: 2 }, .1),
    frecuencia_sk: p("Hz", v1(M.f0(15, .047)), {
      doble: v1(M.f0(30, .047)), cuatro: v1(M.f0(60, .047)), conRa: v1(M.f0(10, .047)), conRb: v1(M.f0(5.6, .047)),
      sin: v1(1000 / (15 * .047)), khz: v4(M.f0(15, .047) / 1000), inverso: v4(PI2 * 15 * .047)
    }, 2.5),
    ruido1: p("V", v4(M.ruido(.1)), {
      sinK: v4(M.parteSK(500, F0, M.Q)), sinUno: v4(.56 * M.parteSK(500, F0, M.Q)),
      invierteK: v4((1 + 10 / 5.6) * M.parteSK(500, F0, M.Q)), sinFiltro: M.K,
      senal: v4(M.K * M.parteSK(100, F0, M.Q)), fila1: v4(M.ruido(.15))
    }, .012),
    recuerda: p("V", 3, { una: v4(6 * Math.SQRT1_2), entra: 6, parte: .5, cuarto: 1.5 }, .05),
    c1: p("V", 2, { una: v4(4 * Math.SQRT1_2), entra: 4, parte: .5 }, .04),
    c2: p("V", v4(M.K * M.Q * 2), { sinK: v4(M.Q * 2), sinQ: v4(M.K * 2), mitad: v4(M.K * .5 * 2), sinV: v4(M.K * M.Q), sinUno: v4(.56 * M.Q * 2) }, .055),
    c3: p("V", v4(M.K * M.parteSK(500, F0, M.Q) * .8), {
      sinK: v4(M.parteSK(500, F0, M.Q) * .8), tabla: v4(M.ruido(.1)), parte: v4(M.parteSK(500, F0, M.Q)),
      sinFiltro: v4(M.K * .8), sinUno: v4(.56 * M.parteSK(500, F0, M.Q) * .8), senal: v4(M.K * M.parteSK(100, F0, M.Q) * 2)
    }, .016)
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .02);
  M.juzgar = (id, v) => {
    const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien";
    let mejor = "otro", d = Infinity;
    for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } }
    return mejor;
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
