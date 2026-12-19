export function comandoFigura(id,name) {
  if(!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) throw Error('FIGURE_ID');
  if(name===undefined) return `close(${id});`;
  if(typeof name!=='string' || !name.trim() || /[\r\n\0]/.test(name)) throw Error('FIGURE_NAME');
  return `set(${id},'Name','${name.replaceAll("'","''")}');`;
}

export function analizarFiguras(source) {
  if(!source.includes('__AULAC_FIGURES_END__')) throw Error('FIGURES_INCOMPLETE');
  const figures=new Map();
  for(const line of source.split(/\r?\n/)) {
    if(line.startsWith('__AULAC_FIGURE__')) {
      const [id,name,identity=id]=line.slice(16).split('|');
      figures.set(id,{id,name,identity,axes:[]});
    } else if(line.startsWith('__AULAC_AXES__')) {
      const [id,kind,path,title,position,reduced]=line.slice(14).split('|');
      if(!figures.has(id) || !['image','surface','plot'].includes(kind) || !/^\.aulac\/view\/[\w.\-]+$/.test(path)) throw Error('FIGURES_ROW');
      const pos=position.split(',').map(Number);
      if(pos.length!==4 || !pos.every(Number.isFinite)) throw Error('FIGURES_POSITION');
      figures.get(id).axes.push({kind,path,title,position:pos,reduced:reduced==='1'});
    }
  }
  return [...figures.values()];
}
// Ejes 2D escritos por aulac_figuras.m: una instrucción por línea.
const lista=texto=>(texto || '').trim().split(/\s+/).filter(Boolean).map(Number);
export function analizarEje(source) {
  const eje={x:{},y:{},objetos:[]};
  for(const line of source.split(/\r?\n/)) {
    const [tipo,...c]=line.split('\t');
    const campo=/^([xy])(lim|tick|label|grid)$/.exec(tipo);
    if(campo) {
      const lado=eje[campo[1]];
      if(campo[2]==='lim') Object.assign(lado,{lim:lista(c[0]),log:c[1]==='log',reverso:c[2]==='reverse'});
      else if(campo[2]==='tick') Object.assign(lado,{ticks:lista(c[0]),rotulos:c[1]==='manual' ? c[2].split('|') : null});
      else if(campo[2]==='label') lado.rotulo=c[0] || '';
      else lado.rejilla=c[0]==='on';
    } else if(tipo==='square') eje.cuadrado=true;
    else if(tipo==='line') eje.objetos.push({tipo,x:lista(c[0]),y:lista(c[1]),color:lista(c[2]),grosor:Number(c[3]),estilo:c[4],marca:c[5],colorAutomatico:c[6]==='auto'});
    else if(tipo==='patch') eje.objetos.push({tipo,x:lista(c[0]),y:lista(c[1]),relleno:lista(c[2]),borde:lista(c[3]),rellenoAutomatico:c[4]==='auto'});
    else if(tipo==='text') eje.objetos.push({tipo,pos:lista(c[0]),color:lista(c[1]),texto:c[2] || ''});
  }
  for(const lado of [eje.x,eje.y]) if(lado.lim?.length!==2 || !lado.lim.every(Number.isFinite)) throw Error('FIGURES_PLOT');
  return eje;
}
const escapar=texto=>texto.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// Subíndices y superíndices simples de los rótulos: r_k, n_{max}, x^2.
// Intérprete TeX de Octave, lo común: letras griegas, \circ y algunos símbolos.
const simbolos={alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',zeta:'ζ',eta:'η',theta:'θ',iota:'ι',kappa:'κ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',upsilon:'υ',phi:'φ',chi:'χ',psi:'ψ',omega:'ω',
  Gamma:'Γ',Delta:'Δ',Theta:'Θ',Lambda:'Λ',Xi:'Ξ',Pi:'Π',Sigma:'Σ',Phi:'Φ',Psi:'Ψ',Omega:'Ω',circ:'°',infty:'∞',pm:'±',times:'×',cdot:'·',leq:'≤',geq:'≥',neq:'≠',approx:'≈',partial:'∂',nabla:'∇'};
