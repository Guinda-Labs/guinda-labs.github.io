/* Matemática y jueces de la lección 4, sin pantalla. Frecuencias en Hz, tiempos en ms, voltajes en V, resistencias en kΩ.
   Un espectro es una lista [n, b]: armónico n del periodo, con b voltios de seno (b puede ser negativo; la amplitud es |b|). */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI = Math.PI, W = 2 * PI, mod = (a, b) => ((a % b) + b) % b;
  M.F0 = 100; M.V = 15 * PI / 4; M.R = 1;
  /* Cuadrado ideal de fundamental A: V = πA/4. Con pausa: 0 V durante T/12 a cada lado del cambio (30°). */
  M.cuadrado = (A = 15, k = 4) => Array.from({ length: k }, (_, j) => [2 * j + 1, A / (2 * j + 1)]);
  M.VP = 15 * PI / (4 * Math.cos(PI / 6));
  M.pausas = (k = 4) => Array.from({ length: k }, (_, j) => { const n = 2 * j + 1, b = 4 * M.VP / (n * PI) * Math.cos(n * PI / 6); return [n, Math.abs(b) < 1e-9 ? 0 : b]; });
  M.ondaCuadrada = (t, T = 10, V = M.V) => (mod(t, T) < T / 2 ? V : -V);
  M.ondaPausas = (t, T = 10) => { const u = mod(t / T, 1), q = u < .5 ? u : u - .5; return q < 1 / 12 || q > 5 / 12 ? 0 : u < .5 ? M.VP : -M.VP; };
  M.suma = (cs, t, T = 10) => cs.reduce((s, [n, b]) => s + b * Math.sin(W * n * t / T), 0);
  /* Filtro RC, salida en el capacitor y sin carga: factor y atraso de cada frecuencia. */
  M.X = (f, fc, R = M.R) => R * fc / f;
  M.factor = (f, fc) => 1 / Math.sqrt(1 + (f / fc) ** 2);
  M.atraso = (f, fc) => Math.atan(f / fc);
  M.filtra = (cs, fc, f0 = M.F0) => cs.map(([n, b]) => [n, b * M.factor(n * f0, fc)]);
  /* Salida en régimen permanente, armónico por armónico. fase = false quita el atraso (solo para comparar). */
  M.salida = (cs, fc, f0 = M.F0, fase = true) => { const q = cs.map(([n, b]) => [W * n * f0 / 1000, b * M.factor(n * f0, fc), fase ? M.atraso(n * f0, fc) : 0]); return (t) => q.reduce((s, [w, a, h]) => s + a * Math.sin(w * t - h), 0); };
  /* Distorsión armónica total: raíz de la suma de cuadrados de los armónicos 2, 3, 4… entre la fundamental. */
  M.resto = (cs) => Math.sqrt(cs.reduce((s, [n, b]) => s + (n > 1 ? b * b : 0), 0));
  M.thd = (cs) => M.resto(cs) / Math.abs(cs.find((q) => q[0] === 1)[1]);
  M.thdCuadrado = Math.sqrt(PI * PI / 8 - 1); M.thdPausas = Math.sqrt(PI * PI / 9 - 1);
  /* La del cuadrado filtrado, con todos sus armónicos, tiene suma cerrada. r = fc/f₀. */
  M.thdFiltrado = (r) => Math.sqrt((PI * PI / 8 - PI / (4 * r) * Math.tanh(PI * r / 2)) * (1 + 1 / (r * r)) - 1);
  M.thdMinimo = Math.sqrt(PI ** 4 / 96 - 1);

  M.num = (v, d = 4) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.fijo = (v, d = 2) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s ? "−" : "") + s; };
  M.leer = (txt) => E.leer(txt, /\s*(?:%|voltios?|volts?|(?<!m)v|por ciento)\s*$/, { mv: .001 });

  const par = (A, f, nivel, fc, P, Q, min, max, bien) => ({ A, f, nivel, fc, P, Q, min, max, bien, V: PI * A / 4, T: 1000 / f });
  const vA = par(12, 50, 3, 200, 100, 50, 10, 25, "p"), vB = par(6, 400, 5, 900, 800, 400, 4, 20, "q");
  M.variantes = {}; for (const id of ["c-b3", "c-suma", "c-nivel", "c-filtro", "c-decide"]) M.variantes[id] = { a: vA, b: vB };

  /* Un error previsto es un número o [número, holgura]. */
  const p = (bien, h, casos) => ({ min: bien - h, max: bien + h, casos }), deci = (d) => { const c = M.filtra(M.cuadrado(d.A), d.P, d.f), s = c.slice(1).reduce((x, q) => x + q[1], 0), r = M.resto(c), a = c[0][1]; return p(100 * r / a, .4, { fraccion: [r / a, .005], suma: [100 * s / a, .4], tercero: [100 * c[1][1] / a, .25], raiz: [100 * r * r / a, .7], voltios: [r, .02], inversa: [100 * a / r, 3] }); };
  const filtro = (d) => { const f = 3 * d.f, a = d.A / 3, x = f / d.fc; return p(a * M.factor(f, d.fc), .04, { factor: [M.factor(f, d.fc), .02], alreves: [a / Math.sqrt(1 + 1 / (x * x)), .03], raiz: [a / (1 + x * x), .02], cuadrado: [a / (1 + x), .02], solo: [a / Math.sqrt(1 + x), .03], entera: a, cero: 0 }); };
  M.preguntas = {
    "recuerda-l3": p(15, .05, { suma: 21, resta: 3, cuadrado: 225, promedio: 10.5, seno: 12, coseno: 9 }),
    "completa-1": p(.6, .012, { alreves: [.8, .01], raiz: [.36, .01], cuadrado: [.43, .012], solo: [.655, .01], inversa: [1.67, .02] }),
    "completa-2": p(9, .1, { entera: 15, resta: [14.4, .05], divide: 25, perdida: 6 }),
    propio: p(15 / 3 / Math.sqrt(17), .022, { factor: [.2425, .006], uno: [1.25, .01], cuadrado: 1, solo: [Math.sqrt(5), .02], raiz: [.294, .01], entera: 5, cero: 0 }),
    "thd-b-1": p(M.resto(M.pausas()), .04, { suma: [5.14, .02], raiz: [13.59, .05], tercero: [6.21, .03], todo: [15.45, .05] }),
    "thd-b-2": p(100 * M.thd(M.pausas()), .4, { fraccion: [.2458, .005], inversa: [407, 3], voltios: [3.69, .03], quinto: [20, .2] }),
    "c-b3a": p(4, .05, { fundamental: [12, .05], promedio: [2, .02], entre3: [3.14, .02], pico: [9.42, .02] }), "c-b3b": p(2, .03, { fundamental: [6, .05], promedio: [1, .02], entre3: [1.57, .02], pico: [4.71, .02] }),
    "c-sumaa": p(10.4, .05, { todo: 18.4, quinta: 8, ambas: 5.6 }), "c-sumab": p(5.2, .05, { todo: 9.2, quinta: 4, ambas: 2.8 }),
    "c-nivela": p(3, .03, { suma: [6, .02], distancia: [9.42, .02], alto: [12.42, .02], cero: 0 }), "c-nivelb": p(5, .03, { suma: [10, .02], distancia: [4.71, .02], alto: [9.71, .02], cero: 0 }),
    "c-filtroa": filtro(vA), "c-filtrob": filtro(vB), "c-decide-1a": deci(vA), "c-decide-1b": deci(vB)
  };
  M.juzgar = (id, v) => { if (v === null) return "ilegible"; const q = M.preguntas[id], e = 1e-6; if (v >= q.min - e && v <= q.max + e) return "bien"; for (const k in q.casos) { const [c, h] = [].concat(q.casos[k], .0051); if (Math.abs(v - c) <= h + e) return k; } return "otro"; };
  /* Los arrastres. x: frecuencia. En «dibuja» hay además una altura y. */
  M.perillas = { pie: { min: 100, max: 800, paso: 100, ini: 700 }, dibuja: { min: 100, max: 800, paso: 100, ini: 600, y: { min: -10, max: 15, paso: 1, ini: 3 } }, rc: { min: 25, max: 800, paso: 25, ini: 100 }, divisor: { min: 200, max: 800, paso: 25, ini: 250 }, ventana: { min: 25, max: 800, paso: 5, ini: 400 } };
  M.LIMITE = { v: 10, d: .2 };
  M.juzgarArrastre = (id, x, y) => {
    if (id === "pie") return x === 300 ? "bien" : x === 500 ? "altura" : x === 100 ? "primera" : "otro";
    if (id === "dibuja") return x === 400 && y === 6 ? "bien" : x === 400 && y === -6 ? "signo" : x !== 400 ? "lugar" : "altura";
    if (id === "rc") { const v = 5 * M.factor(300, x); return Math.abs(v - 4) < .005 ? "bien" : x === 300 ? "marca" : v < 4 ? "baja" : "alta"; }
    if (id === "divisor") return x === 400 ? "bien" : x < 400 ? "mayor" : "menor";
    return 15 * M.factor(100, x) < M.LIMITE.v ? "poca" : M.thdFiltrado(x / 100) > M.LIMITE.d ? "mucha" : "bien";
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
