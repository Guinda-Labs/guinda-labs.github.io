/* Matemática pura de la lección, sin pantalla.
   Un trazo es un spline cúbico uniforme en [0, 1]: suave (dos derivadas continuas) y con derivada exacta, no aproximada.
   x y y usan la misma unidad (el ancho del trazo vale 1), así que la inclinación en pantalla es la inclinación de verdad. */
(function (raiz) {
  const N = 11;   // tramos del spline: pocos, para que quede el gesto y no el temblor
  const base = [(u) => ((1 - u) ** 3) / 6, (u) => (3 * u ** 3 - 6 * u ** 2 + 4) / 6, (u) => (-3 * u ** 3 + 3 * u ** 2 + 3 * u + 1) / 6, (u) => u ** 3 / 6];
  const base1 = [(u) => -((1 - u) ** 2) / 2, (u) => (9 * u ** 2 - 12 * u) / 6, (u) => (-9 * u ** 2 + 6 * u + 3) / 6, (u) => u ** 2 / 2];
  const base2 = [(u) => 1 - u, (u) => 3 * u - 2, (u) => 1 - 3 * u, (u) => u];
  const donde = (x, n) => { const k = Math.min(n - 1, Math.max(0, Math.floor(x * n))); return [k, x * n - k]; };
  const evalua = (c, x, b, orden) => { const n = c.length - 3, [k, u] = donde(x, n); return (c[k] * b[0](u) + c[k + 1] * b[1](u) + c[k + 2] * b[2](u) + c[k + 3] * b[3](u)) * n ** orden; };
  const altura = (c, x) => evalua(c, x, base, 0), inclinacion = (c, x) => evalua(c, x, base1, 1), curvatura = (c, x) => evalua(c, x, base2, 2);

  function resuelve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let r = i + 1; r < n; r++) { const q = A[r][i] / A[i][i]; for (let k = i; k < n; k++) A[r][k] -= q * A[i][k]; b[r] -= q * b[i]; }
    }
    for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; }
    return b;
  }
  /* Mínimos cuadrados con un poco de rigidez: ys son alturas en x = i / (ys.length − 1). */
  function ajustar(ys, rigidez = 2e-3) {
    const m = N + 3, A = Array.from({ length: m }, () => Array(m).fill(0)), b = Array(m).fill(0), P = ys.length;
    ys.forEach((y, i) => { const [k, u] = donde(i / (P - 1), N), w = base.map((f) => f(u)); for (let r = 0; r < 4; r++) { b[k + r] += (w[r] * y) / P; for (let s = 0; s < 4; s++) A[k + r][k + s] += (w[r] * w[s]) / P; } });
    for (let i = 0; i < m - 2; i++) { const w = [1, -2, 1]; for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) A[i + r][i + s] += rigidez * w[r] * w[s]; }
    return resuelve(A, b);
  }
  const rango = (f, n = 600) => { let a = Infinity, b = -Infinity; for (let i = 0; i <= n; i++) { const v = f(i / n); a = Math.min(a, v); b = Math.max(b, v); } return [a, b]; };
  function ceros(f, n = 800) {
    const s = []; let a = 0, fa = f(0);
    for (let i = 1; i <= n; i++) { const b = i / n, fb = f(b); if (fa * fb < 0) { let p = a, q = b; for (let k = 0; k < 50; k++) { const r = (p + q) / 2; f(p) * f(r) <= 0 ? (q = r) : (p = r); } s.push((p + q) / 2); } a = b; fa = fb; }
    return s;
  }
  /* Regresa la altura ganada de 0 a x usando SOLO la inclinación. Gauss de dos puntos por tramo: exacto, porque la inclinación es cuadrática en cada uno. */
  function acumular(c, x) {
    const n = c.length - 3, g = 1 / Math.sqrt(3); let s = 0;
    for (let k = 0; k < n && k / n < x; k++) { const a = k / n, b = Math.min(x, (k + 1) / n), m = (a + b) / 2, h = (b - a) / 2; s += h * (inclinacion(c, m - g * h) + inclinacion(c, m + g * h)); }
    return s;
  }
  /* Esquina: un jalón en x = 1/2 de altura h; sus pies llegan suaves y en la punta la inclinación salta de +3h/a a −3h/a. */
  const ANCHO = .24;
  const jalon = (x) => { const u = Math.abs(x - .5) / ANCHO; return u >= 1 ? 0 : (1 - u) ** 3; };
  const jalon1 = (x, lado = 1) => { const d = x - .5, u = Math.abs(d) / ANCHO; return u >= 1 ? 0 : (-3 * (1 - u) ** 2 / ANCHO) * (d === 0 ? lado : Math.sign(d)); };
  /* Cuánto se separa la curva de su recta en una ventana de medio ancho r, como fracción de r. */
  function separacion(f, x, m, r) { let s = 0; for (let i = -8; i <= 8; i++) { const d = (r * i) / 8; if (x + d < 0 || x + d > 1) continue; s = Math.max(s, Math.abs(f(x + d) - f(x) - m * d)); } return s / r; }
  /* El mejor lugar para acercarse: muy curvo, pero inclinado, para que no parezca una recta horizontal cualquiera. */
  function curvoEInclinado(c) { let x = .5, v = -1; for (let i = 20; i <= 80; i++) { const q = i / 100, s = Math.abs(curvatura(c, q)) * Math.min(1, Math.abs(inclinacion(c, q)) / .45); if (s > v) { v = s; x = q; } } return x; }
  const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  function parecido(a, b) { const p = media(a), q = media(b); let s = 0, x = 0, y = 0; a.forEach((v, i) => { s += (v - p) * (b[i] - q); x += (v - p) ** 2; y += (b[i] - q) ** 2; }); return x && y ? s / Math.sqrt(x * y) : 0; }
  /* n pedazos rectos, punta con cola: cada uno lleva la inclinación media de su tramo, así la cadena pasa exactamente por el trazo. */
  const pedazos = (c, n) => Array.from({ length: n }, (_, i) => (acumular(c, (i + 1) / n) - acumular(c, i / n)) * n);
  const cadena = (ms, y0) => { const s = [y0]; for (const m of ms) s.push(s[s.length - 1] + m / ms.length); return s; };
  /* ¿Qué dibujó la persona cuando predijo la derivada? v: su curva; d: la derivada; f: la altura (mismas x). */
  function juzgarPrediccion(v, d, f) { const cd = parecido(v, d), cf = parecido(v, f); return cd > .7 ? "logro" : cf > .75 && cf > cd + .15 ? "altura" : cd < -.4 ? "signo" : "otra"; }
  /* Transferencia: se da una derivada de tres tramos constantes y la persona dibuja un trazo que la tenga. q adapta la altura a la pantalla. */
  const pide = (q = 1) => [{ a: 0, b: .36, m: .45 * q }, { a: .36, b: .64, m: 0 }, { a: .64, b: 1, m: -.3 * q }];
  function pendiente(ys, j, r = 5) { let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; const P = ys.length - 1; for (let k = Math.max(0, j - r); k <= Math.min(P, j + r); k++) { if (ys[k] === null) continue; const x = (k - j) / P; n++; sx += x; sy += ys[k]; sxx += x * x; sxy += x * ys[k]; } const d = n * sxx - sx * sx; return n > 2 && d > 0 ? (n * sxy - sx * sy) / d : null; }
  /* Revisa tramo por tramo, sin contar las orillas (la mano redondea las esquinas). Devuelve null si cumple, o el primer tramo que falla y cómo. */
  function juzgarTrazo(ys, tramos, tol = .3) {
    const P = ys.length - 1, grande = Math.max(...tramos.map((t) => Math.abs(t.m)));
    for (let k = 0; k < tramos.length; k++) { const t = tramos[k], a = Math.ceil((t.a + .04) * P), b = Math.floor((t.b - .04) * P), m = (ys[b] - ys[a]) / ((b - a) / P); let ond = 0; for (let j = a; j <= b; j++) ond = Math.max(ond, Math.abs(ys[j] - ys[a] - m * ((j - a) / P)));
      if (Math.abs(m - t.m) > tol * grande) return { tramo: k, caso: t.m === 0 || m * t.m <= 0 ? "signo" : Math.abs(m) > Math.abs(t.m) ? "mucho" : "poco", m }; if (ond > .22 * grande * (t.b - t.a)) return { tramo: k, caso: "chueco", m }; }
    return null;
  }
  const ejemplo = (k = 1) => ajustar(Array.from({ length: 257 }, (_, i) => { const x = i / 256; return k * (.078 * Math.sin(2 * Math.PI * 1.06 * x - .25) + .042 * Math.sin(2 * Math.PI * 2.05 * x + 1.1)); }), 1e-6);

  const Modelo = { N, ANCHO, ajustar, altura, inclinacion, curvatura, rango, ceros, acumular, jalon, jalon1, separacion, curvoEInclinado, parecido, pedazos, cadena, ejemplo, juzgarPrediccion, pide, pendiente, juzgarTrazo };
  if (typeof module !== "undefined" && module.exports) module.exports = Modelo; else raiz.Modelo = Modelo;
})(typeof window !== "undefined" ? window : globalThis);
