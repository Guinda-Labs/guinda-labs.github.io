/* Cuentas y jueces de «Emisor común», sin pantalla.
   Voltajes en V, corrientes en mA, resistencias en kΩ (r_e y R_E1 en Ω donde se indica), tiempo en ms, C en µF.
   kΩ · µF = ms; mA ÷ µF = V/ms. V_T = 26 mV, de modo que r_e = 26 ÷ I_E sale en Ω con I_E en mA. */
(function (raiz) {
  const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
  const limpio = (v) => Math.round(v * 1e6) / 1e6 + 0; M.limpio = limpio;
  M.VCC = 12; M.VB = 1.8; M.VBE = 0.7; M.RB = 6.8 * 1.2 / 8; M.BETA = 100; M.ALFA = 100 / 101; M.VT = 0.026;
  /* Corriente de reposo del emisor con el divisor de 6.8 kΩ y 1.2 kΩ (Thévenin: 1.8 V y 1.02 kΩ). */
  M.ieDC = (RE) => (M.VB - M.VBE) / (RE + M.RB / (M.BETA + 1));
  M.re = (IE) => 26 / IE;
  /* Magnitud de ganancia: R_C en kΩ entre lo que ve la señal en el emisor, en Ω. */
  M.gan = (RC, emisorOhm) => RC * 1000 / emisorOhm;
  M.ganRE = (RC, RE) => RC / RE;
  /* Emisor común ideal de los pasos 1 a 4: Δv_C = −R_C · Δv ÷ R_E. */
  M.vcIdeal = (dv, RC, RE, vq) => vq - RC * dv / RE;
  /* Corriente de emisor con señal v en la base: V_T · ln(i / I_E) + Ru · (i − I_E) = v.
     Ru es la parte de R_E sin puentear (kΩ). Newton en u = ln(i / I_E); la función es convexa y creciente. */
  M.ie = (v, IE, Ru) => {
    if (!Ru) return IE * Math.exp(v / M.VT);
    let u = 0;
    for (let k = 0; k < 60; k++) { const e = Math.exp(u), g = M.VT * u + Ru * IE * (e - 1) - v, d = M.VT + Ru * IE * e; const du = g / d; u -= du; if (Math.abs(du) < 1e-13) break; }
    return IE * Math.exp(u);
  };
  M.vc = (v, IE, Ru, RC, vq) => vq - M.ALFA * RC * (M.ie(v, IE, Ru) - IE);
  /* Lo que baja y lo que sube v_C con una senoidal de amplitud A; asimetría = baja − sube. */
  M.onda = (A, IE, Ru, RC) => {
    const baja = M.ALFA * RC * (M.ie(A, IE, Ru) - IE), sube = M.ALFA * RC * (IE - M.ie(-A, IE, Ru));
    return { baja, sube, amp: (baja + sube) / 2, asim: baja - sube };
  };
  M.sen = (t) => Math.sin(2 * Math.PI * t); // t en ms, 1 kHz

  /* Decisión comercial de R_E1 con R_C = 4.7 kΩ y 0.02 V del sensor. */
  M.RC = 4.7;
  M.candidatos = [{ re1: 220, re2: 820 }, { re1: 100, re2: 1000 }, { re1: 10, re2: 1000 }];
  M.pide = { A: 0.02, minAmp: 0.70, maxAsim: 0.15 };
  M.fila = (c) => {
    const IE = M.ieDC((c.re1 + c.re2) / 1000), re = M.re(IE), rt = re + c.re1, g = M.gan(M.RC, rt);
    return { IE, re, rt, g, mano: g * M.pide.A, o: M.onda(M.pide.A, IE, c.re1 / 1000, M.RC), vq: M.VCC - M.ALFA * M.RC * IE };
  };
  M.cumple = (c) => { const f = M.fila(c); return { amp: f.o.amp >= M.pide.minAmp, limpia: f.o.asim <= M.pide.maxAsim }; };

  /* Circuito con C_E: integra el voltaje del capacitor v_m (RK4). C_E puentea R_E2; R_E1 queda libre.
     El emisor conduce i(v_entr − (v_m − v_mQ)) y C_E recibe i − v_m ÷ R_E2. Devuelve v_C muestreado. */
  M.integraCE = (A, IE, RE1, RE2, CE, RC, ms, N) => {
    const vmQ = IE * RE2, h = ms / N, vq = M.VCC - M.ALFA * RC * IE, sal = [];
    const d = (t, vm) => (M.ie(A * M.sen(t) - (vm - vmQ), IE, RE1) - vm / RE2) / CE;
    let vm = vmQ;
    for (let k = 0; k <= N; k++) {
      const t = k * h; sal.push(vq - M.ALFA * RC * (M.ie(A * M.sen(t) - (vm - vmQ), IE, RE1) - IE));
      const a = d(t, vm), b = d(t + h / 2, vm + h * a / 2), c = d(t + h / 2, vm + h * b / 2), e = d(t + h, vm + h * c);
      vm += h * (a + 2 * b + 2 * c + e) / 6;
    }
    return sal;
  };

  M.num = (v, d = 5) => { const r = +v.toFixed(d); return (r < 0 ? "−" : "") + String(Math.abs(r)); };
  const U = { V: { v: 1, mv: 1e-3 }, "": {} };
  M.leer = (txt, unidad = "V") => E.leer(txt, /$^/, U[unidad], limpio);

  M.casos = {
    invierte: { RC: 4, RE: 1, vq: 7.6, VE: 1.1 },
    razon_rc_re: { RC: 4, RE: 1, vq: 7.6, VE: 1.1, A: 0.1 },
    completa_re: { RCej: 4.7, RC: 3.9, RE: 1, A: 0.2, IE: 1.1 },
    ejercicio_re: { RC: 4.7, RE: 1.0, A: 0.30, IE: 1.1 },
    ejercicio_reb: { RC: 3.3, RE: 1.5, A: 0.50, IE: 1.1 / 1.5 },
    atajo_ce: { IE: 1, RC: 4.7, RE: 1.1, vq: 7.3, A: 0.01 },
    origen_re_int: { IE: 2, RC: 3.9 },
    que_se_pierde: { IE: 1, RC: 4.7, vq: 7.3 },
    re_dividida: { IE: 1.3, RE1: 100, RC: 3.6 },
    ejercicio_ce: { IE: 2.0, RE1: 47, RC: 3.3, A: 0.02 },
    ejercicio_ceb: { IE: 0.5, RE1: 68, RC: 3.9, A: 0.04 },
    recuerda1: { IE: 1, RC: 2.6, A: 0.005 },
    decide: { IE: 1, RC: 4.7, RE1: 100, RE2: 1, A: .02 },
    opamp_dentro: { gananciaInterna: 100000, limiteMA: 20 },
    recuerda: { IE: 1, RC: 2.6, A: .005 },
    simulador: { RC: 4.7, entradas: [.2, .002, .02], CE: 220, C1: 10 },
    fin: { RC: 4.7, RE1: 100, RE2: 1, A: .02 }
  };

  const p = (u, bien, casos, tol) => ({ u, bien, casos, tol }), v4 = (x) => Math.round(x * 1e4) / 1e4;
  const conRE = (RC, RE, A) => p("V", v4(M.ganRE(RC, RE) * A), {
    signo: -v4(M.ganRE(RC, RE) * A), ganancia: v4(M.ganRE(RC, RE)), invierte: v4(RE / RC * A), suma1: v4((1 + RC / RE) * A), entra: A
  }, A >= 0.4 ? 0.04 : 0.05);
  const dividida = (IE, RE1, RC, A, tol) => {
    const re = M.re(IE), g = M.gan(RC, re + RE1);
    return p("V", v4(g * A), {
      ganancia: v4(g), sinRe: v4(M.gan(RC, RE1) * A), re26: v4(M.gan(RC, 26 + RE1) * A), multiplica: v4(M.gan(RC, 26 * IE + RE1) * A),
      soloRe: v4(M.gan(RC, re) * A), unidades: v4(RC / (re + RE1) * A), signo: -v4(g * A)
    }, tol);
  };
  // Los ejercicios usan I_E nominal de 1 mA; no mezclarlo con el divisor cargado.
  const f100 = { re: 26, rt: 126, g: 4700 / 126, mano: 4700 / 126 * .02 };
  M.preguntas = {
    completa_re: p("V", 0.78, { signo: -0.78, ganancia: 3.9, suma1: 0.98, divide: v4(0.2 / 3.9), copia: 0.94 }, 0.03),
    ejercicio_re: conRE(4.7, 1.0, 0.30),
    ejercicio_reb: conRE(3.3, 1.5, 0.50),
    origen_re_int: p("", 300, { signo: -300, unidades: 0.3, sinDividir: 150, soloRe: 13, multiplica: 75 }, 5),
    re_dividida: p("", 30, { signo: -30, sinRe: 36, soloRe: 180, unidades: 0.03, soloSuma: 120 }, 0.5),
    ejercicio_ce: dividida(2.0, 47, 3.3, 0.02, 0.03),
    ejercicio_ceb: dividida(0.5, 68, 3.9, 0.04, 0.04),
    decide1: p("V", v4(f100.mano), {
      ganancia: v4(f100.g), sinRe: v4(M.gan(4.7, 100) * 0.02), soloRe: v4(M.gan(4.7, f100.re) * 0.02), unidades: v4(4.7 / f100.rt * 0.02), signo: -v4(f100.mano)
    }, 0.03),
    recuerda1: p("V", 0.5, { ganancia: 100, unidades: 0.0005, signo: -0.5, soloRe: 26 }, 0.02),
    c1: p("V", 0.92, { ganancia: 4.7, signo: -0.94, reposo: 6.9388 }, 0.035),
    c2: p("V", v4(M.gan(4.7, 26) * 0.002), { ganancia: v4(M.gan(4.7, 26)), sinCE: v4(4.7 / 1.1 * 0.002), diez: v4(M.gan(4.7, 26) * 0.02) }, 0.02),
    c3: p("V", 0.74, { ganancia: 37.3, sinRe: 0.94, sinCE: 0.085 }, 0.03)
  };

  M.tolError = (v) => (v ? Math.max(Math.min(0.0051, Math.abs(v) * 0.25), Math.abs(v) * 0.02) : 0.0051);
  M.juzgar = (id, v) => {
    const q = M.preguntas[id]; if (v === null) return "ilegible";
    if (Math.abs(v - q.bien) <= q.tol) return "bien";
    let mejor = "otro", d = Infinity;
    for (const k in q.casos) {
      const e = Math.abs(v - q.casos[k]);
      if (e <= M.tolError(q.casos[k]) && e < d) { mejor = k; d = e; }
    }
    return mejor;
  };
  M.restaurar = E.restaurar;
  if (typeof module !== "undefined") module.exports = M; else raiz.Modelo = M;
})(typeof window === "undefined" ? globalThis : window);
