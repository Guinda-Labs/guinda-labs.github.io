export const promptUI='__aulac_ui__';
const beginUI='__AULAC_UI_BEGIN__\n', endUI='__AULAC_UI_END__\n';
export const escaparUI=value=>String(value).replaceAll('%','%25').replaceAll('|','%7C').replaceAll('\r','%0D').replaceAll('\n','%0A');
export const desescaparUI=value=>value.replace(/%0A|%0D|%7C|%25/g,code=>({'%0A':'\n','%0D':'\r','%7C':'|','%25':'%'}[code]));
export function codificarEvento(id,type,value='') {
  if(!Number.isFinite(Number(id)) || !['string','value','activate','close','tick'].includes(type))throw Error('UI_EVENT');
  return `${id}|${type}|${escaparUI(value)}`;
}
export function decodificarEvento(line) {
  const parts=line.split('|');
  if(parts.length!==3)throw Error('UI_EVENT');
  codificarEvento(parts[0],parts[1]);
  return {id:Number(parts[0]),type:parts[1],value:desescaparUI(parts[2])};
}
const vector=value=>(value || '').split(',').map(Number);
export const colorPropio=(value,omision)=>!!color(value) && !omision.includes(value.map(n=>Math.round(n*100)/100).join(','));
const color=value=>value?.length===3 && value.every(n=>Number.isFinite(n) && n>=0 && n<=1)?`rgb(${value.map(n=>Math.round(n*255)).join(',')})`:'';
export function analizarControles(source) {
  if(!source.startsWith(promptUI))return null;
  const tree={figure:null,controls:[]}; let current;
  for(const line of source.slice(promptUI.length).split('\n')) {
    if(!line)continue;
    const parts=line.split('|');
    if(parts.length!==2)throw Error('UI_TREE');
    const [key,encoded]=parts, value=desescaparUI(encoded);
    if(key==='figure' || key==='object') {
      current={id:Number(value)};
      if(!Number.isFinite(current.id))throw Error('UI_HANDLE');
      if(key==='figure')tree.figure=current; else tree.controls.push(current);
    } else if(key==='end')tree.complete=true;
    else {
      if(!current)throw Error('UI_TREE');
      current[key]=['position','pixels','value','backgroundcolor','foregroundcolor','sliderstep'].includes(key)?vector(value):value;
    }
  }
  if(!tree.figure || !tree.complete || !tree.figure.position?.every(Number.isFinite))throw Error('UI_TRUNCATED');
  return tree;
}
export function escalarControles(tree,width) {
  const byId=new Map(tree.controls.map(c=>[c.id,c]));
  const figure=tree.figure.pixels || tree.figure.position;
  const scale=Math.min(1,Math.max(44,width)/figure[2]);
  const interactive=tree.controls.filter(c=>c.type==='uicontrol' && c.style!=='text' && c.visible!=='off');
  // Estirar el eje vertical conserva filas y evita solapar objetivos táctiles de 44 px.
  const sy=Math.max(scale,...interactive.map(c=>44/Math.max(1,c.pixels[3])));
  return {width:figure[2]*scale,height:figure[3]*sy,controls:tree.controls.map(c=>{
    let [x,y,w,h]=c.pixels, parent=byId.get(Number(c.parent)), seen=new Set([c.id]);
    while(parent && !seen.has(parent.id)) {seen.add(parent.id);x+=parent.pixels[0];y+=parent.pixels[1];parent=byId.get(Number(parent.parent));}
    const controlWidth=c.type==='uicontrol' && c.style!=='text'?Math.max(44,w*scale):w*scale;
    return {...c,rect:[Math.max(0,Math.min((x-1)*scale,figure[2]*scale-controlWidth)),Math.max(0,(figure[3]-y-h)*sy),controlWidth,h*sy]};
  })};
}

