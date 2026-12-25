/* Cuentas y jueces de la lección 4, sin pantalla. Voltajes en V, resistencias en kΩ, corrientes en mA (V ÷ kΩ).
   v1 entra por r1 a la entrada −; v2 entra por r3 a la entrada + y r4 va a tierra. f1 y f2: resistencia dentro de cada electrodo. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  M.A = 100000; M.LIM = 8; M.FUENTE = 9;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  const brazos = (c) => [c.r1 + (c.f1 || 0), c.r3 + (c.f2 || 0)]; M.brazos = brazos;
  /* Entrada +: el divisor de v2. Sin divisor (c.directo), v2 llega completa. */
  M.mas = (c) => (c.directo ? c.v2 : c.v2 * c.r4 / (brazos(c)[1] + c.r4));
  /* Entrada −: donde la recta de v1 a la salida cruza el lugar de la unión. Vale con la salida en cualquier voltaje. */
  M.menos = (c, vs) => { const a = brazos(c)[0]; return (c.v1 * c.r2 + vs * a) / (a + c.r2); };
  /* Reposo: v_sal = A·(+ − −), dentro del límite. */
  M.salida = (c) => { const a = brazos(c)[0], b = a / (a + c.r2); return lim(M.A * (M.mas(c) - c.v1 * (1 - b)) / (1 + M.A * b), -M.LIM, M.LIM); };
  M.ideal = (c) => { const a = brazos(c)[0], p = M.mas(c); return limpio(p + (p - c.v1) * c.r2 / a); };
  /* Superposición: lo que aporta cada señal con la otra en 0 V. */
  M.aportes = (c) => [M.ideal({ ...c, v2: 0 }), M.ideal({ ...c, v1: 0 })];
  /* Cuánto se multiplica lo común y cuánto la diferencia. */
  M.comun = (c) => M.ideal({ ...c, v1: 1, v2: 1 }); M.diferencia = (c) => M.ideal({ ...c, v1: -.5, v2: .5 });
  /* El zumbido de la red en México: 60 Hz. */
  M.HZ = 60; M.TA = 1000 / 240; M.TB = 3000 / 240; M.zumbido = (t, pico = 1) => pico * Math.sin(2 * Math.PI * M.HZ * t / 1000);

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, "kΩ": { "kω": 1, k: 1, kohm: 1, kohms: 1, "ω": 1e-3, ohm: 1e-3, ohms: 1e-3 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  const c = (v1, v2, r1 = 10, r2 = 40, o = {}) => ({ v1, v2, r1, r2, r3: r1, r4: r2, f1: 0, f2: 0, ...o });
  M.casos = {
    base: c(1, 1.5), repaso: c(.4, 0, 10, 30), repaso2: c(0, 2, 10, 30), uno: c(0, 1.5, 10, 30), metodo: c(.5, 1), tijeras: c(1, 1), divisor: c(1.5, 1.5, 10, 40, { directo: true }), completa: c(.6, 1.5, 10, 20),
    elige: { ...c(.8, 1.2, 10, 50), meta: 2 }, eligeb: { ...c(-.75, -.25, 10, 60), meta: 3 }, ejercicio: c(2.3, 2, 20, 60), ejerciciob: c(-1.2, -1.6, 20, 50),
    desajuste: c(1, 1, 10, 44, { r4: 40 }), cuela: c(1.5, 1.5, 10, 44, { r4: 40 }), cuelab: c(2, 2, 10, 36, { r4: 40 }),
    carga: c(1.2, 1.7, 10, 40, { f1: 10, f2: 10 }), cargab: c(1.1, 1.5, 10, 50, { f1: 15, f2: 15 }), pide: c(1, 1, 10, 40, { f1: 10, f2: 30 }), recuerda: c(2, 2.3, 20, 60), recuerda2: c(3, 3.3, 20, 60) };
  const s = (v) => [-v, v];
  M.RANGO = { repaso: s(2.5), zumbido: s(2), uno: s(7), juntas: s(3), sola: s(3.5), metodo: [-3, 5], tijeras: s(2.5), divisor: s(2.5), completa: s(2), elige: s(2.5), eligeb: s(3.5), ejercicio: s(2.5), ejerciciob: s(2.5), desajuste: s(1.25), cuela: s(2), cuelab: s(2.5), carga: s(2.5), cargab: s(2.5), pide: s(1.25), recuerda: s(4), paraque: s(2.5), simulador: s(2.5), fin: s(2.5) };
  const p = (u, bien, casos, tol = .0051) => ({ u, bien, casos, tol });
  M.preguntas = {
    repaso: p("V", -1.2, { signo: 1.2, uno: 1.6, unoNeg: -1.6, reves: -.4 / 3 }),
    divide: p("V", 1.5, { otra: .5, razon: 2 / 3, mult: 6, entera: 2 }),
    zumbido: p("V", .5, { signo: -.5, suma: -1.5, tamano: 1.5 }),
    uno: p("V", -2, { signo: 2, igual: 6, entrada: -.5 }),
    tijeras: p("V", 0, { union: .8, entrada: 1, soloV2: 4, soloV1: -4 }),
    divisor: p("V", 1.5, { cero: 0, soloV2: 7.5, soloV1: -6 }),
    mas: p("V", 1, { otra: .5, razon: 3, entera: 1.5, tierra: 0 }),
    completa: p("V", 1.8, { soloV2: 3, suma: 4.2, signo: -1.8, sinDivisor: 3.3, separa: .9 }),
    elige: p("kΩ", 50, { menosUno: 40, masUno: 60, razon: 5, soloV2: 2 / 1.2 * 10, suma: 10, reves: 2 }, 1.01), eligeb: p("kΩ", 60, { menosUno: 50, masUno: 70, razon: 6, soloV2: 120, suma: 30, reves: 10 / 6 }, 1.01),
    ejercicio: p("V", -.9, { signo: .9, uno: -1.2, soloV2: 6, suma: 12.9, separa: -.3, reves: -.1 }), ejerciciob: p("V", -1, { signo: 1, uno: -1.4, soloV2: -4, suma: -7, separa: -.4, reves: -.16 }),
    cuela: p("V", -.12, { ideal: 0, signo: .12, union: 1.2, enR2: 1.32, enR2neg: -1.32 }), cuelab: p("V", .16, { ideal: 0, signo: -.16, union: 1.6, enR2: 1.44, enR2neg: -1.44 }),
    carga: p("V", 1, { sinRf: 2, signo: -1, separa: .5 }), cargab: p("V", .8, { sinRf: 2, signo: -.8, separa: .4, soloRf: 4 / 3 }),
    recuerda: p("V", .9, { signo: -.9, uno: 1.2, soloV2: 6.9, suma: 12.9, separa: .3 }),
    suben: p("V", .9, { triple: 3.9, sube1: 1.9, cero: 0, uno: 1.2, signo: -.9 }),
    c1: p("V", 2, { soloV2: 6, signo: -2 }), c2: p("V", -.08, { ideal: 0, signo: .08 }), c3: p("V", 8, { ideal: 10, signo: -8, fuente: 9 }, .051)
  };
  /* Un error se reconoce aunque venga redondeado: 1.7 por 1.667. */
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .025);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
