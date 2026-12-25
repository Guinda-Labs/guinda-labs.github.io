/* Cuentas y jueces de la lección 2, sin pantalla. Voltajes en V, resistencias en Ω, corrientes en A.
   Lo que escribe la persona se lee en la unidad que muestra el campo: V, kΩ, µA o ninguna (ganancia). */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  M.A = 100000; M.LIM = 8; M.FUENTE = 9; M.IMAX = .02;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  /* La señal conectada directo a una carga. Sin carga (rc = null) no pasa corriente y llega todo. */
  M.vLlega = (vf, rf, rc = null) => (rc === null ? vf : vf * rc / (rf + rc));
  M.corriente = (vf, rf, rc = null) => (rc === null ? 0 : vf / (rf + rc));
  /* Seguidor: v = A(v₊ − v), dentro de ±8 V y de lo que 20 mA alcanzan a dar sobre la carga. */
  M.seguidor = (vin, rc = null) => { const v = lim(M.A * vin / (1 + M.A), -M.LIM, M.LIM); return rc !== null && Math.abs(v) / rc > M.IMAX ? Math.sign(v) * M.IMAX * rc : v; };
  M.conSeguidor = (vf, rc) => { const sal = M.seguidor(vf, rc); return { mas: vf, sal, iSenal: 0, iCarga: rc === null ? 0 : sal / rc }; };
  /* Dinámica de dibujo: un polo, igual que en la lección 1. Un amplificador real tarda microsegundos. */
  M.TAU = M.A * .28; M.paso = (v, vin, dt) => lim(v + (M.A * (vin - v) - v) / M.TAU * dt, -M.LIM, M.LIM);
  M.quieto = (v, vin) => Math.abs(M.A * (vin - v) - v) / M.TAU < .004;
  /* R_c se mueve en escala logarítmica y cae en valores redondos: de uno en uno hasta 30 kΩ y de cinco en cinco después. */
  M.RC = [1, 300]; M.redondea = (k) => lim(k <= 30 ? Math.round(k) : Math.round(k / 5) * 5, ...M.RC);
  M.aEscala = (k) => Math.log(k / M.RC[0]) / Math.log(M.RC[1] / M.RC[0]); M.deEscala = (u) => M.redondea(M.RC[0] * Math.pow(M.RC[1] / M.RC[0], lim(u, 0, 1)));
  M.vecino = (k, s) => { const paso = k + s * (k < 30 || (k === 30 && s < 0) ? 1 : 5); return lim(paso, ...M.RC); };

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, "kΩ": { "kω": 1, k: 1, kohm: 1, kohms: 1, "ω": 1e-3, ohm: 1e-3, ohms: 1e-3 }, "µA": { "µa": 1, "μa": 1, ua: 1, ma: 1e3, a: 1e6 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  const K = 1000, c = (vf, rf, rc) => ({ vf, rf: rf * K, rc: rc * K });
  M.casos = { base: c(.5, 30, 10), completa: c(.5, 30, 20), elige: { ...c(.5, 30, 270), meta: .45 }, eligeb: { ...c(.5, 30, 120), meta: .4 },
    limite: c(.5, 30, .01), limiteb: c(.5, 30, .005), ejercicio1: c(.6, 50, 10), ejercicio1b: c(.9, 20, 10), ejercicio2: c(.6, 20, 10), ejercicio2b: c(1, 30, 20) };
  /* Altura del eje de voltaje: cada paso y cada variante declara la suya. */
  M.RANGO = { repaso: 1.2, predice: .6, conecta: .6, dentro: .6, porque: .6, metodo: .6, completa: .6, tendencia: .6, elige: .6, eligeb: .6, intermedio: .6, seguidor: .6, uno: 2.4, limite: .6, limiteb: .6, ejercicio1: 1.2, ejercicio1b: 1.2, ejercicio2: 1.2, ejercicio2b: 1.2, recuerda: .6, simulador: .6, fin: .6 };
  /* Respuesta y errores típicos con nombre. */
  const p = (u, bien, casos, tol = .0051) => ({ u, bien, casos, tol });
  M.preguntas = {
    repaso: p("V", .3, { arriba: .9, mitad: .6, tercio: .4, todo: 1.2 }),
    conecta: p("V", .125, { antes: .5, bajo: .375, escala: .25 }),
    dentro: p("V", .375, { llega: .125, total: .5, cero: 0 }),
    corriente: p("µA", 10, { soloRf: .5 / 30 * 1000, soloRc: 25, mili: .01 }, .11),
    llega: p("V", .2, { enRf: .3, entreRf: .5 * 20 / 30, antes: .125 }),
    elige: p("kΩ", 270, { megas: .27, razon: 9, sinSumar: 27, invertido: 10 / 3, total: 300 }, 1.01), eligeb: p("kΩ", 120, { megas: .12, razon: 4, sinSumar: 24, invertido: 7.5, total: 150 }, 1.01),
    intermedio: p("V", .5, { cuatro: 2, directo: .125, cero: 0 }),
    uno: p("", 1, { cero: 0, cuatro: 4, dos: 2 }, 1e-9),
    limite: p("V", .2, { ideal: .5, corriente: 50 }), limiteb: p("V", .1, { ideal: .5, corriente: 100 }),
    ejercicio1: p("V", .1, { enRf: .5, todo: .6, sinSumar: .12 }), ejercicio1b: p("V", .3, { enRf: .6, todo: .9, sinSumar: .45 }),
    ejercicio2: p("V", .2, { copia: .6, enRf: .4, cuatro: .8 }), ejercicio2b: p("V", .4, { copia: 1, enRf: .6, cuatro: 1.6 }),
    c1: p("V", .125, { directo: .5 }), c2: p("V", .5, { divisor: .125, cuatro: 2 }), c3: p("V", 8, { ideal: 8.5 }, .051)
  };
  /* Un error se reconoce aunque venga redondeado: 16.7 por 16.667, 3.3 por 3.333. */
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .012);
  M.juzgar = (id, v) => E.juzgar(M.preguntas, id, v, M.tolError(v));
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
