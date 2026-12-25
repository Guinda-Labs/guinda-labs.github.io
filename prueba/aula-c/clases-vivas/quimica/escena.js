/* La escena: una sola toma. El recipiente nunca desaparece; la cámara lo acerca, lo aparta o le pone émbolo.
   mundo = lo que la persona ha hecho; F.toma = avance de la transición; cada momento es una función de los dos. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, E = G.etiquetas, $ = (id) => document.getElementById(id);
  const W0 = M.ANCHO, H0 = M.ALTO, DUR = 9, VENT = 10, TOPE = 126, LUPA = 25, TREF = M.T_REF;
  let g, v, F, agarre = [];
  const mundo = { rec: M.crear({ n2o4: 60 }), par: { d: 0, roto: 0, tira: false, rota: false, une: 0 }, caliente: false, frio: false,
    pred: [[0, 0]], fase: "", t: 0, nace: 0, serie: [], juicio: "", cols: [], marca: [], comp: null, vioV: false, vioT: false, movio: { V: false, T: false }, quieta: 0, mez: 0, fallos: 0, dir: null, mano: null, sala0: 0, inis: 4, oyo: 0 };
  const m = () => F.L.w < 700, red = Math.round, dec = (n) => (n >= 100 ? red(n) : n >= 10 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, "")), uno = (n) => n.toFixed(1).replace(/\.0$/, ""), rec = () => mundo.rec;
  const X = (x) => v.x0 + x * v.s, Y = (y) => v.y0 + y * v.s, lista = () => F.toma > .72;

  /* ── Cámara: dónde está el recipiente, de qué tamaño, y dónde cae la gráfica ── */
  function camara() {
    const w = F.L.w, h = F.L.h, i = F.i, o = { lup: 0, gr: 0, emb: 0, ter: 0, aten: 0, reja: 0 }, gran = w >= 1700 ? 1.25 : 1;
    const caja = (x0, y0, s, gx, gy, gw, gh, mas) => ({ x0, y0, s, gx: gx ?? x0 + W0 * s, gy: gy ?? y0, gw: gw ?? 60, gh: gh ?? H0 * s, ...o, ...mas });
    if (F.sala) return m() ? caja(14, 58, (w * .42) / W0, w * .42 + 56, 58, w * .58 - 82, H0 * (w * .42) / W0, { gr: 1, reja: 1 }) : (() => { const s = Math.min((w * .33) / W0, (h * .62) / H0); return caja(w * .04, h * .16, s, w * .04 + W0 * s + w * .06, h * .16, w * .96 - 248 * gran - w * .1 - W0 * s - w * .06, H0 * s, { gr: 1, reja: 1 }); })();
    if (m()) {
      if (i < 2) { const s = (w - 40) / W0; return caja(20, i ? 70 : (h - H0 * s) / 2, s, null, null, null, null, i ? { ter: 1 } : { lup: 1 }); }
      if (i === 2) { const s = (w * .5) / W0; return caja(w * .25, 60, s, 42, 60 + H0 * s + 30, w - 124, h - H0 * s - 124, { gr: 1 }); }
      if (i === 3) { const s = Math.min((w * .74) / W0, (h * .36) / H0); return caja((w - W0 * s) / 2, 58, s, 42, 58 + H0 * s + 98, w - 140, h - H0 * s - 186, { gr: 1, aten: 1 }); }
      if (i === 4) { const s = (w - 62) / 486; return caja(16, 60, s, 42, 60 + H0 * s + 34, w - 62, h - H0 * s - 168, { gr: 1, emb: 1 }); }
      if (i === 5) { const s = Math.min((w - 62) / 486, (h * .29) / H0); return caja(16, 76, s, 42, 76 + H0 * s + 102, w - 104, h - H0 * s - 206, { gr: 1, emb: 1, ter: 1 }); }
      const s = Math.min((w * .74) / W0, (h * .36) / H0); return caja((w - W0 * s) / 2, 84, s, 54, 84 + H0 * s + 26, w - 166, h - H0 * s - 142, { gr: 1 });
    }
    if (i === 0) { const s = Math.min((w * .62) / W0, (h * .78) / H0); return caja((w - W0 * s) / 2, (h - H0 * s) / 2 + 8, s, null, null, null, null, { lup: 1 }); }
    if (i === 1) { const s = Math.min((w * .62) / W0, (h - 176) / H0); return caja((w - W0 * s) / 2, 76, s, null, null, null, null, { ter: 1 }); }
    if (i === 2) { const s = Math.min((w * .28) / W0, (h * .5) / H0); return caja(w * .05, (h - H0 * s) / 2, s, w * .42, h * .1, w * .44, h * .78, { gr: 1 }); }
    if (i === 3) { const s = Math.min((w * .46) / W0, (h - 170) / H0); return caja(w * .05, 78, s, w * .05 + W0 * s + w * .075, 78, w * .82 - W0 * s - w * .06 - 30, H0 * s, { gr: 1, aten: 1 }); }
    if (i === 4) { const s = Math.min((w * .6) / 486, (h * .48) / H0), a = 486 * s; return caja((w - a) / 2 - 20, 72, s, (w - a) / 2 - 20, 72 + H0 * s + 44, a, h - H0 * s - 188, { gr: 1, emb: 1 }); }
    if (i === 5) { const s = Math.min((w * .42) / 486, (h - 240) / H0); return caja(w * .05, 118, s, w * .05 + 486 * s + w * .09, 118, w * .82 - 486 * s - w * .05, H0 * s, { gr: 1, emb: 1, ter: 1 }); }
    const s = Math.min((w * .44) / W0, (h - 170) / H0), a = W0 * s, gw = w * .24; const x0 = (w - a - gw - 130) / 2; return caja(x0, 100, s, x0 + a + 60, 100, gw, H0 * s, { gr: 1 });
  }

  /* ── Moléculas. Sin color = contorno y enlace; café rojizo = NO₂. Atenuar nunca borra el contorno. ── */
  /* El gas absorbe luz: se mira contra un fondo claro también en el tema oscuro; si no, «oscurecer» se vería como aclarar. */
  const LUZ = { fondo: [226, 221, 217], tinta: [35, 26, 32], gas: [154, 52, 34], guinda: [122, 31, 69] }, oscuro = () => document.documentElement.dataset.tema === "oscuro", I = () => (oscuro() ? LUZ : K.color);
  const mz = K.mezcla, ti = (n, u) => mz(I().fondo, I()[n], u), aire = () => ti("gas", rec().tono);
  function bola(x, y, r, c, op) {
    const f = I().fondo.map((a, k) => a + (I().gas[k] - a) * rec().tono), q = f.map((a, k) => a + (I().gas[k] - a) * c * (.3 + .7 * op));
    g.fillStyle = `rgb(${q.map(red)})`; const b = I().tinta.map((a, k) => a + (I().gas[k] - a) * c); g.strokeStyle = mz(f, b, .42 + .5 * op); g.lineWidth = K.lim(r * .17, 1.15, 4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  }
  function par(a, b, r, tipo, u, op) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, e = r * .8, t = Math.max(1.6, r * .42), f = .42 + .5 * op;
    const c = tipo === "N2O4" ? 0 : tipo === "rompe" ? K.suave(u) : 1 - K.suave(u), L1 = (q) => [a[0] + ux * q, a[1] + uy * q], L2 = (q) => [b[0] - ux * q, b[1] - uy * q];
    if (tipo === "N2O4") K.linea(g, [L1(e), L2(e)], t, ti("tinta", f));
    else if (tipo === "rompe" && u < .5) K.linea(g, [L1(e), L2(e)], t * (1 - u), ti("tinta", f));
    else if (tipo === "une") { const q = e + (d / 2 - e) * Math.min(1, u * 2); K.linea(g, [L1(e), L1(q)], t * .8, ti("guinda", f)); K.linea(g, [L2(e), L2(q)], t * .8, ti("guinda", f)); }
    bola(a[0], a[1], r, c, op); bola(b[0], b[1], r, c, op);
  }
  function molecula(p, op) { if (op <= .02) return; const c = M.centros(p).map(([x, y]) => [X(x), Y(y)]), r = M.R * v.s; g.globalAlpha = Math.min(1, op * 3) * p.op; if (p.b < 0) bola(c[0][0], c[0][1], r, 1, op); else par(c[0], c[1], r, p.tipo, p.u, op); g.globalAlpha = 1; }
  function recipiente(op = 1) {
    const q = rec(), w = W0 * q.V * v.s, h = H0 * v.s, a = 1 - v.lup; q.tono = M.tinte(q.N - 2 * q.vis, q.V) * a;
    g.fillStyle = aire(); g.fillRect(v.x0, v.y0, w, h);
    const x1 = v.x0 + w, full = v.x0 + W0 * M.V_MAX * v.s; g.lineCap = "butt";
    if (v.emb > .02) { K.linea(g, [[x1, v.y0], [full, v.y0]], 2, K.tono("tinta", .35 * v.emb)); K.linea(g, [[x1, v.y0 + h], [full, v.y0 + h]], 2, K.tono("tinta", .35 * v.emb)); }
    K.linea(g, [[x1, v.y0], [v.x0, v.y0], [v.x0, v.y0 + h], [x1, v.y0 + h]], 2, K.tono("tinta", .8)); K.linea(g, [[x1, v.y0 - 1], [x1, v.y0 + h + 1]], 2 + 5 * v.emb, K.tono("tinta", .8));
    if (v.emb > .5) K.linea(g, [[x1, v.y0 + h / 2], [x1 + 30, v.y0 + h / 2]], 4, K.tono("tinta", .8));
    if (a > .02 && op > 0) for (const p of q.mol) if (!(q.sigue && v.aten > .5 && (p.a === q.marcado || p.b === q.marcado))) molecula(p, a * op);
  }
  const cuenta = () => { if (v.lup > .5) return; const q = rec(); K.rotulo("cuenta", v.x0 + (W0 * (v.emb > .5 ? 1 : q.V) * v.s) / 2, v.y0 - 32, `<span class="gas">NO₂&ensp;${q.no2}</span><span class="sep"></span>N₂O₄&ensp;${q.n2o4}`, "dato"); };

  /* ── Tiempo: con pausa o movimiento reducido, cada gesto salta a su resultado completo. ── */
  const anda = (dt, ritmo, cada) => { if (F.corre) { M.avanza(rec(), dt, ritmo); cada?.(dt); } };
  const salta = (s, ritmo, cada) => { if (F.corre) return; for (let k = 0; k < s * 40; k++) { M.avanza(rec(), .025, ritmo); cada?.(.025); } };
  let v0 = 1, t0 = TREF, metaV = null;
  const hacia = (V, T) => { v0 = rec().V; t0 = rec().T; metaV = [V, T]; };
  const viaja = () => { if (!metaV) return; rec().prep = true; const u = F.quieto ? 1 : K.suave(Math.min(1, F.toma / .6)); M.volumen(rec(), K.lerp(v0, metaV[0], u)); rec().T = K.lerp(t0, metaV[1], u); if (u >= 1) metaV = null; };
  const punto = (t) => { const q = rec(), n = q.N - 2 * q.vis, r = M.rapideces(q.vis, n, q.T, q.V); return { t, no2: n, n2o4: q.vis, c: M.conc(n, q.V), Q: M.Q(q.vis, n, q.V), K: M.Kc(q.T), tono: M.tinte(n, q.V), s: r.separa, u: r.une }; };

  /* ── Gráfica ── */
  const gx = (t, d = DUR) => v.gx + (t / d) * v.gw, gy = (n, tope) => v.gy + v.gh - (n / tope) * v.gh;
  function ejes(marcas, tope, titulo, log) {
    const a = K.tono("tenue", .75 * v.gr); g.lineCap = "butt"; K.linea(g, [[v.gx, v.gy - 6], [v.gx, v.gy + v.gh], [v.gx + v.gw, v.gy + v.gh]], 1.25, a); if (!lista()) return;
    for (const n of marcas) { const y = log ? log(n) : gy(n, tope); if (n) K.linea(g, [[v.gx, y], [v.gx + v.gw, y]], 1, K.tono("linea", .55)); K.rotulo("e" + n, v.gx - 8, y - 11, String(n), "nota", "-100%"); }
    if (titulo) K.rotulo("etit", v.gx + (m() ? -30 : 0), v.gy - 30, titulo, "nota", "0"); K.rotulo("etie", v.gx + v.gw, v.gy + v.gh + 6, R.tiempo, "nota", "-100%");
  }
  /* Dos rótulos al final de sus curvas, sin encimarse. */
  const dos = (x, ya, a, yb, b) => { const d = Math.max(0, 25 - Math.abs(ya - yb)) / 2, s = ya <= yb ? -1 : 1; K.rotulo("ca", x, ya + s * d - 12, a, "dato", "0"); K.rotulo("cb", x, yb - s * d - 12, b, "dato", "0"); };
  /* Columna: una bolita por molécula, de dos en dos. Su altura es la cuenta. */
  function columna(x, n, clase, op) { const uy = v.gh / TOPE, r = Math.min(2.7, clase ? uy * .82 : uy * .8); const dx = r * 2.3; for (let k = 0; k < n; k++) { const px = x + (clase ? -1 : 1) * (4 + (k % 2) * dx + r), y = v.gy + v.gh - (Math.floor(k / 2) * 2 + 1) * uy; if (clase) K.punto(g, px, y, r, K.tono("gas", op)); else { g.strokeStyle = K.tono("tinta", op * .85); g.lineWidth = r > 1.6 ? 1.1 : .8; g.beginPath(); g.arc(px, y, r * .8, 0, 7); g.stroke(); } } }

  /* ── 1 · Una pareja ── */
  function d1(dt) {
    const p = mundo.par, r = K.lerp(M.R, LUPA, v.lup), base = 2.3 * r; p.roto = K.lim(p.roto + (p.rota ? dt : -dt) * 4, 0, 1); if (F.quieto) p.roto = +p.rota;
    if (!p.tira && !p.rota) p.d += (0 - p.d) * Math.min(1, dt * 12 + (F.quieto ? 1 : 0)); if (F.i || F.sala) { p.rota = false; p.d *= .8; }
    const q = rec().pos, ax = K.lerp(q[0], W0 * .5 - base / 2, v.lup), ay = K.lerp(q[1], H0 * .5, v.lup), vib = F.corre ? Math.sin(F.reloj * 5) * .5 * v.lup : 0, a = [X(ax - vib), Y(ay)], b = [X(ax + base + p.d + vib), Y(ay)];
    g.globalAlpha = Math.min(1, v.lup * 1.4); if (p.rota) par(a, b, r * v.s, "rompe", .5 + p.roto / 2, 1); else par(a, b, r * v.s, "rompe", K.lim(p.d / 34, 0, 1) * .45 * (1 - p.roto) + p.roto * .5, 1); g.globalAlpha = 1;
    if (F.i || F.sala || !lista()) return;
    if (p.rota) { K.rotulo("na", a[0], a[1] + r * v.s + 10, "NO₂", "gas dato"); K.rotulo("nb", b[0], b[1] + r * v.s + 10, "NO₂", "dato"); } else if (p.d < 4) K.rotulo("na", (a[0] + b[0]) / 2, a[1] + r * v.s + 10, "N₂O₄", "dato");
    const pon = (d) => { p.d = K.lim(d, -4, W0 * .5 - base / 2 - LUPA - 6); if (!p.rota && p.d > 34) { p.rota = true; F.decir("rota"); suena(); } else if (p.rota && p.d < 9) { p.rota = false; p.d = 0; suena(); F.lograr(); } };
    K.asa("pareja", b[0], b[1], { etiqueta: E.pareja, min: 0, max: 120, valor: p.d, paso: p.rota ? 12 : 36, llama: !F.hecho(), texto: () => (p.rota ? "2 NO₂" : "N₂O₄"), inicia: () => { p.tira = true; agarre = [p.d]; }, mover: (dx) => pon(agarre[0] + dx / v.s), poner: pon, suelta: () => { p.tira = false; } });
  }
  const suena = () => { if (F.sonido) K.chasquido(); };

  /* ── Termómetro, pegado al fondo del recipiente ── */
  function termometro(pon, suelta) {
    if (v.ter < .05) return; const x0 = v.x0 + 24, an = W0 * v.s - 48, y = v.y0 + H0 * v.s + 30, q = rec(), x = x0 + ((q.T - M.T_MIN) / (M.T_MAX - M.T_MIN)) * an; K.linea(g, [[x0, y], [x0 + an, y]], 2, K.tono("linea", v.ter)); K.linea(g, [[x0, y], [x, y]], 4, K.tono("tinta", .8 * v.ter)); if (!lista()) return;
    if (x - x0 > 90) K.rotulo("frio", x0, y + 19, R.frio, "nota", "0"); if (x0 + an - x > 110) K.rotulo("cal", x0 + an, y + 19, R.caliente, "nota", "-100%"); K.rotulo("vtemp", x, y + 19, `${red(q.T)} K`, "dato");
    K.asa("temp", x, y, { etiqueta: E.temp, min: M.T_MIN, max: M.T_MAX, valor: q.T, paso: 5, llama: !F.hecho(), texto: (a) => red(a) + " K", inicia: () => { agarre = [q.T]; }, mover: (dx) => pon(K.lim(agarre[0] + (dx / an) * (M.T_MAX - M.T_MIN), M.T_MIN, M.T_MAX)), poner: pon, suelta });
  }
  /* ── 2 · El color ── */
  function d2(dt) {
    anda(dt, 1.8); const q = rec(), eq = M.equilibrio(q.T, q.V).no2, asentada = Math.abs(q.no2 - eq) < 5;
    const ve = () => { if (F.clave === "logro" || !asentada || q.prep) return; if (q.T > 328) mundo.caliente = true; if (q.T < 292) mundo.frio = true; if (mundo.caliente && mundo.frio) F.lograr(); else if (mundo.caliente && F.clave !== "caliente") F.decir("caliente", { no2: q.no2 }); else if (mundo.frio && F.clave !== "frio") F.decir("frio", { no2: q.no2 }); };
    if (lista()) ve(); termometro((T) => { q.T = T; }, () => { salta(14, 1.8); ve(); });
  }

  /* ── 3 · La gráfica nace del conteo ── */
  function reinicia3() { mundo.pred = [[0, 0]]; mundo.fase = "dibuja"; mundo.t = 0; mundo.cols = []; mundo.serie = []; mundo.nace = F.quieto ? 1 : 0; M.preparar(rec(), 60, 0); F.decir("inicio"); }
  /* Un enlace cuenta a la mitad de su cambio (0.2 s): el reloj de la gráfica arranca ahí. */
  const RET = -M.DUR / 2;
  const paso3 = (dt) => { mundo.t += dt; if (mundo.t < 0) return; mundo.serie.push(punto(mundo.t)); if (mundo.t >= mundo.cols.length * 1.5) mundo.cols.push([mundo.cols.length * 1.5, rec().no2, rec().n2o4]); if (mundo.t >= DUR) { mundo.fase = "fin"; mundo.juicio = mundo.pred.length > 1 ? M.juzgarTrazo(mundo.pred, M.equilibrio().no2) : "vista"; F.lograr(mundo.juicio, { no2: rec().no2, n2o4: rec().n2o4 }); } };
  function suelta3() { rec().prep = false; mundo.fase = "corre"; mundo.t = RET; mundo.serie = [punto(0)]; mundo.cols = [[0, 0, 60]]; F.decir("corre"); if (!F.corre) while (mundo.fase === "corre") { M.avanza(rec(), .025, 1); paso3(.025); } }
  function d3(dt) {
    const q = rec(), f = mundo.fase; anda(dt, f === "corre" ? 1 : f === "fin" ? 1 : 0, f === "corre" ? paso3 : null); ejes(f === "dibuja" ? [30, 60, 90, 120] : [0, 30, 60, 90, 120], TOPE, R.moleculas);
    if (F.toma > .75 && !q.prep) mundo.nace = Math.min(1, mundo.nace + (F.corre ? dt / 1.9 : 1));
    if (mundo.nace < 1) { const uy = v.gh / TOPE, r = Math.min(2.7, uy * .8); q.mol.filter((p) => p.b >= 0).forEach((p, k) => { const u = K.suave(K.lim(mundo.nace * 1.9 - (k / 60) * .9, 0, 1)); if (!u) return; const x = v.gx + 4 + (k % 2) * r * 2.3 + r, y = v.gy + v.gh - (Math.floor(k / 2) * 2 + 1) * uy; g.strokeStyle = K.tono("tinta", .85); g.lineWidth = 1.1; g.beginPath(); g.arc(K.lerp(X(p.x), x, u), K.lerp(Y(p.y), y, u), K.lerp(M.R * v.s, r * .8, u), 0, 7); g.stroke(); }); return; }
    if (f === "dibuja") columna(v.gx, 60, 0, 1);
    for (const c of mundo.cols) { columna(gx(c[0]), c[1], 1, .34); columna(gx(c[0]), c[2], 0, .3); }
    if (mundo.pred.length > 1) K.linea(g, mundo.pred.map((p) => [gx(p[0]), gy(p[1], TOPE)]), 3, K.tono("tenue", .8), f === "dibuja" ? null : [2, 8]);
    if (mundo.serie.length > 1) { const s = mundo.serie, u = s[s.length - 1], x = gx(u.t); K.linea(g, s.map((p) => [gx(p.t), gy(p.n2o4, TOPE)]), 3, K.tono("tinta", 1)); K.linea(g, s.map((p) => [gx(p.t), gy(p.no2, TOPE)]), 3.4, K.tono("gas", 1));
      if (f === "corre") { columna(x, q.no2, 1, 1); columna(x, q.n2o4, 0, 1); } K.punto(g, x, gy(u.n2o4, TOPE), 4.5, K.tono("tinta", 1)); K.punto(g, x, gy(u.no2, TOPE), 4.5, K.tono("gas", 1));
      if (lista()) dos(x + 18, gy(u.no2, TOPE), `<span class="gas">NO₂ ${q.no2}</span>`, gy(u.n2o4, TOPE), `N₂O₄ ${q.n2o4}`); }
    if (f !== "dibuja" || !lista()) return;
    const P = mundo.pred, u = P[P.length - 1], pon = (t, n) => { t = K.lim(t, 0, DUR); n = K.lim(n, 0, 120); while (P.length > 1 && P[P.length - 1][0] >= t) P.pop(); if (t > P[P.length - 1][0]) P.push([t, n]); };
    const cierra = () => { if (mundo.fase !== "dibuja") return; if (P[P.length - 1][0] >= DUR * .97) suelta3(); else if (P.length > 1) F.decir("falta"); };
    K.asa("trazo", gx(u[0]), gy(u[1], TOPE), { etiqueta: E.trazo, min: 0, max: DUR, valor: u[0], paso: .75, llama: P.length < 2, texto: () => red(u[1]) + " NO₂", inicia: () => { agarre = [gx(u[0]), gy(u[1], TOPE)]; },
      mover: (dx, dy) => pon(((agarre[0] + dx - v.gx) / v.gw) * DUR, ((v.gy + v.gh - agarre[1] - dy) / v.gh) * TOPE), poner: (t) => pon(t, P[P.length - 1][1]), sube: (s) => { const a = P[P.length - 1]; pon(a[0] + .15, a[1] + s * 5); }, suelta: cierra });
  }

  /* ── 4 · Dos rapideces que se encuentran; la marcada no para ── */
  const TR = 17;
  function reinicia4() { mundo.fase = "espera"; mundo.t = 0; mundo.serie = []; mundo.marca = []; rec().sigue = false; M.preparar(rec(), 60, 0); F.decir("inicio"); }
  const paso4 = (dt) => { const q = rec(); mundo.t += dt; if (mundo.t < 0) return; if (mundo.t <= DUR) mundo.serie.push(punto(mundo.t)); const u = mundo.serie[mundo.serie.length - 1];
    if (mundo.fase === "corre" && mundo.t > 1 && Math.abs(u.s / u.u - 1) < .035) { mundo.fase = "igual"; mundo.tI = mundo.t; q.sigue = true; M.marcar(q, q.pos[0], q.pos[1]); mundo.marca = []; F.decir("marcada"); }
    if (mundo.fase === "igual") { mundo.marca.push([mundo.t, q.unida]); while (mundo.marca[0][0] < mundo.t - VENT) mundo.marca.shift(); if (q.cambios >= 2 && !F.hecho()) F.lograr(); else if (q.cambios >= 2 && F.clave === "marcada") F.decir("logro"); } };
  function suelta4() { if (mundo.fase !== "espera") { rec().sigue = false; M.preparar(rec(), 60, 0); mundo.serie = []; mundo.marca = []; } mundo.fase = "prepara"; F.decir("corre"); if (!F.corre) { for (let k = 0; k < 200 && rec().prep; k++) M.avanza(rec(), .025, 0); arranca4(); salta(DUR + 4, 1, paso4); } }
  const arranca4 = () => { mundo.fase = "corre"; mundo.t = RET; mundo.serie = [punto(0)]; };
  function d4(dt) {
    const q = rec(), f = mundo.fase, va = f === "corre" || f === "igual"; anda(dt, va ? 1 : 0, va ? paso4 : null); if (f === "prepara" && !q.prep && Math.abs(q.vis - 60) < .1) arranca4();
    ejes([0, 5, 10, 15], TR, R.porSeg); const s = mundo.serie;
    if (lista() && !q.prep) { const u = s[s.length - 1] || punto(0), x = gx(Math.min(DUR, u.t)); if (s.length > 1) { K.linea(g, s.map((p) => [gx(p.t), gy(p.s, TR)]), 3.2, K.tono("tinta", 1)); K.linea(g, s.map((p) => [gx(p.t), gy(p.u, TR)]), 3.2, K.tono("guinda", 1)); }
      K.punto(g, x, gy(u.s, TR), 5, K.tono("tinta", 1)); K.punto(g, x, gy(u.u, TR), 5, K.tono("guinda", 1)); dos(x + 12, gy(u.s, TR) - .01, R.separan, Math.min(gy(u.u, TR), gy(0, TR) - 14), `<b>${R.unen}</b>`); }
    if (f !== "igual" || !lista()) return;
    const p = q.mol.find((a) => a.a === q.marcado || a.b === q.marcado); molecula(p, 1); const c = [X(q.pos[0]), Y(q.pos[1])], pica = (x, y) => { M.marcar(q, (x - v.x0) / v.s, (y - v.y0) / v.s); mundo.marca = []; };
    /* Historia de la marcada: arriba unida, abajo libre. */
    const x0 = v.x0 + (m() ? 34 : 62), an = v.x0 + W0 * v.s - x0, y0 = v.y0 + H0 * v.s + 24, alto = 20, tx = (t) => x0 + an - ((mundo.t - t) / VENT) * an, l = []; for (const [t, un] of mundo.marca) { const y = y0 + (un ? 0 : alto); if (l.length && l[l.length - 1][1] !== y) l.push([tx(t), l[l.length - 1][1]]); if (!l.length || l[l.length - 1][1] !== y) l.push([tx(t), y]); } if (l.length) l.push([x0 + an, l[l.length - 1][1]]); g.lineCap = "butt"; K.linea(g, l, 2.6, K.tono("tinta", 1));
    K.rotulo("unida", x0 - 10, y0 - 13, R.unida, "nota", "-100%"); K.rotulo("libre", x0 - 10, y0 + alto - 9, R.libre, "nota", "-100%");
    const d = mundo.mano || c; K.linea(g, [c, d], 1.5, K.tono("ambar", .8));
    K.asa("marcada", d[0], d[1], { etiqueta: E.marcada, min: 0, max: 119, valor: q.marcado, paso: 1, texto: () => (q.unida ? "N₂O₄" : "NO₂"), inicia: () => { agarre = c; }, mover: (dx, dy) => { mundo.mano = [agarre[0] + dx, agarre[1] + dy]; }, poner: (a) => { M.marcar(q, a >= q.marcado ? 1 : -1); mundo.marca = []; }, suelta: (tec) => { if (!tec && mundo.mano) pica(...mundo.mano); mundo.mano = null; } }).classList.add("aro");
  }

  /* ── Émbolo: se empuja la pared misma ── */
  function embolo(inicia, suelta) {
    if (!lista()) return; const q = rec(), pon = (V) => M.volumen(q, V); K.asa("embolo", v.x0 + W0 * q.V * v.s + 32, v.y0 + (H0 * v.s) / 2, { etiqueta: E.embolo, min: M.V_MIN, max: M.V_MAX, valor: q.V, paso: .05, llama: !F.hecho(), texto: (a) => red(a * 100) + " %", inicia: () => { agarre = [q.V]; inicia(); }, mover: (dx) => pon(agarre[0] + dx / (W0 * v.s)), poner: (V) => { inicia(true); pon(V); }, suelta });
  }
  const siembra = (T, V) => { mundo.t = 0; mundo.serie = []; const e = M.equilibrio(T, V), q = { no2: e.no2, n2o4: e.n2o4, c: M.conc(e.no2, V), Q: M.Kc(T), K: M.Kc(T), tono: M.tinte(e.no2, V) }; for (let k = -VENT * 10; k <= 0; k++) mundo.serie.push({ t: k / 10, ...q }); };
  const anota = (dt) => { mundo.t += dt; const s = mundo.serie; s.push(punto(mundo.t)); while (s[1].t < mundo.t - VENT) s.shift(); }, wx = (t) => v.gx + v.gw * (1 - (mundo.t - t) / VENT);
  /* ── 5 · Comprimir en dos tiempos ── */
  const paso5 = (dt) => { const c = mundo.comp; if (mundo.fase === "listo") return; anota(dt); if (mundo.fase !== "sigue") return; c.t += dt; const u = mundo.serie[mundo.serie.length - 1]; if (c.t > 2.5 && Math.abs(u.Q / u.K - 1) < .03) { mundo.fase = "listo"; c.fin = mundo.t; if (c.V < c.V0) F.lograr("logro", { no2: rec().no2, antes: c.n0 }); else F.decir("logroAbre"); } };
  const ritmo5 = () => (mundo.fase === "sostiene" ? 0 : mundo.fase === "sigue" ? (mundo.comp.t < .9 ? 0 : .4) : mundo.comp ? .1 : 1);
  function d5(dt) {
    const q = rec(); anda(dt, ritmo5(), lista() ? paso5 : null); if (!lista()) { ejes([], 1); return; } const tope = 40, s = mundo.serie, alto = m() ? 14 : 18, yb = v.gy + v.gh + 8;
    ejes([0, 20, 40], tope, R.concNo2); K.linea(g, s.map((p) => [wx(p.t), gy(p.c, tope)]), 3.4, K.tono("gas", 1)); const u = s[s.length - 1]; K.punto(g, wx(u.t), gy(u.c, tope), 5, K.tono("gas", 1));
    for (let k = 1; k < s.length; k++) { const a = Math.max(v.gx, wx(s[k - 1].t)); g.fillStyle = ti("gas", s[k].tono); g.fillRect(a, yb, wx(s[k].t) - a + .6, alto); } g.strokeStyle = K.tono("tinta", .45); g.lineWidth = 1; g.strokeRect(v.gx, yb, v.gw, alto); K.rotulo("etie", v.gx + v.gw, yb + alto + 3, R.tiempo, "nota", "-100%"); K.rotulo("franja", v.gx, yb + alto + 3, R.color, "nota", "0");
    const c = mundo.comp; if (c && mundo.fase === "listo") { const x = wx(c.t0), y = gy(Math.max(c.c0, c.pico), tope), a = c.V < c.V0; K.rotulo("esp", x - 10, a ? y - 2 : gy(c.pico, tope) - 4, a ? R.espacio : R.masEspacio, "nota", "-100%"); const xs = Math.min(x + v.gw * .2, v.gx + v.gw - 90), cur = s.filter((p) => wx(p.t) >= xs && wx(p.t) <= xs + 80).map((p) => gy(p.c, tope)); K.rotulo("sig", xs, (cur.length ? Math.min(...cur) : y) - 27, a ? R.seUnen : R.seSeparan, "nota", "0"); }
    embolo((tec) => { if (mundo.fase === "sostiene") return; /* Con flechas se empuja por pasos: todos cuentan como un mismo empujón. */ const mismo = tec && mundo.comp && (mundo.fase === "libre" || (mundo.fase === "sigue" && mundo.comp.t < 1.5)); if (!mismo) mundo.comp = { V0: q.V, n0: q.no2, c0: punto(0).c }; mundo.fase = "sostiene"; F.decir("empuja"); },
      () => { const k = mundo.comp; if (!k || mundo.fase !== "sostiene") return; k.V = q.V; if (Math.abs(q.V - k.V0) < .1) { F.decir("poco"); if (F.corre) mundo.fase = "libre"; return; } if (!F.corre) anota(.05); k.t = 0; k.t0 = mundo.t; k.pico = M.conc(q.N - 2 * q.vis, q.V); mundo.fase = "sigue"; F.decir(q.V < k.V0 ? "oscurece" : "expande"); if (!F.corre) for (let j = 0; j < 900 && mundo.fase === "sigue"; j++) { M.avanza(q, .025, ritmo5()); paso5(.025); } });
  }

  /* ── 6 · Q persigue a K ── */
  const paso6 = (dt) => { anota(dt); const u = mundo.serie[mundo.serie.length - 1], o = mundo.movio; if (mundo.fase === "mueve" || (!o.V && !o.T)) return; mundo.quieta = Math.abs(u.Q / u.K - 1) < .05 ? mundo.quieta + dt : 0; if (mundo.quieta < .7) return;
    const k = dec(u.K); if (o.V && o.T) F.decir("ambas"); else { if (o.V) mundo.vioV = true; else mundo.vioT = true; if (mundo.vioV && mundo.vioT) F.lograr("logro"); else F.decir(o.V ? "movioV" : "movioT", { k }); } mundo.movio = { V: false, T: false }; mundo.quieta = 0; };
  function d6(dt) {
    const q = rec(); anda(dt, mundo.fase === "mueve" ? .25 : .8, lista() ? paso6 : null); const yl = (n) => v.gy + v.gh * (1 - Math.log10(K.lim(n, 1, 200)) / Math.log10(200)); ejes(lista() ? [1, 10, 100] : [], 1, R.qLog, yl);
    const mueve = (c) => { if (mundo.fase !== "mueve") { mundo.fase = "mueve"; if (!mundo.movio.V && !mundo.movio.T) F.decir("espera"); } mundo.movio[c] = true; mundo.quieta = 0; }, deja = () => { mundo.fase = ""; salta(12, .8, paso6); };
    if (lista()) { const s = mundo.serie, u = s[s.length - 1]; K.linea(g, s.map((p) => [wx(p.t), yl(p.K)]), 2.4, K.tono("tenue", .9), [2, 7]); K.linea(g, s.map((p) => [wx(p.t), yl(p.Q)]), 3.4, K.tono("tinta", 1)); K.punto(g, wx(u.t), yl(u.Q), 5, K.tono("tinta", 1));
      dos(v.gx + v.gw + 12, yl(u.Q) - .01, `Q ${dec(u.Q)}`, yl(u.K), `<span style="color:var(--tenue)">K ${dec(u.K)}</span>`);
      const c = u.c.toFixed(1), d = (M.conc(u.n2o4, q.V)).toFixed(1), fr = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`; K.rotulo("ec", m() ? F.L.w / 2 : v.x0 + (486 * v.s) / 2, m() ? 24 : 34, `Q = ${fr('<span class="gas">[NO₂]²</span>', "[N₂O₄]")} = ${fr(`<span class="gas">${c}²</span>`, d)} = ${dec(u.Q)}`, "ec");
      embolo(() => mueve("V"), deja); }
    termometro((T) => { mueve("T"); q.T = T; }, deja);
  }

  /* ── 7 · Antes de soltar ── */
  const mezcla = () => M.MEZCLAS[mundo.mez % M.MEZCLAS.length];
  function prepara7(n) { mundo.mez = n; const z = mezcla(); mundo.fase = "piensa"; mundo.t = 0; mundo.serie = []; mundo.dir = null; mundo.mano = null; rec().T = z.T; M.preparar(rec(), z.n2o4, z.no2); F.decir(mundo.fallos >= 2 ? "ayuda" : mundo.casos?.size || mundo.fallos ? "inicio" : "primera"); }
  const paso7 = (dt) => { if (mundo.fase !== "corre") return; mundo.t += dt; if (mundo.t < 0) return; mundo.serie.push(punto(mundo.t)); if (mundo.t < DUR) return; mundo.fase = "fin"; const z = mezcla(), j = mundo.juicio, d = { q: dec(M.Q(z.n2o4, z.no2)), k: dec(M.Kc(z.T)), fin: rec().no2 }; if (j.acierto) { mundo.fallos = 0; (mundo.casos ||= new Set()).add(j.clave); if (mundo.casos.size > 2) F.lograr("logro", d); else F.decir(j.clave, d); } else { mundo.fallos++; F.decir(j.clave, d); } };
  function responde(dir) { mundo.dir = dir; mundo.juicio = M.juzgarSentido(mezcla(), dir); mundo.fase = "corre"; mundo.t = RET; mundo.serie = [punto(0)]; F.decir("corre"); salta(DUR + .5, 1, paso7); }
  function d7(dt) {
    const q = rec(), z = mezcla(), f = mundo.fase; anda(dt, f === "corre" || f === "fin" ? 1 : 0, paso7); if (!lista()) { ejes([], 1); return; } const y0 = gy(z.no2, z.tope), sep = K.lim(v.gh * .3, 40, 100), ly = (d) => y0 - d * Math.min(sep, d > 0 ? y0 - v.gy : v.gy + v.gh - y0 - 8), x1 = v.gx + v.gw;
    K.linea(g, [[v.gx, v.gy], [v.gx, v.gy + v.gh]], 1.25, K.tono("tenue", .75)); K.linea(g, [[v.gx, y0], [x1, y0]], 1.6, K.tono("tenue", .7), [2, 7]); K.rotulo("y0", v.gx - (f === "piensa" && !mundo.mano ? 26 : 8), y0 - 12, `<span class="gas">${z.no2}</span>`, "dato", "-100%"); K.rotulo("etie", x1, v.gy + v.gh + 6, R.tiempo, "nota", "-100%");
    const ayuda = mundo.fallos >= 2 && f === "piensa", c1 = uno(M.conc(z.no2)), c2 = uno(M.conc(z.n2o4)); K.rotulo("datos", m() ? F.L.w / 2 : (v.x0 + x1) / 2, m() ? 26 : 32, `<span class="gas">[NO₂] ${c1}</span><span class="sep"></span>[N₂O₄] ${c2}<span class="sep"></span>K ${dec(M.Kc(z.T))}${ayuda ? `<span class="sep"></span>Q ${dec(M.Q(z.n2o4, z.no2))}` : m() ? "" : "<span class=\"sep\"></span>mmol/L"}`, "dato");
    const h = mundo.mano || [0, 0], lado = (dy) => (Math.abs(dy) < sep * .4 ? 0 : dy < 0 ? 1 : -1), a = [v.gx + h[0], y0 + h[1]];
    if (f === "piensa") { for (const [d, k] of [[1, "sube"], [0, "igual"], [-1, "baja"]]) K.rotulo("op" + k, x1 + 14, ly(d) - 12, R[k], "nota", "0"); if (h[0] > 2) K.linea(g, [[v.gx, y0], a], 3, K.tono("tenue", .85));
      K.asa("dir", a[0], a[1], { etiqueta: E.dir, min: -1, max: 1, valor: h[0] > 2 ? lado(h[1]) : 0, paso: 1, confirma: true, llama: !mundo.mano, texto: (d) => R[{ "-1": "baja", 0: "igual", 1: "sube" }[d]], inicia: () => { agarre = [...h]; }, mover: (dx, dy) => { const x = K.lim(agarre[0] + dx, 0, v.gw), y = agarre[1] + dy; mundo.mano = [x, K.lim(y, ly(1) - y0, ly(-1) - y0)]; }, poner: (d) => { mundo.mano = [v.gw, ly(d) - y0]; }, sube: (s) => { const d = K.lim((mundo.mano && h[0] > 2 ? lado(h[1]) : 0) + s, -1, 1); mundo.mano = [v.gw, ly(d) - y0]; }, suelta: (tec) => { if (tec || !mundo.mano || mundo.mano[0] < v.gw * .55) return; responde(lado(mundo.mano[1])); } }); return; }
    if (mundo.dir !== null) K.linea(g, [[v.gx, y0], [x1, ly(mundo.dir)]], 3, K.tono("tenue", .8), [2, 8]);
    const s = mundo.serie, u = s[s.length - 1]; if (!u) return; K.linea(g, s.map((p) => [gx(p.t), gy(p.no2, z.tope)]), 3.4, K.tono("gas", 1)); K.punto(g, gx(u.t), gy(u.no2, z.tope), 5, K.tono("gas", 1)); K.rotulo("ca", gx(u.t) + 12, gy(u.no2, z.tope) - 12, `<span class="gas">NO₂ ${q.no2}</span>`, "dato", "0");
  }

  /* ── En el salón: veinte muestras de seis parejas; ninguna está quieta, la suma sí ── */
  const MIO = 7, TS = 14, vist = [], az = M.azar(911);
  function repartir(modo) { mundo.ant = mundo.muestras && mundo.fase !== "elige" ? suma() : null; mundo.muestras = Array.from({ length: 20 }, (_, k) => { const x = modo === "unidas" ? 6 : modo === "libres" ? 0 : k === MIO ? mundo.inis : 3 + Math.floor(az() * 4); return M.muestra(x, TS, 1 + Math.floor(az() * 2e9)); }); mundo.inis = mundo.muestras[MIO][0][1]; mundo.t = 0; }
  const nos = (k, t) => 12 - 2 * M.enMuestra(mundo.muestras[k], t), suma = () => Array.from({ length: 141 }, (_, j) => [(j * TS) / 140, mundo.muestras.reduce((a, _s, k) => a + nos(k, (j * TS) / 140), 0)]);
  function lanza() { mundo.fase = "corre"; mundo.t = 0; mundo.suma = suma(); F.decir("corre"); if (!F.corre) { mundo.t = TS; mundo.fase = "fin"; F.decir("logro"); } }
  function celda(k, x, y, an, al, x6, r) { for (let j = 0; j < 6; j++) { const id = k * 6 + j, un = j < x6; vist[id] = K.lerp(vist[id] ?? +un, +un, F.corre ? .16 : 1); const u = vist[id], ph = id * 1.7 + F.reloj * (F.corre ? .9 : 0), cx = x + an * ((j % 3) + .5) / 3 + Math.sin(ph) * an * .03, cy = y + al * (Math.floor(j / 3) + .5) / 2 + Math.cos(ph * 1.3) * al * .05, a = id * 2.4 + F.reloj * .3, s = K.lerp(r * 2.1, r * 1.15, u), p = [Math.cos(a) * s, Math.sin(a) * s]; par([cx - p[0], cy - p[1]], [cx + p[0], cy + p[1]], r, u > .97 ? "N2O4" : "rompe", 1 - u, 1); } }
  function dSala(dt) {
    if (!mundo.muestras || !lista()) { ejes([], 1); return; } if (mundo.fase === "corre" && F.corre) { mundo.t += dt; if (mundo.t >= TS) { mundo.t = TS; mundo.fase = "fin"; F.decir("logro"); } }
    const t = mundo.t, an = (W0 * v.s) / 5, al = (H0 * v.s) / 4, corre = mundo.fase !== "elige"; let tot = 0; for (let k = 0; k < 20; k++) { const x = v.x0 + (k % 5) * an, y = v.y0 + Math.floor(k / 5) * al, q = nos(k, t); tot += q; celda(k, x, y, an, al, 6 - q / 2, Math.max(1.7, an * .045)); g.strokeStyle = ti("tinta", .22); g.lineWidth = 1; g.strokeRect(x, y, an, al); }
    { const x = v.x0 + (MIO % 5) * an, y = v.y0 + Math.floor(MIO / 5) * al; g.strokeStyle = ti("tinta", 1); g.lineWidth = 2.4; g.strokeRect(x, y, an, al); }
    const media = 20 * M.mediaMuestra(), top = 240; ejes([0, 120, 240], top, m() ? "NO₂" : R.salon); if (mundo.fase === "fin" || mundo.ant) K.linea(g, [[v.gx, gy(media, top)], [v.gx + v.gw, gy(media, top)]], 2, K.tono("tenue", .8), [2, 7]);
    if (corre) { const paso = (k) => { const l = []; for (const [a, x] of mundo.muestras[k]) { if (a > t) break; const y = gy((12 - 2 * x) * 20, top); if (l.length) l.push([gx(a, TS), l[l.length - 1][1]]); l.push([gx(a, TS), y]); } l.push([gx(t, TS), l[l.length - 1][1]]); return l; }; K.linea(g, paso(MIO), 1.3, K.tono("gas", .55)); if (mundo.ant) K.linea(g, mundo.ant.map((p) => [gx(p[0], TS), gy(p[1], top)]), 2, K.tono("tenue", .5)); const l = mundo.suma.filter((p) => p[0] <= t).map((p) => [gx(p[0], TS), gy(p[1], top)]); K.linea(g, l, 4, K.tono("gas", 1)); }
    const pt = [gx(t, TS), gy(tot, top)]; K.punto(g, pt[0], pt[1], 5, K.tono("gas", 1)); K.rotulo("ca", v.x0 + (W0 * v.s) / 2, v.y0 - 30, `<span class="gas">NO₂&ensp;${tot}</span>`, "dato");
    const tel = $("telefono").getBoundingClientRect(), b = $("lienzo").getBoundingClientRect(), x0 = tel.left - b.left + (m() ? tel.width * .24 : 26), a = tel.width - 2 * (m() ? tel.width * .24 : 26), y0 = tel.top - b.top + (m() ? 62 : 96), hh = Math.min(a * .75, tel.height - (m() ? 118 : 170)), mio = nos(MIO, t); g.fillStyle = ti("tinta", 0); g.fillRect(x0, y0, a, hh); g.strokeStyle = K.tono("tinta", .8); g.lineWidth = 2; g.strokeRect(x0, y0, a, hh); celda(20, x0, y0, a, hh, 6 - mio / 2, Math.min(a * .045, hh * .07));
    const txt = K.llena(corre ? R.telCorre : R.tel, { n: corre ? mio : mundo.inis }); if ($("tel-d").textContent !== txt) $("tel-d").textContent = txt;
    const yh = y0 + hh + (m() ? 28 : 40), px = x0 + (mundo.inis / 6) * a; K.linea(g, [[x0, yh], [x0 + a, yh]], 2, K.tono("linea", 1)); for (let k = 0; k <= 6; k++) K.punto(g, x0 + (k / 6) * a, yh, 2.5, K.tono("tenue", .7));
    const pon = (n) => { n = red(K.lim(n, 0, 6)); if (n === mundo.inis && mundo.fase === "elige") return; mundo.inis = n; mundo.fase = "elige"; repartir(); mundo.t = 0; };
    K.asa("muestra", px, yh, { etiqueta: E.muestra, min: 0, max: 6, valor: mundo.inis, paso: 1, llama: !corre, confirma: true, texto: (n) => `${n} de 6`, inicia: () => { agarre = [mundo.inis]; }, mover: (dx) => pon(agarre[0] + (dx / a) * 6), poner: pon, suelta: lanza });
  }

  /* ── Montaje ── */
  const c = Math.cos, s = Math.sin, arco = (x, y, r, a = 0, b = 6.29) => Array.from({ length: 25 }, (_, k) => [x + r * c(a + ((b - a) * k) / 24), y + r * s(a + ((b - a) * k) / 24)]), curva = (f) => Array.from({ length: 40 }, (_, k) => [-.9 + (1.8 * k) / 39, f(k / 39)]);
  const dibujos = [ { pts: [...arco(-.48, 0, .42), ...arco(.48, 0, .42, Math.PI, Math.PI + 6.29)] }, { pts: [[-.9, .6], [-.9, -.6], [.9, -.6], [.9, .6], [-.9, .6]].flatMap((p, k, l) => (k < 4 ? Array.from({ length: 8 }, (_, j) => [K.lerp(p[0], l[k + 1][0], j / 8), K.lerp(p[1], l[k + 1][1], j / 8)]) : [p])) }, { abierta: true, pts: curva((u) => -.75 + 1.3 * (1 - Math.exp(-4 * u))) }, { abierta: true, pts: [...curva((u) => .15 + .7 * Math.exp(-4 * u)), null, ...curva((u) => -.05 - .8 * Math.exp(-4 * u))] }, { abierta: true, pts: curva((u) => (u < .4 ? -.6 : -.05 + .85 * Math.exp(-6 * (u - .4)))) }, { abierta: true, pts: curva((u) => .8 * Math.exp(-3 * u) * c(u * 14)) }, { abierta: true, pts: [...curva((u) => .75 * u * u), null, ...curva((u) => -.75 * u * u)] } ];
  F = K.marco({ guion: G, dibujos,
    cuadro: (dt) => {
      g = F.L.g; v = F.camara(camara()); viaja(); const q = rec(); if (F.i !== 3 || F.sala) q.sigue = false;
      const otra = F.i === 0 && !F.sala && v.lup > .99; if (!F.sala || !lista()) recipiente(F.i === 3 && mundo.fase === "igual" ? .3 : F.sala ? Math.max(0, 1 - F.toma / .7) : 1); else { q.tono = 0; recipiente(0); }
      if (F.sala) { q.tono = 0; if (F.corre) M.avanza(q, dt, 0); dSala(dt); } else { if (v.lup > .02) d1(dt); if (F.i) { [d2, d3, d4, d5, d6, d7][F.i - 1](dt); } if (F.i !== 5 && !otra && lista()) cuenta(); }
      if (lista()) K.rotulo("escala", m() ? 14 : 24, 2, F.i === 0 && !F.sala ? R.escala1 : m() ? R.escalaCorta : R.escala, "nota", "0");
      if (F.sonido && q.sucesos !== mundo.oyo && F.reloj - (mundo.son || 0) > .05) { K.chasquido(); mundo.son = F.reloj; } mundo.oyo = q.sucesos;
    },
    entrar: (i) => {
      mundo.mano = null; mundo.fase = ""; mundo.comp = null; mundo.par.tira = false; hacia(1, i === 6 ? mezcla().T : TREF); const e = M.equilibrio();
      if (i === 0) { M.preparar(rec(), 60, 0); F.decir("inicio"); } else if (i === 2) reinicia3(); else if (i === 3) reinicia4();
      else if (i === 6) { mundo.fallos = 0; prepara7(mundo.mez); hacia(1, mezcla().T); }
      else { if (rec().N !== 120) M.preparar(rec(), red(e.n2o4), 120 - 2 * red(e.n2o4)); if (i > 3) { siembra(TREF, 1); M.preparar(rec(), red(e.n2o4), 120 - 2 * red(e.n2o4)); } mundo.caliente = mundo.frio = mundo.vioV = mundo.vioT = false; mundo.movio = { V: false, T: false }; F.decir("inicio"); }
      if (F.quieto) for (let k = 0; k < 120; k++) M.avanza(rec(), .025, i === 1 ? 1.8 : 0);
    },
    salon: () => { hacia(1, TREF); mundo.inis = 4; mundo.fase = "elige"; mundo.muestras = null; repartir(); mundo.ant = null; F.decir("entra"); },
    hacer: (k) => ({ verla: suelta3, redibujar: reinicia3, soltar: suelta4, restaura: () => { siembra(TREF, 1); const e = M.equilibrio(); M.volumen(rec(), 1); M.preparar(rec(), red(e.n2o4), 120 - 2 * red(e.n2o4)); mundo.fase = ""; mundo.comp = null; F.decir("inicio"); salta(1, 0); }, otra: () => prepara7(mundo.mez + 1), unidas: () => { repartir("unidas"); lanza(); }, libres: () => { repartir("libres"); lanza(); } })[k]?.(),
  });
  rec().tono = 0; window.__escena = { mundo, F, ir: F.ir, avanza: F.avanza, get i() { return F.i; }, get clave() { return F.clave; } };
  F.arranca();
})();
