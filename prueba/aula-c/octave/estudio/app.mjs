await import('../../nucleo/montar-barra.mjs');
import {leerTextos, traducir} from './textos.mjs';
import {analizarWhos, snapshotCode, seccionActual, indiceScript, estadoArchivo, lineaError, cerrarEjecucion, modoEstudio} from './variables.mjs';
import {NucleoWeb} from './nucleo.mjs';
import {NucleoAnfitrion} from './anfitrion.mjs';
import {decodificarImagen,rutaProyecto,guardarArchivo,leerBinario,pngDesdeRaw,instalarPDI,iniciarPDI} from './archivos.mjs';
import {analizarFiguras,PestanasFiguras,analizarEje,dibujarEje,comandoFigura,texPlano} from './figuras.mjs';
import {EntradaEstudio} from './entrada.mjs';
import {crearProgresoCarga} from '../../nucleo/progreso-carga.mjs';

const $ = id => document.getElementById(id);
const response = await fetch('./contenido/textos/es.toml');
if (!response.ok) throw Error(String(response.status));
const textos = leerTextos(await response.text()), t = (key,data) => traducir(textos,key,data);
for (const node of document.querySelectorAll('[data-text]')) node.textContent = t(node.dataset.text);
for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label',t(node.dataset.label));
for (const node of document.querySelectorAll('[data-title]')) node.title = t(node.dataset.title);
document.title = t('app.title');

// App de escritorio (?escritorio=1): la ventana abre y guarda el script en la carpeta del proyecto.
const pantalla = new URLSearchParams(location.search).get('escritorio') === '1' ? {alCambiar:null,alGuardar:null} : null;
const delArchivo = key => pantalla && ['aulac-octave-code','aulac-octave-name','aulac-octave-path'].includes(key);
const storage = {
  get(key) { if(delArchivo(key)) return null; try { return localStorage.getItem(key); } catch { return null; } },
  set(key,value) { if(delArchivo(key)) return; try { localStorage.setItem(key,value); } catch (error) { console.warn(error); } }
};
const themeControl = document.querySelector('.bar-mount .tema select');
themeControl.id = 'theme';
let layoutSections=null;
let editor, model, codeConsole, busy = true, generation = 0, historyIndex = 0, draft = '';
let original = null, projectPath = null, editing = storage.get('aulac-octave-editing') === '1';
const history = [], renderers = new Map();
const frame = $('runtime');
const anfitrion = pantalla ? window.parent?.aulacAnfitrion : null;
const kernel = anfitrion?.capacidades.octave ? new NucleoAnfitrion(anfitrion) : new NucleoWeb({frame,t});
const tabs = new PestanasFiguras($('figure-tabs'),$('figures'),document,{cards:true,onSelect:()=>updateFigureActions()}), project = new Map();
kernel.entrada=new EntradaEstudio({document,t,output,showConsole:()=>showPanels('console'),cancel:()=>stop()});
let downloads = [], streamTail = '', figureIds = new Set();
function contents() {return kernel.nativo ? kernel.contents : kernel.app.serviceManager.contents;}
if (!kernel.nativo) kernel.preparar=()=>{
  const filename=$('filename').textContent;
  const folder=filename.includes('/')?rutaProyecto(filename).split('/').slice(0,-1).join('/'):'';
  const path=`/drive/${folder}`.replaceAll("'","''");
  return kernel.ejecutar(`${iniciarPDI} if exist('${path}','dir'), cd('${path}'); endif`,()=>{},true);
};
const code = () => model ? model.sharedModel.getSource() : $('fallback').value;
function setCode(value) { if (code() === value) { saveDraft(); return; } if (editor) editor.setValue(value); else if (model) model.sharedModel.setSource(value); else $('fallback').value = value; saveDraft(); }
function saveDraft() { updateReview(); storage.set('aulac-octave-code',code()); storage.set('aulac-octave-name',$('filename').textContent); pantalla?.alCambiar?.(); }
$('fallback').value = storage.get('aulac-octave-code') ?? t('example.code');
$('filename').textContent = storage.get('aulac-octave-name') || t('example.name');
$('fallback').oninput = saveDraft;
function updateReview() {
  const state=estadoArchivo(original,code(),editing);
  $('project-context').textContent=`${t('shell.project')} · ${$('filename').textContent}`;
  $('fallback').readOnly=state.readOnly;
  editor?.setOption('readOnly',state.readOnly);
  $('read-state').textContent=state.readOnly?t('review.readOnly'):'';
  $('edit-toggle').hidden=original===null;
  $('edit-toggle').textContent=t(state.readOnly?'review.edit':'review.lock');
  $('modified').hidden=!state.modified; $('discard').hidden=!state.modified;
  $('script-index').replaceChildren(...indiceScript(code()).map(item=>{
    const li=document.createElement('li'), button=document.createElement('button');
    button.textContent=t('review.indexEntry',{line:item.line+1,title:item.title});
    button.onclick=()=>{document.querySelector('.script-outline').open=false;jumpLine(item.line);}; li.append(button); return li;
  }));
  if(layoutSections) {layoutSections(true); return;}
  $('section-bands').replaceChildren(...indiceScript(code()).filter(item=>item.kind==='section').map(item=>{
    const band=document.createElement('div'), label=document.createElement('button'), run=document.createElement('button');
    band.className='section-band'; label.textContent=`%% ${item.title}`;
    label.title=t('review.line',{n:item.line+1}); label.onclick=()=>jumpLine(item.line);
    run.textContent=t('action.run'); run.disabled=busy; run.dataset.sectionLine=item.line;
    run.onclick=()=>execute(seccionActual(code(),item.line,true),item.title);
    band.append(label,run); return band;
  }));
}
// Botones «Ejecutar» sobre cada línea %% del editor; viven fuera del DOM que administra CodeMirror.
// Sin acceso a la vista, quedan las bandas sobre el editor.
function mountSections(host) {
  const view=editor?.editor;
  if(!view?.lineBlockAt || !view.scrollDOM || !view.state?.doc) return;
  const layer=host.ownerDocument.createElement('div'); layer.className='section-layer'; host.append(layer);
  let rows=[], frame=0;
  const place=()=>{
    frame=0;
    const box=host.getBoundingClientRect(), doc=view.state.doc;
    for(const {line,button} of rows) {
      if(line>=doc.lines) {button.hidden=true;continue;}
      const block=view.lineBlockAt(doc.line(line+1).from), top=view.documentTop-box.top+block.top+block.height/2;
      button.hidden=top<0 || top>box.height; button.style.top=`${top}px`;
    }
  };
  const request=()=>{frame ||= host.ownerDocument.defaultView.requestAnimationFrame(place);};
  layoutSections=rebuild=>{
    if(rebuild) {
      rows=indiceScript(code()).filter(item=>item.kind==='section').map(item=>{
        const button=host.ownerDocument.createElement('button');
        button.textContent=`▶ ${t('action.run')}`; button.title=item.title; button.setAttribute('aria-label',`${t('action.run')}: ${item.title}`);
        button.disabled=busy; button.onclick=()=>execute(seccionActual(code(),item.line,true),item.title);
        return {line:item.line,button};
      });
      layer.replaceChildren(...rows.map(row=>row.button));
    }
    for(const {button} of rows) button.disabled=busy;
    request();
  };
  view.scrollDOM.addEventListener('scroll',request,{passive:true});
  new ResizeObserver(request).observe(view.contentDOM); new ResizeObserver(request).observe(host);
  $('section-bands').replaceChildren(); layoutSections(true);
}
function jumpLine(line) {
  showPanels('script');
  line=Math.max(0,Math.min(code().split('\n').length-1,line));
  if(editor) {
    editor.setSelection({start:{line,column:0},end:{line,column:code().split('\n')[line].length}});
    editor.revealPosition({line,column:0}); editor.focus();
  } else {
    const start=code().split('\n').slice(0,line).join('\n').length+(line?1:0);
    $('fallback').focus(); $('fallback').setSelectionRange(start,start+code().split('\n')[line].length);
  }
}
$('edit-toggle').onclick=async()=>{
  if(busy)return;
  if(editing) {
    if(code()!==original && !confirm(t('review.lockDiscard')))return;
    setBusy(true);
    try {await openProject(projectPath);}catch(error){failure(error);return;}finally{setBusy(false);}
  }
  editing=!editing; storage.set('aulac-octave-editing',editing?'1':'0'); updateReview();
};
$('discard').onclick=async()=>{if(!busy && projectPath) {setBusy(true);try{await openProject(projectPath);}catch(error){failure(error);}finally{setBusy(false);}}};

