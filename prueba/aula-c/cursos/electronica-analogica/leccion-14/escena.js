/* Emisor común: base guinda delgada, emisor azul y colector tinta gruesa.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), dec = (v) => n(Math.abs(v) < .05 ? 0 : v, 1), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l14", { llena, esc, par } = Lecciones, PI2 = 2 * Math.PI;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id), caso = () => M.casos[clave()] || {};
  const INI = { dv: 0, puente: 0, entrada: .002, corrida: 0 }, V = { ...INI, agarre: 0 };
  function entrar() {
    Object.assign(V, INI);
    if (S().op) {
      if (p().id === "invierte") V.dv = .1;
      if (p().id === "atajo_ce") V.puente = 1;
      if (p().id === "que_se_pierde") V.entrada = .02;
    }
    if (p().id === "simulador" && S().hecho) V.corrida = 2;
    document.body.dataset.paso = p().id; sucio = true; if (O.u) medir();
  }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.op || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { invierte: () => lo > -.1 || hi < .1, atajo_ce: () => hi < 1, que_se_pierde: () => hi < .02 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  const salio = (k) => `${cent(SIM.corridas[k].amp)} V`;
  const resultados = () => ({ a1: cent(SIM.corridas[0].amp), a3: cent(SIM.corridas[2].amp), r3: cent(SIM.corridas[2].reposo) });
  function tabla() {
    const T = G.tabla, s = S();
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(s.hecho ? k + 1 : `<button type="button" data-corrida="${k}" aria-label="Ver circuito ${k+1}" aria-pressed="${V.corrida===k}">${k+1}</button>`)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho || S().pendiente;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  }
  function botones(q) {
    const s = S(), no = falta(), k = "orden" + (s.h || 0), o = { orden: s[k] }, lista = Lecciones.orden(q, o); s[k] = o.orden;
    return `<ul class="opciones${q.corto ? " corto" : ""}">${lista.map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}" ${no ? 'aria-disabled="true"' : ""}><span>${o.t}</span></button></li>`).join("")}</ul>`;
  }
  function candidatos() {
    const mostrar = S().h >= 1 || S().hecho;
    return `<table aria-label="Valores comerciales"><thead><tr><th>R_E1</th><th>Amplitud, V</th><th>Asimetría, V</th></tr></thead><tbody>${M.candidatos.map((c,k) => {
      const f = M.fila(c); return `<tr>${td(c.re1 + " Ω")}${td(k === 1 && !mostrar ? "?" : cent(f.o.amp))}${td(cent(f.o.asim))}</tr>`;
    }).join("")}</tbody></table>${mostrar ? '<p class="nota">Cuenta lineal: 0.75 V. Modelo no lineal: 0.74 V.</p>' : ''}`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (q.cuenta && s.k > 0) || (s.hecho && ["recuerda", "decide"].includes(q.id));
    let h = `<div class="texto${(s.k >= (q.cuenta?.length || 1)) || (s.h && !hueco().texto) || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par((hueco().texto || q.texto).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones && !q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { n: faltan.length })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.id === "decide") h += candidatos();
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/emisor-comun.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + llena(q.cierre, resultados())), ...mal, ...(mal.length ? [llena(q.cierre, resultados())] : [])]) + rep; }
    if (s.pendiente) return `<p>${h.bien}</p><button data-hacer="pregunta">Continuar con tu diseño</button>`;
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre renglones; los nombres con guion bajo se muestran con subíndice. */
  const junta = (h) => h.split(/(<[^>]+>)/g).map((trozo, k) => k % 2 ? trozo : trozo.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|I_|V_|C_|r_|K|A)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|%)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(A])/g, "\u00a0$1\u00a0").replace(/R3 · C/g, "R3\u00a0·\u00a0C").replace(/([vVIRCr])_(entr|CC|CE|E1|E2|B|E|C|e)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>')).join("");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho && !S().pendiente && !(S().h >= 1);
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); $("indice").innerHTML = junta($("indice").innerHTML); describir(); sucio = true; desborde();
    requestAnimationFrame(() => { if (p() === q && (S().err || S().op || S().hecho || S().pendiente || S().paso)) $("aviso").scrollIntoView({ block: "nearest" }); desborde(); });
  }
  function describir() {
    const id=p().id;
    const texto=id==="opamp_dentro"?G.figura.opamp:id==="simulador"&&!S().hecho?G.figura.simAntes:G.figura.ejes;
    $("figura").setAttribute("aria-label", tapada() ? R.oculta : texto + " " + (S().hecho ? "Salida calculada visible." : "Explora el circuito; las salidas pedidas aparecen al responder."));
  }

  /* ── Respuestas ── */
  const sigueHueco = () => { const s = S(); s.h = (s.h || 0) + 1; s.ay = 0; s.err = null; s.n = 0; };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; V.corrida = 2; lograr(); return actualiza(); }
    if (falta()) { Object.assign(s, { err: "mover", v: "" }); actualiza(); return; }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false;
    if (q.id === "recuerda" && !s.h) { s.pendiente = true; actualiza(); return; }
    if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().bien; sigueHueco(); s.paso = t; actualiza(); const x = hueco().campo; (x ? $("in-" + x.k) : document.querySelector("[data-op]")).focus({ preventScroll: true }); $("panel").scrollTop = 0; return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) {
      let sigue = 0; if (falta()) s.antes = 1; else {
        // La respuesta se refiere al caso pedido, después de explorar el rango completo.
        if (q.id === "invierte") V.dv = .1;
        if (q.id === "atajo_ce") V.puente = 1;
        if (q.id === "que_se_pierde") V.entrada = .02;
        s.op = o; s.paso = ""; if (!hueco().opciones.find((x) => x.id === o).bien) s.hecho = false; else if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().opciones.find((x) => x.id === o).r; sigueHueco(); s.op = null; sigue = 1; s.paso = t; } else lograr(); }
      if (sigue) { actualiza(); $("panel").scrollTop = 0; (document.querySelector("#cuerpo [data-op],#cuerpo input"))?.focus({ preventScroll: true }); } else { actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    }
    if (h === "pregunta") { delete s.pendiente; sigueHueco(); actualiza(); $("panel").scrollTop = 0; document.querySelector("#cuerpo [data-op]")?.focus({ preventScroll: true }); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input,#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); (sig || document.querySelector("#cuerpo form,#cuerpo .opciones"))?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  let O = {}, cajas = [], sucio = true;
  function medir() {
    L.ajustar(); const m = L.w < 430, x = m ? 38 : 48, y = m ? 30 : 46, u = L.w - x - 20;
    O = { m, x, y, u, fin: x + u, y0: L.h - (m ? 130 : 194) };
    $("cuentas").style.cssText = `transform:translate(${x}px,0);top:auto;bottom:3px;width:${u}px`;
    sucio = true; dibujar();
  }
  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 13 : 15);
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(10, t * .75), tr = [], re = /([vVIRCr])_(entr|CC|CE|E1|E2|B|E|C|e)/g; let ult = 0, q, a = 0;
    while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; }
    if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  function letra(s, x, y, o = {}) {
    if (!s) return; const q = mide(s, o); let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.max(2, Math.min(x0, L.w - q.a - 2));
    const k = { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Ejes numerados ── */
  function plano(o) {
    const { x0, x1, y0, y1, rx, ry } = o, X = (t) => x0 + (x1 - x0) * (t - rx[0]) / (rx[1] - rx[0]), Y = (v) => y1 - (y1 - y0) * (v - ry[0]) / (ry[1] - ry[0]), hilo = (a, b, c, d) => raya([[a, b], [c, d]], 1, "linea");
    const alto = Y(0) - Y(o.cy), salto = alto < 11 ? 5 : alto < 22 ? 2 : 1, ancho = X(o.cx) - X(0), sx = ancho < 28 ? 2 : 1, ultX = Math.floor(rx[1] / o.cx + 1e-6);
    for (let k = Math.ceil(ry[0] / o.cy - 1e-6); k <= ry[1] / o.cy + 1e-6; k++) {
      hilo(x0, Y(k * o.cy), x1, Y(k * o.cy));
      if (k % salto === 0) letra(n(k * o.cy, 2), x0 - 8, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 });
    }
    for (let k = 0; k <= ultX; k++) {
      hilo(X(k * o.cx), y0, X(k * o.cx), y1);
      if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 14)), y1 + 14, { al: "right", c: "tenue" });
      else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 50 : 60)) letra(n(k * o.cx), X(k * o.cx), y1 + 14, { al: "center", c: "tenue" }); }
    }
    if (ry[0] <= 0 && ry[1] >= 0) raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta");
    raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, x0 - 8, y0 - 16, { al: "right", c: "tenue" });
    return { X, Y, x0, x1, y0, y1 };
  }
  function leyenda(y, lista) { let x = O.x + 6; for (const [s, col, w, d] of lista) { raya([[x, y], [x + 18, y]], w, col, d); const k = letra(s, x + 23, y, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 10 : 20); } }
  const ley = (...a) => leyenda(O.y - (O.m ? 22 : 30), a);
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }
  function trazaSerie(q, arr, tf, w, col, d) {
    const N = arr.length - 1, pts = []; for (let k = 0; k <= N; k++) pts.push([q.X(k * tf / N), q.Y(arr[k])]);
    g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore();
  }
  const tiempo = (tf, ct, ry, cy = 1) => plano({ x0: O.x, x1: O.fin, y0: O.y, y1: O.y0, rx: [0, tf], ry, cx: ct, cy, ux: R.ms, uy: "V" });
  const enT = (q) => (x) => (x - q.x0) / (q.X(1) - q.X(0));
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .55, O.m ? 9 : 12), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }


  /* Resistencias y tierras con el mismo trazo de L11. */
  function zig(p0, p1, c = "tinta", z = O.m ? 4.5 : 6.5) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 8 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 14 : 20)));
    const pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)];
    for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z));
    q.push(pt(l - q0, 0), p1); raya(q, 2.25, c);
  }
  function tierra(x, y) { raya([[x, y], [x, y + 7]], 2, "tinta"); [9, 5.5, 2].forEach((w, k) => raya([[x - w, y + 7 + k * 3.5], [x + w, y + 7 + k * 3.5]], 1.8, "tinta")); }
  function cap(x,y,vertical=false) {
    const w=O.m?9:13,s=O.m?2.5:3.5;
    if(vertical) { raya([[x-w,y-s],[x+w,y-s]],2.75,"azul"); raya([[x-w,y+s],[x+w,y+s]],2.75,"azul"); }
    else { raya([[x-s,y-w],[x-s,y+w]],2.75,"tinta"); raya([[x+s,y-w],[x+s,y+w]],2.75,"tinta"); }
  }
  function circuito(c = {}, modo = 0) {
    const m=O.m, top=O.y0+40, bottom=top+(m?68:116), yb=top+(m?28:48);
    const xd=O.x+O.u*.24, xb=O.x+O.u*.46, xc=xb+23, xi=O.x+4, ce=O.fin-8, t={t:m?12:14};
    /* El riel alimenta ambas ramas; los nodos coinciden con base, colector y emisor. */
    raya([[xd,top],[xc,top]],1.8,"tinta");
    letra("12 V",xc+14,top,t);
    zig([xd,top],[xd,yb]);
    letra("R1 6.8 kΩ",xd-9,top+10,{...t,al:"right"});
    zig([xd,yb],[xd,bottom]);tierra(xd,bottom);
    letra("R2 1.2 kΩ",xd-9,yb+19,{...t,al:"right"});
    raya([[xi,yb],[xi+16,yb]],1.8,"tinta");cap(xi+19,yb);raya([[xi+22,yb],[xb,yb]],1.8,"tinta");nodo(xd,yb,"guinda",3);
    letra("C1 10 µF",xi,yb-(m?32:18),t);
    zig([xc,top],[xc,yb-14]);raya([[xc,yb-14],[xc,yb-9],[xb,yb-4]],1.8,"tinta");
    letra(`R_C ${n(c.RC || 4.7)} kΩ`,xc+13,top+18,t);
    raya([[xb,yb-9],[xb,yb+9]],2.5,"tinta");
    // r_e pertenece a la unión: se representa dentro de la rama del emisor.
    if(p().id === "origen_re_int") { zig([xb,yb+4],[xc,yb+17],"azul",3); letra("r_e",xb-12,yb+28,{...t,al:"right",c:"azul"}); }
    else raya([[xb,yb+4],[xc,yb+17]],1.8,"tinta");
    flecha([xc-12,yb+10],[xc,yb+17],1.8,"tinta");
    letra("v_C",xc+13,yb+5,{...t,b:1});
    let yc=yb+17;
    if(modo===2) {
      const ym=yb+(bottom-yb)*.64;
      zig([xc,yc],[xc,ym]);raya([[xc,ym],[xc,ym+3]],1.8,"tinta");zig([xc,ym+3],[xc,bottom]);
      letra(`R_E1 ${n(c.RE1 ?? 100,1)} Ω`,xc+(m?-9:13),yb+28,m?{...t,al:"right"}:t);
      letra(c.RE2 == null ? "R_E2" : `R_E2 ${n(c.RE2,3)} kΩ`,xc+13,bottom+13,t);
      yc=ym;
    } else {
      zig([xc,yc],[xc,bottom]);letra(c.RE == null ? "R_E" : `R_E ${n(c.RE,3)} kΩ`,xc+13,bottom+13,t);
      if(modo===3) yc=bottom-(bottom-yc)*(c.tap??0);
    }
    tierra(xc,bottom);
    if(modo) {
      raya([[xc,yc],[ce,yc],[ce,bottom-13]],1.8,"azul");cap(ce,bottom-10,true);raya([[ce,bottom-7],[ce,bottom]],1.8,"azul");tierra(ce,bottom);
      letra("C_E",ce-10,bottom-7,{...t,al:"right",c:"azul"});
    }
  }
  function onda(c, modo=0, visible=false) {
    const q=tiempo(2,.5,[0,12],2), A=c.A ?? .02, IE=c.IE ?? 1, RC=c.RC ?? 4.7, RE=c.RE ?? 1.1;
    const Ru=modo===2?(c.RE1 ?? 100)/1000:modo===1?0:RE, vq=c.vq ?? 12-RC*IE;
    if(p().id === "decide" && (S().h >= 1 || S().hecho)) ley(["220 Ω","tenue",2],["100 Ω","tinta",3.75],["10 Ω","guinda",2]);
    else ley(["v_B","guinda",1.75],["v_E","azul",2.5],["v_C","tinta",3.75]);
    traza(q,z=>1.8+A*M.sen(enT(q)(z)),1.75,"guinda");
    traza(q,z=>1.1+(modo===1?0:A*M.sen(enT(q)(z))*Ru/(modo===0?Ru:Ru+.026/IE)),2.5,"azul");
    if(visible) traza(q,z=>modo===0?M.vcIdeal(A*M.sen(enT(q)(z)),RC,RE,vq):M.vc(A*M.sen(enT(q)(z)),IE,Ru,RC,vq),3.75,"tinta");
    circuito({...c,RE:modo===0?RE:c.RE},modo);
    cuentas(); return q;
  }
  const recorre = (v, ini) => { const s=S(); s.movio=1;s.lo=Math.min(s.lo??ini,v);s.hi=Math.max(s.hi??ini,v);if(s.err==="mover")s.err=null;describir();sucio=true; };
  const suelta=()=>actualiza();
  function control(k,q,min,max,paso,etiqueta,vertical=false) {
    const top=O.y0+40,bottom=top+(O.m?68:116),yb=top+(O.m?28:48);
    const y=k==="puente"?bottom-(bottom-yb-17)*V.puente:q.Y(1.8+V[k]);
    const x=k==="puente"?O.x+O.u*.46+23:q.X(k==="entrada"?1.25:1.5);
    const pone=v=>{V[k]=K.lim(Math.round(v/paso)*paso,min,max);recorre(V[k],INI[k]);};
    K.asa(k,x,y,{llama:!S().movio,suelta,etiqueta,min,max,valor:V[k],paso,texto:k==="dv"?llena(G.asas.baseV,{d:n(V.dv,2),c:n(-4*V.dv,2)}):k==="puente"?llena(G.asas.desvioV,{p:n(V.puente*100),a:cent(4700/(26+1100*(1-V.puente))*.01)}):llena(G.asas.entradaV,{m:n(V.entrada*1000),b:cent(M.onda(V.entrada,1,0,4.7).baja),s:cent(M.onda(V.entrada,1,0,4.7).sube)}),inicia:()=>{V.agarre=V[k];},mover:(dx,dy)=>pone(V.agarre-dy*(max-min)/110),poner:pone});
    letra(k==="dv"?"↑ / ↓":k==="puente"?`${n(V[k]*100)} % puenteada ↑`:`Entrada ${n(V[k]*1000)} mV ↑`,q.x0+10, q.Y(11.3),{t:tl(),c:"ambar"});
  }
  function invierte() {
    const c={RC:4,RE:1,IE:1.1,vq:7.6,A:0},q=onda(c,0,false);
    for(const [v,col,w] of [[1.8+V.dv,"guinda",1.75],[1.1+V.dv,"azul",2.5],[7.6-4*V.dv,"tinta",3.75]]) raya([[q.x0,q.Y(v)],[q.x1,q.Y(v)]],w,col);
    flecha([q.X(1.2),q.Y(12)],[q.X(1.2),q.Y(7.6-4*V.dv)],2,"tinta");
    control("dv",q,-.15,.15,.01,G.asas.base,true);
    letra(`Δv_B ${n(V.dv,2)} V`,q.X(.1),q.Y(5.5),{t:tl(),c:"guinda"});
    letra(`Δv_C ${n(-4*V.dv,2)} V`,q.X(.1),q.Y(4.2),{t:tl(),b:1});
    const signo=V.dv>0?"+":"";
    letra(`ΔI_E = Δv_E ÷ R_E = ${V.dv.toFixed(2)} mA`,q.X(.1),q.Y(9.4),{t:O.m?13:15,c:"azul"});
    letra(`caída en R_C: ${signo}${(4*V.dv).toFixed(2)} V`,q.X(.1),q.Y(8.1),{t:tl(),b:1}); cuentas();
  }
  function atajo() {
    const c={...M.casos.atajo_ce,RE1:1100*(1-V.puente),RE2:1.1*V.puente};
    const q=tiempo(2,.5,[0,12],2),Ru=1.1*(1-V.puente),amp=M.gan(4.7,26+Ru*1000)*.01;
    ley(["v_B","guinda",1.75],["v_E","azul",2.5],["v_C","tinta",3.75]);
    traza(q,z=>1.8+.01*M.sen(enT(q)(z)),1.75,"guinda");
    traza(q,z=>1.1+.01*Ru/(Ru+.026)*M.sen(enT(q)(z)),2.5,"azul");
    traza(q,z=>7.3-amp*M.sen(enT(q)(z)),3.75,"tinta");
    circuito({RC:4.7,RE:1.1,tap:V.puente},3);
    control("puente",q,0,1,.1,G.asas.desvio);
    letra(`Amplitud ${cent(amp)} V`,q.X(1),q.Y(11.3),{t:tl()});cuentas();
  }
  function pierde() {
    const q=onda({...M.casos.que_se_pierde,A:V.entrada},1,true),o=M.onda(V.entrada,1,0,4.7);
    control("entrada",q,.002,.02,.001,G.asas.entrada);
    letra(`↓${cent(o.baja)} V / ↑${cent(o.sube)} V`,q.X(1),q.Y(11.3),{t:tl()});cuentas();
  }
  function ejemplo() {
    const id=p().id, c={...caso()}, ok=S().hecho; if(id==="origen_re_int")c.A=.001;
    const modo=["origen_re_int"].includes(id)?1:["re_dividida","ejercicio_ce"].includes(id)?2:0;
    if(id==="razon_rc_re") return onda(c,0,true);
    if(id==="completa_re" && !ok && (S().k||0)<3) {c.RC=4.7; return onda(c,0,true);}
    if(id==="re_dividida" && !ok && (S().k||0)<3) {c.RE1=180;c.RC=4;}
    onda(c,modo,ok);
  }
  function decide() {
    const visible=S().h>=1||S().hecho, q=onda({RC:4.7,RE1:100,RE2:1,IE:1,A:.02},2,false);
    if(visible) { M.candidatos.forEach((c,k)=>{const f=M.fila(c);traza(q,z=>M.vc(.02*M.sen(enT(q)(z)),f.IE,c.re1/1000,4.7,f.vq),k===1?3.75:2,["tenue","tinta","guinda"][k]);}); }
  }
  function bloques() {
    const y=L.h*.45,w=(L.w-40)/3;
    [R.bloque1,R.bloque2,R.bloque3].forEach((s,k)=>{const x=20+k*w;raya([[x,y-25],[x+w-8,y-25],[x+w-8,y+25],[x,y+25],[x,y-25]],1.8,"tinta");letra(s,x+(w-8)/2,y,{al:"center",t:O.m?12:14});});
    letra("Ganancia total ≈100 000 · salida ≈20 mA",L.w/2,y+52,{al:"center",t:tl()});cuentas();
  }
  function recuerda() { if(tapada()) {letra(R.oculta,L.w/2,L.h/2,{al:"center",t:tl(),c:"tenue"});cuentas();} else if(!S().h) onda(M.casos.recuerda1,1,true); else onda({IE:1,RE1:100,RE2:1,RC:4.7,A:.02},2,true); }
  function grafica(k) {
    const c=SIM.corridas[k],q=tiempo(2,.5,[0,12],2);
    ley(["v_B","guinda",1.75],["v_E","azul",2.5],["v_C","tinta",3.75]);
    letra(`Corrida ${k+1}`,O.fin,O.y-(O.m?22:30),{al:"right",t:tl(),c:"tenue"});
    for(const [j,col,w] of [[3,"guinda",1.75],[4,"azul",2.5],[2,"tinta",3.75]])raya(c.puntos.map(r=>[q.X(r[0]),q.Y(r[j])]),w,col);
    circuito({RC:4.7,RE:k===0?1:1.1,RE1:100,RE2:1},k===0?0:k===1?1:2);cuentas();
  }
  function simulador() {
    if(S().hecho) return grafica(V.corrida);
    const k=V.corrida, anterior=O.y0;
    O.y0=L.h/2-(O.m?50:75);
    letra(`Corrida ${k+1} · entrada ${n([.2,.002,.02][k])} V`,L.w/2,30,{al:"center",t:tl(),b:1});
    circuito({RC:4.7,RE:k===0?1:1.1,RE1:100,RE2:1},k===0?0:k===1?1:2);
    O.y0=anterior;cuentas();
  }
  const E={invierte,razon_rc_re:ejemplo,completa_re:ejemplo,ejercicio_re:ejemplo,atajo_ce:atajo,origen_re_int:ejemplo,que_se_pierde:pierde,re_dividida:ejemplo,ejercicio_ce:ejemplo,decide,opamp_dentro:bloques,recuerda,simulador,fin:()=>grafica(2)};
  function dibujar() { if(!O.u)return;cajas=[];g.clearRect(0,0,L.w,L.h);K.empiezaCuadro();E[p().id]();K.terminaCuadro(); }
  function cuadro() {if(sucio){sucio=false;dibujar();}requestAnimationFrame(cuadro);}
  function mini(k) {
    const linea=(d,c="tinta",w=2)=>`<path d="${d}" stroke="var(--ipn-${c})" stroke-width="${w}"/>`;
    const transistor=linea("M22 32V56M22 38L40 27V18M22 50L40 62V72");
    const re=linea("M40 62L37 65L43 68L37 71L43 74L40 78V82M34 82H46");
    const ce=linea("M40 62H54V69M49 69H59M49 73H59M54 73V82M48 82H60","azul");
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      invierte:linea("M5 12H59M5 35Q18 10 32 35T59 35","guinda",1.75)+linea("M5 52Q18 80 32 52T59 52","tinta",3.75),
      ganancia:transistor+re,
      desvio:transistor+re+ce,
      dividida:transistor+re+linea("M40 75H54V77M49 77H59M49 81H59M54 81V86","azul")
    }[k]}</svg>`;
  }
  function desborde() { const panel=$("panel"); document.body.classList.toggle("hay-mas", panel.scrollTop+panel.clientHeight<panel.scrollHeight-3); }
  $("panel").addEventListener("scroll",desborde); new ResizeObserver(desborde).observe($("panel"));
  base.iniciar();entrar();pintar();medir();new ResizeObserver(medir).observe($("figura"));document.fonts?.load("14px Aula").then(()=>{sucio=true;});
  window.__leccion={V,ir,get i(){return i;},get st(){return st;},get cajas(){return cajas;},get O(){return O;},avanza(){medir();}};
  requestAnimationFrame(cuadro);
})();
