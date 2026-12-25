(function (raiz) {
  const E = {};
  E.cambiarSigno = txt => /^[-−]/.test(String(txt).trim()) ? String(txt).trim().slice(1) : "-" + String(txt).trim();
  E.admiteNegativo = q => !!q && (q.bien < 0 || q.min < 0);
  E.leer = (txt, sufijo, unidades, redondear = v => v) => {
    const q = String(txt).trim().toLowerCase().replace(/−|–/g, "-").replace(/,/g, ".").replace(sufijo, "").replace(/÷/g, "/").replace(/\s+/g, "");
    const m = q.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?([a-zµμω]*)$/);
    if (!m) return null;
    const factor = m[3] ? unidades?.[m[3]] : 1;
    if (!factor) return null;
    const v = (m[2] === undefined ? +m[1] : +m[1] / +m[2]) * factor;
    return Number.isFinite(v) ? redondear(v) : null;
  };
  E.juzgar = (preguntas, id, v, toleranciaError) => {
    if (v === null) return "ilegible";
    const q = preguntas[id]; if (Math.abs(v - q.bien) <= q.tol) return "bien";
    for (const k in q.casos) if (Math.abs(v - q.casos[k]) <= toleranciaError) return k;
    return "otro";
  };
  E.restaurar = (txt, n) => {
    const nada = { i: 0, st: {} }; let d; try { d = JSON.parse(txt); } catch { return nada; }
    if (!d || typeof d !== "object" || !Number.isInteger(d.i) || d.i < 0 || d.i >= n || !d.st || typeof d.st !== "object" || Array.isArray(d.st)) return nada;
    const st = {}; for (const k in d.st) { const q = d.st[k]; if (q && typeof q === "object" && !Array.isArray(q)) st[k] = q; } return { i: d.i, st };
  };

  if (typeof module !== "undefined") module.exports = E; else raiz.Entrada = E;
})(typeof window === "undefined" ? globalThis : window);
