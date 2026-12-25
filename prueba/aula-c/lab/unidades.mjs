// Resolución digital declarada de los instrumentos virtuales: tres cifras.
// resolucion, cuando existe, se expresa en la unidad base (V, A, Hz, s...).
const prefijos=['y','z','a','f','p','n','µ','m','','k','M','G','T','P','E','Z','Y'];
export function formatearMagnitud(valor,unidad='',{cifras=3,resolucion}={}){
 if(!Number.isInteger(cifras)||cifras<1||cifras>15)throw Error('Cifras significativas: entero entre 1 y 15');
 if(resolucion!==undefined&&!(Number.isFinite(resolucion)&&resolucion>0))throw Error('Resolución positiva y finita requerida');
 if(!Number.isFinite(valor))return '—';
 if(resolucion!==undefined)valor=Math.sign(valor)*Math.round(Math.abs(valor)/resolucion)*resolucion;
 if(valor===0)return `0${unidad?' '+unidad:''}`;
 let exponente=Math.max(-24,Math.min(24,Math.floor(Math.log10(Math.abs(valor))/3)*3)),numero=valor/10**exponente;
 if(resolucion===undefined)numero=Number(numero.toPrecision(cifras));
 // El redondeo puede cambiar de prefijo: 999.6 mV se muestra como 1.00 V.
 if(Math.abs(numero)>=1000&&exponente<24){numero/=1000;exponente+=3;}
 let decimales;
 if(resolucion===undefined)decimales=Math.max(0,cifras-1-Math.floor(Math.log10(Math.abs(numero))));
 else{
  const [mantisa,potencia]=resolucion.toExponential().split('e');
  decimales=Math.max(0,(mantisa.split('.')[1]?.length??0)-Number(potencia)+exponente);
 }
 let texto=decimales<=100?Math.abs(numero).toFixed(decimales):Math.abs(numero).toPrecision(cifras);
 if(Number(texto)===0)texto='0';
 else if(numero<0)texto='−'+texto;
 return `${texto} ${prefijos[exponente/3+8]}${unidad}`.trim();
}
