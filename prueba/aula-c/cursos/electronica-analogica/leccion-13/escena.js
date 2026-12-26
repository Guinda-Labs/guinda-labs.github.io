/* Punto de operación. Panel y primitivas locales conservados de L11. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(v, 2), dec = (v) => n(v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l13", { llena, esc, par } = Lecciones, PI2 = 2 * Math.PI;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => st[id]?.variante === id + "b" ? id + "b" : id, clave = () => p().variantes ? variante(p().id) : p().id, caso = () => M.casos[clave()] || {};
  const INI = { centro: 11, rb: 1130, beta: 100, corrida: 0 }, V = { ...INI, agarre: 0 };
  let O = {}, cajas = [], sucio = true;
  function entrar() { Object.assign(V, INI, S().figura || {}); document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }
  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(); if (s.hecho || s.op) return false;
    const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { centro: () => lo > 1.5 || hi < 10,
      recta_carga: () => lo > 226 || hi < 1130, sostiene: () => lo > 100 || hi < 300 }[p().id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  // Solo cambia la presentación; el juez conserva la entrada y las cuentas originales.
  const visible = (v) => String(v).trim() && Number.isFinite(Number(v)) ? String(+Number(v).toPrecision(3)).replace("-", "−") : v;
  const salio = (k) => `${visible(SIM.corridas[k].reposo)} V`;
  function tabla() {
    const T = G.tabla, s = S();
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(visible(val(q.k))) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(fin ? visible(val(c.k)) : val(c.k))}" ${fin ? "readonly" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  }
  function botones(q) {
    const s = S(), no = falta(), k = "orden" + (s.h || 0), o = { orden: s[k] }, lista = Lecciones.orden(q, o); s[k] = o.orden;
    return `<ul class="opciones${q.corto ? " corto" : ""}">${lista.map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}" ${no ? 'aria-disabled="true"' : ""}><span>${o.t}</span></button></li>`).join("")}</ul>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = s.hecho && q.id !== "fin";
    let h = `<div class="texto${s.k || (s.h && !hueco().texto) || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par((hueco().texto || q.texto).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones && !q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/punto-operacion.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena((h.mal[s.err] || h.mal.otro), d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre renglones; los nombres con guion bajo se muestran con subíndice. */
  const junta = (h) => h.split(/(<[^>]+>)/g).map((trozo, k) => k % 2 ? trozo : trozo.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_|K|A)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|%)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(A])/g, "\u00a0$1\u00a0").replace(/R3 · C/g, "R3\u00a0·\u00a0C").replace(/([vVIR])_(CC|CE|BE|B|C|E|sal|entr|op|rect|prom|m|c|a|b|\+)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>')).join("");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda1" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, c = caso(), ok = S().hecho;
    const texto = tapada() ? "La figura vuelve cuando respondas." : ["extremos_recta", "recta_carga", "punto_rb", "cambia_beta"].includes(id)
      ? "Altura: I_C en mA. Eje horizontal: V_CE en V. Emisor a tierra."
      : `Altura: v_C en V. Eje horizontal: tiempo en ms. Fuente de ${c.vcc} V.`;
    $("figura").setAttribute("aria-label", texto + (ok && M.preguntas[clave()]?.u ? ` Resultado: ${cent(M.preguntas[clave()].bien)} ${M.preguntas[clave()].u}.` : ""));
  }
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 42 : 54, u = L.w - x - 20;
    O = { m, x, u, fin: x + u, y: m ? 32 : 50, y0: L.h - (m ? 144 : 190) };
    $("cuentas").style.cssText = `transform:translate(${x}px,0);top:auto;bottom:0;width:${u}px`;
    dibujar();
  }
  /* ── Respuestas ── */
  const sigueHueco = () => { const s = S(); s.h = (s.h || 0) + 1; s.ay = 0; s.err = null; s.n = 0; };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; lograr(); return actualiza(); }
    if (falta()) { Object.assign(s, { err: "mover", v: "" }); actualiza(); return; }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false;
    if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().bien; sigueHueco(); s.paso = t; actualiza(); const x = hueco().campo; (x ? $("in-" + x.k) : document.querySelector("[data-op]")).focus({ preventScroll: true }); $("panel").scrollTop = 0; return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) {
      let sigue = 0; if (falta()) s.antes = 1; else {
        // Al responder se muestra el caso de la pregunta, después de explorar los extremos.
        s.op = o; s.paso = ""; if (!hueco().opciones.find((x) => x.id === o).bien) s.hecho = false; else if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().opciones.find((x) => x.id === o).r; sigueHueco(); s.op = null; sigue = 1; s.paso = t; } else lograr(); }
      if (sigue) { actualiza(); $("panel").scrollTop = 0; (document.querySelector("#cuerpo [data-op],#cuerpo input"))?.focus({ preventScroll: true }); } else { actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input,#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); (sig || document.querySelector("#cuerpo form,#cuerpo .opciones"))?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 13 : 15);
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(10, t * .75), tr = [], re = /([vVIR])_(CC|CE|BE|B|C|E|sal|entr|op|rect|prom|m|c|a|b|\+)/g; let ult = 0, q, a = 0;
    while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; }
    if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  function letra(s, x, y, o = {}) {
    if (!s) return; const q = mide(s, o); let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.max(2, Math.min(x0, L.w - q.a - 2));
    const k = { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Ejes numerados ── */
  function plano(o) {
    const { x0, x1, y0, y1, rx, ry } = o, X = (t) => x0 + (x1 - x0) * (t - rx[0]) / (rx[1] - rx[0]), Y = (v) => y1 - (y1 - y0) * (v - ry[0]) / (ry[1] - ry[0]), hilo = (a, b, c, d) => raya([[a, b], [c, d]], 1, "linea");
    const alto = Y(0) - Y(o.cy), salto = alto < 11 ? 5 : alto < 22 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 28 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) {
      hilo(x0, Y(k * o.cy), x1, Y(k * o.cy));
      if (k % salto === 0) letra(n(k * o.cy, 2), x0 - 8, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 });
    }
    for (let k = 0; k <= ultX; k++) {
      hilo(X(k * o.cx), y0, X(k * o.cx), y1);
      if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 14)), y1 + 14, { al: "right", c: "tenue" });
      else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 50 : 60)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue" }); }
    }
    if (ry[0] <= 0 && ry[1] >= 0) raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta");
    raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, x0 - 8, y0 - 16, { al: "right", c: "tenue" });
    return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x + 6; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 18, y]], w, col, d); const k = letra(s, x + 23, y, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 10 : 20); } }
  const ENT = [R.entra, "guinda", 1.75], OP = [R.op, "azul", 2.5], RECT = [R.rect, "tinta", 3.75], RECTF = [R.rect, "azul", 1.75], SAL = [R.sale, "tinta", 3.75];
  const SALPROM = ["v_sal (prom.)", "tinta", 3.75];
  const ley = (...a) => leyenda(O.y - (O.m ? 22 : 30), a);
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }
  function trazaSerie(q, arr, tf, w, col, d) {
    const N = arr.length - 1, pts = []; for (let k = 0; k <= N; k++) pts.push([q.X(k * tf / N), q.Y(arr[k])]);
    g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore();
  }
  const tiempo = (tf, ct, ry, cy = 1) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, tf], ry, cx: ct, cy, ux: R.ms, uy: "V" });
  const enT = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .55, O.m ? 9 : 12), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }

  function zig(p0, p1, c = "tinta", z = O.m ? 4.5 : 6.5) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 8 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 14 : 20)));
    const pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)];
    for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z));
    q.push(pt(l - q0, 0), p1); raya(q, 2.25, c);
  }
  function tierra(x, y) { raya([[x, y], [x, y + 7]], 2, "tinta"); [9, 5.5, 2].forEach((w, k) => raya([[x - w, y + 7 + k * 3.5], [x + w, y + 7 + k * 3.5]], 1.8, "tinta")); }