// Un proyecto pedido mientras el núcleo está ocupado se carga al quedar libre.
let pendingExample = null;
function setBusy(value,key = value ? 'state.busy' : 'state.ready') {
  busy = value; $('state').textContent = t(key);
  if(!value && pendingExample) { const base=pendingExample; pendingExample=null; setTimeout(()=>loadExampleProject(base)); }
  for (const node of document.querySelectorAll('[data-action="run"], [data-action="run-section"], #send, #command')) node.disabled = value;
  for(const id of ['edit-toggle','discard']) $(id).disabled=value;
  for(const node of document.querySelectorAll('[data-action="stop"]')) node.disabled=!value || !kernel.kernel;
  for(const node of document.querySelectorAll('[data-section-line]')) node.disabled=value;
  layoutSections?.(false);
  updateFigureActions();
}
function output(value,type = '') {
  const span = document.createElement('span'); span.className = type; span.textContent = value;
  (activeRun?.body || $('console')).append(span); $('console').scrollTop = $('console').scrollHeight;
}
var activeRun=null;
function startRun(source,section) {
  if(!$('console').querySelectorAll)return;
  for(const previous of $('console').querySelectorAll('details')) previous.open=false;
  const details=document.createElement('details'), summary=document.createElement('summary'), body=document.createElement('pre');
  details.className='execution'; details.open=true; details.append(summary,body); $('console').append(details);
  const entry={file:projectPath || t('review.draft'),start:Date.now(),section};
  summary.textContent=`${entry.file}${section?t('review.section',{title:section}):''} · ${new Date(entry.start).toLocaleTimeString()} · ${t('state.busy')}`;
  const echo=document.createElement('details'), label=document.createElement('summary'), executed=document.createElement('pre');
  echo.className='executed-code'; label.textContent=t('review.showCode'); executed.textContent=source;
  echo.append(label,executed); details.insertBefore(echo,body);
  activeRun={entry,details,summary,body,beforeFigures:new Set(figureIds),figureCount:figureIds.size,newFigures:0};
  console.info({event:'review-run-start',...entry});
}
function finishRun(failed) {
  if(!activeRun)return;
  const entry=cerrarEjecucion(activeRun.entry,{failed,figures:activeRun.figureCount,newFigures:activeRun.newFigures});
  activeRun.summary.textContent=t('review.execution',{file:entry.file,section:entry.section?t('review.section',{title:entry.section}):'',time:new Date(entry.start).toLocaleTimeString(),duration:(entry.duration/1000).toFixed(2),status:t(failed?'review.error':'state.ready'),figures:entry.figures,newFigures:entry.newFigures,newLabel:t(entry.newFigures===1?'review.newFigure':'review.newFigures')});
  activeRun.details.classList.toggle('error',failed);
  if(failed)activeRun.summary.textContent='⚠ '+activeRun.summary.textContent;
  console.info({event:'review-run-end',...entry}); activeRun=null;
}
function formatearResultado(value) {
  const match=value.match(/^([A-Za-z_]\w*)\s*=\s*([^\n]*)(?:\n([\s\S]*))?$/);
  if(!match) return value;
  const rows=[match[2],...(match[3] || '').split(/\r?\n/)].map(line=>line.trim()).filter(Boolean);
  if(rows.length<2) return value;
  return `${match[1]} =\n\n${rows.map(line=>'   '+line.split(/\s+/).join('   ')).join('\n')}`;
}
function failure(error,script=false) {
  console.error(error); output('⚠ '+error.message+'\n','error'); $('state').textContent=t('state.error');
  const line=script && activeRun ? lineaError(error.message,activeRun.entry.file) : null;
  if(line!==null && activeRun) {
    const button=document.createElement('button'); button.className='error-line';
    button.textContent=t('review.line',{n:line+1});
    const path=activeRun.entry.file;
    button.onclick=async()=>{if(busy)return;if(projectPath!==path){setBusy(true);try{await openProject(path);}catch(error){failure(error);return;}finally{setBusy(false);}}jumpLine(line);};
    activeRun.body.append(button);
  }
}
function syncTheme() {
  const theme = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  const doc = frame.contentDocument;
  if (doc) doc.documentElement.dataset.theme = theme;
}
// Mismo tema que la barra común de AULA-C (Folio, Laboratorio): clave aulac-theme.
const savedTheme = storage.get('aulac-theme') ?? storage.get('aulac-octave-theme');
if (savedTheme === 'dark' || savedTheme === 'light') themeControl.value = savedTheme;
function theme() {
  const value = themeControl.value;
  if (value === 'sistema') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = value;
  storage.set('aulac-theme',value); syncTheme();
  if(!busy && tabs.entries.size) {
    setBusy(true);
    captureFigures().catch(failure).finally(()=>setBusy(false));
  }
}
$('theme').addEventListener('change',theme);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',syncTheme);

