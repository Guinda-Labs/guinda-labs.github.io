/* Cuentas y jueces del filtro pasaaltas, sin pantalla. Voltajes en V, tiempos en ms, frecuencias en Hz, R en kΩ, C en µF, corriente en mA.
   kΩ · µF = ms, y mA = µF · V/ms. La salida es el voltaje de R: v_sal = v_entr − v_C. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada, PI2 = 2 * Math.PI;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.corte = (R, C) => 1000 / (PI2 * R * C);
  /* Parte que sale: del pasaaltas (voltaje de R) y del pasabajas (voltaje de C), con el mismo corte. */
  M.parte = (f, fc) => (f ? 1 / Math.hypot(1, fc / f) : 0);
  M.baja = (f, fc) => 1 / Math.hypot(1, f / fc);
  M.adelanto = (f, fc) => Math.atan(fc / f);
  /* Suma de componentes [{ a, f }] en el instante t (ms); f = 0 es un nivel fijo. Sin fc es la entrada; con fc, la salida del pasaaltas. */
  M.suma = (s, t, fc = 0) => s.reduce((v, q) => v + (q.f ? q.a * (fc ? M.parte(q.f, fc) : 1) * Math.sin(PI2 * q.f * t / 1000 + (fc ? M.adelanto(q.f, fc) : 0)) : fc ? 0 : q.a), 0);
  /* Voltaje del capacitor de la misma suma: entrada menos salida. */
  M.capacitor = (s, t, fc) => M.suma(s, t) - M.suma(s, t, fc);
  /* Integra C dv_C/dt = (v_entr − v_C)/R paso a paso. Sirve para comprobar las fórmulas. */
  M.integra = (ent, R, C, ms, N, v0 = 0) => { const h = ms / N, d = (t, v) => (ent(t) - v) / R / C, y = [v0]; let v = v0; for (let k = 0; k < N; k++) { const t = k * h, a = d(t, v), b = d(t + h / 2, v + h * a / 2), c = d(t + h / 2, v + h * b / 2), e = d(t + h, v + h * c); v += h * (a + 2 * b + 2 * c + e) / 6; y.push(v); } return y; };

  /* La decisión: filtro activo con R1 = 10 kΩ y R2 = 200 kΩ. El movimiento se mide ya amplificado, en volts. */
  M.capacitores = [.1, .47, 1];
  M.pide = { senal: 100, minimo: .8, mov: 2, amov: .5, asen: .1, ganancia: 20, maximo: 1 };
  M.movimiento = (fc) => M.pide.ganancia * M.pide.amov * M.parte(M.pide.mov, fc);
  M.cumple = (fc) => ({ senal: M.parte(M.pide.senal, fc) >= M.pide.minimo, mov: M.movimiento(fc) <= M.pide.maximo });

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { mA: { ma: 1, "µa": 1e-3, "μa": 1e-3, ua: 1e-3, a: 1000 }, V: { v: 1, mv: 1e-3 }, Hz: { hz: 1, khz: 1000 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  M.casos = {
    tope: { nivel: 1, senal: .1, g: 20, lim: 8 }, separa: { entra: 5, vc: 3.2, R: 10 }, corte: { A: 5, R: 10, C: .1 }, factor: { fc: 150, f: 200, f2: 60 },
    ejercicio: { A: 5, fc: 150, f: 50 }, ejerciciob: { A: 4, fc: 100, f: 250 }, activo: { R1: 10, R2: 20, C: .1 }, activo2: { R1: 5, R2: 50, C: .1 }, decide: { R1: 10, R2: 200, C: .47 } };
  M.mezcla = [{ a: 2, f: 0 }, { a: 1, f: 5 }, { a: .5, f: 100 }];
  /* Circuito del paso de la mezcla: con estos valores corta en 30 Hz. */
  M.circuitoMezcla = { R: 10, C: .53 };
  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4, v1 = (x) => Math.round(x * 10) / 10;
  /* r = f_c ÷ f */
  const propio = (A, r) => p("V", v4(A / Math.hypot(1, r)), { factor: v4(1 / Math.hypot(1, r)), sinUno: v4(A / r), sinRaiz: v4(A / (1 + r * r)), sinCuadrado: v4(A / Math.sqrt(1 + r)), suma: v4(A / (1 + r)), bajas: v4(A / Math.hypot(1, 1 / r)), pierde: v4(A - A / Math.hypot(1, r)), entra: A, divide: v4(A * Math.hypot(1, r)) }, .03);
  const mov = (c, tol, otros) => { const fc = M.corte(10, c), r = fc / 2, x = M.parte(2, fc); return p("V", v4(M.movimiento(fc)), { sinGanancia: v4(x), sinVolts: v4(20 * x), sinG: v4(.5 * x), todo: 10, razon: v4(r), ...otros }, tol); };
  M.preguntas = {
    tope: p("V", 20, { sumo: 21, todo: 22, nivel: 1, limite: 8, senal: 2 }, .051),
    separa: p("V", 1.8, { suma: 8.2, capacitor: 3.2, entra: 5, corriente: .18 }, .051),
    corte: p("Hz", v1(M.corte(10, .1)), { sin: 1000, khz: .1592, inverso: 6.283, volts: 3.54, parte: .71 }, 1.5),
    factor: p("", v4(M.parte(60, 150)), { bajas: .9285, sinUno: .4, sinRaiz: .1379, suma: .2857, sinCuadrado: .5345, diagonal: 2.6926, razon: 2.5 }, .0055),
    ejercicio: propio(5, 3), ejerciciob: propio(4, .4),
    activo: p("Hz", v1(M.corte(5, .1)), { conR2: v1(M.corte(50, .1)), suma: v1(M.corte(55, .1)), paralelo: v1(M.corte(50 / 11, .1)), sin: 2000, khz: .3183, inverso: 3.1416 }, 3),
    mov1: mov(.47, .025, {}),
    c1: p("V", 3.5355, { toda: 5, mitad: 2.5, factor: .71 }, .04),
    c2: p("V", 0, { nivel: 3, amplitud: 1, mitad: 1.5, pico: 4 }, .05),
    c3: p("V", v4(2 * M.parte(100, M.corte(10, .47))), { sinGanancia: .0947, parte: .947, todo: 2, entra: .1, mov: .59 }, .025)
  };
  M.tolError = (v) => Math.max(.0051, Math.abs(v || 0) * .02);
  M.juzgar = (id, v) => { const q = M.preguntas[id]; if (v === null) return "ilegible"; if (Math.abs(v - q.bien) <= q.tol) return "bien"; let mejor = "otro", d = Infinity; for (const k in q.casos) { const e = Math.abs(v - q.casos[k]); if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; } } return mejor; };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
