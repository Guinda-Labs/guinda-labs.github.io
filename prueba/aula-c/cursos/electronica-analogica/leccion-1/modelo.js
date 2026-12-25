/* Cuentas, dinámica y jueces de la lección 1, sin pantalla. Voltajes en V, resistencias en kΩ, corrientes en µA.
   El amplificador no sigue un guion: su salida se mueve porque sus entradas difieren (M.paso). */
(function (raiz) {
  const M = {};
  M.A = 100000; M.LIM = 8; M.FUENTE = 9;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.divisor = (v, r1, r2) => v * r1 / (r1 + r2);
  M.corriente = (v, r) => limpio(v / r * 1000);
  M.ganancia = (r1, r2) => 1 + r2 / r1;
  M.ideal = (e, r1, r2) => limpio(e * M.ganancia(r1, r2));
  /* Reposo con realimentación negativa: v = A(e − βv), dentro del límite. */
  M.equilibrio = (e, r1, r2) => lim(M.A * e / (1 + M.A * r1 / (r1 + r2)), -M.LIM, M.LIM);
  M.entradas = (v, c) => { const vm = M.divisor(v, c.r1, c.r2); return c.cruz ? { mas: vm, menos: c.e } : { mas: c.e, menos: vm }; };
  /* Dinámica declarada: un polo. La salida va hacia A(v₊ − v₋), con rapidez máxima, y se detiene en ±8 V.
     TAU y RAPIDEZ se eligieron para poder verlo; un amplificador real tarda microsegundos. */
  M.TAU = M.A * .125; M.RAPIDEZ = 3;
  M.tasa = (v, c) => { const q = M.entradas(v, c); return lim((M.A * (q.mas - q.menos) - v) / M.TAU, -M.RAPIDEZ, M.RAPIDEZ); };
  M.paso = (v, c, dt) => lim(v + M.tasa(v, c) * dt, -M.LIM, M.LIM);
  M.quieto = (v, c) => Math.abs(M.tasa(v, c)) < .002 || (Math.abs(v) >= M.LIM && Math.sign(M.tasa(v, c)) === Math.sign(v));
  M.correr = (v, c, s) => { for (let k = 0; k < s * 240; k++) v = M.paso(v, c, 1 / 240); return v; };
  /* Texto de un número: hasta cinco decimales y signo menos tipográfico. */
  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  /* Lo que la persona escribe: coma o punto, unidades (convierte mV, mA, Ω) y una división como 12/4. */
  const U = { V: { v: 1, mv: 1e-3 }, "kΩ": { "kω": 1, k: 1, kohm: 1, kohms: 1, "ω": 1e-3, ohm: 1e-3, ohms: 1e-3 }, "µA": { "µa": 1, "μa": 1, ua: 1, ma: 1e3, a: 1e6 } };
  M.leer = (txt, unidad = "V") => {
    const q = String(txt).trim().toLowerCase().replace(/−|–/g, "-").replace(/,/g, ".").replace(/÷/g, "/").replace(/ω/g, "ω").replace(/\s+/g, ""), m = q.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?([a-zµμω]*)$/);
    if (!m) return null; const f = m[3] ? U[unidad][m[3]] : 1; if (!f) return null; const v = (m[2] === undefined ? +m[1] : +m[1] / +m[2]) * f; return Number.isFinite(v) ? limpio(v) : null;
  };
  /* Casos numéricos: datos, respuesta y errores típicos con nombre. El primero que coincide gana. */
  const p = (u, bien, casos, tol = .0051) => ({ u, bien, casos, tol });
  M.casos = {
    completa: { e: .3, r1: 10, r2: 40 }, elige: { e: .25, r1: 10, r2: 110, sal: 3 }, eligeb: { e: .25, r1: 10, r2: 50, sal: 1.5 },
    limite: { e: 3, r1: 10, r2: 30 }, limiteb: { e: -3, r1: 10, r2: 30 }, cambiadas: { e: .6, r1: 30, r2: 10 }, cambiadasb: { e: .4, r1: 20, r2: 10 }
  };
  M.preguntas = {
    divisor: p("V", 1, { arriba: 3, mitad: 2, todo: 4, tercio: 4 / 3 }),
    jala: p("V", 2, { entre: .125, soloR2: 1.5, meta: .5, antes: 4 }),
    corr: p("µA", 30, { conR2: 7.5, total: 6, mili: .03 }),
    r2: p("V", 1.2, { conR1: .3, corr: 30 }),
    sal: p("V", 1.5, { falta: 1.2, entrada: .3 }),
    elige: p("kΩ", 110, { uno: 120, ganancia: 12, razon: 11, reves: 10 / 12 }, .51),
    eligeb: p("kΩ", 50, { uno: 60, ganancia: 6, razon: 5, reves: 10 / 6 }, .26),
    limite: p("V", 8, { ideal: 12, fuente: 9, entrada: 3, signo: -8 }), limiteb: p("V", -8, { ideal: -12, fuente: -9, entrada: -3, signo: 8 }),
    cambiadas: p("V", .8, { cuatro: 2.4, soloR2: .2, reves: 1.8, entrada: .6 }), cambiadasb: p("V", .6, { cuatro: 1.2, soloR2: .2, reves: .8, entrada: .4 }),
    umbral: p("V", 2, { salida: 8, corrida: 2.5, multiplica: 32, fuente: 2.25 })
  };
  M.juzgar = (id, v) => {
    if (v === null) return "ilegible"; const q = M.preguntas[id]; if (Math.abs(v - q.bien) <= q.tol) return "bien";
    for (const k in q.casos) if (Math.abs(v - q.casos[k]) <= .0051) return k; return "otro";
  };
  /* Lectura protegida de lo guardado: nunca confía en la forma de los datos. */
  M.restaurar = (txt, n) => {
    const nada = { i: 0, st: {} }; let d; try { d = JSON.parse(txt); } catch { return nada; }
    if (!d || typeof d !== "object" || !Number.isInteger(d.i) || d.i < 0 || d.i >= n || !d.st || typeof d.st !== "object" || Array.isArray(d.st)) return nada;
    const st = {}; for (const k in d.st) { const q = d.st[k]; if (q && typeof q === "object" && !Array.isArray(q)) st[k] = q; } return { i: d.i, st };
  };
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