export const texPlano=texto=>texto.replace(/\^\\circ\b|\^\{\\circ\}/g,'°').replace(/\\([A-Za-z]+)/g,(m,n)=>simbolos[n] ?? m);
export const rotuloSVG=texto=>escapar(texPlano(texto)).replace(/([_^])(?:\{([^}]*)\}|([^\s{}]))/g,
  (_,signo,grupo,uno)=>`<tspan baseline-shift="${signo==='_' ? 'sub' : 'super'}" font-size="75%">${grupo ?? uno}</tspan>`);
// El negro por omisión sigue al color del texto para leerse en ambos temas.
const tinta=(rgb,automatico=false)=>automatico || (rgb.length===3 && rgb.every(v=>v===0)) ? 'currentColor' : rgb.length!==3 ? 'none' : `rgb(${rgb.map(v=>Math.round(255*v)).join(',')})`;
let recortes=0;
export function dibujarEje(eje,titulo='') {
  const H=240,L=62,R=14,T=12,B=44,W=eje.cuadrado ? L+R+H-T-B : 480,id=`aulac-recorte-${++recortes}`;
  const escala=(lado,desde,hasta)=>{
    const f=lado.log ? Math.log10 : v=>v, a=f(lado.lim[0]), b=f(lado.lim[1]);
    const [p,q]=lado.reverso ? [hasta,desde] : [desde,hasta];
    return v=>p+(q-p)*(f(v)-a)/(b-a || 1);
  };
  const X=escala(eje.x,L,W-R), Y=escala(eje.y,H-B,T), n=v=>Math.round(v*100)/100;
  // Con escala logarítmica la base de una barra (0) queda en el borde del eje.
  const px=v=>n(Number.isFinite(X(v)) ? X(v) : L), py=v=>n(Number.isFinite(Y(v)) ? Y(v) : H-B);
  const partes=[];
  const numero=v=>String(Number(v.toPrecision(6)));
  const marcas=(lado,vertical)=>{
    const visibles=(lado.ticks || []).map((v,i)=>({v,t:lado.rotulos ? (lado.rotulos[i] ?? '') : numero(v)}))
      .filter(({v})=>v>=Math.min(...lado.lim)-1e-9 && v<=Math.max(...lado.lim)+1e-9);
    const espacio=vertical ? 18 : 14+7*Math.max(1,...visibles.map(m=>m.t.length));
    let ultimo=-Infinity;
    for(const {v,t} of visibles.sort((a,b)=>(vertical ? Y(b.v)-Y(a.v) : X(a.v)-X(b.v)))) {
      const p=n(vertical ? Y(v) : X(v)), avance=vertical ? H-p : p;
      if(lado.rejilla) partes.push(vertical ? `<path d="M${L} ${p}H${W-R}" stroke="currentColor" opacity=".18"/>` : `<path d="M${p} ${T}V${H-B}" stroke="currentColor" opacity=".18"/>`);
      partes.push(vertical ? `<path d="M${L-4} ${p}H${L}" stroke="currentColor"/>` : `<path d="M${p} ${H-B}v4" stroke="currentColor"/>`);
      if(avance-ultimo<espacio) continue;
      ultimo=avance;
      partes.push(vertical ? `<text x="${L-7}" y="${p+4}" text-anchor="end">${rotuloSVG(t)}</text>` : `<text x="${p}" y="${H-B+17}" text-anchor="middle">${rotuloSVG(t)}</text>`);
    }
  };
  marcas(eje.x,false); marcas(eje.y,true);
  partes.push(`<g clip-path="url(#${id})">`);
  for(const o of eje.objetos) {
    if(o.tipo==='patch') {
      const borde=tinta(o.borde);
      partes.push(`<path d="M${o.x.map((v,i)=>`${px(v)} ${py(o.y[i])}`).join('L')}Z" fill="${tinta(o.relleno,o.rellenoAutomatico)}" stroke="${borde}"/>`);
    } else if(o.tipo==='line') {
      const color=tinta(o.color,o.colorAutomatico); let d='', abierto=false;
      for(let i=0;i<o.x.length;i++) {
        const x=X(o.x[i]), y=Y(o.y[i]);
        if(!Number.isFinite(x) || !Number.isFinite(y)) {abierto=false;continue;}
        d+=`${abierto ? 'L' : 'M'}${n(x)} ${n(y)}`; abierto=true;
        if(o.marca && o.marca!=='none') partes.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${o.marca==='.' ? 2 : 4}" fill="${o.marca==='.' ? color : 'none'}" stroke="${color}"/>`);
      }
      const guiones={'--':'7 4',':':'2 3','-.':'7 3 2 3'}[o.estilo];
      if(o.estilo!=='none' && d) partes.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${o.grosor || 1}"${guiones ? ` stroke-dasharray="${guiones}"` : ''}/>`);
    } else if(o.pos.length===2) partes.push(`<text x="${px(o.pos[0])}" y="${py(o.pos[1])}" style="fill:${tinta(o.color)}">${rotuloSVG(o.texto)}</text>`);
  }
  partes.push('</g>');
  partes.push(`<rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="none" stroke="currentColor"/>`);
  if(eje.x.rotulo) partes.push(`<text x="${(L+W-R)/2}" y="${H-8}" text-anchor="middle">${rotuloSVG(eje.x.rotulo)}</text>`);
  if(eje.y.rotulo) partes.push(`<text transform="translate(13 ${(T+H-B)/2}) rotate(-90)" text-anchor="middle">${rotuloSVG(eje.y.rotulo)}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapar(titulo)}"><defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}"/></clipPath></defs>${partes.join('')}</svg>`;
}
// Comparte selección y nombres entre MIME nativo y capturas de imágenes/superficies.
export class PestanasFiguras {
  constructor(tabs,host,document,{cards=false,onSelect=()=>{}}={}) {this.tabs=tabs;this.host=host;this.document=document;this.entries=new Map();this.cards=cards;this.onSelect=onSelect;}
  obtener(id,name) {
    let entry=this.entries.get(id);
    if(!entry) {
      const button=this.document.createElement('button'), container=this.document.createElement('div');
      button.setAttribute('role','tab'); container.setAttribute('role','tabpanel');
      button.onclick=()=>this.seleccionar(id); this.tabs.append(button); this.host.append(container);
      entry={button,container}; this.entries.set(id,entry);
      if(this.cards) {
        const card=this.document.createElement('section'), heading=this.document.createElement('h3');
        card.className='figure-card'; card.dataset.figure=id; card.tabIndex=0; card.setAttribute('role','option');
        container.setAttribute('role','presentation'); card.append(heading,container); this.host.append(card);
        entry.card=card; entry.heading=heading;
      }
    }
    entry.name=name;
    if(entry.heading) entry.heading.textContent=name;
    entry.button.textContent=name; entry.button.title=name; this.seleccionar(id); return entry.container;
  }
  seleccionar(id) {
    for(const [key,entry] of this.entries) {
      entry.container.hidden=this.cards?false:key!==id;entry.button.setAttribute('aria-selected',String(key===id));
      entry.button.tabIndex=key===id?0:-1;
      entry.card?.setAttribute('aria-selected',String(key===id));
      if(entry.card)entry.card.tabIndex=key===id?0:-1;
    }
    this.active=id;
    this.onSelect(id);
  }
  limpiar() {this.active=null;this.entries.clear();this.tabs.replaceChildren();this.host.replaceChildren();this.onSelect(null);}
}
