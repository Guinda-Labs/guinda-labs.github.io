/* Matemática y jueces de la lección 1, sin pantalla. t en milisegundos, voltajes en voltios.
   amps es una lista [[n, A], ...]: cada senoidal gira n veces por periodo y tiene amplitud A. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI = Math.PI;
  M.V = 15 * PI / 4; M.T = 10;
  M.coef = (n, V = M.V) => (n % 2 ? 4 * V / (n * PI) : 0);
  M.serie = (k, V = M.V) => Array.from({ length: k }, (_, j) => [2 * j + 1, M.coef(2 * j + 1, V)]);
  M.suma = (amps, t, T = M.T) => amps.reduce((s, [n, a]) => s + a * Math.sin(2 * PI * n * t / T), 0);
  M.cuadro = (t, V = M.V, T = M.T) => { const u = ((t / T) % 1 + 1) % 1; return u < 1e-9 || Math.abs(u - .5) < 1e-9 || u > 1 - 1e-9 ? 0 : u < .5 ? V : -V; };
  M.falta = (amps, t) => M.cuadro(t) - M.suma(amps, t);
  /* Falta eficaz: raíz del promedio de (cuadrado − suma)² en un periodo, en forma cerrada. */
  M.eficaz = (amps) => Math.sqrt(Math.max(0, M.V * M.V + amps.reduce((s, [n, a]) => s + a * a / 2 - a * M.coef(n), 0)));
  /* Crestas de lo que falta en un periodo circular. Se muestrea a media celda, así que los bordes de los saltos cuentan. */
  M.crestas = (amps, m = 2000) => { const t = (j) => (((j % m) + m) % m + .5) * M.T / m, d = (j) => M.falta(amps, t(j)), r = []; for (let j = 0; j < m; j++) if (d(j) > d(j - 1) && d(j) >= d(j + 1)) r.push({ t: t(j), v: d(j) }); return r; };
  M.pico = (k, m = 40000) => { const s = M.serie(k); let p = 0; for (let j = 1; j < m / 2; j++) p = Math.max(p, M.suma(s, j * M.T / m)); return p; };
  /* El primer máximo de la suma de k senoidales impares cae en T/(4k). */
  M.dondePico = (k) => M.T / (4 * k);
  M.num = (v, d = 4) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.fijo = (v, d = 2) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s ? "−" : "") + s; };
  M.leer = (txt) => E.leer(txt, /\s*(?:(?<!k)hz|hercios?|voltios?|volts?|(?<!m)v)\s*$/, { khz: 1000, mv: .001 });

  M.variantes = {
    a: { V: 9 * PI / 4, A: 9, f: 200, T: 5, corte: 700, volt: "7.1", t4: "1.25" },
    b: { V: 21 * PI / 4, A: 21, f: 50, T: 20, corte: 200, volt: "16.5", t4: "5" }
  };
  M.pasan = (d) => M.serie(20, d.V).filter(([n]) => n * d.f <= d.corte);
  /* [respuesta, holgura]; un error previsto es un número o [número, holgura]. */
  const p = (min, max, casos) => ({ min, max, casos });
  M.preguntas = {
    amplitud: p(9.8, 10.2, { doble: 20, linea: 5, signo: -10 }),
    frecuencia: p(99.5, 100.5, { periodo: 10, reves: .1, ejemplo: 50 }),
    falta: p(-3.3, -3.1, { signo: [3.2, .1], suma: [26.8, .1], ejemplo: [2.98, .04], senoidal: 15 }),
    "quinta-f": p(499, 501, { crestas: 5, puesta: 300, cuatro: 400 }),
    suma3: p(12.9, 13.1, { falta: 10, resta: 7, todo: 23 }),
    septima: p(2.1, 2.2, { dos: 1, vueltas: 7, seis: 2.5, reves: [.47, .01] }),
    suma4: p(10.75, 10.95, { todo: [25.14, .1], sube: [15.14, .1], falta: 13 }),
    "c-freca": p(995, 1005, { cuarto: 800, tercero: 600, otro100: 500 }), "c-frecb": p(249, 251, { cuarto: 200, tercero: 150, otro100: 500 }),
    "c-ampa": p(1.25, 1.3, { quince: [2.14, .03], quinto: [1.8, .02] }), "c-ampb": p(2.95, 3.05, { quince: [2.14, .03], quinto: [4.2, .02] }),
    "c-sumaa": p(7.7, 7.9, { todo: 13.8, falta: 6 }), "c-sumab": p(18.1, 18.3, { todo: 32.2, falta: 14 })
  };
  M.juzgar = (id, v) => { if (v === null) return "ilegible"; const q = M.preguntas[id], e = 1e-6; if (v >= q.min - e && v <= q.max + e) return "bien"; for (const k in q.casos) { const [c, h] = [].concat(q.casos[k], .0051); if (Math.abs(v - c) <= h + e) return k; } return "otro"; };
  /* Arrastres. */
  M.juzgarGiro = (t) => (Math.abs(t - 2.5) <= .25 + 1e-9 ? "bien" : Math.abs(t - 5) <= .5 ? "medio" : Math.abs(t - 7.5) <= .5 ? "bajo" : "otro");
  M.juzgarPrimera = (a) => (a < 11.5 ? "menor" : a <= 12.5 ? "igual" : a < 14.5 ? "casi" : a <= 15.5 ? "bien" : "pasa");
  M.juzgarQuinta = (a) => (Math.abs(a - 3) < 1e-9 ? "bien" : a === 5 ? "segundo" : a < 3 ? "menor" : "mayor");
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