async function showFigure(msg) {
  const data = msg.content.data || {}, mime = 'application/vnd.plotly.v1+json';
  if (!data[mime] && !data['image/svg+xml'] && !data['image/png']) return false;
  const id = msg.content.transient?.display_id || crypto.randomUUID();
  if ($('figures').firstElementChild?.tagName === 'P') $('figures').replaceChildren();
  let entry = renderers.get(id);
  if (data[mime]) {
    await preloadPlotly();
    // Esta versión del renderer ignora renderModel si ya contiene una gráfica.
    // Recrearlo permite que update_display_data sustituya la figura real.
    const container=entry?.container || tabs.obtener(id,data[mime]?.layout?.title?.text || t('figures.alt',{n:renderers.size+1}));
    entry={...entry,container,mime,data,metadata:msg.content.metadata || {}}; renderers.set(id,entry);
    await drawPlot(entry);
  } else {
    const image = document.createElement('img');
    image.alt = t('figures.alt',{n:renderers.size+1});
    image.src = data['image/svg+xml'] ? 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data['image/svg+xml']) : 'data:image/png;base64,'+data['image/png'];
    if (entry) entry.container.replaceChildren(image);
    else { const container=tabs.obtener(id,image.alt); container.append(image); renderers.set(id,{container}); }
  }
  return true;
}
// Plotly vive en el iframe del runtime y no recibe los cambios de tamaño de esta página;
// cada cambio de contenedor (panel ↔ vista ampliada) vuelve a dibujar con el tamaño nuevo.
async function drawPlot(entry) {
  entry.renderer?.dispose();
  const renderer=codeConsole.rendermime.createRenderer(entry.mime);
  entry.container.replaceChildren(renderer.node); entry.renderer=renderer;
  const plot=structuredClone(entry.data[entry.mime]);
  plot.layout={...plot.layout,autosize:true}; delete plot.layout.width; delete plot.layout.height;
  // En la vista ampliada el tamaño se fija con el del contenedor: el autosize de plotly mide
  // desde el iframe y cae en su alto por omisión.
  const full=entry.container.closest('#figure-full-content');
  if(full && full.clientWidth>0 && full.clientHeight>0) Object.assign(plot.layout,{autosize:false,width:full.clientWidth,height:full.clientHeight});
  plot.config={...plot.config,responsive:true,displayModeBar:false};
  await renderer.renderModel({data:{...entry.data,[entry.mime]:plot},metadata:entry.metadata,trusted:true,setData:()=>{}});
  syncPlotlyStyles();
}
// Plotly inserta sus reglas (p. ej. .main-svg{position:absolute}) con CSSOM en el documento
// del iframe; la figura vive en esta página, así que sin copiarlas sus capas SVG se apilan
// en vertical y etiquetas y títulos quedan debajo de los ejes.
function syncPlotlyStyles() {
  const sheets=[...(frame.contentDocument?.styleSheets || [])].filter(sheet=>/^plotly\.js-style/.test(sheet.ownerNode?.id || ''));
  const text=sheets.flatMap(sheet=>[...sheet.cssRules].map(rule=>rule.cssText)).join('\n');
  if(!text) return;
  let style=document.getElementById('aulac-plotly-styles');
  if(!style) { style=document.createElement('style'); style.id='aulac-plotly-styles'; document.head.append(style); }
  if(style.textContent!==text) style.textContent=text;
}
let plotlyPromise=null;
async function warmPlotly() {
  const mime='application/vnd.plotly.v1+json', renderer=codeConsole.rendermime.createRenderer(mime);
  const host=document.createElement('div');
  Object.assign(host.style,{position:'fixed',left:'-10000px',top:'0',width:'1px',height:'1px',overflow:'hidden'});
  host.setAttribute('aria-hidden','true'); host.append(renderer.node); document.body.append(host);
  try {
    await renderer.renderModel({data:{[mime]:{data:[],layout:{autosize:false,width:1,height:1},config:{staticPlot:true,displayModeBar:false}}},metadata:{},trusted:true,setData:()=>{}});
  } finally { renderer.dispose(); host.remove(); }
}
function preloadPlotly() {
  if(!plotlyPromise) plotlyPromise=warmPlotly().catch(error=>{plotlyPromise=null;console.warn('Plotly preload failed; it will load when a figure is drawn.',error);});
  return plotlyPromise;
}
function schedulePlotlyPreload() {
  if('requestIdleCallback' in window) requestIdleCallback(()=>preloadPlotly(),{timeout:10000});
  else setTimeout(()=>preloadPlotly(),3000);
}
async function redrawIn(container) {
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  for(const entry of renderers.values()) if((entry.container===container || container.contains(entry.container)) && entry.mime) await drawPlot(entry).catch(failure);
}
function clearFigures() {
  if($('figure-full').open){enlarged=null;$('figure-full').close();}
  for (const entry of renderers.values()) entry.renderer?.dispose();
  renderers.clear(); tabs.limpiar();
  const empty=document.createElement('p'); empty.textContent=t('figures.empty'); $('figures').append(empty);
}
async function captureFigures() {
  if (kernel.nativo) {
    const figuras = await kernel.figuras();
    clearFigures();
    for (const figura of figuras) {
      const nombre = figura.nombre || `Figura ${figura.id}`, panel = tabs.obtener(String(figura.id), nombre);
      tabs.entries.get(String(figura.id)).engineId = figura.id;
      const imagen = document.createElement('img'), url = URL.createObjectURL(new Blob([new Uint8Array(figura.png)], { type: 'image/png' }));
      imagen.alt = nombre; imagen.src = url; imagen.onload = imagen.onerror = () => URL.revokeObjectURL(url); panel.append(imagen);
    }
    figureIds = new Set(figuras.map(f => String(f.id)));
    if (activeRun) activeRun.figureCount = figuras.length;
    updateFigureActions(); return;
  }
  let source='';
  await kernel.ejecutar('aulac_figuras();',msg=>{if(msg.header.msg_type==='stream')source+=msg.content.text;},true,{silent:false});
  const figures=analizarFiguras(source), active=tabs.active;
  // Sólo un identificador confirmado por Octave puede recibir set/close.
  // Un display_id opaco del renderer nunca se interpreta como número por su orden.
  if(tabs.cards) {
    for(const [id,entry] of tabs.entries) {
      const figure=figures.find(f=>f.id===id);
      if(figure) {entry.name=figure.name;entry.heading.textContent=figure.name;entry.button.textContent=figure.name;}
      else if(entry.engineId) {entry.card.remove();entry.button.remove();tabs.entries.delete(id);}
      entry.engineId=figure?.id;
    }
    if(!tabs.entries.has(tabs.active))tabs.seleccionar(tabs.entries.keys().next().value);
    updateFigureActions();
  }
  figureIds=new Set(figures.map(figure=>figure.identity));
  if(typeof activeRun!=='undefined' && activeRun) {
    activeRun.figureCount=figures.length;
    activeRun.newFigures=figures.filter(figure=>!activeRun.beforeFigures.has(figure.identity)).length;
  }
  // Si se cerraron todas las figuras nativas, tampoco deben quedar pestañas antiguas.
  if(!figures.length) {clearFigures();return;}
  const captured=figures.filter(f=>f.axes.length);
  if(!captured.length) return;
  clearFigures();
  for(const figure of captured) {
    const container=tabs.obtener(figure.id,figure.name); container.className='figure-capture';
    if(tabs.cards) tabs.entries.get(figure.id).engineId=figure.id;
    const ordered=[...figure.axes].sort((a,b)=>(b.position[1]-a.position[1]) || (a.position[0]-b.position[0]));
    // Con gráficas, la cuadrícula sigue las posiciones de subplot y cada fila conserva un alto legible.
    const plots=ordered.some(ax=>ax.kind==='plot');
    const columns=plots ? new Set(ordered.map(ax=>Math.round(ax.position[0]*20))).size : ordered.length===6 ? 3 : ordered.length===2 ? 2 : 1;
    const board=plots ? document.createElement('div') : container;
    if(plots) {
      container.classList.add('figure-plots'); board.className='figure-board'; container.append(board);
      board.style.minHeight=`${Math.max(280,Math.ceil(ordered.length/columns)*200)}px`;
    }
    for(const [index,ax] of ordered.entries()) {
      const cell=document.createElement('section'), heading=document.createElement('p'); heading.textContent=ax.title;
      const [x,y,w,h]=ax.position;
      const rows=Math.ceil(ordered.length/columns);
      const layoutPosition=ordered.length>1 ? [(index%columns)/columns,1-(Math.floor(index/columns)+1)/rows,1/columns,1/rows] : [x,y,w,h];
      Object.assign(cell.style,{left:`${layoutPosition[0]*100}%`,top:`${(1-layoutPosition[1]-layoutPosition[3])*100}%`,width:`${layoutPosition[2]*100}%`,height:`${layoutPosition[3]*100}%`});
      cell.append(heading); board.append(cell);
      if(ax.kind==='plot') {
        heading.innerHTML=texPlano(ax.title).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/_(?:\{([^}]*)\}|([^\s{}]))/g,(_,a,b)=>`<sub>${a ?? b}</sub>`);
        const file=await contents().get(ax.path,{format:'text',content:true});
        heading.insertAdjacentHTML('afterend',dibujarEje(analizarEje(file.content),ax.title));
      } else if(ax.kind==='image') {
        const image=document.createElement('img'), url=URL.createObjectURL(await pngDesdeRaw(await leerBinario(contents(),ax.path)));
        image.src=url; image.alt=ax.title; image.onload=()=>URL.revokeObjectURL(url); cell.append(image);
      } else {
        cell.classList.add('surface-cell');
        const file=await contents().get(ax.path,{format:'text',content:true});
        const matrix=file.content.trim().split(/\r?\n/).map(line=>line.split(',').map(Number)), n=matrix.length/3;
        const colorFile=await contents().get(ax.path+'.map',{format:'text',content:true});
        const colors=colorFile.content.trim().split(/\r?\n/).map(line=>line.split(',').map(Number));
        const dark=document.documentElement.dataset.theme!=='light';
        const colorscale=colors.map((rgb,i)=>[i/Math.max(1,colors.length-1),`rgb(${rgb.map(c=>Math.round((dark ? 55+200*c : 255*c))).join(',')})`]);
        const renderer=codeConsole.rendermime.createRenderer('application/vnd.plotly.v1+json'); cell.append(renderer.node);
        renderers.set(`${figure.id}:${ax.path}`,{renderer,container:cell});
        const background=getComputedStyle(document.documentElement).getPropertyValue('--aulac-fondo').trim();
        const foreground=getComputedStyle(document.documentElement).color;
        await renderer.renderModel({data:{'application/vnd.plotly.v1+json':{data:[{type:'surface',x:matrix.slice(0,n),y:matrix.slice(n,2*n),z:matrix.slice(2*n),colorscale,showscale:false,contours:{z:{show:true,usecolormap:false,color:foreground,width:1}}, lighting:{ambient:0.8,diffuse:0.9}, lightposition:{x:100,y:200,z:100}}],layout:{autosize:false,width:cell.clientWidth,height:Math.min(cell.clientHeight-heading.offsetHeight,cell.clientWidth*1.1),paper_bgcolor:background,plot_bgcolor:background,scene:{bgcolor:background,aspectmode:'manual',aspectratio:{x:1,y:1,z:0.5},camera:{eye:{x:1.35,y:1.35,z:1.1},projection:{type:'orthographic'}},xaxis:{color:foreground,gridcolor:foreground,showbackground:false},yaxis:{color:foreground,gridcolor:foreground,showbackground:false},zaxis:{color:foreground,gridcolor:foreground,showbackground:false}},margin:{l:0,r:0,t:0,b:0}},config:{responsive:true,displayModeBar:false}}},metadata:{},trusted:true,setData:()=>{}});
        const fit=()=>{
          const width=renderer.node._fullLayout?.width || renderer.node.scrollWidth;
          if(!width || !cell.clientWidth) return;
          renderer.node.style.flex='none'; renderer.node.style.width=`${width}px`;
          renderer.node.style.transformOrigin='top left';
          renderer.node.style.transform=`scale(${Math.min(1,cell.clientWidth/width)})`;
        };
        fit(); new ResizeObserver(fit).observe(cell);
        if(ax.reduced) {const notice=document.createElement('small');notice.textContent=t('figures.reduced');cell.append(notice);}
      }
    }
  }
  if(tabs.entries.has(active)) tabs.seleccionar(active);
  if(tabs.cards) updateFigureActions();
}
async function offerDownloads() {
  for(const path of downloads.splice(0)) {
    const blob=await pngDesdeRaw(await leerBinario(contents(),path)), link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=path.replace(/^\.aulac\/out\//,'').replace(/\.raw$/,'').replace(/\.[^.\/]+$/,'')+'.png';
    link.textContent=t('files.download',{name:link.download}); $('downloads').append(link);
  }
}
let enlarged=null, enlargedId=null, zoomTrigger=null;
$('enlarge').onclick=()=>{
  const entry=tabs.entries.get(tabs.active); if(!entry)return;
  enlarged=entry.container; enlargedId=tabs.active;zoomTrigger=document.activeElement;
  $('figure-full-content').append(enlarged); $('figure-full').showModal(); $('close-figure').focus();
  redrawIn(enlarged).catch(failure);
};
$('close-figure').onclick=()=>$('figure-full').close();
$('figure-full').addEventListener('close',()=>{
  const container=enlarged;
  if(container){(tabs.entries.get(enlargedId)?.card || $('figures')).append(container);redrawIn(container).catch(failure);}
  enlarged=null;zoomTrigger?.focus();
});
function updateFigureActions() {
  const entry=tabs.entries.get(tabs.active);
  for(const id of ['rename-figure','enlarge','remove-figure']) $(id).hidden=!entry;
  $('enlarge').disabled=busy || !entry;
  for(const id of ['rename-figure','remove-figure']) $(id).disabled=busy || !entry?.engineId;
}
async function changeFigure(name) {
  const entry=tabs.entries.get(tabs.active);
  if(busy || !entry?.engineId)return;
  const command=comandoFigura(entry.engineId,name);
  console.info({event:'figure-command',id:entry.engineId,operation:name===undefined?'close':'rename'});
  await execute(command);
}
$('rename-figure').onclick=()=>{
  const entry=tabs.entries.get(tabs.active); if(busy || !entry?.engineId)return;
  $('figure-name').value=entry.name; $('figure-rename').showModal(); $('figure-name').select();
};
$('figure-rename-cancel').onclick=()=>$('figure-rename').close();
$('figure-rename-form').onsubmit=event=>{
  event.preventDefault();
  const name=$('figure-name').value.trim(); if(!name)return;
  $('figure-rename').close(); changeFigure(name).catch(failure);
};
$('remove-figure').onclick=()=>{
  const entry=tabs.entries.get(tabs.active);
  if(!busy && entry?.engineId && confirm(t('figures.confirmClose',{id:entry.engineId,name:entry.name}))) changeFigure().catch(failure);
};
function closeFigureMenu() {$('figure-menu').hidden=true;}
function figureMenu(card,x,y) {
  tabs.seleccionar(card.dataset.figure);
  const menu=$('figure-menu'); menu.hidden=false;
  for(const button of menu.querySelectorAll('button')) button.disabled=$(button.dataset.figureAction==='rename'?'rename-figure':button.dataset.figureAction==='close'?'remove-figure':'enlarge').disabled;
  const rect=menu.getBoundingClientRect();
  menu.style.left=`${Math.max(8,Math.min(x,innerWidth-rect.width-8))}px`;
  menu.style.top=`${Math.max(8,Math.min(y,innerHeight-rect.height-8))}px`;
  menu.querySelector('button:not(:disabled)')?.focus();
}
$('figure-menu').onclick=event=>{
  const action=event.target.closest('[data-figure-action]')?.dataset.figureAction; if(!action)return;
  closeFigureMenu(); $(action==='rename'?'rename-figure':action==='close'?'remove-figure':'enlarge').click();
};
$('figure-menu').onkeydown=event=>{
  const buttons=[...$('figure-menu').querySelectorAll('button:not(:disabled)')], index=buttons.indexOf(document.activeElement);
  if(event.key==='Escape'){closeFigureMenu();tabs.entries.get(tabs.active)?.card.focus();}
  if(['ArrowDown','ArrowUp'].includes(event.key) && buttons.length){event.preventDefault();buttons[(index+(event.key==='ArrowDown'?1:buttons.length-1))%buttons.length].focus();}
};
let figurePress=null,lastFigureTap=null,suppressFigureTapUntil=0;
function cancelFigurePress() {if(figurePress)clearTimeout(figurePress.timer);figurePress=null;}
$('figures').addEventListener('click',event=>{
  const card=event.target.closest('.figure-card'); if(card)tabs.seleccionar(card.dataset.figure);
});
$('figures').addEventListener('dblclick',event=>{
  const card=event.target.closest('.figure-card');if(card && Date.now()>suppressFigureTapUntil){tabs.seleccionar(card.dataset.figure);$('enlarge').click();}
});
$('figures').addEventListener('contextmenu',event=>{
  const card=event.target.closest('.figure-card');if(card){event.preventDefault();cancelFigurePress();figureMenu(card,event.clientX,event.clientY);}
});
$('figures').addEventListener('pointerdown',event=>{
  cancelFigurePress();
  const card=event.target.closest('.figure-card'); if(!card || event.pointerType==='mouse')return;
  const {clientX:x,clientY:y}=event;
  figurePress={x,y,card,timer:setTimeout(()=>{figurePress=null;lastFigureTap=null;suppressFigureTapUntil=Date.now()+700;figureMenu(card,x,y);},550)};
});
$('figures').addEventListener('pointermove',event=>{if(figurePress && Math.hypot(event.clientX-figurePress.x,event.clientY-figurePress.y)>10)cancelFigurePress();});
$('figures').addEventListener('pointercancel',cancelFigurePress);
$('figures').addEventListener('pointerup',event=>{
  const press=figurePress;cancelFigurePress();if(!press || Date.now()<suppressFigureTapUntil)return;
  if(lastFigureTap?.card===press.card && Date.now()-lastFigureTap.time<350){tabs.seleccionar(press.card.dataset.figure);$('enlarge').click();lastFigureTap=null;suppressFigureTapUntil=Date.now()+500;}
  else lastFigureTap={card:press.card,time:Date.now()};
});
$('figures').addEventListener('keydown',event=>{
  const card=event.target.closest('.figure-card');if(!card || event.target!==card)return;
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
    event.preventDefault();const ids=[...tabs.entries.keys()],index=ids.indexOf(card.dataset.figure);
    const next=event.key==='Home'?0:event.key==='End'?ids.length-1:(index+(event.key==='ArrowDown'?1:ids.length-1))%ids.length;
    tabs.seleccionar(ids[next]);tabs.entries.get(ids[next]).card.focus();return;
  }
  tabs.seleccionar(card.dataset.figure);
  if(['Enter',' '].includes(event.key)){event.preventDefault();$('enlarge').click();}
  if(event.key==='F2'){$('rename-figure').click();event.preventDefault();}
  if(event.key==='Delete'){$('remove-figure').click();event.preventDefault();}
  if(event.key==='ContextMenu' || event.shiftKey && event.key==='F10'){event.preventDefault();const r=card.getBoundingClientRect();figureMenu(card,r.left+16,r.top+16);}
});
document.addEventListener('pointerdown',event=>{if(!$('figure-menu').contains(event.target))closeFigureMenu();});
async function snapshot() {
  let source = '';
  if (!kernel.nativo) await kernel.ejecutar(snapshotCode,msg => { if (msg.header.msg_type === 'stream') source += msg.content.text; },true,{silent:false});
  const rows = kernel.nativo ? await kernel.variables() : analizarWhos(source);
  $('variables').replaceChildren(...rows.map(row => {
    const tr = document.createElement('tr');
    const displayValue=row.value || `[${row.size.join('×')} ${row.class}]`;
    for (const value of [row.name,row.size.join('×'),row.class,displayValue]) { const td=document.createElement('td'); td.textContent=value; tr.append(td); }
    if(row.class==='uint8' && (row.size.length===2 || row.size.length===3 && row.size[2]===3)) {
      tr.title=t('workspace.preview'); tr.ondblclick=()=>execute(`figure('Name','${row.name}'); imshow(${row.name});`);
    }
    return tr;
  }));
  $('empty').hidden = rows.length > 0;
}
async function refreshWorkspace() {
  try { await snapshot(); }
  catch (error) { failure(error); }
}
async function execute(source,section='') {
  if (busy || !source.trim()) return;
  const hadAnsBefore=[...$('variables').rows].some(row=>row.cells[0]?.textContent==='ans');
  setBusy(true); const current = generation, figures = []; let failed = false;
  streamTail=''; startRun(source,section);
  history.push(source); historyIndex = history.length; draft = '';
  const item=document.createElement('li'), button=document.createElement('button');
  button.textContent=source; button.onclick=()=>{ $('command').value=source; $('command').focus(); }; item.append(button); $('history').append(item);
  try {
    await kernel.ejecutar(source,msg => {
      switch (msg.header.msg_type) {
        case 'input_request': kernel.entrada?.request(msg); break;
        case 'stream':
          {const lines=(streamTail+msg.content.text).split(/\r?\n/); streamTail=lines.pop();
          for(const line of lines) if(line.startsWith('__AULAC_DOWNLOAD__')) downloads.push(line.slice(18));}
          output(kernel.entrada?.stream(msg.content.text) ?? msg.content.text,msg.content.name === 'stderr' ? 'error' : ''); break;
        case 'error': console.error(msg.content); break;
        case 'clear_output': clearFigures(); break;
        case 'display_data': case 'update_display_data': case 'execute_result':
          figures.push(showFigure(msg).catch(failure));
          if (msg.content.data?.['text/plain'] && !msg.content.data?.['application/vnd.plotly.v1+json']) output(formatearResultado(msg.content.data['text/plain']).trimEnd());
          break;
      }
    });
  } catch (error) { failed = true; if (current === generation) failure(error,true); }
  finally {
    if (current === generation) {
      kernel.entrada?.finish();
      if (kernel.perdida) { output('La interrupción cerró Octave; se perdió el espacio de variables.\n', 'error'); kernel.perdida = false; }
      try { await Promise.all(figures); } catch(error) { failed = true; failure(error); }
      const lastStatement=source.split(/\r?\n/).map(line=>line.replace(/%.*$/,'').trim()).filter(Boolean).at(-1) || '';
      const internalAns=!/\bans\b/.test(source) && !hadAnsBefore && (lastStatement.endsWith(';') || /(?:^|[;\n])\s*[A-Za-z_]\w*\s*=(?!=)/m.test(source));
      try { await snapshot(); } catch(error) { failed = true; failure(error); }
      if(kernel.preparar || kernel.nativo) {
        try { await captureFigures(); await offerDownloads(); } catch(error) { failed=true; failure(error); }
      }
      try {
        if(internalAns && [...$('variables').rows].some(row=>row.cells[0]?.textContent==='ans')) {
          await kernel.ejecutar('clear ans;',()=>{},true);
          for(const row of [...$('variables').rows]) if(row.cells[0]?.textContent==='ans') row.remove();
        }
      } catch(error) { failed = true; failure(error); }
      finally { finishRun(failed); setBusy(false,failed ? 'state.error' : 'state.ready'); }
    }
  }
}
async function stop() {
  if (!kernel.kernel) return;
  if (kernel.nativo) {
    $('stop').disabled = true;
    try { await kernel.interrumpir(); } catch (error) { failure(error); }
    return;
  }
  kernel.entrada?.finish();
  ++generation; finishRun(true); setBusy(true,'state.loading'); $('stop').disabled=true;
  try { await kernel.reiniciar(); $('variables').replaceChildren(); $('empty').hidden=false; clearFigures(); figureIds.clear(); output(t('state.restart')+'\n'); setBusy(false,'state.restart'); }
  catch(error) { failure(error); }
  finally { $('stop').disabled=!busy; }
}
function download() {
  if(pantalla?.alGuardar) { pantalla.alGuardar(); return; }
  const blob = new Blob([code()],{type:'text/plain;charset=utf-8'}), a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=$('filename').textContent; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
const actions = {
  folder:()=>{if(!busy){$('folder').value='';$('folder').click();}},
  upload:()=>{if(!busy){$('uploads').value='';$('uploads').click();}},
  'example-pdi':()=>{
    if(busy) { pendingExample='./ejemplos/pdi/'; $('state').textContent=t('notice.examplePdiWait'); return; }
    loadExampleProject('./ejemplos/pdi/');
  },
  new:()=>{ if (code() && !confirm(t('notice.replace'))) return; original=null; projectPath=null; storage.set('aulac-octave-path',''); $('filename').textContent=t('example.name'); setCode(''); },
  open:()=>{ $('file').value=''; $('file').click(); }, save:download,
  run:()=>execute(code()), 'run-section':()=>runSection(),
  section:()=>{
    if(estadoArchivo(original,code(),editing).readOnly)return;
    const source=code(), line=cursorLine(), lines=source.split('\n');
    lines.splice(line,0,'%% '); setCode(lines.join('\n'));
    editor?.setCursorPosition({line,column:3}); editor?.focus();
  },
  palette:openPalette, stop, theme, clear:()=>{ if(!busy)$('console').replaceChildren(); },
  undo:()=>{if(!estadoArchivo(original,code(),editing).readOnly)editor?.undo();}, redo:()=>{if(!estadoArchivo(original,code(),editing).readOnly)editor?.redo();}, about:()=>alert(t('notice.about'))
};
function cursorLine() {
  return editor ? editor.getCursorPosition().line : $('fallback').value.slice(0,$('fallback').selectionStart).split('\n').length-1;
}
function openPalette() {
  if ($('palette').open) return;
  $('palette-search').value=''; filterPalette(); $('palette').showModal(); $('palette-search').focus();
}
function filterPalette() {
  const query=$('palette-search').value.toLocaleLowerCase(), seen=new Set();
  $('palette-list').replaceChildren();
  for (const original of document.querySelectorAll('.menus [data-action]')) {
    const action=original.dataset.action;
    if(action==='palette' || seen.has(action)) continue;
    seen.add(action);
    if(!original.textContent.toLocaleLowerCase().includes(query)) continue;
    const button=document.createElement('button'); button.textContent=original.textContent; button.disabled=original.disabled;
    button.onclick=()=>{ $('palette').close(); Promise.resolve(actions[action]()).catch(failure); };
    $('palette-list').append(button);
  }
}
$('palette-search').oninput=filterPalette;
$('palette-search').onkeydown=event=>{
  if(event.key==='Enter') {event.preventDefault(); document.querySelector('#palette-list button:not(:disabled)')?.click();}
};
for(const menu of document.querySelectorAll('.menus details')) menu.addEventListener('toggle',()=>{
  if(menu.open) for(const other of document.querySelectorAll('.menus details')) if(other!==menu && !other.contains(menu) && !menu.contains(other)) other.open=false;
});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]'); if (!button) return;
  for(const menu of document.querySelectorAll('.menus details')) menu.open=false;
  const action=actions[button.dataset.action];
  if(!action) { console.warn({event:'unknown-action',action:button.dataset.action}); $('state').textContent=t('notice.reload'); return; }
  Promise.resolve(action()).catch(failure);
});
$('file').onchange=async()=>{
  const file=$('file').files[0]; if (!file) return;
  if (!/\.m$/i.test(file.name)) return failure(Error(t('error.file')));
  if (code() && !confirm(t('notice.replace'))) return;
  await importFiles([file]);
};
// Proyecto incluido en el sitio: se descarga del mismo origen (y del caché sin conexión)
// y entra por la misma ruta que una carpeta abierta, con su estructura de subcarpetas.
async function loadExampleProject(base) {
  $('state').textContent=t('notice.examplePdiLoading');
  try {
    const manifest=await (await fetch(`${base}manifiesto.json`,{cache:'no-cache'})).json();
    const files=[];
    for(const path of manifest.archivos) {
      const response=await fetch(base+path.split('/').map(encodeURIComponent).join('/'));
      if(!response.ok) throw Error(`${path}: ${response.status}`);
      const file=new File([await response.blob()],path.split('/').pop());
      Object.defineProperty(file,'webkitRelativePath',{value:path});
      files.push(file);
    }
    await importFiles(files);
  } catch(error) {
    console.error(error);
    $('state').textContent=t('notice.examplePdi',{detalle:error.message});
  }
}
async function importFiles(files, stripRoot=false) {
  if(busy || !files.length) return;
  setBusy(true);
  try {
    for(const file of files) {
      let path=file.webkitRelativePath || file.name;
      if(stripRoot && path.includes('/')) path=path.slice(path.indexOf('/')+1);
      path=rutaProyecto(path);
      const bytes=new Uint8Array(await file.arrayBuffer());
      // Decodificar primero evita dejar un original sin su compañero RAW si falla.
      const raw=/\.(jpe?g|png|bmp|gif|webp)$/i.test(path)?await decodificarImagen(file):null;
      await guardarArchivo(contents(),path,bytes);
      if(raw) await guardarArchivo(contents(),`.aulac/img/${path}.raw`,raw);
      project.set(path,{path});
      console.info({event:'project-file',path,bytes:bytes.length,rawBytes:raw?.length || 0});
    }
    await listProject();
    const first=[...files].find(f=>/\.m$/i.test(f.name));
    if(first) {
      let path=first.webkitRelativePath || first.name;
      if(stripRoot && path.includes('/')) path=path.slice(path.indexOf('/')+1);
      await openProject(path);
    }
    setBusy(false);
  } catch(error) {setBusy(false);failure(error);}
}
async function openProject(path) {
  const file=await contents().get(path,{format:'text',content:true});
  // CodeMirror normaliza CRLF a LF; si el modelo compartido conserva CRLF, las longitudes dejan de
  // coincidir y el siguiente reemplazo falla (RangeError) sin actualizar el editor.
  const text=String(file.content).replace(/\r\n?/g,'\n');
  original=text; projectPath=path; storage.set('aulac-octave-path',path); $('filename').textContent=path; setCode(text);
  const folder=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
  if (!kernel.nativo) await kernel.ejecutar(`cd('/drive/${folder.replaceAll("'","''")}');`,()=>{},true);
}
// Al recargar, el archivo abierto sigue siendo del proyecto si su texto no cambió.
async function restoreProject() {
  const path=storage.get('aulac-octave-path');
  if(!path || !project.has(path)) return;
  const file=await contents().get(path,{format:'text',content:true});
  const text=String(file.content).replace(/\r\n?/g,'\n');
  if(text===$('fallback').value) {original=text; projectPath=path; updateReview();}
}
async function listProject() {
  project.clear();
  async function visit(path='') {
    const dir=await contents().get(path,{content:true});
    for(const item of dir.content) {
      if(item.name==='.aulac') continue;
      if(item.type==='directory') await visit(item.path); else project.set(item.path,item);
    }
  }
  await visit();
  if(!projectPath) document.querySelector('.project').open=true;
  const groups=new Map(); $('project-files').replaceChildren();
  for(const path of [...project.keys()].sort()) {
    const folder=path.includes('/')?path.slice(0,path.lastIndexOf('/'))+'/':'';
    let list=$('project-files');
    if(folder) {
      if(!groups.has(folder)) {
        const group=document.createElement('li'), label=document.createElement('strong'), children=document.createElement('ul');
        group.className='project-group'; label.textContent=folder; group.append(label,children); list.append(group); groups.set(folder,children);
      }
      list=groups.get(folder);
    }
    const item=document.createElement('li'), button=document.createElement('button');
    button.textContent=path.split('/').at(-1); button.title=path; button.disabled=!/\.m$/i.test(path);
    item.className=button.disabled?'project-data':'project-script';
    button.onclick=async()=>{if(busy)return;setBusy(true);try{await openProject(path);projectDrawer(false);setBusy(false);}catch(error){setBusy(false);failure(error);}};
    item.append(button);list.append(item);
  }
}
$('uploads').onchange=()=>importFiles([...$('uploads').files]);
$('folder').onchange=()=>importFiles([...$('folder').files],true);
function dragFiles(event) {if(event.dataTransfer?.types.includes('Files'))event.preventDefault();}
function dropFiles(event) {if(event.dataTransfer?.files.length){event.preventDefault();importFiles([...event.dataTransfer.files]);}}
document.addEventListener('dragover',dragFiles);
document.addEventListener('drop',dropFiles);
$('command-form').onsubmit=event=>{ event.preventDefault(); if(busy)return; const source=$('command').value; $('command').value=''; execute(source); };
$('command').onkeydown=event=>{
  if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault(); if(historyIndex===history.length)draft=$('command').value;
  historyIndex=Math.max(0,Math.min(history.length,historyIndex+(event.key==='ArrowUp'?-1:1)));
  $('command').value=historyIndex===history.length?draft:history[historyIndex];
};
function sectionTitle() {
  return indiceScript(code()).filter(item=>item.kind==='section' && item.line<=cursorLine()).at(-1)?.title || t('review.startSection');
}
function runSection() {execute(seccionActual(code(),cursorLine(),true),sectionTitle());}
function shortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); event.stopImmediatePropagation(); if(!$('palette').open) execute(event.shiftKey ? seccionActual(code(),cursorLine(),true) : code(),event.shiftKey ? sectionTitle() : ''); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {event.preventDefault(); event.stopImmediatePropagation(); openPalette();}
  if(event.key==='Escape') {
    if($('ui-dialog').open)return;
    if($('palette').open) {$('palette').close(); return;}
    for(const menu of document.querySelectorAll('.menus details')) menu.open=false;
    if(busy && kernel.kernel && !$('stop').disabled) stop();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); download(); }
}
if(pantalla) {
  Object.assign(pantalla,{
    async poner(contenido,nombre) {original=null; projectPath=null; $('filename').textContent=nombre; setCode(contenido.replace(/\r\n?/g,'\n'));},
    async contenido() {return code();}, huella:code, guardado() {},
    posicion() {const linea=cursorLine(); return {etiqueta:indiceScript(code()).filter(item=>item.line<=linea).at(-1)?.title || '',valor:linea};},
    irA(linea) {jumpLine(Number(linea)||0);},
    soltar() {kernel.soltar?.();}
  });
  window.aulacPantalla=pantalla;
}
document.addEventListener('keydown',shortcut,true);

