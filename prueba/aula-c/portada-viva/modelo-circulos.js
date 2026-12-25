/* Modelo puro: sin DOM ni reloj. Un movimiento es una lista de círculos {f, re, im}: velocidad entera y tamaño/fase.
   La posición es p(t) = Σ c·e^{i f t}. De frente es un trazo; su altura contra el tiempo es una onda. */
(function (raiz) {
  const M = {};
  M.posicion = (circulos, t) => {
    let x = 0, y = 0;
    for (const c of circulos) {
      const a = c.f * t, co = Math.cos(a), se = Math.sin(a);
      x += c.re * co - c.im * se; y += c.re * se + c.im * co;
    }
    return [x, y];
  };
  /* Onda cuadrada de altura π/4: es la suma infinita de sen(kt)/k con k impar. */
  M.ALTURA = Math.PI / 4;
  M.cuadrada = (t) => { const s = Math.sin(t); return Math.abs(s) < 1e-9 ? 0 : s > 0 ? M.ALTURA : -M.ALTURA; };
  M.impares = (n) => Array.from({ length: n }, (_, i) => ({ f: 2 * i + 1, re: 1 / (2 * i + 1), im: 0 }));
  /* Diente de sierra: suma de sen(kt)/k con todos los k, pares e impares. */
  M.ALTO_SIERRA = Math.PI / 2;
  M.sierra = (t) => { const T = 2 * Math.PI; return (Math.PI - (((t % T) + T) % T)) / 2; };
  M.pares = (n) => Array.from({ length: n }, (_, i) => ({ f: 2 * i + 2, re: 1 / (2 * i + 2), im: 0 }));
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  /* Dos círculos iguales: |p| = |cos((p−q)t/2)|. Se encuentran |p−q| veces por vuelta; al cerrar el trazo, |p−q|/mcd. */
  M.petalos = (p, q) => (p === q ? 0 : Math.abs(p - q) / (mcd(p, q) || 1));
  M.mismaFlor = (a, b) => {
    const n = ([p, q]) => { const d = mcd(p, q) || 1; const v = [p / d, q / d].sort((x, y) => x - y); return v; };
    const [x, y] = [n(a), n(b)], z = n([-a[0], -a[1]]);
    return (x[0] === y[0] && x[1] === y[1]) || (z[0] === y[0] && z[1] === y[1]);
  };
  /* Trazo cerrado con n puntos a distancia pareja. */
  M.remuestrear = (pts, n) => {
    const c = pts.concat([pts[0]]), ac = [0];
    for (let i = 1; i < c.length; i++) ac.push(ac[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const total = ac[ac.length - 1], sal = []; let j = 1;
    if (!total) return [];
    for (let i = 0; i < n; i++) {
      const s = (total * i) / n;
      while (j < ac.length - 1 && ac[j] < s) j++;
      const u = (s - ac[j - 1]) / (ac[j] - ac[j - 1] || 1);
      sal.push([c[j - 1][0] + u * (c[j][0] - c[j - 1][0]), c[j - 1][1] + u * (c[j][1] - c[j - 1][1])]);
    }
    return sal;
  };
  /* Transformada discreta: qué círculos hacen este trazo, del más grande al más chico (el centro, f=0, va aparte). */
  M.circulosDe = (pts) => {
    const N = pts.length, sal = [];
    for (let k = 0; k < N; k++) {
      const f = k < N / 2 ? k : k - N; let re = 0, im = 0;
      for (let i = 0; i < N; i++) {
        const a = (-2 * Math.PI * k * i) / N, co = Math.cos(a), se = Math.sin(a);
        re += pts[i][0] * co - pts[i][1] * se; im += pts[i][0] * se + pts[i][1] * co;
      }
      sal.push({ f, re: re / N, im: im / N });
    }
    return sal.filter((c) => c.f !== 0).sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im));
  };
  raiz.Modelo = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window === "undefined" ? globalThis : window);
