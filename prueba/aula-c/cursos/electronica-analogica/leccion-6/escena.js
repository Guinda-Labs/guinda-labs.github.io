/* La lección: dos límites. En el tiempo, la salida pedida (delgada) y la real (gruesa), con una regla que tiene la inclinación máxima del amplificador.
   En frecuencia, un rectángulo de área fija: alto = ganancia, largo = ancho de banda.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l6", { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const V = { T: 60, A: 4, t: 0, G: 10, agarre: 0, corrida: 0 }, INI = 6.5;
  const CIRCUITO = ["repaso", "aprieta", "cruce", "mide", "metodo", "completa", "ejercicio", "encoge", "recuerda", "simulador", "fin"];

  /* ── Pasos ── */
  function entrar() { const c = caso(); V.corrida = 0; V.T = c.T || 40; V.A = c.A || 4; V.G = c.G || 10; V.t = INI; V.agarre = 0; document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  const falta = () => { const s = S(), id = p().id; if (s.hecho || s.op) return false; if (id === "rectangulo") return (s.hi ?? 0) < 20; const pide = { aprieta: 24, cruce: -1, encoge: 10 }[id]; return pide !== undefined && (s.lo ?? 1e9) > pide; };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, salio = (k) => { const c = SIM.corridas[k]; return k ? `${cent(c.rapidez)} V/µs` : `${n(c.amplitud * 1000, 0)} mV`; };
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
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && ["metodo", "simulador"].includes(q.id)) || (s.hecho && ["encoge", "musculo"].includes(q.id)) || (q.id === "recuerda" && s.h);
    let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.huecos) for (const x of q.huecos.slice(0, s.h || 0)) h += `<div class="previo">${par([x.bien])}</div>`;
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/limites.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (q.cuenta && (s.k || 0) < q.cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|Ω|V\/µs|µs|kHz|MHz|Hz|mV|V|mA|ms|dB|000)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVΩ)]) ([÷·+−]) (?=[\d(R])/g, "\u00a0$1\u00a0").replace(/V\/µs/g, "V/\u2060µs").replace(/lección (\d)/g, "lección\u00a0$1").replace(/v_2 − v_1/g, "v_2\u00a0−\u00a0v_1").replace(/([vR])_(sal|entr|m|1|2|G)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  const mv = () => p().id === "encoge", amplitud = () => (mv() ? 100 * M.parte(1000 / V.T, 10) : Math.max(...curva(V.A, V.T)));
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, k = s.k || 0, c = caso(), d = (...x) => x.filter(Boolean).join(" "), que = (q) => !ok && llena(F.falta, { q }), u = mv() ? "milivolts" : "volts";
    const onda = llena(F.onda, { a: n(V.A), t: n(V.T, 1), u }), real = () => llena(F.real, { a: mv() ? n(amplitud(), 0) : cent(amplitud()), u }), rect = (q, f) => llena(F.rect, { g: n(q), f: n(f, 1) });
    const pideR = (v) => llena(F.pideR, { v }), pideG = (v) => llena(F.pideG, { v });
    const t = { repaso: () => d(F.repaso, que(F.amp)), aprieta: () => d(onda, real()), encoge: () => d(onda, real()), cruce: () => d(onda, F.regla, llena(F.punto, { v: cent(V.A * Math.sin(2 * Math.PI * V.t / V.T)), r: cent(M.inclina(V.A, V.T, V.t)) })), mide: () => d(onda, F.recta, ok ? F.otra : que(F.rapidez)), metodo: () => d(onda, F.regla, k > 3 && real()), completa: () => d(onda, F.regla, ok ? real() : que(F.rapidez)), ejercicio: () => d(onda, F.regla, ok ? real() : que(F.rapidez)),
      rectangulo: () => rect(V.G, 1000 / V.G), banda: () => (k > 2 ? rect(50, 20) : k ? rect(25, 40) : F.vacio), banda2: () => (ok || s.h ? rect(50, 40) : llena(F.sinLargo, { g: 50 })), elige: () => (ok ? rect(c.G, c.K / c.G) : llena(F.sinAlto, { f: n(c.K / c.G) })),
      musculo: () => d(F.hojas, k > 0 && pideR("0.003"), k > 1 && pideG("0.5")), rapida: () => d(F.hojas, (ok || s.h > 0) && pideR("0.47"), (ok || s.h > 1) && pideG("0.35")), recuerda: () => (ok ? d(F.circuito, onda, real()) : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.circuito), fin: () => d(F.circuito, onda, real()) };
    $("figura").setAttribute("aria-label", t[id]());
  }

  /* ── Respuestas ── */
  const sigueHueco = () => { const s = S(); s.h = (s.h || 0) + 1; s.ay = 0; s.err = null; s.n = 0; };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; lograr(); return actualiza(); }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false; if (q.huecos && (s.h || 0) < q.huecos.length - 1) { sigueHueco(); actualiza(); const x = hueco().campo; (x ? $("in-" + x.k) : document.querySelector("[data-op]")).focus({ preventScroll: true }); $("panel").scrollTop = 0; return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) { if (falta()) s.antes = 1; else { s.op = o; if (hueco().opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); sig?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas ── y, y0: arriba y abajo de la gráfica; yc: el amplificador del esquema */
  let O = {}, cajas = [], segs = [], sucio = true, previo = 0, memo = {};
  const curva = (A, T) => (memo.A === A && memo.T === T ? memo.y : (memo = { A, T, y: M.sigue(A, T) }).y);
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 42 : 54, u = L.w - x - (m ? 14 : 20), y = m ? 40 : 60, cir = CIRCUITO.includes(p().id) && !(m && p().id === "fin"), y0 = L.h - (cir ? (m ? 150 : K.lim(L.h * .4, 226, 270)) : m ? 58 : K.lim(L.h * .2, 96, 160));
    O = { m, x, u, y, y0, yc: y0 + (m ? 54 : 82), fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${cir ? O.yc + 108 : y0 + 44}px);width:${u}px`; sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /([vR])_(sal|entr|m|1|2|G)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  function letra(s, x, y, o = {}) {
    const q = mide(s, o); let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.min(x0, L.w - q.a - 2); const k = { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Ejes numerados ── o: x0, x1, y0 (arriba), y1 (abajo), rx, ry (rangos), cx, cy (paso), ux, uy (unidades) */
  function plano(o) {
    const { x0, x1, y0, y1, rx, ry } = o, X = (t) => x0 + (x1 - x0) * (t - rx[0]) / (rx[1] - rx[0]), Y = (v) => y1 - (y1 - y0) * (v - ry[0]) / (ry[1] - ry[0]), hilo = (a, b, c, d) => raya([[a, b], [c, d]], 1, "linea");
    const alto = (Y(0) - Y(o.cy)), salto = alto < 9 ? 5 : alto < 19 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 27 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) { hilo(x0, Y(k * o.cy), x1, Y(k * o.cy)); if (k % salto === 0) letra(n(k * o.cy, 2), x0 - 8, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 }); }
    for (let k = 0; k <= ultX; k++) { hilo(X(k * o.cx), y0, X(k * o.cx), y1); if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 16)), y1 + 14, { al: "right", c: "tenue" }); else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 44 : 50)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue" }); } }
    raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta"); raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, o.uyIzq ? x0 - (O.m ? 34 : 44) : x0 - 8, y0 - 18, { al: o.uyIzq ? "left" : "right", c: "tenue" }); return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x + 8; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 20, y]], w, col, d); const k = letra(s, x + 26, y, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 12 : 22); } }
  const PED = [R.pedida, "guinda", 2], REAL = [R.real, "tinta", 4.5], REGLA = [R.regla, "azul", 3];
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }

  /* ── Esquema: el no inversor de la lección 1. Entra por +; R2 regresa a v_m y R1 va a tierra. ── */
  function zig(p0, p1, c, z = O.m ? 5 : 7) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 9 : 14), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 16 : 22))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.5, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 8]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 8 + k * 4], [x + w, y + 8 + k * 4]], 2, "tinta")); }
  function esquema(r2, yc = O.yc, o = {}) {
    const m = O.m, W = Math.min(O.u, 460), x0 = O.x + (O.u - W) / 2 + (m ? 30 : 44), xo = O.x + (O.u + W) / 2 - (m ? 34 : 50), q = m ? 9 : 14, h = m ? 19 : 29, w = m ? 34 : 50, xa = x0 + (xo - x0) * .46, xm = xa - (m ? 20 : 30), yb = yc + (m ? 44 : 62), cable = (...a) => raya(a, 2.25, "tinta"), t = { b: 1, t: tl() };
    cable([x0, yc - q], [xa, yc - q]); cable([xa, yc + q], [xm, yc + q], [xm, yb]); cable([xa + w, yc], [xo, yc]); const xr = xo - (m ? 12 : 18); cable([xr, yc], [xr, yb]); zig([xm, yb], [xr, yb], "tinta"); zig([x0, yb], [xm, yb], "tinta"); tierra(x0, yb);
    g.beginPath(); g.moveTo(xa, yc - h); g.lineTo(xa + w, yc); g.lineTo(xa, yc + h); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); for (const [s, y] of [["+", yc - q], ["−", yc + q]]) { fuente(m ? 14 : 18, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, xa + (m ? 7 : 11), y); }
    borne(x0, yc - q); borne(xo, yc); nodo(xm, yb); nodo(xr, yc); letra("v_entr", x0 - 9, yc - q, { ...t, al: "right" }); letra("v_sal", xo + 9, yc, t); letra("v_m", xm - 8, yc + q + (m ? 4 : 6), { ...t, al: "right" });
    const ye = yb - (m ? 14 : 20); letra(o.r2 || `R2 = ${r2} kΩ`, (xm + xr) / 2 + (m ? 6 : 0), ye, { al: "center", t: tl() }); letra(m ? "R1 = 10 kΩ" : "R1 = 10 kΩ", x0 + (m ? 16 : 0) + (xm - x0 - (m ? 16 : 0)) / 2, yb + (m ? 15 : 22), { al: "center", t: tl() });
  }

  /* ── La onda en el tiempo ── o: tf, ct, t0 (cruce), ry, cy, uy, real, regla, recta */
  function onda(o) {
    const { A, T } = V, q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, o.tf], ry: o.ry, cx: 10, cy: o.cy, ux: "µs", uy: o.uy || "V" }), px = o.tf / (q.x1 - q.x0), t = (x) => (x - q.x0) * px - o.t0;
    if (o.real) { const f = mv() ? (x) => A * M.parte(1000 / T, V.G) * Math.sin(2 * Math.PI * t(x) / T - M.atraso(1000 / T, V.G)) : ((y) => (x) => M.fase(y, t(x) / T))(curva(A, T)); traza(q, f, 4.5, "tinta"); }
    traza(q, (x) => A * Math.sin(2 * Math.PI * t(x) / T), 2, "guinda"); return Object.assign(q, { t0: o.t0 });
  }
  /* Segmento de inclinación s (V/µs) que pasa por (t, v). */
  const inclinada = (q, t, v, s, dt, w, col, d) => { const f = Math.min(1, 3.2 / Math.abs(s * dt || 1e-9)), e = dt * f; g.save(); g.beginPath(); g.rect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); g.clip(); raya([[q.X(t - e), q.Y(v - s * e)], [q.X(t + e), q.Y(v + s * e)]], w, col, d); g.restore(); };
  const reglaEn = (q, t = q.t0, v = 0) => inclinada(q, t, v, M.S, 7, 3, "azul");
  const pideTxt = () => llena(R.pide, { a: n(V.A, 2), r: cent(M.pide(V.A, V.T)) });

  /* ── Asas: lo ámbar se arrastra ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 15 : 20, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(21, 0), q(21 + l, 0)], 2.5, "ambar", [1, 6]); raya([q(15 + l, -6), q(22 + l, 0), q(15 + l, 6)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); describir(); sucio = true; }, suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  function asaT(q, min, max) {
    const s = S(), x = q.X(q.t0 + V.T / 2), y = q.Y(0), ppt = q.X(1) - q.X(0); if (!s.movio) punta(x, y, Math.PI);
    const pone = (T) => { V.T = K.lim(Math.round(T * 2) / 2, min, max); recorre(V.T, caso().T); };
    K.asa("periodo", x, y, { etiqueta: G.asas.periodo, min, max, valor: V.T, paso: 1, texto: llena(G.asas.periodoV, { t: n(V.T) }), llama: !s.movio, inicia: () => { V.agarre = V.T; }, mover: (dx) => pone(V.agarre + 2 * dx / ppt), poner: pone, suelta });
  }
  function asaOnda(q) {
    const s = S(), v = V.A * Math.sin(2 * Math.PI * V.t / V.T), x = q.X(q.t0 + V.t), y = q.Y(v), ppt = q.X(1) - q.X(0); if (!s.movio) for (const a of [0, Math.PI]) punta(x, y, a);
    const pone = (t) => { V.t = K.lim(Math.round(t * 4) / 4, -7, 7); recorre(V.t, INI); };
    K.asa("tiempo", x, y, { etiqueta: G.asas.tiempo, min: -7, max: 7, valor: V.t, paso: .5, texto: llena(G.asas.tiempoV, { v: cent(v), r: cent(M.inclina(V.A, V.T, V.t)) }), llama: !s.movio, inicia: () => { V.agarre = V.t; }, mover: (dx) => pone(V.agarre + dx / ppt), poner: pone, suelta });
  }
  function asaA(q, min, max) {
    const s = S(), x = q.X(q.t0 + V.T / 4), y = q.Y(V.A), ppv = q.Y(0) - q.Y(1); if (!s.movio) punta(x, y, -Math.PI / 2);
    const pone = (a) => { V.A = M.limpio(K.lim(Math.round(a * 10) / 10, min, max)); recorre(V.A, caso().A); };
    K.asa("amplitud", x, y, { etiqueta: G.asas.amplitud, min, max, valor: V.A, paso: .1, texto: llena(G.asas.amplitudV, { a: n(V.A), r: cent(M.pide(V.A, V.T)) }), llama: !s.movio, inicia: () => { V.agarre = V.A; }, mover: (dx, dy) => pone(V.agarre - dy / ppv), poner: pone, suelta });
  }

  /* ── El rectángulo ── 10 de ganancia por 10 kHz en cada cuadro */
  const planoG = (gm, fm) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, fm], ry: [0, gm], cx: 10, cy: 10, ux: R.kHz, uy: R.ganancia, uyIzq: 1 });
  function rect(gm, fm, G0, f, o = {}) {
    const q0 = { X: (t) => O.x + O.u * t / fm, Y: (v) => O.y0 - (O.y0 - O.y) * v / gm }; if (G0 && f) { g.fillStyle = K.tono("guinda", .14); g.fillRect(q0.X(0), q0.Y(G0), q0.X(f) - q0.X(0), q0.Y(0) - q0.Y(G0)); }
    const q = planoG(gm, fm); if (o.curva) { const pts = []; for (let x = o.curva / gm; x <= fm; x += fm / 200) pts.push([q.X(x), q.Y(o.curva / x)]); raya(pts, 1.5, "tenue", [3, 5]); }
    if (G0 && f) { raya([[q.X(0), q.Y(G0)], [q.X(f), q.Y(G0)], [q.X(f), q.Y(0)]], 3, "guinda"); if (!o.asa) nodo(q.X(f), q.Y(G0), "guinda", 6); }
    else if (G0) { raya([[q.X(0), q.Y(G0)], [O.fin, q.Y(G0)]], 3, "guinda", [7, 6]); letra(R.falta, q.X(fm / 2), q.Y(G0) - (O.m ? 14 : 18), { al: "center", b: 1, t: tl(), c: "guinda" }); }
    else if (f) { raya([[q.X(f), q.Y(0)], [q.X(f), O.y]], 3, "guinda", [7, 6]); letra(R.faltaG, q.X(f) - 12, q.Y(gm / 2) - (O.m ? 0 : 0), { al: "right", b: 1, t: tl(), c: "guinda" }); } return q;
  }
  const esquinaTxt = (G0, f) => llena(R.esquina, { g: n(G0), f: n(f, 1) });
  function asaRect(q) {
    const s = S(), f = 1000 / V.G, x = q.X(f), y = q.Y(V.G); if (!s.movio) { const pts = []; for (let k = 11.6; k <= 17; k += .3) pts.push([q.X(1000 / k), q.Y(k)]); raya(pts, 2.5, "ambar", [1, 6]); const e = pts.at(-1), a = Math.atan2(e[1] - pts.at(-3)[1], e[0] - pts.at(-3)[0]), r = (u, w) => [e[0] + Math.cos(a) * u - Math.sin(a) * w, e[1] + Math.sin(a) * u + Math.cos(a) * w]; raya([r(-7, -6), r(1, 0), r(-7, 6)], 2.5, "ambar"); }
    const pone = (v) => { V.G = K.lim(Math.round(v), 10, 50); recorre(V.G, 10); }, pf = q.X(1) - q.X(0), pg = q.Y(0) - q.Y(1);
    /* El dedo se mueve libre; la esquina toma el punto de la curva en la misma dirección desde el origen. */
    K.asa("esquina", x, y, { etiqueta: G.asas.esquina, min: 10, max: 50, valor: V.G, paso: 1, texto: llena(G.asas.esquinaV, { g: V.G, f: n(f, 1) }), llama: !s.movio, inicia: () => { V.agarre = V.G; }, mover: (dx, dy) => pone(Math.sqrt(1000 * Math.max(1, V.agarre - dy / pg) / Math.max(1, 1000 / V.agarre + dx / pf))), poner: pone, suelta });
  }

  /* ── Dos hojas de datos: barras sobre la misma escala de 0 a 1.2 ── */
  function hojas(rap, gbw) {
    const m = O.m, x0 = O.x, x1 = O.fin, X = (v) => x0 + (x1 - x0) * v / 1.2, h = m ? 22 : 32, sep = m ? 6 : 12, bloque = 2 * h + 3 * sep, y1 = m ? 56 : 84, y2 = y1 + bloque + (m ? 92 : 128), sube = m ? 38 : 50;
    for (const [y, tit, k, pide] of [[y1, R.gbw, "gbw", gbw], [y2, R.rap, "rap", rap]]) {
      letra(tit, x0, y - sube, { b: 1, t: tl() }); for (let j = 0; j <= 6; j++) { raya([[X(j * .2), y], [X(j * .2), y + bloque]], 1, "linea"); letra(n(j * .2, 1), X(j * .2), y + bloque + 13, { al: "center", c: "tenue", b: j === 0 }); }
      ["A", "B"].forEach((a, j) => { const v = M.amps[a][k], yy = y + sep + j * (h + sep), col = j ? "guinda" : "azul"; g.fillStyle = K.tono(col); g.fillRect(x0, yy, X(v) - x0, h); letra(a, x0 - 12, yy + h / 2, { al: "right", b: 1, t: tl(), c: col }); fuente(tl(), 1); g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = K.tono("fondo"); g.fillText(n(v), x0 + 14, yy + h / 2); });
      raya([[x0, y + bloque], [x1, y + bloque]], 1.75, "tinta"); raya([[x0, y], [x0, y + bloque]], 1.75, "tinta");
      if (pide !== undefined) { const x = Math.max(X(+pide), x0 + 1.5); raya([[x, y - 6], [x, y + bloque]], 6, "fondo"); raya([[x, y - 6], [x, y + bloque]], 3, "tinta", [6, 4]); letra(llena(R.pideN, { v: pide }), x, y - (m ? 16 : 20), { al: +pide < .1 ? "left" : "center", b: 1, t: tl() }); }
    } cuentas();
  }

  /* ── Paso 1: la figura de la lección 5, solo con lo que hace falta ── */
  function repaso() {
    const m = O.m, ok = S().hecho, W = Math.min(O.u, 520), x0 = O.x + (O.u - W) / 2 - (m ? 14 : 10), px = W / 50, y = L.h * (m ? .5 : .46), t = { al: "center", b: 1, t: tl() }, xs = [0, 20, 30, 50].map((r) => x0 + r * px + (m ? 6 : 0)), cota = (a, b, yy, s, c, abajo) => { raya([[a, yy], [b, yy]], 2, c); for (const x of [a, b]) raya([[x, yy - 7], [x, yy + 7]], 2, c); letra(s, (a + b) / 2, yy + (abajo ? 1 : -1) * (m ? 17 : 22), { ...t, c }); };
    zig([xs[0], y], [xs[1], y], "tinta"); zig([xs[1], y], [xs[2], y], "guinda"); zig([xs[2], y], [xs[3], y], "tinta"); for (const x of [xs[0], xs[3]]) borne(x, y); for (const x of [xs[1], xs[2]]) nodo(x, y);
    letra("R = 20 kΩ", (xs[0] + xs[1]) / 2, y - (m ? 20 : 28), t); letra("R_G = 10 kΩ", (xs[1] + xs[2]) / 2, y + (m ? 22 : 30), { ...t, c: "guinda" }); letra("R = 20 kΩ", (xs[2] + xs[3]) / 2, y - (m ? 20 : 28), t);
    cota(xs[1], xs[2], y - (m ? 62 : 86), R.senal, "guinda"); cota(xs[0], xs[3], y + (m ? 66 : 92), ok ? llena(R.todoV, { v: 4 }) : R.todo, "tinta", 1); for (const [x, a, b] of [[xs[1], -1, 62], [xs[2], -1, 62], [xs[0], 1, 66], [xs[3], 1, 66]]) raya([[x, y + a * 10], [x, y + a * (m ? b - 8 : b * 1.39 - 10)]], 1, "linea"); cuentas();
  }
  /* ── Paso 16: lo que dio ngspice ── */
  function grafica() {
    const k = V.corrida, c = SIM.corridas[k], esc = k ? 1 : 1000, q = plano({ x0: O.x, x1: O.fin, y0: O.y, y1: L.h - (O.m ? 26 : 70), rx: [0, 40], ry: [[-125, 125], [-1.5, 1.5], [-5, 5]][k], cx: k ? 5 : 5, cy: [25, .5, 1][k], ux: "µs", uy: k ? "V" : "mV" });
    leyenda(O.y - (O.m ? 24 : 34), [PED, REAL]); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2] * esc)]), 4.5, "tinta"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1] * esc)]), 2, "guinda"); cuentas();
  }

  const V5 = { ry: [-6, 6], cy: 1, tf: 60, t0: 20 }, ley = (...a) => leyenda(O.y - (O.m ? 24 : 34), a), final = () => { onda({ ...V5, real: 1 }); ley(PED, REAL); if (!O.m || p().id !== "fin") esquema(30); cuentas(); };
  const E = {
    repaso,
    aprieta() { const q = onda({ ...V5, real: 1 }); ley(PED, REAL); esquema(30); cuentas(llena(R.periodo, { t: n(V.T) })); asaT(q, 20, 60); },
    cruce() { const ok = S().hecho, q = onda({ ...V5, real: ok }), v = V.A * Math.sin(2 * Math.PI * V.t / V.T); reglaEn(q, q.t0 + V.t, v); inclinada(q, q.t0 + V.t, v, M.inclina(V.A, V.T, V.t), 7, 4, "guinda"); ley(PED, ...(ok ? [REAL] : []), REGLA); esquema(30); cuentas(llena(R.aqui, { r: cent(M.inclina(V.A, V.T, V.t)) })); asaOnda(q); },
    mide() { const q = onda({ ...V5, t0: 10 }), s = [[q.X(10), q.Y(0)], [q.X(20), q.Y(4)]]; raya([[q.X(8), q.Y(-.8)], [q.X(22), q.Y(4.8)]], 3, "tinta", [7, 5]); if (S().hecho) { raya([s[0], [q.X(20), q.Y(0)], s[1]], 2, "tinta"); traza(q, (x) => 2 * Math.sin(2 * Math.PI * ((x - q.x0) / (q.X(1) - q.X(0)) - 10) / V.T), 2, "azul"); raya([[q.X(8), q.Y(-.4)], [q.X(22), q.Y(2.4)]], 3, "azul", [7, 5]); nodo(q.X(20), q.Y(2), "azul", 5.5); } for (const a of s) nodo(a[0], a[1], "tinta", 5.5); ley(PED, [R.recta, "tinta", 3, [7, 5]], ...(S().hecho ? [[R.otra, "azul", 2]] : [])); esquema(30); cuentas(); },
    metodo() { const k = S().k || 0, q = onda({ ...V5, real: k > 3 }); if (k > 1) inclinada(q, q.t0, 0, M.pide(V.A, V.T), 7, 3, "tinta", [7, 5]); reglaEn(q); ley(PED, ...(k > 3 ? [REAL] : []), REGLA); esquema(30); cuentas(); },
    completa() { const ok = S().hecho, q = onda({ ...V5, real: ok }); reglaEn(q); ley(PED, ...(ok ? [REAL] : []), REGLA); esquema(30); cuentas(ok && pideTxt()); if (ok) asaA(q, 1, 4.5); },
    ejercicio() { const ok = S().hecho, q = onda({ ...V5, real: ok }); reglaEn(q); ley(PED, ...(ok ? [REAL] : []), REGLA); esquema(30); cuentas(ok && pideTxt()); },
    encoge() { const q = onda({ ry: [-125, 125], cy: 25, tf: 60, t0: 20, uy: "mV", real: 1 }); ley(PED, REAL); esquema(90); cuentas(llena(R.chica, { f: n(1000 / V.T, 0), a: n(amplitud(), 0) })); asaT(q, 8, 40); },
    rectangulo() { const ok = S().hecho, q = rect(55, 105, V.G, 1000 / V.G, { asa: 1, curva: ok && 1000 }); cuentas(esquinaTxt(V.G, 1000 / V.G)); asaRect(q); },
    banda() { const k = S().k || 0, d = k > 2 ? [50, 20] : k ? [25, 40] : []; rect(60, 60, d[0], d[1], { curva: k && 1000 }); cuentas(k && esquinaTxt(...d)); },
    banda2() { const s = S(), v = s.h || s.hecho; rect(60, 60, 50, v ? 40 : 0, { curva: v && 2000 }); cuentas(v && esquinaTxt(50, 40)); },
    elige() { const c = caso(), f = c.K / c.G, ok = S().hecho; rect(60, 80, ok ? c.G : 0, f, { curva: ok && c.K }); cuentas(ok && esquinaTxt(c.G, f)); },
    musculo() { const k = S().k || 0; hojas(k > 0 ? "0.003" : undefined, k > 1 ? "0.5" : undefined); },
    rapida() { const h = S().hecho ? 2 : S().h || 0; hojas(h > 0 ? "0.47" : undefined, h > 1 ? "0.35" : undefined); },
    recuerda() { if (S().hecho) return final(); onda0(); }, simulador() { if (S().hecho) return grafica(); esquema(30, L.h / 2 - 20, { r2: "R2" }); cuentas(); }, fin: final
  };
  function onda0() { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); }
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas figuras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, eje = l("M4 6V82M4 44H62", "tenue", 1.25), sen = "M4 44C12 4 20 4 32 44S52 84 60 44";
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      triangulo: eje + l("M4 58L18 28L46 68L60 48", "tinta", 4) + l("M4 44C10 4 18 4 26 44S42 84 48 44C52 20 56 14 60 14", "guinda", 1.75), cruce: eje + l(sen, "guinda", 2) + l("M22 14L42 74", "tinta", 3, "5 4"),
      area: `<rect x="6" y="16" width="16" height="64" fill="var(--guinda)" opacity=".25"/><rect x="6" y="59" width="52" height="21" fill="var(--guinda)" opacity=".25"/>` + l("M6 16H22V80M6 59H58V80", "guinda", 2.5) + l("M5 6V80H62", "tenue", 1.25), elige: `<rect x="6" y="14" width="44" height="11" fill="var(--azul)"/><rect x="6" y="29" width="18" height="11" fill="var(--guinda)"/><rect x="6" y="52" width="14" height="11" fill="var(--azul)"/><rect x="6" y="67" width="44" height="11" fill="var(--guinda)"/>` + l("M30 8V44M30 46V82", "tinta", 2.5, "4 3"),
      desajuste: eje + l("M4 34H62", "tinta", 1.5, "3 3") + l("M4 34C12 10 20 10 32 34S52 58 60 34", "tinta", 4) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
