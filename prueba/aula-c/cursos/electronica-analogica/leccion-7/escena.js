/* La lección: el capacitor persigue a la entrada a través de R. Altura = voltaje.
   v_entr = guinda y delgada; v_sal = tinta y gruesa; separación (voltaje de R) = azul.
   Tres vistas: contra el tiempo, triángulo de amplitudes y curva contra frecuencia.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l7", { llena, esc, par } = Lecciones, GR = Math.PI / 180, F0 = 500 / Math.PI;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { t: .5, T: 20, th: 25, fi: 25, r1: 10, fc: 120, corrida: 0 }, V = { ...INI, agarre: 0 };
  /* Alto que ocupa el circuito bajo la gráfica: [teléfono, escritorio]. */
  const RC = [122, 190], ACT = [152, 232], BAJO = { llena: RC, rapido: RC, mezcla: RC, flechas: RC, corte: [58, 190], metodo: [58, 190], completa: RC, factor: [58, 190], ejercicio: [58, 190], carga: RC, activo: ACT, decide: ACT };

  /* ── Pasos ── */
  function entrar() { Object.assign(V, INI); if (p().id === "corte" && hecho("corte")) V.fi = 45; document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { llena: () => hi < 3, rapido: () => lo > 3, flechas: () => hi - lo < 180, corte: () => Math.abs(V.fi - 45) > 1, activo: () => lo > 7 || hi < 14, etapa: () => lo > 100 || hi < 150 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, salio = (k) => `${cent(k === 2 ? SIM.corridas[2].ruido : SIM.corridas[k].amplitud)} V`;
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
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
    const T = G.capacitores, s = S(), ok = s.hecho, h = s.h || 0; return `<table aria-label="${T.nombre}"><thead><tr>${[T.c, T.fc, T.senal, T.ruido].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${M.capacitores.map((c, k) => { const f = M.corte(20, c); return `<tr>${td(`${c} µF`)}${td(`${n(f, 0)} Hz`)}${td(cent(M.parte(100, f)))}${td(ok || h >= k ? cent(M.parte(1000, f)) : T.falta)}</tr>`; }).join("")}</tbody></table>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && ["metodo", "simulador"].includes(q.id)) || (s.hecho && ["recuerda", "decide"].includes(q.id));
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
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/pasabajas.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|de R|de C)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVΩF)]) ([÷·+−]) (?=[\d(√])/g, "\u00a0$1\u00a0").replace(/√\([^()]*(?:\([^()]*\)[^()]*)*\)(?:²\))?/g, (x) => x.replace(/ /g, "\u00a0")).replace(/6\.28 · A · f/g, "6.28\u00a0·\u00a0A\u00a0·\u00a0f").replace(/R · C/g, "R\u00a0·\u00a0C").replace(/R2 · C/g, "R2\u00a0·\u00a0C").replace(/f ÷ f_c/g, "f\u00a0÷\u00a0f_c").replace(/([vf])_(sal|entr|m|c)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  const lados = (r, A) => { const a = A / Math.hypot(1, r); return [a, a * r]; }, Fc = (id) => { const c = M.casos[id]; return M.corte(c.R2 || c.R, c.C); };
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, k = s.k || 0, h = s.h || 0, c = caso(), d = (...x) => x.filter(Boolean).join(" "), que = (q) => !ok && llena(F.falta, { q });
    const tri = (r, A) => { const [a, b] = lados(r, A); return llena(F.triangulo, { a: cent(a), b: cent(b), c: n(A) }); }, metas = (r) => llena(F.metas, { r });
    const t = { repaso: () => d(F.repaso, que(F.corriente)), llena: () => d(llena(F.llena, { t: n(V.t), v: cent(M.lleno(5, V.t, 1)) }), F.rc), rapido: () => d(llena(F.onda, { f: n(1000 / V.T, 0) }), llena(F.sale, { a: dec(5 * M.parte(1000 / V.T, F0)) }), F.rc), mezcla: () => d(F.mezcla, ok && F.mezclaSale, F.rc),
      flechas: () => { const [a, b, e] = giro(); return llena(F.flechas, { a: dec(a), b: dec(b), c: dec(e) }); }, corte: () => tri(Math.tan(V.fi * GR), 5), metodo: () => d(tri(1, 5), F.rc), completa: () => d(F.completa, F.rc, que(F.fc)),
      factor: () => (ok ? tri(2, 5) : k ? tri(.75, 5) : llena(F.soloArco, { v: 5 })), ejercicio: () => (ok ? tri(c.f / c.fc, c.A) : llena(F.soloArco, { v: c.A })), carga: () => d(F.curva, ok && F.curvaCarga, F.rcCarga, que(F.amp)),
      activo: () => d(!h ? llena(F.curvaActivo, { a: cent(20 / V.r1), f: 159 }) : ok ? llena(F.curvaActivo, { a: 4, f: 398 }) : F.vacia, F.activo), decide: () => d(metas(1000), ok && F.tres, F.activo), etapa: () => d(metas(500), llena(F.etapa, etapaV())),
      recuerda: () => (ok ? F.activo : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes), fin: () => llena(F.sim, { n: 3 }) };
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
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 42 : 54, u = L.w - x - (m ? 14 : 20), y = m ? 40 : 60, b = BAJO[p().id], alto = b ? b[m ? 0 : 1] : m ? 58 : 110, y0 = L.h - alto;
    O = { m, x, u, y, y0, yc: y0 + (m ? 50 : 74), fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${b ? L.h - 34 : y0 + 44}px);width:${u}px`; sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /([vf])_(sal|entr|m|c)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  function letra(s, x, y, o = {}) {
    if (!s) return; const q = mide(s, o); let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.min(x0, L.w - q.a - 2); const k = { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Ejes numerados ── o: x0, x1, y0 (arriba), y1 (abajo), rx, ry (rangos), cx, cy (paso), ux, uy (unidades) */
  function plano(o) {
    const { x0, x1, y0, y1, rx, ry } = o, X = (t) => x0 + (x1 - x0) * (t - rx[0]) / (rx[1] - rx[0]), Y = (v) => y1 - (y1 - y0) * (v - ry[0]) / (ry[1] - ry[0]), hilo = (a, b, c, d) => raya([[a, b], [c, d]], 1, "linea");
    const alto = (Y(0) - Y(o.cy)), salto = alto < 9 ? 5 : alto < 19 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 27 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) { hilo(x0, Y(k * o.cy), x1, Y(k * o.cy)); if (k % salto === 0 && !o.mudoY) letra(n(k * o.cy, 2), x0 - 8, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 }); }
    for (let k = 0; k <= ultX; k++) { hilo(X(k * o.cx), y0, X(k * o.cx), y1); if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 16)), y1 + 14, { al: "right", c: "tenue" }); else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 44 : 50) + (o.ux === R.Hz ? 14 : 0)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue" }); } }
    raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta"); raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, o.uyIzq ? x0 - (O.m ? 34 : 44) : x0 - 8, y0 - 18, { al: o.uyIzq ? "left" : "right", c: "tenue" }); return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x + 8; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 20, y]], w, col, d); const k = letra(s, x + 26, y, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 12 : 22); } }
  const ENT = [R.entra, "guinda", 2], SAL = [R.sale, "tinta", 4.5], SEP = [R.sep, "azul", 3], ley = (...a) => leyenda(O.y - (O.m ? 24 : 34), a);
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }

  /* ── Circuitos ── */
  function zig(p0, p1, c, z = O.m ? 5 : 7) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 9 : 14), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 16 : 22))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.5, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 8]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 8 + k * 4], [x + w, y + 8 + k * 4]], 2, "tinta")); }
  function condensador(x, y, y1) { const w = O.m ? 11 : 15, s = O.m ? 3 : 4, c = (y + y1) / 2; raya([[x, y], [x, c - s]], 2.25, "tinta"); raya([[x, c + s], [x, y1]], 2.25, "tinta"); for (const k of [-s, s]) raya([[x - w, c + k], [x + w, c + k]], 3, "tinta"); return c; }
  /* R en serie y C a tierra; con carga, otra resistencia a tierra. */
  function rc(o = {}) {
    const m = O.m, W = Math.min(O.u, o.carga ? 460 : 400), x0 = O.x + (O.u - W) / 2 + (m ? 26 : 34), x1 = x0 + W - (m ? 66 : 92), xc = x0 + (x1 - x0) * (o.carga ? .5 : .68), y = o.y || O.yc, yt = y + (m ? 34 : 50), t = { t: tl() };
    zig([x0, y], [xc, y], "tinta"); raya([[xc, y], [x1, y]], 2.25, "tinta"); const c = condensador(xc, y, yt); tierra(xc, yt); nodo(xc, y); if (o.carga) { const xr = x1 - (m ? 8 : 14); zig([xr, y], [xr, yt], "tinta"); tierra(xr, yt); nodo(xr, y); letra(R.carga, xr - (m ? 12 : 16), c, { ...t, al: "right" }); }
    borne(x0, y); borne(x1, y); letra("v_entr", x0 - 9, y, { ...t, b: 1, al: "right" }); letra("v_sal", x1 + 9, y, { ...t, b: 1 }); letra(llena(R.R, { r: o.r || 10 }), (x0 + xc) / 2, y - (m ? 16 : 22), { ...t, al: "center" }); letra(llena(R.C, { c: .1 }), xc - (m ? 18 : 24), c, { ...t, al: "right" });
  }
  /* Inversor de la lección 3 del módulo 1, con C junto a R2. Devuelve dónde empieza y acaba R1. */
  function activo(o = {}) {
    const m = O.m, W = Math.min(O.u, 440), xi = O.x + (O.u - W) / 2 + (m ? 10 : 20), xo = xi + W - (m ? 56 : 82), xp = xi + (xo - xi) * .4, ya = (o.y || O.y0 + (m ? 36 : 46)), ys = ya + (m ? 30 : 42), t = { t: tl() };
    const xa = xp + (m ? 26 : 34), tw = m ? 32 : 46, th = m ? 21 : 32, q = m ? 10 : 16, yi = ys + (m ? 23 : 38), yc = yi + q, xb = xa + tw, xm = (xp + xo) / 2, sp = m ? 3 : 4, pl = m ? 10 : 14;
    zig([xi, ys], [xp, ys], "tinta"); zig([xp, ys], [xo, ys], "tinta"); raya([[xp, ys], [xp, ya], [xm - sp, ya]], 2.25, "tinta"); raya([[xm + sp, ya], [xo, ya], [xo, yc]], 2.25, "tinta"); for (const k of [-sp, sp]) raya([[xm + k, ya - pl], [xm + k, ya + pl]], 3, "tinta");
    raya([[xp, ys], [xp, yi], [xa, yi]], 2.25, "tinta"); raya([[xb, yc], [xo + (m ? 12 : 18), yc]], 2.25, "tinta"); raya([[xa, yc + q], [xa - 13, yc + q]], 2.25, "tinta"); tierra(xa - 13, yc + q);
    g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); fuente(m ? 14 : 18, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("−", xa + (m ? 8 : 12), yi); g.fillText("+", xa + (m ? 8 : 12), yc + q);
    nodo(xp, ys); nodo(xo, ys); nodo(xo, yc); borne(xi, ys); borne(xo + (m ? 12 : 18), yc); letra("v_entr", xi - 9, ys, { ...t, b: 1, al: "right" }); letra("v_sal", xo + (m ? 20 : 27), yc, { ...t, b: 1 }); letra("v_m", xp - 8, yi + (m ? 11 : 4), { ...t, b: 1, al: "right" });
    letra(o.c || llena(R.C, { c: .05 }), xp - (m ? 8 : 12), ya, { ...t, al: "right" }); letra(o.r2 || llena(R.R2, { r: 20 }), (xb + xo) / 2, ys + (m ? 15 : 20), { ...t, al: "center" }); if (!o.sinR1) letra(llena(R.R1, { r: 10 }), (xi + xp) / 2 - (m ? 8 : 0), ys + (o.asa ? (m ? 30 : 40) : (m ? 16 : 22)), { ...t, al: "center" }); return { a: xi, b: xp, y: ys };
  }

  /* ── Contra el tiempo ── */
  const tiempo = (tf, ct, ry, x1 = O.fin) => plano({ x0: O.x, x1, y0: O.y, y1: O.y0, rx: [0, tf], ry, cx: ct, cy: 1, ux: R.ms, uy: "V" });
  const enT = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));

  /* ── Triángulo de amplitudes ── a lo largo, v_sal; a lo alto, la separación */
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .6, O.m ? 10 : 13), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }
  function triangulo(r, A = 5) {
    const s = Math.min(O.y0 - O.y - (O.m ? 14 : 8), O.u * .82), q = plano({ x0: O.x, x1: O.x + s, y0: O.y0 - s, y1: O.y0, rx: [0, 6], ry: [0, 6], cx: 1, cy: 1, ux: "V", uy: R.ejeSep, uyIzq: 1 }), arco = []; for (let k = 0; k <= 90; k += 2) arco.push([q.X(A * Math.cos(k * GR)), q.Y(A * Math.sin(k * GR))]); raya(arco, 1.5, "guinda", [3, 5]); letra(R.ejeSal, q.x1 + (O.m ? 16 : 22), O.y0 - 1, { c: "tenue" });
    if (r === undefined) return q; const [a, b] = lados(r, A), o = [q.X(0), q.Y(0)], k1 = [q.X(a), q.Y(0)], k2 = [q.X(a), q.Y(b)], z = O.m ? 8 : 11; raya([[k1[0] - z, k1[1]], [k1[0] - z, k1[1] - z], [k1[0], k1[1] - z]], 1.25, "tenue"); flecha(o, k2, 2.5, "guinda"); flecha(o, k1, 4.5, "tinta"); flecha(k1, k2, 3.5, "azul"); return Object.assign(q, { a, b });
  }
  const leyT = (solo) => { const q = O.y; leyenda(q - (O.m ? 28 : 34), solo ? [ENT] : [ENT, SAL, SEP]); };

  /* ── Contra la frecuencia, de 0 a 1000 Hz ── */
  const frecuencia = (ym, cy, uy) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, 1000], ry: [0, ym], cx: 100, cy, ux: R.Hz, uy, uyIzq: 1 });
  const curva = (q, A, fc, w, c, d) => traza(q, (x) => A * M.parte((x - q.x0) / (q.X(1) - q.X(0)), fc), w, c, d);
  function marca(q, A, fc, c = "tinta", bajo) { const x = q.X(fc), y = q.Y(A * Math.SQRT1_2); raya([[x, q.Y(0)], [x, y]], 2, c, [5, 5]); nodo(x, y, c, 5); letra(llena(R.corte, { f: n(fc, 0) }), x + 8, bajo ? q.Y(0) - (O.m ? 12 : 18) : y - (O.m ? 11 : 14), { t: tl(), b: 1, c }); }
  function metas(q, r) {
    const m = O.m, z = (x, a, b, c, s, al, yy) => { raya([[x, q.Y(a)], [x, q.Y(b)]], m ? 8 : 10, c); raya([[x - (m ? 9 : 12), q.Y(a)], [x + (m ? 9 : 12), q.Y(a)]], 2.5, c); letra(s, al === "right" ? x : x + (m ? 14 : 18), yy, { t: tl(), b: 1, c, al: "left" }); };
    z(q.X(100), .8, 1, "azul", R.senal, "left", q.Y(.97)); z(q.X(r), .2, 0, "guinda", "", "left", 0); letra(R.ruido, q.X(r) + (r > 900 ? 5 : 0), q.Y(.2) - (m ? 16 : 22), { t: tl(), b: 1, c: "guinda", al: r > 900 ? "right" : "left" });
  }

  /* ── Asas: lo ámbar se arrastra ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 15 : 20, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(21, 0), q(21 + l, 0)], 2.5, "ambar", [1, 6]); raya([q(15 + l, -6), q(22 + l, 0), q(15 + l, 6)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); if (s.err === "mover") s.err = null; describir(); sucio = true; }, suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  const asa = (k, x, y, o) => K.asa(k, x, y, { llama: !S().movio, suelta, ...o });
  const curvaPista = (cx, cy, r, a0, a1) => { const pts = [], s = Math.sign(a1 - a0); for (let a = a0; (a1 - a) * s >= 0; a += 2 * s) pts.push([cx + r * Math.cos(a * GR), cy - r * Math.sin(a * GR)]); raya(pts, 2.5, "ambar", [1, 6]); const [x, y] = pts.at(-1), t = a1 * GR, u = [-Math.sin(t) * s, -Math.cos(t) * s], v = (a, b) => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b]; raya([v(-7, -6), v(1, 0), v(-7, 6)], 2.5, "ambar"); };

  /* Paso 5: el mismo instante, en flechas y en ondas. v_sal va atrás de v_entr y mide 3 V; la separación mide 4 V. */
  const giro = () => { const fi = Math.atan(4 / 3), t = V.th * GR; return [3 * Math.sin(t - fi), 4 * Math.cos(t - fi), 5 * Math.sin(t)]; };
  function flechas() {
    const m = O.m, ppv = Math.min((O.y0 - O.y) / 12, O.u * .5 / 10.8), alto = ppv * 12, y1 = O.y0, y0 = y1 - alto, r = 5 * ppv, xa = O.x + r * 2 + (m ? 10 : 16), xb = xa + (m ? 14 : 24), T = 1000 / (F0 * 4 / 3), fi = Math.atan(4 / 3), t = V.th * GR;
    const Y = O.y; O.y = y0; const q = plano({ x0: xb, x1: O.fin, y0, y1, rx: [0, 5], ry: [-6, 6], cx: 1, cy: 1, ux: R.ms, uy: "", mudoY: 1 }); O.y = Y;
    const c = [O.x + r + (m ? 5 : 8), q.Y(0)]; for (let k = -6; k <= 6; k++) { raya([[O.x, q.Y(k)], [xb, q.Y(k)]], 1, "linea"); if (k % (ppv < 9 ? 5 : ppv < 19 ? 2 : 1) === 0) letra(n(k), O.x - 8, q.Y(k), { al: "right", c: "tenue", b: !k }); } raya([[O.x, q.Y(0)], [xb, q.Y(0)]], 1.75, "tinta"); raya([[O.x, y0 - 5], [O.x, y1]], 1.75, "tinta"); letra("V", O.x - 8, y0 - 14, { al: "right", c: "tenue" });
    const pol = (a, l) => [c[0] + l * ppv * Math.cos(a), c[1] - l * ppv * Math.sin(a)], P1 = pol(t - fi, 3), P2 = pol(t, 5), tx = q.X(V.th / 360 * T), aro = []; for (let k = 0; k <= 360; k += 4) aro.push(pol(k * GR, 5)); raya(aro, 1.25, "guinda", [2, 6]);
    const f = enT(q); traza(q, (x) => 5 * Math.sin(2 * Math.PI * f(x) / T), 2, "guinda"); traza(q, (x) => 3 * Math.sin(2 * Math.PI * f(x) / T - fi), 4.5, "tinta");
    for (const [z, k] of [[P1, "tinta"], [P2, "guinda"]]) raya([z, [tx, z[1]]], 1.25, k, [2, 5]); raya([[tx, P1[1]], [tx, P2[1]]], 3.5, "azul"); nodo(tx, P1[1], "tinta", 5); nodo(tx, P2[1], "guinda", 5);
    flecha(c, P2, 2.5, "guinda"); flecha(c, P1, 4.5, "tinta"); flecha(P1, P2, 3.5, "azul"); leyenda(y0 - (m ? 24 : 34), [ENT, SAL, SEP]); if (!S().movio) curvaPista(c[0], c[1], r, V.th + (m ? 24 : 14), V.th + (m ? 58 : 44));
    const [a, b, e] = giro(); cuentas(llena(R.alturas, { a: dec(a), b: b < -.05 ? `(${dec(b)})` : dec(b), c: dec(e) })); rc();
    const pone = (v) => { V.th = K.lim(Math.round(v), 0, 360); recorre(V.th, INI.th); };
    asa("giro", P2[0], P2[1], { etiqueta: G.asas.giro, min: 0, max: 360, valor: V.th, paso: 5, texto: llena(G.asas.giroV, { g: V.th, a: dec(a), b: dec(b) }), inicia: () => { V.agarre = [V.th, P2[0] - c[0], c[1] - P2[1]]; }, mover: (dx, dy) => { const w = Math.atan2(V.agarre[2] - dy, V.agarre[1] + dx) / GR; let d = (w - V.th) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; pone(V.th + d); }, poner: pone });
  }
  const etapaV = () => ({ f: n(V.fc, 0), a: cent(M.parte(100, V.fc)), b: cent(M.parte(500, V.fc)) });
  /* Lo que dio ngspice. */
  function grafica(k) {
    const c = SIM.corridas[k], q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: L.h - (O.m ? 26 : 70), rx: [0, k === 1 ? 200 : 20], ry: k === 2 ? [-5, 5] : [-6, 6], cx: k === 1 ? 20 : 2, cy: 1, ux: R.ms, uy: "V" });
    ley(ENT, SAL); if (k === 2) { raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 1.75, "guinda"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), 4, "tinta"); } else { raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), 4.5, "tinta"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 2, "guinda"); } cuentas();
  }
  const oculta = () => { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); };

  const E = {
    /* R tendida entre sus dos voltajes: a lo alto, V; a lo largo, kΩ. */
    repaso() {
      const q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, 10], ry: [0, 6], cx: 1, cy: 1, ux: R.kohm, uy: "V" }), a = [q.X(0), q.Y(5)], b = [q.X(10), q.Y(2)]; zig(a, b, "tinta", O.m ? 7 : 10); nodo(...a, "guinda", 6); nodo(...b, "tinta", 6); letra("5 V", a[0] + 14, a[1] - (O.m ? 12 : 16), { t: tl(), b: 1, c: "guinda" }); letra("2 V", b[0] - 8, b[1] + (O.m ? 18 : 22), { t: tl(), b: 1, al: "right" }); letra(llena(R.R, { r: 10 }), q.X(5.3), q.Y(3.5) - (O.m ? 26 : 34), { t: tl(), b: 1 });
      if (S().hecho) { const x = q.X(9.2), c = q.Y(5); raya([a, [x, c]], 1.25, "azul", [3, 5]); flecha([x, q.Y(2.24)], [x, c], 3.5, "azul"); letra("3 V", x + (O.m ? -8 : -10), q.Y(4), { t: tl(), b: 1, c: "azul", al: "right" }); } cuentas();
    },
    llena() {
      const q = tiempo(5, .5, [0, 6], O.fin - (O.m ? 14 : 6)), v = M.lleno(5, V.t, 1), x = q.X(V.t), w = O.m ? 9 : 13, f = enT(q); ley(ENT, SAL, SEP); raya([[q.X(0), q.Y(0)], [q.X(0), q.Y(5)], [q.x1, q.Y(5)]], 2, "guinda");
      g.fillStyle = K.tono("tinta", .16); g.fillRect(x - w, q.Y(v), 2 * w, q.Y(0) - q.Y(v)); raya([[x - w, q.Y(5) + 8], [x - w, q.Y(0)], [x + w, q.Y(0)], [x + w, q.Y(5) + 8]], 1.5, "tenue"); const fin = S().hecho ? q.x1 : x; g.save(); g.beginPath(); g.rect(q.x0, q.y0, fin - q.x0, q.y1 - q.y0); g.clip(); traza(q, (z) => M.lleno(5, f(z), 1), 4.5, "tinta"); g.restore();
      flecha([x, q.Y(v)], [x, q.Y(5)], 3.5, "azul"); if (!S().movio) punta(x, q.Y(v), 0); rc(); cuentas(llena(R.llena, { t: n(V.t), s: cent(5 - v), i: cent((5 - v) / 10) })); const pone = (t) => { V.t = M.limpio(K.lim(Math.round(t * 10) / 10, .3, 5)); recorre(V.t, INI.t); };
      asa("tiempo", x, q.Y(v), { etiqueta: G.asas.tiempo, min: .3, max: 5, valor: V.t, paso: .1, texto: llena(G.asas.tiempoV, { t: n(V.t), v: cent(v) }), inicia: () => { V.agarre = V.t; }, mover: (dx) => pone(V.agarre + dx / (q.X(1) - q.X(0))), poner: pone });
    },
    rapido() {
      const q = tiempo(20, 2, [-6, 6]), f = enT(q), w = 1000 / V.T, s = [{ a: 5, f: w }], x = q.X(5 + V.T / 2), y = q.Y(0); traza(q, (z) => M.suma(s, f(z) - 5, F0), 4.5, "tinta"); traza(q, (z) => M.suma(s, f(z) - 5), 2, "guinda"); ley(ENT, SAL); rc(); cuentas(llena(R.frecuencia, { f: n(w, 0) })); if (!S().movio) punta(x, y, Math.PI);
      const pone = (T) => { V.T = K.lim(Math.round(T * 2) / 2, 2, 20); recorre(V.T, INI.T); }; asa("periodo", x, y, { etiqueta: G.asas.periodo, min: 2, max: 20, valor: V.T, paso: .5, texto: llena(G.asas.periodoV, { t: n(V.T), f: n(w, 0) }), inicia: () => { V.agarre = V.T; }, mover: (dx) => pone(V.agarre + 2 * dx / (q.X(1) - q.X(0))), poner: pone });
    },
    mezcla() { const ok = S().hecho, q = tiempo(20, 2, [-6, 6]), f = enT(q); traza(q, (z) => M.suma(M.mezcla, f(z)), 1.75, "guinda"); if (ok) traza(q, (z) => M.suma(M.mezcla, f(z), F0), 4, "tinta"); ley(ENT, ...(ok ? [SAL] : [])); rc(); cuentas(); },
    flechas,
    corte() {
      const q = triangulo(Math.tan(V.fi * GR)), f = F0 * Math.tan(V.fi * GR), x = q.X(q.a), y = q.Y(q.b); leyT(); if (!S().movio) { curvaPista(q.X(0), q.Y(0), 5 * (q.X(1) - q.X(0)), V.fi + 9, V.fi + 24); curvaPista(q.X(0), q.Y(0), 5 * (q.X(1) - q.X(0)), V.fi - 9, V.fi - 20); } if (!O.m) rc(); cuentas(llena(R.lados, { f: n(f, 0), a: cent(q.a), b: cent(q.b) }));
      const pone = (v) => { V.fi = K.lim(Math.round(v), 10, 75); recorre(V.fi, INI.fi); }; asa("punta", x, y, { etiqueta: G.asas.punta, min: 10, max: 75, valor: V.fi, paso: 1, texto: llena(G.asas.puntaV, { f: n(f, 0), a: cent(q.a), b: cent(q.b) }), inicia: () => { V.agarre = [x - q.X(0), q.Y(0) - y]; }, mover: (dx, dy) => pone(Math.atan2(Math.max(0, V.agarre[1] - dy), Math.max(1, V.agarre[0] + dx)) / GR), poner: pone });
    },
    metodo() { triangulo(1); leyT(); if (!O.m) rc(); cuentas(llena(R.lados, { f: 159, a: 3.54, b: 3.54 })); },
    completa() { const q = tiempo(10, 1, [0, 6]), f = enT(q); raya([[q.X(0), q.Y(0)], [q.X(0), q.Y(5)], [q.x1, q.Y(5)]], 2, "guinda"); traza(q, (z) => M.lleno(5, f(z), 1), 2.5, "tenue", [7, 5]); traza(q, (z) => M.lleno(5, f(z), 2), 4.5, "tinta"); ley(ENT, [llena(R.con, { r: 10 }), "tenue", 2.5, [7, 5]], [llena(R.con, { r: 20 }), "tinta", 4.5]); rc({ r: 20 }); cuentas(); },
    factor() { triangulo(S().hecho ? 2 : S().k ? .75 : undefined); leyT(!S().k); cuentas(); },
    ejercicio() { const c = caso(); triangulo(S().hecho ? c.f / c.fc : undefined, c.A); leyT(!S().hecho); cuentas(); },
    carga() { const ok = S().hecho, q = frecuencia(6, 1, R.amplitud); curva(q, 5, F0, ok ? 2.5 : 4.5, ok ? "tenue" : "tinta", ok && [7, 5]); if (ok) { curva(q, 2.5, 2 * F0, 4.5, "tinta"); marca(q, 5, F0, "tenue"); marca(q, 2.5, 2 * F0, "tinta", 1); } else marca(q, 5, F0); letra(R.sinCarga, q.X(60), q.Y(5.3), { t: tl(), c: ok ? "tenue" : "tinta" }); if (ok) letra(R.conCarga, q.X(560), q.Y(1.9), { t: tl(), b: 1 }); rc({ carga: 1 }); cuentas(); },
    activo() {
      const h = S().h || 0, ok = S().hecho, q = frecuencia(5, 1, R.amplitud); if (h || ok) { if (ok) { curva(q, 4, Fc("activo2"), 4.5, "tinta"); marca(q, 4, Fc("activo2")); } activo({ r2: llena(R.R2, { r: 40 }), c: llena(R.C, { c: .01 }) }); return cuentas(); }
      const A = 20 / V.r1; curva(q, A, Fc("activo"), 4.5, "tinta"); marca(q, A, Fc("activo")); const D = activo({ sinR1: 1 }); letra("R1", D.a + (O.m ? 3 : 8), D.y - (O.m ? 17 : 20), { t: tl() }); const a = D.a + (O.m ? 25 : 28), b = D.b - (O.m ? 16 : 22), x = a + (b - a) * (V.r1 - 5) / 15; if (!S().movio) for (const w of [0, Math.PI]) punta(x, D.y + (O.m ? 18 : 24), w); cuentas(llena(R.r1, { r: n(V.r1), a: cent(A) }));
      const pone = (r) => { V.r1 = K.lim(Math.round(r), 5, 20); recorre(V.r1, INI.r1); }; asa("r1", x, D.y, { etiqueta: G.asas.r1, min: 5, max: 20, valor: V.r1, paso: 1, texto: llena(G.asas.r1V, { r: V.r1 }), inicia: () => { V.agarre = V.r1; }, mover: (dx) => pone(V.agarre + dx * 15 / (b - a)), poner: pone });
    },
    decide() { const q = frecuencia(1, .1, R.parte), ok = S().hecho; if (ok) for (const [k, c] of M.capacitores.entries()) if (k !== 1) curva(q, 1, M.corte(20, c), 2, "tenue", [7, 5]); if (ok) curva(q, 1, M.corte(20, .047), 4.5, "tinta"); metas(q, 1000); activo({ c: ok ? llena(R.C, { c: .047 }) : "C = ?" }); cuentas(); },
    etapa() {
      const q = frecuencia(1, .1, R.parte), y = q.Y(Math.SQRT1_2), x = q.X(V.fc); curva(q, 1, V.fc, 4.5, "tinta"); metas(q, 500); raya([[x, q.Y(0)], [x, y]], 2, "tinta", [5, 5]); if (!S().movio) for (const w of [0, Math.PI]) punta(x, y, w); nodo(q.X(100), q.Y(M.parte(100, V.fc)), "azul", 6); nodo(q.X(500), q.Y(M.parte(500, V.fc)), "guinda", 6); cuentas(llena(R.dos, etapaV()));
      const pone = (f) => { V.fc = K.lim(Math.round(f), 40, 400); recorre(V.fc, INI.fc); }; asa("corte", x, y, { etiqueta: G.asas.corte, min: 40, max: 400, valor: V.fc, paso: 5, texto: llena(G.asas.corteV, etapaV()), inicia: () => { V.agarre = V.fc; }, mover: (dx) => pone(V.agarre + dx / (q.X(1) - q.X(0))), poner: pone });
    },
    recuerda() { if (!S().hecho) return oculta(); activo({ y: L.h / 2 - (O.m ? 50 : 70), c: "C", r2: "R2", sinR1: 1 }); cuentas(); },
    simulador() { if (S().hecho) return grafica(V.corrida); if (O.m) activo({ y: L.h / 2 - 50, c: llena(R.C, { c: .047 }) }); else { rc({ y: L.h * .2 }); activo({ y: L.h * .56, c: llena(R.C, { c: .047 }) }); } cuentas(); },
    fin() { grafica(2); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas figuras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ejes = l("M5 6V80H62", "tenue", 1.25);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      llena: ejes + l("M5 80V18H60", "guinda", 2) + l("M5 80C12 40 22 22 60 20", "tinta", 4) + l("M16 48V20", "azul", 3), triangulo: l("M8 66H52", "tinta", 4) + l("M52 66V22", "azul", 3.5) + l("M8 66L52 22", "guinda", 2.5),
      curva: ejes + l("M5 18C20 18 20 60 62 72", "tinta", 4) + l("M19 80V34", "tenue", 1.75, "4 3"), carga: ejes + l("M5 18C20 18 20 60 62 72", "tenue", 2.5, "5 4") + l("M5 49C34 49 34 66 62 74", "tinta", 4),
      activo: l("M4 48H14M34 48H60M14 48V18H31M37 18H60V48M31 10V26M37 10V26", "tinta", 2) + l("M14 48L17 42L22 54L27 42L32 54L34 48", "tinta", 2) + l("M26 58L46 70L26 82Z", "tinta", 2) + l("M14 48V64H26M46 70H60V48", "tinta", 2) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
