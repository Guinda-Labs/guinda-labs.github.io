/* La lección: filtros de segundo orden (dos etapas iguales en cascada y Sallen-Key).
   Referencia anterior = tenue punteada; curva actual = azul gruesa; metas = guinda.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l10", { llena, esc, par } = Lecciones, F0 = M.f0(10, .1);
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { f: 260, rb: 0, rb2: 5.6, corrida: 0 }, V = { ...INI, agarre: 0 };
  /* Alto que ocupa el esquema bajo la gráfica: [teléfono, escritorio]. */
  const RC = [108, 174], DOS = [94, 152], SK = [136, 206], SKC = [120, 198];
  const BAJO = { limite: RC, dos: DOS, mitad: DOS, sinraiz: DOS, completa: DOS, ejercicio: DOS, empuje: SK, factorq: SK, ganancia_sk: SK, frecuencia_sk: SK, decide: SKC };

  /* ── Pasos ── */
  function entrar() {
    Object.assign(V, INI);
    if (p().id === "empuje" && hecho("empuje")) V.rb = 5.6;
    if (p().id === "factorq" && hecho("factorq")) V.rb2 = 15;
    document.body.dataset.paso = p().id; sucio = true; if (O.u) medir();
  }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { dos: () => lo > 100 || hi < 500, empuje: () => hi < 5.6, factorq: () => hi <= 12 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, salio = (k) => `${cent(k === 2 ? SIM.corridas[2].ruido : SIM.corridas[k].amplitud)} V`;
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="Predicción de la corrida ${k + 1}, en ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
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
    const T = G.capacitores, s = S(), h = s.hecho ? 3 : s.h || 0;
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.c, T.f0, T.senal, T.ruidoP, T.ruidoV].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${M.capacitores.map((c, k) => {
      const f = M.f0(M.sk.R, c), pr = M.parteSK(500, f, M.Q);
      return `<tr>${td(`${c} µF`)}${td(`${n(f, 0)} Hz`)}${td(cent(M.parteSK(100, f, M.Q)))}${td(pr < .08 ? n(pr, 3) : cent(pr))}${td(k !== 1 || h >= 1 ? `${cent(M.ruido(c))} V` : T.falta)}</tr>`;
    }).join("")}</tbody></table>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (["completa", "ganancia_sk"].includes(q.id) && s.k > 0) || (s.hecho && ["recuerda", "decide"].includes(q.id));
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
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/segundo-orden.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; f_0, R_a, R_b, v_sal y parte_1 llevan subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R_|f_|parte_)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|de R|de C)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF0ab1)]) ([÷·+−]) (?=[\d(√RvfQK])/g, "\u00a0$1\u00a0").replace(/√\([^()]*(?:\([^()]*\)[^()]*)*\)(?:²\))?/g, (x) => x.replace(/ /g, "\u00a0")).replace(/R · C/g, "R\u00a0·\u00a0C").replace(/K · Q/g, "K\u00a0·\u00a0Q").replace(/(f|f_0|R_b) ÷ (f|f_0|R_a)(?![\w])/g, "$1\u00a0÷\u00a0$2").replace(/(parte|[vfR])_(sal|entr|m|0|a|b|1)(?![a-z0-9])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, F = G.figura, s = S(), ok = s.hecho, h = s.h || 0, c = caso(), d = (...x) => x.filter(Boolean).join(" ");
    const q2 = M.factorQ(M.ganancia(10, V.rb2));
    const t = {
      limite: () => d(F.limite, ok && F.limiteSale),
      dos: () => llena(F.dos, { f: n(V.f, 0) }),
      mitad: () => (ok ? F.mitadSale : F.mitad),
      sinraiz: () => F.sinraiz,
      completa: () => d(F.completa, ok && F.completaSale),
      ejercicio: () => (ok ? llena(F.ejercicioSale, { f: c.f, s: cent(c.A * M.dosEtapas(c.f, c.f0)) }) : F.vaciaV),
      empuje: () => llena(F.empuje, { r: dec(V.rb) }),
      factorq: () => llena(F.factorq, { r: dec(V.rb2), q: cent(q2) }),
      ganancia_sk: () => d(F.ganancia, ok && F.gananciaSale),
      frecuencia_sk: () => (ok ? F.frecSale : F.vaciaP),
      decide: () => d(F.metas, ok && F.tres),
      recuerda: () => (ok || h ? F.skResalta : F.oculta),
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
  let O = {}, cajas = [], sucio = true;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 42 : 54, u = L.w - x - (m ? 14 : 20), y = m ? 40 : 60, b = BAJO[p().id], alto = b ? b[m ? 0 : 1] : m ? 58 : 110, y0 = L.h - alto;
    O = { m, x, u, y, y0, yc: y0 + (m ? 46 : 74), fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${b ? L.h - 32 : y0 + 44}px);width:${u}px`; sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 13 : 15);
  /* Texto con subíndice: "f_0 = 159 Hz", "R_b = 5.6 kΩ", "v_sal". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /(parte|[vfR])_(sal|entr|m|0|a|b|1)(?![a-z0-9])/g; let ult = 0, q, a = 0;
    while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; }
    if (ult < s.length) tr.push([s.slice(ult), 0]);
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
    const alto = (Y(0) - Y(o.cy)), salto = alto < 9 ? 5 : alto < 19 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 27 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) { hilo(x0, Y(k * o.cy), x1, Y(k * o.cy)); if (k % salto === 0 && !o.mudoY) letra(n(k * o.cy, 2), x0 - 8, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 }); }
    for (let k = 0; k <= ultX; k++) { hilo(X(k * o.cx), y0, X(k * o.cx), y1); if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 16)), y1 + 14, { al: "right", c: "tenue" }); else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 44 : 50) + (o.ux === R.Hz ? 14 : 0)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue" }); } }
    raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta"); raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, o.uyIzq ? x0 - (O.m ? 34 : 44) : x0 - 8, y0 - 18, { al: o.uyIzq ? "left" : "right", c: "tenue" }); return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x + 8; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 18, y]], w, col, d); const k = letra(s, x + 24, y, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 12 : 20); } }
  const ENT = [R.entra, "guinda", 2], SAL = [R.sale, "azul", 4.5], UNA = [R.una, "tenue", 2, [6, 5]], DOS_L = [R.dos, "azul", 4.5], DOS_REF = [R.dos, "tenue", 2, [6, 5]], SK_L = [R.sk, "azul", 4.5];
  function traza(q, f, w, col, d, xMax = q.x1) { const pts = []; for (let x = q.x0; x <= xMax + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }

  /* ── Circuitos ── */
  function zig(p0, p1, c, z = O.m ? 4.5 : 6.5) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 7 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 12 : 18))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.25, c); }
  function tierra(x, y) { raya([[x, y], [x, y + 6]], 2, "tinta"); [9, 5.5, 2].forEach((w, k) => raya([[x - w, y + 6 + k * 3.5], [x + w, y + 6 + k * 3.5]], 1.8, "tinta")); }
  function condensador(x, y, y1, col = "tinta") { const w = O.m ? 9 : 13, s = O.m ? 2.5 : 3.5, c = (y + y1) / 2; raya([[x, y], [x, c - s]], 2, col); raya([[x, c + s], [x, y1]], 2, col); for (const k of [-s, s]) raya([[x - w, c + k], [x + w, c + k]], 2.75, col); return c; }
  function capH(x, y, col = "tinta") { const w = O.m ? 8.5 : 12, s = O.m ? 2.5 : 3.5; for (const k of [-s, s]) raya([[x + k, y - w], [x + k, y + w]], 2.75, col); return s; }
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .55, O.m ? 8 : 11), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }
  function rc(o = {}) {
    const m = O.m, W = Math.min(O.u, 380), x0 = O.x + (O.u - W) / 2 + (m ? 26 : 34), x1 = x0 + W - (m ? 66 : 92), xc = x0 + (x1 - x0) * .62, y = o.y || O.yc, yt = y + (m ? 30 : 48), t = { t: tl() };
    zig([x0, y], [xc, y], "tinta"); raya([[xc, y], [x1, y]], 2.25, "tinta"); const c = condensador(xc, y, yt);
    letra(llena(R.R, { r: 10 }), (x0 + xc) / 2, y - (m ? 14 : 20), { ...t, al: "center" }); letra(llena(R.C, { c: o.c || .1 }), xc - (m ? 14 : 20), c, { ...t, al: "right" });
    tierra(xc, yt); nodo(xc, y); borne(x0, y); borne(x1, y); letra("v_entr", x0 - 8, y, { ...t, b: 1, al: "right" }); letra("v_sal", x1 + 8, y, { ...t, b: 1 });
  }
  function bloques(nombres, y) {
    const m = O.m, w = m ? 78 : 112, h = m ? 30 : 42, sep = m ? 22 : 40, total = nombres.length * w + (nombres.length - 1) * sep, t = { t: tl() }; let x = O.x + (O.u - total) / 2;
    raya([[x - 20, y], [x, y]], 2.25, "tinta"); borne(x - 20, y); letra("v_entr", x - 28, y, { ...t, b: 1, al: "right" });
    for (const [k, s] of nombres.entries()) { raya([[x, y - h / 2], [x + w, y - h / 2], [x + w, y + h / 2], [x, y + h / 2], [x, y - h / 2]], 2, "tinta"); letra(s, x + w / 2, y - (O.m ? 6 : 8), { ...t, al: "center" }); letra(`f_0 = ${n(p().id === "ejercicio" ? caso().f0 : F0, 0)} Hz`, x + w / 2, y + (O.m ? 8 : 12), { t: O.m ? 11 : 13, al: "center" }); x += w; const fin = k === nombres.length - 1 ? 20 : sep; raya([[x, y], [x + fin, y]], 2.25, "tinta"); x += fin; }
    borne(x, y); letra("v_sal", x + 8, y, { ...t, b: 1 });
  }
  /* Filtro Sallen-Key de un solo amplificador (+ arriba, − abajo, C1 arqueado a v_sal, divisor R_a/R_b abajo). Devuelve tramo de R_b. */
  function sallenKey(o = {}) {
    const m = O.m, comp = !!o.compacto, W = Math.min(O.u, 420), xi = O.x + (O.u - W) / 2 + (m ? 28 : 36), xo = xi + W - (m ? 68 : 88), S = xo - xi;
    const xm = xi + S * .23, xp = xi + S * .46, xa = xi + S * .57, xb = xa + (m ? 28 : 42), xv = xa + (m ? 36 : 44), xr = xa - (m ? 10 : 14);
    const ya = o.y ?? (O.y0 + (m ? (comp ? 28 : 34) : 44)), ys = ya + (m ? (comp ? 20 : 24) : 36), ym = ys + (m ? (comp ? 15 : 18) : 26), yc = (ys + ym) / 2, th = m ? (comp ? 14 : 16) : 24;
    const yb = ym + (m ? (comp ? 18 : 22) : 34), yg = yb + (m ? 4 : 8), xc1 = xa + (m ? 12 : 18), col1 = o.resaltaC1 ? "guinda" : "tinta", t = { t: m ? 12 : 14 };
    zig([xi, ys], [xm, ys], "tinta"); zig([xm, ys], [xp, ys], "tinta"); raya([[xp, ys], [xa, ys]], 2, "tinta");
    const s1 = capH(xc1, ya, col1); raya([[xm, ys], [xm, ya], [xc1 - s1, ya]], o.resaltaC1 ? 3 : 2, col1); raya([[xc1 + s1, ya], [xo, ya], [xo, yc]], o.resaltaC1 ? 3 : 2, col1);
    if (o.flecha) flecha([xc1 - s1 - (m ? 8 : 12), ya], [xm + (m ? 10 : 14), ya], 2.5, "azul");
    const c2 = condensador(xp, ys, yg); tierra(xp, yg);
    raya([[xb, yc], [xo + (m ? 10 : 14), yc]], 2, "tinta");
    raya([[xo, yc], [xo, yb]], 2, "tinta"); zig([xv, yb], [xo, yb], "tinta"); zig([xr, yb], [xv, yb], "tinta"); tierra(xr, yb);
    raya([[xv, yb], [xv, yb - (m ? 8 : 11)], [xa - (m ? 6 : 8), yb - (m ? 8 : 11)], [xa - (m ? 6 : 8), ym], [xa, ym]], 2, "tinta");
    g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2; g.strokeStyle = K.tono("tinta"); g.stroke();
    fuente(m ? 12 : 16, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+", xa + (m ? 7 : 11), ys); g.fillText("−", xa + (m ? 7 : 11), ym);
    nodo(xm, ys, col1); nodo(xp, ys); nodo(xo, yc); nodo(xv, yb); borne(xi, ys); borne(xo + (m ? 10 : 14), yc);
    letra("v_entr", xi - 7, ys, { ...t, b: 1, al: "right" }); letra("v_sal", xo + (m ? 17 : 22), yc, { ...t, b: 1 });
    letra(o.r || llena(R.R, { r: 10 }), (xi + xm) / 2, ys + (m ? 15 : 20), { ...t, al: "center" });
    letra("R", (xm + xp) / 2, (ya + ys) / 2, { ...t, al: "center" });
    letra(o.c || llena(R.C, { c: .1 }), (xb + xo) / 2 + (m ? 4 : 6), ya + (m ? (comp ? 11 : 13) : 17), { ...t, al: "center", c: col1, b: !!o.resaltaC1 });
    letra("C", xp - (m ? 13 : 17), c2, { ...t, al: "right" });
    letra(o.ra || (m ? "R_a" : llena(R.Ra, { r: 10 })), xv - (m ? 6 : 8), yb + (m ? 14 : 30), { ...t, al: "right" });
    if (!o.sinRb) letra(o.rb || llena(R.Rb, { r: 5.6 }), xv + (m ? 6 : 8), yb + (m ? 14 : 30), { ...t, al: "left" });
    return { a: xv, b: xo, y: yb };
  }

  /* ── Contra la frecuencia ── */
  function frecuencia(ym, cy, uy, xm = 600, cx = 100, conLey = 0) {
    const dy = conLey ? (O.m ? 22 : 12) : 0;
    return plano({ x0: O.x, x1: O.fin, y0: O.y + dy, y1: O.y0, rx: [0, xm], ry: [0, ym], cx, cy, ux: R.Hz, uy, uyIzq: 1 });
  }
  const enF = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  const curva = (q, fn, w, c, d, xMax) => { const f = enF(q); traza(q, (x) => fn(f(x)), w, c, d, xMax); };
  function metas(q, conTexto = 1, topeRuido = .2) {
    const m = O.m, z = (x, a, b) => { raya([[x, q.Y(a)], [x, q.Y(b)]], m ? 7 : 9, "guinda"); raya([[x - (m ? 8 : 11), q.Y(a)], [x + (m ? 8 : 11), q.Y(a)]], 2.25, "guinda"); };
    z(q.X(100), .8, 1); z(q.X(500), topeRuido, 0);
    if (conTexto) {
      letra(R.senal, q.X(100) + (m ? 8 : 10), q.Y(.91), { t: tl(), b: 1, c: "guinda" });
      letra(topeRuido < .195 ? R.ruidoSk : R.ruido, q.X(500) - (m ? 8 : 10), q.Y(.11), { t: tl(), b: 1, c: "guinda", al: "right" });
    }
  }

  /* ── Asas: lo ámbar se arrastra ── */
  const punta = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), l = O.m ? 14 : 18, q = (u, w) => [x + c * u - s * w, y + s * u + c * w]; raya([q(21, 0), q(21 + l, 0)], 2.5, "ambar", [1, 6]); raya([q(15 + l, -6), q(22 + l, 0), q(15 + l, 6)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); if (s.err === "mover") s.err = null; describir(); sucio = true; }, suelta = () => { if (hueco().opciones && !S().hecho) actualiza(); else pintar(); };
  const asa = (k, x, y, o) => K.asa(k, x, y, { llama: !S().movio, suelta, ...o });

  /* Lo que dio ngspice. */
  function grafica(k) {
    const c = SIM.corridas[k], q = plano({ x0: O.x, x1: O.fin, y0: O.y + (O.m ? 16 : 6), y1: L.h - (O.m ? 26 : 66), rx: [0, 20], ry: [[-5, 5], [-3, 3], [-4, 4]][k], cx: 2, cy: 1, ux: R.ms, uy: "V" });
    leyenda(O.m ? 14 : 22, [ENT, SAL]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip();
    raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[1])]), 1.75, "guinda"); raya(c.puntos.map((r) => [q.X(r[0]), q.Y(r[2])]), 4, "azul"); g.restore(); cuentas();
  }
  const oculta = () => { letra(R.oculta, O.x + O.u / 2, L.h / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); };

  const E = {
    limite() {
      const ok = S().hecho, q = frecuencia(1, .2, R.parte); metas(q, 1, .2);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(1)]], 1.5, "tenue", [5, 5]);
      curva(q, (f) => M.unaEtapa(f, F0), 3.5, "azul", null, ok ? q.x1 : q.X(240));
      nodo(q.X(100), q.Y(M.unaEtapa(100, F0)), "azul", 5); letra("0.85", q.X(100) - 8, q.Y(M.unaEtapa(100, F0)), { t: tl(), b: 1, c: "azul", al: "right" });
      letra(llena(R.f0, { f: 159 }), q.X(F0) + 6, q.Y(.1), { t: tl(), c: "tenue" });
      if (ok) { const y = M.unaEtapa(500, F0); nodo(q.X(500), q.Y(y), "azul", 5); letra("0.30", q.X(500) + 8, q.Y(y + .06), { t: tl(), b: 1, c: "azul" }); }
      else letra("?", q.X(500), q.Y(.42), { t: tl() + 2, b: 1, c: "guinda", al: "center" });
      rc(); cuentas();
    },
    dos() {
      const q = frecuencia(1, .2, R.parte, 600, 100, 1); leyenda(O.m ? 14 : 22, [UNA, DOS_L]); metas(q, 0, .2);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(1)]], 1.5, "tenue", [5, 5]); letra("f_0", q.X(F0) + 5, q.y0 + 10, { t: tl(), c: "tenue" });
      curva(q, (f) => M.unaEtapa(f, F0), 2, "tenue", [6, 5]); curva(q, (f) => M.dosEtapas(f, F0), 4, "azul");
      const x = q.X(V.f), y1 = q.Y(M.unaEtapa(V.f, F0)), y2 = q.Y(M.dosEtapas(V.f, F0));
      raya([[x - 3, q.Y(0)], [x - 3, y1]], 3, "tenue"); raya([[x + 3, q.Y(0)], [x + 3, y2]], 4.5, "azul");
      if (!S().movio) { punta(x, y2, Math.PI); punta(x, y2, 0); }
      bloques([R.et1, R.et2], O.yc); cuentas(llena(R.freq, { f: n(V.f, 0) }));
      const pone = (f) => { V.f = K.lim(Math.round(f), 60, 540); recorre(V.f, INI.f); };
      asa("freq", x, y2, { etiqueta: G.asas.freq, min: 60, max: 540, valor: V.f, paso: 1, texto: llena(G.asas.freqV, { f: n(V.f, 0) }), inicia: () => { V.agarre = V.f; }, mover: (dx) => pone(V.agarre + dx / (q.X(1) - q.X(0))), poner: pone });
    },
    mitad() {
      const ok = S().hecho, q = frecuencia(1, .2, R.parte, 600, 100, 1); leyenda(O.m ? 14 : 22, [UNA, DOS_L]);
      const x = q.X(F0); raya([[x, q.Y(0)], [x, q.Y(1)]], 1.5, "tenue", [5, 5]);
      curva(q, (f) => M.unaEtapa(f, F0), 2, "tenue", [6, 5]);
      raya([[x - 3, q.Y(0)], [x - 3, q.Y(Math.SQRT1_2)]], 3.5, "tenue"); nodo(x - 3, q.Y(Math.SQRT1_2), "tenue", 4.5);
      letra("0.71", x - 10, q.Y(Math.SQRT1_2), { t: tl(), b: 1, c: "tenue", al: "right" });
      if (ok) { curva(q, (f) => M.dosEtapas(f, F0), 4, "azul"); raya([[x + 3, q.Y(0)], [x + 3, q.Y(.5)]], 4.5, "azul"); nodo(x + 3, q.Y(.5), "azul", 5); letra("0.50", x + 12, q.Y(.5), { t: tl(), b: 1, c: "azul" }); }
      else letra("?", x + 14, q.Y(.45), { t: tl() + 2, b: 1, c: "guinda" });
      bloques([R.et1, R.et2], O.yc); cuentas();
    },
    sinraiz() {
      const ok = S().hecho, q = frecuencia(1, .2, R.parte, 1600, 200, 1); leyenda(O.m ? 14 : 22, [UNA, DOS_L]);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(1)]], 1.5, "tenue", [5, 5]); letra("f_0", q.X(F0) + 5, q.y0 + 10, { t: tl(), c: "tenue" });
      curva(q, (f) => M.unaEtapa(f, F0), 2, "tenue", [6, 5]); curva(q, (f) => M.dosEtapas(f, F0), 4, "azul");
      if (ok) {
        const x10 = q.X(1590), y1 = q.Y(M.unaEtapa(1590, F0)), y2 = q.Y(M.dosEtapas(1590, F0));
        nodo(x10, y1, "tenue", 4.5); nodo(x10, y2, "azul", 5);
        letra("0.10", x10 - 8, y1 - 14, { t: tl(), b: 1, c: "tenue", al: "right" }); letra("0.01", x10 - 8, y2 - 12, { t: tl(), b: 1, c: "azul", al: "right" });
      }
      bloques([R.et1, R.et2], O.yc); cuentas();
    },
    completa() {
      const ok = S().hecho, s = S(), q = frecuencia(1, .2, R.parte); metas(q, 0, .2);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(1)]], 1.5, "tenue", [5, 5]);
      if (ok) { curva(q, (f) => M.dosEtapas(f, F0), 4, "azul"); const y = M.dosEtapas(100, F0); nodo(q.X(100), q.Y(y), "azul", 5); letra("0.72", q.X(100) + 10, q.Y(y), { t: tl(), b: 1, c: "azul" }); }
      else letra("?", q.X(100), q.Y(.55), { t: tl() + 2, b: 1, c: "guinda", al: "center" });
      if ((s.k || 0) >= 3 || ok) { const y = M.dosEtapas(500, F0); nodo(q.X(500), q.Y(y), "azul", 5); letra("0.092", q.X(500), q.Y(.22), { t: tl(), b: 1, c: "azul", al: "center" }); }
      bloques([R.et1, R.et2], O.yc); cuentas();
    },
    ejercicio() {
      const ok = S().hecho, c = caso(), q = frecuencia(c.A + 1, 1, R.amplitud);
      raya([[q.X(c.f0), q.Y(0)], [q.X(c.f0), q.Y(c.A + 1)]], 1.5, "tenue", [5, 5]); letra("f_0", q.X(c.f0) + 5, q.y0 + 10, { t: tl(), c: "tenue" });
      if (ok) { const s = c.A * M.dosEtapas(c.f, c.f0); curva(q, (f) => c.A * M.dosEtapas(f, c.f0), 4, "azul"); nodo(q.X(c.f), q.Y(s), "azul", 5); letra(`${cent(s)} V`, q.X(c.f) + 10, q.Y(s) - 6, { t: tl(), b: 1, c: "azul" }); }
      else { raya([[q.X(c.f), q.Y(0)], [q.X(c.f), q.Y(c.A)]], 1.5, "guinda", [3, 5]); letra("?", q.X(c.f), q.Y(c.A * .5), { t: tl() + 2, b: 1, c: "guinda", al: "center" }); }
      bloques([R.et1, R.et2], O.yc); cuentas();
    },
    empuje() {
      const q = frecuencia(1.2, .2, R.parte, 600, 100, 1), Q = M.factorQ(M.ganancia(10, V.rb)); leyenda(O.m ? 14 : 22, [DOS_REF, SK_L]); metas(q, 0, .2);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(1.2)]], 1.5, "tenue", [5, 5]);
      curva(q, (f) => M.dosEtapas(f, F0), 2, "tenue", [6, 5]); curva(q, (f) => M.parteSK(f, F0, Q), 4, "azul"); nodo(q.X(F0), q.Y(Q), "azul", 5);
      const D = sallenKey({ sinRb: 1, flecha: V.rb > .1 }), a = D.a + 14, b = D.b - 14, x = a + (b - a) * V.rb / 5.6;
      letra("R_b", D.b + 7, D.y, { t: tl() }); if (!S().movio) punta(x, D.y, 0); cuentas(llena(R.rb, { r: dec(V.rb) }));
      const pone = (r) => { V.rb = K.lim(Math.round(r / .4) * .4, 0, 5.6); recorre(V.rb, INI.rb); };
      asa("rb", x, D.y, { etiqueta: G.asas.rb, min: 0, max: 5.6, valor: V.rb, paso: .4, texto: llena(G.asas.rbV, { r: dec(V.rb) }), inicia: () => { V.agarre = V.rb; }, mover: (dx) => pone(V.agarre + dx * 5.6 / (b - a)), poner: pone });
    },
    factorq() {
      const q = frecuencia(2.2, .4, R.parte, 600, 100, 1), Q = M.factorQ(M.ganancia(10, V.rb2)); leyenda(O.m ? 14 : 22, [DOS_REF, SK_L]);
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(2.2)]], 1.5, "tenue", [5, 5]);
      curva(q, (f) => M.dosEtapas(f, F0), 2, "tenue", [6, 5]); curva(q, (f) => M.parteSK(f, F0, Q), 4, "azul"); nodo(q.X(F0), q.Y(Q), "azul", 5);
      const D = sallenKey({ sinRb: 1, flecha: V.rb2 > .1 }), a = D.a + 14, b = D.b - 14, x = a + (b - a) * V.rb2 / 15;
      letra("R_b", D.b + 7, D.y, { t: tl() }); if (!S().movio) punta(x, D.y, 0); cuentas(llena(R.rbq, { r: dec(V.rb2), q: cent(Q) }));
      const pone = (r) => { V.rb2 = K.lim(Math.round(r * 10) / 10, 0, 15); recorre(V.rb2, INI.rb2); };
      asa("rb2", x, D.y, { etiqueta: G.asas.rb, min: 0, max: 15, valor: V.rb2, paso: .1, texto: llena(G.asas.rbV, { r: dec(V.rb2) }), inicia: () => { V.agarre = V.rb2; }, mover: (dx) => pone(V.agarre + dx * 15 / (b - a)), poner: pone });
    },
    ganancia_sk() {
      const ok = S().hecho, s = S(), q = frecuencia(12, 2, R.amplitud, 600, 100, 1);
      leyenda(O.m ? 14 : 22, [[R.resuelto, "guinda", 2], ...(ok ? [[R.pedido, "tenue", 2, [6, 5]]] : [])]);
      raya([[q.x0, q.Y(8)], [q.x1, q.Y(8)]], 2, "tinta", [8, 5]); letra(R.lim, q.x1 - 4, q.Y(8) - (O.m ? 10 : 13), { al: "right", t: tl(), b: 1 });
      raya([[q.X(F0), q.Y(0)], [q.X(F0), q.Y(12)]], 1.5, "tenue", [5, 5]);
      if ((s.k || 0) >= 2 || ok) { curva(q, (f) => 3 * 2 * M.parteSK(f, F0, 1), 2, "guinda"); nodo(q.X(F0), q.Y(6), "guinda", 4.5); }
      if ((s.k || 0) >= 3 && !ok) letra("?", q.X(F0) + 12, q.Y(10), { t: tl() + 2, b: 1, c: "guinda" });
      if (ok) {
        curva(q, (f) => Math.min(12, 2 * 2.5 * M.parteSK(f, F0, 2)), 2, "tenue", [6, 5]);
        
        nodo(q.X(F0), q.Y(10), "tenue", 4.5); letra("10 V", q.X(F0) + 10, q.Y(10.6), { t: tl(), b: 1, c: "tenue" });
      }
      sallenKey({ rb: llena(R.Rb, { r: (s.k || 0) >= 3 || ok ? 15 : 10 }) }); cuentas();
    },
    frecuencia_sk() {
      const ok = S().hecho, f0 = M.f0(15, .047), q = frecuencia(1, .2, R.parte);
      if (ok) {
        curva(q, (f) => M.parteSK(f, f0, M.Q), 4, "azul");
        raya([[q.X(f0), q.Y(0)], [q.X(f0), q.Y(M.Q)]], 1.75, "tinta", [5, 5]); nodo(q.X(f0), q.Y(M.Q), "azul", 5);
        letra(llena(R.f0, { f: n(f0, 0) }), q.X(f0) + 8, q.Y(M.Q) + 14, { t: tl(), b: 1 });
      }
      sallenKey({ r: llena(R.R, { r: 15 }), c: llena(R.C, { c: .047 }) }); cuentas();
    },
    decide() {
      const ok = S().hecho, solo = ok && O.m, y0 = O.y0; if (solo) O.y0 = L.h - 28;
      const q = frecuencia(1, .2, R.parte); metas(q, 1, M.pide.maximo / M.K);
      if (ok) {
        for (const [k, c] of M.capacitores.entries()) curva(q, (f) => M.parteSK(f, M.f0(M.sk.R, c), M.Q), k === 1 ? 4 : 2, k === 1 ? "azul" : "tenue", k !== 1 && [7, 5]);
        letra("0.15 µF", q.X(118), q.Y(.44), { t: tl(), c: "tenue", al: "right" });
        letra("0.1 µF", q.X(230), q.Y(M.parteSK(230, F0, M.Q)) + 16, { t: tl(), b: 1, c: "azul" });
        letra("0.047 µF", q.X(430), q.Y(M.parteSK(430, M.f0(10, .047), M.Q)) - 12, { t: tl(), c: "tenue" });
      }
      O.y0 = y0; if (!solo) sallenKey({ c: ok ? llena(R.C, { c: .1 }) : "C = ?", compacto: 1 }); cuentas();
    },
    recuerda() {
      const s = S(); if (!s.hecho && !s.h) return oculta();
      sallenKey({ y: L.h / 2 - (O.m ? 46 : 64), r: "R", c: "C", ra: "R_a", rb: "R_b", resaltaC1: 1, flecha: !!s.hecho }); cuentas();
    },
    simulador() {
      if (S().hecho) return grafica(V.corrida);
      const y1 = O.m ? 54 : L.h * .22, y2 = O.m ? Math.max(y1 + 66, L.h - 128) : L.h * .52;
      letra(R.c1, O.x, y1 - (O.m ? 30 : 44), { t: tl(), b: 1 }); bloques([R.et1, R.et2], y1);
      letra(R.c23, O.x, y2 - (O.m ? 20 : 28), { t: tl(), b: 1 }); sallenKey({ y: y2, compacto: O.m }); cuentas();
    },
    fin() { grafica(2); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas figuras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ejes = l("M5 8V80H62", "tenue", 1.25);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      dos: ejes + l("M5 20C20 22 32 42 62 66", "tenue", 2, "4 3") + l("M5 20C18 28 28 60 62 78", "azul", 3.5),
      sk: l("M2 46H8M24 46H28M44 46H48M16 46V20H28M34 20H58V54H54M44 46V74M38 74H50M28 13V27M34 13V27", "tinta", 2) + l("M8 46L11 41L15 51L19 41L24 46", "tinta", 2) + l("M28 46L31 41L35 51L39 41L44 46", "tinta", 2) + l("M48 38L58 54L48 70Z", "tinta", 2),
      frec: ejes + l("M5 22C22 22 28 36 40 60S54 76 62 78", "azul", 3.5) + l("M26 80V34", "tenue", 1.75, "4 3"),
      q: ejes + l("M5 42C16 42 20 14 28 14S40 58 62 76", "azul", 3.5) + l("M5 42C18 42 26 52 62 76", "tenue", 2, "4 3")
    }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
