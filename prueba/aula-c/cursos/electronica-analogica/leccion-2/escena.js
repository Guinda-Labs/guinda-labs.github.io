/* La lección: «el camino del voltaje» (la altura es el voltaje, el ancho es el recorrido) con el esquema alineado debajo.
   st = lo que la persona ha hecho en cada paso (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n3 = (v) => n(v, 3);
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l2";
  const { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, ir, lograr, abrir, actualiza } = base;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id);
  /* c: lugar del enchufe (0 suelto, 1 puesto). f: cuánto respondió ya la línea. v: salida del seguidor. rc: carga en kΩ. m: lugar de la carga en el ejercicio 2. */
  const V = { c: 1, f: 1, v: .5, rc: 10, m: 0, anim: null, agarre: 0, corrida: 0, tope: .6 };
  const circuito = () => M.casos[clave()] || M.casos.base;

  /* ── Pasos ── */
  function entrar() {
    const id = p().id, s = S(); V.anim = null; V.tope = M.RANGO[clave()]; V.m = 0; V.corrida = 0; V.rc = 20;
    V.c = V.f = { predice: 0, conecta: s.con ? 1 : 0, seguidor: s.hecho ? 1 : 0 }[id] ?? 1;
    V.v = id === "intermedio" && !s.hecho ? 0 : .5; document.body.dataset.paso = id; sucio = true; if (O.u) medir();
  }

  /* ── Los dos únicos movimientos: la línea se inclina (paso 3) y la salida se corrige (paso 11) ── */
  const PAUSA = .95;
  function enchufar() {
    V.c = 1; if (p().id === "conecta") { if (quieto) return terminar("cae"); V.anim = { q: "cae", t: 0 }; }
    else { if (quieto) return terminar("corrige"); V.f = 1; V.anim = { q: "corrige", t: 0 }; }
    pintar();
  }
  function desenchufar() { V.anim = null; V.c = V.f = 0; if (p().id === "conecta") S().con = false; else V.v = .5; actualiza(); }
  function terminar(q) { V.anim = null; V.f = 1; V.v = .5; if (q === "cae") S().con = true; else if (!S().hecho) lograr(); actualiza(); if (q === "cae" && !S().hecho && !matchMedia("(pointer:coarse)").matches) $("in-conecta")?.focus({ preventScroll: true }); }
  function animar(dt) {
    const a = V.anim; a.t += dt;
    if (a.q === "cae") { V.f = K.suave(K.lim((a.t - PAUSA) / 1.1, 0, 1)); if (a.t >= PAUSA + 1.1) terminar("cae"); }
    else if (a.t < .25) V.v = K.lerp(.5, .3, K.suave(a.t / .25)); else if (a.t < .25 + PAUSA) V.v = .3;
    else { for (let k = 0; k < Math.round(dt * 240); k++) V.v = M.paso(V.v, .5, 1 / 240); if (M.quieto(V.v, .5)) terminar("corrige"); }
    sucio = true;
  }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, pico = (k) => { const c = SIM.corridas[k]; return SIM.circuitos[c.circuito][c.sale]; };
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.montaje, T.entrada, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.montaje)}${td(q.entrada)}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" inputmode="decimal" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(n(pico(k), 3) + " V", "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, s = S(), fin = s.hecho || s.llego, espera = p().id === "conecta" && !s.con && !s.hecho;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" inputmode="decimal" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : espera ? "disabled" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal" ${espera ? "disabled" : ""}>${B.revisar}</button>`}</div></form>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.huecos && s.h) h += par([q.huecos[0].bien]);
    h += `<p class="tarea">${q.tarea2 && s.llego && !s.hecho ? q.tarea2 : hueco().tarea}</p>`;
    if (q.opciones) return h + `<ul class="opciones${q.corto ? " corto" : ""}">${orden().map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}"><span>${o.t}</span></button></li>`).join("")}</ul>`;
    return h + (q.tarea2 && s.llego && !s.hecho ? "" : campo());
  }
  const orden = () => Lecciones.orden(p(), S());
  const nota = () => { const q = p(), s = S(); if (!q.nota || ((q.prediccion || q.simula || q.id === "conecta") && !s.hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/seguidor.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.simula && s.hecho) return `<p>${q.bien}</p>${rep}`;
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) { const ayer = q.anotado?.[st.predice?.op]; return `<p>${ayer ? ayer + " " : ""}${s.movida ? llena(q.movida, d) : llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`; }
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`; else if (s.va) r = `<p>${llena(q.va, s.va)}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || s.llego || (p().id === "conecta" && !s.con)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|Ω|µA|mA|A|V|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.AVΩ)]) ([÷·+−]) (?=[\d(])/g, "\u00a0$1\u00a0").replace(/entrada ([+−])/g, "entrada\u00a0$1").replace(/([vR])_(llega|sal|m|f|c)/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function describir() {
    const id = p().id, F = G.figura, s = S(), c = circuito(), ok = s.hecho, d = (...x) => x.filter(Boolean).join(" "), falta = (q) => !ok && llena(F.falta, { q });
    const t = { repaso: () => d(F.repaso, falta(F.vm)), predice: () => d(llena(F.directo, { f: n(c.vf) }), F.suelto), conecta: () => d(llena(F.directo, { f: n(c.vf) }), s.con ? F.cae : F.suelto, s.con && F.lee), elige: () => d(llena(F.directo, { f: n(c.vf) }), falta(F.rc)), ejercicio1: () => d(llena(F.directo, { f: n(c.vf) }), falta(F.vllega)), completa: () => d(llena(F.directo, { f: n(c.vf) }), falta(F.vllega)),
      intermedio: () => d(llena(F.seguidor, { f: n(c.vf) }), !s.llego && falta(F.vsal)), limite: () => d(llena(F.seguidor, { f: n(c.vf) }), falta(F.vsal)), seguidor: () => d(llena(F.seguidor, { f: n(c.vf) }), ok && llena(F.salida, { v: n(V.v, 2) })), ejercicio2: () => d(llena(F.directo, { f: n(c.vf) }), falta(F.vsal)), uno: () => d(F.uno, falta(F.gan)), recuerda: () => (ok ? d(llena(F.directo, { f: n(c.vf) }), F.cae) : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes), fin: () => d(llena(F.seguidor, { f: n(c.vf) }), llena(F.salida, { v: "0.5" })) }[id];
    $("figura").setAttribute("aria-label", t ? t() : d(llena(F.directo, { f: n(c.vf) }), F.cae));
  }

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho || s.llego) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; lograr(); return actualiza(); }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false; if (q.tarea2) { s.llego = true; V.v = 0; return actualiza(); }
    if (q.huecos && !s.h) { s.h = 1; s.ay = 0; actualiza(); $("in-" + hueco().campo.k).focus({ preventScroll: true }); return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o && !(q.simula && (s.hecho || V.anim))) { s.op = o; if (!q.simula) { if (q.anota || q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || $("seguir")).focus({ preventScroll: true }); sig?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas: columnas del recorrido, iguales para la línea y para el esquema ── */
  let O = {}, cajas = [], sucio = true, previo = 0;
  function columnas(x, u, m) { const q = (f) => x + u * f; return { x, u, g0: u < 230 ? q(.105) - (O.m ? 23 : 27) : q(.02), s: q(.105), a: q(.21), b: q(.45), n: q(.54), hueco: u * .125, wc: u * .07, wr: u * .19, wg: u * .055, fin: x + u, chico: u < 230 }; }
  function columnasS(x, u) { const q = (f) => x + u * f; return { x, u, g0: q(.02), s: q(.1), a: q(.18), b: q(.355), xa: q(.42), xb: q(.54), o: q(.575), n: q(.63), hueco: u * .115, wc: u * .05, wr: u * .15, wg: u * .04, fin: x + u }; }
  function columnasC(x, u) { const q = (f) => x + u * f; return { x, u, g0: q(.02), s: q(.1), a: q(.18), b: q(.34), n: q(.42), h: u * .13, xa: q(.58), xb: q(.7), o: q(.83), fin: x + u }; }
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 40 : 54, u = L.w - x - (m ? 6 : 10), y = m ? 28 : 44, bajo = m ? (L.h < 300 ? 130 : 142) : K.lim(L.h * .4, 214, 236), y0 = L.h - bajo, ys = y0 + (m ? (L.h < 300 ? 44 : 50) : 84);
    O = { m, x, u, y, y0, ys, cy: m ? L.h - 44 : ys + 84, D: columnas(x, u), F: columnasS(x, u), C: columnasC(x, u) };
    $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:3px;width:${u}px` : `transform:translate(${x}px,${O.cy}px);width:${u}px`; sucio = true; dibujar();
  }
  const Y = (v) => O.y0 - (O.y0 - O.y) * v / V.tope, raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  function letra(s, x, y, o = {}) {
    const t = o.t || 14, fu = (z) => { g.font = `${o.b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; }, tr = []; let ult = 0; const re = /([vR])_(llega|sal|m|f|c)/g; let q; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    let a = 0; const sub = Math.max(11, t * .75); for (const r of tr) { fu(r[1] ? sub : t); r[2] = g.measureText(r[0]).width; a += r[2]; } let x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x; x0 = Math.min(x0, L.w - a - 2); cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t });
    g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round"; for (const paso of [0, 1]) { let xx = x0; for (const r of tr) { fu(r[1] ? sub : t); const yy = y + (r[1] ? t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return a;
  }

  /* ── El eje en volts, la cuadrícula y la tierra ── */
  function ejes(cols = [], o = {}) {
    const [c, cada] = V.tope <= .6 ? [.025, 4] : V.tope <= 1.2 ? [.05, 4] : [.1, 5], fin = O.x + O.u, salta = (O.y0 - O.y) * c * cada / V.tope < 16 ? 2 : 1;
    for (let k = 1; k <= V.tope / c + 1e-6; k++) { const y = Y(k * c), may = k % cada === 0; g.save(); g.lineWidth = 1; g.strokeStyle = may ? K.tono("tenue", .38) : K.tono("linea", .8); g.beginPath(); g.moveTo(O.x, y); g.lineTo(fin, y); g.stroke(); g.restore(); raya([[O.x - (may ? 6 : 3), y], [O.x, y]], 1.25, "tenue"); if (may && (k / cada) % salta === 0) letra(n(k * c, 1), O.x - 9, y, { al: "right", c: "tenue" }); }
    for (const x of cols) { g.save(); g.lineWidth = 1; g.strokeStyle = K.tono("linea", .8); g.beginPath(); g.moveTo(x, O.y); g.lineTo(x, o.hasta ?? O.ys - 14); g.stroke(); g.restore(); }
    raya([[O.x, O.y - 6], [O.x, O.y0]], 1.75, "tinta"); raya([[O.x - 6, O.y0], [fin, O.y0]], 1.75, "tinta"); letra("0", O.x - 9, O.y0, { al: "right", b: 1 }); letra("V", O.x - 9, O.y - 16, { al: "right", c: "tenue" });
    if (!o.mudo) { const w = O.m ? 13 : 15; letra(R.recorrido, fin - 24, O.y0 + w, { al: "right", c: "tenue" }); raya([[fin - 18, O.y0 + w], [fin - 3, O.y0 + w]], 1.5, "tenue"); raya([[fin - 8, O.y0 + w - 4], [fin - 3, O.y0 + w], [fin - 8, O.y0 + w + 4]], 1.5, "tenue"); }
  }
  /* ── Piezas del esquema ── */
  const nodo = (x, y, c = "tinta", r = 3.5) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  function zigzag(a, b, y, c, viva) { const z = O.m ? 6 : 8, q = [[a, y]]; for (let k = 0; k < 6; k++) q.push([a + (b - a) * (k + .5) / 6, y + (k % 2 ? z : -z)]); q.push([b, y]); raya(q, viva ? 4 : 2.5, c); }
  function zigzagV(x, a, b, c) { const z = O.m ? 6 : 8, q = [[x, a]]; for (let k = 0; k < 6; k++) q.push([x + (k % 2 ? -z : z), a + (b - a) * (k + .5) / 6]); q.push([x, b]); raya(q, 2.5, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 9]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 9 + k * 4], [x + w, y + 9 + k * 4]], 2, "tinta")); }
  const paso = (x, y, s = 1) => raya([[x - 4 * s, y - 5], [x + 2 * s, y], [x - 4 * s, y + 5]], 2, "tinta");
  function fuente(D, y, vf, o = {}) {
    const r = O.m ? 11 : 14, dy = O.m ? 19 : 25; raya([[D.g0, y], [D.s - r, y]], 2.25, "tinta"); tierra(D.g0, y); raya([[D.s + r, y], [D.a, y]], 2.25, "tinta"); g.beginPath(); g.arc(D.s, y, r, 0, 7); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke();
    raya([[D.s + 2, y], [D.s + 8, y]], 1.75, "tinta"); raya([[D.s + 5, y - 3], [D.s + 5, y + 3]], 1.75, "tinta"); raya([[D.s - 8, y], [D.s - 3, y]], 1.75, "tinta");
    zigzag(D.a, D.b, y, "guinda", o.viva); if (!o.mudo) { letra("v_f", D.s, y - dy, { al: "center", b: 1, t: tl() }); const xr = (D.a + D.b) / 2; letra("R_f", xr, y - dy, { al: "center", b: 1, c: "guinda", t: tl() }); letra(`${n(o.rf / 1000)} kΩ`, xr, y + dy, { al: "center", t: tl() }); }
    if (o.caja) { const x0 = D.s - r - 6, x1 = D.b + (O.m ? 5 : 9), a = y - dy - 13, h = 2 * dy + 26; g.save(); g.lineWidth = 1.25; g.strokeStyle = K.tono("tenue", .8); g.setLineDash([3, 4]); g.beginPath(); g.roundRect(x0, a, x1 - x0, h, 8); g.stroke(); g.restore(); if (!O.m) letra(R.senal, (x0 + x1) / 2, a + h + 13, { al: "center", c: "tenue" }); }
  }
  /* La carga completa: enchufe, R_c y tierra. Se mueve entera. */
  function carga(D, y, x, o = {}) {
    const dy = O.m ? 19 : 25, a = x + D.wc, b = a + D.wr, f = b + D.wg; raya([[x, y], [a, y]], 2.25, "tinta"); zigzag(a, b, y, "azul", o.viva); raya([[b, y], [f, y]], 2.25, "tinta"); tierra(f, y);
    if (!o.mudo) { letra(o.nombre || "R_c", (a + b) / 2, y - dy, { al: "center", b: 1, c: "azul", t: tl() }); letra(o.valor || "?", (a + b) / 2, y + dy, { al: "center", t: tl(), b: !o.valor }); if (o.pie && !O.m) letra(R.carga, (a + b) / 2, y + dy + 26, { al: "center", c: "tenue" }); }
  }
  const omega = (r) => (r < 1000 ? `${n(r)} Ω` : `${n(r / 1000)} kΩ`), txp = (D) => D.n + (1 - V.c) * D.hueco;
  function triangulo(xa, xb, y, o = {}) {
    const q = O.m ? 12 : 17, th = O.m ? 25 : 35, yc = y + q; g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke();
    letra("+", xa + (O.m ? 9 : 13), y, { al: "center", t: 18, b: 1 }); letra("−", xa + (O.m ? 9 : 13), yc + q, { al: "center", t: 18, b: 1 }); return { yc, yi: yc + q, yb: yc + th + (O.m ? 7 : 11) };
  }

  /* ── La línea: el camino del voltaje ── */
  const camino = (q, c, a = 3.5) => raya(q, a, c);
  function vf(v, D, o = {}) { raya([[O.x, Y(v)], [O.x + O.u, Y(v)]], 1.5, "tenue", [6, 5]); letra(o.nombre || `v_f = ${n(v)} V`, D.s + 7, Y(v) - (O.m ? 11 : 14), { b: 1, t: tl() }); }
  function incognita(x, alto, s, lado) { const a = Y(0), b = Y(alto), y = (a + b) / 2; raya([[x, a], [x, b]], 2, "tenue", [2, 5]); g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = K.tono("fondo"); g.fill(); letra("?", x, y, { al: "center", b: 1, t: 18 }); if (s) letra(s, x + (lado || 18), y, { b: 1, t: tl(), c: "tinta" }); }
  function inicio(D, f) { camino([[D.g0, Y(0)], [D.s, Y(0)], [D.s, Y(f)], [D.a, Y(f)]], "tinta"); }
  function bajada(D, x, v) { const a = x + D.wc, b = a + D.wr; camino([[x, Y(v)], [a, Y(v)]], "tinta"); camino([[a, Y(v)], [b, Y(0)]], "azul", 4); camino([[b, Y(0)], [b + D.wg, Y(0)]], "tinta"); }
  /* Lo que se queda en R_f: cuña rayada y corchete, para que no dependa del color. */
  function cuna(D, f, v, s) {
    const alto = Y(v) - Y(f); if (alto < 3) return; g.save(); g.beginPath(); g.moveTo(D.a, Y(f)); g.lineTo(D.b, Y(f)); g.lineTo(D.b, Y(v)); g.closePath(); g.clip(); g.lineWidth = 1.25; g.strokeStyle = K.tono("guinda", .55); for (let x = D.a - alto; x < D.b + alto; x += 8) { g.beginPath(); g.moveTo(x, Y(v)); g.lineTo(x + alto, Y(f)); g.stroke(); } g.restore();
    const x = (D.b + D.n) / 2; raya([[x - 5, Y(f) + 2], [x, Y(f) + 2], [x, Y(v) - 3], [x - 5, Y(v) - 3]], 2, "guinda"); if (s) letra(s, x + 9, Y(f) + alto * (O.m ? .42 : .5), { c: "guinda", b: 1, t: tl() });
  }
  /* El rótulo del punto va arriba a la derecha; si choca con la punteada, abajo a la izquierda. */
  function rotulo(s, x, v, f, c) { const y = Y(v); if (f === undefined || y - Y(f) > (O.m ? 32 : 38)) letra(s, x + 9, y - (O.m ? 12 : 15), { b: 1, c, t: tl() }); else letra(s, x + 2, y + (O.m ? 16 : 19), { al: "right", b: 1, c, t: tl() }); }
  /* o: oculto, sinValor, queda, viva, rc (texto), caja, chico */
  function directo(c, o = {}, D = O.D) {
    const v = M.vLlega(c.vf, c.rf, c.rc), nf = K.lerp(c.vf, v, V.f), nt = K.lerp(0, v, V.f), x = txp(D), ys = O.ys;
    if (!o.sinV) vf(c.vf, D, o.chico ? { nombre: `${n(c.vf)} V` } : {});
    if (o.queda) cuna(D, c.vf, nf, typeof o.queda === "string" ? o.queda : "");
    if (o.guia) raya([[O.x, Y(nf)], [D.n, Y(nf)]], 1.5, "azul", [3, 4]);
    if (o.oculto) { inicio(D, c.vf); camino([[x + D.wc + D.wr, Y(0)], [x + D.wc + D.wr + D.wg, Y(0)]], "tinta"); incognita(D.n, c.vf, o.nom); }
    else { bajada(D, x, nt); inicio(D, c.vf); camino([[D.a, Y(c.vf)], [D.b, Y(nf)]], "guinda", 4); camino([[D.b, Y(nf)], [D.n, Y(nf)]], "tinta"); if (V.f < 1) { borne(x, Y(nt)); borne(D.n, Y(nf)); } else nodo(D.n, Y(nf), "azul", 6); if (o.nom) rotulo(o.nom, D.n, nf, c.vf, "azul"); }
    fuente(D, ys, c.vf, { rf: c.rf, caja: o.caja !== false, viva: o.viva & 1, mudo: o.chico }); raya([[D.b, ys], [D.n, ys]], 2.25, "tinta"); carga(D, ys, x, { valor: o.rc === undefined ? omega(c.rc) : o.rc, viva: o.viva & 2, pie: 1, mudo: o.chico });
    if (V.c < 1) { borne(D.n, ys); if (!o.asa) borne(x, ys); } else nodo(D.n, ys, "azul", 4.5); if (o.corriente && o.chico) { const yf = ys + (O.m ? 19 : 26), xf = D.n + D.wc + D.wr; raya([[D.a, yf], [xf, yf]], 2, "tinta"); raya([[xf - 6, yf - 5], [xf, yf], [xf - 6, yf + 5]], 2, "tinta"); } else if (o.corriente) { paso(D.n + D.wc * .66, ys); paso((D.s + D.a) / 2 + (O.m ? 6 : 8), ys); }
  }
  /* o: oculto, sal, carga (false: sin carga), valor, nombre, corriente, limite */
  function conSeguidor(c, o = {}) {
    const D = O.F, ys = O.ys, x = txp(D), v = V.v, xm = (D.xa + D.xb) / 2, conCarga = o.carga !== false; vf(c.vf, D);
    inicio(D, c.vf); camino([[D.a, Y(c.vf)], [D.b, Y(c.vf)]], "guinda", 4); camino([[D.b, Y(c.vf)], [D.xa, Y(c.vf)]], "tinta"); raya([[D.xa, Y(c.vf) - 8], [D.xa, Y(c.vf) + 8]], 3, "tinta"); letra("+", D.xa - 3, Y(c.vf) + (O.m ? 17 : 20), { al: "right", b: 1, t: 18 });
    if (o.oculto) { if (conCarga) camino([[x + D.wc + D.wr, Y(0)], [x + D.wc + D.wr + D.wg, Y(0)]], "tinta"); incognita(D.o, c.vf, o.nom); }
    else {
      if (o.apoyo) { raya([[xm, O.y - 6], [xm, Y(v)], [D.xb, Y(v)]], 2, "tinta", [2, 5]); letra(`+${M.FUENTE} V`, xm, O.y - (O.m ? 16 : 18), { al: "center", c: "tenue" }); if (!O.m) letra(R.alimentacion, xm + 24, O.y - 18, { c: "tenue" }); }
      if (o.fantasma) raya([[D.xb, Y(o.fantasma)], [x + D.wc, Y(o.fantasma)], [x + D.wc + D.wr, Y(0)]], 1.75, "tenue", [5, 5]);
      if (conCarga) bajada(D, x, V.c < 1 ? 0 : v); camino([[D.xb, Y(v)], [V.c < 1 || !conCarga ? D.o : D.n, Y(v)]], "tinta"); if (conCarga && V.c < 1) { camino([[D.o, Y(v)], [D.n, Y(v)]], "tinta"); borne(D.n, Y(v)); borne(x, Y(0)); } nodo(D.o, Y(v), "tinta", 6);
      if (o.nom) { if (v < c.vf - .1) letra(o.nom, D.o + 12, Y(v) - (O.m ? 13 : 16), { b: 1, t: tl() }); else letra(o.nom, D.o - 4, Y(v) - (O.m ? 13 : 16), { b: 1, t: tl() }); }
    }
    fuente(D, ys, c.vf, { rf: c.rf, caja: 1 }); raya([[D.b, ys], [D.xa, ys]], 2.25, "tinta"); const T = triangulo(D.xa, D.xb, ys), yc = T.yc; raya([[D.xb, yc], [conCarga ? D.n : D.n + 14, yc]], 2.25, "tinta"); raya([[D.o, yc], [D.o, T.yb], [D.xa - (O.m ? 9 : 14), T.yb], [D.xa - (O.m ? 9 : 14), T.yi], [D.xa, T.yi]], 2.25, "tinta"); nodo(D.o, yc, "tinta", 4.5); letra("v_sal", D.o + 7, yc - (O.m ? 17 : 21), { al: "right", b: 1, t: tl() });
    if (conCarga) { carga(D, yc, x, { valor: o.valor || omega(c.rc), nombre: o.nombre }); if (V.c < 1) { borne(D.n, yc); if (!o.asa) borne(x, yc); } if (o.corriente) paso(D.n + D.wc * .7, yc); } else borne(D.n + 14, yc); return { yc, x };
  }
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));
  const compara = (v) => { const d = .5 - v; return [`+ : 0.5 V &nbsp; &nbsp; − : ${n3(v)} V`, Math.abs(d) < .004 ? R.casi : `<b>${d > 0 ? R.mayor : R.menor}</b>: ${d > 0 ? R.sube : R.baja}`]; };

  /* ── Asas: lo ámbar se arrastra ── */
  function pista(x0, x1, y, s) { if (Math.abs(x0 - x1) < 14) return; raya([[x0, y], [x1, y]], 2.5, "ambar", [1, 6]); raya([[x1 - 7 * s, y - 6], [x1, y], [x1 - 7 * s, y + 6]], 2.5, "ambar"); }
  function asaEnchufe(D, y, llama) {
    const x = txp(D); if (V.c < 1) pista(x - 16, D.n + 9, y, -1);
    const alterna = () => (V.c < 1 ? enchufar() : desenchufar());
    const el = K.asa("enchufe", x, y, { etiqueta: G.asas.enchufe, min: 0, max: 1, valor: V.c, paso: 1, texto: V.c < 1 ? G.asas.suelta : G.asas.conectada, llama: llama && V.c < 1,
      inicia: () => { if (V.anim) return; V.agarre = V.c; V.movio = 0; }, mover: (dx) => { if (V.anim) return; if (Math.abs(dx) > 4) V.movio = 1; if (!V.movio) return; const c = K.lim(V.agarre - dx / D.hueco, 0, 1); V.c = c; if (c < 1) { V.f = 0; if (p().id === "seguidor") V.v = .5; } else if (V.agarre === 1) V.f = 1; sucio = true; },
      suelta: (tecla) => { if (tecla || V.anim) return; if (!V.movio) return alterna(); if (V.c > .55) { if (V.agarre === 1 && V.c === 1) return; enchufar(); } else desenchufar(); },
      poner: (v) => { if (V.anim) return; if (v >= 1 && V.c < 1) enchufar(); else if (v < 1 && V.c === 1) desenchufar(); } });
    el._alterna = () => !V.anim && alterna(); if (!el._enter) { el._enter = 1; el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el._alterna(); } }); }
  }
  function control(D) {
    const y = O.cy + (O.m ? 6 : 14), x0 = O.x + (O.m ? 40 : 56), x1 = O.x + O.u - (O.m ? 26 : 34), X = (k) => x0 + (x1 - x0) * M.aEscala(k), pone = (k) => { V.rc = k; describir(); sucio = true; }; raya([[x0, y], [x1, y]], 3, "linea"); letra("R_c", O.x, y, { b: 1, c: "azul", t: tl() });
    for (const k of [1, 3, 10, 30, 100, 300]) { raya([[X(k), y - 5], [X(k), y + 5]], 1.5, "tenue"); letra(k === 300 ? "300 kΩ" : n(k), X(k), y + (O.m ? 20 : 24), { al: "center", c: "tenue" }); }
    raya([[x0, y], [X(V.rc), y]], 3, "ambar"); K.asa("rc", X(V.rc), y, { etiqueta: G.asas.rc, min: 1, max: 300, valor: V.rc, paso: 1, texto: llena(G.asas.rcV, { r: V.rc, v: n3(M.vLlega(.5, 30, V.rc)) }), llama: !S().movio, inicia: () => { V.agarre = M.aEscala(V.rc); }, mover: (dx) => { S().movio = 1; pone(M.deEscala(V.agarre + dx / (x1 - x0))); }, poner: (k) => { S().movio = 1; pone(k === V.rc + 1 ? M.vecino(V.rc, 1) : k === V.rc - 1 ? M.vecino(V.rc, -1) : M.redondea(k)); } });
  }
  function asaSalida() {
    const D = O.F, x = D.o; if (!S().hecho) { raya([[x, Y(V.v)], [x, Y(.57)]], 2.5, "ambar", [1, 6]); raya([[x - 6, Y(.57) + 7], [x, Y(.57)], [x + 6, Y(.57) + 7]], 2.5, "ambar"); }
    const pone = (v) => { const px = (O.y0 - O.y) / V.tope; V.v = Math.abs(v - .5) < 6 / px ? .5 : M.limpio(K.lim(Math.round(v * 40) / 40, 0, .6)); sucio = true; };
    K.asa("sal", x, Y(V.v), { etiqueta: G.asas.sal, min: 0, max: .6, valor: V.v, paso: .025, texto: llena(G.asas.salV, { v: n(V.v) }), llama: true, inicia: () => { V.agarre = V.v; }, mover: (dx, dy) => pone(V.agarre - dy * V.tope / (O.y0 - O.y)), poner: pone, suelta: () => { const s = S(); if (s.hecho) return; if (Math.abs(V.v - .5) < .001) { s.va = null; lograr(); } else s.va = { t: n(V.v) }; actualiza(); } });
  }

  /* ── Paso 1: la barra de la lección 1 ── */
  function barra() {
    const ok = S().hecho, m = O.m, Y0 = L.h - (m ? 18 : 34), guarda = O.y0; O.y0 = Y0; const bx = O.x + (m ? 34 : 60), bw = m ? 28 : 44; ejes([], { mudo: 1 }); const fin = bx + bw / 2 + 8; g.fillStyle = K.tono("fondo"); g.fillRect(fin + 1, O.y - 12, L.w, Y0 - O.y + 24);
    if (ok) { g.fillStyle = K.tono("azul"); g.fillRect(bx - bw / 2, Y(.3), bw, Y(0) - Y(.3)); g.fillStyle = K.tono("guinda"); g.fillRect(bx - bw / 2, Y(1.2), bw, Y(.3) - Y(1.2)); g.font = "700 14px Aula"; g.textAlign = "center"; g.fillStyle = K.tono("fondo"); g.fillText("R2", bx, Y(.75)); g.fillText("R1", bx, Y(.15)); raya([[bx - bw / 2 - 4, Y(.3)], [fin - 4, Y(.3)]], 3, "azul"); letra("v_m = 0.3 V", fin + 6, Y(.3), { b: 1, c: "azul", t: tl() }); }
    else { g.fillStyle = K.tono("tenue", .45); g.fillRect(bx - bw / 2, Y(1.2), bw, Y(0) - Y(1.2)); }
    raya([[bx - bw / 2 - 2, Y(1.2)], [bx + bw / 2 + 2, Y(1.2)]], 2.5, "tinta"); letra("1.2 V", fin + 6, Y(1.2), { b: 1, t: tl() }); O.y0 = guarda;
    const x = O.x + O.u * .66, y0 = m ? 62 : 96, l = m ? 62 : 92, dx = m ? 13 : 17; raya([[x, y0 - 18], [x, y0]], 2.25, "tinta"); zigzagV(x, y0, y0 + l - 14, "guinda"); raya([[x, y0 + l - 14], [x, y0 + l + 14]], 2.25, "azul"); zigzagV(x, y0 + l + 14, y0 + 2 * l, "azul"); tierra(x, y0 + 2 * l); borne(x, y0 - 20); nodo(x, y0 + l, "azul", 4.5);
    letra("1.2 V", x + 12, y0 - 21, { b: 1, t: tl() }); for (const [nom, v, y, c] of [["R2", "30 kΩ", y0 + l / 2 - 7, "guinda"], ["R1", "10 kΩ", y0 + l * 1.5 + 7, "azul"]]) { letra(nom, x + dx, y - tl() * .6, { b: 1, c, t: tl() }); letra(v, x + dx, y + tl() * .6, { t: tl() }); } letra("v_m", x - 12, y0 + l, { al: "right", b: 1, c: "azul", t: tl() });
    letra("30 + 10 = 40 kΩ", x + 10, y0 + 2 * l + (m ? 42 : 52), { al: "center", t: tl() }); letra(ok ? "0.03 mA · 10 kΩ = 0.3 V" : "v_m = ?", x + 10, y0 + 2 * l + (m ? 62 : 78), { al: "center", t: tl(), b: 1 });
  }
  /* ── Paso 12: el no inversor y el seguidor, lado a lado, en la misma escala ── */
  function dosAmplis() {
    const ok = S().hecho, m = O.m, w = O.u / 2, guarda = O.y0; O.y0 = m ? L.h * .44 : L.h * .5; const ya = O.y0 + (m ? 46 : 74), cols = []; for (const k of [0, 1]) { const x = O.x + k * w; cols.push(x + w * .3, x + w * .56); } ejes(cols, { mudo: 1, hasta: ya - 20 });
    for (const k of [0, 1]) {
      const x = O.x + k * w, xi = x + w * .06, xa = x + w * .3, xb = x + w * .56, xo = x + w * .68, xf = x + w * .2; camino([[xi, Y(.5)], [xa, Y(.5)]], "tinta"); raya([[xa, Y(.5) - 7], [xa, Y(.5) + 7]], 3, "tinta"); letra("0.5 V", xi, Y(.5) - (m ? 12 : 15), { b: 1, t: tl() });
      if (!k || ok) { const v = k ? .5 : 2; camino([[xb, Y(v)], [x + w * .92, Y(v)]], "tinta"); nodo(xo, Y(v), "tinta", 6); letra(`${n(v)} V`, xo + (m ? 0 : 6), Y(v) - (m ? 14 : 17), { b: 1, t: tl() }); } else incognita(xo, 2.2);
      letra(k ? R.l2 : R.l1, x + w * .5, O.y - (m ? 14 : 18), { al: "center", c: "tenue" });
      raya([[xi, ya], [xa, ya]], 2.25, "tinta"); borne(xi, ya); const T = triangulo(xa, xb, ya), h = Math.min(m ? 44 : 62, (L.h - T.yc - 28) / 2), y1 = T.yc + h, y2 = y1 + h; raya([[xb, T.yc], [xo, T.yc]], 2.25, "tinta"); nodo(xo, T.yc);
      raya([[xo, y1], [xf, y1], [xf, T.yi], [xa, T.yi]], 2.25, k ? "tinta" : "azul"); const dx = m ? 10 : 14;
      if (k) { raya([[xo, T.yc], [xo, y1]], 2.25, "guinda"); letra("R2", xo + dx, (T.yc + y1) / 2 - 8, { b: 1, c: "guinda", t: tl() }); letra("0 Ω", xo + dx, (T.yc + y1) / 2 + 9, { t: tl() }); }
      else { zigzagV(xo, T.yc + 5, y1 - 5, "guinda"); zigzagV(xo, y1 + 5, y2 - 6, "azul"); raya([[xo, y1 - 5], [xo, y1 + 5]], 2.25, "azul"); nodo(xo, y1, "azul"); tierra(xo, y2 - 8); letra("R2", xo + dx, (T.yc + y1) / 2 - 8, { b: 1, c: "guinda", t: tl() }); letra("30 kΩ", xo + dx, (T.yc + y1) / 2 + 9, { t: tl() }); letra("R1", xo + dx, (y1 + y2) / 2 - 8, { b: 1, c: "azul", t: tl() }); letra("10 kΩ", xo + dx, (y1 + y2) / 2 + 9, { t: tl() }); }
      letra(k ? (ok ? "G = 1 + 0 = 1" : "G = ?") : "G = 1 + 30/10 = 4", x + w * (m ? .04 : .06), L.h - (m ? 12 : 30), { b: 1, t: tl() });
    } O.y0 = guarda;
  }
  /* ── Ejercicio 2: la carga cuelga de la unión, antes del seguidor ── */
  function antes(c) {
    const D = O.C, ok = S().hecho, m = O.m, g0 = [O.y0, O.ys]; if (m) { O.y0 -= 18; O.ys -= 22; } const ys = O.ys, u = M.vLlega(c.vf, c.rf, c.rc), enSal = V.m === 1, dentro = V.m > 0 && !enSal, vu = enSal || dentro ? c.vf : u, vs = vu, xc = K.lerp(D.n, D.o, V.m);
    ejes([D.a, D.b, D.xa, D.xb], { hasta: ys - 14 }); vf(c.vf, D); if (!ok) { inicio(D, c.vf); incognita(D.n, c.vf); incognita(D.o, c.vf, m ? "" : "v_sal"); }
    else { if (enSal) camino([[D.o, Y(vs)], [D.o + D.h, Y(0)]], "azul", 4); else if (!dentro) { cuna(D, c.vf, u); camino([[D.n, Y(u)], [D.n + D.h, Y(0)]], "azul", 4); } inicio(D, c.vf); camino([[D.a, Y(c.vf)], [D.b, Y(vu)]], "guinda", 4); camino([[D.b, Y(vu)], [D.xa, Y(vu)]], "tinta"); raya([[D.xa, Y(vu) - 8], [D.xa, Y(vu) + 8]], 3, "tinta"); camino([[D.xb, Y(vs)], [D.fin - 4, Y(vs)]], "tinta"); nodo(D.n, Y(vu), "azul", 6); nodo(D.o, Y(vs), "tinta", 6); letra(`${n(vu)} V`, D.n + 8, Y(vu) - (m ? 13 : 16), { b: 1, c: "azul", t: tl() }); letra(`v_sal = ${n(vs)} V`, D.o - 6, Y(vs) - (m ? 13 : 16), { al: "center", b: 1, t: tl() }); }
    fuente(D, ys, c.vf, { rf: c.rf, caja: 1 }); raya([[D.b, ys], [D.xa, ys]], 2.25, "tinta"); const T = triangulo(D.xa, D.xb, ys), xf = D.xa - (m ? 9 : 14), xs = D.xb + (m ? 9 : 14); raya([[D.xb, T.yc], [D.fin - 8, T.yc]], 2.25, "tinta"); raya([[xs, T.yc], [xs, T.yb], [xf, T.yb], [xf, T.yi], [D.xa, T.yi]], 2.25, "tinta"); nodo(xs, T.yc); nodo(D.n, ys, "azul", 4.5); borne(D.fin - 8, T.yc); letra("v_sal", D.o, T.yc - (m ? 21 : 24), { al: "center", b: 1, t: tl() });
    const yc = K.lerp(ys, T.yc, V.m), l = m ? 34 : 56, y1 = yc + (m ? 22 : 30), dx = m ? 14 : 15, yt = y1 + (V.m > .5 ? l * .2 : l * (m ? .86 : .72)); raya([[xc, yc + (dentro ? 10 : 0)], [xc, y1]], 2.25, "tinta"); zigzagV(xc, y1, y1 + l, "azul"); tierra(xc, y1 + l); letra("R_c", xc + dx, yt, { b: 1, c: "azul", t: tl() }); letra(omega(c.rc), xc + dx, yt + (m ? 16 : 20), { t: tl() });
    if (ok) { if (V.m === 0) { const yp = ys + (m ? 12 : 16); pista(D.n + 19, xf - (m ? 3 : 6), yp, 1); g.save(); g.lineWidth = 2; g.strokeStyle = K.tono("ambar"); g.setLineDash([3, 4]); g.beginPath(); g.arc(D.o, T.yc, m ? 9 : 11, 0, 7); g.stroke(); g.restore(); } const pone = (v) => { V.m = v; const s = S(); s.movida = v === 1; actualiza(); }; K.asa("lugar", xc, yc + (m ? 12 : 16), { etiqueta: G.asas.lugar, min: 0, max: 1, valor: V.m, paso: 1, texto: V.m > .5 ? G.asas.despues : G.asas.antes, llama: !S().movida, inicia: () => { V.agarre = V.m; }, mover: (dx2) => { V.m = K.lim(V.agarre + dx2 / (D.o - D.n), 0, 1); sucio = true; }, suelta: (t) => { if (!t) pone(V.m > .5 ? 1 : 0); }, poner: (v) => pone(v >= .5 ? 1 : 0) }); }
    [O.y0, O.ys] = g0;
  }
  /* ── Paso 17: gráfica con los puntos que dio ngspice ── */
  function grafica(solo, y1) {
    const q = SIM.corridas[V.corrida], c = SIM.circuitos[q.circuito], m = O.m, T = c.entrada > 1 ? 9 : .6, cada = T > 1 ? 1 : .1, x0 = O.x, x1 = L.w - (m ? 12 : 24), y0 = m ? 44 : 64, X = (t) => x0 + (x1 - x0) * t / 20, W = (v) => y0 + (y1 - y0) * (T - v) / (2 * T);
    const salto = y1 - y0 < 170 ? 4 : 2; for (let k = -Math.round(T / cada); k <= T / cada + 1e-6; k++) { const v = k * cada, may = k % salto === 0; raya([[x0, W(v)], [x1, W(v)]], 1, "linea"); if (may) letra(n(v, 1), x0 - 8, W(v), { al: "right", c: "tenue", b: k === 0 }); } for (let t = 0; t <= 20; t += 5) { raya([[X(t), y0], [X(t), y1]], 1, "linea"); letra(n(t), X(t), y1 + 13, { al: "center", c: "tenue" }); }
    raya([[x0, W(0)], [x1, W(0)]], 1.75, "tinta"); raya([[x0, y0 - 4], [x0, y1]], 1.75, "tinta"); letra("V", x0 - 8, y0 - 14, { al: "right", c: "tenue" }); letra(R.tiempo, X(12.5), y1 + 13, { al: "center", c: "tenue" });
    if (T > 1) for (const s of [8, -8]) raya([[x0, W(s)], [x1, W(s)]], 1.5, "tenue", [2, 4]);
    const tr = (k) => c.puntos.map((r) => [X(r[0]), W(r[k])]), col = q.sale === "directo" ? "azul" : "guinda", ns = q.sale === "directo" ? "v_llega" : "v_sal"; if (!solo) raya(tr(q.sale === "directo" ? 2 : 3), q.sale === "directo" ? 4 : 6, col); raya(tr(1), 2, "tinta", [6, 5]);
    let x = x0 + 8; const yl = y0 - (m ? 24 : 34); for (const [s, k, d] of [["v_f", "tinta", [6, 4]], ...(solo ? [] : [[ns, col]])]) { raya([[x, yl], [x + 22, yl]], d ? 2 : 5, k, d); letra(s, x + 28, yl, { t: tl(), b: 1, c: k }); x += m ? 74 : 92; }
    if (!solo) { const v = c[q.sale], alto = v > T * .6; raya([[X(2.5), W(v)], [X(4.6), W(v) + (alto ? 26 : -18)]], 1.25, "tenue"); letra(`${n3(v)} V`, X(4.6) + 5, W(v) + (alto ? 30 : -20), { b: 1, t: tl(), c: col }); }
  }
  function montajes() {
    const m = O.m, alto = m ? L.h * .42 : L.h * .44; grafica(1, alto); const f1 = alto + (m ? 54 : 78), f2 = f1 + (m ? 62 : 104), D = O.D, F = O.F, c = M.casos.base, o = { mudo: 1, rf: c.rf };
    letra(`${R.directo} (1)`, O.x, f1 - (m ? 19 : 30), { c: "tenue" }); fuente(D, f1, .5, o); raya([[D.b, f1], [D.n, f1]], 2.25, "tinta"); carga(D, f1, D.n, { mudo: 1 }); nodo(D.n, f1, "azul", 4.5);
    letra(`${R.conSeguidor} (2 y 3)`, O.x, f2 - (m ? 19 : 30), { c: "tenue" }); fuente(F, f2, .5, o); raya([[F.b, f2], [F.xa, f2]], 2.25, "tinta"); const T = triangulo(F.xa, F.xb, f2); raya([[F.xb, T.yc], [F.n, T.yc]], 2.25, "tinta"); raya([[F.o, T.yc], [F.o, T.yb], [F.xa - 10, T.yb], [F.xa - 10, T.yi], [F.xa, T.yi]], 2.25, "tinta"); nodo(F.o, T.yc); carga(F, T.yc, F.n, { mudo: 1 });
  }
  function panelesDos(c) {
    const m = O.m, w = O.u / 2, D = [columnas(O.x + 8, w - 26), columnas(O.x + w + 18, w - 26)]; ejes(D.flatMap((d) => [d.a, d.b]), { mudo: 1 }); const f = [V.c, V.f], ya = S().hecho;
    raya([[O.x, Y(.5)], [O.x + O.u, Y(.5)]], 1.5, "tenue", [6, 5]); [V.c, V.f] = [0, 0]; directo(c, { chico: 1, sinV: 1, caja: false }, D[0]); [V.c, V.f] = [1, 1]; directo(c, { chico: 1, sinV: 1, caja: false, queda: 1, corriente: ya }, D[1]); [V.c, V.f] = f;
    D.forEach((d, k) => { letra(k ? R.con : R.sin, O.x + w * (k + .5), O.y - (m ? 14 : 20), { al: "center", b: 1, t: tl() }); letra("R_f", (d.a + d.b) / 2, O.ys - (m ? 18 : 24), { al: "center", b: 1, c: "guinda", t: tl() }); letra("R_c", (k ? d.n : d.n + d.hueco) + d.wc + d.wr / 2, O.ys - (m ? 18 : 24), { al: "center", b: 1, c: "azul", t: tl() }); if (ya) letra(k ? R.i1 : R.i0, O.x + w * (k + .5), O.ys + (m ? 44 : 62), { al: "center", b: 1, t: tl() }); });
  }
  const colD = (D = O.D) => [D.a, D.b, D.n + D.wc, D.n + D.wc + D.wr], colS = (D = O.F) => [D.a, D.b, D.xa, D.xb, D.n + D.wc, D.n + D.wc + D.wr];
  const E = {
    repaso() { barra(); cuentas(); },
    predice() { const D = O.D; ejes([D.a, D.b]); directo(circuito()); cuentas(); },
    conecta() { const s = S(), D = O.D, ok = s.hecho; ejes(V.c === 1 ? colD() : [D.a, D.b]); directo(circuito(), { asa: 1, guia: V.f === 1, nom: V.f === 1 ? (ok ? "v_llega = 0.125 V" : "v_llega") : "" }); cuentas(); asaEnchufe(D, O.ys, !ok); },
    dentro() { const ok = S().hecho; ejes(colD()); directo(circuito(), { nom: "v_llega = 0.125 V", queda: ok && llena(R.queda, { v: "0.375" }) }); cuentas(); },
    porque() { panelesDos(circuito()); cuentas(); },
    metodo() { const k = S().k || 0; ejes(colD()); directo(circuito(), { nom: k > 3 ? "v_llega = 0.125 V" : "v_llega", corriente: k === 1 || k === 3, viva: k === 2 ? 3 : k === 4 ? 2 : 0, queda: k > 3 && llena(R.queda, { v: "0.375" }) }); cuentas(k > 1 && "30 kΩ + 10 kΩ = 40 kΩ", k > 2 && `<b>${llena(R.i, { v: "12.5" })}</b>`); },
    completa() { const s = S(), ok = s.hecho; ejes(colD()); directo(circuito(), { oculto: !ok, nom: ok ? "v_llega = 0.2 V" : "v_llega", queda: ok && llena(R.queda, { v: "0.3" }), corriente: 1 }); cuentas("30 kΩ + 20 kΩ = 50 kΩ", llena(R.i, { v: s.h || ok ? "10" : "?" })); },
    tendencia() {
      const s = S(), D = O.D; ejes(colD()); if (s.op) { const c = { ...M.casos.base, rc: V.rc * 1000 }, v = M.vLlega(c.vf, c.rf, c.rc); directo(c, { nom: `v_llega = ${n3(v)} V`, queda: 1, caja: !O.m }); cuentas(); return control(D); }
      const a = M.casos.base, x = D.n, v = M.vLlega(.5, 30, 20); directo(a, { rc: "10 o 20 kΩ" }); camino([[D.a, Y(.5)], [D.b, Y(v)]], "guinda", 2.5); camino([[D.b, Y(v)], [x + D.wc, Y(v)]], "tinta", 2.5); camino([[x + D.wc, Y(v)], [x + D.wc + D.wr, Y(0)]], "azul", 2.5); nodo(x, Y(v), "azul", 6); letra(`20 kΩ: 0.2 V`, x + 8, Y(v) - (O.m ? 13 : 16), { b: 1, c: "azul", t: tl() }); letra("10 kΩ: 0.125 V", x + 2, Y(.125) + (O.m ? 15 : 19), { al: "right", b: 1, c: "azul", t: tl() }); cuentas();
    },
    elige() { const c = circuito(), ok = S().hecho; ejes(colD()); directo(c, { nom: `v_llega = ${n(c.meta)} V`, rc: ok ? omega(c.rc) : "", guia: 1 }); cuentas(ok ? `${n(c.meta)} V ÷ ${n((c.vf - c.meta) / c.rf * 1e6, 3)} µA = ${omega(c.rc)}` : "R_c = ?"); },
    intermedio() { const s = S(), li = s.llego || s.hecho; ejes([O.F.a, O.F.b, O.F.xa, O.F.xb]); conSeguidor(circuito(), { carga: false, oculto: !li, nom: s.hecho ? "v_sal = 0.5 V" : li ? "" : "v_sal" }); cuentas(...(li ? compara(V.v) : [])); if (s.llego && !s.hecho) { asaSalida(); letra("v_sal", O.F.o + 18, Y(V.v) - 14, { b: 1, t: tl() }); } },
    seguidor() {
      const s = S(), con = V.c === 1, an = V.anim?.q === "corrige"; ejes(con ? colS() : [O.F.a, O.F.b, O.F.xa, O.F.xb]); const r = conSeguidor(circuito(), { asa: !!s.op, apoyo: s.hecho || an, nom: s.hecho ? "v_sal = 0.5 V" : "", corriente: con, fantasma: quieto && s.hecho ? .3 : 0 });
      cuentas(...(an ? compara(V.v) : s.hecho && con ? [llena(R.reparto, { v: "50" })] : [])); if (s.op) asaEnchufe(O.F, r.yc, !s.hecho);
    },
    uno() { dosAmplis(); cuentas(); },
    limite() { const c = circuito(), ok = S().hecho; V.v = ok ? M.seguidor(c.vf, c.rc) : .5; ejes(colS()); conSeguidor(c, { oculto: !ok, apoyo: ok, nom: ok ? `v_sal = ${n3(V.v)} V` : "v_sal", nombre: R.motor, corriente: ok }); cuentas(ok ? R.tope : "v_sal = ?"); },
    ejercicio1() { const c = circuito(), ok = S().hecho, v = M.vLlega(c.vf, c.rf, c.rc); ejes(colD()); directo(c, { oculto: !ok, nom: ok ? `v_llega = ${n3(v)} V` : "v_llega", queda: ok && llena(R.queda, { v: n3(c.vf - v) }) }); cuentas(ok && llena(R.i, { v: n(M.corriente(c.vf, c.rf, c.rc) * 1e6) })); },
    ejercicio2() { antes(circuito()); cuentas(); },
    recuerda() { if (S().hecho) { ejes(colD()); directo(circuito(), { nom: "v_llega = 0.125 V", queda: llena(R.queda, { v: "0.375" }) }); } else { ejes([], { mudo: 1 }); letra(R.oculta, O.x + O.u / 2, (O.y + O.y0) / 2, { al: "center", c: "tenue", t: tl() }); } cuentas(); },
    simulador() { cuentas(); if (S().hecho) grafica(0, L.h - (O.m ? 30 : 60)); else montajes(); },
    fin() { const c = circuito(), D = O.D, F = O.F; V.v = .5; ejes(colS()); raya([[F.a, Y(.5)], [F.b, Y(.125)], [F.n + F.wc, Y(.125)], [F.n + F.wc + F.wr, Y(0)]], 2, "tenue", [6, 5]); letra(llena(R.asi, { v: "0.125" }), F.b + 6, Y(.125) - (O.m ? 12 : 15), { c: "tenue", t: tl() }); conSeguidor(c, { apoyo: 1, nom: "v_sal = 0.5 V", corriente: 1 }); cuentas(llena(R.reparto, { v: "50" })); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; if (V.anim) animar(dt); if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: la misma línea, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, sube = l("M4 82H10V26H18"), vf0 = l("M4 26H60", "tenue", 1.25, "4 3");
    const seg = (y, extra = "") => sube + l("M18 26H28", "guinda", 3.5) + l("M28 26H32") + l("M32 20V32", "tinta", 2.5) + extra + l(`M42 ${y}H50`) + l(`M50 ${y}L59 82`, "azul", 3.5);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="M2 4V84H62" stroke="var(--tenue)"/>${vf0}${{ abierta: sube + l("M18 26H36", "guinda", 3.5) + l("M36 26H44") + `<circle cx="47" cy="26" r="3" stroke="var(--tinta)" stroke-width="2"/>`, cargada: sube + l("M18 26L36 68", "guinda", 3.5) + l("M36 68H44") + l("M44 68L56 82", "azul", 3.5), seguidor: seg(26), alimentacion: seg(26, l("M37 4V26H42", "tinta", 2, "2 3")), tope: seg(58, l("M37 4V58H42", "tinta", 2, "2 3")) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
