import es from './textos/es.json' with { type: 'json' };
import en from './textos/en.json' with { type: 'json' };

export const idioma = (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('idioma') : '') || (typeof document !== 'undefined' ? document.documentElement.lang : '') || 'es';
export const t = (clave, variables = {}, idiomaActual = idioma) => { const textos = String(idiomaActual).toLowerCase().startsWith('en') ? en : es; return Object.entries(variables).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), textos[clave] ?? es[clave] ?? clave); };