export class EntradaEstudio {
  constructor({document,t,output,showConsole,cancel,log=event=>console.info(JSON.stringify(event))}) {
    Object.assign(this,{document,t,output,showConsole,cancel,log});
    this.queue=[]; this.nodes=new Map();this.buffer='';
    this.dialog=document.getElementById('ui-dialog'); this.canvas=document.getElementById('ui-controls');
    document.getElementById('ui-close').onclick=()=>this.event(this.tree.figure.id,'close');
    document.getElementById('ui-stop').onclick=cancel;
    this.dialog.addEventListener('cancel',event=>{event.preventDefault();this.event(this.tree.figure.id,'close');});
    this.form=document.getElementById('stdin-form'); this.input=document.getElementById('stdin-value');
    this.form.onsubmit=event=>{event.preventDefault();const value=this.input.value;this.input.value='';this.output(this.password?'\n':value+'\n');const reply=this.reply;this.clearInput();reply?.(value);};
    document.getElementById('stdin-cancel').onclick=cancel;
    this.resize=new ResizeObserver(()=>{if(this.tree)this.render();}); this.resize.observe(this.dialog);
  }
  request(msg) {
    this.clearInput(); this.reply=msg.responder;
    const reserved=msg.content.prompt.startsWith(promptUI);
    const tree=msg.content.prompt===promptUI?this.nextTree:analizarControles(msg.content.prompt);
    if(reserved && !tree){this.waitingUI=msg;return;}
    if(tree) {
      this.log({event:'ui-tree',figure:tree.figure.id,controls:tree.controls.length});
      this.nextTree=null;this.waitingUI=null;
      this.tree=tree; this.render();
      if(!this.dialog.open) {this.focus=this.document.activeElement;this.dialog.showModal();this.render();this.canvas.querySelector('input,button,select')?.focus();}
      this.flush();
      // Despierta también las esperas con timeout aunque el usuario no toque un control.
      if(tree.figure.poll==='1')this.tick=setTimeout(()=>{if(this.reply)this.event(tree.figure.id,'tick');},1000);
    } else {
      this.closeDialog();this.showConsole();this.password=!!msg.content.password;
      this.output(msg.content.prompt);this.form.hidden=false;
      this.document.getElementById('stdin-prompt').textContent=msg.content.prompt || this.t('stdin.label');
      this.input.type=this.password?'password':'text';this.input.value='';this.input.focus();
    }
  }
  stream(text) {
    this.buffer+=text;let visible='';
    while(this.buffer) {
      const start=this.buffer.indexOf(beginUI);
      if(start<0) {
        let keep=0;
        for(let n=1;n<beginUI.length;n++)if(this.buffer.endsWith(beginUI.slice(0,n)))keep=n;
        visible+=this.buffer.slice(0,this.buffer.length-keep);this.buffer=this.buffer.slice(this.buffer.length-keep);break;
      }
      visible+=this.buffer.slice(0,start);this.buffer=this.buffer.slice(start);
      const end=this.buffer.indexOf(endUI);
      if(end<0)break;
      this.nextTree=analizarControles(promptUI+this.buffer.slice(beginUI.length,end));this.buffer=this.buffer.slice(end+endUI.length);
      if(this.waitingUI)this.request(this.waitingUI);
    }
    return visible;
  }
  event(id,type,value='') {
    // El navegador puede producir change y click antes de que vuelva el siguiente input_request.
    if(type==='value' && this.queue.at(-1)?.id===id)this.queue.pop();
    this.queue.push({id,type,value});this.flush();
  }
  flush() {
    if(!this.reply || !this.queue.length)return;
    clearTimeout(this.tick);
    const event=this.queue.shift(), reply=this.reply;this.reply=null;
    this.log({event:'ui-event',figure:this.tree?.figure.id,control:event.id,type:event.type,queued:this.queue.length});
    reply(codificarEvento(event.id,event.type,event.value));
  }
  clearInput() {clearTimeout(this.tick);this.reply=null;this.form.hidden=true;this.input.value='';}
  closeDialog() {if(this.dialog.open){this.dialog.close();this.focus?.focus();}this.tree=null;this.nodes.clear();this.canvas.replaceChildren();this.queue=[];}
  finish() {this.clearInput();this.closeDialog();this.nextTree=null;this.waitingUI=null;this.buffer='';}
  render() {
    if(!this.tree)return;
    const t=this.t, doc=this.document;
    doc.getElementById('ui-title').textContent=this.tree.figure.name || t('ui.title');
    const metrics=globalThis.getComputedStyle?.(this.dialog);
    const available=this.dialog.clientWidth || parseFloat(metrics?.width) || 800;
    const padding=(parseFloat(metrics?.paddingLeft) || 0)+(parseFloat(metrics?.paddingRight) || 0);
    const layout=escalarControles(this.tree,available-padding), present=new Set();
    this.canvas.style.width=`${layout.width}px`;this.canvas.style.height=`${layout.height}px`;
    for(const c of layout.controls) {
      present.add(c.id);let node=this.nodes.get(c.id);
      const style=c.style || 'panel';
      const toggle=['checkbox','radiobutton'].includes(style);
      if(node?.dataset.style!==style){node?.remove();node=null;}
      if(!node) {
        node=doc.createElement(style==='pushbutton' || toggle?'button':['popupmenu','listbox'].includes(style)?'select':['edit','slider'].includes(style)?'input':'div');
        node.dataset.style=style;node.dataset.handle=c.id;this.nodes.set(c.id,node);this.canvas.append(node);
        if(style==='edit')node.onchange=()=>this.event(c.id,'string',node.value);
        if(style==='pushbutton')node.onclick=()=>this.event(c.id,'activate');
        if(toggle) {
          node.setAttribute('role',style==='checkbox'?'checkbox':'radio');
          node.onclick=()=>this.event(c.id,'value',node.getAttribute('aria-checked')==='true' && style==='checkbox'?node.state.min:node.state.max);
        }
        if(['popupmenu','listbox'].includes(style))node.onchange=()=>{
          const selected=[...node.selectedOptions].map(o=>o.index+1);
          if(selected.length)this.event(c.id,'value',selected.join(','));
          else [...node.options].forEach((o,i)=>o.selected=node.state.value?.includes(i+1));
        };
        if(style==='slider') {node.type='range';node.oninput=()=>this.event(c.id,'value',node.value);}
      }
      node.state=c;
      const [x,y,w,h]=c.rect;
      Object.assign(node.style,{left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px`,textAlign:c.horizontalalignment || 'left'});
      node.hidden=c.visible==='off' || this.hiddenParent(c);
      node.disabled=c.enable==='off' || c.enable==='inactive';
      // Los colores por omisión de Octave (gris 0.94, blanco y negro) ceden a los tokens del tema;
      // sólo un color elegido por el autor se respeta.
      node.style.backgroundColor=colorPropio(c.backgroundcolor,['0.94,0.94,0.94','1,1,1']) ? color(c.backgroundcolor) : '';
      node.style.color=colorPropio(c.foregroundcolor,['0,0,0']) ? color(c.foregroundcolor) : '';
      node.setAttribute('aria-label',c.tag || c.string || t('ui.control',{id:c.id}));node.title=c.tag || '';
      if(style==='text' || style==='pushbutton' || style==='panel')node.textContent=c.string || c.title || '';
      if(style==='text') {node.setAttribute('role','status');node.setAttribute('aria-live','polite');}
      if(style==='edit' && doc.activeElement!==node && !this.queue.some(e=>e.id===c.id))node.value=c.string || '';
      if(toggle) {node.setAttribute('aria-checked',String(c.value?.[0]!==Number(c.min)));node.textContent=c.string || '';}
      if(['popupmenu','listbox'].includes(style)) {
        const options=(c.string || '').split(/[\n|]/);
        if(node.dataset.options!==c.string) {node.replaceChildren(...options.map(text=>{const option=doc.createElement('option');option.textContent=text;return option;}));node.dataset.options=c.string;}
        node.multiple=style==='listbox' && Number(c.max)-Number(c.min)>1;
        if(style==='listbox')node.size=Math.max(2,options.length);
        [...node.options].forEach((o,i)=>o.selected=c.value?.includes(i+1));
      }
      if(style==='slider') {node.min=c.min;node.max=c.max;node.step=(Number(c.max)-Number(c.min))*(c.sliderstep?.[0] || .01);if(doc.activeElement!==node)node.value=c.value?.[0];}
    }
    for(const [id,node] of this.nodes)if(!present.has(id)){node.remove();this.nodes.delete(id);}
  }
  hiddenParent(c) {const seen=new Set();while(c && !seen.has(c.id)){seen.add(c.id);if(c.visible==='off')return true;c=this.tree.controls.find(p=>p.id===Number(c.parent));}return false;}
}
