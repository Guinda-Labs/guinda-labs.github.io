/* Cuentas y jueces del filtro pasabanda, sin pantalla. Voltajes en V, tiempos en ms, frecuencias en Hz, R en kΩ, C en µF.
   Dos etapas activas inversoras en cascada: etapa 1 pasaaltas (f_1 = 1000 / (2π R1 C1)) y etapa 2 pasabajas (f_2 = 1000 / (2π R4 C2)). */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.corte = (R, C) => 1000 / (PI2 * R * C);
  /* Parte que sale de cada etapa y del conjunto (su producto). */
  M.alta = (f, f1) => (f ? 1 / Math.hypot(1, f1 / f) : 0);
  M.baja = (f, f2) => 1 / Math.hypot(1, f / f2);
  M.parte = (f, f1, f2) => M.alta(f, f1) * M.baja(f, f2);
  M.faseAlta = (f, f1) => (f ? Math.atan(f1 / f) : 0);
  M.faseBaja = (f, f2) => -Math.atan(f / f2);
  M.fase = (f, f1, f2) => M.faseAlta(f, f1) + M.faseBaja(f, f2);
  /* Frecuencia y altura de la cima del conjunto sin ganancia extra. */
  M.fcima = (f1, f2) => Math.sqrt(f1 * f2);
  M.cima = (f1, f2) => f2 / (f1 + f2);
  /* Suma de componentes [{ a, f }] en t (ms). Sin filtro: entrada; con { f1, g }: 1 etapa; con { f1, f2, g }: 2 etapas. */
  M.suma = (s, t, o) => s.reduce((v, q) => {
    if (!o) return v + (q.f ? q.a * Math.sin(PI2 * q.f * t / 1000) : q.a);
    if (!q.f) return v;
    const g = o.g ?? 1, p = o.f2 ? M.parte(q.f, o.f1, o.f2) : M.alta(q.f, o.f1), d = o.f2 ? M.fase(q.f, o.f1, o.f2) : M.faseAlta(q.f, o.f1);
    return v + g * q.a * p * Math.sin(PI2 * q.f * t / 1000 + d);
  }, 0);
  /* Integra paso a paso (RK4) las dos etapas activas en cascada:
     du1/dt = (v_entr − u1)/(R1·C1), v1 = −(R2/R1)·(v_entr − u1), dv_sal/dt = (−(R4/R3)·v1 − v_sal)/(R4·C2). */
  M.integra = (ent, c, ms, N, u0 = 0, s0 = 0) => {
    const h = ms / N, t1 = c.R1 * c.C1, t2 = c.R4 * c.C2, g1 = c.R2 / c.R1, g2 = c.R4 / c.R3;
    const d = (t, u, s) => { const e = ent(t), du = (e - u) / t1, v1 = -g1 * (e - u); return [du, (-g2 * v1 - s) / t2]; };
    const y = [[u0, -g1 * (ent(0) - u0), s0]]; let u = u0, s = s0;
    for (let k = 0; k < N; k++) {
      const t = k * h, a = d(t, u, s), b = d(t + h / 2, u + h * a[0] / 2, s + h * a[1] / 2);
      const q = d(t + h / 2, u + h * b[0] / 2, s + h * b[1] / 2), w = d(t + h, u + h * q[0], s + h * q[1]);
      u += h * (a[0] + 2 * b[0] + 2 * q[0] + w[0]) / 6; s += h * (a[1] + 2 * b[1] + 2 * q[1] + w[1]) / 6;
      y.push([u, -g1 * (ent(t + h) - u), s]);
    }
    return y;
  };

  /* Selección comercial con etapa 1 de ganancia −10 y etapa 2 de ganancia −2 (ganancia total +20). */
  M.pares = [[.22, .047], [.47, .033], [1, .015]];
  M.etapas = { R1: 10, R2: 100, R3: 10, R4: 20 };
  M.pide = { senal: 100, minimo: .8, mov: 2, amov: .5, asen: .1, ruido: 1000, aruido: .2, ganancia: 20, maximo: 1 };
  M.cortes = (par) => [M.corte(M.etapas.R1, par[0]), M.corte(M.etapas.R4, par[1])];
  M.movimiento = (f1, f2) => M.pide.ganancia * M.pide.amov * M.parte(M.pide.mov, f1, f2);
  M.senalV = (f1, f2) => M.pide.ganancia * M.pide.asen * M.parte(M.pide.senal, f1, f2);
  M.ruido = (f1, f2, a = M.pide.aruido) => M.pide.ganancia * a * M.parte(M.pide.ruido, f1, f2);
  M.cumple = (f1, f2) => ({ senal: M.parte(M.pide.senal, f1, f2) >= M.pide.minimo, mov: M.movimiento(f1, f2) <= M.pide.maximo, ruido: M.ruido(f1, f2) <= M.pide.maximo });

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, Hz: { hz: 1, khz: 1000 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  M.casos = {
    problema: { R1: 10, R2: 200, C1: .47, senal: .1, ruido: .2, g: 20, lim: 8 },
    ventana: { R1: 10, R2: 10, C1: .47, R3: 10, R4: 10, C2: .033, A: 5 },
    aisla: { R1: 10, R2: 10, C1: .47, R3: 10, R4: 10, C2: .033, A: 5 },
    segunda: { f1: 150, f2: 200, f: 200, A: 5, v1: 4 },
    producto: { f1: 150, f2: 200, f: 200, A: 5, v1: 4 },
    completa: { f1: 150, f2: 250, f0: 100, f: 200 },
    ejercicio: { A: 5, f1: 80, f2: 200, f: 100 },
    ejerciciob: { A: 4, f1: 150, f2: 200, f: 300 },
    cerca: { f1: 100, f2Ini: 500, f2Fin: 100 },
    juntos: { f1: 100, f2: 100, f: 100 },
    ganancia: { R1: 10, R2: 100, C1: .47, R3: 10, R4: 20, C2: .015 },
    decide: { R1: 10, R2: 100, C1: .47, R3: 10, R4: 20, C2: .033 },
    recuerda1: { A: 4, f1: 300, f2: 300, f: 300 },
    recuerda2: { R1: 10, R2: 100, C1: .47, R3: 10, R4: 20, C2: .033, lim: 8 },
    simulador: { R1: 10, R2: 100, C1: .47, R3: 10, R4: 20, C2: .033 },
    fin: { R1: 10, R2: 100, C1: .47, R3: 10, R4: 20, C2: .033 }
  };
  M.mezclaProblema = [{ a: 1, f: 0 }, { a: .1, f: 100 }, { a: .2, f: 1000 }];
  M.mezclaSim = [{ a: 1, f: 0 }, { a: .5, f: 2 }, { a: .1, f: 100 }, { a: .15, f: 1000 }];

  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4, v1 = (x) => Math.round(x * 10) / 10;
  const propio = (A, f, f1, f2) => {
    const r1 = f1 / f, r2 = f / f2, p1 = 1 / Math.hypot(1, r1), p2 = 1 / Math.hypot(1, r2), q1 = 1 / Math.hypot(1, 1 / r1), q2 = 1 / Math.hypot(1, 1 / r2);
    return p("V", v4(A * p1 * p2), {
      parte: v4(p1 * p2), solo1: v4(A * p1), solo2: v4(A * p2), resta: v4(A * (p1 + p2 - 1)),
      inv1: v4(A * q1 * p2), inv2: v4(A * p1 * q2), invAmbas: v4(A * q1 * q2),
      sinRaiz: v4(A / ((1 + r1 * r1) * (1 + r2 * r2))), sinCuadrado: v4(A / Math.sqrt((1 + r1) * (1 + r2))), sinAmbos: v4(A / ((1 + r1) * (1 + r2))),
      entra: A
    }, .04);
  };
  const [fa, fb] = M.cortes(M.pares[1]), ps = M.parte(100, fa, fb), pr = M.parte(1000, fa, fb), p2c = M.baja(200, 250);
  M.preguntas = {
    problema: p("V", 4, { entra: .2, sumo: 20.2, senal: 2, util: 1.9, tope: 8, dividio: .01 }, .05),
    segunda: p("V", v4(4 * Math.SQRT1_2), { entrada: v4(5 * Math.SQRT1_2), v1: 4, parte: v4(.8 * Math.SQRT1_2), parte2: v4(Math.SQRT1_2), mitad: 2, resta: v4(5 * (.8 + Math.SQRT1_2 - 1)), promedio: v4(((.8 + Math.SQRT1_2) / 2) * 5) }, .035),
    completa: p("", v4(.8 * p2c), { solo2: v4(p2c), solo1: .8, resta: v4(.8 + p2c - 1), promedio: v4((.8 + p2c) / 2), invirtio: v4(.8 / Math.hypot(1, 1.25)), sinRaiz: v4(.8 / 1.64), sinCuadrado: v4(.8 / Math.sqrt(1.8)), sinAmbos: v4(.8 / 1.8), sinUno: 1, suma: v4(.8 + p2c), ejemplo: v4(M.parte(100, 150, 250)) }, .008),
    ejercicio: propio(5, 100, 80, 200),
    ejerciciob: propio(4, 300, 150, 200),
    juntos: p("", .5, { una: v4(Math.SQRT1_2), todo: 1, suma: v4(Math.SQRT2), resta: v4(2 * Math.SQRT1_2 - 1), mitad: v4(Math.SQRT1_2 / 2), pierde: v4(1 - Math.SQRT1_2) }, .012),
    ganancia: p("Hz", v1(M.corte(20, .015)), { conR3: v1(M.corte(10, .015)), suma: v1(M.corte(30, .015)), paralelo: v1(M.corte(20 / 3, .015)), sin: 3333.3, khz: .5305, inverso: 1.885, etapa1: v1(M.corte(10, .47)) }, 4),
    ruido1: p("V", v4(20 * .2 * pr), { parte: v4(pr), sinVolts: v4(20 * pr), sinGanancia: v4(.2 * pr), soloG1: v4(2 * pr), soloG2: v4(.4 * pr), todo: 4, razon: v4(1000 / fb), senal: v4(20 * .1 * ps) }, .025),
    recuerda1: p("V", 2, { una: v4(4 * Math.SQRT1_2), entra: 4, parte: .5, parte1: v4(Math.SQRT1_2), resta: v4(4 * (2 * Math.SQRT1_2 - 1)) }, .04),
    c1: p("V", 3, { una: v4(6 * Math.SQRT1_2), entra: 6, parte: .5, resta: v4(6 * (2 * Math.SQRT1_2 - 1)) }, .05),
    c2: p("V", v4(20 * .1 * ps), { sinGanancia: v4(.1 * ps), soloG2: v4(.2 * ps), parte: v4(ps), sinVolts: v4(20 * ps), todo: 2, entra: .1 }, .035),
    c3: p("V", v4(20 * .15 * pr), { sinGanancia: v4(.15 * pr), soloG1: v4(1.5 * pr), soloG2: v4(.3 * pr), parte: v4(pr), todo: 3, tabla: v4(20 * .2 * pr) }, .025)
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .02);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
