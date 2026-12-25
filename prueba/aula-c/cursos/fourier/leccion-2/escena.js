/* La lección 2: señal × prueba = producto, con el mismo eje de tiempo, y dos barras que comparan lo de arriba con lo de abajo.
   st = lo que la persona hizo (se guarda); V = lo que la figura muestra ahora. Tiempos en ms, alturas en voltios. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2), DPI = Math.PI * 2;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: "aulac-fourier-l2", indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial, sucio = true;
  const { p, S, hecho, val, guardar, ir, lograr, abrir, actualiza } = base;
  /* t, max, giro: la vuelta de los círculos. col: cuánto se abrió su columna. r: tamaño del círculo nuevo. */
  const V = { t: 2.5, giro: null, col: 0, r: 1, n: 1, traza: 0, mueve: 0, ag: 0 };
  const esC = (id = p().id) => id.startsWith("c-"), conVariante = (id = p().id) => !!M.variantes[id], clave = () => (S().variante === "b" ? "b" : "a"), D = () => M.variantes[p().id]?.[clave()];
  const SUB = { 1: "b₁", 3: "b₃", 5: "b₅" };
  function datos() { const d = D(); if (!d) return {}; const f = M.senal(p().id, d), b = M.balance(M.jorobas(f, d.n, d.T)); return { V: M.fijo(d.V), T: n(d.T), n: d.n, m: n(d.T / 2), bn: SUB[d.n], area: n2(b.neta), prom: n2(b.neta / d.T), r: n2(2 * b.neta / d.T) }; }
  const toques = () => K.lim(Math.floor(+S().k || 0), 0, p().cuenta?.length || 0), kHueco = () => K.lim(Math.floor(+S().h || 0), 0, p().huecos?.length || 0);
  const hueco = () => (p().huecos && !S().hecho && (!p().cuenta || toques() === p().cuenta.length) ? p().huecos[kHueco()] : null);

  /* ── Movimiento: una fila de tramos; con movimiento reducido se va directo al final ── */
  let cola = [];
  function anima(tramos) { cola = tramos.map((q) => ({ espera: 0, dur: 1, ...q, s: 0 })); if (quieto) { cola.forEach((q) => q.paso(1)); cola = []; } sucio = true; }
  const alto = () => { cola = []; V.giro = null; };
  const vuelta = (pausa = .4) => ({ espera: pausa, dur: 6, paso: (u) => { V.giro = u; V.t = (2.5 + 10 * u) % 10; if (u === 1) { V.giro = null; V.t = 2.5; } } });
  const hacia = (k, de, a, pausa = 0, dur = 1) => ({ espera: pausa, dur, paso: (u) => { V[k] = u === 1 ? a : K.lerp(de, a, K.suave(u)); } });
  const CIRCULOS = ["recuerda-l1", "b1", "b3", "b5"], trazo = () => ({ espera: .2, dur: 4.5, paso: (u) => { V.traza = 10 * u; } });
  function logro() {
    const id = p().id;
    if (CIRCULOS.includes(id)) { V.r = 0; anima([...(id === "recuerda-l1" ? [] : [hacia("col", 0, 1, .5, .8)]), hacia("r", 0, 1, .3, .8), vuelta()]); }
    if (id === "multiplica") anima([trazo()]);
  }
  function entrar() {
    const id = p().id, s = S(), ya = !!s.hecho; alto(); Object.assign(V, { t: 2.5, col: ya && CIRCULOS.includes(id) ? 1 : 0, r: 1, n: 1, traza: ya ? 10 : 0, mueve: 0 });
    if (id === "cancela") V.n = M.FS.includes(s.n) ? s.n : 1; if (id === "fin") { s.hecho = true; anima([vuelta(1)]); }
  }

  /* ── Panel ── */
  const caja = (q, ancho = "text") => `<input id="in-r" data-v="r" inputmode="${ancho}" autocomplete="off" aria-label="${q.nombre || q.campo}" value="${esc(val("r"))}" ${S().hecho ? "readonly" : ""}>`;
  const campo = (q, d) => `<form><div class="campo"><label for="in-r">${llena(q.campo, d)}</label>${caja({ campo: llena(q.campo, d) }, q.id === "area" ? "text" : "decimal")}<span>${q.unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  const tabla = (q) => `<table class="datos"><thead><tr>${q.cab.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${q.filas.map((f) => `<tr>${f.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const pieza = (k, t) => `<button data-pieza="${k}" aria-pressed="${S().pieza === k}">${t}</button>`;
  const formula = (q) => `<div><div class="formula"><span>b<sub>n</sub> =</span><span class="frac">${pieza("dos", "2")}${pieza("T", "T")}</span>${pieza("area", "<span class='inte' role='img' aria-label='integral de 0 a T'>∫<span><i>T</i><i>0</i></span></span>")}${pieza("v", "v(t)")}${pieza("sen", "sen(2πnt/T)")}${pieza("area", "dt")}</div><p class="nota">${q.piezas[S().pieza] || q.notaPiezas}</p></div>`;
  function cuerpo() {
    const q = p(), s = S(), d = datos(), texto = (a) => (a?.length ? `<div class="texto">${par(a.map((x) => llena(x, d)))}</div>` : ""), k = toques(); let h = "";
    if (q.id === "fin") { const f = P.filter((x) => x.id !== "fin" && !hecho(x.id)), solos = P.filter((x) => esC(x.id) && hecho(x.id) && !st[x.id].ay && !st[x.id].consulta).length;
      return texto(q.queda) + `<div class="texto nota">${par([...(f.length ? [llena(q.falta, { lista: f.map((x) => x.indice).join("; ") })] : []), llena(q.limpio, { n: solos })])}</div><div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../index.html">${q.curso}</a></div><details><summary>${q.retos.titulo}</summary>${q.retos.lista.map((x) => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join("")}</details>`; }
    if (q.tabla) h += tabla(q.tabla); h += texto(q.texto); if (q.piezas) h += formula(q);
    const lista = [...(q.cuenta || []).slice(0, k), ...(q.huecos || []).slice(0, s.hecho ? 9 : kHueco()).map((x) => `${x.antes} <b>${x.valor}</b> ${x.despues}`)]; if (lista.length) h += `<ol class="cuenta">${lista.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    if (q.cuenta && k < q.cuenta.length) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: k + 1 })}</button></div>`;
    const x = hueco(); if (x) h += `<p class="tarea">${x.tarea}</p><form class="hueco"><p><span>${x.antes}</span>${caja(x, "decimal")}<span>${x.despues}</span></p><button class="principal">${B.revisar}</button></form>`;
    if (q.tarea) h += `<p class="tarea">${llena(q.tarea, d)}</p>`; if (q.opciones) h += `<ul class="opciones">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${o.t}</button></li>`).join("")}</ul>`;
    if (q.id === "cancela") h += `<div class="campo"><button class="paso-f" data-mueve="-1" aria-label="${G.asas.menos}">−</button><output>${V.n * 100} Hz</output><button class="paso-f" data-mueve="1" aria-label="${G.asas.mas}">+</button>${s.hecho ? "" : `<button class="principal" data-hacer="revisar">${B.revisar}</button>`}</div>`;
    if (q.campo) h += campo(q, d); if (q.nota && !s.hecho) h += `<p class="nota">${q.nota}</p>`;
    if (q.mover) h += `<div><button data-hacer="mover">${V.mueve ? q.volver : q.mover}</button></div>`; return h;
  }
  const liga = (k, t) => `<button class="liga" data-hacer="${k}">${t}</button>`;
  function aviso() {
    const q = p(), s = S(), d = datos(); if (s.pide) return `<p>${B.consulta}</p><div class="acciones"><button data-hacer="consulta">${B.abrir}</button></div>`; if (q.id === "fin") return "";
    let h = ""; const o = q.opciones?.find((x) => x.id === s.op);
    if (o) h = `<p>${o.r}</p>${s.hecho && q.cierre ? par(q.cierre) : ""}`; else if (s.hecho) h = par(q.bien.map((x) => llena(x, { ...d, ...s.dato }))); else if (s.err) return `<p>${llena((hueco() || q).mal[s.err] || "", { ...d, ...s.dato })}</p>`; if (!s.hecho) return h;
    const cambia = conVariante(), otro = cambia && s.ay >= 3;
    return h + (q.detalle ? `<details class="mas"><summary>${q.detalle[0]}</summary><p>${q.detalle[1]}</p></details>` : "") + (s.consulta ? `<p class="nota">${B.consultado}</p>` : "") + `<div class="acciones">${otro ? `<button data-hacer="variante">${B.variante}</button>` : ""}${!quieto && CIRCULOS.includes(q.id) ? liga("girar", B.girar) : ""}${!quieto && q.id === "multiplica" ? liga("trazar", B.trazar) : ""}${otro ? "" : liga(cambia ? "variante" : "repetir", cambia ? B.variante : B.repetir)}</div>`;
  }
  const junta = (h) => h.replace(/([a-zA-Z)₀-₉]|<\/sub>) = (?=[−\d(])/g, "$1\u00a0=\u00a0").replace(/(\d) (V·ms|V|Hz|ms|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/([\d.πn)]+) ([÷×]) (?=[\d(]|V)/g, "$1\u00a0$2\u00a0");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; document.body.dataset.paso = q.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); const con = hueco() || q; pon($("ayudas"), con.ayudas && !s.hecho ? Lecciones.ayudas(con, s, datos(), B) : "");
    if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true }); base.progreso(); $("figura").setAttribute("aria-label", G.figura[q.id]); sucio = true;
  }

  /* ── Respuestas ── */
  const foca = (q) => document.querySelector(q)?.focus({ preventScroll: true }), enfocaCampo = () => { const a = $("in-r"); if (a) { a.focus({ preventScroll: true }); a.closest("form").scrollIntoView({ block: "nearest" }); } };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const s = S(), q = p(), id = q.id; if (s.hecho) return; const k = kHueco(), v = M.leer(val("r")), c = M.juzgar(q.huecos ? `${id}-${k + 1}` : conVariante() ? id + clave() : id, v); s.pide = false; s.dato = { v: v === null ? "" : n(v) };
    if (c !== "bien") { s.err = c; return actualiza(); }
    s.err = null; if (q.huecos) { s.h = k + 1; s.ay = 0; s.val = {}; if (s.h < q.huecos.length) { actualiza(); return enfocaCampo(); } }
    lograr(); logro(); actualiza(); if (q.huecos) foca("#seguir");
  });
  function ponN(v) { const s = S(); v = K.lim(v, 1, 7); if (v === V.n) return; V.n = v; s.n = v; if (!s.hecho) s.err = null; guardar(); pintar(); dibujar(); }
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), { op: o, hacer: h, pieza: z, mueve } = b.dataset;
    if (o) { const antes = s.hecho; s.op = o; s.pide = false; if (q.opciones.find((x) => x.id === o).bien) { lograr(); if (!antes) logro(); } else { s.hecho = false; alto(); V.traza = 0; } actualiza(); foca(`[data-op="${o}"]`); }
    if (z) { s.pieza = z; const cual = [...document.querySelectorAll(`[data-pieza="${z}"]`)].indexOf(b); actualiza(); document.querySelectorAll(`[data-pieza="${z}"]`)[cual]?.focus({ preventScroll: true }); }
    if (mueve) { ponN(V.n + +mueve); foca(`[data-mueve="${mueve}"]`); }
    if (h === "ayuda") base.pedirAyuda(() => $("in-r") || document.querySelector(".asa"));
    if (h === "revisar") { const c = M.juzgarPrueba(V.n); s.dato = { v: V.n * 100 }; s.err = c === "bien" ? null : c; if (c === "bien") lograr(); actualiza(); foca(c === "bien" ? "#seguir" : "[data-hacer=revisar]"); }
    if (h === "cuenta") { s.k = toques() + 1; if (s.k === q.cuenta.length && !q.huecos) { lograr(); logro(); } actualiza(); const c = document.querySelector("[data-hacer=cuenta]"); if (c) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: "nearest" }); } else if (q.huecos) enfocaCampo(); else foca("#seguir"); }
    if (h === "mover") { const a = V.mueve; V.mueve = a ? 0 : 1; pintar(); V.mueve = a; anima([hacia("mueve", a, a ? 0 : 1, 0, 1.8)]); foca("[data-hacer=mover]"); }
    if (h === "girar") { alto(); V.col = V.r = 1; anima([vuelta(.2)]); } if (h === "trazar") { alto(); V.traza = 0; anima([trazo()]); } if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "variante") { s.variante = clave() === "a" ? "b" : "a"; base.repetir(); }
    if (h === "consulta") { s.consulta = true; s.pide = false; actualiza(); abrir("resumen"); }
  });
  $("resumen").onclick = () => { const s = S(); if (esC() && !s.hecho && !s.consulta) { s.pide = true; actualiza(); foca("[data-hacer=consulta]"); } else abrir("resumen"); };

  /* ── Qué señal, qué prueba y qué escala usa cada paso ── */
  const seno = (a) => (t) => a * M.sen(1, t);
  function ficha() {
    const id = p().id, d = D(), f = { f: M.cuadro, n: 1, T: 10, lo: -15, hi: 15, plo: -15, paso: 5 };
    return Object.assign(f, { cancela: { n: V.n }, calibra: { f: seno(15), curva: 1, plo: -5 }, "el-dos": { f: seno(8), curva: 1, plo: -5 }, "solo-la-suya": { f: (t) => M.suma([[1, 15], [3, 5]], t), curva: 1, n: 3 }, b3: { n: 3 }, b5: { n: 5 }, pares: { n: 4 }, general: { n: 3 }, integral: { n: 3 }, "c-error": { n: 2 }, "c-dos": { f: seno(15), curva: 1, plo: -5 },
      "c-coef": d && { f: M.senal(id, d), n: d.n, T: d.T, ...(d.V > 15 ? { lo: -20, hi: 20, plo: -20 } : {}) }, "c-transfer": d && { f: M.senal(id, d), T: d.T, mitad: d.V, ...(d.V > 15 ? { lo: -10, hi: 40, plo: -10, paso: 10 } : { lo: -5, plo: -5 }) } }[id]);
  }
  const amps = () => ({ "recuerda-l1": [[1, 15], ...(S().hecho ? [[3, 5 * V.r]] : [])], b1: [[1, 15 * V.r]], b3: [[1, 15], [3, 5 * V.r]], b5: [[1, 15], [3, 5], [5, 3 * V.r]] })[p().id] || M.serie(4);
  const modo = () => { const id = p().id; return { "recuerda-l1": "circ", fin: "circ", area: "uno", joroba: "joroba", "solo-la-suya": "siete" }[id] || (conVariante() && !S().hecho ? "uno" : "tres"); };
  const conBarras = () => p().id === "cancela" || (S().hecho && ["pares", "c-error"].includes(p().id));

  /* ── Encuadre: todos los paneles comparten X ── */
  let O = {}, F = {}, cajas = [];
  const hoja = (y, h, lo, hi, paso) => ({ y, h, lo, hi, paso, u: h / (hi - lo), Y: (v) => y + h - (v - lo) * h / (hi - lo) });
  function encuadre() {
    F = ficha(); const m = L.w < 520, w = L.w, h = L.h, num = m ? 46 : 50, der = m ? 30 : 34, util = w - num - der, arr = m ? 24 : 34, hu = m ? 23 : 36, ab = m ? 22 : 28, k = modo(); O = { m, num, gx: num, gw: util, T: F.T, k }; const libre = (usado) => Math.max(0, (h - usado) * (k === "circ" && m ? .45 : .2));
    if (k === "circ") { const cerca = p().id === "fin", an = cerca ? 50.4 : 42, u = Math.min((h - arr - ab - (m ? 70 : 100)) / 40, util * .5 / an, 9), y = libre(arr + 40 * u + ab + (m ? 70 : 100)) + arr; O.p1 = hoja(y, 40 * u, -20, 20, 5); O.cx = num + an * u / 2; O.gx = num + an * u; O.gw = util - an * u; O.fin = y + 40 * u; return; }
    if (k === "uno") { const a = Math.min(h - arr - ab - 20, m ? 260 : 320), y = libre(arr + a + ab) + arr; O.p1 = hoja(y, a, F.lo, F.hi, F.paso); O.fin = y + a; return; }
    if (k === "joroba") { O.num = O.gx = m ? 66 : 74; O.gw = w - O.gx - der; const a = Math.min(h - arr - ab - 8, O.gw * .95, 400), y = libre(arr + a + ab) + arr; O.gw = Math.min(O.gw, a * 1.25); O.T = 5; O.p3 = hoja(y, a, 0, M.V, M.V / 10); O.fin = y + a; return; }
    const desliza = p().id === "cancela", hs = desliza ? (m ? 66 : 84) : hu, siete = k === "siete", pie = m ? 44 : 58, disp = Math.min(h - arr - hu - hs - (siete ? hu : 0) - ab - pie, 430), a1 = disp * (siete ? .2 : .29), a2 = disp * (siete ? .14 : .18), a3 = disp - a1 - a2;
    let y = libre(arr + hu + hs + (siete ? hu : 0) + ab + pie + disp) + arr; O.p1 = hoja(y, a1, F.lo, F.hi, F.paso); y += a1 + hu; O.p2 = hoja(y, a2, -1, 1, 1); y += a2 + hs;
    if (siete) { const u = a3 / 30; O.p3 = hoja(y, 25 * u, -15, 10, 5); y += 25 * u + hu; O.p4 = hoja(y, 5 * u, 0, 5, 5); O.fin = y + 5 * u; } else { O.p3 = hoja(y, a3, F.plo, F.hi, F.paso); O.fin = y + a3; }
    const an = V.col * (42 * O.p1.u + (m ? 34 : 44)); O.cx = num + 21 * O.p1.u; O.gx = num + an; O.gw = util - an;
  }
  const X = (t) => O.gx + (t / O.T) * O.gw, col = (c, u) => K.tono(c, u), linea = (pts, a, c, u = 1, gu) => K.linea(g, pts, a, col(c, u), gu);
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = `${o.b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`; g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t }); if (!o.limpia) { g.lineWidth = 5; g.strokeStyle = col("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); } g.fillStyle = col(o.c || "tinta", o.op ?? 1); g.fillText(s, x, y); return a;
  }
  /* Cuadrícula de un panel, con sus números. izq: desde dónde se trazan las líneas (los círculos comparten la escala de la señal). */
  function plano(P1, o = {}) {
    const x0 = o.izq ?? O.gx, x1 = O.gx + O.gw, todas = P1.u * P1.paso >= 20, un = o.un || "", cero = P1.Y(0) - P1.y >= 14, fondo = P1.Y(P1.lo) - (cero ? P1.Y(0) : P1.y) >= 14;
    for (let v = P1.lo; v <= P1.hi + 1e-9; v += P1.paso) { linea([[x0, P1.Y(v)], [x1, P1.Y(v)]], 1, "linea"); if (todas || (v === P1.lo && v < 0 && fondo) || (Math.abs(v) < 1e-9 && cero) || v === P1.hi) letra(n(v) + (v === P1.hi ? un : ""), x0 - 7, P1.Y(v), { al: "right", c: "tenue" }); }
    for (let k = 0; k <= 10; k++) linea([[X(k * O.T / 10), P1.y], [X(k * O.T / 10), P1.y + P1.h]], 1, "linea"); linea([[X(O.T / 2), P1.y], [X(O.T / 2), P1.y + P1.h]], 1.25, "tenue", .7, [3, 4]);
    linea([[O.gx, P1.y], [O.gx, P1.y + P1.h]], 1.5, "tinta", .8); linea([[x0, P1.Y(0)], [x1, P1.Y(0)]], 1.5, "tinta", .8); if (x0 < O.gx) linea([[x0, P1.y], [x0, P1.y + P1.h]], 1.25, "tenue");
  }
  function ejeT(marcas = []) { const paso = O.gw / 10 < 21 ? 2 : 1; for (let k = 0; k <= 10; k += paso) { const t = k * O.T / 10, b = marcas.includes(t); letra(n(t) + (k === 10 ? " ms" : ""), X(t) + (k === 10 ? 8 : 0), O.fin + 14, { al: "center", c: b ? "tinta" : "tenue", b }); } }
  const titulo = (s, P1, c = "tinta") => letra(s, O.gx, P1.y - (O.m ? 12 : 14), { c });
  const curva = (fn, H, c, o = {}) => linea(Array.from({ length: (o.k || 500) + 1 }, (_, j) => { const t = (o.a ?? 0) + ((o.b ?? O.T) - (o.a ?? 0)) * j / (o.k || 500); return [X(t), H.Y(fn(t))]; }), o.w || 2.5, c, o.op ?? 1, o.gu);
  function senal(o = {}) {
    if (F.curva) return curva(F.f, O.p1, o.c || "tinta", o); const H = O.p1, a = F.f(F.T / 4), b = F.f(F.T * .75), T = F.T;
    linea([[X(0), H.Y(0)], [X(0), H.Y(a)], [X(T / 2), H.Y(a)], [X(T / 2), H.Y(b)], [X(T), H.Y(b)], [X(T), H.Y(0)]], o.w || 2.5, o.c || "tinta", o.op ?? 1, o.gu);
  }
  /* Una joroba: liso arriba, rayado abajo. El relleno y el signo dicen lo mismo que el color. */
  function joroba(fn, H, a, b, s, o = {}) {
    const op = o.op ?? 1, k = Math.max(24, Math.round((b - a) / O.T * 240)), e = (b - a) * 1e-6, pts = Array.from({ length: k + 1 }, (_, j) => { const t = a + e + (b - a - 2 * e) * j / k; return [X(t), H.Y(fn(t))]; });
    g.save(); g.beginPath(); g.moveTo(X(a), H.Y(0)); pts.forEach((q) => g.lineTo(q[0], q[1])); g.lineTo(X(b), H.Y(0)); g.closePath();
    if (s > 0) { g.fillStyle = col("guinda", .24 * op); g.fill(); } else if (s < 0) { g.clip(); g.strokeStyle = col("guinda", .62 * op); g.lineWidth = 1.25; g.beginPath(); const y0 = H.Y(0) - 2, y1 = H.Y(H.lo) + 2, al = y1 - y0, x1 = X(b) + al; for (let x = Math.floor((X(a) - al) / 6) * 6; x < x1; x += 6) { g.moveTo(x, y1); g.lineTo(x + al, y0); } g.stroke(); }
    g.restore(); K.linea(g, pts, 2.25, col("guinda", op));
  }
  /* El producto completo, tramo por tramo, como lo entrega el modelo. */
  function producto(o = {}) {
    const js = M.jorobas(o.f || F.f, F.n, F.T), H = o.H || O.p3, fn = M.producto(o.f || F.f, F.n, F.T), sueltas = o.fuera ? new Set(M.parejas(F.n).flat()) : null;
    js.forEach((j, k) => joroba(fn, H, j.a, j.b, j.s, { op: (o.op ?? 1) * (sueltas?.has(k) || (o.solo !== undefined && o.solo !== k) ? .38 : 1) }));
    if (o.signos !== false) js.forEach((j, k) => { if (!j.s) return; const ap = sueltas?.has(k) || (o.solo !== undefined && o.solo !== k), c = (j.a + j.b) / 2; letra(o.areas && !ap ? o.areas(j) : j.s > 0 ? "+" : "−", X(c), H.Y(fn(c) * (o.areas && !ap ? .32 : .45)), { al: "center", b: 1, t: o.areas && !ap ? 14 : O.m ? 16 : 18, c: "guinda", op: (o.op ?? 1) * (ap ? .5 : 1), limpia: j.s > 0 }); });
    return js;
  }
  const pie = (k) => O.fin + (O.m ? 22 : 28) + (O.m ? 11 : 13) + k * (O.m ? 19 : 22);
  const promedio = (v, H = O.p3) => linea([[O.gx, H.Y(v)], [O.gx + O.gw, H.Y(v)]], 2, "guinda", 1, [6, 4]);
  /* El renglón de resultados, bajo el eje: cada número con su unidad. */
  function renglon(neta, prom, k = 0) { let x = O.m ? 8 : O.num; const y = pie(k); if (neta !== null) x += letra(llena(R.neta, { a: n2(neta) }), x, y, { b: 1, c: "guinda" }) + 22; if (prom !== null) { linea([[x, y], [x + 20, y]], 2, "guinda", 1, [6, 4]); letra(llena(R.promedio, { a: n2(prom) }), x + 27, y, { b: 1, c: "guinda" }); } }
  /* Dos barras con la misma escala: 75 V·ms ocupan todo el ancho. */
  function barras(js) {
    const { arriba, abajo, neta } = M.balance(js), e = O.gw / (M.V * M.T * 2 / Math.PI), al = O.m ? 12 : 14, xf = O.gx + abajo * e;
    [[R.arriba, arriba], [R.abajo, abajo]].forEach(([s, v], k) => { const y = pie(k), an = v * e, x0 = O.gx; letra(s, x0 - 6, y, { al: "right" }); linea([[x0, y - al / 2], [x0, y + al / 2]], 1.5, "tinta", .8); if (an < 1) return; g.save(); g.beginPath(); g.rect(x0, y - al / 2, an, al); if (!k) { g.fillStyle = col("guinda", .24); g.fill(); } g.clip(); if (k) { g.strokeStyle = col("guinda", .62); g.lineWidth = 1.25; g.beginPath(); for (let x = x0 - al; x < x0 + an; x += 6) { g.moveTo(x, y + al / 2); g.lineTo(x + al, y - al / 2); } g.stroke(); } g.restore(); linea([[x0, y - al / 2], [x0 + an, y - al / 2], [x0 + an, y + al / 2], [x0, y + al / 2]], 1.5, "guinda"); });
    if (abajo > 1e-6) { linea([[xf, pie(0) - al + 2], [xf, pie(1) + al - 2]], 1.5, "tinta", 1, [3, 3]); } if (S().hecho && Math.abs(neta) < 1e-6) letra(llena(R.neta, { a: 0 }), O.gx + O.gw, pie(.5), { al: "right", b: 1, c: "guinda" });
  }
  const llave = (a, b, y, s, o = {}) => { linea([[X(a), y], [X(b), y]], 2, o.c || "guinda"); for (const t of [a, b]) linea([[X(t), y - 5], [X(t), y + 5]], 2, o.c || "guinda"); if (!s) return; const x = (X(a) + X(b)) / 2; if (!o.sobre) { g.font = '700 14px Aula, AulaMat, "Segoe UI", sans-serif'; const m = g.measureText(s).width / 2 + 8; g.fillStyle = col("fondo"); g.fillRect(x - m, y - 3, 2 * m, 6); } letra(s, x, o.sobre ? y - 13 : y, { al: "center", b: 1, c: o.c || "guinda", limpia: o.sobre }); };
  function pistas(x, y) { if (S().hecho) return; for (const s of [-1, 1]) { const px = x + s * 27; g.fillStyle = col("ambar"); g.beginPath(); g.moveTo(px + s * 8, y); g.lineTo(px - s * 4, y - 6); g.lineTo(px - s * 4, y + 6); g.fill(); } }

  /* Los tres paneles. o.op: qué tanto se ve cada uno; o.sin: el producto todavía no se dibuja. */
  function trio(o = {}) {
    const a = o.op || [1, 1, 1], abre = V.col > 0; plano(O.p1, { izq: abre ? O.num : undefined }); plano(O.p2); plano(O.p3); ejeT(o.marcas);
    titulo(R.senal, O.p1); const rot = [R.prueba, R.pruebaCorta].map((q) => llena(q, { f: n(F.n * 1000 / F.T) })); g.font = `14px Aula, AulaMat, "Segoe UI", sans-serif`; titulo(g.measureText(rot[0]).width < L.w - O.gx - 2 ? rot[0] : rot[1], O.p2, "ambart"); titulo(R.producto, O.p3, "guinda");
    if (!o.oculta) senal({ op: a[0], ...(abre ? { c: "tenue", gu: [5, 4], w: 2 } : {}) }); curva((t) => M.sen(F.n, t, F.T), O.p2, "ambar", { op: a[1] }); if (abre) circulos(amps(), O.p1);
    return o.sin ? [] : producto({ ...o, op: a[2] });
  }

  /* ── Los círculos de la lección 1: cada uno va montado en la punta del anterior ── */
  const aro = (x, y, r, c, w, op = 1) => { g.lineWidth = w; g.strokeStyle = col(c, op); g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 7); g.stroke(); };
  function circulos(cs, H) {
    const op = p().id === "recuerda-l1" || p().id === "fin" ? 1 : V.col, fn = (t) => M.suma(cs, t); let x = O.cx, y = H.Y(0);
    for (const [k, a] of cs) { const r = a * H.u, an = DPI * k * V.t / 10, x1 = x + r * Math.cos(an), y1 = y - r * Math.sin(an); if (r > .5) { aro(x, y, r, "guinda", 1.5, .65 * op); linea([[x, y], [x1, y1]], 2.25, "guinda", op); K.punto(g, x, y, 2.4, col("guinda", op)); } x = x1; y = y1; }
    if (op < 1) return; if (V.giro === null) curva(fn, H, "tinta"); else { curva(fn, H, "tinta", { op: .25 }); const q = V.giro * 10; curva(fn, H, "tinta", { a: 2.5, b: Math.min(10, 2.5 + q), w: 3 }); if (q > 7.5) curva(fn, H, "tinta", { a: 0, b: q - 7.5, w: 3 }); }
    linea([[x, y], [X(V.t), y]], 1.5, "tenue", .9, [3, 4]); K.punto(g, x, y, 4, col("tinta")); K.punto(g, X(V.t), y, 5, col("tinta")); if (O.p2) lista(cs, O.m ? 2 : 10, O.p2.y + 4);
  }
  function lista(cs, x, y) {
    const r = O.m ? 7 : 9, alt = O.m ? 20 : 26; cs.forEach(([k, a], j) => { const yy = y + j * alt, an = DPI * k * V.t / 10; if (a < .05) return; aro(x + r, yy, r, "guinda", 1.25, .6); linea([[x + r, yy], [x + r + r * Math.cos(an), yy - r * Math.sin(an)]], 2, "guinda"); const d = { a: n2(a), f: n(k * 100) }; g.font = `14px Aula, AulaMat, "Segoe UI", sans-serif`; const cabe = !O.p2 || x + 2 * r + 7 + g.measureText(llena(R.hz, d)).width < O.gx - 34; if (V.r === 1 || j < cs.length - 1) letra(llena(cabe ? R.hz : R.solo, d), x + 2 * r + 7, yy); });
  }
  function repaso() { const cs = amps(); plano(O.p1, { izq: O.num, un: " V" }); ejeT(); senal({ c: "tenue", gu: [5, 4], w: 2 }); letra(R.cuadrado, O.gx + O.gw, O.p1.Y(-17.5), { al: "right", c: "tenue" }); circulos(cs, O.p1); lista(cs, O.m ? 10 : O.num, O.fin + (O.m ? 20 : 30)); }

  /* ── La figura de cada paso ── */
  const E = {
    "recuerda-l1": repaso, fin: repaso,
    area() {
      const H = O.p1; plano(H); ejeT(); titulo(R.senal, H); for (const [a, b, s] of [[0, 5, 1], [5, 10, -1]]) joroba(() => s * M.V, H, a, b, s); senal();
      letra("+", X(2.5), H.Y(6.6), { al: "center", b: 1, t: 24, c: "guinda", limpia: 1 }); letra("−", X(7.5), H.Y(-6), { al: "center", b: 1, t: 24, c: "guinda" }); llave(0, 5, H.Y(2), "5 ms", { sobre: 1 }); letra("11.78 V", X(2.5), H.Y(13.4), { al: "center", b: 1 }); letra("−11.78 V", X(7.5), H.Y(-13.5), { al: "center", b: 1 });
    },
    multiplica() {
      const s = S(), z = V.traza, fn = M.producto(F.f, 1); trio({ sin: 1, marcas: [1, 6] }); const baja = O.p3.y + O.p3.h;
      if (z > 0) { g.save(); g.beginPath(); g.rect(O.gx - 2, O.p3.y - 4, z / 10 * O.gw + 2, O.p3.h + 8); g.clip(); producto({ signos: false }); g.restore(); if (z < 10) { linea([[X(z), O.p1.y], [X(z), baja]], 1.5, "tinta", .8); K.punto(g, X(z), O.p1.Y(F.f(z)), 5, col("tinta")); K.punto(g, X(z), O.p2.Y(M.sen(1, z)), 5, col("ambar")); K.punto(g, X(z), O.p3.Y(fn(z)), 5, col("guinda")); } }
      for (const [t, k] of [[1, 1], [6, -1]]) {
        linea([[X(t), O.p1.y], [X(t), baja]], 1.5, "tenue", 1, [3, 3]); const ve = t === 1 || s.hecho, v = M.sen(1, t);
        K.punto(g, X(t), O.p1.Y(k * M.V), 5, col("tinta")); letra((k > 0 ? "" : "−") + "11.78 V", X(t) + 9, O.p1.Y(k * M.V) + k * (O.m ? 13 : 15), { b: 1 }); K.punto(g, X(t), O.p2.Y(v), 5, col("ambar")); letra((k > 0 ? "" : "−") + "0.59", X(t) + (k > 0 ? 9 : -9), O.p2.Y(v) + k * (O.m ? 6 : 8), { b: 1, al: k > 0 ? "left" : "right", c: "ambart" });
        if (ve) { K.punto(g, X(t), O.p3.Y(fn(t)), 5, col("guinda")); letra("6.9 V", X(t) + 9, O.p3.Y(fn(t)) + (O.m ? 10 : 12), { b: 1, c: "guinda" }); } else letra(R.nose, X(t) + 9, O.p3.Y(0) - 14, { b: 1, t: 18, c: "guinda" });
      }
    },
    cancela() {
      const js = trio(); barras(js); const m = O.m, y = O.p2.y + O.p2.h + (m ? 17 : 22), a = O.gx + 16, b = O.gx + O.gw - 16, xn = (k) => a + (b - a) * (k - 1) / 6, x = xn(V.n), tot = M.balance(js), pc = (v) => Math.round(v / (tot.arriba + tot.abajo) * 100);
      linea([[a, y], [b, y]], 3, "linea"); linea([[a, y], [x, y]], 3, "ambar"); for (const k of M.FS) { K.punto(g, xn(k), y, 3.5, col(k <= V.n ? "ambar" : "tenue", k <= V.n ? 1 : .6)); letra(n(k * 100) + (k === 7 ? " Hz" : ""), xn(k) + (k === 7 ? 9 : 0), y + (m ? 20 : 24), { al: "center", c: k === V.n ? "tinta" : "tenue", b: k === V.n }); }
      pistas(x, y); const llevar = (dx) => ponN(Math.round(V.ag + dx * 6 / (b - a)));
      K.asa("prueba", x, y, { etiqueta: G.asas.prueba, min: 1, max: 7, valor: V.n, paso: 1, texto: llena(G.asas.pruebaV, { f: V.n * 100, a: pc(tot.arriba), b: pc(tot.abajo) }), llama: !S().hecho && V.n === 1, inicia: () => { V.ag = V.n; }, mover: llevar, poner: ponN }); banda.llevar = llevar;
      banda.style.cssText = `transform:translate(${O.gx}px,${O.p2.y - 6}px);width:${O.gw}px;height:${O.p2.h + 12}px`;
    },
    calibra() {
      const u = V.mueve, H = O.p3, fn = M.producto(F.f, 1); trio({ sin: 1 });
      const llenaH = (f, a, b, piso) => { g.beginPath(); g.moveTo(X(a), H.Y(piso)); for (let j = 0; j <= 60; j++) { const t = a + (b - a) * j / 60; g.lineTo(X(t), H.Y(f(t))); } g.lineTo(X(b), H.Y(piso)); g.closePath(); g.fill(); };
      g.fillStyle = col("guinda", .24); llenaH((t) => Math.min(7.5, fn(t)), 0, 10, 0);
      /* Cada medio pico gira media vuelta sobre el punto donde la curva cruza la línea, y cae justo en el hueco de junto. */
      for (const [c, s] of [[1.25, 1], [3.75, -1], [6.25, 1], [8.75, -1]]) { g.save(); g.translate(X(c), H.Y(7.5)); g.rotate(-s * Math.PI * u); g.translate(-X(c), -H.Y(7.5)); g.fillStyle = col("guinda", .5); llenaH(fn, Math.min(c, c + s * 1.25), Math.max(c, c + s * 1.25), 7.5); g.restore(); }
      curva(fn, H, "guinda", { w: 2.25, op: K.lerp(1, .45, u) }); promedio(7.5); if (u === 0) { for (const t of [2.5, 7.5]) letra(R.pico, X(t), H.Y(10), { al: "center", limpia: 1 }); letra(R.hueco, X(5), H.Y(5), { al: "center" }); } if (S().hecho) renglon(null, 7.5);
    },
    "el-dos"() { const s = S(); trio({ oculta: !s.hecho, signos: false }); promedio(4); renglon(null, 4); if (!s.hecho) letra(R.nose, X(5), O.p1.Y(0), { al: "center", b: 1, t: 24 }); else { linea([[X(2.5), O.p1.Y(0)], [X(2.5), O.p1.Y(8)]], 2.5, "guinda"); letra("8 V", X(2.5) + 9, O.p1.Y(4), { b: 1, c: "guinda" }); } },
    "solo-la-suya"() {
      plano(O.p1); plano(O.p2); plano(O.p3); plano(O.p4); ejeT(); titulo(R.senal, O.p1); titulo(llena(R.prueba, { f: 300 }), O.p2, "ambart"); titulo(R.parte15, O.p3, "guinda"); titulo(R.parte5, O.p4, "guinda"); senal(); curva((t) => M.sen(3, t), O.p2, "ambar");
      producto({ f: seno(15) }); producto({ f: (t) => 5 * M.sen(3, t), H: O.p4, signos: false }); letra(R.neta0, O.gx + O.gw, O.p3.y - (O.m ? 12 : 14), { al: "right", b: 1, c: "guinda" }); if (S().hecho) { promedio(2.5, O.p4); renglon(null, 2.5); }
    },
    joroba() {
      const H = O.p3, x1 = O.gx + O.gw, ve = S().hecho, fn = (t) => M.V * Math.sin(Math.PI * t / 5), cuadritos = () => { for (let k = 0; k <= 10; k++) { linea([[O.gx, H.y + k * H.h / 10], [x1, H.y + k * H.h / 10]], 1, "tenue", .32); linea([[X(k / 2), H.y], [X(k / 2), H.y + H.h]], 1, "tenue", .32); } }; if (ve) cuadritos();
      if (ve) M.tiras().forEach((q, j) => { const a = X(j * 5 / 6), b = X((j + 1) * 5 / 6), y = H.Y(q * M.V); g.fillStyle = col("guinda", .16); g.fillRect(a, y, b - a, H.Y(0) - y); linea([[a, H.Y(0)], [a, y], [b, y], [b, H.Y(0)]], 1.5, "guinda", .7); letra(n2(q), (a + b) / 2, H.Y(0) - 14, { al: "center", b: 1, limpia: 1 }); }); else { joroba(fn, H, 0, 5, 1); cuadritos(); }
      curva(fn, H, "guinda", { w: 2.75 }); linea([[O.gx, H.y], [x1, H.y], [x1, H.Y(0)], [O.gx, H.Y(0)], [O.gx, H.y]], 2, "tinta"); letra("11.78 V", O.gx - 8, H.y, { al: "right", c: "tenue" }); letra("0", O.gx - 8, H.Y(0), { al: "right", c: "tenue" }); for (let k = 0; k <= 5; k++) letra(k + (k === 5 ? " ms" : ""), X(k) + (k === 5 ? 6 : 0), O.fin + 15, { al: "center", c: "tenue" });
    },
    b1() {
      const k = toques(), una = n2(M.areaJoroba(1)) + (O.gw > 280 ? " V·ms" : ""); trio({ solo: k === 2 ? 0 : undefined, areas: k > 1 ? () => una : null });
      if (k === 2) { const H = O.p3; linea([[X(0), H.Y(0)], [X(0), H.Y(M.V)], [X(5), H.Y(M.V)], [X(5), H.Y(0)]], 1.75, "tinta", 1, [4, 3]); letra("11.78 V × 5 ms", X(5) + 8, H.Y(M.V) + 4, { b: 1 }); }
      if (k > 2) { promedio(7.5); llave(0, 10, pie(0), llena(R.duraT, { T: 10 })); renglon(75, 7.5, 1.1); }
    },
    b3() { const h = S().hecho ? 3 : kHueco(); trio({ fuera: h > 0 }); if (h > 1) promedio(2.5); if (h) renglon(25, h > 1 ? 2.5 : null); },
    b5() { const ve = S().hecho; trio({ fuera: ve }); if (ve) { promedio(1.5); renglon(15, 1.5); } },
    pares() { const js = trio(); if (S().hecho) { corchetes(js); barras(js); } },
    general() {
      const k = toques(), H = O.p3, js = trio({ fuera: kHueco() > 0 || S().hecho }); if (k > 1) { linea([[X(js[0].a), H.Y(0)], [X(js[0].a), H.Y(M.V)], [X(js[0].b), H.Y(M.V)], [X(js[0].b), H.Y(0)]], 1.75, "tinta", 1, [4, 3]); letra("V", X(js[0].b) + 7, H.Y(M.V) + 6, { b: 1 }); } if (k > 0) llave(js[0].a, js[0].b, H.Y(-3.4), "", {}), letra(R.duraJ, X((js[0].a + js[0].b) / 2), H.Y(-3.4) + 15, { al: "center", b: 1, c: "guinda" });
    },
    integral() {
      const z = S().pieza, bajo = .28, H = O.p3, op = { v: [1, bajo, bajo], sen: [bajo, 1, bajo], area: [bajo, bajo, 1], T: [bajo, bajo, 1], dos: [bajo, bajo, .5] }[z]; trio({ op, signos: !["area", "T", "dos"].includes(z) });
      if (z === "area") { const fn = M.producto(F.f, 3), k = 60; for (let j = 0; j < k; j++) { const t = (j + .5) * 10 / k, a = X(j * 10 / k), b = X((j + 1) * 10 / k); g.strokeStyle = col("guinda", .9); g.lineWidth = 1; g.strokeRect(a, Math.min(H.Y(0), H.Y(fn(t))), b - a, Math.abs(H.Y(fn(t)) - H.Y(0))); } }
      if (z === "T") { promedio(2.5); llave(0, 10, pie(0), llena(R.duraT, { T: 10 })); renglon(25, 2.5, 1.1); } if (z === "dos") { promedio(2.5); linea([[O.gx, H.Y(5)], [O.gx + O.gw, H.Y(5)]], 2.5, "guinda"); const x = X(2.5), a = H.Y(2.5), b = H.Y(5); linea([[x, a], [x, b + 5]], 2.5, "guinda"); g.fillStyle = col("guinda"); g.beginPath(); g.moveTo(x, b); g.lineTo(x - 5, b + 8); g.lineTo(x + 5, b + 8); g.fill(); letra("b₃ = 2 × 2.5 V = 5 V", O.m ? 8 : O.num, pie(0), { b: 1, c: "guinda" }); }
    },
    "c-coef"() { ejercicio(); }, "c-transfer"() { ejercicio(); },
    "c-error"() { const ve = S().hecho, js = trio({ sin: !ve }); if (ve) barras(js); else letra(R.nose, X(5), O.p3.Y(0), { al: "center", b: 1, t: 24, c: "guinda" }); },
    "c-dos"() { const ve = S().hecho; trio({ sin: !ve, signos: false }); if (ve) { promedio(7.5); renglon(null, 7.5); } else letra(R.nose, X(5), O.p3.Y(5), { al: "center", b: 1, t: 24, c: "guinda" }); }
  };
  function ejercicio() {
    const d = D(), ve = S().hecho, alt = F.mitad ? M.fijo(d.V) + " V" : llena(R.ideal, { V: M.fijo(d.V) }); if (!ve) { plano(O.p1); ejeT(); titulo(R.senal, O.p1); senal(); return letra(alt, X(O.T * .25), O.p1.Y(d.V) + 18, { al: "center", b: 1 }); }
    const js = trio({ fuera: d.n > 1 }), b = M.balance(js); letra(alt, X(O.T * .25), O.p1.Y(d.V) + (O.m ? 11 : 13), { al: "center", b: 1 }); promedio(b.neta / d.T); renglon(b.neta, b.neta / d.T);
  }
  /* Un corchete une cada pareja que se cancela. */
  function corchetes(js) { const y = O.p3.Y(-13.2); for (const [a, b] of M.parejas(F.n)) { const x0 = X((js[a].a + js[a].b) / 2), x1 = X((js[b].a + js[b].b) / 2); linea([[x0, y - 7], [x0, y], [x1, y], [x1, y - 7]], 2, "tinta"); } }

  /* La zona del panel de la prueba también se desliza; un gesto vertical sigue moviendo la página. */
  const banda = document.createElement("div"); banda.id = "banda"; { let x0 = null; banda.addEventListener("pointerdown", (e) => { x0 = e.clientX; V.ag = V.n; banda.setPointerCapture(e.pointerId); }); banda.addEventListener("pointermove", (e) => { if (x0 !== null) banda.llevar(e.clientX - x0); }); const fin = () => { x0 = null; }; banda.addEventListener("pointerup", fin); banda.addEventListener("pointercancel", fin); } $("encima").prepend(banda);
  function dibujar() { if (!L.w || !K.color.fondo) return; cajas = []; g.clearRect(0, 0, L.w, L.h); banda.style.cssText = "display:none"; encuadre(); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  let previo = 0;
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; const c = cola[0];
    if (c) { c.s += dt; if (c.s >= c.espera) { const u = Math.min(1, (c.s - c.espera) / c.dur); c.paso(u); if (u >= 1 && cola[0] === c) cola.shift(); sucio = true; } }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }
  function medir() { L.ajustar(); sucio = true; dibujar(); }
  /* El texto ámbar usa el tono con contraste de lectura; el trazo, el de siempre. */
  const leerBase = K.leerColores; K.leerColores = () => { leerBase(); const e = document.createElement("i"); e.style.color = "var(--ipn-ambar-t)"; document.body.append(e); K.color.ambart = getComputedStyle(e).color.match(/\d+/g).slice(0, 3).map(Number); e.remove(); };

  /* ── Resumen ── */
  function mini(k) {
    const w = (f, c, y, a = 4, b = 62, cierra) => { let d = ""; for (let j = 0; j <= 80; j++) d += `${j ? "L" : "M"}${(a + (b - a) * j / 80).toFixed(1)} ${(y - f(j / 80)).toFixed(1)}`; return `<path d="${d}${cierra ? "Z" : ""}" stroke="var(--${c})" stroke-width="1.75" ${cierra ? `fill="var(--${c})" fill-opacity=".2"` : ""}/>`; }, eje = (y) => `<path d="M4 ${y}H62" stroke="var(--tenue)"/>`, sq = (y, a) => `<path d="M4 ${y}V${y - a}H33V${y + a}H62V${y}" stroke="var(--tinta)" stroke-width="1.75"/>`, pr = (q, y, a) => eje(y) + w((u) => a * (u < .5 ? 1 : -1) * Math.sin(DPI * q * u), "guinda", y, 4, 62, 1), corta = (y, c = "guinda") => `<path d="M4 ${y}H62" stroke="var(--${c})" stroke-width="1.75" stroke-dasharray="4 3"/>`;
    const m = { tres: () => eje(14) + sq(14, 9) + eje(42) + w((u) => 9 * Math.sin(DPI * u), "ambar", 42) + pr(1, 78, 14), linea: () => pr(1, 64, 34) + corta(42.4), sen2: () => eje(64) + w((u) => 36 * Math.sin(DPI * u) ** 2, "guinda", 64, 4, 62, 1) + corta(46, "tinta"), jorobas: () => pr(3, 48, 26), n34: () => pr(3, 24, 16) + pr(4, 66, 16), alcance: () => eje(44) + sq(44, 20) }[k]();
    return `<svg viewBox="0 0 66 88" fill="none" aria-hidden="true">${m}</svg>`;
  }
  base.iniciar(); entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; }); document.fonts?.load("700 14px Aula").then(() => { sucio = true; }); document.fonts?.load("14px AulaMat").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, get cola() { return cola.length; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
