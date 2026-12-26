// Contrato compartido. Los consumidores deciden la interfaz; el transporte no toca el DOM.
export function errorAnfitrion(error) {
  if (error?.code && error?.message) return Object.assign(new Error(error.message), { code: error.code });
  return Object.assign(new Error('No se pudo completar la operación local.'), { code: 'E_LOCAL' });
}
// ArrayBuffer.isView también reconoce los bytes creados en un iframe; `instanceof` no, y el archivo se dañaría.
const enviable = contenido => ArrayBuffer.isView(contenido) ? Array.from(contenido) : contenido;
const disponible = motor => motor?.estado === 'disponible' || motor?.disponible === true;
let secuencia = 0;

function contrato(modo, motores, llamar, vigilar = async () => () => {}, solicitarEquipo) {
  let busqueda = null;
  const seguro = (operacion, datos = {}) => Promise.resolve().then(() => llamar(operacion, datos)).catch(e => { throw errorAnfitrion(e); });
  const buscar = (texto, { id = globalThis.crypto?.randomUUID?.() ?? `busqueda-${Date.now()}-${++secuencia}`, ruta = '', maxArchivoBytes = 1048576, maxTotalBytes = 16777216, maxResultados = 200, recibir } = {}) => {
    if (modo === 'web') return seguro('busqueda_ejecutar', { texto, id, ruta, maxArchivoBytes, maxTotalBytes, maxResultados });
    // Reservar antes del primer await: HTTP e IPC no garantizan orden de llegada.
    if (busqueda) return Promise.reject(errorAnfitrion({ code: 'E_OCUPADO', message: 'Ya hay una búsqueda en curso.' }));
    const registro = busqueda = { id, cancelada: false };
    let soltar;const recibidos=new Set();
    const entregar=lote=>{const nuevos=lote.filter(r=>{const clave=JSON.stringify([r.ruta,r.linea,r.columna]);if(recibidos.has(clave))return false;recibidos.add(clave);return true;});if(nuevos.length)recibir?.(nuevos);};
    const inicio=recibir?vigilar(evento=>{if(evento.id===id&&!registro.cancelada)entregar(evento.resultados);},'busqueda').then(f=>{soltar=f;}):Promise.resolve();
    return inicio.then(()=>seguro('busqueda_ejecutar', { texto, id, ruta, maxArchivoBytes, maxTotalBytes, maxResultados })).then(resultado => {
      if (registro.cancelada) throw errorAnfitrion({ code: 'E_CANCELADO', message: 'Búsqueda cancelada.' });
      // La respuesta HTTP puede adelantar la última trama del otro transporte.
      if(recibir)entregar(resultado.resultados);
      return resultado;
    }).finally(() => { soltar?.();if (busqueda === registro) busqueda = null; });
  };
  const motor = nombre => {
    const ejecutar = (fuente, { id = globalThis.crypto?.randomUUID?.() ?? `ejecucion-${Date.now()}-${++secuencia}`, limiteMs = 15000, ruta, archivos, proyecto } = {}) => seguro('motor_ejecutar', { motor: nombre, fuente, id, limiteMs,
      ...(ruta === undefined ? {} : { ruta }), ...(archivos === undefined ? {} : { archivos: archivos.map(a => ({ ruta: a.ruta, contenido: enviable(a.contenido) })) }), ...(proyecto === undefined ? {} : { proyecto }) });
    ejecutar.ejecutar = ejecutar;
    ejecutar.cancelar = id => seguro('motor_cancelar', { id });
    if (nombre === 'octave') {
      ejecutar.estado = () => seguro('octave_estado');
      ejecutar.reiniciar = () => seguro('octave_reiniciar');
      ejecutar.variables = () => seguro('octave_variables');
      ejecutar.interrumpir = ejecutar.cancelar;
      ejecutar.vigilar = recibir => vigilar(recibir, 'octave');
    }
    return Object.freeze(ejecutar);
  };
  return Object.freeze({
    modo, motores,
    equipo: Object.freeze({
      disponible: modo === 'local' || modo === 'tauri',
      abrir: (rutas, archivos) => seguro('equipo_abrir', { rutas, ...(modo === 'tauri' ? { archivos } : {}) }),
      estado: id => seguro('equipo_estado', { id }),
      guardar: (id, archivos, revision) => seguro('equipo_guardar', { id, ...(modo === 'tauri' ? { archivos, revision } : {}) }),
      cerrar: (id, rescatado = false) => seguro('equipo_cerrar', { id, rescatado }),
      conectar: url => seguro('equipo_conectar', { url }),
      salir: () => seguro('equipo_salir'),
      memoria: modo === 'tauri' ? valor => seguro('equipo_memoria', { valor }) : null,
      recuperar: modo === 'tauri' ? () => seguro('equipo_recuperar') : null,
      solicitar: solicitarEquipo
    }),
    capacidades: Object.freeze({ archivos: modo !== 'web', octave: disponible(motores.octave), latex: disponible(motores.pdflatex) || disponible(motores.tectonic) }),
    proyecto: Object.freeze({
      abrir: ruta => seguro('proyecto_abrir', { ruta: ruta ?? null }),
      cerrar: () => seguro('proyecto_cerrar'),
      buscar,
      cancelarBusqueda: id => {
        const propia = busqueda?.id === id;
        if (propia) busqueda.cancelada = true;
        return seguro('busqueda_cancelar', { id }).then(r => ({ cancelado: propia || r.cancelado }));
      },
      actual: () => seguro('proyecto_actual'), recientes: () => seguro('proyecto_recientes'),
      listar: (ruta = '') => seguro('proyecto_listar', { ruta }),
      vigilar,
      estado: () => seguro('proyecto_estado'),
      guardarEstado: estado => seguro('proyecto_guardar_estado', { estado })
    }),
    archivos: Object.freeze({
      leer: (ruta, { binario = false } = {}) => seguro('archivo_leer', { ruta, binario }),
      // version:null significa crear. Para reemplazar se requiere la versión leída.
      guardar: (ruta, contenido, { version = null } = {}) => seguro('archivo_guardar', { ruta, contenido: enviable(contenido), version }),
      existe: ruta => seguro('archivo_existe', { ruta }),
      recientes: () => seguro('archivo_recientes'),
      recordar: (ruta, posicion = null) => seguro('archivo_recordar', { ruta, posicion }),
      renombrar: (ruta, nombre) => {
        if (typeof ruta !== 'string' || typeof nombre !== 'string' || /[\/\\]/.test(nombre)) return Promise.reject(errorAnfitrion({ code: 'E_RUTA', message: 'Use una ruta y un nombre simple.' }));
        return seguro('archivo_mover', { ruta, destino: ruta.slice(0, ruta.lastIndexOf('/') + 1) + nombre });
      },
      mover: (ruta, destino) => seguro('archivo_mover', { ruta, destino }),
      copiar: (ruta, destino) => seguro('archivo_copiar', { ruta, destino }),
      carpeta: ruta => seguro('archivo_carpeta', { ruta }),
      eliminar: ruta => seguro('archivo_eliminar', { ruta }),
      importar: (nombre, contenido, carpeta = '') => seguro('archivo_importar', { nombre, contenido: enviable(contenido), carpeta })
    }),
    octave: motor('octave'), latex: motor('latex'),
    ventanas: Object.freeze({
      abrirDocumento: ruta => seguro('ventana_abrir_documento', { ruta }),
      documento: () => seguro('ventana_documento')
    })
  });
}

