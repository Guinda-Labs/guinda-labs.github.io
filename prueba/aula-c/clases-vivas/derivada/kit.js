/* Kit de escenas: lo reutilizable en cualquier lección. Trazo con estela, asas accesibles, rótulos atados y un reloj. */
(function () {
  const K = {};
  const $ = (id) => document.getElementById(id);
  K.lerp = (a, b, u) => a + (b - a) * u;
  K.suave = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);   // la única curva de movimiento
  K.lim = (v, a, b) => Math.min(b, Math.max(a, v));
  K.color = {};
  const hex = (h) => { h = h.trim().replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  K.leerColores = () => { const e = getComputedStyle(document.documentElement); for (const n of ["fondo", "tinta", "tenue", "linea", "guinda", "ambar"]) K.color[n] = hex(e.getPropertyValue("--" + n)); };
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
  /* Estela: de la cola a la punta, cada tramo opaco y más oscuro que el anterior (sin costuras entre tramos). null corta. */
  K.estela = (g, pts, ancho, nombre, base) => {
    const n = pts.length; g.save(); g.lineCap = "round";
    for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i]; if (!a || !b) continue; const u = i / (n - 1), e = u * u * (3 - 2 * u);
      g.lineWidth = ancho * (.3 + .7 * e); g.strokeStyle = K.tono(nombre, base + (1 - base) * e); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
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
  /* Asa: lo ámbar es lo que se puede agarrar. `o`: etiqueta, min, max, valor, paso, texto(v), mover(dx, dy, x, y), poner(v), llama */
  K.asa = (k, x, y, o) => {
    const el = poner(k, () => {
      const d = document.createElement("div"); d.className = "asa"; d.tabIndex = 0; d.setAttribute("role", "slider"); let p = null;
      d.addEventListener("pointerdown", (e) => { e.stopPropagation(); d.setPointerCapture(e.pointerId); p = [e.clientX, e.clientY]; d._o.inicia?.(); });
      d.addEventListener("pointermove", (e) => { if (!p) return; const r = capa.getBoundingClientRect(); d._o.mover(e.clientX - p[0], e.clientY - p[1], e.clientX - r.left, e.clientY - r.top); });
      const fin = () => { if (!p) return; p = null; d._o.suelta?.(); }; d.addEventListener("pointerup", fin); d.addEventListener("pointercancel", fin);
      d.addEventListener("keydown", (e) => { if (d._o.plano) { const f = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); d._o.plano(...f); } return; }   // plano(dx, dy): asas que se mueven en dos direcciones, p. ej. una pluma
        const q = d._o, s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; let v = s ? q.valor + s * q.paso : e.key === "Home" ? q.min : e.key === "End" ? q.max : null; if (v === null) return; e.preventDefault(); e.stopPropagation(); q.poner(K.lim(v, q.min, q.max)); q.suelta?.(true); });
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
  /* ── Añadido por «derivada» (reutilizable) ── */
  /* Nota: una sola altura de sonido que sigue a una cantidad. null la calla. */
  let oN = null, gN = null;
  K.nota = (hz) => {
    if (hz === null) { if (gN) gN.gain.setTargetAtTime(0, audio.currentTime, .06); return; }
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (!oN) { gN = audio.createGain(); gN.gain.value = 0; oN = audio.createOscillator(); oN.type = "triangle"; oN.connect(gN).connect(audio.destination); oN.start(); }
    audio.resume(); oN.frequency.setTargetAtTime(hz, audio.currentTime, .03); gN.gain.setTargetAtTime(.06, audio.currentTime, .06);
  };
  /* Acercar con dos dedos o con la rueda. fn recibe el factor (>1 acerca); empieza() se llama al poner el segundo dedo. */
  K.pellizco = (el, fn, empieza) => {
    const d = new Map(), largo = () => { const [a, b] = [...d.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }; let antes = 0;
    el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") return; d.set(e.pointerId, [e.clientX, e.clientY]); if (d.size === 2) { antes = largo(); empieza?.(); } }, true);
    el.addEventListener("pointermove", (e) => { if (!d.has(e.pointerId)) return; d.set(e.pointerId, [e.clientX, e.clientY]); if (d.size === 2) { const a = largo(); if (antes) fn(a / antes); antes = a; } }, true);
    for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, (e) => { d.delete(e.pointerId); antes = 0; }, true);
    el.addEventListener("wheel", (e) => { e.preventDefault(); fn(Math.exp(-e.deltaY / 400)); }, { passive: false });
  };
  window.Kit = K;
})();
