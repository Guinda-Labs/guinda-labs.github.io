/* Matemática, medidas y jueces de la lección 4, sin pantalla. Todo número que la lección afirma sale de aquí o se prueba contra esto. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  const limpio = (v) => Math.round(v * 1e8) / 1e8 + 0; M.limpio = limpio;
  /* f: altura. d: derivada, o null donde no hay. centro: punto que mira la lupa. izq, der: pendiente a cada lado del centro.
     rompe: instante donde cambia la fórmula. hueco: altura a la que termina el lado izquierdo en un salto. inv: t en función de s. */
  M.curvas = {
    carro: { f: (t) => 6 * t - t * t, d: (t) => 6 - 2 * t, fin: 6, centro: [2, 8], izq: 2, der: 2 },
    esquina: { f: (t) => (t <= 3 ? 3 * t : 18 - 3 * t), d: (t) => (t < 3 ? 3 : t > 3 ? -3 : null), fin: 6, centro: [3, 9], izq: 3, der: -3, rompe: 3 },
    salto: { f: (t) => (t < 3 ? t + 1 : t + 4), d: (t) => (t === 3 ? null : 1), fin: 6, centro: [3, 7], izq: 1, der: 1, rompe: 3, hueco: 4 },
    vertical: { f: (t) => 5 + 3 * Math.cbrt(t - 3), d: (t) => (t === 3 ? null : 1 / Math.cbrt(t - 3) ** 2), fin: 6, centro: [3, 5], inv: (s) => 3 + ((s - 5) / 3) ** 3 },
    real: { f: (t) => 9.3 - 3 * Math.sqrt((t - 3) ** 2 + .01), d: (t) => (-3 * (t - 3)) / Math.sqrt((t - 3) ** 2 + .01), fin: 6, centro: [3, 9], izq: 0, der: 0 },
    tope: { f: (t) => 5 * t - t * t, d: (t) => 5 - 2 * t, fin: 5, centro: [2.5, 6.25], limite: 6.2 },
    completa: { f: (t) => 2 + 3 * t - t * t, d: (t) => 3 - 2 * t, fin: (3 + Math.sqrt(17)) / 2, centro: [1.5, 4.25], limite: 4.5 },
    c1b: { f: (t) => (t < 2 ? t * t / 2 : t), d: (t) => (t < 2 ? t : t > 2 ? 1 : null), fin: 6, centro: [2, 2], izq: 2, der: 1, rompe: 2 },
    c1a: { f: (t) => (t < 2 ? t * t / 2 : 2 * t - 2), d: (t) => (t < 2 ? t : 2), fin: 6, centro: [2, 2], izq: 2, der: 2, rompe: 2 },
    c2a: { f: (x) => 3 + 5 * x - x * x, d: (x) => 5 - 2 * x, fin: (5 + Math.sqrt(37)) / 2, centro: [2.5, 9.25], limite: 9.2 },
    c2b: { f: (x) => 6 + 3 * x - x * x, d: (x) => 3 - 2 * x, fin: (3 + Math.sqrt(33)) / 2, centro: [1.5, 8.25], limite: 8.5 }
  };
  M.cociente = (id, t, h) => (Math.abs(h) < 1e-9 ? null : limpio((M.curvas[id].f(t + h) - M.curvas[id].f(t)) / h));
  /* Hasta dónde llega la lupa en cada paso. */
  M.meta = { suave: 100, esquina: 100, vertical: 100, real: 1000, maximo: 10 };
  /* Cámara: el pedazo del plano que se ve con un aumento z. El punto que se mira pasa al centro y nunca sale de cuadro. */
  M.vista = (z, [t, s]) => { const w = Math.min(1, Math.max(0, Math.log(z) / Math.log(3))), fx = t / 6 + (.5 - t / 6) * w, fy = s / 10 + (.5 - s / 10) * w; return { t0: t - (fx * 6) / z, s0: s - (fy * 10) / z, an: 6 / z, al: 10 / z }; };
  M.cuadro = (z) => [[2, 1], [4.5, .5], [20, .1], [45, .05], [200, .01], [450, .005]].find((q) => z < q[0])?.[1] ?? .001;
  /* La recta que se gira. */
  M.GIRO = { min: -4, max: 4, paso: .5 };
  M.ajusta = (m) => Math.min(4, Math.max(-4, Math.round(m * 2) / 2)) + 0;
  /* Texto de un número: hasta cuatro decimales y signo menos tipográfico. */
  M.num = (v) => { const r = Math.round(v * 1e4) / 1e4; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.leer = (txt) => E.leer(txt, /\s*(cm\s*\/\s*s|cm|m|s)\s*$/);
  const p = (bien, casos, tol = .0049) => ({ bien, casos, tol });
  M.preguntas = {
    repaso: p(-2, { altura: 8, llega: 6, signo: 2 }),
    suave: p(2, { plana: 0, signo: -2 }),
    lados1: p(3, { plana: 0, signo: -3 }), lados2: p(-3, { plana: 0, izquierda: 3 }),
    retraso: p(.2, { velocidad: 2, altura: 8.2, otra: .4, divide: 20, curva: .19 }),
    completa1: p(1.5, { dividir: 3, signo: -1.5, reves: 2 / 3, inicio: 0 }), completa2: p(4.25, { cuadrado: 6.5, dos: 2.25, instante: 1.5, medida: 4 }),
    c1b1: p(2, { plana: 0, signo: -2 }), c1b2: p(1, { plana: 0, izquierda: 2 }),
    c1a1: p(2, { plana: 0, signo: -2 }), c1a2: p(2, { plana: 0, signo: -2 }),
    c2a1: p(9.25, { donde: 2.5, medida: 9, cuadrado: 15.5, inicio: 6.25 }), c2b1: p(8.25, { donde: 1.5, medida: 8, cuadrado: 10.5, inicio: 2.25 }),
    curso1: p(5, { dividir: .05, altura: 3.05, reves: .2, todo: 305 }, .0501), curso2: p(8, { cero: 0, uno: 7, decimo: 7.9 }), curso3: p(-3, { altura: 7, signo: 3, llega: 4 })
  };
  M.juzgar = (id, v) => E.juzgar(M.preguntas, id, v, .0049);
  /* Opción correcta cuando depende de la variante. */
  M.decide = { c1b: "no", c1a: "si", c2a: "toca", c2b: "libre" };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
