import {compilar,validar} from './circuito.mjs';
import {avisos} from './protoboard.mjs';
import {MNA,valor} from './motor/mna.mjs';
import {alimentar,autoescala,canal} from './instrumentos.mjs';

// Sondas ideales: observan el resultado sin insertar impedancias en el circuito.
export function lecturasSondas(c,dc){
 const model=compilar(c);
   return (c.probes||[]).map(p=>({...p,unit:p.kind==='current'?'A':'V',value:!dc?null:p.kind==='current'?(p.reverse?-1:1)*dc.currents[p.component][0]:dc.voltages[model.node(p.plus)][0]-dc.voltages[model.node(p.minus)][0]}));
}

// La excitación lenta es la señal de interés, aunque el modo común sea mayor.
export function frecuenciaPractica(c){
 const frequencies=c.components.map(p=>p.wave?.type==='sin'?p.wave.args[2]:p.wave?.type==='pulse'?1/p.wave.args[6]:NaN).filter(f=>Number.isFinite(f)&&f>0);
 return frequencies.length?Math.min(...frequencies):c.b309.practice==='i-fase'?60:0;
}
export function autoescalaPractica(c,result,controls,option){
 const probes=sondasPractica(c);
 for(const [i,node] of [[1,probes.input],[2,probes.output]]){
  asignarDivision(controls[i===1?'vdiv':'vdiv2'],autoescala(canal(result.tran,node,probes.coupling),[node],true),option);
  controls['position'+i].value='0';
 }
 // tdiv define stop: autoescala no debe cambiar la siguiente adquisición.
}

// Se publican hasta 20000 filas uniformes, con ambos extremos. El visor retiene
// la adquisición completa; el diezmado no garantiza picos ni cruces intermedios.
export const MAX_FILAS_PUBLICADAS=20000;
export const MAX_BYTES_PUBLICADOS=32*1024*1024;
export function peticionSimulacion(result,input,output,lecturas){
 const rows=result.tran||[];let factor=Math.max(1,Math.ceil((rows.length-1)/(MAX_FILAS_PUBLICADAS-1))),tran,body;
 for(;;){
  tran=rows.filter((row,i)=>i%factor===0||i===rows.length-1).map(({t,voltages,currents})=>({t,voltages,currents}));
  body=JSON.stringify({result:{dc:result.dc,tran,ac:result.ac,...(lecturas?{lecturas}:{})},input,output});
  if(new TextEncoder().encode(body).length<=MAX_BYTES_PUBLICADOS)break;
  if(tran.length<=2)throw Error('Publicación excede 32 MiB aun conservando solo los extremos; reduzca señales o barrido AC.');
  factor=Math.min(rows.length,2*factor);
 }
 const aviso=factor>1?`Transitorio publicado: diezmado ×${factor} (${tran.length}/${rows.length} filas; muestreo uniforme con extremos).`:'';
 return {method:'POST',headers:{'Content-Type':'application/json'},body,aviso};
}

