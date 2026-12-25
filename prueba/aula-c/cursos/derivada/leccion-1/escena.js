/* La lección: una figura que no se va nunca y un panel que explica, pide una cosa y responde con números.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, T = G.tabla, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(Math.round(v * 100) / 100);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-derivada-l1", ZMAX = 100;
  const llena = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && k in o ? o[k] : m)), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), par = (a) => a.map((x) => `<p>${x}</p>`).join("");
  let guardado = null; try { guardado = localStorage.getItem(CLAVE); } catch { /* sin memoria: se empieza de cero */ }
  let { i, st } = M.restaurar(guardado, P.length); const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ i, st })); } catch { /* idem */ } };
  const p = () => P[i], S = (id = p().id) => (st[id] ||= {}), hecho = (id) => !!st[id]?.hecho, val = (k) => S().val?.[k] ?? "";
  const V = { t: 1, max: 0, h: 1, z: 1, de: 1, a: 1, u: 1, play: false, agarre: 0 };
  const curva = () => ({ leer: "repaso", media: "repaso", c1: variante("c1"), c2: variante("c2") })[p().id] || "carro", variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id + "a");
  const f = (t) => M.curvas[curva()].f(t);

  /* ── Pasos ── */
  function camara(z, ya) { V.de = V.z; V.a = z; V.u = 0; if (ya || quieto) { V.z = z; V.u = 1; } sucio = true; }
  function entrar(ya) {
    const id = p().id, s = S(); V.play = false; V.max = 6; V.h = 1; V.t = 1; let z = 1;
    if (id === "leer") { V.t = s.hecho ? 3 : 1; } if (id === "mover") { V.t = V.max = s.hecho ? 3 : 0; } if (id === "formula") V.t = s.hecho ? 2 : 1;
    if (id === "fila05") { V.h = s.llego ? .5 : 1; z = s.llego ? 2.6 : 1; } if (id === "fila01") { V.h = s.llego ? .1 : .5; z = s.llego ? 10 : 2.6; }
    if (id === "predice") { V.h = s.hecho ? .01 : .1; z = s.hecho ? 100 : 10; } if (id === "izquierda") { V.h = s.hecho ? -.1 : .1; z = 8; }
    if (id === "acercar") { V.h = .01; z = s.llego ? ZMAX : 1; } if (id === "porque") V.h = 0;
    camara(z, ya);
  }
  function ir(k) { if (k < 0 || k >= P.length) return; i = k; entrar(); guardar(); pintar(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  function lograr() { const s = S(); s.hecho = true; guardar(); }

  /* ── Panel ── */
  const dato = () => { const q = p(), v = q.variantes?.[variante(q.id)]; return v || {}; };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  function renglon(h) {
    const s = S(), aqui = p().h === h && p().tarea2 && !s.hecho;
    if (aqui) return `<tr>${td(n(h))}${td(n(M.s(1 + h)))}${["d", "q"].map((k) => td(`<input id="in-${k}" data-v="${k}" inputmode="decimal" autocomplete="off" aria-label="${llena(k === "d" ? T.paraD : T.paraQ, { h: n(h) })}" value="${esc(val(k))}">`)).join("")}</tr>`;
    const k = p().id === "metodo" ? s.k || 0 : 9; return `<tr>${td(n(h))}${td(k > 1 ? n(M.s(1 + h)) : "")}${td(k > 2 ? n(M.sube(h)) : "")}${td(k > 3 ? n(M.cociente(h)) : "", "q")}</tr>`;
  }
  function tabla() {
    const id = p().id, s = S(); let filas = { metodo: [1], fila05: [1], fila01: [1, .5], predice: [1, .5, .1, .01], izquierda: s.hecho ? [.1, .01, -.01, -.1] : [.1, .01] }[id];
    if (id === "c1") return `<table aria-label="${T.cnombre}"><thead><tr><th scope="col">${T.ct}</th><th scope="col">${T.cs}</th></tr></thead><tbody>${[...M.datos(variante("c1")), { t: 1, s: dato().s1 }].sort((a, b) => a.t - b.t).map((q) => `<tr>${td(n(q.t))}${td(n(q.s))}</tr>`).join("")}</tbody></table>`;
    if (id === "derivada") { const hs = [-.1, -.01, 0, .01, .1]; return `<table class="lados" aria-label="${T.lados}"><tbody><tr><th scope="row">${T.h}</th>${hs.map((h) => (h ? td(n(h)) : `<td class="nota">${T.acercan}</td>`)).join("")}</tr><tr><th scope="row">${T.q}</th>${hs.map((h) => (h ? td(n(M.cociente(h))) : td(S().hecho ? "4" : "?", "q"))).join("")}</tr></tbody></table>`; }
    if (id === "predice") return `<table class="cambios" aria-label="${T.nombre}"><thead><tr><th scope="col">${T.h}</th><th scope="col">${T.q}</th><th scope="col">${T.cambia}</th></tr></thead><tbody>${M.FILAS.map((h, k) => { const ult = h === .01 && !s.hecho; return `<tr>${td(n(h))}${td(ult ? "?" : n(M.cociente(h)), "q")}${td(k ? llena(p().cambio[ult ? "falta" : "bajo"], { a: n(M.FILAS[k - 1] - h) }) : "", "peq")}</tr>`; }).join("")}</tbody></table>`;
    if (!filas) return ""; if (p().h > 0 && s.llego) filas = [...filas, p().h];
    return `<table aria-label="${T.nombre}"><thead><tr>${["h", "s", "d", "q"].map((k) => `<th scope="col">${T[k]}</th>`).join("")}</tr></thead><tbody>${filas.map(renglon).join("")}</tbody></table>`;
  }
  const campo = () => `<div class="campo"><label for="in-r">${p().campo}</label><input id="in-r" data-v="r" inputmode="decimal" autocomplete="off" value="${esc(val("r"))}" ${S().hecho ? "readonly" : ""}><span>${p().unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div>`;
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = s.llego && q.id !== "izquierda" && !s.hecho ? "" : `<div class="texto${s.k ? " leido" : ""}">${par((q.texto || []).map((x) => llena(x, d)))}</div>`;
    if (q.id === "metodo") { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (s.k >= 4) h += tabla(); return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par([faltan.length ? llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") }) : q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../leccion-2/index.html">${q.siguiente}</a><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    const pideFila = q.h && q.tarea2, tarea = q.tarea2 ? (s.llego ? q.tarea2 : q.tarea) : q.tarea;
    if (["predice", "derivada"].includes(q.id)) h += tabla(); if (q.id === "c1") h += tabla();
    if (tarea && !(q.id === "predice" && s.hecho) && !(q.h && s.hecho)) h += `<p class="tarea">${llena(tarea, d)}</p>`;
    if (q.id === "mover" && !s.hecho) h += `<div class="campo"><button class="principal" data-hacer="mover">${quieto ? q.botonQuieto : q.boton}</button></div><p class="nota">${q.nota}</p>`;
    if (q.opciones) h += `<ul class="opciones${q.corto ? " corto" : ""}">${orden().map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${o.t}</button></li>`).join("")}</ul>`;
    if (pideFila) h += s.llego && !s.hecho ? `<form>${tabla()}<button class="principal">${B.revisar}</button></form>` : tabla(); else if (q.id === "izquierda") h += tabla();
    if (q.campo && (!q.tarea2 || s.llego)) h += `<form>${campo()}</form>`; return h;
  }
  function orden() { const q = p(), s = S(); if (q.fijo) return q.opciones; if (!Array.isArray(s.orden) || s.orden.length !== q.opciones.length || !s.orden.every((o) => q.opciones.some((x) => x.id === o))) { s.orden = q.opciones.map((o) => o.id); for (let k = s.orden.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [s.orden[k], s.orden[j]] = [s.orden[j], s.orden[k]]; } } return s.orden.map((o) => q.opciones.find((x) => x.id === o)); }
  function aviso() {
    const q = p(), s = S(), d = dato(); let h = "", rep = s.hecho && q.id !== "fin" ? `<div class="acciones"><button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : ""; }
    if (s.hecho && q.id !== "fin") return (q.id === "predice" ? `<p>${llena(q.r[s.err], { v: esc(s.v) })}</p><p>${q.cuentaFin}</p>` : `<p>${d.bien || q.bien}</p>`) + rep;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    if (s.err) h = `<p>${llena((s.en ? G.fila[s.en] : q.mal || q.r)[s.err], { v: esc(s.v) })}</p>`; else if (s.va) h = `<p>${llena(q.va, s.va)}</p>`;
    if (s.err && s.err !== "ilegible" && q.apoyo) h += `<div class="apoyo"><b>${q.apoyo.titulo}</b>${par([...q.apoyo.lineas, q.apoyo.cierre])}</div>`;
    if (q.variantes && s.n > 1) h += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return h;
  }
  function ayudas() {
    const q = p(), s = S(), a = s.ay || 0; if (!q.ayudas || s.hecho || s.sol || (q.tarea2 && !s.llego)) return "";
    return (a ? `<ol>${q.ayudas.slice(0, a).map((x) => `<li>${llena(x, dato())}</li>`).join("")}</ol>` : "") + (a < 3 ? `<button class="liga" data-hacer="ayuda">${a ? llena(B.otraAyuda, { n: a + 1 }) : B.ayuda}</button>` : "");
  }
  /* Un dato y su unidad, o un punto (t, s), no se parten entre dos renglones. */
  const junta = (h) => h.replace(/([a-z′)]) = (−?[\d.]+)/g, "$1\u00a0=\u00a0$2").replace(/(\d) (cm\/s|cm|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/\((\d+), (\d+)\)/g, "($1,\u00a0$2)");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("atras").disabled = i === 0; $("seguir").disabled = i === P.length - 1; const listo = s.hecho; $("seguir").textContent = listo ? B.seguir : B.saltar; $("seguir").classList.toggle("principal", !!listo);
    $("indice").innerHTML = `<span>${llena(B.paso, { n: i + 1, m: P.length })}<span class="ancho"> · </span></span><span>${G.partes[q.parte]}</span>`; $("figura").setAttribute("aria-label", G.figura.base + G.figura[{ repaso: "repaso", carro: "carro" }[curva()] || "otra"]); sucio = true;
  }
  const alaVista = () => { const a = $("aviso"), q = $("panel"); if (a.firstChild) { const r = a.getBoundingClientRect(), c = q.getBoundingClientRect(); if (r.bottom > c.bottom) q.scrollBy({ top: Math.min(r.bottom - c.bottom + 12, r.top - c.top - 8), behavior: quieto ? "auto" : "smooth" }); } };
  const actualiza = () => { guardar(); pintar(); alaVista(); };

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("input", (e) => { const k = e.target.dataset.v; if (k) { (S().val ||= {})[k] = e.target.value; guardar(); } });
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.h) { const x = String(q.h).replace("0.", "0"); for (const k of ["d", "q"]) { const v = M.leer(val(k)), c = M.juzgar((k === "d" ? "sube" : "cada") + x, v); if (c !== "bien") { Object.assign(s, { en: k, err: c, v: v === null ? "" : n(v), n: (s.n || 0) + (c !== "ilegible") }); actualiza(); $("in-" + k).focus({ preventScroll: true }); return; } } s.err = null; lograr(); return actualiza(); }
    const v = M.leer(val("r")); s.v = v === null ? "" : n(v);
    if (q.id === "predice") { s.err = M.juzgarEstimacion(v); if (s.err !== "ilegible") { lograr(); V.h = .01; camara(100); } return actualiza(); }
    const c = M.juzgar(q.variantes ? variante(q.id) : q.id === "acercar" ? "cuadros" : q.id, v); if (c === "bien") { s.err = null; s.sol = false; lograr(); if (q.id === "formula") V.t = 2; } else { s.err = c; if (c !== "ilegible") s.n = (s.n || 0) + 1; } actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (o) { s.op = o; if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") { s.ay = (s.ay || 0) + 1; guardar(); pintar(); const a = $("ayudas"); (a.querySelector("button") || $("in-r") || $("in-d"))?.focus({ preventScroll: true }); a.scrollIntoView({ block: "nearest" }); }
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= 4) lograr(); actualiza(); (document.querySelector("[data-hacer=cuenta]") || $("seguir")).focus({ preventScroll: true }); if (!s.hecho) document.querySelector("[data-hacer=cuenta]").scrollIntoView({ block: "nearest" }); }
    if (h === "mover") mover(); if (h === "resumen") abrir("resumen");
    if (h === "repetir") { const v = s.variante; st[q.id] = v ? { variante: v } : {}; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: variante(q.id) === q.id + "a" ? q.id + "b" : q.id + "a" }; actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });
  function mover() { if (V.t >= 3) { V.t = 0; V.max = S().hecho ? V.max : 0; } if (quieto) { tiempo(V.t + .5); soltarTiempo(); } else V.play = true; sucio = true; }
  function tiempo(t) { const fin = { leer: 4, mover: S().hecho ? 6 : 3 }[p().id] || 6; V.t = M.limpio(K.lim(t, 0, fin)); V.max = Math.max(V.max, V.t); sucio = true; }
  function soltarTiempo() { const q = p(), s = S(); if (q.id === "leer") { if (Math.abs(V.t - 3) < .101) { V.t = 3; s.va = null; if (!s.hecho) { lograr(); actualiza(); } } else if (!s.hecho) { s.va = { t: n2(V.t), s: n2(f(V.t)) }; actualiza(); } } if (q.id === "mover" && !s.hecho) { if (V.t >= 2.95) { V.t = V.max = 3; s.va = null; lograr(); } else s.va = { t: n(V.t) }; actualiza(); } }
  /* El otro extremo del intervalo. Al llegar a la meta, la figura se acerca para que el triángulo siga viéndose. */
  function topesH() { const id = p().id, s = S(); return id === "fila05" ? (s.llego ? [.1, .55] : [.1, 1.2]) : id === "fila01" ? (s.llego ? [.02, .13] : [.05, .55]) : [-.1, .13]; }
  const cercaH = (px) => Math.min(px / pxT(), { fila05: .1, fila01: .05 }[p().id] || .025);
  function moverH(h, meta) { const e = cercaH(6); if (Math.abs(h - meta) < e) h = meta; else if (Math.abs(h) < e * .7 && p().id === "izquierda") h = 0; const [a, b] = topesH(); V.h = M.limpio(K.lim(Math.round(h * 200) / 200, a, b)); sucio = true; }
  function soltarH(tecla) { const q = p(), s = S(); if (s.hecho) return; if (Math.abs(V.h - q.h) < cercaH(12) + 1e-6) { V.h = q.h; s.va = null; s.llego = true; if (q.id === "izquierda") lograr(); else camara(q.h === .5 ? 2.6 : 10); } else s.va = { h: n(V.h) }; actualiza(); if (tecla && s.llego) ($("in-d") || $("seguir")).focus({ preventScroll: true }); }
  function acercarA(w) { const z = Math.exp(K.lim(w, 0, 1) * Math.log(ZMAX)); V.z = V.a = z > 96 ? ZMAX : z; V.u = 1; sucio = true; }
  function soltarZ(tecla) { const s = S(); if (V.z >= ZMAX) { if (!s.llego) { s.llego = true; s.va = null; actualiza(); if (tecla) $("in-r").focus({ preventScroll: true }); } } else if (!s.llego) { s.va = { z: Math.max(1, Math.round(V.z)) }; actualiza(); } }

  /* ── Figura ── */
  let O = {}, cajas = [], sucio = true, previo = 0; const movil = () => L.w < 520;
  function medir() { L.ajustar(); const m = movil(), izq = 72, cu = m ? 100 : 160, arr = 30, aba = m ? 36 : 48, hueco = m ? 36 : 48, u = Math.max(12, Math.min((L.h - arr - aba) / 10, (L.w - izq - hueco - cu) / 6)), sobra = L.w - izq - hueco - cu - 6 * u; O = { x: izq + Math.max(0, m ? sobra / 2 : sobra / 2), y: arr, u, w: 6 * u, h: 10 * u, cu }; O.cx = O.x + O.w + hueco; $("cuentas").style.cssText = `transform:translate(${O.cx}px,${O.y - 6}px);width:${cu}px`; sucio = true; dibujar(); }
  let vista = M.vista(1); const X = (t) => O.x + ((t - vista.t0) / vista.an) * O.w, Y = (s) => O.y + O.h - ((s - vista.s0) / vista.al) * O.h, pxT = () => O.w / vista.an;
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = `${o.b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`; g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .55, w: a, h: t * 1.1 }); g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = K.tono(o.c || "tinta"); g.fillText(s, x, y);
  }
  const tl = () => (movil() ? 14 : 16), dentro = (fn) => { g.save(); g.beginPath(); g.rect(O.x, O.y, O.w, O.h); g.clip(); fn(); g.restore(); };
  function plano(marcasS, marcasT) {
    const c = M.cuadro(V.z), a = Math.ceil(vista.t0 / c - 1e-6), b = Math.floor((vista.t0 + vista.an) / c + 1e-6), d = Math.ceil(vista.s0 / c - 1e-6), e = Math.floor((vista.s0 + vista.al) / c + 1e-6);
    for (let k = a; k <= b; k++) K.linea(g, [[X(k * c), O.y], [X(k * c), O.y + O.h]], 1, K.tono("linea")); for (let k = d; k <= e; k++) K.linea(g, [[O.x, Y(k * c)], [O.x + O.w, Y(k * c)]], 1, K.tono("linea"));
    /* El riel está pegado al eje s: su regla es el eje. */
    K.linea(g, [[O.x - 18, O.y - 4], [O.x - 18, O.y + O.h]], 1.25, K.tono("tenue")); K.linea(g, [[O.x, O.y - 4], [O.x, O.y + O.h]], 1.75, K.tono("tinta")); K.linea(g, [[O.x - 18, O.y + O.h], [O.x + O.w, O.y + O.h]], 1.75, K.tono("tinta"));
    const paso = (px, min) => [1, 2, 5, 10].find((q) => px * q >= min) || 20, uno = Math.round(1 / c), pt = paso(c * pxT(), 12 + 8 * String(n(c + 1)).length), ps = paso(c * pxT(), 19), yt = O.y + O.h + 21;
    for (let k = d; k <= e; k++) { const y = Y(k * c); K.linea(g, [[O.x - 23, y], [O.x - 13, y]], 1.25, K.tono("tenue")); if ((k - 5 * uno) % ps === 0 && !marcasS.some((q) => Math.abs(Y(q) - y) < 17)) letra(n(k * c), O.x - 28, y, { al: "right", c: "tenue" }); }
    for (const s of marcasS) letra(n(s), O.x - 28, Y(s), { al: "right", b: 1 });
    for (let k = a; k <= b; k++) { const x = X(k * c); K.linea(g, [[x, O.y + O.h], [x, O.y + O.h + 5]], 1.25, K.tono("tenue")); if ((k - uno) % pt === 0 && !marcasT.some((q) => Math.abs(X(q) - x) < 12 + 4 * (n(q).length + n(k * c).length))) letra(n(k * c), x, yt, { al: "center", c: "tenue" }); }
    let ux = -1e9; for (const t of marcasT) { const x = X(t); if (Math.abs(x - ux) > 4 + 4 * (1 + n(t).length)) { letra(n(t), x, yt, { al: "center", b: 1 }); ux = x; } }
    letra(R.ejeS, O.x - 58, O.y - 18, { c: "tenue" }); letra(R.ejeT, O.x + O.w + 10, yt, { c: "tenue" });
  }
  const trazo = (a, b, fn = f, col = "tinta", ancho = 2.75, guion) => { a = Math.max(a, vista.t0); b = Math.min(b, vista.t0 + vista.an); if (b <= a) return; const q = []; for (let j = 0; j <= 160; j++) { const t = a + ((b - a) * j) / 160; q.push([X(t), Y(fn(t))]); } dentro(() => K.linea(g, q, ancho, K.tono(col), guion)); };
  const pt = (t, s, c = "tinta", r = 5) => K.punto(g, X(t), Y(s), r, K.tono(c));
  function carro(s, fantasma) { const y = Y(s), x = O.x - 9; g.fillStyle = K.tono("tinta", fantasma ? .35 : 1); g.beginPath(); g.roundRect(x - 13, y - 9, 26, 18, 4); g.fill(); K.linea(g, [[x - 9, y], [x + 9, y]], 2, K.tono("fondo")); }
  const guia = (t, s) => { K.linea(g, [[O.x + 6, Y(s)], [X(t), Y(s)]], 1.5, K.tono("tenue"), [3, 4]); K.linea(g, [[X(t), Y(s)], [X(t), O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); };
  /* El rótulo de altura va del lado de adentro de la curva, donde no la tapa. */
  function rotuloS(t, s) { const der = curva() !== "carro" || t <= 3, abajo = Y(s) + 18 < O.y + O.h - 8; letra(`s = ${n2(s)} cm`, X(t) + (der ? 12 : -12), Y(s) + (abajo ? 16 : -16), { al: der ? "left" : "right", b: 1, t: tl() }); }
  function recta(t, s, m, nombre, a = -99, b = 99) { trazo(a, b, (q) => s + m * (q - t), "guinda", 2); if (nombre && V.z > 2 && V.h > 0) { const y = vista.s0 + vista.al * .07; letra(nombre, X(t + (y - s) / m) + 14, Y(y), { c: "guinda", t: tl() }); } else if (nombre && V.z <= 2) letra(nombre, X(t + (9.6 - s) / m) + 10, Y(9.6), { c: "guinda", t: tl() }); else if (nombre) { const y = vista.s0 + vista.al * .95, x = t + (y - s) / m; letra(nombre, X(x) - 10, Y(y), { al: "right", c: "guinda", t: tl() }); } }
  function triangulo(t1, t2, a, b, o = {}) {
    const [p1, p2] = t1 < t2 ? [t1, t2] : [t2, t1], [s1, s2] = t1 < t2 ? [a, b] : [b, a], x = X(p2), ym = (Y(s1) + Y(s2)) / 2;
    dentro(() => { K.linea(g, [[X(p1), Y(s1)], [x, Y(s1)]], 2.5, K.tono("tenue")); if (!o.solo) K.linea(g, [[x, Y(s1)], [x, Y(s2)]], 3.5, K.tono("guinda")); });
    if (o.dura !== false && x - X(p1) > 8) letra(llena(R.dura, { h: n(p2 - p1) }), X(p1) + (t2 < t1 ? 18 : 6), Y(s1) + 15, { c: "tenue", t: tl() }); if (!o.solo && o.sube !== false && Y(s1) - Y(s2) > 8) letra(o.sube || llena(movil() && n(s2 - s1).length > 3 ? R.soloLado : R.lado, { d: n(s2 - s1) }), x + 9, ym, { c: "guinda", b: 1, t: tl() });
  }
  function asaT() { const fin = { leer: 4, mover: S().hecho ? 6 : 3 }[p().id] || 6; K.asa("t", X(V.t), O.y + O.h, { etiqueta: G.asas.tiempo, min: 0, max: fin, valor: V.t, paso: p().id === "mover" ? .25 : .5, texto: llena(G.asas.tiempoV, { t: n2(V.t), s: n2(f(V.t)) }), llama: !S().hecho && !V.play, inicia: () => { V.play = false; V.agarre = V.t; }, mover: (dx) => tiempo(Math.round((V.agarre + dx / pxT()) * 20) / 20), poner: tiempo, suelta: soltarTiempo }); }
  function asaH() { const [a, b] = topesH(), meta = p().h; K.asa("h", X(1 + V.h), Y(f(1 + V.h)), { etiqueta: G.asas.h, min: a, max: b, valor: V.h, paso: p().id === "fila05" ? .1 : p().id === "fila01" ? (S().llego ? .01 : .05) : .05, texto: llena(G.asas.hV, { h: n(V.h) }), llama: !S().hecho, inicia: () => { V.agarre = V.h; }, mover: (dx) => moverH(V.agarre + dx / pxT(), meta), poner: (v) => { V.h = M.limpio(v); sucio = true; }, suelta: soltarH }); }
  function cuentas(o) {
    const filas = []; const fila = (a, b, c = "") => filas.push(`<dt>${a}</dt><dd class="${c}">${b}</dd>`);
    if (o.t !== undefined) { fila(R.tiempo, n2(o.t) + " s"); fila(R.altura, n2(o.s) + " cm"); }
    if (o.h !== undefined) { fila(o.simbolo ? "Δs" : R.sube, (o.oculta ? "?" : n(o.d)) + " cm"); fila(o.simbolo ? "h" : R.en, n(o.h) + " s"); fila(R.cada, o.oculta || o.falta ? "? cm/s" : o.h === 0 ? R.nada : n(o.q ?? o.d / o.h) + " cm/s", o.h === 0 ? "n" : "g"); }
    if (o.der) fila(p().id === "simbolo" ? "s′(1)" : R.enUno, o.der + " cm/s", "g");
    if (o.z) fila(G.asas.anillo, llena(R.aumento, { z: V.z < 3 ? n(Math.round(V.z * 10) / 10) : Math.round(V.z) }));
    const c = n(M.cuadro(V.z)); pon($("cuentas"), `${filas.length ? `<dl class="${o.simbolo ? "sim" : ""}">${filas.join("")}</dl>` : ""}<div>${R.cuadro}<br>${llena(R.porS, { p: c })}</div>`);
  }
  function mapa() {   // la curva completa, con un anillo donde está la figura grande
    if (V.z < 1.6) return; const k = movil() ? 5 : Math.min(10, O.u * .3), x = O.cx, y = O.y + O.h - 10 * k, q = []; for (let t = 0; t <= 6; t += .1) q.push([x + t * k, y + (10 - f(t)) * k]); K.linea(g, [[x, y], [x, y + 10 * k], [x + 6 * k, y + 10 * k]], 1.25, K.tono("tenue")); K.linea(g, q, 1.5, K.tono("tinta")); const r = Math.max(5, vista.an * k * .6); g.lineWidth = 1.75; g.strokeStyle = K.tono("guinda"); g.beginPath(); g.arc(x + k, y + 5 * k, r, 0, 7); g.stroke(); letra(R.aqui, x, y - 11, { c: "tenue" });
  }
  function intervalo(o = {}) { const t2 = 1 + V.h, s2 = f(t2), q = V.h ? M.cociente(V.h) : null; carro(5, true); carro(s2); if (q !== null && o.secante !== false) recta(1, 5, q, R.secante); K.linea(g, [[O.x + 6, Y(5)], [X(1), Y(5)]], 1.5, K.tono("tenue"), [3, 4]); if (V.h) K.linea(g, [[O.x + 6, Y(s2)], [X(t2), Y(s2)]], 1.5, K.tono("tenue"), [3, 4]); if (V.h) triangulo(1, t2, 5, s2, o); pt(1, 5); pt(t2, s2); }
  const E = {
    leer() { plano([], []); trazo(0, 4.5); const s = f(V.t); guia(V.t, s); carro(s); pt(V.t, s); rotuloS(V.t, s); asaT(); cuentas({ t: V.t, s }); },
    media() { plano([3, 7], [1, 3]); trazo(0, 4.5); carro(3, true); carro(7); for (const [t, s] of [[1, 3], [3, 7]]) K.linea(g, [[O.x + 6, Y(s)], [X(t), Y(s)]], 1.5, K.tono("tenue"), [3, 4]); triangulo(1, 3, 3, 7); pt(1, 3); pt(3, 7); cuentas({ h: 2, d: 4, falta: !S().hecho }); },
    mover() { plano([], []); trazo(0, V.max); marcas(V.max); const s = f(V.t); guia(V.t, s); carro(s); pt(V.t, s); rotuloS(V.t, s); asaT(); cuentas({ t: V.t, s }); },
    formula() { plano([], []); trazo(0, 6); const s = f(V.t); guia(V.t, s); carro(s); pt(V.t, s); rotuloS(V.t, s); if (S().hecho) asaT(); cuentas({ t: V.t, s }); },
    tension() { const ve = !!S().op; plano([], []); trazo(0, 6); marcas(3); if (!ve) { trazo(0, 3, (t) => 3 * t, "guinda", 2, [7, 5]); letra(R.promedio, X(1.95) + 12, Y(5.6), { c: "guinda", t: tl() }); } carro(5); if (ve) { triangulo(.5, 1, 2.75, 5, { dura: false, sube: "2.25 cm" }); triangulo(1, 1.5, 5, 6.75, { dura: false, sube: "1.75 cm" }); } else guia(1, 5); pt(1, 5); cuentas({ h: 3, d: 9 }); },
    metodo() { const k = S().k || 0; plano([...(k > 0 ? [5] : []), ...(k > 1 ? [8] : [])], k > 1 ? [1, 2] : [1]); trazo(0, 6); if (k > 3) recta(1, 5, 3, R.secante); carro(5, k > 1); if (k > 1) carro(8); K.linea(g, [[O.x + 6, Y(5)], [X(1), Y(5)]], 1.5, K.tono("tenue"), [3, 4]); if (k > 1) { K.linea(g, [[O.x + 6, Y(8)], [X(2), Y(8)]], 1.5, K.tono("tenue"), [3, 4]); triangulo(1, 2, 5, 8, { solo: k < 3 }); pt(2, 8); } pt(1, 5); if (k === 0) rotuloS(1, 5); cuentas(k > 2 ? { h: 1, d: 3, falta: k < 4 } : { t: k > 1 ? 2 : 1, s: k > 1 ? 8 : 5 }); },
    fila05() { fila(); }, fila01() { fila(); }, izquierda() { fila(); },
    predice() { const s = f(1 + V.h); plano([5, s], [1, 1 + V.h]); trazo(0, 6); intervalo(); cuentas({ h: V.h, d: M.sube(V.h), q: M.cociente(V.h), simbolo: 1 }); mapa(); },
    acercar() { plano([5], [1]); trazo(0, 6); carro(5); const w = Math.log(V.z) / Math.log(ZMAX), lejos = V.z < ZMAX * .98; K.linea(g, [[O.x + 6, Y(5)], [X(1), Y(5)]], 1.5, K.tono("tenue"), [3, 4]); if (!lejos) triangulo(1, 1.01, 5, f(1.01), { dura: false, sube: S().hecho ? "4 cuadros" : "? cuadros" }); pt(1, 5); if (lejos || !S().llego) anillo(w); cuentas({ z: 1 }); mapa(); },
    derivada() { const ok = S().hecho || p().id === "simbolo"; plano([5], [1]); trazo(0, 6); if (ok) recta(1, 5, 4, "", .55, 1.45); carro(5); K.linea(g, [[O.x + 6, Y(5)], [X(1), Y(5)]], 1.5, K.tono("tenue"), [3, 4]); pt(1, 5); rotuloS(1, 5); cuentas({ der: ok ? "4" : "?" }); },
    simbolo() { E.derivada(); },
    tangente() { const ok = S().hecho || p().id === "fin"; plano(ok ? [5, 9] : [5], ok ? [1, 2] : [1]); trazo(0, 6); if (ok) { recta(1, 5, 4, R.tangente); triangulo(1, 2, 5, 9); K.linea(g, [[O.x + 6, Y(9)], [X(2), Y(9)]], 1.5, K.tono("tenue"), [3, 4]); pt(2, 9, "guinda"); } else { recta(1, 5, 4, "", .55, 1.45); K.linea(g, [[X(2), O.y], [X(2), O.y + O.h]], 1.5, K.tono("tenue"), [3, 4]); letra(R.tangente, X(.6) + 10, Y(3.2), { c: "guinda", t: tl() }); } K.linea(g, [[O.x + 6, Y(5)], [X(1), Y(5)]], 1.5, K.tono("tenue"), [3, 4]); carro(5); pt(1, 5); cuentas(ok ? { h: 1, d: 4 } : { der: "4" }); },
    porque() { plano([5], [1]); trazo(0, 6); guia(1, 5); carro(5); pt(1, 5); rotuloS(1, 5); cuentas({ h: 0, d: 0, simbolo: 1 }); },
    c1() { plano([], []); const c = M.curvas[curva()]; trazo(0, c.fin); guia(1, f(1)); carro(f(1)); pt(1, f(1)); rotuloS(1, f(1)); cuentas({ t: 1, s: f(1) }); },
    c2() { const b = curva() === "c2b", [q, w] = b ? [[1, 1], [4, 7]] : [[2, 3], [4, 8]], m = (w[1] - q[1]) / (w[0] - q[0]); plano([q[1], w[1]], [q[0], w[0]]); trazo(0, M.curvas[curva()].fin); recta(q[0], q[1], m, "", Math.max(0, q[0] - q[1] / m), 6); letra(R.tangente, X(w[0]) + 12, Y(w[1]) + 14, { c: "guinda", t: tl() }); for (const [t, s] of [q, w]) guia(t, s); carro(q[1]); pt(...q); pt(...w, "guinda"); if (S().hecho || S().sol || S().ay > 2) triangulo(q[0], w[0], q[1], w[1]); cuentas({}); },
    fin() { E.tangente(); }
  };
  function marcas(hasta) { for (let k = 0; k <= 6 && k / 2 <= hasta + 1e-6; k++) { const s = f(k / 2); K.linea(g, [[O.x - 18, Y(s)], [O.x, Y(s)]], 3, K.tono("guinda")); K.punto(g, X(k / 2), Y(s), 4, K.tono("guinda")); } }
  function fila() { const q = p(), s = S(), pide = q.tarea2 && s.llego && !s.hecho; plano([5, f(1 + V.h)], [1, 1 + V.h]); trazo(0, 6); intervalo({ sube: pide ? "sube ? cm" : undefined }); if (!pide) asaH(); cuentas({ h: V.h, d: M.sube(V.h), q: V.h ? M.cociente(V.h) : null, oculta: pide, simbolo: 1 }); mapa(); }
  function anillo(w) {
    const x = X(1), y = Y(5), r0 = 26, r1 = Math.min((O.x + O.w - x - 10) / .74, O.h * .42), r = K.lerp(r0, r1, w), a = .74, b = Math.sqrt(1 - a * a); dentro(() => { g.lineWidth = 1.75; g.strokeStyle = K.tono("ambar"); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }); if (S().hecho || V.u < 1) return;
    K.asa("z", x + r * a, y + r * b, { etiqueta: G.asas.anillo, min: 0, max: 100, valor: w * 100, paso: 10, texto: llena(G.asas.anilloV, { z: Math.round(V.z) }), llama: !S().llego, inicia: () => { V.agarre = w; V.largo = (O.w * .85) || 90; }, mover: (dx, dy) => acercarA(V.agarre + (dx * a + dy * b) / V.largo), poner: (v) => acercarA(v / 100), suelta: soltarZ });
  }
  function dibujar() { if (!O.u) return; vista = M.vista(V.z); cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora;
    if (V.u < 1) { V.u = Math.min(1, V.u + dt / 1.2); V.z = Math.exp(K.lerp(Math.log(V.de), Math.log(V.a), K.suave(V.u))); if (V.u >= 1) V.z = V.a; sucio = true; }
    if (V.play) { V.t = Math.min(3, V.t + dt / 2); V.max = Math.max(V.max, V.t); if (V.t >= 3) { V.play = false; soltarTiempo(); } sucio = true; }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }

  /* ── Resumen e índice ── */
  function mini(k) { const x = (t) => 8 + t * 9, y = (s) => 84 - s * 8, l = (a, b, c, d, m, w = 1.75) => `<path d="M${x(a)} ${y(b)}L${x(c)} ${y(d)}" stroke="var(--${m})" stroke-width="${w}"/>`, o = (t, s, m = "tinta") => `<circle cx="${x(t)}" cy="${y(s)}" r="2.8" fill="var(--${m})"/>`; let c = ""; for (let t = 0; t <= 6.01; t += .25) c += `${t ? "L" : "M"}${x(t)} ${y(M.curvas.carro.f(t)).toFixed(1)}`;
    const m = { media: l(1, 5, 2, 5, "tenue") + l(2, 5, 2, 8, "guinda", 2.5) + o(1, 5) + o(2, 8), secante: l(0, 2, 2.6, 9.8, "guinda") + o(1, 5) + o(2, 8), lados: o(.5, 2.75, "guinda") + o(1.5, 6.75, "guinda") + o(1, 5), tangente: l(0, 1, 2.2, 9.8, "guinda") + o(1, 5) + o(2, 9, "guinda"), cero: o(1, 5) }[k]; return `<svg viewBox="0 0 64 88" fill="none" aria-hidden="true"><path d="M8 4V84H62" stroke="var(--tenue)"/><path d="${c}" stroke="var(--tinta)" stroke-width="1.75"/>${m}</svg>`; }
  function abrir(que) {
    const r = G.resumen; $("dtitulo").textContent = que === "resumen" ? r.titulo : B.indice;
    $("dcuerpo").innerHTML = junta(que === "resumen" ? `<p>${r.nota}</p><ul class="res">${r.filas.map((q) => `<li>${mini(q.fig)}<p><b>${q.t}</b>${q.d}</p></li>`).join("")}</ul>` : `<div class="pasos">${G.partes.map((q, k) => `<h3>${q}</h3><ol>${P.map((x, j) => (x.parte === k ? `<li><button data-ir="${j}" ${j === i ? 'aria-current="step"' : ""}><span>${j + 1}. ${x.indice}</span><span>${hecho(x.id) ? B.hecho : ""}</span></button></li>` : "")).join("")}</ol>`).join("")}</div>`);
    $("dialogo").showModal(); $("dialogo").scrollTop = 0;
  }
  $("dcuerpo").onclick = (e) => { const b = e.target.closest("[data-ir]"); if (b) { $("dialogo").close(); ir(+b.dataset.ir); } }; $("dcerrar").onclick = () => $("dialogo").close(); $("dialogo").onclick = (e) => { if (e.target === $("dialogo")) $("dialogo").close(); };
  $("resumen").onclick = () => abrir("resumen"); $("indice").onclick = () => abrir("indice"); $("atras").onclick = () => ir(i - 1); $("seguir").onclick = () => ir(i + 1);

  /* ── Arranque ── */
  let tema = null; try { tema = localStorage.getItem("aula-tema"); } catch { /* idem */ } if (tema !== "claro" && tema !== "oscuro") tema = matchMedia("(prefers-color-scheme:dark)").matches ? "oscuro" : "claro";
  const vestir = () => { document.documentElement.dataset.tema = tema; K.leerColores(); sucio = true; }; $("tema").onclick = () => { tema = tema === "claro" ? "oscuro" : "claro"; try { localStorage.setItem("aula-tema", tema); } catch { /* idem */ } vestir(); };
  $("titulo").innerHTML = `<span class="ancho">${G.titulo}</span><span class="angosto">${G.leccion}</span>`; $("resumen").textContent = B.resumen; $("tema").setAttribute("aria-label", B.tema); $("dcerrar").textContent = B.cerrar; $("atras").textContent = B.atras; $("volver").setAttribute("aria-label", "AULA-C. " + P[P.length - 1].curso);
  vestir(); entrar(true); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
