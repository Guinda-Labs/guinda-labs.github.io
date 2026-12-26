/* Modelo estático: V, kΩ y mA. No incluye ganancia de alterna ni deriva térmica. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  M.limpio = (v) => Math.round(v * 1e6) / 1e6 + 0;
  M.num = (v, d = 5) => String(+v.toFixed(d)).replace("-", "−");
  M.fija = (vcc, rc, rb, beta) => {
    const ib = (vcc - .7) / rb, ic = Math.min(beta * ib, (vcc - .2) / rc);
    return { ib, ic, vc: vcc - ic * rc };
  };
  M.divisor = (c, beta = Infinity) => {
    const vb0 = c.vcc * c.r2 / (c.r1 + c.r2), rt = c.r1 * c.r2 / (c.r1 + c.r2);
    const ib = Number.isFinite(beta) ? (vb0 - .7) / (rt + (beta + 1) * c.re) : 0;
    const ve = Number.isFinite(beta) ? (beta + 1) * ib * c.re : vb0 - .7;
    const ic = Number.isFinite(beta) ? beta * ib : ve / c.re;
    return { vb: ve + .7, ve, ib, ic, vc: c.vcc - ic * c.rc };
  };
  /* I_E ≈ I_C: malla VCC = I_C(R_C + R_E) + 0.2 V. */
  M.piso = (vcc, rc, re = 0) => .2 + (vcc - .2) * re / (rc + re);
  M.onda = (t, centro, a, techo, piso) => Math.max(piso, Math.min(techo, centro - a * Math.sin(2 * Math.PI * t / 10)));
  M.casos = {
    interruptor_no: { vcc: 12, rc: 2, rb: 2260, beta: 100 },
    centro: { vcc: 12, rc: 2, rb: 390, beta: 100 },
    extremos_recta: { vcc: 12, rc: 2, rb: 390, beta: 100 },
    recta_carga: { vcc: 12, rc: 2, rb: 1130, beta: 100 },
    punto_rb: { vcc: 12, rc: 2, rb: 390, beta: 100 },
    cambia_beta: { vcc: 12, rc: 2, rb: 390, beta: 200 },
    sostiene: { vcc: 12, r1: 6.8, r2: 1.2, re: 1, rc: 4.7 },
    metodo_div: { vcc: 10, r1: 15, r2: 10, re: 3.3, rc: 2.7 },
    completa_div: { vcc: 10, r1: 15, r2: 10, re: 2.2, rc: 2.2 },
    ejercicio_div: { vcc: 10, r1: 8.2, r2: 1.8, re: 1, rc: 3.9 },
    ejercicio_divb: { vcc: 9, r1: 6.8, r2: 2.2, re: 1.5, rc: 3.9 },
    decide1: { vcc: 12, r1: 6.8, r2: 1.2, re: 1, rc: 4.7 },
    decide2: { vcc: 12, r1: 6.8, re: 1, rc: 4.7 },
    recuerda1: { vcc: 12, vb: 2.7, re: 1, rc: 3 },
    recuerda2: { vcc: 12, r1: 6.8, r2: 1.2, re: 1, rc: 4.7 },
    simulador: { vcc: 12 }, fin: { vcc: 12 }
  };
  M.resistencias = [.56, 1.2, 1.8];
  M.cumple = (r2, beta) => {
    const c = { ...M.casos.decide2, r2 }, q = M.divisor(c, beta);
    return q.vc + 3.5 <= c.vcc && q.vc - 3.5 >= M.piso(c.vcc, c.rc, c.re);
  };
  const p = (u, bien, casos, tol = .05) => ({ u, bien, casos, tol });
  const propio = (c) => {
    const q = M.divisor(c);
    return p("V", q.vc, { sinUnion: c.vcc - q.vb / c.re * c.rc, vce: q.vc - q.ve, caida: q.ic * c.rc, base: q.vb, emisor: q.ve, invertido: c.vcc - (c.vcc * c.r1 / (c.r1 + c.r2) - .7) / c.re * c.rc, ...(Math.abs(q.ve - q.ic) > .01 ? { corriente: q.ic } : {}) }, .06);
  };
  M.preguntas = {
    interruptor_no: p("V", 12, { suma: 14, valle: 8, reposo: 11, amplitud: 3, margen: 1 }),
    extremos_recta: p("mA", 6, { saturacion: 5.9, multi: 24, inverso: 2 / 12, amperes: .006, fuente: 12 }, .035),
    punto_rb: p("V", M.fija(12, 2, 390, 100).vc, { caida: 5.8, sinR: 9.1, corriente: 2.9, suma: 17.8, ejemplo: 7.2 }, .08),
    cambia_beta: p("V", M.fija(12, 2, 390, 200).vc, { anterior: 6.2, mitad: 3.1, caida: 11.6, corriente: 5.8, piso: .2, suma: 23.6 }, .08),
    metodo_div: p("V", 7.3, { vce: 4, caida: 2.7, emisor: 6.7, suma: 12.7 }),
    completa_div: p("V", 6.7, { vce: 3.4, caida: 3.3, corriente: 1.5, sinUnion: 6, anterior: 7.8 }),
    ejercicio_div: propio(M.casos.ejercicio_div), ejercicio_divb: propio(M.casos.ejercicio_divb),
    decide1: propio(M.casos.decide1),
    recuerda1: p("V", 6, { sinUnion: 3.9, vce: 4, emisor: 2, base: 9.3 }, .06),
    c1: p("V", M.fija(12, 2, 390, 100).vc, { caida: 5.8, piso: .2 }, .08),
    c2: p("V", .2, { lineal: -2.5, anterior: 6.2, beta200: .4 }, .06),
    c3: p("V", M.divisor(M.casos.decide1).vc, { vce: 5.73, piso: .2, caida: 5.17 }, .08)
  };
  /* También se registran los pasos conceptuales, sin juez numérico. */
  for (const id of ["centro", "recta_carga", "sostiene", "decide2", "recuerda2", "simulador", "fin"]) M.preguntas[id] = { conceptual: true };
  const U = { V: { v: 1, mv: .001 }, mA: { ma: 1, a: 1000, ua: .001, "µa": .001, "μa": .001 } };
  M.leer = (txt, u = "V") => E.leer(txt, /$^/, U[u], M.limpio);
  M.tolError = (v) => Math.max(.0001, Math.min(.035, Math.abs(v) * .015));
  M.juzgar = (id, v) => {
    const q = M.preguntas[id]; if (v === null) return "ilegible";
    if (Math.abs(v - q.bien) <= q.tol + 1e-10) return "bien";
    let mejor = "otro", d = Infinity;
    for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } }
    return mejor;
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
