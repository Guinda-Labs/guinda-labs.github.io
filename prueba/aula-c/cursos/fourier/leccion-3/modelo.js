/* Matemática y jueces de la lección 3, sin pantalla. t en milisegundos, voltajes en voltios, áreas en V·ms.
   Señal de dos niveles: { T, alto, bajo, sube, dur }: sube en t = sube y se queda arriba dur. Prueba: { n, ad } = sen(2πn(t + ad)/T), o null (vale 1). */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI = Math.PI, W = 2 * PI, mod = (a, b) => ((a % b) + b) % b;
  M.V = 15 * PI / 4; M.T = 10; M.NIVEL = 5;
  /* Adelanto que reparte 15 V en 12 de seno y 9 de coseno. */
  M.D345 = M.T * Math.asin(.6) / W;
  M.cuadro = (d = 0, nivel = 0, V = M.V, T = M.T) => ({ T, alto: nivel + V, bajo: nivel - V, sube: -d, dur: T / 2 });
  /* El salto de bajada se ve en t = e; sin desplazar, e = T/2. */
  M.conSalto = (e) => M.cuadro(M.T / 2 - e);
  M.pulso = (alto, bajo, dur, T) => ({ T, alto, bajo, sube: 0, dur });
  M.valor = (P, t) => (mod(t - P.sube, P.T) < P.dur ? P.alto : P.bajo);
  M.saltos = (P, a, b, orilla = 0) => { const r = []; for (const s of [P.sube, P.sube + P.dur]) for (let k = Math.ceil((a - s) / P.T - 1e-9); s + k * P.T <= b + 1e-9; k++) { const t = s + k * P.T; if (orilla || (t > a + 1e-9 && t < b - 1e-9)) r.push(t); } return r.sort((x, y) => x - y); };
  M.sen = (n = 1) => ({ n, ad: 0 }); M.cos = (n = 1, T = M.T) => ({ n, ad: T / (4 * n) });
  M.prueba = (q, t, T = M.T) => (q ? Math.sin(W * q.n * (t + q.ad) / T) : 1);
  M.ceros = (q, a, b, T = M.T) => { const r = []; if (!q) return r; const h = T / (2 * q.n); for (let k = Math.ceil((a + q.ad) / h - 1e-9); k * h - q.ad <= b + 1e-9; k++) { const t = k * h - q.ad; if (t > a + 1e-9 && t < b - 1e-9) r.push(t); } return r; };
  /* Tramos del producto entre ceros de la prueba y saltos de la señal, cada uno con su área exacta. */
  M.tramos = (P, q, a = 0, b = a + P.T) => {
    const c = [a, ...M.saltos(P, a, b), ...M.ceros(q, a, b, P.T), b].sort((x, y) => x - y).filter((t, k, v) => !k || t - v[k - 1] > 1e-7), k = q && W * q.n / P.T;
    return c.slice(1).map((y, j) => { const x = c[j], v = M.valor(P, (x + y) / 2), area = q ? v * (Math.cos(k * (x + q.ad)) - Math.cos(k * (y + q.ad))) / k : v * (y - x); return { a: x, b: y, v, area, s: Math.abs(area) < 1e-9 ? 0 : Math.sign(area) }; });
  };
  M.balance = (js) => { let arriba = 0, abajo = 0; for (const j of js) j.area > 0 ? (arriba += j.area) : (abajo -= j.area); return { arriba, abajo, neta: arriba - abajo }; };
  M.promedio = (P, q) => M.balance(M.tramos(P, q)).neta / P.T;
  M.a0 = (P) => M.promedio(P, null); M.a = (P, n) => 2 * M.promedio(P, M.cos(n, P.T)); M.b = (P, n) => 2 * M.promedio(P, M.sen(n));
  /* Amplitudes 15/n del cuadrado; adelantado d, el armónico n sale con ángulo 2πnd/T. */
  M.serie = (k) => Array.from({ length: k }, (_, j) => [2 * j + 1, 4 * M.V / ((2 * j + 1) * PI)]);
  M.suma = (cs, t, d = 0, nivel = 0) => cs.reduce((s, [n, a]) => s + a * Math.sin(W * n * (t + d) / M.T), nivel);
  M.tamano = (a, b) => Math.hypot(a, b);
  /* Línea horizontal sobre un pulso: área que sobra arriba y área que falta abajo. */
  M.nivela = (P, y) => ({ sobra: Math.max(0, P.alto - y) * P.dur + Math.max(0, P.bajo - y) * (P.T - P.dur), falta: Math.max(0, y - P.alto) * P.dur + Math.max(0, y - P.bajo) * (P.T - P.dur) });
  M.enSalto = (P) => (P.alto + P.bajo) / 2;
  M.triangulo = (t, A = 10, T = M.T) => { const u = mod(t / T + .25, 1); return A * (u < .5 ? 4 * u - 1 : 3 - 4 * u); };

  M.num = (v, d = 4) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.fijo = (v, d = 2) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s ? "−" : "") + s; };
  M.leer = (txt) => E.leer(txt, /\s*(?:v\s*[·*.]?\s*ms|voltios?|volts?|(?<!m)v)\s*$/, { mv: .001 });

  M.pulsoNivel = M.pulso(12, 0, 2.5, 10); M.conNivel = M.cuadro(0, M.NIVEL); M.general = M.cuadro(M.D345, M.NIVEL);
  const invertido = (V, nivel, T) => M.cuadro(-T / 4, nivel, V, T);
  M.variantes = {
    "c-coef": { a: { V: 9 * PI / 4, nivel: 4, T: 5 }, b: { V: 21 * PI / 4, nivel: -6, T: 20 } },
    "c-salto": { a: { alto: 12, bajo: 2, dur: 2.5, T: 10 }, b: { alto: 10, bajo: -4, dur: 5, T: 20 } }
  };
  M.senal = (id, d) => (id === "c-coef" ? invertido(d.V, d.nivel, d.T) : M.pulso(d.alto, d.bajo, d.dur, d.T));
  /* Un error previsto es un número o [número, holgura]. */
  const p = (bien, h, casos) => ({ min: bien - h, max: bien + h, casos });
  M.preguntas = {
    "recuerda-l2": p(15, .05, { promedio: 7.5, area: 75, doble: 150, mitad: 3.75 }),
    "a3-1": p(-25, .2, { signo: 25, todo: 75, abajo: -50 }), "a3-2": p(-5, .05, { signo: 5, promedio: -2.5, area: -25 }),
    tamano: p(5, .05, { suma: 7, resta: 1, cuadrado: 25, promedio: 3.5, seno: 4, coseno: 3 }),
    "cd-1": p(5, .05, { suma: [10, .02], distancia: [11.78, .02], cero: 0 }), "cd-2": p(15, .1, { suma: 20, promedio: 7.5, nivel: 5 }),
    salto: p(5, .05, { senos: 0, arriba: [16.78, .03], abajo: [-6.78, .03], suma: [10, .02], todos: [28, 5] }),
    "c-coef-1a": p(4, .05, { suma: [8, .02], distancia: [7.07, .02], cero: 0 }), "c-coef-1b": p(-6, .05, { suma: [-12, .02], distancia: [16.49, .02], cero: 0 }),
    "c-coef-2a": p(-9, .1, { signo: 9, promedio: -4.5, nivel: 4, primero: -15, cero: 0 }), "c-coef-2b": p(-21, .1, { signo: 21, promedio: -10.5, nivel: -6, primero: -15, cero: 0 }),
    "c-saltoa": p(7, .05, { promedio: 4.5, suma: 14, distancia: 5, arriba: 12, abajo: 2 }), "c-saltob": p(3, .05, { promedio: -.5, suma: 6, distancia: 7, arriba: 10, abajo: -4 })
  };
  M.juzgar = (id, v) => { if (v === null) return "ilegible"; const q = M.preguntas[id], e = 1e-6; if (v >= q.min - e && v <= q.max + e) return "bien"; for (const k in q.casos) { const [c, h] = [].concat(q.casos[k], .0051); if (Math.abs(v - c) <= h + e) return k; } return "otro"; };
  /* Los cuatro arrastres. x: lugar del salto, de la cresta o de la línea. */
  M.perillas = { desplaza: { min: 0, max: 10, paso: .25, ini: 5 }, adelanta: { min: 0, max: 5, paso: .25, ini: 2.5 }, sombras: { min: 0, max: 10, paso: .25, ini: 5 }, nivel: { min: 0, max: 12, paso: .5, ini: 8 } };
  M.pruebaEn = (c) => ({ n: 1, ad: M.T / 4 - c });
  M.juzgarArrastre = (id, x) => {
    const z = 1e-6;
    if (id === "desplaza") { const b = M.b(M.conSalto(x), 1); return Math.abs(b) < z ? "bien" : x === 5 ? "todo" : b > 0 ? "sobra" : "pasaste"; }
    if (id === "adelanta") { const b = M.balance(M.tramos(M.conSalto(2.5), M.pruebaEn(x))); return b.abajo < z ? "bien" : Math.abs(b.neta) < z ? "iguales" : b.neta > 0 ? "queda" : "otro"; }
    if (id === "sombras") { const P = M.conSalto(x), d = Math.abs(M.b(P, 1)) - Math.abs(M.a(P, 1)); return Math.abs(d) < z ? "bien" : d > 0 ? "seno" : "coseno"; }
    const q = M.nivela(M.pulsoNivel, x), d = q.falta - q.sobra; return Math.abs(d) < z ? "bien" : x === 6 ? "medio" : d > 0 ? "alta" : "baja";
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
