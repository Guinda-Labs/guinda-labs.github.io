import {redFisica,validarFisico,punto} from './protoboard.mjs';
import {valor,netlist} from './motor/mna.mjs';
import {validarComponente,instanciaSpice,terminalEncapsulado} from './componentes.mjs';
export const patillas=p=>p.definition?.package.pins.length??(p.type==='G'?1:p.type==='Q'||p.type==='O'?3:2);
export const simbolos={R:'M-40 0H-24L-20-10L-12 10L-4-10L4 10L12-10L20 10L24 0H40',C:'M-40 0H-6M-6-20V20M6-20V20M6 0H40',L:'M-40 0H-30C-30-25-10-25-10 0C-10-25 10-25 10 0C10-25 30-25 30 0H40',V:'M-40 0H-20A20 20 0 1 1 20 0A20 20 0 1 1-20 0M20 0H40M-8 0H8M0-8V8',I:'M-40 0H-20A20 20 0 1 1 20 0A20 20 0 1 1-20 0M20 0H40M-10 0H10L3-7M10 0L3 7',G:'M0-20V0M-20 0H20M-12 8H12M-5 16H5',D:'M-40 0H-15M-15-15L15 0L-15 15ZM15-16V16M15 0H40',Q:'M-40 0H-10M-10-24V24M-10-12L35-30M-10 12L35 30M20 14L28 25L15 24',PNP:'M-40 0H-10M-10-24V24M-10-12L35-30M-10 12L35 30M12 12L0 16L10 25'};
export function simboloEsquematico(p){let model=p.definition?.spice?.modelType||p.definition?.spice?.text?.match(/\.model\s+\S+\s+(NPN|PNP)\b/i)?.[1]?.toUpperCase();if(p.type==='X'&&p.definition?.package?.art==='to92'&&['NPN','PNP'].includes(model))return simbolos[model==='NPN'?'Q':'PNP'];return null;}
simbolos.O='M-32-24L32 0L-32 24Z M-40-16H-32 M-40 16H-32 M32 0H40';
export function formato(v,unidad=''){
 if(!Number.isFinite(v))return '—';
 let prefixes=['p','n','µ','m','','k','M','G'],e=v===0?0:Math.max(-12,Math.min(9,Math.floor(Math.log10(Math.abs(v))/3)*3));
 let n=Number((v/10**e).toPrecision(4));if(Math.abs(n)>=1000&&e<9){n/=1000;e+=3;}
 return `${n} ${prefixes[e/3+4]}${unidad}`.trim();
}
export function etiqueta(p){
 if(p.type==='O')return `${p.id} Op-amp ideal · A=${formato(p.value)}`;
 if(p.definition)return p.id+' '+p.definition.name;
 if(p.type==='D')return `${p.id} ${p.appearance==='led'?'LED':'1N4148'}`;
 if(p.type==='Q')return `${p.id} ${p.polarity==='PNP'?'2N3906 PNP':'2N2222 NPN'}`;
 if(p.type==='G')return `${p.id} Tierra`;
 let u={R:'Ω',L:'H',C:'F',V:'V',I:'A'}[p.type];
 if(p.wave?.type==='sin')return `${p.id} ${formato(p.wave.args[1],u)} · seno ${formato(p.wave.args[2],'Hz')}`;
 if(p.wave?.type==='pulse')return `${p.id} ${formato(p.wave.args[0],u)} / ${formato(p.wave.args[1],u)} · pulso ${formato(p.wave.args[6],'s')}`;
 return `${p.id} ${formato(p.value,u)}`;
}
// Coordenadas de vista para selección y sondas; los pendientes viven fuera de la placa.
export function montaje(c){
 let pins={},model=compilar(c);for(let [j,p] of c.components.entries())for(let i=0;i<patillas(p);i++){let h=c.physical?.placements[p.id]?.holes[i],[x,y]=h?punto(h):[980+j*105,80+i*18];pins[p.id+':'+i]={x,y,node:model.node(p.id+':'+i),placed:!!h};}
 return {pins,groups:[],bridges:[],width:1280};
}
export function ejemplo(){return {version:1,mode:'scheme',components:[{id:'V1',type:'V',value:0,wave:{type:'sin',args:[0,1,11862.709]},x:150,y:200,rotation:90},{id:'R1',type:'R',value:220,x:330,y:100,rotation:0},{id:'L1',type:'L',value:.01,x:550,y:100,rotation:0},{id:'C1',type:'C',value:18e-9,x:730,y:200,rotation:90},{id:'G1',type:'G',value:0,x:450,y:320,rotation:0}],wires:[{id:'w1',a:'V1:0',b:'R1:0',points:[[150,160],[150,100],[290,100]]},{id:'w2',a:'R1:1',b:'L1:0',points:[[370,100],[510,100]]},{id:'w3',a:'L1:1',b:'C1:0',points:[[590,100],[730,100],[730,160]]},{id:'w4',a:'C1:1',b:'V1:1',points:[[730,240],[730,320],[150,320],[150,240]]},{id:'w5',a:'G1:0',b:'V1:1',points:[[450,320],[150,320],[150,240]]}]};}
export function compilar(c){let physical=c.mode==='board'?redFisica(c):null;let parent=new Map(),find=a=>{if(!parent.has(a))parent.set(a,a);let root=a;while(parent.get(root)!==root)root=parent.get(root);while(parent.get(a)!==a){let next=parent.get(a);parent.set(a,root);a=next;}return root},join=(a,b)=>parent.set(find(a),find(b));for(let p of c.components){for(let i=0;i<patillas(p);i++)find(p.id+':'+i);if(p.type==='G')join(p.id+':0','0');}for(let w of physical?.wires||c.wires)join(w.a,w.b);if(!physical){let at=new Map();for(let p of c.components)for(let i=0;i<patillas(p);i++){let k=p.id+':'+i,pos=terminal(c,k).join(',');if(at.has(pos))join(k,at.get(pos));else at.set(pos,k);}for(let w of c.wires)for(let k of [w.a,w.b])if(libre(k)&&at.has(k.slice(1)))join(k,at.get(k.slice(1)));}if(physical?.ground)join(physical.ground,'0');let names=new Map([[find('0'),'0']]),count=0,node=a=>{let r=find(a);if(!names.has(r))names.set(r,'n'+(++count));return names.get(r)};let components=c.components.filter(p=>p.type!=='G').map(p=>({...p,a:node(p.id+':0'),b:node(p.id+':1'),...(p.type==='O'?{p:node(p.id+':0'),n:node(p.id+':1'),out:node(p.id+':2')}:{}),...(p.type==='Q'?{e:node(p.id+':2')}: {}),...(p.definition?{nodes:p.definition.package.pins.map((_,i)=>node(p.id+':'+i))}:{})}));return {components,node};}
export function texto(c){return compilar(c).components.map(p=>p.definition?instanciaSpice(p.definition,p.id,p.nodes)+'\n'+p.definition.spice.text:`${p.id} ${p.a} ${p.b} ${p.type==='D'?'1N4148 Is='+(p.Is??2.52e-9)+' n='+(p.n??1.752):p.type==='Q'?p.e+' '+(p.polarity==='PNP'?'2N3906':'2N2222'):p.wave?p.wave.type.toUpperCase()+'('+p.wave.args.join(' ')+')':p.value}`).join('\n');}
export function editar(p,s){if(p.definition)throw Error('Edite el modelo desde el editor de componentes');if(['D','Q'].includes(p.type)){let [Is,n,beta]=s.split(/[ ,]+/).map(Number);if(!(Is>0&&n>0&&(p.type!=='Q'||beta>0)))throw Error('Use Is n [beta], positivos');Object.assign(p,{Is,n,...(p.type==='Q'?{beta}:{})});return;}let parsed=netlist(`${p.type}1 a 0 ${s}`)[0];if('RCL'.includes(p.type)&&parsed.value<=0)throw Error('El valor debe ser positivo');p.value=parsed.value;p.wave=parsed.wave;}
export function amplificador(){
 let specs=[['V1','V',12,80,130,270],['V2','V',0,180,280,270],['R1','R',47000,350,130,90],['R2','R',10000,350,300,90],['RC','R',2200,555,130,90],['RE','R',1000,555,300,90],['CE','C',100e-6,700,300,90],['C1','C',1e-6,260,220,0],['C2','C',10e-6,740,190,0],['RL','R',10000,860,280,90],['Q1','Q',0,520,220,0],['G1','G',0,450,380,0]],nets=[['V1:0','R1:0','RC:0'],['V1:1','V2:1','R2:1','RE:1','CE:1','RL:1','G1:0'],['V2:0','C1:0'],['C1:1','R1:1','R2:0','Q1:1'],['RC:1','Q1:0','C2:0'],['RE:0','Q1:2','CE:0'],['C2:1','RL:0']],k=0;
 let c={version:1,mode:'scheme',components:specs.map(([id,type,value,x,y,rotation])=>({id,type,value:id==='C1'?10e-6:value,x,y,rotation:type==='V'?90:rotation,...(id==='V2'?{wave:{type:'sin',args:[0,.01,1000]}}:{}),...(type==='Q'?{polarity:'NPN'}:{})})),wires:nets.flatMap(ns=>ns.slice(1).map(b=>({id:'w'+(++k),a:ns[0],b})))};
 let bends=[[[80,40],[350,40]],[[80,40],[555,40]],[[80,370],[180,370]],[[80,370],[350,370]],[[80,370],[555,370]],[[80,370],[700,370]],[[80,370],[860,370]],[[80,380]],[[180,220]],[[350,220]],[[350,220]],[],[],[[620,170],[620,190]],[],[[555,250],[700,250]],[[860,190]]];
 c.wires.forEach((w,i)=>{w.points=[terminal(c,w.a),...bends[i],terminal(c,w.b)];});return c;
}
export function terminal(c,key){let [id,i]=key.split(':'),p=(c.components.length>100?indiceCircuito(c).piezas.get(id):c.components.find(p=>p.id===id)),a=p.rotation*Math.PI/180,mapping=p.definition?.mapping,nativeBjt=simboloEsquematico(p),pinName=mapping?.[p.definition?.package?.pins?.[+i]?.number],[x,y]=p.schematic?.pins?.[+i]??(nativeBjt?(['E','B','C'].includes(pinName)?({E:[35,30],B:[-40,0],C:[35,-30]})[pinName]:null):null)??(p.definition?terminalEncapsulado(p.definition.package,+i,p.definition.name):p.type==='Q'?[[35,-30],[-40,0],[35,30]][+i]:p.type==='O'?[[-40,-16],[-40,16],[40,0]][+i]:[p.type==='G'?0:(+i?40:-40),0]);if(p.flipped)y=-y;return [Math.round(p.x+x*Math.cos(a)-y*Math.sin(a)),Math.round(p.y+x*Math.sin(a)+y*Math.cos(a))];}
// Extremos de cable: terminal «R1:0» o punto libre «@x,y» (uniones y cables trazados a mano, como en xschem).
export const libre=k=>/^@-?\d+,-?\d+$/.test(k);
export function extremo(c,k){return libre(k)?k.slice(1).split(',').map(Number):terminal(c,k);}
// Cable manual: conserva sus vértices y, si una terminal se movió, la alcanza con un codo horizontal-vertical.
export function ajustar(points,a,b){let p=points.map(q=>[...q]);if(p[0][0]!==a[0]||p[0][1]!==a[1])p=[a,[p[0][0],a[1]],...p];let z=p.at(-1);if(z[0]!==b[0]||z[1]!==b[1])p.push([b[0],z[1]],b);p=p.filter((q,i)=>!i||q[0]!==p[i-1][0]||q[1]!==p[i-1][1]);return p.filter((q,i)=>!i||i===p.length-1||!((p[i-1][0]===q[0]&&q[0]===p[i+1][0])||(p[i-1][1]===q[1]&&q[1]===p[i+1][1])));}
// Visibility graph: symbols are closed obstacles, including the endpoint bodies.
// Terminal leads remain outside these boxes and may turn without entering a body.
// El índice dura una revisión del documento; no se serializa en los archivos.
const indices=new WeakMap();
export function invalidarIndice(c){indices.delete(c);}
export function indiceCircuito(c){
 let index=indices.get(c);
 if(!index||index.lista!==c.components||index.cables!==c.wires||index.n!==c.components.length||index.m!==(c.wires?.length??0)){
  index={lista:c.components,cables:c.wires,n:c.components.length,m:c.wires?.length??0,piezas:new Map(c.components.map(p=>[p.id,p])),rutas:new WeakMap(),celdas:new Map(),adyacentes:new Map()};
  for(const p of c.components){if(p.type==='G')continue;const vertical=p.rotation%180!==0,rx=p.type==='Q'?24:vertical?27:28,ry=p.type==='Q'?25:vertical?28:27,box=[p.x-rx,p.y-ry,p.x+rx,p.y+ry];for(const x of new Set([Math.floor(box[0]/200),Math.floor(box[2]/200)]))for(const y of new Set([Math.floor(box[1]/200),Math.floor(box[3]/200)])){let k=x+','+y;if(!index.celdas.has(k))index.celdas.set(k,[]);index.celdas.get(k).push(box);}}
  for(const w of c.wires||[])for(const k of [w.a,w.b]){const id=k.split(':')[0];if(!index.adyacentes.has(id))index.adyacentes.set(id,new Set());index.adyacentes.get(id).add(w);}
  indices.set(c,index);
 }
 return index;
}
export function ruta(c,w){
 const index=indiceCircuito(c),a=extremo(c,w.a),b=extremo(c,w.b),key=a.join()+':'+b.join();
 const cached=index.rutas.get(w);if(cached?.key===key&&cached.points===w.points&&cached.manual===w.manual)return cached.ruta;
 const points=trazar(c,w,index,a,b);index.rutas.set(w,{key,points:w.points,manual:w.manual,ruta:points});return points;
}
function trazar(c,w,index,a,b){
 if(w.points!==undefined&&(!Array.isArray(w.points)||w.points.length>200||w.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||w.points.some((p,i)=>i&&p[0]!==w.points[i-1][0]&&p[1]!==w.points[i-1][1])))throw Error('Ruta de cable inválida: '+w.id);
 if(w.manual&&w.points?.length>1)return ajustar(w.points,extremo(c,w.a),extremo(c,w.b));
 if(w.points?.length&&w.points[0].every((v,i)=>v===extremo(c,w.a)[i])&&w.points.at(-1).every((v,i)=>v===extremo(c,w.b)[i]))return w.points;
 let boxes=c.components.length>100?[]:c.components.filter(p=>p.type!=='G').map(p=>{let vertical=p.rotation%180!==0,rx=p.type==='Q'?24:vertical?27:28,ry=p.type==='Q'?25:vertical?28:27;return [p.x-rx,p.y-ry,p.x+rx,p.y+ry];});
 // En documentos grandes el grafo queda confinado al corredor del cable.
 // Así el coste depende de los obstáculos cercanos y no de todas las piezas.
 const grande=c.components.length>100,bounds=[Math.min(a[0],b[0])-100,Math.min(a[1],b[1])-100,Math.max(a[0],b[0])+100,Math.max(a[1],b[1])+100];
 if(grande){const local=new Set(),[l,t,r,d]=bounds;if((r-l)*(d-t)<4e7){const x0=Math.floor(l/200),y0=Math.floor(t/200),nx=Math.floor(r/200)-x0+1,ny=Math.floor(d/200)-y0+1;for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(const box of index.celdas.get((x0+ix)+','+(y0+iy))||[])local.add(box);boxes=[...local];}else{boxes=[...new Set([...index.celdas.values()].flat())];}boxes=boxes.filter(q=>q[2]>=l&&q[0]<=r&&q[3]>=t&&q[1]<=d);}
 let xs=[...new Set([a[0],b[0],...(grande?[bounds[0],bounds[2]]:[20,940]),...boxes.flatMap(r=>[r[0]-10,r[2]+10])])].sort((a,b)=>a-b),ys=[...new Set([a[1],b[1],...(grande?[bounds[1],bounds[3]]:[20,390]),...boxes.flatMap(r=>[r[1]-10,r[3]+10])])].sort((a,b)=>a-b);
 let clear=(p,q)=>!boxes.some(([l,t,r,d])=>p[0]===q[0]?p[0]>l&&p[0]<r&&Math.max(p[1],q[1])>t&&Math.min(p[1],q[1])<d:p[1]>t&&p[1]<d&&Math.max(p[0],q[0])>l&&Math.min(p[0],q[0])<r);
 // Una geometría densa no debe crear millones de vértices por cable.
 if(grande&&xs.length*ys.length>4096){
  const candidates=[[a,[b[0],a[1]],b],[a,[a[0],b[1]],b],...[bounds[0],bounds[2]].map(x=>[a,[x,a[1]],[x,b[1]],b]),...[bounds[1],bounds[3]].map(y=>[a,[a[0],y],[b[0],y],b])];
  const free=candidates.find(points=>points.every((p,i)=>!i||clear(points[i-1],p)));
  if(free)return free;
  index.avisoRuta=true;
  return [a,b];
 }
 let key=(x,y)=>x+','+y,start=key(...a),end=key(...b),queue=[[0,a]],dist=new Map([[start,0]]),prev=new Map();
 while(queue.length){queue.sort((a,b)=>b[0]-a[0]);let [cost,p]=queue.pop(),k=key(...p);if(cost!==dist.get(k))continue;if(k===end)break;let xi=xs.indexOf(p[0]),yi=ys.indexOf(p[1]);for(let q of [[xs[xi-1],p[1]],[xs[xi+1],p[1]],[p[0],ys[yi-1]],[p[0],ys[yi+1]]]){if(q.some(v=>v===undefined)||!clear(p,q))continue;let next=key(...q),d=cost+Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+1;if(d<(dist.get(next)??Infinity)){dist.set(next,d);prev.set(next,p);queue.push([d,q]);}}}
 if(!dist.has(end)){
  const aviso=`Aviso: ${w.id} no encontró ruta libre; se dibuja en línea recta.`;
  if(typeof document!=='undefined')setTimeout(()=>{const s=document.getElementById('status');if(s)s.textContent=aviso;},0);
  return [a,b];
 }
 let points=[b],p=b;while(key(...p)!==start){p=prev.get(key(...p));points.unshift(p);}return points.filter((p,i)=>!i||i===points.length-1||!((points[i-1][0]===p[0]&&p[0]===points[i+1][0])||(points[i-1][1]===p[1]&&p[1]===points[i+1][1])));
}
export function validar(c){
 if(c?.version!==1||!Array.isArray(c.components)||!Array.isArray(c.wires))throw Error('JSON de circuito inválido');
 if(c.components.length>3000||c.wires.length>9000)throw Error('El laboratorio admite hasta 3000 piezas y 9000 cables. El circuito abierto se conserva.');
 let ids=new Set(),pins=new Set();
 for(let p of c.components){
  const id=p?.id??'?';
  const error=causa=>Error(`Componente inválido: ${id} — ${causa}`);
  if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(p.id))throw error('el id debe iniciar con una letra y contener sólo letras, números o guion bajo');
  if(ids.has(p.id))throw Error(`Componente inválido: ${id} — id repetido`);
  if(!'RCLVIGDQXO'.includes(p.type)||p.type.length!==1)throw error(`tipo «${p.type}» no válido`);
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.rotation)||!Number.isFinite(p.value))throw error('posición, rotación y valor deben ser números finitos');
  if(p.type==='O'&&(!(p.value>0)||p.definition))throw error('ganancia del op-amp ideal inválida');
  if(p.type==='X')try{validarComponente(p.definition);}catch(e){throw error(`definición del componente no válida (${e.message})`);}
  else if(p.definition)throw error('el modelo sólo está permitido en componentes X');
  ids.add(p.id);
  for(let i=0;i<patillas(p);i++)pins.add(p.id+':'+i);
  if('RCL'.includes(p.type)&&p.value<=0)throw error(`valor no positivo (${p.value})`);
  for(let k of ['Is','n','beta'])if(p[k]!==undefined&&!(Number.isFinite(p[k])&&p[k]>0))throw error(`parámetro ${k} debe ser positivo y finito (${p[k]})`);
  if(p.type==='Q'&&p.polarity!==undefined&&!['NPN','PNP'].includes(p.polarity))throw error(`polaridad «${p.polarity}» no válida (NPN | PNP)`);
  if(p.wave&&(!['sin','pulse'].includes(p.wave.type)||!Array.isArray(p.wave.args)||!p.wave.args.every(Number.isFinite))){
   if(!['sin','pulse'].includes(p.wave.type))throw Error(`Fuente inválida: ${id} — forma de onda «${p.wave.type}» no válida (sin | pulse)`);
   throw Error(`Fuente inválida: ${id} — los argumentos de la forma de onda deben ser un arreglo de números finitos`);
  }
 }
 for(let w of c.wires){
  const id=w?.id??'?',error=causa=>Error(`Cable inválido: ${id} — ${causa}`);
  if(!/^w\d+$/.test(w.id))throw error('el id debe ser w seguido de un número (p. ej. w12)');
  if(ids.has(w.id))throw error('id repetido');
  if(!(pins.has(w.a)||libre(w.a)))throw error(`el extremo a «${w.a}» no es una patilla existente ni un punto libre de la placa`);
  if(!(pins.has(w.b)||libre(w.b)))throw error(`el extremo b «${w.b}» no es una patilla existente ni un punto libre de la placa`);
  if(w.a===w.b)throw error(`los dos extremos son el mismo punto (${w.a})`);
  if(w.points!==undefined&&(!Array.isArray(w.points)||w.points.length>200||w.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||w.points.some((p,i)=>i&&p[0]!==w.points[i-1][0]&&p[1]!==w.points[i-1][1])))throw error('ruta inválida o con más de 200 vértices');
  ids.add(w.id);
 }
 return validarFisico(c);
}
export function bandas(v){let colors=['#151515','#814624','#e84949','#f39639','#e5d453','#4caa70','#4985cf','#a169bf','#a0a0a0','#eeeeee'];let e=Math.floor(Math.log10(v))-1,d=Math.round(v/10**e);if(d>=100){d=10;e++;}return [colors[Math.floor(d/10)],colors[d%10],e===-1?'#c9aa53':e===-2?'#bcc0c4':colors[e]||'#c9aa53','#c9aa53'];}

