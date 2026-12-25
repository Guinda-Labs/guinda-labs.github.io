/* La lección 3: la altura arriba, la velocidad abajo, con el mismo eje de tiempo y los mismos pixeles por unidad.
   La barra «lo que sube la tangente en 1 s» baja sin cambiar de tamaño y queda como altura de la gráfica de abajo.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-derivada-l3";
  const { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, guardar, ir, lograr, abrir, actualiza } = base;
  /* ap: 0 una gráfica, 1 las dos. b: viaje de la barra. ve: punto que la figura muestra; sigue: espera antes de pasar al siguiente. */
  const V = { t: 1.5, y: 0, ap: 1, apA: 1, b: 1, va: false, ve: 0, espera: 0, agarre: 0, tocado: false };

  /* ── Datos del paso ── */
  const variante = () => (p().variantes ? (st[p().id]?.variante === p().id + "b" ? p().id + "b" : p().id + "a") : ""), dato = () => p().variantes?.[variante()] || {};
  const llave = () => variante() || p().id, puntos = () => M.puntos[llave()], lista = () => puntos()?.lista || [], kp = () => (S().hecho ? lista().length : K.lim(Math.floor(+S().k || 0), 0, Math.max(0, lista().length - 1)));
  const curva = () => puntos()?.curva || { plano: "otro", ceros: "tanque" }[p().id] || "carro", bienDe = (j) => M.preguntas[llave() + (j + 1)].bien;
  const hueco = () => p().huecos?.[Math.min(kp(), p().huecos.length - 1)], ops = () => p().opciones || dato().opciones, orden = () => Lecciones.orden({ opciones: ops() }, S());
  const reto = () => (p().id === "fin" ? K.lim(+S().reto || 0, 0, 3) : 0), regreso = () => M.regreso[llave()], conMinis = () => !!regreso() && !S().hecho && (p().id === "cual" || S().llego);
  const alto = () => (reto() === 1 || reto() === 2 || ["ceros", "tanque"].includes(p().id) ? 12 : 10), sola = () => p().id === "repaso" || (p().id === "misma" && !S().hecho);
  const ceros = () => (Array.isArray(S().ceros) ? S().ceros.filter((x) => M.CEROS.includes(x)) : []);

  /* ── Pasos ── */
  function entrar() {
    const s = S(); V.va = false; V.b = 1; V.espera = 0; V.ve = p().id === "completa" ? 0 : kp(); V.ap = V.apA = sola() ? 0 : 1; V.tocado = false;
    V.t = p().id === "rastro" ? K.lim(+s.max || 0, 0, 6) : Number.isFinite(s.t) ? K.lim(s.t, 0, 6) : p().id === "alreves" ? 2.5 : 1.5; ponPunto(); sucio = true;
  }
  function ponPunto() { const j = kp(); if (j < lista().length) { V.y = Number.isFinite(S().y) ? K.lim(S().y, -6, 6) : M.inicio(bienDe(j)); } V.tocado = false; }
  function caer() { V.b = quieto ? 1 : 0; V.va = !quieto; V.espera = quieto ? 1.2 : 0; sucio = true; if (!V.espera && !V.va) V.ve = kp(); }

  /* Mientras la barra baja no se pregunta por el punto siguiente. */
  const viajando = () => V.va || V.espera > 0;

  /* ── Panel ── */
  const botonRevisar = () => `<button class="principal">${B.revisar}</button>`;
  function cuerpo() {
    const q = p(), s = S(), d = dato(), j = kp(); let h = s.llego && !s.hecho ? "" : `<div class="texto${(s.hecho ? ops() || q.cuenta : s.k || s.err || s.op || s.ay || ceros().length) ? " leido" : ""}">${par((q.texto || []).map((x) => llena(x, d)))}</div>`;
    if (q.id === "fin") return fin(h);
    if (q.cuenta) { const k = K.lim(+s.k || 0, 0, 3); if (k) h += `<ol class="cuenta">${q.cuenta.slice(0, k).map((x) => `<li>${x}</li>`).join("")}</ol>`; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: k + 1, m: 3 })}</button></div>`; return h; }
    if (q.huecos) return s.hecho || viajando() ? h : h + `<p class="tarea">${llena(hueco().tarea, { t: n(lista()[j].t) })}</p><form>${botonRevisar()}</form>`;
    const segunda = s.llego && !s.hecho; if (!s.hecho || (ops() && q.id !== "rastro") || q.campo) h += `<p class="tarea">${llena(segunda || (q.id === "c2" && s.hecho) ? q.tarea2 : q.id === "ceros" && ceros().length ? q.tarea2 : q.tarea, d)}</p>`;
    if (ops() && !(q.id === "rastro" && s.llego) && !(q.id === "c2" && !s.llego)) h += `<ul class="opciones${s.hecho ? " listo" : ""}">${orden().map((o, k) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}"${regreso() ? ` aria-label="Gráfica ${"ABC"[k]}: ${o.t}"` : ""}>${regreso() && !s.hecho ? `Gráfica ${"ABC"[k]}` : regreso() ? `<b>${"ABC"[k]}</b>${o.t}` : o.t}</button></li>`).join("")}</ul>`;
    if (q.campo) h += `<form><div class="campo"><label for="in-r">${q.campo}</label><input id="in-r" data-v="r" inputmode="text" autocomplete="off" value="${esc(val("r"))}" ${s.hecho ? "readonly" : ""}><span>${q.unidad}</span>${s.hecho ? "" : botonRevisar()}</div></form>`;
    if (q.cursor && !s.hecho && !s.llego) h += `<form>${botonRevisar()}</form>`; return h;
  }
  const limpia = (id) => hecho(id) && !st[id].fallo && !st[id].conAyuda;
  function fin(h) {
    const q = p(), s = S(), r = reto(), faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)), boton = [1, 2, 3].map((k) => `<button data-reto="${k}" aria-pressed="${r === k}">${llena(q.reto, { n: k })}</button>`).join("");
    if (r) { const x = q.lista[r - 1]; return `<div class="retos">${boton}</div><p>${x.t}</p>${s.ver ? `<p>${x.r}</p>` : `<div><button class="principal" data-hacer="respuesta">${q.respuesta}</button></div>`}<div><button class="liga" data-reto="0">${q.volver}</button></div>`; }
    return h + par([faltan.length > 3 ? llena(q.faltan, { n: faltan.length }) : faltan.length ? llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") }) : limpia("c1") && limpia("c2") ? q.solo : q.repasa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div><p>${q.retos}</p><div class="retos">${boton}</div>`;
  }
  function aviso() {
    const q = p(), s = S(), d = dato(); if (q.id === "fin") return "";
    const otra = q.variantes && s.hecho && !limpia(q.id) ? `<button data-hacer="variante">${B.variante}</button>` : "", rep = s.hecho ? `<div class="acciones">${otra || `<button class="liga" data-hacer="repetir">${B.repetir}</button>`}</div>` : "";
    if (s.err) return `<p>${llena(Lecciones.respuesta((hueco() || q).mal, s.err, { ...d, v: esc(s.v) }), { v: esc(s.v) })}</p>`;
    const o = ops()?.find((x) => x.id === s.op); if (o && !(q.id === "rastro" && s.hecho)) return `<p>${o.r}</p>${rep}`;
    if (s.hecho) return `<p>${d.bien || q.bien}</p>` + rep;
    if (q.id === "ceros" && ceros().length) return `<p>${llena(q.uno, { v: ceros()[0] })}</p>`; if (q.id === "c2" && s.llego) return `<p>${d.uno}</p>`;
    if (q.huecos && kp() > 0) { const j = kp() - 1; return `<p>${llena(q.huecos[j].bien, { t: n(lista()[j].t), v: n(bienDe(j)) })}</p>`; } return "";
  }
  function ayudas() { const q = p(), s = S(), a = hueco() || q; if (!a.ayudas || s.hecho || viajando() || (q.id === "rastro" && !s.llego) || (q.id === "c2" && s.llego)) return ""; return Lecciones.ayudas(a, s, dato(), B); }
  /* Un dato y su unidad, o un punto (t, s), no se parten entre dos renglones. */
  const junta = (h) => h.replace(/s′\(/g, "s′\u2060(").replace(/([a-z′)]) = (−?[\d.]+)/g, "$1\u00a0=\u00a0$2").replace(/(\d) (cm\/s²?|cm|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/\((\d+), (\d+)\)/g, "($1,\u00a0$2)");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  /* Texto alternativo: dice lo mismo que se ve, nunca la velocidad que se pide. */
  function describe() {
    const f = G.figura, q = p(), s = S(), j = kp(), tan = (c, t, tr) => { const x = M.tangente(c, t, tr); return llena(f.tangente, { t: n(t), a: n(x.a), sa: n(x.sa), b: n(x.b), sb: n(x.sb) }); };
    if (q.id === "repaso") return `${f.una} ${tan("carro", 2)}`; if (q.id === "misma") return `${f.una} ${f.misma}`; if (q.id === "modelo") return `${f.dos} ${tan("carro", 1)}`;
    if (puntos()) return `${f.dos} ${q.id === "tanque" ? f.tanque + " " : ""}${j < lista().length ? tan(curva(), lista()[j].t, lista()[j].tramo) : ""}`;
    if (q.id === "ceros") return `${f.dos} ${f.tanque}`; if (q.id === "cierre" && !s.hecho) return f.vacia; if (q.id === "plano") return `${f.dos} ${f.otro}`;
    if (regreso() || q.id === "alreves") return `${f[q.id === "c2" ? llave() : q.id]} ${conMinis() ? f.minis : ""}`; if (q.id === "rastro" && !s.hecho) return f.dos; return `${f.dos} ${f.carro}`;
  }
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); if (foco === "in-r") $(foco)?.focus({ preventScroll: true });
    base.progreso(); $("figura").setAttribute("aria-label", describe()); $("figura").classList.toggle("elige", conMinis()); sucio = true;
  }

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho || viajando()) return; let v, c;
    if (q.campo) { v = M.leer(val("r")); c = M.juzgar(q.id, v); } else if (q.huecos) { v = V.y; c = M.juzgar(llave() + (kp() + 1), v); } else { v = V.t; c = q.id === "ceros" ? M.juzgarCero(v, ceros()) : M.juzgar(llave(), v); }
    s.v = v === null ? "" : n(v); if (c !== "bien") { s.err = c; if (c !== "ilegible") s.fallo = 1; return actualiza(); }
    s.err = null; s.ay = 0;
    if (q.huecos) { V.ve = kp(); if (kp() < lista().length - 1) { s.k = kp() + 1; delete s.y; } else lograr(); caer(); return actualiza(); }
    if (q.id === "ceros") { s.ceros = [...ceros(), v]; if (s.ceros.length > 1) lograr(); }
    else if (q.id === "c2") { s.llego = true; s.ay = 0; } else lograr();
    actualiza();
  });
  function elegir(o) {
    const s = S(), q = p(); if (!ops()?.some((x) => x.id === o)) return; s.op = o; const bien = ops().find((x) => x.id === o).bien;
    if (bien && q.id === "rastro") { s.llego = true; s.max = 0; V.t = 0; } else if (bien) lograr(); else s.hecho = false;
    if (q.id === "misma") { V.apA = s.hecho ? 1 : 0; if (quieto) V.ap = V.apA; } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true });
  }
  function cambiarVariante() { const a = variante(), id = p().id; st[id] = { variante: a === id + "a" ? id + "b" : id + "a" }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), h = b.dataset.hacer;
    if (b.dataset.op) elegir(b.dataset.op);
    if (b.dataset.reto) { s.reto = +b.dataset.reto; s.ver = false; V.t = 1.5; actualiza(); $("panel").scrollTop = 0; (document.querySelector(`[data-reto="${s.reto || 1}"]`))?.focus({ preventScroll: true }); }
    if (h === "ayuda") { s.conAyuda = 1; base.pedirAyuda(() => document.querySelector(".asa") || $("in-r")); }
    if (h === "cuenta") { s.k = K.lim((+s.k || 0) + 1, 1, 3); if (s.k >= 3) { lograr(); caer(); } actualiza(); (document.querySelector("[data-hacer=cuenta]") || $("seguir")).focus({ preventScroll: true }); }
    if (h === "resumen") abrir("resumen"); if (h === "respuesta") { s.ver = true; actualiza(); }
    if (h === "repetir") { if (p().variantes) cambiarVariante(); else base.repetir(); } if (h === "variante") cambiarVariante();
  });
  /* Las gráficas pequeñas también se pueden tocar. */
  $("figura").addEventListener("click", (e) => { if (!conMinis()) return; const r = $("figura").getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y, m = cuadros.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (m) elegir(m.id); });

  /* ── Figura ── */
  let O = {}, cajas = [], cuadros = [], sucio = true, previo = 0;
  function medir() { L.ajustar(); sucio = true; dibujar(); }
  const X = (t) => O.x + t * O.ps, Y1 = (s) => O.cero1 - s * O.u, Y2 = (v) => O.cero2 - v * O.u, tl = () => (O.movil ? 14 : 16);
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = `${o.b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`; g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .55, w: a, h: t * 1.1 }); g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = K.tono(o.c || "tinta"); g.fillText(s, x, y);
  }
  const nombres = () => (["ceros", "tanque"].includes(p().id) || [1, 2].includes(reto()) ? [R.nivel, R.velNivel] : ["plano", "alreves", "cual", "c1", "c2"].includes(p().id) || reto() ? [R.alturaO, R.velocidadO] : [R.altura, R.velocidad]);
  function marco(y0, de, a, c, rotulo, cuadro, sinX) {
    const y = (v) => y0 - (v - de) * O.u, cada = O.u >= 19 ? 1 : 2;
    for (let t = 0; t <= 6; t++) K.linea(g, [[X(t), y(a)], [X(t), y0]], 1, K.tono("linea")); for (let v = de; v <= a; v++) K.linea(g, [[O.x, y(v)], [O.x + O.w, y(v)]], 1, K.tono("linea"));
    for (let v = de; v <= a; v++) if (v % cada === 0) letra(n(v), O.x - 28, y(v), { al: "right", c: "tenue" });
    letra(rotulo, 8, y(a) - 18, { c: c === "guinda" ? "guinda" : "tinta" }); letra(cuadro, Math.min(L.w - 6, O.x + O.w + (O.movil ? 66 : 76)), y(a) - 18, { al: "right", c: "tenue" });
    if (!sinX) { for (let t = 0; t <= 6; t++) letra(n(t), X(t), y0 + 19, { al: "center", c: "tenue" }); letra(R.ejeT, O.x + O.w + 14, y0 + 19, { c: "tenue" }); }
  }
  /* Los ejes. El riel (o el tanque) está pegado al eje de altura, como en las lecciones 1 y 2. */
  function ejes(o = {}) {
    const [a, v] = nombres();
    if (!o.sinArriba) {
      marco(O.cero1, 0, O.alto, "tinta", a, R.cuadro1); K.linea(g, [[O.x, O.y1 - 4], [O.x, O.cero1]], 1.75, K.tono("tinta")); K.linea(g, [[O.x - (o.riel === false ? 0 : 18), O.cero1], [O.x + O.w, O.cero1]], 1.75, K.tono("tinta"));
      if (o.riel !== false) { K.linea(g, [[O.x - 18, O.y1 - 4], [O.x - 18, O.cero1]], 1.25, K.tono("tenue")); if (!o.agua) for (let s = 0; s <= O.alto; s++) K.linea(g, [[O.x - 23, Y1(s)], [O.x - 13, Y1(s)]], 1.25, K.tono("tenue")); }
    }
    if (V.ap < .85) return; marco(O.fondo, -6, 6, "guinda", v, R.cuadro2); K.linea(g, [[O.x, O.y2 - 4], [O.x, O.fondo]], 1.75, K.tono("guinda")); K.linea(g, [[O.x, O.cero2], [O.x + O.w, O.cero2]], 2.25, K.tono("tinta")); for (let q = -6; q <= 6; q++) K.linea(g, [[O.x - 5, Y2(q)], [O.x, Y2(q)]], 1.25, K.tono("guinda"));
  }
  const trazo = (Y, fn, a = 0, b = 6, col = "tinta", ancho = 2.75, guion) => { const q = []; if (b <= a) return; for (let j = 0; j <= 120; j++) { const t = a + ((b - a) * j) / 120; q.push([X(t), Y(fn(t))]); } K.linea(g, q, ancho, K.tono(col), guion); };
  const alta = (c = curva()) => M.curvas[c], arriba = (c, ...r) => trazo(Y1, alta(c).f, ...r), abajo = (c, a = 0, b = 6, ancho = 2.75) => trazo(Y2, alta(c).d, a, b, "guinda", ancho), pt1 = (t, s, r = 5, c = "tinta") => K.punto(g, X(t), Y1(s), r, K.tono(c)), pt2 = (t, v, r = 5.5) => K.punto(g, X(t), Y2(v), r, K.tono("guinda"));
  const alRiel = (t, s) => K.linea(g, [[O.x + 6, Y1(s)], [X(t), Y1(s)]], 1.5, K.tono("tenue"), [3, 4]);
  function carro(s) { const y = Y1(s), x = O.x - 9; g.fillStyle = K.tono("tinta"); g.beginPath(); g.roundRect(x - 13, y - 9, 26, 18, 4); g.fill(); K.linea(g, [[x - 9, y], [x + 9, y]], 2, K.tono("fondo")); }
  function agua(s) { g.fillStyle = K.tono("tinta", .3); g.fillRect(O.x - 17, Y1(s), 16, O.cero1 - Y1(s)); K.linea(g, [[O.x - 17, Y1(s)], [O.x - 1, Y1(s)]], 2.5, K.tono("tinta")); }
  /* Une el punto de arriba con el de abajo: es el mismo instante. */
  const guia = (t, s, v = 0) => K.linea(g, [[X(t), Y1(s)], [X(t), Y2(v)]], 1.5, K.tono("tenue", .8), [3, 4]);
  const barra = (x, y, m, u = 1, ancho = 6) => { if (Math.abs(m) < .02) return K.punto(g, x, y, 4, K.tono("guinda", u)); g.save(); g.lineCap = "butt"; g.lineWidth = ancho; g.strokeStyle = K.tono("guinda", u); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - m * O.u); g.stroke(); g.restore(); };
  function tangente(t, o = {}) {
    const q = M.tangente(o.c || curva(), t, o.tramo || 1), [a, b] = o.larga ? [Math.max(0, t - 1), Math.min(6, t + 1)] : [q.a, q.b], r = .35, a2 = Math.max(0, a - r), b2 = Math.min(6, b + r), cabe = (x) => q.y(x) >= 0 && q.y(x) <= O.alto;
    K.linea(g, [[X(cabe(a2) ? a2 : a), Y1(q.y(cabe(a2) ? a2 : a))], [X(cabe(b2) ? b2 : b), Y1(q.y(cabe(b2) ? b2 : b))]], 2, K.tono("guinda", o.tenue ? .5 : 1)); if (!o.sinPuntas) for (const x of [a, b]) pt1(x, q.y(x), 4, "guinda"); return q;
  }
  /* Triángulo de 1 s: su lado vertical es la barra. */
  function triangulo(q, o = {}) {
    K.linea(g, [[X(q.a), Y1(q.sa)], [X(q.b), Y1(q.sa)]], 2.25, K.tono("tenue")); barra(X(q.b), Y1(q.sa), q.sube, o.u ?? 1);
    if (q.b - q.a < 1) { const x = q.a ? X(q.b) + 10 : X(0) + 8, y = q.a ? Y1(q.sa + q.sube / 2) - 6 : Y1(q.sa) + 17; letra(llena(R.sube, { d: n(q.sube) }), x, y, { c: "guinda", b: 1, t: tl() }); return letra(llena(R.en, { h: n(q.b - q.a) }), x, y + 17, { c: "tenue" }); }
    if (o.dura !== false) letra(llena(R.dura, { h: n(q.b - q.a) }), (X(q.a) + X(q.b)) / 2, Y1(q.sa) + (q.sube > 0 && q.sa > 1 ? 14 : -13), { al: "center", c: "tenue" });
    if (o.nombre && q.sube) letra(llena(q.sube > 0 ? R.sube : R.baja, { d: n(Math.abs(q.sube)) }), X(q.b) + 10, Y1(q.sa + q.sube * .5), { c: "guinda", b: 1, t: tl() });
  }
  /* La imagen de la lección: la misma barra arriba y abajo. p = 1 cuando ya llegó. En tramos de medio segundo se completa con otra igual. */
  function caida(t, q, p1) {
    const w = M.viaje(p1), e = K.suave(w.lado), f = K.suave(w.baja), x = K.lerp(X(q.b), X(t), e), y = K.lerp(Y1(q.sa), O.cero2, f), medio = q.b - q.a < 1, m = medio ? K.lerp(q.sube, q.m, K.lim((p1 - .85) / .15, 0, 1)) : q.sube;
    barra(x, y, m); if (medio && p1 >= 1) K.linea(g, [[x - 6, Y2(q.sube)], [x + 6, Y2(q.sube)]], 2, K.tono("fondo")); if (p1 >= 1) pt2(t, q.m, 6);
  }
  const flecha = (x, y, dx, dy) => { const a = 5; K.linea(g, dx ? [[x - dx * a, y - a], [x, y], [x - dx * a, y + a]] : [[x - a, y - dy * a], [x, y], [x + a, y - dy * a]], 2.25, K.tono("ambar")); };
  /* El punto que la persona coloca: sube y baja, y lleva su propia barra desde cero. */
  function asaV(h, j) {
    const x = X(h.t), y = Y2(V.y), izq = h.t > 5; g.save(); g.lineCap = "butt"; K.linea(g, [[x, O.cero2], [x, y]], 6, K.tono("ambar", .75)); g.restore(); if (!V.tocado) { flecha(x, y - 27, 0, -1); flecha(x, y + 27, 0, 1); }
    letra(llena(R.v, { v: n(V.y) }), x + (izq ? -29 : 29), y - (V.y === 0 ? 13 : 0), { al: izq ? "right" : "left", b: 1, t: tl() });
    K.asa("v" + j, x, y, { etiqueta: llena(G.asas.v, { t: n(h.t) }), min: -6, max: 6, valor: V.y, paso: h.paso, texto: llena(G.asas.vV, { v: n(V.y) }), llama: !V.tocado, inicia: () => { V.agarre = V.y; }, mover: (dx, dy) => { V.y = K.lim(Math.round((V.agarre - dy / O.u) / h.paso) * h.paso + 0, -6, 6); V.tocado = true; sucio = true; }, poner: (v) => { V.y = K.lim(Math.round(v / h.paso) * h.paso + 0, -6, 6); V.tocado = true; sucio = true; }, suelta: () => { S().y = V.y; guardar(); } });
  }
  /* Cursor de tiempo: una línea que cruza las dos gráficas; el asa está en el eje de abajo. */
  function cursor() {
    const x = X(V.t), y = O.fondo; K.linea(g, [[x, O.y1], [x, y]], 1.75, K.tono("ambar")); if (!V.tocado) { if (V.t > .4) flecha(x - 27, y, -1, 0); if (V.t < 5.6) flecha(x + 27, y, 1, 0); }
    letra(llena(R.t, { t: n(V.t) }), x + (V.t > 4 ? -12 : 12), y - (O.movil ? 20 : 22), { al: V.t > 4 ? "right" : "left", b: 1, t: tl() });
    K.asa("t", x, y, { etiqueta: G.asas.t, min: 0, max: 6, valor: V.t, paso: .5, texto: llena(G.asas.tV, { t: n(V.t) }), llama: !V.tocado, inicia: () => { V.agarre = V.t; }, mover: (dx) => { V.t = K.lim(Math.round((V.agarre + dx / O.ps) * 2) / 2, 0, 6); V.tocado = true; sucio = true; }, poner: (v) => { V.t = K.lim(Math.round(v * 2) / 2, 0, 6); V.tocado = true; sucio = true; }, suelta: () => { S().t = V.t; guardar(); } });
  }
  function asaC() {
    const f = alta("carro").f, x = X(V.t), y = Y1(f(V.t)); if (!V.tocado) flecha(x + 27, y, 1, 0);
    const pone = (t) => { V.t = K.lim(t > 5.93 ? 6 : t < .05 ? 0 : t, 0, 6); const s = S(); s.max = Math.max(+s.max || 0, V.t); V.tocado = true; sucio = true; };
    const suelta = () => { guardar(); if (V.t >= 6 && !S().hecho) { lograr(); actualiza(); } };
    K.asa("c", x, y, { etiqueta: G.asas.c, min: 0, max: 6, valor: V.t, paso: .25, texto: llena(G.asas.cV, { t: n(V.t) }), llama: !V.tocado, inicia: () => { V.agarre = V.t; }, mover: (dx, dy) => { const px = X(V.agarre) + dx, py = Y1(f(V.agarre)) + dy; let m = V.t, d = 1e9; for (let t = Math.max(0, V.t - 1.2); t <= Math.min(6, V.t + 1.2) + 1e-9; t += .02) { const e = Math.hypot(X(t) - px, .5 * (Y1(f(t)) - py)); if (e < d) { d = e; m = t; } } pone(m); }, poner: (t) => pone(Math.round(t * 4) / 4), suelta });
  }
  /* Tres gráficas de altura con la misma escala, encima de la velocidad. */
  function minis() {
    const gx = O.movil ? 12 : 18, x0 = 8, an = (L.w - x0 - 8 - 2 * gx) / 3, izq = 22, k = (O.cero1 - O.y1 - 22) / 10, kx = (an - izq - 6) / 6, y0 = O.cero1 - 4; cuadros = []; letra(nombres()[0], 8, O.y1 - 18); letra(R.cuadro1, L.w - 6, O.y1 - 18, { al: "right", c: "tenue" });
    orden().forEach((o, j) => {
      const x = x0 + j * (an + gx) + izq, f = alta(regreso().op[o.id]).f, y = (s) => y0 - s * k, q = [];
      for (let t = 0; t <= 6; t++) K.linea(g, [[x + t * kx, y(10)], [x + t * kx, y0]], 1, K.tono("linea")); for (let s = 0; s <= 10; s++) K.linea(g, [[x, y(s)], [x + 6 * kx, y(s)]], 1, K.tono("linea")); K.linea(g, [[x, y(10)], [x, y0], [x + 6 * kx, y0]], 1.5, K.tono("tinta"));
      for (let t = 0; t <= 6.01; t += .1) q.push([x + t * kx, y(f(t))]); K.linea(g, q, 2.5, K.tono("tinta")); for (const s of [0, 5, 10]) letra(n(s), x - 5, y(s), { al: "right", c: "tenue" }); for (const t of [0, 2, 4, 6]) letra(n(t), x + t * kx, y0 + 15, { al: "center", c: "tenue" });
      letra("ABC"[j], x + 3 * kx, y(10) - 11 + 0, { al: "center", b: 1, t: tl() }); cuadros.push({ id: o.id, x: x - izq, y: O.y1 - 6, w: an, h: O.cero1 - O.y1 + 24 }); if (S().op === o.id) { g.lineWidth = 1.5; g.strokeStyle = K.tono("tinta"); g.beginPath(); g.roundRect(x - 1, y(10) - 1, 6 * kx + 2, 10 * k + 2, 3); g.stroke(); }
    });
  }
  const pasados = (l) => l.forEach(([t, v]) => pt2(t, v)), fondoV = (v) => trazo(Y2, v, 0, 6, "guinda");
  /* Los pasos en que se coloca un punto comparten la misma figura. */
  function colocar(previos, final) {
    const l = lista(), j = V.ve, tq = curva() === "tanque", fin = j >= l.length, h = l[Math.min(j, l.length - 1)], s = alta().f(h.t); ejes({ agua: tq });
    arriba(); if (fin && final) abajo(curva()); pasados([...previos, ...l.slice(0, Math.min(j, l.length)).map((x) => [x.t, alta().d(x.t)])]); if (fin) { tq ? agua(alta().f(3)) : carro(alta().f(l.at(-1).t)); return; }
    const listo = kp() > j, corta = h.tramo < 1, tri = listo || corta || p().id === "completa" || (S().ay || 0) > 2; guia(h.t, s, listo ? 0 : V.y); alRiel(h.t, s); tq ? agua(s) : carro(s);
    const q = tangente(h.t, { tramo: h.tramo, larga: h.larga }); if (tri) triangulo(q, { nombre: listo || corta ? 1 : "", u: listo && V.b < 1 ? .4 : 1 }); pt1(h.t, s); if (listo) caida(h.t, q, V.b); else asaV(h, j);
  }
  function juntas(c, o = {}) { ejes({ agua: c === "tanque" }); arriba(c); abajo(c); if (o.carro !== false) carro(alta(c).f(o.t || 0)); }
  const vacias = () => { ejes({ riel: false }); };
  function rapidez() { juntas("carro", { t: 0 }); for (const t of [1, 5.5]) { const s = alta("carro").f(t), v = alta("carro").d(t); guia(t, s, v); if (S().hecho) barra(X(t), O.cero2, v); pt1(t, s); pt2(t, v); letra(llena(R.t, { t: n(t) }), X(t) + (t > 3 ? -10 : 10), Y1(s) + (t > 3 ? 14 : 12), { al: t > 3 ? "right" : "left", b: 1 }); } }
  /* Hacia dónde va la altura en cada tramo, sin decir en qué altura empieza. */
  function sentidos(v, c, de, a) { for (let t = de; t <= a; t += 1) { const s = Math.sign(v(t)), y = Y1(5), l = 17; if (!s) continue; K.linea(g, [[X(t), y + s * l], [X(t), y - s * l]], 2.25, K.tono(c)); K.linea(g, [[X(t) - 6, y - s * (l - 7)], [X(t), y - s * l], [X(t) + 6, y - s * (l - 7)]], 2.25, K.tono(c)); } }
  function deRegreso() {
    const r = regreso() || M.alreves, s = S(); if (conMinis()) { ejes({ sinArriba: true }); minis(); fondoV(r.v); return; }
    ejes({ riel: s.hecho && !!regreso() }); fondoV(r.v); if (s.hecho && regreso()) { const c = r.op.bien; arriba(c); if (p().id === "cual") trazo(Y1, (t) => alta(c).f(t) - 1, 0, 6, "tinta", 1.75, [5, 5]); carro(alta(c).f(0)); return; }
    if (p().id === "alreves" && !s.hecho) { sentidos(r.v, "tinta", 1, 1); pt2(1, 3); letra(llena(R.v, { v: 3 }), X(1) + 12, Y2(3) - 12, { c: "guinda", b: 1 }); }
    if (s.hecho) { sentidos(r.v, "tinta", .5, 5.5); pt2(4, 0); K.linea(g, [[X(4), O.y1], [X(4), O.cero2]], 1.5, K.tono("tenue"), [3, 4]); } else cursor();
  }
  const D = {
    repaso() { ejes(); arriba(); alRiel(2, 8); carro(8); K.linea(g, [[X(2), Y1(8)], [X(2), O.cero1]], 1.5, K.tono("tenue"), [3, 4]); const q = tangente(2); if (S().hecho || (S().ay || 0) > 1) triangulo(q, { nombre: S().hecho ? 1 : "" }); pt1(2, 8); if (!S().hecho) letra(R.tangente, X(2.4) - 8, Y1(9.5), { al: "right", c: "guinda", t: tl() }); },
    misma() { ejes(); arriba(); K.linea(g, [[O.x + 6, Y1(5)], [X(5), Y1(5)]], 1.5, K.tono("tenue"), [3, 4]); carro(5); for (const t of [1, 5]) { const q = tangente(t); triangulo(q, { nombre: S().hecho ? 1 : "" }); pt1(t, 5); } },
    modelo() { const k = +S().k || 0; ejes(); arriba(); alRiel(1, 5); carro(5); if (k > 2) guia(1, 5, 0); if (k) { const q = tangente(1); if (k > 1) triangulo(q, { nombre: 1, u: k > 2 && V.b < 1 ? .4 : 1 }); if (k > 2) { caida(1, q, V.b); if (V.b >= 1) letra(llena(R.v, { v: 4 }), X(1) + 14, Y2(4), { c: "guinda", b: 1, t: tl() }); } } pt1(1, 5); },
    completa() { colocar([[1, 4]]); }, propio() { colocar([[1, 4], [4, -2]]); },
    rastro() {
      const s = S(), max = K.lim(+s.max || 0, 0, 6); ejes(); arriba("carro"); if (s.llego) abajo("carro", 0, max, 3); pasados([0, 1, 3, 4, 6].map((t) => [t, 6 - 2 * t])); if (!s.llego) return carro(0);
      const h = alta("carro").f(V.t), q = tangente(V.t, { sinPuntas: true }); guia(V.t, h, 0); alRiel(V.t, h); carro(h); triangulo(q, { dura: false }); caida(V.t, q, 1); asaC();
    },
    baja() { juntas("carro"); if (S().hecho) { arriba("carro", 3, 6, "tinta", 6); abajo("carro", 3, 6, 6); guia(3, 9); } },
    sentido() { const s = S(); juntas("carro", { t: s.hecho ? 3 : V.t }); const h = alta("carro").f(s.hecho ? 3 : V.t); alRiel(s.hecho ? 3 : V.t, h); if (s.hecho) { guia(3, 9); tangente(3, { sinPuntas: true }); pt1(3, 9); pt2(3, 0); } else { cursor(); pt1(V.t, h); } },
    rapidez,
    plano() { juntas("otro"); guia(3, 5); pt1(3, 5); pt2(3, 0); if (S().hecho) sentidosEn("otro", [1, 5]); },
    ceros() { const s = S(), t = s.hecho ? 3 : V.t, h = alta("tanque").f(t); ejes({ agua: true }); arriba("tanque"); agua(h); if (!s.hecho) alRiel(t, h); for (const c of ceros()) { guia(c, alta("tanque").f(c)); tangente(c, { sinPuntas: true, c: "tanque" }); pt1(c, alta("tanque").f(c)); pt2(c, 0); } if (!s.hecho) { cursor(); pt1(t, h); } },
    tanque() { colocar([[1, 0], [5, 0]], true); }, alreves: deRegreso, cual: deRegreso, c2: deRegreso, c1() { colocar([], true); },
    cierre() { if (S().hecho) central(); else vacias(); },
    fin() {
      const r = reto(), ver = S().ver; if (!r) return central(); if (r === 2) { ejes({ riel: ver, agua: true }); fondoV(alta("tanque").d); if (ver) { arriba("tanque"); agua(alta("tanque").f(0)); for (const [a, b] of [[0, 1], [5, 6]]) { arriba("tanque", a, b, "tinta", 6); abajo("tanque", a, b, 6); } } return; }
      const c = r === 1 ? "invertido" : "lenta"; ejes({ agua: r === 1 }); arriba(c); r === 1 ? agua(alta(c).f(0)) : carro(alta(c).f(0)); if (ver) { abajo(c); if (r === 1) pasados([0, 1, 3, 5, 6].map((t) => [t, alta(c).d(t)])); }
    }
  };
  const sentidosEn = (c, ts) => { for (const t of ts) { const s = Math.sign(alta(c).d(t)), y = Y1(alta(c).f(t)) + (t < 3 ? -34 : 34), x = X(t), l = 12; K.linea(g, [[x, y + s * l], [x, y - s * l]], 2.25, K.tono("tinta")); K.linea(g, [[x - 6, y - s * (l - 7)], [x, y - s * l], [x + 6, y - s * (l - 7)]], 2.25, K.tono("tinta")); } };
  function central() { juntas("carro", { t: 1 }); alRiel(1, 5); guia(1, 5); const q = tangente(1, { c: "carro" }); triangulo(q, { nombre: 1 }); pt1(1, 5); caida(1, q, 1); letra(llena(R.v, { v: 4 }), X(1) + 14, Y2(4) - 6, { c: "guinda", b: 1, t: tl() }); }
  function dibujar() { if (!L.w) return; O = M.medidas(L.w, L.h, alto(), K.suave(V.ap)); cajas = []; cuadros = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); D[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora;
    if (V.ap !== V.apA) { V.ap = V.apA > V.ap ? Math.min(V.apA, V.ap + dt / 1.1) : V.apA; sucio = true; }
    if (V.va) { V.b = Math.min(1, V.b + dt / 1.7); if (V.b >= 1) { V.va = false; V.espera = .7; } sucio = true; }
    else if (V.espera > 0) { V.espera -= dt; if (V.espera <= 0) { V.espera = 0; if (p().huecos && p().id !== "completa") { V.ve = kp(); ponPunto(); sucio = false; pintar(); dibujar(); if (document.activeElement === document.body) document.querySelector(".asa")?.focus({ preventScroll: true }); } sucio = true; } }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }

  /* ── Resumen e índice ── */
  function mini(k) {
    const x = (t) => 8 + t * 9, a = (s) => 40 - s * 3.6, b = (v) => 66 - v * 3.2, f = M.curvas.carro, l = (x1, y1, x2, y2, c, w = 1.75) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--${c})" stroke-width="${w}"/>`, o = (X0, Y0, c = "tinta") => `<circle cx="${X0}" cy="${Y0}" r="2.8" fill="var(--${c})"/>`;
    const camino = (fn, Y, de = 0, hasta = 6) => { let d = ""; for (let t = de; t <= hasta + .01; t += .25) d += `${d ? "L" : "M"}${x(t)} ${Y(fn(t)).toFixed(1)}`; return d; }, curva1 = (de, h, w = 1.75) => `<path d="${camino(f.f, a, de, h)}" stroke="var(--tinta)" stroke-width="${w}"/>`, recta = l(x(0), b(6), x(6), b(-6), "guinda"), z = l(x(3), a(9), x(3), b(0), "tenue", 1);
    const m = { pendiente: curva1(0, 6) + l(x(0), a(1), x(2.2), a(9.8), "guinda", 1.25) + l(x(2), a(5), x(2), a(9), "guinda", 3) + l(x(1), b(0), x(1), b(4), "guinda", 3) + o(x(1), a(5)) + o(x(1), b(4), "guinda"), signo: curva1(0, 6) + recta + z, cero: curva1(0, 6) + recta + l(x(1.8), a(9), x(4.2), a(9), "guinda") + z + o(x(3), b(0), "guinda"), rapidez: recta + l(x(1), b(0), x(1), b(4), "guinda", 3) + l(x(5.5), b(0), x(5.5), b(-5), "guinda", 3), dibujar: curva1(0, 6) + [0, 1, 3, 4, 6].map((t) => o(x(t), b(6 - 2 * t), "guinda")).join(""), segunda: recta + l(x(1), b(4), x(2), b(4), "tenue") + l(x(2), b(4), x(2), b(2), "tinta", 2.5), reves: recta + curva1(0, 6) + `<path d="${camino((t) => f.f(t) + 1.6, a)}" stroke="var(--tinta)" stroke-dasharray="3 3"/>` }[k];
    return `<svg viewBox="0 0 64 88" fill="none" aria-hidden="true"><path d="M8 2V40H62M8 46V86M8 66H62" stroke="var(--tenue)"/>${m}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
