/* Kit de la lección: lo que se reutiliza de la clase viva (lienzo, trazos y asas accesibles). Viene de base-derivada/kit.js. */
(function () {
  const K = {}, $ = (id) => document.getElementById(id);
  K.lerp = (a, b, u) => a + (b - a) * u;
  K.suave = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  K.lim = (v, a, b) => Math.min(b, Math.max(a, v));
  K.color = {};
  const hex = (h) => { h = h.trim().replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  K.leerColores = () => { const e = getComputedStyle(document.documentElement); for (const n of ["fondo", "tinta", "tenue", "linea", "guinda", "ambar"]) K.color[n] = hex(e.getPropertyValue("--ipn-" + n)); const azul = e.getPropertyValue("--ipn-azul"); if (azul.trim()) K.color.azul = hex(azul); };
  K.tono = (n, u = 1) => `rgb(${K.color.fondo.map((v, i) => Math.round(v + (K.color[n][i] - v) * u)).join()})`;
  K.lienzo = (cv) => { const g = cv.getContext("2d"), o = { g, w: 0, h: 0 }; o.ajustar = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); o.w = r.width; o.h = r.height; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = "round"; }; return o; };
  K.linea = (g, pts, ancho, estilo, guion) => { if (pts.length < 2) return; g.save(); g.lineWidth = ancho; g.strokeStyle = estilo; if (guion) { g.lineCap = "butt"; g.setLineDash(guion); } g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore(); };
  K.punto = (g, x, y, r, estilo) => { g.fillStyle = estilo; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const capa = $("encima"), vivos = new Map(); let usados = new Set(), ancho = 0, alto = 0;
  K.empiezaCuadro = () => { usados = new Set(); ancho = capa.clientWidth; alto = capa.clientHeight; };
  K.terminaCuadro = () => { for (const [k, el] of vivos) if (!usados.has(k)) { el.remove(); vivos.delete(k); } };
  /* Asa: lo ámbar es lo que se puede agarrar, con dedo, ratón o flechas. */
  K.asa = (k, x, y, o) => {
    usados.add(k); let el = vivos.get(k);
    if (!el) {
      const d = el = document.createElement("div"); d.className = "asa"; d.tabIndex = 0; d.setAttribute("role", "slider"); let p = null;
      d.addEventListener("pointerdown", (e) => { e.stopPropagation(); d.setPointerCapture(e.pointerId); p = [e.clientX, e.clientY]; d._o.inicia?.(); });
      d.addEventListener("pointermove", (e) => { if (p) d._o.mover(e.clientX - p[0], e.clientY - p[1]); });
      const fin = () => { if (!p) return; p = null; d._o.suelta?.(); }; d.addEventListener("pointerup", fin); d.addEventListener("pointercancel", fin);
      d.addEventListener("keydown", (e) => { const q = d._o, s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key], v = s ? q.valor + s * q.paso : e.key === "Home" ? q.min : e.key === "End" ? q.max : null; if (v === null) return; e.preventDefault(); q.poner(K.lim(v, q.min, q.max)); q.suelta?.(true); });
      d.dataset.k = k; capa.appendChild(d); vivos.set(k, d);
    }
    // La zona de toque queda dentro; el punto conserva su posición matemática.
    const sx = K.lim(x, 26, ancho - 26), sy = K.lim(y, 26, alto - 26);
    el._o = o; el.classList.toggle("llama", !!o.llama); el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
    el.style.setProperty("--ipn-asa-dx", (x - sx).toFixed(1) + "px"); el.style.setProperty("--ipn-asa-dy", (y - sy).toFixed(1) + "px");
    const a = { "aria-label": o.etiqueta, "aria-valuemin": o.min, "aria-valuemax": o.max, "aria-valuenow": +o.valor.toFixed(3), "aria-valuetext": o.texto }; for (const n in a) if (el.getAttribute(n) !== String(a[n])) el.setAttribute(n, a[n]); return el;
  };
  window.Kit = K;
})();
