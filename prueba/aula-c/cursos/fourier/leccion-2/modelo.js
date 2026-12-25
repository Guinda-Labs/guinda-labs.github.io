/* Matemática y jueces de la lección 2, sin pantalla. t en milisegundos, voltajes en voltios, áreas en V·ms.
   La prueba de número n da n vueltas por periodo. Las jorobas que se dibujan salen de M.jorobas. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI = Math.PI;
  M.V = 15 * PI / 4; M.T = 10; M.FS = [1, 2, 3, 4, 5, 6, 7];
  M.sen = (n, t, T = M.T) => Math.sin(2 * PI * n * t / T);
  M.cuadro = (t, V = M.V, T = M.T) => { const u = ((t / T) % 1 + 1) % 1; return u < 1e-9 || Math.abs(u - .5) < 1e-9 || u > 1 - 1e-9 ? 0 : u < .5 ? V : -V; };
  /* Vale H la primera mitad del periodo y 0 la segunda. */
  M.media = (t, H, T) => (((t / T) % 1 + 1) % 1 < .5 ? H : 0);
  M.suma = (amps, t, T = M.T) => amps.reduce((s, [n, a]) => s + a * M.sen(n, t, T), 0);
  M.coef = (n, V = M.V) => (n % 2 ? 4 * V / (n * PI) : 0);
  M.serie = (k, V = M.V) => Array.from({ length: k }, (_, j) => [2 * j + 1, M.coef(2 * j + 1, V)]);
  M.producto = (senal, n, T = M.T) => (t) => senal(t) * M.sen(n, t, T);
  /* Punto medio: nunca evalúa en el salto cuando el salto cae en la orilla del tramo. */
  M.integra = (f, a, b, m = 400) => { const h = (b - a) / m; let s = 0; for (let j = 0; j < m; j++) s += f(a + (j + .5) * h); return s * h; };
  /* Los 2n tramos entre ceros de la prueba, cada uno con su área y su signo. */
  M.jorobas = (senal, n, T = M.T) => { const f = M.producto(senal, n, T); return Array.from({ length: 2 * n }, (_, k) => { const a = k * T / (2 * n), b = (k + 1) * T / (2 * n), area = M.integra(f, a, b); return { a, b, area, s: Math.abs(area) < 1e-6 ? 0 : Math.sign(area) }; }); };
  M.balance = (js) => { let arriba = 0, abajo = 0; for (const j of js) j.area > 0 ? (arriba += j.area) : (abajo -= j.area); return { arriba, abajo, neta: arriba - abajo }; };
  M.promedio = (senal, n, T = M.T) => M.balance(M.jorobas(senal, n, T)).neta / T;
  /* Área de una joroba del cuadrado, en forma cerrada: V × T/(2n) × 2/π. */
  M.areaJoroba = (n, V = M.V, T = M.T) => V * T / (n * PI);
  /* En cada mitad se cancelan por parejas vecinas; con n impar queda libre la última. */
  M.parejas = (n) => { const p = []; for (const c of [0, n]) for (let k = 0; k + 1 < n; k += 2) p.push([c + k, c + k + 1]); return p; };
  M.tiras = (k = 6) => Array.from({ length: k }, (_, j) => Math.sin(PI * (j + .5) / k));

  M.num = (v, d = 4) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.fijo = (v, d = 2) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s ? "−" : "") + s; };
  M.leer = (txt) => E.leer(txt, /\s*(?:v\s*[·*.]?\s*ms|voltios?|volts?|(?<!m)v)\s*$/, { mv: .001 });

  M.variantes = {
    "c-coef": { a: { V: 9 * PI / 4, T: 5, n: 3 }, b: { V: 21 * PI / 4, T: 20, n: 5 } },
    "c-transfer": { a: { V: 9 * PI / 2, T: 5, n: 1 }, b: { V: 21 * PI / 2, T: 20, n: 1 } }
  };
  M.senal = (id, d) => (id === "c-transfer" ? (t) => M.media(t, d.V, d.T) : (t) => M.cuadro(t, d.V, d.T));
  /* Un error previsto es un número o [número, holgura]. */
  const p = (bien, h, casos) => ({ min: bien - h, max: bien + h, casos });
  M.preguntas = {
    "recuerda-l1": p(5, .05, { cien: 15, quinta: 3, tres: 45, altura: [11.8, .05] }),
    area: p(0, .5, { junto: [117.8, .2], arriba: [58.9, .1], abajo: [-58.9, .1] }),
    calibra: p(7.5, .1, { maximo: 15, cero: 0, regla: [9.55, .06], area: 75 }),
    "el-dos": p(8, .05, { promedio: 4, mitad: 2, doble: 16 }),
    "solo-la-suya": p(2.5, .05, { doble: 5, junto: 10, otra: 7.5 }),
    "b3-1": p(25, .2, { todo: 75, arriba: 50, mitad: 12.5 }),
    "b3-2": p(2.5, .02, { area: 25, doble: 5 }),
    "b3-3": p(5, .05, { promedio: 2.5, mitad: 1.25, b1: 15 }),
    b5: p(3, .05, { promedio: 1.5, joroba: 7.5, neta: 15, arriba: 9, diez: .3 }),
    "general-1": p(2, .001, { mitad: 1, par: 0 }),
    "general-2": p(4, .001, { promedio: 2, una: 1, doble: 8 }),
    "c-coefa": p(3, .05, { promedio: 1.5, fundamental: 9, neta: 7.5, primero: 5 }), "c-coefb": p(4.2, .05, { promedio: 2.1, fundamental: 21, neta: 42, primero: 3 }),
    "c-transfera": p(9, .1, { dos: 18, promedio: 4.5, area: 22.5, cero: 0 }), "c-transferb": p(21, .1, { dos: 42, promedio: 10.5, area: 210, cero: 0 })
  };
  M.juzgar = (id, v) => { if (v === null) return "ilegible"; const q = M.preguntas[id], e = 1e-6; if (v >= q.min - e && v <= q.max + e) return "bien"; for (const k in q.casos) { const [c, h] = [].concat(q.casos[k], .0051); if (Math.abs(v - c) <= h + e) return k; } return "otro"; };
  M.juzgarPrueba = (n) => (n % 2 === 0 ? "bien" : n === 1 ? "todo" : "sobra");
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
