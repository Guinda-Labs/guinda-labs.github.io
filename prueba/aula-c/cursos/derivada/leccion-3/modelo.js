/* Matemática, medidas y jueces de la lección 3, sin pantalla. Todo número que la lección afirma sale de aquí o se prueba contra esto. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  const limpio = (v) => Math.round(v * 1e8) / 1e8 + 0; M.limpio = limpio;
  const c = (f, d, alto = 10) => ({ f, d, alto });
  M.curvas = {
    carro: c((t) => 6 * t - t * t, (t) => 6 - 2 * t),
    otro: c((t) => (t - 3) ** 3 / 6 + 5, (t) => (t - 3) ** 2 / 2),
    tanque: c((t) => t ** 3 / 3 - 3 * t * t + 5 * t + 9, (t) => t * t - 6 * t + 5, 12),
    cualBien: c((t) => 1 + 4 * t - t * t / 2, (t) => 4 - t), cualCopia: c((t) => t + 1, () => 1), cualSigno: c((t) => 9 - 4 * t + t * t / 2, (t) => t - 4),
    c1a: c((t) => (t - 4) ** 2 / 2 + 1, (t) => t - 4), c1b: c((t) => 9 - (t - 2) ** 2 / 2, (t) => 2 - t),
    c2aBien: c((t) => t * t / 2 - 2 * t + 3, (t) => t - 2), c2aCopia: c((t) => t + 1, () => 1), c2aSigno: c((t) => 9 - (t - 2) ** 2 / 2, (t) => 2 - t),
    c2bBien: c((t) => 1 + 3 * t - t * t / 2, (t) => 3 - t), c2bCopia: c((t) => 7 - t, () => -1), c2bSigno: c((t) => 5.5 - 3 * t + t * t / 2, (t) => t - 3),
    invertido: c((t) => 12 - M.curvas.tanque.f(t), (t) => -M.curvas.tanque.d(t), 12),
    lenta: c((t) => t * t / 4 + 1, (t) => t / 2)
  };
  /* Miniaturas de cada pregunta «de regreso»: la velocidad que se ve y las tres curvas de altura. */
  M.regreso = { cual: { v: (t) => t - 4, op: { bien: "cualSigno", copia: "cualCopia", signo: "cualBien" } }, c2a: { v: (t) => t - 2, op: { bien: "c2aBien", copia: "c2aCopia", signo: "c2aSigno" } }, c2b: { v: (t) => 3 - t, op: { bien: "c2bBien", copia: "c2bCopia", signo: "c2bSigno" } } };
  /* La velocidad del paso «al revés»: no se elige miniatura, solo el instante. */
  M.alreves = { v: (t) => 4 - t };
  /* Puntos que la persona coloca abajo. tramo = segundos que dura la tangente dibujada; paso = ajuste al arrastrar, en cm/s. */
  const h = (t, o = {}) => ({ t, tramo: 1, paso: 1, ...o });
  M.puntos = {
    completa: { curva: "carro", lista: [h(4)] }, propio: { curva: "carro", lista: [h(0), h(3), h(6)] },
    tanque: { curva: "tanque", lista: [h(3, { larga: 1 }), h(0, { tramo: .5, paso: .5 }), h(6, { tramo: .5, paso: .5 })] },
    c1a: { curva: "c1a", lista: [h(0), h(4), h(6)] }, c1b: { curva: "c1b", lista: [h(0), h(2), h(6)] }
  };
  M.TOPE = 6;
  M.alturaTope = (id, j) => Math.min(Math.round(M.curvas[M.puntos[id].curva].f(M.puntos[id].lista[j].t)), M.TOPE);
  /* La tangente en t, medida en un tramo que siempre cabe entre 0 y 6 s. */
  M.tangente = (curva, t, tramo = 1) => { const q = M.curvas[curva], a = Math.min(t, 6 - tramo), m = q.d(t), y = (x) => limpio(q.f(t) + m * (x - t)); return { a, b: a + tramo, sa: y(a), sb: y(a + tramo), m: limpio(m), sube: limpio(m * tramo), y }; };
  /* Donde empieza el punto: en cero, salvo que cero sea la respuesta. */
  M.inicio = (bien) => (bien === 0 ? 3 : 0);
  /* Medidas de la figura. u = pixeles por cm arriba y por cm/s abajo: es el mismo número, y por eso la barra no cambia de tamaño.
     ap = 0: solo la gráfica de arriba, grande; ap = 1: las dos, una sobre otra. */
  M.medidas = (w, al, alto = 10, ap = 1) => {
    const movil = w < 520, izq = movil ? 60 : 72, der = movil ? 74 : 84, arr = movil ? 28 : 32, medio = movil ? 54 : 58, aba = movil ? 30 : 38;
    const junto = Math.max(8, (al - arr - medio - aba) / (alto + 12)), solo = Math.max(8, (al - arr - aba) / alto), u = solo + (junto - solo) * ap;
    const ps = Math.min((w - izq - der) / 6, junto * 2.7), x = izq + Math.max(0, (w - izq - der - 6 * ps) / 2), y1 = arr, y2 = arr + alto * u + medio;
    return { movil, x, ps, w: 6 * ps, u, alto, y1, y2, cero1: y1 + alto * u, cero2: y2 + 6 * u, fondo: y2 + 12 * u };
  };
  /* Trayecto de la barra: primero vuelve a su instante, después baja. Devuelve el corrimiento y nunca toca el tamaño. */
  M.viaje = (p) => ({ lado: Math.min(1, p / .35), baja: Math.max(0, (p - .35) / .65) });
  M.num = (v) => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  M.leer = (txt) => E.leer(txt, /\s*(cm\s*\/\s*s|cm|s)\s*$/);
  const p = (bien, casos, tol = .01) => ({ bien, casos, tol });
  M.preguntas = {
    repaso: p(2, { altura: 8, llega: 10, divide: 4 }, .0049),
    completa1: p(-2, { signo: 2, altura: 6 }),
    propio1: p(6, { altura: 0, signo: -6 }), propio2: p(0, { altura: 6 }), propio3: p(-6, { altura: 0, signo: 6 }),
    sentido: p(3, { inicio: 0, final: 6 }),
    tanque1: p(-4, { altura: 6, signo: 4, dos: -6 }), tanque2: p(5, { medio: 2.5, altura: 6, signo: -5 }), tanque3: p(5, { medio: 2.5, altura: 3, signo: -5 }),
    alreves: p(4, { inicio: 0, final: 6 }),
    c1a1: p(-4, { signo: 4, altura: 6 }), c1a2: p(0, { altura: 1 }), c1a3: p(2, { altura: 3, signo: -2 }),
    c1b1: p(2, { altura: 6, signo: -2 }), c1b2: p(0, { altura: 6 }), c1b3: p(-4, { altura: 1, signo: 4 }),
    c2a: p(2, { inicio: 0, final: 6 }), c2b: p(3, { inicio: 0, final: 6 })
  };
  M.juzgar = (id, v) => E.juzgar(M.preguntas, id, v, .0049);
  /* Los dos ceros del tanque se buscan en cualquier orden. */
  M.CEROS = [1, 5];
  M.juzgarCero = (v, ya) => (M.CEROS.includes(v) ? (ya.includes(v) ? "repite" : "bien") : v === 3 ? "tres" : v === 0 || v === 6 ? "extremo" : "otro");
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
