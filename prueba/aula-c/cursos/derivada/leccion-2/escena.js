/* La lección 2: la misma figura y el mismo panel que la lección 1, con otros pasos.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, T = G.tabla, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(Math.round(v * 100) / 100);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-derivada-l2";
  const llena = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && k in o ? o[k] : m)), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), par = (a) => a.map((x) => `<p>${x}</p>`).join("");
  let guardado = null; try { guardado = localStorage.getItem(CLAVE); } catch { /* sin memoria: se empieza de cero */ }
  let { i, st } = M.restaurar(guardado, P.length); const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ i, st })); } catch { /* idem */ } };
  const p = () => P[i], S = (id = p().id) => (st[id] ||= {}), hecho = (id) => !!st[id]?.hecho, val = (k) => S().val?.[k] ?? "";
  const V = { t: 1, h: 1, z: 1, T: 1, S: 5, de: [1, 1, 5], a: [1, 1, 5], u: 1, hde: 1, ha: 1, hu: 1, agarre: 0 };
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id + "a"), curva = () => (p().id === "e1" ? variante("e1") : "carro");
  const f = (t) => M.curvas[curva()].f(t), pend = (t) => M.curvas[curva()].d(t), dato = () => p().variantes?.[variante(p().id)] || {};

  /* ── Pasos ── */
  function camara(z, ya, t = 1, s = 5) { V.de = [V.z, V.T, V.S]; V.a = [z, t, s]; V.u = 0; if (ya || quieto) { [V.z, V.T, V.S] = V.a; V.u = 1; } sucio = true; }
  function animarH(h) { if (quieto) { V.h = h; V.hu = 1; } else { V.hde = V.h; V.ha = h; V.hu = 0; } sucio = true; }
  const hGuardada = (s) => (M.HS.includes(s.h) ? s.h : 1);
  function entrar(ya) {
    const id = p().id, s = S(), k = +s.k || 0, d = dato(); V.h = 1; V.hu = 1; V.t = 1; let z = 1, t = 1, y = 5;
    if (id === "repaso") { V.h = .01; z = 100; } if (id === "acerca" || id === "juego") { V.h = hGuardada(s); z = M.ajuste(V.h); } if (id === "limite") { V.h = .1; z = 10; }
    if (id === "definicion" && k > 2) V.h = .05; if (id === "uno" && k > 3) V.h = .05; if (id === "cuadrado") V.h = .5; if (id === "usar") V.t = 2.5;
    if (["ds", "notacion", "dif02", "fin"].includes(id)) { V.h = .4; z = 2.75; } if (id === "dif01" || (id === "dif02" && s.llego)) { V.h = .2; z = 5.5; } if (id === "dif01" && s.llego) { V.h = .1; z = 11; }
    if (p().h && s.hecho) { z = 50; t = 1 + p().h; y = M.s(1) + M.ds(p().h); } if (id === "e2") { V.h = d.dt; if (s.hecho) { z = 8; t = d.t; y = M.s(d.t); } }
    camara(z, ya, t, y);
  }
  function ir(k) { if (k < 0 || k >= P.length) return; i = k; entrar(); guardar(); pintar(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  function lograr() { const s = S(); s.hecho = true; guardar(); }

  /* ── Panel ── */
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, th = (a) => a.map((x) => `<th scope="col">${x}</th>`).join("");
  function tabla() {
    const s = S(), id = p().id;
    if (id === "repaso") return `<table aria-label="${T.nombre}"><thead><tr>${th([T.h, T.d, T.q])}</tr></thead><tbody>${M.FILAS.map((h) => `<tr>${td(n(h))}${td(n(M.sube(h)))}${td(n(M.cociente(h)), "q")}</tr>`).join("")}</tbody></table>`;
    const hs = id === "compara" ? [.4, .2, .1] : id === "dif01" ? [.4, .2, ...(s.llego ? [.1] : [])] : [.4, ...(s.llego ? [.2] : [])];
    return `<table aria-label="${T.difNombre}"><thead><tr>${th([T.h, T.ds, T.d, T.dif])}</tr></thead><tbody>${hs.map((h) => `<tr>${td(n(h))}${td(n(M.ds(h)))}${td(n(M.sube(h)))}${td(h === p().h && !s.hecho ? "?" : n(M.separa(h)), "q")}</tr>`).join("")}</tbody></table>`;
  }
  /* La definición se arma por partes; la recién escrita va en guinda. */
  function formula(k) {
    const t = k > 3 ? "t" : "1", c = (j, x) => (k === j ? `<b>${x}</b>` : x), arriba = c(1, k > 3 ? "s(<b>t</b> + h) − s(<b>t</b>)" : "s(1 + h) − s(1)"), der = k > 1 ? `<span class="frac"><span>${arriba}</span><span>${c(2, "h")}</span></span>` : arriba;
    return `<p class="formula">${k > 2 ? `s′(${k > 3 ? "<b>t</b>" : t}) = ${c(3, '<span class="lim">lím<small>h → 0</small></span>')} ` : ""}${der}</p>`;
  }
  const campo = () => `<div class="campo"><label for="in-r">${llena(p().campo, dato())}</label><input id="in-r" data-v="r" inputmode="text" autocomplete="off" value="${esc(val("r"))}" ${S().hecho ? "readonly" : ""}><span>${p().unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div>`;
  const kHueco = () => K.lim(Math.floor(+S().k || 0), 0, 3), hueco = () => p().huecos?.[kHueco()];
  function huecos() {
    const q = p(), s = S(), k = s.hecho ? 4 : kHueco(), linea = (x, medio) => `<p>${x.antes}${medio}${x.despues}</p>`;
    let h = `<ol class="cuenta huecos">${q.huecos.slice(0, k).map((x) => `<li>${linea(x, `<b>${x.valor}</b>`)}</li>`).join("")}</ol>`; if (s.hecho) return h;
    const x = q.huecos[k]; return h + `<p class="tarea">${x.tarea}</p><form>${linea(x, `<input id="in-r" data-v="r" inputmode="text" autocomplete="off" aria-label="${x.nombre}" value="${esc(val("r"))}">`)}<button class="principal">${B.revisar}</button></form>`;
  }
  const margen = () => M.MARGENES[S().m], cumplidos = () => M.MARGENES.filter((_, k) => S().ok?.[k]).length;
  /* Regla del cociente: el 4, el margen elegido a cada lado y dónde queda el cociente ahora. */
  function regla() {
    const m = margen(); if (!m) return ""; const x = (v) => 20 + ((v - 4 + 4 * m) / (6 * m)) * 280, q = M.cociente(V.h), fuera = q < 4 - 4 * m, et = (v) => `<text x="${x(v)}" y="50" text-anchor="middle" fill="var(--tenue)" font-size="14">${n(v)}</text><path d="M${x(v)} 22V34" stroke="var(--tenue)"/>`;
    return `<svg viewBox="0 0 320 56" width="320" height="56" fill="none" aria-hidden="true"><rect x="${x(4 - m)}" y="14" width="${x(4 + m) - x(4 - m)}" height="20" fill="var(--guinda)" opacity=".18"/><path d="M6 28H314" stroke="var(--tinta)" stroke-width="1.5"/>${[4 - m, 4, 4 + m].map(et).join("")}${fuera ? '<path d="M18 21L8 28L18 35" stroke="var(--guinda)" stroke-width="2.5"/>' : `<circle cx="${x(q)}" cy="28" r="6" fill="var(--guinda)"/>`}<text x="${fuera ? 24 : Math.min(x(q), 290)}" y="11" text-anchor="${fuera ? "start" : "middle"}" fill="var(--guinda)" font-size="14" font-weight="700">${n(q)}</text></svg>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = (s.llego && !s.hecho) || (q.id === "juego" && margen()) ? "" : `<div class="texto${s.k ? " leido" : ""}">${par((q.texto || []).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { const k = K.lim(+s.k || 0, 0, 4); if (q.id === "definicion" && k) h += formula(k); if (k) h += `<ol class="cuenta">${q.cuenta.slice(0, k).map(([a, b]) => `<li>${a ? `<p>${a}</p><p class="razon">${b}</p>` : `<p>${b}</p>`}</li>`).join("")}</ol>`; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: k + 1, m: 4 })}</button></div>`; return h; }
    if (q.huecos) return h + huecos();
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par([faltan.length ? llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") }) : q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (["repaso", "dif02", "dif01", "compara"].includes(q.id)) h += tabla();
    if (q.id === "juego") { h += `<ul class="opciones corto">${M.MARGENES.map((m, k) => `<li><button data-m="${k}" aria-pressed="${s.m === k}">${llena(q.margen, { m: n(m) })}${s.ok?.[k] ? `<small>${q.listo}</small>` : ""}</button></li>`).join("")}</ul>`; if (margen()) h += `<div id="regla"></div>`; if (!s.hecho) h += `<p class="tarea">${margen() ? llena(q.tarea2, { m: n(margen()) }) : q.tarea}</p>`; return h; }
    const tarea = q.tarea2 && s.llego ? q.tarea2 : q.tarea; if (tarea && !(q.h && s.hecho)) h += `<p class="tarea">${llena(tarea, d)}</p>`;
    if (q.opciones) h += `<ul class="opciones${q.corto ? " corto" : ""}">${orden().map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${o.t}</button></li>`).join("")}</ul>`;
    if (q.campo && (!q.tarea2 || s.llego)) h += `<form>${campo()}</form>`; return h;
  }
  function orden() { const q = p(), s = S(); if (q.fijo) return q.opciones; if (!Array.isArray(s.orden) || s.orden.length !== q.opciones.length || !s.orden.every((o) => q.opciones.some((x) => x.id === o))) { s.orden = q.opciones.map((o) => o.id); for (let k = s.orden.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [s.orden[k], s.orden[j]] = [s.orden[j], s.orden[k]]; } } return s.orden.map((o) => q.opciones.find((x) => x.id === o)); }
  function aviso() {
    const q = p(), s = S(), d = dato(); let h = "", rep = s.hecho && q.id !== "fin" ? `<div class="acciones"><button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : ""; }
    if (s.hecho && q.id !== "fin") return `<p>${llena((q.id === "juego" && s.que !== "logro" && q[s.que]) || d.bien || q.bien, s.va)}</p>` + rep;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    if (s.err) h = `<p>${llena((hueco() || q).mal[s.err], { v: esc(s.v) })}</p>`; else if (s.va) h = `<p>${llena(q[s.que] || q.va, s.va)}</p>`;
    if (q.variantes && s.n > 1) h += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return h;
  }
  function ayudas() {
    const q = p(), s = S(), a = s.ay || 0; if (!(hueco() || q).ayudas || s.hecho || s.sol || (q.tarea2 && !s.llego)) return "";
    return (a ? `<ol>${(hueco() || q).ayudas.slice(0, a).map((x) => `<li>${llena(x, dato())}</li>`).join("")}</ol>` : "") + (a < 3 ? `<button class="liga" data-hacer="ayuda">${a ? llena(B.otraAyuda, { n: a + 1 }) : B.ayuda}</button>` : "");
  }
  /* Un dato y su unidad, o un punto (t, s), no se parten entre dos renglones. */
  const junta = (h) => h.replace(/(\S) − (2?t²?)(?=[\s.,:;<]|$)/g, "$1\u00a0−\u00a0$2").replace(/(\S) = (6)/g, "$1\u00a0=\u00a0$2").replace(/([a-z′)]) = (−?[\d.]+)/g, "$1\u00a0=\u00a0$2").replace(/(\d) (cm\/s|cm|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/\((\d+), (\d+)\)/g, "($1,\u00a0$2)");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("atras").disabled = i === 0; $("seguir").disabled = i === P.length - 1; const listo = s.hecho; $("seguir").textContent = listo ? B.seguir : B.saltar; $("seguir").classList.toggle("principal", !!listo);
    $("indice").innerHTML = `<span>${llena(B.paso, { n: i + 1, m: P.length })}<span class="ancho"> · </span></span><span>${G.partes[q.parte]}</span>`; $("figura").setAttribute("aria-label", G.figura[q.id] || G.figura.base + G.figura[curva()]); sucio = true;
  }
  const alaVista = () => { const a = $("aviso"), q = $("panel"); if (a.firstChild) { const r = a.getBoundingClientRect(), c = q.getBoundingClientRect(); if (r.bottom > c.bottom) q.scrollBy({ top: Math.min(r.bottom - c.bottom + 12, r.top - c.top - 8), behavior: quieto ? "auto" : "smooth" }); } };
  const actualiza = () => { guardar(); pintar(); alaVista(); };

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("input", (e) => { const k = e.target.dataset.v; if (k) { (S().val ||= {})[k] = e.target.value; guardar(); } });
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return; const v = M.leer(val("r")), k = kHueco(); s.v = v === null ? "" : n(v);
    const c = M.juzgar(q.huecos ? q.id + (k + 1) : q.variantes ? variante(q.id) : q.id, v);
    if (c !== "bien") { s.err = c; if (c !== "ilegible") s.n = (s.n || 0) + 1; return actualiza(); }
    s.err = null; s.sol = false; if (q.huecos && k < 3) { s.k = k + 1; s.ay = 0; s.val = {}; actualiza(); $("in-r").focus({ preventScroll: true }); $("in-r").scrollIntoView({ block: "nearest" }); return; }
    lograr(); if (q.h) camara(50, false, 1 + q.h, 5 + M.ds(q.h)); if (q.id === "e2") camara(8, false, dato().t, M.s(dato().t)); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (o) { s.op = o; if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (b.dataset.m) { s.m = +b.dataset.m; s.va = null; if (s.hecho || M.cumple(V.h, margen())) juzgaMargen(); actualiza(); document.querySelector(`[data-m="${s.m}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") { s.ay = (s.ay || 0) + 1; guardar(); pintar(); const a = $("ayudas"); (a.querySelector("button") || $("in-r"))?.focus({ preventScroll: true }); a.scrollIntoView({ block: "nearest" }); }
    if (h === "cuenta") { s.k = K.lim((+s.k || 0) + 1, 1, 4); if (s.k >= 4) lograr(); if (s.k === (q.id === "definicion" ? 3 : q.id === "uno" ? 4 : 9)) animarH(.05); actualiza(); const c = document.querySelector("[data-hacer=cuenta]"); (c || $("seguir")).focus({ preventScroll: true }); c?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen");
    if (h === "repetir") { const v = s.variante; st[q.id] = v ? { variante: v } : {}; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: variante(q.id) === q.id + "a" ? q.id + "b" : q.id + "a" }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });
  /* El segundo punto. Al soltarlo, la figura se agranda hasta que los dos puntos vuelven a verse separados. */
  const datosH = () => ({ h: n(V.h), q: n(M.cociente(V.h)), f: n(M.falta(V.h)), m: n(margen() || 0) });
  function topes() { return p().h ? [M.cerca(p().h / 2), M.cerca(p().h * 2)] : [M.cerca(Math.max(M.HS[0], .1 / V.z)), M.cerca(Math.min(1, 1.3 / V.z))]; }
  function moverH(h) { const [a, b] = topes(), meta = p().h; V.h = M.HS[K.lim(M.cerca(h), a, b)]; if (meta && Math.abs(V.h - meta) < meta * .15) V.h = meta; sucio = true; }
  function juzgaMargen() { const s = S(), m = margen(); s.va = datosH(); if (M.cumple(V.h, m)) { (s.ok ||= {})[s.m] = 1; s.que = "logro"; if (cumplidos() > 1) lograr(); } else s.que = Math.abs(M.falta(V.h) - m) < 1e-9 ? "justo" : "va"; }
  function soltarH(tecla) {
    const q = p(), s = S();
    if (q.h) { if (V.h === q.h) { s.va = null; s.llego = true; camara(1.1 / q.h); } else s.va = { h: n(V.h) }; actualiza(); if (tecla && s.llego) $("in-r")?.focus({ preventScroll: true }); return; }
    s.h = V.h; camara(M.ajuste(V.h)); if (q.id === "acerca") { s.va = datosH(); if (V.h <= .01) lograr(); else s.hecho = false; } else if (margen()) juzgaMargen(); actualiza();
  }

  /* ── Figura ── */
  let O = {}, cajas = [], sucio = true, previo = 0; const movil = () => L.w < 520;
  function medir() { L.ajustar(); const m = movil(), izq = 72, cu = m ? 118 : 164, arr = 30, aba = m ? 36 : 48, hueco = m ? 36 : 48, u = Math.max(12, Math.min((L.h - arr - aba) / 10, (L.w - izq - hueco - cu) / 6)), sobra = L.w - izq - hueco - cu - 6 * u; O = { x: izq + Math.max(0, m ? sobra / 2 : sobra / 2), y: arr, u, w: 6 * u, h: 10 * u, cu }; O.cx = O.x + O.w + hueco; $("cuentas").style.cssText = `transform:translate(${O.cx}px,${O.y - 6}px);width:${cu}px`; sucio = true; dibujar(); }
  let vista = M.vista(1), textos = {}; const rot = (v) => textos[v] || n(v); const X = (t) => O.x + ((t - vista.t0) / vista.an) * O.w, Y = (s) => O.y + O.h - ((s - vista.s0) / vista.al) * O.h, pxT = () => O.w / vista.an;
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
    for (const s of marcasS) letra(rot(s), O.x - 28, Y(s), { al: "right", b: 1 });
    for (let k = a; k <= b; k++) { const x = X(k * c); K.linea(g, [[x, O.y + O.h], [x, O.y + O.h + 5]], 1.25, K.tono("tenue")); if ((k - uno) % pt === 0 && x + 4 * n(k * c).length < O.x + O.w + 7 && !marcasT.some((q) => Math.abs(X(q) - x) < 12 + 4 * (n(q).length + n(k * c).length))) letra(n(k * c), x, yt, { al: "center", c: "tenue" }); }
    let ux = -1e9; for (const t of marcasT) { const x = X(t); if (Math.abs(x - ux) > 4 + 4 * (1 + n(t).length)) { letra(textos["t" + t] || n(t), x, yt, { al: "center", b: 1 }); ux = x; } }
    letra(R.ejeS, O.x - 58, O.y - 18, { c: "tenue" }); letra(R.ejeT, O.x + O.w + 10, yt, { c: "tenue" });
  }
  const trazo = (a, b, fn = f, col = "tinta", ancho = 2.75, guion) => { a = Math.max(a, vista.t0); b = Math.min(b, vista.t0 + vista.an); if (b <= a) return; const q = []; for (let j = 0; j <= 160; j++) { const t = a + ((b - a) * j) / 160; q.push([X(t), Y(fn(t))]); } dentro(() => K.linea(g, q, ancho, K.tono(col), guion)); };
  const pt = (t, s, c = "tinta", r = 5) => K.punto(g, X(t), Y(s), r, K.tono(c));
  function carro(s, fantasma) { const y = Y(s), x = O.x - 9; g.fillStyle = K.tono("tinta", fantasma ? .35 : 1); g.beginPath(); g.roundRect(x - 13, y - 9, 26, 18, 4); g.fill(); K.linea(g, [[x - 9, y], [x + 9, y]], 2, K.tono("fondo")); }
  const guia = (t, s) => { K.linea(g, [[O.x + 6, Y(s)], [X(t), Y(s)]], 1.5, K.tono("tenue"), [3, 4]); K.linea(g, [[X(t), Y(s)], [X(t), O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); };
  const visible = (s) => s > vista.s0 - 1e-9 && s < vista.s0 + vista.al + 1e-9, alRiel = (t, s) => { if (visible(s)) K.linea(g, [[O.x + 6, Y(s)], [X(t), Y(s)]], 1.5, K.tono("tenue"), [3, 4]); };
  /* El rótulo de altura va donde no tapa la curva: debajo si sube, encima si baja en línea con espacio. */
  function rotuloS(t, s) { const sube = curva() === "e1a" || (curva() === "carro" && t <= 3), arriba = curva() === "e1b" || (curva() === "carro" && t > 3 && t < 4.5); letra(`s = ${n2(s)} cm`, X(t) + (sube || arriba ? 12 : -12), Y(s) + (arriba ? -16 : 16), { al: sube || arriba ? "left" : "right", b: 1, t: tl() }); }
  function recta(t, s, m, nombre, a = -99, b = 99) { trazo(a, b, (q) => s + m * (q - t), "guinda", 2); if (nombre && V.z > 2 && V.h > 0) { const y = vista.s0 + vista.al * .07; letra(nombre, X(t + (y - s) / m) + 14, Y(y), { c: "guinda", t: tl() }); } else if (nombre && V.z <= 2) letra(nombre, X(t + (vista.s0 + vista.al * .96 - s) / m) + 10, O.y + O.h * .04, { c: "guinda", t: tl() }); else if (nombre) { const y = vista.s0 + vista.al * .95, x = t + (y - s) / m; letra(nombre, X(x) - 10, Y(y), { al: "right", c: "guinda", t: tl() }); } }
  function triangulo(t1, t2, a, b, o = {}) {
    const x = X(t2), ym = (Y(a) + Y(b)) / 2, d = M.limpio(b - a), corto = movil() && (n(d).length > 3 || d < 0);
    dentro(() => { K.linea(g, [[X(t1), Y(a)], [x, Y(a)]], 2.5, K.tono("tenue")); if (!o.solo) K.linea(g, [[x, Y(a)], [x, Y(b)]], 3.5, K.tono("guinda")); });
    if (o.dura !== false && x - X(t1) > 8) letra(o.dura || llena(R.dura, { h: n(t2 - t1) }), X(t1) + 6, Y(a) + (d < 0 ? -15 : 15), { c: "tenue", t: tl() });
    if (!o.solo && Math.abs(Y(a) - Y(b)) > 8) letra(o.sube || llena(corto ? R.soloLado : d < 0 ? R.baja : R.lado, { d: n(corto ? d : Math.abs(d)) }), x + 9, ym, { c: "guinda", b: 1, t: tl() });
  }
  function asaT() { K.asa("t", X(V.t), O.y + O.h, { etiqueta: G.asas.tiempo, min: 0, max: 6, valor: V.t, paso: .5, texto: llena(G.asas.tiempoV, { t: n2(V.t), s: n2(pend(V.t)) }), llama: true, inicia: () => { V.agarre = V.t; }, mover: (dx) => { V.t = M.limpio(K.lim(Math.round((V.agarre + dx / pxT()) * 10) / 10, 0, 6)); sucio = true; }, poner: (v) => { V.t = M.limpio(v); sucio = true; }, suelta: () => {} }); }
  /* El dedo puede ir en horizontal, en vertical o por la curva: las tres formas acercan lo mismo. */
  const jala = (dx, dy, m) => { const a = Math.abs(dx), b = Math.abs(dy); return a + b ? (dx * a - (dy / m) * b) / (a + b) : 0; };
  function asaH() { const [a, b] = topes(); K.asa("h", X(1 + V.h), Y(f(1 + V.h)), { etiqueta: G.asas.h, min: p().h ? a : 0, max: p().h ? b : M.HS.length - 1, valor: M.cerca(V.h), paso: 1, texto: llena(G.asas.hV, { h: n(V.h) }), llama: !S().hecho && V.u >= 1, inicia: () => { V.agarre = V.h; }, mover: (dx, dy) => moverH(V.agarre + jala(dx, dy, 3.6) / pxT()), poner: (v) => { V.h = M.HS[Math.round(v)]; sucio = true; }, suelta: soltarH }); }
  /* filas = [nombre, valor, clase]. La escala de la figura siempre va al final. */
  function cuentas(filas, o = {}) { const c = n(M.cuadro(V.z)); pon($("cuentas"), `${filas.length ? `<dl class="${o.par ? "par" : o.sim ? "sim" : ""}">${filas.map(([a, b, k]) => `<dt>${a}</dt><dd class="${k || ""}">${b}</dd>`).join("")}</dl>` : ""}<div>${R.cuadro}<br>${o.pie || llena(R.porS, { p: c })}</div>`); }
  const deH = (h, d) => [["Δs", n(d) + " cm"], ["h", n(h) + " s"], [R.cada, n(d / h) + " cm/s", "g"]];
  function mapa() {   // la curva completa, con un anillo donde está la figura grande
    if (V.z < 1.6) return; const k = movil() ? 5 : Math.min(10, O.u * .3), x = O.cx, y = O.y + O.h - 10 * k, q = []; for (let t = 0; t <= 6; t += .1) q.push([x + t * k, y + (10 - f(t)) * k]); K.linea(g, [[x, y], [x, y + 10 * k], [x + 6 * k, y + 10 * k]], 1.25, K.tono("tenue")); K.linea(g, q, 1.5, K.tono("tinta")); const r = Math.max(5, vista.an * k * .6); g.lineWidth = 1.75; g.strokeStyle = K.tono("guinda"); g.beginPath(); g.arc(x + V.T * k, y + (10 - V.S) * k, r, 0, 7); g.stroke(); letra(R.aqui, x, y - 11, { c: "tenue" });
  }
  /* Dos puntos de la curva, la secante que los une y su triángulo. */
  function intervalo(t, h, o = {}) { const a = f(t), t2 = t + h, b = f(t2), d = M.limpio(b - a); carro(a, true); carro(b); if (o.secante !== false) recta(t, a, d / h, o.nombre ?? R.secante); alRiel(t, a); alRiel(t2, b); triangulo(t, t2, a, b, o); K.linea(g, [[X(t), Y(a)], [X(t), O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); K.linea(g, [[X(t2), Y(Math.min(a, b))], [X(t2), O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); pt(t, a); pt(t2, b); }
  function dosPuntos(falta) { const h = V.h, s2 = M.s(1 + h); plano(n(s2).length < 7 ? [5, s2] : [5], [1, 1 + h]); trazo(0, 6); intervalo(1, h); asaH(); cuentas(falta ? [["h", n(h) + " s"], ["Δs/h", n(M.cociente(h)) + " cm/s", "g"], [movil() ? R.faltaCorto : R.falta, n(M.falta(h))]] : deH(h, M.sube(h)), falta ? { par: 1 } : { sim: 1 }); mapa(); }
  function nombres(t, s, m, zoom) {   // rótulos de tangente y curva cuando el aumento es alto
    if (m > 0) { const y = vista.s0 + vista.al * .93; letra(R.tangente, X(t + (y - s) / m) - 10, Y(y), { al: "right", c: "guinda", t: tl() }); if (zoom) { const w = vista.s0 + vista.al * .08; letra(R.curva, X(t + (w - s) / m) + O.u * .7 + 10, Y(w), { t: tl() }); } }
    else { const y = vista.s0 + vista.al * .75; letra(R.tangente, X(t + (y - s) / m) + 10, Y(y), { c: "guinda", t: tl() }); }
  }
  /* Los dos segmentos, uno junto al otro: lo que cambia la tangente (ds) y lo que cambia el carro (Δs). */
  function pareja(t, h, o = {}) {
    const a = f(t), b = f(t + h), m = pend(t), r = a + m * h, x = X(t + h), sep = o.solo ? 0 : movil() ? 9 : 12, y = (u) => Y(a + (r - a) * u); recta(t, a, m, m > 0 && V.z < 7 ? R.tangente : ""); if (m < 0 || V.z >= 7) nombres(t, a, m);
    carro(a, true); carro(o.solo ? r : b); alRiel(t, a); alRiel(t + h, o.solo ? r : b); dentro(() => { K.linea(g, [[X(t), Y(a)], [x + sep, Y(a)]], 2.5, K.tono("tenue")); if (!o.solo) { K.linea(g, [[x, Y(a)], [x, Y(b)]], 3.5, K.tono("tinta")); K.linea(g, [[x, Y(r)], [x + sep, Y(r)]], 1.5, K.tono("guinda"), [3, 3]); } K.linea(g, [[x + sep, Y(a)], [x + sep, Y(r)]], 3.5, K.tono("guinda")); });
    letra(llena(R.dura, { h: n(h) }), X(t) + 4, Y(a) + (m < 0 ? -15 : 15), { c: "tenue", t: tl() }); letra("ds", x + sep + 9, y(.5), { c: "guinda", b: 1, t: tl() }); if (!o.solo) letra("Δs", x - 8, y(.13), { al: "right", b: 1, t: tl() }); pt(t, a); pt(t + h, r, "guinda"); if (!o.solo) pt(t + h, b);
  }
  const cuentaDs = (t, h, o = {}) => { const m = pend(t); cuentas([["dt", n(h) + " s"], ["ds", o.oculta ? "? cm" : n(M.ds(h, t)) + " cm", "g"], ...(o.solo ? [] : [["Δs", n(M.sube(h, t)) + " cm"], ["ds − Δs", o.pide ? "? cm" : n(M.separa(h, t)) + " cm"]])], { par: 1 }); };
  function diferencia() {
    const q = p(), s = S(), h = V.h;
    if (V.z > 16) { const t = 1 + q.h, b = M.s(t), r = 5 + M.ds(q.h), x = X(t); plano(Y(b) - Y(r) > 18 ? [b, r] : [b], [t]); trazo(0, 6); recta(1, 5, 4, ""); nombres(1, 5, 4, true); carro(b); alRiel(t, b); alRiel(t, r); dentro(() => K.linea(g, [[x, Y(b)], [x, Y(r)]], 4, K.tono("guinda"))); K.linea(g, [[x, Y(b)], [x, O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); pt(t, b, "tinta", 4); pt(t, r, "guinda", 4); letra(llena(R.separa, { d: n(M.separa(q.h)) }), x + 12, Y(b) + 17, { c: "guinda", b: 1, t: tl() }); }
    else { plano([5], [1, 1 + h]); trazo(0, 6); pareja(1, h); if (!s.llego) asaH(); }
    cuentaDs(1, h, { pide: s.llego && !s.hecho }); mapa();
  }
  /* El cuadrado de lado 1 + h: un cuadrado, dos tiras y un cuadrito. */
  function cuadrado() {
    const h = V.h, k = Math.min(O.h - 8, O.cx - O.x - 14) / 2, x = O.x, y = O.y + O.h, a = k, b = k * h, rect = (x0, y0, w, al, u) => { g.fillStyle = K.tono("guinda", u); g.fillRect(x0, y0, w, al); };
    rect(x + a, y - a, b, a, .2); rect(x, y - a - b, a, b, .2); rect(x + a, y - a - b, b, b, .5); for (let j = 0; j <= Math.round((1 + h) * 10); j++) { K.linea(g, [[x + (j * k) / 10, y], [x + (j * k) / 10, y - a - b]], 1, K.tono("linea")); K.linea(g, [[x, y - (j * k) / 10], [x + a + b, y - (j * k) / 10]], 1, K.tono("linea")); }
    K.linea(g, [[x, y], [x + a + b, y], [x + a + b, y - a - b], [x, y - a - b], [x, y]], 2, K.tono("tinta")); K.linea(g, [[x + a, y], [x + a, y - a - b]], 2, K.tono("tinta")); K.linea(g, [[x, y - a], [x + a + b, y - a]], 2, K.tono("tinta"));
    letra("1", x + a / 2, y + 16, { al: "center", b: 1, t: tl() }); letra("h", x + a + b / 2, y + 16, { al: "center", b: 1, t: tl() }); letra("1", x - 12, y - a / 2, { al: "right", b: 1, t: tl() }); letra("h", x - 12, y - a - b / 2, { al: "right", b: 1, t: tl() });
    letra("1", x + a / 2, y - a / 2, { al: "center", t: tl() }); letra("h", x + a + b / 2, y - a / 2, { al: "center", t: tl() }); letra("h", x + a / 2, y - a - b / 2, { al: "center", t: tl() }); letra("h²", x + a + b / 2, y - a - b / 2, { al: "center", b: 1, t: tl() });
    K.asa("e", x + a + b, y - a - b, { etiqueta: G.asas.esquina, min: .3, max: .9, valor: h, paso: .1, texto: llena(G.asas.esquinaV, { h: n(h) }), llama: !S().hecho, inicia: () => { V.agarre = V.h; }, mover: (dx, dy) => { V.h = M.limpio(K.lim(Math.round((V.agarre + jala(dx, dy, 1) / k) * 10) / 10, .3, .9)); sucio = true; }, poner: (v) => { V.h = Math.round(v * 10) / 10; sucio = true; }, suelta: () => {} });
    cuentas([[R.pieza1, "1"], [R.pieza2, n(2 * h)], [R.pieza3, n(h * h)], [R.total, n((1 + h) * (1 + h)), "g"]], { pie: llena(R.porLado, { p: "0.1" }) });
  }
  function areas() {
    const aire = movil() ? 16 : 26, x0 = O.x - 50, k = Math.min((O.cx - 20 - x0 - 2 * aire) / .7, (O.h * .62) / .4), y = O.y + O.h * .8; let x = x0;
    for (const h of [.4, .2, .1]) { const l = k * h; g.fillStyle = K.tono("guinda", .4); g.fillRect(x, y - l, l, l); for (let j = 0; j <= Math.round(h * 10); j++) { const q = (j * k) / 10; K.linea(g, [[x + q, y], [x + q, y - l]], 1, K.tono("fondo")); K.linea(g, [[x, y - q], [x + l, y - q]], 1, K.tono("fondo")); } K.linea(g, [[x, y], [x + l, y], [x + l, y - l], [x, y - l], [x, y]], 2, K.tono("tinta")); letra(h === .4 ? llena(R.ladoH, { h: n(h) }) : n(h), x + l / 2, y + 18, { al: "center", t: tl() }); letra(h === .4 ? llena(R.area, { a: n(M.limpio(h * h)) }) : n(M.limpio(h * h)), x + l / 2, y - l - 16, { al: "center", c: "guinda", b: 1, t: tl() }); x += l + aire; }
    cuentas([], { pie: `${llena(R.porLado, { p: "0.1" })}<br>${llena(R.area, { a: "0.01" })}` });
  }
  const punto1 = (t) => { const s = f(t); guia(t, s); carro(s); pt(t, s); rotuloS(t, s); }, tang = (t, nombre) => recta(t, f(t), pend(t), nombre ?? (t < 3 ? R.tangente : ""));
  const E = {
    repaso() { const h = V.h, s2 = M.s(1 + h); plano([5, s2], [1, 1 + h]); trazo(0, 6); intervalo(1, h); cuentas(deH(h, M.sube(h)), { sim: 1 }); mapa(); },
    acerca() { dosPuntos(); }, juego() { dosPuntos(true); },
    limite() { E.repaso(); },
    definicion() {
      const k = +S().k || 0, h = Math.round(V.h * 100) / 100, junto = k > 2; if (!junto) textos = { 5: "s(1)", 8: "s(1+h)", t2: "1+h" };
      plano(junto ? [5] : [5, 8], junto ? [1] : [1, 2]); trazo(0, 6); if (k > 3 && V.hu >= 1) { tang(1); punto1(1); cuentas([[llena(R.enT, { t: 1 }), "4 cm/s", "g"]]); return; }
      intervalo(1, h, { secante: k > 1, dura: k > 1 && !junto ? "h" : false, sube: junto ? " " : "s(1 + h) − s(1)", solo: !k }); cuentas(k ? deH(h, M.sube(h)) : [], { sim: 1 });
    },
    uno() { const k = +S().k || 0, h = Math.round(V.h * 100) / 100, junto = k > 3; if (!junto) textos = { 5: "s(1)", 8: "s(1+h)", t2: "1+h" }; plano(junto ? [5] : [5, 8], junto ? [1] : [1, 2]); trazo(0, 6); if (junto && V.hu >= 1) { tang(1); punto1(1); cuentas([[llena(R.enT, { t: 1 }), "4 cm/s", "g"]]); } else { intervalo(1, h, { secante: k > 2, dura: junto ? false : "h", sube: junto ? " " : k > 1 ? "4h − h²" : "Δs" }); cuentas(deH(h, M.sube(h)), { sim: 1 }); } },
    cuadrado, compara: areas,
    signo() { plano([8, 5], [4, 5]); trazo(0, 6); intervalo(4, 1, { secante: false }); cuentas([["Δs", (S().hecho ? "−3" : "?") + " cm"], ["h", "1 s"]], { sim: 1 }); },
    cuatro() { plano([], []); trazo(0, 6); if (S().hecho) tang(4, ""); punto1(4); cuentas([[llena(R.enT, { t: 4 }), (S().hecho ? "−2" : "?") + " cm/s", "g"]]); },
    cinco() { const d = dato(), ok = S().hecho || S().sol; plano([], []); trazo(0, 6); if (ok) tang(d.t, ""); punto1(d.t); cuentas([[llena(R.enT, { t: d.t }), (ok ? n(pend(d.t)) : "?") + " cm/s", "g"]]); },
    cualquiera() { const ok = S().hecho, t = V.t, s = f(t); plano([], []); trazo(0, 6); if (ok) { tang(t, ""); alRiel(t, s); carro(s); K.linea(g, [[X(t), Y(s)], [X(t), O.y + O.h]], 1.5, K.tono("tenue", .7), [3, 4]); pt(t, s); asaT(); } else punto1(t); cuentas([["t", n2(t) + " s"], [R.altura, n2(s) + " cm"], ...(ok ? [["s′(t) = 6 − 2t", n2(pend(t)) + " cm/s", "g"]] : [])]); },
    usar() { const ok = S().hecho; plano([], []); trazo(0, 6); if (ok) tang(2.5, ""); punto1(2.5); cuentas([[llena(R.enT, { t: 2.5 }), (ok ? "1" : "?") + " cm/s", "g"]]); },
    ds() { const ok = S().hecho; plano([5], [1, 1.4]); trazo(0, 6); pareja(1, .4, { solo: 1 }); cuentaDs(1, .4, { oculta: !ok, solo: 1 }); mapa(); },
    dif02: diferencia, dif01: diferencia,
    notacion() { plano([5], [1, 1.4]); trazo(0, 6); pareja(1, .4); cuentaDs(1, .4); mapa(); },
    e1() { const d = dato(), ok = S().hecho || S().sol; plano([], []); trazo(0, M.curvas[curva()].fin); if (ok) recta(d.t, f(d.t), pend(d.t), ""); punto1(d.t); cuentas([[llena(R.enT, { t: d.t }), (ok ? n(pend(d.t)) : "?") + " cm/s", "g"]]); },
    e2() { const d = dato(); if (V.z > 2) { plano([f(d.t)], [d.t, d.t + d.dt]); trazo(0, 6); pareja(d.t, d.dt); cuentaDs(d.t, d.dt); mapa(); return; } plano([], []); trazo(0, 6); tang(d.t, ""); punto1(d.t); cuentas([["dt", n(d.dt) + " s"], ["ds", (S().sol ? n(M.ds(d.dt, d.t)) : "?") + " cm", "g"]], { par: 1 }); },
    fin() { E.notacion(); }
  };
  function dibujar() { if (!O.u) return; vista = M.vista(V.z, V.T, V.S); cajas = []; textos = {}; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); const r = $("regla"); if (r) { const h = regla(); if (r._h !== h) { r.innerHTML = h; r._h = h; } } }
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora;
    if (V.u < 1) { V.u = Math.min(1, V.u + dt / 1.2); const w = K.suave(V.u), [z0, t0, s0] = V.de, [z1, t1, s1] = V.a; V.z = Math.exp(K.lerp(Math.log(z0), Math.log(z1), w)); V.T = K.lerp(t0, t1, w); V.S = K.lerp(s0, s1, w); if (V.u >= 1) [V.z, V.T, V.S] = V.a; sucio = true; }
    if (V.hu < 1) { V.hu = Math.min(1, V.hu + dt / 3); V.h = K.lerp(V.hde, V.ha, K.suave(V.hu)); sucio = true; }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }

  /* ── Resumen e índice ── */
  function mini(k) { const x = (t) => 8 + t * 9, y = (s) => 84 - s * 8, l = (a, b, c, d, m, w = 1.75) => `<path d="M${x(a)} ${y(b)}L${x(c)} ${y(d)}" stroke="var(--${m})" stroke-width="${w}"/>`, o = (t, s, m = "tinta") => `<circle cx="${x(t)}" cy="${y(s)}" r="2.8" fill="var(--${m})"/>`; let c = ""; for (let t = 0; t <= 6.01; t += .25) c += `${t ? "L" : "M"}${x(t)} ${y(M.curvas.carro.f(t)).toFixed(1)}`;
    const m = { media: l(1, 5, 2, 5, "tenue") + l(2, 5, 2, 8, "guinda", 2.5) + o(1, 5) + o(2, 8), secante: l(0, 2, 2.6, 9.8, "guinda") + o(1, 5) + o(2, 8), lados: o(.5, 2.75, "guinda") + o(1.5, 6.75, "guinda") + o(1, 5), tangente: l(0, 1, 2.2, 9.8, "guinda") + o(1, 5) + o(2, 9, "guinda"), cero: o(1, 5), dif: l(0, 1, 2.2, 9.8, "guinda") + l(2, 8, 2, 9, "guinda", 3) + o(1, 5) + o(2, 8) }[k]; return `<svg viewBox="0 0 64 88" fill="none" aria-hidden="true"><path d="M8 4V84H62" stroke="var(--tenue)"/><path d="${c}" stroke="var(--tinta)" stroke-width="1.75"/>${m}</svg>`; }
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