// Archivos e índice comparten el panel lateral, sin sustituir sus nodos ni eventos.
const leftColumn=document.createElement('div'), splitter=document.createElement('div');
leftColumn.className='left-column'; splitter.id='editor-splitter'; splitter.tabIndex=0;
splitter.setAttribute('role','separator'); splitter.setAttribute('aria-orientation','horizontal');
splitter.setAttribute('aria-label',t('review.resize')); splitter.setAttribute('aria-controls','editor-host console');
document.querySelector('main').append(leftColumn);
leftColumn.append(document.querySelector('.script'),splitter,document.querySelector('.console'));
let consoleHeight=document.body.clientWidth>=1280?232:272;
function resizeConsole(height) {
  consoleHeight=Math.round(Math.max(120,Math.min(leftColumn.clientHeight*.5,height)));
  leftColumn.style.setProperty('--aulac-console-height',`${consoleHeight}px`);
  splitter.setAttribute('aria-valuemin','120'); splitter.setAttribute('aria-valuemax',String(Math.round(leftColumn.clientHeight*.5)));
  splitter.setAttribute('aria-valuenow',String(consoleHeight));
  editor?.refresh?.();
}
splitter.onpointerdown=event=>{
  if(event.button!==0)return;
  event.preventDefault(); splitter.focus(); splitter.setPointerCapture(event.pointerId);
};
splitter.onpointermove=event=>{
  if(splitter.hasPointerCapture(event.pointerId))resizeConsole(leftColumn.getBoundingClientRect().bottom-event.clientY-4);
};
splitter.onpointerup=event=>{if(splitter.hasPointerCapture(event.pointerId))splitter.releasePointerCapture(event.pointerId);};
splitter.onkeydown=event=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
  event.preventDefault();
  resizeConsole(event.key==='Home'?120:event.key==='End'?leftColumn.clientHeight*.5:consoleHeight+(event.key==='ArrowUp'?20:-20));
};
new ResizeObserver(()=>resizeConsole(consoleHeight)).observe(leftColumn);
let panelView='workspace';
$('figure-actions').className='figure-actions';
document.querySelector('.panel-tabs').append($('figure-actions'));
document.querySelector('.panel-tabs').setAttribute('role','tablist');
// La navegación de herramientas sigue disponible cuando el shell se colapsa.
document.querySelector('.herramienta>[data-action="run-section"]').id='section-tool';
$('more').firstElementChild.id='more-tool';
for(const [id,path] of Object.entries({'project-toggle':'M2 4h5l2 2h5v8H2Z','project-context':'M2 4h5l2 2h5v8H2Z','run':'m5 3 8 5-8 5Z','stop':'M4 4h8v8H4Z','section-tool':'M2 3h12M2 13h12M6 6l4 2-4 2Z','more-tool':'M3 8h1m4 0h1m4 0h1','rename-figure':'m3 13 .7-3L11 2.7l2.3 2.3L6 12.3Z','enlarge':'M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9','remove-figure':'M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9'})) {
  // El analizador HTML asigna el espacio de nombres SVG; así no hace falta escribir su URI.
  $(id).insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${path}"/></svg>`);
}
function projectDrawer(open) {
  document.body.classList.toggle('rail-open',open);
  $('project-veil').hidden=!open;
  for(const id of ['project-toggle','project-context']) $(id).setAttribute('aria-expanded',String(open));
  if(open)$('rail-files').focus();
}
for(const id of ['project-toggle','project-context']) $(id).onclick=()=>{
  if(document.body.dataset.modo==='amplio'){$('rail-files').focus();return;}
  projectDrawer(!document.body.classList.contains('rail-open'));
};
$('project-veil').onclick=()=>{projectDrawer(false);$('project-toggle').focus();};
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && document.body.classList.contains('rail-open')){event.stopImmediatePropagation();projectDrawer(false);$('project-toggle').focus();}
},true);
for(const [id,panel] of [['rail-files','project-files-panel'],['rail-outline','project-outline-panel']]) {
  $(id).onclick=()=>{
    for(const other of ['rail-files','rail-outline']) {$(other).setAttribute('aria-selected',String(other===id));$(other).tabIndex=other===id?0:-1;}
    $('project-files-panel').hidden=panel!=='project-files-panel';$('project-outline-panel').hidden=panel!=='project-outline-panel';
  };
  $(id).onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();const next=$(id==='rail-files'?'rail-outline':'rail-files');next.click();next.focus();}};
}
for(const button of document.querySelectorAll('.panel-tabs [data-view]')) {
  const panel=document.querySelector(`.${button.dataset.view}.panel`);
  button.setAttribute('role','tab'); button.id=`tab-${button.dataset.view}`;
  panel.id=`panel-${button.dataset.view}`; panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby',button.id); button.setAttribute('aria-controls',panel.id);
}
function showPanels(view) {
  const narrow=document.body.dataset.modo==='angosto';
  if(view==='script')view=panelView;
  view ||= panelView;
  if(!narrow && view==='console')view='workspace';
  panelView=view;
  for (const button of document.querySelectorAll('.panel-tabs [data-view]')) {
    button.setAttribute('aria-selected',String(button.dataset.view === view));
    button.tabIndex=button.dataset.view===view?0:-1;
  }
  document.querySelector('.script').hidden=false;
  document.querySelector('.console').hidden=narrow && view!=='console';
  document.querySelector('.workspace').hidden=view!=='workspace';
  document.querySelector('.figures').hidden=view!=='figures';
  $('figure-actions').hidden=view!=='figures';
  editor?.refresh?.();
  if(view==='figures')requestAnimationFrame(()=>redrawIn($('figures')).catch(failure));
}
document.querySelector('.panel-tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-view]'); if(button) showPanels(button.dataset.view);
});
document.querySelector('.panel-tabs').addEventListener('keydown',event=>{
  if(!event.target.matches('[data-view]'))return;
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const buttons=[...document.querySelectorAll('.panel-tabs [data-view]')].filter(button=>button.getClientRects().length);
  const index=buttons.indexOf(document.activeElement);
  const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:buttons.length-1))%buttons.length;
  event.preventDefault(); buttons[next]?.focus(); showPanels(buttons[next]?.dataset.view);
});
new ResizeObserver(()=>{
  const mode=modoEstudio(document.body.clientWidth);
  if(document.body.dataset.modo!==mode){document.body.dataset.modo=mode;console.info({event:'study-layout',width:document.body.clientWidth,mode});projectDrawer(false);consoleHeight=mode==='amplio'?232:272;resizeConsole(consoleHeight);showPanels();}
}).observe(document.body);
showPanels();
updateReview();

