import { t, idioma } from './textos.mjs';
export const textosCaptura = Object.fromEntries(Object.entries({titulo:'captureTitle',nombre:'captureName',formato:'format',guardar:'save',cancelar:'cancel',escalas:'scales',lecturas:'readings',retardo:'delay'}).map(([k,v]) => [k,t(v)]));

const escapar = valor => String(valor ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const traducir = (texto, lang) => {
  let salida = String(texto);
  for (const [original, clave] of [['Ganancia','gain'],['ganancia','gain'],['desfase','phase'],['Vpp','vpp'],['Vrms','vrms'],['frecuencia','frequency'],['seno','sine'],['pulso','pulse'],['Tierra','ground']]) salida = salida.replaceAll(original, t(clave, {}, lang));
  return salida;
};

/** Construye una captura imprimible sin acceder al DOM ni al navegador. */
export function capturaSVG(estado, { titulo = '', idioma: lang = idioma } = {}) {
  const canales = estado.canales ?? [], traces = estado.trazas ?? [], lecturas = estado.lecturas ?? [];
  const x = 50, y = 82, ancho = 700, alto = 260, tdiv = Number(estado.tdivSegundos) || 1;
  const trazas = traces.map((traza, i) => {
    const d = traza.muestras ? traza.muestras.map((r, j) => `${j ? 'L' : 'M'}${(x + ancho * (r.t - traza.inicio) / (tdiv * 10)).toFixed(2)} ${(y + alto / 2 - ((r.voltages[traza.nodo][0] / traza.vdiv) + traza.posicion) * (alto / 8)).toFixed(2)}`).join('') : traza.d;
    return `<path d="${escapar(d)}" fill="none" stroke="${escapar(traza.color)}" stroke-width="2.2"${i ? ' stroke-dasharray="8 5"' : ''} vector-effect="non-scaling-stroke" clip-path="url(#plotClip)"/>`;
  }).join('');
  const encabezado = `${t('scales', {}, lang)}: ${canales.map(c => `${c.nombre} ${c.vdiv}/div`).join(' · ')} · ${estado.tdiv}/div${estado.retardo && estado.retardo !== '0 s' ? ` · ${t('delay', {}, lang)}: ${estado.retardo}` : ''}`;
  const lecturasTexto = lecturas.flatMap(l => String(l).split(' | '));
  const canalLineas = canales.map((c, i) => {
    const lectura = lecturasTexto.find(l => l.startsWith(`${c.nombre}:`)) ?? '';
    return {c, texto: traducir(lectura.startsWith(`${c.nombre}:`) ? lectura.slice(c.nombre.length + 1).trim() : lectura, lang)};
  });
  const relacion = traducir(lecturasTexto.find(l => /Ganancia|Gain/.test(l)) ?? '', lang);
  const cursores = lecturasTexto.find(l => /Δt/.test(l)) ?? '';
  const filas = [encabezado, ...canalLineas.map(({c, texto}, i) => ({leyenda:`<tspan fill="${escapar(c.color)}">■</tspan><tspan> ${escapar(c.nombre)} ${escapar(c.vdiv)}/div${i ? ' (discontinua)' : ' (continua)'}  </tspan>${escapar(texto)}`})), {leyenda:escapar(relacion)}, {leyenda:escapar(cursores)}];
  const pieY = 360, reticula = Array.from({ length: 11 }, (_, i) => `<path d="M${x + i * ancho / 10} ${y}v${alto}"/>`).join('') + Array.from({ length: 9 }, (_, i) => `<path d="M${x} ${y + i * alto / 8}h${ancho}"/>`).join('');
  const pie = filas.map((fila, i) => `<text x="50" y="${pieY + i * 21}" class="${i === 0 ? 'scale' : ''}">${typeof fila === 'string' ? escapar(fila) : fila.leyenda}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><defs><clipPath id="plotClip"><rect x="${x}" y="${y}" width="${ancho}" height="${alto}"/></clipPath></defs><style>text{font-family:sans-serif;fill:#17212b;font-size:12px;font-variant-numeric:tabular-nums}.title{font-size:22px;font-weight:650}.scale{font-size:14px;font-weight:600}.grid{fill:none;stroke:#c8cdd2;stroke-width:1}.frame{fill:#fff;stroke:#26323b;stroke-width:1.4}</style><rect width="800" height="500" fill="#fff"/><text class="title" x="50" y="45">${escapar(titulo)}</text><rect class="frame" x="${x}" y="${y}" width="${ancho}" height="${alto}"/><g class="grid">${reticula}</g><g>${trazas}</g><path d="M50 350H750" stroke="#26323b"/><g>${pie}</g></svg>`;
}
