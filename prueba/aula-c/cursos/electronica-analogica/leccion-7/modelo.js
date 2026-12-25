/* Cuentas y jueces del filtro pasabajas, sin pantalla. Voltajes en V, tiempos en ms, frecuencias en Hz, R en kΩ, C en µF, corriente en mA.
   kΩ · µF = ms, y mA = µF · V/ms. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.corriente = (a, b, R) => (a - b) / R;
  M.corte = (R, C) => 1000 / (PI2 * R * C);
  M.razon = (f, fc) => f / fc;
  M.parte = (f, fc) => 1 / Math.hypot(1, f / fc);
  M.atraso = (f, fc) => Math.atan(f / fc);
  M.lleno = (v, t, rc) => v * (1 - Math.exp(-t / rc));
  M.paralelo = (a, b) => a * b / (a + b);
  /* Suma de senoidales [{ a, f }] ya filtrada, en el instante t (ms). Con fc infinito es la entrada. */
  M.suma = (s, t, fc = Infinity) => s.reduce((v, q) => v + q.a * M.parte(q.f, fc) * Math.sin(PI2 * q.f * t / 1000 - M.atraso(q.f, fc)), 0);
  /* Integra C dv/dt = (v_entr − v)/R − v/Rc paso a paso. Sirve para comprobar las fórmulas. */
  M.integra = (ent, R, C, ms, N, Rc = Infinity) => { const h = ms / N, d = (t, v) => ((ent(t) - v) / R - v / Rc) / C, y = [0]; let v = 0; for (let k = 0; k < N; k++) { const t = k * h, a = d(t, v), b = d(t + h / 2, v + h * a / 2), c = d(t + h / 2, v + h * b / 2), e = d(t + h, v + h * c); v += h * (a + 2 * b + 2 * c + e) / 6; y.push(v); } return y; };
  M.capacitores = [.068, .047, .033];
  M.pide = { senal: 100, minimo: .8, ruido: 1000, maximo: .2, cerca: 500 };
  M.cumple = (fc, ruido = M.pide.ruido) => ({ senal: M.parte(M.pide.senal, fc) >= M.pide.minimo, ruido: M.parte(ruido, fc) <= M.pide.maximo });

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { mA: { ma: 1, "µa": 1e-3, "μa": 1e-3, ua: 1e-3, a: 1000 }, V: { v: 1, mv: 1e-3 }, Hz: { hz: 1, khz: 1000 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  M.casos = {
    llena: { rc: 1 }, rapido: { A: 5, T: 20, fc: 1000 / PI2 }, flechas: { A: 5, razon: 4 / 3 }, corte: { A: 5, fc: 1000 / PI2 },
    completa: { R: 20, C: .1 }, factor: { A: 5, fc: 200, f: 150, f2: 400 }, ejercicio: { A: 4, fc: 100, f: 300 }, ejerciciob: { A: 5, fc: 250, f: 100 },
    carga: { A: 5, R: 10, C: .1, Rc: 10 }, activo: { R1: 10, R2: 20, C: .05 }, activo2: { R1: 10, R2: 40, C: .01 }, decide: { R1: 10, R2: 20, C: .047 } };
  M.mezcla = [{ a: 4, f: 50 }, { a: 1, f: 1000 }];
  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4, v1 = (x) => Math.round(x * 10) / 10;
  const propio = (A, r) => p("V", v4(A / Math.hypot(1, r)), { factor: v4(1 / Math.hypot(1, r)), sinUno: v4(A / r), sinRaiz: v4(A / (1 + r * r)), sinCuadrado: v4(A / Math.sqrt(1 + r)), suma: v4(A / (1 + r)), reves: v4(A / Math.hypot(1, 1 / r)), pierde: v4(A - A / Math.hypot(1, r)), entra: A, divide: v4(A * Math.hypot(1, r)) }, .03);
  const ruido = (c, otros) => { const r = 1000 / M.corte(20, c), x = M.parte(1000, M.corte(20, c)); return p("", v4(x), { sinRaiz: v4(x * x), suma: v4(1 / (1 + r)), sinCuadrado: v4(1 / Math.sqrt(1 + r)), razon: v4(r), diagonal: v4(1 / x), reves: v4(1 / Math.hypot(1, 1 / r)), doble: v4(2 * x), ...otros }, .0075); };
  M.preguntas = {
    repaso: p("mA", .3, { entrada: .5, salida: .2, suma: .7, producto: 30, reves: v4(10 / 3), micro: 300, separacion: 3 }, .0051),
    corte: p("", .7071, { mitad: .5, volts: 3.54, reves: 1.41, falta: .29, volts2: 1.46 }, .0085),
    completa: p("Hz", v1(M.corte(20, .1)), { khz: .0796, sin: 500, inverso: 12.57, antes: 159.2, arriba: 3141.6 }, .6),
    factor: p("", .4472, { sinUno: .5, sinRaiz: .2, suma: .3333, sinCuadrado: .5774, diagonal: 2.236, antes: .8, reves: .8944 }, .0055),
    ejercicio: propio(4, 3), ejerciciob: propio(5, .4),
    carga: p("V", 2.5, { toda: 5, corriente: .25, parte: .5, corte: 3.54, cortado: 1.77, doble: 10 }, .051),
    activo: p("Hz", v1(M.corte(40, .01)), { conR1: v1(M.corte(10, .01)), suma: v1(M.corte(50, .01)), paralelo: v1(M.corte(8, .01)), sin: 2500, khz: .3979, inverso: 2.513 }, 3),
    ruido1: ruido(.047, { grande: .1162 }), ruido2: ruido(.033, { medio: .1669, grande: .1162 }),
    recuerda: p("V", 1.4142, { toda: 2, mitad: 1, factor: .71, divide: 2.83, pierde: .59 }, .021),
    c1: p("V", 3.5355, { toda: 5, mitad: 2.5, factor: .71 }, .04), c2: p("V", 2.5, { toda: 5, corte: 1.77, parte: .5, sinCarga: 3.54 }, .03), c3: p("V", v4(2 * M.parte(1000, M.corte(20, .047))), { sinGanancia: .167, todo: 2, entra: 1, senal: 1.72 }, .0142)
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .02);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
