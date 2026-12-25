/* La escena: UN solo objeto (una suma de círculos que gira) visto por una cámara que cambia.
   mundo = lo que la persona tocó; toma = en qué parte de la lección va; t = tiempo del modelo. Cada cuadro se dibuja con esos tres. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, $ = (id) => document.getElementById(id);
  const DPI = Math.PI * 2, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const L = K.lienzo($("lienzo")), g = L.g;
  const mundo = { ang: 0, min: 0, max: 0, solto: false, psi: 0, pred: null, corre: -1, r3: .6, r5: 0, r7n: 0, h3: false, h5: false, h7n: false, n: 3, p: 1, q: 3, demo: 0, sf: 3, sr: .4, hS: false, falla: {}, meta: [2, -3], flor: 0, tr: null, dib: null, nt: 40, r7: .5, sala0: 0, h7: false };
  let i = 0, antes = 0, tm = 99, sala = false, t = 0, corre = !quieto, toma = 0, desde = null, vis = null, sonido = false, previo = 0, clave = "", logrados = new Set();
  const disp = new Map();   // lo que se ve: persigue suavemente a lo que debe ser

  /* ── Cámara de cada momento ── */
  function camara() {
    const w = L.w, h = L.h, m = w < 700;
    if (sala) { const W = m ? w * .96 : w * .72, R = m ? Math.min(w * .1, h * .11) : Math.min(W * .06, h * .15); const cx = w * .03 + 2.4 * R; return { cx, cy: m ? h * .2 : h * .32, R, pc: 0, pt: Math.PI / 2, tx: cx + 2.6 * R, an: W - cx - 2.6 * R - 8, W: m ? 1 : 2, g: 3.5 }; }
    if (i === 0) return { cx: w / 2, cy: h * .5, R: Math.min(w * .32, h * .37), pc: 0, pt: 0, tx: w / 2, an: w * .7, W: 2, g: 5 };
    if (i === 1 && logrados.has("lado")) { const R = Math.min(w * (m ? .16 : .11), h * .3), cx = w * .04 + R; return { cx, cy: h * .52, R, pc: 0, pt: Math.PI / 2, tx: cx + 1.35 * R, an: w * .95 - cx - 1.35 * R, W: m ? 1 : 2, g: m ? 4 : 5 }; }
    if (i === 1) { const s = Math.sin(mundo.psi), cx = K.lerp(w / 2, w * (m ? .23 : .16), s); return { cx, cy: h * .52, R: Math.min(w * (m ? .2 : .13), h * .27), pc: mundo.psi, pt: mundo.psi, tx: cx, an: w * .7, W: m ? 1 : 2, g: m ? 4 : 5 }; }
    if (i === 2) { const R = Math.min(w * (m ? .135 : .08), h * .24), cx = w * .03 + 1.7 * R, tx = cx + 1.9 * R; return { cx, cy: h * .5, R, pc: 0, pt: Math.PI / 2, tx, an: w * .95 - tx, W: 1, g: m ? 4 : 5 }; }
    if (i === 3 || i === 5) { const R = i === 5 ? Math.min(w * (m ? .085 : .055), h * .115) : Math.min(w * (m ? .115 : .07), h * .15), cx = w * .03 + 1.9 * R, tx = cx + 2.1 * R; return { cx, cy: h * (i === 5 ? .26 : .25), R, pc: 0, pt: Math.PI / 2, tx, an: w * .95 - tx, W: m ? 1 : 2, g: 4 }; }
    if (i === 4) { const R = Math.min(w * (m ? .1 : .058), h * .17), cx = w * .02 + 2.4 * R, tx = cx + 2.6 * R; return { cx, cy: h * .31, R, pc: 0, pt: Math.PI / 2, tx, an: w * .96 - tx, W: m ? 1 : 2, g: 3.5 }; }
    if (i === 6) return { cx: w / 2, cy: m ? h * .33 : h * .5, R: m ? Math.min(w * .38, h * .29) : Math.min(w * .2, h * .43), pc: 0, pt: 0, tx: w / 2, an: w * .7, W: 2, g: 4.5 };
    const c = mundo.tr ? mundo.tr.c : [w / 2, h * .42]; return { cx: c[0], cy: c[1], R: 100, pc: 0, pt: 0, tx: c[0], an: w * .7, W: 2, g: 4 };
  }
  function meta() {   // los círculos que debe haber ahora
    if (sala) return salaCirculos();
    switch (i) {
      case 0: case 1: return [{ f: 1, re: 1, im: 0 }];
      case 2: return [{ f: 1, re: 1, im: 0 }, { f: 3, re: .6, im: 0 }];
      case 3: return [{ f: 1, re: 1, im: 0 }, { f: 3, re: mundo.r3, im: 0 }].concat(mundo.h3 ? [{ f: 5, re: mundo.r5, im: 0 }] : [], mundo.h5 ? [{ f: 7, re: mundo.r7n, im: 0 }] : []);
      case 4: return M.impares(mundo.n);
      case 5: return M.impares(8).concat(mundo.hS ? M.pares(8) : [{ f: mundo.sf, re: mundo.sr, im: 0, extra: 1 }]);
      case 6: if (girando()) return M.impares(mundo.n);   // primero gira la cámara; luego cambian los círculos
      default: if (i === 7 && mundo.tr) return mundo.tr.cs.slice(0, mundo.nt); return mundo.p === mundo.q ? [{ f: mundo.p, re: 1, im: 0 }] : [{ f: mundo.p, re: .5, im: 0 }, { f: mundo.q, re: .5, im: 0 }];
    }
  }
  const girando = () => i === 6 && antes === 5 && tm < 2.6 && !quieto;
  const ruido = (k) => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s); };
  function salaCirculos() {
    const s = (previo - mundo.sala0) / 1000;
    return M.impares(30).map((c, j) => {
      if (c.f === 7) return { ...c, re: mundo.r7 };
      const llega = quieto ? 0 : .4 + ruido(j + 3) * 3.4, u = quieto ? 1 : K.lim((s - llega) / 2.6, 0, 1), e = K.suave(u);
      return { ...c, re: s < llega ? 0 : c.re * (1 + (1 - e) * (ruido(j + 40) * 3 - .6)) };
    });
  }
  const id = (c) => (c.extra ? "x" + c.f : c.f);
  const orden = () => { const m = meta(), vistos = new Set(m.map(id)); return m.map((c) => disp.get(id(c))).filter(Boolean).concat([...disp.values()].filter((c) => !vistos.has(id(c)))); };
  function perseguir(dt) {
    const m = meta(), k = quieto ? 1 : 1 - Math.exp(-dt * 9), metas = new Map(m.map((c) => [id(c), c]));
    for (const c of m) if (!disp.has(id(c))) disp.set(id(c), { f: c.f, extra: c.extra, re: 0, im: 0 });
    for (const [f, d] of disp) { const o = metas.get(f) || { re: 0, im: 0 }; d.re += (o.re - d.re) * k; d.im += (o.im - d.im) * k; if (!metas.has(f) && Math.hypot(d.re, d.im) < .002) disp.delete(f); }
  }
  /* ── Proyección: el plano del círculo y, perpendicular a él, el tiempo ── */
  const inclina = (p) => .16 * Math.sin(2 * p);
  function proy(v, x, y, z) { const a = inclina(v.pt), X = x * v.R, co = Math.cos(v.pt), se = Math.sin(v.pt), Z = z * co - X * se; return [v.tx + X * co + z * se, v.cy - (y * v.R * Math.cos(a) + Z * Math.sin(a))]; }
  function proyC(v, x, y) { const a = inclina(v.pc), X = x * v.R; return [v.cx + X * Math.cos(v.pc), v.cy - (y * v.R * Math.cos(a) - X * Math.sin(v.pc) * Math.sin(a))]; }
  const zDe = (v, tau) => { const T = DPI * v.W; return ((((tau % T) + T) % T) / T) * v.an; };
  function curva(v, cs, a, b, n) {
    const sal = [], T = DPI * v.W, plano = v.pt > .02; let vuelta = null;
    for (let j = 0; j <= n; j++) { const tau = a + ((b - a) * j) / n, k = Math.floor((tau + 1e-9) / T); if (plano && vuelta !== null && k !== vuelta) sal.push(null); vuelta = k; const p = M.posicion(cs, tau); sal.push(proy(v, p[0], p[1], plano ? zDe(v, tau + 1e-9) : 0)); }
    return sal;
  }
  const muestras = (cs, largo) => { let f = 1; for (const c of cs) if (Math.hypot(c.re, c.im) > .002) f = Math.max(f, Math.abs(c.f)); return Math.round(K.lim(largo * f * 3.2, 90, 1000)); };

  /* ── Dibujo ── */
  function cadena(v, cs, tt, activo, op = 1) {
    let x = 0, y = 0; const fino = cs.length > 12;
    for (const c of cs) {
      const r = Math.hypot(c.re, c.im); if (r * v.R < .35) { const p = M.posicion([c], tt); x += p[0]; y += p[1]; continue; }
      const col = c.f === activo ? "ambar" : "guinda", aro = [];
      if (r * v.R > 1.5) { for (let j = 0; j <= 48; j++) { const a = (j / 48) * DPI; aro.push(proyC(v, x + r * Math.cos(a), y + r * Math.sin(a))); } K.linea(g, aro, fino ? 1.25 : 1.5, K.tono(col, (fino ? .45 : .7) * op)); }
      const p = M.posicion([c], tt), a = proyC(v, x, y); x += p[0]; y += p[1]; K.linea(g, [a, proyC(v, x, y)], fino ? 1.2 : 2, K.tono(col, op));
      if (!fino) K.punto(g, a[0], a[1], 2.4, K.tono(col, op));
    }
    return [x, y];
  }
  const circuloSuelto = (x, y, r, c, tt, col, u = 1) => { g.lineWidth = 1.5; g.strokeStyle = K.tono(col, .5 * u); g.beginPath(); g.arc(x, y, Math.max(.6, r), 0, 7); g.stroke(); if (r > 2) { const a = c.f * tt + Math.atan2(c.im, c.re); K.linea(g, [[x, y], [x + r * Math.cos(a), y - r * Math.sin(a)]], 1.5, K.tono(col, u)); } };
  const cuadradaPts = (v) => { const s = []; for (let k = 0; k < 2 * v.W; k++) { const y = k % 2 ? -M.ALTURA : M.ALTURA, a = (k * Math.PI) / (DPI * v.W) * v.an, b = ((k + 1) * Math.PI) / (DPI * v.W) * v.an; s.push(proy(v, 0, y, a), proy(v, 0, y, b)); } return s; };
  /* Lo que falta: meta menos suma. Si un tamaño es el correcto, desaparecen las ondulaciones de ese círculo y quedan las del siguiente. */
  function falta(v, cs, obj, y0, ap) {
    const n = 420, T = DPI * v.W, pts = [], e = K.color; g.fillStyle = K.mezcla(e.fondo, e.guinda, .16 * ap);
    for (let j = 0; j <= n; j++) { const tau = (T * (j + .5)) / (n + 1), d = (obj(tau) - M.posicion(cs, tau)[1]) * v.R, x = v.tx + (v.an * j) / n; pts.push([x, y0 - d]); g.fillRect(x, Math.min(y0, y0 - d), v.an / n + .6, Math.abs(d)); }
    K.linea(g, [[v.tx, y0], [v.tx + v.an, y0]], 1.25, K.tono("linea", ap)); K.linea(g, pts, 2, K.tono("guinda", ap)); K.rotulo("falta", v.tx - 14, y0 - 11, "lo que falta", "nota", "-100%");
  }
  const sierraPts = (v) => { const s = []; for (let k = 0; k < v.W; k++) s.push(proy(v, 0, M.ALTO_SIERRA, (k / v.W) * v.an), proy(v, 0, -M.ALTO_SIERRA, ((k + 1) / v.W) * v.an)); return s; };
  /* Círculo suelto con asa de tamaño: el mismo control en toda la lección. */
  function conAsa(k, x, y, R, r, listo, o) {
    circuloSuelto(x, y, r * R, { f: o.f, re: 1, im: 0 }, t, listo ? "guinda" : "ambar");
    if (!listo && o.pista) { g.save(); g.setLineDash([2, 5]); g.lineWidth = 1.5; g.strokeStyle = K.tono("tenue", .9); g.beginPath(); g.arc(x, y, o.pista * R, 0, 7); g.stroke(); g.restore(); }
    if (!listo) K.asa(k, x + r * R, y, { etiqueta: `Tamaño del círculo que gira ${o.f} veces más rápido`, min: 0, max: .9, valor: r, paso: .01, llama: !mundo["m" + k], inicia: () => { agarre = r; activo = o.f; mundo["m" + k] = 1; }, mover: (dx) => o.poner(K.lim(agarre + dx / R, 0, .9)), poner: (a) => { activo = o.f; o.poner(a); }, suelta: (tecla) => { activo = 0; o.suelta(tecla); } });
  }
  function fallo(k, r, meta, tecla) { if (!tecla) mundo.falla[k] = (mundo.falla[k] || 0) + 1; decir(mundo.falla[k] > 2 ? "ayuda" : r > meta ? "menos" : "mas"); }
  const frac = (k) => ({ 3: "⅓", 5: "⅕", 7: "⅐", 9: "⅑" }[k] || "1/" + k);
  const num = (v) => v.toFixed(2);

  let manual = 0;
  function cuadro(ahora) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; tm += dt;
    /* tiempo del modelo */
    if (!sala && i === 0 && !mundo.solto) { if (mundo.demo < 1) { mundo.demo = quieto ? 1 : Math.min(1, mundo.demo + dt / 3.2); t = DPI * K.suave(mundo.demo); } else t = mundo.ang; }
    else if (corre) t += dt * (i === 7 ? .75 : i === 6 ? .9 : 1.15);
    if (!sala && i === 2 && mundo.corre >= 0 && t - mundo.corre >= DPI && !logrados.has("predice")) lograr("predice", mundo.pred ? "logro" : "vista");
    if (sala) { const s = (ahora - mundo.sala0) / 1000; if (!mundo.h7 && !["mas", "menos"].includes(clave)) decir(s < 6.5 && !quieto ? "entra" : "falta"); }
    perseguir(dt);
    /* cámara: de la anterior a la nueva por una sola curva */
    const c = camara(); toma = Math.min(1, toma + dt / 1.5); const u = quieto ? 1 : K.suave(toma);
    if (!desde) desde = c; vis = {}; for (const k in c) vis[k] = u >= 1 ? c[k] : K.lerp(desde[k], c[k], u);
    const v = vis, cs = orden();
    g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro();
    if (sala) dibujarSala(v, cs); else [d0, d1, d2, d3, d4, dS, d5, d6][i](v, cs);
    K.terminaCuadro(); glifos(ahora);
    K.sonar(sonido && corre && (sala || (i >= 1 && i <= 5)) ? tamanos(cs) : null);
    if (!manual) requestAnimationFrame(cuadro);
  }
  const tamanos = (cs) => { const s = [0]; for (const c of cs) if (c.f > 0 && c.f < 64) { while (s.length <= c.f) s.push(0); s[c.f] = c.re; } return s; };
  function trazo(v, cs, o = {}) {   // trayectoria tenue + estela + punto, siempre igual
    const T = v.pt > .02 ? DPI * v.W : DPI, op = o.fantasma ?? .2;
    if (op > 0) K.linea(g, curva(v, cs, o.a ?? 0, o.b ?? T, muestras(cs, (o.b ?? T) - (o.a ?? 0))), v.g, K.tono("tinta", op));
    const largo = Math.min(o.largo ?? 4.4, o.max ?? 99);
    if (largo > .001) K.estela(g, curva(v, cs, t - largo, t, muestras(cs, largo)), v.g, "tinta", op);
    const p = M.posicion(cs, t), q = proy(v, p[0], p[1], v.pt > .02 ? zDe(v, t) : 0); return q;
  }
  const cabeza = (v, q) => K.punto(g, q[0], q[1], v.g * .8 + 3, K.tono("tinta", 1));

  function d0(v, cs) {
    const rango = mundo.max - mundo.min;
    { const aro = []; for (let j = 0; j <= 90; j++) aro.push(proyC(v, Math.cos(j / 90 * DPI), Math.sin(j / 90 * DPI))); const u = K.lim(mundo.demo * 3 - 2, 0, 1); if (u > 0) K.linea(g, aro, 1.5, K.tono('tenue', .45 * u)); }
    if (mundo.demo < 1) { const q = trazo(v, cs, { largo: 4.4, max: t, fantasma: 0 }); cabeza(v, q); K.asa('punto', q[0], q[1], asaPunto(rango)); return; }
    if (rango > .05) cadena(v, cs, t);
    const q = trazo(v, cs, { a: mundo.solto ? 0 : mundo.min, b: mundo.solto ? DPI : mundo.max, max: mundo.solto ? 4.4 : rango, largo: 4.4, fantasma: rango < .01 ? 0 : .2 });
    cabeza(v, q);
    if (!mundo.solto) K.asa("punto", q[0], q[1], asaPunto(rango));
  }
  const asaPunto = (rango) => ({ etiqueta: "Punto que gira", min: -720, max: 720, valor: (mundo.ang * 180) / Math.PI, paso: 15, texto: (a) => Math.round(a) + " grados", llama: rango < .1,
      mover: (_a, _b, x, y) => girar(x, y), poner: (a) => gira((a * Math.PI) / 180), suelta: () => { if (logrados.has("vuelta")) { mundo.solto = true; } } });
  function girar(x, y) { const a = Math.atan2(vis.cy - y, x - vis.cx); let d = a - (((mundo.ang + Math.PI) % DPI + DPI) % DPI - Math.PI); while (d > Math.PI) d -= DPI; while (d < -Math.PI) d += DPI; gira(mundo.ang + d); }
  function gira(a) { if (mundo.demo < 1) { mundo.demo = 1; mundo.ang = mundo.min = mundo.max = a; return; } mundo.ang = a; mundo.min = Math.min(mundo.min, a); mundo.max = Math.max(mundo.max, a); if (mundo.max - mundo.min >= DPI) lograr("vuelta", "logro"); }

  function d1(v, cs) {
    const s = Math.sin(v.pt), fin = proy(v, 0, 0, v.an), ini = proy(v, 0, 0, 0);
    if (s > .02) K.linea(g, [ini, fin], 1.25, K.tono("tenue", .5));
    cadena(v, cs, t); const q = trazo(v, cs, { largo: 6.4 }); const p = M.posicion(cs, t), h = proyC(v, p[0], p[1]);
    if (s > .02) K.linea(g, [h, q], 1.25, K.tono("tenue", .55), [3, 5]); K.punto(g, h[0], h[1], 4, K.tono("guinda", 1)); cabeza(v, q);
    if (!logrados.has("lado")) K.asa("tiempo", fin[0], fin[1], { etiqueta: "Eje del tiempo: punto de vista", min: 0, max: 90, valor: (mundo.psi * 180) / Math.PI, paso: 5, texto: (a) => Math.round(a) + " grados hacia un lado", llama: mundo.psi < .05,
      mover: (_a, _b, x) => rodear((x - L.w / 2) / (L.w * .36)), poner: (a) => rodear(Math.sin((a * Math.PI) / 180)) });
    if (toma > .8 || tm < 9) { if (fin[0] + 96 > L.w) K.rotulo("rtiempo", L.w - 10, fin[1] - 48, "tiempo", "nota", "-100%"); else K.rotulo("rtiempo", fin[0] + 28, fin[1] - 11, "tiempo", "nota", "0"); }
    if (logrados.has("lado") && toma > .8) K.rotulo("sen", Math.max(v.cx, 70), v.cy - v.R - 40, "altura = <b>sen</b> <i>t</i>");
  }
  function rodear(s) { if (logrados.has("lado")) return; s = K.lim(s, 0, 1); if (s > .985) s = 1; mundo.psi = Math.asin(s); if (s === 1) { desde = { ...vis, pc: Math.PI / 2, pt: Math.PI / 2 }; toma = 0; lograr("lado", "logro"); } else if (!logrados.has("lado")) decir(s > .3 ? "medio" : "inicio"); }

  const enlace = (v, cs, q) => { const p = M.posicion(cs, t), h = proyC(v, p[0], p[1]); if (v.pt > 1.4) K.linea(g, [h, q], 1.25, K.tono("tenue", .5), [3, 5]); K.punto(g, h[0], h[1], 4, K.tono("guinda", 1)); };
  const eje = (v) => { if (v.pt > .3) K.linea(g, [proy(v, 0, 0, 0), proy(v, 0, 0, v.an)], 1.25, K.tono("linea", 1)); };
  function d2(v, cs) {
    eje(v); const hecho = mundo.corre >= 0, av = hecho ? Math.min(DPI, t - mundo.corre) : 0;
    if (v.pt > 1.5) { for (let k = 1; k < 4; k++) { const x = v.tx + v.an * k / 4; K.linea(g, [[x, v.cy - 5], [x, v.cy + 5]], 1.25, K.tono("tenue", .6)); if ((k === 2 || L.w >= 700) && toma > .9 && !hecho) K.rotulo("c" + k, x, v.cy + 18, ["¼", "½", "¾"][k - 1], "nota"); } }
    cadena(v, cs, t);
    if (mundo.pred) K.linea(g, mundo.pred.map((y, j) => (y === null ? null : proy(v, 0, y, (j / 128) * v.an))), v.g * .55, K.tono("ambar", 1));
    if (hecho) { const q = trazo(v, cs, { a: 0, b: av, max: av, largo: 4.4, fantasma: av < .02 ? 0 : av >= DPI ? .35 : .2 }); enlace(v, cs, q); cabeza(v, q); }
    else { const p = M.posicion(cs, t), h = proyC(v, p[0], p[1]); K.punto(g, h[0], h[1], 5, K.tono("tinta", 1)); if (toma > .9) { if (!mundo.dib && !mundo.pred) { K.rotulo("ini", v.tx, v.cy + 18, L.w < 700 ? "inicio" : "empieza la vuelta", "nota", "0"); K.rotulo("fin", v.tx + v.an, v.cy + 18, L.w < 700 ? "fin" : "termina la vuelta", "nota", "-100%"); K.rotulo("aqui", v.tx + v.an / 2, v.cy - 40, "dibuja aquí tu onda", "nota"); const y = v.cy, x = v.tx; K.punto(g, x, y, 6, K.tono("ambar", 1)); g.lineWidth = 1.5; g.strokeStyle = K.tono("ambar", .5); g.beginPath(); g.arc(x, y, 12 + (quieto ? 0 : 3 * Math.sin(performance.now() / 350)), 0, 7); g.stroke(); } } }
  }
  let agarre = 0, activo = 0;
  function d3(v, cs) {
    const ap = K.lim(tm / 1.2 - 1.1, 0, 1) || (quieto ? 1 : 0); eje(v); if (ap > 0) { falta(v, cs, M.cuadrada, L.h * .58, ap); K.linea(g, cuadradaPts(v), 1.5, K.tono("tinta", .5 * ap)); }
    cadena(v, cs, t, activo); const q = trazo(v, cs, { largo: 5, fantasma: .4 }); enlace(v, cs, q); cabeza(v, q);
    if (toma < .55) return;
    const hy = L.h * .84, R = Math.min(v.R * .6, L.h * .09), w = L.w, xs = L.w < 700 ? [w * .14, w * .41, w * .66, w * .88] : [w * .32, w * .47, w * .6, w * .72], base = Math.min(hy + R + 8, L.h - 26);
    circuloSuelto(xs[0], hy, R, { f: 1, re: 1, im: 0 }, t, "guinda"); K.rotulo("e1", xs[0], base, "<b>sen</b> <i>t</i>");
    const uno = (k, x, r, clv, listo) => {
      if (L.w >= 700) K.rotulo("m" + k, (x + xs[(k - 3) / 2]) / 2, base, "+"); K.rotulo("e" + k, x, base, `${listo ? frac(k) : `<span class="v">${num(r)}</span>`} <b>sen</b> ${k}<i>t</i>`, "suma");
      conAsa("r" + k, x, hy, R, r, listo, { f: k, pista: mundo.falla[k] > 2 ? 1 / k : 0, poner: (a) => { mundo[clv] = a; }, suelta: (tecla) => {
        if (Math.abs(mundo[clv] - 1 / k) >= .045) return fallo(k, mundo[clv], 1 / k, tecla); mundo[clv] = 1 / k;
        if (k === 3) { mundo.h3 = true; mundo.r5 = .5; decir("tercio"); } else if (k === 5) { mundo.h5 = true; mundo.r7n = .4; decir("quinto"); } else { mundo.h7n = true; lograr("cuadrada", "logro"); } } });
    };
    uno(3, xs[1], mundo.r3, "r3", mundo.h3); if (mundo.h3) uno(5, xs[2], mundo.r5, "r5", mundo.h5);
    if (mundo.h5) uno(7, xs[3], mundo.r7n, "r7n", mundo.h7n);
  }
  function fila(cs, n, x0, x1, hy, s, rmin) {   // los círculos, en fila, son el control: x del borde de cada uno
    const r = cs.map((c) => Math.max(rmin, Math.hypot(c.re, c.im) * s)), suma = r.reduce((a, b) => a + 2 * b, 0), hueco = Math.max(1.5, Math.min(9, (x1 - x0 - suma) / cs.length)), tot = suma + hueco * cs.length; let x = x0 + (x1 - x0 - tot) / 2; const xs = [];
    cs.forEach((c, j) => { circuloSuelto(x + r[j], hy, r[j], c, t, j < n ? "guinda" : "tenue", j < n ? 1 : .35); x += 2 * r[j] + hueco; xs.push(x - hueco / 2); }); return xs;
  }
  const cercano = (xs, x) => { let b = 0; xs.forEach((q, j) => { if (Math.abs(q - x) < Math.abs(xs[b] - x)) b = j; }); return b + 1; };
  function regla(k, xs, n, hy, s, min, etiqueta, poner, suelta) {
    const x = xs[n - 1], y = hy + s + 22; K.linea(g, [[xs[0] - 2 * s, y], [xs[xs.length - 1], y]], 1.25, K.tono("linea", 1)); K.linea(g, [[x, hy - Math.min(s, 14)], [x, y]], 1.25, K.tono("ambar", 1));
    K.asa(k, x, y, { etiqueta, min, max: xs.length, valor: n, paso: 1, texto: (a) => a + " círculos", llama: !mundo["m" + k], inicia: () => { mundo["m" + k] = 1; }, mover: (_a, _b, px) => poner(Math.max(min, cercano(xs, px))), poner, suelta });
  }
  function d4(v, cs) {
    eje(v); K.linea(g, cuadradaPts(v), 1.5, K.tono("tinta", .35)); cadena(v, cs, t); const q = trazo(v, cs, { largo: 5, fantasma: .4 }); enlace(v, cs, q); cabeza(v, q);
    if (toma < .55) return;
    const n = mundo.n, s = v.R * .85, hy = L.h * .66, xs = fila(M.impares(60), n, L.w * .05, L.w * .95, hy, s, .6);
    regla("n", xs, n, hy, s, 1, "Cuántos círculos se suman", (a) => { mundo.n = a; if (a >= 24) lograr("muchos", "logro"); else if (a >= 9 && !logrados.has("muchos")) decir("medio"); });
    const u = 2 * n - 1, corto = L.w < 700, f = (k) => `${k === 1 ? "" : frac(k) + " "}<b>sen</b> ${k === 1 ? "" : k}<i>t</i>`;
    const partes = n <= 3 ? Array.from({ length: n }, (_, j) => f(2 * j + 1)) : (corto ? [f(1), f(3)] : [f(1), f(3), f(5)]).concat("…", `<span class="v">1/${u}</span> <b>sen</b> ${u}<i>t</i>`);
    K.rotulo("ec", L.w / 2, hy + s + 52, partes.join(" &nbsp;+&nbsp; "));
    if (n >= 24) { const a = DPI + Math.PI / (2 * n), y = M.posicion(cs, a)[1], p = proy(v, 0, y, zDe(v, a)); K.linea(g, [[p[0] + 5, p[1] - 5], [p[0] + 16, p[1] - 16]], 1.25, K.tono("tenue", 1)); K.rotulo("gibbs", p[0] + 20, p[1] - 34, "se pasa 9 % del salto", "nota", L.w < 700 ? "-80%" : "0"); }
  }
  /* Sierra: misma escena, otra meta. Aquí nadie dice la velocidad: hay que leerla en lo que falta. */
  function dS(v, cs) {
    const ap = K.lim(tm / 1.2 - 1.1, 0, 1) || (quieto ? 1 : 0); eje(v); if (ap > 0) { falta(v, cs, M.sierra, L.h * .56, ap); K.linea(g, sierraPts(v), 1.5, K.tono("tinta", .5 * ap)); }
    cadena(v, cs, t); const q = trazo(v, cs, { largo: 5, fantasma: .4 }); enlace(v, cs, q); cabeza(v, q);
    if (mundo.hS) { const todos = M.impares(8).concat(M.pares(8)).sort((a, b) => a.f - b.f), xs = fila(todos, 16, L.w * .05, L.w * .95, L.h * .86, L.h * .1, .6); void xs; return; }
    if (toma < .55) return;
    const m = L.w < 700, R = Math.min(L.h * .1, 60), x = L.w * (m ? .24 : .42), y = L.h * .86;
    conAsa("rs", x, y, R, mundo.sr, false, { f: mundo.sf, pista: mundo.falla.s > 2 ? .5 : 0, poner: (a) => { mundo.sr = a; }, suelta: juzgarSierra });
    K.pasos("sf", L.w * (m ? .68 : .56), y - 20, { etiqueta: "Vueltas del círculo nuevo", valor: mundo.sf, texto: (a) => a + (a === 1 ? " vuelta" : " vueltas"), poner: (a) => { mundo.sf = K.lim(a, 1, 9); juzgarSierra(true); } });
  }
  function juzgarSierra(tecla) {
    if (mundo.sf === 2 && Math.abs(mundo.sr - .5) < .06) { mundo.sr = .5; mundo.hS = true; lograr("sierra", "logro"); return; }
    if (mundo.sf === 2) { if (tecla !== true) mundo.falla.s = (mundo.falla.s || 0) + 1; decir(mundo.falla.s > 2 ? "ayuda" : mundo.sr > .5 ? "menos" : "mas"); } else decir(mundo.sf % 2 ? "impar" : "otra");
  }
  function d5(v, cs) {
    const ob = mundo.meta && [{ f: mundo.meta[0], re: .5, im: 0 }, { f: mundo.meta[1], re: .5, im: 0 }];
    if (ob) if (!girando() && toma > .55) K.linea(g, curva(v, ob, 0, DPI, 700), 2.5, K.tono("tenue", .75), [1, 8]);
    cadena(v, cs, t); const q = trazo(v, cs, { largo: 3.4, fantasma: .2 }); cabeza(v, q);
    if (!girando() && toma > .55 && mundo.p !== mundo.q) for (let j = 0, d = Math.abs(mundo.p - mundo.q); j < d; j++) { const p = M.posicion([{ f: mundo.p, re: 1, im: 0 }], (DPI * j) / d), z = proy(v, p[0], p[1], 0); K.punto(g, z[0], z[1], 3.5, K.tono("guinda", 1)); }
    if (toma < .55 || girando()) return;
    const m = L.w < 700, r = m ? 30 : Math.min(L.w * .06, 74), y = m ? L.h * .77 : L.h * .44, ds = m ? .25 : .36;
    const uno = (k, x) => { const f = mundo[k]; circuloSuelto(x, y, r, { f, re: 1, im: 0 }, t, "guinda"); K.pasos("p" + k, x, y + r + 10, { etiqueta: k === "p" ? "Vueltas del primer círculo" : "Vueltas del segundo círculo", valor: f, texto: (a) => (a === 0 ? "quieto" : `${Math.abs(a)} ${Math.abs(a) === 1 ? "vuelta" : "vueltas"} ${a > 0 ? "↺" : "↻"}`), poner: (a) => { mundo[k] = K.lim(a, -7, 7); juzgarFlor(); } }); };
    uno("p", L.w * (.5 - ds)); uno("q", L.w * (.5 + ds));
  }
  function juzgarFlor() {
    const a = [mundo.p, mundo.q], n = M.petalos(...a);
    if (mundo.flor === 0) { if (M.mismaFlor(a, [2, -3])) { mundo.flor = 1; mundo.meta = null; lograr("flor", "logro"); } else decir(n === 5 ? "casi" : "inicio"); }
    else if (n === 8) decir("ocho"); else if (clave !== "logro" || n !== 5) decirTexto("libre", n === 0 ? ["Juntos hacen un solo círculo.", ""] : [n === 1 ? "Los brazos se alinean una vez: un pétalo." : Math.abs(mundo.p - mundo.q) === n ? `Los brazos se alinean ${n} veces: ${n} pétalos.` : `Se alinean ${Math.abs(mundo.p - mundo.q)} veces, pero el trazo se repite: ${n} pétalos.`, "¿Puedes hacer una de ocho?"]);
  }
  function d6(v, cs) {
    if (mundo.dib) { K.linea(g, mundo.dib, v.g, K.tono("ambar", 1)); return; }
    if (!mundo.tr) { cadena(v, cs, t, 0, .35); return; }
    K.linea(g, mundo.tr.px, 2, K.tono("ambar", .6)); const q = trazo(v, cs, { largo: 2.6, fantasma: .2 }); cadena(v, cs, t); cabeza(v, q);
    const top = mundo.tr.cs.slice(0, L.w < 700 ? 60 : 100), s = Math.min(22, L.h * .05) / Math.hypot(top[0].re, top[0].im), xs = fila(top, mundo.nt, L.w * .05, L.w * .95, L.h - 66, s, .5);
    regla("nt", xs, Math.min(mundo.nt, xs.length), L.h - 66, 22, 1, "Cuántos círculos dibujan el trazo", (a) => { mundo.nt = a; });
  }
  function adoptar(px) {
    const p = M.remuestrear(px, 256); if (!p.length) return; const c = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / 256);
    mundo.tr = { c, px: p.concat([p[0]]), cs: M.circulosDe(p.map((q) => [(q[0] - c[0]) / 100, -(q[1] - c[1]) / 100])) }; mundo.nt = 8; t = 0; desde = { ...vis }; toma = 0; lograr("trazo", "logro");
  }
  function ejemplo() { const s = Math.min(L.w * .13, L.h * .125), px = []; for (let j = 0; j < 400; j++) { const a = (j / 400) * DPI, r = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a); px.push([L.w / 2 + Math.sin(a) * r * s, L.h * .44 - Math.cos(a) * r * s]); } adoptar(px); }

  function dibujarSala(v, cs) {
    const m = L.w < 700; eje(v); K.linea(g, cuadradaPts(v), 1.5, K.tono("tinta", .35)); cadena(v, cs, t, 7); const q = trazo(v, cs, { largo: 5, fantasma: .4 }); enlace(v, cs, q); cabeza(v, q);
    const van = M.impares(30).filter((c) => c.f !== 7 && (disp.get(c.f)?.re || 0) > .001).length; K.rotulo("van", m ? L.w / 2 : L.w * .36, m ? L.h * .38 : L.h * .88, `Simulación: ${van} de 29 ${m ? "ya pusieron el suyo" : "compañeros ya pusieron su círculo"}`, "nota");
    if (!m) { const todos = M.impares(30), xs = L.w * .72, s = v.R * .8, hy = L.h * .74; let x = L.w * .05, h = (xs - x - 2 * s * 2.35) / 30;
      todos.forEach((c) => { const d = disp.get(c.f), r = Math.max(.6, (d ? d.re : 0) * s); const R0 = c.re * s; x += R0; circuloSuelto(x, hy, r, c, t, c.f === 7 ? "ambar" : "guinda", d && d.re > .001 ? 1 : .2); x += R0 + h; }); }
    const tel = $("telefono").getBoundingClientRect(), b = $("lienzo").getBoundingClientRect(), x = tel.left - b.left + tel.width / 2, y = tel.top - b.top + tel.height * (m ? .62 : .55), e = m ? 150 : 170, r = mundo.r7 * e;
    circuloSuelto(x, y, r, { f: 7, re: 1, im: 0 }, t, "ambar"); $("tel-d").textContent = "Tu círculo gira siete veces más rápido";
    K.asa("r7", x + r, y, { etiqueta: "Tamaño de tu círculo", min: 0, max: .6, valor: mundo.r7, paso: .01, llama: !mundo.mr7, inicia: () => { agarre = mundo.r7; mundo.mr7 = 1; }, mover: (dx) => { mundo.r7 = K.lim(agarre + dx / e, 0, .6); }, poner: (a) => { mundo.r7 = a; },
      suelta: () => { if (Math.abs(mundo.r7 - 1 / 7) < .028) { mundo.r7 = 1 / 7; mundo.h7 = true; decir("logro"); } else if (mundo.h7 && mundo.r7 < .03) decir("cero"); else decir(mundo.r7 > 1 / 7 ? "menos" : "mas"); } });
  }

  /* ── Voz ── */
  function decirTexto(k, [a, b]) { const firma = k + a; if (decirTexto.f === firma) return; decirTexto.f = firma; clave = k; const s = $("voz"); s.classList.add("cambia"); clearTimeout(decirTexto.t); decirTexto.t = setTimeout(() => { $("frase").textContent = a; $("pista").innerHTML = b; s.classList.remove("cambia"); }, quieto ? 0 : 280); }
  function decir(k) { decirTexto(k, sala ? G.salon[k] : G.momentos[i].frases[k]); }
  function lograr(id, k) { logrados.add(id); decir(k); $("seguir").classList.add("listo"); }

  /* ── Navegación: cada momento es su propia curva ── */
  const mariposa = (a) => { const r = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a); return [(Math.sin(a) * r) / 3.2, (Math.cos(a) * r) / 3.2 - .12]; }, on = (cs, w) => (a) => [(a / DPI) * 2 - 1, M.posicion(cs, a * w)[1] * .75], fr = (cs, e) => (a) => M.posicion(cs, a).map((q) => q * e);
  const formas = [fr(M.impares(1), .85), on(M.impares(1), 1), fr(M.impares(2), .68), on(M.impares(3), 1), on(M.impares(16), 1), (a) => [(a / DPI) * 2 - 1, .62 - ((a * 2 / DPI) % 1) * 1.24], fr([{ f: 2, re: .5, im: 0 }, { f: -3, re: .5, im: 0 }], .95), mariposa], lz = [];
  G.momentos.forEach((m, j) => { const li = document.createElement("li"), b = document.createElement("button"); b.title = m.nombre; b.setAttribute("aria-label", `${j + 1}. ${m.nombre}`); const c = document.createElement("canvas"); const nm = document.createElement("span"); nm.textContent = m.nombre; b.append(c, nm); li.append(b); $("momentos").append(li); b.onclick = () => ir(j); lz.push({ b, c, l: K.lienzo(c), pts: Array.from({ length: 181 }, (_, k) => formas[j]((k / 180) * DPI)) }); });
  function glifos(ahora) {
    lz.forEach((z, j) => { const { g: q, w } = z.l, act = j === i && !sala, abierta = [1, 3, 4, 5].includes(j), esc = (p) => [w / 2 + p[0] * w * .42, w / 2 - p[1] * w * .42], P = z.pts; if (!act && z.firma === tema + act) return; z.firma = tema + act;
      q.clearRect(0, 0, w, w); K.linea(q, P.map(esc), 2.6, K.tono("tinta", act ? .3 : .4)); if (!act) return;
      const n = 180, k = corre ? (ahora / 16) % n : n * .8, s = []; for (let a = 0; a <= 70; a++) { let d = Math.round(k - 70 + a); if (d < 0) { if (abierta) { s.push(null); continue; } d += n; } s.push(esc(P[d % n])); } K.estela(q, s, 3.6, "tinta", .3); });
  }
  function ir(j) {
    if (sala) alternarSala(false); if (vis) desde = { ...vis }; toma = 0; antes = i; tm = 0; i = K.lim(j, 0, 7); activo = 0; $("ahora").textContent = G.momentos[i].nombre; $("oir").classList.toggle("mudo", i < 1 || i > 5);
    if (i > 0) mundo.solto = true; if (i !== 1 || !logrados.has("lado")) if (i <= 1) mundo.psi = i === 1 && logrados.has("lado") ? Math.PI / 2 : 0;
    if (i === 2 && mundo.corre >= 0) { mundo.corre = -1; mundo.pred = null; logrados.delete("predice"); }
    if (i === 7 && !mundo.tr) mundo.dib = null;
    const id = G.momentos[i].id, F = { cuadrada: mundo.h7n ? "logro" : mundo.h5 ? "quinto" : mundo.h3 ? "tercio" : null, sierra: mundo.hS ? "logro" : null, flor: mundo.flor ? "logro" : null }[id]; decir(F || (logrados.has(id) ? "logro" : "inicio"));
    $("seguir").classList.toggle("listo", logrados.has(id)); $("seguir").textContent = i === 7 ? "Al inicio" : "Seguir";
    lz.forEach((z, k) => (k === i ? z.b.setAttribute("aria-current", "step") : z.b.removeAttribute("aria-current")));
  }
  /* Con servir.mjs, el equipo docente puede pasar de la simulación al salón con teléfonos. En cualquier otro lugar queda la simulación. */
  let salonReal = false; if (location.protocol === "http:") fetch("/docente/estado").then((r) => { salonReal = r.ok; $("con-telefonos").hidden = !(sala && salonReal); }, () => {});
  function alternarSala(si) { if (vis) desde = { ...vis }; toma = 0; sala = si; $("telefono").hidden = !si; $("con-telefonos").hidden = !(si && salonReal); $("salon").setAttribute("aria-pressed", si); if (si) { $("oir").classList.remove("mudo"); mundo.sala0 = previo; mundo.r7 = .5; mundo.h7 = false; mundo.mr7 = 0; disp.clear(); decir(quieto ? "falta" : "entra"); $("seguir").classList.remove("listo"); $("seguir").textContent = "Volver"; } }

  /* ── Manos sobre el fondo ── */
  let mano = null; const esc = $("escenario");
  esc.addEventListener("pointerdown", (e) => { if (sala || e.target.closest(".asa,.paso,button")) return; const r = esc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; esc.setPointerCapture(e.pointerId); mano = { x, y, psi: Math.sin(mundo.psi) };
    if (i === 0 && !mundo.solto) mano.gira = Math.hypot(x - vis.cx, y - vis.cy) > 20; if (i === 2 && mundo.corre < 0 && toma > .9) { mundo.pred = mundo.pred || Array(129).fill(null); mundo.dib = true; mano.j = Math.round(K.lim((x - vis.tx) / vis.an, 0, 1) * 128); mano.h = K.lim((vis.cy - y) / vis.R, -1.9, 1.9); } if (i === 7 && !mundo.tr) mundo.dib = [[x, y]]; });
  esc.addEventListener("pointermove", (e) => { if (!mano) return; const r = esc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (i === 0 && mano.gira) girar(x, y); if (i === 1) rodear(mano.psi + (x - mano.x) / (L.w * .36));
    if (i === 2 && mundo.pred && mundo.corre < 0) { const j = Math.round(K.lim((x - vis.tx) / vis.an, 0, 1) * 128), h = K.lim((vis.cy - y) / vis.R, -1.9, 1.9); if (mano.j === null) mundo.pred[j] = h; else { const a = mano.j, s = Math.sign(j - a) || 1; for (let k = a; k !== j + s; k += s) mundo.pred[k] = j === a ? h : K.lerp(mano.h, h, (k - a) / (j - a)); } mano.j = j; mano.h = h; }
    if (i === 7 && Array.isArray(mundo.dib)) { const u = mundo.dib[mundo.dib.length - 1]; if (Math.hypot(u[0] - x, u[1] - y) > 2) mundo.dib.push([x, y]); } });
  const soltar = () => { if (!mano) return; mano = null; if (i === 0 && logrados.has("vuelta")) mundo.solto = true;
    if (i === 2 && mundo.dib) { mundo.dib = null; if (mundo.pred.filter((y) => y !== null).length > 112) correrOnda(); else decir("falta"); }
    if (i === 7 && Array.isArray(mundo.dib)) { const d = mundo.dib; mundo.dib = null; let s = 0; for (let k = 1; k < d.length; k++) s += Math.hypot(d[k][0] - d[k - 1][0], d[k][1] - d[k - 1][1]); if (s > 120) adoptar(d); } };
  esc.addEventListener("pointerup", soltar); esc.addEventListener("pointercancel", soltar);
  function correrOnda() { t = 0; mundo.corre = 0; if (!corre) { t = DPI; } decir("corre"); }
  $("voz").addEventListener("click", (e) => { const h = e.target.dataset?.hacer; if (h === "verla") correrOnda(); if (h === "ejemplo") ejemplo(); if (h === "redibujar") { if (i === 2) { mundo.corre = -1; mundo.pred = null; logrados.delete("predice"); } else { mundo.tr = null; logrados.delete("trazo"); } decir("inicio"); $("seguir").classList.remove("listo"); } });

  /* ── Botones ── */
  const icono = () => { $("pausa").innerHTML = corre ? '<svg viewBox="0 0 18 18"><path d="M5 3v12M13 3v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 18 18"><path d="M5 3l10 6-10 6z" fill="currentColor"/></svg>'; $("pausa").setAttribute("aria-label", corre ? "Pausar el movimiento" : "Reanudar el movimiento"); };
  $("pausa").onclick = () => { corre = !corre; icono(); };
  $("oir").onclick = () => { sonido = !sonido; $("oir").setAttribute("aria-pressed", sonido); };
  $("salon").onclick = () => (sala ? ir(i) : alternarSala(true)); $("seguir").onclick = () => (sala ? ir(i) : ir((i + 1) % 8));
  let tema = localStorage.getItem("aula-tema") || (matchMedia("(prefers-color-scheme:dark)").matches ? "oscuro" : "claro");
  const vestir = () => { document.documentElement.dataset.tema = tema; K.leerColores(); }; $("tema").onclick = () => { tema = tema === "claro" ? "oscuro" : "claro"; localStorage.setItem("aula-tema", tema); vestir(); };
  addEventListener("keydown", (e) => { if (e.target.closest?.(".asa,.paso")) return; if (e.key === "ArrowRight") ir(i + 1); if (e.key === "ArrowLeft") ir(i - 1); if (e.key === " " && e.target === document.body) { e.preventDefault(); $("pausa").click(); } });
  const medir = () => { L.ajustar(); lz.forEach((z) => { z.l.ajustar(); z.firma = null; }); }; addEventListener("resize", medir); new ResizeObserver(medir).observe(esc);
  vestir(); icono(); medir(); const h = +location.hash.slice(1); ir(h >= 1 && h <= 8 ? h - 1 : 0); toma = 1; if (location.hash === "#salon") alternarSala(true);
  window.__escena = { mundo, ir, get i() { return i; }, get t() { return t; },
    /* Pruebas: avanza el reloj sin depender de la pestaña visible. */
    avanza(s) { manual = 1; let a = previo; for (let k = 0; k < s * 60; k++) { a += 1000 / 60; cuadro(a); } manual = 0; const r = performance.now(); mundo.sala0 += r - previo; previo = r; } };
  requestAnimationFrame(cuadro);
})();
