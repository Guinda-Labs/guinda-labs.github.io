/* Portada: UNA sola línea de N puntos. Al bajar, la misma línea es tu dibujo, la curva de una clase, la señal de un circuito y la figura de un reporte. */
(() => {
  const $ = (s) => document.querySelector(s), lienzo = $("#escena"), g = lienzo.getContext("2d"), N = 420, TAU = Math.PI * 2;
  const quieto = matchMedia("(prefers-reduced-motion:reduce)"), lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (u) => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, mez = (a, b, u) => a + (b - a) * u;
  let w, h, movil, c = {}, t = 0, previo = 0, circulos = [], centro = [0, 0], trazo = null, figura = 0, R = 60, curva = "onda", antes = "onda", cambio = 1, tocada = 0;
  const color = () => { const s = getComputedStyle(document.documentElement); for (const k of ["fondo", "tinta", "tenue", "linea", "ambar", "acento"]) c[k] = s.getPropertyValue("--" + k).trim(); };
  const zona = () => movil ? { x: w * .08, y: 84, an: w * .84, al: h * .36 } : { x: w * .5, y: h * .2, an: w * .43, al: h * .6 };

  /* Figuras de muestra, dibujadas con funciones; la persona las cambia por la suya. */
  const FIG = [
    (u) => { const a = u * TAU; return [Math.sin(a) ** 3 * .95, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17]; },
    (u) => { const a = u * TAU, r = .5 + .42 * Math.cos(5 * a); return [r * Math.cos(a - Math.PI / 2), r * Math.sin(a - Math.PI / 2)]; },
    (u) => { const a = u * TAU; return [Math.cos(a), Math.sin(2 * a) * .55]; }];
  function descompone(pts) {
    const p = CIR.remuestrear(pts, 240), n = p.length; if (!n) return; centro = [p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n]; circulos = CIR.circulosDe(p).slice(0, 48); t = 0;
  }
  function muestra(i) { figura = i % FIG.length; tocada = 0; const z = zona(), e = Math.min(z.an, z.al) * .42, o = [z.x + z.an / 2, z.y + z.al / 2]; descompone(Array.from({ length: 300 }, (_, k) => { const [x, y] = FIG[figura](k / 300); return [o[0] + x * e, o[1] + y * e]; })); }

  /* Curvas de las clases, en 0..1 × −1..1, calculadas con sus modelos. */
  const impulso = (() => { const T = 22, r = NEU.responde({ T, empujones: [{ t: 1, dV: 6.6 }] }); return (u) => { const k = Math.min(r.V.length - 1, Math.round(u * T / r.cada)); return (r.V[k] + 25) / 62; }; })();
  const equil = (() => { let a = 60; const s = [0], kd = .25, kr = .25 * 37 / 46 ** 2; for (let i = 0; i < 1600; i++) { const b = 120 - 2 * a; a -= (kd * a - kr * b * b) * .01; s.push(120 - 2 * a); } return (u) => s[Math.round(u * 1600)] / 46 * 1.35 - .85; })();
  const CURVAS = { onda: (u) => [1, 3, 5, 7, 9, 11].reduce((s, k) => s + Math.sin(k * u * 2 * TAU) / k, 0) * .85, camino: (u) => .55 * Math.sin(6.2 * u + .4) + .28 * Math.sin(11 * u), impulso, equilibrio: equil };
  /* Escalón de 5 V en RLC serie con L = 10 mH y C = 1 µF: ω0 = 10 000 rad/s, ζ = R/200. */
  const zeta = () => R / 200, tension = (ms) => { const x = ms * 10, z = zeta(); if (Math.abs(z - 1) < 1e-3) return 5 * (1 - Math.exp(-x) * (1 + x)); if (z < 1) { const d = Math.sqrt(1 - z * z); return 5 * (1 - Math.exp(-z * x) * (Math.cos(d * x) + z / d * Math.sin(d * x))); } const q = Math.sqrt(z * z - 1), a = -z + q, b = -z - q; return 5 * (1 - (b * Math.exp(a * x) - a * Math.exp(b * x)) / (b - a)); };
  const sobre = () => zeta() < 1 ? Math.exp(-Math.PI * zeta() / Math.sqrt(1 - zeta() ** 2)) * 100 : 0;

  const cajaClase = () => { const z = zona(); return { x: z.x, y: z.y + z.al * .5, an: z.an, e: z.al * .3 }; };
  const cajaSenal = () => { const z = zona(); return { x: z.x + 34, y: z.y + z.al * .98, an: z.an - 34, e: z.al * .56 }; };
  const hoja = () => { const z = zona(), al = movil ? z.al : h * .8, an = Math.min(z.an, al * (movil ? 1.2 : .78)); return { x: z.x + (z.an - an) / 2, y: movil ? z.y : h * .12, an, al }; };
  const cajaFig = () => { const p = hoja(); return { x: p.x + p.an * .17, y: p.y + p.al * .72, an: p.an * .7, e: p.al * .3 }; };
  function punto(parte, i) {
    const u = i / (N - 1);
    if (parte === 0) { if (trazo) { const k = Math.min(trazo.length - 1, Math.floor(u * trazo.length)); return trazo[k]; } const [x, y] = CIR.posicion(circulos, u * TAU); return [centro[0] + x, centro[1] + y]; }
    if (parte === 1) { const b = cajaClase(), y = mez(CURVAS[antes](u), CURVAS[curva](u), suave(cambio)); return [b.x + u * b.an, b.y - y * b.e]; }
    const b = parte === 2 ? cajaSenal() : cajaFig(); return [b.x + u * b.an, b.y - tension(u * 2) / 8 * b.e];
  }
  const linea = (pts, gr, col, al = 1, punt = []) => { if (al <= .01) return; g.globalAlpha = al; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = gr; g.strokeStyle = col; g.lineCap = g.lineJoin = "round"; g.setLineDash(punt); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; };
  const disco = (x, y, r, col, al = 1) => { g.globalAlpha = al; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); g.globalAlpha = 1; };
  const letra = (s, x, y, tam, col, al = 1, lado = "left") => { if (al <= .01) return; g.globalAlpha = al; g.font = `${tam}px Aula, "Segoe UI", sans-serif`; g.fillStyle = col; g.textAlign = lado; g.fillText(s, x, y); g.globalAlpha = 1; };

  function ejes(b, tam, al) {
    const Y = (v) => b.y - v / 8 * b.e; for (const v of [0, 5]) { linea([[b.x, Y(v)], [b.x + b.an, Y(v)]], 1, c.linea, al); letra(v + " V", b.x - 8, Y(v) + tam * .35, tam, c.tenue, al, "right"); }
    for (const m of [0, 1, 2]) letra(m + (m === 2 ? " ms" : ""), b.x + b.an * m / 2, Y(0) + tam * 1.7, tam, c.tenue, al, m === 2 ? "right" : "center");
  }
  function circuito(al) {
    if (al <= .01) return; const z = zona(), y = z.y + z.al * .04, a = z.x + 34, an = z.an - 34, x = (u) => a + an * u, alto = z.al * .24, zz = []; for (let i = 0; i <= 12; i++) zz.push([x(.2) + (x(.36) - x(.2)) * i / 12, y + (i % 12 === 0 ? 0 : i % 2 ? -8 : 8)]);
    linea([[x(0.02), y + alto * .3], [x(.02), y], [x(.2), y]], 2, c.tinta, al); linea(zz, 2.6, c.ambar, al); linea([[x(.36), y], [x(.5), y]], 2, c.tinta, al);
    const bob = []; for (let i = 0; i <= 64; i++) { const u = i / 64; bob.push([mez(x(.5), x(.68), u), y - Math.abs(Math.sin(u * 4 * Math.PI)) * 11]); } linea(bob, 2, c.tinta, al); linea([[x(.68), y], [x(.9), y], [x(.9), y + alto * .42]], 2, c.tinta, al);
    linea([[x(.9) - 15, y + alto * .42], [x(.9) + 15, y + alto * .42]], 2.6, c.tinta, al); linea([[x(.9) - 15, y + alto * .56], [x(.9) + 15, y + alto * .56]], 2.6, c.tinta, al); linea([[x(.9), y + alto * .56], [x(.9), y + alto], [x(.02), y + alto], [x(.02), y + alto * .7]], 2, c.tinta, al);
    g.globalAlpha = al; g.beginPath(); g.arc(x(.02), y + alto * .5, alto * .2, 0, TAU); g.lineWidth = 2; g.strokeStyle = c.tinta; g.stroke(); g.globalAlpha = 1;
    letra("5 V", x(.02) + alto * .2 + 8, y + alto * .5 + 5, 15, c.tinta, al); letra(R + " Ω", x(.28), y - 16, 15, c.acento, al, "center"); letra("10 mH", x(.59), y - 20, 15, c.tinta, al, "center"); letra("1 µF", x(.9) - 22, y + alto * .52, 15, c.tinta, al, "right");
  }
  function reporte(al) {
    if (al <= .01) return; const p = hoja(), k = p.an / 460, m = p.x + p.an * .1, f = Math.max(9, 13 * k); g.globalAlpha = al; g.fillStyle = c.fondo; g.shadowColor = "rgba(40,30,20,.16)"; g.shadowBlur = 36; g.shadowOffsetY = 10; g.fillRect(p.x, p.y, p.an, p.al); g.shadowColor = "transparent"; g.strokeStyle = c.linea; g.lineWidth = 1; g.strokeRect(p.x, p.y, p.an, p.al); g.globalAlpha = 1;
    letra("Respuesta de un circuito RLC", m, p.y + p.al * .1, f * 1.5, c.tinta, al);
    const s = sobre(), txt = ["La tensión del capacitor se obtuvo ante un escalón de 5 V.", `Con R = ${R} Ω, el amortiguamiento es ζ = ${zeta().toFixed(2)}`, s > .5 ? `y la tensión rebasa su valor final en ${s.toFixed(0)} %.` : "y la tensión llega a su valor final sin rebasarlo."]; txt.forEach((x, i) => letra(x, m, p.y + p.al * (.165 + i * .042), f, i ? c.tinta : c.tenue, al));
    letra("Figura 1. Tensión del capacitor.", p.x + p.an / 2, cajaFig().y + 24 + f * 1.6, f, c.tenue, al, "center");
  }
  function cuadro(ahora) {
    const dt = Math.min(.05, (ahora - previo) / 1000 || 0); previo = ahora; if (!quieto.matches && !trazo) t = (t + dt * .62) % TAU; cambio = Math.min(1, cambio + dt * 1.7);
    const S = [...document.querySelectorAll("section")]; let q = 0; S.forEach((s, i) => { const r = s.getBoundingClientRect(), fin = r.bottom - innerHeight; if (i < 3) q += suave(1 - (fin + innerHeight * .15) / (innerHeight * .85)) * (fin < innerHeight * .7 ? 1 : 0); });
    q = lim(q, 0, 3); const i = Math.min(2, Math.floor(q)), f = q - i, peso = (k) => lim(1 - Math.abs(q - k) * 2.4, 0, 1); document.body.dataset.parte = Math.round(q);
    g.clearRect(0, 0, w, h); reporte(peso(3)); circuito(peso(2)); ejes(cajaSenal(), 14, peso(2)); ejes(cajaFig(), 11, peso(3));
    const pts = Array.from({ length: N }, (_, k) => { const a = punto(i, k); if (!f) return a; const b = punto(i + 1, k), v = suave(lim(f * 1.35 - k / N * .35, 0, 1)); return [mez(a[0], b[0], v), mez(a[1], b[1], v)]; });
    const al0 = peso(0); if (q < .02 && !trazo && !quieto.matches) { const k = Math.floor(t / TAU * N); linea(pts.concat([pts[0]]), 2, c.linea); linea(pts.slice(0, k + 1), 3.4, c.tinta); } else { linea(q < .5 && !trazo ? pts.concat(f < .02 ? [pts[0]] : []) : pts, 3.4 - peso(3) * 1.2, c.tinta); }
    if (al0 > .01 && !trazo) { let [x, y] = centro; circulos.slice(0, 26).forEach((k) => { const r = Math.hypot(k.re, k.im), a = k.f * t, nx = x + k.re * Math.cos(a) - k.im * Math.sin(a), ny = y + k.re * Math.sin(a) + k.im * Math.cos(a); g.globalAlpha = al0 * .5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 1; g.strokeStyle = c.ambar; g.stroke(); linea([[x, y], [nx, ny]], 1.4, c.acento, al0 * .8); x = nx; y = ny; }); disco(x, y, 6, c.ambar, al0); if (!tocada) letra("dibuja aquí", centro[0], zona().y + zona().al + (movil ? 18 : 30), 16, c.tenue, al0, "center"); }
    const al1 = peso(1); if (al1 > .01) { const b = cajaClase(); linea([[b.x, b.y], [b.x + b.an, b.y]], 1, c.linea, al1); const u = quieto.matches ? .3 : (ahora / 7000) % 1, k = Math.round(u * (N - 1)), p = pts[k]; if (curva === "camino" && f < .02) { const a = pts[Math.max(0, k - 2)], d = pts[Math.min(N - 1, k + 2)], m = (d[1] - a[1]) / (d[0] - a[0]), L = 74 / Math.hypot(1, m); linea([[p[0] - L, p[1] - L * m], [p[0] + L, p[1] + L * m]], 2.4, c.acento, al1); } disco(p[0], p[1], 7, c.ambar, al1); }
    lienzo.style.transform = movil ? `translateY(${Math.min(0, $("footer").getBoundingClientRect().top - innerHeight)}px)` : "";
    document.querySelectorAll('.texto').forEach((e, i, l) => { const y = e.getBoundingClientRect().top; e.style.opacity = lim(y < 0 ? i === l.length - 1 ? 1 : 1 + y / (h * .3) : 1.3 - y / (h * .85), 0, 1); });
    requestAnimationFrame(cuadro);
  }
  const dice = () => { $("#rv").textContent = R + " Ω"; $("#codigo").innerHTML = `R = <b>${R}</b>;  L = 10e-3;  C = 1e-6;\nzeta = R/2*sqrt(C/L)\n<b>zeta = ${zeta().toFixed(4)}</b>`; };
  function mide() { w = innerWidth; h = innerHeight; movil = w <= 800; const d = Math.min(2, devicePixelRatio || 1); lienzo.width = w * d; lienzo.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); document.documentElement.style.setProperty("--pie", $("footer").offsetHeight + "px"); muestra(figura); }
  /* Dibujo propio: solo en la primera parte. */
  lienzo.addEventListener("pointerdown", (e) => { if (document.body.dataset.parte !== "0") return; lienzo.setPointerCapture(e.pointerId); trazo = [[e.clientX, e.clientY]]; });
  lienzo.addEventListener("pointermove", (e) => { if (trazo) trazo.push([e.clientX, e.clientY]); });
  const suelta = () => { if (!trazo) return; const p = trazo; trazo = null; const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); if (p.length > 8 && Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) > 60) { tocada = 1; descompone(p); } };
  lienzo.addEventListener("pointerup", suelta); lienzo.addEventListener("pointercancel", () => { trazo = null; });
  $("#otra").addEventListener("click", () => muestra(figura + 1));
  $("#r").addEventListener("input", (e) => { R = +e.target.value; dice(); });
  const elige = (a) => { if (!a || a.dataset.curva === curva) return; antes = curva; curva = a.dataset.curva; cambio = quieto.matches ? 1 : 0; document.querySelectorAll("#indice a").forEach((x) => x.classList.toggle("viva", x === a)); };
  $("#indice").addEventListener("pointerover", (e) => elige(e.target.closest("a"))); $("#indice").addEventListener("focusin", (e) => elige(e.target.closest("a"))); $("#indice a").classList.add("viva");
  let manual = false; $("#indice").addEventListener("pointerover", () => { manual = true; }); setInterval(() => { if (manual || quieto.matches || document.body.dataset.parte !== "1") return; const l = [...document.querySelectorAll("#indice a")]; elige(l[(l.findIndex((a) => a.classList.contains("viva")) + 1) % l.length]); }, 4200);
  $("#tema").addEventListener("click", () => { const r = document.documentElement; r.dataset.tema = r.dataset.tema === "oscuro" ? "claro" : "oscuro"; color(); });
  if (matchMedia("(prefers-color-scheme:dark)").matches) document.documentElement.dataset.tema = "oscuro";
  let anchoPrevio = innerWidth; addEventListener("resize", () => { if (innerWidth !== anchoPrevio || !movil) { anchoPrevio = innerWidth; mide(); } }); color(); mide(); dice(); document.fonts?.ready.then(() => {}); requestAnimationFrame(cuadro);
})();
