// SPDX-License-Identifier: MIT
import {CONTEXTO as PREDETERMINADO, normalizarContexto} from '../contexto.js';


export function crearModelo(contexto = PREDETERMINADO) {
const CONTEXTO = normalizarContexto(contexto);
// Q y K usan actividades relativas y, por tanto, comparten unidad adimensional.
const inicial = Object.freeze({HCl:0,agua:0,ag:0});
const K = .11/.89;
const limitar = v => Math.max(0,Math.min(1,Number(v)||0));
function resolver({HCl=0,agua=0,ag=0,azulAntes=.11}={}) {
  HCl=Math.max(0,Math.min(2,Number(HCl)||0)); agua=limitar(agua); ag=limitar(ag);
  azulAntes=Math.max(.001,Math.min(.999,Number(azulAntes)||.11));
  const clLibre=(1+1.85*HCl)/(1+agua), azulInicial=.11;
  const Q=azulAntes/((1-azulAntes)*clLibre**4);
  const efectivo=Math.max(.05,clLibre-ag*.75);
  const azulEquilibrio=K*efectivo**4/(1+K*efectivo**4);
  const azul=azulEquilibrio;
  return {azul,rosa:1-azul,clLibre,Q,K,estado:Q<K?'Q<K':Q>K?'Q>K':'Q=K',QUnidad:'actividad relativa',KUnidad:'actividad relativa'};
}
function qLago({ca=1,co3=1,NaCl=0,evaporacion=0}={}) {
  const factor=1+Math.max(0,evaporacion), Ca=ca*factor, CO3=co3*factor;
  return {Q:1/(Ca*CO3),Ca,CO3,NaCl,estado:'Q frente a K'};
}
function qCobaltoTemperatura({temperatura=25}={}) {
  const delta=Number(temperatura)-25, factor=Math.exp(delta/45), K=(.11/.89)*factor;
  return {Q:.11/.89,K,azul:K/(1+K),estado:QEstado(.11/.89,K)};
}
function qGas({pNO2=.2,pN2O4=.4,compresion=1}={}) {
  const factor=Math.max(.1,Number(compresion)||1), no2=pNO2*factor,n2o4=pN2O4*factor;
  return {Q:no2**2/n2o4,K:.1,estado:QEstado(no2**2/n2o4,.1),pNO2:no2,pN2O4:n2o4};
}
const QEstado=(Q,K)=>Q<K?'Q<K':Q>K?'Q>K':'Q=K';
function residual(p={}) {const r=resolver(p);return r.Q-r.K;}
function puntos(dosis=[]) {
  const p={...inicial}, salida=[{HCl:0,agua:0,azul:resolver(p).azul}];
  for(const dosisItem of dosis){p.azulAntes=resolver(p).azul;p[dosisItem.tipo]=Math.min(dosisItem.tipo==='HCl'?2:1,(p[dosisItem.tipo]??0)+(dosisItem.cantidad??.25));salida.push({HCl:p.HCl,agua:p.agua,azul:resolver(p).azul});}
  return salida;
}
return {inicial,resolver,qLago,qCobaltoTemperatura,qGas,residual,puntos};
}
export const {inicial,resolver,qLago,qCobaltoTemperatura,qGas,residual,puntos} = crearModelo();
