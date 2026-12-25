/* La escena: UN trazo, un punto que lo recorre y la recta que ese punto lleva consigo.
   mundo = lo que la persona hizo; toma = avance de la cámara (0 a 1); X = dónde va el punto. Cada cuadro se dibuja solo con eso.
   Coordenadas del trazo: x de 0 a 1 y la altura en la misma unidad, así la inclinación en pantalla es la inclinación real. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, $ = (id) => document.getElementById(id);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, L = K.lienzo($("lienzo")), g = L.g;
  const UNOS = 20, JALON = .1, r0 = 58, CERCA5 = 1000, DATO = .66, MIL = 128;
  const mundo = { c: null, X: 0, fase: 0, demo: 0, dib: null, morfo: 1, crudo: null, u: 0, hallados: new Set(), pred: null, corre: -1, h: 0, hv: 0, uq: 0, doblo: false, borra: 0, xr: 0, C: 0, mano: false, tray: null, juicio: null, sala0: 0, m: 0, falla: {} };
  let i = 0, sala = false, corre = !quieto, toma = 1, tm = 9, desde = null, vis = null, foco = [.5, 0], sonido = false, previo = 0, manual = 0, clave = "", T = null, hist = [], agarre = 0;
  const logrados = new Set(), entre = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]), num = (v) => (Math.abs(v) < .005 ? "0" : (v < 0 ? "−" : "") + Math.abs(v).toFixed(2)), movil = () => L.w < 700;

  /* ── Lo que se sabe del trazo ── */
  function estudiar(c) {
    const y = M.rango((x) => M.altura(c, x)), m = M.rango((x) => M.inclinacion(c, x)), k = Math.max(...M.rango((x) => M.curvatura(c, x)).map(Math.abs));
    const zs = M.ceros((x) => M.inclinacion(c, x)).filter((z) => z > .015 && z < .985); let xm = 0; for (let j = 0; j <= 400; j++) if (Math.abs(M.inclinacion(c, j / 400)) > Math.abs(M.inclinacion(c, xm))) xm = j / 400;
    const ms = M.pedazos(c, UNOS); let mio = 9; for (let j = 5; j < 13; j++) if (Math.abs(ms[j]) > Math.abs(ms[mio])) mio = j;
    return { c, y, alto: Math.max(.08, y[1] - y[0]), medio: (y[0] + y[1]) / 2, mm: Math.max(-m[0], m[1]), zs, xm, ms, mio, x0: M.curvoEInclinado(c), zmax: [200, 500, 1000, 2000, 5000].find((z) => z > (k * .125 * 1100) / 1.6) || 5000 };
  }
  function usar(c) { T = estudiar(c); Object.assign(mundo, { pred: null, corre: -1, xr: 0, C: 0, borra: 0, u: 0, uq: 0, h: 0, doblo: false, falla: {}, toco: false }); mundo.hallados.clear(); const t = logrados.has("tuyo"); logrados.clear(); if (t) logrados.add("tuyo"); }
  const desfase = () => T.alto * .3, F = (x) => M.altura(T.c, x) + mundo.hv * M.jalon(x), D = (x, lado) => M.inclinacion(T.c, x) + mundo.hv * M.jalon1(x, lado), H = (x) => M.altura(T.c, 0) + mundo.C + M.acumular(T.c, x);
  const yEjemplo = () => { const s = L.w * (movil() ? .84 : .8), a = T0.y[1] - T0.y[0]; return K.lim((L.h * .34) / (s * a), 1, 2.3); }; let T0 = estudiar(M.ejemplo());
  const tramos = () => { const s = escala6(); return M.pide(K.lim((L.h * .3) / (s * .162), 1, 3)); }, escala6 = () => L.w * (movil() ? .84 : .8);

  /* ── Cámara. Guarda dónde cae en pantalla un punto fijo del trazo (foco) y la escala en logaritmo: así un acercamiento de mil veces no se sale de cuadro ── */
  const escalaBase = () => Math.min(L.w * (movil() ? .84 : .8), (L.h * (movil() ? .36 : .4)) / T.alto);
  function camara() {
    const w = L.w, h = L.h, m = movil(), bajo = h * (m ? .19 : .18), alta = h * .305, S = escalaBase();
    const planta = (s, cx, cy, ym, o) => ({ lS: Math.log(s), px: cx + (foco[0] - .5) * s, py: cy - (foco[1] - ym) * s, b: h * (m ? .77 : .765), p: Math.min(m ? 58 : 130, bajo / T.mm), ab: 1, red: 0, op: .3, g: m ? 4 : 4.5, lt: 1.3, ...o });
    if (sala) { const s = m ? Math.min(w * .84, (h * .3) / T.alto) : Math.min(w * .6, (h * .36) / T.alto), pp = Math.min(m ? 40 : 64, (h * .15) / T.mm); return m ? planta(s, w / 2, h * .22, T.medio, { ab: 0, p: pp, b: h * .7 }) : planta(s, w * .36, h * .3, T.medio, { p: pp, b: h * .77 }); }
    if (i === 0) return planta(Math.min(w * (m ? .84 : .8), (h * .66) / T.alto), w / 2, h * .5, T.medio, { ab: 0, b: h * 1.2, op: .22 });
    if (i === 1) { const s = S * Math.exp(mundo.u * Math.log(T.zmax)); return { ...planta(s, w / 2, 0, 0, {}), px: w / 2 + (foco[0] - T.x0) * s, py: h * .5 - (foco[1] - F(T.x0)) * s, ab: 0, b: h * 1.2, red: 1, op: .9, lt: 0 }; }
    if (i === 4) { const u = mundo.uq, s = S * Math.exp(u * Math.log(CERCA5)), q = K.suave(Math.min(1, u * 2.5)), y = alta4() - (F(.5) - T.medio) * S; return { ...planta(s, w / 2, 0, 0, {}), px: w / 2 + (foco[0] - .5) * s, py: K.lerp(y, h * .5, q) - (foco[1] - F(.5)) * s, p: Math.min(m ? 58 : 130, bajo / Math.max(T.mm, Math.abs(M.inclinacion(T.c, .5)) + 3 * JALON / M.ANCHO)), ab: 1 - Math.min(1, u * 5), red: mundo.doblo ? Math.min(1, u * 3) : 0, op: .9 }; }
    if (i === 5) return planta(Math.min(w * (m ? .78 : .8), (h * (m ? .4 : .42)) / (T.alto * 1.3)), w * (m ? .47 : .5), alta + h * .01, T.medio - desfase() / 2, { op: .9 });
    if (i === 6) return planta(escala6(), w / 2, alta, 0, { op: .9, p: (bajo * .85) / tramos()[0].m });
    return planta(S, w / 2, alta, T.medio, {});
  }
  /* En la esquina hace falta aire arriba para el anillo: si el trazo pasa alto por el centro, todo baja un poco; y el jalón se detiene antes de salirse. */
  const alta4 = () => Math.max(L.h * .305, 70 + .06 * escalaBase() + (M.altura(T.c, .5) - T.medio) * escalaBase());
  const topes = () => { const S = escalaBase(), y = alta4() - (M.altura(T.c, .5) - T.medio) * S; return [K.lim(-(L.h * .62 - y) / S, -JALON, -.05), K.lim((y - 68) / S, .05, JALON)]; };
  const px = (x, y) => [vis.px + (x - foco[0]) * vis.S, vis.py - (y - foco[1]) * vis.S], ab = (x, v) => [vis.px + (x - foco[0]) * vis.S, vis.b - v * vis.p], deX = (a) => foco[0] + (a - vis.px) / vis.S, deY = (b) => foco[1] + (vis.py - b) / vis.S;
  function enfocar(x, y) { for (const c of [vis, desde]) if (c) { const s = Math.exp(c.lS); c.px += (x - foco[0]) * s; c.py -= (y - foco[1]) * s; } foco = [x, y]; }

  /* ── Piezas del dibujo ── */
  function curva(fn, a, b, n = 260, en = px) { const s = []; for (let j = 0; j <= n; j++) { const x = a + ((b - a) * j) / n; s.push(en(x, fn(x))); } return s; }
  function trazo(op = vis.op, fn = F, fin = 1) {
    if (op < .01) return; const a = Math.max(0, deX(-30)), b = Math.min(fin, deX(L.w + 30)); if (b <= a) return;
    K.linea(g, a < .5 && b > .5 ? curva(fn, a, .5, 160).concat(curva(fn, .5, b, 160)) : curva(fn, a, b), vis.g, K.tono("tinta", op));
  }
  function recta(x, y, m, largo, ancho, u, col = "guinda", guion) { const [a, b] = px(x, y), k = largo / Math.hypot(1, m); K.linea(g, [[a - k, b + m * k], [a + k, b - m * k]], ancho, K.tono(col, u), guion); }
  function memoria(op) {   // las rectas que ya pasaron y lo recién recorrido: juntas dejan ver la curva
    for (const q of hist) if (q.recta && op) { const u = 1 - q.e / 2.6; if (u > 0) recta(q.x, F(q.x), D(q.x), vis.p * vis.lt, 1.2, .55 * u * u * op); }
    const s = hist.filter((q) => q.e < 1.5).map((q) => px(q.x, F(q.x))); if (s.length > 1) K.estela(g, s, vis.g + .5, "tinta", vis.op);
  }
  const cabeza = (x, y) => K.punto(g, x, y, vis.g * .5 + 3, K.tono("tinta", 1)), aro = (q, r, nombre, guion) => { g.save(); g.lineWidth = 1.75; g.strokeStyle = K.tono(nombre, .9); if (guion) g.setLineDash(guion); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.stroke(); g.restore(); };
  function eje(u = vis.ab) { if (u > .01) K.linea(g, [ab(0, 0), ab(1, 0)], 1.25, K.tono("tenue", .4 * u)); }
  function ceros(u = vis.ab) { for (const z of mundo.hallados) { const a = ab(z, 0), b = px(z, F(z)); K.linea(g, [[b[0], b[1] + 12], [a[0], a[1] - 8]], 1.25, K.tono("tenue", .55 * u), [2, 6]); K.punto(g, a[0], a[1], 4.5, K.tono("guinda", u)); } }
  function segunda(a, b, op = 1) {   // la derivada; se parte de verdad donde el trazo tiene una esquina
    if (vis.ab < .01 || b <= a) return; const est = K.tono("guinda", op * vis.ab), ancho = vis.g * .8;
    if (Math.abs(mundo.hv) < .002 || b <= .5) return K.linea(g, curva(D, a, b, 260, ab), ancho, est);
    const izq = curva((x) => D(x, -1), a, .5, 160, ab), der = curva((x) => D(x, 1), .5, b, 160, ab), p = izq[160], q = der[0]; K.linea(g, izq, ancho, est); K.linea(g, der, ancho, est);
    if (Math.abs(p[1] - q[1]) > 14) for (const z of [p, q]) { K.punto(g, z[0], z[1], 6, K.tono("guinda", vis.ab)); K.punto(g, z[0], z[1], 3.4, K.tono("fondo", 1)); }
  }
  function barraAbajo(x, m, u = 1) { const a = ab(x, 0), b = ab(x, m), ar = px(x, F(x)); if (Math.min(a[1], b[1]) - ar[1] > 26) K.linea(g, [[ar[0], ar[1] + 14], [a[0], Math.min(a[1], b[1]) - 7]], 1.25, K.tono("tenue", .55 * u), [2, 6]); if (Math.abs(a[1] - b[1]) > .6) K.linea(g, [a, b], 5, K.tono("guinda", u)); K.punto(g, b[0], b[1], 4.5, K.tono("guinda", u)); }
  function reticula(u) {   // puntos que se separan al acercarse: sin ellos no se nota que uno se mueve
    if (u < .02) return; const k = Math.floor(Math.log(vis.S / 72) / Math.log(4));
    for (const [n, al] of [[k, 1], [k + 1, K.lim((vis.S / 4 ** (k + 1) - 22) / 40, 0, 1)]]) { if (al <= 0) continue; const s = 4 ** -n, d = s * vis.S, mx = vis.px - ((foco[0] / s) % 1) * d, my = vis.py + ((foco[1] / s) % 1) * d; g.fillStyle = K.tono("tenue", .75 * u * al);
      for (let x = ((mx % d) + d) % d; x < L.w; x += d) for (let y = ((my % d) + d) % d; y < L.h; y += d) g.fillRect(x - 1, y - 1, 2, 2); }
  }
  /* Anillo: abrirlo es acercarse. El asa se pone del lado por donde no pasa el trazo. */
  function anillo(c, u, zmax, arriba, poner, suelta, llama) {
    const RM = Math.min(L.h * .45, L.w * .45), r = K.lerp(r0, RM, u), z = Math.exp(u * Math.log(zmax)), co = Math.cos(Math.PI / 5), sg = arriba ? -1 : 1, se = Math.sin(Math.PI / 5) * sg, n = z < 9.95 ? z.toFixed(1).replace(".0", "") : String(Math.round(z));
    aro(c, r, "ambar"); K.asa("anillo", c[0] + r * co, c[1] + r * se, { etiqueta: G.asas.anillo, min: 0, max: 100, valor: u * 100, paso: 5, texto: () => entre(G.asas.aumento, { n }), llama, inicia: () => { agarre = u; }, mover: (dx, dy) => poner(K.lim(agarre + (dx * co + dy * se) / (RM - r0), 0, 1)), poner: (v) => poner(v / 100), suelta });
    K.rotulo("aumento", c[0], c[1] + sg * r + (arriba ? 10 : -32), `<span class="v">×${n}</span>`);
  }

  /* ── Reloj ── */
  function cuadro(ahora) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; tm += dt;
    mundo.hv += ((i === 4 && !sala || toma < .95 ? mundo.h : 0) - mundo.hv) * (quieto || mundo.jala ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(mundo.hv) < 1e-5) mundo.hv = 0;
    toma = Math.min(1, toma + dt / 1.4); mundo.morfo = Math.min(1, mundo.morfo + dt / .9); mover(dt);
    const c = camara(), u = quieto ? 1 : K.suave(toma); if (!desde) desde = c; vis = {}; for (const k in c) vis[k] = u >= 1 ? c[k] : K.lerp(desde[k], c[k], u); vis.S = Math.exp(vis.lS);
    if (sala) { const s = (ahora - mundo.sala0) / 1000; if (!mundo.tocoSala) decir(s < 7 && !quieto ? "entra" : "falta"); }
    g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); if (sala) dibujarSala(); else [d0, d1, d2, d3, d4, d5, d6][i](); K.terminaCuadro(); glifos(ahora);
    K.nota(sonido && suena() ? 220 * 2 ** K.lim(D(mundo.X), -2, 2) : null);
    if (!manual) requestAnimationFrame(cuadro);
  }
  const suena = () => !sala && [2, 3, 5].includes(i), auto = () => corre && !mundo.mano && ((i === 0 && mundo.c) || (i === 3 && logrados.has("predice")));
  function mover(dt) {
    if (sala) return; const k = quieto ? 1 : 1 - Math.exp(-dt * 6); let a = null;
    if (i === 0 && !mundo.c) { mundo.demo = quieto ? 1 : Math.min(1, mundo.demo + dt / 3.6); mundo.X = K.suave(mundo.demo); }
    else if (i === 3 && mundo.corre >= 0 && mundo.corre < 1) { mundo.corre = Math.min(1, mundo.corre + dt / 7); mundo.X = mundo.corre; mundo.fase = Math.PI; if (mundo.corre >= 1) terminarPrediccion(); }
    else if (auto()) { mundo.fase += dt * .55; mundo.X += (.5 - .5 * Math.cos(mundo.fase) - mundo.X) * (1 - Math.exp(-dt * 9)); }
    else if (i === 5) {   // primero la cámara; después el punto regresa borrando el trazo, y baja a otra altura
      if (mundo.borra < 1) { if ((toma < 1 || Math.abs(mundo.hv) > .001) && !quieto) mundo.X += (1 - mundo.X) * k; else { mundo.borra = quieto ? 1 : Math.min(1, mundo.borra + dt / 2.6); const b = mundo.borra; mundo.X = 1 - K.suave(Math.min(1, b / .75)); mundo.C = -desfase() * K.suave(K.lim((b - .75) / .25, 0, 1)); } } else a = mundo.xr; }
    else { if (i === 1) a = T.x0; if (i === 3 && mundo.corre < 0) a = 0; if (i === 4) a = .5; if (i === 6) a = 0; }
    if (a !== null) mundo.X += (a - mundo.X) * k;
    for (const q of hist) q.e += dt; hist = hist.filter((q) => q.e < 2.6); const f = hist[hist.length - 1];
    if (!f || Math.abs(f.x - mundo.X) > .0025) { if (f && Math.abs(f.x - mundo.X) < .3) { const n = Math.min(40, Math.floor(Math.abs(mundo.X - f.x) / .006)); for (let j = 1; j <= n; j++) guarda(K.lerp(f.x, mundo.X, j / (n + 1))); } else hist = []; guarda(mundo.X); }
  }
  let ultR = -1; const guarda = (x) => { const r = Math.abs(x - ultR) > .011; if (r) ultR = x; hist.push({ x, e: 0, recta: r }); };

  /* ── Los siete momentos ── */
  function d0() {
    if (mundo.dib) { trazo(.14); K.linea(g, mundo.dib, vis.g, K.tono("ambar", 1)); return pluma(...mundo.dib[mundo.dib.length - 1]); }
    if (!mundo.c) { const x = mundo.X; trazo(.2, F, x); memoria(0); if (mundo.demo < 1) return cabeza(...px(x, F(x))); const e = K.lim(1 - (tm - mundo.finDemo) / .8, 0, 1) || 0; if (e > 0) cabeza(...px(1, F(1))); return pluma(...px(0, F(0)), true); }
    const u = K.suave(mundo.morfo); if (u < 1 && mundo.crudo) return K.linea(g, curva((x) => K.lerp(mundo.crudo[Math.round(x * 256)], F(x), u), 0, 1, 256), vis.g, K.mezcla(K.color.ambar, K.color.fondo.map((v, j) => v + (K.color.tinta[j] - v) * vis.op), u));
    trazo(); memoria(0); cabeza(...px(mundo.X, F(mundo.X)));
  }
  function d1() {
    const x = T.x0, m = D(x), y = F(x), c = px(x, y), z = vis.lS - Math.log(escalaBase()); reticula(vis.red); trazo();
    const sep = M.separacion((q) => M.altura(T.c, q), x, m, L.w / 2 / vis.S) * L.w / 2, u = Math.max(K.lim(1.35 - sep / 5, 0, 1), logrados.has("cerca") ? 1 : 0);
    if (u > 0) recta(x, y, m, K.lerp(170, L.w, K.lim(z, 0, 1)), 2, u); K.punto(g, c[0], c[1], 5, K.tono(u > .5 ? "guinda" : "tinta", 1));
    if (toma > .75) anillo(c, mundo.u, T.zmax, m < 0, (v) => { mundo.u = v; toma = 1; mundo.maxU = Math.max(mundo.maxU || 0, v); if (v > .97) lograr("cerca", "logro"); }, (tecla) => { if (!logrados.has("cerca") && !tecla) decir("sigue"); }, mundo.u < .02 && !logrados.has("cerca"));
  }
  function paso(x, m) {   // la recta, un paso a la derecha y la barra que resulta
    const [a, b] = px(x, F(x)), p = vis.p, e = b - m * p, u = vis.ab; recta(x, F(x), m, Math.max(p * vis.lt, 50), 2.5, 1); K.linea(g, [[a, b], [a + p, b]], 1.5, K.tono("tenue", .8 * u)); if (Math.abs(m * p) > .6) K.linea(g, [[a + p, b], [a + p, e]], 5, K.tono("guinda", u));
  }
  const signos = () => { if (movil() || toma < .55) return; const a = ab(0, 0); K.rotulo("sube", a[0] - 30, a[1] - 34, R.sube, "nota", "-100%"); K.rotulo("baja", a[0] - 30, a[1] + 12, R.baja, "nota", "-100%"); };
  function d2() {
    trazo(); memoria(1); eje(); if (mundo.falla.i > 2) for (const z of T.zs) if (!mundo.hallados.has(z)) { const q = px(z, F(z)); aro(q, 15, "tenue", [3, 5]); } ceros(); const x = mundo.X, m = D(x), q = px(x, F(x)); paso(x, m); barraAbajo(x, m, vis.ab);
    if (toma < .55) return; const cen = ab(x, m / 2), der = cen[0] < L.w - 66; K.rotulo("medida", cen[0] + (der ? 14 : -14), cen[1] - 11 - (Math.abs(m) * vis.p < 12 ? 20 : 0), `<b>${num(m)}</b>`, "", der ? "0" : "-100%");
    if (!logrados.has("inclinacion")) K.rotulo("un paso", K.lim(q[0] + vis.p / 2, 32, L.w - 32), q[1] + (m > 0 ? 10 : -32) * (movil() ? 1.9 : 1) + (movil() && m <= 0 ? 12 : 0), R.paso, "nota"); signos(); asaPunto(!mundo.toco);
  }
  function asaPunto(llama) {
    const q = px(mundo.X, F(mundo.X)); K.asa("punto", q[0], q[1], { etiqueta: G.asas.punto, min: 0, max: 100, valor: mundo.X * 100, paso: 1, llama, texto: () => entre(G.asas.enPunto, { x: Math.round(mundo.X * 100), m: num(D(mundo.X)) }), inicia: () => { mundo.mano = mundo.toco = true; agarre = mundo.X; }, mover: (dx) => viajar(agarre + dx / vis.S), poner: (v) => { mundo.mano = mundo.toco = true; viajar(v / 100); }, suelta: buscar });
  }
  function viajar(x) {
    x = K.lim(x, 0, 1); const a = mundo.X; if (i === 2) for (const z of T.zs) { if (Math.abs(x - z) < .008) x = z; if ((a - z) * (x - z) <= 0) mundo.hallados.add(z); }
    mundo.X = x; mundo.fase = Math.acos(1 - 2 * x); if (i === 2 && !logrados.has("inclinacion") && T.zs.length && mundo.hallados.size === T.zs.length) lograr("inclinacion", "logro");
  }
  function buscar(tecla) {   // qué decir al soltar el punto en «La inclinación»
    if (i !== 2 || logrados.has("inclinacion")) return; if (!tecla) mundo.falla.i = (mundo.falla.i || 0) + 1;
    if (!T.zs.length) return Math.abs(D(mundo.X)) > T.mm * .97 ? lograr("inclinacion", "larga") : decir("noLarga"); decir(mundo.falla.i > 2 ? "ayuda" : mundo.hallados.size ? "parcial" : "nada");
  }
  function d3() {
    const hecho = mundo.corre >= 1, va = mundo.corre >= 0, x = mundo.X, pr = mundo.pred; trazo(); eje(); ceros(); signos();
    if (!va && mundo.falla.p > 2) for (let j = 1; j <= 7; j++) { const z = j / 8; K.linea(g, [ab(z, 0), ab(z, D(z))], 5, K.tono("guinda", .8)); K.punto(g, ...ab(z, D(z)), 4, K.tono("guinda", 1)); }
    if (va && pr) { g.fillStyle = K.tono("ambar", .2); const n = Math.floor(mundo.corre * MIL); for (let j = 0; j < n; j++) { if (pr[j] === null || pr[j + 1] === null) continue; const a = j / MIL, b = (j + 1) / MIL; g.beginPath(); [ab(a, pr[j]), ab(b, pr[j + 1]), ab(b, D(b)), ab(a, D(a))].forEach((q, n) => (n ? g.lineTo(...q) : g.moveTo(...q))); g.fill(); } }
    if (va) segunda(0, mundo.corre); if (pr) K.linea(g, pr.map((v, j) => (v === null ? null : ab(j / MIL, v))), vis.g * .8, K.tono("ambar", 1));
    if (va) { memoria(1); paso(x, D(x)); barraAbajo(x, D(x)); if (hecho) asaPunto(false); else cabeza(...px(x, F(x))); } else { cabeza(...px(x, F(x))); if (toma > .9) { const j = ultimo(pr); pluma(...(j < 0 ? ab(0, 0) : ab(j / MIL, pr[j])), j < 0); } }
    if (hecho && toma > .55) { const a = px(1, F(1)), b = ab(1, D(1)); K.rotulo("f", a[0] + 13, a[1] - 12, R.f, "", "0"); K.rotulo("fp", b[0] + 13, b[1] - 12, R.derivada, "", "0"); }
  }
  function terminarPrediccion() {
    mundo.mano = false; if (!mundo.pred) return lograr("predice", "vista"); const xs = mundo.pred.map((_, j) => j / MIL).filter((_, j) => mundo.pred[j] !== null), v = mundo.pred.filter((q) => q !== null), caso = M.juzgarPrediccion(v, xs.map((x) => D(x)), xs.map((x) => F(x)));
    if (caso !== "logro" && !mundo.conTecla) mundo.falla.p = (mundo.falla.p || 0) + 1; lograr("predice", caso !== "logro" && mundo.falla.p > 2 ? "ayuda" : caso);
  }
  function d4() {
    const u = mundo.uq, c = px(.5, F(.5)), mi = D(.5, -1), md = D(.5, 1), roto = Math.abs(mundo.hv) > .004, cerca = K.lim(vis.lS - Math.log(escalaBase()), 0, 1);
    reticula(vis.red); trazo(); eje(); segunda(0, 1); if (vis.ab > .9) signos();
    const largo = K.lerp(vis.p * 1.9, L.w, cerca), media = (m, s, op = 1, gu) => { const k = (largo / Math.hypot(1, m)) * s; K.linea(g, [c, [c[0] + k, c[1] - m * k]], gu ? 1.5 : 2.5, K.tono("guinda", op), gu); };
    media(mi, -1); media(md, 1); if (roto && cerca < 1) { media(mi, 1, .7 * (1 - cerca), [4, 6]); media(md, -1, .7 * (1 - cerca), [4, 6]); } K.punto(g, c[0], c[1], 5, K.tono("guinda", 1)); if (toma < .55) return;
    if (mundo.doblo) anillo(c, u, CERCA5, mundo.h > 0, (v) => { mundo.uq = v; toma = 1; if (v > .97) lograr("esquina", "logro"); }, (tecla) => { if (!logrados.has("esquina") && !tecla) decir("sigue"); }, u < .02 && !logrados.has("esquina"));
    else K.asa("jalon", c[0], c[1], { etiqueta: G.asas.jalar, min: -100, max: 100, valor: (mundo.h / JALON) * 100, paso: 10, texto: (v) => entre(G.asas.jalado, { n: Math.round(v) }), llama: !mundo.h, inicia: () => { agarre = mundo.h; mundo.jala = true; }, mover: (_x, dy) => { mundo.h = K.lim(agarre - dy / vis.S, ...topes()); }, poner: (v) => { mundo.h = K.lim((v / 100) * JALON, ...topes()); }, suelta: (tecla) => { mundo.jala = false; if (Math.abs(mundo.h) > (tecla ? .049 : .035)) { mundo.doblo = true; decir("medio"); } else if (!tecla) decir("poco"); } });
  }
  function area(x1) { for (const s of [1, -1]) { const p = [ab(0, 0)]; for (let j = 0; j <= 240; j++) { const x = (x1 * j) / 240; p.push(ab(x, Math.max(0, s * D(x)) * s)); } p.push(ab(x1, 0)); g.fillStyle = K.tono("guinda", s > 0 ? .32 : .15); g.beginPath(); p.forEach((q, j) => (j ? g.lineTo(...q) : g.moveTo(...q))); g.fill(); } }
  const rectas = (x1, op) => { for (let j = 0; j <= 54 && j / 54 <= x1 + 1e-9; j++) recta(j / 54, H(j / 54), D(j / 54), Math.max(vis.p * .95, L.w * .045), 1.2, op); };
  function d5() {
    const x = mundo.xr, forma = mundo.forma, listo = logrados.has("reves"), dato = px(DATO, M.altura(T.c, DATO)); eje(); if (mundo.borra >= 1) area(x); segunda(0, 1);
    if (mundo.borra < 1) { trazo(vis.op, F, mundo.borra > 0 || toma >= 1 ? Math.min(1, 1 - K.suave(Math.min(1, mundo.borra / .75))) : 1); const q = px(mundo.X, F(mundo.X) + mundo.C); recta(mundo.X, F(mundo.X) + mundo.C, D(mundo.X), vis.p * vis.lt, 2.5, 1); return cabeza(...q); }
    const e = K.lim((tm - (mundo.tForma || 0)) / 1.2, 0, 1);
    if (forma) for (let j = -4; j <= 5; j++) { const o = -desfase() + j * T.alto * .2, s = curva((q) => M.altura(T.c, q) + o, 0, 1, 160); if (s.some((q, n) => q[1] > ab(0, Math.max(0, D(n / 160)))[1] - 8)) continue; K.linea(g, s, 1.5, K.tono("tinta", .24 * e * (1 - Math.abs(j - .5) / 6))); }
    rectas(x, forma ? .3 : .55); if (forma) trazo(.92, H);
    if (forma) { aro(dato, 11, "tenue", [4, 4]); if (mundo.falla.c > 2 && !listo) { const q = px(DATO, H(DATO)), a = px(0, H(0)), b = px(0, M.altura(T.c, 0)); K.linea(g, [q, dato], 2, K.tono("tenue", 1), [3, 6]); K.linea(g, [a, b], 2, K.tono("tenue", 1), [3, 6]); } }
    const a0 = px(0, H(0)), q = px(x, H(x));
    if (!forma) {
      const a = [q[0], a0[1]], v = ((H(x) - H(0)) * vis.S) / vis.p, z = ab(x, 0); K.linea(g, [a0, a], 1.5, K.tono("tenue", .7), [3, 6]); if (Math.abs(a[1] - q[1]) > 1) K.linea(g, [a, q], 5, K.tono("guinda", .85)); recta(x, H(x), D(x), vis.p * vis.lt, 2.5, 1);
      if (x > .03) { const corta = Math.abs(a[1] - q[1]) < 36, der = (H(x) - H(0)) * D(x) > 0; K.rotulo("subido", a[0] + (der ? 1 : -1) * (corta ? 26 : 14), (a[1] + q[1]) / 2 - (corta ? (q[1] < a[1] ? -12 : 34) : 11), `<b>${num(v)}</b>`, "", der ? "0" : "-100%"); const cruza = D(x) * D(Math.min(1, x + 64 / vis.S)) < 0; K.rotulo("juntado", z[0] + (cruza ? -12 : 12), z[1] + (D(x) > 0 ? 8 : -32), `<b>${num(v)}</b>`, "", cruza ? "-100%" : "0"); }
      return K.asa("reves", q[0], q[1], { etiqueta: G.asas.reves, min: 0, max: 100, valor: x * 100, paso: 2, texto: (v) => entre(G.asas.avance, { n: Math.round(v) }), llama: x < .02, inicia: () => { agarre = x; }, mover: (dx) => avanzar(agarre + dx / vis.S), poner: (v) => avanzar(v / 100) });
    }
    K.asa("partida", a0[0], a0[1], { etiqueta: G.asas.partida, min: -40, max: 140, valor: ((mundo.C + desfase()) / desfase()) * 100, paso: 5, texto: (v) => entre(G.asas.alto, { n: Math.round(v / 5) }), llama: !listo && !mundo.falla.c, inicia: () => { agarre = mundo.C; }, mover: (_x, dy) => subir(agarre - dy / vis.S), poner: (v) => subir((v / 100) * desfase() - desfase()), suelta: soltarPartida });
    K.rotulo("C", a0[0] - (movil() ? 0 : 34), a0[1] - (movil() ? 46 : 11), R.c); if (listo) K.rotulo("ecuacion", L.w / 2, L.h - 28, R.ecuacion);
    const a = px(1, H(1)), b = ab(1, D(1)); K.rotulo("f", a[0] + 13, a[1] - 12, R.f, "", "0"); K.rotulo("fp", b[0] + 13, b[1] - 12, R.derivada, "", "0");
  }
  function avanzar(x) { mundo.xr = mundo.X = K.lim(x, 0, 1); if (mundo.xr > .985) { mundo.xr = mundo.X = 1; mundo.forma = true; mundo.tForma = tm; decir("forma"); } else if (mundo.xr > .12) decir("sigue"); }
  const subir = (v) => { const f = desfase(); mundo.C = K.lim(v, -1.4 * f, .4 * f); };
  function soltarPartida(tecla) { if (Math.abs(mundo.C) * vis.S < 9) { mundo.C = 0; return lograr("reves", "logro"); } if (logrados.has("reves")) return; if (!tecla) mundo.falla.c = (mundo.falla.c || 0) + 1; decir(mundo.falla.c > 2 ? "ayuda" : mundo.C > 0 ? "alto" : "bajo"); }

  function d6() {   // sin pistas: la derivada está dada y el trazo lo pone la persona
    const tr = tramos(), y = mundo.tray, n = ultimo(y), u = K.lim(tm / 1.2 - 1.1, 0, 1) || (quieto ? 1 : 0), y0 = -tr[0].m * .18; eje();
    if (u < 1) { trazo(.9 * (1 - u)); segunda(0, 1, 1 - u); }
    for (const t of tr) K.linea(g, [ab(t.a, t.m), ab(t.b, t.m)], 3, K.tono("tenue", u), [2, 8]); signos();
    if (mundo.falla.t > 2 && !logrados.has("tuyo")) { let a = y0; for (const t of tr) { const b = a + t.m * (t.b - t.a); K.linea(g, [px(t.a + .03, a + t.m * .03), px(t.b - .03, b - t.m * .03)], 2, K.tono("tenue", .8), [3, 6]); a = b; } }
    if (y && n >= 0) { const der = y.map((v, j) => (v === null || j < 2 || j > n - 1 ? null : M.pendiente(y, j))), top = 1.35 * tr[0].m; K.linea(g, der.map((m, j) => (m === null ? null : ab(j / MIL, K.lim(m, -top, top)))), vis.g * .8, K.tono("guinda", 1)); K.linea(g, y.map((v, j) => (v === null ? null : px(j / MIL, v))), vis.g, K.tono(mundo.juicio === null && logrados.has("tuyo") ? "tinta" : "ambar", 1));
      if (n > 3) { const j = Math.min(n, MIL - 1), m = M.pendiente(y, j) || 0; if (n < MIL) recta(n / MIL, y[n], K.lim(m, -4, 4), Math.min(90, L.w * .12), 2.5, 1); } }
    if (u < 1) return cabeza(...px(mundo.X, F(mundo.X)).map((v, k) => (k ? K.lerp(v, px(0, y0)[1], K.suave(u)) : v)));
    if (y && n >= MIL) { if (!logrados.has("tuyo") || mundo.juicio) return pluma(...px(0, y[0]), true); return cabeza(...px(1, y[MIL])); } pluma(...(n < 0 ? px(0, y0) : px(n / MIL, y[n])), n < 0);
  }
  function terminarTrazo() {
    const f = M.juzgarTrazo(mundo.tray, tramos()); mundo.juicio = f; if (!f) return lograr("tuyo", "logro"); if (!mundo.conTecla) mundo.falla.t = (mundo.falla.t || 0) + 1; if (mundo.falla.t > 2) return decir("ayuda");
    const m = tramos()[f.tramo].m; decir(f.caso, { tramo: G.tramos[f.tramo], donde: G.alturas[m > 0 ? "mas" : m < 0 ? "menos" : "cero"] });
  }

  /* ── Salón: veinte pedazos, punta con cola ── */
  const ruido = (k) => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s); };
  function dibujarSala() {
    const s = (previo - mundo.sala0) / 1000, m = movil(), n = UNOS, mio = T.mio, meta = T.ms[mio], v = mundo.m, ms = T.ms.map((q, j) => { if (j === mio) return v; const u = quieto ? 1 : K.suave(K.lim((s - 1.2 - ruido(j + 3) * 3.2) / 2.2, 0, 1)); return q * u + (ruido(j + 40) - .5) * 1.1 * T.mm * Math.sin(Math.PI * u); });
    const P = M.cadena(ms, M.altura(T.c, 0)).map((y, j) => px(j / n, y)), fin = px(1, M.altura(T.c, 1)); aro(fin, 12, "tenue", [4, 4]);
    for (let j = 0; j < n; j++) if (j !== mio) K.linea(g, [P[j], P[j + 1]], vis.g, K.tono("tinta", .85)); K.linea(g, [P[mio], P[mio + 1]], vis.g + 1.5, K.tono("ambar", 1)); P.forEach((q) => K.punto(g, q[0], q[1], 1.8, K.tono("fondo", 1)));
    if (vis.ab > .05) { eje(); T.ms.forEach((q, j) => { const x = (j + .5) / n; const w = Math.max(3, (vis.S / n) * .3), [bx, by] = ab(x, 0), fy = ab(x, q)[1]; g.fillStyle = K.tono("guinda", (j === mio ? 1 : .35) * vis.ab); g.fillRect(bx - w / 2, Math.min(by, fy), w, Math.abs(by - fy)); }); }
    const sg = Math.sign(meta) || 1, am = Math.max(.12, Math.abs(meta)), lim = [-.35 * am * sg, 1.35 * am * sg].sort((a, b) => a - b), tel = $("telefono").getBoundingClientRect(), b = $("lienzo").getBoundingClientRect(), alto = tel.height - 88, e = Math.min(m ? 130 : 120, (alto * .8) / (1.7 * am)), x = tel.left - b.left + (tel.width - e - 36) / 2, y = tel.top - b.top + 78 + alto / 2 + .5 * e * meta;
    $("tel-d").textContent = entre(R.pedazo, { n: mio + 1 }); K.linea(g, [[x, y], [x + e + 36, y]], 1.5, K.tono("tenue", .6)); if (Math.abs(v * e) > 1) K.linea(g, [[x + e, y], [x + e, y - v * e]], 1.5, K.tono("ambar", .7)); K.linea(g, [[x, y], [x + e, y - v * e]], 5, K.tono("ambar", 1)); K.punto(g, x, y, 4, K.tono("ambar", 1)); K.linea(g, [[x + e + 36, y], [x + e + 36, y - meta * e]], 7, K.tono("guinda", 1));
    if (mundo.falla.s > 2 && !mundo.lista) K.linea(g, [[x + e - 20, y - meta * e], [x + e + 36, y - meta * e]], 2, K.tono("tenue", 1), [3, 6]);
    K.asa("mio", x + e, y - v * e, { etiqueta: G.asas.pedazo, min: lim[0], max: lim[1], valor: v, paso: .05, texto: (q) => entre(G.asas.inclina, { m: num(q) }), llama: !mundo.lista && v === 0, inicia: () => { agarre = v; }, mover: (_x, dy) => { mundo.m = K.lim(agarre - dy / e, ...lim); }, poner: (q) => { mundo.m = q; }, suelta: (tecla) => {
      mundo.tocoSala = true; if (Math.abs(mundo.m - meta) * e < 7 || Math.abs(mundo.m - meta) < .026) { mundo.m = meta; mundo.lista = true; return decir("logro"); } if (mundo.lista) return; if (!tecla) mundo.falla.s = (mundo.falla.s || 0) + 1; decir(mundo.falla.s > 2 ? "ayuda" : mundo.m * meta > 0 && Math.abs(mundo.m) > Math.abs(meta) ? "mucho" : "poco"); } });
  }

  /* ── Voz ── */
  function decir(k, o = {}) { const [a, b] = (sala ? G.salon[k] : G.momentos[i].frases[k]).map((x) => entre(x, o)), firma = i + "/" + a + b; clave = k; if (decir.f === firma) return; decir.f = firma; const s = $("voz"); s.classList.add("cambia"); clearTimeout(decir.t); decir.t = setTimeout(() => { $("frase").innerHTML = a; $("pista").innerHTML = b; s.classList.remove("cambia"); }, quieto ? 0 : 280); }
  function lograr(id, k) { if (logrados.has(id) && clave === k) return; logrados.add(id); mundo["k" + id] = k; decir(k); $("seguir").classList.add("listo"); }
  const inicio = () => (i === 2 && !T.zs.length ? "ninguno" : i === 3 && mundo.falla.p > 2 ? "conAyuda" : i === 4 && mundo.doblo ? "medio" : i === 5 && mundo.forma ? "forma" : "inicio");

  /* ── Navegación: cada momento es su propia curva ── */
  const loma = (x) => .62 * Math.sin(x * 2.7 + .2), lomaD = (x) => .62 * 2.7 * Math.cos(x * 2.7 + .2), tr = (f, a, b, n) => Array.from({ length: n + 1 }, (_, k) => { const x = a + ((b - a) * k) / n; return [x, f(x)]; }), arco = (n) => Array.from({ length: n + 1 }, (_, k) => [.95 * Math.cos((k / n) * 2 * Math.PI), .95 * Math.sin((k / n) * 2 * Math.PI)]);
  const figuras = [tr(loma, -1, 1, 90), [...arco(70), null, ...tr((x) => .6 * x, -.8, .8, 20)], [...tr(loma, -1, 1, 70), null, ...tr((x) => loma(.1) + lomaD(.1) * (x - .1) * .8, -.45, .62, 24)], [...tr((x) => loma(x) * .55 + .5, -1, 1, 50), null, ...tr((x) => lomaD(x) * .24 - .5, -1, 1, 50)], tr((x) => .75 - 1.5 * Math.abs(x) ** .8, -1, 1, 90),
    [.55, 0, -.55].flatMap((d) => [...tr((x) => loma(x) * .5 + d, -1, 1, 40), null]).slice(0, -1), tr((x) => (x < -.25 ? .5 + (x + .25) * 1.5 : x < .3 ? .5 : .5 - (x - .3) * .95), -1, 1, 90)], lz = [];
  G.momentos.forEach((m, j) => { const li = document.createElement("li"), b = document.createElement("button"), c = document.createElement("canvas"), nm = document.createElement("span"); b.title = nm.textContent = m.nombre; b.setAttribute("aria-label", `${j + 1}. ${m.nombre}`); b.append(c, nm); li.append(b); $("momentos").append(li); b.onclick = () => ir(j); lz.push({ b, c, l: K.lienzo(c), pts: figuras[j] }); });
  function glifos(ahora) {
    lz.forEach((z, j) => { const { g: q, w } = z.l, act = j === i && !sala, P = z.pts, esc = (p) => p && [w / 2 + p[0] * w * .42, w / 2 - p[1] * w * .42]; if (!act && z.firma === tema + act) return; z.firma = tema + act;
      q.clearRect(0, 0, w, w); K.linea(q, P.map(esc), 2.2, K.tono("tinta", act ? .25 : .4)); if (!act) return; const n = P.length, k = corre ? (ahora / 22) % (n + 40) : n - 1, s = []; for (let a = -44; a <= 0; a++) { const d = Math.round(k + a); s.push(d >= 0 && d < n ? esc(P[d]) : null); } K.estela(q, s, 3, "tinta", .25); });
  }
  function ir(j) {
    if (!mundo.c && (j > 0 || i > 0)) { mundo.c = T.c; mundo.kejemplo = 1; } if (sala) alternarSala(false);
    if (vis) { const lejos = vis.lS > Math.log(escalaBase()) + 1; j === 1 && !lejos ? enfocar(T.x0, F(T.x0)) : enfocar(mundo.X, F(mundo.X)); desde = { ...vis }; } toma = tm = 0; i = K.lim(j, 0, 6); mundo.mano = mundo.jala = false; mundo.dib = null; alza = 0; hist = [];
    if (i === 0 && !logrados.has("trazo")) { mundo.c = null; mundo.demo = 1; } if (i === 0) mundo.fase = Math.acos(1 - 2 * K.lim(mundo.X, 0, 1)); if (i === 1) mundo.u = 0; if (i === 4) mundo.uq = 0; if (i === 3 && mundo.corre < 1) { mundo.corre = -1; mundo.pred = null; } if (i === 5 && !logrados.has("reves")) { mundo.xr = mundo.C = mundo.borra = 0; mundo.forma = false; } if (i === 6 && !logrados.has("tuyo")) { mundo.tray = null; }
    const id = G.momentos[i].id; decir(logrados.has(id) ? mundo["k" + id] : inicio()); $("seguir").classList.toggle("listo", logrados.has(id)); $("seguir").textContent = i === 6 ? (movil() ? G.botones.salonCorto : G.botones.salon) : G.botones.seguir; $("ahora").textContent = G.momentos[i].nombre; $("oir").classList.toggle("mudo", !suena());
    lz.forEach((z, k) => (k === i ? z.b.setAttribute("aria-current", "step") : z.b.removeAttribute("aria-current")));
  }
  function alternarSala(si) { if (vis) { if (si) enfocar(mundo.X, F(mundo.X)); desde = { ...vis }; } toma = tm = 0; sala = si; $("telefono").hidden = !si; $("salon").setAttribute("aria-pressed", si); if (si) { if (!mundo.c) mundo.c = T.c; mundo.sala0 = previo; Object.assign(mundo, { m: 0, lista: false, tocoSala: false }); mundo.falla.s = 0; $("oir").classList.add("mudo"); $("ahora").textContent = G.botones.salon; decir(quieto ? "falta" : "entra"); $("seguir").classList.remove("listo"); $("seguir").textContent = G.botones.volver; } }

  /* ── La pluma: dibujar con dedo, ratón o flechas, igual en los tres momentos en que se dibuja ── */
  const ultimo = (a) => { if (!a) return -1; for (let j = a.length - 1; j >= 0; j--) if (a[j] !== null) return j; return -1; };
  const dibuja = () => !sala && ((i === 0 && !mundo.c) || (i === 3 && mundo.corre < 0 && toma > .9) || (i === 6 && (tm > 2.5 || quieto) && !(logrados.has("tuyo") && !mundo.juicio)));
  let trazando = null;   // {j, v}: última columna escrita
  function anota(a, j, v) { let p = trazando.j === undefined ? -1 : trazando.j, w = trazando.v; if (p < 0) { p = ultimo(a); if (p < 0) { p = j < 14 ? 0 : j; w = v; } else if (j > p) w = a[p]; else p = j; } const s = Math.sign(j - p) || 1; for (let k = p; k !== j + s; k += s) a[k] = j === p ? v : K.lerp(w, v, (k - p) / (j - p)); trazando.j = j; trazando.v = v; }
  function empieza(x, y) {
    trazando = {}; if (i === 0) { mundo.demo = 1; mundo.dib = [[x, y]]; }
    if (i === 3) { if (ultimo(mundo.pred) < 0) mundo.pred = Array(MIL + 1).fill(null); } if (i === 6) { if (ultimo(mundo.tray) < 0 || ultimo(mundo.tray) >= MIL) { mundo.tray = Array(MIL + 1).fill(null); mundo.juicio = null; } }
  }
  function sigueTrazo(x, y) {
    if (!trazando) return; const j = Math.round(K.lim(deX(x), 0, 1) * MIL);
    if (i === 0) { const d = mundo.dib, yy = K.lim(y, L.h * .06, L.h * .94); while (d.length > 1 && d[d.length - 1][0] >= x) d.pop(); if (x > d[d.length - 1][0] + 1) d.push([x, yy]); }
    if (i === 3) anota(mundo.pred, j, K.lim((vis.b - y) / vis.p, -1.15 * T.mm, 1.15 * T.mm)); if (i === 6) anota(mundo.tray, j, deY(K.lim(y, 14, vis.b - vis.p * tramos()[0].m - 16)));
  }
  function termina(tecla) {
    if (!trazando) return; trazando = null; mundo.conTecla = tecla;
    if (i === 0) { const d = mundo.dib; if (tecla && d[d.length - 1][0] < L.w * .88) return; mundo.dib = null; adoptar(d); }
    if (i === 3) { const n = mundo.pred.filter((v) => v === null).length; if (n <= 6) correrla(); else if (n >= MIL - 4 && !tecla) mundo.pred = null; else if (!tecla) decir("falta"); }
    if (i === 6) { const y = mundo.tray, n = y.filter((v) => v === null).length; if (n <= 6) { const u = ultimo(y), a = y.findIndex((v) => v !== null); for (let j = 0; j <= MIL; j++) if (y[j] === null) y[j] = j < a ? y[a] : y[u] + (M.pendiente(y, u) || 0) * (j - u) / MIL; terminarTrazo(); } else if (n >= MIL - 4 && !tecla) mundo.tray = null; else if (!tecla) decir("falta"); }
  }
  /* Con teclado, arriba y abajo eligen a qué altura va el siguiente tramo; la flecha derecha lo dibuja hasta ahí. */
  let alza = 0;
  function pluma(x, y0, llama) {
    const y = K.lim(y0 + alza, 14, L.h - 14); K.asa("pluma", x, y, { etiqueta: G.asas.pluma, min: 0, max: 100, valor: K.lim(deX(x) * 100, 0, 100), paso: 1, texto: (v) => entre(G.asas.pluma_v, { x: Math.round(v) }), llama, inicia: () => { alza = 0; empieza(x, y); }, mover: (_a, _b, a, b) => sigueTrazo(a, b), suelta: () => termina(), poner: () => {},
      plano: (dx, dy) => { if (!dibuja()) return; if (dy) { alza -= dy * L.h * .025; return; } if (i === 0 && mundo.dib) trazando = {}; else empieza(x, y); if (i !== 0 && ultimo(i === 3 ? mundo.pred : mundo.tray) < 0) sigueTrazo(x, y); alza = 0; trazando = {}; sigueTrazo(x + (dx * vis.S) / 40, y); termina(true); } });
  }
  function adoptar(d) {
    const a = d[0][0], b = d[d.length - 1][0], W = b - a; if (W < L.w * .5) return decir("corto");
    let k = 0; const ys = Array.from({ length: 257 }, (_, j) => { const x = a + (W * j) / 256; while (k < d.length - 2 && d[k + 1][0] < x) k++; const p = d[k], q = d[k + 1]; return (L.h / 2 - K.lerp(p[1], q[1], K.lim((x - p[0]) / (q[0] - p[0]), 0, 1))) / W; });
    if ((Math.max(...ys) - Math.min(...ys)) * W < L.h * .1) return decir("plano"); let c = M.ajustar(ys); const mm = Math.max(...M.rango((x) => M.inclinacion(c, x)).map(Math.abs)); if (mm > 2.6) c = c.map((v) => (v * 2.6) / mm);
    usar(c); mundo.c = c; mundo.crudo = ys; mundo.morfo = quieto ? 1 : 0; foco = [0, F(0)]; desde = { ...camara(), lS: Math.log(W), px: a, py: L.h / 2 - F(0) * W }; toma = 0; mundo.X = 0; mundo.fase = 0; hist = []; lograr("trazo", "logro");
  }
  function correrla() { mundo.corre = 0; mundo.X = 0; mundo.mano = false; hist = []; if (!corre) { mundo.corre = 1; mundo.X = .3; terminarPrediccion(); } else decir("corre"); }
  let mano = false; const esc = $("escenario"), donde = (e) => { const r = esc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  esc.addEventListener("pointerdown", (e) => { if (sala || e.target.closest(".asa,.paso,button")) return; const [x, y] = donde(e); esc.setPointerCapture(e.pointerId); mano = true; if (dibuja()) { empieza(x, y); return; }
    if (i === 1 && mundo.u < .02 && toma >= 1) { const q = K.lim(deX(x), .04, .96); if (Math.abs(px(q, F(q))[1] - y) < 40 && Math.abs(q - T.x0) * vis.S > r0) { enfocar(q, F(q)); T.x0 = q; desde = { ...vis }; toma = 0; hist = []; } } });
  esc.addEventListener("pointermove", (e) => { if (mano) sigueTrazo(...donde(e)); }); const soltar = () => { if (mano) { mano = false; termina(); } }; esc.addEventListener("pointerup", soltar); esc.addEventListener("pointercancel", soltar);
  function ponerEjemplo() { usar(T.c); mundo.c = T.c; mundo.crudo = null; mundo.demo = 1; mundo.dib = null; mundo.fase = 0; if (quieto) mundo.X = .3; hist = []; lograr("trazo", "ejemplo"); }
  $("voz").addEventListener("click", (e) => { const h = e.target.dataset?.hacer; if (h === "ejemplo") ponerEjemplo(); if (h === "verla") { mundo.pred = null; correrla(); } if (h !== "redibujar") return;
    if (i === 0) { logrados.clear(); usar(M.ejemplo(yEjemplo())); mundo.c = null; mundo.demo = 1; toma = 1; desde = null; } if (i === 3) { mundo.corre = -1; mundo.pred = null; mundo.mano = false; logrados.delete("predice"); } if (i === 6) { mundo.tray = mundo.juicio = null; logrados.delete("tuyo"); } decir(inicio()); $("seguir").classList.remove("listo"); });
  K.pellizco(esc, (f) => { const e = Math.log(f); if (sala || toma < 1) return; if (i === 1) { mundo.u = K.lim(mundo.u + e / Math.log(T.zmax), 0, 1); if (mundo.u > .97) lograr("cerca", "logro"); } if (i === 4 && mundo.doblo) { mundo.uq = K.lim(mundo.uq + e / Math.log(CERCA5), 0, 1); if (mundo.uq > .97) lograr("esquina", "logro"); } });

  /* ── Botones ── */
  const icono = () => { $("pausa").innerHTML = corre ? '<svg viewBox="0 0 18 18"><path d="M5 3v12M13 3v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 18 18"><path d="M5 3l10 6-10 6z" fill="currentColor"/></svg>'; $("pausa").setAttribute("aria-label", corre ? G.botones.pausa : G.botones.reanuda); };
  $("pausa").onclick = () => { corre = !corre; if (corre) mundo.mano = false; icono(); }; $("oir").onclick = () => { sonido = !sonido; $("oir").setAttribute("aria-pressed", sonido); };
  $("salon").onclick = () => (sala ? ir(i) : alternarSala(true)); $("seguir").onclick = () => (sala ? ir(i) : i === 6 ? alternarSala(true) : ir(i + 1));
  let tema = localStorage.getItem("aula-tema") || (matchMedia("(prefers-color-scheme:dark)").matches ? "oscuro" : "claro"); const vestir = () => { document.documentElement.dataset.tema = tema; K.leerColores(); }; $("tema").onclick = () => { tema = tema === "claro" ? "oscuro" : "claro"; localStorage.setItem("aula-tema", tema); vestir(); };
  addEventListener("keydown", (e) => { if (e.target.closest?.(".asa,.paso")) return; if (e.key === "ArrowRight") ir(i + 1); if (e.key === "ArrowLeft") ir(i - 1); if (e.key === " " && e.target === document.body) { e.preventDefault(); $("pausa").click(); } });
  $("titulo").textContent = G.titulo; document.title = G.titulo + " · AULA-C"; $("oir").innerHTML = G.botones.oir; $("salon").textContent = G.botones.salon; $("tema").setAttribute("aria-label", G.botones.tema); document.querySelector(".tel-t").textContent = R.telefono;
  const medir = () => { L.ajustar(); lz.forEach((z) => { z.l.ajustar(); z.firma = null; }); $("salon").textContent = movil() ? G.botones.salonCorto : G.botones.salon; if (vis) { const m = manual; manual = 1; cuadro(previo); manual = m; } };   // al cambiar de tamaño el lienzo se borra: se vuelve a dibujar en el mismo instante, sin parpadeo addEventListener("resize", medir); new ResizeObserver(medir).observe(esc);
  vestir(); icono(); medir(); usar(M.ejemplo(yEjemplo())); mundo.finDemo = 3.6; const h = +location.hash.slice(1); ir(h >= 1 && h <= 7 ? h - 1 : 0); toma = 1; tm = 0; if (location.hash === "#salon") { alternarSala(true); toma = 1; }
  window.__escena = { mundo, ir, get i() { return i; }, get vis() { return vis; }, get datos() { return T; }, get logrados() { return [...logrados]; }, get clave() { return clave; }, px: (x, y) => px(x, y), ab: (x, v) => ab(x, v), F, D, H, tramos,
    /* Pruebas: avanza el reloj sin depender de que la pestaña esté a la vista. */
    avanza(s) { manual = 1; let a = previo; for (let k = 0; k < s * 60; k++) { a += 1000 / 60; cuadro(a); } manual = 0; const r = performance.now(); mundo.sala0 += r - previo; previo = r; } };
  requestAnimationFrame(cuadro);
})();
