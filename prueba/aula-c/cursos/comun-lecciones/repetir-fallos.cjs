const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const dir=path.join(__dirname,'.runtime-toque'),raiz=path.resolve(__dirname,'..');
const resultados=['webkit','chromium'].flatMap(m=>{const r=JSON.parse(fs.readFileSync(path.join(dir,`resultados-${m}.json`),'utf8'));if(r.length!==72)throw Error(m+': matriz aún incompleta');return r;});
for(const r of resultados.filter(x=>x.fallas.length||x.consola.length)){
 console.log('Repite',r.motor,r.w,r.tema,r.leccion);
 const t=spawnSync(process.execPath,['comun-lecciones/prueba-toque.cjs',r.motor,r.leccion,String(r.w),r.tema],{cwd:raiz,encoding:'utf8'});console.log(t.stdout);if(t.status!==0){console.error(t.stderr);process.exitCode=1;break;}
}
