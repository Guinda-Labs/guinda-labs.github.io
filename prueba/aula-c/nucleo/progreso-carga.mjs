// Estimador exponencial compartido para cargas web.
export class EstimadorCarga {
  constructor(total = null, ventana = 3000) { this.total = Number.isFinite(total) && total > 0 ? total : null; this.ventana=ventana; this.bytes=0; this.velocidad=0; this.ultimo=null; }
  agregar(bytes, ahora=performance.now()) {
    if (!Number.isFinite(bytes) || bytes < 0) return this.estado();
    if (this.ultimo !== null && ahora > this.ultimo && bytes > 0) {
      const dt=ahora-this.ultimo, muestra=bytes*1000/dt, alpha=1-Math.exp(-dt/this.ventana);
      this.velocidad=this.velocidad ? this.velocidad+(muestra-this.velocidad)*alpha : muestra;
    }
    this.bytes+=bytes; if(bytes>0)this.ultimo=ahora; return this.estado();
  }
  estado(){return {bytes:this.bytes,total:this.total,velocidad:this.velocidad,restante:this.total&&this.velocidad>0?Math.max(0,(this.total-this.bytes)/this.velocidad):null,porcentaje:this.total?Math.min(100,this.bytes/this.total*100):null};}
}
export function crearProgresoCarga({raiz=document.body,total=null,visible=true}={}) {
 const estimador=new EstimadorCarga(total), root=document.createElement('div'); root.className='progreso-carga'; root.tabIndex=0;root.hidden=!visible;
 root.innerHTML='<span class="progreso-carga__resumen" role="progressbar" aria-label="Carga de recursos" aria-valuemin="0"></span><span class="progreso-carga__detalle" aria-live="polite"></span>'; raiz.append(root);
 const barra=root.firstElementChild, detalle=root.lastElementChild;
 function pintar(s,fase='Descargando recursos'){const pct=s.porcentaje,t=s.restante===null?'calculando…':s.restante<60?`≈ ${Math.ceil(s.restante)} s`:`≈ ${Math.ceil(s.restante/60)} min`;
  barra.setAttribute('aria-valuetext',`${fase} · ${pct===null?'progreso desconocido':Math.floor(pct)+' %'} · ${t}`);if(pct!==null)barra.setAttribute('aria-valuenow',String(Math.floor(pct)));else barra.removeAttribute('aria-valuenow');
  detalle.textContent=`${fase} · ${pct===null?'—':Math.floor(pct)+' %'} · ${s.velocidad?`${(s.velocidad/1e6).toFixed(1)} MB/s · `:''}${t}`;
 }
 return {agregar:n=>pintar(estimador.agregar(n)),fase:f=>pintar(estimador.estado(),f),local:()=>pintar(estimador.estado(),'Cargando desde este equipo…'),listo:()=>{pintar({...estimador.estado(),porcentaje:100,restante:0},'Listo');setTimeout(()=>root.remove(),1800);},estado:()=>estimador.estado(),elemento:root};
}
