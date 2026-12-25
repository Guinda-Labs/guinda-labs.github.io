/* Kit de escenas: lo reutilizable en cualquier lección. Trazo con estela, asas accesibles, rótulos atados y un reloj. */
(function () {
  const K = {};
  const $ = (id) => document.getElementById(id);
  K.lerp = (a, b, u) => a + (b - a) * u;
  K.suave = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);   // la única curva de movimiento
  K.lim = (v, a, b) => Math.min(b, Math.max(a, v));
  K.color = {};
  const hex = (h) => { h = h.trim().replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  K.leerColores = () => { const e = getComputedStyle(document.documentElement); for (const n of ["fondo", "tinta", "tenue", "linea", "guinda", "ambar", "gas"]) K.color[n] = hex(e.getPropertyValue("--" + n)); };
  K.mezcla = (a, b, u) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join()})`;
  K.tono = (n, u) => K.mezcla(K.color.fondo, K.color[n], u);
  K.lienzo = (cv) => {
    const g = cv.getContext("2d"), o = { g, w: 0, h: 0 };
    o.ajustar = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); o.w = r.width; o.h = r.height; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = "round"; };
    return o;
  };
  K.linea = (g, pts, ancho, estilo, guion) => {
    if (pts.length < 2) return; g.save(); g.lineWidth = ancho; g.strokeStyle = estilo; if (guion) g.setLineDash(guion); g.beginPath(); let nueva = true;
    for (const p of pts) { if (!p) { nueva = true; continue; } nueva ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); nueva = false; }
    g.stroke(); g.restore();
  };
  K.tinte = (n1, n2, q, u) => K.mezcla(K.color.fondo, K.color[n1].map((c, i) => c + (K.color[n2][i] - c) * q), u);   // pasa de un color con significado a otro
  /* `tinte` (opcional): una fracción 0..1 por punto que lleva el trazo hacia `nombre2`. */
  /* Estela: de la cola a la punta, cada tramo opaco y más oscuro que el anterior (sin costuras entre tramos). null corta. */
  K.estela = (g, pts, ancho, nombre, base, tinte, nombre2 = "guinda") => {
    const n = pts.length; g.save(); g.lineCap = "round";
    for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i]; if (!a || !b) continue; const u = i / (n - 1), e = u * u * (3 - 2 * u);
      g.lineWidth = ancho * (.3 + .7 * e); g.strokeStyle = tinte && tinte[i] > .02 ? K.tinte(nombre, nombre2, tinte[i], base + (1 - base) * e) : K.tono(nombre, base + (1 - base) * e); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.restore();
  };
  K.punto = (g, x, y, r, estilo) => { g.fillStyle = estilo; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  /* Elementos HTML sobre el lienzo, por clave: se crean una vez y después solo se mueven. */
  const capa = $("encima"), vivos = new Map(); let usados = new Set();
  K.empiezaCuadro = () => { usados = new Set(); };
  K.terminaCuadro = () => { for (const [k, el] of vivos) if (!usados.has(k) && el !== document.activeElement?.closest?.("[data-k]")) { el.remove(); vivos.delete(k); } else if (!usados.has(k)) { el.remove(); vivos.delete(k); } };
  const poner = (k, crear) => { usados.add(k); let el = vivos.get(k); if (!el) { el = crear(); el.dataset.k = k; capa.appendChild(el); vivos.set(k, el); } return el; };
  const mover = (el, x, y, extra = "") => { el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${extra}`; };
  K.rotulo = (k, x, y, html, clase = "", ancla = "-50%") => { const el = poner(k, () => { const d = document.createElement("div"); d.className = "rot " + clase; return d; }); if (el._h !== html) { el.innerHTML = html; el._h = html; } mover(el, x, y, ` translateX(${ancla})`); return el; };
  /* `confirma`: el objeto se suelta con Entrar o espacio (y las flechas solo lo preparan). `sube(d)`: segundo eje para ↑ ↓.
     Asa: lo ámbar es lo que se puede agarrar. `o`: etiqueta, min, max, valor, paso, texto(v), mover(dx, dy, x, y), poner(v), llama */
  K.asa = (k, x, y, o) => {
    const el = poner(k, () => {
      const d = document.createElement("div"); d.className = "asa"; d.tabIndex = 0; d.setAttribute("role", "slider"); let p = null;
      d.addEventListener("pointerdown", (e) => { e.stopPropagation(); d.setPointerCapture(e.pointerId); p = [e.clientX, e.clientY]; d._o.inicia?.(); });
      d.addEventListener("pointermove", (e) => { if (!p) return; const r = capa.getBoundingClientRect(); d._o.mover(e.clientX - p[0], e.clientY - p[1], e.clientX - r.left, e.clientY - r.top); });
      const fin = () => { if (!p) return; p = null; d._o.suelta?.(); }; d.addEventListener("pointerup", fin); d.addEventListener("pointercancel", fin);
      d.addEventListener("keydown", (e) => { const q = d._o; if (q.confirma && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); q.suelta?.(); return; } if (q.sube && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); q.sube(e.key === "ArrowUp" ? 1 : -1); q.suelta?.(true); return; } const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; let v = s ? q.valor + s * q.paso : e.key === "Home" ? q.min : e.key === "End" ? q.max : null; if (v === null) return; e.preventDefault(); e.stopPropagation(); q.poner(K.lim(v, q.min, q.max)); if (!q.confirma) q.suelta?.(true); });
      return d; });
    el._o = o; el.classList.toggle("llama", !!o.llama); mover(el, x, y);
    const a = { "aria-label": o.etiqueta, "aria-valuemin": o.min, "aria-valuemax": o.max, "aria-valuenow": +o.valor.toFixed(2), "aria-valuetext": o.texto ? o.texto(o.valor) : String(+o.valor.toFixed(2)) };
    for (const n in a) if (el.getAttribute(n) !== String(a[n])) el.setAttribute(n, a[n]); return el;
  };
  K.pasos = (k, x, y, o) => {
    const el = poner(k, () => { const d = document.createElement("div"); d.className = "paso"; d.innerHTML = "<button>−</button><output></output><button>+</button>"; d.children[0].onclick = () => d._o.poner(d._o.valor - 1); d.children[2].onclick = () => d._o.poner(d._o.valor + 1); return d; });
    el._o = o; const t = o.texto(o.valor); if (el.children[1].textContent !== t) el.children[1].textContent = t; el.children[0].setAttribute("aria-label", o.etiqueta + ": menos"); el.children[2].setAttribute("aria-label", o.etiqueta + ": más"); mover(el, x, y, " translateX(-50%)");
  };
  /* Sonido: la misma lista de tamaños se oye como timbre. */
  let audio = null, osc = null, gan = null, ultimo = "";
  K.sonar = (tam) => {
    if (!tam) { if (gan) gan.gain.setTargetAtTime(0, audio.currentTime, .05); return; }
    if (!audio) { audio = new (window.AudioContext || window.webkitAudioContext)(); gan = audio.createGain(); gan.gain.value = 0; osc = audio.createOscillator(); osc.frequency.value = 110; osc.connect(gan).connect(audio.destination); osc.start(); }
    audio.resume(); const firma = tam.map((v) => v.toFixed(2)).join(); gan.gain.setTargetAtTime(.07, audio.currentTime, .08); if (firma === ultimo) return; ultimo = firma;
    const im = new Float32Array(Math.max(2, tam.length)); tam.forEach((v, i) => (im[i] = v)); osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(im.length), im, { disableNormalization: true }));
  };

  /* Chasquido: un golpe seco, para oír sucesos y no tonos. */
  K.chasquido = () => {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const n = Math.round(audio.sampleRate * .012), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.sin(i / 7) * Math.exp(-i / (n / 6));
    const s = audio.createBufferSource(), v = audio.createGain(); v.gain.value = .35; s.buffer = b; s.connect(v).connect(audio.destination); s.start();
  };
  /* Marco: todo lo que una lección repite y no debe reescribir: voz, momentos, salón, tema, pausa, reloj y pruebas.
     o = { guion, dibujos: [{pts, abierta}], cuadro(dt), entrar(i), salon(si), hacer(clave), previo?(i) → clave } */
  K.marco = (o) => {
    const G = o.guion, L = K.lienzo($("lienzo")), quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, fin = G.momentos.length - 1, hechos = new Set(), lz = [];
    const F = { L, quieto, i: 0, sala: false, corre: !quieto, toma: 1, sonido: false, antes: 0, clave: "", hechos, reloj: 0 };
    let previo = performance.now(), manual = false, desde = null, vis = null, firma = "", espera = 0;
    F.decir = (k, datos = {}) => { const par = (F.sala ? G.salon : G.momentos[F.i].frases)[k], [a, b] = par.map((s) => K.llena(s, datos)); F.clave = k; if (firma === a + b) return; firma = a + b;
      const s = $("voz"); s.classList.add("cambia"); clearTimeout(espera); espera = setTimeout(() => { $("frase").textContent = a; $("pista").innerHTML = b; s.classList.remove("cambia"); }, quieto ? 0 : 280); };
    F.lograr = (k = "logro", datos) => { hechos.add(G.momentos[F.i].id); F.decir(k, datos); $("seguir").classList.add("listo"); };
    F.hecho = (j = F.i) => hechos.has(G.momentos[j].id);
    /* Primero se mueve la cámara (0 a .6 de la toma); de .6 a 1 cambia el objeto. */
    F.camara = (meta) => { const u = quieto ? 1 : K.suave(Math.min(1, F.toma / .6)); if (!desde) desde = meta; vis = {}; for (const k in meta) vis[k] = u >= 1 ? meta[k] : K.lerp(desde[k] ?? meta[k], meta[k], u); return vis; };
    const corta = () => { if (vis) desde = { ...vis }; F.toma = 0; };
    const boton = () => { $("seguir").classList.toggle("listo", !F.sala && F.hecho()); $("seguir").textContent = F.sala ? "Volver" : F.i === fin ? (L.w < 700 ? "Salón" : "En el salón") : "Seguir"; };
    F.ir = (j) => { if (F.sala) sala(false); corta(); F.antes = F.i; F.i = K.lim(j, 0, fin); $("ahora").textContent = G.momentos[F.i].nombre; lz.forEach((z, k) => (k === F.i ? z.b.setAttribute("aria-current", "step") : z.b.removeAttribute("aria-current"))); o.entrar(F.i); boton(); };
    const sala = (si) => { corta(); F.sala = si; $("telefono").hidden = !si; if (si) $("ahora").textContent = ""; $("salon").setAttribute("aria-pressed", si); if (si) { o.salon(); boton(); } };
    F.salon = sala; F.mueve = corta;   // la cámara de un momento también puede cambiar sin cambiar de momento
    G.momentos.forEach((m, j) => { const li = document.createElement("li"), b = document.createElement("button"), c = document.createElement("canvas"); b.title = m.nombre; b.setAttribute("aria-label", `${j + 1}. ${m.nombre}`); const n = document.createElement("span"); n.textContent = m.nombre; b.append(c, n); li.append(b); $("momentos").append(li); b.onclick = () => F.ir(j); lz.push({ b, l: K.lienzo(c), ...o.dibujos[j] }); });
    const glifos = () => lz.forEach((z, j) => { const { g: q, w } = z.l, act = j === F.i && !F.sala; if (!act && z.firma === tema + act) return; z.firma = tema + act; const esc = (p) => p && [w / 2 + p[0] * w * .42, w / 2 - p[1] * w * .42], n = z.pts.length - 1;
      q.clearRect(0, 0, w, w); K.linea(q, z.pts.map(esc), 2.6, K.tono("tinta", act ? .16 : .34)); if (!act) return; const k = F.corre ? Math.floor((F.reloj * n) / 2.9) % n : n, s = [], cola = Math.round(n * .4);
      for (let a = 0; a <= cola; a++) { let d = k - cola + a; if (d < 0) { if (z.abierta) { s.push(null); continue; } d += n; } s.push(esc(z.pts[d])); } K.estela(q, s, 3.6, "tinta", .3); });
    let tema = localStorage.getItem("aula-tema") || (matchMedia("(prefers-color-scheme:dark)").matches ? "oscuro" : "claro");
    const vestir = () => { document.documentElement.dataset.tema = tema; K.leerColores(); }; $("tema").onclick = () => { tema = tema === "claro" ? "oscuro" : "claro"; localStorage.setItem("aula-tema", tema); vestir(); };
    const icono = () => { $("pausa").innerHTML = F.corre ? '<svg viewBox="0 0 18 18"><path d="M5 3v12M13 3v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 18 18"><path d="M5 3l10 6-10 6z" fill="currentColor"/></svg>'; $("pausa").setAttribute("aria-label", F.corre ? "Pausar el movimiento" : "Reanudar el movimiento"); };
    $("pausa").onclick = () => { F.corre = !F.corre; icono(); }; $("oir").onclick = () => { F.sonido = !F.sonido; $("oir").setAttribute("aria-pressed", F.sonido); };
    $("salon").onclick = () => (F.sala ? F.ir(F.i) : sala(true)); $("seguir").onclick = () => (F.sala ? F.ir(F.i) : F.i === fin ? sala(true) : F.ir(F.i + 1));
    $("voz").addEventListener("click", (e) => { const h = e.target.dataset?.hacer; if (h) o.hacer(h); });
    addEventListener("keydown", (e) => { if (e.target.closest?.(".asa,.paso")) return; if (e.key === "ArrowRight") F.ir(F.i + 1); if (e.key === "ArrowLeft") F.ir(F.i - 1); if (e.key === " " && e.target === document.body) { e.preventDefault(); $("pausa").click(); } });
    const pinta = (dt) => { F.reloj += F.corre ? dt : 0; F.toma = Math.min(1, F.toma + dt / 1.9); L.g.clearRect(0, 0, L.w, L.h); K.empiezaCuadro(); o.cuadro(dt); K.terminaCuadro(); glifos(); };
    const late = (a) => { const dt = K.lim((a - previo) / 1000 || 0, 0, .05); previo = a; if (!manual) pinta(dt); requestAnimationFrame(late); };
    F.avanza = (s) => { manual = true; for (let k = 0; k < Math.round(s * 60); k++) pinta(1 / 60); manual = false; };   // pruebas: sin depender de la pestaña visible
    F.arranca = () => { const medir = () => { L.ajustar(); lz.forEach((z) => { z.l.ajustar(); z.firma = null; }); if (L.w) pinta(0); }; vestir(); icono(); L.ajustar(); lz.forEach((z) => z.l.ajustar()); const h = +location.hash.slice(1); F.ir(h >= 1 && h <= fin + 1 ? h - 1 : 0); F.toma = 1; if (location.hash === "#salon") sala(true); new ResizeObserver(medir).observe($("escenario")); requestAnimationFrame(late); };
    return F;
  };
  K.llena = (s, datos) => s.replace(/\{(\w+)\}/g, (_, k) => datos[k] ?? "");
  window.Kit = K;
})();
