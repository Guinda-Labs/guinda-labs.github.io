/* La lección: «el balancín». La altura es el voltaje y el largo es la resistencia; R1 y R2 forman una sola recta porque llevan la misma corriente.
   El esquema va debajo, con cada resistencia bajo su tramo. st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num, n2 = (v) => n(v, 2);
  const quieto = Lecciones.quieto(), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l3";
  const { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, ir, lograr, abrir, actualiza } = base;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id);
  /* v: salida. e: entrada. e2: segunda entrada. r2: brazo de la salida. corre: la salida se mueve sola. */
  const V = { v: 0, e: .5, e2: .2, r2: 40, corre: false, agarre: 0, corrida: 0, r: [-2.5, 2.5] };
  const circuito = () => M.casos[clave()] || M.casos.base, suelta = () => p().id === "jala" || p().id === "conecta";
  const vm = () => { const c = circuito(); return M.vm(V.v, c.e2 === undefined ? V.e : [V.e, V.e2], c.r1 + c.rf, V.r2); };
  const responde = () => { const c = circuito(); V.v = M.salida(c.e2 === undefined ? V.e : [V.e, V.e2], c.r1 + c.rf, V.r2); };

  /* ── Pasos ── */
  function entrar() {
    const id = p().id, s = S(), c = circuito(); V.corre = false; V.r = M.RANGO[clave()]; V.corrida = 0; V.e = c.e; V.e2 = c.e2 ?? 0; V.r2 = c.r2; responde();
    if (id === "jala") V.v = s.hecho || s.con ? -2 : 0; if (id === "conecta" && !s.hecho) V.v = M.SUELTA;
    document.body.dataset.paso = id; sucio = true; if (O.u) medir();
  }
  /* El único movimiento: al conectar, la salida sube sola hasta que la unión llega a 0 V. */
  function arrancar() { const c = circuito(); V.v = M.SUELTA; V.corre = true; if (quieto) { for (let k = 0; k < 240 * 30 && !M.quieto(V.v, c.e, c.r1, c.r2); k++) V.v = M.paso(V.v, c.e, c.r1, c.r2, 1 / 240); detener(); } sucio = true; }
  function detener() { V.corre = false; responde(); lograr(); actualiza(); }
  function animar(dt) { const c = circuito(); for (let k = 0; k < Math.round(dt * 240); k++) V.v = M.paso(V.v, c.e, c.r1, c.r2, 1 / 240); if (M.quieto(V.v, c.e, c.r1, c.r2)) detener(); sucio = true; }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k), espera = () => p().id === "jala" && !S().con && !S().hecho;
  const td = (v, c = "") => `<td class="${c}">${v}</td>`, sale = (k) => { const c = SIM.corridas[k]; return SIM.circuitos[c.circuito][c.sale]; };
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.montaje, T.entrada, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.montaje)}${td(q.entrada)}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(n(sale(k), 2) + " V", "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho, no = espera();
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : no ? "disabled" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal" ${no ? "disabled" : ""}>${B.revisar}</button>`}</div></form>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.huecos && s.h) h += par([q.huecos[0].bien]);
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    if (q.opciones) return h + `<ul class="opciones${q.corto ? " corto" : ""}">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}"><span>${o.t}</span></button></li>`).join("")}</ul>${q.simula && s.op && !s.hecho ? `<div><button class="principal" data-hacer="simular" ${V.corre ? 'aria-disabled="true"' : ""}>${q.simula}</button></div>` : ""}`;
    return h + campo();
  }
  const nota = () => { const q = p(); if (!q.nota || ((q.prediccion || q.simula || q.id === "limite") && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/inversor.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.simula && s.hecho) return `<p>${q.bien}</p>${rep}`;
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`; else if (s.va) r = `<p>${llena(q.va, s.va)}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || espera()) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/100 000/g, "100\u00a0000").replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|Ω|µA|mA|A|V|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.AVΩ)]) ([÷·+−]) (?=[\d(])/g, "\u00a0$1\u00a0").replace(/entrada ([+−])/g, "entrada\u00a0$1").replace(/([vR])_(entr|sal|m|f|1|2)/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, F = G.figura, s = S(), c = circuito(), ok = s.hecho, d = (...x) => x.filter(Boolean).join(" "), falta = (q) => !ok && llena(F.falta, { q }), inv = llena(F.inversor, { e: n(V.e), r1: n(c.r1), r2: id === "elige" && !ok ? "?" : n(V.r2) }), sal = () => llena(F.salida, { v: n2(V.v) }), un = () => llena(F.union, { m: n2(vm()) });
    const t = { repaso: () => d(F.repaso, falta(s.h ? F.corr : F.carga)), recta: () => d(F.recta, falta(F.vsal)), necesidad: () => F.necesidad, jala: () => d(inv, un(), !s.con && !ok && F.libre), conecta: () => d(inv, un(), sal()), balancin: () => d(inv, un(), s.op && sal()), union: () => d(inv, un()), metodo: () => d(inv, ok && sal()), elige: () => d(inv, falta(F.r2)), limite: () => d(inv, falta(F.vsal), ok && un() + " " + sal()),
      suma: () => d(F.suma, falta(s.h ? F.vsal : F.corr)), aparte: () => F.suma, ejercicio2: () => d(llena(F.conRf, { e: n(c.e), r2: n(c.r2) }), falta(F.vsal)), recuerda: () => (ok ? inv : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes), fin: () => d(inv, sal()) }[id];
    $("figura").setAttribute("aria-label", t ? t() : d(inv, falta(F.vsal), ok && sal()));
  }

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho || espera()) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; lograr(); return actualiza(); }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false; if (q.huecos && !s.h) { s.h = 1; s.ay = 0; actualiza(); $("in-" + hueco().campo.k).focus({ preventScroll: true }); return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o && !(q.simula && (s.hecho || V.corre))) { s.op = o; if (!q.simula) { if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "simular" && !V.corre) { b.setAttribute("aria-disabled", "true"); arrancar(); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || $("seguir")).focus({ preventScroll: true }); sig?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas ── */
  let O = {}, cajas = [], sucio = true, previo = 0;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 40 : 54, u = L.w - x - (m ? 6 : 10), y = m ? 28 : 44, y0 = L.h - (m ? (L.h < 300 ? 118 : 136) : K.lim(L.h * .37, 206, 244));
    O = { m, x, u, y, y0, ys: y0 + (m ? 26 : 44), cy: m ? 0 : y0 + 44 + (p().parte === 4 ? 132 : 110) }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${O.cy}px);width:${u}px`; sucio = true; dibujar();
  }
  const Y = (v) => O.y0 - (O.y0 - O.y) * (v - V.r[0]) / (V.r[1] - V.r[0]), raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  function letra(s, x, y, o = {}) {
    const t = o.t || 14, fu = (z) => { g.font = `${o.b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; }, tr = []; let ult = 0; const re = /([vR])_(entr|sal|m|f|1|2)/g; let q; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    let a = 0; const sub = Math.max(11, t * .75); for (const r of tr) { fu(r[1] ? sub : t); r[2] = g.measureText(r[0]).width; a += r[2]; } let x0 = o.al === "right" ? x - a : o.al === "center" ? x - a / 2 : x; x0 = Math.min(x0, L.w - a - 2); cajas.push({ s, x: x0, y: y - t * .5, w: a, h: t });
    g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round"; for (const paso of [0, 1]) { let xx = x0; for (const r of tr) { fu(r[1] ? sub : t); const yy = y + (r[1] ? t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return a;
  }
  const nodo = (x, y, c = "tinta", r = 4) => K.punto(g, x, y, r, K.tono(c)), borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  function tierra(x, y) { raya([[x, y], [x, y + 8]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 8 + k * 4], [x + w, y + 8 + k * 4]], 2, "tinta")); }

  /* ── La escala de resistencias: brazo a la izquierda de la unión, R2 a la derecha ── */
  function escala(brazo, r2, o = {}) { const xi = O.x + (o.mi || (O.m ? 24 : 32)), xo = O.x + O.u - (O.m ? 24 : 32), px = (xo - xi) / (brazo + r2); return { xi, xo, px, xp: xi + brazo * px, X: (k) => xi + (brazo + k) * px }; }
  function ejes(D, o = {}) {
    const [a, b] = V.r, an = b - a, fin = O.x + O.u, alto = O.y0 - O.y, c = an <= .6 ? .1 : an <= 5 ? .5 : an <= 8 ? 1 : 2, cada = an <= .6 ? 1 : alto * c / an < 20 ? 2 : 1, fino = an <= .6 ? 2 : an > 8 ? 2 : alto * c / an > 28 ? 2 : 1;
    for (let k = Math.ceil(a / c * fino - 1e-6); k <= b / c * fino + 1e-6; k++) { const v = k * c / fino, y = Y(v), may = k % fino === 0; g.save(); g.lineWidth = 1; g.strokeStyle = may ? K.tono("tenue", .38) : K.tono("linea", .8); g.beginPath(); g.moveTo(O.x, y); g.lineTo(fin, y); g.stroke(); g.restore(); if (may) { raya([[O.x - 5, y], [O.x, y]], 1.25, "tenue"); if (k && (k / fino) % cada === 0) letra(n(v, 1), O.x - 9, y, { al: "right", c: "tenue" }); } }
    if (D) { for (let k = Math.ceil((O.x - D.xp) / D.px / 10); D.xp + k * 10 * D.px <= fin; k++) { const x = D.xp + k * 10 * D.px; if (x < O.x + 2 || (o.tapa && k > 0)) continue; g.save(); g.lineWidth = 1; g.strokeStyle = K.tono("linea", .8); g.beginPath(); g.moveTo(x, O.y); g.lineTo(x, O.y0); g.stroke(); g.restore(); } if (!o.tapa && L.h >= 300) letra(R.columna, fin, O.y - 16, { al: "right", c: "tenue" });
      for (const x of o.tapa ? [D.xi, D.xp] : [D.xi, D.xp, D.xo]) raya([[x, O.y0], [x, O.ys - (O.m ? 26 : 30)]], 1, "linea"); }
    raya([[O.x, O.y - 6], [O.x, O.y0]], 1.75, "tinta"); raya([[O.x - 6, Y(0)], [fin, Y(0)]], 1.75, "tinta"); letra("0", O.x - 9, Y(0), { al: "right", b: 1 }); letra("V", O.x - 9, O.y - 16, { al: "right", c: "tenue" });
  }
  /* El apoyo: un triángulo bajo la unión. Solo aparece cuando el amplificador la sostiene. */
  function apoyo(x) { const h = O.m ? 13 : 17, w = O.m ? 9 : 12, y = Y(0); g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - w, y + h + 2); g.lineTo(x + w, y + h + 2); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2; g.strokeStyle = K.tono("tinta"); g.stroke(); }
  function incognita(x, s) { const h = (O.y0 - O.y) * .3, y = Y(0); raya([[x, y - h], [x, y + h]], 2, "tenue", [2, 5]); K.punto(g, x, y, 14, K.tono("fondo")); letra("?", x, y, { al: "center", b: 1, t: 18 }); if (s) letra(s, x - 18, y - (O.m ? 13 : 16), { al: "right", b: 1, t: tl() }); }
  /* Rótulo de un extremo: del lado de afuera de la recta, para que no la pise. */
  const rotIzq = (s, x, v, sube, asa) => letra(s, x + (asa ? 20 : O.m ? -6 : -4), Y(v) + (sube ? -1 : 1) * (asa ? 19 : O.m ? 14 : 18), { b: 1, t: tl(), c: circuito().rf ? "tinta" : "azul" });
  const rotDer = (s, x, v, sube, asa) => letra(s, x + (asa ? -20 : O.m ? 16 : 24), Math.min(Y(v) + (sube ? -1 : 1) * (asa ? 22 : O.m ? 15 : 20), O.ys - (O.m ? 34 : 42)), { al: "right", b: 1, t: tl(), c: "guinda" });
  function segmento(a, va, b, vb, c, w = 4.5) { raya([[a, Y(va)], [b, Y(vb)]], w, c); }

  /* ── El esquema: R1 y R2 en fila, la entrada − colgada de la unión, + a tierra y la salida al final de R2 ── */
  function zigzag(a, b, y, c, viva, lado = 0) { const l = b - a, z = O.m ? 5 : 7, qa = Math.min(l * .14, O.m ? 8 : 12), qn = Math.min(l * .36, O.m ? 18 : 25), q0 = lado < 0 ? qn : qa, q1 = lado > 0 ? qn : qa, k = Math.max(4, 2 * Math.round((l - q0 - q1) / (O.m ? 16 : 22))), q = [[a, y], [a + q0, y]]; for (let j = 0; j < k; j++) q.push([a + q0 + (l - q0 - q1) * (j + .5) / k, y + (j % 2 ? z : -z)]); q.push([b - q1, y], [b, y]); raya(q, viva ? 4 : 2.5, c); }
  const flecha = (x, y, s = 1, c = "tinta") => { raya([[x - 4 * s, y - 6], [x + 3 * s, y], [x - 4 * s, y + 6]], 2.5, c); };
  /* o: tapaR2, noInv (la señal va a + y R1 a tierra), i (1 o −1: sentido de la corriente), viva, dos (segunda entrada), rf, mudo, ys */
  function esquema(D, c, o = {}) {
    const m = O.m, ys = o.ys || O.ys, na = m ? 15 : 20, nb = m ? 16 : 21, { xi, xp, xo } = D, xr = c.rf ? D.xi + c.rf * D.px : xi, baja = o.dos ? (m ? 40 : 58) : (m ? 23 : 38);
    if (c.rf) { zigzag(xi, xr, ys, "tinta", o.viva === 1); nodo(xr, ys, "tinta", 3.5); }
    zigzag(xr, xp, ys, "azul", o.viva === 1, 1); zigzag(xp, xo, ys, "guinda", o.viva === 2, -1);
    const xa = xp + (m ? 28 : 36), tw = m ? 32 : 46, th = m ? 21 : 32, q = m ? 10 : 16, yi = ys + baja, yc = yi + q, xb = xa + tw;
    raya([[xp, ys], [xp, yi], [xa, yi]], 2.25, "tinta"); if (o.suelto) { raya([[xb, yc], [xb + 16, yc]], 2.25, "tinta"); borne(xb + 16, yc); } else raya([[xb, yc], [xo, yc], [xo, ys]], 2.25, "tinta"); g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); letra("−", xa + (m ? 8 : 12), yi, { al: "center", b: 1, t: m ? 16 : 18 }); letra("+", xa + (m ? 8 : 12), yc + q, { al: "center", b: 1, t: m ? 16 : 18 });
    if (o.noInv) { raya([[xi, yc + q], [xa, yc + q]], 2.25, "tinta"); borne(xi, yc + q); letra("v_entr", xi - 4, yc + q - (m ? 14 : 18), { b: 1, t: tl(), al: "center" }); tierra(xi, ys); }
    else { raya([[xa, yc + q], [xa - 13, yc + q]], 2.25, "tinta"); tierra(xa - 13, yc + q); }
    if (o.dos) { zigzag(xi, xp, yi, "azul"); raya([[xp - 1, yi], [xp + 1, yi]], 2.25, "tinta"); nodo(xp, yi, "azul"); }
    nodo(xp, ys, "azul", 4.5); nodo(xo, ys, "tinta", 4.5); raya([[xo, ys], [xo + (m ? 12 : 18), ys]], 2.25, "tinta"); borne(xo + (m ? 12 : 18), ys);
    if (!o.noInv) { borne(xi, ys); if (o.dos) borne(xi, yi); }
    if (o.i) { const s = o.i; flecha(xp - (m ? 11 : 14), ys, s, "azul"); if (!o.soloR1) flecha(xp + (m ? 12 : 15), ys, s, "guinda"); }
    if (o.mudo) return;
    const med = (a, b) => (a + b) / 2, valor = (s, a, b) => { g.font = `400 ${tl()}px Aula`; const w = g.measureText(s).width / 2; letra(s, Math.min(med(a, b), b - 6 - w), ys + nb, { al: "center", t: tl() }); };
    letra("R1", med(xr, xp), ys - na, { al: "center", b: 1, c: "azul", t: tl() }); valor(`${n(c.r1)} kΩ`, xr, xp); if (c.rf) { letra("R_f", med(xi, xr), ys - na, { al: "center", b: 1, t: tl() }); valor(`${n(c.rf)} kΩ`, xi, xr); }
    letra("R2", med(xp, xo), ys - na, { al: "center", b: 1, c: "guinda", t: tl() }); letra(o.tapaR2 ? "?" : `${n(V.r2)} kΩ`, Math.max(med(xp, xo), xa + 36), ys + nb, { al: "center", t: tl(), b: o.tapaR2 });
    if (o.dos) { letra("v_1", xi - 11, ys, { al: "right", b: 1, t: tl() }); letra("v_2", xi - 11, yi, { al: "right", b: 1, t: tl() }); } else if (!o.noInv) letra(c.rf ? "v_f" : "v_entr", xp - xi < 60 ? xi + (m ? 6 : 8) : xi - 2, ys - na, { al: c.rf || xp - xi < 60 ? "right" : "center", b: 1, t: tl() });
    letra("v_sal", o.suelto ? xo + (m ? 20 : 26) : xo - 6, o.suelto ? ys + nb : yc + (m ? 13 : 17), { al: "right", b: 1, t: tl() });
  }
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join("")), cent = (v) => n2(Math.abs(v) < .005 ? 0 : v);
  const compara = () => { const m = vm(), q = `+ : 0 V &nbsp; &nbsp; − : ${cent(m)} V`; return O.m || (p().id === "conecta" && !V.corre && !S().hecho) ? [q] : [q, Math.abs(m) < .005 ? R.casi : `<b>${m > 0 ? R.menor : R.mayor}</b>: ${m > 0 ? R.baja : R.sube}`]; };
  const uA = (v, r) => n(M.corriente(v, r) * 1000, 1);

  /* ── El balancín completo ── o: oculto, sal (rótulo de la salida), libre (sin apoyo), union (rótulo de v_m), virtual, corriente, esq */
  function balancin(o = {}) {
    const c = circuito(), r1 = c.r1 + c.rf, D = o.D || escala(r1, c.r2), m = vm(), alto = V.e >= 0, xo = D.X(V.r2), f = O.m ? 14 : 17; ejes(D, { tapa: o.tapa });
    if (!o.libre) apoyo(D.xp);
    if (c.rf) { const x = D.X(-c.r1), u = V.e * (1 - c.rf / r1); segmento(D.xi, V.e, x, u, "tinta"); segmento(x, u, D.xp, m, "azul"); nodo(x, Y(u), "tinta"); } else if (!o.soloEntr) segmento(D.xi, V.e, D.xp, m, "azul");
    if (o.oculto) incognita(o.xq ?? D.xo, o.q ?? "v_sal"); else { segmento(D.xp, m, xo, V.v, "guinda"); nodo(xo, Y(V.v), "guinda", 6); }
    nodo(D.xi, Y(V.e), "azul", 6); if (!o.soloEntr) nodo(D.xp, Y(m), "tinta", O.m ? 5 : 6);
    const yi = Y(V.e) + (alto ? -1 : 1) * (o.asa === "e" ? 19 : O.m ? 14 : 18), yu = Y(m) - (alto ? 1 : -1) * f, xf = D.xi + (o.asa === "e" ? 20 : -4) + rotIzq(`${c.rf ? "v_f" : "v_entr"} = ${n2(V.e)} V`, D.xi, V.e, alto, o.asa === "e");
    if (o.union) letra(o.union, Math.abs(yi - yu) < tl() + 3 ? Math.max(D.xp + 10, xf + 10) : D.xp + (alto ? 10 : O.m ? 15 : 19), yu, { b: 1, t: tl() });
    if (!o.oculto && o.sal !== 0) rotDer(o.sal || `v_sal = ${cent(V.v)} V`, xo, V.v, V.v > 0, o.asa === "s");
    esquema({ ...D, xo }, c, { tapaR2: o.tapa, i: o.i, soloR1: o.soloR1, viva: o.viva, suelto: o.suelto }); return D;
  }
  /* ── Asas: lo ámbar se arrastra ── */
  function pista(x, y, s) { const l = O.m ? 26 : 36; raya([[x, y + 20 * s], [x, y + (20 + l) * s]], 2.5, "ambar", [1, 6]); raya([[x - 6, y + (14 + l) * s], [x, y + (21 + l) * s], [x + 6, y + (14 + l) * s]], 2.5, "ambar"); }
  const pxV = () => (O.y0 - O.y) / (V.r[1] - V.r[0]);
  function asaSalida(D) {
    const s = S(), y = Y(V.v); if (!s.con && !s.hecho && V.v === 0) pista(D.xo, y, 1);
    const pone = (v, fijo) => { V.v = !fijo && Math.abs(v + 2) < 5 / pxV() ? -2 : M.limpio(K.lim(Math.round(v * 20) / 20, -2.4, 2)); if (s.con && !s.hecho && V.v !== -2) { s.con = false; pintar(); } describir(); sucio = true; };
    K.asa("sal", D.xo, y, { etiqueta: G.asas.sal, min: -2.4, max: 2, valor: V.v, paso: .1, texto: llena(G.asas.salV, { v: n2(V.v), m: n2(vm()) }), llama: !s.con, inicia: () => { V.agarre = V.v; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: (v) => pone(v, true),
      suelta: (tecla) => { if (s.hecho) return; if (V.v === -2) { s.va = null; s.con = true; } else s.va = { s: n2(vm()) }; actualiza(); if (s.con && !tecla && !matchMedia("(pointer:coarse)").matches) $("in-jala")?.focus({ preventScroll: true }); } });
  }
  function asaEntrada(D, min, max, paso) {
    const s = S(), y = Y(V.e); if (!s.movio) { const h = V.e >= max; pista(D.xi, y, h ? 1 : -1); }
    const pone = (v) => { s.movio = 1; V.e = M.limpio(K.lim(Math.round(v / paso) * paso, min, max)); responde(); describir(); sucio = true; };
    K.asa("entr", D.xi, y, { etiqueta: G.asas.entr, min, max, valor: V.e, paso, texto: llena(G.asas.entrV, { e: n2(V.e), v: cent(V.v), m: cent(vm()) }), llama: !s.movio, inicia: () => { V.agarre = V.e; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone });
  }
  function asaR2(D) {
    const s = S(), x = D.X(V.r2), y = Y(V.v), pone = (r) => { s.movio = 1; V.r2 = K.lim(Math.round(r), 20, 40); responde(); describir(); sucio = true; };
    if (!s.movio) { const y1 = y - (O.m ? 38 : 46); raya([[x - 14, y1], [x - (O.m ? 44 : 58), y1]], 2.5, "ambar", [1, 6]); raya([[x - (O.m ? 38 : 52), y1 - 6], [x - (O.m ? 45 : 59), y1], [x - (O.m ? 38 : 52), y1 + 6]], 2.5, "ambar"); }
    K.asa("r2", x, y, { etiqueta: G.asas.r2, min: 20, max: 40, valor: V.r2, paso: 1, texto: llena(G.asas.r2V, { r: V.r2, v: cent(V.v), g: n(-V.r2 / 10) }), llama: !s.movio, inicia: () => { V.agarre = V.r2; }, mover: (dx) => pone(V.agarre + dx / D.px), poner: pone });
  }
  function asaDos(D) {
    const s = S(), y = Y(V.e2), pone = (v) => { s.movio = 1; V.e2 = M.limpio(K.lim(Math.round(v * 20) / 20, -.5, .5)); responde(); sucio = true; }; if (!s.movio) pista(D.xi, y, 1);
    K.asa("dos", D.xi, y, { etiqueta: G.asas.dos, min: -.5, max: .5, valor: V.e2, paso: .05, texto: llena(G.asas.dosV, { e: n2(V.e2), v: cent(V.v) }), llama: !s.movio, inicia: () => { V.agarre = V.e2; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone });
  }

  /* ── Paso 1: el seguidor, con la línea de la lección 2 ── */
  function seguidor() {
    const s = S(), m = O.m, ok = s.hecho || s.h, q = (f) => O.x + O.u * f, [g0, xs, a, b, xa, xb, xo, xn] = [.03, .11, .19, .35, .42, .54, .585, .66].map(q), c = xn + O.u * .17, f = c + O.u * .06, ys = O.ys, w = 3.5; ejes(null);
    for (const x of [a, b, xa, xb, xn, c]) raya([[x, O.y], [x, ys - (m ? 26 : 30)]], 1, "linea"); raya([[O.x, Y(0)], [O.x + O.u, Y(0)]], 1.75, "tinta");
    raya([[g0, Y(0)], [xs, Y(0)], [xs, Y(.5)], [a, Y(.5)]], w, "tinta"); raya([[a, Y(.5)], [b, Y(.5)]], w, "tinta"); raya([[b, Y(.5)], [xa, Y(.5)]], w, "tinta"); raya([[xa, Y(.5) - 8], [xa, Y(.5) + 8]], 3, "tinta"); letra("0.5 V", xs + 4, Y(.5) - (m ? 13 : 16), { b: 1, t: tl() });
    if (ok) { raya([[xb, Y(.5)], [xn, Y(.5)]], w, "tinta"); raya([[xn, Y(.5)], [c, Y(0)]], 4.5, "azul"); raya([[c, Y(0)], [f, Y(0)]], w, "tinta"); nodo(xo, Y(.5), "tinta", 6); letra("0.5 V", xo - 6, Y(.5) - (m ? 13 : 16), { b: 1, t: tl() }); } else { const y = Y(.27); raya([[xo, Y(0)], [xo, Y(.54)]], 2, "tenue", [2, 5]); K.punto(g, xo, y, 14, K.tono("fondo")); letra("?", xo, y, { al: "center", b: 1, t: 18 }); }
    const r = m ? 10 : 13; raya([[g0, ys], [a, ys]], 2.25, "tinta"); tierra(g0, ys); g.beginPath(); g.arc(xs, ys, r, 0, 7); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); raya([[xs + 2, ys], [xs + 7, ys]], 1.75, "tinta"); raya([[xs + 4.5, ys - 2.5], [xs + 4.5, ys + 2.5]], 1.75, "tinta"); raya([[xs - 7, ys], [xs - 3, ys]], 1.75, "tinta"); zigzag(a, b, ys, "tinta"); raya([[b, ys], [xa, ys]], 2.25, "tinta"); letra("30 kΩ", (a + b) / 2, ys + (m ? 17 : 22), { al: "center", t: tl() });
    const e = m ? 10 : 16, yc = ys + e, th = m ? 21 : 32, y2 = yc + th + (m ? 6 : 10); raya([[xb, yc], [xn, yc]], 2.25, "tinta"); raya([[xo, yc], [xo, y2], [xa - 11, y2], [xa - 11, yc + e], [xa, yc + e]], 2.25, "tinta"); g.beginPath(); g.moveTo(xa, yc - th); g.lineTo(xb, yc); g.lineTo(xa, yc + th); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); letra("+", xa + (m ? 8 : 12), ys, { al: "center", b: 1, t: 18 }); letra("−", xa + (m ? 8 : 12), yc + e, { al: "center", b: 1, t: 18 }); nodo(xo, yc);
    zigzag(xn, c, yc, "azul"); raya([[c, yc], [f, yc]], 2.25, "tinta"); tierra(f, yc); letra("10 kΩ", (xn + c) / 2, yc + (m ? 17 : 22), { al: "center", t: tl() }); letra(R.carga, (xn + c) / 2, yc - (m ? 16 : 20), { al: "center", b: 1, c: "azul", t: tl() });
    cuentas(s.hecho ? llena(R.i, { v: "50" }) : s.h ? llena(R.i, { v: "?" }) : "");
  }
  /* ── Pasos 2 y 3: el no inversor es la misma recta, apoyada en la punta de R1 ── */
  function noInversor(ok, metas) {
    const c = M.casos.recta, D = escala(c.r1, c.r2); ejes(D); segmento(D.xi, 0, D.xp, c.e, "azul"); if (ok) { segmento(D.xp, c.e, D.xo, 2, "guinda"); nodo(D.xo, Y(2), "guinda", 6); if (!metas) rotDer("v_sal = 2 V", D.xo, 2, true); } else incognita(D.xo, "v_sal");
    if (metas) for (const [v, s] of [[2, R.cerrar], [-2, R.abrir]]) { raya([[D.xi, Y(v)], [D.xo + (O.m ? 24 : 32), Y(v)]], 2, "tinta", [6, 5]); letra(s, D.xi + 4, Y(v) - (O.m ? 12 : 15), { b: 1, t: tl() }); }
    nodo(D.xi, Y(0), "tinta", 5); nodo(D.xp, Y(c.e), "azul", 6); letra("v_m = 0.5 V", D.xp + (O.m ? 4 : -4), Y(c.e) - (O.m ? 14 : 18), { al: "right", b: 1, c: "azul", t: tl() }); esquema(D, c, { noInv: 1 });
  }
  /* ── Pasos 12 y 13: dos rectas llegan al mismo apoyo ── */
  function sumador(o = {}) {
    const c = circuito(), D = escala(c.r1, c.r2, { mi: o.ancho ? (O.m ? 114 : 132) : O.m ? 86 : 96 }), m = vm(); ejes(D); apoyo(D.xp); segmento(D.xi, V.e, D.xp, m, "azul"); segmento(D.xi, V.e2, D.xp, m, "azul");
    nodo(D.xi, Y(V.e), "azul", 6); nodo(D.xi, Y(V.e2), "azul", 6); const x = D.xi - (o.asa ? 0 : 12), y2 = Y(V.e2) - Y(V.e); letra(`v_1 = ${n2(V.e)} V`, D.xi - 12, Y(V.e) - (Math.abs(y2) < 22 ? (o.asa ? 14 : 5) : 0), { al: "right", b: 1, c: "azul", t: tl() }); letra(`v_2 = ${n2(V.e2)} V`, x - (o.asa ? 24 : 0), Y(V.e2) + (Math.abs(y2) < 22 ? (o.asa ? 8 : 5) : 0), { al: "right", b: 1, c: "azul", t: tl() });
    if (o.oculto) incognita(D.xo, "v_sal"); else { segmento(D.xp, m, D.xo, V.v, "guinda"); nodo(D.xo, Y(V.v), "guinda", 6); rotDer(`v_sal = ${cent(V.v)} V`, D.xo, V.v, V.v > 0); }
    nodo(D.xp, Y(m), "tinta", O.m ? 5 : 6); letra("v_m = 0 V", D.xp + 12, Y(0) - (O.m ? 14 : 17), { b: 1, t: tl() }); esquema(D, c, { dos: 1 }); return D;
  }
  /* ── Paso 17: gráfica con los puntos que dio ngspice ── */
  function grafica() {
    const q = SIM.corridas[V.corrida], c = SIM.circuitos[q.circuito], m = O.m, suma = q.sale === "suma", T = V.corrida === 2 ? 9 : 2.5, cada = T > 5 ? 1 : .5, y1 = L.h - (m ? 26 : 60), x0 = O.x, x1 = L.w - (m ? 12 : 24), y0 = m ? 44 : 64, X = (t) => x0 + (x1 - x0) * t / 20, W = (v) => y0 + (y1 - y0) * (T - v) / (2 * T), salto = T > 5 ? 2 : (y1 - y0) / 10 < 16 ? 2 : 1;
    for (let k = -Math.floor(T / cada); k <= T / cada + 1e-6; k++) { const v = k * cada; raya([[x0, W(v)], [x1, W(v)]], 1, "linea"); if (k % salto === 0 && (T < 5 || !m || k % 4 === 0)) letra(n(v, 1), x0 - 8, W(v), { al: "right", c: "tenue", b: k === 0 }); } for (let t = 0; t <= 20; t += 5) { raya([[X(t), y0], [X(t), y1]], 1, "linea"); letra(n(t), X(t), y1 + 13, { al: "center", c: "tenue" }); }
    raya([[x0, W(0)], [x1, W(0)]], 1.75, "tinta"); raya([[x0, y0 - 4], [x0, y1]], 1.75, "tinta"); letra("V", x0 - 8, y0 - 14, { al: "right", c: "tenue" }); letra(R.tiempo, X(12.5), y1 + 13, { al: "center", c: "tenue" }); if (T > 5) for (const s of [8, -8]) raya([[x0, W(s)], [x1, W(s)]], 1.5, "tenue", [2, 4]);
    const tr = (k) => c.puntos.map((r) => [X(r[0]), W(r[k])]), ley = [[suma ? "v_1" : "v_entr", "azul", 3, , 1]]; if (suma) ley.push(["v_2", "azul", 2, [6, 4], 4]); if (V.corrida === 2) ley.push(["v_m", "tinta", 2.5, [2, 4], 2]); ley.push(["v_sal", "guinda", 4.5, , suma ? 5 : 3]);
    let x = x0 + 8; const yl = y0 - (m ? 24 : 34); for (const [s, k, w, d, col] of ley) { raya(tr(col), w, k, d); raya([[x, yl], [x + 22, yl]], w, k, d); letra(s, x + 28, yl, { t: tl(), b: 1, c: k }); x += m ? 74 : 92; }
    const v = c[q.sale]; raya([[X(2.5), y0], [X(2.5), y1]], 1.25, "tenue", [4, 4]); nodo(X(2.5), W(v), "guinda", 5); letra(`${n2(v)} V`, X(2.5) + (m ? 26 : 34), W(v) - (T > 5 ? 14 : 0), { b: 1, t: tl(), c: "guinda" });
  }
  function montajes() {
    const m = O.m, y1 = m ? 62 : 120, y2 = L.h * (m ? .58 : .6), D1 = escala(10, 40), D2 = escala(10, 20, { mi: m ? 60 : 70 }); for (const [s, y] of [[R.c1, y1], [R.c2, y2]]) letra(s, O.x - (m ? 24 : 24), y - (m ? 42 : 60), { c: "tenue", t: tl() });
    const r = V.r2; V.r2 = 40; esquema(D1, M.casos.base, { ys: y1 }); V.r2 = 20; esquema(D2, M.casos.suma, { ys: y2, dos: 1 }); V.r2 = r;
  }

  const E = {
    repaso() { seguidor(); },
    recta() { noInversor(S().hecho); cuentas(); },
    necesidad() { noInversor(true, true); cuentas(); },
    jala() { const s = S(), D = balancin({ libre: 1, suelto: 1, asa: "s", sal: s.hecho ? "" : "v_sal", union: `v_m = ${cent(vm())} V` }); cuentas(...compara()); asaSalida(D); },
    conecta() { const s = S(), an = V.corre || s.hecho; if (quieto && s.hecho) { const D = escala(10, 40); raya([[D.xi, Y(.5)], [D.xo, Y(M.SUELTA)]], 2, "tenue", [6, 5]); } balancin({ libre: !s.hecho, suelto: !an, union: s.hecho ? `${R.virtual}: 0 V` : `v_m = ${cent(vm())} V`, sal: s.hecho || !an ? "" : "v_sal" }); cuentas(...compara()); },
    balancin() { const s = S(), D = balancin({ union: "v_m = 0 V", asa: s.op && "e" }); cuentas(); if (s.op) asaEntrada(D, -1, 1, .05); },
    union() { const s = S(); balancin({ union: "v_m = 0 V", i: 1, soloR1: !s.hecho }); cuentas(s.hecho ? `R1: 50 µA · R2: 50 µA` : "R1: 50 µA"); },
    metodo() { const s = S(), k = s.k || 0, D = balancin({ oculto: k < 4, asa: s.hecho && "s", union: "v_m = 0 V", i: k > 1 ? 1 : 0, soloR1: k < 3, viva: k === 1 || k === 2 ? 1 : k === 3 ? 2 : 0 }); cuentas(s.hecho ? `<b>G = −${V.r2}/10 = ${n(-V.r2 / 10)}</b>` : k > 1 && llena(R.i, { v: "50" })); if (s.hecho) asaR2(D); },
    completa() { const s = S(), ok = s.hecho; balancin({ oculto: !ok, union: "v_m = 0 V", i: s.h || ok ? 1 : 0 }); cuentas(llena(R.i, { v: s.h || ok ? "30" : "?" })); },
    elige() {
      const c = circuito(), ok = S().hecho; if (!ok) raya([[O.x, Y(c.meta)], [O.x + O.u, Y(c.meta)]], 2, "tinta", [6, 5]); balancin({ tapa: !ok, union: "v_m = 0 V", sal: ok ? "" : 0, i: ok ? 1 : 0 }); if (!ok) letra(llena(R.quieres, { v: n(c.meta) }), O.x + 8, Y(c.meta) - (O.m ? 12 : 15), { b: 1, t: tl() });
      cuentas(ok ? llena(R.i, { v: uA(c.e, c.r1) }) : "");
    },
    limite() {
      const c = circuito(), ok = S().hecho, m = vm(), id = M.ideal(V.e, c.r1, c.r2), pasa = Math.abs(id) > 8.001; for (const v of [8, -8]) raya([[O.x, Y(v)], [O.x + O.u, Y(v)]], 1.75, "tinta", [3, 4]);
      if (ok && pasa) { const D = escala(c.r1, c.r2); raya([[D.xi, Y(V.e)], [D.xo, Y(id)]], 2, "tenue", [6, 5]); } const D = balancin({ oculto: !ok, soloEntr: !ok, asa: ok && "e", union: ok ? `v_m = ${cent(m)} V` : "" });
      letra(R.limite, O.x + 6, Y(-8) + (O.m ? 11 : 14), { c: "tenue" }); letra(R.limite, O.x + 6, Y(8) - (O.m ? 11 : 14), { c: "tenue" });
      if (ok) { cuentas(pasa ? llena(R.pide, { v: n2(id) }) : `v_m = ${cent(m)} V`, pasa && !O.m && R.tope); asaEntrada(D, Math.min(0, c.e), Math.max(0, c.e), .25); } else cuentas();
    },
    suma() { const s = S(); sumador({ oculto: !s.hecho }); cuentas(llena(R.i12, { a: s.h || s.hecho ? "50" : "?", b: s.h || s.hecho ? "20" : "?", c: s.h || s.hecho ? "70" : "?" })); },
    aparte() { const s = S(), D = sumador({ ancho: 1, asa: !!s.op }); cuentas(llena(R.i12, { a: s.op ? "50" : "50", b: uA(V.e2, 10), c: uA(V.e + V.e2, 10) })); if (s.op) asaDos(D); },
    ejercicio1() { const c = circuito(), ok = S().hecho; balancin({ oculto: !ok, i: ok ? -1 : 0 }); cuentas(ok && llena(R.i, { v: uA(-c.e, c.r1) })); },
    ejercicio2() { const c = circuito(), ok = S().hecho, D = balancin({ oculto: !ok, i: ok ? 1 : 0 }); cuentas(ok && llena(R.i, { v: uA(c.e, c.r1 + c.rf) })); return D; },
    recuerda() { if (S().hecho) { balancin({ union: `${R.virtual}: 0 V` }); } else { ejes(null); letra(R.oculta, O.x + O.u / 2, Y(1), { al: "center", c: "tenue", t: tl() }); } cuentas(); },
    simulador() { cuentas(); if (S().hecho) grafica(); else montajes(); },
    fin() { balancin({ union: `${R.virtual}: 0 V`, i: 1 }); cuentas(llena(R.i, { v: "50" })); }
  };
  function dibujar() { if (!O.u) return; cajas = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { const dt = K.lim((ahora - previo) / 1000 || 0, 0, .05); previo = ahora; if (V.corre) animar(dt); if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: el mismo balancín, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, ap = l("M22 41L16 51H28Z", "tinta", 2), pt = (x, y, c) => `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--${c})"/>`, eje = l("M4 40H62", "tenue", 1.25), bal = l("M8 26L22 40", "azul", 3.5) + l("M22 40L58 76", "guinda", 3.5) + pt(22, 40, "tinta");
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      conexion: l("M4 24H8M20 24H28M52 24H58V50H48", "tinta", 2) + l("M8 24l2-4 4 8 4-8 2 4", "azul", 2.5) + l("M28 24l2-4 4 8 4-8 4 8 4-8 2 4H52", "guinda", 2.5) + l("M24 24V42H32M30 36V64L48 50ZM30 58H22V66M16 66H28M19 70H25", "tinta", 2),
      virtual: eje + ap + bal + `<circle cx="22" cy="40" r="8" stroke="var(--tinta)" stroke-width="1.5"/>`, cuenta: eje + ap + bal + l("M8 26V40M58 40V76", "tenue", 1.5, "3 3"), suma: eje + l("M8 14L22 40M8 30L22 40", "azul", 3) + l("M22 40L50 80", "guinda", 4) + ap + pt(22, 40, "tinta"), tope: eje + ap + l("M4 74H62", "tinta", 1.5, "3 3") + l("M8 14L22 30", "azul", 3.5) + l("M22 30L60 74", "guinda", 3.5) + pt(22, 30, "tinta") }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza(s) { let a = previo; for (let k = 0; k < s * 60; k++) cuadro((a += 1000 / 60), true); dibujar(); previo = performance.now(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