async function offline() {
  if (window.aulacAppSinServiceWorker) return;
  if (!('serviceWorker' in navigator)) return;
  const sizes=await (await fetch('../recursos.json')).json();
  window.progresoOctave ??= crearProgresoCarga({total:sizes.startupBytes||sizes.bytes,raiz:$('state').parentElement,visible:false});
  if (!storage.get('aulac-octave-notice')) { $('first').hidden=false; $('first-text').textContent=t('notice.first',{mb:Math.ceil(sizes.bytes/1000000)}); }
  $('dismiss').onclick=()=>{storage.set('aulac-octave-notice','1'); $('first').hidden=true;};
  navigator.serviceWorker.addEventListener('message',event=>{
    if(event.data?.type==='aulac-offline') $('offline').textContent=t(event.data.ok?'state.offline':'state.cacheError');
    if(event.data?.type==='aulac-cache-progress') { $('offline').textContent=`${t('state.cache')} ${event.data.completed}/${event.data.total}`; if(event.data.bytes)window.progresoOctave?.agregar(event.data.bytes); }
  });
  const controlado=!!navigator.serviceWorker.controller;
  const registration=await navigator.serviceWorker.register('../sw.js',{scope:'../'});
  await navigator.serviceWorker.ready;
  if(!controlado&&!navigator.serviceWorker.controller){
    const cambio=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    await Promise.race([cambio,new Promise((_,reject)=>setTimeout(()=>reject(Error(t('state.cacheError'))),10000))]);
  }
  return registration;
}
let cacheRegistration, kernelStarted=false, cacheScheduled=false;
if (!kernel.nativo) {
if (anfitrion) output('Octave no está disponible en el equipo. Se usa el motor web.\n');
cacheRegistration=await offline();
if(!window.aulacAppSinServiceWorker && navigator.serviceWorker?.controller)await new Promise(resolve=>{const ready=event=>{if(event.data?.type!=='aulac-load-client-ready')return;navigator.serviceWorker.removeEventListener('message',ready);resolve();};navigator.serviceWorker.addEventListener('message',ready);navigator.serviceWorker.controller.postMessage({type:'aulac-load-client'});});
frame.src=frame.dataset.src;
}
navigator.serviceWorker?.addEventListener('message',event=>{
  if(event.data?.type!=='aulac-load-progress')return;
  const fuente=event.source?.scriptURL||'worker',valores=window.__octaveProgressFuentes??=new Map(),anterior=valores.get(fuente)||0;valores.set(fuente,event.data.bytes);
  window.progresoOctave?.agregar(Math.max(0,event.data.bytes-anterior));
  if(event.data.local){window.progresoOctave?.local();$('state').textContent=t('state.loadLocal');}
  else {const estado=window.progresoOctave?.estado(),porcentaje=estado?.porcentaje===null?'':` ${Math.floor(estado.porcentaje)} %`,restante=estado?.restante===null?'':estado.restante<60?` · aprox. ${Math.ceil(estado.restante)} s`:` · aprox. ${Math.ceil(estado.restante/60)} min`;$('state').textContent=`${t('state.loadProgress')}${porcentaje}${restante}`;}
});
function cacheForOfflineUse() {
  if(!cacheRegistration?.active) return;
  $('offline').textContent=t('state.cache');
  cacheRegistration.active.postMessage({type:'aulac-cache'});
}
function scheduleOfflineCache() {
  if(cacheScheduled)return;
  cacheScheduled=true;
  if('requestIdleCallback' in window) requestIdleCallback(cacheForOfflineUse,{timeout:10000});
  else setTimeout(cacheForOfflineUse,3000);
}

