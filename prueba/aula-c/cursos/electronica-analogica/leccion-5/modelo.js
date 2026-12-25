/* Cuentas y jueces de la lección 5, sin pantalla. Voltajes en V, resistencias en kΩ, corrientes en mA (V ÷ kΩ).
   Primera etapa: v_a –R– (−1) –R_G– (−2) –R– v_b. Cada amplificador recibe su señal en + e iguala su −. Después, un diferencial de ganancia g2.
   rg = Infinity: R_G desconectada. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  M.A = 100000; M.LIM = 8; M.FUENTE = 9;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.ganancia = (c) => 1 + 2 * c.r / c.rg;
  M.corriente = (c) => (c.v2 - c.v1) / c.rg;
  /* Sin límite: la recta pasa por v_1 y v_2 y sigue a los dos lados. */
  M.ideal = (c) => { const d = M.corriente(c) * c.r, a = limpio(c.v1 - d), b = limpio(c.v2 + d); return { a, b, sep: limpio(b - a), sal: limpio((c.g2 || 1) * (b - a)) }; };
  /* Reposo con ganancia A y salidas de ±8 V. Cada salida se despeja con la otra fija; la vuelta converge porque R < R + R_G. */
  M.etapa = (c) => {
    const k = c.r / (2 * c.r + c.rg), una = (v, otra) => lim(M.A * (v - k * otra) / (1 + M.A * (1 - k)), -M.LIM, M.LIM); let a = lim(c.v1, -M.LIM, M.LIM), b = lim(c.v2, -M.LIM, M.LIM);
    for (let j = 0; j < 600; j++) { const a0 = a, b0 = b; a = una(c.v1, b); b = una(c.v2, a); if (Math.abs(a - a0) + Math.abs(b - b0) < 1e-12) break; }
    const i = (b - a) / (2 * c.r + c.rg); return { a, b, n1: a + i * c.r, n2: b - i * c.r, i, sep: b - a, sal: lim((c.g2 || 1) * (b - a), -M.LIM, M.LIM) };
  };
  /* Ganancia más grande que cabe: del centro al límite queda la mitad de la separación de salida. */
  M.cabe = (centro, sep) => limpio(2 * (M.LIM - Math.abs(centro)) / sep);
  M.HZ = 60; M.TA = 1000 / 240; M.zumbido = (t, pico = 1) => pico * Math.sin(2 * Math.PI * M.HZ * t / 1000);

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, "kΩ": { "kω": 1, k: 1, kohm: 1, kohms: 1, "ω": 1e-3, ohm: 1e-3, ohms: 1e-3 }, "": { veces: 1, x: 1 } };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  const c = (v1, v2, r = 20, rg = 10, o = {}) => ({ v1, v2, r, rg, ...o });
  M.casos = {
    base: c(1, 1.4), repaso: c(1, 1.3), seguidores: c(1, 1.4, 20, Infinity), puente: c(.4, 1), empina: c(1, 1.4, 20, 20), juntas: c(1, 1.4), metodo: c(1, 1.4), completa: c(.5, 1.1, 20, 20), alreves: c(1, 1.4, 20, 8),
    elige: c(1.1, 1.3, 20, 5), eligeb: c(-.8, -.4, 30, 10), techo: c(1.5, 2.5), cabe: c(4.75, 5.25, 22, 4), decide: c(5.8, 6.2, 18, 4), decideb: c(4.85, 5.15, 19, 2),
    ejercicio: c(1.6, 1.3, 30, 20), ejerciciob: c(-1, -1.4, 30, 15), recuerda: c(1, 1.2, 30, 10), abierta: c(1, 1.2, 30, Infinity) };
  M.RANGO = { repaso: [-1, 2], seguidores: [0, 2], puente: [-2, 4], empina: [-1, 3.5], juntas: [-3, 4], metodo: [-1, 3], completa: [-.5, 2], alreves: [-.5, 3], elige: [-.5, 3], eligeb: [-2.5, 1.5], techo: [-2, 10], cabe: [0, 9], decide: [0, 9], decideb: [0, 9], ejercicio: [-.5, 2.5], ejerciciob: [-2.5, .5], recuerda: [-.5, 2.5], paraque: [-1, 3], simulador: [-1, 3], fin: [-1, 3] };
  const p = (u, bien, casos, tol = .0051) => ({ u, bien, casos, tol });
  M.preguntas = {
    repaso: p("V", 1.2, { signo: -1.2, uno: 1.5, soloV2: 5.2, separa: .3, reves: .075 }),
    seguidores: p("V", .4, { cuatro: 1.6, cero: 0, suma: 2.4, signo: -.4, sola: 1.4 }),
    puente: p("V", .6, { cero: 0, suma: 1.4, signo: -.6, sola: 1, sola1: .4 }),
    completa: p("V", 1.8, { dos: 1.2, separa: .6 }),
    vb: p("V", 1.7, { separa: 1.8, solo: .6, baja: .5, entera: 2.9 }),
    elige: p("kΩ", 5, { uno: 40 / 9, unaR: 2.5, razon: 8, ganancia: 9, reves: 320 }, .101), eligeb: p("kΩ", 10, { uno: 60 / 7, unaR: 5, razon: 6, ganancia: 7, reves: 360 }, .101),
    cabe: p("", 12, { mitad: 6, producto: 3, reves: 1 / 12, sinComun: 16 }, .101),
    decide: p("", 10, { mitad: 5, sinComun: 20, todo: 40, maxima: 4, margen: 2 }, .101), decideb: p("", 20, { mitad: 10, sinComun: 8 / .3, todo: 16 / .3, maxima: 6, margen: 3 }, .101),
    ejercicio: p("V", -1.2, { signo: 1.2, sinUno: -.9, unaR: -.75, separa: -.3 }), ejerciciob: p("V", -2, { signo: 2, sinUno: -1.6, unaR: -1.2, separa: -.4 }),
    recuerda: p("", 7, { sinUno: 6, unaR: 4, reves: 1 + 1 / 6 }, .051),
    abierta: p("V", .2, { antes: 1.4, cero: 0, suma: 2.2 }),
    c1: p("V", 2, { unaR: 1.2, sinUno: 1.6, separa: .4 }), c2: p("V", 3.6, { igual: 2, sinUno: 3.2 }), c3: p("V", 8, { ideal: 8.5, fuente: 9, salida: 3.6, centro: 6.7 }, .051)
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .025);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
