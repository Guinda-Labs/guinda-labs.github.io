// Mediciones puras sobre los resultados del motor (MNA o ngspice). Sin DOM ni Node: sirve en navegador y Node >= 18.
// Filas AC:  [{f, voltages:{nodo:[re,im]}, currents:{id:[re,im]}}]
// Filas tran: [{t, voltages:{nodo:[v,0]}, ...}]. El nodo tierra es '0'.
// Todas las funciones lanzan Error (mensaje en español) ante nodo inexistente, falta de cruces o datos insuficientes;
// ninguna devuelve NaN en silencio. Las únicas salidas nulas documentadas son `corte(..., {tipo:'ambos'})` (null del lado sin cruce)
// y t_establecimiento_2pct_us/tau_us de `escalon` (null si la señal no llega a asentarse/decaer en la ventana).

const aviso = (m) => { throw new Error(m); };

function volt(fila, nodo) {
  const v = fila?.voltages?.[nodo] ?? fila?.voltages?.[String(nodo).toLowerCase()];
  if (!v) aviso(`El nodo «${nodo}» no existe en los resultados`);
  return v;
}
const serieT = (filas, nodo) => {
  if (!Array.isArray(filas) || filas.length < 2) aviso('Se necesitan al menos 2 filas de resultados');
  return { t: filas.map((r) => r.t), y: filas.map((r) => volt(r, nodo)[0]) };
};
const serieF = (filas) => {
  if (!Array.isArray(filas) || filas.length < 2) aviso('Se necesitan al menos 2 filas de resultados AC');
  const f = filas.map((r) => r.f);
  if (!f.every((x) => Number.isFinite(x) && x > 0)) aviso('Las filas AC deben tener frecuencia f > 0');
  return f;
};

// ---- Complejos [re, im] ----
export function magnitud(z) { return Math.hypot(z[0], z[1]); }
export function faseGrados(z) { return Math.atan2(z[1], z[0]) * 180 / Math.PI; }
export function fasor(fila, nodo, ref) {
  const z = volt(fila, nodo);
  if (ref === undefined || ref === null) return [z[0], z[1]];
  const w = volt(fila, ref), d = w[0] * w[0] + w[1] * w[1];
  if (!(d > 0)) aviso(`La referencia «${ref}» es nula en f=${fila.f}`);
  return [(z[0] * w[0] + z[1] * w[1]) / d, (z[1] * w[0] - z[0] * w[1]) / d];
}
const dBde = (m) => 20 * Math.log10(m);

// ---- Cruces por nivel (interpolación lineal) ----
// flanco: 'subida' (y[i]<nivel<=y[i+1]), 'bajada' (y[i]>nivel>=y[i+1]) o 'ambos'. Devuelve los tiempos en orden.
export function cruces(t, y, { nivel = 0, flanco = 'subida' } = {}) {
  if (!['subida', 'bajada', 'ambos'].includes(flanco)) aviso(`Flanco inválido: ${flanco}`);
  if (t.length !== y.length) aviso('t e y deben tener la misma longitud');
  const out = [];
  for (let i = 0; i + 1 < t.length; i++) {
    const a = y[i], b = y[i + 1];
    const sube = a < nivel && b >= nivel, baja = a > nivel && b <= nivel;
    if ((sube && flanco !== 'bajada') || (baja && flanco !== 'subida')) out.push(t[i] + (t[i + 1] - t[i]) * (nivel - a) / (b - a));
  }
  return out;
}

// ---- Seno en el dominio del tiempo ----
// Últimos `periodos` periodos; Vip/Vop = amplitud pico (max-min)/2; se resta la media de la salida (el nivel de cruce de la
// salida es su media, el de la entrada 0). dt = cruce de subida de la entrada menos el cruce de subida de la salida
// inmediatamente anterior (último par con salida previa); fase = 360·f·dt llevada a (-90, 270] (positiva = salida adelantada).
export function medirSeno(filas, { f, entrada, salida, periodos = 5 } = {}) {
  if (!(f > 0)) aviso('medirSeno: se requiere f > 0');
  const { t, y: vin } = serieT(filas, entrada), { y: vout } = serieT(filas, salida);
  const t1 = t[t.length - 1], t0 = t1 - periodos / f;
  if (t[0] > t0 + 1e-12 * Math.abs(t1)) aviso(`medirSeno: la simulación no cubre ${periodos} periodos a ${f} Hz`);
  const idx = []; for (let i = 0; i < t.length; i++) if (t[i] >= t0 - 1e-12 * Math.abs(t1)) idx.push(i);
  const tt = idx.map((i) => t[i]), xi = idx.map((i) => vin[i]);
  let xo = idx.map((i) => vout[i]);
  const media = xo.reduce((s, v) => s + v, 0) / xo.length; xo = xo.map((v) => v - media);
  const pico = (a) => (Math.max(...a) - Math.min(...a)) / 2;
  const Vip = pico(xi), Vop = pico(xo);
  if (!(Vip > 0)) aviso('medirSeno: la entrada no tiene amplitud en la ventana');
  if (!(Vop > 0)) aviso('medirSeno: la salida no tiene amplitud en la ventana');
  const ci = cruces(tt, xi, { nivel: 0, flanco: 'subida' }), co = cruces(tt, xo, { nivel: 0, flanco: 'subida' });
  if (!ci.length || !co.length) aviso('medirSeno: no hay cruces de subida suficientes para medir la fase');
  let dt = null;
  for (let k = ci.length - 1; k >= 0 && dt === null; k--) {
    const prev = co.filter((x) => x <= ci[k]);
    if (prev.length) dt = ci[k] - prev[prev.length - 1];
  }
  if (dt === null) aviso('medirSeno: ningún cruce de la salida precede al de la entrada');
  let fase = 360 * f * dt;
  while (fase > 270) fase -= 360;
  while (fase <= -90) fase += 360;
  return { Vip, Vop, dB: dBde(Vop / Vip), dt, fase };
}

