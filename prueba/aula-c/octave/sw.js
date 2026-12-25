// Caché propia, separada de JupyterLite; sólo URLs del directorio publicado.
const CACHE = 'precache';
self.addEventListener('install',event=>event.waitUntil((async()=>{await cargarPrecomprimidos();await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await cargarManifest();await self.clients.claim();})()));
let caching;
let archivosArranque=new Set(), bytesTotales=0, precomprimidos={};
const avances=new Map(), ultimoAviso=new Map();
const pendientes=new Map();
let clienteCarga=null;
// Mismo protocolo de FS que el SW de JupyterLite. También atiende el intervalo
// en que este SW controla el iframe antes de que el SW anidado tome el control.
const driveChannel = new BroadcastChannel('/sw-api.v1');
async function virtualRequest(request,url) {
  const payload=await request.json();
  payload.requestId??=crypto.randomUUID(); payload.pathname=url.pathname;
  return new Promise(resolve=>{
    const listener=event=>{
      if(event.data.browsingContextId!==payload.browsingContextId || event.data.requestId!==payload.requestId)return;
      driveChannel.removeEventListener('message',listener);
      resolve(new Response(JSON.stringify(event.data.response)));
    };
    driveChannel.addEventListener('message',listener);
    driveChannel.postMessage(payload);
  });
}
async function precache(client) {
  const cache=await caches.open(CACHE), root=new URL('./',self.location.href);
  const manifest=await cargarManifest();
  const previous=await cache.match(new URL('recursos.json',root));
  const previousManifest=previous ? await previous.json() : {};
  const refresh=previous && previousManifest.revision!==manifest.revision;
  // Secuencial para no multiplicar el pico de memoria del paquete de Octave.
  for(let i=0;i<manifest.files.length;i++) {
    const path=manifest.files[i];
    const url=new URL(path,root);
    if(url.origin!==root.origin || !url.pathname.startsWith(root.pathname)) throw Error('CACHE_SCOPE');
    // Una revisión de la interfaz no obliga a releer los 136 MB del runtime.
    const unchanged=refresh && manifest.hashes?.[path] && manifest.hashes[path] === previousManifest.hashes?.[path];
    if((refresh && !unchanged) || !await cache.match(url)) {
      // no-cache revalida con el servidor: una copia HTTP vieja no entra al precache nuevo.
      const response=await fetch(url,{cache:'no-cache'});
      if(!response.ok) throw Error(`${response.status} ${path}`);
      await cache.put(url,response);
    }
    client?.postMessage({type:'aulac-cache-progress',completed:i+1,total:manifest.files.length});
  }
  await cache.put(new URL('recursos.json',root),new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/json'}}));
}
async function cargarPrecomprimidos(){try{const root=new URL('./',self.location.href);precomprimidos=await(await fetch(new URL('precomprimidos.json',root),{cache:'no-store'})).json();}catch{precomprimidos={};}}
async function cargarManifest(){const root=new URL('./',self.location.href),manifest=await(await fetch(new URL('recursos.json',root),{cache:'no-store'})).json();archivosArranque=new Set((manifest.startup||manifest.files).map(path=>new URL(path,root).pathname));bytesTotales=manifest.startupBytes||manifest.bytes;return manifest;}
self.addEventListener('message',event=>{
  if(event.data?.type==='aulac-load-client'){clienteCarga=event.source?.id||null;if(clienteCarga){avances.set(clienteCarga,0);ultimoAviso.delete(clienteCarga);event.source.postMessage({type:'aulac-load-client-ready'});}return;}
  if(event.data?.type!=='aulac-cache')return;
  caching??=precache(event.source).finally(()=>{caching=null;});
  event.waitUntil(caching.then(()=>event.source?.postMessage({type:'aulac-offline',ok:true}),error=>{
    console.error(error);event.source?.postMessage({type:'aulac-offline',ok:false});
  }));
});
function contarRespuesta(response,clientId,desdeCache) {
  if(!response.body||!clientId)return response;
  const reader=response.body.getReader(),headers=new Headers(response.headers);
  headers.delete('content-length');headers.delete('content-encoding');
  const body=new ReadableStream({async pull(controller){try{const {done,value}=await reader.read();if(done){controller.close();return;}controller.enqueue(value);acumular(value.byteLength);}catch(error){controller.error(error);}},cancel(reason){return reader.cancel(reason);}});
  const destino=clienteCarga||clientId;
  function acumular(n){let p=pendientes.get(destino);if(!p){p={bytes:0,local:desdeCache,timer:null};pendientes.set(destino,p);}p.local&&=desdeCache;p.bytes+=n;const espera=200-(Date.now()-(ultimoAviso.get(destino)||0));if(espera<=0)publicar();else if(!p.timer)p.timer=setTimeout(publicar,espera);}
  function publicar(){const p=pendientes.get(destino);if(!p)return;p.timer=null;const acumulado=(avances.get(destino)||0)+p.bytes;p.bytes=0;avances.set(destino,Math.min(bytesTotales,acumulado));ultimoAviso.set(destino,Date.now());self.clients.get?.(destino)?.then(client=>client?.postMessage({type:'aulac-load-progress',bytes:avances.get(destino),total:bytesTotales,local:p.local}));if(!p.bytes)pendientes.delete(destino);}
  return new Response(body,{status:response.status,statusText:response.statusText,headers});
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url),root=new URL('./',self.location.href);
  if(url.origin!==root.origin)return;
  if(url.pathname.includes('/api/drive')||url.pathname.includes('/api/stdin/')) {
    event.respondWith(virtualRequest(event.request,url));return;
  }
  if(url.pathname.endsWith('/api/service-worker-heartbeat')) {
    event.respondWith(new Response('ok'));return;
  }
  // La API del servidor local es dinámica y contiene el token efímero de esta ejecución.
  if(url.pathname.includes('/api/'))return;
  if(event.request.method!=='GET'||!url.pathname.startsWith(root.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=new URL(url);key.search='';
    if(key.pathname.endsWith('/'))key.pathname+='index.html';
    const cached=await cache.match(key);
    const relative=key.pathname.slice(root.pathname.length),compressed=precomprimidos[relative];
    if(compressed&&typeof DecompressionStream==='function') {
      try {
        const gz=await fetch(new URL(relative+'.gz',root),{cache:'no-cache'});
        if(!gz.ok)throw Error('GZIP_FETCH');
        const compressedBytes=await gz.arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',compressedBytes);
        const hash=[...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
        if(hash!==compressed.sha256Gz)throw Error('GZIP_HASH');
        const plain=new Response(new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':key.pathname.endsWith('.wasm')?'application/wasm':gz.headers.get('Content-Type')||'application/octet-stream'}});
        const bytes=await plain.arrayBuffer();
        const response=new Response(bytes,{headers:plain.headers});
        const manifest=await cache.match(new URL('recursos.json',root));
        const resourceManifest=manifest?await manifest.json():null,expected=resourceManifest?.hashes?.[relative];
        if(expected){const actual=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(byte=>byte.toString(16).padStart(2,'0')).join('');if(actual!==expected)throw Error('RESOURCE_HASH');}
        await cache.put(key,response.clone());
        if(archivosArranque.has(key.pathname)){
          bytesTotales=Math.max(bytesTotales,compressed.bytesGz||0);
          return contarRespuesta(new Response(bytes,{headers:response.headers}),event.clientId, false);
        }
        return response;
      } catch(error) { console.warn('GZIP_FALLBACK',relative,error); }
    }
    // La interfaz (todo salvo salida/, el runtime de Octave) se pide primero a la red para que una
    // publicación nueva entre en la siguiente carga; sin conexión se usa la copia guardada.
    if(!key.pathname.startsWith(root.pathname+'salida/')) {
      try {
        const response=await fetch(url.href,{cache:'no-cache'});
        if(response.ok) await cache.put(key,response.clone());
        return response;
      } catch(error) {
        if(cached) return cached;
        throw error;
      }
    }
    const response=cached||await fetch(event.request);
    if(archivosArranque.has(key.pathname))return contarRespuesta(response,event.clientId,!!cached);
    return response;
  })());
});
