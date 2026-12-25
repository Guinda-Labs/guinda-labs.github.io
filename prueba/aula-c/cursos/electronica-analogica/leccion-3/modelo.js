/* Cuentas, dinámica y jueces de la lección 3, sin pantalla. Voltajes en V, resistencias en kΩ, corrientes en mA (V ÷ kΩ).
   La salida no sigue un guion: se mueve porque la unión v_m difiere de la entrada +, que está en 0 V. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  M.A = 100000; M.LIM = 8; M.FUENTE = 9;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.corriente = (v, r) => v / r;
  /* La unión: donde la recta entre la entrada y la salida cruza el lugar de v_m. Vale con la salida en cualquier voltaje. */
  M.vm = (vs, es, r1, r2) => { const e = [].concat(es); return (e.reduce((s, v) => s + v / r1, 0) + vs / r2) / (e.length / r1 + 1 / r2); };
  M.ideal = (es, r1, r2) => limpio(-r2 * [].concat(es).reduce((s, v) => s + v / r1, 0));
  /* Reposo: v_sal = −A·v_m, dentro del límite. Con una entrada es el inversor; con varias, el sumador. */
  M.salida = (es, r1, r2) => { const e = [].concat(es), i = e.reduce((s, v) => s + v / r1, 0); return lim(-M.A * i / (e.length / r1 + 1 / r2 + M.A / r2), -M.LIM, M.LIM); };
  M.noInversor = (e, r1, r2) => limpio(e * (1 + r2 / r1));
  /* Dinámica de dibujo: un polo con rapidez máxima, como en la lección 1. Un amplificador real tarda microsegundos. */
  M.TAU = M.A * .09; M.RAPIDEZ = 2.4;
  /* Paso 5: la salida arranca aquí, con la unión en −0.08 V, para que tenga que subir. */
  M.SUELTA = -2.4;
  M.tasa = (vs, es, r1, r2) => lim((-M.A * M.vm(vs, es, r1, r2) - vs) / M.TAU, -M.RAPIDEZ, M.RAPIDEZ);
  M.paso = (vs, es, r1, r2, dt) => lim(vs + M.tasa(vs, es, r1, r2) * dt, -M.LIM, M.LIM);
  M.quieto = (vs, es, r1, r2) => Math.abs(M.tasa(vs, es, r1, r2)) < .006;

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, "kΩ": { "kω": 1, k: 1, kohm: 1, kohms: 1, "ω": 1e-3, ohm: 1e-3, ohms: 1e-3 }, "µA": { "µa": 1, "μa": 1, ua: 1, ma: 1e3, a: 1e6 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  /* rf: resistencia dentro de la señal; se suma al brazo de la entrada. */
  const c = (e, r1, r2, rf = 0) => ({ e, r1, r2, rf });
  M.casos = { base: c(.5, 10, 40), recta: c(.5, 10, 30), necesidad: c(.5, 10, 30), balancin: c(.5, 10, 20), completa: c(.3, 10, 50), elige: { ...c(.5, 10, 60), meta: -3 }, eligeb: { ...c(.4, 10, 75), meta: -3 },
    limite: c(3, 10, 40), limiteb: c(-2.5, 10, 40), suma: { ...c(.5, 10, 20), e2: .2 }, aparte: { ...c(.5, 10, 20), e2: .2 }, ejercicio1: c(-.6, 20, 50), ejercicio1b: c(-.4, 20, 60), ejercicio2: c(.5, 10, 40, 30), ejercicio2b: c(.6, 10, 50, 20), recuerda: c(.5, 20, 60) };
  /* Eje de voltaje: simétrico, para que el lado de la salida no se adivine. Cada paso y cada variante declara el suyo. */
  const s = (v) => [-v, v];
  M.RANGO = { repaso: [0, .6], recta: s(2.5), necesidad: s(2.5), jala: s(2.5), conecta: s(3.5), balancin: s(2.5), union: s(2.5), metodo: s(2.5), completa: s(2), elige: s(3.5), eligeb: s(3.5), limite: s(12.5), limiteb: s(12.5), suma: s(1.6), aparte: s(2.5),
    ejercicio1: s(2), ejercicio1b: s(2), ejercicio2: s(2.5), ejercicio2b: s(3.5), recuerda: s(2.5), simulador: s(2.5), fin: s(2.5) };
  const p = (u, bien, casos, tol = .0051) => ({ u, bien, casos, tol });
  M.preguntas = {
    repaso: p("V", .5, { directo: .125, cuatro: 2, cero: 0 }),
    carga: p("µA", 50, { mili: .05, directo: 12.5, conRf: 16.667, volts: 5 }, .11),
    recta: p("V", 2, { soloR2: 1.5, union: .5, parejo: 1 }),
    jala: p("V", -2, { signo: 2, union: 0, entrada: .5 }, .051),
    corr: p("µA", 30, { conR2: 6, total: 5, mili: .03 }, .11),
    completa: p("V", -1.5, { signo: 1.5, uno: 1.8, unoNeg: -1.8, enR1: -.3 }),
    elige: p("kΩ", 60, { menosUno: 50, masUno: 70, razon: 6, reves: 10 / 6, signo: -60 }, 1.01), eligeb: p("kΩ", 75, { menosUno: 65, masUno: 85, razon: 7.5, reves: 10 / 7.5, signo: -75 }, 1.01),
    limite: p("V", -8, { ideal: -12, signo: 8, fuente: -9, uno: 15 }), limiteb: p("V", 8, { ideal: 10, signo: -8, fuente: 9, uno: -12.5 }),
    corrSuma: p("µA", 70, { solo1: 50, solo2: 20, resta: 30, mili: .07 }, .11),
    suma: p("V", -1.4, { signo: 1.4, solo1: -1, entradas: -.7 }),
    ejercicio1: p("V", 1.5, { signo: -1.5, uno: -2.1, reves: .24 }), ejercicio1b: p("V", 1.2, { signo: -1.2, uno: -1.6, reves: .4 / 3 }),
    ejercicio2: p("V", -.5, { seguidor: -2, signo: .5, soloRf: -2 / 3 }), ejercicio2b: p("V", -1, { seguidor: -3, signo: 1, soloRf: -1.5 }),
    recuerda: p("", -3, { signo: 3, uno: 4, unoNeg: -4, reves: -1 / 3 }, 1e-9),
    c1: p("V", -2, { signo: 2, uno: 2.5 }), c2: p("V", -1.4, { signo: 1.4, solo1: -1 }), c3: p("V", -8, { ideal: -10, signo: 8 }, .051)
  };
  /* Un error se reconoce aunque venga redondeado: 1.7 por 1.667. */
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .025);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