// ---- AC ----
function nearest(f, fq) { // índice de la fila más cercana en log f
  let b = 0, d = Infinity; const l = Math.log(fq);
  for (let i = 0; i < f.length; i++) { const e = Math.abs(Math.log(f[i]) - l); if (e < d) { d = e; b = i; } }
  return b;
}
const punto = (fila, nodo, ref) => { const z = fasor(fila, nodo, ref), mag = magnitud(z); return { f: fila.f, mag, dB: mag > 0 ? dBde(mag) : -Infinity, fase: faseGrados(z) }; };

// Interpolación lineal de dB y de fase (desenvuelta) frente a log f. Error fuera del barrido.
export function enFrecuencia(filas, f, nodo, ref) {
  const fs = serieF(filas);
  if (!(f >= fs[0] && f <= fs[fs.length - 1])) aviso(`La frecuencia ${f} Hz queda fuera del barrido (${fs[0]}–${fs[fs.length - 1]} Hz)`);
  let i = 0; while (i + 1 < fs.length - 1 && fs[i + 1] < f) i++;
  const a = punto(filas[i], nodo, ref), b = punto(filas[i + 1], nodo, ref);
  const u = Math.log(f / a.f) / Math.log(b.f / a.f);
  let dp = b.fase - a.fase; while (dp > 180) dp -= 360; while (dp <= -180) dp += 360;
  const dB = a.dB + (b.dB - a.dB) * u;
  return { f, mag: 10 ** (dB / 20), dB, fase: a.fase + dp * u };
}
// Fila más cercana en log f (sin interpolar). Devuelve la f de esa fila.
export function cerca(filas, f, nodo, ref) {
  const fs = serieF(filas); return punto(filas[nearest(fs, f)], nodo, ref);
}
const fracCruce = (m0, m1, n) => (m0 > 0 && m1 > 0 ? Math.log(n / m0) / Math.log(m1 / m0) : (n - m0) / (m1 - m0));
const interpLog = (f0, f1, m0, m1, n) => f0 * (f1 / f0) ** fracCruce(m0, m1, n);

// Frecuencia(s) de corte a `nivel_dB` respecto a `ganancia` (por omisión, el pico de |V(nodo)/ref|).
// inf: primer cruce de subida; sup: primer cruce de bajada posterior al de subida (o desde el inicio si no hay subida).
// tipo 'ambos' devuelve {inf, sup} con null en el lado sin cruce (error si ambos faltan). Interpolación lineal en dB vs log f.
export function corte(filas, nodo, { ganancia, ref, nivel_dB = -3.0103, tipo = 'inf' } = {}) {
  if (!['inf', 'sup', 'ambos'].includes(tipo)) aviso(`Tipo de corte inválido: ${tipo}`);
  const f = serieF(filas), m = filas.map((r) => magnitud(fasor(r, nodo, ref)));
  const g = ganancia ?? Math.max(...m);
  if (!(g > 0)) aviso('corte: la ganancia de referencia debe ser positiva');
  const n = g * 10 ** (nivel_dB / 20);
  let inf = null, iInf = -1, sup = null;
  for (let i = 0; i + 1 < f.length; i++) if (m[i] < n && m[i + 1] >= n) { inf = interpLog(f[i], f[i + 1], m[i], m[i + 1], n); iInf = i; break; }
  for (let i = Math.max(iInf, 0); i + 1 < f.length; i++) if (m[i] > n && m[i + 1] <= n) { sup = interpLog(f[i], f[i + 1], m[i], m[i + 1], n); break; }
  if (tipo === 'inf') return inf ?? aviso(`corte: |V(${nodo})| no cruza ${nivel_dB} dB en subida dentro del barrido`);
  if (tipo === 'sup') return sup ?? aviso(`corte: |V(${nodo})| no cruza ${nivel_dB} dB en bajada dentro del barrido`);
  if (inf === null && sup === null) aviso(`corte: |V(${nodo})| no cruza ${nivel_dB} dB en el barrido`);
  return { inf, sup };
}
// Pendiente en dB/década entre las filas más cercanas (en log f) a f1 y f2.
export function pendiente(filas, nodo, f1, f2, ref) {
  const fs = serieF(filas), i = nearest(fs, f1), j = nearest(fs, f2);
  if (i === j) aviso('pendiente: f1 y f2 caen en la misma fila del barrido');
  const a = punto(filas[i], nodo, ref), b = punto(filas[j], nodo, ref);
  if (!Number.isFinite(a.dB) || !Number.isFinite(b.dB)) aviso('pendiente: magnitud nula en una de las filas');
  return (b.dB - a.dB) / Math.log10(b.f / a.f);
}
// Fila de mayor |V(nodo)/ref| (sin interpolar).
export function pico(filas, nodo, ref) {
  serieF(filas); let b = null;
  for (const r of filas) { const p = punto(r, nodo, ref); if (!b || p.mag > b.mag) b = p; }
  return { f: b.f, mag: b.mag, dB: b.dB };
}