try {
  window.progresoOctave?.fase(t('state.loadKernel'));$('state').textContent=t('state.loadKernel');
  codeConsole=await kernel.iniciar();
  if (kernel.nativo) {
    await listProject();
    await refreshWorkspace();
    window.progresoOctave?.listo(); setBusy(false);
    output('Octave del equipo. Carpeta de trabajo: proyecto abierto.\n');
  } else {
  await instalarPDI(contents()); await kernel.preparar();
  await kernel.ejecutar('clear ans;',()=>{},true);
  window.progresoOctave?.listo();
  await listProject();
  await restoreProject();
  const doc=frame.contentDocument;
  const tokens=doc.createElement('link'); tokens.rel='stylesheet'; tokens.href=new URL('./tokens.css',location.href).href; doc.head.append(tokens);
  const style=doc.createElement('link'); style.rel='stylesheet'; style.href=new URL('./editor.css',location.href).href; doc.head.append(style);
  const host=doc.createElement('div'); host.id='aulac-editor'; doc.body.append(host);
  model=codeConsole.modelFactory.createCodeCell(); model.mimeType='text/x-octave';
  model.sharedModel.setSource($('fallback').value);
  editor=codeConsole.contentFactory.editorFactory({host,model,config:{lineNumbers:true,lineWrap:false,readOnly:estadoArchivo(original,code(),editing).readOnly}});
  // La fábrica local expone el modelo compartido, pero no setValue en todas sus versiones.
  editor.setValue ||= value=>model.sharedModel.setSource(value);
  model.sharedModel.changed.connect(saveDraft); updateReview();
  doc.addEventListener('keydown',shortcut,true);
  doc.addEventListener('dragover',dragFiles);
  doc.addEventListener('drop',dropFiles);
  frame.style.visibility='visible'; $('fallback').hidden=true; syncTheme();
  await refreshWorkspace();
  await kernel.ejecutar('clear ans;',()=>{},true);
  for(const row of [...$('variables').rows]) if(row.cells[0]?.textContent==='ans') row.remove();
  mountSections(host);
  setBusy(false); editor.refresh?.();
  // No disputar ancho de banda con el arranque de JupyterLite y el kernel.
  kernelStarted=true; schedulePlotlyPreload(); scheduleOfflineCache();
  }
} catch(error) { failure(error); }
