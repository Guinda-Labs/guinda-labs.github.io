import {leerTextos, traducir} from './textos.mjs';
import {analizarWhos, snapshotCode, seccionActual, indiceScript, estadoArchivo, lineaError, cerrarEjecucion} from './variables.mjs';
import {NucleoWeb} from './nucleo.mjs';
import {decodificarImagen,rutaProyecto,guardarArchivo,leerBinario,pngDesdeRaw,instalarPDI,iniciarPDI} from './archivos.mjs';
import {analizarFiguras,PestanasFiguras,analizarEje,dibujarEje} from './figuras.mjs';
import {EntradaEstudio} from './entrada.mjs';

const $ = id => document.getElementById(id);
const response = await fetch('./contenido/textos/es.toml');
if (!response.ok) throw Error(String(response.status));
const textos = leerTextos(await response.text()), t = (key,data) => traducir(textos,key,data);
for (const node of document.querySelectorAll('[data-text]')) node.textContent = t(node.dataset.text);
for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label',t(node.dataset.label));
for (const node of document.querySelectorAll('[data-title]')) node.title = t(node.dataset.title);
document.title = t('app.title');

const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key,value) { try { localStorage.setItem(key,value); } catch (error) { console.warn(error); } }
};
let editor, model, codeConsole, busy = true, generation = 0, historyIndex = 0, draft = '';
let original = null, projectPath = null, editing = storage.get('aulac-octave-editing') === '1';
const history = [], renderers = new Map();
const frame = $('runtime');
const kernel = new NucleoWeb({frame,t});
const tabs = new PestanasFiguras($('figure-tabs'),$('figures'),document), project = new Map();
kernel.entrada=new EntradaEstudio({document,t,output,showConsole:()=>showPanels('console'),cancel:()=>stop()});
let downloads = [], streamTail = '', figureIds = new Set();
function contents() {return kernel.app.serviceManager.contents;}
kernel.preparar=()=>{
  const filename=$('filename').textContent;
  const folder=filename.includes('/')?rutaProyecto(filename).split('/').slice(0,-1).join('/'):'';
  const path=`/drive/${folder}`.replaceAll("'","''");
  return kernel.ejecutar(`${iniciarPDI} if exist('${path}','dir'), cd('${path}'); endif`,()=>{},true);
};
const code = () => model ? model.sharedModel.getSource() : $('fallback').value;
function setCode(value) { if (code() === value) { saveDraft(); return; } if (editor) editor.setValue(value); else if (model) model.sharedModel.setSource(value); else $('fallback').value = value; saveDraft(); }
function saveDraft() { updateReview(); storage.set('aulac-octave-code',code()); storage.set('aulac-octave-name',$('filename').textContent); }
$('fallback').value = storage.get('aulac-octave-code') ?? t('example.code');
$('filename').textContent = storage.get('aulac-octave-name') || t('example.name');
$('fallback').oninput = saveDraft;
function updateReview() {
  const state=estadoArchivo(original,code(),editing);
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
  console.error(error); output(error.message+'\n','error'); $('state').textContent=t('state.error');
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
const savedTheme = storage.get('aulac-octave-theme');
if (savedTheme === 'dark' || savedTheme === 'light') document.documentElement.dataset.theme = savedTheme;
function theme() {
  const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  document.documentElement.dataset.theme = dark ? 'light' : 'dark';
  storage.set('aulac-octave-theme',document.documentElement.dataset.theme); syncTheme();
  if(!busy && tabs.entries.size) {
    setBusy(true);
    captureFigures().catch(failure).finally(()=>setBusy(false));
  }
}
$('theme').onclick = theme;
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',syncTheme);

async function showFigure(msg) {
  const data = msg.content.data || {}, mime = 'application/vnd.plotly.v1+json';
  if (!data[mime] && !data['image/svg+xml'] && !data['image/png']) return false;
  const id = msg.content.transient?.display_id || crypto.randomUUID();
  if ($('figures').firstElementChild?.tagName === 'P') $('figures').replaceChildren();
  let entry = renderers.get(id);
  if (data[mime]) {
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
async function redrawIn(container) {
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  for(const entry of renderers.values()) if(entry.container===container && entry.mime) await drawPlot(entry).catch(failure);
}
function clearFigures() {
  for (const entry of renderers.values()) entry.renderer?.dispose();
  renderers.clear(); tabs.limpiar();
}
async function captureFigures() {
  let source='';
  await kernel.ejecutar('aulac_figuras();',msg=>{if(msg.header.msg_type==='stream')source+=msg.content.text;},true,{silent:false});
  const figures=analizarFiguras(source), active=tabs.active;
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
    const ordered=[...figure.axes].sort((a,b)=>(b.position[1]-a.position[1]) || (a.position[0]-b.position[0]));
    // Con gráficas, la cuadrícula sigue las posiciones de subplot y cada fila conserva un alto legible.
    const plots=ordered.some(ax=>ax.kind==='plot');
    const columns=plots ? new Set(ordered.map(ax=>Math.round(ax.position[0]*20))).size : ordered.length===6 ? 3 : ordered.length===2 ? 2 : 1;
    const board=plots ? document.createElement('div') : container;
    if(plots) {
      container.classList.add('figure-plots'); board.className='figure-board'; container.append(board);
      board.style.minHeight=`${Math.ceil(ordered.length/columns)*200}px`;
    }
    for(const [index,ax] of ordered.entries()) {
      const cell=document.createElement('section'), heading=document.createElement('p'); heading.textContent=ax.title;
      const [x,y,w,h]=ax.position;
      const rows=Math.ceil(ordered.length/columns);
      const layoutPosition=ordered.length>1 ? [(index%columns)/columns,1-(Math.floor(index/columns)+1)/rows,1/columns,1/rows] : [x,y,w,h];
      Object.assign(cell.style,{left:`${layoutPosition[0]*100}%`,top:`${(1-layoutPosition[1]-layoutPosition[3])*100}%`,width:`${layoutPosition[2]*100}%`,height:`${layoutPosition[3]*100}%`});
      cell.append(heading); board.append(cell);
      if(ax.kind==='plot') {
        heading.innerHTML=ax.title.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/_(?:\{([^}]*)\}|([^\s{}]))/g,(_,a,b)=>`<sub>${a ?? b}</sub>`);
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
}
async function offerDownloads() {
  for(const path of downloads.splice(0)) {
    const blob=await pngDesdeRaw(await leerBinario(contents(),path)), link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=path.replace(/^\.aulac\/out\//,'').replace(/\.raw$/,'').replace(/\.[^.\/]+$/,'')+'.png';
    link.textContent=t('files.download',{name:link.download}); $('downloads').append(link);
  }
}
let enlarged=null, zoomTrigger=null;
$('enlarge').onclick=()=>{
  const entry=tabs.entries.get(tabs.active); if(!entry)return;
  enlarged=entry.container; zoomTrigger=document.activeElement;
  $('figure-full-content').append(enlarged); $('figure-full').showModal(); $('close-figure').focus();
  redrawIn(enlarged);
};
$('close-figure').onclick=()=>$('figure-full').close();
$('figure-full').addEventListener('close',()=>{
  const container=enlarged;
  if(container){$('figures').append(container);redrawIn(container);}
  enlarged=null;zoomTrigger?.focus();
});
$('figures').addEventListener('click',event=>{if(event.target.closest('img'))$('enlarge').click();});
async function snapshot() {
  let source = '';
  await kernel.ejecutar(snapshotCode,msg => { if (msg.header.msg_type === 'stream') source += msg.content.text; },true,{silent:false});
  const rows = analizarWhos(source);
  $('variables').replaceChildren(...rows.map(row => {
    const tr = document.createElement('tr');
    const displayValue=row.value || (row.size.reduce((a,b)=>a*b,1)===1 && ['double','single','logical','int8','uint8','int16','uint16','int32','uint32','int64','uint64'].includes(row.class) ? '1' : `[${row.size.join('×')} ${row.class}]`);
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
      try { await Promise.all(figures); } catch(error) { failed = true; failure(error); }
      const lastStatement=source.split(/\r?\n/).map(line=>line.replace(/%.*$/,'').trim()).filter(Boolean).at(-1) || '';
      const internalAns=!/\bans\b/.test(source) && !hadAnsBefore && (lastStatement.endsWith(';') || /(?:^|[;\n])\s*[A-Za-z_]\w*\s*=(?!=)/m.test(source));
      try { await snapshot(); } catch(error) { failed = true; failure(error); }
      if(kernel.preparar) {
        try { await captureFigures(); await offerDownloads(); } catch(error) { failed=true; failure(error); }
      }
      if(internalAns && [...$('variables').rows].some(row=>row.cells[0]?.textContent==='ans')) {
        await kernel.ejecutar('clear ans;',()=>{},true);
        for(const row of [...$('variables').rows]) if(row.cells[0]?.textContent==='ans') row.remove();
      }
      finishRun(failed);
      setBusy(false,failed ? 'state.error' : 'state.ready');
    }
  }
}
async function stop() {
  if (!kernel.kernel) return;
  kernel.entrada?.finish();
  ++generation; finishRun(true); setBusy(true,'state.loading'); $('stop').disabled=true;
  try { await kernel.reiniciar(); $('variables').replaceChildren(); $('empty').hidden=false; clearFigures(); figureIds.clear(); output(t('state.restart')+'\n'); setBusy(false,'state.restart'); }
  catch(error) { failure(error); }
  finally { $('stop').disabled=false; }
}
function download() {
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
  new:()=>{ if (code() && !confirm(t('notice.replace'))) return; original=null; projectPath=null; $('filename').textContent=t('example.name'); setCode(''); },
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
  if(menu.open) for(const other of document.querySelectorAll('.menus details')) if(other!==menu) other.open=false;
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
  original=text; projectPath=path; $('filename').textContent=path; setCode(text);
  const folder=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
  await kernel.ejecutar(`cd('/drive/${folder.replaceAll("'","''")}');`,()=>{},true);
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
    button.onclick=async()=>{if(busy)return;setBusy(true);try{await openProject(path);document.querySelector('.project').open=false;setBusy(false);}catch(error){setBusy(false);failure(error);}};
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
document.addEventListener('keydown',shortcut,true);

// El índice se despliega sobre el editor para no restarle altura al abrirlo.
document.querySelector('.review-tools').append(document.querySelector('.script-outline'));
const leftColumn=document.createElement('div'), splitter=document.createElement('div');
leftColumn.className='left-column'; splitter.id='editor-splitter'; splitter.tabIndex=0;
splitter.setAttribute('role','separator'); splitter.setAttribute('aria-orientation','horizontal');
splitter.setAttribute('aria-label',t('review.resize')); splitter.setAttribute('aria-controls','editor-host console');
document.querySelector('main').append(leftColumn);
leftColumn.append(document.querySelector('.script'),splitter,document.querySelector('.console'));
let consoleHeight=120;
function resizeConsole(height) {
  consoleHeight=Math.round(Math.max(120,Math.min(leftColumn.clientHeight*.5,height)));
  leftColumn.style.setProperty('--console-height',`${consoleHeight}px`);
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
const narrowView = matchMedia('(max-width: 900px)'), mediumView = matchMedia('(min-width: 901px)');
for(const button of document.querySelectorAll('.panel-tabs [data-view]')) {
  const panel=document.querySelector(`.${button.dataset.view}.panel`);
  button.setAttribute('role','tab'); button.id=`tab-${button.dataset.view}`;
  panel.id=`panel-${button.dataset.view}`; panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby',button.id); button.setAttribute('aria-controls',panel.id);
}
function showPanels(view) {
  view ||= narrowView.matches ? 'script' : 'workspace';
  const selected = document.querySelector(`.panel-tabs [data-view="${view}"]`);
  if (!selected) view = 'script';
  for (const button of document.querySelectorAll('.panel-tabs [data-view]')) {
    button.setAttribute('aria-selected',String(button.dataset.view === view));
    button.tabIndex=button.dataset.view===view?0:-1;
  }
  if (narrowView.matches) {
    for (const panel of document.querySelectorAll('main .panel')) panel.hidden = panel.classList.contains(view) === false;
  } else if (mediumView.matches) {
    for (const name of ['script','console']) document.querySelector(`.${name}`).hidden = false;
    document.querySelector('.workspace').hidden = view === 'figures';
    document.querySelector('.figures').hidden = view !== 'figures';
  } else {
    for (const panel of document.querySelectorAll('main .panel')) panel.hidden = false;
  }
  editor?.refresh?.();
}
document.querySelector('.panel-tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-view]'); if(button) showPanels(button.dataset.view);
});
document.querySelector('.panel-tabs').addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const buttons=[...document.querySelectorAll('.panel-tabs [data-view]')].filter(button=>button.getClientRects().length);
  const index=buttons.indexOf(document.activeElement);
  const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:buttons.length-1))%buttons.length;
  event.preventDefault(); buttons[next]?.focus(); showPanels(buttons[next]?.dataset.view);
});
for (const query of [narrowView,mediumView]) query.addEventListener('change',()=>showPanels());
showPanels();

async function offline() {
  if (!('serviceWorker' in navigator)) return;
  const sizes=await (await fetch('../recursos.json')).json();
  if (!storage.get('aulac-octave-notice')) { $('first').hidden=false; $('first-text').textContent=t('notice.first',{mb:Math.ceil(sizes.bytes/1000000)}); }
  $('dismiss').onclick=()=>{storage.set('aulac-octave-notice','1'); $('first').hidden=true;};
  navigator.serviceWorker.addEventListener('message',event=>{
    if(event.data?.type==='aulac-offline') $('offline').textContent=t(event.data.ok?'state.offline':'state.cacheError');
  });
  const registration=await navigator.serviceWorker.register('../sw.js',{scope:'../'});
  await navigator.serviceWorker.ready;
  $('offline').textContent=t('state.cache');
  registration.active?.postMessage({type:'aulac-cache'});
}
offline().catch(error=>{console.warn(error);$('offline').textContent=t('state.cacheError');});

try {
  codeConsole=await kernel.iniciar();
  await instalarPDI(contents()); await kernel.preparar();
  await kernel.ejecutar('clear ans;',()=>{},true);
  await listProject();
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
  setBusy(false); editor.refresh?.();
} catch(error) { failure(error); }
