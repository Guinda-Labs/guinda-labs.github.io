/* La lección 3: señal × prueba = producto con la señal o la prueba desplazadas; un círculo con sus dos sombras; la línea que empareja; la gráfica que se dobla.
   st = lo que la persona hizo (se guarda); V = lo que la figura muestra ahora. Tiempos en ms, alturas en voltios. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2), DPI = Math.PI * 2;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: "aulac-fourier-l3", indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial, sucio = true;
  const { p, S, hecho, val, guardar, ir, lograr, abrir, actualiza } = base;
  /* x: lo que se arrastra. t, giro: la vuelta de los círculos. col: cuánto se abrió su columna. r: tamaño del círculo nuevo. u: el bloque que se empareja. orilla: la hoja que se dobla, de −1 a 1. */
  const V = { x: 5, ag: 0, t: 0, giro: null, col: 0, r: 1, u: 0, orilla: -1, N: 1 };
  const esC = (id = p().id) => id.startsWith("c-"), conVariante = (id = p().id) => !!M.variantes[id], clave = () => (S().variante === "b" ? "b" : "a"), D = () => M.variantes[p().id]?.[clave()], perilla = () => M.perillas[p().id];
  function datos() {
    const id = p().id, d = D(), q = perilla(); if (q) return { x: n2(V.x) }; if (!d) return {}; const s = M.senal(id, d), f = id === "c-coef" ? M.fijo : n;
    return { T: n(d.T), V: d.V ? M.fijo(d.V) : "", dur: n(d.dur || 0), alto: f(s.alto), bajo: f(s.bajo), mbajo: (s.bajo < 0 ? "− " : "+ ") + f(Math.abs(s.bajo)), a0: n2(M.a0(s)), a1: n2(M.a(s, 1)), r: n2(M.enSalto(s)) };
  }
  const toques = () => K.lim(Math.floor(+S().k || 0), 0, p().cuenta?.length || 0), kHueco = () => K.lim(Math.floor(+S().h || 0), 0, p().huecos?.length || 0);
  const hueco = () => (p().huecos && !S().hecho ? p().huecos[kHueco()] : null);
  const idPregunta = () => p().id + (p().huecos ? "-" + (Math.min(kHueco(), p().huecos.length - 1) + 1) : "") + (conVariante() ? clave() : "");

  /* ── Movimiento: una fila de tramos; con movimiento reducido se va directo al final ── */
  let cola = [];
  function anima(tramos) { cola = tramos.map((q) => ({ espera: 0, dur: 1, ...q, s: 0 })); if (quieto) { cola.forEach((q) => q.paso(1)); cola = []; } sucio = true; }
  const alto = () => { cola = []; V.giro = null; V.t = 0; };
  const vuelta = (pausa = .4) => ({ espera: pausa, dur: 6, paso: (u) => { V.giro = u; V.t = 10 * u; if (u === 1) { V.giro = null; V.t = 0; } } });
  const hacia = (k, de, a, pausa = 0, dur = 1) => ({ espera: pausa, dur, paso: (u) => { V[k] = u === 1 ? a : K.lerp(de, a, K.suave(u)); } });
  const CIRCULOS = ["a1", "a3"];
  function logro() {
    const id = p().id;
    if (CIRCULOS.includes(id)) { V.r = 0; anima([hacia("col", 0, 1, .5, .8), hacia("r", 0, 1, .3, .8), vuelta()]); }
    if (id === "nivel") anima([hacia("u", 0, 1, .4, 2.4)]); if ((id === "doblar" && V.orilla < 1) || id === "c-sim") anima([hacia("orilla", V.orilla, 1, .3, 1.8)]);
  }
  function entrar() {
    const id = p().id, s = S(), ya = !!s.hecho, q = M.perillas[id]; alto(); Object.assign(V, { col: ya && CIRCULOS.includes(id) ? 1 : 0, r: 1, u: 0, orilla: ya ? 1 : -1, N: 1 });
    if (q) V.x = Number.isFinite(s.x) ? K.lim(Math.round(s.x / q.paso) * q.paso, q.min, q.max) : q.ini; if (id === "nivel" && ya && V.x === 3) V.u = 1; if (id === "fin") { s.hecho = true; anima([vuelta(1)]); }
  }

  /* ── Panel ── */
  const caja = (q, nombre) => { const k = idPregunta(), ro = S().hecho; return `<input id="in-r" data-v="${k}" inputmode="decimal" autocomplete="off" aria-label="${nombre}" value="${esc(val(k))}" ${ro ? "readonly" : ""}>${q.signo && !ro ? `<button type="button" data-signo="in-r" aria-label="${B.signo}">±</button>` : ""}`; };
  const campo = (q) => `<form><div class="campo"><label for="in-r">${q.campo}</label>${caja(q, q.campo)}<span>${q.unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  const pieza = (k, t) => `<button data-pieza="${k}" aria-pressed="${S().pieza === k}"><span>${t}</span></button>`;
  const formula = (q) => `<div><div class="formula"><span>v(t) =</span>${pieza("cero", "a₀")}<span>+</span><span class="sumatoria" role="img" aria-label="suma desde n igual a 1"><i>∞</i><b>Σ</b><i>n = 1</i></span><span class="corch">[</span>${pieza("cos", "a<sub>n</sub> cos(2πnt/T)")}<span class="grupo"><span>+</span>${pieza("sen", "b<sub>n</sub> sen(2πnt/T)")}<span class="corch">]</span></span></div><p class="nota">${q.piezas[S().pieza] || q.notaPiezas}</p></div>`;
  function cuerpo() {
    const q = p(), s = S(), d = datos(), texto = (a) => (a?.length ? `<div class="texto">${par(a.map((x) => llena(x, d)))}</div>` : ""), k = toques(); let h = "";
    if (q.id === "fin") { const f = P.filter((x) => x.id !== "fin" && !hecho(x.id)), solos = P.filter((x) => esC(x.id) && hecho(x.id) && !st[x.id].ay && !st[x.id].tuvo && !st[x.id].consulta).length;
      return texto(q.queda) + `<div class="texto nota">${par([...(f.length ? [llena(q.falta, { lista: f.map((x) => x.indice).join("; ") })] : []), llena(q.limpio, { n: solos })])}</div><div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../index.html">${q.curso}</a></div><details><summary>${q.retos.titulo}</summary>${q.retos.lista.map((x) => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join("")}</details>`; }
    h += texto(q.texto); if (q.lista) h += `<ol class="cuenta">${q.lista.map((x) => `<li>${x}</li>`).join("")}</ol>`; if (q.piezas) h += formula(q);
    const lista = [...(q.cuenta || []).slice(0, k), ...(q.huecos || []).slice(0, s.hecho ? 9 : kHueco()).map((x) => `${x.antes} <b>${llena(x.valor, d)}</b> ${x.despues}`)]; if (lista.length) h += `<ol class="cuenta">${lista.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    if (q.cuenta && k < q.cuenta.length) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: k + 1 })}</button></div>`;
    const x = hueco(); if (x) h += `<p class="tarea">${x.tarea}</p><form class="hueco"><p><span>${x.antes}</span>${caja(x, x.nombre)}<span>${x.despues}</span></p><button class="principal">${B.revisar}</button></form>`;
    if (q.tarea) h += `<p class="tarea">${llena(q.tarea, d)}</p>`; if (q.opciones) h += `<ul class="opciones${q.fijo ? " corto" : ""}">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}"><span>${o.t}</span></button></li>`).join("")}</ul>`;
    if (perilla()) h += `<div class="campo"><button class="paso-f" data-mueve="-1" aria-label="${q.menos}">−</button><output>${llena(q.lectura, d)}</output><button class="paso-f" data-mueve="1" aria-label="${q.mas}">+</button>${s.hecho ? "" : `<button class="principal" data-hacer="revisar">${B.revisar}</button>`}</div>`;
    if (q.campo) h += campo(q); if (q.cuantas && s.hecho) h += `<div class="campo"><span>${q.cuantas}</span>${[1, 5, 50].map((k) => `<button data-n="${k}" aria-pressed="${V.N === k}">${k}</button>`).join("")}</div>`; return h;
  }
  const liga = (k, t) => `<button class="liga" data-hacer="${k}">${t}</button>`;
  function aviso() {
    const q = p(), s = S(), d = datos(); if (s.pide) return `<p>${B.consulta}</p><div class="acciones"><button data-hacer="consulta">${B.abrir}</button></div>`; if (q.id === "fin") return "";
    let h = ""; const o = q.opciones?.find((x) => x.id === s.op);
    if (o) h = `<p>${o.r}</p>${s.hecho && q.cierre ? par(q.cierre) : ""}`; else if (s.hecho) h = par(q.bien.map((x) => llena(x, { ...d, ...s.dato }))); else if (s.err) return `<p>${llena((hueco() || q).mal[s.err] || "", { ...d, ...s.dato })}</p>`; if (!s.hecho) return h;
    const cambia = conVariante(), otro = cambia && (s.ay >= 3 || s.tuvo >= 3);
    return h + (q.detalle ? `<details class="mas"><summary>${q.detalle[0]}</summary><p>${q.detalle[1]}</p></details>` : "") + (s.consulta ? `<p class="nota">${B.consultado}</p>` : "") + `<div class="acciones">${otro ? `<button data-hacer="variante">${B.variante}</button>` : ""}${!quieto && CIRCULOS.includes(q.id) ? liga("girar", B.girar) : ""}${!quieto && q.otraVez ? liga("emparejar", q.otraVez) : ""}${otro ? "" : liga(cambia ? "variante" : "repetir", cambia ? B.variante : B.repetir)}</div>`;
  }
  const junta = (h) => h.replace(/([a-zA-Z)₀-₉]|<\/sub>) = (?=[−\d(√])/g, "$1\u00a0=\u00a0").replace(/(\d) (V·ms|V|Hz|ms|s)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/([\d.πn)]+) ([÷×]) (?=[\d(]|V)/g, "$1\u00a0$2\u00a0");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; document.body.dataset.paso = q.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); const con = hueco() || q; pon($("ayudas"), con.ayudas && !s.hecho ? Lecciones.ayudas(con, s, datos(), B) : "");
    if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true }); base.progreso(); $("figura").setAttribute("aria-label", G.figura[q.id]); sucio = true;
  }

  /* ── Respuestas ── */
  const foca = (q) => document.querySelector(q)?.focus({ preventScroll: true }), enfocaCampo = () => { const a = $("in-r"); if (a) { a.focus({ preventScroll: true }); a.closest("form").scrollIntoView({ block: "nearest" }); } };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const s = S(), q = p(); if (s.hecho) return; const k = kHueco(), id = idPregunta(), v = M.leer(val(id)), c = M.juzgar(id, v); s.pide = false; s.dato = { v: v === null ? "" : n(v) };
    if (c !== "bien") { s.err = c; return actualiza(); }
    s.err = null; if (q.huecos) { s.h = k + 1; if (s.h < q.huecos.length) { s.tuvo = Math.max(s.tuvo || 0, s.ay || 0); s.ay = 0; actualiza(); return enfocaCampo(); } }
    lograr(); logro(); actualiza(); if (q.huecos) foca("#seguir");
  });
  function ponX(v) { const s = S(), q = perilla(); v = K.lim(Math.round(v / q.paso) * q.paso, q.min, q.max); if (v === V.x) return; V.x = v; s.x = v; if (cola.length) alto(); V.u = 0; if (!s.hecho) s.err = null; guardar(); pintar(); dibujar(); }
  function dobla(v) { v = K.lim(v, -1, 1); if (cola.length) alto(); V.orilla = v > .97 ? 1 : v < -.97 ? -1 : v; dibujar(); }
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), { op: o, hacer: h, pieza: z, mueve, signo, n: N } = b.dataset;
    if (signo) { const c = $("in-r"); c.value = Entrada.cambiarSigno(c.value); c.dispatchEvent(new Event("input", { bubbles: true })); c.focus({ preventScroll: true }); }
    if (o) { const antes = s.hecho; s.op = o; s.pide = false; if (q.opciones.find((x) => x.id === o).bien) { lograr(); if (!antes) logro(); } else { s.hecho = false; if (q.id === "c-sim") { alto(); V.orilla = -1; } } actualiza(); foca(`[data-op="${o}"]`); }
    if (z) { s.pieza = z; actualiza(); foca(`[data-pieza="${z}"]`); } if (N) { V.N = +N; pintar(); foca(`[data-n="${N}"]`); }
    if (mueve) { ponX(V.x + mueve * perilla().paso); foca(`[data-mueve="${mueve}"]`); }
    if (h === "ayuda") base.pedirAyuda(() => $("in-r") || document.querySelector(".asa"));
    if (h === "revisar") { const c = M.juzgarArrastre(q.id, V.x); s.err = c === "bien" ? null : c; if (c === "bien") { const antes = s.hecho; s.dato = { x: n2(V.x) }; lograr(); if (!antes) logro(); } actualiza(); foca(c === "bien" ? "#seguir" : "[data-hacer=revisar]"); }
    if (h === "cuenta") { s.k = toques() + 1; if (s.k === q.cuenta.length) { lograr(); logro(); } actualiza(); const c = document.querySelector("[data-hacer=cuenta]"); if (c) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: "nearest" }); } else foca("#seguir"); }
    if (h === "emparejar") { alto(); V.x = s.x = 3; V.u = 0; pintar(); anima([hacia("u", 0, 1, .2, 2.4)]); } if (h === "girar") { alto(); V.col = V.r = 1; anima([vuelta(.2)]); } if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "variante") { s.variante = clave() === "a" ? "b" : "a"; base.repetir(); }
    if (h === "consulta") { s.consulta = true; s.pide = false; actualiza(); abrir("resumen"); }
  });
  $("resumen").onclick = () => { const s = S(); if (esC() && !s.hecho && !s.consulta) { s.pide = true; actualiza(); foca("[data-hacer=consulta]"); } else abrir("resumen"); };

  /* ── Qué señal, qué prueba, qué ventana y qué escala usa cada paso ── */
  const pz = () => S().pieza || "cero";
  function ficha() {
    const id = p().id, d = D(), par4 = M.conSalto(2.5), f = { P: M.cuadro(), q: M.sen(), a: 0, T: 10, lo: -15, hi: 15, plo: -15, phi: 15, paso: 5 }, c = d && M.senal(id, d);
    return Object.assign(f, {
      "recuerda-l2": { plo: -5 }, desplaza: { P: M.conSalto(V.x) }, adelanta: { P: par4, q: M.pruebaEn(V.x) }, a1: { P: par4, q: M.cos(), plo: -5 }, a3: { P: par4, q: M.cos(3) }, sombras: { P: M.conSalto(V.x) }, nivel: { P: M.pulsoNivel, lo: 0, hi: 14, paso: 2 }, cd: { P: M.conNivel, lo: -10, hi: 20 },
      formula: { P: M.general, q: { cero: null, cos: M.cos(), sen: M.sen() }[pz()], lo: -10, hi: 20, plo: -15, phi: 20 }, doblar: { P: par4, a: -5 }, par: { P: par4, a: -5 }, salto: { P: M.conNivel, a: -5, lo: -10, hi: 20 }, condiciones: { T: 20 }, "c-sim": { a: -5 }, "c-cero": { P: par4 }, fin: { P: M.general },
      "c-coef": d && { P: c, T: d.T, q: M.cos(1, d.T), ...(d.V > 15 ? { lo: -25, hi: 15, plo: -25, phi: 10 } : { lo: -5, hi: 15, plo: -15, phi: 5 }) }, "c-salto": d && { P: c, T: d.T, lo: d.bajo < 0 ? -5 : 0, hi: 15 }
    }[id]);
  }
  const amps = () => ({ a1: [[1, 15 * V.r]], a3: [[1, 15], [3, 5 * V.r]] })[p().id] || M.serie(4);
  const modo = () => { const id = p().id, ya = S().hecho; return { sombras: "circ", tamano: "circ", fin: "circ", nivel: "uno", doblar: "uno", "c-sim": "uno", salto: "uno", "c-salto": "uno", condiciones: "tresS", cd: kHueco() || ya ? "siete" : "uno", "c-coef": kHueco() && ya ? "tres" : "uno", "c-cero": ya ? "circ" : "tres" }[id] || "tres"; };

  /* ── Encuadre: todos los paneles comparten X ── */
  let O = {}, F = {}, cajas = [];
  const hoja = (y, h, lo, hi, paso) => ({ y, h, lo, hi, paso, u: h / (hi - lo), Y: (v) => y + h - (v - lo) * h / (hi - lo) });
  function encuadre() {
    F = ficha(); const m = L.w < 520, w = L.w, h = L.h, num = m ? 46 : 50, der = m ? 30 : 34, util = w - num - der, arr = m ? 24 : 34, hu = m ? 23 : 36, ab = m ? 22 : 28, k = modo(), id = p().id; O = { m, num, gx: num, gw: util, T: F.T, a: F.a, k }; const libre = (usado) => Math.max(0, (h - usado) * (k === "circ" && m ? .45 : .2));
    // En el cierre ancho hay cuatro radios y un nivel bajo el eje, en cinco filas.
    if (k === "circ") { const chico = id === "tamano", hi = chico ? 6 : 20, ran = 2 * hi, an = chico ? 11 : id === "fin" ? 50.4 : 34, bajo = ab + (m ? 72 : id === "fin" ? 112 : 92), u = Math.min((h - arr - bajo) / ran, util * .52 / an, 380 / ran), y = libre(arr + ran * u + bajo) + arr; O.p1 = hoja(y, ran * u, -hi, hi, chico ? 1 : 5); O.cx = num + an * u / 2; O.gx = num + an * u; O.gw = util - an * u; O.fin = y + ran * u; return; }
    if (k === "uno") { const pie = id === "nivel" ? (m ? 44 : 60) : 0, a = Math.min(h - arr - ab - 16 - pie, m ? 260 : 340), y = libre(arr + a + ab + pie) + arr; O.p1 = hoja(y, a, F.lo, F.hi, F.paso); O.fin = y + a; return; }
    if (k === "tresS") { const a = Math.min((h - arr - 2 * hu - ab - 10) / 3, 130), y = libre(arr + 3 * a + 2 * hu + ab) + arr; [0, 1, 2].forEach((j) => { O["p" + (j + 1)] = hoja(y + j * (a + hu), a, -15, 15, 5); }); O.fin = O.p3.y + a; return; }
    const siete = k === "siete", pie = siete ? 8 : m ? 48 : 62, disp = Math.min(h - arr - hu * (siete ? 3 : 2) - ab - pie, 430), a1 = disp * (siete ? .3 : F.hi - F.lo > 30 ? .33 : .29), a2 = disp * (siete ? .15 : .18), a3 = disp - a1 - a2;
    let y = libre(arr + hu * (siete ? 3 : 2) + ab + pie + disp) + arr; O.p1 = hoja(y, a1, F.lo, F.hi, F.paso); y += a1 + hu; O.p2 = hoja(y, a2, -1, 1, 1); y += a2 + hu;
    if (siete) { const u = a3 / 25; O.p3 = hoja(y, 10 * u, -5, 5, 5); y += 10 * u + hu; O.p4 = hoja(y, 15 * u, 0, 15, 5); O.fin = y + 15 * u; } else { O.p3 = hoja(y, a3, F.plo, F.phi, F.paso); O.fin = y + a3; }
    const an = V.col * (42 * O.p1.u + (m ? 34 : 44)); O.cx = num + 21 * O.p1.u; O.gx = num + an; O.gw = util - an;
  }
  const X = (t) => O.gx + ((t - O.a) / O.T) * O.gw, col = (c, u) => K.tono(c, u), linea = (pts, a, c, u = 1, gu) => K.linea(g, pts, a, col(c, u), gu);
  const fuente = (b, t = 14) => `${b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`, ancho = (s, b) => { g.font = fuente(b); return g.measureText(s).width; };
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = fuente(o.b, t); g.textAlign = o.al || "left"; g.textBaseline = "middle"; const a = g.measureText(s).width, x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t }); if (!o.limpia) { g.lineWidth = 5; g.strokeStyle = col("fondo"); g.lineJoin = "round"; g.strokeText(s, x, y); } g.fillStyle = col(o.c || "tinta", o.op ?? 1); g.fillText(s, x, y); return a;
  }
  /* Cuadrícula de un panel, con sus números. izq: desde dónde se trazan las líneas. El eje vertical va en t = 0. */
  function plano(P1, o = {}) {
    const x0 = o.izq ?? O.gx, x1 = O.gx + O.gw, sep = P1.u * P1.paso, un = o.un || "", filas = Math.round((P1.hi - P1.lo) / P1.paso), c0 = Math.round(-P1.lo / P1.paso), cabe = (k) => sep * k >= (O.m ? 15 : 17), salto = [1, 2, 3, 4, 5, 6].find((k) => cabe(k) && !(c0 % k) && !((filas - c0) % k)) || [1, 2, 5, 10].find(cabe) || 10;
    for (let k = 0; k <= filas; k++) { const v = P1.lo + k * P1.paso, y = P1.Y(v), cerca = (Math.abs(y - P1.Y(0)) < 13 && k !== c0) || (k !== filas && Math.abs(y - P1.Y(P1.hi)) < 13 && k !== c0) || (k === 0 && c0 % salto !== 0 && (c0 % salto) * sep < 13); linea([[x0, y], [x1, y]], 1, "linea"); if (((k - c0) % salto === 0 || k === filas || k === 0) && !cerca) letra(n(v) + (k === filas ? un : ""), x0 - 7 - (o.sep || 0), y, { al: "right", c: "tenue" }); }
    for (let k = 0; k <= 10; k++) linea([[X(O.a + k * O.T / 10), P1.y], [X(O.a + k * O.T / 10), P1.y + P1.h]], 1, "linea"); if (!O.a) linea([[X(O.T / 2), P1.y], [X(O.T / 2), P1.y + P1.h]], 1.25, "tenue", .7, [3, 4]);
    linea([[X(0), P1.y], [X(0), P1.y + P1.h]], 1.5, "tinta", .8); linea([[x0, P1.Y(0)], [x1, P1.Y(0)]], 1.5, "tinta", .8); if (x0 < O.gx) linea([[x0, P1.y], [x0, P1.y + P1.h]], 1.25, "tenue");
  }
  function ejeT(marcas = []) { const paso = O.gw / 10 < (O.a || O.T !== 10 ? 25 : 21) ? 2 : 1; for (let k = O.a && paso === 2 ? 1 : 0; k <= 10; k += paso) { const t = O.a + k * O.T / 10, b = marcas.includes(t), fin = k + paso > 10; letra(n(t) + (fin ? " ms" : ""), X(t) + (fin ? (k === 10 ? 8 : 11) : 0), O.fin + 14, { al: "center", c: b ? "tinta" : "tenue", b }); } }
  const titulo = (s, P1, c = "tinta") => letra(s, O.gx, P1.y - (O.m ? 12 : 14), { c });
  const curva = (fn, H, c, o = {}) => { const k = o.k || 500, a = o.a ?? O.a, b = o.b ?? O.a + O.T; linea(Array.from({ length: k + 1 }, (_, j) => { const t = a + (b - a) * j / k; return [X(t), H.Y(fn(t))]; }), o.w || 2.5, c, o.op ?? 1, o.gu); };
  /* La señal de dos niveles, con sus saltos verticales. fx: transforma el tiempo (para doblar). */
  function escalones(P1, H, c, o = {}) {
    const a = o.a ?? O.a, b = o.b ?? O.a + O.T, fx = o.fx || X, cs = [a, ...M.saltos(P1, a, b), b], pts = []; cs.slice(1).forEach((y, j) => { const v = H.Y(M.valor(P1, (cs[j] + y) / 2)); pts.push([fx(cs[j]), v], [fx(y), v]); });
    if (o.orillas) { const s = M.saltos(P1, a, b, 1); if (s.some((t) => Math.abs(t - a) < 1e-9)) pts.unshift([pts[0][0], H.Y(0)]); if (s.some((t) => Math.abs(t - b) < 1e-9)) pts.push([pts.at(-1)[0], H.Y(0)]); } linea(pts, o.w || 2.5, c, o.op ?? 1, o.gu);
  }
  const relleno = (x, y, w, h, s, op = 1) => { g.save(); g.beginPath(); g.rect(x, y, w, h); if (s > 0) { g.fillStyle = col("guinda", .24 * op); g.fill(); } else { g.clip(); g.strokeStyle = col("guinda", .62 * op); g.lineWidth = 1.25; g.beginPath(); for (let q = Math.floor((x - h) / 6) * 6; q < x + w; q += 6) { g.moveTo(q, y + h); g.lineTo(q + h, y); } g.stroke(); } g.restore(); };
  /* Un tramo del producto: liso arriba, rayado abajo. */
  function joroba(fn, H, j, op = 1) {
    const { a, b, s } = j, k = Math.max(16, Math.round((b - a) / O.T * 240)), e = (b - a) * 1e-6, pts = Array.from({ length: k + 1 }, (_, q) => { const t = a + e + (b - a - 2 * e) * q / k; return [X(t), H.Y(fn(t))]; });
    g.save(); g.beginPath(); g.moveTo(X(a), H.Y(0)); pts.forEach((q) => g.lineTo(q[0], q[1])); g.lineTo(X(b), H.Y(0)); g.closePath();
    if (s > 0) { g.fillStyle = col("guinda", .24 * op); g.fill(); } else if (s < 0) { g.clip(); relleno(X(a), H.y - 2, X(b) - X(a), H.h + 4, -1, op); }
    g.restore(); K.linea(g, [[X(a), H.Y(0)], ...pts, [X(b), H.Y(0)]], 2.25, col("guinda", op));
  }
  function producto(o = {}) {
    const P1 = o.P || F.P, H = o.H || O.p3, js = M.tramos(P1, F.q, O.a), fn = (t) => M.valor(P1, t) * M.prueba(F.q, t, P1.T), apaga = (k) => o.solo !== undefined && o.solo !== k;
    js.forEach((j, k) => j.s && joroba(fn, H, j, (o.op ?? 1) * (apaga(k) ? .38 : 1)));
    if (o.signos !== false) js.forEach((j, k) => { if (!j.s || X(j.b) - X(j.a) < 11) return; const c = (j.a + j.b) / 2, tx = o.areas?.(j, k); if (Math.abs(fn(c)) * H.u < 15) return; const cabe = tx && !apaga(k); letra(cabe ? tx : j.s > 0 ? "+" : "−", X(c), H.Y(fn(c) * (cabe ? .32 : .45)), { al: "center", b: 1, t: cabe ? 14 : O.m ? 16 : 18, c: "guinda", op: (o.op ?? 1) * (apaga(k) ? .5 : 1), limpia: j.s > 0 }); });
    return js;
  }
  const pie = (k) => O.fin + (O.m ? 22 : 28) + (O.m ? 11 : 13) + k * (O.m ? 19 : 22);
  const promedio = (v, H = O.p3) => linea([[X(O.a), H.Y(v)], [X(O.a) + O.gw, H.Y(v)]], 2, "guinda", 1, [6, 4]);
  /* El renglón de resultados, bajo el eje: cada número con su unidad. */
  function renglon(neta, prom, k = 0) { let x = O.m ? 8 : O.num; const y = pie(k); if (neta !== null) x += letra(llena(R.neta, { a: n2(neta) }), x, y, { b: 1, c: "guinda" }) + 22; if (prom !== null) { linea([[x, y], [x + 20, y]], 2, "guinda", 1, [6, 4]); letra(llena(R.promedio, { a: n2(prom) }), x + 27, y, { b: 1, c: "guinda" }); } }
  /* Dos barras con la misma escala: máx ocupa todo el ancho. */
  function barras([sa, a], [sb, b], max) {
    const e = O.gw / max, al = O.m ? 12 : 14, x0 = O.gx, xf = x0 + b * e;
    [[sa, a, 1], [sb, b, -1]].forEach(([s, v, z], k) => { const y = pie(k), an = v * e; letra(s, x0 - 6, y, { al: "right" }); linea([[x0, y - al / 2], [x0, y + al / 2]], 1.5, "tinta", .8); if (an < 1) return; relleno(x0, y - al / 2, an, al, z); linea([[x0, y - al / 2], [x0 + an, y - al / 2], [x0 + an, y + al / 2], [x0, y + al / 2]], 1.5, "guinda"); });
    if (b * e > 1) linea([[xf, pie(0) - al + 2], [xf, pie(1) + al - 2]], 1.5, "tinta", 1, [3, 3]);
  }
  const barrasDe = (js) => { const q = M.balance(js); barras([R.arriba, q.arriba], [R.abajo, q.abajo], 75); return q; };
  const pc = (q) => { const t = q.arriba + q.abajo; return { a: Math.round(q.arriba / t * 100), b: Math.round(q.abajo / t * 100) }; };
  function pistas(x, y, vert) { if (S().hecho) return; for (const s of [-1, 1]) { const d = s * 27; g.fillStyle = col("ambar"); g.beginPath(); if (vert) { g.moveTo(x, y + d + s * 8); g.lineTo(x - 6, y + d - s * 4); g.lineTo(x + 6, y + d - s * 4); } else { g.moveTo(x + d + s * 8, y); g.lineTo(x + d - s * 4, y - 6); g.lineTo(x + d - s * 4, y + 6); } g.fill(); } }
  /* El asa de lo que se arrastra: el salto, la cresta o la línea. */
  function asaX(x, y, texto, etiqueta, H) { const q = perilla(), llevar = (dx) => ponX(V.ag + dx * O.T / O.gw); pistas(x, y); K.asa("x", x, y, { etiqueta, min: q.min, max: q.max, valor: V.x, paso: q.paso, texto, llama: !S().hecho && V.x === q.ini, inicia: () => { V.ag = V.x; }, mover: llevar, poner: ponX }); banda.llevar = llevar; const al = Math.max(H.h, 44); banda.style.cssText = `transform:translate(${O.gx}px,${H.y + H.h / 2 - al / 2}px);width:${O.gw}px;height:${al}px`; }

  /* Los tres paneles: señal, prueba y producto. */
  function trio(o = {}) {
    const abre = V.col > 0, abre0 = abre ? O.num : undefined, f = F.q && n(F.q.n * 1000 / F.T), nom = o.nombre || (!F.q ? "uno" : F.q.ad ? "cos" : "sen"); plano(O.p1, { izq: abre0 }); plano(O.p2, { sep: o.sep }); plano(O.p3); ejeT(o.marcas);
    titulo(R.senal, O.p1); const rot = [R[nom], R[nom + "Corta"]].map((q) => llena(q, { f })); titulo(ancho(rot[0]) < L.w - O.gx - 2 ? rot[0] : rot[1], O.p2, "ambart"); titulo(R.producto, O.p3, "guinda");
    if (!o.oculta) escalones(F.P, O.p1, abre ? "tenue" : "tinta", { orillas: F.P.alto === -F.P.bajo, ...(abre ? { gu: [5, 4], w: 2 } : {}) }); curva((t) => M.prueba(F.q, t, F.T), O.p2, "ambar"); if (abre) circulos(amps(), O.p1, 2.5);
    return o.sin ? [] : producto(o);
  }

  /* ── Círculos: cada uno va montado en la punta del anterior ── */
  const aro = (x, y, r, c, w, op = 1) => { g.lineWidth = w; g.strokeStyle = col(c, op); g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 7); g.stroke(); };
  function circulos(cs, H, d, nivel = 0) {
    const op = p().id === "fin" ? 1 : V.col, fn = (t) => M.suma(cs, t, d, nivel); let x = O.cx, y = H.Y(nivel);
    for (const [k, a] of cs) { const r = a * H.u, an = DPI * k * (V.t + d) / 10, x1 = x + r * Math.cos(an), y1 = y - r * Math.sin(an); if (r > .5) { aro(x, y, r, "guinda", 1.5, .65 * op); linea([[x, y], [x1, y1]], 2.25, "guinda", op); K.punto(g, x, y, 2.4, col("guinda", op)); } x = x1; y = y1; }
    if (op < 1) return; if (V.giro === null) curva(fn, H, "tinta"); else { curva(fn, H, "tinta", { op: .25 }); if (V.giro > 0) curva(fn, H, "tinta", { a: 0, b: V.giro * 10, w: 3 }); }
    linea([[x, y], [X(V.t), y]], 1.5, "tenue", .9, [3, 4]); K.punto(g, x, y, 4, col("tinta")); K.punto(g, X(V.t), y, 5, col("tinta")); if (O.p2) lista(cs, O.m ? 2 : 10, O.p2.y + 4, d);
  }
  function lista(cs, x, y, d, alt = O.m ? 20 : 26) {
    const r = O.m ? 7 : 9; cs.forEach(([k, a], j) => { const col2 = O.k === "circ" && O.m && j > 1, xx = x + (col2 ? 150 : 0), yy = y + (col2 ? j - 2 : j) * alt, an = DPI * k * (V.t + d) / 10; if (a < .05) return; aro(xx + r, yy, r, "guinda", 1.25, .6); linea([[xx + r, yy], [xx + r + r * Math.cos(an), yy - r * Math.sin(an)]], 2, "guinda"); const q = { a: n2(a), f: n(k * 100) }, cabe = !O.p2 || xx + 2 * r + 7 + ancho(llena(R.hz, q)) < O.gx - 34; if (V.r === 1 || j < cs.length - 1) letra(llena(cabe ? R.hz : R.solo, q), xx + 2 * r + 7, yy); });
  }
  /* Un radio con sus dos sombras: la horizontal es lo que mide el seno; la vertical, lo que mide el coseno. */
  function sombras(b, a, H, o = {}) {
    const x = O.cx, y = H.Y(0), x1 = x + b * H.u, y1 = y - a * H.u, r = Math.hypot(a, b) * H.u, an = Math.atan2(a, b); if (!o.sinAro) aro(x, y, r, "guinda", 1.5, .65);
    linea([[x1, y1], [x1, y]], 1.5, "tenue", 1, [3, 3]); linea([[x1, y1], [x, y1]], 1.5, "tenue", 1, [3, 3]);
    if (Math.abs(b) > .01) linea([[x, y], [x1, y]], 6, "guinda", .45); if (Math.abs(a) > .01) linea([[x, y], [x, y1]], 6, "guinda", .45);
    if (!o.sinAro && Math.abs(an) > .12) { g.strokeStyle = col("tinta", .8); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, Math.min(20, r * .4), 0, -an, an > 0); g.stroke(); }
    linea([[x, y], [x1, y1]], 2.5, "guinda", 1, o.sinAro ? [6, 4] : undefined); K.punto(g, x, y, 3, col("guinda")); K.punto(g, x1, y1, 5, col("tinta"));
    if (!o.sinRotulo) { if (Math.abs(b) * H.u > 34) letra(R.seno, (x + x1) / 2, y + (a < 0 ? -12 : 13), { al: "center", c: "guinda" }); if (Math.abs(a) * H.u > 24) letra(R.coseno, x + (b < -.01 ? 9 : -9), (y + y1) / 2, { al: b < -.01 ? "left" : "right", c: "guinda" }); } return [x1, y1];
  }
  /* Radio y sombras como barras, en la misma escala que el círculo. */
  function tresBarras(b, a, r) { const x0 = O.m ? 66 : O.num + 62, al = O.m ? 10 : 12; [[R.radio, r], [R.seno, b], [R.coseno, a]].forEach(([s, v], k) => { const y = pie(k), an = Math.abs(v) * O.p1.u; letra(s, x0 - 8, y, { al: "right" }); g.fillStyle = col("guinda", k ? .45 : 1); g.fillRect(x0, y - al / 2, Math.max(1.5, an), al); letra(llena(R.solo, { a: n(v, 1) }), x0 + an + 8, y, { b: 1 }); }); }

  /* ── La figura de cada paso ── */
  const E = {
    "recuerda-l2"() { const s = S(), a = O.gw > 230 ? "37.5 V·ms" : "37.5"; trio({ areas: () => a }); if (s.hecho) promedio(7.5); renglon(75, s.hecho ? 7.5 : null); },
    desplaza() {
      const js = trio(), q = barrasDe(js), y = O.p1.Y(0), x = X(V.x); if (V.x !== 5) escalones(M.cuadro(), O.p1, "tenue", { op: .75, gu: [4, 4], w: 1.5, orillas: 1 }); linea([[x, O.p1.Y(M.V)], [x, O.p1.Y(-M.V)]], 3.5, "ambar"); asaX(x, y, llena(G.asas.saltoV, { x: n2(V.x), ...pc(q) }), G.asas.salto, O.p1);
    },
    adelanta() {
      const js = trio({ nombre: S().hecho && V.x === 0 ? "cos" : "prueba", sep: V.x < 1.5 ? 16 : 0 }), q = barrasDe(js), x = X(V.x), y = O.p2.Y(0); if (V.x !== 2.5) curva((t) => M.prueba(M.sen(), t), O.p2, "tenue", { op: .75, gu: [4, 4], w: 1.5 }); linea([[x, O.p2.Y(1)], [x, y]], 2, "ambar"); K.punto(g, x, O.p2.Y(1), 4, col("ambar")); asaX(x, y, llena(G.asas.crestaV, { x: n2(V.x), ...pc(q) }), G.asas.cresta, O.p2);
    },
    a1() {
      const k = toques(), una = "37.5" + (O.gw > 280 ? " V·ms" : ""), H = O.p3; trio({ solo: k === 2 ? 1 : undefined, areas: k > 1 ? (j, q) => (q === 1 ? una : O.gw > 240 ? "18.75" : "") : null });
      if (k === 2) { linea([[X(2.5), H.Y(0)], [X(2.5), H.Y(M.V)], [X(7.5), H.Y(M.V)], [X(7.5), H.Y(0)]], 1.75, "tinta", 1, [4, 3]); letra("11.78 V × 5 ms", X(5), H.Y(M.V) - 9, { b: 1, al: "center" }); } if (k > 2) { promedio(7.5); renglon(75, 7.5); }
    },
    a3() { const h = S().hecho ? 2 : kHueco(), media = (j) => (j.b - j.a < 1 ? "½" : ""); trio({ areas: media }); if (h) renglon(-25, h > 1 ? -2.5 : null); if (h > 1) promedio(-2.5); },
    sombras() {
      const H = O.p1, a = M.a(F.P, 1), b = M.b(F.P, 1), x = X(V.x), d = 5 - V.x; plano(H, { izq: O.num, un: " V" }); ejeT(); escalones(F.P, H, "tenue", { gu: [5, 4], w: 2, orillas: 1 }); curva((t) => M.suma([[1, 15]], t, d), H, "tinta");
      const [x1, y1] = sombras(b, a, H); linea([[x1, y1], [X(0), y1]], 1.5, "tenue", .9, [3, 4]); K.punto(g, X(0), y1, 5, col("tinta")); tresBarras(b, a, 15); letra(R.cuadrado, O.gx + O.gw, H.Y(17.5), { al: "right", c: "tenue" });
      linea([[x, H.Y(M.V)], [x, H.Y(-M.V)]], 3.5, "ambar"); asaX(x, H.Y(0), llena(G.asas.sombraV, { x: n2(V.x), a: n(a, 1), b: n(b, 1) }), G.asas.salto, H);
    },
    tamano() {
      const H = O.p1, ve = S().hecho; plano(H, { izq: O.num, un: " V" }); ejeT(); const [x1, y1] = sombras(4, 3, H, { sinAro: !ve, sinRotulo: 1 });
      letra("4 V", (O.cx + x1) / 2, H.Y(0) + 15, { al: "center", b: 1, c: "guinda" }); letra("3 V", O.cx - 10, (H.Y(0) + y1) / 2, { al: "right", b: 1, c: "guinda" }); letra(ve ? "5 V" : R.nose, (O.cx + x1) / 2 - 6, (H.Y(0) + y1) / 2 - 13, { al: "center", b: 1, t: ve ? 14 : 18 });
      curva((t) => 4 * M.prueba(M.sen(), t), H, "guinda", { w: 2 }); curva((t) => 3 * M.prueba(M.cos(), t), H, "guinda", { w: 2, gu: [6, 4] }); if (ve) curva((t) => M.suma([[1, 5]], t, M.D345), H, "tinta", { w: 3 });
      const x0 = O.m ? 12 : O.num; [[R.comp4, 4, "guinda"], [R.comp3, 3, "guinda", [6, 4]], ...(ve ? [[R.total, 5, "tinta"]] : [])].forEach(([s, a, c, gu], k) => { const y = pie(k); linea([[x0, y], [x0 + 26, y]], c === "tinta" ? 3 : 2, c, 1, gu); letra(llena(s, { a }), x0 + 34, y); });
    },
    nivel() {
      const H = O.p1, ve = S().hecho, y = H.Y(V.x), q = M.nivela(F.P, V.x), y0 = H.Y(0); plano(H); ejeT(); titulo(R.senal, H);
      if (ve && V.u > 0) { const an = K.lerp(2.5, 10, V.u), al = 30 / an; g.fillStyle = col("guinda", .24); g.fillRect(X(0), H.Y(al), X(an) - X(0), y0 - H.Y(al)); linea([[X(0), H.Y(al)], [X(an), H.Y(al)], [X(an), y0]], 1.5, "guinda"); }
      else { if (V.x < 12) relleno(X(0), H.Y(12), X(2.5) - X(0), y - H.Y(12), 1); if (V.x > 0) relleno(X(2.5), y, X(10) - X(2.5), y0 - y, -1); if (y - H.Y(12) > 20) letra("+", X(1.25), (y + H.Y(12)) / 2, { al: "center", b: 1, t: 18, c: "guinda", limpia: 1 }); if (y0 - y > 20) letra("−", X(4.5), (y + y0) / 2, { al: "center", b: 1, t: 18, c: "guinda" }); }
      escalones(F.P, H, "tinta", { orillas: 1 }); linea([[X(0), H.Y(12)], [X(0), y0]], 2.5, "tinta"); linea([[X(0), y], [X(10), y]], 3, "ambar"); letra(llena(R.solo, { a: n(V.x) }), X(10) - 2, y - 14, { al: "right", b: 1, c: "ambart" }); barras([R.sobra, q.sobra], [R.falta, q.falta], 90);
      const x = X(7), llevar = (dx, dy) => ponX(V.ag - dy / H.u); pistas(x, y, 1); K.asa("x", x, y, { etiqueta: G.asas.linea, min: 0, max: 12, valor: V.x, paso: .5, texto: llena(G.asas.lineaV, { x: n(V.x), a: n(q.sobra), b: n(q.falta) }), llama: !ve && V.x === 8, inicia: () => { V.ag = V.x; }, mover: llevar, poner: ponX });
    },
    cd() {
      const H = O.p1, ve = S().hecho; if (O.k === "uno") { plano(H); ejeT(); titulo(R.senal, H); escalones(F.P, H, "tinta"); letra("16.78 V", X(2.5), H.Y(M.V + 5) - 12, { al: "center", b: 1 }); return letra("−6.78 V", X(7.5), H.Y(5 - M.V) + 13, { al: "center", b: 1 }); }
      plano(H); plano(O.p2); plano(O.p3); plano(O.p4); ejeT(); titulo(R.senal, H); titulo(llena(ancho(R.sen) < O.gw ? R.sen : R.senCorta, { f: 100 }), O.p2, "ambart"); titulo(R.parteNivel, O.p3, "guinda"); titulo(ancho(R.parteCuadro) < L.w - O.gx ? R.parteCuadro : R.parteCuadroCorta, O.p4, "guinda");
      escalones(F.P, H, "tinta"); linea([[X(0), H.Y(5)], [X(10), H.Y(5)]], 2, "tinta", 1, [6, 4]); letra("a₀ = 5 V", X(10) - 4, H.Y(5) - 12, { al: "right", b: 1 }); curva((t) => M.prueba(F.q, t), O.p2, "ambar"); producto({ P: M.cuadro(0, 5, 0) }); producto({ P: M.cuadro(), H: O.p4, signos: O.p4.h > 40 }); if (ve) promedio(7.5, O.p4);
    },
    formula() { const z = pz(), v = { cero: 5, cos: 4.5, sen: 6 }[z]; trio(); promedio(v); renglon(null, v); },
    doblar() { doblez((t) => M.valor(F.P, t), 1); },
    par() {
      const ve = S().hecho; trio({ sin: !ve, marcas: [-1, 1] }); for (const s of [-1, 1]) { for (const H of [O.p1, O.p2, O.p3]) linea([[X(s), H.y], [X(s), H.y + H.h]], 1.5, "tenue", 1, [3, 3]); K.punto(g, X(s), O.p1.Y(M.V), 5, col("tinta")); if (!O.m) letra("11.78 V", X(s) + s * 8, O.p1.Y(M.V) + 15, { b: 1, al: s > 0 ? "left" : "right" }); else if (s > 0) letra("11.78 V", X(0), O.p1.Y(M.V) + 14, { b: 1, al: "center" }); K.punto(g, X(s), O.p2.Y(s * M.prueba(M.sen(), 1)), 5, col("ambar")); letra(s > 0 ? "0.59" : "−0.59", X(s) + s * 9, O.p2.Y(s * .59) - s * -(O.m ? 7 : 9), { b: 1, c: "ambart", al: s > 0 ? "left" : "right" }); }
      if (!ve) letra(R.nose, X(0) + 14, O.p3.Y(5), { al: "center", b: 1, t: 24, c: "guinda" }); else renglon(0, 0);
    },
    salto() {
      const H = O.p1, ve = S().hecho; plano(H); ejeT(); titulo(ve ? llena(R.serie, { n: V.N }).replace(/1 senoidales/, "1 senoidal") : R.senal, H); escalones(F.P, H, ve ? "tenue" : "tinta", ve ? { gu: [5, 4], w: 2 } : {});
      if (ve) { curva((t) => M.suma(M.serie(V.N), t, 0, 5), H, "guinda", { k: 2400, w: 2.25 }); K.punto(g, X(0), H.Y(5), 6, col("tinta")); letra("5 V", X(0) - 12, H.Y(5) - 14, { al: "right", b: 1 }); } const lx = ve ? 0 : 2.5; letra("16.78 V", X(lx) - (ve ? 10 : 0), H.Y(5 + M.V) - (ve ? 0 : 14), { al: ve ? "right" : "center", b: 1 }); letra("−6.78 V", X(-lx) + (ve ? 10 : 0), H.Y(5 - M.V) + (ve ? 0 : 14), { al: ve ? "left" : "center", b: 1 });
    },
    condiciones() {
      const [A, Bq, C] = [O.p1, O.p2, O.p3]; plano(A); plano(Bq); plano(C); ejeT(); titulo(R.a, A); titulo(R.b, Bq); titulo(R.c, C); curva((t) => M.triangulo(t), A, "tinta", { k: 800 });
      linea([[X(0), Bq.Y(0)], [X(7), Bq.Y(0)], [X(7), Bq.Y(10)], [X(9), Bq.Y(10)], [X(9), Bq.Y(0)], [X(20), Bq.Y(0)]], 2.5, "tinta"); letra(R.una, X(9) + 9, Bq.Y(8), {});
      g.save(); g.beginPath(); g.rect(O.gx, C.y, O.gw, C.h); g.clip(); for (const c of [0, 10, 20]) curva((t) => 3 * Math.tan(Math.PI * (t - c) / 10), C, "tinta", { a: Math.max(0, c - 4.9), b: Math.min(20, c + 4.9), k: 300 }); g.restore(); for (const t of [5, 15]) linea([[X(t), C.y], [X(t), C.y + C.h]], 1.5, "guinda", 1, [4, 3]);
    },
    "c-coef"() {
      const H = O.p1, d = datos(), ve = O.k === "tres", rot = () => { letra(d.alto + " V", X(F.T / 2), H.Y(F.P.alto) + (F.hi - F.P.alto < 6 ? 1 : -1) * 14, { al: "center", b: 1 }); letra(d.bajo + " V", X(0) + 8, H.Y(F.P.bajo) - 13, { b: 1 }); };
      if (ve) { trio(); const v = M.a(F.P, 1) / 2; promedio(v); return renglon(v * F.T, v); }
      plano(H); ejeT(); titulo(R.senal, H); escalones(F.P, H, "tinta"); rot(); if (kHueco()) { const v = M.a0(F.P); linea([[X(0), H.Y(v)], [X(F.T), H.Y(v)]], 2, "tinta", 1, [6, 4]); letra(`a₀ = ${d.a0} V`, X(F.T) - 4, H.Y(v) - 12, { al: "right", b: 1 }); }
    },
    "c-sim"() { doblez((t) => M.triangulo(t), 0); },
    "c-salto"() {
      const H = O.p1, d = D(), ve = S().hecho; plano(H); ejeT(); titulo(R.senal, H); escalones(F.P, H, "tinta"); letra(n(d.alto) + " V", X(d.dur / 2), H.Y(d.alto) - 13, { al: "center", b: 1 }); letra(n(d.bajo) + " V", X((d.dur + d.T) / 2), H.Y(d.bajo) - 13, { al: "center", b: 1 }); linea([[X(d.dur), H.y], [X(d.dur), H.y + H.h]], 1.5, "tenue", 1, [3, 3]);
      if (ve) { const v = M.enSalto(F.P); K.punto(g, X(d.dur), H.Y(v), 6, col("guinda")); letra(n(v) + " V", X(d.dur) + 12, H.Y(v), { b: 1, c: "guinda" }); }
    },
    "c-cero"() {
      if (S().hecho) { const H = O.p1; plano(H, { izq: O.num, un: " V" }); ejeT(); escalones(F.P, H, "tenue", { gu: [5, 4], w: 2, orillas: 1 }); curva((t) => M.suma([[1, 15]], t, 2.5), H, "tinta"); const [x1, y1] = sombras(0, 15, H); linea([[x1, y1], [X(0), y1]], 1.5, "tenue", .9, [3, 4]); K.punto(g, X(0), y1, 5, col("tinta")); return tresBarras(0, 15, 15); }
      trio({ oculta: 1, sin: 1 }); letra(R.nose, X(5), O.p1.Y(0), { al: "center", b: 1, t: 24 }); letra(R.nose, X(5), O.p3.Y(0), { al: "center", b: 1, t: 24, c: "guinda" }); renglon(null, 0);
    },
    fin() {
      const H = O.p1, cs = M.serie(4), d = M.D345; plano(H, { izq: O.num, un: " V" }); ejeT(); escalones(F.P, H, "tenue", { gu: [5, 4], w: 2 }); linea([[O.num, H.Y(5)], [O.gx + O.gw, H.Y(5)]], 1.75, "tinta", .8, [6, 4]); circulos(cs, H, d, 5); const x0 = O.m ? 12 : O.num, y0 = pie(0) - (O.m ? 4 : 2), al = O.m ? 21 : 23, yn = y0 + (O.m ? 2 : 4) * al; lista(cs, x0, y0, d, al); linea([[x0 - 1, yn], [x0 + 19, yn]], 1.75, "tinta", .8, [6, 4]); letra(llena(R.nivel, { a: 5 }), x0 + (O.m ? 21 : 25), yn);
    }
  };
  /* La mitad izquierda se dobla por t = 0: su orilla va de −5 a 5 ms. */
  function doblez(fn, asa) {
    const H = O.p1, s = V.orilla, x = X(5 * s), trazo = (a, b, c, o) => (p().id === "doblar" ? escalones(F.P, H, c, { ...o, a, b }) : curva(fn, H, c, { ...o, a, b })); plano(H, { sep: asa && s < -.8 ? 14 : 0 }); ejeT(); titulo(R.senal, H); if (s > 0) letra(R.doblada, O.gx + O.gw, H.y - (O.m ? 12 : 14), { al: "right", c: "ambart" }); trazo(0, 5, "tinta", { w: s > 0 ? 6 : 2.5, op: s > 0 ? .5 : 1 });
    if (s === -1) trazo(-5, 0, "tinta", {}); else { trazo(-5, 0, "tenue", { w: 1.5, op: .8, gu: [3, 4] }); const fx = (t) => X(-t * s); if (p().id === "doblar") escalones(F.P, H, "ambar", { a: -5, b: 0, fx, w: 2.75 }); else linea(Array.from({ length: 201 }, (_, j) => { const t = -5 + j / 40; return [fx(t), H.Y(fn(t))]; }), 2.75, "ambar"); }
    if (!asa) return; linea([[x, H.y], [x, H.y + H.h]], 2, "ambar", 1, [5, 4]); const y = H.Y(5); if (s < 1) { g.fillStyle = col("ambar"); g.beginPath(); g.moveTo(x + 35, y); g.lineTo(x + 23, y - 6); g.lineTo(x + 23, y + 6); g.fill(); }
    K.asa("orilla", x, y, { etiqueta: G.asas.orilla, min: -5, max: 5, valor: 5 * s, paso: 1, texto: llena(G.asas.orillaV, { x: n(5 * s, 1) }), llama: s === -1, inicia: () => { V.ag = V.orilla; }, mover: (dx) => dobla(V.ag + dx / (O.gw / 2)), poner: (v) => dobla(v / 5) });
  }

  /* El panel de lo que se mueve también se arrastra; un gesto vertical sigue moviendo la página. */
  const banda = document.createElement("div"); banda.id = "banda"; { let x0 = null; banda.addEventListener("pointerdown", (e) => { x0 = e.clientX; V.ag = V.x; banda.setPointerCapture(e.pointerId); }); banda.addEventListener("pointermove", (e) => { if (x0 !== null) banda.llevar(e.clientX - x0); }); const fin = () => { x0 = null; }; banda.addEventListener("pointerup", fin); banda.addEventListener("pointercancel", fin); } $("encima").prepend(banda);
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
    const eje = (y) => `<path d="M4 ${y}H62" stroke="var(--tenue)"/>`, v0 = (a = 8, b = 80) => `<path d="M33 ${a}V${b}" stroke="var(--tenue)"/>`, tr = (d, c = "tinta", mas = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="1.75" ${mas}/>`, cur = (f, y, c = "guinda", cierra) => { let d = ""; for (let j = 0; j <= 80; j++) d += `${j ? "L" : "M"}${(4 + 58 * j / 80).toFixed(1)} ${(y - f(j / 80)).toFixed(1)}`; return tr(d + (cierra ? "Z" : ""), c, cierra ? `fill="var(--${c})" fill-opacity=".2"` : ""); };
    const m = {
      sombras: () => `<circle cx="33" cy="44" r="27" stroke="var(--tenue)"/>` + tr("M33 44L54.6 27.8", "guinda") + tr("M33 44H54.6", "tinta", 'style="stroke-width:4"') + tr("M33 44V27.8", "tinta", 'style="stroke-width:4"') + `<path d="M54.6 27.8V44M54.6 27.8H33" stroke="var(--tenue)" stroke-dasharray="3 3"/>`,
      coseno: () => eje(14) + tr("M4 5H18.5V23H47.5V5H62") + eje(42) + cur((u) => 9 * Math.cos(DPI * u), 42, "ambar") + eje(78) + cur((u) => 14 * Math.abs(Math.cos(DPI * u)), 78, "guinda", 1) + tr("M4 78V64M62 78V64", "guinda"),
      nivel: () => eje(70) + tr("M4 70V18H18.5V70H62") + tr("M4 57H62", "guinda", 'stroke-dasharray="4 3"'), par: () => eje(44) + v0() + tr("M4 62H18.5V26H47.5V62H62"), impar: () => eje(44) + v0() + tr("M4 62H33V26H62"),
      salto: () => eje(70) + tr("M4 60H33M33 20H62") + tr("M33 60V20", "tenue", 'stroke-dasharray="3 3"') + `<circle cx="33" cy="40" r="4" fill="var(--guinda)"/>`, alcance: () => eje(44) + tr("M4 44L11.25 26L25.75 62L40.25 26L54.75 62L62 44")
    }[k]();
    return `<svg viewBox="0 0 66 88" fill="none" aria-hidden="true">${m}</svg>`;
  }
  base.iniciar(); entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); for (const f of ["14px Aula", "700 14px Aula", "14px AulaMat"]) document.fonts?.load(f).then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, get cola() { return cola.length; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
