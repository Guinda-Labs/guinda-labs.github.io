/* La lección: «una sola recta». La altura es el voltaje y el largo es la resistencia. La misma corriente cruza R, R_G y R:
   la recta pasa por v_1 y v_2 en los extremos de R_G y llega a las dos salidas, v_a y v_b.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l5", { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id);
  const V = { v1: 1, v2: 1.4, rg: 10, agarre: 0, corrida: 0, r: [-1, 3] }, CAJA = ["juntas", "metodo", "ejercicio", "recuerda", "paraque", "fin"];
  const circuito = () => (p().id === "recuerda" && S().hecho ? M.casos.abierta : M.casos[clave()] || M.casos.base), vivo = () => ({ ...circuito(), v1: V.v1, v2: V.v2, rg: V.rg });

  /* ── Pasos ── */
  function entrar() { const c = circuito(); V.r = M.RANGO[clave()]; V.corrida = 0; V.v1 = c.v1; V.v2 = c.v2; V.rg = c.rg; V.agarre = 0; document.body.dataset.paso = p().id; sucio = true; if (O.u) medir(); }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  const falta = () => { const s = S(), id = p().id; if (s.hecho || s.op) return false; if (id === "techo") return (s.hi ?? 0) < 6; const pide = { empina: 8, juntas: 1 }[id]; return !!pide && (s.hi ?? 0) - (s.lo ?? 0) < pide; };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.rg, T.pico, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.rg)}${td(q.pico)}${td(q.mide)}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(cent(SIM.corridas[k][k === 2 ? "vb" : "salida"]) + " V", "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}${(s.hecho || s.k > 1) && ["metodo", "simulador"].includes(q.id) || (s.hecho && q.id === "cabe") ? " fuera" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.huecos && s.h) h += par([q.huecos[0].bien]);
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    if (q.opciones) { const no = falta(); return h + `<ul class="opciones${q.corto ? " corto" : ""}">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}" ${no ? 'aria-disabled="true"' : ""}><span>${o.t}</span></button></li>`).join("")}</ul>`; }
    return h + campo();
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "seguidores" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/instrumentacion.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (q.cuenta && (s.k || 0) < q.cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|Ω|µA|mA|A|V|mV|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.AVΩ)]) ([÷·+−]) (?=[\d(])/g, "\u00a0$1\u00a0").replace(/lección (\d)/g, "lección\u00a0$1").replace(/(v_[2b]) − (v_[1a])/g, "$1\u00a0−\u00a0$2").replace(/(entradas?) ([+−])/g, "$1\u00a0$2").replace(/([vR])_(sal|1|2|a|b|G)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => ["recuerda", "paraque"].includes(p().id) && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, F = G.figura, s = S(), c = vivo(), ok = s.hecho, e = M.etapa(c), d = (...x) => x.filter(Boolean).join(" "), que = (q) => !ok && llena(F.falta, { q });
    const rec = llena(F.recta, { r: n(c.r), g: n(c.rg), a: cent(c.v1), b: cent(c.v2) }), sal = llena(F.salidas, { x: cent(e.a), y: cent(e.b) }), rep = (m) => llena(F.reparto, { r: n(c.r), a: n(c.v1), b: n(c.v2), m });
    const cen = llena(F.centro, { c: n((c.v1 + c.v2) / 2), s: n(c.v2 - c.v1, 2) });
    const t = { repaso: () => d(F.repaso, que(F.vsal)), seguidores: () => d(F.seguidores, ok ? sal : que(F.sep)), puente: () => d(rec, ok ? sal : que(F.enRG)), empina: () => d(rec, sal), juntas: () => d(rec, sal), techo: () => d(rec, sal), metodo: () => d(rec, s.k > 2 && sal), completa: () => d(rec, ok ? sal : que(s.h ? F.vb : F.sep)), alreves: () => (ok ? d(rec, sal) : d(rep("2.4"), que(F.rg))), elige: () => (ok ? d(rec, sal) : d(rep(dato().m), que(F.rg))), cabe: () => (ok ? d(rec, sal) : d(cen, s.k > 1 && que(F.gan))), decide: () => (ok ? d(rec, sal) : d(cen, que(F.gan))), ejercicio: () => d(rec, ok ? sal : que(F.vsal)), recuerda: () => (ok ? d(F.simAntes, sal) : F.oculta), paraque: () => (ok ? d(rec, sal) : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes), fin: () => d(rec, sal) };
    $("figura").setAttribute("aria-label", t[id]());
  }

  /* ── Respuestas ── */
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; lograr(); return actualiza(); }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false; if (q.huecos && !s.h) { s.h = 1; s.ay = 0; entrar(); actualiza(); $("in-" + hueco().campo.k).focus({ preventScroll: true }); return; }
    lograr(); entrar(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) { if (falta()) s.antes = 1; else { s.op = o; if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; if (tapadas.includes(q.id)) entrar(); } actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input") || $("seguir")).focus({ preventScroll: true }); sig?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });
  const tapadas = ["paraque"];

  /* ── Medidas ── y0: abajo de la gráfica; ys: la serie R–R_G–R; yc: los amplificadores; y2: las entradas; y3: el diferencial */
  let O = {}, cajas = [], segs = [], sucio = true, previo = 0;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 40 : 54, u = L.w - x - (m ? 6 : 10), y = m ? 28 : 44, caja = CAJA.includes(p().id), y0 = L.h - (caja ? (m ? 162 : 250) : m ? 142 : K.lim(L.h * .38, 214, 250)), ys = y0 + (m ? 30 : 44), yc = ys + (m ? 33 : 46), q = m ? 9 : 14, y2 = yc + q + (m ? 18 : 24);
    O = { m, x, u, y, y0, ys, yc, q, y2, y3: y2 + (m ? 12 : 18), fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${O.y2 + 32}px);width:${u}px`; sucio = true; dibujar();
  }
  const Y = (v) => O.y0 - (O.y0 - O.y) * (v - V.r[0]) / (V.r[1] - V.r[0]), raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /([vR])_(sal|1|2|a|b|G)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
    for (const r of tr) { fuente(r[1] ? sub : t, o.b); r[2] = g.measureText(r[0]).width; a += r[2]; } return { t, sub, tr, a };
  }
  const caja = (s, x, y, o, q) => { let x0 = o.al === "right" ? x - q.a : o.al === "center" ? x - q.a / 2 : x; x0 = Math.min(x0, L.w - q.a - 2); return { s, x: x0, y: y - q.t * .5, w: q.a, h: q.t }; };
  function letra(s, x, y, o = {}) {
    const q = mide(s, o), k = caja(s, x, y, o, q); cajas.push(k); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (const paso of [0, 1]) { let xx = k.x; for (const r of q.tr) { fuente(r[1] ? q.sub : q.t, o.b); const yy = y + (r[1] ? q.t * .28 : 0); if (!paso) { g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.strokeText(r[0], xx, yy); } else { g.fillStyle = K.tono(o.c || "tinta"); g.fillText(r[0], xx, yy); } xx += r[2]; } } return k;
  }
  /* Rótulo sin encimar: prueba lugares en orden y toma el primero que no pisa rectas, puntos ni otros rótulos. */
  function coloca(s, lugares, o = {}) {
    const q = mide(s, o); let mejor = null, costo = Infinity;
    lugares.forEach(([x, y, al], k) => {
      const c = caja(s, x, y, { al }, q), a = { x0: c.x - 3, y0: c.y - 3, x1: c.x + c.w + 3, y1: c.y + c.h + 3 }; let z = k * .05; if (a.x0 < O.x - 4 || a.y0 < 14 || a.x1 > L.w || a.y1 > O.y0 + 4) z += 40;
      for (const r of cajas) if (a.x0 < r.x + r.w && r.x < a.x1 && a.y0 < r.y + r.h && r.y < a.y1) z += 20;
      for (const [x0, y0, x1, y1] of segs) for (let j = 0; j <= 24; j++) { const X = x0 + (x1 - x0) * j / 24, Yy = y0 + (y1 - y0) * j / 24; if (X > a.x0 && X < a.x1 && Yy > a.y0 && Yy < a.y1) z += 1; }
      if (z < costo) { costo = z; mejor = [x, y, al]; }
    }); return letra(s, mejor[0], mejor[1], { ...o, al: mejor[2] });
  }
  const nodo = (x, y, c = "tinta", r = 4) => { K.punto(g, x, y, r, K.tono(c)); segs.push([x - r, y, x + r, y]); }, borne = (x, y) => { K.punto(g, x, y, 5, K.tono("tinta")); K.punto(g, x, y, 3, K.tono("fondo")); };
  function tierra(x, y) { raya([[x, y], [x, y + 8]], 2.25, "tinta"); [10, 6, 2.5].forEach((w, k) => raya([[x - w, y + 8 + k * 4], [x + w, y + 8 + k * 4]], 2, "tinta")); }


  /* ── La escala: x crece con la resistencia, desde v_a hasta v_b ── */
  function escala(c, tot) { const mg = O.m ? 24 : 34, xa = O.x + mg, xo = O.fin - mg, rg = Number.isFinite(c.rg) ? c.rg : 10, px = (xo - xa) / (tot || 2 * c.r + rg), x1 = xa + c.r * px, x2 = x1 + rg * px; return { px, xa, x1, x2, xb: x2 + c.r * px, xc: (x1 + x2) / 2 }; }
  function ejes(D, columnas) {
    const [a, b] = V.r, an = b - a, alto = O.y0 - O.y, c = an <= 3 ? .25 : an <= 7 ? .5 : an <= 10 ? 1 : 2, cada = alto * c / an < 20 ? 2 : 1, fin = O.fin;
    for (let k = Math.ceil(a / c - 1e-6); k <= b / c + 1e-6; k++) { const v = k * c, y = Y(v), may = k % cada === 0; g.save(); g.lineWidth = 1; g.strokeStyle = may ? K.tono("tenue", .38) : K.tono("linea", .8); g.beginPath(); g.moveTo(O.x, y); g.lineTo(fin, y); g.stroke(); g.restore(); if (may) { raya([[O.x - 5, y], [O.x, y]], 1.25, "tenue"); if (k) letra(n(v, 2), O.x - 9, y, { al: "right", c: "tenue" }); } }
    if (D && columnas) { for (let k = 0; D.xa + k * 10 * D.px <= fin; k++) { const x = D.xa + k * 10 * D.px; g.save(); g.lineWidth = 1; g.strokeStyle = K.tono("linea", .8); g.beginPath(); g.moveTo(x, O.y); g.lineTo(x, O.y0); g.stroke(); g.restore(); } letra(R.columna, fin, O.y - 16, { al: "right", c: "tenue" }); }
    if (D) for (const x of [D.xa, D.x1, D.x2, D.xb]) raya([[x, O.y0], [x, O.ys - (O.m ? 24 : 32)]], 1, "linea");
    raya([[O.x, O.y - 6], [O.x, O.y0]], 1.75, "tinta"); if (a <= 0) { raya([[O.x - 6, Y(0)], [fin, Y(0)]], 1.75, "tinta"); segs.push([O.x, Y(0), fin, Y(0)]); letra("0", O.x - 9, Y(0), { al: "right", b: 1 }); } letra("V", O.x - 9, O.y - 16, { al: "right", c: "tenue" });
  }
  function segmento(a, va, b, vb, c, w = 4.5) { raya([[a, Y(va)], [b, Y(vb)]], w, c); segs.push([a, Y(va), b, Y(vb)]); }
  function tope() { const y = Y(8); raya([[O.x, y], [O.fin, y]], 2, "tinta", [6, 5]); segs.push([O.x, y, O.fin, y]); letra(R.limite, O.x + 8, y - (O.m ? 10 : 13), { b: 1, t: tl() }); }

  /* ── Símbolos ── */
  function zig(p0, p1, c, z = O.m ? 5 : 7) { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 9 : 14), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 16 : 22))), pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)]; for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z)); q.push(pt(l - q0, 0), p1); raya(q, 2.5, c); }
  /* Amplificador con la base en x; s = 1 apunta a la derecha, −1 a la izquierda. arriba: el signo de la entrada de arriba. */
  function amp(x, y, s, arriba = "−", w = O.m ? 30 : 44, h = O.m ? 18 : 27, q = O.q) { g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + s * w, y); g.lineTo(x, y + h); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); const abajo = arriba === "−" ? "+" : "−"; for (const [t, yy] of [[arriba, y - q], [abajo, y + q]]) { fuente(O.m ? 14 : 18, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x + s * (O.m ? 7 : 11), yy); } return x + s * w; }
  function flecha(x, y, s) { const l = O.m ? 6 : 8; g.beginPath(); g.moveTo(x + s * l, y); g.lineTo(x - s * l, y - l); g.lineTo(x - s * l, y + l); g.closePath(); g.lineWidth = 5; g.strokeStyle = K.tono("fondo"); g.stroke(); g.fillStyle = K.tono("tinta"); g.fill(); }

  /* ── La primera etapa, alineada con la recta. o: nombres (sin valores), tapa («R_G = ?»), corriente, sal (texto de v_sal: dibuja el diferencial) ── */
  function esquema(D, c, o = {}) {
    const { m, ys, yc, q, y2, y3 } = O, na = m ? 14 : 20, z = { al: "center", t: tl(), b: 1 }, cable = (...a) => raya(a, 2.25, "tinta"), con = o.sal !== undefined;
    zig([D.xa, ys], [D.x1, ys], "guinda"); if (!o.abierta) zig([D.x1, ys], [D.x2, ys], "tinta"); else { cable([D.x1, ys], [D.x1 + 8, ys]); cable([D.x2 - 8, ys], [D.x2, ys]); } zig([D.x2, ys], [D.xb, ys], "azul");
    if (o.corriente) for (const [a, b] of [[D.xa, D.x1], [D.x1, D.x2], [D.x2, D.xb]]) flecha((a + b) / 2, ys, c.v2 > c.v1 ? -1 : 1);
    const val = (s, r) => (o.nombres ? s : `${s} = ${r} kΩ`), tg = o.abierta ? "" : o.tapa ? "R_G = ?" : val("R_G", n(c.rg)), tr = val("R", n(c.r)), ag = mide(tg, z).a / 2, ar = mide(tr, z).a / 2, hueco = ag + ar + 8;
    if (tg) letra(tg, D.xc, ys - na, z); letra(tr, Math.min((D.xa + D.x1) / 2, D.xc - hueco), ys - na, { ...z, c: "guinda" }); letra(tr, Math.max((D.x2 + D.xb) / 2, D.xc + hueco), ys - na, { ...z, c: "azul" });
    for (const [x, xe, s, v, sale, col] of [[D.x1, D.xa, -1, "v_1", "v_a", "guinda"], [D.x2, D.xb, 1, "v_2", "v_b", "azul"]]) {
      const bx = x + s * (m ? 12 : 18), lado = s < 0 ? "right" : "left"; cable([x, ys], [x, yc - q], [bx, yc - q]); cable([bx, yc + q], [x, yc + q], [x, y2]); const pt = amp(bx, yc, s); cable([pt, yc], [xe, yc], [xe, ys]); nodo(x, ys, "tinta", 3.5); nodo(xe, ys, "tinta", 3.5); borne(x, y2); letra(v, x + s * 10, y2, { al: lado, b: 1, t: tl(), c: col });
      if (con) { const yb = y3 + (m ? 11 : 15); cable([xe, yc], [xe, yb], [D.medio + s * O.wb / 2, yb]); nodo(xe, yc, "tinta", 3.5); letra(sale, xe + s * 7, yc + (m ? 16 : 22), { al: lado, b: 1, t: tl(), c: col }); }
      else { const xt = xe + s * (m ? 13 : 20); cable([xe, ys], [xt, ys]); borne(xt, ys); letra(sale, xe + s * 7, ys + (m ? 17 : 22), { al: lado, b: 1, t: tl(), c: col }); }
    }
    if (con) { const h = m ? 22 : 30, x = D.medio - O.wb / 2, yb = y3 + h / 2; g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.strokeRect(x, y3, O.wb, h); letra("−", x + 10, yb, { ...z, t: m ? 14 : 18 }); letra("+", x + O.wb - 10, yb, { ...z, t: m ? 14 : 18 }); letra(m ? R.difcorto + (R.dif.replace(R.difcorto, "")) : R.dif, D.medio, yb, { al: "center", t: tl() }); const yo = y3 + h + (m ? 11 : 14); cable([D.medio, y3 + h], [D.medio, yo]); borne(D.medio, yo); letra(o.sal, D.medio + 11, yo + 2, { b: 1, t: tl() }); }
  }

  /* ── La recta ── o: ver ("puntos", "rg", "todo"), cotas, gris (la recta inicial), tope, tot, caja (v_sal), asa, sinValores */
  function recta(o = {}) {
    const c = o.nombres ? { ...vivo(), r: 20, rg: 10 } : vivo(), e = M.etapa(c), D = escala(c, o.tot), ver = o.ver || "todo", f = O.m ? 15 : 19, no = { b: 1, t: tl() }, todo = ver === "todo", sube = c.v2 >= c.v1; D.medio = (D.xa + D.xb) / 2; O.wb = O.m ? 196 : 250;
    ejes(D, !o.nombres); if (o.tope) tope();
    if (o.gris) { const z = circuito(), q = escala(z, o.tot), w = M.ideal(z); raya([[q.xa, Y(w.a)], [q.xb, Y(w.b)]], 3, "linea"); }
    if (o.cotas) { const [x0, y0, x1, y1] = [D.xa, Y(e.a), D.xb, Y(e.b)]; raya([[x0, y0], [x1, y0]], 1.5, "tenue", [2, 4]); if (Math.abs(y1 - y0) > 12) raya([[x1, y0], [x1, y1]], 2, "tinta", [3, 4]); }
    if (ver !== "puntos") { if (todo) segmento(D.xa, e.a, D.x1, e.n1, "guinda"); segmento(D.x1, e.n1, D.x2, e.n2, "tinta"); if (todo) segmento(D.x2, e.n2, D.xb, e.b, "azul"); }
    if (o.cotaRG) { const y = Y(c.v1); raya([[D.x1, y], [D.x2, y]], 1.5, "tenue", [2, 4]); raya([[D.x2, y], [D.x2, Y(c.v2)]], 2, "tinta", [3, 4]); }
    const lejos = Math.abs(e.n2 - c.v2) > .03; if (lejos) { raya([[D.x2, Y(e.n2)], [D.x2, Y(c.v2)]], 1.5, "tenue", [2, 3]); nodo(D.x2, Y(e.n2), "tinta", 4); }
    if (todo) { nodo(D.xa, Y(e.a), "guinda", 6); nodo(D.xb, Y(e.b), "azul", 6); } nodo(D.x1, Y(c.v1), "guinda", 6); if (lejos) borne(D.x2, Y(c.v2)); else nodo(D.x2, Y(c.v2), "azul", 6);
    const cen = (c.v1 + c.v2) / 2; if (o.centro) { nodo(D.xc, Y(cen), "tinta", 5); }
    if (o.asa) segs.push([D[o.asa] - 20, Y(o.asa === "xc" ? cen : c.v2), D[o.asa] + 20, Y(o.asa === "xc" ? cen : c.v2)]);
    if (o.asa && !S().movio) { const y = Y(o.asa === "xc" ? cen : c.v2); if (o.lados) segs.push([D.x2 - 44, y, D.x2 + 44, y]); else segs.push([D[o.asa], y - 44, D[o.asa], y + 44]); }
    const h = o.asa ? (O.m ? 26 : 29) : f, u = sube ? 1 : -1, y1 = Y(c.v1), y2 = Y(c.v2), ya = Y(e.a), yb = Y(e.b);
    coloca(`v_1 = ${n(c.v1, 2)} V`, [[D.x1 - 8, y1 - u * f, "right"], [D.x1 + 6, y1 + u * h], [D.x1 + 14, y1 + u * h * 1.2], [D.x1 - 26, y1 - u * h * .7, "right"], [D.x1 - 12, y1 - u * h * 1.5, "right"], [D.x1 + 10, y1 + u * h * 1.7]], { ...no, c: "guinda" });
    coloca(`v_2 = ${n(c.v2, 2)} V`, [[D.x2 + 8, y2 + u * (o.asa === "x2" ? h : f)], [D.x2 - 6, y2 - u * h, "right"], [D.x2 + 26, y2 + u * h * .7], [D.x2 - 14, y2 - u * h * 1.2, "right"], [D.x2 + 12, y2 + u * h * 1.5], [D.x2 - 10, y2 - u * h * 1.7, "right"]], { ...no, c: "azul" });
    if (todo) { coloca(`v_a = ${cent(e.a)} V`, [[D.xa - 6, ya - u * f], [D.xa - 6, ya + u * f], [D.xa + 14, ya + u * f * .6], [D.xa - 6, ya - u * f * 1.6], [D.xa - 6, ya + u * f * 1.7]], { ...no, c: "guinda" }); coloca(`v_b = ${cent(e.b)} V`, [[D.xb + 8, yb - u * f, "right"], [D.xb + 8, yb + u * f, "right"], [D.xb - 14, yb - u * f * .6, "right"], [D.xb + 8, yb - u * f * 1.6, "right"], [D.xb + 8, yb + u * f * 1.7, "right"]], { ...no, c: "azul" }); }
    if (o.centro) coloca(llena(R.centro, { v: cent(cen) }), [[D.xc + 14, Y(cen) + f * 2.2], [D.xc + 14, Y(cen) + f * 2.8], [D.xc + 40, Y(cen) + f * 2.6]], no);
    esquema(D, c, o); return D;
  }

  /* ── Barra: el voltaje de salida repartido entre las tres resistencias, cuando aún falta R_G ── */
  function barra(k, meta) {
    const c = circuito(), e = M.ideal(c), D = escala({ r: 20, rg: 10 }), m = O.m, x = O.x + O.u * .5, w = m ? 15 : 20, t = { b: 1, t: tl() }; ejes(null); D.medio = D.xc; for (const q of [D.xa, D.x1, D.x2, D.xb]) raya([[q, O.y0 + 4], [q, O.ys - (m ? 24 : 32)]], 1, "linea");
    for (const [a, b, col] of [[e.a, c.v1, "guinda"], [c.v1, c.v2, "tinta"], [c.v2, e.b, "azul"]]) { g.fillStyle = K.tono(col); g.fillRect(x - w, Y(b) + 1, 2 * w, Y(a) - Y(b) - 2); }
    const xd = x + w + (m ? 10 : 14), xi = x - w - (m ? 14 : 20), mitad = (a, b) => (Y(a) + Y(b)) / 2, mr = k > 1 ? `R: ${n(e.b - c.v2, 2)} V` : "R"; letra(mr, xd, mitad(e.a, c.v1), { ...t, c: "guinda" }); letra(k > 0 ? `R_G: ${n(c.v2 - c.v1, 2)} V` : "R_G", xd, mitad(c.v1, c.v2), t); letra(mr, xd, mitad(c.v2, e.b), { ...t, c: "azul" });
    for (const v of [e.a, e.b]) raya([[xi - 6, Y(v)], [xi + 6, Y(v)]], 2, "tinta"); raya([[xi, Y(e.a)], [xi, Y(e.b)]], 2, "tinta"); letra(llena(R.quieres, { v: meta }), xi - 10, mitad(e.a, e.b), { ...t, al: "right" });
    esquema(D, c, { tapa: 1 }); cuentas(R.tapa);
  }
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Asas: lo ámbar se arrastra ── */
  const pxV = () => (O.y0 - O.y) / (V.r[1] - V.r[0]), punta = (x, y, s, lado) => { const l = O.m ? 15 : 20, q = (a, b) => (lado ? [x + b * s, y + a] : [x + a, y + b * s]); raya([q(0, 21), q(0, 21 + l)], 2.5, "ambar", [1, 6]); raya([q(-6, 15 + l), q(0, 22 + l), q(6, 15 + l)], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); }, suelta = () => { if (p().opciones && !S().hecho) actualiza(); else pintar(); };
  function asaCentro(D, min, max) {
    const s = S(), c = circuito(), sep = c.v2 - c.v1, ini = (c.v1 + c.v2) / 2, v = (V.v1 + V.v2) / 2, y = Y(v), e = M.etapa(vivo()); if (!s.movio) for (const q of [1, -1]) punta(D.xc, y, q);
    const pone = (w) => { w = K.lim(Math.round(w * 20) / 20, min, max); V.v1 = M.limpio(w - sep / 2); V.v2 = M.limpio(w + sep / 2); recorre(w, ini); describir(); sucio = true; };
    K.asa("centro", D.xc, y, { etiqueta: G.asas.centro, min, max, valor: v, paso: .1, texto: llena(G.asas.centroV, { a: cent(V.v1), b: cent(V.v2), x: cent(e.a), y: cent(e.b) }), llama: !s.movio, inicia: () => { V.agarre = (V.v1 + V.v2) / 2; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone, suelta });
  }
  function asaRG(D, min, max) {
    const s = S(), y = Y(V.v2); if (!s.movio) for (const q of [1, -1]) punta(D.x2, y, q, 1);
    const pone = (r) => { V.rg = K.lim(Math.round(r), min, max); recorre(V.rg, circuito().rg); describir(); sucio = true; };
    K.asa("rg", D.x2, y, { etiqueta: G.asas.rg, min, max, valor: V.rg, paso: 1, texto: llena(G.asas.rgV, { r: V.rg, v: cent(M.etapa(vivo()).sep) }), llama: !s.movio, inicia: () => { V.agarre = V.rg; }, mover: (dx) => pone(V.agarre + dx / D.px), poner: pone, suelta });
  }
  function asaDos(D, min, max) {
    const s = S(), y = Y(V.v2); if (!s.movio) for (const q of [1, -1]) punta(D.x2, y, q);
    const pone = (v) => { V.v2 = M.limpio(K.lim(Math.round(v * 20) / 20, min, max)); recorre(V.v2, circuito().v2); describir(); sucio = true; };
    K.asa("dos", D.x2, y, { etiqueta: G.asas.dos, min, max, valor: V.v2, paso: .05, texto: llena(G.asas.dosV, { b: cent(V.v2), v: cent(M.etapa(vivo()).sep) }), llama: !s.movio, inicia: () => { V.agarre = V.v2; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone, suelta });
  }

  function tiempo(o) {
    const { r, x1, y0, y1, tf, c } = o, x0 = O.x, X = (t) => x0 + (x1 - x0) * t / tf, W = (v) => y1 - (y1 - y0) * (v - r[0]) / (r[1] - r[0]), salto = (y1 - y0) * c / (r[1] - r[0]) < 18 ? 2 : 1;
    for (let k = Math.ceil(r[0] / c - 1e-6); k <= r[1] / c + 1e-6; k++) { raya([[x0, W(k * c)], [x1, W(k * c)]], 1, "linea"); if (k % salto === 0) letra(n(k * c, 2), x0 - 8, W(k * c), { al: "right", c: "tenue", b: k === 0 }); }
    for (let t = 0; t <= tf; t += 5) { raya([[X(t), y0], [X(t), y1]], 1, "linea"); if (tf <= 20 || t % 10 === 0) letra(n(t), X(t), y1 + 13, { al: "center", c: "tenue" }); } letra(R.tiempo, X(tf > 20 ? 25 : 17.5), y1 + 13, { al: "center", c: "tenue" });
    raya([[x0, W(0)], [x1, W(0)]], 1.75, "tinta"); raya([[x0, y0 - 4], [x0, y1]], 1.75, "tinta"); letra("V", x0 - 8, y0 - 16, { al: "right", c: "tenue" });
    let x = x0 + 8; for (const [s, col, w, d, pts] of o.curvas) { raya(pts.map((q) => [X(q[0]), W(q[1])]), w, col, d); const yl = o.yl; raya([[x, yl], [x + 22, yl]], w, col, d); const k = letra(s, x + 28, yl, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 14 : 20); } return { X, W };
  }
  /* ── Pasos 1 y 2: solo alturas, entradas a la izquierda y salidas a la derecha ── */
  function alturas(xi, xo, salen) {
    const c = circuito(), f = O.m ? 14 : 18, t = { b: 1, t: tl() }; ejes(null); for (const x of [xi, xo]) raya([[x, O.y], [x, O.y0]], 1, "linea"); letra(R.entradas, xi, O.y - 16, { al: "center", c: "tenue" }); letra(R.salidas, xo, O.y - 16, { al: "center", c: "tenue" });
    nodo(xi, Y(c.v1), "guinda", 6); nodo(xi, Y(c.v2), "azul", 6); letra(`v_1 = ${n(c.v1)} V`, xi + 12, Y(c.v1) + f, { ...t, c: "guinda" }); letra(`v_2 = ${n(c.v2)} V`, xi + 12, Y(c.v2) - f, { ...t, c: "azul" });
    for (const [v, s, col, de, k] of salen) { if (de !== undefined) raya([[xi, Y(de)], [xo, Y(v)]], 2, col, [3, 5]); nodo(xo, Y(v), col, 6); letra(`${s} = ${cent(v)} V`, xo + (O.m ? 24 : 30), Y(v) + k * f, { ...t, al: "right", c: col }); } return f;
  }
  const pregunta = (x, y, s) => { K.punto(g, x, y, 14, K.tono("fondo")); letra("?", x, y, { al: "center", b: 1, t: 18 }); letra(s, x, y + (O.m ? 22 : 26), { al: "center", b: 1, t: tl() }); };
  function repaso() {
    const { m, ys } = O, ok = S().hecho, xi = O.x + (m ? 34 : 46), xo = O.fin - (m ? 34 : 46), c = circuito(); alturas(xi, xo, ok ? [[1.2, "v_sal", "tinta", , -1]] : []); if (!ok) pregunta(xo, Y(.5), "v_sal");
    const H = m ? 62 : 92, y2 = ys + H, yc = ys + H / 2, q = m ? 10 : 15, px = (xo - xi) / 50, xp = xi + 10 * px, xa = xp + (m ? 26 : 34), na = m ? 14 : 20, nb = m ? 15 : 20, z = { al: "center", t: tl() }, zb = { ...z, b: 1 }, cable = (...a) => raya(a, 2.25, "tinta");
    zig([xi, ys], [xp, ys], "guinda"); zig([xp, ys], [xo, ys], "guinda"); zig([xi, y2], [xp, y2], "azul"); zig([xp, y2], [xo, y2], "azul"); letra("R1", (xi + xp) / 2, ys - na, { ...zb, c: "guinda" }); letra("10 kΩ", (xi + xp) / 2 - (m ? 4 : 0), ys + nb, z); letra("R2 = 40 kΩ", (xp + xo) / 2, ys - na, { ...zb, c: "guinda" }); letra("R3", (xi + xp) / 2, y2 - na, { ...zb, c: "azul" }); letra("10 kΩ", (xi + xp) / 2 - (m ? 4 : 0), y2 + nb, z); letra("R4 = 40 kΩ", (xp + xo) / 2, y2 + nb, { ...zb, c: "azul" });
    cable([xp, ys], [xp, yc - q], [xa, yc - q]); cable([xp, y2], [xp, yc + q], [xa, yc + q]); const pt = amp(xa, yc, 1, "−", m ? 32 : 46, m ? 20 : 30, q); cable([pt, yc], [xo, yc], [xo, ys]); cable([xo, ys], [xo + (m ? 13 : 20), ys]); borne(xo + (m ? 13 : 20), ys); nodo(xp, ys, "tinta", 4); nodo(xp, y2, "tinta", 4); nodo(xo, ys, "tinta", 4); tierra(xo, y2); borne(xi, ys); borne(xi, y2); letra("v_1", xi - 10, ys, { al: "right", b: 1, t: tl(), c: "guinda" }); letra("v_2", xi - 10, y2, { al: "right", b: 1, t: tl(), c: "azul" }); letra("v_sal", xo - 7, yc + (m ? 13 : 16), { al: "right", b: 1, t: tl() }); cuentas();
  }
  function seguidores() {
    const { m, ys } = O, ok = S().hecho, xi = O.x + (m ? 34 : 46), xo = O.fin - (m ? 34 : 46); alturas(xi, xo, ok ? [[1, "v_a", "guinda", 1, 1], [1.4, "v_b", "azul", 1.4, -1]] : []); if (!ok) { pregunta(xo, Y(1.2), "v_a, v_b"); }
    const a = m ? 8 : 11, h = m ? 18 : 26, w = m ? 32 : 46, xt = O.x + O.u * .52, fila = m ? 60 : 84;
    [["v_1", "v_a", "guinda", "10 kΩ"], ["v_2", "v_b", "azul", "30 kΩ"]].forEach(([v, s, col, r], k) => { const y = ys + (m ? 8 : 6) + k * fila; zig([xi, y + a], [xi + (m ? 74 : 104), y + a], "tinta"); raya([[xi + (m ? 74 : 104), y + a], [xt, y + a]], 2.25, "tinta"); raya([[xt + w, y], [xo, y]], 2.25, "tinta"); raya([[xt + w + 6, y], [xt + w + 6, y - h - 4], [xt - 9, y - h - 4], [xt - 9, y - a], [xt, y - a]], 2.25, "tinta"); amp(xt, y, 1, "−", w, h, a); nodo(xt + w + 6, y, "tinta", 3.5); borne(xi, y + a); borne(xo, y); letra(v, xi - 10, y + a, { al: "right", b: 1, t: tl(), c: col }); letra(s, xo, y + (m ? 16 : 20), { al: "center", b: 1, t: tl(), c: col }); letra(r, xi + (m ? 37 : 52), y + a - (m ? 15 : 20), { al: "center", t: tl() }); }); cuentas();
  }

  /* ── Paso 16: el circuito completo y las gráficas con los puntos que dio ngspice ── */
  function completo(abierta) {
    const m = O.m, W = L.w, H = L.h, alto = m ? Math.min(H - 60, 190) : 300, y1 = (H - alto) / 2 + (m ? 4 : 0), y4 = y1 + alto, x0 = m ? 34 : 50, xt = m ? 58 : 84, w = m ? 34 : 50, h = m ? 20 : 30, q = m ? 9 : 14, xc = m ? 128 : 186, xl = xt - (m ? 10 : 14), ya = y1, yb = y4, t3 = alto / 3, n1 = y1 + t3, n2 = y1 + 2 * t3, cable = (...a) => raya(a, 2.25, "tinta"), t = { b: 1, t: tl() };
    amp(xt, ya, 1, "+", w, h, q); amp(xt, yb, 1, "−", w, h, q); cable([x0, ya - q], [xt, ya - q]); cable([x0, yb + q], [xt, yb + q]); borne(x0, ya - q); borne(x0, yb + q); letra("v_1", x0 - 9, ya - q, { ...t, al: "right", c: "guinda" }); letra("v_2", x0 - 9, yb + q, { ...t, al: "right", c: "azul" });
    const xi = m ? 208 : 300, xe = W - (m ? 30 : 44), ym = (ya + yb) / 2, d = m ? 34 : 50, yu = ym - d, yd = ym + d, xr = xc + (m ? 22 : 34);
    cable([xt + w, ya], [xr, ya], [xr, yu]); cable([xt + w, yb], [xr, yb], [xr, yd]); zig([xc, ya], [xc, n1], "guinda"); zig([xc, n1], [xc, n2], "tinta"); zig([xc, n2], [xc, yb], "azul"); cable([xc, n1], [xl, n1], [xl, ya + q], [xt, ya + q]); cable([xc, n2], [xl, n2], [xl, yb - q], [xt, yb - q]); for (const y of [ya, n1, n2, yb]) nodo(xc, y, "tinta", 3.5);
    const izq = { ...t, al: "right" }; letra("R", xc - (m ? 10 : 14), (ya + n1) / 2 + (m ? 4 : 0), { ...izq, c: "guinda" }); letra("R_G", xc - (m ? 10 : 14), ym, izq); letra("R", xc - (m ? 10 : 14), (n2 + yb) / 2 - (m ? 4 : 0), { ...izq, c: "azul" }); letra("v_a", xr + 8, ya, { ...t, c: "guinda" }); letra("v_b", xr + 8, yb, { ...t, c: "azul" });
    zig([xr, yu], [xi, yu], "tinta"); zig([xr, yd], [xi, yd], "tinta"); zig([xi, yu], [xe, yu], "tinta"); zig([xi, yd], [xe, yd], "tinta"); const xs = xi + (m ? 20 : 30), qq = m ? 9 : 14, tip = amp(xs, ym, 1, "−", m ? 34 : 50, m ? 20 : 30, qq); cable([xi, yu], [xi, ym - qq], [xs, ym - qq]); cable([xi, yd], [xi, ym + qq], [xs, ym + qq]); cable([tip, ym], [xe, ym], [xe, yu]); tierra(xe, yd); borne(xe, ym); nodo(xi, yu, "tinta", 3.5); nodo(xi, yd, "tinta", 3.5); nodo(xe, yu, "tinta", 3.5); letra("v_sal", xe - 4, ym + (m ? 15 : 20), { ...t, al: "right" }); letra(R.dif, (xr + xe) / 2 + (m ? 18 : 26), yd + (m ? 32 : 46), { al: "center", t: tl(), c: "tenue" });
  }
  function grafica() {
    const k = V.corrida, c = SIM.corridas[k], m = O.m, [T, e] = [[[-2.5, 2.5], .5], [[-3, 4], m ? 1 : .5], [[-9, 9], 1]][k], y0 = m ? 44 : 64, col = (j) => c.puntos.map((r) => [r[0], r[j]]), y1 = L.h - (m ? 24 : 60);
    const q = tiempo({ r: T, x1: L.w - (m ? 12 : 24), y0, y1, tf: 33, c: e, yl: y0 - (m ? 26 : 34), curvas: [["v_1", "tenue", 2, [6, 4], col(1)], ["v_a", "guinda", 3, , col(3)], ["v_b", "azul", 3, , col(4)], ["v_sal", "tinta", 4.5, , col(5)]] });
    if (k === 2) for (const v of [8, -8]) raya([[q.X(0), q.W(v)], [q.X(33), q.W(v)]], 1.5, "tenue", [2, 4]); const x = q.X(M.TA), v = c.salida; raya([[x, y0], [x, y1]], 1.25, "tenue", [4, 4]); nodo(x, q.W(v), "tinta", 5); const dx = q.X(12.5), t = { al: "center", b: 1, t: tl() }; if (k < 2) letra(`${cent(v)} V`, dx, q.W(v) - (m ? 12 : 16), t); else { nodo(x, q.W(c.vb), "azul", 5); letra(`v_b: ${cent(c.vb)} V`, dx, q.W(6.8), { ...t, c: "azul" }); letra(`v_sal: ${cent(v)} V`, dx, q.W(5), t); }
  }

  const razon = () => { const c = vivo(); return llena(R.razon, { s: cent(c.v2 - c.v1), v: cent(M.etapa(c).sep) }); }, sale = () => `v_sal = ${cent(M.etapa(vivo()).sal)} V`;
  const E = {
    repaso, seguidores,
    puente() { const ok = S().hecho, D = recta({ ver: ok ? "todo" : "puntos", cotas: ok, cotaRG: ok, asa: ok && "x2" }); cuentas(ok && razon()); if (ok) asaDos(D, 0, 1.4); },
    empina() { const D = recta({ tot: 70, gris: 1, cotas: 1, asa: "x2", lados: 1 }); cuentas(llena(R.salida, { v: cent(M.etapa(vivo()).sep) })); asaRG(D, 5, 30); },
    juntas() { const D = recta({ gris: 1, asa: "xc", sal: sale() }); cuentas(); asaCentro(D, -1, 2.5); },
    metodo() { const k = S().k || 0; recta({ ver: k > 2 ? "todo" : k ? "rg" : "puntos", cotaRG: k > 0, cotas: k > 2, corriente: k > 1, sal: k > 3 ? sale() : "v_sal" }); cuentas(); },
    completa() { const s = S(), ok = s.hecho; recta({ ver: ok ? "todo" : "rg", cotaRG: 1, cotas: ok, corriente: 1 }); cuentas(ok ? razon() : llena(R.corr, { i: "0.03" })); },
    alreves() { const s = S(), k = s.k || 0; if (k < 3) return barra(k, "2.4"); recta({ cotas: 1, cotaRG: 1 }); cuentas(razon()); },
    elige() { if (!S().hecho) return barra(0, dato().m); recta({ cotas: 1, cotaRG: 1 }); cuentas(razon()); },
    techo() { const D = recta({ tope: 1, cotas: 1, asa: "xc" }); cuentas(llena(R.salida, { v: cent(M.etapa(vivo()).sep) })); asaCentro(D, 1, 7); },
    cabe() { const k = S().k || 0, ok = S().hecho, D = recta({ ver: ok ? "todo" : "puntos", nombres: !ok, tope: 1, centro: 1, cotas: ok }); if (k) mitades(D, 5, k > 1); cuentas(k === 1 ? llena(R.quedan, { v: 3 }) : k > 1 && llena(R.entraCaben, { s: "0.5", v: 6 })); },
    decide() { const ok = S().hecho, D = recta({ ver: ok ? "todo" : "puntos", nombres: !ok, tope: 1, centro: 1, cotas: ok }), d = dato(); if (ok) mitades(D, +d.c, 1); cuentas(ok && llena(R.caben, { v: d.t })); },
    ejercicio() { const ok = S().hecho; recta({ ver: ok ? "todo" : "puntos", cotas: ok, cotaRG: ok, sal: ok ? sale() : "v_sal = ?" }); cuentas(); },
    recuerda() { if (tapada()) return oculta(); desconectada(); cuentas(); },
    paraque() { if (tapada()) return oculta(); recta({ cotas: 1, sal: sale() }); cuentas(); },
    simulador() { cuentas(); if (S().hecho) grafica(); else completo(); },
    fin() { recta({ cotas: 1, cotaRG: 1, sal: sale() }); cuentas(); }
  };
  /* Del centro al límite, y la misma medida hacia abajo. */
  function mitades(D, c, dos) { const x = D.xc, w = 7; for (const s of dos ? [1, -1] : [1]) { raya([[x, Y(c)], [x, Y(c + s * (8 - c))]], 2, "tinta", [3, 4]); raya([[x - w, Y(c + s * (8 - c))], [x + w, Y(c + s * (8 - c))]], 2, "tinta"); } }
  function oculta() { ejes(null); letra(R.oculta, O.x + O.u / 2, (O.y + O.y0) / 2, { al: "center", c: "tenue", t: tl() }); cuentas(); }
  /* R_G abierta: sin corriente, cada salida iguala a su entrada. */
  function desconectada() {
    const c = circuito(), D = escala({ r: 30, rg: 10 }), f = O.m ? 15 : 19, t = { b: 1, t: tl() }; D.medio = D.xc; O.wb = O.m ? 196 : 250; ejes(D, 1); segmento(D.xa, c.v1, D.x1, c.v1, "guinda"); segmento(D.x2, c.v2, D.xb, c.v2, "azul"); nodo(D.xa, Y(c.v1), "guinda", 6); nodo(D.x1, Y(c.v1), "guinda", 6); nodo(D.x2, Y(c.v2), "azul", 6); nodo(D.xb, Y(c.v2), "azul", 6);
    letra("v_a = v_1 = 1 V", D.xa, Y(c.v1) + f, { ...t, c: "guinda" }); letra("v_b = v_2 = 1.2 V", D.xb, Y(c.v2) - f, { ...t, al: "right", c: "azul" }); esquema(D, c, { abierta: 1, sal: "v_sal = 0.2 V" });
  }
  function dibujar() { if (!O.u) return; cajas = []; segs = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: la misma recta, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, pt = (x, y, c = "tinta") => `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--${c})"/>`, eje = l("M4 80H62", "tenue", 1.25), tres = (dy = 0, w = 3.5) => l(`M8 ${70 + dy}L26 ${52 + dy}`, "guinda", w) + l(`M26 ${52 + dy}L38 ${40 + dy}`, "tinta", w) + l(`M38 ${40 + dy}L56 ${22 + dy}`, "azul", w) + pt(26, 52 + dy, "guinda") + pt(38, 40 + dy, "azul");
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      circuito: l("M4 14H10M4 74H10M10 6V26L24 16ZM10 62V82L24 72ZM24 16H40V34M24 72H40V54M40 34H60V54H40ZM60 44H63", "tinta", 2) + l("M28 16V30", "guinda", 3) + l("M28 34V54", "tinta", 3) + l("M28 58V72", "azul", 3) + l("M28 32H6V22H10M28 56H6V66H10", "tinta", 1.5),
      recta: eje + tres(), formula: eje + tres() + l("M8 70H56V22", "tenue", 1.5, "3 3") + l("M26 52H38V40", "tinta", 1.5, "2 2"),
      elige: `<rect x="22" y="8" width="20" height="28" fill="var(--azul)"/><rect x="22" y="38" width="20" height="10" fill="var(--tinta)"/><rect x="22" y="50" width="20" height="28" fill="var(--guinda)"/>`,
      comun: tres(12) + l("M8 48L56 0", "linea", 3) + l("M32 40V30M28 33L32 28L36 33", "ambar", 2.5), limite: l("M4 22H62", "tinta", 2, "5 4") + tres() + l("M32 46V22", "tinta", 1.5, "2 3") + pt(32, 46) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { medir(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
