/* Cuentas y jueces de la lección 6, sin pantalla. Voltajes en V (mV en la señal chica), tiempos en µs, frecuencias en kHz, rapidez en V/µs.
   Dos límites por separado: la salida sube cuando mucho S (rapidez de cambio) y ganancia · ancho de banda = K (GBW). */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  M.S = .5; M.K = 1000; M.LIM = 8; M.VOS = .001;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.periodo = (f) => 1000 / f;
  M.pide = (A, T) => PI2 * A / T;
  M.inclina = (A, T, t) => M.pide(A, T) * Math.cos(PI2 * t / T);
  /* Salida que persigue a A·sen con rapidez máxima S: un periodo en régimen, N puntos por fase. */
  M.sigue = (A, T, S = M.S, N = 800) => { const paso = S * T / N, y = new Array(N + 1); let v = 0; for (let j = 0; j <= 40 * N; j++) { if (j) v += lim(A * Math.sin(PI2 * j / N) - v, -paso, paso); if (j >= 39 * N) y[j - 39 * N] = v; } return y; };
  M.fase = (y, u) => { const N = y.length - 1, q = (u - Math.floor(u)) * N, k = Math.min(N - 1, Math.floor(q)); return y[k] + (y[k + 1] - y[k]) * (q - k); };
  M.sigueBien = (A, T, S = M.S) => M.pide(A, T) <= S;
  M.ancho = (G, K = M.K) => K / G;
  /* Un polo: qué parte de lo pedido sale a la frecuencia f, y su atraso en radianes. */
  M.parte = (f, G, K = M.K) => 1 / Math.hypot(1, f * G / K); M.atraso = (f, G, K = M.K) => Math.atan(f * G / K);
  M.amps = { A: { gbw: 1, rap: .3 }, B: { gbw: .4, rap: 1 } };
  /* Sirve si la rapidez alcanza y sale al menos 0.71 (1/√2) de lo pedido; equivale a GBW ≥ ganancia · frecuencia. */
  M.salen = (a, s) => s.A * M.parte(s.f, s.G, a.gbw * 1000);
  M.sirve = (a, s) => a.rap >= M.pide(s.A, M.periodo(s.f)) && M.salen(a, s) >= s.A * (Math.SQRT1_2 - 1e-9);
  M.senales = { musculo: { f: .5, G: 1000, A: 1 }, rapida: { f: 25, G: 14, A: 3 } };

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, mV: { mv: 1, v: 1000 }, kHz: { khz: 1, hz: 1e-3, mhz: 1000 }, MHz: { mhz: 1, khz: 1e-3, hz: 1e-6 }, "": { veces: 1, x: 1 } };
  M.leer = (txt, unidad = "V") => E.leer(txt, unidad === "V/µs" ? /\s*v\s*\/\s*[µμu]s\s*$/ : /$^/, U[unidad], limpio);

  M.casos = {
    aprieta: { A: 4, T: 60, G: 4 }, cruce: { A: 4, T: 30, G: 4 }, mide: { A: 4, T: 10 * PI2, G: 4 }, metodo: { A: 4, T: 25, G: 4 }, completa: { A: 1, T: 25, G: 4 }, ejercicio: { A: 1.4, T: 20, G: 4 }, ejerciciob: { A: 5, T: 50, G: 4 },
    encoge: { A: 100, T: 40, G: 10 }, rectangulo: { K: 1000, G: 10 }, banda: { K: 1000, G: 25 }, banda2: { K: 2000, G: 50 }, elige: { K: 3000, G: 50 }, eligeb: { K: 1200, G: 40 }, recuerda: { A: 4, T: 20, G: 4 }, fin: { A: 4, T: 20, G: 4 } };
  const p = (u, bien, casos, tol = .0055) => ({ u, bien, casos, tol }), v3 = (x) => Math.round(x * 1000) / 1000, r = (A, T) => v3(M.pide(A, T));
  M.preguntas = {
    repaso: p("V", 4, { picoapico: 8, sinUno: 3.2, unaR: 2.4, entrada: .8 }, .0051),
    mide: p("V/µs", .4, { total: 4, reves: 2.5, producto: 40, pico: v3(4 / (5 * Math.PI)), entero: v3(4 / (10 * PI2)) }),
    completa: p("V/µs", r(1, 25), { antes: r(4, 25), soloA: .04, reves: v3(25 / PI2), total: v3(PI2) }),
    ejercicio: p("V/µs", r(1.4, 20), { soloA: .07, frecuencia: r(1.4, 50), picoapico: r(2.8, 20), total: v3(1.4 * PI2) }),
    ejerciciob: p("V/µs", r(5, 50), { soloA: .1, frecuencia: r(5, 20), picoapico: r(10, 50), total: v3(5 * PI2) }),
    banda2: p("kHz", 40, { unidad: .04, producto: 100000, reves: .025, antes: 20 }, .11),
    sale: p("mV", 141.4, { toda: 200, mitad: 100, divide: 282, factor: .71 }, 1.8),
    elige: p("", 50, { unidad: .05, producto: 180, reves: .02, factor: 35.5 }, .11), eligeb: p("", 40, { unidad: .04, producto: 36, reves: .025, factor: 28.4 }, .11),
    rap: p("V/µs", r(3, 40), { soloA: .075, frecuencia: r(3, 25), picoapico: r(6, 40), total: v3(3 * PI2) }),
    gbw: p("kHz", 350, { unidad: .35, divide: 25 / 14, reves: .56, salida: 75 }, 1.1),
    recuerda: p("kHz", 50, { unidad: .05, producto: 500000, reves: .02 }, .11),
    c1: p("mV", 70.7, { toda: 100, mitad: 50, entrada: 10 }, 1.1), c2: p("V/µs", r(1, 20), { maxima: .5, soloA: .05, frecuencia: r(1, 50), otra: r(4, 20) }, .011), c3: p("V/µs", .5, { pide: r(4, 20), igual: r(1, 20), soloA: .2 })
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .02);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
