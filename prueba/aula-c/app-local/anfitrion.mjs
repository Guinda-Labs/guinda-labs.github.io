// Contrato compartido. Los consumidores deciden la interfaz; el transporte no toca el DOM.
export function errorAnfitrion(error) {
  if (error?.code && error?.message) return Object.assign(new Error(error.message), { code: error.code });
  return Object.assign(new Error('No se pudo completar la operación local.'), { code: 'E_LOCAL' });
}
const disponible = motor => motor?.estado === 'disponible' || motor?.disponible === true;
let secuencia = 0;

function contrato(modo, motores, llamar) {
  const seguro = (operacion, datos = {}) => Promise.resolve().then(() => llamar(operacion, datos)).catch(e => { throw errorAnfitrion(e); });
  const motor = nombre => {
    const ejecutar = (fuente, { id = globalThis.crypto?.randomUUID?.() ?? `ejecucion-${Date.now()}-${++secuencia}`, limiteMs = 15000 } = {}) => seguro('motor_ejecutar', { motor: nombre, fuente, id, limiteMs });
    ejecutar.ejecutar = ejecutar;
    ejecutar.cancelar = id => seguro('motor_cancelar', { id });
    return Object.freeze(ejecutar);
  };
  return Object.freeze({
    modo, motores,
    capacidades: Object.freeze({ archivos: modo !== 'web', octave: disponible(motores.octave), latex: disponible(motores.pdflatex) || disponible(motores.tectonic) }),
    proyecto: Object.freeze({
      abrir: ruta => seguro('proyecto_abrir', { ruta: ruta ?? null }),
      actual: () => seguro('proyecto_actual'), recientes: () => seguro('proyecto_recientes'),
      listar: (ruta = '') => seguro('proyecto_listar', { ruta })
    }),
    archivos: Object.freeze({
      leer: (ruta, { binario = false } = {}) => seguro('archivo_leer', { ruta, binario }),
      // version:null significa crear. Para reemplazar se requiere la versión leída.
      guardar: (ruta, contenido, { version = null } = {}) => seguro('archivo_guardar', { ruta, contenido: contenido instanceof Uint8Array ? Array.from(contenido) : contenido, version }),
      existe: ruta => seguro('archivo_existe', { ruta })
    }),
    octave: motor('octave'), latex: motor('latex')
  });
}

export function crearWeb() {
  return contrato('web', {}, async operacion => {
    if (operacion === 'proyecto_actual' || operacion === 'proyecto_abrir') return null;
    if (operacion === 'proyecto_listar' || operacion === 'proyecto_recientes') return [];
    if (operacion === 'archivo_existe') return false;
    if (operacion === 'motor_cancelar') return { cancelado: false };
    return { disponible: false };
  });
}

export function crearLocal({ base, token, motores, fetchImpl = globalThis.fetch }) {
  return contrato('local', motores, async (operacion, datos) => {
    const response = await fetchImpl(new URL(`/api/anfitrion/${operacion}`, base), {
      method: 'POST', headers: { 'X-Aulac-Token': token, 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
    });
    const data = await response.json();
    if (!response.ok) throw data;
    return data;
  });
}

export async function crearAnfitrion({ fetchImpl = globalThis.fetch, ubicacion = globalThis.location, invocar = globalThis.window?.__TAURI__?.core?.invoke } = {}) {
  if (invocar) {
    try {
      const motores = await invocar('detectar_motores');
      return contrato('tauri', motores, (operacion, datos) => invocar(operacion, datos));
    } catch (error) { throw errorAnfitrion(error); }
  }
  // El servidor local solo escucha en esta computadora: en el sitio público no se pregunta.
  if (ubicacion && ['http:', 'https:'].includes(ubicacion.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(ubicacion.origin).hostname)) {
    try {
      const response = await fetchImpl(new URL('/api/hola', ubicacion.origin), { cache: 'no-store' });
      if (response.ok) {
        const { token, motores } = await response.json();
        if (token && motores) return crearLocal({ base: ubicacion.origin, token, motores, fetchImpl });
      }
    } catch { /* Un sitio web no necesita un servidor nativo. */ }
  }
  return crearWeb();
}
