/* La escena: UNA línea, la membrana, vista por una cámara que cambia. Su altura es el voltaje; hacia la derecha, el tiempo; hacia el fondo, el axón.
   mundo = lo que la persona tocó; F.i = momento; tn = milisegundos del modelo. Cada cuadro se dibuja con esos tres.
   Ámbar = lo que se agarra o hizo la persona; tinta = la membrana; guinda = canales de sodio; gris punteado = una meta. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, E = G.etiquetas, $ = (id) => document.getElementById(id);
  const REP = M.REPOSO, D1 = 15, CM = 12, NC = 120, TV = 18, T6 = 40, f1 = (v) => v.toFixed(1), uni = K.llena, amb = (s) => `<span class="v">${s}</span>`;
  const U = M.umbral(1e-6)[1];
  const mundo = { demo: 0, sale: false, tira: 0, jala: false, cabe: 0, tuyo: 0, falla: {},
    marca: 0, puesta: false, intentos: [], act: null, par: null,
    dV: 7, cimas: new Map(), ta: 26, dVb: D1, movio: false, I: 4, cuentas: new Set(),
    e5: 0, v5: "reposo", borde: 1, e6: 0, v6: "reposo", ta6: 0, apuesta: null, sala0: 0, libres: 0 };
  /* El empujón chico que la línea hizo sola al abrir es la primera huella del momento 2. */
  mundo.intentos.push({ dV: 3, r: M.responde({ T: 14, empujones: [{ t: 0, dV: 3 }] }), fuego: false, visto: true, demo: true });
  let tn = 0, g = null, v = null, F = null, viva = M.quieta(), hist = [], resto = 0, agarre = [0, 0], ultimoV = REP, manos = false;

  /* ── Cálculo, solo cuando algo cambia ── */
  const memo = new Map(), calc = (k, firma, f) => { const a = memo.get(k); if (a && a.firma === firma) return a.r; const r = f(); memo.set(k, { firma, r }); return r; };
  const r2 = () => calc("r2", mundo.dV.toFixed(2), () => M.responde({ T: 14, cada: .04, empujones: [{ t: 0, dV: mundo.dV }] }));
  const T3 = 40, r3 = () => calc("r3", mundo.ta.toFixed(1) + "|" + mundo.dVb.toFixed(1), () => M.responde({ T: T3, empujones: [{ t: 0, dV: D1 }, { t: mundo.ta, dV: mundo.dVb }] }));
  const r4 = () => calc("r4", mundo.I.toFixed(1), () => M.responde({ T: 100, I: mundo.I, dt: .025 }));
  const r5 = () => calc("r5", mundo.e5.toFixed(1) + "|" + mundo.borde.toFixed(3), () => M.cable({ n: NC, dx: CM / NC, T: TV, empujones: [{ t: 0, de: 0, a: 4, dV: mundo.e5 }], puertas: (i) => (i / (NC - 1) <= mundo.borde ? 1 : 0) }));
  const r6 = () => calc("r6", mundo.e6.toFixed(1) + "|" + mundo.ta6.toFixed(1), () => M.cable({ n: NC, dx: CM / NC, T: T6, empujones: [{ t: 0, de: 0, a: 4, dV: mundo.e6 }, { t: mundo.ta6, de: NC - 5, a: NC - 1, dV: mundo.e6 }] }));
  const TS = 44, NT = 30, PT = 10, MIO = 12, ruido = (k) => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s); };
  const libre = (j) => (j === MIO ? mundo.libres : mundo.sala0 > .8 + ruido(j + 5) * 4 || F.quieto ? 1 : 0);
  const rs = () => { const p = Array.from({ length: NT }, (_, j) => libre(j)); return calc("rs", p.map((x) => x.toFixed(2)).join(), () => M.cable({ n: NT * PT, dx: .15, T: TS, dt: .05, cada: .2, empujones: [{ t: 0, de: 0, a: 4, dV: 70 }], puertas: (i) => p[Math.floor(i / PT)] })); };
  const VEL = M.velocidad(M.cable({ n: NC, dx: CM / NC, T: TV, dt: .01, empujones: [{ t: 0, de: 0, a: 4, dV: 40 }] }), 40, 90);
  const datos = { vel: Math.round(VEL), cm: CM, umbral: f1(U) };

  /* ── Cámara ── x0: instante del empujón · kx: px por ms · y0: reposo · lk: log de px por mV · dx, dy: hacia dónde queda el fondo del axón */
  function camara() {
    const w = F.L.w, h = F.L.h, m = w < 700, c = (x0, kx, y0, ky, dx = 0, dy = 0) => ({ x0, kx, y0, lk: Math.log(ky), dx, dy });
    if (F.sala) return m ? c(w * .03, (w * .8) / TS, h * .4, (h * .11) / 105, w * .13, h * .28) : c(w * .05, (w * .56) / TS, h * .93, (h * .25) / 105, w * .1, h * .6);
    const lleno = (h * .62) / 105;
    switch (F.i) {
      case 0: return c(w * .62, (w * .62) / (m ? 16 : 26), h * .76, lleno);
      case 1: return c(w * .16, (w * .8) / 11, h * .74, (h * .6) / 15);
      case 2: return c(w * (m ? .16 : .2), (w * (m ? .8 : .66)) / 11, h * .79, lleno);
      case 3: return c(w * .1, (w * .86) / T3, h * .68, (h * .54) / 105);
      case 4: return c(w * .12, (w * .83) / 100, h * .62, (h * .46) / 105);
      case 6: return c(w * (m ? .1 : .16), (w * (m ? .84 : .7)) / (mundo.v6 === "libre" ? T6 : TV), h * .9, (h * .22) / 105, 0, h * .62);   // sin sesgo: ida y vuelta deben verse iguales
      default: return c(w * (m ? .08 : .13), (w * (m ? .68 : .6)) / TV, h * .9, (h * .22) / 105, w * (m ? .12 : .14), h * .62);
    }
  }
  const px = (t, s = 0) => v.x0 + t * v.kx + s * v.dx, py = (V, s = 0) => v.y0 - (V - REP) * v.ky - s * v.dy;
  /* Una serie es V(k), na(k) cada `cada` ms: igual para un tramo solo que para un pedazo del cable. */
  const serie = (r, i) => (i === undefined ? { cada: r.cada, n: r.V.length - 1, V: (k) => r.V[k], na: (k) => r.na[k] } : { cada: r.cada, n: r.filas - 1, V: (k) => r.V[k * r.n + i], na: (k) => r.na[k * r.n + i] });
  const en = (s, t) => { const u = K.lim(t / s.cada, 0, s.n), k = Math.min(s.n - 1, Math.floor(u)); return K.lerp(s.V(k), s.V(k + 1), u - k); };
  const tinte = (na) => K.lim(na / .16, 0, 1);

  /* ── El protagonista no se cambia: la línea que se veía se transforma en la que sigue, después de que la cámara llega ── */
  let vieja = null, vista = null; const LISO = { cada: 100, n: 1, V: () => REP, na: () => 0 };
  const cambio = () => (vieja && F.toma < 1 && !F.quieto ? K.suave(K.lim((F.toma - .55) / .43, 0, 1)) : 1);
  const guarda = () => { const s = vista; if (!s) { vieja = null; return; } const n = Math.min(1000, Math.floor((s.n * s.cada) / .1)), a = new Float32Array(1001).fill(REP), b = new Float32Array(1001); for (let k = 0; k <= n; k++) { a[k] = en(s, k * .1); b[k] = s.na(Math.min(s.n, Math.round((k * .1) / s.cada))); } vieja = { V: a, na: b }; };
  function mezcla(s) { vista = s; const u = cambio(); if (u >= 1) return s; const n = Math.min(1000, Math.max(Math.round((s.n * s.cada) / .1), Math.round((F.L.w - v.x0) / v.kx / .1))), T = s.n * s.cada;
    return { cada: .1, n, V: (k) => K.lerp(vieja.V[Math.min(1000, k)], k * .1 <= T ? en(s, k * .1) : REP, u), na: (k) => K.lerp(vieja.na[Math.min(1000, k)], k * .1 <= T ? s.na(Math.min(s.n, Math.round((k * .1) / s.cada))) : 0, u) }; }
  function residuo() { vista = LISO; const u = cambio(); if (u >= 1) return; const [p, q] = puntos({ cada: .1, n: 1000, V: (k) => K.lerp(vieja.V[k], REP, u), na: (k) => vieja.na[k] * (1 - u) }, 0, Math.min(100, (F.L.w + 20 - v.x0) / v.kx)); pinta(p, q, GR(), 1 - .85 * u); }
  const pinta = (p, q, an, u) => { K.linea(g, p, an, K.tono("tinta", u)); let tr = null, m = 0; for (let k = 0; k <= p.length; k++) { if (k < p.length && q[k] > .06) { (tr ??= []).push(p[k]); m = Math.max(m, q[k]); } else if (tr) { K.linea(g, tr, an, K.tinte("tinta", "guinda", Math.min(1, m * 1.4), u)); tr = null; m = 0; } } };

  function puntos(s, a, b, prof = 0, salto = 0) {   // con el salto vertical del empujón al principio
    const p = [], q = [], k0 = Math.max(0, Math.ceil(a / s.cada)), k1 = Math.min(s.n, Math.floor(b / s.cada + 1e-6));
    if (salto && a <= 0) { p.push([px(0, prof), py(s.V(0) - salto, prof)]); q.push(0); }
    for (let k = k0; k <= k1; k++) { p.push([px(k * s.cada, prof), py(s.V(k), prof)]); q.push(tinte(s.na(k))); }
    if (b > k1 * s.cada && k1 < s.n) { p.push([px(b, prof), py(en(s, b), prof)]); q.push(q[q.length - 1] || 0); }
    return [p, q];
  }
  const GR = () => (F.L.w < 700 ? 4 : F.L.w > 1600 ? 7 : 5), MEC = 1.5;
  const cabeza = (x, y) => K.punto(g, x, y, GR() * .5 + 2.5, K.tono("tinta", 1));
  /* Lo que pasó antes del empujón: reposo, o la tira del primer momento alisándose mientras se va hacia la izquierda. */
  function antes(tono = .3) { const u = cambio(); if (F.antes === 0 && u < 1 && hist.length) { const n = hist.length; K.linea(g, hist.map((q, k) => [v.x0 - (n - 1 - k) * .1 * v.kx, py(K.lerp(q.V, REP, u))]), GR(), K.tono("tinta", K.lerp(.6, tono, u))); } else K.linea(g, [[-10, v.y0], [v.x0, v.y0]], GR(), K.tono("tinta", tono)); }
  const piso = () => K.linea(g, [[v.x0, v.y0], [F.L.w + 10, v.y0]], MEC, K.tono("linea", 1));
  const flecha = (x, V0, V1, col = "ambar", u = 1) => { if (Math.abs(V1 - V0) > .05) K.linea(g, [[x, py(V0)], [x, py(V1)]], 2.5, K.tono(col, u)); };
  const meta = (x0, x1, y) => K.linea(g, [[x0, y], [x1, y]], 2, K.tono("tenue", .9), [5, 6]);
  function trazo(s0, o = {}) {   // recorrido tenue, estela y punto: siempre igual
    const s = mezcla(s0), T = s0.n * s0.cada, [a, b] = puntos(s, 0, s.n * s.cada, 0, o.salto), base = .34, u = cambio(); pinta(a, b, GR(), K.lerp(.7, base, u));
    if (u < 1) return; const t = Math.min(tn, T), [p, q] = puntos(s, t - (o.largo ?? 8), t, 0, o.salto); K.estela(g, p, GR(), "tinta", base, q); cabeza(px(t), py(en(s, t)));
  }
  const escala = (ms, y) => { if (F.toma < .95) return; const x1 = F.L.w * .95 - (F.sala && F.L.w >= 700 ? F.L.w * .3 : 0), x0 = x1 - ms * v.kx; K.linea(g, [[x0, y], [x1, y]], MEC, K.tono("tenue", .8)); K.rotulo("escala", x1, y + 4, ms + " ms", "nota", "-100%"); };
  const ciclo = (dt, vel, T, pausa = 6) => { if (!F.corre) { tn = T; return; } if (cambio() < 1) { tn = 0; return; } tn += dt * vel; if (tn > T + pausa) tn = 0; };
  const oye = (V) => { if (F.sonido && ultimoV < 0 && V >= 0) K.chasquido(); ultimoV = V; };
  const cuenta = (k) => (mundo.falla[k] = (mundo.falla[k] || 0) + 1);

  /* ── 1 · Un empujón: la membrana en vivo ── */
  function d0(dt) {
    const w = F.L.w, h = F.L.h, vel = mundo.sale && mundo.tuyo && mundo.desde < 5 ? 3 : 6.5, rep = F.toma < 1 && vieja;
    if (!mundo.cabe) { mundo.cabe = (h * .56) / 20; }
    if (mundo.demo < 1) demo(dt); else if (!mundo.jala && F.corre) avanzaViva(dt * vel);
    /* La cámara empieza muy cerca y solo se aleja si la membrana ya no cabe: así se ve cuánto puso ella. */
    const alto = (F.corre ? viva[0] : hist.reduce((x, q) => Math.max(x, q.V), viva[0])) - REP + (mundo.jala ? mundo.tira : 0); if (mundo.sale) mundo.cabe = Math.min(mundo.cabe, Math.max(v.ky, (h * .62) / Math.max(1, alto))); v.ky = Math.max(v.ky, mundo.cabe);
    const n = hist.length, p = [], q = [], X = (k) => v.x0 - ((n - 1 - k) * .1 + resto) * v.kx;
    for (let k = 0; k < n; k++) { const x = X(k); if (x < -20) continue; if (hist[k].salto) { p.push([x, py(hist[k].V - hist[k].salto)]); q.push(0); } p.push([x, py(hist[k].V)]); q.push(tinte(hist[k].na)); }
    p.push([v.x0, py(viva[0])]); q.push(tinte(M.abiertas(viva))); if (n && X(0) > 0) K.linea(g, [[-10, v.y0], [X(0), py(hist[0].V - (hist[0].salto || 0))]], GR() * .6, K.tono("tinta", .34)); if (!n) antes(.34);
    K.linea(g, [[v.x0, v.y0], [w + 10, v.y0]], MEC, K.tono("linea", 1)); if (rep) residuo(); vista = LISO; pinta(p, q, GR() * .8, .34); K.estela(g, p, GR(), "tinta", .34, q);
    for (let k = 0; k < n; k++) if (hist[k].salto) { const x = X(k); if (x < 0) continue; flecha(x, hist[k].V - hist[k].salto, hist[k].V, hist[k].demo ? "tenue" : "ambar"); if (n - k > 25 && hist[k].gano) K.rotulo("tu", x - 10, py(hist[k].V) - 26, amb(R.tuyo), "nota", "-100%"); }
    const y = py(viva[0] + mundo.tira); if (mundo.jala) { flecha(v.x0, viva[0], viva[0] + mundo.tira); K.rotulo("mv", v.x0 + 28, y - 12, amb(uni(R.empujon, { v: f1(mundo.tira) })), "nota", "0"); }
    if (F.clave === "ayuda") meta(v.x0 - 60, v.x0 + 60, py(REP + 10));
    asaEmpuje("viva", v.x0, y, mundo.tira, -5, mundo.sale ? 60 : 20, mundo.demo >= 1 && !hist.some((z) => z.salto && !z.demo), (d) => { mundo.demo = 1; mundo.tira = d; mundo.jala = true; }, soltarViva);
    K.rotulo("rep", w - 14, v.y0 + 12, R.reposo, "nota", "-100%"); escala(5, h * .93); oye(viva[0]);
  }
  /* La línea hace una vez el gesto sola: un empujón chico que regresa. */
  function demo(dt) { if (F.quieto || !F.corre) { mundo.demo = 1; empuja(3, true); avanzaViva(12); return; } const a = mundo.demo; mundo.demo = Math.min(1, a + dt / 4.2); const u = mundo.demo; if (u < .12) avanzaViva(dt * 6.5); else if (u < .36) { mundo.tira = 3 * K.suave((u - .12) / .24); } else { if (a < .36) { mundo.tira = 0; empuja(3, true); } avanzaViva(dt * 6.5); } if (u < .36 && u >= .12) flecha(v.x0, viva[0], viva[0] + mundo.tira, "tenue"); }
  function empuja(d, demo) { viva[0] += d; hist.push({ V: viva[0], na: 0, salto: d, demo }); }
  function avanzaViva(ms) {
    resto += ms; while (resto >= .1) { resto -= .1; for (let k = 0; k < 5; k++) M.paso(viva, .02); hist.push({ V: viva[0], na: M.abiertas(viva) }); if (hist.length > 460) hist.shift(); if (mundo.tuyo) { mundo.desde += .1; mundo.pico = Math.max(mundo.pico, viva[0]); } }
    if (mundo.tuyo && mundo.desde > 7) { const d = mundo.tuyo; mundo.tuyo = 0; if (mundo.pico > 0) { mundo.ult.gano = true; Object.assign(datos, { tuyo: Math.round(d), suyo: Math.round(mundo.pico - mundo.base) - Math.round(d) }); F.lograr("logro", datos); } else if (!F.hecho()) F.decir(cuenta("viva") > 2 ? "ayuda" : "regresa"); }
  }
  function soltarViva() {
    const d = mundo.tira; mundo.tira = 0; mundo.jala = false; if (Math.abs(d) < .3) return; const p = [...viva]; p[0] += d; let mx = p[0]; for (let k = 0; k < 900; k++) { M.paso(p, .02); mx = Math.max(mx, p[0]); }
    mundo.base = viva[0]; empuja(d); mundo.ult = hist[hist.length - 1]; if (mx > 0) mundo.sale = true; mundo.tuyo = Math.max(.6, d); mundo.pico = -99; mundo.desde = 0; if (!F.corre) avanzaViva(18);
  }
  /* El mismo gesto en toda la lección: jalar la membrana hacia arriba y soltar. */
  function asaEmpuje(k, x, y, val, min, max, llama, poner, suelta) {
    K.asa(k, x, y, { etiqueta: E.empuja, min, max, valor: val, paso: .5, confirma: true, llama, texto: (a) => uni(E.mv, { v: f1(a) }), inicia: () => { agarre[0] = mundo.jala ? val : 0; manos = true; poner(agarre[0]); }, mover: (_x, dy) => poner(K.lim(agarre[0] - dy / v.ky, min, max)), poner, suelta: () => { manos = false; suelta(); } });
  }

  /* ── 2 · El límite ── */
  const TU = 11, extremos = () => { let lo = 0, hi = 15; for (const q of mundo.intentos) q.fuego ? (hi = Math.min(hi, q.dV)) : (lo = Math.max(lo, q.dV)); return [lo, hi]; };
  const seVa = (s, b) => { const [p, q] = puntos(s, 0, b, 0, 0), k = p.findIndex((z) => z[1] < -30); return k < 0 ? [p, q, false] : [p.slice(0, k + 1), q.slice(0, k + 1), true]; };
  const pareja = () => { mundo.par = [U - .005, U + .005].map((dV, k) => Object.assign(M.responde({ T: 14, empujones: [{ t: 0, dV }] }), { fuego: k === 1 })); tn = 0; F.lograr("logro", datos); };
  function d1(dt) {
    const w = F.L.w, h = F.L.h, m = w < 700, ya = F.toma >= 1, yM = py(REP + mundo.marca), xm = w * .96; piso(); if (!mundo.par && !mundo.act) residuo(); antes(); escala(2, h * .93);
    if (mundo.marca || !mundo.par) if (F.toma > .6) K.linea(g, [[v.x0, yM], [xm, yM]], 2, K.tono("ambar", 1));
    if (mundo.par) {
      for (const q of mundo.intentos) K.linea(g, seVa(serie(q.r), TU)[0], MEC, K.tono("tinta", .2)); if (cambio() < 1 && vieja) { residuo(); vista = serie(mundo.par[1]); return; }
      ciclo(dt, tn < 6.5 ? 2.2 : 1.4, TU, 2); const yU = py(REP + U), sube = yU <= yM; meta(v.x0, xm, yU); K.rotulo("um", xm, yU + (sube ? -30 : 6), uni(R.umbral, { v: f1(U) }), "nota", "-100%"); if (mundo.puesta) K.rotulo("ma", xm, yM + (sube ? 6 : -30), amb(`${R.marca}: ${uni(R.empujon, { v: f1(mundo.marca) })}`), "nota", "-100%");
      let oido = REP; for (const r of mundo.par) { const s = serie(r), [p, q, fuera] = seVa(s, Math.min(TU, tn)); K.linea(g, seVa(s, TU)[0], MEC, K.tono("tinta", .3)); K.estela(g, p, GR(), "tinta", .34, q); if (!fuera && p.length) cabeza(...p[p.length - 1]); if (r.fuego) oido = en(s, Math.min(tn, TU)); } oye(oido); vista = serie(mundo.par[1]); flecha(v.x0, REP, REP + U, "tenue"); return;
    }
    const act = mundo.act; for (const q of mundo.intentos) if (q !== act) { K.linea(g, seVa(serie(q.r), TU)[0], 2, K.tono("tinta", .3 * cambio())); if (cambio() >= 1) flecha(v.x0, REP, REP + q.dV, q.demo ? "tenue" : "ambar", .5); }
    if (act) { act.t = F.corre ? act.t + dt * 4.2 : TU; const s = serie(act.r), [p, q, fuera] = seVa(s, Math.min(TU, act.t)); K.estela(g, p, GR(), "tinta", .34, q); if (!fuera && act.t < TU && p.length) cabeza(...p[p.length - 1]); vista = s; oye(en(s, Math.min(act.t, TU))); if ((fuera || act.t >= 8) && !act.visto) juzga(act); }
    if (!ya) return;
    if (!mundo.puesta) { K.asa("marca", m ? w * .6 : w * .55, yM, { etiqueta: E.marca, min: 0, max: 15, valor: mundo.marca, paso: .5, confirma: true, llama: true, texto: (a) => uni(E.mv, { v: f1(a) }), inicia: () => { agarre[0] = mundo.marca; }, mover: (_x, dy) => { mundo.marca = K.lim(agarre[0] - dy / v.ky, 0, 15); }, poner: (a) => { mundo.marca = a; }, suelta: () => { if (mundo.marca >= 1) { mundo.puesta = true; F.decir("busca"); } } }); cabeza(v.x0, v.y0); return; }
    const [lo, hi] = extremos(), xb = v.x0 - 32, n = mundo.intentos.length - 1; if (n) { const a = py(REP + lo), b = py(REP + hi), c = K.tono("tinta", .7); K.linea(g, [[xb, a], [xb, b]], MEC, c); K.linea(g, [[xb - 6, a], [xb + 6, a]], MEC, c); K.linea(g, [[xb - 6, b], [xb + 6, b]], MEC, c); }
    K.rotulo("ma", xm, yM - 30, amb(R.marca), "nota", "-100%"); if (F.clave === "ayuda") meta(xb, v.x0 + w * .2, py(REP + (lo + hi) / 2));
    const y = py(REP + mundo.tira); flecha(v.x0, REP, REP + mundo.tira); if (mundo.jala) K.rotulo("mv", v.x0 + 28, y - 12, amb(uni(R.empujon, { v: f1(mundo.tira) })), "nota", "0");
    asaEmpuje("empuje", v.x0, y, mundo.tira, 0, 15, !n, (d) => { mundo.tira = K.lim(d, 0, 15); mundo.jala = true; }, () => { const d = mundo.tira; mundo.tira = 0; mundo.jala = false; if (d < .3) return; if (act && !act.visto) juzga(act); if (mundo.par) return; const r = M.responde({ T: 14, empujones: [{ t: 0, dV: d }] }); mundo.act = { dV: d, r, t: 0, fuego: d >= U }; mundo.intentos.push(mundo.act); ultimoV = REP; });
  }
  function juzga(q) { q.visto = true; const [lo, hi] = extremos(), n = mundo.intentos.length - 1; if (hi - lo <= 1.2) pareja(); else F.decir(n >= 3 ? "ayuda" : n > 1 && lo > 3 && hi < 15 ? "cerca" : q.fuego ? "alta" : "baja"); }

  /* ── 3 · La altura: el futuro cambia mientras se jala ── */
  function d2(dt) {
    const h = F.L.h, r = r2(), s = serie(r), c = M.cima(r, .3), sale = c.V > 0; antes(); piso();
    for (const [t, V] of mundo.cimas.values()) K.punto(g, px(t), py(V), 2.5, K.tono("ambar", 1));
    ciclo(manos ? dt * .6 : dt, 4, TU, 2.5); trazo({ ...s, n: Math.round(TU / r.cada) }, { largo: 5 }); oye(en(s, Math.min(tn, TU))); if (cambio() < 1) return;
    if (sale) { K.rotulo("pico", px(c.t) + 18, py(c.V) - 28, "+" + Math.round(c.V) + " mV", "nota", "0"); K.rotulo("na", px(c.t + .85) + 18, py(8) - 10, `<b>${R.sodio}</b>`, "nota dos", "0"); }
    const y = py(REP + mundo.dV); flecha(v.x0, REP, REP + mundo.dV); if (F.L.w < 700) K.rotulo("mv", v.x0, v.y0 + 14, amb(uni(R.empujon, { v: f1(mundo.dV) })), "nota"); else K.rotulo("mv", v.x0 - 26, y - 12, amb(uni(R.empujon, { v: f1(mundo.dV) })), "nota", "-100%");
    K.asa("altura", v.x0, y, { etiqueta: E.altura, min: 0, max: 60, valor: mundo.dV, paso: 1, llama: !mundo.cimas.size, texto: (a) => uni(E.mv, { v: f1(a) }), inicia: () => { agarre[0] = mundo.dV; manos = true; }, mover: (_x, dy) => altura(agarre[0] - dy / v.ky), poner: (a) => { manos = true; altura(a); }, suelta: () => { manos = false; } });
    escala(2, h * .93);
  }
  /* Cada fuerza por la que pasó el dedo deja su cima, aunque el dedo vaya rápido. */
  const cimaDe = (d) => { if (!mundo.cimas.has(d)) { const c = M.cima(M.responde({ T: 7, cada: .04, empujones: [{ t: 0, dV: d }] }), .2); mundo.cimas.set(d, [c.t, c.V]); } };
  function altura(a) { const de = mundo.dV; mundo.dV = K.lim(a, 0, 60); for (let d = Math.max(7, Math.floor(Math.min(de, mundo.dV))); d <= Math.max(de, mundo.dV); d++) cimaDe(d); if (mundo.dV >= 38) { F.lograr("logro", Object.assign(datos, { menos: 7, mas: 38 })); } else if (!F.hecho()) F.decir(mundo.dV < U ? "debajo" : mundo.dV > 12 ? "medio" : "inicio"); }

  /* ── 4 · Otra vez: cuándo y qué tan fuerte ── */
  const META3 = [5, 50];
  function d3(dt) {
    const h = F.L.h, r = r3(), s = serie(r), k = Math.round(mundo.ta / r.cada), V1 = r.V[k], pasa = segundo(r), yb = h * .88, alto = h * .075, u = cambio(); antes(); piso();
    /* franja: canales de sodio que ya podrían abrirse */
    g.fillStyle = K.tono("guinda", .3 * u); g.beginPath(); g.moveTo(px(0), yb); for (let j = 0; j <= s.n; j++) g.lineTo(px(j * r.cada), yb - (alto * r.h[j]) / r.h[0]); g.lineTo(px(T3), yb); g.fill(); K.linea(g, [[px(0), yb], [px(T3), yb]], MEC, K.tono("guinda", .7 * u));
    ciclo(manos ? dt * .6 : dt, 9, T3, 5); trazo(s, { largo: 11, salto: u < 1 ? 0 : D1 }); oye(en(s, Math.min(tn, T3))); if (u < 1) return; K.rotulo("li", px(0), yb + 5, `<b>${R.listas}</b>`, "nota", "0");
    flecha(v.x0, REP, REP + D1, "tenue"); const x = px(mundo.ta), y = py(V1); flecha(x, V1 - mundo.dVb, V1); K.linea(g, [[x, py(V1 - mundo.dVb) + 6], [x, yb]], MEC, K.tono("ambar", .7));
    if (F.clave === "ayuda") { const z = M.responde({ T: META3[0] + .1, empujones: [{ t: 0, dV: D1 }, { t: META3[0], dV: META3[1] }] }).V[META3[0] * 10]; g.save(); g.setLineDash([5, 5]); g.lineWidth = 2; g.strokeStyle = K.tono("tenue", 1); g.beginPath(); g.arc(px(META3[0]), py(z), 24, 0, 7); g.stroke(); g.restore(); }
    const der = mundo.ta > T3 * .72 || (pasa && mundo.ta > 18); K.rotulo("mv", x + (der ? -26 : 26), y - 12, amb(uni(R.empujon, { v: Math.round(mundo.dVb) })), "nota", der ? "-100%" : "0");
    K.asa("segundo", x, y, { etiqueta: E.segundo, min: 2.8, max: 34, valor: mundo.ta, paso: .5, llama: !mundo.movio, texto: (a) => uni(E.ms, { v: f1(a), f: Math.round(mundo.dVb) }), inicia: () => { agarre = [mundo.ta, mundo.dVb]; manos = true; }, mover: (dx, dy) => otra(agarre[0] + dx / v.kx, agarre[1] - (Math.abs(dy) < 14 ? 0 : dy - Math.sign(dy) * 14) / v.ky), poner: (a) => otra(a, mundo.dVb), sube: (d) => otra(mundo.ta, mundo.dVb + 5 * d), suelta: (tecla) => { manos = false; juzgaOtra(tecla); } });
    escala(5, h * .94);
  }
  const segundo = (r) => { const k = Math.round(mundo.ta / r.cada); return M.cima(r, mundo.ta + .3).V > Math.max(0, r.V[k] + 4); };
  function otra(t, d) { mundo.ta = Math.round(K.lim(t, 2.8, 34) * 10) / 10; mundo.dVb = K.lim(d, 5, 60); const r = r3(), pasa = segundo(r); mundo.movio = true;
    if (!pasa && mundo.dVb < 42 && !F.hecho() && F.clave !== "ayuda") F.decir("medio"); }
  function juzgaOtra(tecla) { const pasa = segundo(r3()), f = mundo.dVb >= 42, d = { f: Math.round(mundo.dVb), ms: f1(mundo.ta) }; if (f && !pasa) { Object.assign(datos, d); F.lograr("logro", datos); return; } if (F.hecho()) return; const n = tecla ? 0 : cuenta("otra"); F.decir(n >= 4 ? "ayuda" : pasa ? (f ? "fuerte" : "lejos") : "medio", d); }

  /* ── 5 · La cuenta ── */
  const TI = 100, IMAX = 36;
  function d4(dt) {
    const w = F.L.w, h = F.L.h, r = r4(), s = serie(r), n = M.impulsos(r).length, yb = h * .9, ki = (h * .17) / IMAX, yi = yb - mundo.I * ki, u = cambio(); antes(); piso(); ciclo(manos ? dt * .5 : dt, 15, TI, 10); trazo(s, { largo: 30 }); oye(en(s, Math.min(tn, TI))); if (u < 1) return;
    g.fillStyle = K.tono("ambar", .22); g.fillRect(v.x0, yi, TI * v.kx, yb - yi); K.linea(g, [[-10, yb], [v.x0, yb], [v.x0, yi], [px(TI), yi]], 2, K.tono("ambar", 1));
    K.rotulo("cu", px(TI), h * .065, n > 1 ? uni(R.cuenta, { v: n }) : n ? R.uno : R.cero, "nota", "-100%");
    K.asa("corriente", v.x0, yi, { etiqueta: E.corriente, min: 0, max: IMAX, valor: mundo.I, paso: 1, llama: !mundo.cuentas.size, texto: (a) => uni(E.ua, { v: f1(a) }), inicia: () => { agarre[0] = mundo.I; manos = true; }, mover: (_x, dy) => sostiene(agarre[0] - dy / ki), poner: sostiene, suelta: () => { manos = false; } });
    escala(20, h * .94);
  }
  function sostiene(a) { mundo.I = K.lim(a, 0, IMAX); const n = M.impulsos(r4()).length; if (n > 3) mundo.cuentas.add(n); if (n >= 9 && mundo.cuentas.size >= 2) F.lograr("logro", datos); else if (n > 3 && !F.hecho()) F.decir("medio"); }

  /* ── 6 y 7 · La línea se estira hacia el fondo: muchas líneas, una por tramo ── */
  function pila(r, t, o = {}) {
    const m = F.L.w < 700, N = o.N ?? (m ? 28 : 40), T = o.T ?? TV, an = m ? 1.6 : F.L.w > 1600 ? 2.8 : 2, piso1 = (s) => py(REP, s) + 1, u = cambio();
    for (let j = N - 1; j >= 0; j--) {
      const s = j / (N - 1), i = o.pedazo ? o.pedazo(j) : Math.round(s * (r.n - 1)), q0 = serie(r, i), con = o.con ? o.con(j, s) : 1, mio = o.mio === j, prim = j === 0, gr = prim ? K.lerp(GR(), an + 1.2, u) : mio ? an + 1.4 : an, q = prim ? mezcla(q0) : q0, TT = prim && u < 1 ? q.n * q.cada : T;
      const [todo, nt] = puntos(q, 0, TT, s); g.fillStyle = K.tono("fondo", 1); g.beginPath(); g.moveTo(todo[0][0], piso1(s)); for (const z of todo) g.lineTo(z[0], Math.min(z[1], piso1(s))); g.lineTo(todo[todo.length - 1][0], piso1(s)); g.fill();
      if (prim && u < 1) { pinta(todo, nt, gr, .8); continue; }
      K.linea(g, todo, gr, K.tono(mio ? "ambar" : "tinta", mio ? .6 : con > .5 ? .32 : .2)); const [p, na] = puntos(q, 0, t, s); if (mio) K.linea(g, p, gr, K.tono("ambar", 1)); else if (p.length > 1) pinta(p, na, gr, con > .5 ? .95 : .5);
      if (t > 0 && t < T && p.length) K.punto(g, ...p[p.length - 1], prim ? an + 2.4 : an + .6, K.tono(mio ? "ambar" : "tinta", 1));
    }
  }
  const plano = { cada: TV, n: 2, filas: 2, V: new Float32Array(4).fill(REP), na: new Float32Array(4) };
  function d5(dt) {
    const m = F.L.w < 700, st = mundo.v5; antes(K.lerp(.3, .2, F.toma));
    if (st === "corre") { tn = F.corre ? tn + dt * 4 : TV; if (tn >= (mundo.fallo ? 5 : 14)) { if (mundo.fallo) { mundo.v5 = "reposo"; mundo.e5 = 0; F.decir(cuenta("pila") > 2 ? "ayuda" : "regresa"); } else { mundo.v5 = "libre"; F.decir("medio"); } } } else if (st === "libre") ciclo(dt, manos ? 2.5 : 4, TV, 3);
    const r = st === "reposo" ? plano : r5(), t = Math.min(tn, TV); if (st === "corre") pilaHasta(r, t); else pila(r, st === "reposo" ? 0 : t, { con: (_j, s) => (s <= mundo.borde ? 1 : 0) }); if (st !== "reposo" && F.toma >= 1) golpe(0, 0, mundo.e5); oyeLejos(r, NC - 6); if (F.toma < 1) return;
    if (st === "reposo") { asaPila("primero", 0); K.rotulo("cerca", v.x0 + 30, v.y0 + 8, R.cerca, "nota", "0"); K.rotulo("lejos", px(TV, 1) + (m ? -4 : 14), py(REP, 1) + (m ? -28 : -10), uni(R.lejos, { cm: CM }), "nota", m ? "-100%" : "0"); }
    if (st === "libre") { const x = (s) => px(TV, s) + (m ? 16 : 26), b = mundo.borde; K.linea(g, [[x(0), py(REP, 0)], [x(b), py(REP, b)]], 2.5, K.tono("guinda", .9)); K.linea(g, [[x(b), py(REP, b)], [x(1), py(REP, 1)]], 2.5, K.tono("linea", 1));
      if (m) { K.rotulo("con", x(0) + 14, py(REP, 0) + 8, `<b>${R.con}</b>`, "nota", "-100%"); if (b < .86) K.rotulo("sin", x(1) + 6, py(REP, 1) - 34, R.sin, "nota", "-100%"); } else { if (b > .16) K.rotulo("con", x(b / 2) + 14, py(REP, b / 2) - 10, `<b>${R.con}</b>`, "nota", "0"); if (b < .84) K.rotulo("sin", x((1 + b) / 2) + 14, py(REP, (1 + b) / 2) - 10, R.sin, "nota", "0"); }
      K.asa("borde", x(b), py(REP, b), { etiqueta: E.borde, min: 0, max: CM, valor: b * CM, paso: .5, llama: b === 1, texto: (a) => uni(E.cm, { v: f1(a) }), inicia: () => { agarre[0] = mundo.borde; manos = true; }, mover: (_x, dy) => borde(agarre[0] - dy / v.dy), poner: (a) => borde(a / CM), suelta: () => { manos = false; } }); }
  }
  /* El empujón de la persona, visible al pie de la línea que empujó. */
  const golpe = (t, s, d, col = "ambar") => K.linea(g, [[px(t, s), py(REP, s)], [px(t, s), py(REP + d, s)]], 2.5, K.tono(col, 1));
  const oyeLejos = (r, i) => { if (r !== plano) oye(en(serie(r, i), Math.min(tn, (r.filas - 1) * r.cada))); };
  function borde(b) { mundo.borde = K.lim(b, 0, 1); if (mundo.borde < .6) F.lograr("logro", datos); }
  function asaPila(k, s) {
    const x = px(0, s), y = py(REP + mundo.tira, s); if (F.clave === "ayuda") meta(x - 30, x + 60, py(REP + 35, s)); K.linea(g, [[x, py(REP, s)], [x, y]], 2.5, K.tono("ambar", 1)); if (mundo.jala) K.rotulo("mv", x - 26, y - 12, amb(uni(R.empujon, { v: Math.round(mundo.tira) })), "nota", F.L.w < 700 ? "60px" : "-100%");
    asaEmpuje(k, x, y, mundo.tira, 0, 70, true, (d) => { mundo.tira = K.lim(d, 0, 70); mundo.jala = true; }, () => { const d = mundo.tira; mundo.tira = 0; mundo.jala = false; if (d < 2) return; const n = s ? 6 : 5; mundo["e" + n] = d; mundo.fallo = M.llegada(s ? r6() : r5(), 60) === null; tn = 0; ultimoV = REP; mundo["v" + n] = "corre"; F.decir("corre"); });
  }
  /* Crestas: a qué hora pasa el impulso por el punto s, si nada lo detuviera. */
  const crestas = () => calc("crestas", mundo.e6.toFixed(1), () => { const r = M.cable({ n: NC, dx: CM / NC, T: TV, empujones: [{ t: 0, de: 0, a: 4, dV: mundo.e6 }] }); return Array.from({ length: 41 }, (_, j) => { const s = j / 40, z = M.cimaEn(r, Math.round(s * (NC - 1))); return [z.t, s]; }); });
  function apuesta() {
    const c = crestas(), P = (t, s) => [px(t, s), py(38, s)], col = K.tono("ambar", 1), an = 2.5, L = 20, sig = c.slice(L);
    if (mundo.apuesta === "cruzan") { K.linea(g, sig.map(([t, s]) => P(t, s)), an, col); K.linea(g, sig.map(([t, s]) => P(t, 1 - s)), an, col); }
    if (mundo.apuesta === "rebotan") { K.linea(g, sig.map(([t, s]) => P(t, s + .03)), an, col); K.linea(g, sig.map(([t, s]) => P(t, 1 - s - .03)), an, col); }
    if (mundo.apuesta === "apagan") { const [x, y] = P(...c[L]); g.lineWidth = an; g.strokeStyle = col; g.beginPath(); g.arc(x, y, 18, 0, 7); g.stroke(); }
  }
  function d6(dt) {
    const m = F.L.w < 700, st = mundo.v6, alto = Math.max(3.6, (crestas()[20] || [5])[0] - .9); antes(.2);
    if (st === "corre") { tn = F.corre ? tn + dt * 2.6 : alto; if (mundo.fallo && tn > 3.5) { mundo.v6 = "reposo"; mundo.e6 = 0; F.decir("regresa"); } else if (tn >= alto) { tn = alto; mundo.v6 = "pregunta"; F.decir("pregunta"); } }
    if (st === "sigue") { tn = F.corre ? tn + dt * 2.6 : 14; if (tn > 13) { mundo.v6 = "libre"; F.mueve(); F.decir("choque"); } } if (st === "libre") { if (F.toma < 1) tn = 13; else ciclo(dt, manos ? 4 : 7, T6, 4); }
    const r = st === "reposo" ? plano : r6(), T = st === "libre" ? T6 : TV; if (st === "reposo" || st === "libre") pila(r, st === "reposo" ? 0 : Math.min(tn, T), { T }); else if (tn > 8) pila(r, Math.min(tn, T)); else pilaHasta(r, Math.min(tn, T)); if (st === "sigue" || (st === "libre" && !mundo.ta6)) apuesta(); if (st !== "reposo") { golpe(0, 0, mundo.e6, "tenue"); if (F.toma >= 1 && Math.min(tn, T) >= mundo.ta6) golpe(mundo.ta6, 1, mundo.e6); } oyeLejos(r, 5);
    if (F.toma < 1) return; if (st === "reposo") { K.linea(g, [[px(0), py(REP)], [px(0), py(REP + mundo.tira)]], 2.5, K.tono("tenue", .9)); asaPila("fondo", 1); K.rotulo("cerca", v.x0 + 30, v.y0 + 8, R.cerca, "nota", "0"); }
    if (st === "libre") { const x = px(mundo.ta6, 1), y = py(REP, 1); K.linea(g, [[px(0, 1), y], [x, y]], 3, K.tono("ambar", 1)); if (mundo.ta6 > .3) { const que = amb(uni(R.retraso, { v: f1(mundo.ta6) })); if (m) K.rotulo("mv", px(0), v.y0 + 18, que, "nota", "0"); else K.rotulo("mv", px(0, 1) - 18, y - 12, que, "nota dos der", "-100%"); } escala(5, F.L.h * .94);
      K.asa("cuando", x, y, { etiqueta: E.cuando, min: 0, max: 28, valor: mundo.ta6, paso: 1, llama: !mundo.ta6, texto: (a) => uni(E.ms, { v: f1(a), f: Math.round(mundo.e6) }), inicia: () => { agarre[0] = mundo.ta6; manos = true; }, mover: (dx) => { mundo.ta6 = Math.round(K.lim(agarre[0] + dx / v.kx, 0, 28) * 10) / 10; }, poner: (a) => { mundo.ta6 = a; }, suelta: () => { manos = false; const c = cruces(r6()); if (c === "logro") { datos.ms = Math.round(mundo.ta6); F.lograr("logro", datos); } else F.decir(c, datos); } }); }
  }
  /* ¿Cuántas veces dispara cada extremo? Eso dice si cruzaron, chocaron o el de atrás no salió. */
  function cruces(r) { const n = (i) => { let c = 0; for (let k = 1; k < r.filas; k++) if (r.V[(k - 1) * r.n + i] < -10 && r.V[k * r.n + i] >= -10) c++; return c; }; const a = n(8), b = n(r.n - 9); return a > 1 && b > 1 ? "logro" : M.llegada(r, 60) !== null && b === 1 && M.llegada(r, r.n - 9, -10) > M.llegada(r, 100, -10) ? "nada" : "chocan"; }
  /* Mientras no ha pasado, el futuro no se enseña. */
  function pilaHasta(r, t) { const k = Math.min(r.filas - 1, Math.floor(t / r.cada)), c = { ...r, V: new Float32Array(r.V.length).fill(REP) }; c.V.set(r.V.subarray(0, Math.min(r.filas, k + 2) * r.n)); pila(c, t); }

  /* ── En el salón: cada teléfono es un tramo ── */
  function dSala(dt) {
    const m = F.L.w < 700, h = F.L.h; mundo.sala0 += dt; antes(.2); if (F.clave === "entra" && (mundo.sala0 > 6.5 || F.quieto)) F.decir("falta"); ciclo(dt, 9, TS, 4); const r = rs(), t = Math.min(tn, TS);
    pila(r, t, { N: NT, T: TS, pedazo: (j) => j * PT + 5, con: libre, mio: MIO }); oyeLejos(r, r.n - 8);
    const tel = $("telefono").getBoundingClientRect(), b = $("lienzo").getBoundingClientRect(), y1 = tel.top - b.top, x0 = tel.left - b.left + 26, an = tel.width - 52, y0 = y1 + tel.height * (m ? .66 : .56), ky = (tel.height * (m ? .34 : .24)) / 105, q = serie(r, MIO * PT + 5), pt = (k) => [x0 + (k / q.n) * an, y0 - (q.V(k) - REP) * ky], todo = [], ya = [], na = []; if ($("tel-d").textContent !== R.tel) $("tel-d").textContent = R.tel;
    if (m) K.linea(g, [[0, y1 + 2], [F.L.w, y1 + 2]], MEC, K.tono("linea", 1));
    for (let k = 0; k <= q.n; k++) { todo.push(pt(k)); if (k * q.cada <= t) { ya.push(pt(k)); na.push(tinte(q.na(k))); } } K.linea(g, todo, 3, K.tono("ambar", .4)); K.estela(g, ya, 4, "ambar", .4, na); if (ya.length) K.punto(g, ...ya[ya.length - 1], 5, K.tono("ambar", 1));
    const yh = y1 + tel.height * (m ? .82 : .76), xa = x0 + 8, la = an - 16, x = xa + mundo.libres * la; K.linea(g, [[xa, yh], [xa + la, yh]], 2, K.tono("linea", 1)); K.linea(g, [[xa, yh], [x, yh]], 3, K.tono("guinda", 1)); K.rotulo("tapa", xa - 8, yh + (m ? 20 : 24), R.tapados, "nota", "0"); K.rotulo("lib", xa + la + 8, yh + (m ? 20 : 24), R.libres, "nota", "-100%");
    K.asa("canales", x, yh, { etiqueta: E.canales, min: 0, max: 100, valor: mundo.libres * 100, paso: 5, llama: !mundo.libres, texto: (a) => uni(E.pc, { v: Math.round(a) }), inicia: () => { agarre[0] = mundo.libres; }, mover: (dx) => { mundo.libres = K.lim(agarre[0] + dx / la, 0, 1); }, poner: (a) => { mundo.libres = a / 100; }, suelta: () => { mundo.sala0 = Math.max(mundo.sala0, 5); const llega = M.llegada(rs(), r.n - 8) !== null, pc = Math.round(mundo.libres * 100); F.decir(llega ? "logro" : pc ? "poco" : "falta", { pc }); } });
  }

  /* ── Momentos ── */
  const onda = (f) => Array.from({ length: 121 }, (_, k) => f(k / 120)), pico = (x, c, a = .035) => Math.exp(-((x - c) / a) * ((x - c) / a)), lin = (f) => ({ abierta: true, pts: onda((u) => [u * 2 - 1, f(u)]) }), sub = (a, b, u) => a + (b - a) * u, dos = (a, b) => ({ abierta: true, pts: onda((u) => (u < .5 ? a(u * 2) : u < .515 ? null : b((u - .5) * 2))) });
  const dibujos = [
    lin((u) => -.35 + .75 * (u > .25 ? (u - .25) * 9 * Math.exp(1 - (u - .25) * 9) : 0)), dos((u) => [sub(-1, .95, u), -.1 - .6 * K.suave(u)], (u) => [sub(-1, .95, u), -.1 + .85 * K.suave(u)]),
    lin((u) => -.6 + 1.4 * pico(u, .45, .1) - .2 * pico(u, .7, .1)), lin((u) => -.6 + 1.4 * pico(u, .25, .07) + .35 * pico(u, .62, .07)), lin((u) => -.6 + 1.3 * [.12, .37, .62, .87].reduce((a, c) => a + pico(u, c, .05), 0)),
    { abierta: true, pts: onda((u) => { const j = Math.min(2, Math.floor(u * 3)), x = u * 3 - j; return x < .02 && j ? null : [x * 1.7 - 1 + j * .15, -.75 + j * .5 + .7 * pico(x, .2 + j * .25, .09)]; }) }, dos((u) => [sub(-.9, .1, u), sub(-.8, 0, u)], (u) => [sub(-.9, .1, u), sub(.8, 0, u)])
  ];
  const DIBUJA = [d0, d1, d2, d3, d4, d5, d6];
  F = K.marco({ guion: G, dibujos,
    cuadro: (dt) => { g = F.L.g; v = F.camara(camara()); v.ky = Math.exp(v.lk); const m = F.L.w < 700; if (F.sala) dSala(dt); else DIBUJA[F.i](dt); if (F.i === 1 && !F.sala) g.clearRect(0, 0, F.L.w, 30); K.rotulo("modelo", 24 - (m ? 10 : 0), 2, m ? R.modeloCorto : R.modelo, "nota", "0"); },
    entrar: (i) => { guarda(); tn = 0; manos = false; mundo.tira = 0; mundo.jala = false; ultimoV = REP; if (i > 0) mundo.demo = 1; if (i === 5 && !F.hecho()) { mundo.v5 = "reposo"; mundo.borde = 1; } if (i === 6 && !F.hecho()) { mundo.v6 = "reposo"; mundo.ta6 = 0; }
      F.decir(F.hecho() ? "logro" : i === 1 && mundo.puesta ? "busca" : "inicio", datos); },
    salon: () => { guarda(); mundo.sala0 = 0; mundo.libres = 0; tn = 0; F.decir(F.quieto ? "falta" : "entra"); },
    hacer: (h) => { if (h === "ver") pareja(); else if (F.i === 6 && ["mitad", "viaje", "solo"].includes(h)) F.decir(h); else if (F.i === 6 && mundo.v6 === "pregunta") { mundo.apuesta = h; mundo.v6 = "sigue"; F.decir("corre"); } } });
  window.__escena = { mundo, F, ir: F.ir, avanza: F.avanza, get i() { return F.i; }, get t() { return tn; }, px: (t, s) => px(t, s), py: (V, s) => py(V, s), U, datos };
  F.arranca();
})();
