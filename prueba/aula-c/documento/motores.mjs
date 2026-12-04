// Adaptadores de documento: MNA para sus elementos nativos, ngspice obligatorio para modelos SPICE.
import { MNA } from '../lab/motor/mna.mjs';
import { MotorNgspiceBase, analizarRaw } from '../lab/motor/spice-compartido.mjs';
import { MotorComponentesBase } from '../lab/motor/modelos-compartido.mjs';
let paquete;
/** Una lectura compartida; un fallo permite reintentar al volver a simular. */
export async function definicionTL082() {
  if (!paquete) paquete = (async () => {
    const url = new URL('../lab/paquetes/upiita-v0.json', import.meta.url);
    let j;
    if (typeof window === 'undefined') {
      const { readFile } = await import('node:fs/promises');
      j = JSON.parse(await readFile(url, 'utf8'));
    } else {
      const r = await fetch(url);
      if (!r.ok) throw Error(`No se pudo leer el catálogo TL082 (${r.status})`);
      j = await r.json();
    }
    const d = j.components.find((x) => x.id === 'TL082');
    if (!d || d.package.pins.length !== 8) throw Error('El catálogo no contiene TL082 de 8 patillas');
    return d;
  })().catch((e) => { paquete = null; throw e; });
  return paquete;
}

export const motorMNA = () => {
  const crear = (comps) => {
    const spice = comps.find((c) => c.type === 'X' || c.definition);
    if (spice) throw Error(`requiere ngspice: ${spice.definition?.id || spice.modelo || spice.id} no se simula con MNA`);
    return new MNA(comps);
  };
  return { nombre: 'MNA',
    dc: async (comps) => crear(comps).dc(),
    ac: async (comps, o) => crear(comps).ac(o),
    tran: async (comps, o) => crear(comps).transitorio(o),
  };
};

const ejecutarAC = (m, o) => o.dec ? m.run(`ac dec ${o.dec} ${o.start} ${o.stop}`) : m.ac(o);

/** Solo Node: las importaciones de procesos/archivos nunca se evalúan en el navegador. */
export function motorNgspiceLocal() {
  const crear = async (comps) => {
    if (typeof window !== 'undefined') throw Error('ngspice local solo está disponible en Node');
    const { MotorComponentes } = await import('../lab/motor/modelos.mjs');
    return new MotorComponentes(comps);
  };
  return { nombre: 'ngspice local',
    async disponible() {
      if (typeof window !== 'undefined') return false;
      const { disponible, EJECUTABLE } = await import('../lab/motor/ngspice.mjs');
      const ok = await disponible();
      if (!ok) this.error = `No existe ${EJECUTABLE}`;
      return ok;
    },
    dc: async (comps) => (await crear(comps)).dc(),
    ac: async (comps, o) => ejecutarAC(await crear(comps), o),
    tran: async (comps, o) => (await crear(comps)).transitorio(o),
  };
}

/** `cliente` es un MotorNgspiceWeb (../lab/motor/ngspice-web.mjs); con `limiteMs` se aborta un arranque colgado. */
export function motorNgspice(cliente, { limiteMs = 20000 } = {}) {
  const crear = (comps) => {
    // El adaptador de componentes usa el mismo deck del lab, incluidos modelos y opciones Gear.
    const m = comps.some((c) => c.definition) ? new MotorComponentesBase(comps) : new MotorNgspiceBase(comps);
    m.raw = async (cmd) => {
      const r = await cliente.ejecutar({ codigo: m.deck(cmd) });
      if (!r.ok) throw Error(r.error?.mensaje || 'ngspice falló');
      return analizarRaw(new TextDecoder().decode(r.archivos['resultado.raw']));
    };
    return m;
  };
  return {
    nombre: 'ngspice',
    async disponible() {
      let t;
      try { await Promise.race([cliente.iniciar(), new Promise((_, rej) => { t = setTimeout(() => rej(Error('ngspice-web no respondió en ' + limiteMs / 1000 + ' s')), limiteMs); })]); return true; }
      catch (e) { try { cliente.detener(); } catch { /* sin worker */ } this.error = e.message; return false; }
      finally { clearTimeout(t); }
    },
    async dc(comps) {
      return crear(comps).dc();
    },
    ac: async (comps, o) => ejecutarAC(crear(comps), o),
    tran: async (comps, o) => crear(comps).transitorio(o),
  };
}

export const requiereNgspice = (c) => c.elementos ? c.elementos.some((e) => e.modelo || e.definition || e.nombre?.startsWith('X')) : c.some((e) => e.type === 'X' || e.definition);

/** El motor ausente conserva la causa y nunca produce resultados. */
export function motorNoDisponible(causa) {
  const fallar = async () => { throw Error(causa); };
  return { nombre: 'ngspice no disponible', dc: fallar, ac: fallar, tran: fallar };
}

/** Puede usar MNA solamente cuando el bloque no contiene modelos SPICE. */
export async function elegirMotor(ngspice, circuito = []) {
  if (ngspice && await ngspice.disponible()) return { motor: ngspice, aviso: null };
  const causa = `ngspice-web no cargó: ${ngspice?.error || 'sin motor'}`;
  if (requiereNgspice(circuito)) return { motor: motorNoDisponible(causa), aviso: causa };
  return { motor: motorMNA(), aviso: `${causa}; se usó MNA para elementos nativos` };
}
