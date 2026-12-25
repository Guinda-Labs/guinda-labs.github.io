/* Matemática y jueces de la lección 2, sin pantalla. Todo número que la lección afirma sale de aquí o se prueba contra esto. */
(function (raiz) {
  const M = {};
  const limpio = (v) => Math.round(v * 1e8) / 1e8 + 0;
  M.limpio = limpio;
  M.curvas = {
    carro: { f: (t) => 6 * t - t * t, d: (t) => 6 - 2 * t, fin: 6 },
    e1a: { f: (t) => t * t + 2 * t, d: (t) => 2 * t + 2, fin: Math.sqrt(11) - 1 },
    e1b: { f: (t) => 10 - t * t, d: (t) => -2 * t, fin: Math.sqrt(10) }
  };
  const c = M.curvas.carro;
  M.s = (t) => limpio(c.f(t));
  M.sube = (h, t = 1, f = c.f) => limpio(f(t + h) - f(t));
  M.cociente = (h, t = 1, f = c.f) => (Math.abs(h) < 1e-9 ? null : limpio((f(t + h) - f(t)) / h));
  /* Diferencial: lo que sube la tangente en t cuando pasa un tiempo dt, y lo que se separa de la curva. */
  M.ds = (dt, t = 1) => limpio(c.d(t) * dt);
  M.separa = (h, t = 1) => limpio(M.ds(h, t) - M.sube(h, t));
  M.FILAS = [1, .5, .1, .01];
  /* Valores que puede tomar h al arrastrar: todos dan cuentas exactas con seis decimales o menos. */
  M.HS = []; for (let k = 1; k < 10; k++) M.HS.push(limpio(k / 1000)); for (let k = 1; k < 10; k++) M.HS.push(limpio(k / 100)); for (let k = 2; k <= 20; k++) M.HS.push(limpio(k / 20));
  M.HS.sort((a, b) => a - b);
  M.cerca = (h) => M.HS.reduce((a, v, k) => (Math.abs(v - h) < Math.abs(M.HS[a] - h) ? k : a), 0);
  /* El juego: la persona elige el margen y busca una h. «Menos de» es estricto: justo en el margen no cumple. */
  M.MARGENES = [.5, .05, .005];
  M.falta = (h) => limpio(4 - M.cociente(h));
  M.cumple = (h, m) => Math.abs(M.falta(h)) < m - 1e-9;
  /* Texto de un número: hasta seis decimales y signo menos tipográfico. */
  M.num = (v) => { const r = Math.round(v * 1e6) / 1e6; return (r < 0 ? "−" : "") + (Math.abs(r) < 1e-6 ? "0" : Math.abs(r).toFixed(6).replace(/\.?0+$/, "")); };
  /* Lo que la persona escribe: acepta coma, unidades, menos tipográfico y una división como 4/2. */
  M.leer = (txt) => {
    const q = String(txt).trim().toLowerCase().replace(/−|–/g, "-").replace(/,/g, ".").replace(/\s*(cm\s*\/\s*s|cm|s|h)\s*$/, "").replace(/÷/g, "/").replace(/\s+/g, "");
    const m = q.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/); if (!m) return null; const v = m[2] === undefined ? +m[1] : +m[1] / +m[2]; return Number.isFinite(v) ? v : null;
  };
  /* Cada pregunta numérica: respuesta, tolerancia y errores típicos con nombre. El primero que coincide gana. */
  const p = (bien, casos, tol = .0049) => ({ bien, casos, tol });
  M.preguntas = {
    cuatro1: p(2, { signo: -2, suma: 14, seis: 6, ocho: 8 }),
    cuatro2: p(-2, { signo: 2, altura: 8, doble: 16 }),
    cuatro3: p(-2, { signo: 2, junta: -3, cero: 0 }),
    cuatro4: p(-2, { signo: 2, cero: 0, uno: -3, cerca: -2.1, altura: 8 }),
    cincoa: p(-4, { signo: 4, altura: 5, uno: -5, cerca: -4.1, cerca2: -4.01, cero: 0, desdeCero: 1 }),
    cincob: p(2, { signo: -2, altura: 8, uno: 1, cerca: 1.9, cerca2: 1.99, cero: 0, desdeCero: 4 }),
    usar: p(1, { altura: 8.75, sinDos: 3.5, solo: 5, suma: 11, orden: 10, signo: -1 }),
    ds: p(1.6, { pendiente: 4, altura: 6.6, carro: 1.44, divide: 10, suma: 4.4 }),
    dif02: p(.04, { suma: 1.56, ds: .8, carro: .76, signo: -.04, coma: .4 }, .0011),
    dif01: p(.01, { suma: .79, ds: .4, carro: .39, signo: -.01, coma: .1 }, .0011),
    e1a: p(6, { altura: 8, uno: 7, cerca: 6.1, cerca2: 6.01, falta: 4, solo: 2, cero: 0 }),
    e1b: p(-2, { altura: 9, signo: 2, uno: -3, cerca: -2.1, cerca2: -2.01, falta: 8, cero: 0 }),
    e2a: p(.2, { pendiente: 2, altura: 8.2, carro: .19, divide: 20, otra: .4 }),
    e2b: p(-.4, { pendiente: -2, altura: 7.6, carro: -.44, signo: .4, divide: -10, otra: .8 })
  };
  M.juzgar = (id, v) => {
    if (v === null) return "ilegible"; const q = M.preguntas[id]; if (Math.abs(v - q.bien) <= q.tol) return "bien";
    for (const k in q.casos) if (Math.abs(v - q.casos[k]) <= .0049) return k; return "otro";
  };
  /* Cámara: qué pedazo del plano se ve con un aumento z alrededor del punto (T, S). Con z = 1 se ve todo. */
  M.vista = (z, T = 1, S = 5) => { const w = Math.min(1, Math.max(0, Math.log(z) / Math.log(3))), fx = T / 6 + (.36 - T / 6) * w, fy = S / 10 + (.45 - S / 10) * w; return { t0: T - fx * 6 / z, s0: S - fy * 10 / z, an: 6 / z, al: 10 / z }; };
  M.ajuste = (h) => Math.max(1, 1 / h);
  M.cuadro = (z) => (z < 2 ? 1 : z < 7 ? .5 : z < 18 ? .1 : z < 45 ? .05 : z < 180 ? .01 : z < 450 ? .005 : .001);
  /* Lectura protegida de lo guardado: nunca confía en la forma de los datos. */
  M.restaurar = (txt, n) => {
    const nada = { i: 0, st: {} }; let d; try { d = JSON.parse(txt); } catch { return nada; }
    if (!d || typeof d !== "object" || !Number.isInteger(d.i) || d.i < 0 || d.i >= n || !d.st || typeof d.st !== "object" || Array.isArray(d.st)) return nada;
    const st = {}; for (const k in d.st) { const q = d.st[k]; if (q && typeof q === "object" && !Array.isArray(q)) st[k] = q; } return { i: d.i, st };
  };
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
