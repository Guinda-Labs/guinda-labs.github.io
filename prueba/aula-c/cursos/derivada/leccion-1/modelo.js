/* Matemática y jueces de la lección 1, sin pantalla. Todo número que la lección afirma sale de aquí o se prueba contra esto. */
(function (raiz) {
  const M = {};
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0;
  M.limpio = limpio;
  /* Curvas: el carro del repaso, el de la lección y los de la comprobación. */
  M.curvas = {
    repaso: { f: (t) => 2 * t + 1, d: () => 2, fin: 4.5 },
    carro: { f: (t) => 6 * t - t * t, d: (t) => 6 - 2 * t, fin: 6 },
    c1a: { f: (t) => t * t + 3, d: (t) => 2 * t, fin: Math.sqrt(7) },
    c1b: { f: (t) => 3 * t * t + 1, d: (t) => 6 * t, fin: Math.sqrt(3) },
    c2a: { f: (t) => t * t / 2 + t / 2, d: (t) => t + .5, fin: 4 },
    c2b: { f: (t) => t * t, d: (t) => 2 * t, fin: Math.sqrt(10) }
  };
  M.s = (t) => limpio(M.curvas.carro.f(t));
  M.sube = (h, t = 1, f = M.curvas.carro.f) => limpio(f(t + h) - f(t));
  M.cociente = (h, t = 1, f = M.curvas.carro.f) => (Math.abs(h) < 1e-9 ? null : limpio((f(t + h) - f(t)) / h));
  M.FILAS = [1, .5, .1, .01];
  /* Texto de un número: hasta cuatro decimales y signo menos tipográfico. */
  M.num = (v) => { const r = Math.round(v * 1e4) / 1e4; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  /* Lo que la persona escribe: acepta coma, unidades, menos tipográfico y una división como 4/2. */
  M.leer = (txt) => {
    const q = String(txt).trim().toLowerCase().replace(/−|–/g, "-").replace(/,/g, ".").replace(/\s*(cm\s*\/\s*s|cm|s|cuadros?)\s*$/, "").replace(/÷/g, "/").replace(/\s+/g, "");
    const m = q.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/); if (!m) return null; const v = m[2] === undefined ? +m[1] : +m[1] / +m[2]; return Number.isFinite(v) ? v : null;
  };
  /* Cada pregunta numérica: respuesta, tolerancia y errores típicos con nombre. El primero que coincide gana. */
  const p = (bien, casos, tol = .0051) => ({ bien, casos, tol });
  M.preguntas = {
    media: p(2, { total: 4, altura: 7, tiempo: 1 / 2, division: 7 / 3 }),
    formula: p(8, { cuadrado: 10, falta: 12, solo: 4, suma: 16 }),
    sube05: p(1.75, { altura: 6.75, suma: 11.75, signo: -1.75 }, .0011),
    cada05: p(3.5, { sinDividir: 1.75, multiplica: .875, altura: 13.5 }),
    sube01: p(.39, { altura: 5.39, suma: 10.39, signo: -.39 }, .0011),
    cada01: p(3.9, { sinDividir: .39, multiplica: .039, altura: 53.9 }),
    cuadros: p(4, { reves: .25, enCm: .04, uno: 1 }, .16),
    derivada: p(4, { derecha: 3.99, izquierda: 4.01, lejosD: 3.9, lejosI: 4.1, cero: 0, altura: 5 }, .0049),
    tangente: p(9, { curva: 8, pendiente: 4, misma: 5, veinte: 20 }),
    c1a: p(2, { altura: 4, primero: 2.1, segundo: 2.01, izquierda: 1.99, resta: .21, resta2: .0201, desdeCero: 4.21 / 1.1 }, .0049),
    c1b: p(6, { altura: 4, primero: 6.3, segundo: 6.03, izquierda: 5.97, resta: .63, resta2: .0603, desdeCero: 4.63 / 1.1 }, .0049),
    c2a: p(2.5, { sinDividir: 5, altura: 3, desdeCero: 2, reves: .4 }),
    c2b: p(2, { sinDividir: 6, altura: 1, desdeCero: 1.75, reves: 1 / 3 })
  };
  M.juzgar = (id, v) => {
    if (v === null) return "ilegible"; const q = M.preguntas[id]; if (Math.abs(v - q.bien) <= q.tol) return "bien";
    for (const k in q.casos) if (Math.abs(v - q.casos[k]) <= .0051) return k; return "otro";
  };
  /* Estimación del cociente con h = 0.01: no se califica, se compara con 3.99. */
  M.juzgarEstimacion = (v) => (v === null ? "ilegible" : Math.abs(v - 3.99) <= .0151 ? "cerca" : v <= 3.9 ? "corta" : v < 3.99 ? "casi" : v <= 4.1 ? "pasa" : "larga");
  /* La tabla de datos de la comprobación 1. */
  M.datos = (id, t = 1) => [.1, .01, -.01].map((h) => ({ t: limpio(t + h), s: limpio(M.curvas[id].f(t + h)), h, q: M.cociente(h, t, M.curvas[id].f) }));
  /* Cámara: qué pedazo del plano se ve con un aumento z. El punto (1, 5) nunca sale de cuadro. */
  M.vista = (z) => { const w = Math.min(1, Math.max(0, Math.log(z) / Math.log(3))), fx = 1 / 6 + (.36 - 1 / 6) * w, fy = .5 - .05 * w; return { t0: 1 - fx * 6 / z, s0: 5 - fy * 10 / z, an: 6 / z, al: 10 / z }; };
  M.cuadro = (z) => (z < 2 ? 1 : z < 7 ? .5 : z < 35 ? .1 : z < 70 ? .05 : .01);
  /* Lectura protegida de lo guardado: nunca confía en la forma de los datos. */
  M.restaurar = (txt, n) => {
    const nada = { i: 0, st: {} }; let d; try { d = JSON.parse(txt); } catch { return nada; }
    if (!d || typeof d !== "object" || !Number.isInteger(d.i) || d.i < 0 || d.i >= n || !d.st || typeof d.st !== "object" || Array.isArray(d.st)) return nada;
    const st = {}; for (const k in d.st) { const q = d.st[k]; if (q && typeof q === "object" && !Array.isArray(q)) st[k] = q; } return { i: d.i, st };
  };
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
