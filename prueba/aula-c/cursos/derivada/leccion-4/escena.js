/* La lección 4: la misma lupa de la lección 1 y una recta que la persona gira para tapar la gráfica por los dos lados.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora.
   Cada paso es una lista de fases sucesivas: anillo, h, giro, campo, opciones o cuenta. S().k dice en cuál va. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, T = G.tabla, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-derivada-l4";
  const { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, guardar, ir, lograr, abrir, actualiza } = base;
  const V = { z: 1, de: 1, a: 1, u: 1, m: 0, h: -1, agarre: 0, tocado: false };

  /* ── Datos del paso ── */
  const variante = () => (p().variantes ? (st[p().id]?.variante === p().id + "b" ? p().id + "b" : p().id + "a") : ""), llave = () => variante() || p().id;
  const nombre = () => variante() || { repaso: "carro", suave: "carro", retraso: "carro", lados: "esquina", dos: "esquina", punta: "esquina", maximo: "tope", curso: "carro", fin: "carro", continua: "esquina" }[p().id] || p().id;
  const c = () => M.curvas[nombre()], dato = () => { const v = p().variantes?.[variante()]; return v ? { ...v, der: v.der ?? n(c().der) } : {}; };
  const fases = (q = p()) => (q.huecos ? q.huecos.map((h) => ({ ...h, tipo: h.giro ? "giro" : h.campo ? "campo" : "opciones" })) : q.fases ? q.fases.map((tipo, k, l) => ({ ...q, tipo, giro: 1, tarea: k ? q.tarea2 : q.tarea, ayudas: k === l.length - 1 ? q.ayudas : null })) : q.opciones ? [{ ...q, tipo: "opciones" }] : q.campo ? [{ ...q, tipo: "campo" }] : []);
  const kp = () => { const f = fases().length; return S().hecho ? f : K.lim(Math.floor(+S().k || 0), 0, Math.max(0, f - 1)); }, fase = () => fases()[Math.min(kp(), fases().length - 1)] || {}, pide = (tipo) => !S().hecho && fase().tipo === tipo;
  const pregunta = () => (p().huecos ? llave() + (kp() + 1) : p().id), ultima = () => fases().at(-1) || {}, conOps = () => (p().id === "esquina" ? p().opciones : S().hecho ? ultima().opciones : fase().opciones && pide("opciones") ? fase().opciones : null);
  const meta = () => M.meta[p().id] || 1, bienOp = (o) => (variante() ? M.decide[variante()] === o.id : !!o.bien);
  function avanzar() { const s = S(); s.k = kp() + 1; s.err = s.va = null; s.ay = 0; delete s.val; V.tocado = false; if (s.k >= fases().length) lograr(); }

  /* ── Pasos ── */
  function camara(z, ya) { V.de = V.z; V.a = z; V.u = 0; if (ya || quieto) { V.z = z; V.u = 1; } sucio = true; }
  function vistaDe() { const s = S(), id = p().id, k = p().fases?.indexOf("anillo") ?? -1; if (k >= 0) return s.hecho || kp() > k ? meta() : 1; return id === "lados" || (id === "c1" && !s.hecho) ? 100 : id === "retraso" ? 10 : 1; }
  function entrar() {
    const id = p().id, k = kp(); V.tocado = false; V.h = id === "salto" && k ? -.1 : -1;
    V.m = id === "suave" ? (S().hecho ? 2 : 0) : ["lados", "c1"].includes(id) && k ? M.preguntas[llave() + Math.min(k, 2)].bien : 0; camara(vistaDe(), true);
  }

  /* ── Panel ── */
  const revisar = () => `<button class="principal">${B.revisar}</button>`;
  function tabla() { const hs = [-.1, -.01, 0, .01, .1], td = (v, q = "") => `<td class="${q}">${v}</td>`; return `<table class="lados" aria-label="${T.lados}"><tbody><tr><th scope="row">${T.h}</th>${hs.map((h) => (h ? td(n(h)) : td(T.acercan, "nota"))).join("")}</tr><tr><th scope="row">${T.q}</th>${hs.map((h) => (h ? td(n(M.cociente("esquina", 3, h)), "q") : td(""))).join("")}</tr></tbody></table>`; }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), k = kp(), f = fase(); let h = q.fases && k || q.tabla && s.hecho ? "" : `<div class="texto${["lados", "curso", "maximo"].includes(q.id) && (k || s.c || s.err || s.ay) || (s.hecho && !q.variantes) || (q.id === "c1" && k > 1) || (q.id === "c2" && s.hecho) ? " leido" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.id === "fin") return fin(h); if (q.tabla) h += tabla();
    if (q.cuenta) { const m = q.cuenta.length, a = k ? m : K.lim(+s.c || 0, 0, m); if (a) h += `<ol class="cuenta${k ? " leido" : ""}">${q.cuenta.slice(0, a).map((x) => `<li>${x}</li>`).join("")}</ol>`; if (f.tipo === "cuenta" && !s.hecho) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: a + 1, m })}</button></div>`; }
    const ops = conOps(), muestra = s.hecho && q.campo;
    if (!s.hecho || ops || muestra) h += `<p class="tarea">${llena(q.id === "esquina" && s.hecho ? q.tarea : f.tarea, d)}</p>`;
    if (ops && (q.id !== "esquina" || s.hecho || !k)) h += `<ul class="opciones${s.hecho ? " listo" : ""}">${Lecciones.orden({ opciones: ops }, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${o.t}</button></li>`).join("")}</ul>`;
    if (muestra || pide("campo")) h += `<form><div class="campo"><label for="in-r">${f.campo}</label><input id="in-r" data-v="r" inputmode="text" autocomplete="off" value="${esc(muestra ? s.dio : val("r"))}" ${s.hecho ? "readonly" : ""}><span>${f.unidad}</span>${s.hecho ? "" : revisar()}</div></form>`;
    if (pide("giro")) h += `<form>${revisar()}</form>`; return h;
  }
  const limpia = (id) => hecho(id) && !st[id].fallo && !st[id].conAyuda;
  function fin(h) { const q = p(), faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par([faltan.length > 3 ? llena(q.faltan, { n: faltan.length }) : faltan.length ? llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") }) : limpia("c1") && limpia("c2") ? q.completa : q.repasa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../index.html">${q.curso}</a></div>`; }
  function aviso() {
    const q = p(), s = S(), d = dato(), k = kp(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.variantes && !limpia(q.id) ? `<button data-hacer="variante">${B.variante}</button>` : `<button class="liga" data-hacer="repetir">${B.repetir}</button>`}</div>` : "", vuelve = q.id === "curso" && k < 3 && !s.hecho ? `<div class="acciones"><a class="boton liga" href="../leccion-${k + 1}/index.html">${llena(q.repasar, { n: k + 1 })}</a></div>` : "";
    if (s.err) return `<p>${llena(llena(fase().mal[s.err], d), { v: esc(s.v) })}</p>${vuelve}`;
    const o = conOps()?.find((x) => x.id === s.op); if (o && (s.hecho || q.id !== "esquina")) return `<p>${llena(o.r, d)}</p>${rep}`;
    if (s.hecho) return `<p>${llena(q.bien, d)}</p>${rep}`; if (s.va) return `<p>${llena(q.va, s.va)}</p>`;
    if (q.huecos && k) return `<p>${llena(q.huecos[k - 1].bien, d)}</p>`; return "";
  }
  const ayudas = () => (!fase().ayudas || S().hecho ? "" : Lecciones.ayudas(fase(), S(), dato(), B));
  /* Un dato y su unidad, o un punto (t, s), no se parten entre dos renglones. */
  const junta = (h) => h.replace(/([sy])′\(/g, "$1′\u2060(").replace(/([a-z′)]) = (−?[\d.]+)/g, "$1\u00a0=\u00a0$2").replace(/(\d) · (?=\d)/g, "$1\u00a0·\u00a0").replace(/(\d) = (−?\d)/g, "$1\u00a0=\u00a0$2").replace(/(\d) (cm\/s|cm|s|m)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/\((\d+), (\d+)\)/g, "($1,\u00a0$2)");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); if (foco === "in-r") $(foco)?.focus({ preventScroll: true });
    base.progreso(); $("figura").setAttribute("aria-label", G.figura[{ dos: "esquina", punta: "esquina", maximo: "tope", fin: "curso" }[q.id] || (G.figura[llave()] ? llave() : q.id)]); sucio = true;
  }

  /* ── Respuestas ── */
  function siguiente(tecla) { avanzar(); if (V.a !== vistaDe()) camara(vistaDe()); actualiza(); if (!S().hecho) $("panel").scrollTop = 0; if (tecla) dibujar(); if (tecla) (S().hecho ? $("seguir") : $("in-r") || document.querySelector(".asa") || document.querySelector(".opciones button") || $("seguir")).focus({ preventScroll: true }); }
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const s = S(), giro = pide("giro"); if (s.hecho || !(giro || pide("campo"))) return; const v = giro ? V.m : M.leer(val("r")), r = M.juzgar(pregunta(), v); s.v = v === null ? "" : n(v);
    if (r === "bien") { s.dio = s.v; return siguiente(!giro); } s.err = r; if (r !== "ilegible") s.fallo = 1; actualiza();
  });
  function elegir(id) {
    const s = S(), o = conOps()?.find((x) => x.id === id); if (!o) return; if (p().id === "esquina") { if (kp()) return; s.op = id; siguiente(); $("pregunta").focus({ preventScroll: true }); return; }
    s.op = id; if (bienOp(o)) { if (!s.hecho) avanzar(); if (V.a !== vistaDe()) camara(vistaDe()); } else { if (!s.hecho) s.fallo = 1; s.hecho = false; s.k = fases().length - 1; if (V.a !== vistaDe()) camara(vistaDe()); } actualiza(); document.querySelector(`[data-op="${id}"]`)?.focus({ preventScroll: true });
  }
  function otraVariante() { const id = p().id; st[id] = { variante: variante() === id + "a" ? id + "b" : id + "a" }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), h = b.dataset.hacer; if (b.dataset.op) elegir(b.dataset.op);
    if (h === "ayuda") { s.conAyuda = 1; base.pedirAyuda(() => $("in-r") || document.querySelector(".asa") || document.querySelector(".opciones button")); }
    if (h === "cuenta") { s.c = (+s.c || 0) + 1; if (s.c >= p().cuenta.length) avanzar(); actualiza(); dibujar(); const q = document.querySelector("[data-hacer=cuenta]"); (q || document.querySelector(".asa") || $("seguir")).focus({ preventScroll: true }); q?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "variante") otraVariante(); if (h === "repetir") { if (p().variantes) otraVariante(); else base.repetir(); }
  });
  function acercarA(w) { const m = meta(), z = Math.exp(K.lim(w, 0, 1) * Math.log(m)); V.z = V.a = z > m * .96 ? m : z; V.u = 1; V.tocado = true; sucio = true; }
  function soltarZ(tecla) { if (!pide("anillo")) return; if (V.z >= meta()) siguiente(tecla); else { S().va = { z: Math.max(1, Math.round(V.z)) }; actualiza(); } }
  function ponerH(h) { V.h = M.limpio(K.lim(Math.round(h * 10) / 10, -2, -.1)); V.tocado = true; sucio = true; }
  function soltarH(tecla) { if (!pide("h")) return; if (V.h >= -.1) siguiente(tecla); else { S().va = { h: n(V.h), q: n(M.cociente("salto", 3, V.h)) }; actualiza(); } }

  /* ── Figura ── */
  let O = {}, cajas = [], sucio = true, previo = 0; const movil = () => L.w < 520;
  function medir() { L.ajustar(); const m = movil(), izq = 72, cu = m ? 100 : 160, arr = 30, aba = m ? 36 : 48, hueco = m ? 36 : 48, u = Math.max(12, Math.min((L.h - arr - aba) / 10, (L.w - izq - hueco - cu) / 6)), sobra = L.w - izq - hueco - cu - 6 * u; O = { x: izq + Math.max(0, sobra / 2), y: arr, u, w: 6 * u, h: 10 * u, cu }; O.cx = O.x + O.w + hueco; $("cuentas").style.cssText = `transform:translate(${O.cx}px,${O.y - 6}px);width:${cu}px`; sucio = true; dibujar(); }
  let vista = M.vista(1, [2, 8]); const X = (t) => O.x + ((t - vista.t0) / vista.an) * O.w, Y = (s) => O.y + O.h - ((s - vista.s0) / vista.al) * O.h, px = () => O.w / vista.an, tl = () => (movil() ? 14 : 16);
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = `${o.b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`; g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .55, w: a, h: t * 1.1 }); g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = K.tono(o.c || "tinta"); g.fillText(s, x, y);
  }
  const dentro = (fn) => { g.save(); g.beginPath(); g.rect(O.x, O.y, O.w, O.h); g.clip(); fn(); g.restore(); }, PUNTEADA = [3, 4];
  const conRiel = () => !["salto", "vertical", "c2"].includes(p().id);
  function plano(marcasS = [], marcasT = []) {
    const q = M.cuadro(V.z), [tc, sc] = c().centro, a = Math.ceil(vista.t0 / q - 1e-6), b = Math.floor((vista.t0 + vista.an) / q + 1e-6), d = Math.ceil(vista.s0 / q - 1e-6), e = Math.floor((vista.s0 + vista.al) / q + 1e-6), yb = O.y + O.h, riel = conRiel();
    for (let k = a; k <= b; k++) K.linea(g, [[X(k * q), O.y], [X(k * q), yb]], 1, K.tono("linea")); for (let k = d; k <= e; k++) K.linea(g, [[O.x, Y(k * q)], [O.x + O.w, Y(k * q)]], 1, K.tono("linea"));
    if (riel) K.linea(g, [[O.x - 18, O.y - 4], [O.x - 18, yb]], 1.25, K.tono("tenue")); K.linea(g, [[O.x, O.y - 4], [O.x, yb]], 1.75, K.tono("tinta")); K.linea(g, [[O.x - (riel ? 18 : 0), yb], [O.x + O.w, yb]], 1.75, K.tono("tinta"));
    const paso = (v, min) => [1, 2, 5, 10].find((k) => v * k >= min) || 20, ks = Math.round(sc / q), kt = Math.round(tc / q), pt = paso(q * px(), 12 + 8 * n(kt * q + q).length), ps = paso(q * px(), 19), yt = yb + 21;
    for (let k = d; k <= e; k++) { const y = Y(k * q); K.linea(g, [[O.x - (riel ? 23 : 5), y], [O.x - (riel ? 13 : 0), y]], 1.25, K.tono("tenue")); if ((k - ks) % ps === 0 && !marcasS.some((s) => Math.abs(Y(s) - y) < 17)) letra(n(k * q), O.x - 28, y, { al: "right", c: "tenue" }); }
    for (const s of marcasS) letra(n(s), O.x - 28, Y(s), { al: "right", b: 1 });
    for (let k = a; k <= b; k++) { const x = X(k * q); K.linea(g, [[x, yb], [x, yb + 5]], 1.25, K.tono("tenue")); if ((k - kt) % pt === 0 && (n(k * q).length < 3 || x + 5 * n(k * q).length < O.x + O.w + 6) && !marcasT.some((t) => Math.abs(X(t) - x) < 12 + 4 * (n(t).length + n(k * q).length))) letra(n(k * q), x, yt, { al: "center", c: "tenue" }); }
    for (const t of marcasT) letra(n(t), X(t), yt, { al: "center", b: 1 });
    letra({ salto: R.lectura, vertical: R.nivel, c2: R.ejeY }[p().id] || R.ejeS, O.x - 58, O.y - 18, { c: "tenue" }); letra(p().id === "c2" ? R.ejeX : R.ejeT, O.x + O.w + 10, yt, { c: "tenue" });
  }
  /* La gráfica en pedazos: el instante donde cambia la fórmula siempre se dibuja exacto, y un salto son dos pedazos. */
  function pedazos(q, a, b, s0 = 0, s1 = 10) {
    const r = [], tramo = (fn, x, y) => { if (y <= x) return; const l = []; for (let k = 0; k <= 160; k++) l.push(fn(x + ((y - x) * k) / 160)); r.push(l); };
    if (q.inv) { const lo = Math.max(q.f(a), s0), hi = Math.min(q.f(b), s1); tramo((s) => [q.inv(s), s], lo, hi); return r; }
    const m = q.rompe; if (m === undefined || m <= a || m >= b) { tramo((t) => [t, q.f(t)], a, b); return r; }
    tramo((t) => [t, t === m && q.hueco !== undefined ? q.hueco : q.f(t)], a, m); tramo((t) => [t, q.f(t)], m, b); if (q.hueco === undefined) return [[...r[0], ...r[1]]]; return r;
  }
  function curva(o = {}) { const q = o.q || c(), a = Math.max(o.a ?? 0, vista.t0), b = Math.min(o.b ?? q.fin, vista.t0 + vista.an); dentro(() => { for (const l of pedazos(q, a, b, vista.s0, vista.s0 + vista.al)) K.linea(g, l.map(([t, s]) => [X(t), Y(s)]), o.ancho || 2.75, K.tono("tinta")); }); }
  const pt = (t, s, col = "tinta", r = 5) => K.punto(g, X(t), Y(s), r, K.tono(col)), hueco = (t, s) => { pt(t, s, "tinta", 6); pt(t, s, "fondo", 3.75); };
  const alRiel = (t, s) => K.linea(g, [[O.x + 6, Y(s)], [X(t), Y(s)]], 1.5, K.tono("tenue"), PUNTEADA), alTiempo = (t, s) => K.linea(g, [[X(t), Y(s)], [X(t), O.y + O.h]], 1.5, K.tono("tenue", .8), PUNTEADA);
  function carro(s) { const y = Y(s), x = O.x - 9; g.fillStyle = K.tono("tinta"); g.beginPath(); g.roundRect(x - 13, y - 9, 26, 18, 4); g.fill(); K.linea(g, [[x - 9, y], [x + 9, y]], 2, K.tono("fondo")); }
  const recta = ([t, s], m, o = {}) => dentro(() => { const a = o.a ?? vista.t0, b = o.b ?? vista.t0 + vista.an; K.linea(g, [[X(a), Y(s + m * (a - t))], [X(b), Y(s + m * (b - t))]], o.ancho || 2, K.tono(o.c || "guinda"), o.guion); });
  /* Lado horizontal: lo que dura. Lado vertical: lo que sube o baja. */
  function triangulo(t1, t2, s1, s2, o = {}) {
    const x = X(t2), sube = s2 > s1; dentro(() => { K.linea(g, [[X(t1), Y(s1)], [x, Y(s1)]], 2.5, K.tono("tenue")); if (!o.solo) K.linea(g, [[x, Y(s1)], [x, Y(s2)]], 3.5, K.tono("guinda")); });
    if (o.dura) letra(o.dura, (X(t1) + x) / 2, Y(s1) + (sube ? 15 : -14), { al: "center", c: "tenue" });
    const lado = o.lado || llena(sube ? R.sube : R.baja, { d: n(Math.abs(s2 - s1)) });
    g.font = `700 ${tl()}px Aula`; const aLaIzquierda = x + 9 + g.measureText(lado).width > O.cx - 8;
    letra(lado, x + (aLaIzquierda ? -9 : 9), (Y(s1) + Y(s2)) / 2, { al: aLaIzquierda ? "right" : "left", c: "guinda", b: 1, t: tl() });
  }
  function limite(nombreL) { const s = c().limite, y = Y(s), x = O.x + (conRiel() ? -18 : 0); K.linea(g, [[x, y], [O.x + O.w, y]], 3, K.tono("tinta")); V.z > 6 ? letra(llena(nombreL, { v: n(s) }), X(c().centro[0]), y + 16, { al: "center", b: 1 }) : letra(movil() && pide("anillo") ? R.topeCorto : llena(nombreL, { v: n(s) }), O.x + O.w - 4, y - 14, { al: "right", b: 1 }); }
  const medidas = () => { for (let t = 0; t <= c().fin + 1e-6; t++) if (V.z === 1 || (X(t) > O.x && X(t) < O.x + O.w && Y(c().f(t)) < O.y + O.h)) pt(t, c().f(t), "tinta", 5); };
  function cuentas(filas = []) {
    const q = n(M.cuadro(V.z)), todas = [...filas]; if (V.z > 1.05) todas.push([R.aumento, "×" + (V.z < 3 ? n(Math.round(V.z * 10) / 10) : Math.round(V.z)), ""]);
    pon($("cuentas"), `${todas.length ? `<dl>${todas.map(([a, b, k = "g"]) => `<dt>${a}</dt><dd class="${k}">${b}</dd>`).join("")}</dl>` : ""}<div>${R.cuadro}<br>${llena(p().id === "c2" ? R.porM : R.porS, { p: q })}</div>`);
  }
  function mapa() {   // la gráfica completa, con un anillo donde está la lupa
    if (V.z < 1.6) return; const k = movil() ? 5 : Math.min(10, O.u * .3), x = O.cx, y = O.y + O.h - 10 * k, [t, s] = c().centro; K.linea(g, [[x, y], [x, y + 10 * k], [x + 6 * k, y + 10 * k]], 1.25, K.tono("tenue"));
    for (const l of pedazos(c(), 0, c().fin)) K.linea(g, l.map(([a, b]) => [x + a * k, y + (10 - b) * k]), 1.5, K.tono("tinta")); g.lineWidth = 1.75; g.strokeStyle = K.tono("guinda"); g.beginPath(); g.arc(x + t * k, y + (10 - s) * k, Math.max(5, vista.an * k * .6), 0, 7); g.stroke(); letra(R.aqui, x, y - 14, { c: "tenue" });
  }
  /* Punta de flecha en (x, y) que señala hacia (dx, dy). */
  const flecha = (x, y, dx, dy) => { const l = Math.hypot(dx, dy) || 1, a = (5 * dx) / l, b = (5 * dy) / l; K.linea(g, [[x - a - b, y - b + a], [x, y], [x - a + b, y - b - a]], 2.25, K.tono("ambar")); };
  function anillo() {
    const [t, s] = c().centro, w = Math.log(V.z) / Math.log(meta()), x = X(t), y = Y(s), r = K.lerp(26, Math.min((O.x + O.w - x - 10) / .74, O.h * .42), w), a = .74, b = Math.sqrt(1 - a * a); dentro(() => { g.lineWidth = 1.75; g.strokeStyle = K.tono("ambar"); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
    if (!V.tocado) flecha(x + (r + 27) * a, y + (r + 27) * b, a, b);
    K.asa("z", x + r * a, y + r * b, { etiqueta: G.asas.anillo, min: 0, max: 100, valor: w * 100, paso: 10, texto: llena(G.asas.anilloV, { z: Math.round(V.z) }), llama: !V.tocado, inicia: () => { V.agarre = w; V.largo = O.w * .85 || 90; }, mover: (dx, dy) => acercarA(V.agarre + (dx * a + dy * b) / V.largo), poner: (v) => acercarA(v / 100), suelta: soltarZ });
  }
  /* La recta ámbar pasa por el punto y se gira por un extremo; lado dice de qué lado está el asa. */
  function gira(lado) {
    const q = c().centro, R0 = Math.min(O.w * .43, 130), pos = (m) => { const l = Math.hypot(1, m); return [(lado * R0) / l, (-lado * R0 * m) / l]; }, [a, b] = pos(V.m), x = X(q[0]) + a, y = Y(q[1]) + b, poner = (m) => { V.m = M.ajusta(m); V.tocado = true; sucio = true; };
    recta(q, V.m, { c: "ambar", ancho: 4 }); if (!V.tocado) { const l = Math.hypot(a, b), ux = -b / l, uy = a / l; if (V.m > -4) flecha(x - lado * -ux * 27 * lado, y + uy * 27, ux, uy); if (V.m < 4) flecha(x - ux * 27, y - uy * 27, -ux, -uy); }
    K.asa("g", x, y, { etiqueta: G.asas.giro, min: -4, max: 4, valor: V.m, paso: .5, texto: llena(G.asas.giroV, { v: n(V.m) }), llama: !V.tocado, inicia: () => { V.agarre = V.m; }, mover: (dx, dy) => { const [a0, b0] = pos(V.agarre), nx = lado * (a0 + dx), ny = lado * (b0 + dy); poner(nx > 5 ? -ny / nx : -Math.sign(ny) * 4); }, poner, suelta: () => {} });
  }
  const miRecta = () => [R.recta, llena(R.v, { v: n(V.m) }), "a"];
  /* Las pendientes que la persona ya encontró a cada lado. */
  function dosRectas(izq, der) {
    const q = c().centro, an = vista.an, y = (t, m) => q[1] + m * (t - q[0]); for (const [m, l, si] of [[c().izq, -1, izq], [c().der, 1, der]]) if (si) { recta(q, m, { guion: [7, 5], ancho: 2 }); if (c().izq === c().der && l < 0) continue; }
    const alto = (m) => Math.min(an * .36, (vista.al * .4) / Math.max(1, Math.abs(m)));
    if (izq) { const t = Math.max(q[0] - alto(c().izq), q[0] - (q[1] - vista.s0 - vista.al * .05) / Math.max(1, c().izq)), cabe = X(t) - 80 > O.x; letra(llena(R.v, { v: n(c().izq) }), X(t) + (cabe ? -12 : 14), Y(y(t, c().izq)), { al: cabe ? "right" : "left", c: "guinda", b: 1, t: tl() }); } if (der && c().izq !== c().der) { const t = q[0] + alto(c().der); letra(llena(R.v, { v: n(c().der) }), X(t) + 12, Y(y(t, c().der)), { c: "guinda", b: 1, t: tl() }); }
  }
  const tangenteEn = (t, largo = 1.2) => recta([t, c().f(t)], c().d(t), { a: t - largo, b: t + largo });
  /* Dos conos unidos por el cuello, a la misma altura que el eje del nivel. */
  function recipiente(nivel) {
    if (V.z > 1.05) return; const m = movil(), x = O.cx + (m ? 48 : 116), w = m ? 36 : 40, top = m ? 8.6 : 10, ancho = (s) => (Math.abs(s - 5) / 5) * w; g.fillStyle = K.tono("tinta", .3);
    g.beginPath(); for (let s = 0; s <= nivel + .001; s += .25) g.lineTo(x - ancho(s), Y(s)); for (let s = nivel; s >= -.001; s -= .25) g.lineTo(x + ancho(s), Y(s)); g.closePath(); g.fill();
    for (const k of [-1, 1]) K.linea(g, [[x + k * ancho(top), Y(top)], [x, Y(5)], [x + k * w, Y(0)]], 2, K.tono("tinta")); K.linea(g, [[x - w, Y(0)], [x + w, Y(0)]], 2, K.tono("tinta")); K.linea(g, [[X(3), Y(nivel)], [x - 4, Y(nivel)]], 1.5, K.tono("tenue"), PUNTEADA);
  }
  const D = {
    repaso() { const ok = S().hecho || S().ay > 2; plano([6, 8], [4, 5]); curva(); alRiel(4, 8); alRiel(5, 6); recta([4, 8], -2, { a: 3.55, b: 5.6 }); if (ok) triangulo(4, 5, 8, 6, { dura: "1 s", lado: S().hecho ? "" : "8 → 6 cm" }); else letra(R.tangente, X(5) + 12, Y(6) - 4, { c: "guinda", t: tl() }); carro(8); pt(4, 8); pt(5, 6, "guinda"); cuentas(); },
    suave() { plano([8], [2]); curva(); if (S().hecho) { recta([2, 8], 2, { ancho: 3 }); triangulo(2, 2.01, 8, 8.02, { dura: "0.01 s" }); } alRiel(2, 8); carro(8); lupaOGiro(); },
    esquina() { plano([9], [3]); curva(); alRiel(3, 9); carro(9); lupaOGiro(); },
    lados() { plano([9], [3]); curva(); if (S().hecho) dosRectas(true, true); carro(9); lupaOGiro(); },
    dos() { plano([9], [3]); curva(); alRiel(3, 9); carro(9); if (S().hecho) { triangulo(2, 3, 6, 9, { dura: "1 s", lado: " " }); triangulo(3, 4, 9, 6, { dura: "1 s" }); letra(llena(R.sube, { d: 3 }), X(2) - 4, Y(7.9), { al: "right", c: "guinda", b: 1, t: tl() }); } pt(3, 9); cuentas(); },
    salto() { const t = 3 + V.h, s = c().f(t); plano([7], [3]); curva(); alRiel(3, 7); if (V.h) recta([3, 7], M.cociente("salto", 3, V.h)); hueco(3, 4); pt(3, 7); if (pide("h")) { if (!V.tocado) flecha(X(t) + 24, Y(s) - 14, 1, -.6); K.asa("h", X(t), Y(s), { etiqueta: G.asas.h, min: -2, max: -.1, valor: V.h, paso: .1, texto: llena(G.asas.hV, { h: n(V.h) }), llama: !V.tocado, inicia: () => { V.agarre = V.h; }, mover: (dx) => ponerH(V.agarre + dx / px()), poner: ponerH, suelta: soltarH }); } else pt(t, s, "guinda"); cuentas([[R.h, n(V.h) + " s", ""], [R.ds, n(V.h - 3) + " cm", ""], [R.cociente, llena(R.v, { v: n(M.cociente("salto", 3, V.h)) })]]); },
    vertical() { plano([5], [3]); recipiente(5); curva(); alRiel(3, 5); lupaOGiro(); },
    real() { plano([9], [3]); curva(); if (S().hecho) recta([3, 9], 0, { ancho: 3 }); alRiel(3, 9); carro(9); lupaOGiro(); },
    continua() { const ids = ["esquina", "salto", "vertical"], an = (L.w - 8) / 3; ids.forEach((id, k) => { const q = M.curvas[id], m = cajita(4 + k * an, (L.h - Math.min(L.h - 44, an * 1.67 + 30)) / 2.6, an - 6, Math.min(L.h - 44, an * 1.67 + 30), R.casos[k]); m.traza(q); if (q.hueco) { m.punto(3, q.hueco, "tinta", 5); m.punto(3, q.hueco, "fondo", 3); } m.punto(3, q.f(3)); }); letra(R.unidades, 4, (L.h - Math.min(L.h - 44, an * 1.67 + 30)) / 2.6 + Math.min(L.h - 44, an * 1.67 + 30) + 16, { c: "tenue" }); pon($("cuentas"), ""); },
    /* Antes de responder, recta y curva paran en t = 2 s: en la cuadrícula, su extremo daría el 0.2 sin multiplicar. */
    retraso() { const ok = S().hecho; plano([8], [2, 2.1]); recta([2, 8], 2, ok ? {} : { b: 2 }); curva(ok ? {} : { b: 2 }); alRiel(2, 8); if (ok) triangulo(2, 2.1, 8, 8.2, { dura: "0.1 s", lado: "ds = 0.2 cm" }); else { triangulo(2, 2.1, 8, 8, { dura: "0.1 s", solo: 1, lado: " " }); letra("ds = ?", X(2.1) + 9, Y(8) - 16, { c: "guinda", b: 1, t: tl() }); } carro(8); pt(2, 8); if (ok) letra(R.tangente, X(2.2) - 6, Y(8.4) - 10, { al: "right", c: "guinda", t: tl() }); else letra(R.tangente, X(1.9) + 8, Y(7.7), { c: "guinda", t: tl() }); cuentas(); mapa(); },
    tope() { plano(); limite(R.tope); medidas(); carro(0); cuentas(); },
    maximo() { const k = kp() ? 4 : +S().c || 0, lejos = V.z < 3; plano(k > 3 ? [6.25] : [], k > 2 ? [2.5] : []); curva(); limite(R.tope); if (k) { recta([2.5, 6.25], 0, lejos ? { a: 1.5, b: 3.5 } : {}); if (k > 2) alTiempo(2.5, 6.25); carro(6.25); if (k > 3) alRiel(2.5, 6.25); } else carro(0); if (lejos) medidas(); if (k) pt(2.5, 6.25, "guinda"); if (pide("anillo")) anillo(); cuentas(); mapa(); },
    completa() { const ok = S().hecho, k = kp(); plano(ok ? [4.25] : [], k ? [1.5] : []); limite(R.tope); if (ok) { curva(); tangenteEn(1.5); alRiel(1.5, 4.25); } if (k) K.linea(g, [[X(1.5), ok ? Y(4.25) : O.y], [X(1.5), O.y + O.h]], 1.5, K.tono("tenue"), PUNTEADA); medidas(); if (ok) pt(1.5, 4.25, "guinda"); carro(ok ? 4.25 : 2); cuentas(); },
    punta() { const ok = S().hecho; plano(ok ? [9] : [], ok ? [3] : []); curva(); if (ok) { alRiel(3, 9); alTiempo(3, 9); pt(3, 9, "guinda"); } carro(ok ? 9 : 0); cuentas(); },
    c1() { const k = kp(), ok = S().hecho; plano([2], [2]); curva(); if (k > 1) dosRectas(true, true); if (ok) alRiel(2, 2); carro(2); if (pide("giro")) gira(fase().giro); pt(2, 2); cuentas(pide("giro") ? [miRecta()] : []); mapa(); },
    c2() { const k = kp(), [x, y] = c().centro; plano(k ? [y] : [], k ? [x] : []); limite(R.cable); if (k) { curva(); tangenteEn(x); alTiempo(x, y); } medidas(); if (k) pt(x, y, "guinda"); cuentas(); },
    curso() { cuatro(kp()); }, fin() { cuatro(4); }
  };
  function lupaOGiro() { if (pide("anillo")) anillo(); if (pide("giro")) gira(fase().giro); pt(...c().centro); cuentas(pide("giro") ? [miRecta()] : []); mapa(); }
  /* Una gráfica pequeña con sus escalas: 6 s por 10 cm. */
  function cajita(x, y, w, h, titulo, vacia, piso = 0) {
    const k = Math.min((w - 34) / 6, (h - 46) / 10), x0 = x + 26 + (w - 34 - 6 * k) / 2, y0 = y + 24 + 10 * k, A = (t) => x0 + t * k, B0 = (s) => y0 - s * k;
    for (let t = 0; t <= 6; t++) K.linea(g, [[A(t), B0(0)], [A(t), B0(10)]], 1, K.tono("linea")); for (let s = 0; s <= 10; s++) K.linea(g, [[A(0), B0(s)], [A(6), B0(s)]], 1, K.tono("linea")); K.linea(g, [[A(0), B0(10)], [A(0), B0(0)], [A(6), B0(0)]], 1.5, K.tono("tinta"));
    for (const s of [0, 5, 10]) letra(n(s + piso), A(0) - 6, B0(s), { al: "right", c: "tenue" }); for (const t of [0, 3, 6]) letra(n(t), A(t), y0 + 14, { al: "center", c: "tenue" }); letra(titulo, x0 + 3 * k, y + 8, { al: "center", b: !vacia, c: vacia ? "tenue" : "tinta" });
    return { A, B: B0, k, traza: (q) => { for (const l of pedazos(q, 0, q.fin)) K.linea(g, l.map(([t, s]) => [A(t), B0(s)]), 2.5, K.tono("tinta")); }, punto: (t, s, col = "tinta", r = 4) => K.punto(g, A(t), B0(s), r, K.tono(col)), recta: (t1, s1, t2, s2, guion, col = "guinda") => K.linea(g, [[A(t1), B0(s1)], [A(t2), B0(s2)]], 2, K.tono(col), guion) };
  }
  /* El curso en cuatro imágenes; cada una aparece al responder la pregunta de su lección. */
  function cuatro(listas) {
    const w = L.w / 2, h = Math.min((L.h - 22) / 2, w * 1.4), q = M.curvas.carro; pon($("cuentas"), "");
    letra(R.unidades, 4, 2 * h + 11, { c: "tenue" }); R.curso.forEach((t, k) => {
      const si = k < listas, m = cajita((k % 2) * w + 2, Math.floor(k / 2) * h + 4, w - 4, h - 6, si ? t : `${R.leccion} ${k + 1}`, !si, k === 2 ? -5 : 0); if (!si) return; if (k < 2) m.traza(q); if (k === 3) m.traza(M.curvas.esquina);
      if (k === 0) { m.recta(1, 5, 2, 5, null, "tenue"); m.recta(2, 5, 2, 8); m.recta(.2, 2.6, 2.6, 9.8, [5, 4]); m.punto(1, 5); m.punto(2, 8); }
      if (k === 1) { for (const z of [2, 1.6, 1.3]) m.punto(z, q.f(z), "guinda", 3.5); m.recta(0, 1, 2.2, 9.8); m.punto(1, 5); }
      if (k === 2) { m.recta(0, 5, 6, 5, null, "tinta"); m.recta(.5, 10, 5.5, 0); m.recta(1, 5, 1, 9); m.recta(4, 5, 4, 3); m.punto(1, 9, "guinda"); m.punto(4, 3, "guinda"); }
      if (k === 3) { m.recta(2.2, 6.6, 3.3, 9.9, [5, 4]); m.recta(2.7, 9.9, 3.8, 6.6, [5, 4]); m.punto(3, 9); }
    });
  }
  function dibujar() { if (!O.u) return; vista = M.vista(V.z, c().centro); cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); D[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora;
    if (V.u < 1) { V.u = Math.min(1, V.u + dt / 1.2); V.z = Math.exp(K.lerp(Math.log(V.de), Math.log(V.a), K.suave(V.u))); if (V.u >= 1) V.z = V.a; sucio = true; }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }

  /* ── Resumen ── */
  function mini(k) {
    const x = (t) => 8 + t * 9, y = (s) => 84 - s * 8, l = (a, b, d, e, m = "guinda", w = 1.75, extra = "") => `<path d="M${x(a)} ${y(b)}L${x(d)} ${y(e)}" stroke="var(--${m})" stroke-width="${w}" ${extra}/>`, o = (t, s, m = "tinta") => `<circle cx="${x(t)}" cy="${y(s)}" r="2.8" fill="var(--${m})"/>`;
    const t = (id) => pedazos(M.curvas[id], 0, M.curvas[id].fin).map((q) => `<path d="M${q.map(([a, b]) => `${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join("L")}" stroke="var(--tinta)" stroke-width="1.75"/>`).join("");
    const m = { recta: () => t("carro") + l(0, 4, 3, 10) + o(2, 8), esquina: () => t("esquina") + l(2, 6, 3.3, 9.9) + l(2.7, 9.9, 4, 6) + o(3, 9), salto: () => t("salto") + `<circle cx="${x(3)}" cy="${y(4)}" r="2.6" fill="var(--fondo)" stroke="var(--tinta)" stroke-width="1.5"/>` + o(3, 7), vertical: () => t("vertical") + l(3, 2.5, 3, 7.5) + o(3, 5), continua: () => t("esquina") + o(3, 9), estimar: () => t("carro") + l(1, 5, 2, 5, "tenue") + l(2, 5, 2, 9, "guinda", 2.5) + l(0, 1, 2.2, 9.8) + o(1, 5), maximo: () => t("tope") + l(1.3, 6.25, 3.7, 6.25) + o(2.5, 6.25, "guinda") }[k]();
    return `<svg viewBox="0 0 64 88" fill="none" aria-hidden="true"><path d="M8 4V84H62" stroke="var(--tenue)"/>${m}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, fases, kp, llave, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
