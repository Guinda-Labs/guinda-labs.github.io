/* La lección: una cadena de círculos que gira y cuya punta dibuja la onda, con la misma escala que la gráfica.
   st = lo que la persona hizo (se guarda); V = lo que la figura muestra ahora. Tiempos en ms, alturas en voltios. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2), DPI = Math.PI * 2;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: "aulac-fourier-l1", indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial, sucio = true, espera = 0;
  const { p, S, hecho, val, ir, lograr, abrir, actualiza } = base;
  const V = { t: 2.5, max: 0, giro: null, a: 15, b: 5, c: 3, d: 2, m: 1, n: 4, cur: 3, ag: 0 };
  const esC = (id = p().id) => id.startsWith("c-"), clave = () => S().variante || "a", D = () => M.variantes[clave()];
  const datos = () => { if (!esC()) return {}; const d = D(), f = M.pasan(d); return { ...d, r1: n(5 * d.f), r2: n2(d.A / 7), r3: n2(d.A - d.A / 3 + d.A / 5), a3: n2(d.A / 3), a5: n2(d.A / 5), f3: n(3 * d.f), f5: n(5 * d.f) }; };

  /* ── Movimiento: una fila de tramos con pausa; con movimiento reducido se va directo al final ── */
  let cola = [];
  function anima(tramos) { cola = tramos.map((q) => ({ espera: 0, dur: 1, ...q, s: 0 })); if (quieto) { cola.forEach((q) => q.paso(1)); cola = []; } sucio = true; }
  const alto = () => { cola = []; V.giro = null; clearTimeout(espera); };
  /* Una vuelta completa: sale de 2.5 ms, da la vuelta y regresa a 2.5 ms. */
  const vuelta = (pausa = 1) => ({ espera: pausa, dur: 6, paso: (u) => { V.giro = u; V.t = (2.5 + 10 * u) % 10; V.max = Math.max(V.max, Math.min(10, 2.5 + 10 * u)); if (u === 1) { V.giro = null; V.t = 2.5; } } });
  const hacia = (k, de, a, pausa = 0, dur = 1) => ({ espera: pausa, dur, paso: (u) => { V[k] = u === 1 ? a : K.lerp(de, a, K.suave(u)); } });
  function logro() {
    const id = p().id; clearTimeout(espera);
    if (id === "giro" || id === "quinta-a") anima([vuelta()]); if (id === "septima") anima([hacia("m", 0, 1, 1), vuelta(.6)]);
    if (id === "pico") anima([{ espera: 1, dur: 4, paso: (u) => { V.n = Math.round(K.lerp(4, 50, u * u)); } }]);
  }
  function entrar() {
    const id = p().id, s = S(), ya = s.hecho; alto(); Object.assign(V, { t: 2.5, max: 0, a: 15, b: 5, c: 3, d: 2, m: 1, n: 4, cur: 3 });
    if (id === "amplitud") V.cur = ya ? 10 : 3; if (id === "giro") { V.t = ya ? 2.5 : 0; V.max = ya ? 10 : 0; } if (id === "primera") V.a = ya ? 15 : 8; if (id === "quinta-a") V.c = ya ? 3 : 0; if (id === "septima") V.m = ya ? 1 : 0;
    if (id === "tercera") { V.b = [0, 0, 3, 5, 5][s.k || 0]; } if (id === "pico") V.n = ya ? 50 : 4; if (id === "fin") { s.hecho = true; anima([vuelta()]); }
  }

  /* ── Panel ── */
  const campo = () => `<div class="campo"><label for="in-r">${p().campo}</label><input id="in-r" data-v="r" inputmode="${p().id === "falta" ? "text" : "decimal"}" autocomplete="off" value="${esc(val("r"))}" ${S().hecho ? "readonly" : ""}><span>${p().unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div>`;
  const tabla = (q) => `<table class="datos"><thead><tr>${q.cab.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${q.filas.map((f) => `<tr>${f.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  function cuerpo() {
    const q = p(), s = S(), d = datos(), texto = (a) => `<div class="texto">${par(a.map((x) => llena(x, d)))}</div>`; let h = "";
    if (q.terminos) h += `<div class="serie"><span>${q.inicio}</span>${q.terminos.map((x, k) => `<button data-ter="${k}" aria-pressed="${s.ter === k}">${x}</button>${k < 2 ? "<span>+</span>" : "<span>+ …</span>"}`).join("")}</div>${s.ter === undefined ? `<p class="nota">${q.notaTerminos}</p>` : ""}`;
    if (q.id === "pico") h += texto(q.texto); if (q.tabla) h += tabla(q.tabla); if (q.id !== "pico") h += texto(q.texto); if (q.ejemplo) h += `<ol class="cuenta">${q.ejemplo.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    if (q.cuenta) { if (s.k) h += `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>`; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; }
    if (q.id === "fin") { const f = P.filter((x) => x.id !== "fin" && !hecho(x.id)), c = P.filter((x) => esC(x.id)), solos = c.filter((x) => hecho(x.id) && !st[x.id].ay && !st[x.id].consulta).length;
      h += texto(q.queda) + `<div class="texto nota">${par([...(f.length ? [llena(q.falta, { lista: f.map((x) => x.indice).join("; ") })] : []), llena(q.limpio, { n: solos })])}</div><div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../index.html">${q.curso}</a></div>`;
      return h + `<details><summary>${q.retos.titulo}</summary>${q.retos.lista.map((x) => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join("")}</details>`; }
    if (q.tarea) h += `<p class="tarea">${llena(q.tarea, d)}</p>`; if (q.nota && !s.hecho) h += `<p class="nota">${q.nota}</p>`;
    if (q.opciones) h += `<ul class="opciones">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}">${llena(o.t, d)}</button></li>`).join("")}</ul>`;
    if (q.campo) h += `<form>${campo()}</form>`; if (q.mejor && s.mejor && !s.hecho) h += `<p class="nota">${llena(q.mejor, { r: M.fijo(s.mejor[1]), a: n(s.mejor[0]) })}</p>`; return h;
  }
  const liga = (k, t) => `<button class="liga" data-hacer="${k}">${t}</button>`;
  function aviso() {
    const q = p(), s = S(), d = datos(); if (s.pide) return `<p>${B.consulta}</p><div class="acciones"><button data-hacer="consulta">${B.abrir}</button></div>`; if (q.id === "fin") return "";
    let h = ""; const o = q.opciones?.find((x) => x.id === s.op);
    if (o) h = `<p>${llena(o.r, d)}</p>${s.hecho && q.cierre ? par(q.cierre) : ""}${q.prueba ? `<p>${q.prueba}</p>` : ""}`; else if (s.hecho) h = par(q.bien.map((x) => llena(x, d))); else if (s.err) return `<p>${llena(q.mal[s.err], { ...d, ...s.dato })}</p>`; if (!s.hecho) return h;
    const otro = esC() && s.ay >= 3; return h + (s.consulta ? `<p class="nota">${B.consultado}</p>` : "") + `<div class="acciones">${otro ? `<button data-hacer="variante">${B.variante}</button>` : ""}${["giro", "tercera", "quinta-a", "septima"].includes(q.id) && !quieto ? liga("girar", B.girar) : ""}${otro ? "" : liga(esC() ? "variante" : "repetir", esC() ? B.variante : B.repetir)}</div>`;
  }
  const junta = (h) => h.replace(/([a-zA-Z)]) = (−?[\d.]+)/g, "$1\u00a0=\u00a0$2").replace(/(\d) (V|Hz|ms|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/([\d.]+) ÷ ([\d.]+)/g, "$1\u00a0÷\u00a0$2");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), q.ayudas && !s.hecho ? Lecciones.ayudas(q, s, datos(), B) : "");
    if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true }); base.progreso(); $("figura").setAttribute("aria-label", G.figura[q.id]); sucio = true;
  }

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const s = S(), id = p().id; if (s.hecho) return; const v = M.leer(val("r")), c = M.juzgar(esC() ? id + clave() : id, v); s.pide = false; s.dato = { v: v === null ? "" : n(v) }; s.num = v;
    if (c === "bien") { s.err = null; lograr(); if (id === "amplitud") V.cur = 10; logro(); } else s.err = c; actualiza();
  });
  const foca = (q) => document.querySelector(q)?.focus({ preventScroll: true });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (o) { const antes = s.hecho; s.op = o; s.pide = false; if (q.opciones.find((x) => x.id === o).bien) { lograr(); if (!antes) logro(); } else s.hecho = false; actualiza(); foca(`[data-op="${o}"]`); }
    if (b.dataset.ter) { s.ter = +b.dataset.ter; actualiza(); foca(`[data-ter="${s.ter}"]`); }
    if (h === "ayuda") base.pedirAyuda(() => $("in-r") || document.querySelector(".asa"));
    if (h === "cuenta") { alto(); s.k = (s.k || 0) + 1; V.t = 2.5; if (s.k === 2) { V.b = 0; anima([hacia("b", 0, 3, .6), vuelta(.4)]); } if (s.k === 3) { V.b = 3; anima([hacia("b", 3, 7, 1.4), hacia("b", 7, 5, 1.4)]); } if (s.k === 4) { V.b = 5; lograr(); } actualiza(); (document.querySelector("[data-hacer=cuenta]") || $("seguir")).focus({ preventScroll: true }); if (!s.hecho) document.querySelector("[data-hacer=cuenta]").scrollIntoView({ block: "nearest" }); }
    if (h === "girar") { alto(); V.b = 5; V.c = 3; V.m = 1; anima([vuelta(.2)]); } if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "variante") { S().variante = clave() === "a" ? "b" : "a"; base.repetir(); }
    if (h === "consulta") { s.consulta = true; s.pide = false; actualiza(); abrir("resumen"); }
  });
  $("resumen").onclick = () => { const s = S(); if (esC() && !s.hecho && !s.consulta) { s.pide = true; actualiza(); foca("[data-hacer=consulta]"); } else abrir("resumen"); };
  /* Con teclado se juzga al quedarse quieto, para que se pueda pasar de largo y volver. */
  const soltar = (fn) => (tecla) => { clearTimeout(espera); const id = p().id; if (tecla) espera = setTimeout(() => p().id === id && fn(), 1100); else fn(); };
  const juzga = (c, dato) => { const s = S(); if (s.hecho) return; s.dato = dato; s.err = c === "bien" ? null : c; if (c === "bien") { lograr(); logro(); } actualiza(); if (c === "bien" && !document.activeElement?.closest?.("#panel,footer")) $("seguir").focus({ preventScroll: true }); };
  const mejor = (a, r) => { const s = S(); if (!s.mejor || r < s.mejor[1] - 1e-9) s.mejor = [a, r]; };
  const sueltaGiro = soltar(() => { const c = M.juzgarGiro(V.t); if (c === "bien") V.t = 2.5; juzga(c, { v: n(M.suma([[1, 10]], V.t), 1) }); });
  const sueltaA = soltar(() => { const r = M.eficaz([[1, V.a]]), c = M.juzgarPrimera(V.a); mejor(V.a, r); if (c === "bien") V.a = 15; juzga(c, { v: n(V.a), r: M.fijo(r) }); });
  const sueltaC = soltar(() => { mejor(V.c, M.eficaz(amps())); juzga(M.juzgarQuinta(V.c), { v: n(V.c) }); });

  /* ── Lo que hay encadenado en cada paso ── */
  function amps() {
    const id = p().id, s = S(), tres = [[1, 15], [3, 5], [5, 3]];
    if (id === "giro") return [[1, 10]]; if (id === "primera") return [[1, V.a]]; if (id === "falta") return [[1, 15]]; if (id === "tercera") return (s.k || 0) < 2 ? [[1, 15]] : [[1, 15], [3, V.b]]; if (id === "quinta-f") return tres.slice(0, 2); if (id === "quinta-a") return [[1, 15], [3, 5], [5, V.c]];
    if (id === "septima") return s.hecho ? [...tres, [7, 15 / 7 * V.m]] : tres; if (id === "pico") return M.serie(V.n); if (["suma4", "nombre", "fin"].includes(id)) return M.serie(4);
    if (esC()) { const v = M.serie(4, D().V); return s.hecho ? v.slice(0, id === "c-amp" ? 4 : 3) : v.slice(0, 1); } return tres;
  }

  /* ── Encuadre: una sola escala de voltios para círculos, gráfica y lo que falta ── */
  const movil = () => L.w < 520; let O = {}, cajas = [];
  const modo = () => ({ amplitud: "solo", frecuencia: "solo", giro: "giro", inversor: "inv", "c-frec": "comp", "c-amp": "comp", "c-filtro": "par", fin: "comp", suma3: "suma", suma4: "suma", "c-suma": "suma" })[p().id] || (p().id === "tercera" && S().k > 3 ? "suma" : "doble");
  function encuadre() {
    const m = movil(), w = L.w, h = L.h, num = m ? 38 : 44, der = m ? 27 : 30, arr = m ? 14 : 24, ab = m ? 26 : 32, util = w - num - der, k = modo(), hueco = k === "suma" ? (m ? 40 : 62) : m ? 14 : 34, zona = { giro: 24, doble: 50.4, suma: 50.4, comp: p().id === "fin" ? 50.4 : 47 }[k] || 0;
    const V1 = 50, V2 = { doble: 30, par: 50 }[k] || 0, pie = k === "inv" ? (m ? 66 : 110) : k === "comp" ? (m ? 74 : 104) : 0, altoV = h - arr - ab - (V2 ? hueco : 0) - pie;
    const u = Math.min(altoV / (V1 + V2), zona ? util * (k === "giro" ? .46 : .5) / zona : 99, 10), an = zona * u, total = arr + V1 * u + (V2 ? hueco + V2 * u : 0) + ab + pie, y = Math.max(0, (h - total) * .4) + arr;
    O = { m, u, num, cx: num + an / 2, gx: num + an, gw: util - an, y, y0: y + 25 * u, h: V1 * u, T: esC() ? D().T : 10, pie, zona: an }; O.fin = O.y + O.h; if (k === "doble") { const hs = m ? 40 : 62; O.y = Math.max(0, (h - arr - 50 * u - hs - Math.min(h - arr - ab - hs - 50 * u, 190) - ab) * .4) + arr; O.y0 = O.y + 25 * u; O.fin = O.y + O.h; } if (V2) { O.f0 = O.fin + hueco + V2 * u / 2; O.fh = V2 * u; O.fin = O.f0 + O.fh / 2; }
    if (k === "suma") { const u0 = Math.min((h - arr - ab - hueco - 96) / 50, util * .5 / 50.4); O.u = u0; O.zona = 50.4 * u0; O.cx = num + O.zona / 2; O.gx = num + O.zona; O.gw = util - O.zona; O.h = 50 * u0; O.fh = Math.min(h - arr - ab - hueco - O.h, 190); O.y = Math.max(0, (h - arr - O.h - hueco - O.fh - ab) * .4) + arr; O.y0 = O.y + 25 * u0; O.fin = O.y + O.h; O.p1 = O.fin + hueco; O.pfin = O.p1 + O.fh; }
  }
  const X = (t) => O.gx + (t / O.T) * O.gw, Y = (v) => O.y0 - v * O.u, F = (v) => O.f0 - v * O.u;
  const col = (c, u) => K.tono(c, u), linea = (pts, a, c, u = 1, gu) => K.linea(g, pts, a, col(c, u), gu);
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = `${o.b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`; g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t }); g.lineWidth = 5; g.strokeStyle = col("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); g.fillStyle = col(o.c || "tinta"); g.fillText(s, x, y);
  }
  const tl = () => (O.m ? 14 : 16);
  function plano(marcas = []) {
    const q = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => k * O.T / 10), m = O.m;
    for (let v = -25; v <= 25; v += 5) { linea([[O.num, Y(v)], [O.gx + O.gw, Y(v)]], 1, "linea"); const y5 = O.u * 5 >= 14; if (O.u * 5 >= 17 || v % 10 === 0 || (y5 && Math.abs(v) === 25)) letra(n(v) + (v === (y5 ? 25 : 20) ? " V" : ""), O.num - 7, Y(v), { al: "right", c: "tenue" }); }
    if (O.f0) { const l = modo() === "par" ? 25 : 15; for (let v = -l; v <= l; v += 5) { linea([[O.gx, F(v)], [O.gx + O.gw, F(v)]], 1, "linea"); if (v % 10 === 0 || (!m && O.u * 5 >= 17)) letra(n(v) + (v === (m ? l - 5 : l) ? " V" : ""), O.gx - 7, F(v), { al: "right", c: "tenue" }); } }
    const tramos = [[O.y, O.y + O.h]]; if (O.f0) tramos.push([O.f0 - O.fh / 2, O.f0 + O.fh / 2]);
    for (const [a, b] of tramos) { for (const t of q) linea([[X(t), a], [X(t), b]], 1, "linea"); for (const k of [.25, .5, .75]) linea([[X(O.T * k), a], [X(O.T * k), b]], 1.25, "tenue", .55, [2, 5]); linea([[O.gx, a], [O.gx, b]], 1.75, "tinta"); }
    linea([[O.num, Y(0)], [O.gx + O.gw, Y(0)]], 1.5, "tinta", .8); if (O.f0) linea([[O.gx, F(0)], [O.gx + O.gw, F(0)]], 1.5, "tinta", .8); if (O.gx > O.num) linea([[O.num, O.y], [O.num, O.y + O.h]], 1.25, "tenue");
    const y = O.fin + 14, paso = O.gw / 10 < 21 ? 2 : 1; for (let k = 0; k <= 10; k += paso) if (!marcas.some((t) => Math.abs(X(t) - X(q[k])) < (k === 10 ? 34 : n(t).length > 3 ? 27 : 20))) letra(n(q[k]) + (k === 10 ? " ms" : ""), X(q[k]) + (k === 10 ? 8 : 0), y, { al: "center", c: "tenue" });
    for (const t of marcas) letra(n(t), X(t), y, { al: "center", b: 1 });
  }
  const pts = (fn, a, b, Yf = Y, k = 500) => Array.from({ length: k + 1 }, (_, j) => { const t = a + (b - a) * j / k; return [X(t), Yf(fn(t))]; });
  const curva = (fn, c = "tinta", o = {}) => linea(pts(fn, o.a ?? 0, o.b ?? O.T, o.Y, o.k), o.w || 2.75, c, o.op ?? 1, o.gu);
  const cuadrado = (V1 = M.V, o = {}) => { const T = O.T, H = o.Y || Y, e = [[X(0), H(0)], [X(0), H(V1)], [X(T / 2), H(V1)], [X(T / 2), H(-V1)], [X(T), H(-V1)], [X(T), H(0)]]; linea(e, o.w || 2, o.c || "tenue", 1, o.solido ? null : [5, 4]); };
  const rotuloCuadrado = (s = "11.8", v = -19.6) => letra(llena(R.cuadrado, { V: s }), O.gx + O.gw - 2, Y(v), { al: "right", c: "tenue" });
  function flecha(x, v0, v1, c = "guinda", w = 3) { const a = Y(v0), b = Y(v1), s = b < a ? 1 : -1, l = Math.min(8, Math.abs(a - b) * .6); linea([[x, a], [x, b + s * l * .7]], w, c); g.fillStyle = col(c); g.beginPath(); g.moveTo(x, b); g.lineTo(x - l * .62, b + s * l); g.lineTo(x + l * .62, b + s * l); g.fill(); }
  /* Puntas junto a un asa: hacia dónde se puede mover. */
  function pistas(x, y, a) { if (S().hecho) return; for (const s of [a, a + Math.PI]) { const px = x + 27 * Math.cos(s), py = y - 27 * Math.sin(s); g.fillStyle = col("ambar"); g.beginPath(); for (const [d, r] of [[0, 8], [2.3, 6], [-2.3, 6]]) g.lineTo(px + r * Math.cos(s + d), py - r * Math.sin(s + d)); g.fill(); } }
  const aro = (x, y, r, c, w, op = 1, gu) => { g.save(); if (gu) g.setLineDash(gu); g.lineWidth = w; g.strokeStyle = col(c, op); g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 7); g.stroke(); g.restore(); };

  /* La cadena: cada círculo va montado en la punta del anterior. */
  function cadena(cs, o = {}) {
    let x = O.cx, y = O.y0; cs.forEach(([k, a], j) => {
      const act = o.activo === k, apaga = o.solo !== undefined && o.solo !== j, c = act ? "ambar" : "guinda", op = apaga ? .28 : 1, r = Math.abs(a) * O.u, an = DPI * k * V.t / O.T + (a < 0 ? Math.PI : 0), x1 = x + r * Math.cos(an), y1 = y - r * Math.sin(an);
      if (r > .5) { aro(x, y, r, c, o.solo === j ? 3 : 1.5, (act || o.solo === j ? 1 : .65) * op); linea([[x, y], [x1, y1]], o.solo === j ? 4 : 2.25, c, op); K.punto(g, x, y, 2.6, col(c, op)); } x = x1; y = y1;
    }); return [x, y];
  }
  const guia = (y, x) => linea([[O.num, y], [x, y]], 1.5, "tenue", .9, [3, 4]);
  /* Punta de la cadena, su altura en el eje y el mismo punto en la curva. */
  function escena(cs, o = {}) {
    const fn = (t) => M.suma(cs, t, O.T), c = o.c || "tinta", k = cs.length > 8 ? 2400 : 500;
    if (V.giro === null) curva(fn, c, { k, op: o.tenue ? .35 : 1 }); else { curva(fn, c, { op: .25 }); const q = V.giro * O.T, a = O.T / 4; curva(fn, c, { a, b: Math.min(O.T, a + q), w: 3.25 }); if (a + q > O.T) curva(fn, c, { a: 0, b: a + q - O.T, w: 3.25 }); }
    const vis = o.cadena || cs, [x, y] = cadena(vis, o); if (o.sinGuia) return [x, y]; guia(y, X(V.t)); K.punto(g, x, y, 4.5, col("tinta")); K.punto(g, X(V.t), y, 5.5, col(c)); return [x, y];
  }
  /* Panel de lo que falta: mismo eje t y los mismos pixeles por voltio. */
  function falta(cs, o = {}) {
    const f = (t) => M.falta(cs, t), k = cs.length > 8 ? 2400 : 600; g.fillStyle = col("guinda", .16);
    for (const [a, b] of [[1e-6, 5 - 1e-6], [5 + 1e-6, 10 - 1e-6]]) { const q = pts(f, a, b, F, k / 2); g.beginPath(); g.moveTo(X(a), F(0)); q.forEach((z) => g.lineTo(z[0], z[1])); g.lineTo(X(b), F(0)); g.fill(); K.linea(g, q, 2.25, col("guinda")); }
    if (V.giro !== null) linea([[X(V.t), O.f0 - O.fh / 2], [X(V.t), O.f0 + O.fh / 2]], 1.5, "tenue", .9, [3, 4]);
    const xl = O.m ? 8 : 20, y1 = O.f0 - O.fh / 2; if (O.m) letra(R.falta, O.gx + O.gw, O.f0 + O.fh / 2 - 7, { al: "right", c: "guinda" }); else letra(R.falta, O.gx + O.gw, y1 - 13, { al: "right", c: "guinda" });
    if (!o.sinLectura) letra(llena(R.eficaz, { r: M.fijo(M.eficaz(cs)) }), xl, y1 + (O.m ? 4 : 2), { b: 1, t: tl() }); if (!o.sinLista) lista(cs, xl, y1 + (O.m ? 24 : 32), o);
  }
  /* Cada círculo por separado: hacia dónde apunta su radio ahora, cuánto mide y cuántas vueltas da. */
  function lista(cs, x, y, o = {}) {
    const r = O.m ? 7 : 9, alto = O.m ? 18 : 25; cs.forEach(([k, a], j) => { const yy = y + j * alto, c = o.activo === k ? "ambar" : "guinda", an = DPI * k * V.t / O.T, ap = o.solo !== undefined && o.solo !== j ? .28 : 1; aro(x + r, yy, r, c, 1.25, .6 * ap); linea([[x + r, yy], [x + r + r * Math.cos(an), yy - r * Math.sin(an)]], 2, c, ap); g.font = `14px Aula, AulaMat, "Segoe UI", sans-serif`; const d = { a: n2(a), n: k, f: n(k * (o.hz || 100)) }, cabe = (t) => x + 2 * r + 7 + g.measureText(llena(t, d)).width < O.gx - 42; letra(llena([o.hz ? R.hz : k > 1 ? R.vueltas : R.vuelta1, o.hz ? R.hz : R.vueltaC].find((t) => cabe(t) && (k === 1 || o.hz || t === R.vueltas)) || R.solo, d), x + 2 * r + 7, yy, { c: ap < 1 ? "tenue" : "tinta" }); });
  }
  function numeradas(cs) { M.crestas(cs).forEach((c, j) => { const x = X(c.t) + (c.v > 11 ? (c.t < 2.5 ? 3 : -3) : 0); K.punto(g, X(c.t), F(c.v), 4, col("guinda")); letra(String(j + 1), x + (c.v > 11 && c.t < 2.5 ? 6 : 0), F(c.v) - 12, { al: "center", b: 1, t: 16 }); }); }
  function marcaT(t) { linea([[X(t), O.y], [X(t), O.y + O.h]], 1.5, "tenue", 1); if (O.f0) linea([[X(t), O.f0 - O.fh / 2], [X(t), O.f0 + O.fh / 2]], 1.5, "tenue", 1); }
  /* Deslizador con números, bajo los círculos. */
  function regla(k, titulo, o) {
    const m = O.m, a = m ? 24 : 34, b = O.gx - (m ? 48 : 62), yb = O.f0 - O.fh / 2 + (m ? 64 : 78), x = a + (b - a) * (o.valor - o.min) / (o.max - o.min); letra(titulo, m ? 8 : 20, O.f0 - O.fh / 2 + (m ? 28 : 34), { c: "ambar" === o.c ? "tinta" : "tinta" });
    linea([[a, yb], [b, yb]], 3, "linea"); linea([[a, yb], [x, yb]], 3, "ambar"); letra(String(o.min) + (o.un || ""), a, yb + 31, { al: "center", c: "tenue" }); letra(o.max + (o.un || ""), b, yb + 31, { al: "center", c: "tenue" });
    K.asa(k, x, yb, { ...o, inicia: () => { cola = []; V.ag = o.valor; }, mover: (dx) => o.poner(K.lim(Math.round((V.ag + dx * (o.max - o.min) / (b - a)) / o.paso) * o.paso, o.min, o.max)) });
  }
  function asaRadio(k, x, y, cual, max, etiqueta, suelta) { const px = Math.max(O.u, 8); K.asa(k, x, y, { etiqueta, min: 0, max, valor: V[cual], paso: .5, texto: llena(G.asas.ampV, { a: n(V[cual]), r: M.fijo(M.eficaz(amps())) }), llama: !S().mejor, inicia: () => { clearTimeout(espera); V.ag = V[cual]; }, mover: (dx, dy) => { V[cual] = K.lim(Math.round((V.ag - dy / px) * 2) / 2, 0, max); sucio = true; }, poner: (v) => { V[cual] = v; dibujar(); }, suelta }); pistas(x, y, Math.PI / 2); }
  /* Las alturas de un mismo instante, una tras otra: cada flecha empieza donde terminó la anterior. Escala propia, más grande, con sus números. */
  function cascada(cs, o = {}) {
    const tope = cs[0][1] > 18 ? 25 : 20, C = (v) => O.pfin - v * O.fh / tope, paso = O.gw / (cs.length + 1), xc = (j) => O.gx + paso * (j + .5), xl = O.m ? 8 : 20;
    for (let v = 0; v <= tope; v += 5) { linea([[O.gx, C(v)], [O.gx + O.gw, C(v)]], v ? 1 : 1.5, v ? "linea" : "tinta"); if (O.fh * 5 / tope >= 17 || v % 10 === 0) letra(n(v) + (v === tope ? " V" : ""), O.gx - 7, C(v), { al: "right", c: "tenue" }); }
    linea([[O.gx, O.p1], [O.gx, O.pfin]], 1.75, "tinta"); letra(llena(R.instante, { t: n(O.T / 4) }), O.gx + O.gw, O.p1 - 13, { al: "right" }); if (o.eficaz) letra(llena(R.eficaz, { r: M.fijo(M.eficaz(cs)) }), xl, O.p1 - 13, { b: 1, t: tl() }); lista(o.oculta && o.hz ? cs.slice(0, 1) : cs, xl, O.p1 + (O.m ? 10 : 14), o);
    let v = 0; cs.forEach(([k, a], j) => { const s = j % 2 ? -a : a, x = xc(j); if (!(o.oculta && o.hz && j)) letra(n(k * (o.hz || 100)) + (j ? "" : " Hz"), x - (j || paso > 50 ? 0 : 10), O.pfin + 14, { al: "center", c: "tenue" }); if (o.oculta) return;
      linea([[x, C(v + s)], [xc(j + 1), C(v + s)]], 1.25, "tenue", 1, [3, 3]); const y0 = C(v), y1 = C(v + s), e = y1 < y0 ? 1 : -1, l = 9; linea([[x, y0], [x, y1 + e * l * .7]], 3, "guinda"); g.fillStyle = col("guinda"); g.beginPath(); g.moveTo(x, y1); g.lineTo(x - 5.5, y1 + e * l); g.lineTo(x + 5.5, y1 + e * l); g.fill(); if (!(o.callada === j)) letra((s < 0 ? "−" : j ? "+" : "") + n2(a) + " V", x, y1 - e * 12, { al: "center", b: 1, c: "guinda" }); v += s; });
    letra(R.suma, xc(cs.length), O.pfin + 14, { al: "center" }); if (o.fin) { const x = xc(cs.length); K.punto(g, x, C(v), 5, col("tinta")); letra(n2(v) + " V", x, C(v) + (cs.length % 2 ? 17 : -15), { al: "center", b: 1, t: tl() }); } else letra(R.nose, xc(cs.length), C(tope * .3), { al: "center", b: 1, t: 24, c: "guinda" });
  }
  const punto = (t, v, c = "tinta", H = Y) => K.punto(g, X(t), H(v), 5, col(c));
  const D10 = (t) => 10 * Math.sin(DPI * t / 10), S15 = (t) => 15 * Math.sin(DPI * t / 10);

  const E = {
    amplitud() {
      const s = S(); plano(); curva(D10); if (s.err && s.num > 0 && s.num <= 25 && Math.abs(s.num - 10) > .2) { curva((t) => s.num * Math.sin(DPI * t / 10), "ambar", { gu: [6, 5], w: 2 }); letra(llena(R.candidata, { a: n2(s.num) }), X(7.5), Y(-s.num) + (s.num > 10 ? 16 : -16), { al: "center", t: tl() }); }
      linea([[O.gx, Y(V.cur)], [O.gx + O.gw, Y(V.cur)]], 2, "ambar"); if (s.hecho) { flecha(X(2.5), 0, 10); letra("10 V", X(2.5) + 12, Y(5), { b: 1, c: "guinda", t: tl() }); return; } const x = X(8.6), y = Y(V.cur); pistas(x, y, Math.PI / 2);
      K.asa("cur", x, y, { etiqueta: G.asas.cursor, min: -25, max: 25, valor: V.cur, paso: .5, texto: G.asas.cursorV, llama: V.cur === 3, inicia: () => { V.ag = V.cur; }, mover: (dx, dy) => { V.cur = K.lim(Math.round((V.ag - dy / O.u) * 4) / 4, -25, 25); sucio = true; }, poner: (v) => { V.cur = v; dibujar(); } });
    },
    frecuencia() { plano(); curva(D10); const y = Y(17); linea([[X(0), y], [X(10), y]], 2, "guinda"); for (const t of [0, 10]) linea([[X(t), y - 8], [X(t), y + 8]], 2, "guinda"); letra(R.periodo, X(5), y - 16, { al: "center", b: 1, c: "guinda", t: tl() }); letra(R.segundo, X(5), Y(-17), { al: "center", t: tl() }); },
    giro() {
      const s = S(), cs = [[1, 10]]; plano(s.hecho && V.giro === null ? [2.5] : []); if (V.max > .01) curva(D10, "tinta", { b: V.max, op: V.giro === null ? 1 : .9 }); const [x, y] = cadena(cs); guia(y, X(V.t)); K.punto(g, x, y, 5, col("tinta")); K.punto(g, X(V.t), y, 5.5, col("tinta")); linea([[X(V.t), y], [X(V.t), Y(0)]], 1.5, "tenue", .9, [3, 4]);
      letra(llena(R.radio, { a: 10 }), O.cx, Y(-13), { al: "center", c: "guinda", t: tl() }); letra(llena(R.lectura, { t: n(V.t, 1), v: n(D10(V.t), 1) }), O.gx + O.gw / 2, Y(18), { al: "center", b: 1, t: tl() });
      if (s.hecho) return; const an = DPI * V.t / 10; pistas(x, y, an + Math.PI / 2);
      K.asa("giro", x, y, { etiqueta: G.asas.giro, min: 0, max: 10, valor: V.t, paso: .25, texto: llena(G.asas.giroV, { t: n2(V.t), v: n(D10(V.t), 1) }), llama: !s.err, inicia: () => { clearTimeout(espera); V.ag = [x, y, V.t]; }, mover: (dx, dy) => { const a = Math.atan2(O.y0 - (V.ag[1] + dy), V.ag[0] + dx - O.cx) / DPI * 10; let d = ((a - V.t) % 10 + 15) % 10 - 5; ponT(V.t + d); }, poner: ponT, suelta: sueltaGiro });
    },
    inversor() { plano(); cuadrado(M.V, { solido: 1, c: "tinta", w: 2.75 }); letra(R.ideal, O.gx + O.gw - 2, Y(-17.5), { al: "right", c: "tenue", t: tl() }); const a = O.m ? 14 : 26, y = O.fin + 28 + (O.m ? 22 : 46), x0 = X(0), w = O.gw * .55; K.linea(g, Array.from({ length: 121 }, (_, j) => [x0 + w * j / 120, y - a * Math.sin(DPI * j / 120)]), 2.5, col("guinda")); letra(R.forma, x0 + w + 12, y, { c: "guinda" }); },
    primera() {
      const s = S(), cs = amps(), a = s.hecho ? "guinda" : "ambar"; plano(); cuadrado(); rotuloCuadrado(); const [x, y] = escena(cs, { activo: s.hecho ? 0 : 1, c: s.hecho ? "tinta" : "ambar" }); falta(cs, { activo: s.hecho ? 0 : 1 }); letra(R.senoidal, O.m ? X(0) + 4 : X(2.5), Y(22.4), { al: O.m ? "left" : "center" });
      letra(n(V.a) + " V", x + 12, (y + O.y0) / 2, { b: 1, t: tl() }); if (!s.hecho) asaRadio("a", x, y, "a", 20, G.asas.primera, sueltaA);
    },
    falta() {
      const s = S(), cs = [[1, 15]], m = O.m; plano([1, 2.5]); marcaT(1); marcaT(2.5); cuadrado(); rotuloCuadrado(); escena(cs); falta(cs, { sinLectura: 1 });
      punto(1, M.V, "tenue"); punto(1, S15(1)); punto(2.5, M.V, "tenue"); punto(2.5, 15); letra("11.8 V", X(1) - 7, Y(M.V + 2.4), { al: "right", c: "tenue" }); letra("8.8 V", X(1) - 7, Y(S15(1)) + 3, { al: "right" }); letra("15 V", X(2.5) + 8, Y(18), { b: 1 }); letra("11.8 V", X(2.5) + 8, Y(M.V - 2.8), { c: "tenue" });
      const f = M.falta(cs, 1); linea([[X(1), F(0)], [X(1), F(f)]], 5, "guinda"); punto(1, f, "guinda", F); letra("3.0 V", X(1) + 9, F(f + 3.4), { c: "guinda", b: 1 }); const q = M.falta(cs, 2.5); linea([[X(2.5), F(0)], [X(2.5), F(q)]], 5, "guinda"); punto(2.5, q, "guinda", F); letra(s.hecho ? "−3.2 V" : R.nose, X(2.5) + 9, F(q - 3.6), { c: "guinda", b: 1, t: 16 });
    },
    tercera() {
      const s = S(), k = s.k || 0, cs = amps(); plano(k > 3 ? [2.5] : []); cuadrado(); rotuloCuadrado(); if (k > 3 && V.giro === null) marcaT(2.5); escena(cs, { activo: k > 1 && !s.hecho ? 3 : 0 }); if (k > 3) return cascada(cs, { eficaz: 1, fin: 1 }); falta(cs, { activo: k > 1 && !s.hecho ? 3 : 0 }); if (k === 1) numeradas(cs);
    },
    "quinta-f"() { const cs = amps(); plano(); cuadrado(); rotuloCuadrado(); escena(cs); falta(cs); numeradas(cs); },
    "quinta-a"() {
      const s = S(), cs = amps(), act = s.hecho ? 0 : 5; plano(); cuadrado(); rotuloCuadrado(); if (!s.hecho && s.ay > 2) aro(O.cx, Y(10), 3 * O.u, "tinta", 2, 1, [3, 4]); const [x, y] = escena(cs, { activo: act }); falta(cs, { activo: act }); if (s.hecho) return;
      const xa = O.cx - Math.max(46, 10 * O.u); linea([[xa, y], [x, y]], 2, "ambar"); asaRadio("c", xa, y, "c", 8, G.asas.quinta, sueltaC);
    },
    suma3() { const s = S(), cs = amps(); plano([2.5]); marcaT(2.5); cuadrado(); rotuloCuadrado(); escena(cs); cascada(cs, s.hecho ? { fin: 1 } : { callada: 2 }); },
    pares() {
      const s = S(), cs = amps(), ve = !!s.op, con = ve ? [...cs, [2, V.d]] : cs; plano([2.5]); cuadrado(); rotuloCuadrado(); escena(con, { cadena: cs, sinGuia: ve && V.d > 0 }); falta(con, { sinLista: ve }); const a = O.f0 - O.fh / 2; linea([[X(2.5), a], [X(2.5), a + O.fh]], 2, "tinta"); if (!O.m) letra(R.simetria, X(2.5) + 6, F(-12.4));
      const d2 = ve ? V.d : 4; curva((t) => d2 * Math.sin(DPI * 2 * t / 10), ve ? "ambar" : "tinta", { Y: F, gu: [6, 4], w: 2.25 }); letra(R.dos, X(O.m ? 7 : 6.25), F(d2) - (O.m ? 14 : 12) - (d2 < 4 ? 8 : 0), { al: "center" });
      if (ve) regla("d", llena(R.a200, { a: n(V.d) }), { etiqueta: G.asas.dos, min: 0, max: 6, un: " V", valor: V.d, paso: .5, texto: llena(G.asas.ampV, { a: n(V.d), r: M.fijo(M.eficaz(con)) }), llama: true, poner: (v) => { V.d = v; dibujar(); } });
    },
    septima() { const s = S(), cs = amps(); plano(); cuadrado(); rotuloCuadrado(); escena(cs); falta(cs); if (s.err && Math.abs(s.num) <= 15) { curva((t) => s.num * Math.sin(DPI * 7 * t / 10), "ambar", { Y: F, gu: [5, 4], w: 2 }); } },
    suma4() { const s = S(), cs = amps(); plano([2.5]); marcaT(2.5); cuadrado(); rotuloCuadrado(); if (s.hecho) escena(cs); else cadena(cs); cascada(cs, s.hecho ? { fin: 1 } : { oculta: 1 }); },
    pico() {
      const s = S(), cs = amps(), ve = !!s.op; plano(); cuadrado(); rotuloCuadrado(); if (ve) linea([[O.gx, Y(13.9)], [X(5), Y(13.9)]], 1.5, "guinda", 1, [2, 3]); escena(cs, { cadena: cs.slice(0, 4), sinGuia: V.n > 4 }); falta(cs, { sinLista: ve }); lupa(cs);
      if (ve) regla("n", llena(R.cuantas, { n: V.n }), { etiqueta: G.asas.cuantas, min: 1, max: 50, valor: V.n, paso: 1, texto: llena(G.asas.cuantasV, { n: V.n, r: M.fijo(M.eficaz(cs)) }), llama: !cola.length, poner: (v) => { cola = []; V.n = v; dibujar(); } });
    },
    nombre() { const s = S(), cs = amps(); plano(); cuadrado(); rotuloCuadrado(); const o = s.ter === undefined ? {} : { solo: s.ter }; escena(cs, o); falta(cs, { ...o, sinLectura: 1 }); },
    "c-frec"() { comprueba(); }, "c-amp"() { comprueba(); }, "c-suma"() { comprueba(); },
    "c-filtro"() {
      const s = S(), d = D(); plano(); cuadrado(d.V, { solido: 1, c: "tinta", w: 2.5 }); letra(R.entrada, O.gx + O.gw - 2, Y(21.5), { al: "right", t: tl() }); letra(llena(R.cuadrado, { V: d.volt }), O.gx + O.gw - 2, Y(-21.5), { al: "right", c: "tenue" }); letra(R.salida, O.gx + O.gw - 2, F(21.5), { al: "right", c: "guinda", t: tl() });
      if (!s.hecho) return letra(R.nose, X(O.T / 2), F(0) - 1, { al: "center", b: 1, t: 24, c: "guinda" }); const q = M.pasan(d); q.forEach((c) => curva((t) => M.suma([c], t, d.T), "tenue", { Y: F, w: 1.75, gu: [5, 4] })); curva((t) => M.suma(q, t, d.T), "guinda", { Y: F });
      letra(q.map(([k, a]) => llena(R.hz, { a: n2(a), f: n(k * d.f) })).join("   +   "), O.gx + O.gw - 2, F(21.5) + (O.m ? 18 : 24), { al: "right" });
    },
    fin() { const cs = M.serie(4); plano(); cuadrado(); rotuloCuadrado(); escena(cs); lista(cs, O.m ? 8 : 20, O.fin + (O.m ? 14 : 24)); }
  };
  const ponT = (t) => { V.t = K.lim(Math.round(t * 20) / 20, 0, 10); V.max = Math.max(V.max, V.t); dibujar(); };
  function comprueba() {
    const s = S(), d = D(), id = p().id, cs = amps(), v = M.serie(4, d.V), q = d.T / 4; plano([q]); cuadrado(d.V); rotuloCuadrado(d.volt, 22.6); V.t = q;
    if (id === "c-suma") { marcaT(q); escena(cs); return cascada(v.slice(0, 3), { hz: d.f, ...(s.hecho ? { fin: 1 } : { oculta: 1 }) }); } escena(cs);
    lista(cs, O.m ? 8 : 20, O.fin + (O.m ? 14 : 24), { hz: d.f });
  }
  /* El salto de cerca: 0 a 1 ms y 10 a 15 V, en el hueco que deja el medio periodo negativo. */
  function lupa(cs) {
    const x0 = X(5.5) + (O.m ? 22 : 30), x1 = X(10), y0 = Y(3), y1 = Y(20.5), lx = (t) => x0 + (x1 - x0) * t, ly = (v) => y0 + (y1 - y0) * (v - 9) / 6.5; g.fillStyle = col("fondo"); g.fillRect(x0 - (O.m ? 24 : 32), y1 - 20, x1 - x0 + (O.m ? 24 : 32), y0 - y1 + 20); linea([[x0, y1], [x1, y1], [x1, y0], [x0, y0], [x0, y1]], 1.25, "tenue");
    g.save(); g.beginPath(); g.rect(x0, y1, x1 - x0, y0 - y1); g.clip(); linea([[x0, ly(M.V)], [x1, ly(M.V)]], 2, "tenue", 1, [5, 4]); if (S().op) linea([[x0, ly(13.9)], [x1, ly(13.9)]], 1.5, "guinda", 1, [2, 3]); K.linea(g, Array.from({ length: 401 }, (_, j) => [lx(j / 400), ly(M.suma(cs, j / 400))]), 2.25, col("tinta")); g.restore();
    letra("11.8", x0 - 4, ly(M.V), { al: "right", c: "tenue" }); if (S().op) letra("13.9", x0 - 4, ly(13.9), { al: "right", c: "guinda" }); letra(R.lupa, x1, y1 - 10, { al: "right", c: "tenue" }); linea([[X(0), Y(9)], [X(1), Y(9)], [X(1), Y(15.5)], [X(0), Y(15.5)], [X(0), Y(9)]], 1.25, "tenue");
  }
  function dibujar() { if (!L.w || !K.color.fondo) return; cajas = []; g.clearRect(0, 0, L.w, L.h); encuadre(); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  let previo = 0;
  function cuadro(ahora, manual) {
    const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; const c = cola[0];
    if (c) { c.s += dt; if (c.s >= c.espera) { const u = Math.min(1, (c.s - c.espera) / c.dur); c.paso(u); if (u >= 1 && cola[0] === c) cola.shift(); sucio = true; } }
    if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q));
  }
  function medir() { L.ajustar(); sucio = true; dibujar(); }

  /* ── Resumen ── */
  function mini(k) {
    const w = (f, c = "tinta", a = 4, b = 62) => { let d = ""; for (let j = 0; j <= 60; j++) d += `${j ? "L" : "M"}${(a + (b - a) * j / 60).toFixed(1)} ${(44 - f(j / 60)).toFixed(1)}`; return `<path d="${d}" stroke="var(--${c})" stroke-width="1.75"/>`; }, l = (a, b, c, d, m, q = 1.75) => `<path d="M${a} ${b}L${c} ${d}" stroke="var(--${m})" stroke-width="${q}"/>`, o = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="var(--guinda)" stroke-width="1.5"/>`, eje = l(4, 44, 62, 44, "tenue", 1), sen = (u) => Math.sin(DPI * u), sq = "M4 44V26H33V62H62V44";
    const m = { giro: () => eje + o(16, 44, 12) + l(16, 44, 16, 32, "guinda") + w((u) => 12 * sen(u + .25), "tinta", 30), periodo: () => eje + w((u) => 16 * sen(u)) + l(4, 18, 62, 18, "guinda") + l(4, 13, 4, 23, "guinda") + l(62, 13, 62, 23, "guinda"), espectro: () => l(4, 72, 62, 72, "tenue", 1) + [15, 5, 3, 15 / 7].map((a, j) => l(11 + j * 14, 72, 11 + j * 14, 72 - a * 3.4, "guinda", 3)).join(""), radios: () => o(32, 58, 20) + l(32, 58, 32, 38, "guinda") + o(32, 38, 6.7) + l(32, 38, 32, 44.7, "guinda") + o(32, 44.7, 4),
      falta: () => { const f = (u) => 1.5 * M.falta([[1, 15]], u < .5 ? .01 + u * 9.96 : u * 9.99); return eje + w(f, "guinda"); }, lupa: () => { const s = M.serie(12); return `<path d="M4 80V34H62" stroke="var(--tenue)" stroke-dasharray="4 3"/>` + (() => { let d = ""; for (let j = 0; j <= 80; j++) d += `${j ? "L" : "M"}${(4 + 58 * j / 80).toFixed(1)} ${(80 - M.suma(s, j / 80 * 1.4) * 46 / M.V).toFixed(1)}`; return `<path d="${d}" stroke="var(--tinta)" stroke-width="1.75"/>`; })(); }, alcance: () => `<path d="${sq}" stroke="var(--tinta)" stroke-width="1.75"/>` }[k]();
    return `<svg viewBox="0 0 66 88" fill="none" aria-hidden="true">${m}</svg>`;
  }
  base.iniciar(); entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; }); document.fonts?.load("700 14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, get cola() { return cola.length; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
