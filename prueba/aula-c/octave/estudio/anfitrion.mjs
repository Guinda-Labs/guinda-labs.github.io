// Adaptador del Estudio: la sesión y su exclusión pertenecen al anfitrión, nunca al documento.
export class NucleoAnfitrion {
  constructor(host) {
    this.host = host; this.nativo = true; this.kernel = {}; this.actual = null;
    this.contents = {
      get: async (ruta, opciones = {}) => {
        await this.comprobar();
        try {
          const entradas = await host.proyecto.listar(ruta);
          return { type: 'directory', content: entradas.map(e => ({ name: e.nombre, path: e.ruta, type: e.carpeta ? 'directory' : 'file' })) };
        } catch (error) { if (!ruta || !['E_RUTA', 'E_LOCAL'].includes(error.code)) throw error; }
        const archivo = await host.archivos.leer(ruta, { binario: opciones.format === 'base64' });
        let contenido = archivo.contenido;
        if (opciones.format === 'base64') { let binario = ''; for (const byte of contenido) binario += String.fromCharCode(byte); contenido = btoa(binario); }
        return { type: 'file', content: contenido };
      },
      save: async (ruta, archivo) => {
        await this.comprobar();
        if (archivo.type === 'directory') return host.archivos.carpeta(ruta);
        const contenido = archivo.format === 'base64' ? Uint8Array.from(atob(archivo.content), c => c.charCodeAt(0)) : archivo.content;
        let version = null;
        if (await host.archivos.existe(ruta)) version = (await host.archivos.leer(ruta, { binario: true })).version;
        return host.archivos.guardar(ruta, contenido, { version });
      }
    };
  }
  async iniciar() {
    this.proyecto = (await this.host.proyecto.actual())?.ruta;
    await this.host.octave.estado();
    const dejar = await this.host.octave.vigilar(evento => {
      const actual = this.actual;
      if (evento.proyecto === this.proyecto && evento.tipo === 'fin' && !evento.conservado) this.perdida = true;
      if (actual && evento.proyecto === this.proyecto && evento.id === actual.id && evento.tipo === 'salida') {
        actual.salida += evento.texto;
        actual.recibir({ header: { msg_type: 'stream' }, content: { name: 'stdout', text: evento.texto } });
      }
    });
    if (this.cerrado) dejar(); else this.dejar = dejar;
  }
  async comprobar() {
    if ((await this.host.proyecto.actual())?.ruta !== this.proyecto) throw Object.assign(Error('El proyecto cambió. Reabra el documento.'), { code: 'E_PROYECTO_CAMBIO' });
  }
  async ejecutar(codigo, recibir = () => {}) {
    if (this.actual) throw Object.assign(Error('Octave está ocupado.'), { code: 'E_OCUPADO' });
    const actual = this.actual = { id: crypto.randomUUID(), recibir, salida: '' }, inicio = Date.now();
    try {
      await this.comprobar();
      const resultado = await this.host.octave.ejecutar(`if any(strcmp(available_graphics_toolkits(), 'gnuplot')), warning('off', 'Octave:gnuplot-graphics'); graphics_toolkit('gnuplot'); endif; set(0, 'defaultfigurevisible', 'off'); ${codigo}`, { id: actual.id, limiteMs: 60000 });
      // SSE no tiene historial: el resultado completa un sufijo perdido sin repetir la consola.
      const resto = resultado.salida.slice(actual.salida.length);
      if (resto) recibir({ header: { msg_type: 'stream' }, content: { name: 'stdout', text: resto } });
      if (resultado.estado !== 'ok') throw Error(resultado.salida || resultado.diagnostico || 'Error de Octave.');
      return resultado;
    } catch (error) {
      if (['E_CANCELADO', 'E_TIEMPO', 'E_MOTOR'].includes(error.code)) {
        const estado = await this.host.octave.estado().catch(() => null);
        if (estado && !estado.pid) this.perdida = true;
      }
      console.error('octave-anfitrion', { id: actual.id, proyecto: this.proyecto, code: error.code, mensaje: error.message, duracionMs: Date.now() - inicio });
      throw error;
    } finally { if (this.actual === actual) this.actual = null; }
  }
  async variables() { await this.comprobar(); return this.host.octave.variables(); }
  async interrumpir() {
    const actual = this.actual;
    // Detener puede pulsarse durante la suscripción o antes del registro HTTP/IPC.
    while (actual && this.actual === actual) {
      const estado = await this.host.octave.estado();
      if (estado.ejecutando === actual.id) return this.host.octave.cancelar(actual.id);
      await new Promise(r => setTimeout(r, 10));
    }
    return { cancelado: false };
  }
  async reiniciar() { await this.comprobar(); return this.host.octave.reiniciar(); }
  async figuras() {
    // PNG por el mismo canal acotado de salida; los temporales propios se limpian aun si print falla.
    const resultado = await this.ejecutar(`
function __aulac_panel_figuras__()
  lista = {};
  for f = reshape(sort(findall(0, 'type', 'figure')), 1, [])
    archivo = [tempname(pwd()) '.png']; fid = -1;
    unwind_protect
      if any(strcmp(available_graphics_toolkits(), 'gnuplot')), graphics_toolkit(f, 'gnuplot'); endif
      print(f, archivo, '-dpng', '-r80');
      fid = fopen(archivo, 'rb'); bytes = fread(fid, Inf, '*uint8'); fclose(fid); fid = -1;
      lista{end+1} = struct('id', f, 'nombre', get(f, 'name'), 'png', base64_encode(bytes));
    unwind_protect_cleanup
      if fid >= 0, fclose(fid); endif
      if exist(archivo, 'file'), unlink(archivo); endif
    end_unwind_protect
  endfor
  fprintf('__AULAC_NATIVE_FIGURES__%s\\n', jsonencode(lista));
endfunction
__aulac_panel_figuras__();`);
    const linea = resultado.salida.split(/\r?\n/).find(l => l.startsWith('__AULAC_NATIVE_FIGURES__'));
    return linea ? JSON.parse(linea.slice('__AULAC_NATIVE_FIGURES__'.length)).map(figura => ({ ...figura, png: Array.from(atob(figura.png), c => c.charCodeAt(0)) })) : [];
  }
  soltar() { this.cerrado = true; this.dejar?.(); }
}