// ---- Transitorio ----
const interpT = (t, y, tq) => {
  if (!(tq >= t[0] && tq <= t[t.length - 1])) aviso(`El instante ${tq} s queda fuera de la simulación`);
  let i = 0, j = t.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (t[k] <= tq) i = k; else j = k; }
  return y[i] + (y[j] - y[i]) * (tq - t[i]) / (t[j] - t[i]);
};
// Respuesta a un escalón que empieza en t0. y = signo·(v − base), base = última muestra con t <= t0, en [t0, t0+ventana].
// salto = pico de y; extremo_opuesto = mínimo de y posterior al pico (negativo si hay subtiro; puede ser positivo si no lo hay);
// tiempos en µs medidos desde t0. t_establecimiento_2pct_us: desde t0 hasta entrar para siempre en ±2 % de |salto| alrededor del
// valor final (media del último 5 % de la ventana); null si no se asienta. tau_us (si tau:true): desde t0 hasta que y cae a
// yfin + (salto − yfin)/e (interpolado); null si no cae en la ventana.
export function escalon(filas, nodo, { t0, ventana, signo = 1, tau = false } = {}) {
  if (!Number.isFinite(t0) || !(ventana > 0)) aviso('escalon: se requieren t0 y ventana > 0');
  const { t, y: v } = serieT(filas, nodo);
  let ib = -1; for (let i = 0; i < t.length; i++) if (t[i] <= t0 + 1e-12 * Math.abs(t0)) ib = i; else break;
  if (ib < 0) aviso('escalon: no hay muestras anteriores a t0');
  const base = v[ib], tf = t0 + ventana, ids = [];
  for (let i = ib; i < t.length && t[i] <= tf + 1e-12 * Math.abs(tf); i++) ids.push(i);
  if (ids.length < 3) aviso('escalon: la ventana tiene muy pocas muestras');
  const y = ids.map((i) => signo * (v[i] - base)), tt = ids.map((i) => t[i]);
  let p = 0; for (let k = 1; k < y.length; k++) if (y[k] > y[p]) p = k;
  let e = p; for (let k = p; k < y.length; k++) if (y[k] < y[e]) e = k;
  const nf = Math.max(1, Math.round(y.length * 0.05)), yfin = y.slice(-nf).reduce((s, a) => s + a, 0) / nf;
  const salto = y[p], banda = 0.02 * Math.abs(salto);
  let k = y.length - 1; while (k >= 0 && Math.abs(y[k] - yfin) <= banda) k--;
  const r = { salto, t_pico_us: (tt[p] - t0) * 1e6, extremo_opuesto: y[e], t_extremo_us: (tt[e] - t0) * 1e6,
    t_establecimiento_2pct_us: k >= y.length - 1 ? null : (tt[k + 1] - t0) * 1e6 };
  if (tau) {
    const n = yfin + (salto - yfin) / Math.E; let tc = null;
    for (let q = p; q + 1 < y.length; q++) if (y[q] > n && y[q + 1] <= n) { tc = tt[q] + (tt[q + 1] - tt[q]) * (n - y[q]) / (y[q + 1] - y[q]); break; }
    r.tau_us = tc === null ? null : (tc - t0) * 1e6;
  }
  return r;
}
// Inclinación de una cima plana de onda cuadrada: tilt_pct = (Vini − Vfin)/Vini·100 con Vini, Vfin interpolados en `desde`/`hasta`.
export function tilt(filas, nodo, { desde, hasta } = {}) {
  if (!Number.isFinite(desde) || !Number.isFinite(hasta) || !(hasta > desde)) aviso('tilt: se requieren desde < hasta');
  const { t, y } = serieT(filas, nodo), Vini = interpT(t, y, desde), Vfin = interpT(t, y, hasta);
  if (Vini === 0) aviso('tilt: Vini es nulo; elija otra ventana');
  return { Vini, Vfin, tilt_pct: (Vini - Vfin) / Vini * 100 };
}
// Excursión pico a pico (max − min) para t >= desde (por omisión, toda la simulación).
export function vpp(filas, nodo, { desde = -Infinity } = {}) {
  const { t, y } = serieT(filas, nodo), s = y.filter((_, i) => t[i] >= desde);
  if (!s.length) aviso('vpp: no hay muestras en la ventana');
  return Math.max(...s) - Math.min(...s);
}
