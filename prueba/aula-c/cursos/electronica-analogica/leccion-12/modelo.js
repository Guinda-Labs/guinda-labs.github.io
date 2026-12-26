/* Modelo estático: V, mA y kΩ. No incluye dinámica ni temperatura. */
(function (raiz) {
 const M = {}, E = typeof module !== "undefined" ? require("../../comun-lecciones/entrada.js") : raiz.Entrada;
 M.limpio = v => Math.round(v * 1e6) / 1e6 + 0;
 M.num = (v,d=5) => String(+v.toFixed(d)).replace("-","−");
 M.VBE = 0.7; M.VSAT = 0.2;
 M.base = (entrada,Rb) => Math.max(0,entrada-M.VBE)/Rb;
 M.techo = (Vcc,Rc) => (Vcc-M.VSAT)/Rc;
 M.transistor = (Ib,beta,Vcc=12,Rc=0.1) => {
   const Ic = Math.min(Math.max(0,Ib)*beta,M.techo(Vcc,Rc)), vc = Vcc-Ic*Rc;
   return {Ib,Ic,vc,region:Ib<=0?"corte":vc<=M.VSAT+1e-9?"saturacion":"activa"};
 };
 M.resistencia = (Vcc,Rc,beta,margen=2,entrada=5) => (entrada-M.VBE)/(margen*M.techo(Vcc,Rc)/beta);
 M.cumple = Rb => {const Ib=M.base(5,Rb);return {satura:Ib>=M.techo(12,.1)/50,margen:Ib/(M.techo(12,.1)/50),seguro:Ib<=10};};
 M.leer = (s,u="V") => E.leer(s,/$^/,{V:{v:1,mv:.001},mA:{ma:1,a:1000,"µa":.001},"kΩ":{"kω":1,"ω":.001,kohm:1,ohm:.001}}[u],M.limpio);
 M.restaurar = E.restaurar;
 M.casos = {};
 const p = (u,bien,casos,tol) => ({u,bien,casos,tol});
 const propio = (Vcc,beta) => {
  const Ic=M.techo(Vcc,.1),Ib=2*Ic/beta,Rb=4.3/Ib;
  return p("kΩ",Rb,{sinMargen:Rb*2,sinBE:5/Ib,ambos:10/Ib,sinCE:4.3/(2*Vcc/.1/beta),corriente:Ib,colector:Ic,ohms:1000*Rb,...(Vcc!==5?{fuente:(Vcc-.7)/Ib}:{})},.04);
 };
 M.preguntas = {
 limite_op:p("mA",120,{amperes:.12,resistencia:12,multiplica:1200,inverso:100/12,limite:20},1),
 cuenta_activa:p("V",8,{carga:4,suma:16,corte:12,base:11.6,corriente:40},.1),
 ic_sat:p("mA",59,{sinCE:60,amperes:.059,lampara:118,suma:61,voltaje:11.8},.6),
 base_ley:p("V",4.3,{sinBE:5,suma:5.7,union:.7,colector:4.8},.05),
 completa_rb:p("kΩ",4.3/1.6,{sinBE:5/1.6,sinMargen:4.3/.8,multiplica:4.3*1.6,inverso:1.6/4.3,ohms:1000*4.3/1.6,fuente:8.3/1.6},.05),
 ejercicio_rb:propio(9,80),ejercicio_rbb:propio(5,50),
 decide1:p("mA",4.3/.82,{sinBE:5/.82,amperes:4.3/820,multiplica:4.3*.82,inverso:.82/4.3,fuente:11.3/.82},.08),
 recuerda1:p("mA",98,{activa:200,sinCE:100,amperes:.098,voltaje:9.8},1),
 c1:p("V",7.7,{saturado:.2,carga:4.3,sinBE:7},.08),
 c2:p("mA",118,{activa:50*4.3/.82,sinCE:120,base:4.3/.82},.7),
 c3:p("V",12,{entrada:0,saturado:.2},.1)
 };
 for(const id of ["limite_op","activa","cuenta_activa","saturacion","ic_sat","base_ley","lote_beta","metodo_rb","completa_rb","ejercicio_rb","decide1","decide2","recuerda1","recuerda2","simulador","fin"]) M.casos[id]={Vcc:12,Rc:.1,beta:100,Ib:.4,Rb:null};
 Object.assign(M.casos.ic_sat,{Rc:.2,Ib:2.5});
 Object.assign(M.casos.metodo_rb,{Rc:.2,beta:50,Ib:2.36,Rb:4.3/2.36});
 Object.assign(M.casos.completa_rb,{Vcc:9,Rc:.22,beta:50,Ib:1.6,Rb:4.3/1.6});
 Object.assign(M.casos.ejercicio_rb,{Vcc:9,beta:80,Ib:2.2,Rb:M.resistencia(9,.1,80)});
 M.casos.ejercicio_rbb={Vcc:5,Rc:.1,beta:50,Ib:1.92,Rb:M.resistencia(5,.1,50)};
 for(const id of ["decide1","decide2","recuerda2","fin"]) Object.assign(M.casos[id],{beta:50,Ib:4.3/.82,Rb:.82});
 Object.assign(M.casos.recuerda1,{Vcc:10,Ib:2});
 // Los errores grandes también se escriben redondeados a enteros, como 2688 Ω o 262 mA.
 M.tolError = v => v ? Math.max(.00001,Math.min(.0051,Math.abs(v)*.25),Math.abs(v)>100?.51:Math.abs(v)*.0001) : .0051;
 M.juzgar = (id,v) => {
  const q=M.preguntas[id];if(v===null)return "ilegible";
  if(Math.abs(v-q.bien)<=q.tol+1e-10)return "bien";
  let r="otro",d=Infinity;
  for(const k in q.casos){const e=Math.abs(v-q.casos[k]);if(e<=M.tolError(q.casos[k])&&e<d){r=k;d=e;}}
  return r;
 };
 if(typeof module!=="undefined")module.exports=M;else raiz.Modelo=M;
})(typeof window==="undefined"?globalThis:window);
