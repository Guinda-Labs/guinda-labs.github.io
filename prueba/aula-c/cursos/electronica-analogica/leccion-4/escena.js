/* La lección: «las tijeras». La altura es el voltaje y el largo es la resistencia. La recta de v_1 (R1 y R2) y la de v_2 (R3 y R4)
   se cruzan en la unión porque el amplificador iguala − con +. La abertura derecha es R2/R1 veces la izquierda.
   st = lo que la persona ha hecho (se guarda); V = lo que la figura muestra ahora. */
(function () {
  const M = window.Modelo, K = window.Kit, G = window.GUION, SIM = window.SIMULACION, R = G.rotulos, B = G.botones, P = G.pasos, $ = (id) => document.getElementById(id), n = M.num;
  const cent = (v) => n(Math.abs(v) < .005 ? 0 : v, 2), L = K.lienzo($("lienzo")), g = L.g, CLAVE = "aulac-electronica-l4", { llena, esc, par } = Lecciones;
  const base = Lecciones.crear({ M, K, G, clave: CLAVE, indice: () => i, cambiarIndice: (k) => (i = k), estado: () => st, entrar, pintar, mini, junta: (h) => junta(h), ensuciar: () => (sucio = true) });
  let { i, st } = base.inicial;
  const { p, S, hecho, val, lograr, abrir, actualiza } = base, ir = base.ir;
  const variante = (id) => (st[id]?.variante === id + "b" ? id + "b" : id), clave = () => (p().variantes ? variante(p().id) : p().id);
  const V = { v1: 1, v2: 1.5, r2: 40, agarre: 0, corrida: 0, r: [-2.5, 2.5] };
  /* El circuito que la figura muestra ahora, con las señales y la R2 del momento. */
  function circuito() {
    const id = p().id, s = S(), k = id === "repaso" && (s.h || s.hecho) ? "repaso2" : id === "recuerda" && s.hecho ? "recuerda2" : clave(), c = M.casos[k] || M.casos.base;
    return id === "pide" && s.hecho ? { ...c, f1: 0, f2: 0 } : c;
  }
  const vivo = () => ({ ...circuito(), v1: V.v1, v2: V.v2, r2: V.r2 });

  /* ── Pasos ── */
  function entrar() {
    const id = p().id, s = S(), c = circuito(); V.r = M.RANGO[clave()]; V.corrida = 0; V.v1 = c.v1; V.v2 = c.v2; V.r2 = id === "desajuste" && !s.op ? 40 : c.r2; V.agarre = 0;
    document.body.dataset.paso = id; if (id === "metodo") aporte(); sucio = true; if (O.u) medir();
  }
  /* Ejemplo resuelto: con cada toque queda viva una señal, y al final las dos. */
  function aporte() { const k = S().k || 0, c = M.casos.metodo; V.v1 = k === 2 || k === 3 ? 0 : c.v1; V.v2 = k === 1 ? 0 : c.v2; }

  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  const falta = () => { const s = S(), id = p().id, pide = { juntas: 1, sola: .5 }[id]; return pide && !s.hecho && !s.op && (s.hi ?? 0) - (s.lo ?? 0) < pide; };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  function tabla() {
    const T = G.tabla, s = S(); return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.r2, T.separa, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.r2)}${td(q.separa)}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(cent(SIM.corridas[k].salida) + " V", "q") : ""}</tr>`).join("")}</tbody></table>`;
  }
  function campo() {
    const c = hueco().campo, fin = S().hecho;
    return `<form><div class="campo"><label for="in-${c.k}">${c.t}</label><input id="in-${c.k}" data-v="${c.k}" autocomplete="off" value="${esc(val(c.k))}" ${fin ? "readonly" : ""}>${c.u ? `<span>${c.u}</span>` : ""}${fin ? "" : `<button class="principal">${B.revisar}</button>`}</div></form>`;
  }
  function cuerpo() {
    const q = p(), s = S(), d = dato(); let h = `<div class="texto${s.k || (s.hecho && q.id !== "fin") ? " leido" : ""}${(s.hecho || s.k > 1) && ["metodo", "pide", "simulador"].includes(q.id) ? " fuera" : ""}">${par(q.texto.map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if (!s.hecho) h += `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (q.huecos && s.h) h += par([q.huecos[0].bien]);
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    if (q.opciones) { const no = falta(); return h + `<ul class="opciones${q.corto ? " corto" : ""}">${Lecciones.orden(q, s).map((o) => `<li><button data-op="${o.id}" aria-pressed="${s.op === o.id}" ${no ? 'aria-disabled="true"' : ""}><span>${o.t}</span></button></li>`).join("")}</ul>`; }
    return h + campo();
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "zumbido" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/diferencial.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (q.opciones) { const o = q.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : ""; }
    if (q.prediccion && s.hecho) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par([llena(q.bien, { n: 3 - mal.length }) + (mal.length ? "" : " " + q.cierre), ...mal, ...(mal.length ? [q.cierre] : [])]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre dos renglones; v_sal se escribe con subíndice. */
  const junta = (h) => h.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R\d)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|Ω|µA|mA|A|V|mV|ms)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.AVΩ)]) ([÷·+−]) (?=[\d(])/g, "\u00a0$1\u00a0").replace(/lección (\d)/g, "lección\u00a0$1").replace(/(v_2) − (v_1)/g, "$1\u00a0−\u00a0$2").replace(/(entradas?) ([+−])/g, "$1\u00a0$2").replace(/([vR])_(sal|f|1|2)/g, '<span class="v">$1<sub>$2</sub></span>');
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => ["recuerda", "paraque"].includes(p().id) && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    const id = p().id, F = G.figura, s = S(), c = vivo(), ok = s.hecho, d = (...x) => x.filter(Boolean).join(" "), que = (q) => !ok && llena(F.falta, { q }), sal = () => llena(F.salida, { v: cent(M.salida(c)) }), un = () => llena(F.union, { m: n(M.mas(c), 3) });
    const rec = d(llena(F.rectas, { a: n(c.v1), b: n(c.v2), r1: n(c.r1), r2: id === "elige" && !ok ? "?" : n(c.r2), r3: n(c.r3), r4: id === "elige" && !ok ? "?" : n(c.r4) }), c.f1 && llena(F.conRf, { f1: n(c.f1), f2: n(c.f2) }));
    const t = { repaso: () => (s.h || ok ? d(F.divide, que(F.marca)) : d(F.inversor, que(F.vsal))), zumbido: () => d(F.zumbido, que(F.separa)), uno: () => d(F.uno, que(F.saleB)), juntas: () => llena(F.caja, { a: cent(V.v1), b: cent(V.v2), v: cent(M.salida(c)) }), metodo: () => d(rec, s.k > 0 && s.k !== 2 && sal()), divisor: () => d(F.directo, que(F.vsal)), completa: () => d(rec, !ok && (s.h ? un() : que(F.mas)), ok && sal()), elige: () => d(rec, que(F.r2), ok && sal()), desajuste: () => d(rec, un(), s.op && sal()), cuela: () => d(rec, que(F.vsal), ok && un() + " " + sal()), pide: () => d(rec, sal()), recuerda: () => (ok ? d(rec, sal()) : F.oculta), paraque: () => (ok ? d(rec, un(), sal()) : F.oculta), simulador: () => (ok ? llena(F.sim, { n: V.corrida + 1 }) : F.simAntes) }; t.sola = t.juntas;
    $("figura").setAttribute("aria-label", t[id] ? t[id]() : d(rec, que(F.vsal), (ok || id === "fin") && sal()));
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
    if (o && falta()) { s.antes = 1; actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    else if (o) { const antes = s.op; s.op = o; if (q.opciones.find((x) => x.id === o).bien) lograr(); else s.hecho = false; if (q.id === "pide" || (q.id === "desajuste" && !antes)) entrar(); actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length) lograr(); aporte(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || $("seguir")).focus({ preventScroll: true }); sig?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  /* ── Medidas ── */
  let O = {}, cajas = [], segs = [], sucio = true, previo = 0;
  function medir() {
    L.ajustar(); const m = L.w < 430 || L.h < 400, x = m ? 40 : 54, u = L.w - x - (m ? 6 : 10), y = m ? 28 : 44, y0 = L.h - (m ? 142 : K.lim(L.h * .38, 214, 250)), ys = y0 + (m ? 30 : 44), H = m ? 62 : 92;
    O = { m, x, u, y, y0, ys, y2: ys + H, yc: ys + H / 2, fin: x + u }; $("cuentas").style.cssText = m ? `transform:translate(${x}px,0);top:auto;bottom:1px;width:${u}px` : `transform:translate(${x}px,${O.y2 + 36}px);width:${u}px`; sucio = true; dibujar();
  }
  const Y = (v) => O.y0 - (O.y0 - O.y) * (v - V.r[0]) / (V.r[1] - V.r[0]), raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 14 : 16);
  /* Texto con subíndice: "v_sal = 2 V". */
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(11, t * .75), tr = [], re = /([vR])_(sal|f|1|2)/g; let ult = 0, q, a = 0; while ((q = re.exec(s))) { if (q.index > ult) tr.push([s.slice(ult, q.index), 0]); tr.push([q[1], 0], [q[2], 1]); ult = re.lastIndex; } if (ult < s.length) tr.push([s.slice(ult), 0]);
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

  /* ── La escala de resistencias: a la izquierda de la unión, R1 y R3; a la derecha, R2 y R4 ── */
  function escala(c, o = {}) {
    const [a1, a2] = M.brazos(c), izq = o.izq || Math.max(a1, c.directo ? 0 : a2), der = o.der || Math.max(c.r2, c.r4), xi = O.x + (o.mi || (O.m ? 26 : 36)), xo = O.fin - (O.m ? 22 : 32), px = (xo - xi) / (izq + der), xp = xi + izq * px;
    return { xi, xo, px, xp, X: (k) => xp + k * px, x1: xp - a1 * px, x2: c.directo ? xp : xp - a2 * px };
  }
  function ejes(D, o = {}) {
    const [a, b] = V.r, an = b - a, alto = O.y0 - O.y, c = an <= 3 ? .25 : an <= 8 ? .5 : an <= 10 ? 1 : 2, cada = alto * c / an < 20 ? 2 : 1, fin = O.fin;
    for (let k = Math.ceil(a / c - 1e-6); k <= b / c + 1e-6; k++) { const v = k * c, y = Y(v), may = k % cada === 0; g.save(); g.lineWidth = 1; g.strokeStyle = may ? K.tono("tenue", .38) : K.tono("linea", .8); g.beginPath(); g.moveTo(O.x, y); g.lineTo(fin, y); g.stroke(); g.restore(); if (may) { raya([[O.x - 5, y], [O.x, y]], 1.25, "tenue"); if (k) letra(n(v, 2), O.x - 9, y, { al: "right", c: "tenue" }); } }
    if (D) { for (let k = Math.ceil((O.x - D.xp) / D.px / 10); D.xp + k * 10 * D.px <= fin; k++) { const x = D.X(k * 10); if (x < O.x + 2 || (o.tapa && k > 0)) continue; g.save(); g.lineWidth = 1; g.strokeStyle = K.tono("linea", .8); g.beginPath(); g.moveTo(x, O.y); g.lineTo(x, O.y0); g.stroke(); g.restore(); } if (!o.tapa) letra(R.columna, fin, O.y - 16, { al: "right", c: "tenue" });
      for (const x of o.guias || (o.tapa ? [D.x1, D.xp] : [D.x1, D.xp, D.X(V.r2)])) raya([[x, O.y0], [x, O.ys - (O.m ? 24 : 32)]], 1, "linea"); }
    raya([[O.x, O.y - 6], [O.x, O.y0]], 1.75, "tinta"); raya([[O.x - 6, Y(0)], [fin, Y(0)]], 1.75, "tinta"); segs.push([O.x, Y(0), fin, Y(0)]); letra("0", O.x - 9, Y(0), { al: "right", b: 1 }); letra("V", O.x - 9, O.y - 16, { al: "right", c: "tenue" });
  }
  function segmento(a, va, b, vb, c, w = 4.5) { raya([[a, Y(va)], [b, Y(vb)]], w, c); segs.push([a, Y(va), b, Y(vb)]); }
  function incognita(x, s, y = Y(0), h = (O.y0 - O.y) * .22) { raya([[x, y - h], [x, y + h]], 2, "tenue", [2, 5]); K.punto(g, x, y, 14, K.tono("fondo")); segs.push([x - 14, y, x + 14, y]); letra("?", x, y, { al: "center", b: 1, t: 18 }); if (s) letra(s, x - 18, y + (O.m ? 14 : 17), { al: "right", b: 1, t: tl() }); }
  const cota = (x, a, b) => { if (Math.abs(Y(a) - Y(b)) > 12) raya([[x, Y(a)], [x, Y(b)]], 2, "tinta", [3, 4]); };

  /* ── El esquema: dos filas alineadas con las rectas. Arriba, v_1 por R1 y R2; abajo, v_2 por R3 y R4 ── */
  function zigzag(a, b, y, c, lado = 0) { const l = b - a, z = O.m ? 5 : 7, qa = Math.min(l * .14, O.m ? 8 : 12), qn = Math.min(l * .3, O.m ? 14 : 20), q0 = lado < 0 ? qn : qa, q1 = lado > 0 ? qn : qa, k = Math.max(4, 2 * Math.round((l - q0 - q1) / (O.m ? 16 : 22))), q = [[a, y], [a + q0, y]]; for (let j = 0; j < k; j++) q.push([a + q0 + (l - q0 - q1) * (j + .5) / k, y + (j % 2 ? z : -z)]); q.push([b - q1, y], [b, y]); raya(q, 2.5, c); }
  const signo = (s, x, y) => letra(s, x + (O.m ? 8 : 12), y, { al: "center", b: 1, t: O.m ? 16 : 18 });
  function triangulo(x, y, w, h) { g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.closePath(); g.fillStyle = K.tono("fondo"); g.fill(); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.stroke(); }
  /* o: solo (1: inversor, sin la fila de abajo; 2: divisor, sin amplificador), tapa, nombres (sin valores), rf (dibuja seguidores), v1, v2 (texto de la señal) */
  function esquema(D, c, o = {}) {
    const m = O.m, { ys, y2, yc, fin } = O, na = m ? 14 : 20, nb = m ? 15 : 20, xp = D.xp, xs = D.X(c.r2), xg = D.X(c.r4), xa = xp + (m ? 26 : 34), xb = xa + (m ? 32 : 46), q = m ? 10 : 15, th = m ? 20 : 30, z = { al: "center", t: tl() };
    const izq = (nom, r, a, b, y, col, f) => { if (nom) letra(nom, (a + b) / 2, y - na, { ...z, b: 1, c: col }); if (!o.nombres && (f || !o.sinR1)) letra(`${n(r)} kΩ`, Math.min((a + b) / 2, b - (m ? 2 : 6)), y + nb, z); };
    const der = (nom, r, a, b, y, col) => { const t = o.nombres ? "" : o.tapa ? " = ?" : ` = ${n(r)} kΩ`; letra(nom + t, (a + b) / 2, y, { ...z, b: 1, c: col }); };
    const entrada = (x, y, s, f, r, xr, nf, nr, col) => {
      if (f) { zigzag(x, xr, y, "tinta"); nodo(xr, y, "tinta", 3.5); izq(nf, f, x, xr, y, "tinta", 1); }
      zigzag(xr, xp, y, col, 1); izq(nr, r, xr, xp, y, col); if (o.rf) return; borne(x, y); letra(s, x - 10, y, { al: "right", b: 1, t: tl() });
    };
    if (o.solo !== 2) { entrada(D.x1, ys, o.v1 || (o.solo ? "0.4 V" : "v_1"), c.f1, c.r1, D.X(-c.r1), "R_f", "R1", "guinda"); zigzag(xp, xs, ys, "guinda", -1); der("R2", c.r2, xp, xs, ys - na, "guinda"); }
    if (o.solo !== 1) {
      if (c.directo) { borne(D.x1, y2); raya([[D.x1 + 5, y2], [xp, y2]], 2.25, "tinta"); letra("v_2", D.x1 - 10, y2, { al: "right", b: 1, t: tl() }); }
      else { entrada(D.x2, y2, o.v2 || (o.solo ? "2 V" : "v_2"), c.f2, c.r3, D.X(-c.r3), "R_f", o.solo ? "" : "R3", "azul"); zigzag(xp, xg, y2, "azul", -1); if (o.solo) letra("30 kΩ", (xp + xg) / 2, y2 + nb, z); else der("R4", c.r4, xp, xg, y2 + nb, "azul"); tierra(xg, y2); nodo(xg, y2, "tinta", 3); }
    }
    if (o.solo === 2) { raya([[xp, y2], [xp, yc + q], [xa - 4, yc + q]], 2.25, "tinta"); borne(xa, yc + q); letra(R.union.split(":")[0], xa + 10, yc + q, { t: tl(), b: 1 }); nodo(xp, y2, "azul", 4.5); return; }
    raya([[xp, ys], [xp, yc - q], [xa, yc - q]], 2.25, "tinta"); if (o.solo === 1) { raya([[xa, yc + q], [xa - 13, yc + q]], 2.25, "tinta"); tierra(xa - 13, yc + q); } else raya([[xp, y2], [xp, yc + q], [xa, yc + q]], 2.25, "tinta");
    raya([[xb, yc], [xs, yc], [xs, ys]], 2.25, "tinta"); triangulo(xa, yc, xb - xa, th); signo("−", xa, yc - q); signo("+", xa, yc + q);
    nodo(xp, ys, "guinda", 4.5); if (o.solo !== 1 && !c.directo) nodo(xp, y2, "azul", 4.5); nodo(xs, ys, "tinta", 4.5); raya([[xs, ys], [xs + (m ? 11 : 18), ys]], 2.25, "tinta"); borne(Math.min(xs + (m ? 11 : 18), fin - 5), ys); letra("v_sal", xs - 7, yc + (m ? 13 : 16), { al: "right", b: 1, t: tl() });
  }
  /* Un seguidor entre cada electrodo y su resistencia. */
  function seguidores(D, c) {
    const m = O.m, a = m ? 6 : 8, h = m ? 14 : 20, w = m ? 24 : 34, x0 = O.x + (m ? 6 : 8), xt = D.x1 - w - (m ? 8 : 12), col = "tinta";
    for (const [y, s, r] of [[O.ys, "v_1", c.f1], [O.y2, "v_2", c.f2]]) { raya([[xt + w, y], [D.x1, y]], 2.25, col); raya([[xt + w + 3, y], [xt + w + 3, y - h - 3], [xt - 6, y - h - 3], [xt - 6, y - a], [xt, y - a]], 2, col); triangulo(xt, y, w, h); fuente(m ? 11 : 14, 1); g.fillStyle = K.tono("tinta"); g.textAlign = "center"; g.fillText("−", xt + (m ? 6 : 9), y - a + (m ? 1 : 0)); g.fillText("+", xt + (m ? 6 : 9), y + a); zigzag(x0, xt, y + a, col); borne(x0, y + a); letra(s, x0 - 8, y + a, { al: "right", b: 1, t: tl() }); letra(`${n(r)} kΩ`, (x0 + xt) / 2, y + a + (m ? 15 : 20), { al: "center", t: tl() }); }
  }
  const cuentas = (...q) => pon($("cuentas"), q.filter(Boolean).map((x) => `<p>${x}</p>`).join(""));

  /* ── Las tijeras ── o: guinda y azul ("todo", "union" o 0), oculto (pone «?»), asa ("junta", "dos"), union, cotas, tapa, esq */
  function tijeras(o = {}) {
    const c = vivo(), D = o.D || escala(c, { mi: o.mi, der: o.der, izq: o.izq }), vs = M.salida(c), m = M.menos(c, vs), ma = M.mas(c), { azul = "todo", guinda = "todo" } = o, xs = D.X(c.r2), xg = D.X(c.r4), f = O.m ? 15 : 19, junto = Math.abs(c.v1 - c.v2) < .005 && D.x1 === D.x2 && guinda && azul;
    ejes(D, { tapa: o.tapa, guias: o.guias || [...new Set([D.x1, D.x2, D.xp, ...(o.tapa ? [] : [xs, xg])])] }); if (o.antes) o.antes(D);
    const cortes = (x, v, r, fz, ve) => { const xr = D.X(-r); return fz ? [x, v, xr, ve + (v - ve) * r / (r + fz)] : null; };
    const wa = junto ? 11 : 4.5, wg = junto ? 4 : 4.5, a = cortes(D.x2, c.v2, c.r3, c.f2, ma), b = cortes(D.x1, c.v1, c.r1, c.f1, m);
    if (azul && !c.directo) { if (a) segmento(...a, "tinta", wa - 1); const [x, v] = a ? [a[2], a[3]] : [D.x2, c.v2]; segmento(x, v, D.xp, ma, "azul", wa); if (azul === "todo") segmento(D.xp, ma, xg, 0, "azul", wa); }
    if (guinda) { if (b) segmento(...b, "tinta", wg); const [x, v] = b ? [b[2], b[3]] : [D.x1, c.v1]; segmento(x, v, D.xp, m, "guinda", wg); if (guinda === "todo" && !o.oculto) segmento(D.xp, m, xs, vs, "guinda", wg); }
    if (o.cotas) { cota(D.x1, c.v1, c.v2); cota(xs, vs, 0); }
    if (azul === "todo" && !c.directo) nodo(xg, Y(0), "azul", 5); if (a) nodo(a[2], Y(a[3]), "tinta", 3.5); if (b) nodo(b[2], Y(b[3]), "tinta", 3.5);
    if (!o.sin2) nodo(D.x2, Y(c.directo ? ma : c.v2), "azul", junto ? 8 : 6); if (!o.sin1) nodo(D.x1, Y(c.v1), "guinda", junto ? 5 : 6);
    if (guinda || azul) nodo(D.xp, Y(guinda ? m : ma), "tinta", O.m ? 5 : 6);
    if (o.oculto) o.baja ? incognita(xs, "v_sal", Y(V.r[0] * .55), (O.y0 - O.y) * .15) : incognita(xs, "v_sal"); else if (guinda === "todo") nodo(xs, Y(vs), "guinda", 6);
    const e = (x, v, arriba, asa) => { const h = asa ? (O.m ? 25 : 27) : f, u = arriba ? -1 : 1; return [[x - 4, Y(v) + u * h], [x + (asa ? 26 : 12), Y(v) + u * h * .8], [x + 12, Y(v) + u * h * 1.5], [x - 4, Y(v) + u * h * 1.7], [x - 4, Y(v) - u * h], [x - 12, Y(v), "right"], [x - 4, Y(v) + u * h * 2.2]]; }, no = { b: 1, t: tl() };
    if (o.asa) { segs.push([D.x2 - 20, Y(c.v2), D.x2 + 20, Y(c.v2)]); if (!S().movio) segs.push([D.x2, Y(c.v2) - 44, D.x2, Y(c.v2) + 44]); }
    if (!o.sin1 && !o.sin2 && Math.abs(c.v1 - c.v2) < .005) coloca(`v_1 = v_2 = ${n(c.v1, 2)} V`, e(Math.min(D.x1, D.x2), c.v1, c.v1 >= 0, o.asa), no);
    else { if (!o.sin2) coloca(o.r2 || `v_2 = ${n(c.v2, 2)} V`, e(D.x2, c.v2, c.v2 >= c.v1, o.asa), { ...no, c: "azul" }); if (!o.sin1) coloca(o.r1 || `v_1 = ${n(c.v1, 2)} V`, e(D.x1, c.v1, c.v1 > c.v2), { ...no, c: "guinda" }); }
    if (!o.oculto && guinda === "todo") { const y = Y(vs), u = vs > .005 || (vs > -.005 && c.v1 <= 0) ? -1 : 1, x = xs + (O.m ? 14 : 22), h = o.finR2 ? 28 : f; coloca(o.sal || `v_sal = ${cent(vs)} V`, [[x, y + u * h, "right"], [xs - 14, y + u * h * .7, "right"], [x, y - u * h, "right"], [xs - 16, y, "right"], [x, y + u * h * 1.7, "right"], [O.fin, y + u * h * 1.3, "right"], [O.fin, y + u * h * 2, "right"], [x, y - u * h * 1.7, "right"]], { ...no, c: "guinda" }); }
    if (o.union) coloca(o.union, [[D.xp + 10, Y(ma) - f], [D.xp + 10, Y(ma) + f], [D.xp, Y(ma) - f * 1.3, "center"], [D.xp, Y(ma) + f * 1.4, "center"], [D.xp + 16, Y(ma) + f * 1.9], [D.xp + 16, Y(ma) - f * 1.9], [D.xp, Y(ma) + f * 2.3, "center"]], no);
    if (!o.sinEsquema) esquema(D, c, o); return D;
  }

  /* ── Asas: lo ámbar se arrastra ── */
  const pxV = () => (O.y0 - O.y) / (V.r[1] - V.r[0]), punta = (x, y, s) => { const l = O.m ? 15 : 20; raya([[x, y + 21 * s], [x, y + (21 + l) * s]], 2.5, "ambar", [1, 6]); raya([[x - 6, y + (15 + l) * s], [x, y + (22 + l) * s], [x + 6, y + (15 + l) * s]], 2.5, "ambar"); };
  const recorre = (v, ini) => { const s = S(); s.movio = 1; s.lo = Math.min(s.lo ?? ini, v); s.hi = Math.max(s.hi ?? ini, v); }, suelta = () => { if (["juntas", "sola"].includes(p().id) && !S().hecho) actualiza(); else pintar(); };
  const xj = (D) => D.xi - (O.m ? 34 : 46);
  function asaJunta(D, min, max) {
    const s = S(), x = xj(D), y = Y((V.v1 + V.v2) / 2), sep = V.v2 - V.v1, ini = circuito().v1;
    raya([[D.xi - 9, Y(V.v2)], [x, Y(V.v2)], [x, Y(V.v1)], [D.xi - 9, Y(V.v1)]], 2, "ambar"); if (!s.movio) for (const q of [1, -1]) punta(x, y, q);
    const pone = (v) => { v = M.limpio(K.lim(Math.round(v * 20) / 20, min, max)); V.v1 = v; V.v2 = M.limpio(v + sep); recorre(v, ini); describir(); sucio = true; };
    K.asa("junta", x, y, { etiqueta: G.asas.juntas, min, max, valor: V.v1, paso: .1, texto: llena(G.asas.juntasV, { a: cent(V.v1), b: cent(V.v2), v: cent(M.salida(vivo())) }), llama: !s.movio, inicia: () => { V.agarre = V.v1; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone, suelta });
  }
  function asaDos(D, min, max, mudo) {
    const s = S(), y = Y(V.v2), ini = circuito().v2 ?? 1.5; if (!s.movio && !mudo) for (const q of [1, -1]) punta(D.xi, y, q);
    const pone = (v) => { V.v2 = M.limpio(K.lim(Math.round(v * 20) / 20, min, max)); recorre(V.v2, ini); describir(); sucio = true; };
    K.asa("dos", D.xi, y, { etiqueta: G.asas.dos, min, max, valor: V.v2, paso: .05, texto: llena(G.asas.dosV, { a: cent(V.v1), b: cent(V.v2), v: cent(M.salida(vivo())) }), llama: !s.movio, inicia: () => { V.agarre = V.v2; }, mover: (dx, dy) => pone(V.agarre - dy / pxV()), poner: pone, suelta });
  }
  function asaR2(D) {
    const s = S(), x = D.X(V.r2), y = Y(M.salida(vivo())), pone = (r) => { s.movio2 = 1; V.r2 = K.lim(Math.round(r), 30, 50); describir(); sucio = true; };
    if (!s.movio2) for (const q of [1, -1]) { const l = O.m ? 12 : 16; raya([[x + 21 * q, y], [x + (21 + l) * q, y]], 2.5, "ambar", [1, 6]); raya([[x + (15 + l) * q, y - 6], [x + (22 + l) * q, y], [x + (15 + l) * q, y + 6]], 2.5, "ambar"); }
    K.asa("r2", x, y, { etiqueta: G.asas.r2, min: 30, max: 50, valor: V.r2, paso: 1, texto: llena(G.asas.r2V, { r: V.r2, v: cent(M.salida(vivo())) }), llama: !s.movio2, inicia: () => { V.agarre = V.r2; }, mover: (dx) => pone(V.agarre + dx / D.px), poner: pone, suelta: pintar });
  }

  /* ── Pasos 2 y 3: contra el tiempo ── */
  function tiempo(o) {
    const { r, x1, y0, y1, tf, c } = o, x0 = O.x, X = (t) => x0 + (x1 - x0) * t / tf, W = (v) => y1 - (y1 - y0) * (v - r[0]) / (r[1] - r[0]), salto = (y1 - y0) * c / (r[1] - r[0]) < 18 ? 2 : 1;
    for (let k = Math.ceil(r[0] / c - 1e-6); k <= r[1] / c + 1e-6; k++) { raya([[x0, W(k * c)], [x1, W(k * c)]], 1, "linea"); if (k % salto === 0) letra(n(k * c, 2), x0 - 8, W(k * c), { al: "right", c: "tenue", b: k === 0 }); }
    for (let t = 0; t <= tf; t += 5) { raya([[X(t), y0], [X(t), y1]], 1, "linea"); if (tf <= 20 || !O.m || t % 10 === 0) letra(n(t), X(t), y1 + 13, { al: "center", c: "tenue" }); } letra(R.tiempo, X(tf > 20 && O.m ? 25 : 17.5), y1 + 13, { al: "center", c: "tenue" });
    raya([[x0, W(0)], [x1, W(0)]], 1.75, "tinta"); raya([[x0, y0 - 4], [x0, y1]], 1.75, "tinta"); letra("V", x0 - 8, y0 - 16, { al: "right", c: "tenue" });
    let x = x0 + 8; for (const [s, col, w, d, pts] of o.curvas) { raya(pts.map((q) => [X(q[0]), W(q[1])]), w, col, d); const yl = o.yl; raya([[x, yl], [x + 22, yl]], w, col, d); const k = letra(s, x + 28, yl, { t: tl(), b: 1, c: col }); x = k.x + k.w + (O.m ? 14 : 20); } return { X, W };
  }
  const curva = (f) => Array.from({ length: 101 }, (_, k) => [k / 5, f(M.zumbido(k / 5))]);
  function dosPuntos() {
    const uno = p().id === "uno", ok = S().hecho, r = V.r, q = tiempo({ r, x1: O.fin - 6, y0: O.y + (O.m ? 14 : 16), y1: O.y0, tf: 20, c: uno ? 1 : .5, yl: O.y - 16, curvas: uno ? [["v_2", "azul", 3, , curva((z) => z + .5)], ...(ok ? [["v_sal = 4 · v_2", "guinda", 4.5, , curva((z) => 4 * z + 2)]] : [["v_sal", "guinda", 4.5, , []]])] : [["v_2", "azul", 4, , curva((z) => z + .5)], ["v_1", "guinda", 4, , curva((z) => z)]] });
    for (const [s, t] of [["A", M.TA], ["B", M.TB]]) { const z = M.zumbido(t), x = q.X(t); raya([[x, q.W(r[1])], [x, q.W(r[0])]], 1.25, "tenue", [4, 4]); letra(s, x, q.W(r[1]) - (O.m ? 7 : 9), { al: "center", b: 1, t: tl() }); nodo(x, q.W(z + .5), "azul", 5.5);
      if (!uno) { raya([[x, q.W(z)], [x, q.W(z + .5)]], 3, "tinta"); nodo(x, q.W(z), "guinda", 5.5); nodo(x, q.W(z + .5), "azul", 5.5); }
      else if (s === "A") { nodo(x, q.W(6), "guinda", 6); letra("6 V", x, q.W(6) + (O.m ? 15 : 19), { al: "center", b: 1, t: tl(), c: "guinda" }); letra("1.5 V", x + 10, q.W(1.5) - (O.m ? 12 : 14), { t: tl(), c: "azul", b: 1 }); }
      else if (ok) { nodo(x, q.W(-2), "guinda", 6); letra("−2 V", x, q.W(-2) + (O.m ? 16 : 20), { al: "center", b: 1, t: tl(), c: "guinda" }); } }
    if (uno) { letra(R.cierra, q.X(12.5), q.W(4), { al: "center", c: "tenue", t: tl() }); letra(R.abre, O.x + 8, q.W(-6), { c: "tenue", t: tl() }); noInversor(); } else musculo();
  }
  function musculo() {
    const m = O.m, xa = O.x + O.u * .12, xb = O.fin - O.u * .12, y = O.y2 - (m ? 14 : 14), h = m ? 44 : 60, x1 = O.x + O.u * .4, x2 = O.x + O.u * .6; g.beginPath(); g.moveTo(xa, y); g.bezierCurveTo(xa + O.u * .2, y - h, xb - O.u * .2, y - h, xb, y); g.bezierCurveTo(xb - O.u * .2, y + h * .8, xa + O.u * .2, y + h * .8, xa, y); g.closePath(); g.lineWidth = 2; g.strokeStyle = K.tono("tinta"); g.stroke(); for (const s of [-1, 1]) raya([[s < 0 ? xa - 22 : xb, y], [s < 0 ? xa : xb + 22, y]], 5, "tinta");
    const yt = y - h * .74; for (const [x, s, c] of [[x1, "v_1", "guinda"], [x2, "v_2", "azul"]]) { raya([[x - 9, yt], [x + 9, yt]], 7, c); raya([[x, yt], [x, yt - (m ? 14 : 20)]], 2.25, "tinta"); borne(x, yt - (m ? 15 : 21)); letra(s, x + (s === "v_1" ? -11 : 11), yt - (m ? 15 : 21), { al: s === "v_1" ? "right" : "left", b: 1, t: tl(), c }); } letra(R.musculo, (xa + xb) / 2, y + 2, { al: "center", t: tl(), c: "tenue" });
  }
  function noInversor() {
    const m = O.m, ys = O.ys + (m ? 14 : 18), D = escala({ r1: 10, r2: 30, r3: 10, r4: 30 }), x0 = D.X(-10), xp = D.xp, xo = D.X(30), xa = xp + (m ? 28 : 36), xb = xa + (m ? 32 : 46), q = m ? 9 : 14, yi = ys + (m ? 20 : 32), yc = yi + q, z = { al: "center", t: tl() }; zigzag(x0, xp, ys, "tinta", 1); zigzag(xp, xo, ys, "tinta", -1); tierra(x0, ys); raya([[xp, ys], [xp, yi], [xa, yi]], 2.25, "tinta"); raya([[xb, yc], [xo, yc], [xo, ys]], 2.25, "tinta"); raya([[x0, yc + q], [xa, yc + q]], 2.25, "tinta"); borne(x0, yc + q); triangulo(xa, yc, xb - xa, m ? 19 : 29); signo("−", xa, yi); signo("+", xa, yc + q);
    nodo(xp, ys); nodo(xo, ys); raya([[xo, ys], [xo + 14, ys]], 2.25, "tinta"); borne(xo + 14, ys); letra("R1 = 10 kΩ", (x0 + xp) / 2, ys - (m ? 13 : 18), { ...z, b: 1 }); letra("R2 = 30 kΩ", (xp + xo) / 2, ys - (m ? 13 : 18), { ...z, b: 1 }); letra("v_2", x0, yc + q + (m ? 14 : 18), { ...z, b: 1, c: "azul" }); letra("v_sal", xo - 7, yc + (m ? 13 : 16), { al: "right", b: 1, t: tl(), c: "guinda" });
  }

  /* ── Pasos 4 y 5: solo alturas y una caja ── */
  function conCaja(sola) {
    const m = O.m, xi = O.x + (m ? 78 : 104), xo = O.fin - (m ? 34 : 46), D = { xi }, s = S(), vs = 4 * (V.v2 - V.v1), y1 = O.ys + (m ? 10 : 8), y2 = O.y2 - (m ? 8 : 8), yc = (y1 + y2) / 2, f = m ? 15 : 19; ejes(null);
    if (s.movio) { const v0 = sola ? 1.5 : 1; if (!sola) raya([[xi, Y(s.lo)], [xi, Y(s.hi + .5)]], 7, "linea"); else { raya([[xi, Y(s.lo)], [xi, Y(s.hi)]], 7, "linea"); raya([[xo, Y(4 * (s.lo - 1))], [xo, Y(4 * (s.hi - 1))]], 7, "linea"); } }
    for (const x of [xi, xo]) raya([[x, O.y0], [x, y1 - 14]], 1, "linea"); cota(xi, V.v1, V.v2); nodo(xi, Y(V.v1), "guinda", 6); nodo(xi, Y(V.v2), "azul", 6); raya([[xo - 26, Y(vs)], [xo + 26, Y(vs)]], 2, "guinda"); nodo(xo, Y(vs), "guinda", 7);
    const up = V.v2 >= V.v1 ? -1 : 1, x = xi + (sola ? 28 : 14); letra(`v_2 = ${n(V.v2, 2)} V`, x, Y(V.v2) + up * (sola ? 14 : 5), { b: 1, t: tl(), c: "azul" }); letra(`v_1 = ${n(V.v1, 2)} V`, xi + (sola ? 28 : 14), Y(V.v1) - up * (sola ? 14 : 7), { b: 1, t: tl(), c: "guinda" }); letra(`v_sal = ${cent(vs)} V`, sola ? xo - 34 : xo + 26, sola ? Y(vs) : Y(vs) - f, { al: "right", b: 1, t: tl(), c: "guinda" });
    const xa = xi + (xo - xi) * .3, xb = xi + (xo - xi) * .72; for (const [y, t, c] of [[y1, "v_1", "guinda"], [y2, "v_2", "azul"]]) { raya([[xi, y], [xa, y]], 2.25, "tinta"); borne(xi, y); letra(t, xi - 10, y, { al: "right", b: 1, t: tl(), c }); } raya([[xb, yc], [xo, yc]], 2.25, "tinta"); borne(xo, yc); letra("v_sal", xo + 8, yc + (m ? 17 : 20), { al: "center", b: 1, t: tl(), c: "guinda" }); g.lineWidth = 2.25; g.strokeStyle = K.tono("tinta"); g.strokeRect(xa, y1 - 10, xb - xa, y2 - y1 + 20); letra(R.caja, (xa + xb) / 2, yc, { al: "center", t: tl() });
    if (sola) asaDos(D, .5, 1.75); else asaJunta(D, -2, 2); cuentas(sola ? llena(R.razon, { s: cent(V.v2 - V.v1), v: cent(vs) }) : llena(R.separa, { s: cent(V.v2 - V.v1) }));
  }
  /* ── Paso 17: gráfica con los puntos que dio ngspice ── */
  function grafica() {
    const k = V.corrida, c = SIM.corridas[k], m = O.m, [T, e] = [[2.5, .5], [1.25, O.m ? .5 : .25], [9, 1]][k], y0 = m ? 44 : 64, col = (j) => c.puntos.map((r) => [r[0], r[j]]), igual = c.separa === 0, y1 = L.h - (m ? 24 : 60);
    const q = tiempo({ r: [-T, T], x1: L.w - (m ? 12 : 24), y0, y1, tf: 33, c: e, yl: y0 - (m ? 26 : 34), curvas: [...(igual ? [["v_1 = v_2", "azul", 3, , col(1)]] : [["v_2", "azul", 3, , col(2)], ["v_1", "tinta", 2.5, [6, 4], col(1)]]), ["v_sal", "guinda", 4.5, , col(4)]] });
    if (k === 2) raya([[q.X(0), q.W(8)], [q.X(33), q.W(8)]], 1.5, "tenue", [2, 4]); const x = q.X(M.TA), v = c.salida; raya([[x, y0], [x, y1]], 1.25, "tenue", [4, 4]); nodo(x, q.W(v), "guinda", 5); letra(`${cent(v)} V`, x + 10, q.W(v) + (k === 1 ? 17 : k === 2 ? 16 : -14), { b: 1, t: tl(), c: "guinda" });
  }
  function montaje() { const y = [O.ys, O.y2, O.yc], h = O.m ? 40 : 60, c = L.h * .46; Object.assign(O, { ys: c - h, y2: c + h, yc: c }); esquema(escala(M.casos.base), M.casos.base, { nombres: 1 }); [O.ys, O.y2, O.yc] = y; }

  const E = {
    repaso() { const s = S(), dos = s.h || s.hecho; if (!dos) tijeras({ azul: 0, sin2: 1, oculto: 1, r1: "0.4 V", solo: 1, der: 30, guinda: "union" }); else tijeras({ guinda: 0, sin1: 1, r2: "2 V", solo: 2, union: s.hecho ? llena(R.union, { v: "1.5" }) : "" , antes: 0 }); cuentas(); if (dos && !s.hecho) { const c = vivo(), D = escala(c); K.punto(g, D.xp, Y(1.5), 13, K.tono("fondo")); letra("?", D.xp, Y(1.5), { al: "center", b: 1, t: 18 }); } },
    zumbido() { dosPuntos(); cuentas(); }, uno() { dosPuntos(); cuentas(llena(R.enAB, { b: S().hecho ? "−2 V" : "?" })); },
    juntas() { conCaja(false); }, sola() { conCaja(true); },
    metodo() {
      const s = S(), k = s.k || 0, u = (v) => llena(R.mas, { v }); if (!k) tijeras({ sal: "v_sal", union: "− y +" }); else if (k === 1) tijeras({ union: u("0") }); else if (k === 2) tijeras({ guinda: 0, union: u("0.8") }); else tijeras({ union: k === 3 ? u("0.8") : "", cotas: k > 3 });
      cuentas([, llena(R.solo1, { v: "−2" }), "", llena(R.solo2, { v: "4" }), llena(R.juntas, { a: "−2", b: "4", v: "2" })][k]);
    },
    tijeras() { const ok = S().hecho, D = tijeras({ mi: O.m ? 62 : 82, oculto: !ok, guinda: ok ? "todo" : "union", asa: ok, cotas: ok }); cuentas(ok && llena(R.razon, { s: cent(V.v2 - V.v1), v: cent(M.salida(vivo())) })); if (ok) { asaDos(D, V.v1 - .5, V.v1 + .5, 0); asaJunta(D, -1.5, 1.5); } },
    divisor() { const ok = S().hecho; tijeras({ oculto: !ok, guinda: ok ? "todo" : 0 }); cuentas(ok && llena(R.juntas, { a: "−6", b: "7.5", v: "1.5" })); },
    completa() { const s = S(), ok = s.hecho; tijeras({ oculto: !ok, azul: s.h || ok ? "todo" : 0, guinda: ok ? "todo" : s.h ? "union" : 0, union: s.h || ok ? llena(R.mas, { v: "1" }) : "" }); cuentas(llena(ok ? R.juntas : R.solo1, { a: "−1.2", b: "3", v: ok ? "1.8" : "−1.2" })); },
    elige() {
      const c = circuito(), ok = S().hecho, meta = (D) => { raya([[O.x, Y(c.meta)], [O.fin, Y(c.meta)]], 2, "tinta", [6, 5]); segs.push([O.x, Y(c.meta), O.fin, Y(c.meta)]); };
      if (ok) tijeras({ antes: meta, cotas: 1 }); else { const D = escala({ ...c, r2: 45, r4: 45 }); tijeras({ D: { ...D, X: (k) => (k > 0 ? D.X(45) : D.X(k)) }, tapa: 1, azul: 0, guinda: 0, antes: meta, guias: [D.x1, D.xp] }); letra(llena(R.quieres, { v: n(c.meta) }), O.fin - 4, Y(c.meta) - (O.m ? 12 : 15), { al: "right", b: 1, t: tl() }); } cuentas(llena(ok ? R.razon : R.separa, { s: cent(c.v2 - c.v1), v: n(c.meta) }).replace(/^.*$/, (x) => (ok ? x : "")));
    },
    desajuste() { const s = S(), D = tijeras({ mi: O.m ? 62 : 82, der: 50, asa: 0, finR2: !!s.op }); cuentas(s.op ? llena(R.r2, { r: V.r2 }) : R.aun); if (s.op) { asaJunta(D, -1, 1); asaR2(D); } },
    cuela() { const ok = S().hecho, c = circuito(); tijeras({ oculto: !ok, guinda: ok ? "todo" : "union", azul: "todo", union: ok ? llena(R.union, { v: n(M.mas(c)) }) : "", baja: 1 }); cuentas(ok && llena(R.corr, { i: n((c.v1 - M.mas(c)) / c.r1, 3) })); },
    carga() { const ok = S().hecho; tijeras({ oculto: !ok, guinda: ok ? "todo" : "union", cotas: ok }); cuentas(); },
    pide() { const ok = S().hecho, c = M.casos.pide; if (ok) { const D = tijeras({ mi: O.m ? 116 : 150, rf: 1 }); seguidores(D, c); } else tijeras({ sinR1: 1 }); cuentas(ok ? "" : R.r13); },
    ejercicio() { const ok = S().hecho; tijeras({ oculto: !ok, guinda: ok ? "todo" : "union", cotas: ok }); cuentas(ok && llena(R.razon, { s: cent(V.v2 - V.v1), v: cent(M.salida(vivo())) })); },
    recuerda() { if (S().hecho) { tijeras({ cotas: 1 }); cuentas(llena(R.razon, { s: "0.3", v: "0.9" })); } else { ejes(null); letra(R.oculta, O.x + O.u / 2, Y(1), { al: "center", c: "tenue", t: tl() }); cuentas(); } },
    paraque() { if (S().hecho) { tijeras({ cotas: 1, union: llena(R.mas, { v: "1.2" }) }); cuentas(llena(R.juntas, { a: "−4", b: "6", v: "2" })); } else E.recuerda(); },
    simulador() { cuentas(); if (S().hecho) grafica(); else montaje(); },
    fin() { tijeras({ cotas: 1 }); cuentas(llena(R.razon, { s: "0.5", v: "2" })); }
  };
  function dibujar() { if (!O.u) return; cajas = []; segs = []; g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); E[p().id](); K.terminaCuadro(); }
  function cuadro(ahora, manual) { previo = ahora; if (sucio) { sucio = false; dibujar(); } if (!manual) requestAnimationFrame((q) => cuadro(q)); }

  /* ── Resumen: las mismas tijeras, en pequeño ── */
  function mini(k) {
    const l = (d, c = "tinta", w = 3, r = "") => `<path d="${d}" stroke="var(--${c})" stroke-width="${w}" ${r && `stroke-dasharray="${r}"`}/>`, pt = (x, y, c = "tinta") => `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--${c})"/>`, eje = l("M4 74H62", "tenue", 1.25), azul = l("M8 22L20 32L58 74", "azul", 3.5), dos = l("M8 26L58 74", "azul", 3.5);
    return `<svg viewBox="0 0 64 88" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${{
      separa: l("M4 34C12 6 20 6 32 34S52 62 60 34", "azul", 3) + l("M4 54C12 26 20 26 32 54S52 82 60 54", "guinda", 3) + l("M16 15V31M46 57V73", "tinta", 2),
      conexion: l("M4 18H8M22 18H28M50 18H58V44H46", "tinta", 2) + l("M8 18l2-4 4 8 4-8 4 4M28 18l3-4 4 8 4-8 4 8 4-8 3 4", "guinda", 2.5) + l("M25 18V36H30M25 70V52H30M30 28V60L46 44ZM4 70H8M22 70H28M50 70H54V76M48 76H60M51 80H57", "tinta", 2) + l("M8 70l2-4 4 8 4-8 4 4M28 70l3-4 4 8 4-8 4 8 4-8 3 4", "azul", 2.5),
      cuenta: l("M4 44H62", "tenue", 1.25) + l("M8 34L18 44L58 84", "guinda", 3.5) + l("M8 44L58 8", "azul", 3.5, "6 4") + pt(18, 44),
      tijera: eje + dos + l("M8 50L58 8", "guinda", 3.5) + l("M8 26V50M58 8V74", "tinta", 1.5, "3 3") + pt(22, 39),
      desajuste: l("M4 60H62", "tenue", 1.25) + l("M8 20L48 60", "azul", 8) + l("M8 20L58 70", "guinda", 3.5) + pt(58, 70, "guinda"),
      carga: eje + l("M4 34L18 42", "tinta", 3) + l("M18 42L58 74", "azul", 3.5) + l("M4 56L18 51", "tinta", 3) + l("M18 51L58 36", "guinda", 3.5) + pt(29, 48) }[k]}</svg>`;
  }
  base.iniciar();
  entrar(); pintar(); medir(); new ResizeObserver(medir).observe($("figura")); document.fonts?.load("14px Aula").then(() => { sucio = true; });
  window.__leccion = { V, ir, get i() { return i; }, get st() { return st; }, get cajas() { return cajas; }, get O() { return O; }, avanza() { dibujar(); } };
  requestAnimationFrame((q) => cuadro(q));
})();
