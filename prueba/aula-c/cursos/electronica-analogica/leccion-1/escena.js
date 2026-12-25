/* La lección: una barra de voltaje, el esquema del mismo circuito y un panel que explica, pide una cosa y responde.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l1";
  const llena = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && k in o ? o[k] : m)), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), par = (a) => a.map((x) => `<p>${x}</p>`).join("");
  let guardado = null; try { guardado = localStorage.getItem(CLAVE); } catch { /* sin memoria: se empieza de cero */ }
  let { i, st } = M.restaurar(guardado, P.length); const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ i, st })); } catch { /* idem */ } };
  const p = () => P[i], S = (id = p().id) => (st[id] ||= {}), hecho = (id) => !!st[id]?.hecho, val = (k) => S().val?.[k] ?? "", variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id);
  const V = { v: 2, k: .25, corre: false, lo: 0, hi: 5, de: [0, 5], a: [0, 5], u: 1, agarre: 0, corrida: 0 };

  /* ── El circuito de cada paso: datos, no dibujo ── */
  function circuito() {
    const id = p().id, c = M.casos[p().variantes ? variante(id) : id]; if (c) return c; if (id === "porque") return M.casos.completa;
    if (id === "leer") return { e: 0, r1: 10, r2: 10 }; if (id === "necesidad") return { e: 0, r1: V.k * 40, r2: 40 - V.k * 40 };
    return { e: .5, r1: 10, r2: 30, cruz: id === "cambia" };
  }
  const reposo = () => { const c = circuito(); return M.equilibrio(c.e, c.r1, c.r2); }, vm = () => { const c = circuito(); return M.divisor(V.v, c.r1, c.r2); };
  const RANGO = { leer: [0, 7], divisor: [0, 5], necesidad: [0, 2.5], jala: [0, 5], conecta: [0, 3], diferencia: [0, 3], cambia: [-9, 3], metodo: [0, 2.5], completa: [0, 2], porque: [0, 2], elige: [0, 3.5], limite: [-1, 13], limiteb: [-13, 1], cambiadas: [0, 1.25], cuando: [0, 3], fin: [0, 3] };
  const rango = () => RANGO[p().variantes ? variante(p().id) : p().id] || [-9, 9];

  /* ── Pasos ── */
  function entrar(ya) {
    const id = p().id, s = S(); V.corre = false;
    V.v = { leer: s.hecho ? 6 : 2, divisor: 4, necesidad: .5, jala: s.hecho ? 2 : 4, conecta: s.hecho ? reposo() : 1, cambia: s.hecho ? -M.LIM : 0 }[id] ?? (id === "elige" ? circuito().sal : reposo());
    if (id === "necesidad") V.k = .25; if (id === "corridas") V.corrida = 0; if (id === "umbral") V.corrida = 1;
    V.de = [V.lo, V.hi]; V.a = rango(); V.u = 0; if (ya || quieto) { [V.lo, V.hi] = V.a; V.u = 1; } sucio = true;
  }
  function ir(k) { if (k < 0 || k >= P.length) return; i = k; entrar(); guardar(); pintar(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  function lograr() { S().hecho = true; guardar(); }
  /* Suelta la salida: desde aquí la mueve el modelo, no un guion. */
  function arrancar(v0) { V.v = v0; V.corre = true; if (quieto) { const c = circuito(); for (let k = 0; k < 240 * 60 && !M.quieto(V.v, c); k++) V.v = M.paso(V.v, c, 1 / 240); detener(); } sucio = true; }
  function detener() { const c = circuito(); V.corre = false; if (!c.cruz) V.v = M.equilibrio(c.e, c.r1, c.r2); sucio = true; if (p().simula && !S().hecho) { lograr(); actualiza(); } }

  /* ── Panel ── */
  const dato = () => p().variantes?.[variante(p().id)] || {}, varios = () => p().campos.length > 1;
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.entrada, T.r2, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${SIM.corridas.map((c, k) => { const q = p().campos[k]; return `<tr>${td(k + 1)}${td(n(c.entrada) + " V")}${td(c.r2 + " kΩ")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" inputmode="decimal" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(n2(c.pico) + " V", "q") : ""}</tr>`; }).join("")}</tbody></table>`;
  }
  const campos = () => { const fin = S().hecho || S().llego; return `<div class="campos">${p().campos.map((q) => `<div class="campo"><label for="in-${q.k}">${q.t}</label><input id="in-${q.k}" data-v="${q.k}" inputmode="decimal" autocomplete="off" value="${esc(val(q.k))}" ${fin ? "readonly" : ""}><span>${q.u}</span>${varios() || fin ? "" : `<button class="principal">${B.revisar}</button>`}</div>`).join("")}</div>${varios() && !fin ? `<button class="principal">${B.revisar}</button>` : ""}`; };
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}">${par((q.texto || []).map((x) => llena(x, d)))}</div>`;
    if (q.id === "metodo") { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${SIM.corridas.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.tarea) h += `<p class="tarea">${q.tarea}</p>`;
    if (q.opciones) h += `<ul class="opciones${q.corto ? " corto" : ""}">${orden().map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${o.t}</button></li>`).join("")}</ul>`;
    if (q.simula && s.op && !s.hecho) h += `<div><button class="principal" data-hacer="simular" ${V.corre ? 'aria-disabled="true"' : ""}>${q.simula}</button></div>`;
    if (q.campos) h += `<form>${campos()}</form>`; if (q.tarea2 && s.llego && !s.hecho) h += `<p class="tarea">${q.tarea2}</p>`; return h;
  }
  function orden() { const q = p(), s = S(); if (!Array.isArray(s.orden) || s.orden.length !== q.opciones.length || !q.opciones.every((x) => s.orden.includes(x.id))) { s.orden = q.opciones.map((o) => o.id); for (let k = s.orden.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [s.orden[k], s.orden[j]] = [s.orden[j], s.orden[k]]; } } return s.orden.map((o) => q.opciones.find((x) => x.id === o)); }
  const nota = () => (p().nota && (p().id !== "corridas" || S().hecho) && (!p().simula || p().id !== "conecta" || S().hecho) ? `<p class="nota">${llena(p().nota, { version: SIM.version.replace("-", " ") })}</p>` : "");
  function aviso() {
    const q = p(), s = S(), d = dato(); let h = ""; const rep = s.hecho && q.id !== "fin" ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/no-inversor.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.simula && s.hecho) return `<p>${q.bien}</p>${rep}`;
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : ""; }
    if (q.prediccion && s.hecho) return `<p>${llena(q.bien, { n: SIM.corridas.filter((c, k) => Math.abs((M.leer(val(q.campos[k].k)) ?? 99) - c.pico) < .06).length })}</p>${rep}`;
    if (s.hecho && q.id !== "fin") return `<p>${llena(d.bien || q.bien, q.id === "umbral" ? { a: n(SIM.umbral[0].pico), b: n(SIM.umbral[1].pico) } : {})}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    if (s.err) h = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : llena(q.mal[s.en][s.err], { v: esc(s.v) })}</p>`; else if (s.va) h = `<p>${llena(q.va, s.va)}</p>`;
    if (s.err && s.err !== "ilegible" && q.apoyo) h += `<div class="apoyo"><b>${q.apoyo.titulo}</b>${par(q.apoyo.lineas)}</div>`;
    if (q.variantes && s.n > 1) h += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return h;
  }
  function ayudas() {
    const q = p(), s = S(), a = s.ay || 0; if (!q.ayudas || s.hecho || s.sol || s.llego) return "";
    return (a ? `<ol>${q.ayudas.slice(0, a).map((x) => `<li>${llena(x, dato())}</li>`).join("")}</ol>` : "") + (a < 3 ? `<button class="liga" data-hacer="ayuda">${a ? llena(B.otraAyuda, { n: a + 1 }) : B.ayuda}</button>` : "");
  }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µA|mA|µV|V|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.AVΩ)]) ([÷·+−]) (?=[\d(])/g, "\u00a0$1\u00a0").replace(/v_(entr|sal|m)/g, '<span class="v">v<sub>$1</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("atras").disabled = i === 0; $("seguir").disabled = i === P.length - 1; $("seguir").textContent = s.hecho ? B.seguir : B.saltar; $("seguir").classList.toggle("principal", !!s.hecho);
    $("indice").innerHTML = `<span>${llena(B.paso, { n: i + 1, m: P.length })}<span class="ancho"> · </span></span><span>${G.partes[q.parte]}</span>`; describir(); sucio = true;
  }
  function describir() { const id = p().id, F = G.figura, c = circuito(), tapa = p().campos && !p().prediccion && id !== "elige" && !S().hecho; $("figura").setAttribute("aria-label", enGrafica() ? F.sim : p().parte === 0 || id === "necesidad" ? F.barra : llena(F.amp, { e: llena(tapa ? F.oculta : F.ahora, { a: n2(c.e), b: n2(V.v) }) })); }
  const alaVista = () => { const a = $("aviso"), q = $("panel"); if (a.firstChild) { const r = a.getBoundingClientRect(), c = q.getBoundingClientRect(); if (r.bottom > c.bottom) q.scrollBy({ top: Math.min(r.bottom - c.bottom + 12, r.top - c.top - 8), behavior: quieto ? "auto" : "smooth" }); } };
  const actualiza = () => { guardar(); pintar(); alaVista(); };

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("input", (e) => { const k = e.target.dataset.v; if (k) { (S().val ||= {})[k] = e.target.value; guardar(); } });
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho || s.llego) return;
    for (const [k, c] of q.campos.entries()) {
      const v = M.leer(val(c.k), c.u), r = q.prediccion ? (v === null ? "ilegible" : "bien") : M.juzgar(q.variantes ? variante(q.id) : c.k, v);
      if (r !== "bien") { Object.assign(s, { en: q.prediccion ? k + 1 : c.k, err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible"), van: k }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    }
    s.err = null; s.sol = false; if (q.tarea2) { s.llego = true; return actualiza(); } lograr(); if (["completa", "limite", "cambiadas"].includes(q.id)) arrancar(["limite"].includes(q.id) ? 0 : circuito().e); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer, alInicio = () => { $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); };
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o && !(q.simula && (s.hecho || V.corre))) { s.op = o; if (!q.simula) { if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "simular" && !V.corre) { arrancar(V.v); if (V.corre) b.setAttribute("aria-disabled", "true"); }
    if (h === "ayuda") { s.ay = (s.ay || 0) + 1; guardar(); pintar(); const a = $("ayudas"); (a.querySelector("button") || document.querySelector("#cuerpo input"))?.focus({ preventScroll: true }); a.scrollIntoView({ block: "nearest" }); }
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= 4) lograr(); actualiza(); (document.querySelector("[data-hacer=cuenta]") || $("seguir")).focus({ preventScroll: true }); if (!s.hecho) document.querySelector("[data-hacer=cuenta]").scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen");
    if (h === "repetir") { const v = s.variante; st[q.id] = v ? { variante: v } : {}; entrar(); actualiza(); alInicio(); }
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: variante(q.id) === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); alInicio(); }
  });

  /* ── Arrastres ── */
  const pxV = () => O.h / (V.hi - V.lo);
  function jalar(v) { const [a, b] = rango(), metas = { leer: 6, jala: 2 }, m = metas[p().id]; if (m && Math.abs(v - m) < Math.min(.12, 5 / pxV())) v = m; V.v = M.limpio(K.lim(Math.round(v * 20) / 20, a, Math.min(b, M.LIM))); sucio = true; }
  function soltar() {
    const q = p(), s = S(); if (q.id === "conecta") return arrancar(V.v); if (s.hecho) return;
    const meta = q.id === "leer" ? 6 : 2; if (Math.abs(V.v - meta) < Math.max(.051, 5 / pxV())) { V.v = meta; s.va = null; lograr(); } else s.va = { t: n2(V.v), s: n(vm(), 3) }; actualiza();
  }
  function repartir(v) { V.k = K.lim(Math.round(v / .5 * 40) / 40, 0, 1); sucio = true; }

  /* ── Figura ── */
  let O = {}, cajas = [], sucio = true, previo = 0;
  function medir() {
    L.ajustar(); const m = L.w < 520 || L.h < 430, k = m ? 1 : K.lim(L.h / 560, .9, 1.25), arr = m ? 20 : 32, aba = m ? 16 : 32, ax = m ? 38 : 56, bx = ax + (m ? 32 : 56), bw = m ? 26 : 42, lx = bx + bw / 2 + 10, ex = lx + (m ? 104 : 138), ew = Math.min(L.w - ex - 4, m ? 220 : 340);
    const tw = m ? 48 : 76 * k, th = m ? 28 : 42 * k, y0 = m ? 58 : 84 * k, xa = ex + (m ? 44 : 78), xd = ex + ew - (m ? 54 : 70), ym = y0 + th + (m ? 40 : 66 * k), yg = ym + (m ? 58 : 88 * k);
    O = { m, x: ax, y: arr, h: L.h - arr - aba, bx, bw, lx, ex, ew, tw, th, y0, xa, xd, ym, yg, xf: xa - (m ? 12 : 20) }; $("cuentas").style.cssText = `transform:translate(${ex}px,${yg + (m ? 24 : 44)}px);width:${ew}px`; sucio = true; dibujar();
  }
  const Y = (v) => O.y + O.h * (1 - (v - V.lo) / (V.hi - V.lo)), tl = () => (O.m ? 14 : 16), raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d);
  /* Texto con subíndice: "v_sal = 2 V". */
  function letra(s, x, y, o = {}) {
    const t = o.t || 14, fu = (z) => { g.font = `${o.b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; }, tr = []; let ult = 0; const re = /v_(entr|sal|m)/g; let q; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push(["v", 0], [q[1], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    let a = 0; const sub = Math.max(11, t * .75); for (const r of tr) { fu(r[1] ? sub : t); r[2] = g.measureText(r[0]).width; a += r[2]; } let x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x; cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t });
    g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round"; for (const paso of [0, 1]) { let xx = x0; for (const r of tr) { fu(r[1] ? sub : t); const yy = y + (r[1] ? t * .28 : 0); if (!paso) { if (!o.sinFondo) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } }
  }
  function ejes() {
    const an = V.hi - V.lo, [c, cada] = an <= 1.6 ? [.1, 2] : an <= 2.2 ? [.1, 5] : an <= 4 ? [.5, 1] : an <= 8 ? [.5, 2] : [1, 2], fin = O.lx - 4;
    for (let k = Math.ceil(V.lo / c - 1e-6); k <= V.hi / c + 1e-6; k++) { const v = k * c, y = Y(v), may = k % cada === 0; raya([[O.x, y], [fin, y]], 1, "linea"); raya([[O.x - (may ? 6 : 3), y], [O.x, y]], 1.25, "tenue"); if (may && k) letra(n(v, 1), O.x - 9, y, { al: "right", c: "tenue" }); }
    raya([[O.x, O.y - 4], [O.x, O.y + O.h]], 1.75, "tinta"); raya([[O.x - 6, Y(0)], [fin, Y(0)]], 1.75, "tinta"); letra("0", O.x - 9, Y(0), { al: "right", b: 1 }); letra("V", O.x + 5, O.y - 8, { c: "tenue" });
  }
  /* Rótulos a la derecha de la barra: se separan solos y conservan el orden de sus voltajes. */
  function rotular(items) {
    const alto = O.m ? 18 : 22, q = items.filter(Boolean).sort((a, b) => Y(a.v) - Y(b.v) || (b.o || 0) - (a.o || 0)); q.forEach((a, k) => { a.y = K.lim(Y(a.v) + (a.dy || 0), O.y - 4, O.y + O.h + 6); if (k) a.y = Math.max(a.y, q[k - 1].y + alto); });
    for (let k = q.length - 1, tope = O.y + O.h + 8; k >= 0; k--) { q[k].y = Math.min(q[k].y, tope); tope = q[k].y - alto; }
    for (const a of q) { if (!a.libre && Math.abs(a.y - Y(a.v)) > 3) raya([[O.lx - 8, Y(a.v)], [O.lx - 1, a.y]], 1.25, "tenue"); letra(a.s, O.lx + 2, a.y, { c: a.c, b: a.b, t: tl() }); }
  }
  function tramo(a, b, color, nombre) { const y = Y(Math.max(a, b)), h = Math.abs(Y(a) - Y(b)); if (h < .5) return; g.fillStyle = K.tono(color); g.fillRect(O.bx - O.bw / 2, y, O.bw, h); if (h > (document.querySelector(".asa") ? 46 : 21)) letra(nombre, O.bx, y + h / 2, { al: "center", c: "fondo", b: 1, sinFondo: 1 }); }
  const guia = (v, c = "tenue") => raya([[O.x, Y(v)], [O.bx - O.bw / 2, Y(v)]], 1.5, c, [3, 4]);
  /* o: sal (nombre de la punta), sinSal, sinVm, meta, limites, ideal, extra */
  function barra(o = {}) {
    const v = V.v, u = vm(), c = circuito(), I = []; ejes();
    if (o.limites) for (const s of [1, -1]) if (s * M.LIM > V.lo && s * M.LIM < V.hi) { raya([[O.x, Y(s * M.LIM)], [O.lx - 2, Y(s * M.LIM)]], 2, "tinta"); if (o.sinSal || Math.abs(v - s * M.LIM) > .5) I.push({ v: s * M.LIM, s: `${R.limite} ${n(s * M.LIM)} V`, c: "tenue" }); }
    if (o.ideal) { raya([[O.x, Y(o.ideal)], [O.lx - 2, Y(o.ideal)]], 1.75, "tenue", [2, 4]); I.push({ v: o.ideal, s: `${O.m ? "" : R.ganancia + ": "}${n(o.ideal)} V`, c: "tenue" }); }
    if (o.entera) { g.fillStyle = K.tono("tenue", .45); g.fillRect(O.bx - O.bw / 2, Y(v), O.bw, Y(0) - Y(v)); }
    else if (!o.nada) { tramo(0, o.sinSal ? c.e : u, "azul", "R1"); if (!o.sinSal) tramo(u, v, "guinda", "R2"); }
    if (o.meta) { const e = o.meta; raya([[O.x, Y(e)], [O.lx - 2, Y(e)]], 2, "tinta", [6, 4]); I.push({ v: e, o: e >= u ? 1 : -1, s: o.nomMeta || `v_entr = ${n2(e)} V` }); }
    if (!o.sinVm && !o.entera && !o.nada) { const q = o.sinSal ? c.e : u; guia(q, "azul"); raya([[O.bx - O.bw / 2 - 4, Y(q)], [O.bx + O.bw / 2 + 4, Y(q)]], 3, "azul"); I.push({ v: q, s: `v_m = ${n(q, V.hi > 20 ? 2 : 3)} V`, c: "azul", b: 1 }); }
    if (!o.sinSal && !o.nada) { guia(v); raya([[O.bx - O.bw / 2 - 2, Y(v)], [O.bx + O.bw / 2 + 2, Y(v)]], 2.5, "tinta"); I.push({ v, o: 2, s: `${o.sal ? o.sal + " = " : ""}${n2(v)} V`, b: 1 }); } else if (o.sinSal) I.push({ v: o.nada ? 0 : c.e, dy: -40, libre: 1, o: 3, s: "v_sal = ?", b: 1 });
    rotular([...I, ...(o.extra || [])]);
  }
  /* ── Esquema: el divisor queda parado igual que la barra ── */
  function resistencia(x, a, b, c, viva) { const l = Math.min(b - a - 12, O.m ? 38 : 56), y = (a + b - l) / 2, z = O.m ? 6 : 8, q = [[x, a], [x, y]]; for (let k = 0; k < 6; k++) q.push([x + (k % 2 ? -z : z), y + (l * (k + .5)) / 6]); q.push([x, y + l], [x, b]); raya(q, viva ? 3.5 : 2.25, c); }
  const nodo = (x, y, c = "tinta") => K.punto(g, x, y, 3.5, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  function tierra(x, y) { [11, 7, 3].forEach((w, k) => raya([[x - w, y + k * 4], [x + w, y + k * 4]], 2, "tinta")); }
  function flecha(x, y, s) { raya([[x, y - 14], [x, y + 12]], 2, "tinta"); raya([[x - 5, y + 6], [x, y + 13], [x + 5, y + 6]], 2, "tinta"); letra(s, x - 8, y, { al: "right", t: tl(), b: 1 }); }
  function columna(x, o) {
    const c = circuito(), t = tl(), dx = O.m ? 11 : 15; resistencia(x, O.y0, O.ym, "guinda", o.viva === 2); resistencia(x, O.ym, O.yg, "azul", o.viva === 1); tierra(x, O.yg);
    const par2 = (nom, v, y, col) => { letra(nom, x + dx, y - t * .6, { c: col, b: 1, t }); letra(v, x + dx, y + t * .6, { t }); }; par2("R2", o.r2 || `${n2(c.r2)} kΩ`, (O.y0 + O.ym) / 2, "guinda"); par2("R1", `${n2(c.r1)} kΩ`, (O.ym + O.yg) / 2, "azul"); nodo(x, O.ym, "azul");
    if (o.i1) flecha(x - (O.m ? 13 : 18), (O.ym + O.yg) / 2, o.i1); if (o.i2) flecha(x - (O.m ? 13 : 18), (O.y0 + O.ym) / 2 + (O.m ? 14 : 12), o.i2);
  }
  function solo(o = {}) { const x = O.ex + O.ew * (O.m ? .32 : .4); raya([[x, O.y0 - 18], [x, O.y0]], 2.25, "tinta"); columna(x, o); borne(x, O.y0 - 20); letra(o.arriba, x + 10, O.y0 - 22, { t: tl(), b: 1 }); letra("v_m", x - 12, O.ym, { al: "right", c: "azul", b: 1, t: tl() }); }
  function amplificador(o = {}) {
    const { xa, tw, th, y0, xd, ym, xf, ex } = O, c = circuito(), ys = y0 - th / 2, yi = y0 + th / 2, t = tl();
    raya([[ex + 5, ys], [xa, ys]], 2.25, "tinta"); raya([[xa + tw, y0], [xd, y0]], 2.25, "tinta"); raya([[xd, ym], [xf, ym], [xf, yi], [xa, yi]], 2.25, "azul"); columna(xd, o);
    g.beginPath(); g.moveTo(xa, y0 - th); g.lineTo(xa + tw, y0); g.lineTo(xa, y0 + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke();
    letra(c.cruz ? "−" : "+", xa + (O.m ? 10 : 14), ys, { al: "center", t: 18, b: 1 }); letra(c.cruz ? "+" : "−", xa + (O.m ? 10 : 14), yi, { al: "center", t: 18, b: 1 });
    borne(ex + 4, ys); letra("v_entr", ex - 1, ys - 15, { t }); letra("v_m", xf + 8, ym + 13, { c: "azul", b: 1, t }); nodo(xd, y0); letra("v_sal", xd, y0 - 16, { al: "center", b: 1, t });
    if (o.fuente) { const x = xa + tw * .36, d = th * .64; raya([[x, y0 - d], [x, y0 - th - 4]], 2, "tenue"); raya([[x, y0 + d], [x, y0 + th + 4]], 2, "tenue"); letra(`+${M.FUENTE} V`, x + 4, y0 - th - 13, { al: "center", c: "tenue" }); letra(`−${M.FUENTE} V`, x + 6, y0 + th + 13, { al: "center", c: "tenue" }); }
  }
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));
  function compara() { const c = circuito(), q = M.entradas(V.v, c), d = q.mas - q.menos, tope = Math.abs(V.v) >= M.LIM - 1e-6 && Math.sign(d) === Math.sign(V.v); return [`+ : ${n2(q.mas)} V`, `− : ${n2(q.menos)} V`, tope ? R.tope : Math.abs(d) < .004 ? R.casi : `<b>${d > 0 ? R.mayor : R.menor}</b>${V.corre ? ": " + (d > 0 ? R.sube : R.baja) : ""}`]; }
  function asaPunta(llama) { const [a, b] = rango(); K.asa("v", O.bx, Y(V.v), { etiqueta: G.asas.punta, min: a, max: Math.min(b, M.LIM), valor: V.v, paso: p().id === "leer" ? .5 : .25, texto: llena(G.asas.puntaV, { t: n2(V.v), s: n(vm(), 3) }), llama, inicia: () => { V.corre = false; V.agarre = V.v; }, mover: (dx, dy) => jalar(V.agarre - dy / pxV()), poner: jalar, suelta: soltar }); }
  function lupa() {
    const r = O.m ? 47 : 62, x = O.lx + (O.m ? 50 : 66), y = Y(1.15), s = S(), ok = s.hecho; raya([[O.bx + O.bw / 2 + 4, Y(.5)], [x - r * .5, y + r * .87]], 1.25, "tenue"); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 1.75; g.strokeStyle = K.tono("tenue"); g.stroke();
    const d = r * .36, w = (h) => Math.sqrt(r * r - h * h) - 3; raya([[x - w(d), y - d], [x + w(d), y - d]], 2, "tinta", [6, 4]); raya([[x - w(d), y + d], [x + w(d), y + d]], 3, "azul"); raya([[x - r * .55, y - d + 3], [x - r * .55, y + d - 3]], 1.5, "tenue"); letra(ok ? "20 µV" : "?", x + 4, y, { al: "center", b: 1, t: tl() }); letra("v_entr", x, y - d - 13, { al: "center", t: 14 }); letra("v_m", x, y + d + 12, { al: "center", c: "azul", b: 1, t: 14 });
  }
  /* ── Gráfica con los puntos que dio ngspice ── */
  const enGrafica = () => p().id === "umbral" || (p().id === "corridas" && hecho("corridas"));
  function grafica() {
    const c = SIM.corridas[V.corrida], m = O.m, x0 = m ? 40 : 56, x1 = L.w - (m ? 14 : 24), y0 = m ? 48 : 64, y1 = L.h - (m ? 34 : 60), X = (t) => x0 + (x1 - x0) * t / 20, W = (v) => y0 + (y1 - y0) * (9 - v) / 18; pon($("cuentas"), "");
    for (let v = -8; v <= 8; v += 2) { raya([[x0, W(v)], [x1, W(v)]], 1, "linea"); if (!m || v % 4 === 0) letra(n(v), x0 - 8, W(v), { al: "right", c: "tenue", b: v === 0 }); } for (let t = 0; t <= 20; t += 5) { raya([[X(t), y0], [X(t), y1]], 1, "linea"); letra(n(t), X(t), y1 + 13, { al: "center", c: "tenue" }); }
    raya([[x0, W(0)], [x1, W(0)]], 1.75, "tinta"); raya([[x0, y0], [x0, y1]], 1.75, "tinta"); letra("V", x0 - 8, y0 - 6, { al: "right", c: "tenue" }); letra(R.tiempo, X(12.5), y1 + 13, { al: "center", c: "tenue" });
    for (const s of [8, -8]) raya([[x0, W(s)], [x1, W(s)]], 1.5, "tenue", [2, 4]);
    const tr = (k) => c.puntos.map((q) => [X(q[0]), W(q[k])]); raya(tr(3), 3, "tinta"); raya(tr(2), 3.5, "azul"); raya(tr(1), 2, "tinta", [6, 4]);
    let x = x0 + 8; const yl = y0 - (m ? 28 : 34); for (const [s, col, d] of [["v_entr", "tinta", [6, 4]], ["v_m", "azul"], ["v_sal", "tinta"]]) { raya([[x, yl], [x + 22, yl]], 3, col, d); letra(s, x + 28, yl, { t: tl(), b: 1, c: col }); x += m ? 84 : 110; }
    raya([[X(2.5), W(c.pico)], [X(4.2), W(c.pico) + (c.pico > 6 ? 22 : -16)]], 1.25, "tenue"); letra(`${n2(c.pico)} V`, X(4.2) + 6, W(c.pico) + (c.pico > 6 ? 26 : -18), { b: 1, t: tl() });
  }
  const arriba = (o) => ({ ...o, arriba: `${n2(V.v)} V` });
  const E = {
    leer() { barra({}); solo(arriba()); cuentas("R1 = R2 = 10 kΩ", `v_m = ${n2(V.v)} ÷ 2 = ${n(vm(), 3)} V`); asaPunta(!S().hecho); },
    divisor() { const ok = S().hecho; barra({ entera: !ok }); solo(arriba(ok ? { i1: "0.1 mA" } : {})); cuentas(`10 + 30 = 40 kΩ ${O.m ? "" : R.total}`, ok ? "4 V ÷ 40 kΩ = 0.1 mA" : "v_m = ?", ok && "0.1 mA · 10 kΩ = 1 V"); },
    necesidad() { const c = circuito(); barra({ meta: 2, nomMeta: O.m ? "motor: 2 V" : "el motor pide 2 V" }); solo(arriba()); cuentas(`v_m = 0.5 V · ${n2(c.r1)}/40`, `v_m = ${n(vm(), 3)} V`); K.asa("k", O.bx, Y(vm()), { etiqueta: G.asas.union, min: 0, max: .5, valor: vm(), paso: .0625, texto: llena(G.asas.unionV, { a: n2(c.r1), b: n2(c.r2), s: n(vm(), 3) }), llama: !S().op, inicia: () => { V.agarre = vm(); }, mover: (dx, dy) => repartir(V.agarre - dy / pxV()), poner: repartir }); },
    jala() { const s = S(), li = s.llego || s.hecho; barra({ meta: .5, sal: "v_sal" }); solo({ arriba: "v_sal" }); cuentas(`v_sal = ${n2(V.v)} V`, `v_m = ${n2(V.v)} ÷ 4 = ${n(vm(), 3)} V`); if (li) asaPunta(!s.hecho); },
    conecta() { barra({ meta: .5, sal: "v_sal" }); amplificador(); cuentas(...compara()); if (S().hecho) asaPunta(false); },
    diferencia() { barra({ meta: 0, sinVm: 1, sal: "v_sal" }); lupa(); amplificador(); cuentas("v_sal = 2 V", S().hecho ? "2 V ÷ 100 000 = 20 µV" : "2 V ÷ 100 000 = ?"); },
    cambia() { barra({ meta: .5, limites: 1, sal: "v_sal" }); amplificador({ fuente: 1 }); cuentas(...compara()); },
    metodo() { const k = S().k || 0; barra({ meta: .5, sinSal: k < 4, sinVm: k < 1, nada: k < 1, sal: "v_sal", extra: [k === 3 && { v: .5, dy: -70, libre: 1, o: 1, s: "R2: 1.5 V", c: "guinda", b: 1 }] }); amplificador({ viva: k === 2 ? 1 : k === 3 ? 2 : 0, i1: k > 1 ? "50 µA" : "", i2: k > 2 ? "50 µA" : "" }); cuentas(k === 1 && "v_m = v_entr", k > 1 && "0.5 V ÷ 10 kΩ = 50 µA", k > 2 && "50 µA · 30 kΩ = 1.5 V", k > 3 && "0.5 + 1.5 = 2 V"); },
    completa() { const s = S(), k = s.hecho ? 3 : s.err ? s.van || 0 : 0; barra({ meta: .3, sinSal: !s.hecho, sal: "v_sal" }); amplificador({ i1: k > 0 ? "30 µA" : "", i2: k > 1 ? "30 µA" : "" }); cuentas(k > 0 ? "0.3 V ÷ 10 kΩ = 30 µA" : "0.3 V ÷ 10 kΩ = ?", k > 0 && `30 µA · 40 kΩ = ${k > 1 ? "1.2 V" : "?"}`, k > 1 && `0.3 + 1.2 = ${k > 2 ? "1.5 V" : "?"}`); },
    porque() { barra({ meta: .3, sal: "v_sal" }); amplificador({ i1: "30 µA", i2: "30 µA" }); cuentas("R1: 0.3 V", "R2: 1.2 V", S().hecho && "− : 0 µA"); },
    elige() { const c = circuito(), ok = S().hecho; barra({ meta: c.e, sal: "v_sal" }); amplificador({ r2: ok ? "" : "?" }); cuentas(`R2: ${n(c.sal)} − ${n(c.e)} = ${ok ? n(c.sal - c.e) + " V" : "?"}`, ok && `${n(c.sal - c.e)} V ÷ 25 µA = ${c.r2} kΩ`); },
    limite() { const c = circuito(), ok = S().hecho; barra({ meta: c.e, limites: 1, sinSal: !ok, nada: !ok, sinVm: !ok, sal: "v_sal", ideal: ok && 4 * c.e }); amplificador({ fuente: 1 }); cuentas("1 + 30/10 = 4", ok && llena(R.pide, { v: n(4 * c.e) }), ...(ok ? [`<b>v_m = ${n2(vm())} V</b>`] : [])); },
    cambiadas() { const c = circuito(), ok = S().hecho, a = `${n(M.corriente(c.e, c.r1))} µA`; barra({ meta: c.e, sinSal: !ok, sal: "v_sal" }); amplificador({ i1: ok ? a : "", i2: ok ? a : "" }); cuentas(`${n(c.e)} V ÷ ${c.r1} kΩ = ${ok ? a : "?"}`, ok && `${a} · ${c.r2} kΩ = ${n(M.ideal(c.e, c.r1, c.r2) - c.e)} V`, ok && `${n(c.e)} + ${n(M.ideal(c.e, c.r1, c.r2) - c.e)} = ${n(M.ideal(c.e, c.r1, c.r2))} V`); },
    cuando() { barra({ meta: .5, sal: "v_sal" }); amplificador(); cuentas(...compara()); },
    corridas() { if (enGrafica()) return grafica(); barra({ limites: 1, nada: 1 }); amplificador({ r2: "?" }); cuentas("G = 1 + R2/R1"); },
    umbral() { grafica(); },
    fin() { barra({ meta: .5, sal: "v_sal" }); amplificador(); cuentas("G = 1 + 30/10 = 4", "4 · 0.5 V = 2 V"); }
  };
  function dibujar() { if (!O.h) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora;
    if (V.u < 1) { V.u = Math.min(1, V.u + dt / .7); const u = K.suave(V.u); V.lo = K.lerp(V.de[0], V.a[0], u); V.hi = K.lerp(V.de[1], V.a[1], u); sucio = true; }
    if (V.corre) { const c = circuito(); for (let k = 0; k < Math.round(dt * 240); k++) V.v = M.paso(V.v, c, 1 / 240); if (M.quieto(V.v, c)) { detener(); describir(); } sucio = true; }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }

  /* ── Resumen e índice ── */
  function mini(k) {
    const y = (v) => 82 - v * 34, r = (a, b, c) => `<path d="M18 ${y(b)}H36V${y(a)}H18Z" fill="var(--${c})"/>`, l = (v, c, d = "") => `<path d="M8 ${y(v)}H58" stroke="var(--${c})" stroke-width="2" ${d && 'stroke-dasharray="4 3"'}/>`, f = (x, a, b) => `<path d="M${x} ${y(a)}V${y(b)}m-4 ${a < b ? 5 : -5}l4 ${a < b ? -5 : 5}l4 ${a < b ? 5 : -5}" stroke="var(--tinta)" stroke-width="2"/>`;
    return `<svg viewBox="0 0 64 88" fill="none" aria-hidden="true"><path d="M8 4V82H60" stroke="var(--tenue)"/>${{ divisor: r(0, .5, "azul") + r(.5, 2, "guinda") + l(.5, "azul"), casi: r(0, .35, "azul") + r(.35, 1.4, "guinda") + l(.5, "tinta", 1) + f(48, .8, 1.6), ganancia: r(0, .5, "azul") + r(.5, 2, "guinda") + l(.5, "tinta", 1), corriente: r(0, .5, "azul") + r(.5, 2, "guinda") + f(48, 1.8, .2), tope: r(0, .45, "azul") + r(.45, 1.8, "guinda") + l(1.8, "tinta") + l(.8, "tinta", 1) }[k]}</svg>`;
  }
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