/* DIBUJO */
  /* Esquema NPN: colector arriba, emisor con flecha saliente y base a la izquierda. */
  function circuito(c, y = O.y0 + 40, oculta = true) {
    const x = O.x + O.u * .27, xt = O.x + O.u * .63, b = y + 38, e = y + 68, t = { t: O.m ? 12 : 14 };
    raya([[x, y], [xt, y]], 2.1, "tinta");
    zig([x, y], [x, b]); raya([[x, b], [xt - 14, b]], 2.1, "tinta");
    zig([xt, y], [xt, y + 25]); raya([[xt, y + 25], [xt - 6, b - 7], [xt - 14, b - 7], [xt - 14, b + 7]], 2.1, "tinta");
    raya([[xt - 14, b + 7], [xt - 6, b + 7], [xt, e - 12]], 2.1, "tinta");
    flecha([xt - 7, b + 8], [xt, e - 12], 2, "tinta");
    raya([[xt, y + 25], [xt + 24, y + 25]], 2.1, "azul"); nodo(xt, y + 25, "azul", 3.5);
    letra(`V_CC ${c.vcc} V`, (x + xt) / 2, y - 11, { ...t, al: "center" });
    letra(`R_C ${n(c.rc)} kΩ`, xt + 12, y + 7, t);
    letra(oculta ? "v_C = ?" : "v_C", xt + 28, y + 30, { ...t, c: "azul" });
    if (c.re) {
      zig([x, b], [x, y + 78]); tierra(x, y + 78);
      zig([xt, e - 12], [xt, y + 84]); tierra(xt, y + 84);
      letra(c.r1 ? `R1 ${n(c.r1)} kΩ` : "R1", x - 11, y + 16, { ...t, al: "right" });
      letra(c.r2 ? `R2 ${n(c.r2)} kΩ` : "R2", x - 11, y + 60, { ...t, al: "right" });
      if (c.vb) letra(`V_B ${n(c.vb)} V`, (x + xt - 14) / 2, b - 11, { ...t, al: "center" });
      letra(`R_E ${n(c.re)} kΩ`, xt + 12, y + 67, t);
    } else {
      raya([[xt, e - 12], [xt, y + 78]], 2.1, "tinta"); tierra(xt, y + 78);
      letra(`R_B ${n(c.rb, 0)} kΩ`, x - 11, y + 18, { ...t, al: "right" });
    }
    if (c.beta && !["interruptor_no", "centro", "extremos_recta"].includes(p().id)) letra(`β ${n(c.beta)}`, x, y + 90, { ...t, al: "center", c: "tenue" });
  }
  function desliza(k, a, b, valor, min, max, paso, etiqueta, pone) {
    const y = O.y + 26, x = a + (b - a) * (valor - min) / (max - min);
    raya([[a, y], [b, y]], 2.4, "linea");
    letra(`${etiqueta}: ${n(valor)}${k === "rb" ? " kΩ" : ""}`, O.fin, k === "beta" ? O.y0 + 32 : O.y + 54, { al: "right", t: tl() });
    const cambia = (v) => { pone(K.lim(Math.round(v / paso) * paso, min, max)); const s = S(); s.figura = { rb: V.rb, beta: V.beta }; s.movio = 1; s.lo = Math.min(s.lo ?? valor, v); s.hi = Math.max(s.hi ?? valor, v); describir(); sucio = true; };
    K.asa(k, x, y, { etiqueta, min, max, valor, paso, texto: `${etiqueta} ${n(valor)}`, llama: !S().movio,
      inicia: () => { V.agarre = valor; }, mover: (dx) => cambia(V.agarre + dx * (max - min) / (b - a)), poner: cambia,
      suelta: () => actualiza() });
  }
  function voltaje(c, centro, amplitud, mostrar, explorar = false) {
    const q = tiempo(20, 5, [0, c.vcc], c.vcc === 9 ? 3 : 2), piso = M.piso(c.vcc, c.rc, c.re || 0);
    ley(["v_C", "tinta", 3.75], ["reposo", "azul", 2.5]);
    raya([[q.x0, q.Y(c.vcc)], [q.x1, q.Y(c.vcc)]], 1.75, "guinda", [5, 5]);
    if (p().id !== "interruptor_no" || S().hecho) raya([[q.x0, q.Y(piso)], [q.x1, q.Y(piso)]], 1.75, "guinda", [5, 5]);
    if (["metodo_div", "completa_div", "ejercicio_div", "decide1"].includes(p().id)) {
      letra("techo", q.x1 - 4, q.Y(c.vcc) + 14, { al: "right", t: tl(), c: "guinda" });
      letra("piso", q.x1 - 4, q.Y(piso) + 14, { al: "right", t: tl(), c: "guinda" });
    }
    if (mostrar || explorar) {
      raya([[q.x0, q.Y(centro)], [q.x1, q.Y(centro)]], 2.5, "azul", [6, 5]);
      traza(q, (z) => M.onda(enT(q)(z), centro, amplitud, c.vcc, piso), 3.75, "tinta");
      if (!explorar) letra(`${cent(centro)} V`, q.x1 - 4, q.Y(centro) - 14, { al: "right", b: 1, t: tl(), c: "azul" });
    }
    return q;
  }
  function carga(c, mostrar, maximo = false) {
    const q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0,12], ry: [0,7], cx: 2, cy: 1, ux: "V", uy: "mA" });
    ley(["I_C", "tinta", 3.75], ["I_B fija", "tenue", 1.5]);
    for (let ib = 0; ib <= .05001; ib += .01) traza(q, (x) => c.beta * ib * Math.min(1, (x - q.x0) / (q.X(.2) - q.x0)), 1.5, "tenue");
    if (["punto_rb", "cambia_beta"].includes(p().id)) {
      const ib = M.fija(12, 2, c.rb, c.beta).ib;
      traza(q, (x) => c.beta * ib * Math.min(1, (x - q.x0) / (q.X(.2) - q.x0)), 1.75, "tenue");
      letra("I_B ≈ 0.029 mA", q.X(12) - 4, q.Y(c.beta * ib) + 16, { al: "right", t: tl(), c: "tenue" });
    }
    if (!maximo || mostrar) raya([[q.X(0),q.Y(6)],[q.X(12),q.Y(0)]], 2.5, "azul");
    if (maximo && !mostrar) letra("Extremo ideal: ? mA", q.x1 - 6, q.Y(6.5), { t: tl(), b: 1, al: "right" });
    if (mostrar && !maximo) {
      const r = M.fija(12,2,c.rb,c.beta); nodo(q.X(r.vc),q.Y(r.ic),"tinta",5);
      if (p().id !== "recta_carga") letra(`${cent(r.vc)} V`, q.X(r.vc) + 10, q.Y(r.ic) - 18, { t: tl(), b: 1 });
    }
    return q;
  }
  function calculo() {
    const c = caso(); voltaje(c, M.divisor(c).vc, 0, S().hecho); circuito(c, undefined, !S().hecho); cuentas();
  }
  function grafica(k) {
    const c = SIM.corridas[k], q = tiempo(20, 5, [0, 12], 2);
    ley([`Corrida ${k + 1}: v_C`, "tinta", 3.75]);
    raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 3.75, "tinta");
    raya([[q.x0, q.Y(c.reposo)], [q.x1, q.Y(c.reposo)]], 2.5, "azul", [6, 5]);
    letra(`Reposo: ${cent(c.reposo)} V`, q.x1 - 6, q.Y(c.reposo) - 14, { al: "right", t: tl(), c: "azul" });
    const d = k < 2 ? { vcc:12,rc:2,rb:390,beta:k ? 250 : 100 } : { ...M.casos.decide1, beta:300 };
    circuito(d, undefined, false); cuentas();
  }
  const E = {
    interruptor_no() { const c = caso(); voltaje(c, 11, 3, S().hecho); if (!S().hecho) letra("Reposo: 11 V · intento: ±3 V",O.x,O.y + 25,{t:tl()}); circuito(c); cuentas(); },
    centro() {
      const c = caso(), q = voltaje(c,V.centro,4,true,true), r = M.fija(12,2,390,100);
      circuito({ ...c, rb: (12-.7)*100*2/(12-V.centro) },undefined,false);
      const pone = (v) => { V.centro=K.lim(Math.round(v*10)/10,1,11); const s=S(); s.figura={centro:V.centro};s.movio=1;s.lo=Math.min(s.lo??11,V.centro);s.hi=Math.max(s.hi??11,V.centro);sucio=true; };
      K.asa("centro",q.X(17),q.Y(V.centro),{etiqueta:"Nivel de reposo",min:1,max:11,valor:V.centro,paso:.1,texto:`Reposo ${dec(V.centro)} V`,llama:!S().movio,inicia:()=>{V.agarre=V.centro;},mover:(dx,dy)=>pone(V.agarre-dy/(q.Y(0)-q.Y(1))),poner:pone,suelta:()=>actualiza()}); cuentas();
    },
    extremos_recta() { carga(caso(),S().hecho,true);circuito(caso());cuentas(); },
    recta_carga() {
      carga({ ...caso(),rb:V.rb },true); desliza("rb",O.x+20,O.fin-30,V.rb,226,1130,1,"R_B",v=>{V.rb=v;});
      circuito({ ...caso(),rb:V.rb }, undefined,false); cuentas();
    },
    punto_rb() { carga(caso(),S().hecho);circuito(caso());cuentas(); },
    cambia_beta() { carga(caso(),S().hecho);circuito(caso());cuentas(); },
    sostiene() {
      const c=caso(); voltaje(c,M.divisor(c,V.beta).vc,2,true,true);
      desliza("beta",O.x+20,O.fin-30,V.beta,100,300,1,"β",v=>{V.beta=v;}); circuito(c,undefined,false);cuentas();
    },
    metodo_div: calculo, completa_div: calculo, ejercicio_div: calculo, decide1: calculo,
    decide2() {
      const c = { ...caso(),r2:1.2 }; const q=voltaje(c,0,0,false);
      if (S().hecho) M.resistencias.forEach((r2,j)=>{const v=M.divisor({...c,r2}).vc;traza(q,z=>M.onda(enT(q)(z),v,3.5,12,M.piso(12,4.7,1)),j===1?3.75:1.75,j===1?"tinta":"tenue",j===1?null:[5,5]);});
      circuito({...c,r2:S().hecho?1.2:undefined});cuentas();
    },
    recuerda1() { if(tapada()){letra("La figura vuelve cuando respondas",L.w/2,L.h/2,{al:"center",t:tl(),c:"tenue"});cuentas();return;} const c=caso();voltaje(c,6,0,true);circuito(c,undefined,false);cuentas(); },
    recuerda2() { circuito(caso(),L.h/2-40,false);cuentas(); },
    simulador() {
      if(S().hecho)return grafica(V.corrida);
      circuito({vcc:12,rc:2,rb:390,beta:100},O.m?45:80);
      letra("Corridas 1 y 2: β = 100 y 250",O.x, O.m?12:42,{t:tl()});
      circuito({...M.casos.decide1,beta:300},O.m?180:330);
      letra("Corrida 3: divisor",O.x,O.m?154:295,{t:tl()});cuentas();
    },
    fin() { grafica(2); }
  };
  function dibujar() { if(!O.u)return;cajas=[];g.clearRect(0,0,L.w,L.h);K.empiezaCuadro();E[p().id]();K.terminaCuadro(); }
  function cuadro(ahora,manual) { if(sucio){sucio=false;dibujar();}if(!manual)requestAnimationFrame(q=>cuadro(q)); }
  function mini(k) {
    const d = { centro:"M4 15V78H61M4 44Q18 10 32 44T60 44",recta:"M4 10V78H61M4 14L60 78",fija:"M10 12H50V35L40 45L50 55V78M30 37V55M10 44H30",divisor:"M12 12H50V78M12 12V78M12 44H34M34 36V52M34 38L50 30M34 50L50 60" }[k];
    return `<svg viewBox="0 0 64 88" fill="none" stroke="var(--ipn-tinta)" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  }
  base.iniciar(); entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(()=>{sucio=true;});
  window.__leccion={V,ir,get i(){return i;},get st(){return st;},get cajas(){return cajas;},get O(){return O;},avanza(){medir();}};
  requestAnimationFrame(q=>cuadro(q));
})();
