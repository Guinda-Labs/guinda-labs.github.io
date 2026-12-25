/* La lección 4: los radios de los círculos, de pie en su frecuencia (espectro); un filtro RC que multiplica cada barra por su factor; la distorsión como número para decidir.
   st = lo que la persona hizo (se guarda); V = lo que la figura muestra ahora. Frecuencias en Hz, tiempos en ms, alturas en voltios. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2), DPI = Math.PI * 2;
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: "aulac-fourier-l4", indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial, sucio = true;
  const { p, S, hecho, val, guardar, ir, lograr, abrir, actualiza } = base;
  /* x, y: lo que se arrastra. u: cuánto avanzó el radio hacia su lugar. t, giro: la vuelta de los círculos. fase: si la salida se dibuja con su atraso. */
  const V = { x: 0, y: 0, ax: 0, ay: 0, t: 0, giro: null, u: 1, fase: true };
  const esC = (id = p().id) => id.startsWith("c-"), clave = () => (S().variante === "b" ? "b" : "a"), D = () => M.variantes[p().id]?.[clave()], perilla = () => M.perillas[p().id], ondaT = Array.from({ length: 200 }, (_, j) => [2 * j + 1, 15 / (2 * j + 1)]);
  const lim3 = (v) => n(v, 3);
  function datos() {
    const id = p().id, d = D(), x = V.x, a = { rc: () => 5 * M.factor(300, x), divisor: () => M.X(x, 400), ventana: () => 15 * M.factor(100, x) }[id];
    if (perilla()) return { x: n(x), y: n(V.y), n: n(x / 100), a: a ? n2(a()) : "", d: id === "ventana" ? n(100 * M.thdFiltrado(x / 100), 1) : "" }; if (!d) return {};
    const A3 = d.A / 3, P1 = M.filtra(M.cuadrado(d.A), d.P, d.f), Q1 = M.filtra(M.cuadrado(d.A), d.Q, d.f), z = d.nivel - d.V, f3 = 3 * d.f, h = M.factor(f3, d.fc);
    return { V: M.fijo(d.V), f: n(d.f), f3: n(f3), A: n(d.A), A3: n(A3), A5: n(d.A / 5), t: n(d.T / 4), s: n2(d.A - A3 + d.A / 5), alto: M.fijo(d.nivel + d.V), bajo: M.fijo(z), mbajo: (z < 0 ? "− " : "+ ") + M.fijo(Math.abs(z)), nivel: n(d.nivel), fc: n(d.fc), razon: n2(f3 / d.fc), factor: lim3(h), sale: n2(A3 * h),
      min: n(d.min), max: n(d.max), P1: n2(P1[0][1]), P3: n2(P1[1][1]), P5: n2(P1[2][1]), P7: n2(P1[3][1]), Pr: n2(M.resto(P1)), Q1: n2(Q1[0][1]), dP: n(100 * M.thd(P1), 1), dQ: n(100 * M.thd(Q1), 1) };
  }
  const toques = () => K.lim(Math.floor(+S().k || 0), 0, p().cuenta?.length || 0), kHueco = () => K.lim(Math.floor(+S().h || 0), 0, p().huecos?.length || 0);
  const hueco = () => (p().huecos && !S().hecho ? p().huecos[kHueco()] : null), pideOp = () => p().opciones && !hueco();
  const idPregunta = () => p().id + (p().huecos ? "-" + (Math.min(kHueco(), p().huecos.length - 1) + 1) : "") + (p().variantes ? clave() : "");
  const esBien = (o) => (p().id === "c-decide" ? o.id === D().bien : !!o.bien), respuestaDe = (o) => (typeof o.r === "string" ? o.r : o.r[esBien(o) ? "bien" : "mal"]);

  /* ── Movimiento: una fila de tramos; con movimiento reducido se va directo al final ── */
  let cola = [];
  function anima(tramos) { cola = tramos.map((q) => ({ espera: 0, dur: 1, ...q, s: 0 })); if (quieto) { cola.forEach((q) => q.paso(1)); cola = []; } sucio = true; }
  const alto = () => { cola = []; V.giro = null; V.t = 0; };
  const vuelta = (pausa = .4) => ({ espera: pausa, dur: 6, paso: (u) => { V.giro = u; V.t = 10 * u; if (u === 1) { V.giro = null; V.t = 0; } } });
  function logro() { if (p().id === "pie") { V.u = 0; anima([{ espera: .2, dur: 1.8, paso: (u) => { V.u = u === 1 ? 1 : K.suave(u); } }]); } }
  function entrar() {
    const id = p().id, s = S(), q = perilla(); alto(); V.u = 1; V.fase = id !== "fase" || !!s.fase; const pon = (v, z) => (Number.isFinite(v) ? K.lim(Math.round(v / z.paso) * z.paso, z.min, z.max) : z.ini);
    if (q) { V.x = pon(s.x, q); if (q.y) V.y = pon(s.y, q.y); } if (id === "fin") { s.hecho = true; anima([vuelta(1)]); }
  }

  /* ── Panel ── */
  const caja = (nombre) => { const k = idPregunta(); return `<input id="in-r" data-v="${k}" inputmode="decimal" autocomplete="off" aria-label="${nombre}" value="${esc(val(k))}" ${S().hecho ? "readonly" : ""}>`; };
  const campo = (q) => `<form><div class="campo"><label for="in-r">${q.campo}</label>${caja(q.campo)}<span>${q.unidad}</span>${S().hecho ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  const mando = (eje, menos, texto, mas) => `<button class="paso-f" data-${eje}="-1" aria-label="${menos}">−</button><output>${texto}</output><button class="paso-f" data-${eje}="1" aria-label="${mas}">+</button>`;
  function cuerpo() {
    const q = p(), s = S(), d = datos(), texto = (a) => (a?.length ? `<div class="texto">${par(a.map((x) => llena(x, d)))}</div>` : ""), k = toques(); let h = "";
    if (q.id === "fin") { const f = P.filter((x) => x.id !== "fin" && !hecho(x.id)), solos = P.filter((x) => esC(x.id) && hecho(x.id) && !st[x.id].ay && !st[x.id].tuvo && !st[x.id].consulta).length;
      return texto(q.queda) + `<div class="texto nota">${par([...(f.length ? [llena(q.falta, { lista: f.map((x) => x.indice).join("; ") })] : []), llena(q.limpio, { n: solos })])}</div><div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton principal" href="../index.html">${q.curso}</a></div><details><summary>${q.retos.titulo}</summary>${q.retos.lista.map((x) => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join("")}</details>`; }
    h += texto(q.texto); if (q.lista) h += `<ol class="cuenta">${q.lista.map((x) => `<li>${x}</li>`).join("")}</ol>`; if (q.notaLista) h += `<p class="nota">${q.notaLista}</p>`;
    const lista = [...(q.dado || []), ...(q.cuenta || []).slice(0, k), ...(q.huecos || []).slice(0, s.hecho ? 9 : kHueco()).map((x) => `${x.antes} <b>${llena(x.valor, d)}</b> ${x.despues}`)]; if (lista.length) h += `<ol class="cuenta">${lista.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    if (q.cuenta && k < q.cuenta.length) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: k + 1 })}</button></div>`;
    const x = hueco(); if (x) h += `<p class="tarea">${x.tarea}</p><form class="hueco"><p><span>${x.antes}</span>${caja(x.nombre)}<span>${x.despues}</span></p><button class="principal">${B.revisar}</button></form>`;
    const tarea = q.huecos ? pideOp() && q.tarea2 : q.tarea; if (tarea) h += `<p class="tarea">${llena(tarea, d)}</p>`;
    if (pideOp()) h += `<ul class="opciones${q.fijo ? " corto" : ""}">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}"><span>${o.t}</span></button></li>`).join("")}</ul>`;
    if (perilla()) h += `<div class="campo">${mando("mueve", q.menos, llena(q.lectura, d), q.mas)}${q.lecturaY ? "</div><div class=\"campo\">" + mando("sube", q.menosY, llena(q.lecturaY, d), q.masY) : ""}${s.hecho ? "" : `<button class="principal" data-hacer="revisar">${B.revisar}</button>`}</div>`;
    if (q.campo) h += campo(q); return h;
  }
  const liga = (k, t) => `<button class="liga" data-hacer="${k}">${t}</button>`;
  function aviso() {
    const q = p(), s = S(), d = datos(); if (s.pide) return `<p>${B.consulta}</p><div class="acciones"><button data-hacer="consulta">${B.abrir}</button></div>`; if (q.id === "fin") return "";
    let h = ""; const o = pideOp() && q.opciones.find((x) => x.id === s.op);
    if (o) h = `<p>${llena(respuestaDe(o), d)}</p>${s.hecho && q.cierre ? par(q.cierre) : ""}${s.hecho && q.alterna ? `<div class="campo alterna" role="group" aria-label="${q.alterna.nombre}"><button data-fase="0" aria-pressed="${!V.fase}">${q.alterna.sin}</button><button data-fase="1" aria-pressed="${V.fase}">${q.alterna.con}</button></div>` : ""}`; else if (s.hecho) h = par(q.bien.map((x) => llena(x, { ...d, ...s.dato }))); else if (s.err) return `<p>${llena((hueco() || q).mal[s.err] || "", { ...d, ...s.dato })}</p>`; if (!s.hecho) return h;
    const cambia = !!q.variantes, otro = cambia && (s.ay >= 3 || s.tuvo >= 3);
    return h + (q.detalle ? `<details class="mas"><summary>${q.detalle[0]}</summary><p>${q.detalle[1]}</p></details>` : "") + (s.consulta ? `<p class="nota">${B.consultado}</p>` : "") + `<div class="acciones">${otro ? `<button data-hacer="variante">${B.variante}</button>` : liga(cambia ? "variante" : "repetir", cambia ? B.variante : B.repetir)}</div>`;
  }
  const junta = (h) => h.replace(/([a-zA-Z)₀-₉]|<\/sub>) = (?=[−\d(√])/g, "$1\u00a0=\u00a0").replace(/(\d) (V|kΩ|µF|Hz|ms|%)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/([\d.πnfVTX)]+|<\/sub>) ([÷×]) (?=[\d(√π]|V|f)/g, "$1\u00a0$2\u00a0").replace(/(V|kΩ) × (?=\d)/g, "$1\u00a0×\u00a0");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  function pintar() {
    const q = p(), s = S(), foco = document.activeElement?.id; document.body.dataset.paso = q.id; pon($("pregunta"), q.pregunta); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); const con = hueco() || q; pon($("ayudas"), con.ayudas && !s.hecho && !(q.huecos && !hueco()) ? Lecciones.ayudas(con, s, datos(), B) : "");
    if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true }); base.progreso(); $("figura").setAttribute("aria-label", G.figura[q.id]); sucio = true;
  }

  /* ── Respuestas ── */
  const foca = (q) => document.querySelector(q)?.focus({ preventScroll: true }), enfocaCampo = () => { const a = $("in-r"); if (a) { a.focus({ preventScroll: true }); a.closest("form").scrollIntoView({ block: "nearest" }); } };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const s = S(), q = p(); if (s.hecho) return; const k = kHueco(), id = idPregunta(), v = M.leer(val(id)), c = M.juzgar(id, v); s.pide = false; s.dato = { v: v === null ? "" : n(v) };
    if (c !== "bien") { s.err = c; return actualiza(); }
    s.err = null; if (q.huecos) { s.h = k + 1; if (s.h < q.huecos.length || q.opciones) { s.tuvo = Math.max(s.tuvo || 0, s.ay || 0); s.ay = 0; actualiza(); if (s.h < q.huecos.length) return enfocaCampo(); foca("#pregunta"); return document.querySelector(".opciones").scrollIntoView({ block: "nearest" }); } }
    lograr(); logro(); actualiza(); if (q.huecos) foca("#seguir");
  });
  function mueve(x, y = V.y) { const s = S(), q = perilla(), a = (v, z) => K.lim(Math.round(v / z.paso) * z.paso, z.min, z.max); x = a(x, q); if (q.y) y = a(y, q.y); if (x === V.x && y === V.y) return; V.x = s.x = x; if (q.y) V.y = s.y = y; if (cola.length) alto(); V.u = 1; if (!s.hecho) s.err = null; guardar(); pintar(); dibujar(); }
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), { op: o, hacer: h, mueve: dx, sube: dy, fase } = b.dataset;
    if (o) { s.op = o; s.pide = false; s.hecho = false; if (esBien(q.opciones.find((x) => x.id === o))) lograr(); actualiza(); foca(`[data-op="${o}"]`); }
    if (fase) { V.fase = s.fase = !!+fase; guardar(); pintar(); foca(`[data-fase="${fase}"]`); }
    if (dx) { mueve(V.x + dx * perilla().paso); foca(`[data-mueve="${dx}"]`); } if (dy) { mueve(V.x, V.y + +dy); foca(`[data-sube="${dy}"]`); }
    if (h === "ayuda") base.pedirAyuda(() => $("in-r") || document.querySelector(".asa"));
    if (h === "revisar") { const c = M.juzgarArrastre(q.id, V.x, V.y); s.err = c === "bien" ? null : c; if (c === "bien") { const { x, a, d } = datos(); s.dato = { x, a, d }; lograr(); logro(); } actualiza(); foca(c === "bien" ? "#seguir" : "[data-hacer=revisar]"); }
    if (h === "cuenta") { s.k = toques() + 1; if (s.k === q.cuenta.length) lograr(); actualiza(); const c = document.querySelector("[data-hacer=cuenta]"); if (c) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: "nearest" }); } else foca("#seguir"); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir(); if (h === "variante") { s.variante = clave() === "a" ? "b" : "a"; base.repetir(); }
    if (h === "consulta") { s.consulta = true; s.pide = false; actualiza(); abrir("resumen"); }
  });
  $("resumen").onclick = () => { const s = S(); if (esC() && !s.hecho && !s.consulta) { s.pide = true; actualiza(); foca("[data-hacer=consulta]"); } else abrir("resumen"); };

  /* ── Encuadre: cada panel lleva su propia escala. pila() los acomoda uno bajo otro ── */
  let O = {}, cajas = [];
  const hoja = (o) => ({ paso: 5, ...o, u: o.h / (o.hi - o.lo), ux: o.w / (o.b - o.a), X: (v) => o.x + (v - o.a) * o.w / (o.b - o.a), Y: (v) => o.y + o.h - (v - o.lo) * o.h / (o.hi - o.lo) });
  /* lista: [{ peso, lo, hi, a, b, bajo }]; bajo = renglones extra bajo el eje; pie = alto libre al final. */
  function pila(lista, pie = 0, tope = 430) {
    const { m, num, util } = O, tit = m ? 23 : 32, eje = m ? 22 : 26, ren = m ? 18 : 20, fijo = lista.reduce((s, q) => s + tit + eje + (q.bajo || 0) * ren, 0) + pie, w = lista.reduce((s, q) => s + q.peso, 0), disp = Math.min(L.h - fijo - 6, tope); let y = Math.max(0, (L.h - fijo - disp) * .25);
    const r = lista.map((q) => { y += tit; const h = disp * q.peso / w, o = hoja({ x: num, w: util, ...q, y, h }); y += h + eje + (q.bajo || 0) * ren; return o; }); O.fin = y; return r;
  }
  const col = (c, u) => K.tono(c, u), linea = (pts, a, c, u = 1, gu) => K.linea(g, pts, a, col(c, u), gu), fuente = (b, t = 14) => `${b ? 700 : 400} ${t}px Aula, AulaMat, "Segoe UI", sans-serif`, ancho = (s, b, t) => { g.font = fuente(b, t); return g.measureText(s).width; };
  function letra(s, x, y, o = {}) {
    const t = o.t || 14; g.font = fuente(o.b, t); g.textAlign = "left"; g.textBaseline = "middle"; const sub = s.startsWith("fc"), a = sub ? ancho("f", o.b, t) + ancho("c", o.b, 11) + ancho(s.slice(2), o.b, t) : ancho(s, o.b, t), x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x;
    cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t }); let q = x0; for (const [z, tz, dy] of sub ? [["f", t, 0], ["c", 11, 4], [s.slice(2), t, 0]] : [[s, t, 0]]) { g.font = fuente(o.b, tz); if (!o.limpia) { g.lineWidth = 5; g.strokeStyle = col("fondo"); g.lineJoin = "round"; g.strokeText(z, q, y + dy); } g.fillStyle = col(o.c || "tinta", o.op ?? 1); g.fillText(z, q, y + dy); q += g.measureText(z).width; } return a;
  }
  /* Cuadrícula con números. tipo: "ms" o "Hz" dice la unidad del eje horizontal. */
  function malla(Q, o = {}) {
    const px = o.px || (Q.b - Q.a) / 10, x1 = Q.x + Q.w, x0 = o.izq ?? Q.x, un = o.un ?? " ms", K0 = Math.ceil(Q.lo / Q.paso - 1e-9), K1 = Math.floor(Q.hi / Q.paso + 1e-9), sep = Q.u * Q.paso, cada = sep < 8 ? 3 : sep < 15 ? 2 : 1;
    for (let k = K0; k <= K1; k++) { const y = Q.Y(k * Q.paso); linea([[x0, y], [x1, y]], 1, "linea"); if (k % cada === 0) letra(n(k * Q.paso), x0 - 7, y, { al: "right", c: "tenue" }); }
    const N = Math.round((Q.b - Q.a) / px), maxT = Math.max(ancho(n(Q.b)), ancho(n(Q.a + (N - 1) * px))) + 8, sx = [1, 2, 4, 5].find((k) => Q.ux * px * k >= maxT && N % k === 0) || 5;
    for (let k = 0; k <= N; k++) { const v = Q.a + k * px, x = Q.X(v); linea([[x, Q.y], [x, Q.y + Q.h]], 1, "linea"); if (k % sx === 0 && !o.sinEje) { const s = n(v), an = ancho(s); letra(k === N ? s + un : s, k === N ? Math.min(x - an / 2, L.w - ancho(s + un) - 1) : x - an / 2, Q.y + Q.h + 14, { c: "tenue" }); } }
    if (o.medio) linea([[Q.X((Q.a + Q.b) / 2), Q.y], [Q.X((Q.a + Q.b) / 2), Q.y + Q.h]], 1.25, "tenue", .7, [3, 4]);
    linea([[Q.X(Math.max(Q.a, 0)), Q.y], [Q.X(Math.max(Q.a, 0)), Q.y + Q.h]], 1.5, "tinta", .8); linea([[x0, Q.Y(0)], [x1, Q.Y(0)]], 1.5, "tinta", .8); if (x0 < Q.x) linea([[x0, Q.y], [x0, Q.y + Q.h]], 1.25, "tenue");
  }
  const titulo = (s, Q, o = {}) => letra(s, Q.x, Q.y - (O.m ? 12 : 14), o);
  const curva = (fn, Q, c, o = {}) => { const k = o.k || 420, a = o.a ?? Q.a, b = o.b ?? Q.b; linea(Array.from({ length: k + 1 }, (_, j) => { const t = a + (b - a) * j / k; return [Q.X(t), Q.Y(fn(t))]; }), o.w || 2.5, c, o.op ?? 1, o.gu); };
  /* Señal de tramos planos: trozos = [t, valor] desde cada cambio. */
  function escalera(trozos, Q, c, o = {}) { const pts = []; trozos.forEach(([t, v], k) => { const b = trozos[k + 1]?.[0] ?? Q.b; pts.push([Q.X(t), Q.Y(v)], [Q.X(b), Q.Y(v)]); }); linea(pts, o.w || 2.5, c, 1, o.gu); }
  const cuadro2 = (A, T, z = 0) => [[0, z + A], [T / 2, z - A]], punteada = { gu: [5, 4], w: 2 };
  function leyenda(Q, dos = [R.entrada, R.salida]) { let x = Q.x; const y = Q.y - (O.m ? 12 : 14); linea([[x, y], [x + 22, y]], 2, "tenue", 1, [5, 4]); x += 28 + letra(dos[0], x + 28, y, { c: "tenue" }) + 16; linea([[x, y], [x + 22, y]], 2.75, "tinta"); letra(dos[1] + " (V)", x + 28, y); }

  /* ── Barras del espectro ── */
  const grueso = (Q, f0) => K.lim(Q.ux * f0 * .42, 8, 22);
  /* Contorno: lo que entra. Barra llena: lo que sale. */
  function barra(Q, f, v, bw, o = {}) { const x = Q.X(f) - bw / 2, y0 = Q.Y(0), y = Q.Y(v); if (o.contorno) { g.fillStyle = col("fondo"); g.fillRect(x, y, bw, y0 - y); g.lineWidth = 1.5; g.strokeStyle = col("tenue"); g.strokeRect(x, y, bw, y0 - y); } else { g.fillStyle = col(o.c || "guinda", o.op ?? 1); f ? g.fillRect(x, y, bw, y0 - y) : g.fillRect(x + bw / 2, y, bw / 2 + 2, y0 - y); } }
  function espectro(Q, entra, sale, f0, o = {}) { const bw = grueso(Q, f0); entra?.forEach(([k, v]) => v && barra(Q, k * f0, v, bw, { contorno: 1 })); sale?.forEach(([k, v]) => v && barra(Q, k * f0, Math.abs(v), entra ? bw - 1.5 : bw, o)); }
  const sobre = (Q, cs, f0, o = {}) => cs.forEach(([k, v]) => v && letra(n2(Math.abs(v)), Q.X(k * f0), Q.Y(Math.abs(v)) - 11, { al: "center", b: 1, ...o }));
  /* Renglones bajo el eje, alineados con sus barras: entra × factor = sale. */
  function renglones(Q, f0, filas) { filas.forEach(([s, vs, o = {}], k) => { const y = Q.y + Q.h + (O.m ? 33 : 38) + k * (O.m ? 18 : 20); letra(s, O.m ? 4 : 0, y, { c: o.c || "tenue", b: o.b }); vs.forEach((v, j) => letra(v, Q.X((2 * j + 1) * f0), y, { al: "center", ...o })); }); }
  const x2 = (v) => "× " + M.fijo(v), ejeHz = { un: " Hz" }, pf = (o = {}) => ({ peso: 19, lo: 0, hi: 19, a: 0, b: 800, ...o }), pt = (o = {}) => ({ peso: 32, lo: -16, hi: 16, a: 0, b: 10, ...o });
  const corte = (Q, fc, s, c = "tinta") => { const x = Q.X(fc); linea([[x, Q.y], [x, Q.Y(0)]], c === "ambar" ? 3 : 2, c, 1, c === "ambar" ? undefined : [6, 4]); if (s) letra(s, x + 8, Q.y + 8, { b: 1 }); };
  function pistas(x, y, ejes = "x") { if (S().hecho) return; g.fillStyle = col("ambar"); for (const e of ejes) for (const s of [-1, 1]) { const d = s * 27; g.beginPath(); if (e === "y") { g.moveTo(x, y + d + s * 8); g.lineTo(x - 6, y + d - s * 4); g.lineTo(x + 6, y + d - s * 4); } else { g.moveTo(x + d + s * 8, y); g.lineTo(x + d - s * 4, y - 6); g.lineTo(x + d - s * 4, y + 6); } g.fill(); } }
  /* Asa horizontal: también se arrastra todo su panel. */
  function asaX(Q, x, y) { const q = perilla(), id = p().id, llevar = (dx) => mueve(V.ax + dx / Q.ux); pistas(x, y); K.asa("x", x, y, { etiqueta: G.asas[id], min: q.min, max: q.max, valor: V.x, paso: q.paso, texto: llena(G.asas[id + "V"], datos()), llama: !S().hecho && V.x === q.ini, inicia: () => { V.ax = V.x; }, mover: llevar, poner: (v) => mueve(v) }); banda.llevar = llevar; const al = Math.max(Q.h, 48); banda.style.cssText = `transform:translate(${Q.x}px,${Q.y + Q.h / 2 - al / 2}px);width:${Q.w}px;height:${al}px`; }

  /* ── Círculos: cada uno montado en la punta del anterior ── */
  const aro = (x, y, r, c, w, op = 1) => { g.lineWidth = w; g.strokeStyle = col(c, op); g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 7); g.stroke(); };
  function circulos(cs, Q, cx) { let x = cx, y = Q.Y(0); for (const [k, a] of cs) { const r = a * Q.u, an = DPI * k * V.t / 10, x1 = x + r * Math.cos(an), y1 = y - r * Math.sin(an); aro(x, y, r, "guinda", 1.5, .65); linea([[x, y], [x1, y1]], 2.25, "guinda"); K.punto(g, x, y, 2.4, col("guinda")); x = x1; y = y1; } linea([[x, y], [Q.X(V.t), y]], 1.5, "tenue", .9, [3, 4]); K.punto(g, x, y, 4, col("tinta")); K.punto(g, Q.X(V.t), y, 5, col("tinta")); }
  /* Rectángulo con dos lados y su diagonal; la misma figura sirve para sombras (V) y para R y X (kΩ). */
  function rectangulo(Q, a, b, o = {}) {
    const x = Q.X(0), y = Q.Y(0), x1 = Q.X(a), y1 = Q.Y(b); linea([[x1, y], [x1, y1], [x, y1]], 1.5, "tenue", 1, [3, 3]); linea([[x, y], [x1, y]], 6, o.ca || "guinda", o.ca ? .75 : .45); linea([[x, y], [x, y1]], 6, "guinda", o.cb || .45); linea([[x, y], [x1, y1]], 2.5, o.cd || "tinta", 1, o.incierta ? [6, 4] : undefined); K.punto(g, x1, y1, 5, col("tinta"));
    if (o.sa) letra(o.sa, (x + x1) / 2, y + (o.ya || -13), { al: "center", b: 1 }); if (o.sb) letra(o.sb, x + 9, (y + y1) / 2 + (o.yb || 0), { b: 1, c: "guinda" }); if (o.sd) letra(o.sd, (x + x1) / 2 - 8, (y + y1) / 2 - 14, { al: "right", b: 1, t: o.td });
  }
  /* Medidores horizontales: valor, su unidad y, si lo hay, un límite. */
  function medidores(filas, alto = O.m ? 21 : 24) { const x0 = O.m ? 94 : O.num + 46, w = L.w - x0 - (O.m ? 78 : 86), al = O.m ? 11 : 13; filas.forEach(([s, v, max, tx, lim, slim, c], k) => { const y = O.fin + al / 2 + 4 + k * alto; letra(s, x0 - 8, y, { al: "right" }); linea([[x0, y - al / 2 - 1], [x0, y + al / 2 + 1]], 1.5, "tinta", .8); g.fillStyle = col(c || "guinda"); g.fillRect(x0, y - al / 2, w * Math.min(1, v / max), al); if (lim) { const xl = x0 + w * lim / max; linea([[xl, y - al / 2 - 3], [xl, y + al / 2 + 3]], 2.5, "fondo"); linea([[xl, y - al / 2 - 3], [xl, y + al / 2 + 3]], 2, "tinta"); } letra(tx, (lim ? x0 + w : x0 + w * v / max) + 8, y, { b: 1 }); if (slim && k === filas.length - 1) filas.forEach((q, j) => letra(q[5], x0 + w * q[4] / q[2], O.fin + al + 15 + j * alto, { al: "center", c: "tenue", limpia: 1 })); }); }

  /* ── La figura de cada paso ── */
  const N4 = M.cuadrado(), ent = N4.map((q) => n2(q[1])), oculto = (vs, k) => vs.map((v, j) => (j < k ? v : R.nose));
  function plano(ua, ub, pa, pb, tope) { /* escala igual en los dos ejes */ const { m, num, util } = O, h = Math.min(L.h - (m ? 24 : 34) - (m ? 44 : 50), tope || 330), u = Math.min(h / ub, util / ua), w = ua * u, al = ub * u, y = (m ? 24 : 34) + Math.max(0, L.h - al - 84) * (m ? .5 : .2); return hoja({ x: num + (util - w) / 2, w, y, h: al, a: 0, b: ua, lo: 0, hi: ub, paso: pb }); }
  const E = {
    "recuerda-l3"() {
      const Q = plano(16, 16, 5, 5), ve = S().hecho; malla(Q, { px: 5, un: " V" }); titulo("V", Q, { c: "tenue" }); if (ve) { g.lineWidth = 1.5; g.strokeStyle = col("guinda", .65); g.beginPath(); g.arc(Q.X(0), Q.Y(0), 15 * Q.u, -Math.PI / 2, 0); g.stroke(); }
      rectangulo(Q, 12, 9, { sa: "b₁ = 12 V", sb: "a₁ = 9 V", yb: 8, sd: ve ? "15 V" : R.nose, td: ve ? 14 : 18, cd: "guinda", incierta: !ve });
    },
    pie() {
      const [A, Q] = pila([pt({ peso: 10.6, lo: -5.3, hi: 5.3 }), pf({ peso: 16.5, hi: 16.5 })], 4, 460), u = V.u, ve = S().hecho && V.x === 300, r = 5 * A.u, cx = O.num + r + 2; Object.assign(A, hoja({ ...A, x: O.num + 2 * r + (O.m ? 14 : 22), w: O.util - 2 * r - (O.m ? 14 : 22) })); malla(A, { izq: O.num, medio: 1 }); titulo(ancho(R.onda5) < A.w ? R.onda5 : R.onda5c, A); curva((t) => 5 * Math.sin(DPI * 3 * t / 10), A, "tinta");
      V.t = 10 / 12; circulos([[3, 5]], A, cx); V.t = 0; malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q);
      const de = (f, v, c, w = 3) => { linea([[Q.X(f), Q.Y(0)], [Q.X(f), Q.Y(v)]], w, c); K.punto(g, Q.X(f), Q.Y(v), 5, col(c)); }; const bw = grueso(Q, 100);
      if (ve) { /* el radio baja del círculo, se para en su frecuencia y se vuelve barra */ const e = K.lim(u * 1.4, 0, 1), x = K.lerp(cx, Q.X(300), e), y = K.lerp(A.Y(0), Q.Y(0), e), q = K.lim((u - .72) / .28, 0, 1); if (u < 1) { aro(x, y, r, "guinda", 1.5, .5 * (1 - e)); const z = 3 + q * (bw - 3); g.fillStyle = col("guinda"); g.fillRect(x - z / 2, y - r, z, r); } else espectro(Q, null, N4, 100); if (u < 1) barra(Q, 100, 15, 3 + q * (bw - 3)); else sobre(Q, N4, 100); }
      else de(100, 15, "guinda");
      if (!ve) { const x = Q.X(V.x); linea([[x, Q.Y(0)], [x, Q.Y(5)]], 3, "ambar"); letra("5 V", x + 14, Q.Y(2), { b: 1, c: "ambart" }); letra("15 V", Q.X(100) + 12, Q.Y(14), { b: 1, c: "guinda" }); asaX(Q, x, Q.Y(5)); }
    },
    dibuja() {
      const [Q] = pila([pf({ peso: 1, lo: -11, hi: 16 })], 8, 380), ve = S().hecho && V.x === 400 && V.y === 6, bw = grueso(Q, 100), x = Q.X(V.x), y = Q.Y(V.y), q = perilla(); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); barra(Q, 200, 10, bw); letra("10 V", Q.X(200), Q.Y(10) - 12, { al: "center", b: 1 });
      if (ve) { barra(Q, 400, 6, bw); return letra("6 V", x, y - 12, { al: "center", b: 1 }); } g.fillStyle = col("ambar", .55); g.fillRect(x - bw / 2, Math.min(y, Q.Y(0)), bw, Math.abs(y - Q.Y(0))); pistas(x, y, "xy");
      const el = K.asa("xy", x, y, { etiqueta: G.asas.dibuja, min: q.min, max: q.max, valor: V.x, paso: q.paso, texto: llena(G.asas.dibujaV, datos()), llama: !S().hecho && V.x === q.ini && V.y === q.y.ini, inicia: () => { V.ax = V.x; V.ay = V.y; }, mover: (dx, dy) => mueve(V.ax + dx / Q.ux, V.ay - dy / Q.u), poner: (v) => mueve(v) });
      if (!el._xy) { el._xy = 1; el.addEventListener("keydown", (e) => { const s = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!s) return; e.preventDefault(); e.stopImmediatePropagation(); mueve(V.x, V.y + s); }, true); }
    },
    rc() { const [Q, A] = pila([pf({ hi: 21, peso: 21, bajo: 3 }), pt({ peso: 22 })], 0, 440), fc = V.x, sal = M.filtra(N4, fc); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, N4, sal, 100); renglones(Q, 100, [[R.entra, ent], [R.factor, N4.map(([k]) => x2(M.factor(100 * k, fc)))], [R.sale, sal.map((q) => n2(q[1])), { b: 1, c: "tinta" }]]); onda(A, fc); corte(Q, fc, "", "ambar"); asaX(Q, Q.X(fc), Q.Y(18.4)); },
    divisor() {
      const { m, num, util } = O, hc = m ? 78 : 118, y0 = m ? 14 : 34, ve = S().hecho, X = M.X(V.x, 400), hh = Math.min(L.h - y0 - hc - (m ? 118 : 140), 270), u = hh / 2.1, Q = hoja({ x: num, w: 1.5 * u, a: 0, b: 1.5, y: y0 + hc + (m ? 26 : 34), h: hh, lo: 0, hi: 2.1, paso: .5 }); circuito(num, y0, Math.min(util, 360), hc);
      malla(Q, { px: .5, un: "" }); letra(R.xk, Q.x, Q.y - 12, { c: "guinda" }); letra(R.rk, Q.x + Q.w + 22, Q.y + Q.h + 14, {}); rectangulo(Q, 1, X, { ca: "tinta" }); letra(R.ladoSale, Q.X(0) + 9, Q.Y(X * .72), { b: 1, c: "guinda" }); letra(R.total, Q.X(.5) + 10, Q.Y(X / 2) + 8, { b: 1 }); const x = Q.x + Q.w + (m ? 18 : 34), dy = m ? 24 : 28; [[`X = ${n2(X)} kΩ`, { b: 1, c: "guinda" }], ["R = 1 kΩ", { b: 1 }], ...(ve ? [[`${R.diagonal} = ${n2(Math.hypot(1, X))} kΩ`, {}], [`${R.factor} = ${n2(M.factor(V.x, 400))}`, { b: 1 }]] : [])].forEach(([s, o], k) => letra(s, x, Q.y + 12 + k * dy, o));
      const F = hoja({ x: num, w: util, a: 200, b: 800, y: Q.y + Q.h + (m ? 48 : 58), h: 1, lo: 0, hi: 1 }), y = F.y; linea([[F.x, y], [F.x + F.w, y]], 1.5, "tinta", .8); for (let f = 200; f <= 800; f += 100) { linea([[F.X(f), y - 5], [F.X(f), y + 5]], 1.25, "tinta", .8); const an = ancho(n(f)); letra(f === 800 ? "800 Hz" : n(f), F.X(f) - an / 2, y + 24, { c: "tenue" }); } asaX(F, F.X(V.x), y);
    },
    factor() {
      const k = toques(), X = k ? 4 / 3 : 1, Q = plano(1.6, 1.6, .5, .5, O.m ? 205 : 300); Q.y -= O.m ? 14 : 0; const T = hoja({ ...Q }); malla(T, { px: .5, un: " kΩ" }); letra(R.xk, T.x, T.y - 12, { c: "guinda" }); if (k) { linea([[T.X(0), T.Y(1)], [T.X(1), T.Y(1)]], 1.5, "tenue", 1, [4, 4]); letra("400 Hz", T.X(1) + 9, T.Y(1), { c: "tenue" }); letra("300 Hz", T.X(1) + 9, T.Y(X), { b: 1 }); }
      rectangulo(T, 1, X, { ca: "tinta", sa: "R = 1 kΩ", sb: k ? "1.33 kΩ" : "1 kΩ", yb: -6 }); if (k > 1) letra("1.67 kΩ", T.X(.5) + 10, T.Y(X / 2) + 12, { b: 1 }); O.fin = T.y + T.h + (O.m ? 24 : 34); if (k > 4) medidores([[R.entra, 5, 5, "5 V", 0, "", "tenue"], [R.sale, k > 5 ? 4 : 0, 5, k > 5 ? "4 V" : "0.8 × 5 V"]]);
    },
    completa() { const h = S().hecho ? 2 : kHueco(), [Q] = pila([pf({ peso: 1, bajo: 3 })], 4, 330), sal = M.filtra(N4, 75); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, N4, h > 1 ? sal.slice(0, 1) : null, 100); corte(Q, 75); letra("fc = 75 Hz", Q.X(150), Q.y + 8, { b: 1 }); renglones(Q, 100, [[R.entra, ent], [R.factor, oculto([x2(.6)], Math.min(h, 1))], [R.sale, oculto(["9"], h > 1 ? 1 : 0), { b: 1, c: "tinta" }]]); },
    propio() { const ve = S().hecho, k = ve ? 4 : 1, sal = M.filtra(N4, 75), [Q, A] = pila([pf({ bajo: 3 }), pt({ peso: 20 })], 0, 430); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, N4, sal.slice(0, k), 100); corte(Q, 75); letra("fc = 75 Hz", Q.X(150), Q.y + 8, { b: 1 }); renglones(Q, 100, [[R.entra, ent], [R.factor, oculto(N4.map(([j]) => x2(M.factor(100 * j, 75))), k).slice(0, ve ? 4 : 2)], [R.sale, oculto(sal.map((q) => n2(q[1])), k).slice(0, ve ? 4 : 2), { b: 1, c: "tinta" }]]); onda(A, ve ? 75 : 0); },
    fase() { const sal = M.filtra(N4, 75), [Q, A] = pila([pf({ bajo: 1 }), pt({ peso: 26 })], 0, 440); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, N4, sal, 100); renglones(Q, 100, [[R.sale, sal.map((q) => n2(q[1])), { b: 1, c: "tinta" }]]); onda(A, 75, V.fase); const h = V.fase ? M.atraso(100, 75) : 0, t = 2.5 + 10 * h / DPI, w = DPI / 10; curva((x) => 9 * Math.sin(w * x - h), A, "guinda", { w: 1.75 }); linea([[A.X(t), A.Y(9)], [A.X(t), A.Y(0)]], 1.5, "guinda", 1, [3, 3]); K.punto(g, A.X(t), A.Y(9), 4.5, col("guinda")); letra(`100 Hz: ${n2(t)} ms`, A.X(5.15), A.Y(13.2), { b: 1, c: "guinda" }); },
    thd() { const k = toques(); doble(cuadro2(M.V, 10), N4, k); if (k > 2) medidores([[R.fundamental, 15, 15, "15 V", 0, "", "tinta"], [R.demas, M.resto(N4), 15, k > 3 ? "6.21 V · 41.4 %" : "6.21 V"]]); else if (k) medidores([[R.fundamental, 15, 15, "15 V", 0, "", "tinta"]]); },
    "thd-b"() { const h = S().hecho ? 2 : kHueco(), v = M.VP; doble([[0, 0], [10 / 12, v], [50 / 12, 0], [70 / 12, -v], [110 / 12, 0]], M.pausas(), 1); medidores([[R.fundamental, 15, 15, "15 V", 0, "", "tinta"], ...(h ? [[R.demas, M.resto(M.pausas()), 15, h > 1 ? "3.69 V · 24.6 %" : "3.69 V"]] : [])]); },
    ventana() { const fc = V.x, sal = M.filtra(N4, fc), [Q, A] = pila([pf({ hi: 21, peso: 21, bajo: 1 }), pt({ peso: 20 })], O.m ? 70 : 82, 372); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, N4, sal, 100); renglones(Q, 100, [[R.sale, sal.map((q) => n2(q[1])), { b: 1, c: "tinta" }]]); onda(A, fc); barra(Q, 100, sal[0][1], grueso(Q, 100) - 1.5, { c: "tinta" }); corte(Q, fc, "", "ambar"); asaX(Q, Q.X(fc), Q.Y(18.4)); const d = 100 * M.thdFiltrado(fc / 100); medidores([[R.fundamental, sal[0][1], 15, n2(sal[0][1]) + " V", 10, "mínimo 10 V", "tinta"], [R.distorsion, d, 50, n(d, 1) + " %", 20, "máximo 20 %"]], O.m ? 33 : 39); },
    "c-b3"() { const d = D(), t = datos(), Q = unaOnda(d); escalera(cuadro2(d.V, d.T), Q, "tinta"); rotula(Q, d, t.V + " V", "−" + t.V + " V", 0); if (S().hecho) curva((x) => d.A / 3 * Math.sin(DPI * 3 * x / d.T), Q, "guinda"); },
    "c-suma"() {
      const d = D(), t = datos(), ve = S().hecho, Q = unaOnda(d, 0, O.m ? 66 : 78); if (ve) escalera(cuadro2(d.V, d.T), Q, "tenue", punteada); const est = [{ w: 2.75 }, { w: 2.25, gu: [9, 4] }, { w: 2.25, gu: [2, 4] }], cs = M.cuadrado(d.A, 3); linea([[Q.X(d.T / 4), Q.y], [Q.X(d.T / 4), Q.y + Q.h]], 1.75, "tinta", 1, [3, 3]); cs.forEach(([k, a], j) => curva((x) => a * Math.sin(DPI * k * x / d.T), Q, "guinda", { ...est[j], op: ve ? .55 : 1 }));
      if (ve) { curva((x) => M.suma(cs, x, d.T), Q, "tinta", { w: 3 }); const v = d.A - d.A / 3 + d.A / 5; K.punto(g, Q.X(d.T / 4), Q.Y(v), 6, col("tinta")); letra(n2(v) + " V", Q.X(d.T / 4) + 12, Q.Y(v) - 16, { b: 1 }); }
      cs.forEach(([k, a], j) => { const y = O.fin + 8 + j * (O.m ? 19 : 22); linea([[Q.x, y], [Q.x + 34, y]], est[j].w, "guinda", 1, est[j].gu); letra(`${n(a)} V · ${n(k * d.f)} Hz`, Q.x + 44, y); });
    },
    "c-nivel"() {
      const d = D(), t = datos(), ve = S().hecho; let Q; if (ve) { const e = rango(d, d.nivel), [A, F] = pila([{ peso: 1.1, a: 0, b: d.T, ...e }, pf({ peso: 1, hi: d.A * 1.25, b: 8 * d.f, paso: d.A > 8 ? 5 : 2 })], 0, 400), cs = [[0, d.nivel], ...M.cuadrado(d.A)]; Q = A; malla(F, { px: d.f, ...ejeHz }); titulo(R.espectro, F); espectro(F, null, cs, d.f); sobre(F, cs.slice(1), d.f); letra(n(d.nivel), F.X(0) + 4, F.Y(d.nivel) - 11, { b: 1 }); malla(Q, { medio: 1 }); titulo(R.senal, Q); } else Q = unaOnda(d, d.nivel);
      escalera(cuadro2(d.V, d.T, d.nivel), Q, "tinta"); if (ve) { linea([[Q.x, Q.Y(d.nivel)], [Q.x + Q.w, Q.Y(d.nivel)]], 2, "guinda", 1, [6, 4]); letra(`a₀ = ${n(d.nivel)} V`, Q.x + Q.w - 4, Q.Y(d.nivel) - 12, { al: "right", b: 1, c: "guinda" }); } else rotula(Q, d, t.alto + " V", t.bajo + " V", d.nivel);
    },
    "c-filtro"() { const d = D(), t = datos(), ve = S().hecho, cs = M.cuadrado(d.A), sal = M.filtra(cs, d.fc, d.f), [Q] = pila([pf({ peso: 1, bajo: ve ? 3 : 1, hi: d.A * 1.2, b: 8 * d.f, paso: d.A > 8 ? 5 : 1 })], 4, 320); malla(Q, { px: d.f, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, cs, ve ? sal : null, d.f); corte(Q, d.fc, `fc = ${t.fc} Hz`); renglones(Q, d.f, [[R.entra, cs.map((q) => n2(q[1]))], ...(ve ? [[R.factor, cs.map(([k]) => x2(M.factor(k * d.f, d.fc)))], [R.sale, sal.map((q) => n2(q[1])), { b: 1, c: "tinta" }]] : [])]); },
    "c-decide"() { const d = D(), cs = M.cuadrado(d.A), o = pf({ peso: 1, hi: d.A * 1.08, b: 8 * d.f, paso: d.A > 8 ? 5 : 2 }), ps = pila([o, o], 0, 400); [[d.P, R.p, R.pc], [d.Q, R.q, R.qc]].forEach(([fc, s, sc], k) => { const Q = ps[k], sal = M.filtra(cs, fc, d.f); malla(Q, { px: d.f, ...ejeHz }); titulo(ancho(s) < O.util ? s : sc, Q); espectro(Q, null, sal, d.f); sobre(Q, sal, d.f); if (S().hecho) { linea([[Q.x, Q.Y(d.min)], [Q.x + Q.w, Q.Y(d.min)]], 1.75, "tinta", 1, [6, 4]); letra(`mínimo ${n(d.min)} V`, Q.x + Q.w - 2, Q.Y(d.min) + 12, { al: "right" }); } }); },
    fin() {
      const { m, num, util } = O, u = Math.min(util * .5 / 50.4, (L.h - (m ? 100 : 130)) / 59), y = (m ? 26 : 36) + Math.max(0, L.h - 59 * u - 110) * .25, xg = num + 50.4 * u, A = hoja({ x: xg, w: num + util - xg, y, h: 38 * u, lo: -19, hi: 19, a: 0, b: 10 }), Q = hoja({ x: num, w: util, y: y + 38 * u + (m ? 48 : 60), h: 20 * u, lo: 0, hi: 20, a: 0, b: 800 }), fn = (t) => M.suma(N4, t);
      malla(A, { izq: num, medio: 1 }); titulo(ancho(R.serie) < A.w ? R.serie : R.senal, A); escalera(cuadro2(M.V, 10), A, "tenue", punteada); if (V.giro === null) curva(fn, A, "tinta"); else { curva(fn, A, "tinta", { op: .25 }); if (V.giro > 0) curva(fn, A, "tinta", { b: V.giro * 10, w: 3 }); } circulos(N4, A, num + 25.2 * u); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, null, N4, 100); sobre(Q, N4, 100);
    }
  };
  /* Entrada punteada y salida con su atraso real, sumada con 200 armónicos. fc = 0: solo la entrada. */
  function onda(A, fc, fase = true) { malla(A, { medio: 1 }); if (fc) leyenda(A); else titulo(R.senal, A); escalera(cuadro2(M.V, 10), A, fc ? "tenue" : "tinta", fc ? punteada : {}); if (!fc) return; const f = M.salida(ondaT, fc, 100, fase); curva(f, A, "tinta", { w: 2.75, k: 400 }); }
  function doble(tr, cs, k) { const [A, Q] = pila([pt({ peso: 26 }), pf({ peso: 21 })], O.m ? 48 : 58, 400); malla(A, { medio: 1 }); titulo(R.senal, A); escalera(tr, A, "tinta"); malla(Q, { px: 100, ...ejeHz }); titulo(R.espectro, Q); espectro(Q, null, cs, 100); if (k) barra(Q, 100, 15, grueso(Q, 100), { c: "tinta" }); sobre(Q, cs, 100, { }); if (k) { const x0 = Q.X(cs[1][1] ? 250 : 450), x1 = Q.X(750), y = Q.Y(9); linea([[x0, y + 6], [x0, y], [x1, y], [x1, y + 6]], 1.5, "guinda"); letra(R.demas, (x0 + x1) / 2, y - 11, { al: "center", c: "guinda" }); } }
  const rango = (d, z = 0) => { const paso = d.A > 8 ? 5 : 2, r = (v) => Math.ceil(v / paso + .15) * paso; return { paso, hi: r(Math.max(d.A, z + d.V)), lo: -r(Math.max(z ? d.V - z : d.A, .5)) }; };
  function unaOnda(d, z = 0, pie = 0) { const [Q] = pila([{ peso: 1, a: 0, b: d.T, ...rango(d, z) }], pie + 6, 320); malla(Q, { medio: 1 }); titulo(R.senal, Q); return Q; }
  function rotula(Q, d, a, b, z) { letra(a, Q.X(d.T * .25), Q.Y(z + d.V) - 13, { al: "center", b: 1 }); letra(b, Q.X(d.T * .75), Q.Y(z - d.V) + (z - d.V > 0 ? -13 : 14), { al: "center", b: 1 }); }
  /* R en serie y capacitor a tierra; la salida se toma en el capacitor. */
  function circuito(x, y, w, h) {
    const xi = x + 6, xr = x + w * .24, xf = x + w * .5, xc = x + w * .64, xo = x + w - 66, yb = y + h - 6, z = (xf - xr) / 6, ym = (y + yb) / 2, c = "tinta", l = (q) => linea(q, 2, c); l([[xi, y], [xr, y], ...Array.from({ length: 6 }, (_, k) => [xr + z * (k + .5), y + (k % 2 ? 7 : -7)]), [xf, y], [xo, y]]); l([[xi, yb], [xo, yb]]); l([[xc, y], [xc, ym - 4]]); l([[xc, ym + 4], [xc, yb]]); l([[xc - 14, ym - 4], [xc + 14, ym - 4]]); l([[xc - 14, ym + 4], [xc + 14, ym + 4]]); K.punto(g, xc, y, 3.5, col(c)); K.punto(g, xc, yb, 3.5, col(c));
    for (const q of [xi, xo]) for (const v of [y, yb]) { K.punto(g, q, v, 4.5, col(c)); K.punto(g, q, v, 2.5, col("fondo")); } letra("R", (xr + xf) / 2, y + 20, { al: "center", b: 1 }); letra("C", xc - 22, ym, { al: "right", b: 1, c: "guinda" }); letra(R.entrada, xi + 2, ym, {}); letra(R.salida, xo + 2, ym, { al: "center" });
  }

  /* El panel de lo que se mueve también se arrastra; un gesto vertical sigue moviendo la página. */
  const banda = document.createElement("div"); banda.id = "banda"; { let x0 = null; banda.addEventListener("pointerdown", (e) => { x0 = e.clientX; V.ax = V.x; banda.setPointerCapture(e.pointerId); }); banda.addEventListener("pointermove", (e) => { if (x0 !== null) banda.llevar(e.clientX - x0); }); const fin = () => { x0 = null; }; banda.addEventListener("pointerup", fin); banda.addEventListener("pointercancel", fin); } $("encima").prepend(banda);
  function dibujar() { if (!L.w || !K.color.fondo) return; cajas = []; g.clearRect(0, 0, L.w, L.h); banda.style.cssText = "display:none"; const m = L.w < 520, num = m ? 44 : 50; O = { m, num, util: L.w - num - (m ? 34 : 38), fin: 0 }; K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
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
    const ejes = `<path d="M8 8V74H62" stroke="var(--tenue)"/>`, tr = (d, c = "tinta", mas = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="1.75" ${mas}/>`, b = (x, h, c = "guinda", w = 6) => `<path d="M${x} 74V${74 - h}" stroke="var(--${c})" stroke-width="${w}"/>`, guion = 'stroke-dasharray="4 3"', cur = (f, c, mas) => { let d = ""; for (let j = 0; j <= 60; j++) d += `${j ? "L" : "M"}${(4 + 58 * j / 60).toFixed(1)} ${(44 - f(j / 60)).toFixed(1)}`; return tr(d, c, mas); };
    const m = {
      espectro: () => ejes + b(18, 58) + b(32, 20) + b(46, 12) + b(58, 8), nivel: () => ejes + b(11, 26, "tinta") + b(24, 50) + b(38, 17) + b(52, 10), rect: () => tr("M14 72H46", "tinta", 'style="stroke-width:5"') + tr("M14 72V29", "guinda", 'style="stroke-width:5"') + tr("M14 72L46 29") + tr("M46 72V29H14", "tenue", 'stroke-dasharray="3 3"'),
      corte: () => { let d = ""; for (let x = 0; x <= 54; x += 2) d += `${x ? "L" : "M"}${8 + x} ${(74 - 56 / Math.sqrt(1 + (x / 22) ** 2)).toFixed(1)}`; return ejes + tr(d, "guinda") + tr("M30 74V34.4H8", "tinta", guion); }, atraso: () => cur((u) => 26 * Math.sin(DPI * u), "tenue", guion) + cur((u) => 17 * Math.sin(DPI * u - .93), "tinta"),
      thd: () => ejes + b(18, 58, "tinta") + b(32, 20) + b(46, 12) + b(58, 8) + tr("M27 46V42H62V46", "guinda"), decide: () => ejes + b(18, 40) + b(32, 9) + b(46, 4) + b(58, 2) + tr("M8 40H62", "tinta", guion)
    }[k]();
    return `<svg viewBox="0 0 66 88" fill="none" aria-hidden="true">${m}</svg>`;
  }
  base.iniciar(); entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); for (const f of ["14px Aula", "700 14px Aula", "14px AulaMat"]) document.fonts?.load(f).then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, get cola() { return cola.length; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
