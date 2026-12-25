/* La lección: rectificador de precisión y filtro de envolvente para una prótesis simulada.
   v_entr = guinda delgada; señal intermedia (v_op en pasos 4-5, v_rect en 7-12) = azul o tenue; salida estudiada = tinta gruesa.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l11", { llena, esc, par } = Lecciones, PI2 = 2 * Math.PI;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { a: 1.5, ap: 0.4, fc: 5, corrida: 0 }, V = { ...INI, agarre: 0 };
  /* Alto reservado bajo la gráfica: [teléfono, escritorio]. */
  const DIO = [112, 168], REC = [152, 206], COM = [118, 196], BAJO = {
    promedio: [92, 148], diodo: DIO, perdida: DIO, recupera: REC, vop: REC, media: REC,
    completa: COM, ejercicio: COM, envolvente: [104, 174], aisla_env: COM, decide: COM
  };

  /* ── Pasos ── */
  function entrar() {
    Object.assign(V, INI);
    if (S().op && p().id === "diodo") V.a = 0.4;
    if (S().op && p().id === "envolvente") V.fc = 1;
    document.body.dataset.paso = p().id; sucio = true; if (O.u) medir();
  }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { diodo: () => lo > 0.45, recupera: () => lo > 0.45 || hi < 1.15, envolvente: () => lo > 1.5 || hi < 15 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  const salio = (k) => `${cent(k === 0 ? SIM.corridas[0].pico : k === 1 ? SIM.corridas[1].pico : SIM.corridas[2].promedio)} V`;
  function tabla() {
    const T = G.tabla, s = S();
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  }
  function botones(q) {
    const s = S(), no = falta(), k = "orden" + (s.h || 0), o = { orden: s[k] }, lista = Lecciones.orden(q, o); s[k] = o.orden;
    return `<ul class="opciones${q.corto ? " corto" : ""}">${lista.map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}" ${no ? 'aria-disabled="true"' : ""}><span>${o.t}</span></button></li>`).join("")}</ul>`;
  }
  function capacitores() {
    const T = G.capacitores, s = S(), h = s.hecho ? 2 : s.h || 0;
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.c, T.fc, T.t90, T.temblor].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${M.capacitores.map((c, k) => {
      const f = M.corte(M.R3, c), t90 = Math.round(M.t90(M.R3, c)), r = M.temblor(M.pide.A, M.pide.f, f, M.pide.K);
      return `<tr>${td(`${c} µF`)}${td(k !== 1 || h >= 1 ? `${n(f, f < 10 ? 2 : 1)} Hz` : T.falta)}${td(`${t90} ms`)}${td(`${cent(r)} V`)}</tr>`;
    }).join("")}</tbody></table>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (q.id === "completa" && s.k > 0) || (s.hecho && ["recuerda", "decide"].includes(q.id));
    let h = `<div class="texto${s.k || (s.h && !hueco().texto) || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par((hueco().texto || q.texto).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones && !q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.id === "decide") h += capacitores();
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/rectificador.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre renglones; los nombres con guion bajo se muestran con subíndice. */
  const junta = (h) => h.split(/(<[^>]+>)/g).map((trozo, k) => k % 2 ? trozo : trozo.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_|K|A)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|%)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(A])/g, "\u00a0$1\u00a0").replace(/R3 · C/g, "R3\u00a0·\u00a0C").replace(/([vfR])_(sal|entr|op|rect|prom|m|c|C|a|b|\+)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>')).join("");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho && !(S().h >= 1);
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, h = s.h || 0, d = dato(), cat = (...x) => x.filter(Boolean).join(" ");
    const t = {
      promedio: () => cat(F.promedio, ok && F.promedioSale),
      diodo: () => cat(llena(F.diodo, { a: dec(V.a), s: dec(M.diodo(V.a)) }), F.diodoCirc),
      perdida: () => cat(F.perdida, ok && F.perdidaSale),
      recupera: () => cat(llena(F.recupera, { a: dec(V.ap), op: dec(V.ap + M.VD), r: dec(V.ap) }), F.rectCirc),
      vop: () => cat(F.vop, ok && F.vopSale, F.rectCirc),
      media: () => cat(F.media, F.rectCirc),
      completa: () => cat(F.completa, ok && F.completaSale),
      ejercicio: () => cat(llena(F.ejercicio, { rb: d.rb || "30" }), ok && F.ejercicioSale),
      envolvente: () => llena(F.envolvente, { f: n(V.fc, V.fc < 10 ? 1 : 0) }),
      aisla_env: () => cat(F.aisla, ok && F.aislaSale),
      decide: () => cat(F.decide, (h >= 1 || ok) && F.decideCurvas),
      recuerda: () => (h >= 1 || ok ? F.recuerdaCirc : F.oculta),
      simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes),
      fin: () => llena(F.sim, { n: 3 })
    };
    $("figura").setAttribute("aria-label", t[id]());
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
        if (q.id === "diodo") V.a = 0.4;
        if (q.id === "envolvente") V.fc = 1;
        s.op = o; s.paso = ""; if (!hueco().opciones.find((x) => x.id === o).bien) s.hecho = false; else if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().opciones.find((x) => x.id === o).r; sigueHueco(); s.op = null; sigue = 1; s.paso = t; } else lograr(); }
      if (sigue) { actualiza(); $("panel").scrollTop = 0; (document.querySelector("#cuerpo [data-op],#cuerpo input"))?.focus({ preventScroll: true }); } else { actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input,#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); (sig || document.querySelector("#cuerpo form,#cuerpo .opciones"))?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas ── */
  let O = {}, cajas = [], sucio = true;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 42 : 54, u = L.w - x - (m ? 14 : 20), y = m ? 38 : 56, b = BAJO[p().id], alto = b ? b[m ? 0 : 1] : m ? 56 : 104, y0 = L.h - alto;
    O = { m, x, u, y, y0, yc: y0 + (m ? 48 : 72), fin: x + u };
    $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${b ? L.h - 30 : y0 + 44}px);width:${u}px`;
    sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 13 : 15);
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(10, t * .75), tr = [], re = /([vfR])_(sal|entr|op|rect|prom|m|c|C|a|b|\+)/g; let ult = 0, q, a = 0;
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

  /* ── Circuitos ── */
  function zig(p0, p1, c = "tinta", z = O.m ? 4.5 : 6.5) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 8 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 14 : 20)));
    const pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)];
    for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z));
    q.push(pt(l - q0, 0), p1); raya(q, 2.25, c);
  }
  function tierra(x, y) { raya([[x, y], [x, y + 7]], 2, "tinta"); [9, 5.5, 2].forEach((w, k) => raya([[x - w, y + 7 + k * 3.5], [x + w, y + 7 + k * 3.5]], 1.8, "tinta")); }
  function condensador(x, y, y1) { const w = O.m ? 9 : 13, s = O.m ? 2.5 : 3.5, c = (y + y1) / 2; raya([[x, y], [x, c - s]], 2, "tinta"); raya([[x, c + s], [x, y1]], 2, "tinta"); for (const k of [-s, s]) raya([[x - w, c + k], [x + w, c + k]], 2.75, "tinta"); return c; }
  /* Diodo horizontal centrado en (x, y), apuntando a la derecha (dir=1) o izquierda (dir=-1). */
  function diodoSim(x, y, dir = 1, col = "tinta") {
    const hw = O.m ? 6.5 : 8.5, hh = O.m ? 6.5 : 8.5;
    g.beginPath(); g.moveTo(x - dir * hw, y - hh); g.lineTo(x + dir * hw, y); g.lineTo(x - dir * hw, y + hh); g.closePath();
    g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.1; g.strokeStyle = K.tono(col); g.stroke();
    raya([[x + dir * hw, y - hh], [x + dir * hw, y + hh]], 2.4, col);
    return hw;
  }
  function opamp(xa, yc, tw, th, invTop = true) {
    const xb = xa + tw, q = th * .46;
    g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath();
    g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.1; g.strokeStyle = K.tono("tinta"); g.stroke();
    fuente(O.m ? 12 : 15, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(invTop ? "−" : "+", xa + (O.m ? 7 : 10), yc - q);
    g.fillText(invTop ? "+" : "−", xa + (O.m ? 7 : 10), yc + q);
    return { xb, yTop: yc - q, yBot: yc + q };
  }
  function bloques(nombres, y, salLbl = "v_sal") {
    const m = O.m, w = m ? Math.min(108, (O.u - 90) / nombres.length) : 134, h = m ? 30 : 40, sep = m ? 20 : 38, total = nombres.length * w + (nombres.length - 1) * sep, t = { t: m ? 12 : 14 };
    let x = O.x + (O.u - total) / 2;
    raya([[x - 20, y], [x, y]], 2.1, "tinta"); borne(x - 20, y); letra("v_entr", x - 27, y, { ...t, b: 1, al: "right" });
    for (const [k, s] of nombres.entries()) {
      raya([[x, y - h / 2], [x + w, y - h / 2], [x + w, y + h / 2], [x, y + h / 2], [x, y - h / 2]], 1.9, "tinta");
      letra(s, x + w / 2, y, { ...t, al: "center" }); x += w;
      const fin = k === nombres.length - 1 ? 20 : sep; raya([[x, y], [x + fin, y]], 2.1, "tinta"); x += fin;
    }
    borne(x, y); letra(salLbl, x + 7, y, { ...t, b: 1 });
  }
  /* Diodo solo en serie + R = 10 kΩ a tierra. */
  function diodoSolo(o = {}) {
    const m = O.m, W = Math.min(O.u, 380), x0 = O.x + (O.u - W) / 2 + (m ? 26 : 36), x1 = x0 + W - (m ? 62 : 90), xc = x0 + (x1 - x0) * .62, xd = (x0 + xc) / 2, y = o.y || O.yc, yt = y + (m ? 32 : 48), t = { t: tl() };
    const hw = diodoSim(xd, y, 1);
    raya([[x0, y], [xd - hw, y]], 2.1, "tinta"); raya([[xd + hw, y], [x1, y]], 2.1, "tinta");
    zig([xc, y], [xc, yt]); tierra(xc, yt); nodo(xc, y); borne(x0, y); borne(x1, y);
    letra("v_entr", x0 - 8, y, { ...t, b: 1, al: "right" }); letra("v_sal", x1 + 8, y, { ...t, b: 1 });
    letra(R.diodo, xd, y - (m ? 15 : 20), { ...t, al: "center" }); letra(R.R, xc - (m ? 13 : 18), (y + yt) / 2 + 2, { ...t, al: "right" });
  }
  /* Rectificador de precisión inversor con R1 = R2 = 1 kΩ, D1 (v_m -> v_op) y D2 (v_op -> v_rect). */
  function rectificador(o = {}) {
    const m = O.m, W = Math.min(O.u, 430), xi = O.x + (O.u - W) / 2 + (m ? 14 : 22), xo = xi + W - (m ? 54 : 78);
    const xm = xi + (xo - xi) * .33, xa = xm + (m ? 14 : 22), tw = m ? 28 : 40, th = m ? 18 : 26;
    const ya = o.y || O.y0 + (m ? 44 : 54), yd = ya + (m ? 22 : 30), yi = yd + (m ? 18 : 26), yc = yi + th * .46, t = { t: m ? 12 : 14 };
    const xop = xa + tw + (m ? 12 : 18), xr = xo;
    zig([xi, yi], [xm, yi]); raya([[xm, yi], [xa, yi]], 2.1, "tinta");
    raya([[xm, yi], [xm, ya]], 2.1, "tinta"); zig([xm, ya], [xr, ya]); raya([[xr, ya], [xr, yc]], 2.1, "tinta");
    const xd1 = (xm + xop) / 2, hw1 = diodoSim(xd1, yd, 1);
    raya([[xm, yd], [xd1 - hw1, yd]], 2.1, "tinta"); raya([[xd1 + hw1, yd], [xop, yd], [xop, yc]], 2.1, "tinta");
    const op = opamp(xa, yc, tw, th, true);
    raya([[xa, op.yBot], [xa - 10, op.yBot]], 2.1, "tinta"); tierra(xa - 10, op.yBot);
    const xd2 = (xop + xr) / 2, hw2 = diodoSim(xd2, yc, 1, "azul");
    raya([[op.xb, yc], [xd2 - hw2, yc]], 2.1, "azul"); raya([[xd2 + hw2, yc], [xr + (m ? 10 : 14), yc]], 2.1, "tinta");
    nodo(xm, yi); nodo(xm, yd); nodo(xop, yc, "azul"); nodo(xr, yc);
    borne(xi, yi); borne(xr + (m ? 10 : 14), yc);
    letra("v_entr", xi - 7, yi, { ...t, b: 1, al: "right" }); letra("v_rect", xr + (m ? 17 : 22), yc, { ...t, b: 1 });
    letra(R.R1, (xi + xm) / 2, yi - (m ? 13 : 17), { ...t, al: "center" });
    letra(R.R2, (xm + xr) / 2, ya - (m ? 13 : 17), { ...t, al: "center" });
    letra(R.d1, xd1, yd - (m ? 11 : 14), { ...t, al: "center" });
    letra(R.d2, xd2, yc + (m ? 15 : 19), { ...t, al: "center", c: "azul" });
    if (!m) { letra("v_m", xm - 7, yi + 15, { ...t, al: "right" }); letra("v_op", xop, yc + 18, { ...t, c: "azul", al: "center" }); }
  }
  /* Circuito completo: etapa 1 (rectificador) + R3, C + etapa 2 (no inversor ×K) y carga opcional 1 kΩ. */
  function completo(o = {}) {
    const m = O.m, Kgan = o.K ?? 3, cTxt = o.c || llena(R.C, { c: 0.33 }), rbTxt = o.rb || llena(R.Rb, { r: 20 });
    if (m) {
      const y = o.y || O.y0 + 52, t = { t: 12 };
      const w1 = 92, w2 = 96, x0 = O.x + 4, x1 = x0 + w1, xr1 = x1 + 6, xr2 = xr1 + 42, xc = xr2 + 12, x2 = xc + 16, x3 = x2 + w2;
      raya([[x0, y - 14], [x1, y - 14], [x1, y + 14], [x0, y + 14], [x0, y - 14]], 1.8, "tinta");
      letra(R.bloqueRect, (x0 + x1) / 2, y, { ...t, al: "center" });
      raya([[x1, y], [xr1, y]], 2, "tinta"); zig([xr1, y], [xr2, y]); raya([[xr2, y], [x2, y]], 2, "tinta");
      condensador(xc, y, y + 30); tierra(xc, y + 30); nodo(xc, y, o.resalta ? "guinda" : "tinta", o.resalta ? 5 : 3.5);
      raya([[x2, y - 14], [x3, y - 14], [x3, y + 14], [x2, y + 14], [x2, y - 14]], 1.8, "tinta");
      letra(o.ocultaK ? "No inversor" : `No inversor ×${n(Kgan, 1)}`, (x2 + x3) / 2, y, { ...t, al: "center" });
      letra("100 kΩ", (xr1 + xr2) / 2 - 4, y - 16, { ...t, al: "center" });
      letra(o.cCorto || cTxt.replace("C = ", ""), xc - 13, y + 24, { ...t, al: "right" });
      if (o.resalta) { letra("v_+", xc + 18, y + 28, { ...t, b: 1, c: "guinda", al: "center" }); }
      letra(`R_a 10 kΩ · R_b ${o.rbc ?? 20} kΩ`, O.x + O.u / 2, y + 49, { ...t, al: "center" });
      if (o.carga) { raya([[x3, y], [x3 + 18, y]], 2, "tinta"); zig([x3 + 18, y], [x3 + 18, y + 30], "guinda"); tierra(x3 + 18, y + 30); letra(R.RL, x3 + 18, y - 16, { ...t, c: "guinda", al: "center" }); }
      return;
    }
    const W = Math.min(O.u, 470), x0 = O.x + (O.u - W) / 2 + 12, y = o.y || O.y0 + 74, t = { t: 13 };
    const w1 = 92, x1 = x0 + w1, xr1 = x1 + 12, xr2 = xr1 + 66, xc = xr2 + 16, xa = xc + 28, tw = 38, th = 24;
    const yc = y + th * .46, xsal = xa + tw + 24, xf = xa - 12, yf = yc + th * .46, yb = yc + th + 24;
    raya([[x0 - 16, y], [x0, y]], 2.1, "tinta"); borne(x0 - 16, y); letra("v_entr", x0 - 22, y, { ...t, b: 1, al: "right" });
    raya([[x0, y - 18], [x1, y - 18], [x1, y + 18], [x0, y + 18], [x0, y - 18]], 1.9, "tinta");
    letra(R.bloqueRect, (x0 + x1) / 2, y, { ...t, al: "center" });
    raya([[x1, y], [xr1, y]], 2.1, "tinta"); zig([xr1, y], [xr2, y]); raya([[xr2, y], [xa, y]], 2.1, "tinta");
    condensador(xc, y, y + 48); tierra(xc, y + 48);
    if (o.resalta) { K.punto(g, xc, y, 8, K.tono("guinda", .25)); nodo(xc, y, "guinda", 5); letra("v_+", xc, y - 18, { ...t, b: 1, c: "guinda", al: "center" }); }
    else nodo(xc, y);
    const op = opamp(xa, yc, tw, th, false);
    raya([[op.xb, yc], [xsal + (o.carga ? 26 : 12), yc]], 2.1, "tinta");
    raya([[xa, op.yBot], [xf, op.yBot], [xf, yb]], 2.1, "tinta");
    zig([xf, yb], [xsal, yb]); raya([[xsal, yb], [xsal, yc]], 2.1, "tinta");
    zig([xf, yb], [xf, yb + 34]); tierra(xf, yb + 34);
    nodo(xf, yb); nodo(xsal, yc);
    if (o.carga) { const xl = xsal + 22; zig([xl, yc], [xl, yc + 42], "guinda"); tierra(xl, yc + 42); nodo(xl, yc, "guinda"); letra(R.RL, xl + 10, yc + 20, { ...t, c: "guinda" }); }
    else { borne(xsal + 12, yc); letra("v_sal", xsal + 20, yc, { ...t, b: 1 }); }
    letra(R.R3, (xr1 + xr2) / 2, y - 18, { ...t, al: "center" });
    letra(cTxt, xc - 16, y + 26, { ...t, al: "right" });
    letra(rbTxt, xf + 13, yb + 18, { ...t, al: "left" });
    letra(R.Ra, xf - 12, yb + 20, { ...t, al: "right" });
  }

  /* ── Asas ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 14 : 18, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(20, 0), q(20 + l, 0)], 2.4, "ambar", [1, 6]); raya([q(14 + l, -5.5), q(21 + l, 0), q(14 + l, 5.5)], 2.4, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); if (s.err === "mover") s.err = null; describir(); sucio = true; };
  const suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  const asa = (k, x, y, o) => K.asa(k, x, y, { llama: !S().movio, suelta, ...o });

  /* Gráfica de resultados de ngspice. */
  function grafica(k) {
    const c = SIM.corridas[k], rx = [0, [20, 20, 250][k]], ry = [[-0.6, 0.6], [-0.6, 0.6], [-2, 2]][k], cx = [2, 2, 50][k], cy = [0.2, 0.2, 0.5][k];
    const q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: L.h - (O.m ? 26 : 64), rx, ry, cx, cy, ux: R.ms, uy: "V" });
    ley(ENT, k === 1 ? RECT : SAL);
    letra(`Ventana: ${rx[1]} ms`, O.fin, O.y - (O.m ? 22 : 30), { t: tl(), c: "tenue", al: "right" });
    g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip();
    raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 1.75, "guinda");
    raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), k === 2 ? 3 : 3.75, "tinta");
    g.restore(); cuentas();
  }
  const oculta = () => { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); };

  const E = {
    promedio() {
      const ok = S().hecho, q = tiempo(40, 5, [-2, 2], 1), f = enT(q);
      ley(ENT, ...(ok ? [SAL] : []));
      traza(q, (z) => { const t = f(z); return (t < 20 ? 0.4 : 1.5) * Math.sin(PI2 * 0.1 * t); }, 1.75, "guinda");
      if (ok) {
        const y = M.integra((t) => (t < 20 ? 0.4 : 1.5) * Math.sin(PI2 * 0.1 * t), 1000 / (PI2 * 2), 40, 800, 0);
        trazaSerie(q, y, 40, 3.75, "tinta");
      }
      letra(R.suave, q.X(10), q.Y(1.72), { al: "center", c: "tenue", t: tl() });
      letra(R.fuerte, q.X(30), q.Y(1.72), { al: "center", c: "tenue", t: tl() });
      bloques([R.bloquePB], O.yc + (O.m ? 2 : 8)); cuentas();
    },
    diodo() {
      const q = tiempo(20, 2, [-2, 2], 1), f = enT(q), x = q.X(12.5), y = q.Y(V.a);
      ley(ENT, SAL);
      traza(q, (z) => V.a * Math.sin(PI2 * 0.1 * f(z)), 1.75, "guinda");
      traza(q, (z) => M.diodo(V.a * Math.sin(PI2 * 0.1 * f(z))), 3.75, "tinta");
      if (!S().movio) punta(x, y, Math.PI / 2);
      diodoSolo();
      cuentas(llena(R.esfuerzo, { a: dec(V.a), s: dec(M.diodo(V.a)) }));
      const pone = (v) => { V.a = K.lim(Math.round(v * 10) / 10, 0.2, 1.8); recorre(V.a, INI.a); };
      asa("esfuerzo", x, y, { etiqueta: G.asas.esfuerzo, min: 0.2, max: 1.8, valor: V.a, paso: 0.1, texto: llena(G.asas.esfuerzoV, { a: dec(V.a), s: dec(M.diodo(V.a)) }), inicia: () => { V.agarre = V.a; }, mover: (dx, dy) => pone(V.agarre - dy / (q.Y(0) - q.Y(1))), poner: pone });
    },
    perdida() {
      const ok = S().hecho, q = tiempo(20, 2, [-2, 2], 1), f = enT(q), xp = q.X(2.5);
      ley(ENT, ...(ok ? [SAL] : []));
      traza(q, (z) => 1.5 * Math.sin(PI2 * 0.1 * f(z)), 1.75, "guinda");
      if (ok) traza(q, (z) => M.diodo(1.5 * Math.sin(PI2 * 0.1 * f(z))), 3.75, "tinta");
      if (ok) flecha([xp, q.Y(1.5)], [xp, q.Y(0.9)], 3.2, "azul");
      letra(R.caida, xp + 10, q.Y(1.22), { t: tl(), b: 1, c: "azul" });
      if (ok) raya([[xp, q.Y(0)], [xp, q.Y(0.9)]], 2, "tinta", [4, 4]);
      letra(ok ? "0.9 V" : "?", xp + 10, q.Y(0.45), { t: tl(), b: 1 });
      diodoSolo(); cuentas();
    },
    recupera() {
      const q = tiempo(20, 2, [-1.5, 2.5], 0.5), f = enT(q), x = q.X(7.5), y = q.Y(V.ap);
      ley(ENT, OP, RECT);
      traza(q, (z) => V.ap * Math.sin(PI2 * 0.1 * f(z)), 1.75, "guinda");
      traza(q, (z) => M.vop(V.ap * Math.sin(PI2 * 0.1 * f(z))), 2.5, "azul");
      traza(q, (z) => M.rect(V.ap * Math.sin(PI2 * 0.1 * f(z))), 3.75, "tinta");
      if (!S().movio) { punta(x, y, -Math.PI / 2); punta(x, y, Math.PI / 2); }
      rectificador();
      cuentas(llena(R.esfuerzoPrec, { a: dec(V.ap), op: dec(V.ap + M.VD), r: dec(V.ap) }));
      const pone = (v) => { V.ap = K.lim(Math.round(v * 10) / 10, 0.2, 1.5); recorre(V.ap, INI.ap); };
      asa("esfuerzo", x, y, { etiqueta: G.asas.esfuerzo, min: 0.2, max: 1.5, valor: V.ap, paso: 0.1, texto: llena(G.asas.esfuerzoPrecV, { a: dec(V.ap), op: dec(V.ap + M.VD), r: dec(V.ap) }), inicia: () => { V.agarre = V.ap; }, mover: (dx, dy) => pone(V.agarre - dy / (q.Y(0) - q.Y(1))), poner: pone });
    },
    vop() {
      const ok = S().hecho, q = tiempo(20, 2, [-1.5, 2.0], 0.5), f = enT(q), xp = q.X(7.5);
      ley(ENT, ...(ok ? [OP] : []), RECT);
      traza(q, (z) => 0.8 * Math.sin(PI2 * 0.1 * f(z)), 1.75, "guinda");
      if (ok) traza(q, (z) => M.vop(0.8 * Math.sin(PI2 * 0.1 * f(z))), 2.5, "azul");
      traza(q, (z) => M.rect(0.8 * Math.sin(PI2 * 0.1 * f(z))), 3.75, "tinta");
      if (!ok) {
        
        letra("v_op = ?", xp + 10, q.Y(1.35), { t: tl(), b: 1, c: "azul" });
      } else {
        nodo(xp, q.Y(1.4), "azul", 5);
        letra("v_op = 1.4 V", xp + 10, q.Y(1.55), { t: tl(), b: 1, c: "azul" });
      }
      rectificador(); cuentas();
    },
    media() {
      const q = tiempo(40, 5, [0, 2], 0.5), f = enT(q), pm = M.promMedia(1.5);
      ley(RECT, [R.prom, "azul", 2.5, [6, 5]]);
      traza(q, (z) => M.rect(1.5 * Math.sin(PI2 * 0.1 * f(z))), 3.5, "tinta");
      raya([[q.x0, q.Y(pm)], [q.x1, q.Y(pm)]], 2.5, "azul", [6, 5]);
      letra("0.48 V", q.x1 - 4, q.Y(pm) - (O.m ? 11 : 13), { al: "right", t: tl(), b: 1, c: "azul" });
      rectificador(); cuentas();
    },
    completa() {
      const s = S(), ok = s.hecho, k = s.k || 0, q = tiempo(40, 5, [0, 2], 0.5), f = enT(q);
      ley(RECTF, ...(k >= 3 || ok ? [SALPROM] : []));
      traza(q, (z) => { const t = f(z); return M.rect((t < 20 ? 1.5 : 0.4) * Math.sin(PI2 * 0.1 * t)); }, 1.75, "azul");
      if (k >= 2) raya([[q.X(0), q.Y(M.promMedia(1.5))], [q.X(20), q.Y(M.promMedia(1.5))]], 1.75, "tenue", [5, 5]);
      if (k >= 3 || ok) {
        raya([[q.X(0), q.Y(1.432)], [q.X(20), q.Y(1.432)]], 3.75, "tinta");
        letra("1.43 V", q.X(10), q.Y(1.64), { al: "center", t: tl(), b: 1 });
        if (ok) {
          raya([[q.X(20), q.Y(0.382)], [q.X(40), q.Y(0.382)]], 3.75, "tinta");
          letra("0.38 V", q.X(30), q.Y(0.62), { al: "center", t: tl(), b: 1 });
        } else {
          raya([[q.X(20), q.Y(0.55)], [q.X(40), q.Y(0.55)]], 2, "tinta", [4, 4]);
          letra("?", q.X(30), q.Y(0.75), { al: "center", t: tl(), b: 1 });
        }
      }
      completo({ K: 3, c: llena(R.C, { c: 1 }), rb: llena(R.Rb, { r: 20 }) }); cuentas();
    },
    ejercicio() {
      const ok = S().hecho, c = caso(), q = tiempo(40, 5, [0, 2], 0.5), f = enT(q);
      ley(RECTF, ...(ok ? [SALPROM] : []));
      traza(q, (z) => M.rect(c.A * Math.sin(PI2 * 0.1 * f(z))), 1.75, "azul");
      if (ok) {
        const vs = M.salidaProm(c.A, c.K);
        raya([[q.x0, q.Y(vs)], [q.x1, q.Y(vs)]], 3.75, "tinta");
        letra(`${cent(vs)} V`, q.x1 - 4, q.Y(vs) - (O.m ? 11 : 13), { al: "right", t: tl(), b: 1 });
      }
      completo({ K: c.K, c: "C", rb: llena(R.Rb, { r: c.Rb }), rbc: c.Rb, ocultaK: !ok }); cuentas();
    },
    envolvente() {
      const q = tiempo(400, 50, [0, 2.2], 0.5), f = enT(q);
      ley([R.rect, "tenue", 1.5], SAL);
      traza(q, (z) => M.rafaga(f(z)), 1.25, "tenue");
      const env = M.envRafaga(V.fc, 3, 1.5, 1600);
      trazaSerie(q, env, 400, 3.5, "tinta");
      /* Pista horizontal del asa f_c debajo del eje horizontal. */
      const ys = O.y0 + (O.m ? 46 : 56), a = O.x + (O.m ? 48 : 62), b = O.fin - (O.m ? 24 : 30);
      const x = a + (b - a) * (V.fc - 0.7) / (25 - 0.7);
      raya([[a, ys], [b, ys]], 3, "linea");
      letra("f_c", a - (O.m ? 18 : 22), ys, { t: tl(), b: 1, al: "right" });
      if (!S().movio) { punta(x, ys, 0); punta(x, ys, Math.PI); }
      if (!O.m) bloques([R.bloqueRect, llena(R.bloqueEnv, { k: 3 })], O.y0 + 114);
      const t90 = Math.round(Math.LN10 * 1000 / (PI2 * V.fc)), r = M.temblor(1.5, 100, V.fc, 3);
      cuentas(llena(R.corteEnv, { f: n(V.fc, V.fc < 10 ? 1 : 0), t: t90, r: cent(r) }));
      const pone = (v) => { V.fc = K.lim(Math.round(v * 2) / 2, 0.7, 25); recorre(V.fc, INI.fc); };
      asa("fc", x, ys, { etiqueta: G.asas.fc, min: 0.7, max: 25, valor: V.fc, paso: 0.5, texto: llena(G.asas.fcV, { f: n(V.fc, 1), t: t90 }), inicia: () => { V.agarre = V.fc; }, mover: (dx) => pone(V.agarre + dx * (25 - 0.7) / (b - a)), poner: pone });
    },
    aisla_env() {
      const ok = S().hecho, q = tiempo(400, 50, [0, 2], 0.5);
      ley(SAL, ...(ok ? [[R.sinAislar, "guinda", 2.5, [6, 5]]] : []));
      trazaSerie(q, M.envRafaga(M.corte(100, 0.33), 3, 1.5, 1600), 400, 3.5, "tinta");
      if (ok) trazaSerie(q, M.integra((t) => M.rafaga(t) / 101, 33 / 101, 400, 16000), 400, 2.5, "guinda", [6, 5]);
      completo({ K: 3, c: llena(R.C, { c: 0.33 }), rb: llena(R.Rb, { r: 20 }), resalta: 1, carga: 1 }); cuentas();
    },
    decide() {
      const s = S(), ok = s.hecho, h = s.h || 0, solo = (h >= 1 || ok) && O.m, y0 = O.y0;
      if (solo) O.y0 = L.h - 28;
      const q = tiempo(400, 50, [0, 2], 0.5);
      /* Banda de temblor permitido (1.43 ± 0.15 V) y límite de 100 ms tras iniciar la contracción en 50 ms. */
      raya([[q.X(50), q.Y(1.28)], [q.X(250), q.Y(1.28)]], 1.75, "guinda", [5, 5]);
      raya([[q.X(50), q.Y(1.58)], [q.X(250), q.Y(1.58)]], 1.75, "guinda", [5, 5]);
      raya([[q.X(150), q.Y(0)], [q.X(150), q.Y(1.9)]], 2, "guinda", [6, 5]);
      letra(R.limiteT, q.X(154), q.Y(0.16), { t: tl(), c: "guinda", b: 1 });
      letra(R.banda, q.x1 - 4, q.Y(1.74), { al: "right", t: tl(), c: "guinda", b: 1 });
      if (h >= 1 || ok) {
        const estilos = ok
          ? [["tenue", 2, [7, 5]], ["tinta", 4, null], ["tenue", 2, [2, 5]]]
          : [["tenue", 2.2, [7, 5]], ["azul", 3, null], ["guinda", 2.2, [2, 5]]];
        M.capacitores.forEach((c, idx) => {
          const [col, w, d] = estilos[idx];
          trazaSerie(q, M.envRafaga(M.corte(M.R3, c), 3, 1.5, 1600), 400, w, col, d);
        });
        letra("0.1 µF", q.X(92), q.Y(1.88), { al: "center", t: tl(), c: ok ? "tenue" : "guinda" });
        letra("0.33 µF", q.X(276), q.Y(1.06), { t: tl(), b: 1, c: ok ? "tinta" : "azul" });
        letra("1 µF", q.X(338), q.Y(0.62), { t: tl(), c: "tenue" });
      } else {
        traza(q, (z) => M.rafaga(enT(q)(z)), 1.25, "tenue");
      }
      O.y0 = y0;
      if (!solo) completo({ K: 3, c: ok ? llena(R.C, { c: 0.33 }) : "C = ?", rb: llena(R.Rb, { r: 20 }) });
      cuentas();
    },
    recuerda() {
      if (tapada()) return oculta();
      completo({ y: L.h / 2 - (O.m ? 10 : 20), K: 3, c: llena(R.C, { c: 0.33 }), rb: llena(R.Rb, { r: 20 }) });
      cuentas();
    },
    simulador() {
      if (S().hecho) return grafica(V.corrida);
      if (O.m) {
        const y1 = 44, y2 = 112, y3 = 180;
        bloques([R.bloqueDiodo], y1); bloques([R.bloquePrec], y2, "v_rect"); bloques([R.bloqueRect, llena(R.bloqueEnv, { k: 3 })], y3);
        letra(R.c1, O.x, y1 - 24, { t: tl(), b: 1 }); letra(R.c2, O.x, y2 - 24, { t: tl(), b: 1 }); letra(R.c3, O.x, y3 - 24, { t: tl(), b: 1 });
        return cuentas();
      }
      const y1 = L.h * 0.16, y2 = L.h * 0.42, y3 = L.h * 0.78;
      diodoSolo({ y: y1 }); rectificador({ y: y2 }); completo({ y: y3, K: 3, c: llena(R.C, { c: 0.33 }), rb: llena(R.Rb, { r: 20 }) });
      letra(R.c1, O.x, y1 - 36, { t: tl(), b: 1 }); letra(R.c2, O.x, y2 - 34, { t: tl(), b: 1 }); letra(R.c3, O.x, y3 - 38, { t: tl(), b: 1 });
      cuentas();
    },
    fin() { grafica(2); }
  };

  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: figuras en miniatura ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--ipn-${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ejes = l("M5 6V80H62", "tenue", 1.25);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      diodo: l("M6 48H20M42 48H58M42 36V60", "tinta", 2.5) + l("M20 36L42 48L20 60Z", "tinta", 2.5) + l("M10 74Q24 62 38 74T58 74", "guinda", 2),
      rect: l("M4 50H60", "tenue", 1.25) + l("M4 50Q14 26 24 50T44 50T60 50", "guinda", 1.8) + l("M4 50H24Q34 14 44 50H60", "azul", 2.5) + l("M4 50H24Q34 26 44 50H60", "tinta", 3.5),
      media: ejes + l("M5 80Q14 26 23 80H35Q44 26 53 80H62", "azul", 2) + l("M5 56H62", "tinta", 3.5),
      corte: ejes + l("M5 80C12 80 14 34 28 32L44 32C50 32 54 66 62 76", "tinta", 3.5) + l("M5 80C18 80 28 50 44 40C52 46 56 64 62 74", "tenue", 2, "4 3")
    }[k]}</svg>`;
  }

  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
