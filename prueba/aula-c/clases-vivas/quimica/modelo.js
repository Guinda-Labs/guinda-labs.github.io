/* Modelo puro: sin DOM ni reloj del navegador.
   N2O4(g) ⇌ 2 NO2(g), gas ideal. ΔrH° = +57.12 kJ/mol, ΔrS° = +175.70 J/(mol·K) (NIST-JANAF, Chase 1998), p° = 1 bar, tomados como constantes entre 280 y 340 K.
   Escala de dibujo: 3 moléculas = 1 mmol/L cuando V = 1 (60 parejas = 20 mmol/L). El tiempo está frenado: kd(315 K) = 0.25 por segundo. */
(function (raiz) {
  const M = {}, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  Object.assign(M, { R_GAS: 8.314462618, DH: 57120, DS: 175.70, P0: 100, N: 120, POR_MMOL: 3, T_MIN: 280, T_MAX: 340, T_REF: 315, V_MIN: .45, V_MAX: 1.35, ANCHO: 360, ALTO: 240, R: 5.6, KD_REF: .25, DUR: .4, ALCANCE: 46 });

  /* ── Equilibrio y rapideces ── */
  M.Kp = (T) => Math.exp(M.DS / M.R_GAS - M.DH / (M.R_GAS * T));
  M.Kc = (T) => (1000 * M.Kp(T) * M.P0) / (M.R_GAS * T);            // mmol/L
  M.K = (T) => M.Kc(T) * M.POR_MMOL;                                 // en moléculas dibujadas por unidad de volumen
  const KR = (2 * M.KD_REF) / M.K(M.T_REF);
  /* Unirse casi no necesita energía de activación: kr se toma constante y todo el efecto de T queda en kd = K·kr/2. */
  M.tasas = (T) => ({ kr: KR, kd: (KR * M.K(T)) / 2, K: M.K(T) });
  M.equilibrio = (T = M.T_REF, V = 1, N = M.N) => { const kv = M.K(T) * V, no2 = (-kv + Math.sqrt(kv * kv + 8 * kv * N)) / 4; return { no2, n2o4: (N - no2) / 2 }; };
  M.conc = (n, V = 1) => n / (M.POR_MMOL * V);                       // mmol/L
  M.Q = (n2o4, no2, V = 1) => (n2o4 > 0 ? M.conc(no2, V) ** 2 / M.conc(n2o4, V) : Infinity);
  M.rapideces = (n2o4, no2, T = M.T_REF, V = 1) => { const { kd, kr } = M.tasas(T); return { separa: kd * n2o4, une: (kr / (2 * V)) * no2 * no2 }; };
  /* Solo NO2 absorbe luz visible. La mirada cruza el recipiente en perpendicular al émbolo: el camino óptico no cambia. */
  M.tinte = (no2, V = 1) => .8 * (1 - Math.exp(-(no2 / V) * .0105));
  M.paso = (x, T, V, dt, N = M.N) => {
    if (dt <= 0) return x; const { kd, kr } = M.tasas(T), f = (a) => (kr / (2 * V)) * (N - 2 * a) ** 2 - kd * a, n = Math.ceil(dt / .025), h = dt / n;
    for (let s = 0; s < n; s++) { const a = f(x), b = f(x + (h / 2) * a), c = f(x + (h / 2) * b), d = f(x + h * c); x = lim(x + (h / 6) * (a + 2 * b + 2 * c + d), 0, N / 2); }
    return x;
  };

  /* ── Jueces ── */
  /* Trazo de NO2 [[t, n]…]: qué idea muestra frente a lo que pasa. */
  M.juzgarTrazo = (pts, real = M.equilibrio().no2) => {
    const fin = pts[pts.length - 1], en = (t) => { let a = pts[0]; for (const p of pts) { if (p[0] > t) return a[1] + ((p[1] - a[1]) * (t - a[0])) / (p[0] - a[0]); a = p; } return a[1]; };
    if (fin[1] >= 104) return "agota"; if (fin[1] - en(fin[0] * .75) > 9) return "sigue"; if (fin[1] < real - 12) return "corta"; if (fin[1] > real + 12) return "larga"; return "cerca";
  };
  /* Mezclas detenidas del último momento. Cada una desarma una idea: cantidades iguales, temperatura, mezcla ya en equilibrio, sobra NO2. */
  M.MEZCLAS = [ { id: "iguales", n2o4: 24, no2: 24, T: 315, tope: 56 }, { id: "fria", n2o4: 36, no2: 36, T: 295, tope: 64 }, { id: "quieta", n2o4: 36, no2: 45, T: 315, tope: 80 }, { id: "sobran", n2o4: 15, no2: 90, T: 315, tope: 120 } ];
  M.sentido = (z) => { const d = M.equilibrio(z.T, 1, 2 * z.n2o4 + z.no2).no2 - z.no2; return Math.abs(d) < 1.5 ? 0 : Math.sign(d); };
  M.juzgarSentido = (z, dir) => { const real = M.sentido(z), n = { "-1": "Baja", 0: "Igual", 1: "Sube" }; return { acierto: dir === real, real, clave: dir === real ? "bien" + n[real] : "era" + n[real] + "Dijo" + n[dir] }; };

  /* ── Muestras pequeñas del salón: azar molécula por molécula ── */
  M.azar = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const PAR = 6, VM = PAR / 60;
  M.PAR_MUESTRA = PAR;
  const props = (x) => { const y = 2 * (PAR - x), { kd, kr } = M.tasas(M.T_REF); return [kd * x, (kr / (2 * VM)) * y * (y - 1)]; };
  M.muestra = (x, dur, semilla) => { const r = M.azar(semilla), sal = [[0, x]]; let t = 0; for (;;) { const [a, b] = props(x); t += -Math.log(1 - r() * .999999) / (a + b); if (t > dur) return sal; x += r() * (a + b) < a ? -1 : 1; sal.push([t, x]); } };
  M.enMuestra = (s, t) => { let x = s[0][1]; for (const p of s) { if (p[0] > t) break; x = p[1]; } return x; };
  M.mediaMuestra = () => { let p = 1, z = 0, m = 0; for (let x = PAR; x >= 0; x--) { z += p; m += p * 2 * (PAR - x); if (x) p *= props(x)[0] / props(x - 1)[1]; } return m / z; };

  /* ── Recipiente de moléculas en dos dimensiones ── */
  const vel = (T, doble) => 52 * Math.sqrt(T / M.T_REF) * (doble ? Math.SQRT1_2 : 1);
  const radio = (p) => (p.b < 0 ? M.R : M.R * 2.2), viva = (p) => !p.sale;
  const unida = (p) => p.tipo === "N2O4" || (p.tipo === "rompe" && p.u < .5) || (p.tipo === "une" && p.u >= .5);
  function nace(rec, tipo, op) {
    const m = M.R * 2.4, W = M.ANCHO * rec.V; let mejor = null, dm = -1;                                  // el candidato más lejano de las demás: reparte sin amontonar
    for (let k = 0; k < 14; k++) { const x = m + rec.azar() * (W - 2 * m), y = m + rec.azar() * (M.ALTO - 2 * m); let d = Infinity; for (const p of rec.mol) d = Math.min(d, (p.x - x) ** 2 + (p.y - y) ** 2); if (d > dm) { dm = d; mejor = [x, y]; } }
    const a = rec.azar() * 6.283, s = vel(rec.T, tipo === "N2O4") * (.7 + .6 * rec.azar());
    rec.mol.push({ tipo, a: rec.sig++, b: tipo === "N2O4" ? rec.sig++ : -1, x: mejor[0], y: mejor[1], vx: Math.cos(a) * s, vy: Math.sin(a) * s, ang: rec.azar() * 6.283, w: (rec.azar() - .5) * 2.4, u: 0, espera: 0, op });
  }
  M.crear = ({ n2o4 = 60, no2 = 0, T = M.T_REF, V = 1, semilla = 17 } = {}) => {
    const rec = { T, V, N: 2 * n2o4 + no2, x: n2o4, vis: n2o4, cola: [], t: 0, mol: [], sig: 0, acS: .5, acU: .5, marcado: 0, cambios: 0, ultimo: 0, sucesos: 0, azar: M.azar(semilla) };
    for (let k = 0; k < n2o4; k++) nace(rec, "N2O4", 1); for (let k = 0; k < no2; k++) nace(rec, "NO2", 1); contar(rec); return rec;
  };
  function contar(rec) {
    let d = 0, h = null; for (const p of rec.mol) { if (p.sale) continue; if (unida(p)) d++; if (p.a === rec.marcado || p.b === rec.marcado) h = p; }
    rec.n2o4 = d; rec.no2 = rec.N - 2 * d; if (!h) { h = rec.mol.find(viva); rec.marcado = h.a; }
    const c = M.centros(h); rec.pos = h.b === rec.marcado ? c[1] : c[0]; rec.unida = unida(h);
  }
  M.centros = (p) => {
    if (p.b < 0) return [[p.x, p.y]]; const r = M.R, e = p.u * p.u * (3 - 2 * p.u);
    const s = p.tipo === "rompe" ? r * (1.18 + 1.1 * p.u) : p.tipo === "une" ? p.d0 / 2 + (r * 1.18 - p.d0 / 2) * e : r * 1.18, x = Math.cos(p.ang) * s, y = Math.sin(p.ang) * s;
    return [[p.x - x, p.y - y], [p.x + x, p.y + y]];
  };
  /* Lleva el recipiente a otra composición sin cortar: con los mismos átomos se unen o se separan; si no, entran y salen moléculas. */
  M.preparar = (rec, n2o4, no2) => {
    const N = 2 * n2o4 + no2; if (N === rec.N) { rec.prep = true; rec.x = n2o4; return; }
    for (const p of rec.mol) if (p.tipo === "une" || p.tipo === "rompe") { p.tipo = "N2O4"; p.u = 0; }
    for (const [tipo, n] of [["N2O4", n2o4], ["NO2", no2]]) { const q = rec.mol.filter((p) => p.tipo === tipo && viva(p)); for (let k = n; k < q.length; k++) q[k].sale = true; for (let k = q.length; k < n; k++) nace(rec, tipo, 0); }
    rec.N = N; rec.x = rec.vis = n2o4; rec.cola = []; contar(rec);
  };
  M.volumen = (rec, V) => { V = lim(V, M.V_MIN, M.V_MAX); const q = V / rec.V; for (const p of rec.mol) p.x = lim(p.x * q, radio(p), M.ANCHO * V - radio(p)); rec.V = V; contar(rec); };
  M.marcar = (rec, x, y) => {
    if (y === undefined) { const ids = rec.mol.filter(viva).map((p) => p.a).sort((a, b) => a - b), k = ids.findIndex((a) => a >= rec.marcado); rec.marcado = ids[(k + x + ids.length) % ids.length]; }
    else { let d = Infinity; for (const p of rec.mol) if (viva(p)) M.centros(p).forEach((c, j) => { const e = (c[0] - x) ** 2 + (c[1] - y) ** 2; if (e < d) { d = e; rec.marcado = j ? p.b : p.a; } }); }
    rec.cambios = 0; rec.ultimo = rec.t; contar(rec);
  };
  const esMarca = (rec, p) => p.a === rec.marcado || p.b === rec.marcado;
  const turno = (rec) => rec.sigue && rec.t - rec.ultimo > 2.6;    // a la marcada le toca si lleva mucho sin cambiar: solo reparte a quién, nunca cuántas
  function romper(rec) { const q = rec.mol.filter((p) => p.tipo === "N2O4" && viva(p) && (p.espera <= 0 || rec.prep)); if (!q.length) return false; const p = (turno(rec) && q.find((a) => esMarca(rec, a))) || q[Math.floor(rec.azar() * q.length)]; p.tipo = "rompe"; p.u = 0; return true; }
  function unir(rec) {
    const q = rec.mol.filter((p) => p.tipo === "NO2" && viva(p) && (p.espera <= 0 || rec.prep)); if (q.length < 2) return false;
    for (let k = 0; k < 8; k++) {
      const p = (k === 0 && turno(rec) && q.find((a) => esMarca(rec, a))) || q[Math.floor(rec.azar() * q.length)]; let o = null, d = Infinity;
      for (const a of q) { if (a === p || (a.ex === p.a && !rec.prep)) continue; const e = Math.hypot(a.x - p.x, a.y - p.y); if (e < d) { d = e; o = a; } }
      if (!o || (d > M.ALCANCE && !rec.prep)) continue;
      Object.assign(p, { tipo: "une", b: o.a, d0: Math.max(d, M.R * 2.4), ang: Math.atan2(o.y - p.y, o.x - p.x), x: (p.x + o.x) / 2, y: (p.y + o.y) / 2, vx: (p.vx + o.vx) / 2, vy: (p.vy + o.vy) / 2, w: (rec.azar() - .5) * 2, u: 0 });
      rec.mol.splice(rec.mol.indexOf(o), 1); return true;
    }
    return false;
  }
  /* dt mueve moléculas; dt·ritmo hace avanzar la reacción (0 = detenida). */
  M.avanza = (rec, dt, ritmo = 1) => {
    if (dt <= 0) return; const W = M.ANCHO * rec.V, H = M.ALTO, dr = rec.prep ? 0 : dt * ritmo; rec.t += dt; rec.x = M.paso(rec.x, rec.T, rec.V, dr, rec.N);
    rec.cola.push([rec.t, rec.x]); while (rec.cola.length && rec.cola[0][0] <= rec.t - M.DUR / 2) rec.vis = rec.cola.shift()[1];   // un enlace cuenta a la mitad de su cambio
    const nuevas = [];
    for (const p of rec.mol) {
      p.espera -= dt; p.op = lim(p.op + (p.sale ? -dt : dt) * 1.8, 0, 1);
      if (p.tipo === "rompe" || p.tipo === "une") {
        const a = p.u; p.u += dt / M.DUR; if (a < .5 && p.u >= .5) { rec.sucesos++; if (esMarca(rec, p)) { rec.cambios++; rec.ultimo = rec.t; } }
        if (p.u >= 1 && p.tipo === "une") { p.tipo = "N2O4"; p.u = 0; p.espera = .3; }
        else if (p.u >= 1) { p.u = 1; const c = M.centros(p), ux = Math.cos(p.ang), uy = Math.sin(p.ang), v = vel(rec.T) * .55, b = p.b;
          nuevas.push({ tipo: "NO2", a: b, b: -1, x: c[1][0], y: c[1][1], vx: p.vx + ux * v, vy: p.vy + uy * v, ang: 0, w: 0, u: 0, espera: .35, op: 1, ex: p.a });
          Object.assign(p, { tipo: "NO2", b: -1, x: c[0][0], y: c[0][1], vx: p.vx - ux * v, vy: p.vy - uy * v, u: 0, espera: .35, ex: b }); }
      }
    }
    rec.mol.push(...nuevas); rec.mol = rec.mol.filter((p) => !(p.sale && p.op <= 0));
    for (const p of rec.mol) {
      const v = Math.hypot(p.vx, p.vy) || 1, e = 1 + (vel(rec.T, p.b >= 0) / v - 1) * Math.min(1, dt); p.vx *= e; p.vy *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.ang += p.w * dt; const r = radio(p);
      if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } else if (p.x > W - r) { p.x = W - r; p.vx = -Math.abs(p.vx); }
      if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy); } else if (p.y > H - r) { p.y = H - r; p.vy = -Math.abs(p.vy); }
    }
    const q = rec.mol; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const p = q[i], o = q[j], d0 = (p.b < 0 ? 1.2 : 2.3) * M.R + (o.b < 0 ? 1.2 : 2.3) * M.R, dx = o.x - p.x, dy = o.y - p.y, d2 = dx * dx + dy * dy; if (d2 >= d0 * d0 || d2 < 1e-4) continue;
      const d = Math.sqrt(d2), ux = dx / d, uy = dy / d, s = (d0 - d) / 2; p.x -= ux * s; p.y -= uy * s; o.x += ux * s; o.y += uy * s;
      const vn = (o.vx - p.vx) * ux + (o.vy - p.vy) * uy; if (vn < 0) { const m1 = p.b < 0 ? 1 : 2, m2 = o.b < 0 ? 1 : 2, im = (2 * vn) / (m1 + m2); p.vx += im * m2 * ux; p.vy += im * m2 * uy; o.vx -= im * m1 * ux; o.vy -= im * m1 * uy; }
    }
    /* Cuántas cambian lo decide la ley de rapidez; aquí solo se elige cuáles. */
    let n = 0; for (const p of rec.mol) if (viva(p) && (p.tipo === "N2O4" || p.tipo === "une")) n++; const meta = Math.round(rec.x);
    while (n > meta && romper(rec)) { n--; rec.acS = Math.max(0, rec.acS - 1); } while (n < meta && unir(rec)) { n++; rec.acU = Math.max(0, rec.acU - 1); }
    if (rec.prep && n === meta) rec.prep = false;
    const r = M.rapideces(rec.x, rec.N - 2 * rec.x, rec.T, rec.V); rec.acS = Math.min(2.5, rec.acS + r.separa * dr); rec.acU = Math.min(2.5, rec.acU + r.une * dr);
    if (rec.acS >= 1 && rec.acU >= 1 && n === meta && unir(rec)) { rec.acU--; if (romper(rec)) rec.acS--; }
    contar(rec);
  };
  raiz.Modelo = M; if (typeof module !== "undefined") module.exports = M;
})(typeof window === "undefined" ? globalThis : window);
