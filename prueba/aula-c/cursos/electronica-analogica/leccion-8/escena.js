/* La lección: el mismo RC, mirando ahora la separación (el voltaje de R).
   v_entr = guinda y delgada; v_C = tinta; v_sal = azul y gruesa.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l8", { llena, esc, par } = Lecciones, GR = Math.PI / 180, F0 = 500 / Math.PI;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { n: 1, T: 20, fi: 25, r2: 20, corrida: 0 }, V = { ...INI, agarre: 0 };
  /* Alto que ocupa el circuito bajo la gráfica: [teléfono, escritorio]. */
  const RC = [122, 190], ACT = [152, 204], BAJO = { tope: [100, 170], separa: RC, nivel: RC, rapidez: RC, adelanta: RC, corte: [58, 190], factor: [58, 190], ejercicio: [58, 190], mezcla: RC, activo: ACT, decide: ACT, banda: [96, 160] };

  /* ── Pasos ── */
  function entrar() { Object.assign(V, INI); if (p().id === "corte" && hecho("corte")) V.fi = 45; document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { nivel: () => hi < 3, rapidez: () => lo > 3, corte: () => Math.abs(V.fi - 45) > 1, activo: () => lo > 13 || hi < 37 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, salio = (k) => `${cent(k === 1 ? SIM.corridas[1].centro : k === 2 ? SIM.corridas[2].senal : SIM.corridas[0].amplitud)} V`;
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
    const T = G.capacitores, s = S(), h = s.hecho ? 3 : s.h || 0; return `<table aria-label="${T.nombre}"><thead><tr>${[T.c, T.fc, T.senal, T.ruido].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${M.capacitores.map((c, k) => { const f = M.corte(10, c); return `<tr>${td(`${c} µF`)}${td(`${n(f, f < 20 ? 1 : 0)} Hz`)}${td(cent(M.parte(100, f)))}${td(k !== 1 || h >= 1 ? cent(M.movimiento(f)) : T.falta)}</tr>`; }).join("")}</tbody></table>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (q.id === "factor" && s.k > 0) || (s.hecho && ["recuerda", "decide"].includes(q.id));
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
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/pasaaltas.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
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
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|de R|de C)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(√])/g, "\u00a0$1\u00a0").replace(/√\([^()]*(?:\([^()]*\)[^()]*)*\)(?:²\))?/g, (x) => x.replace(/ /g, "\u00a0")).replace(/R · C/g, "R\u00a0·\u00a0C").replace(/R1 · C/g, "R1\u00a0·\u00a0C").replace(/(f|f_c) ÷ (f|f_c|v_C)(?![\w])/g, "$1\u00a0÷\u00a0$2").replace(/([vf])_(sal|entr|m|c|C)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  const lados = (r, A) => { const a = A / Math.hypot(1, r); return [a, a * r]; };
  const NIVEL = (x) => [{ a: x, f: 0 }, { a: 1, f: 500 }], RAP = (f) => [{ a: 2, f: 0 }, { a: 3, f }], ADE = [{ a: 5, f: 200 }];
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, k = s.k || 0, h = s.h || 0, c = caso(), d = (...x) => x.filter(Boolean).join(" ");
    const tri = (r, A) => { const [a, b] = lados(r, A); return llena(F.triangulo, { a: cent(a), b: cent(b), c: n(A) }); };
    const t = { tope: () => d(F.tope, ok && F.topeSale), separa: () => d(F.separa, F.rc), nivel: () => d(llena(F.nivel, { n: n(V.n) }), F.hp), rapidez: () => d(llena(F.rapidez, { f: n(1000 / V.T, 0), a: dec(3 * M.parte(1000 / V.T, F0)) }), F.hp), adelanta: () => d(ok ? F.adelanta : F.adelantaAntes, F.hp),
      corte: () => tri(Math.tan(V.fi * GR), 5), factor: () => (ok ? tri(.4, 5) : k ? tri(4 / 3, 5) : llena(F.soloArco, { v: 5 })), ejercicio: () => (ok ? tri(c.f / c.fc, c.A) : llena(F.soloArco, { v: c.A })), mezcla: () => d(F.mezcla, ok && F.mezclaSale, F.hp),
      activo: () => d(!h && !ok ? llena(F.curvaActivo, { a: cent(V.r2 / 10), f: 159 }) : ok ? llena(F.curvaActivo, { a: 10, f: 318 }) : F.vacia, F.activo), decide: () => d(F.metas, ok && F.tres, F.activo), banda: () => d(F.banda, ok && F.bandaSale),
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
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /([vf])_(sal|entr|m|c|C)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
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
  const ENT = [R.entra, "guinda", 2], SAL = [R.sale, "azul", 4.5], CAP = [R.cap, "tinta", 2.5], ley = (...a) => leyenda(O.y - (O.m ? 24 : 34), a);
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }

  /* ── Circuitos ── */
  function zig(p0, p1, c, z = O.m ? 5 : 7) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 9 : 14), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 16 : 22))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.5, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 8]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 8 + k * 4], [x + w, y + 8 + k * 4]], 2, "tinta")); }
  function condensador(x, y, y1) { const w = O.m ? 11 : 15, s = O.m ? 3 : 4, c = (y + y1) / 2; raya([[x, y], [x, c - s]], 2.25, "tinta"); raya([[x, c + s], [x, y1]], 2.25, "tinta"); for (const k of [-s, s]) raya([[x - w, c + k], [x + w, c + k]], 3, "tinta"); return c; }
  /* ── Circuitos ── */
  function capH(x, y) { const w = O.m ? 11 : 15, s = O.m ? 3 : 4; for (const k of [-s, s]) raya([[x + k, y - w], [x + k, y + w]], 3, "tinta"); return s; }
  /* Pasabajas (R en serie, C a tierra) o pasaaltas (C en serie, R a tierra). */
  function rc(o = {}) {
    const m = O.m, W = Math.min(O.u, 400), x0 = O.x + (O.u - W) / 2 + (m ? 26 : 34), x1 = x0 + W - (m ? 66 : 92), xc = x0 + (x1 - x0) * .62, y = o.y || O.yc, yt = y + (m ? 34 : 50), t = { t: tl() };
    if (o.bajas) { zig([x0, y], [xc, y], "tinta"); raya([[xc, y], [x1, y]], 2.25, "tinta"); const c = condensador(xc, y, yt); letra(llena(R.R, { r: 10 }), (x0 + xc) / 2, y - (m ? 16 : 22), { ...t, al: "center" }); letra(llena(R.C, { c: o.c || .1 }), xc - (m ? 18 : 24), c, { ...t, al: "right" }); }
    else { const xk = (x0 + xc) / 2, s = capH(xk, y); raya([[x0, y], [xk - s, y]], 2.25, "tinta"); raya([[xk + s, y], [x1, y]], 2.25, "tinta"); zig([xc, y], [xc, yt], "tinta"); letra(llena(R.C, { c: o.c || .1 }), xk, y - (m ? 20 : 27), { ...t, al: "center" }); letra(llena(R.R, { r: 10 }), xc - (m ? 14 : 20), (y + yt) / 2 + 4, { ...t, al: "right" }); }
    tierra(xc, yt); nodo(xc, y); borne(x0, y); borne(x1, y); letra("v_entr", x0 - 9, y, { ...t, b: 1, al: "right" }); letra(o.bajas ? "v_C" : "v_sal", x1 + 9, y, { ...t, b: 1 });
  }
  /* Inversor con C en serie antes de R1. Devuelve dónde empieza y acaba R2. */
  function activo(o = {}) {
    const m = O.m, W = Math.min(O.u, 440), xi = O.x + (O.u - W) / 2 + (m ? 10 : 20), xo = xi + W - (m ? 56 : 82), xp = xi + (xo - xi) * .52, ya = (o.y || O.y0 + (m ? 42 : 54)), ys = ya + (m ? 30 : 44), t = { t: tl() };
    const tw = m ? 32 : 46, th = m ? 21 : 32, q = m ? 10 : 16, yi = ys + (m ? 18 : 30), yc = yi + q, xa = xp + (m ? 22 : 34), xb = xa + tw, xk = xi + (xp - xi) * .26, s = capH(xk, ys);
    raya([[xi, ys], [xk - s, ys]], 2.25, "tinta"); raya([[xk + s, ys], [xk + 3 * s, ys]], 2.25, "tinta"); zig([xk + 3 * s, ys], [xp, ys], "tinta"); raya([[xp, ys], [xp, ya]], 2.25, "tinta"); zig([xp, ya], [xo, ya], "tinta"); raya([[xo, ya], [xo, yc]], 2.25, "tinta");
    raya([[xp, ys], [xp, yi], [xa, yi]], 2.25, "tinta"); raya([[xb, yc], [xo + (m ? 12 : 18), yc]], 2.25, "tinta"); raya([[xa, yc + q], [xa - 13, yc + q]], 2.25, "tinta"); tierra(xa - 13, yc + q);
    g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); fuente(m ? 14 : 18, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("−", xa + (m ? 8 : 12), yi); g.fillText("+", xa + (m ? 8 : 12), yc + q);
    nodo(xp, ys); nodo(xo, yc); borne(xi, ys); borne(xo + (m ? 12 : 18), yc); letra("v_entr", xi - 9, ys, { ...t, b: 1, al: "right" }); letra("v_sal", xo + (m ? 20 : 27), yc, { ...t, b: 1 }); letra("v_m", xp - 8, yi + (m ? 6 : 4), { ...t, b: 1, al: "right" });
    letra(o.c || llena(R.C, { c: .1 }), xk, ys + (m ? 20 : 27), { ...t, al: "center" }); letra(o.r1 || llena(R.R1, { r: 10 }), (xk + 3 * s + xp) / 2, ys - (m ? 15 : 21), { ...t, al: "center" }); if (!o.sinR2) letra(o.r2 || llena(R.R2, { r: 20 }), (xp + xo) / 2, ya - (m ? 15 : 21), { ...t, al: "center" }); return { a: xp, b: xo, y: ya };
  }
  /* Un bloque con su nombre, para el amplificador del problema y las dos etapas. */
  function bloques(nombres, y) {
    const m = O.m, w = m ? 82 : 116, h = m ? 34 : 46, sep = m ? 26 : 44, total = nombres.length * w + (nombres.length - 1) * sep, t = { t: tl() }; let x = O.x + (O.u - total) / 2;
    raya([[x - 24, y], [x, y]], 2.25, "tinta"); borne(x - 24, y); letra("v_entr", x - 32, y, { ...t, b: 1, al: "right" });
    for (const [k, s] of nombres.entries()) { raya([[x, y - h / 2], [x + w, y - h / 2], [x + w, y + h / 2], [x, y + h / 2], [x, y - h / 2]], 2, "tinta"); letra(s, x + w / 2, y, { ...t, al: "center" }); x += w; const fin = k === nombres.length - 1 ? 24 : sep; raya([[x, y], [x + fin, y]], 2.25, "tinta"); x += fin; }
    borne(x, y); letra("v_sal", x + 9, y, { ...t, b: 1 });
  }

  /* ── Contra el tiempo ── */
  const tiempo = (tf, ct, ry, cy = 1, x1 = O.fin) => plano({ x0: O.x, x1, y0: O.y, y1: O.y0, rx: [0, tf], ry, cx: ct, cy, ux: R.ms, uy: "V" });
  const enT = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  const onda = (q, s, fc, w, c, d) => { const f = enT(q); traza(q, (z) => M.suma(s, f(z), fc), w, c, d); };

  /* ── Triángulo de amplitudes ── a lo largo, v_sal; a lo alto, la separación */
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .6, O.m ? 10 : 13), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }
  function triangulo(r, A = 5) {
    const s = Math.min(O.y0 - O.y - (O.m ? 14 : 8), O.u * .82), q = plano({ x0: O.x, x1: O.x + s, y0: O.y0 - s, y1: O.y0, rx: [0, 6], ry: [0, 6], cx: 1, cy: 1, ux: "V", uy: R.ejeSep, uyIzq: 1 }), arco = []; for (let k = 0; k <= 90; k += 2) arco.push([q.X(A * Math.cos(k * GR)), q.Y(A * Math.sin(k * GR))]); raya(arco, 1.5, "guinda", [3, 5]); letra(R.ejeSal, q.x1 + (O.m ? 16 : 22), O.y0 - 1, { c: "tenue" });
    if (r === undefined) return q; const [a, b] = lados(r, A), o = [q.X(0), q.Y(0)], k1 = [q.X(a), q.Y(0)], k2 = [q.X(a), q.Y(b)], z = O.m ? 8 : 11; raya([[k1[0] - z, k1[1]], [k1[0] - z, k1[1] - z], [k1[0], k1[1] - z]], 1.25, "tenue"); flecha(o, k2, 2.5, "guinda"); flecha(o, k1, 3, "tinta"); flecha(k1, k2, 4.5, "azul"); return Object.assign(q, { a, b });
  }
  const leyT = (solo) => { const q = O.y; leyenda(q - (O.m ? 28 : 34), solo ? [ENT] : [ENT, CAP, SAL]); };

  /* ── Contra la frecuencia ── */
  const frecuencia = (ym, cy, uy, xm = 1000, cx = 100) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, xm], ry: [0, ym], cx, cy, ux: R.Hz, uy, uyIzq: 1 });
  const curva = (q, A, fc, w, c, d, f = M.parte) => traza(q, (x) => A * f((x - q.x0) / (q.X(1) - q.X(0)), fc), w, c, d);
  function marca(q, A, fc, c = "tinta") { const x = q.X(fc), y = q.Y(A * Math.SQRT1_2); raya([[x, q.Y(0)], [x, y]], 2, c, [5, 5]); nodo(x, y, c, 5); letra(llena(R.corte, { f: n(fc, 0) }), x + 10, y + (O.m ? 14 : 18), { t: tl(), b: 1, c }); }
  function metas(q, ambas) {
    const m = O.m, z = (x, a, b, c) => { raya([[x, q.Y(a)], [x, q.Y(b)]], m ? 8 : 10, c); raya([[x - (m ? 9 : 12), q.Y(a)], [x + (m ? 9 : 12), q.Y(a)]], 2.5, c); };
    z(q.X(100), .8, 1, "guinda"); letra(R.senal, q.X(100) + (m ? 4 : 8), q.Y(.55), { t: tl(), b: 1, c: "guinda" }); if (ambas) { z(q.X(2), .1, 0, "guinda"); letra(R.mov, q.X(8), q.Y(.2), { t: tl(), b: 1, c: "guinda" }); }
  }

  /* ── Asas: lo ámbar se arrastra ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 15 : 20, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(21, 0), q(21 + l, 0)], 2.5, "ambar", [1, 6]); raya([q(15 + l, -6), q(22 + l, 0), q(15 + l, 6)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); if (s.err === "mover") s.err = null; describir(); sucio = true; }, suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  const asa = (k, x, y, o) => K.asa(k, x, y, { llama: !S().movio, suelta, ...o });
  const curvaPista = (cx, cy, r, a0, a1) => { const pts = [], s = Math.sign(a1 - a0); for (let a = a0; (a1 - a) * s >= 0; a += 2 * s) pts.push([cx + r * Math.cos(a * GR), cy - r * Math.sin(a * GR)]); raya(pts, 2.5, "ambar", [1, 6]); const [x, y] = pts.at(-1), t = a1 * GR, u = [-Math.sin(t) * s, -Math.cos(t) * s], v = (a, b) => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b]; raya([v(-7, -6), v(1, 0), v(-7, 6)], 2.5, "ambar"); };

  /* Lo que dio ngspice. */
  function grafica(k) {
    const c = SIM.corridas[k], q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: L.h - (O.m ? 26 : 70), rx: [0, [20, 4, 250][k]], ry: [[-6, 6], [-2, 5], [-3, 3]][k], cx: [2, .5, 50][k], cy: 1, ux: R.ms, uy: "V" });
    ley(ENT, SAL); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 1.75, "guinda"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), k === 2 ? 1.75 : 4.5, "azul"); g.restore(); cuentas();
  }
  const oculta = () => { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); };
  const flechaV = (x, q, a, b) => flecha([x, q.Y(a)], [x, q.Y(b)], 4.5, "azul");

  const E = {
    /* La entrada con su nivel; después, lo que la cuenta pide y lo que sale de verdad. */
    tope() {
      const ok = S().hecho, q = tiempo(20, 2, ok ? [-4, 24] : [-4, 12], 4), ent = [{ a: 1, f: 0 }, { a: .1, f: 200 }], f = enT(q); raya([[q.x0, q.Y(8)], [q.x1, q.Y(8)]], 2, "tinta", [8, 5]); letra(R.lim, q.x1 - 4, q.Y(8) - (O.m ? 11 : 14), { al: "right", t: tl(), b: 1 }); onda(q, ent, 0, 2, "guinda"); ley(ENT, ...(ok ? [[R.real, "azul", 4.5]] : []));
      if (ok) { traza(q, (z) => 20 * M.suma(ent, f(z)), 2.5, "tenue", [6, 5]); letra(R.pedido, q.X(10), q.Y(23.4), { al: "center", t: tl(), c: "tenue" }); traza(q, (z) => Math.min(8, 20 * M.suma(ent, f(z))), 4.5, "azul"); }
      bloques([R.por], O.yc + (O.m ? 4 : 10)); cuentas();
    },
    separa() {
      const q = tiempo(3, .5, [0, 6]), t1 = -Math.log(1 - 3.2 / 5), x = q.X(t1), f = enT(q); raya([[q.X(0), q.Y(0)], [q.X(0), q.Y(5)], [q.x1, q.Y(5)]], 2, "guinda"); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, x - q.x0, q.y1 - q.y0 + 6); g.clip(); traza(q, (z) => 5 * (1 - Math.exp(-f(z))), 3, "tinta"); g.restore(); raya([[q.x0, q.Y(3.2)], [x, q.Y(3.2)]], 1.25, "tenue", [3, 5]); flechaV(x, q, 3.2, 5); nodo(x, q.Y(3.2), "tinta", 5);
      letra("v_entr = 5 V", q.x1 - 4, q.Y(5) - (O.m ? 11 : 14), { al: "right", t: tl(), b: 1, c: "guinda" }); letra("v_C = 3.2 V", x + 10, q.Y(3.2) + 12, { t: tl(), b: 1 }); ley(ENT, CAP, [R.sep, "azul", 4.5]); rc({ bajas: 1 }); cuentas();
    },
    nivel() {
      const q = tiempo(8, 1, [-2, 6]), s = NIVEL(V.n), x = q.X(5.5), y = q.Y(V.n), f = enT(q); ley(ENT, CAP, SAL); raya([[q.x0, y], [q.x1, y]], 1.5, "guinda", [6, 6]); onda(q, s, 0, 2, "guinda"); traza(q, (z) => M.capacitor(s, f(z), F0), 2.5, "tinta"); onda(q, s, F0, 4.5, "azul"); if (!S().movio) { punta(x, y, -Math.PI / 2); punta(x, y, Math.PI / 2); } rc(); cuentas(llena(R.nivel, { n: n(V.n) }));
      const pone = (v) => { V.n = K.lim(Math.round(v * 2) / 2, 0, 4); recorre(V.n, INI.n); };
      asa("nivel", x, y, { etiqueta: G.asas.nivel, min: 0, max: 4, valor: V.n, paso: .5, texto: llena(G.asas.nivelV, { n: n(V.n) }), inicia: () => { V.agarre = V.n; }, mover: (dx, dy) => pone(V.agarre - dy / (q.Y(0) - q.Y(1))), poner: pone });
    },
    rapidez() {
      const q = tiempo(20, 2, [-4, 6]), w = 1000 / V.T, s = RAP(w), x = q.X(5 + V.T / 2), y = q.Y(2), f = enT(q); ley(ENT, CAP, SAL); traza(q, (z) => M.suma(s, f(z) - 5), 2, "guinda"); traza(q, (z) => M.capacitor(s, f(z) - 5, F0), 2.5, "tinta"); traza(q, (z) => M.suma(s, f(z) - 5, F0), 4.5, "azul"); rc(); cuentas(llena(R.frecuencia, { f: n(w, 0) })); if (!S().movio) punta(x, y, Math.PI);
      const pone = (T) => { V.T = K.lim(Math.round(T * 2) / 2, 2, 20); recorre(V.T, INI.T); }; asa("periodo", x, y, { etiqueta: G.asas.periodo, min: 2, max: 20, valor: V.T, paso: .5, texto: llena(G.asas.periodoV, { t: n(V.T), f: n(w, 0) }), inicia: () => { V.agarre = V.T; }, mover: (dx) => pone(V.agarre + 2 * dx / (q.X(1) - q.X(0))), poner: pone });
    },
    adelanta() {
      const q = tiempo(10, 1, [-6, 6]); ley(ENT, SAL); onda(q, ADE, 0, 2, "guinda"); onda(q, ADE, F0, 4.5, "azul");
      if (S().hecho) { const te = 1.25, ts = te - M.adelanto(200, F0) / (2 * Math.PI * .2), a = 5 * M.parte(200, F0); for (const [t, v, c] of [[te, 5, "guinda"], [ts, a, "azul"]]) { raya([[q.X(t), q.Y(0)], [q.X(t), q.Y(v)]], 2, c, [5, 5]); nodo(q.X(t), q.Y(v), c, 5); } }
      rc(); cuentas();
    },
    corte() {
      const q = triangulo(Math.tan(V.fi * GR)), x = q.X(q.a), y = q.Y(q.b); leyT(); if (!S().movio) { curvaPista(q.X(0), q.Y(0), 5 * (q.X(1) - q.X(0)), V.fi + 9, V.fi + 24); curvaPista(q.X(0), q.Y(0), 5 * (q.X(1) - q.X(0)), V.fi - 9, V.fi - 20); } if (!O.m) rc(); cuentas(llena(R.lados, { a: cent(q.a), b: cent(q.b) }));
      const pone = (v) => { V.fi = K.lim(Math.round(v), 10, 75); recorre(V.fi, INI.fi); }; asa("punta", x, y, { etiqueta: G.asas.punta, min: 10, max: 75, valor: V.fi, paso: 1, texto: llena(G.asas.puntaV, { a: cent(q.a), b: cent(q.b) }), inicia: () => { V.agarre = [x - q.X(0), q.Y(0) - y]; }, mover: (dx, dy) => pone(Math.atan2(Math.max(0, V.agarre[1] - dy), Math.max(1, V.agarre[0] + dx)) / GR), poner: pone });
    },
    factor() { triangulo(S().hecho ? .4 : S().k > 1 ? 4 / 3 : undefined); leyT(!S().hecho && !(S().k > 1)); cuentas(); },
    ejercicio() { const c = caso(); triangulo(S().hecho ? c.f / c.fc : undefined, c.A); leyT(!S().hecho); cuentas(); },
    mezcla() { const ok = S().hecho, q = tiempo(200, 20, [-2, 4]); ley(ENT, ...(ok ? [SAL] : [])); onda(q, M.mezcla, 0, 1.75, "guinda"); if (ok) onda(q, M.mezcla, M.corte(M.circuitoMezcla.R, M.circuitoMezcla.C), 2.5, "azul"); rc({ c: M.circuitoMezcla.C }); cuentas(); },
    activo() {
      const h = S().h || 0, ok = S().hecho;
      if (h || ok) { const q = frecuencia(12, 2, R.amplitud); if (ok) { curva(q, 10, M.corte(5, .1), 4.5, "azul"); marca(q, 10, M.corte(5, .1)); } activo({ r1: llena(R.R1, { r: 5 }), r2: llena(R.R2, { r: 50 }) }); return cuentas(); }
      const q = frecuencia(5, 1, R.amplitud), A = V.r2 / 10; curva(q, A, F0, 4.5, "azul"); marca(q, A, F0); const D = activo({ sinR2: 1 }), a = D.a + 24, b = D.b - 24, x = a + (b - a) * (V.r2 - 10) / 30; letra("R2", D.a - 8, D.y, { t: tl(), al: "right" });
      if (!S().movio) for (const w of [0, Math.PI]) punta(x, D.y, w); cuentas(llena(R.r2, { r: n(V.r2), a: cent(A) }));
      const pone = (r) => { V.r2 = K.lim(Math.round(r), 10, 40); recorre(V.r2, INI.r2); }; asa("r2", x, D.y, { etiqueta: G.asas.r2, min: 10, max: 40, valor: V.r2, paso: 1, texto: llena(G.asas.r2V, { r: V.r2 }), inicia: () => { V.agarre = V.r2; }, mover: (dx) => pone(V.agarre + dx * 30 / (b - a)), poner: pone });
    },
    decide() {
      const ok = S().hecho, solo = ok && O.m, y0 = O.y0; if (solo) O.y0 = L.h - 30; const q = frecuencia(1, .1, R.parte, 200, 20); if (ok) for (const [k, c] of M.capacitores.entries()) { const fc = M.corte(10, c); curva(q, 1, fc, k === 1 ? 4.5 : 2, k === 1 ? "azul" : "tenue", k !== 1 && [7, 5]); }
      if (ok) { letra("0.1 µF", q.X(198), q.Y(M.parte(198, M.corte(10, .1))) - (O.m ? 10 : 14), { t: tl(), c: "tenue", al: "right" }); letra("0.47 µF", q.X(58), q.Y(M.parte(58, M.corte(10, .47))) + 18, { t: tl(), b: 1, c: "azul" }); letra("1 µF", q.X(50), q.Y(1.04), { t: tl(), c: "tenue" }); }
      metas(q, ok); O.y0 = y0; if (!solo) activo({ c: ok ? llena(R.C, { c: .47 }) : "C = ?", r2: llena(R.R2, { r: 200 }) }); cuentas();
    },
    banda() {
      const ok = S().hecho, y = O.y; if (O.m) O.y += 18; const q = frecuencia(1.2, .2, R.parte), a = M.corte(10, .47); curva(q, 1, a, 2.5, "guinda", [8, 5]); curva(q, 1, 500, 2.5, "tinta", [2, 5], M.baja);
      O.y = y; if (ok) traza(q, (x) => { const f = (x - q.x0) / (q.X(1) - q.X(0)); return M.parte(f, a) * M.baja(f, 500); }, 4.5, "azul");
      leyenda(O.y - (O.m ? 24 : 34), [[R.alta, "guinda", 2.5, [8, 5]], [R.bajas, "tinta", 2.5, [2, 5]], ...(ok ? [[R.juntos, "azul", 4.5]] : [])]); bloques([R.alta, R.bajas], O.yc + (O.m ? 4 : 10)); cuentas();
    },
    recuerda() { if (!S().hecho) return oculta(); activo({ y: L.h / 2 - (O.m ? 50 : 70), c: "C", r1: "R1", r2: "R2" }); cuentas(); },
    simulador() { if (S().hecho) return grafica(V.corrida); const c = llena(R.C, { c: .47 }), r2 = llena(R.R2, { r: 200 }); const y1 = O.m ? 46 : L.h * .2, y2 = O.m ? Math.max(y1 + 100, L.h - 100) : L.h * .56; rc({ y: y1 }); activo({ y: y2, c, r2 }); letra(R.c12, O.x, y1 - (O.m ? 37 : 56), { t: tl(), b: 1 }); letra(R.c3, O.x, y2 - (O.m ? 30 : 56), { t: tl(), b: 1 }); cuentas(); },
    fin() { grafica(2); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas figuras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ejes = l("M5 6V80H62", "tenue", 1.25);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      nivel: l("M5 6V84", "tenue", 1.25) + l("M5 58H62", "tenue", 1.25) + l("M5 30Q12 12 19 30T33 30T47 30T61 30", "guinda", 2) + l("M5 58Q12 40 19 58T33 58T47 58T61 58", "azul", 3.5),
      triangulo: l("M8 66H52", "tinta", 3) + l("M52 66V22", "azul", 4.5) + l("M8 66L52 22", "guinda", 2.5),
      curva: ejes + l("M5 80C8 30 30 22 62 20", "azul", 4) + l("M14 80V34", "tenue", 1.75, "4 3"),
      activo: l("M2 48H8M14 48H18M40 48H44M40 48V22H43M57 22H61V58H58M44 68H39V74M34 74H44M8 40V56M14 40V56", "tinta", 2) + l("M18 48L21 42L26 54L31 42L36 54L40 48", "tinta", 2) + l("M43 22L45 17L49 27L52 17L55 27L57 22", "tinta", 2) + l("M44 42L58 58L44 74Z", "tinta", 2),
      banda: ejes + l("M5 80C10 30 22 24 34 24S52 44 62 62", "azul", 4) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
