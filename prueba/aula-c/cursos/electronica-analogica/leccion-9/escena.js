/* La lección: un pasaaltas activo seguido de un pasabajas activo.
   v_entr = guinda y delgada; v_1 = azul; v_sal = tinta y gruesa.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l9", { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { f: 130, f2: 500, corrida: 0 }, V = { ...INI, agarre: 0 };
  /* Alto que ocupa el circuito bajo la gráfica: [teléfono, escritorio]. */
  const ACT1 = [140, 194], CAS = [136, 178], BLQ = [96, 148];
  const BAJO = { problema: ACT1, ventana: CAS, aisla: CAS, segunda: BLQ, producto: BLQ, completa: BLQ, ejercicio: BLQ, cerca: BLQ, juntos: BLQ, ganancia: CAS, decide: [30, 178] };

  /* ── Pasos ── */
  function entrar() { Object.assign(V, INI); if (p().id === "cerca" && hecho("cerca")) V.f2 = 100; document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { ventana: () => lo > 20 || hi < 800, cerca: () => lo > 105 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  const salio = (k) => `${k === 2 ? n(SIM.corridas[2].ruido, 3) : cent(k === 1 ? SIM.corridas[1].senal : SIM.corridas[0].amplitud)} V`;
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
  function pares() {
    const T = G.pares, s = S(), h = s.hecho ? 2 : s.h || 0;
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.par, T.cortes, T.senal, T.mov, T.ruido].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${M.pares.map((par, k) => {
      const [f1, f2] = M.cortes(par);
      return `<tr>${td(`${par[0]}, ${par[1]} µF`)}${td(`${n(f1, 0)} / ${n(f2, 0)} Hz`)}${td(cent(M.parte(100, f1, f2)))}${td(`${cent(M.movimiento(f1, f2))} V`)}${td(k !== 1 || h >= 1 ? `${cent(M.ruido(f1, f2))} V` : T.falta)}</tr>`;
    }).join("")}</tbody></table>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (q.id === "completa" && s.k > 0) || (s.hecho && q.id === "decide");
    let h = `<div class="texto${s.k || (s.h && !hueco().texto) || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par((hueco().texto || q.texto).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones && !q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.id === "decide") h += pares();
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/pasabanda.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_1, v_sal, f_1, f_2 y parte_1 se escriben con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_|parte_)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(√])/g, "\u00a0$1\u00a0").replace(/√\([^()]*(?:\([^()]*\)[^()]*)*\)(?:²\))?/g, (x) => x.replace(/ /g, "\u00a0")).replace(/R4 · C2/g, "R4\u00a0·\u00a0C2").replace(/R1 · C1/g, "R1\u00a0·\u00a0C1").replace(/(f|f_1|f_2) ÷ (f|f_1|f_2)(?![\w])/g, "$1\u00a0÷\u00a0$2").replace(/(parte|[vf])_(sal|entr|m|c|C|1|2)(?![a-z\d])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda1" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  const f1v = M.corte(10, .47), f2v = M.corte(10, .033);
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, k = s.k || 0, d = (...x) => x.filter(Boolean).join(" "), dat = dato();
    const t = {
      problema: () => d(F.problema, ok && F.problemaSale),
      ventana: () => llena(F.ventana, { f: n(V.f, 0), a: cent(5 * M.alta(V.f, f1v)), b: cent(5 * M.parte(V.f, f1v, f2v)) }),
      aisla: () => F.aisla,
      segunda: () => d(F.segunda, ok && F.segundaSale),
      producto: () => F.producto,
      completa: () => d(F.completa, k >= 3 && F.completaPaso, ok && F.completaSale),
      ejercicio: () => d(llena(F.ejercicio, dat), ok && llena(F.ejercicioSale, dat)),
      cerca: () => llena(F.cerca, { f: n(V.f2, 0), c: cent(M.cima(100, V.f2)) }),
      juntos: () => (ok ? F.juntosSale : F.juntos),
      ganancia: () => d(F.ganancia, ok && F.gananciaSale),
      decide: () => d(F.decide, ok && F.decideSale),
      recuerda1: () => (ok ? F.recuerda1Sale : F.oculta),
      recuerda2: () => F.recuerda2,
      simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes),
      fin: () => llena(F.sim, { n: 2 })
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
    s.err = null; s.sol = false; if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().bien; sigueHueco(); s.paso = t; actualiza(); const x = hueco().campo; (x ? $("in-" + x.k) : document.querySelector("[data-op]")).focus({ preventScroll: true }); $("panel").scrollTop = 0; return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) {
      let sigue = 0; if (falta()) s.antes = 1; else { s.op = o; s.paso = ""; if (!hueco().opciones.find((x) => x.id === o).bien) s.hecho = false; else if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().opciones.find((x) => x.id === o).r; sigueHueco(); s.op = null; sigue = 1; s.paso = t; } else lograr(); }
      if (sigue) { actualiza(); $("panel").scrollTop = 0; (document.querySelector("#cuerpo [data-op],#cuerpo input"))?.focus({ preventScroll: true }); } else { actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input,#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); (sig || document.querySelector("#cuerpo form,#cuerpo .opciones"))?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas ── y, y0: arriba y abajo de la gráfica; yc: el cable del circuito */
  let O = {}, cajas = [], sucio = true, previo = 0;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 44 : 56, u = L.w - x - 28, y = m ? 54 : 66, b = BAJO[p().id], alto = b ? b[m ? 0 : 1] : m ? 58 : 110, y0 = L.h - alto;
    O = { m, x, u, y, y0, yc: y0 + (m ? 46 : 70), fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${b ? L.h - 32 : y0 + 44}px);width:${u}px`; sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V", "f_1 = 34 Hz", "parte_1". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /(parte|[vf])_(sal|entr|m|c|C|1|2)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  function letra(s, x, y, o = {}) {
    if (!s) return; const q = mide(s, o); let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.max(2, Math.min(x0, L.w - q.a - 2)); const k = { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Ejes numerados ── */
  function plano(o) {
    const { x0, x1, y0, y1, rx, ry } = o, X = (t) => x0 + (x1 - x0) * (t - rx[0]) / (rx[1] - rx[0]), Y = (v) => y1 - (y1 - y0) * (v - ry[0]) / (ry[1] - ry[0]), hilo = (a, b, c, d) => raya([[a, b], [c, d]], 1, "linea");
    const alto = Y(0) - Y(o.cy), salto = alto < 9 ? 5 : alto < 19 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 34 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) { hilo(x0, Y(k * o.cy), x1, Y(k * o.cy)); if (k % salto === 0 && !o.mudoY) letra(n(k * o.cy, 2), x0 - 10, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0, t: 14 }); }
    for (let k = 0; k <= ultX; k++) { hilo(X(k * o.cx), y0, X(k * o.cx), y1); if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 16)), y1 + 14, { al: "right", c: "tenue", t: 14 }); else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 46 : 52) + (o.ux === R.Hz ? 14 : 0)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue", t: 14 }); } }
    raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta"); raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, o.uyIzq ? x0 - (O.m ? 36 : 46) : x0 - 10, y0 - 17, { al: o.uyIzq ? "left" : "right", c: "tenue", t: 14 }); return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 18, y]], w, col, d); const k = letra(s, x + 23, y, { t: O.m ? 14 : 16, b: 1, c: col }); x = k.x + k.w + (O.m ? 10 : 20); } }
  const ENT = [R.entra, "guinda", 2], V1L = [R.v1, "azul", 2.5], SAL = [R.sale, "tinta", 4.5], ley = (...a) => leyenda(O.m ? 15 : 22, a);
  function traza(q, f, w, col, d, xIni = q.x0, xFin = q.x1) { const pts = []; for (let x = xIni; x <= xFin + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }

  /* ── Circuitos ── */
  function zig(p0, p1, c = "tinta", z = O.m ? 4.5 : 6.5) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 7 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 13 : 19))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.5, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 6]], 2, "tinta"); [8, 5, 2].forEach((w, k) => raya([[x - w, y + 6 + k * 3.5], [x + w, y + 6 + k * 3.5]], 1.8, "tinta")); }
  function capH(x, y, c = "tinta") { const w = O.m ? 8 : 11, s = O.m ? 2.5 : 3.5; for (const k of [-s, s]) raya([[x + k, y - w], [x + k, y + w]], 3, c); return s; }
  function opamp(xa, tw, yc, th, q) {
    const xb = xa + tw; g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2; g.strokeStyle = K.tono("tinta"); g.stroke();
    fuente(O.m ? 11 : 14, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("−", xa + (O.m ? 6 : 9), yc - q); g.fillText("+", xa + (O.m ? 6 : 9), yc + q);
    raya([[xa, yc + q], [xa - (O.m ? 7 : 10), yc + q]], 2, "tinta"); tierra(xa - (O.m ? 7 : 10), yc + q); return xb;
  }
  /* Pasaaltas activo de una sola etapa (paso 1). */
  function activo1(o = {}) {
    const m = O.m, W = Math.min(O.u, 420), xi = O.x + (O.u - W) / 2 + (m ? 10 : 18), xo = xi + W - (m ? 52 : 76), xp = xi + (xo - xi) * .5, ya = o.y || O.y0 + (m ? 40 : 50), ys = ya + (m ? 26 : 38), t = { t: m ? 14 : 16 };
    const tw = m ? 30 : 42, th = m ? 19 : 28, q = m ? 8 : 12, yi = ys + (m ? 14 : 22), yc = yi + q, xa = xp + (m ? 18 : 28), xk = xi + (xp - xi) * .25, s = capH(xk, ys);
    raya([[xi, ys], [xk - s, ys]], 2, "tinta"); raya([[xk + s, ys], [xk + 3 * s, ys]], 2, "tinta"); zig([xk + 3 * s, ys], [xp, ys]); raya([[xp, ys], [xp, ya]], 2, "tinta"); zig([xp, ya], [xo, ya]); raya([[xo, ya], [xo, yc]], 2, "tinta");
    raya([[xp, ys], [xp, yi], [xa, yi]], 2, "tinta"); const xb = opamp(xa, tw, yc, th, q); raya([[xb, yc], [xo + (m ? 12 : 18), yc]], 2, "tinta");
    nodo(xp, ys); nodo(xo, yc); borne(xi, ys); borne(xo + (m ? 12 : 18), yc);
    letra("v_entr", xi, ys - (m ? 14 : 18), { ...t, b: 1, al: "center" }); letra("v_sal", xo + (m ? 18 : 25), yc, { ...t, b: 1 });
    letra(o.c1 || "0.47 µF", xk, ys + (m ? 18 : 23), { ...t, al: "center" }); letra(o.r1 || "10 kΩ", (xk + 3 * s + xp) / 2, ys - (m ? 14 : 18), { ...t, al: "center" }); letra(o.r2 || "200 kΩ", (xp + xo) / 2, ya - (m ? 13 : 17), { ...t, al: "center" });
  }
  /* Dos etapas activas en cascada: C1 + R1 -> op amp 1 (R2 arriba) -> v_1 -> R3 -> op amp 2 (R4 || C2) -> v_sal. */
  function cascada(o = {}) {
    const m = O.m, xL = m ? 14 : 24, W = L.w - 2 * xL, X = (u) => xL + u * W, t = { t: m ? 14 : 16 };
    const ya = o.y || O.y0 + (m ? 43 : 50), ys = ya + (m ? 30 : 38), q = m ? 7.5 : 10.5, yi = ys + (m ? 12.5 : 16), yc = yi + q, tw = m ? 25 : 34, th = m ? 15 : 21;
    const xi = X(.04), xk1 = X(.12), xr1 = X(.16), xp1 = X(.29), xa1 = X(.33), xo1 = X(.46), xv1 = X(.495), xr3 = X(.53), xp2 = X(.66), xa2 = X(.70), xo2 = X(.85), xsal = X(.89);
    const s1 = capH(xk1, ys, o.resaltaC1 ? "guinda" : "tinta");
    raya([[xi, ys], [xk1 - s1, ys]], 2, "tinta"); raya([[xk1 + s1, ys], [xr1, ys]], 2, "tinta"); zig([xr1, ys], [xp1, ys]);
    raya([[xp1, ys], [xp1, ya]], 2, "tinta"); zig([xp1, ya], [xo1, ya]); raya([[xo1, ya], [xo1, yc]], 2, "tinta");
    raya([[xp1, ys], [xp1, yi], [xa1, yi]], 2, "tinta"); const xb1 = opamp(xa1, tw, yc, th, q);
    const colU = o.aisla ? "azul" : "tinta";
    raya([[xb1, yc], [xv1, yc], [xr3, yc], [xr3, ys]], o.aisla ? 3 : 2, colU); zig([xr3, ys], [xp2, ys], colU);
    zig([xp2, ys], [xo2, ys]); const xm2 = (xp2 + xo2) / 2, s2 = capH(xm2, ya);
    raya([[xp2, ys], [xp2, ya], [xm2 - s2, ya]], 2, "tinta"); raya([[xm2 + s2, ya], [xo2, ya], [xo2, yc]], 2, "tinta");
    raya([[xp2, ys], [xp2, yi], [xa2, yi]], 2, "tinta"); const xb2 = opamp(xa2, tw, yc, th, q); raya([[xb2, yc], [xsal, yc]], 2, "tinta");
    nodo(xp1, ys); nodo(xo1, yc); nodo(xv1, yc, "azul", 4.5); nodo(xp2, ys); nodo(xo2, ys); nodo(xo2, yc); borne(xi, ys); borne(xsal, yc);
    letra("v_entr", xi + (m ? 6 : 4), ys - (m ? 14 : 18), { ...t, b: 1, al: "center" });
    letra(o.c1 || "0.47 µF", xk1, ys + (m ? 17 : 21), { ...t, al: "center", c: o.resaltaC1 ? "guinda" : "tinta", b: o.resaltaC1 });
    letra(o.r1 || "10 kΩ", (xr1 + xp1) / 2, ys - (m ? 14 : 18), { ...t, al: "center" });
    letra(o.r2 || "10 kΩ", (xp1 + xo1) / 2, ya - (m ? 12 : 15), { ...t, al: "center" });
    letra("v_1", xv1, yc + (m ? 16 : 20), { ...t, b: 1, c: "azul", al: "center" });
    letra(o.r3 || "10 kΩ", (xr3 + xp2) / 2, ys - (m ? 14 : 18), { ...t, al: "center", c: colU, b: o.aisla });
    letra(o.c2 || "0.033 µF", xm2, ya - (m ? 12 : 15), { ...t, al: "center" });
    letra(o.r4 || "10 kΩ", xm2, ys - (m ? 13 : 16), { ...t, al: "center" });
    letra("v_sal", xsal + 6, yc, { ...t, b: 1, al: "left" });
    if (o.topes) { letra(R.tope, (xa1 + xb1) / 2 + 10, yc + th + (m ? 20 : 24), { ...t, c: "tenue", al: "center" }); letra(R.tope, (xa2 + xb2) / 2 + 10, yc + th + (m ? 20 : 24), { ...t, c: "tenue", al: "center" }); }
  }
  /* Dos bloques con v_1 en medio, para los pasos donde se dan directamente f_1 y f_2. */
  function bloques2(s1, s2, y = O.yc + (O.m ? 6 : 12)) {
    const m = O.m, w = m ? 126 : 160, h = m ? 32 : 42, sep = m ? 34 : 50, total = 2 * w + sep, t = { t: m ? 14 : 16 }, x0 = O.x + (O.u - total) / 2;
    raya([[x0 - (m ? 14 : 22), y], [x0, y]], 2, "tinta"); borne(x0 - (m ? 14 : 22), y); letra("v_entr", x0 - (m ? 14 : 22), y - (m ? 15 : 19), { ...t, b: 1, al: "center" });
    raya([[x0, y - h / 2], [x0 + w, y - h / 2], [x0 + w, y + h / 2], [x0, y + h / 2], [x0, y - h / 2]], 2, "tinta"); letra(s1, x0 + w / 2, y, { ...t, al: "center" });
    const xm = x0 + w + sep / 2, x2 = x0 + w + sep; raya([[x0 + w, y], [x2, y]], 2, "tinta"); nodo(xm, y, "azul", 4.5); letra("v_1", xm, y - (m ? 14 : 18), { ...t, b: 1, c: "azul", al: "center" });
    raya([[x2, y - h / 2], [x2 + w, y - h / 2], [x2 + w, y + h / 2], [x2, y + h / 2], [x2, y - h / 2]], 2, "tinta"); letra(s2, x2 + w / 2, y, { ...t, al: "center" });
    const xf = x2 + w + (m ? 14 : 22); raya([[x2 + w, y], [xf, y]], 2, "tinta"); borne(xf, y); letra("v_sal", xf, y - (m ? 15 : 19), { ...t, b: 1, al: "center" });
  }

  /* ── Gráficas ── */
  const tiempo = (tf, ct, ry, cy = 2) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, tf], ry, cx: ct, cy, ux: R.ms, uy: "V" });
  const enT = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  const frecuencia = (ym, cy, uy, xm = 1000, cx = O.m ? 250 : 200) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, xm], ry: [0, ym], cx, cy, ux: R.Hz, uy, uyIzq: 1 });
  const enF = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  const barra = (q, f, v, w, col, dx = 0) => raya([[q.X(f) + dx, q.Y(0)], [q.X(f) + dx, q.Y(v)]], w, col);
  function corteV(q, fc, ym, col = "tenue", etq = "") {
    const x = q.X(fc); raya([[x, q.Y(0)], [x, q.Y(ym)]], 1.75, col, [5, 5]);
    if (etq) letra(etq, x + 6, q.Y(ym * .86), { t: O.m ? 14 : 16, b: 1, c: col });
  }

  /* ── Asas: lo ámbar se arrastra ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 14 : 19, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(21, 0), q(21 + l, 0)], 2.5, "ambar", [1, 6]); raya([q(15 + l, -6), q(22 + l, 0), q(15 + l, 6)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); if (s.err === "mover") s.err = null; describir(); sucio = true; }, suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  const asa = (k, x, y, o) => K.asa(k, x, y, { llama: !S().movio, suelta, ...o });

  /* Lo que dio ngspice. */
  function grafica(k) {
    const c = SIM.corridas[k], q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: L.h - (O.m ? 26 : 64), rx: [0, [19, 20, 4][k]], ry: [[-7, 7], [-4, 4], [-4, 4]][k], cx: [5, 5, 1][k], cy: [2, 1, 1][k], ux: R.ms, uy: "V" });
    ley(ENT, SAL); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 1.75, "guinda"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), 3.5, "tinta"); g.restore(); cuentas();
  }
  const oculta = () => { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); };

  const E = {
    problema() {
      const ok = S().hecho, q = tiempo(20, O.m ? 5 : 4, [-6, 6], 2), f = enT(q), fc = f1v;
      ley(ENT, ...(ok ? [SAL] : []));
      traza(q, (z) => M.suma(M.mezclaProblema, f(z)), 2, "guinda");
      if (ok) traza(q, (z) => M.suma(M.mezclaProblema, f(z), { f1: fc, g: -20 }), 3, "tinta");
      activo1(); cuentas();
    },
    ventana() {
      const s = S(), ok = s.hecho, q = frecuencia(6, 1, R.amplitud), f = enF(q), v1 = 5 * M.alta(V.f, f1v), vs = 5 * M.parte(V.f, f1v, f2v);
      ley([R.entra, "guinda", 2, [6, 5]], V1L, SAL);
      raya([[q.x0, q.Y(5)], [q.x1, q.Y(5)]], 1.75, "guinda", [6, 5]);
      if (ok) traza(q, (x) => 5 * M.parte(f(x), f1v, f2v), 4.5, "tinta");
      else if (s.movio) traza(q, (x) => 5 * M.parte(f(x), f1v, f2v), 4, "tinta", undefined, q.X(s.lo ?? V.f), q.X(s.hi ?? V.f));
      barra(q, V.f, v1, 5, "azul", -5); barra(q, V.f, vs, 6, "tinta", 4);
      const x = q.X(V.f), y = q.Y(vs); if (!s.movio) { punta(x, y, 0); punta(x, y, Math.PI); }
      cascada(); cuentas(llena(R.lecturaF, { f: n(V.f, 0), a: cent(v1), b: cent(vs) }));
      const pone = (v) => { V.f = K.lim(Math.round(v / 10) * 10, 10, 1000); recorre(V.f, INI.f); };
      asa("frec", x, y, { etiqueta: G.asas.frec, min: 10, max: 1000, valor: V.f, paso: 20, texto: llena(G.asas.frecV, { f: n(V.f, 0), a: cent(v1), b: cent(vs) }), inicia: () => { V.agarre = V.f; }, mover: (dx) => pone(V.agarre + dx / (q.X(1) - q.X(0))), poner: pone });
    },
    aisla() {
      const q = frecuencia(6, 1, R.amplitud), f = enF(q);
      ley([R.entra, "guinda", 2, [6, 5]], SAL);
      raya([[q.x0, q.Y(5)], [q.x1, q.Y(5)]], 1.75, "guinda", [6, 5]);
      traza(q, (x) => 5 * M.parte(f(x), f1v, f2v), 4.5, "tinta");
      corteV(q, f1v, 5, "azul", llena(R.f1, { f: 34 })); corteV(q, f2v, 5, "tenue", llena(R.f2, { f: 482 }));
      cascada({ aisla: 1 }); cuentas();
    },
    segunda() {
      const ok = S().hecho, q = frecuencia(6, 1, R.amplitud, 400, 100), f = enF(q), vs = 4 * Math.SQRT1_2;
      ley(ENT, V1L, SAL);
      corteV(q, 150, 5.2, "tenue"); corteV(q, 200, 5.2, "tenue");
      if (ok) traza(q, (x) => 5 * M.parte(f(x), 150, 200), 3.5, "tinta");
      barra(q, 200, 5, 6, "guinda", -16); barra(q, 200, 4, 6, "azul", 0);
      if (ok) barra(q, 200, vs, 7, "tinta", 16); else letra(R.falta, q.X(200) + 16, q.Y(1.2), { t: tl(), b: 1, al: "center" });
      bloques2(llena(R.alta, { f: 150 }), llena(R.baja, { f: 200 })); cuentas();
    },
    producto() {
      const q = frecuencia(6, 1, R.amplitud, 400, 100), f = enF(q), vs = 4 * Math.SQRT1_2;
      ley(ENT, V1L, SAL);
      traza(q, (x) => 5 * M.parte(f(x), 150, 200), 3.5, "tinta");
      barra(q, 200, 5, 6, "guinda", -16); barra(q, 200, 4, 6, "azul", 0); barra(q, 200, vs, 7, "tinta", 16);
      bloques2(llena(R.alta, { f: 150 }), llena(R.baja, { f: 200 })); cuentas();
    },
    completa() {
      const s = S(), ok = s.hecho, k = s.k || 0, q = frecuencia(1, .2, R.parte, 400, 100), f = enF(q);
      corteV(q, 150, 1, "tenue"); corteV(q, 250, 1, "tenue");
      if (ok) traza(q, (x) => M.parte(f(x), 150, 250), 4.5, "tinta");
      if (k >= 3 || ok) { const p0 = M.parte(100, 150, 250); barra(q, 100, p0, 5, "azul"); nodo(q.X(100), q.Y(p0), "azul", 5); }
      if (ok) { const p1 = M.parte(200, 150, 250); barra(q, 200, p1, 6, "tinta"); nodo(q.X(200), q.Y(p1), "tinta", 5.5); }
      else letra(R.falta, q.X(200) + 12, q.Y(.45), { t: tl(), b: 1 });
      bloques2(llena(R.alta, { f: 150 }), llena(R.baja, { f: 250 })); cuentas();
    },
    ejercicio() {
      const ok = S().hecho, c = caso(), q = frecuencia(6, 1, R.amplitud, 400, 100), f = enF(q);
      ley([R.entra, "guinda", 2, [6, 5]], ...(ok ? [SAL] : []));
      raya([[q.x0, q.Y(c.A)], [q.x1, q.Y(c.A)]], 1.75, "guinda", [6, 5]);
      corteV(q, c.f1, c.A, "tenue"); corteV(q, c.f2, c.A, "tenue");
      if (ok) { const vs = c.A * M.parte(c.f, c.f1, c.f2); traza(q, (x) => c.A * M.parte(f(x), c.f1, c.f2), 4.5, "tinta"); barra(q, c.f, vs, 6, "tinta"); nodo(q.X(c.f), q.Y(vs), "tinta", 5.5); }
      else letra(R.falta, q.X(c.f), q.Y(c.A * .45), { t: tl(), b: 1, al: "center" });
      bloques2(llena(R.alta, { f: c.f1 }), llena(R.baja, { f: c.f2 })); cuentas();
    },
    cerca() {
      const s = S(), q = frecuencia(1, .2, R.parte, 600, O.m ? 150 : 100), f = enF(q), cm = M.cima(100, V.f2), fc = M.fcima(100, V.f2);
      ley([R.p1, "azul", 2.25, [7, 5]], [R.p2, "guinda", 2.25, [3, 5]], [R.prod, "tinta", 4.5]);
      traza(q, (x) => M.alta(f(x), 100), 2.25, "azul", [7, 5]);
      traza(q, (x) => M.baja(f(x), V.f2), 2.25, "guinda", [3, 5]);
      traza(q, (x) => M.parte(f(x), 100, V.f2), 4.5, "tinta");
      nodo(q.X(fc), q.Y(cm), "tinta", 5);
      const x = q.X(V.f2), y = q.Y(Math.SQRT1_2); raya([[x, q.Y(0)], [x, y]], 1.75, "guinda", [4, 4]);
      if (!s.movio) punta(x, y, Math.PI);
      bloques2(llena(R.alta, { f: 100 }), llena(R.baja, { f: n(V.f2, 0) }));
      cuentas(llena(R.lecturaC, { f: n(V.f2, 0), c: cent(cm) }));
      const pone = (v) => { V.f2 = K.lim(Math.round(v / 10) * 10, 100, 500); recorre(V.f2, INI.f2); };
      asa("corte2", x, y, { etiqueta: G.asas.corte2, min: 100, max: 500, valor: V.f2, paso: 20, texto: llena(G.asas.corte2V, { f: n(V.f2, 0), c: cent(cm) }), inicia: () => { V.agarre = V.f2; }, mover: (dx) => pone(V.agarre + dx / (q.X(1) - q.X(0))), poner: pone });
    },
    juntos() {
      const ok = S().hecho, q = frecuencia(1, .2, R.parte, 600, O.m ? 150 : 100), f = enF(q);
      ley([R.p1, "azul", 2.25, [7, 5]], [R.p2, "guinda", 2.25, [3, 5]], ...(ok ? [[R.prod, "tinta", 4.5]] : []));
      traza(q, (x) => M.alta(f(x), 100), 2.25, "azul", [7, 5]);
      traza(q, (x) => M.baja(f(x), 100), 2.25, "guinda", [3, 5]);
      nodo(q.X(100), q.Y(Math.SQRT1_2), "azul", 4.5);
      if (ok) { traza(q, (x) => M.parte(f(x), 100, 100), 4.5, "tinta"); nodo(q.X(100), q.Y(.5), "tinta", 5.5); }
      else letra(R.falta, q.X(100) + 14, q.Y(.36), { t: tl(), b: 1 });
      bloques2(llena(R.alta, { f: 100 }), llena(R.baja, { f: 100 })); cuentas();
    },
    ganancia() {
      const ok = S().hecho, q = frecuencia(2.4, .4, R.amplitud), f = enF(q), f2g = M.corte(20, .015);
      corteV(q, f1v, 2, "azul");
      if (ok) { traza(q, (x) => 2 * M.parte(f(x), f1v, f2g), 4.5, "tinta"); corteV(q, f2g, 2, "tinta", llena(R.f2, { f: 531 })); }
      cascada({ r2: "100 kΩ", r4: "20 kΩ", c2: "0.015 µF" }); cuentas();
    },
    decide() {
      const ok = S().hecho, q = frecuencia(1, .2, R.parte), f = enF(q), mx = q.X(100);
      raya([[mx, q.Y(.8)], [mx, q.Y(1)]], O.m ? 7 : 9, "guinda"); raya([[mx - 9, q.Y(.8)], [mx + 9, q.Y(.8)]], 2.5, "guinda");
      letra(R.meta, mx + (O.m ? 30 : 12), q.Y(1) - 10, { t: O.m ? 14 : 16, b: 1, c: "guinda" });
      if (ok) M.pares.forEach((par, k) => { const [fa, fb] = M.cortes(par); traza(q, (x) => M.parte(f(x), fa, fb), k === 1 ? 4.5 : 2, k === 1 ? "tinta" : "tenue", k !== 1 && [7, 5]); });
      if (!O.m) cascada({ c1: ok ? "0.47 µF" : "C1 = ?", r2: "100 kΩ", r4: "20 kΩ", c2: ok ? "0.033 µF" : "C2 = ?" });
      cuentas();
    },
    recuerda1() {
      if (!S().hecho) return oculta();
      const q = frecuencia(5, 1, R.amplitud, 600, O.m ? 150 : 100), f = enF(q);
      ley([R.entra, "guinda", 2, [6, 5]], SAL);
      raya([[q.x0, q.Y(4)], [q.x1, q.Y(4)]], 1.75, "guinda", [6, 5]);
      traza(q, (x) => 4 * M.parte(f(x), 300, 300), 4.5, "tinta");
      barra(q, 300, 2, 6, "tinta"); nodo(q.X(300), q.Y(2), "tinta", 5.5); cuentas();
    },
    recuerda2() {
      cascada({ y: L.h / 2 - (O.m ? 38 : 48), r2: "100 kΩ", r4: "20 kΩ", resaltaC1: 1, topes: 1 }); cuentas();
    },
    simulador() {
      if (S().hecho) return grafica(V.corrida);
      if (O.m) {
        letra(R.c1, O.x - 24, 18, { t: 14, b: 1 }); bloques2("159 Hz", "159 Hz", 52);
        letra(R.c23, O.x - 24, 92, { t: 14, b: 1 }); cascada({ y: 122, r2: "100 kΩ", r4: "20 kΩ" });
      } else {
        letra(R.c1, 24, 38, { t: 14, b: 1 }); cascada({ y: 84, c1: "0.1 µF", c2: "0.1 µF" });
        letra(R.c23, 24, 290, { t: 14, b: 1 }); cascada({ y: 336, r2: "100 kΩ", r4: "20 kΩ" });
      }
      cuentas();
    },
    fin() { grafica(1); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas figuras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--ipn-${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ejes = l("M5 8V80H60", "tenue", 1.25);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      banda: ejes + l("M5 80C10 34 20 22 32 22S52 46 60 66", "tinta", 4) + l("M16 80V30M46 80V36", "azul", 1.5, "3 3"),
      producto: ejes + l("M18 80V18", "guinda", 4) + l("M32 80V32", "azul", 4) + l("M46 80V46", "tinta", 4.5),
      cerca: ejes + l("M5 80C12 36 30 22 60 20", "azul", 2, "4 3") + l("M5 20C24 22 42 44 60 72", "guinda", 2, "3 3") + l("M5 80C14 54 22 50 30 50S48 64 60 76", "tinta", 4),
      orden: l("M4 44H12M18 44H24M12 36V52M18 36V52", "guinda", 2.5) + l("M24 30H42V58H24ZM42 44H46M46 30H60V58H46Z", "tinta", 2)
    }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
