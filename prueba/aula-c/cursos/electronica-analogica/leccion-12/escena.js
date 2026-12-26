/* Panel, dibujo y asas de la lección. El modelo estático usa V, mA y kΩ. */
(function () {
 const M=window.Modelo,K=window.Kit,G=window.GUION,SIM=window.SIMULACION,R={},B=G.botones,P=G.pasos,$=id=>document.getElementById(id),n=M.num;
 const cent=v=>n(v,2),dec=v=>n(v,1),L=K.lienzo($("lienzo")),g=L.g,CLAVE="aulac-electronica-l12",{llena,esc,par}=Lecciones;
 const base=Lecciones.crear({M,K,G,clave:CLAVE,indice:()=>i,cambiarIndice:k=>(i=k),estado:()=>st,entrar,pintar,mini,junta:h=>junta(h),ensuciar:()=>(sucio=true)});
 let {i,st}=base.inicial;
 const {p,S,hecho,val,lograr,abrir,actualiza}=base,ir=base.ir;
 const variante=id=>st[id]?.variante===id+"b"?id+"b":id,clave=()=>p().variantes?variante(p().id):p().id,caso=()=>M.casos[clave()]||{};
 const V={ib:0,beta:200,corrida:0,agarre:0};let O={},cajas=[],sucio=true;
 function entrar(){V.ib=S().hecho?(p().id==="activa"?1:p().id==="saturacion"?2.5:0):0;V.beta=S().hecho&&p().id==="lote_beta"?50:200;V.corrida=0;document.body.dataset.paso=p().id;if(p().id==="fin"){S().hecho=P.every(q=>q.id==="fin"||hecho(q.id));}sucio=true;if(O.u)medir();}
  /* ── Panel ── */
  const dato = () => p().variantes?.[clave()] || {}, hueco = () => (p().huecos ? p().huecos[S().h || 0] : p()), llave = () => (p().variantes ? clave() : hueco().campo.k);
  /* Primero se mueve la figura; después se responde. */
  const falta = () => {
    const s = S(), id = p().id; if (s.hecho || s.h) return false; const lo = s.lo ?? 1e9, hi = s.hi ?? -1e9;
    return { activa: () => lo > 0 || hi < 1, saturacion: () => hi < 2.1, lote_beta: () => lo > 50 || hi < 200 }[id]?.() || false;
  };
  const td = (v, c = "") => `<td class="${c}">${v}</td>`;
  const salio = (k) => `${cent(k === 0 ? SIM.corridas[0].vc : k === 1 ? SIM.corridas[1].Ic : SIM.corridas[2].vc )} ${k === 1 ? "mA" : "V"}`;
  function tabla() {
    const T = G.tabla, s = S();
    return `<table aria-label="${T.nombre}"><thead><tr>${[T.corrida, T.f, T.pide, T.mide, T.tuyo, ...(s.hecho ? [T.salio] : [])].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p().campos.map((q, k) => `<tr>${td(k + 1)}${td(q.f)}${td(q.pide)}${td(q.mide, "peq")}${td(s.hecho ? esc(val(q.k)) : `<input id="in-${q.k}" data-v="${q.k}" autocomplete="off" aria-label="${q.t}, ${q.u}" value="${esc(val(q.k))}">`)}${s.hecho ? td(salio(k), "q") : ""}</tr>`).join("")}</tbody></table>`;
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
    const q = p(), s = S(), d = dato(), fuera = ((s.hecho || s.k > 1) && q.id === "simulador") || (q.id === "completa" && s.k > 0) || (s.hecho && ["recuerda", "decide"].includes(q.id));
    let h = `<div class="texto${s.k || (s.h && !hueco().texto) || (s.hecho && q.id !== "fin") ? " leido" : ""}${fuera ? " fuera" : ""}">${par((hueco().texto || q.texto).map((x) => llena(x, d)))}</div>`;
    if (q.cuenta) { h += s.k ? `<ol class="cuenta">${q.cuenta.slice(0, s.k).map((x) => `<li>${x}</li>`).join("")}</ol>` : ""; if ((s.k || 0) < q.cuenta.length) return h + `<div><button class="principal" data-hacer="cuenta">${llena(q.boton, { n: (s.k || 0) + 1 })}</button></div>`; if (!q.opciones && !q.campo) return h; }
    if (q.id === "fin") { const faltan = P.filter((x) => x.id !== "fin" && !hecho(x.id)); return h + par(faltan.length ? [llena(q.falta, { lista: faltan.map((x) => x.indice).join("; ") })] : [q.completa, q.queda]) + `<div class="campo"><button data-hacer="resumen">${B.resumen}</button><a class="boton" href="../index.html">${q.curso}</a></div>`; }
    if (q.prediccion) return h + (s.hecho ? tabla() + `<div class="campo">${q.campos.map((c, k) => `<button data-corrida="${k}" aria-pressed="${V.corrida === k}">${llena(q.ver, { n: k + 1 })}</button>`).join("")}</div>` : `<p class="tarea">${q.tarea}</p><form>${tabla()}<button class="principal">${q.boton}</button></form>`);
    if (["decide1","decide2"].includes(q.id)) h += `<table aria-label="Candidatos comerciales"><thead><tr><th>R_B</th><th>I_B</th></tr></thead><tbody>${[2.2,.82,.18].map(r=>`<tr><td>${r} kΩ</td><td>${q.id==="decide1"&&r===.82&&!s.hecho?"?":cent(M.base(5,r))} mA</td></tr>`).join("")}</tbody></table>`;
    h += `<p class="tarea">${llena(hueco().tarea, d)}</p>`;
    return h + (hueco().opciones ? botones(hueco()) : campo());
  }
  const nota = () => { const q = p(); if (!q.nota || (q.id !== "fin" && !S().hecho)) return ""; return `<p class="nota">${llena(q.nota, { ...dato(), version: SIM.version.replace("-", " ") })}</p>`; };
  function aviso() {
    const q = p(), s = S(), d = dato(), h = hueco(); if (q.id === "fin") return "";
    const rep = s.hecho ? `<div class="acciones">${q.archivo ? `<a class="liga" href="laboratorio/interruptor-bjt.cir" download>${q.archivo}</a>` : ""}<button class="liga" data-hacer="repetir">${B.repetir}</button></div>` : "";
    if (h.opciones) { const o = h.opciones.find((x) => x.id === s.op); return o ? `<p>${o.r}</p>${rep}` : s.antes && falta() ? `<p>${q.antes}</p>` : s.paso ? `<p>${s.paso}</p>` : ""; }
    if (q.prediccion && s.simulado) { const mal = q.campos.map((c) => { const r = M.juzgar(c.k, M.leer(val(c.k), c.u)); return r === "bien" ? "" : q.mal[c.k][r] || q.mal[c.k].otro; }).filter(Boolean); return par(mal.length ? mal : [llena(q.bien, { n: 3 }) + " " + q.cierre]) + rep; }
    if (s.hecho) return `<p>${llena(h.bien, d)}</p>${q.variantes && s.ay > 2 ? `<p>${B.porAyuda}</p><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : q.variantes ? `<div class="acciones"><button data-hacer="variante">${B.variante}</button></div>` : ""}${rep}`;
    if (s.sol) return `<ol class="cuenta">${d.solucion.map((x) => `<li>${x}</li>`).join("")}</ol><div class="acciones"><button data-hacer="variante">${B.variante}</button></div>`;
    let r = ""; if (s.err) r = `<p>${q.prediccion ? llena(q.ilegible, { n: s.en }) : s.err === "mover" ? q.antes : (s.err === "ilegible" ? "" : llena(B.pusiste, { v: esc(s.v) }) + " ") + llena(h.mal[s.err], d)}</p>`;
    else if (s.paso) r = `<p>${s.paso}</p>`;
    if (q.variantes && s.n > 1) r += `<div class="acciones"><button class="liga" data-hacer="solucion">${B.solucion}</button></div>`; return r;
  }
  function ayudas() { const q = hueco(), s = S(); if (!q.ayudas || s.hecho || s.sol || (p().cuenta && (s.k || 0) < p().cuenta.length)) return ""; return Lecciones.ayudas(q, s, dato(), B); }
  /* Un dato y su unidad no se parten entre renglones; los nombres con guion bajo se muestran con subíndice. */
  const junta = (h) => h.split(/(<[^>]+>)/g).map((trozo, k) => k % 2 ? trozo : trozo.replace(/ = (−?[\d.]+)/g, "\u00a0=\u00a0$1").replace(/ = (v_|R|f_|K|A)/g, "\u00a0=\u00a0$1").replace(/([\d.]) (kΩ|µF|µA|mA|kHz|Hz|V|ms|%)(?![\wáéíóú])/g, "$1\u00a0$2").replace(/(?<=[\d.szVCΩF)]) ([÷·+−]) (?=[\d(A])/g, "\u00a0$1\u00a0").replace(/R3 · C/g, "R3\u00a0·\u00a0C").replace(/([vfVIR])_(sal|entr|op|rect|prom|CE|BE|CC|m|c|C|B|a|b|\+)(?![a-z])/g, '<span class="v">$1<sub>$2</sub></span>')).join("");
  const pon = (el, h) => { if (el._h !== h) { el.innerHTML = junta(h); el._h = h; } };
  const tapada = () => p().id === "recuerda1" && !S().hecho;
  function pintar() {
    const q = p(), foco = document.activeElement?.id; pon($("pregunta"), llena(q.pregunta, dato())); pon($("cuerpo"), cuerpo()); pon($("aviso"), aviso()); pon($("ayudas"), ayudas()); pon($("nota"), nota()); if (foco && foco.startsWith("in-")) $(foco)?.focus({ preventScroll: true });
    $("resumen").disabled = tapada(); base.progreso(); describir(); sucio = true;
  }
  function describir() {
    $("figura").setAttribute("aria-label", tapada() ? "La figura vuelve cuando respondas." : p().id === "limite_op" ? "Columna de voltaje de la fuente y la carga. Corriente por calcular." : ["simulador","fin"].includes(p().id) ? S().hecho || p().id === "fin" ? "Pulso de mando y voltaje de colector contra tiempo en ms." : "Tres circuitos NPN. Predice sus salidas antes de ver las curvas." : "Colector: altura en V. Corriente de base en mA. Circuito NPN con emisor a tierra.");
  }

  /* ── Respuestas ── */
  const sigueHueco = () => { const s = S(); s.h = (s.h || 0) + 1; s.ay = 0; s.err = null; s.n = 0; };
  $("cuerpo").addEventListener("submit", (e) => {
    e.preventDefault(); const q = p(), s = S(); if (s.hecho) return;
    if (q.prediccion) { for (const [k, c] of q.campos.entries()) if (M.leer(val(c.k), c.u) === null) { Object.assign(s, { err: "ilegible", en: k + 1 }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; } s.err = null; s.simulado = true; s.hecho = q.campos.every(c => M.juzgar(c.k, M.leer(val(c.k), c.u)) === "bien"); base.guardar(); return actualiza(); }
    if (falta()) { Object.assign(s, { err: "mover", v: "" }); actualiza(); return; }
    const c = hueco().campo, v = M.leer(val(c.k), c.u), r = M.juzgar(llave(), v);
    if (r !== "bien") { Object.assign(s, { err: r, v: v === null ? "" : n(v), n: (s.n || 0) + (r !== "ilegible") }); actualiza(); $("in-" + c.k).focus({ preventScroll: true }); return; }
    s.err = null; s.sol = false;
    if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().bien; sigueHueco(); s.paso = t; actualiza(); const x = hueco().campo; (x ? $("in-" + x.k) : document.querySelector("[data-op]")).focus({ preventScroll: true }); $("panel").scrollTop = 0; return; }
    lograr(); actualiza();
  });
  $("panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const s = S(), q = p(), o = b.dataset.op, h = b.dataset.hacer;
    if (b.dataset.corrida) { V.corrida = +b.dataset.corrida; pintar(); document.querySelector(`[data-corrida="${V.corrida}"]`).focus({ preventScroll: true }); }
    if (o) {
      let sigue = 0; if (falta()) s.antes = 1; else {
        // Al acertar se conserva el caso observado que explica la respuesta.
        if (q.opciones.find(x=>x.id===o)?.bien) {if(q.id==="activa")V.ib=1;if(q.id==="saturacion")V.ib=2.5;if(q.id==="lote_beta")V.beta=50;}
        s.op = o; s.paso = ""; if (!hueco().opciones.find((x) => x.id === o).bien) s.hecho = false; else if (q.huecos && (s.h || 0) < q.huecos.length - 1) { const t = hueco().opciones.find((x) => x.id === o).r; sigueHueco(); s.op = null; sigue = 1; s.paso = t; } else lograr(); }
      if (sigue) { actualiza(); $("panel").scrollTop = 0; (document.querySelector("#cuerpo [data-op],#cuerpo input"))?.focus({ preventScroll: true }); } else { actualiza(); document.querySelector(`[data-op="${o}"]`)?.focus({ preventScroll: true }); }
    }
    if (h === "ayuda") base.pedirAyuda(() => document.querySelector("#cuerpo input,#cuerpo [data-op]"));
    if (h === "cuenta") { s.k = (s.k || 0) + 1; if (s.k >= q.cuenta.length && !q.opciones && !q.campo) lograr(); actualiza(); const sig = document.querySelector("[data-hacer=cuenta]"); (sig || document.querySelector("#cuerpo input,#cuerpo [data-op]") || $("seguir")).focus({ preventScroll: true }); (sig || document.querySelector("#cuerpo form,#cuerpo .opciones"))?.scrollIntoView({ block: "nearest" }); }
    if (h === "resumen") abrir("resumen"); if (h === "repetir") base.repetir();
    if (h === "solucion") { s.sol = true; actualiza(); } if (h === "variante") { st[q.id] = { variante: clave() === q.id ? q.id + "b" : q.id }; entrar(); actualiza(); $("panel").scrollTop = 0; $("pregunta").focus({ preventScroll: true }); }
  });

  const raya = (q, a, c, d) => K.linea(g, q, a, K.tono(c), d), tl = () => (O.m ? 13 : 15);
  const fuente = (z, b) => { g.font = `${b ? 700 : 400} ${z}px Aula, AulaMat, "Segoe UI", sans-serif`; };
  function mide(s, o = {}) {
    const t = o.t || 14, sub = Math.max(10, t * .75), tr = [], re = /([vVIR])_(sal|entr|op|rect|prom|CE|BE|CC|m|c|C|B|a|b|\+)/g; let ult = 0, q, a = 0;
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
      if (k % salto === 0) letra(n(k * o.cy, 2), x0 - 16, Y(k * o.cy), { al: "right", c: "tenue", b: k === 0 });
    }
    for (let k = 0; k <= ultX; k++) {
      if(o.sinX)continue;hilo(X(k * o.cx), y0, X(k * o.cx), y1);
      if (k === ultX) letra(`${n(k * o.cx)} ${o.ux}`, Math.min(X(k * o.cx) + 8, x1 + (O.m ? 10 : 14)), y1 + 20, { al: "right", c: "tenue" });
      else if ((ultX - k) % sx === 0 || k === 0) { if (X((ultX - k) * o.cx) - X(0) > (O.m ? 50 : 60)) letra(n(k * o.cx), X(k * o.cx), y1 + 20, { al: "center", c: "tenue" }); }
    }
    if (ry[0] <= 0 && ry[1] >= 0) raya([[x0, Y(0)], [x1, Y(0)]], 1.75, "tinta");
    raya([[x0, y0 - 5], [x0, y1]], 1.75, "tinta"); letra(o.uy, x0 - 8, y0 - 22, { al: "right", c: "tenue" });
    return { X, Y, x0, x1, y0, y1 };
  }
  function traza(q, f, w, col, d) { const pts = []; for (let x = q.x0; x <= q.x1 + .01; x += 1) pts.push([x, q.Y(f(x))]); g.save(); g.beginPath(); g.rect(q.x0, q.y0 - 3, q.x1 - q.x0 + 2, q.y1 - q.y0 + 6); g.clip(); raya(pts, w, col, d); g.restore(); }
  function flecha(a, b, w, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(l * .55, O.m ? 9 : 12), z = h * .45, e = [b[0] - u[0] * h, b[1] - u[1] * h]; raya([a, [b[0] - u[0] * h * .7, b[1] - u[1] * h * .7]], w, c); g.beginPath(); g.moveTo(...b); g.lineTo(e[0] - u[1] * z, e[1] + u[0] * z); g.lineTo(e[0] + u[1] * z, e[1] - u[0] * z); g.closePath(); g.fillStyle = K.tono(c); g.fill(); }

  function zig(p0, p1, c = "tinta", z = O.m ? 4.5 : 6.5) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, q0 = Math.min(l * .16, O.m ? 8 : 12), k = Math.max(4, 2 * Math.round((l - 2 * q0) / (O.m ? 14 : 20)));
    const pt = (s, w) => [p0[0] + ux * s - uy * w, p0[1] + uy * s + ux * w], q = [p0, pt(q0, 0)];
    for (let j = 0; j < k; j++) q.push(pt(q0 + (l - 2 * q0) * (j + .5) / k, j % 2 ? z : -z));
    q.push(pt(l - q0, 0), p1); raya(q, 2.25, c);
  }
  function tierra(x, y) { raya([[x, y], [x, y + 7]], 2, "tinta"); [9, 5.5, 2].forEach((w, k) => raya([[x - w, y + 7 + k * 3.5], [x + w, y + 7 + k * 3.5]], 1.8, "tinta")); }

 function medir(){L.ajustar();const m=L.w<430||L.h<400,x=m?42:54,y=m?32:54,fin=L.w-(m?20:30),y0=L.h-(m?182:224);O={m,x,u:fin-x,fin,y,y0};$("cuentas").style.cssText=`top:auto;bottom:4px;left:${x}px;width:${fin-x}px`;sucio=true;dibujar();}
 function circuito(c,oculto=false){
  const W=Math.min(O.u,360),a=O.x+(O.u-W)/2,y=O.y0+108,xb=a+W*.56,xc=xb+32,xr=a+W*.23;
  const t={t:13},corrienteImpuesta=["activa","cuenta_activa","saturacion","ic_sat"].includes(p().id);
  borne(a,y);
  // Primero descubres el efecto de I_B; R_B y el mando aparecen al calcular su caída.
  if(corrienteImpuesta)flecha([a,y],[xb,y],2.1,"tinta");
  else {raya([[a,y],[xr-20,y]],2.1,"tinta");zig([xr-20,y],[xr+20,y]);raya([[xr+20,y],[xb,y]],2.1,"tinta");}
  raya([[xb,y-13],[xb,y+13]],2.5,"tinta");raya([[xb,y-8],[xc,y-28],[xc,y-30]],2.1,"tinta");
  flecha([xb,y+8],[xc,y+29],2.1,"tinta");tierra(xc,y+29);
  zig([xc,y-38],[xc,y-65]);raya([[xc,y-48],[xc,y-52]],2.1,"tinta");
  letra(corrienteImpuesta?"I_B":`${c.entrada??5} V`,a,y+20,t);
  if(!corrienteImpuesta)letra(p().id==="base_ley"&&!S().hecho?"R_B · ? V":c.Rb===null?"R_B":`R_B ${oculto?"?":n(c.Rb,2)} kΩ`,xr,y-20,{...t,al:"center"});
  letra(`R_C ${n(c.Rc)} kΩ`,xc+14,y-37,t);
  letra(`V_CC ${c.Vcc} V`,xc-12,y-45,{...t,al:"right"});
  letra("v_C",xc+14,y-24,{...t,b:1});letra("B",xb-4,y+25,{...t,al:"right"});
  letra("E",xc+15,y+20,t);nodo(xc,y-28);if(p().id==="base_ley")letra("V_BE 0.7 V",xc+16,y+42,{t:13});
 }
 function grafica(k){
  const c=SIM.corridas[k],q=plano({x0:O.x,x1:O.fin,y0:O.y+18,y1:L.h-72,rx:[0,10],ry:[0,12],cx:2,cy:2,ux:"ms",uy:"V"});
  letra("Eje horizontal: tiempo (ms)",O.x,O.y-10,{t:13});
  raya(c.puntos.map(r=>[q.X(r[0]),q.Y(r[1])]),1.75,"guinda");
  raya(c.puntos.map(r=>[q.X(r[0]),q.Y(r[2])]),3.75,"tinta");
  cuentas(`Guinda: mando · tinta: v_C. I_C del caso = ${cent(c.Ic)} mA.`);
 }
 function figura(){
  const id=p().id,ok=S().hecho,c={...caso()};
  if(tapada()){letra("La figura vuelve cuando respondas",L.w/2,L.h/2,{al:"center",t:14,c:"tenue"});cuentas();return;}
  if(id==="simulador"||id==="fin"){
   if(id==="fin"&&!ok){letra("Completa los pasos para ver tu comprobación",L.w/2,L.h/2,{al:"center",t:14,c:"tenue"});cuentas();return;}
   if(ok||id==="fin")return grafica(V.corrida);
   // Las condiciones son visibles; las salidas siguen reservadas a la predicción.
   for(const [j,text] of ["1 · R_B 10 kΩ · β 100 · mando 5 V","2 · R_B 0.82 kΩ · β 50 · mando 5 V","3 · R_B 0.82 kΩ · β 200 · mando 0 V"].entries())letra(text,O.x,28+j*27,{t:13});
   letra("Mando → R_B → base NPN",O.x,135,{t:14,b:1});
   letra("12 V → carga 0.1 kΩ → colector",O.x,165,{t:14});
   letra("Emisor → tierra",O.x,195,{t:14});cuentas("Primero predices. Después comparas.");return;
  }
  const libre=["activa","saturacion","lote_beta"].includes(id),esBeta=id==="lote_beta";
  if(libre){c.Ib=esBeta?M.base(5,3.3):V.ib;c.beta=esBeta?V.beta:100;c.Rb=esBeta?3.3:null;}
  const max=id==="activa"?1:id==="saturacion"?2.5:id==="lote_beta"?3:["decide1","decide2"].includes(id)?25:3;
  const q=plano({x0:O.x,x1:O.fin,y0:O.y,y1:O.y0,rx:[0,max],ry:[0,c.Vcc],cx:max/5,cy:2,ux:"mA",uy:"V",sinX:id==="limite_op"});
  letra(id==="limite_op"?"Altura en V · conexión directa":"v_C · altura del colector",O.x+24,O.y-16,{t:13,b:1});
  raya([[q.x0,q.Y(c.Vcc)],[q.x1,q.Y(c.Vcc)]],1.75,"guinda");
  if(id==="metodo_rb"){c.Rb=ok?1.5:4.3/2.36;c.Ib=M.base(5,c.Rb);}
  const resultado=M.transistor(c.Ib,c.beta,c.Vcc,c.Rc);
  const mostrar=id!=="base_ley"&&(libre||ok||["ic_sat","metodo_rb","completa_rb","recuerda2"].includes(id));
  if(mostrar&&id!=="limite_op"){
   traza(q,x=>M.transistor((x-q.x0)*max/(q.x1-q.x0),c.beta,c.Vcc,c.Rc).vc,3.75,"tinta");
   const x=q.X(c.Ib),y=q.Y(resultado.vc);
   raya([[x,q.Y(c.Vcc)],[x,y]],4,"azul");nodo(x,y,"tinta",5);
   if(ok||libre)letra(`v_C ${cent(resultado.vc)} V`,q.x1-5,q.y0+20,{al:"right",t:13,b:1});
  }else if(id!=="limite_op")letra("v_C = ?",q.x1-5,q.y0+22,{al:"right",t:14,b:1});
  if(id==="limite_op"){
   raya([[q.X(.6),q.Y(0)],[q.X(.6),q.Y(12)]],4,"azul");
   letra("Mando: máximo 20 mA",q.x0+15,q.y0+26,{t:13});
   letra(ok?"Carga: 120 mA":"Carga: ? mA",q.x0+15,q.y0+50,{t:13,b:1});
  }
  if(["saturacion","metodo_rb"].includes(id)&&(ok||id==="metodo_rb")){
   raya([[q.x0,q.Y(.2)],[q.x1,q.Y(.2)]],1.5,"azul",[4,4]);
  }
  if(id==="limite_op"){
   const y=O.y0+108,x=O.x+O.u*.5;zig([x,y-30],[x,y+12]);tierra(x,y+12);
   letra("R_C 0.1 kΩ",x+18,y-5,{t:13});letra("Fuente 12 V",x,y-32,{t:13,al:"center"});
  }else circuito(c,["ejercicio_rb","completa_rb"].includes(id)&&!ok);
  const ocultar=(!ok&&!libre)||id==="base_ley";
  cuentas(id==="base_ley"?"Mando 5 V · base 0.7 V · emisor 0 V":id==="limite_op"?"Fuente independiente: 12 V. El mando solo entrega la orden.":`I_B = ${["decide1","ejercicio_rb"].includes(id)&&!ok?"?":cent(c.Ib)} mA · I_C = ${ocultar?"?":cent(resultado.Ic)} mA · v_C = ${ocultar?"?":cent(resultado.vc)} V`);
  if(libre&&!ok){
   // El asa de β tiene una pista independiente: nunca convierte altura en ganancia.
   const min=esBeta?50:0,lim=esBeta?200:max,v=esBeta?V.beta:V.ib;
   const y=esBeta?O.y0-24:q.Y(resultado.vc),x=esBeta?q.x0+(q.x1-q.x0)*(v-min)/(lim-min):q.X(v);
   if(esBeta){raya([[q.x0,y],[q.x1,y]],2,"ambar");letra(`β ${n(v,0)}`,q.x0+18,q.y0+42,{t:13,c:"tinta"});}
   if(!S().movio)letra("Arrastra ↔",q.x0+40,q.y0+62,{t:13,c:"tenue"});
   const poner=v=>{v=K.lim(Math.round(v*(esBeta?1:100))/(esBeta?1:100),min,lim);if(esBeta)V.beta=v;else V.ib=v;const s=S();s.movio=1;s.lo=Math.min(s.lo??(esBeta?200:0),v);s.hi=Math.max(s.hi??(esBeta?200:0),v);s.err=null;sucio=true;};
   K.asa(esBeta?"beta":"base",x,y,{etiqueta:esBeta?"Ganancia β":"Corriente de base",min,max:lim,valor:v,paso:esBeta?10:.1,texto:esBeta?`β ${n(v,0)}`:`I_B ${cent(v)} mA`,llama:!S().movio,inicia:()=>V.agarre=v,mover:dx=>poner(V.agarre+dx*(lim-min)/(q.x1-q.x0)),poner,suelta:()=>actualiza()});
  }
 }
 const E=Object.fromEntries(P.map(q=>[q.id,figura]));
 function dibujar(){if(!O.u)return;cajas=[];g.clearRect(0,0,L.w,L.h);K.empiezaCuadro();E[p().id]();K.terminaCuadro();}
 function cuadro(){if(sucio){sucio=false;dibujar();}requestAnimationFrame(cuadro);}
 function mini(){return '<svg viewBox="0 0 64 88" fill="none" stroke="var(--ipn-tinta)" stroke-width="2.25" aria-hidden="true"><path d="M5 45h20m0-15v30m0-23 22-17V5m-22 48 22 17v12m-8-2h16"/></svg>';}
 base.iniciar();entrar();pintar();medir();new ResizeObserver(medir).observe($("figura"));document.fonts?.load("14px Aula").then(()=>{sucio=true;});
 window.__leccion={V,ir,get i(){return i;},get st(){return st;},get cajas(){return cajas;},get O(){return O;},avanza(){medir();}};requestAnimationFrame(cuadro);
})();