// Índices de intervalos por nodo y coordenada. Contar inicios y finales con
// búsqueda binaria evita comparar cada vértice con todos los segmentos del bus.
export function unionesRutas(routes){
 const groups=new Map(),out=[];
 for(const r of routes){if(!groups.has(r.node))groups.set(r.node,[]);groups.get(r.node).push(r);}
 const contar=(a,x,incluir)=>{let l=0,r=a.length;while(l<r){const m=(l+r)>>>1;if(a[m]<x||incluir&&a[m]===x)l=m+1;else r=m;}return l;};
 for(const [node,group] of groups){
  const horizontal=new Map(),vertical=new Map(),points=new Map();
  for(const r of group){for(const p of r.points)points.set(p.join(),p);for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],h=a[1]===b[1],map=h?horizontal:vertical,k=h?a[1]:a[0],e=h?0:1;if(!map.has(k))map.set(k,{lo:[],hi:[]});const line=map.get(k);line.lo.push(Math.min(a[e],b[e]));line.hi.push(Math.max(a[e],b[e]));}}
  for(const map of [horizontal,vertical])for(const line of map.values()){line.lo.sort((a,b)=>a-b);line.hi.sort((a,b)=>a-b);}
  for(const p of points.values()){
   let dirs=0;
   for(const [line,x,bit] of [[horizontal.get(p[1]),p[0],1],[vertical.get(p[0]),p[1],4]])if(line){if(contar(line.lo,x,false)>contar(line.hi,x,false))dirs|=bit;if(contar(line.lo,x,true)>contar(line.hi,x,true))dirs|=bit*2;}
   if([7,11,13,14,15].includes(dirs))out.push({node,point:p});
  }
 }
 return out;
}