// Un select descarta silenciosamente valores que no pertenecen a sus opciones.
export function asignarDivision(select,value,option=(label,value)=>new Option(label,value)){
 const exact=String(value);
 if(![...select.options].some(o=>o.value===exact))select.add(option(exact,exact));
 select.value=exact;
}
export function numeroControl(name,value){
 try{const n=valor(value);if(!Number.isFinite(n))throw Error();return n;}
 catch{throw Error(`Control ${name}: valor inválido ${JSON.stringify(value)}`);}
}
export function configurarAnalisis(controls,analysis,option){
 controls.dt.value=String(analysis.dt);asignarDivision(controls.tdiv,analysis.stop/10,option);
 controls.fstart.value=String(analysis.start);controls.fstop.value=String(analysis.end);
 if(controls.retardo)controls.retardo.value=String(analysis.delay??0);
}
// Ruta del botón: documento → validación → compilación → motor inyectado.
export async function simularDocumento(c,settings,{engine='ngspice',request=fetch,componentesPreparados,resolverMna,prepararFuente}={}){
 for(const p of c.components){
  if(!Number.isFinite(p.value)||('RCL'.includes(p.type)&&p.value<=0))throw Error(`Componente ${p.id}: valor inválido ${JSON.stringify(p.value)}`);
  if(p.wave&&(!['sin','pulse'].includes(p.wave.type)||!Array.isArray(p.wave.args)||!p.wave.args.every(Number.isFinite)))throw Error(`Componente ${p.id}: fuente inválida ${JSON.stringify(p.wave)}`);
 }
 validar(c);const warnings=avisos(c);if(warnings.length)throw Error(warnings.join('; '));
 if(!c.components.length)throw Error('Agregue componentes');
 if(c.components.length>150)engine='ngspice';
 if(engine==='mna'&&resolverMna)return resolverMna({c,settings,prepared:componentesPreparados});
 if(engine==='mna'&&c.components.some(p=>p.type==='O')){console.info('[AULA-C motor]',{motivo:'op-amp ideal requiere una fuente E',siguiente:'ngspice'});engine='ngspice';}
 if(engine==='mna'&&c.components.some(p=>p.definition))throw Error('Los componentes SPICE requieren seleccionar ngspice.');
 let components=componentesPreparados??compilar(c).components,supply=null;
 if(settings.psuEnabled){
  if(components.some(p=>p.definition))throw Error('Para componentes SPICE use una fuente V en el circuito; desconecte el límite de banco MNA.');
  const voltage=numeroControl('Fuente V',settings.psuVoltage),limit=numeroControl('Límite A',settings.psuLimit);
  supply=prepararFuente?await prepararFuente({components,source:settings.psuSource,voltage,limit}):alimentar(components,settings.psuSource,voltage,limit,MNA);components=supply.components;
 }
 // Retardo: se simula y se descarta el asentamiento; el osciloscopio dispara después, como en el banco.
 // Con retardo se adquieren dos pantallas para que, tras el disparo, la pantalla quede llena.
 const retardo=settings.retardo==null||settings.retardo===''?0:numeroControl('Retardo (s)',settings.retardo);if(retardo<0)throw Error('Retardo (s): debe ser ≥ 0');
 const dt=numeroControl('Paso (s)',settings.dt),stop=retardo+(retardo>0?20:10)*numeroControl('s/div',settings.tdiv),ac={start:numeroControl('Desde Hz',settings.fstart),stop:numeroControl('Hasta Hz',settings.fstop)};
 let result;
 if(engine==='mna'){const motor=new MNA(components);result={dc:motor.dc(),tran:motor.transitorio({dt,stop}),ac:motor.ac(ac)};}
 else{const response=await request('./simular',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({components,dt,stop,ac})});if(!response.ok)throw Error(await response.text());result=await response.json();}
 if(retardo>0)result.tran=result.tran.filter(r=>r.t>=retardo-dt/2).map(r=>({...r,t:r.t-retardo}));
 return {result,supply};
}

export function sondasPractica(c){
 if(c.classLab&&c.components.some(p=>p.definition)){const model=compilar(c),source=c.components.find(p=>p.type==='V'&&p.wave)||c.components.find(p=>p.type==='V'||p.type==='I'),chip=c.components.find(p=>p.id==='X2')||c.components.find(p=>p.id==='X1')||c.components.find(p=>p.definition),pin=Math.max(0,chip.definition?.package.pins.findIndex(p=>/^OUT1?$/.test(p.name))??0);return {input:model.node(source.id+':0'),output:model.node(chip.id+':'+pin),instrument:'scope',coupling:'DC'};}
 if(!c.b309){const model=compilar(c),pins=c.probes?.find(p=>p.kind==='voltage'),input=pins?model.node(pins.plus):(model.components.find(p=>p.type==='V')?.a??model.components[0]?.a??'0'),output=pins?model.node(pins.plus):(model.components.find(p=>p.type==='C')?.a??model.components.find(p=>p.type==='R')?.b??input),dc=c.analysis?.type==='dc'||(!c.components.some(p=>p.wave||['C','L'].includes(p.type))&&c.analysis?.type!=='ac');return {input,output,instrument:dc?'meter':'scope',coupling:'DC'};}
 const model=compilar(c),[input,output]=c.b309.probes.map(pin=>model.node(pin));
 return {input,output,instrument:c.b309.practice==='i-aislamiento'?'meter':c.b309.practice==='v-sallen-key'?'bode':'scope',coupling:['iii-emisor-comun','iv-fuente-comun','v-instrumentacion'].includes(c.b309.practice)?'AC':'DC'};
}