export function crearWeb() {
  return contrato('web', {}, async operacion => {
    if (['proyecto_actual', 'proyecto_abrir', 'proyecto_estado'].includes(operacion)) return null;
    if (['proyecto_listar', 'proyecto_recientes', 'archivo_recientes', 'octave_variables'].includes(operacion)) return [];
    if (operacion === 'archivo_existe') return false;
    if (['motor_cancelar', 'busqueda_cancelar'].includes(operacion)) return { cancelado: false };
    if (operacion === 'busqueda_ejecutar') return { proyecto: null, resultados: [], truncado: false, archivosLeidos: 0, bytesLeidos: 0 };
    if (operacion === 'ventana_documento') return null;
    return { disponible: false };
  });
}

export function crearLocal({ base, token, motores, fetchImpl = globalThis.fetch }) {
  const vigilar = async (recibir, canal = 'proyecto') => {
    if (typeof recibir !== 'function') throw errorAnfitrion({ code: 'E_ENTRADA', message: 'Proporcione una función para recibir los cambios.' });
    const controller = new AbortController();
    const abrir = async () => {
      const response = await fetchImpl(new URL(`/api/${canal}/eventos`, base), { headers: { 'X-Aulac-Token': token }, signal: controller.signal });
      if (!response.ok || !response.body) throw errorAnfitrion(await response.json());
      return response;
    };
    const inicial = await abrir();
    // El token viaja en cabecera, nunca en una URL ni en el historial.
    const consumir = async response => {
      const reader = response.body.getReader(), decoder = new TextDecoder(); let pendiente = '';
      try {
        while (!controller.signal.aborted) {
          const { value, done } = await reader.read(); if (done) break;
          pendiente += decoder.decode(value, { stream: true });
          let fin;
          while ((fin = pendiente.indexOf('\n\n')) >= 0) {
            const trama = pendiente.slice(0, fin); pendiente = pendiente.slice(fin + 2);
            const dato = trama.split('\n').find(l => l.startsWith('data: '));
            if (dato) { try { recibir(JSON.parse(dato.slice(6))); } catch (e) { console.error('anfitrion: receptor de vigilancia', e); } }
          }
        }
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
    };
    void (async () => {
      let response = inicial;
      while (!controller.signal.aborted) {
        if (response) {
          try { await consumir(response); } catch (e) { if (!controller.signal.aborted) console.error('anfitrion: vigilancia desconectada', e); }
          response = null;
        }
        if (controller.signal.aborted) break;
        await new Promise(resolve => {
          const terminar = () => { clearTimeout(timer); controller.signal.removeEventListener('abort', terminar); resolve(); };
          const timer = setTimeout(terminar, 1000); controller.signal.addEventListener('abort', terminar, { once: true });
        });
        if (controller.signal.aborted) break;
        try { response = await abrir(); } catch (e) { if (controller.signal.aborted) break; console.error('anfitrion: reconexión de vigilancia', e); }
      }
    })();
    return () => controller.abort();
  };
  return contrato('local', motores, async (operacion, datos) => {
    const response = await fetchImpl(new URL(`/api/anfitrion/${operacion}`, base), {
      method: 'POST', headers: { 'X-Aulac-Token': token, 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
    });
    const data = await response.json();
    if (!response.ok) throw data;
    return data;
  }, vigilar, (url, opciones = {}) => {
    const ruta = new URL(url).pathname.split('/').at(-1);
    if (!['mensaje', 'eventos'].includes(ruta)) throw Error('equipo-ruta');
    return fetchImpl(new URL(`/api/equipo/${ruta}`, base), { ...opciones, headers: { ...opciones.headers, 'X-Aulac-Token': token } });
  });
}

// La webview solo usa IPC. Las fichas nunca aparecen en una URL o en un registro.
export function transporteEquipoTauri(invocar, escuchar) {
  return async (url, opciones = {}) => {
    const ruta = new URL(url).pathname.split('/').at(-1), headers = new Headers(opciones.headers);
    const credenciales = { persona: headers.get('X-Equipo-Persona'), ficha: headers.get('X-Equipo-Ficha') };
    if (opciones.signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
    if (ruta === 'mensaje' && opciones.method === 'POST') {
      const r = await invocar('equipo_mensaje', { mensaje: JSON.parse(opciones.body), ...credenciales });
      return new Response(JSON.stringify(r.datos), { status: r.status, headers: { 'Content-Type': 'application/json' } });
    }
    if (ruta !== 'eventos' || !escuchar) throw Error('equipo-ruta');
    const flujo = globalThis.crypto.randomUUID(), encoder = new TextEncoder();
    let cancelar, controlador, terminado = false;
    const terminar = (cerrar = true) => {
      if (terminado) return;
      terminado = true; cancelar?.(); opciones.signal?.removeEventListener('abort', terminar);
      if (cerrar) controlador?.close(); void invocar('equipo_dejar', { flujo }).catch(() => {});
    };
    const cuerpo = new ReadableStream({ start(c) { controlador = c; }, cancel: () => terminar(false) });
    // Escuchar antes del comando evita perder la primera instantánea de presencia.
    cancelar = await escuchar('equipo-dato', ({ payload }) => {
      if (terminado || payload.flujo !== flujo) return;
      if (payload.fin || payload.error) { terminar(); return; }
      controlador.enqueue(encoder.encode(`data: ${JSON.stringify(payload.dato)}\n\n`));
    });
    opciones.signal?.addEventListener('abort', terminar, { once: true });
    if (opciones.signal?.aborted) terminar();
    try { if (!terminado) await invocar('equipo_escuchar', { flujo, ...credenciales }); }
    catch (error) { terminar(); throw error; }
    return new Response(cuerpo, { headers: { 'Content-Type': 'text/event-stream' } });
  };
}

export async function crearAnfitrion({ fetchImpl = globalThis.fetch, ubicacion = globalThis.location, invocar = globalThis.window?.__TAURI__?.core?.invoke, escuchar = globalThis.window?.__TAURI__?.event?.listen } = {}) {
  if (invocar) {
    try {
      const motores = await invocar('detectar_motores');
      return contrato('tauri', motores, (operacion, datos) => invocar(operacion, datos), async (recibir, canal = 'proyecto') => {
        if (typeof recibir !== 'function' || !escuchar) throw errorAnfitrion({ code: 'E_ENTRADA', message: 'No se pudo suscribir a los cambios del proyecto.' });
        const cancelar = await escuchar(canal === 'octave' ? 'octave-salida' : canal === 'busqueda' ? 'busqueda-resultados' : 'proyecto-cambios', evento => recibir(evento.payload));
        try { if (canal === 'proyecto') recibir(await invocar('proyecto_vigilancia')); } catch (e) { cancelar(); throw errorAnfitrion(e); }
        return cancelar;
      }, transporteEquipoTauri(invocar, escuchar));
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
