import {compilar} from './circuito.mjs';

export function diagnosticarCircuito(circuito){
 const piezas=circuito.components||[],modelo=compilar(circuito),componentes=modelo.components;
 if(!piezas.some(p=>p.type==='G')&&!circuito.physical?.ground)return {tipo:'sin-tierra',piezas:[],nodos:[]};
 for(const p of componentes.filter(p=>p.type==='V'))if(p.a===p.b)return {tipo:'fuente-en-corto',piezas:[p.id],nodos:[p.a]};
 const cuenta=new Map();for(const p of componentes)for(const n of [p.a,p.b,...(p.nodes||[])])cuenta.set(n,(cuenta.get(n)||0)+1);
 for(const [n,cantidad] of cuenta)if(n!=='0'&&cantidad===1){const p=componentes.find(p=>p.a===n||p.b===n||(p.nodes||[]).includes(n));return {tipo:'nodo-flotante',piezas:[p.id],nodos:[n]};}
 const fuentes=componentes.filter(p=>p.type==='V');for(let i=0;i<fuentes.length;i++)for(let j=i+1;j<fuentes.length;j++){const a=fuentes[i],b=fuentes[j],directa=a.a===b.a&&a.b===b.b,inversa=a.a===b.b&&a.b===b.a;if((directa||inversa)&&a.value!==(inversa?-b.value:b.value))return {tipo:'lazo-fuentes-distintas',piezas:[a.id,b.id],nodos:[a.a,a.b]};}
 return null;
}
