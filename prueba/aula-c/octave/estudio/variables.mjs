// Protocolo de texto: una fila por variable, sin serializadores JSON en Octave.
export function modoEstudio(width) {
  if(!Number.isFinite(width) || width<0) throw Error('LAYOUT_WIDTH');
  return width>=1280?'amplio':width>=900?'medio':'angosto';
}

export const snapshotCode = `
function __aulac_snapshot__()
  had_ans = evalin('base', "exist('ans','var')");
  if had_ans, saved_ans = evalin('base', 'ans'); endif
  info = evalin('base', 'whos');
  for k = 1:numel(info)
    v = info(k);
    short = '';
    try
      if numel(v.size) <= 2 && (prod(v.size) <= 12 || all(v.size <= 4)) && any(strcmp(v.class, {'double','single','logical','int8','uint8','int16','uint16','int32','uint32','int64','uint64','char'}))
        value = evalin('base', v.name);
        short = mat2str(value);
      endif
    catch
      short = '';
    end_try_catch
    dims = sprintf('%dx', v.size);
    if !isempty(dims), dims(end) = []; endif
    short = regexprep(short, '[|\\r\\n]', ' ');
    fprintf('__AULAC_WHOS_ROW__%s|%s|%s|%s\\n', v.name, dims, v.class, short);
  endfor
  if had_ans, assignin('base', 'ans', saved_ans); else evalin('base', 'clear ans'); endif
endfunction
__aulac_snapshot__();
`;
export function analizarWhos(source) {
  const lines = source.split(/\r?\n/).filter(line => line.startsWith('__AULAC_WHOS_ROW__'));
  return lines.map(line => {
    const fields = line.slice('__AULAC_WHOS_ROW__'.length).split('|');
    if (fields.length !== 4) throw Error('WHOS_ROW');
    const [name, dimensions, type, value] = fields;
    const size = dimensions.split('x').map(Number);
    if (!/^[A-Za-z_]\w*$/.test(name) || !size.length ||
        !size.every(n => Number.isSafeInteger(n) && n >= 0) || !/^[A-Za-z]\w*$/.test(type)) throw Error('WHOS_ROW');
    return {name, size, class:type, value};
  }).filter(row => !row.name.startsWith('__aulac_'));
}

// Los límites son líneas %% completas; el cursor en el marcador pertenece a la sección siguiente.
export function seccionActual(source, line, conservarLineas=false) {
  const lines=source.split(/\r?\n/), ayuda=finAyuda(lines), marker=i=>encabezado(lines[i],i<ayuda)?.kind==='section';
  line=Math.max(0,Math.min(lines.length-1,line));
  let start=line, end=line+1;
  while(start>0 && !marker(start)) start--;
  if(marker(start)) start++;
  while(end<lines.length && !marker(end)) end++;
  return (conservarLineas?'\n'.repeat(start):'')+lines.slice(start,end).join('\n');
}

// Bloque de ayuda: comentarios iniciales hasta la primera línea que no lo es. Ahí una
// lista numerada describe el programa y no marca secciones; sólo cuenta %%.
function finAyuda(lines) {
  let i=0; while(i<lines.length && /^\s*%(?!%)/.test(lines[i])) i++; return i;
}
function encabezado(text,enAyuda=false) {
  const section=text.match(enAyuda ? /^\s*%\s*(%.*)$/ : /^\s*%\s*(%.*|\d+(?:\.\d+)*\.?\s+.+)$/);
  if(section) return {kind:'section',title:section[1].replace(/^%\s*/, '').replace(/\s*-{3,}\s*$/, '').trim() || '%%'};
  const fn=text.match(/^\s*function\s+(?:(?:\[[^\]]*\]|\w+)\s*=\s*)?([A-Za-z_]\w*)/);
  return fn ? {kind:'function',title:fn[1]} : null;
}
export function indiceScript(source) {
  const lines=source.split(/\r?\n/), ayuda=finAyuda(lines);
  return lines.flatMap((text,line)=>{const item=encabezado(text,line<ayuda);return item ? [{...item,line}] : [];});
}
export function estadoArchivo(original,source,editing) {
  return {readOnly:original!==null && !editing,modified:original!==null && original!==source};
}
// Sólo enlaza marcos del script visible, nunca líneas de auxiliares o paquetes.
export function lineaError(text,path) {
  const name=path?.split('/').at(-1)?.replace(/\.m$/i,'');
  if(!name) return null;
  for(const line of text.split(/\r?\n/)) {
    const match=line.match(/(?:at\s+)?line\s+(\d+)/i);
    if(match && (line.includes(path) || /cell\[\d+\]\s+at line/.test(line) || new RegExp(`(?:^|[ /])${name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?:\\.m)?(?:\\s|:)`).test(line))) return Number(match[1])-1;
  }
  return null;
}
export function cerrarEjecucion(entry,{failed=false,figures=0,newFigures=0,now=Date.now()}={}) {
  return {...entry,duration:now-entry.start,status:failed?'error':'ready',figures,newFigures};
}
