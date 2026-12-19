// Árbol de bloques (formato.mjs) → HTML con el aspecto del reporte de práctica (hojas carta).
import { segmentos, citasEnTexto } from './formato.mjs';
import { prepararCitas, formatearCita, listaReferencias } from './citas.mjs';
import { evaluar, formatear, bandasColor, parseValor } from './valores.mjs';
import { latexAMathML } from './mathml.mjs';
import { portadaImportada, llenarPortada, camposDePortada } from './portada-docx.mjs';
import { tablasDeEscenarios, filaMedida, numeroDeCelda } from './simulacion.mjs';
import textosEs from './textos/es.json' with { type: 'json' };
import textosEn from './textos/en.json' with { type: 'json' };

const idiomaDe = (doc) => String(doc.meta?.idioma ?? doc.meta?.portada?.idioma ?? '').toLowerCase().startsWith('en');
const textosDe = (doc) => idiomaDe(doc) ? textosEn : textosEs;
const texto = (dic, clave, variables = {}) => Object.entries(variables).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), dic[clave]);

const esc = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const neg = (t) => t.replace(/(^|[\s(])-(?=\d)/g, '$1−');

/** Estilos del documento. Todo cuelga de .documento para no chocar con la página anfitriona. */
export const ESTILOS = `
.documento{--ink:#1c2430;--ink2:#33415c;--blue:#1f4e79;--blue-d:#173a5c;--line:#8ea9c8;--th:#dce7f4;--grid:#a6b6ca;--gray:#5b6573;--pend:#6f7782;--req:#eef3fa;color:var(--ink);font-family:Carlito,Calibri,"Segoe UI",Arial,sans-serif;font-size:10.5pt;line-height:1.45;padding:28px 12px 60px}
.documento *{box-sizing:border-box}
.documento .page{position:relative;width:8.5in;min-height:11in;margin:0 auto 28px;padding:.85in 1in 1in;background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(20,30,50,.18),0 6px 22px rgba(20,30,50,.10)}
.documento .pg-foot{position:absolute;left:0;right:0;bottom:.42in;text-align:center;font-size:8.5pt;color:#6a7280}
.documento h1.t{font-size:17pt;line-height:1.2;text-align:center;margin:0 0 4px;color:var(--ink);font-weight:700}
.documento .sub{text-align:center;color:var(--gray);margin:0 0 16px;font-size:11pt}
.documento h2{font-size:13.5pt;color:var(--blue);margin:20px 0 8px;padding-bottom:3px;border-bottom:1px solid var(--line);font-weight:700;line-height:1.25}
.documento h3,.documento h4{font-size:11.5pt;color:var(--blue-d);margin:16px 0 5px;font-weight:700}
.documento p{margin:0 0 8px}
.documento .page>:first-child{margin-top:0}
.documento ol.lit,.documento ul.lit{margin:0 0 8px;padding-left:24px}
.documento ol.lit li{margin-bottom:8px;padding-left:2px}.documento ul.lit li{margin-bottom:3px}
.documento .ident{width:100%;border-collapse:collapse;margin:4px 0 10px}
.documento .ident th,.documento .ident td{border:1px solid var(--grid);padding:5px 9px;text-align:left;font-weight:400}
.documento .ident th{background:var(--th);width:26%;font-weight:600}
.documento .ident td{min-height:26px}
.documento .req{background:var(--req);border:1px solid var(--grid);padding:9px 14px;margin:14px 0 6px;border-radius:var(--aulac-radio-superficie)}
.documento .req b:first-child{color:var(--blue-d)}
.documento .respuesta-texto{margin:6px 0 14px;line-height:1.45}.documento .respuesta-texto b:first-child{margin-right:.25em}
.documento table.grid{width:100%;border-collapse:collapse;margin:6px 0 2px;font-size:10pt;break-inside:avoid;page-break-inside:avoid;table-layout:auto}
.documento table.grid th,.documento table.grid td{border:1px solid var(--grid);padding:5px 7px;text-align:center;vertical-align:middle}
.documento table.grid thead th{background:var(--th);color:var(--blue-d);font-weight:700}
.documento table.grid th.l{text-align:left;font-weight:600;background:#f6f9fc;width:24%;min-width:5.2em}
.documento table.grid thead th.l{background:var(--th)}
.documento table.grid tr{break-inside:avoid;page-break-inside:avoid}
.documento table.grid tr.tot th,.documento table.grid tr.tot td{border-top:2px solid var(--grid);font-weight:600}
.documento table.grid td.eq,.documento table.grid td:has(math){white-space:nowrap}
.documento table.eqt th.l{width:1%;white-space:nowrap}
.documento table.eqt td.eq{text-align:left;font-size:.97em;width:auto}
.documento math,.documento .el,.documento .eqc{white-space:nowrap}
.documento math{font-family:"Cambria Math","STIX Two Math","Latin Modern Math","Noto Sans Math",serif;font-size:1.05em}
.documento .cap{font-style:italic;color:var(--gray);font-size:9pt;margin:3px 0 12px}
.documento .sws{display:flex;justify-content:center;gap:2px;margin-bottom:3px}
.documento .sws i{width:10px;height:10px;border-radius:var(--aulac-radio-control);border:1px solid rgba(0,0,0,.35);display:block}
.documento .cn{font-size:8.5pt;line-height:1.2;display:inline-block}
.documento .tol{font-size:8.5pt;color:var(--gray)}
.documento .pend{color:var(--pend);font-style:italic;font-size:9pt}
.documento .pendv{color:var(--pend);background:#eceef1;border-radius:var(--aulac-radio-control);padding:0 6px;font-style:italic;font-size:9pt}
.documento .paso-interactivo{margin:var(--ipn-espacio-4,var(--aulac-s4,20px)) 0;padding:var(--ipn-espacio-4,var(--aulac-s4,20px));border:1px solid var(--ipn-borde,var(--aulac-linea,#cbd2dc));border-radius:var(--ipn-radio-superficie,var(--aulac-radio-superficie,12px));background:var(--ipn-superficie,var(--aulac-superficie1,#fff));break-inside:avoid;min-width:0;overflow-wrap:anywhere}
.documento .page{--ipn-fondo:#fff;--ipn-superficie:#fff;--ipn-superficie1:#fff;--ipn-superficie2:#f3f5f8;--ipn-superficie3:#e9edf2;--ipn-texto:#182536;--ipn-tenue:#465365;--ipn-borde:#aeb8c5;--ipn-acento:#62304c;color:#182536;background:#fff;color-scheme:light}
.documento .paso-modos .btn{color:#182536;background:#fff;border:1px solid #687587;border-radius:var(--aulac-radio-control);}
.documento .paso-modos .btn:hover{background:#f0f2f5}
.documento .paso-modos .btn:disabled{color:#465365;opacity:1;background:#e9edf2}
.documento .paso-interactivo{color:#182536;background:#fff;border-color:#aeb8c5}
.documento .paso-interactivo button{color:#182536;background:#fff;border:1px solid #687587;border-radius:var(--aulac-radio-control)}
.documento .paso-interactivo button:hover{background:#f0f2f5}
.documento .paso-interactivo button:disabled{color:#465365;opacity:1;background:#e9edf2}
.documento .paso-interactivo h3{color:#263d5b}
.documento .paso-circuito{background:#fff;border-radius:var(--ipn-radio-control,var(--aulac-radio-control,8px))}
.documento .paso-modos{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.documento .paso-modos button{font:inherit}.documento.modo-guiado .paso-interactivo[hidden]{display:none}.documento.modo-referencia .paso-interactivo{break-inside:auto}.documento .paso-medicion{overflow-wrap:anywhere}
.documento .paso-interactivo h3{margin-top:0}.documento .paso-circuito{display:block;width:min(100%,680px);height:auto;margin:12px auto}.documento .paso-controles{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.documento .paso-controles label{display:grid;gap:5px}.documento .paso-controles input,.documento .paso-controles select{max-width:100%;min-height:38px}.documento .paso-controles input[type=range]{width:min(420px,80vw)}.documento .paso-estado{min-height:1.5em}.documento .paso-controles math-field{display:block;min-width:min(100%,340px);padding:8px;border:1px solid var(--aulac-linea,#cbd2dc);border-radius:var(--aulac-radio-control,8px)}.documento .paso-grafica{min-height:240px;max-width:100%;overflow:hidden}
.documento .med{color:var(--ink)}
.documento .v{position:relative;cursor:default;border-bottom:1px dotted transparent}
.documento .v:hover,.documento .v:focus-visible{border-bottom-color:#7f93b0}
.documento .v::after{content:attr(data-src);position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%);white-space:nowrap;font:11px/1.3 "Segoe UI",Arial,sans-serif;font-style:normal;font-weight:400;color:#fff;background:#2b3445;padding:3px 8px;border-radius:var(--aulac-radio-control);opacity:0;pointer-events:none;transition:opacity .12s;z-index:12;text-align:left}
.documento .v:hover::after,.documento .v:focus-visible::after{opacity:1}
.documento [contenteditable]{border-radius:var(--aulac-radio-control)}
.documento [contenteditable]:hover{background:#f6f8fb}
.documento [contenteditable]:focus{background:#f1f5fb;outline:1px solid #c5d3e6}
.documento [contenteditable]:empty::before{content:attr(data-ph);color:#8a93a1}
.documento details.calc{margin:10px 0;border:1px solid #d7dde6;border-radius:var(--aulac-radio-control);background:#fafbfc}
.documento details.calc summary{cursor:pointer;list-style:none;padding:6px 12px;color:var(--gray);font:12.5px "Segoe UI",Arial,sans-serif;display:flex;align-items:center;gap:8px}
.documento details.calc summary::-webkit-details-marker{display:none}
.documento .car{display:inline-block;transition:transform .15s;font-size:11px}
.documento details[open]>summary .car{transform:rotate(90deg)}
.documento .cs{margin-left:auto;font-size:11px;color:#6a7280;background:#edf0f4;border-radius:var(--aulac-radio-control);padding:1px 9px}
.documento .cb{padding:2px 14px 12px;border-top:1px solid #e3e7ed}
.documento pre{margin:8px 0 0;font:12px/1.55 Consolas,"Cascadia Mono","Courier New",monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.documento pre .c{color:#6b7a6b}
.documento .out-l{font:11px "Segoe UI",Arial,sans-serif;color:var(--gray);margin-top:10px;text-transform:uppercase;letter-spacing:.04em}
.documento figure.fig{position:relative;margin:8px 0 4px;padding:0}
.documento figure.fig svg,.documento .dev-fig svg{display:block;width:100%;height:auto}
.documento .fig-head{display:flex;justify-content:space-between;align-items:center;gap:6px 10px;flex-wrap:wrap;min-height:28px;margin-bottom:2px}
.documento .seg{display:inline-flex;border:1px solid #d3dbe7;border-radius:var(--aulac-radio-control);overflow:hidden;background:#fff}
.documento .seg button{border:0;border-radius:var(--aulac-radio-control);background:#fff;color:#4b5666;padding:2px 10px;font:11.5px "Segoe UI",Arial,sans-serif;white-space:nowrap;cursor:pointer}
.documento .seg button[aria-pressed=true]{background:#eef3fa;color:#173a5c;font-weight:600}
.documento .ed{display:inline-block;min-width:4ch;border-bottom:1px dashed #b4bdca}
.documento .simbar{display:inline-flex;gap:8px;align-items:center;font:11.5px "Segoe UI",Arial,sans-serif;color:var(--gray)}
.documento .sim-btn{border:1px solid #c9b4c0;background:#fff;color:#7a1f45;border-radius:var(--aulac-radio-control);padding:2px 11px;font:inherit;cursor:pointer}
.documento .sim-btn:hover{background:#f7edf1}
.documento .snap{border:1px solid #d3dbe7;background:#fff;border-radius:var(--aulac-radio-control);padding:2px 10px;font:11.5px "Segoe UI",Arial,sans-serif;color:var(--gray);white-space:nowrap}
.documento .cover{display:flex;flex-direction:column;min-height:11in;font-family:"Courier New",Courier,monospace;text-align:center}
.documento .logos{display:flex;justify-content:flex-end;gap:12px;margin-top:-.25in}
.documento .logo{width:74px;height:74px;border:1px dashed #b4bdca;border-radius:var(--aulac-radio-control);color:#8a93a1;font:8pt "Segoe UI",Arial,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.2}
.documento .cv-title{font:700 48pt/1.1 "Courier New",Courier,monospace;margin:1.7in 0 .25in;color:#000}
.documento .cv-sub{font:16pt/1.35 "Courier New",Courier,monospace;text-decoration:underline;text-underline-offset:5px;margin:0 auto;max-width:5.6in;color:#000}
.documento .cv-mid{margin-top:1.2in;font-size:14pt;line-height:1.8;color:#000}
.documento .cv-low{margin-top:.8in;font-size:13pt;line-height:1.7;color:#000}
.documento .cv-date{margin-top:auto;font-size:13pt;padding-bottom:.1in;color:#000}
.documento .qa{margin:0 0 14px}
.documento .ans{border:1px solid var(--grid);padding:6px 12px;min-height:56px;color:var(--ink);background:#fcfdfe;border-radius:var(--aulac-radio-superficie)}
.documento .concl{border:1px solid var(--grid);border-radius:var(--aulac-radio-control);min-height:3in;padding:10px 14px;margin-top:8px}
.documento .dev-box{position:relative;border:1.5px solid var(--ink2);border-radius:var(--aulac-radio-control);margin:16px 0 12px}
.documento .dev-box .num{position:absolute;top:-13px;left:12px;background:#fff;padding:0 6px;font-size:17pt;color:var(--blue-d);line-height:1}
.documento .dev-grid{display:grid;grid-template-columns:48% 1fr}
.documento .dev-fig{padding:14px 8px 10px 10px;border-right:1px solid var(--grid);margin:0}
.documento .dev-fig figcaption{font-size:8.5pt;color:var(--gray);font-style:italic;margin-top:4px;text-align:center}
.documento .dev-steps{min-width:0}
.documento .srow{display:grid;grid-template-columns:.95in 1fr;border-top:1px solid var(--grid)}
.documento .dev-steps .srow:first-child{border-top:0}
.documento .sl{padding:8px 9px;font-size:9pt;font-weight:700;color:var(--blue-d);border-right:1px solid var(--grid);background:#f6f9fc;line-height:1.3}
.documento .sl small{display:block;font-weight:400;color:var(--gray);font-size:8pt;margin-top:2px}
.documento .sc{padding:6px 10px;min-width:0;overflow-x:auto}
.documento .eqc{padding:8px 14px;text-align:center;overflow-x:auto}
.documento .cols2,.documento .cols3,.documento .cols6{display:grid;padding:0!important}
.documento .cols2{grid-template-columns:repeat(2,1fr)}.documento .cols3{grid-template-columns:repeat(3,1fr)}.documento .cols6{grid-template-columns:repeat(6,1fr)}
.documento .c3,.documento .c4,.documento .c6{padding:7px 9px;border-left:1px solid var(--grid);min-width:0;font-size:9.5pt}
.documento .c3:first-child,.documento .c4:nth-child(odd),.documento .c6:first-child{border-left:0}
.documento .c4:nth-child(n+3){border-top:1px solid var(--grid)}
.documento .c4 b,.documento .c6 b{display:block}
.documento .c4 span,.documento .c6 span.d{display:block;font-size:8.5pt;color:var(--gray);line-height:1.3}
.documento .c3 h5{margin:0 0 4px;font-size:9.5pt;color:var(--blue-d)}
.documento .note{font-size:8.5pt;color:var(--gray)}
.documento .sys .c{text-align:center}
.documento .mate-error{color:#a33}
.documento .cont-h{font-size:9pt;color:var(--gray);padding:5px 12px;border-bottom:1px solid var(--grid);background:#f6f9fc}
.documento .sol{font-size:9.5pt;color:var(--gray);margin:2px 0 6px}
.documento .cover.imp{display:block;font-family:"Segoe UI",Arial,sans-serif;font-size:12pt;line-height:1.3;color:#000;text-align:left}
.documento .cover.imp p{margin:0}.documento .cover.imp [data-campo]:empty::before{content:attr(data-ph);color:#98a1af}
.documento .calc-print,.documento .calc-print-ref{display:none}
@media print{
  @page{size:letter;margin:2.5cm;@bottom-center{content:string(pie) " · " counter(page) " / " counter(pages);font:8pt "Segoe UI",Arial,sans-serif;color:#555}}
  .documento{padding:0;background:#fff}
  .documento .page{width:auto;min-height:0;height:auto;padding:0;margin:0;box-shadow:none;border:0;break-after:page;page-break-after:always}
  .documento .page:last-child{break-after:auto;page-break-after:auto}
  .documento .pg-foot{display:none!important}
  .documento .cover{min-height:24cm;break-after:page}
  .documento .cover+.page{break-before:page}
  .documento .calc-print{display:none}.documento .calc-print-ref{display:block;margin:5px 0 10px;font-size:9pt;font-style:italic;color:#555}
  .documento .anexo{break-before:page;page-break-before:always}.documento .anexo .calc-print{display:block;break-inside:avoid;margin:0 0 14px}
  .documento .anexo h2{color:#7A1F45;border:0;margin:0 0 14px}.documento .anexo h3,.documento .anexo h4{break-after:avoid;page-break-after:avoid}
  .documento .fig-head{display:none!important}.documento .fig{margin:8px 0 16px;break-inside:avoid}.documento .fig-body{width:100%;display:flex;justify-content:center}
  .documento .fig-body svg,.documento .fig-body img{width:100%;max-height:6.4in;object-fit:contain}
  .documento .print-medido{display:none}.documento figure:has(.seg button[data-esc="medido"][aria-pressed="true"]) .print-medido{display:inline}
  .documento .paso-interactivo,.documento .bloque-laboratorio,.documento .bloque-estudio,.documento .paso-modos{display:none!important}
  .documento .respuesta-texto{margin:8px 0 12px;background:none;border:0;padding:0;color:#000}
  .documento .respuesta-lineas{border:0!important;border-radius:0!important;/* forma: no-control */background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(1.7em - 1px),#aeb4bc calc(1.7em - 1px),#aeb4bc 1.7em)!important;padding:0!important;margin:8px 0!important}
  .documento .v,.documento .med,.documento .pend,.documento .pendv{color:#000!important;background:none!important;border:0!important;text-decoration:none!important}
  .documento .pend{font-size:0!important}.documento .pend::after{content:"          ";display:inline-block;width:3cm;border-bottom:1px solid #888;font-size:9pt}.documento .v::after{display:none!important}
  .documento h1,.documento h2,.documento h3,.documento h4{break-after:avoid;page-break-after:avoid}
  .documento table.grid{border-collapse:collapse;font-size:9.5pt}.documento table.grid th,.documento table.grid td{border:0;border-bottom:.5pt solid #9a9a9a;background:none!important;padding:4px 6px;text-align:right;font-variant-numeric:tabular-nums}
  .documento table.grid thead{display:table-header-group}.documento table.grid th.l{text-align:left}.documento table.grid tr{break-inside:avoid;page-break-inside:avoid}
  .documento table.grid thead th{border-bottom:1pt solid #555}.documento .ident th,.documento .ident td{border:0;border-bottom:.5pt solid #aaa;background:none!important}
  .documento .code{font:8.5pt/1.35 Consolas,"Cascadia Mono","Courier New",monospace;background:none;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere}
  .documento .code-line{display:block;background:#f7f7f7}
  .documento .code-line{display:inline}.documento .code-line i{display:inline-block;width:2.8em;margin-right:1em;text-align:right;color:#999;font-style:normal}
  .documento .code .c{color:#555}.documento .calc-print h3{color:#111}.documento .calc-print h4{margin:8px 0 3px}
  .documento .fig svg path[stroke]:not([stroke=none]),.documento .fig svg line,.documento .fig svg polyline,.documento .dev-fig svg path[stroke]:not([stroke=none]),.documento .dev-fig svg line,.documento .dev-fig svg polyline{stroke:#333!important}
  .documento [contenteditable]{background:none!important;outline:0!important;box-shadow:none!important}
  .documento .fig svg text,.documento .fig svg tspan,.documento .dev-fig svg text,.documento .dev-fig svg tspan{fill:#222!important}
}
.documento .cv-title.doc{font-size:30pt;line-height:1.2;margin:1.5in 0 .25in}
.documento .ref{margin:0 0 4pt;text-align:left;text-indent:0;hyphens:none;-webkit-hyphens:none;overflow-wrap:anywhere}
.documento .ref-apa{padding-left:1.27cm;text-indent:-1.27cm}
.documento .ref-ieee{display:grid;grid-template-columns:2.4em 1fr;column-gap:.4em}
.documento .ref a{color:inherit;overflow-wrap:anywhere}
.documento a.cita{color:inherit;text-decoration:none}
.documento.con-estilo{font-family:var(--doc-fuente);font-size:var(--doc-tam);line-height:var(--doc-inter)}
.documento.con-estilo .page:not(.cover){padding:var(--doc-m-sup) var(--doc-m-der) var(--doc-m-inf) var(--doc-m-izq)}
.documento.con-estilo .page:not(.cover) p,.documento.con-estilo .page:not(.cover) li{text-align:var(--doc-alin);hyphens:auto;-webkit-hyphens:auto}
.documento.con-estilo .page:not(.cover)>p{text-indent:var(--doc-sangria)}
.documento.con-estilo .page:not(.cover)>p.sub,.documento.con-estilo .page:not(.cover)>h1+p,.documento.con-estilo .page:not(.cover)>h2+p,.documento.con-estilo .page:not(.cover)>h3+p,.documento.con-estilo .page:not(.cover)>h4+p,.documento.con-estilo .page:not(.cover)>.sub+p{text-indent:0}
.documento.con-estilo .page:not(.cover)>p.sub{text-align:center}
.documento.con-estilo h1.t,.documento.con-estilo h2,.documento.con-estilo h3,.documento.con-estilo h4,.documento.con-estilo .sub,.documento.con-estilo .cap,.documento.con-estilo .pg-foot{font-family:inherit}
/* trabajo escolar: títulos negros, sin filete, en la misma familia */
.documento.con-estilo h1.t,.documento.con-estilo h2,.documento.con-estilo h3,.documento.con-estilo h4{color:#000;border-bottom:0;padding-bottom:0}
.documento.con-estilo h1.t{font-size:calc(var(--doc-tam) + 6.5pt)}
.documento.con-estilo h2{font-size:calc(var(--doc-tam) + 3pt)}
.documento.con-estilo h3,.documento.con-estilo h4{font-size:calc(var(--doc-tam) + 1pt);line-height:1.3}
.documento.con-estilo table.grid,.documento.con-estilo .ident{font-size:calc(var(--doc-tam) - 1pt);line-height:1.3}
.documento.con-estilo .cap{font-size:calc(var(--doc-tam) - 1.5pt);line-height:1.3}
.documento .page>p.cont{ text-indent:0!important }
@media screen and (max-width:8.9in){.documento .page{width:100%;max-width:8.5in;padding:.7in 7vw .9in}.documento.con-estilo .page:not(.cover){padding:.7in 7vw .9in}}
@media screen and (max-width:720px){
  .documento{padding:12px 6px 40px}
  .documento.con-estilo .page:not(.cover){padding:24px 16px 56px}
  .documento .page{min-height:0;padding:24px 16px 56px;margin-bottom:14px;overflow-wrap:anywhere}
  .documento .cover{min-height:0}.documento .cv-title{font-size:26pt;margin-top:1in}.documento .cv-sub{font-size:12pt}
  .documento table.grid{display:block;overflow-x:auto}
  .documento .dev-grid{grid-template-columns:1fr}.documento .dev-fig{border-right:0;border-bottom:1px solid var(--grid)}
  .documento .srow{grid-template-columns:1fr}.documento .sl{border-right:0;border-bottom:1px solid var(--grid)}
  .documento .cols3,.documento .cols6{grid-template-columns:1fr}
}
@page{size:letter;margin:0}
@media print{
  .documento{padding:0;background:#fff}
  .documento .page{width:8.5in;min-height:11in;height:auto;margin:0;box-shadow:none;break-after:page;page-break-after:always}
  .documento .page:last-child{break-after:auto;page-break-after:auto}
  .documento details.calc,.documento .seg,.documento .snap,.documento .simbar{display:none!important}
  .documento .ed{border-bottom:0}
  .documento .v{border-bottom:0}.documento .v::after{display:none}
  .documento .page{break-after:auto!important;page-break-after:auto!important}
  .documento .cover{height:22cm;min-height:22cm;break-after:page!important;page-break-after:always!important}
  .documento .cover{height:20cm;min-height:20cm}
  .documento .cover{display:block!important;height:auto!important;min-height:0!important;break-inside:avoid;page-break-inside:avoid}
  .documento .cover+.page{break-before:auto!important;page-break-before:auto!important}
  .documento .cv-title{margin-top:1in}.documento .cv-mid{margin-top:.7in}.documento .cv-low{margin-top:.45in}
  .documento .cv-date{margin-top:.6in}
  .documento .anexo{break-before:page!important;page-break-before:always!important}
  .documento .anexo .calc-print-ref{display:none!important}
  .documento{color:#111}.documento h1,.documento h3,.documento h4{color:#111!important}.documento h2{color:#7A1F45!important}
  .documento [contenteditable]:empty::before{content:"";color:transparent}
  .documento figure,.documento table,.documento .dev-box,.documento .req,.documento .srow,.documento .ref{break-inside:avoid}
  .documento .page{width:auto;min-height:0;padding:0;margin:0;border:0}
  .documento .anexo .calc-print{break-inside:auto!important;page-break-inside:auto!important}
  .documento .anexo .calc-print h3{break-after:avoid;page-break-after:avoid}
  .documento .anexo .calc-print pre.code{break-inside:avoid;page-break-inside:avoid}
  .documento .anexo .calc-print h4{break-after:avoid;page-break-after:avoid}
  html,body,.cols,.der,#doc,.documento,.documento .page{background:#fff!important}
  .documento .req{background:none!important;border:.5pt solid #9a9a9a!important;border-radius:0!important;/* forma: no-control */padding:6px 10px!important;color:#111}
  .documento .req b:first-child{color:#111!important}
  .documento .anexo pre.code{background:#f6f6f6!important;padding:6px 8px!important;line-height:1.3}
  .documento .anexo .code-line{display:block;background:none!important;padding-left:3.8em;text-indent:-3.8em}
  .documento .anexo .code-line i{width:2.8em;margin-right:1em;text-indent:0}
  .documento .anexo .calc-print h4{margin:6px 0 2px}
   .documento a.cita{text-decoration:none}
}
/* Portada del dueño: la columna conserva su geometría en pantalla e impresión.
   El exportador inyecta imágenes en .cover.duenio .logo[data-logo="upiita"]
   y .logo[data-logo="ipn"], en ese orden: alturas .62in y .77in, ancho auto.
   Los contenedores vacíos reservan el alto sin imprimir marcas ni bordes. */
.documento .page.cover.duenio{display:block!important;width:8.5in;min-height:11in!important;height:11in!important;padding:1in;color:#000;font:12pt/1.45 "Courier New",Courier,monospace;text-align:center;overflow-wrap:normal}
.documento .duenio .cv-column{display:flex;flex-direction:column;height:9in}
.documento .duenio .cv-column> :not(.cv-gap){flex-shrink:0}
.documento .duenio .logos{height:.78in;justify-content:flex-end;align-items:center;gap:.08in;margin:0}
.documento .duenio .logo{display:block;width:auto;height:.62in;border:0;border-radius:0;background:none/* forma: no-control */}
.documento .duenio .logo[data-logo="ipn"]{height:.77in}
.documento .duenio .logo img{display:block;width:auto;height:100%}
.documento .duenio .cv-title{font:700 48pt/1.05 "Courier New",Courier,monospace;color:#000;margin:0 0 .12in}
.documento .duenio .cv-sub{font:12pt/1.45 "Courier New",Courier,monospace;color:#000;text-decoration:underline;text-underline-offset:auto;max-width:none;margin:0}
.documento .duenio .cv-mid,.documento .duenio .cv-low{font-size:12pt;line-height:22.7pt;color:#000;margin:0}
.documento .duenio .cv-date{font-size:12pt;color:#000;margin:0;padding:0}
.documento .duenio .cv-gap{flex:101 1 0;min-height:0}
.documento .duenio .cv-gap-first{flex-grow:105}
.documento .duenio .cv-gap-last{flex-grow:55}
@media print{
  .documento:has(>.cover.duenio){padding:0!important}
  .documento .page.cover.duenio{width:6.5in;min-height:9in!important;height:9in!important;padding:0;break-inside:avoid;break-after:page!important}
}
`;

// ---------- bloques de texto ----------
// `_x_`: el guion bajo de apertura va al inicio o tras espacio/puntuación y el de cierre antes de espacio/puntuación/fin;
// así `R_1` y `a_b_c` quedan intactos. Las fórmulas y los {{valores}} nunca llegan aquí (segmentos() los separa).
const RE_GUION = /(^|[\s(\[¿¡«“'";:>—–-])_([^\s_](?:[^_]*?[^\s_])?)_(?=$|[\s.,;:!?)\]»”'"&<—–-])/g;
function enfasis(t) {
  return t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(RE_GUION, '$1<i>$2</i>');
}
function inline(t) {
  return esc(t).split(/(`[^`]+`)/).map((p, k) => {
    if (k % 2) return `<code>${p.slice(1, -1)}</code>`;
    return enfasis(p.replace(/\[([^\]]+)\]\((#[\w.-]+)\)/g, '<a href="$2">$1</a>'));
  }).join('');
}

function crearCtx(opciones) {
  const variables = opciones.variables || {};
  return {
    variables,
    textos: opciones.textos || textosEs,
    t(clave, variables = {}) { return texto(this.textos, clave, variables); },
    codigos: opciones.codigos || [],
    portadas: opciones.portadas || null,
    esquemas: opciones.esquemas || {},
    salidas: opciones.salidas || {},
    sim: opciones.simulacion || {},
    tablasEdit: opciones.tablasEdit || new Set(),
    unidades: new Set(),
    renderVivo(v) {
      if (v.k === 'color') {
        const b = bandasColor(v.valor);
        if (!b) return '<span class="pendv">?</span>';
        return `<span class="sws" aria-hidden="true">${b.map((x) => `<i style="background:${x.color}"></i>`).join('')}</span><span class="cn">${b.map((x) => x.nombre).join(' ')}</span><br><span class="tol">±5 %</span>`;
      }
      const e = evaluar(v, variables);
      if (e.estado !== 'ok') {
        const nombre = (v.clave || v.arg || '').split('@')[0];
        const bloque = (opciones.circuitos || []).find((c) => [...c.sondas, ...c.medidas].some((m) => m.nombre === nombre));
        const fallo = bloque && this.sim[bloque.id]?.estado === 'error' ? this.sim[bloque.id].mensaje : null;
        return `<span class="v pendv" tabindex="0" data-src="${esc(fallo ? 'No disponible · ' + fallo : 'Pendiente · ' + (e.razon || 'sin dato'))}">${fallo ? 'no disponible' : 'pendiente'}</span>`;
      }
      const txt = neg(formatear(e.valor, e.cifras, { signo: e.signo }));
      const mostrar = e.unidad && !this.unidades.has(e.unidad);
      return `<span class="v" tabindex="0" data-src="${esc(e.origen || '')}">${txt}</span>${mostrar ? '&nbsp;' + esc(e.unidad) : ''}`;
    },
    entradas: [],
    estado: prepararCitas([], [], 'apa'),
    /** HTML de una cita: texto en APA; en IEEE, un enlace interno por cada fuente. */
    citaHTML(items) {
      if (this.estado.norma !== 'ieee') return esc(formatearCita(items, this.estado, this.entradas));
      // IEEE: varias fuentes en un corchete van en orden numérico ascendente ([2], [3]).
      const n = (it) => this.estado.numeros.get(it.clave) ?? Infinity;
      return [...items].sort((a, b) => n(a) - n(b)).map((it) => {
        const t = esc(formatearCita([it], this.estado, this.entradas));
        return this.entradas.some((e) => e.clave === it.clave) ? `<a class="cita" href="#ref-${esc(it.clave)}">${t}</a>` : t;
      }).join(', ');
    },
    seg(texto, conCitas = true) {
      // Las citas se cambian por marcas antes de separar fórmulas y valores vivos, y se resuelven al final.
      const citas = conCitas ? citasEnTexto(texto) : [];
      let t = texto;
      for (let k = citas.length - 1; k >= 0; k--) t = t.slice(0, citas[k].indice) + `${k}` + t.slice(citas[k].indice + citas[k].largo);
      const html = segmentos(t).map((s) => (s.t === 'texto' ? inline(s.v) : s.t === 'mate' ? (s.display ? `<div class="eqc">${latexAMathML(s.v, true)}</div>` : latexAMathML(s.v)) : this.renderVivo(s.v))).join('').replaceAll('\n', ' ');
      return citas.length ? html.replace(/(\d+)/g, (_, k) => this.citaHTML(citas[k].items)) : html;
    },
  };
}

// ---------- referencias ----------
const enlazar = (h) => h
  .replace(/https?:\/\/[^\s<]+/g, (u) => { const fin = (/[.,;]+$/.exec(u) || [''])[0], url = fin ? u.slice(0, -fin.length) : u; return `<a href="${url}">${url}</a>${fin}`; })
  .replace(/\bdoi: (10\.[^\s<]+)/g, (_, d) => { const fin = (/[.,;]+$/.exec(d) || [''])[0], doi = fin ? d.slice(0, -fin.length) : d; return `doi: <a href="https://doi.org/${doi}">${doi}</a>${fin}`; });
const textoPlano = (h) => h.replace(/<[^>]*>/g, '');
const pesoRef = (h) => Math.ceil(textoPlano(h).length / 100) * 0.2 + 0.14;
const entradaIEEE = (num, h, id = '') => `<div class="ref ref-ieee"${id ? ` id="${id}"` : ''}><span class="ref-n">${num ? `[${num}]` : ''}</span><span class="ref-t">${h}</span></div>`;
const entradaAPA = (h, id = '') => `<div class="ref ref-apa"${id ? ` id="${id}"` : ''}>${h}</div>`;

/** Bloque `::: referencias`: una entrada por elemento para que la paginación pueda partir la lista. */
function referenciasHTML(ctx) {
  return listaReferencias(ctx.entradas, ctx.estado).map((r) => {
    const h = enlazar(r.html), id = `ref-${esc(r.clave)}`;
    return { html: ctx.estado.norma === 'ieee' ? entradaIEEE(r.numero, h, id) : entradaAPA(h, id), peso: pesoRef(h) };
  });
}

/** Lista escrita a mano bajo «Referencias»: una línea o un elemento por entrada, sin procesar citas. */
function referenciasManuales(ctx, b, lineas) {
  return lineas.filter((l) => l.trim()).map((l) => {
    const h = ctx.seg(l.trim(), false), m = b.manual === 'ieee' ? /^\[(\d+)\]\s*([\s\S]*)$/.exec(l.trim()) : null;
    return b.manual === 'ieee'
      ? { html: entradaIEEE(m ? m[1] : '', m ? ctx.seg(m[2], false) : h), peso: pesoRef(h) }
      : { html: entradaAPA(h), peso: pesoRef(h) };
  });
}

const unidadesDeTabla = (tb) => {
  const s = new Set();
  const textos = [...tb.encabezado, ...tb.filas.map((f) => f.celdas[0] || '')];
  for (const t of textos) for (const w of t.split(/[\s()·,]+/)) if (w) s.add(w);
  return s;
};

function celdaHTML(ctx, texto, col) {
  const t = texto.trim();
  if (t === '::: campo :::') return '<span contenteditable="plaintext-only" class="campo" aria-label="Campo editable"></span>';
  if (t === '?') return '<span class="pend">por medir</span>';
  if (t === 'nominal') {
    const e = ctx.variables[col];
    const val = e && Number.isFinite(e.valor) ? `<span class="med">${neg(formatear(e.valor, 0))}${e.unidad ? '&nbsp;' + esc(e.unidad) : ''}</span><br>` : '';
    return val + '<span class="pend">nominal · sin medir</span>';
  }
  if (/^[−+-]?\d[\d.,]*$/.test(t)) return `<span class="med">${neg(esc(t))}</span>`;
  return ctx.seg(t);
}

function celdaEditable(ctx, texto, linea, col, nombre) {
  const t = texto.trim(), attrs = `contenteditable="plaintext-only" data-linea="${linea}" data-col="${col}" data-orig="${esc(t)}" aria-label="Valor medido de ${esc(nombre)}"`;
  if (numeroDeCelda(t)) return `<span class="med ed" ${attrs}>${neg(esc(t))}</span>`;
  const e = ctx.variables[nombre];
  const nom = e && Number.isFinite(e.valor) ? `${neg(formatear(e.valor, 0))}${e.unidad ? '&nbsp;' + esc(e.unidad) + ' ' : ' '}` : '';
  return `<span class="ed" ${attrs} data-ph="${t === '?' ? 'por medir' : 'valor'}"></span><br><span class="pend">${nom}${t === '?' ? 'por medir' : 'nominal · sin medir'}</span>`;
}

function tablaHTML(ctx, tb) {
  ctx.unidades = unidadesDeTabla(tb);
  const editable = ctx.tablasEdit.has(tb.id) && tb.id, filaMed = editable ? filaMedida(tb) : null;
  const hayMate = (c) => /(?<!\\)\$/.test(c);
  const eqt = tb.filas.some((f) => f.celdas.some(hayMate)) || tb.encabezado.some(hayMate);
  let h;
  if (tb.identificacion) {
    h = `<table class="ident"><tbody>${tb.filas.map((f) => `<tr><th scope="row">${ctx.seg(f.celdas[0] || '')}</th><td${(f.celdas[1] || '').trim() === '::: campo :::' ? ` contenteditable="plaintext-only" aria-label="${esc(f.celdas[0] || '')}"></td>` : `>${celdaHTML(ctx, f.celdas[1] || '', '')}</td>`}</tr>`).join('')}</tbody></table>`;
  } else {
    const cab = tb.encabezado.length ? `<thead><tr>${tb.encabezado.map((c, k) => `<th${k === 0 ? ' class="l"' : ''}>${ctx.seg(c)}</th>`).join('')}</tr></thead>` : '';
    const cuerpo = tb.filas.map((f) => {
      const tot = /^total/i.test((f.celdas[0] || '').trim());
      return `<tr${tot ? ' class="tot"' : ''}>${f.celdas.map((c, k) => {
        if (k === 0) return `<th class="l" scope="row">${ctx.seg(c)}</th>`;
        if (editable && f === filaMed) return `<td>${celdaEditable(ctx, c, f.linea, k, tb.encabezado[k] || '')}</td>`;
        const eq = hayMate(c);
        return `<td${eq ? ' class="eq" style="white-space:nowrap"' : ''}>${celdaHTML(ctx, c, tb.encabezado[k] || '')}</td>`;
      }).join('')}</tr>`;
    }).join('');
    h = `<table class="grid${eqt ? ' eqt' : ''}">${cab}<tbody>${cuerpo}</tbody></table>`;
  }
  ctx.unidades = new Set();
  return h + (tb.pie ? `<div class="cap"${tb.id ? ` id="${esc(tb.id)}"` : ''}>${ctx.seg(tb.pie)}</div>` : '');
}

// ---------- circuitos y figuras ----------
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const unidadElem = (n) => ({ R: 'Ω', V: 'V', I: 'A', C: 'F', L: 'H' }[n[0].toUpperCase()] || '');
const fmtValor = (e) => {
  const m = String(e.valorTexto).trim().match(/^([\d.]+(?:e[+-]?\d+)?)\s*(meg|[kKMmunpµ])?/i);
  const pref = m && m[2] ? (m[2].toLowerCase() === 'meg' ? 'M' : m[2] === 'u' ? 'µ' : m[2]) : '';
  return m ? `${m[1]} ${pref}${unidadElem(e.nombre)}` : String(e.valorTexto);
};

function valorSonda(ctx, s, esc_) {
  const e = ctx.variables[`${s.nombre}@${esc_}`];
  if (!e || !Number.isFinite(e.valor)) return '—';
  return `${neg(formatear(e.valor, 3))}${e.unidad ? ' ' + e.unidad : ''}`;
}

function grafoSVG(ctx, c, escenario) {
  const nodos = [...c.nodos].sort((a, b) => (/^(gnd|0)$/i.test(a) ? -1 : /^(gnd|0)$/i.test(b) ? 1 : 0));
  const W = 900, cx = 450, cy = 190, R = 130;
  const pos = {};
  nodos.forEach((n, k) => { const a = (Math.PI / 2) + (2 * Math.PI * k) / nodos.length; pos[n] = [cx + R * 1.8 * Math.cos(a), cy + R * Math.sin(a)]; });
  const usados = {};
  let g = '';
  for (const e of c.elementos) {
    if (!e.nodos) continue;
    const [a, b] = e.nodos.map((n) => pos[n]);
    const key = [...e.nodos].sort().join('|'); const k = (usados[key] = (usados[key] ?? -1) + 1);
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 26;
    const mx = (a[0] + b[0]) / 2 - (dy / len) * off, my = (a[1] + b[1]) / 2 + (dx / len) * off;
    const txt = `${e.nombre} · ${fmtValor(e)}`;
    g += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="#33415c" stroke-width="2"/>`;
    g += `<rect x="${(mx - txt.length * 4.1).toFixed(1)}" y="${(my - 11).toFixed(1)}" width="${(txt.length * 8.2).toFixed(1)}" height="22" rx="5" fill="#fff" stroke="#8ea9c8"/><text x="${mx.toFixed(1)}" y="${(my + 5).toFixed(1)}" text-anchor="middle" font-size="13" fill="#1f3f66">${esc(txt)}</text>`;
  }
  for (const n of nodos) g += `<circle cx="${pos[n][0].toFixed(1)}" cy="${pos[n][1].toFixed(1)}" r="5" fill="#33415c"/><text x="${(pos[n][0] + 9).toFixed(1)}" y="${(pos[n][1] - 9).toFixed(1)}" font-size="13" font-style="italic" fill="#5b6573">${esc(/^(gnd|0)$/i.test(n) ? 'GND' : n)}</text>`;
  const filas = Math.ceil(c.sondas.length / 2);
  let leyenda = '';
  c.sondas.forEach((s, k) => {
    const x = k % 2 ? 470 : 30, y = 372 + Math.floor(k / 2) * 24;
    const nom = valorSonda(ctx, s, 'nominal'), med = valorSonda(ctx, s, 'medido');
    leyenda += `<g class="probe"><text x="${x}" y="${y}" font-size="14" fill="#1c2430"><tspan font-weight="700" fill="#1f4e79">${esc(s.nombre)}</tspan>  <tspan fill="#5b6573">${esc(s.medida)}</tspan> = <tspan class="pv" data-nom="${esc(nom)}" data-med="${esc(med)}">${esc(escenario === 'medido' ? med : nom)}</tspan></text></g>`;
  });
  const H = 372 + filas * 24 + 10;
  return `<svg class="fig-main" viewBox="0 0 ${W} ${H}" role="img" aria-label="Circuito ${esc(c.id)} (esquema automático)" font-family="Carlito,Calibri,Segoe UI,Arial,sans-serif">${g}${leyenda}</svg>`;
}

function esquemaSVG(ctx, c, escenario, sufijo) {
  const crudo = ctx.esquemas[c.id];
  if (!crudo) return grafoSVG(ctx, c, escenario);
  const porNombre = Object.fromEntries(c.sondas.map((x) => [norm(x.nombre), x]));
  let s = String(crudo).replace(/\bid="([\w-]+)"/g, `id="$1-${sufijo}"`).replace(/aria-labelledby="([^"]+)"/g, (m, a) => `aria-labelledby="${a.split(/\s+/).map((x) => x + '-' + sufijo).join(' ')}"`);
  // Entre el nombre y la lectura puede ir texto plano (flecha de corriente o « = »); se conserva.
  s = s.replace(/(<tspan[^>]*>)([^<]+)(<\/tspan>[^<]*<tspan class="pv" data-nom=")([^"]*)(" data-med=")([^"]*)(">)[^<]*<\/tspan>/g, (m, a, nom, b, n, c2, d) => {
    const sonda = porNombre[norm(nom)];
    if (sonda) { const vn = valorSonda(ctx, sonda, 'nominal'), vm = valorSonda(ctx, sonda, 'medido'); if (vn !== '—') n = vn; if (vm !== '—') d = vm; }
    return `${a}${nom}${b}${n}${c2}${d}">${escenario === 'medido' ? d : n}</tspan>`;
  });
  return s;
}

function estadoSim(ctx, c) {
  const s = ctx.sim[c.id];
  if (!s) return 'sin simular';
  if (s.estado === 'ejecutando') return s.mensaje || 'Simulando…';
  if (s.estado === 'error') return 'Error: ' + s.mensaje;
  return `${s.motor} · ${c.analisis.toUpperCase()} ${s.hora}`;
}
const botonSim = (ctx, c) => `<span class="simbar"><button type="button" class="sim-btn" data-sim="${esc(c.id)}">↻ Simular</button><span class="sim-est" aria-live="polite">${esc(estadoSim(ctx, c))}</span></span>`;

function figuraHTML(ctx, doc, b, num) {
  const c = doc.circuitos.find((x) => x.id === b.circuitoId);
  if (!c && !b.imagen) return `<p class="pendv">Figura sin circuito</p>`;
  const esc_ = b.escenario || 'nominal';
  const tieneMedido = c && c.escenarios.some((e) => e.nombre === 'medido');
  const seg = tieneMedido ? `<span class="seg" role="group" aria-label="Escenario de simulación"><button type="button" aria-pressed="${esc_ !== 'medido'}" data-esc="nominal">Nominal</button><button type="button" aria-pressed="${esc_ === 'medido'}" data-esc="medido">Valores medidos</button></span>` : '<span></span>';
  const cuerpo = b.imagen ? `<img src="${esc(b.imagen)}" alt="${esc(b.alt)}" style="max-width:100%">` : ['ac', 'tran'].includes(b.analisis) ? `<p class="pendv">Captura ${esc(b.analisis)} pendiente. Consulte las medidas en las tablas.</p>` : esquemaSVG(ctx, c, esc_, 'f' + num);
  return `<figure class="fig" aria-label="${esc(b.alt)}"><div class="fig-head">${seg}${c ? botonSim(ctx, c) : ''}<span class="snap">${b.modo === 'captura-viva' ? 'Captura viva' : 'Captura congelada'}</span></div><div class="fig-body">${cuerpo}</div><figcaption class="cap">${inline(b.alt)}.${b.pie ? ' ' + ctx.seg(b.pie) : ''}<span class="print-medido"> Lecturas con los valores medidos.</span></figcaption></figure>`;
}

function colorearCodigo(t) {
  return esc(t).split('\n').map((l) => l.replace(/((?:%|#|\/\/).*)$/, '<span class="c">$1</span>')).join('\n');
}

function codigoHTML(ctx, b) {
  const indice = (ctx.codigos || []).indexOf(b) + 1;
  const titulo = `A.${indice} · ${b.nombre || 'Cálculo'}`;
  const resultados = b.produce.length ? `<table class="grid resultados"><thead><tr><th class="l">${ctx.t('variable')}</th><th>${ctx.t('value')}</th><th>${ctx.t('unit')}</th></tr></thead><tbody>${b.produce.map((v) => { const x = ctx.variables[v]; return `<tr><th class="l">${esc(v)}</th><td>${x && Number.isFinite(x.valor) ? esc(neg(formatear(x.valor, x.cifras ?? 3))) : '—'}</td><td>${esc(x?.unidad || '')}</td></tr>`; }).join('')}</tbody></table>` : `<p>${ctx.t('noProducedVariables')}</p>`;
  const nombre = b.lenguaje === 'octave' ? 'Octave' : b.lenguaje === 'python' ? 'Python' : b.lenguaje;
  const salida = ctx.salidas[b.nombre];
  const pantalla = `<details class="calc"${b.pliega ? '' : ' open'}><summary><span class="car" aria-hidden="true">▸</span> Cálculo en ${esc(nombre)} · ${b.codigo.split('\n').length} líneas · ${b.ejecuta ? 'ejecutable' : 'solo lectura'}<span class="cs">${esc(b.nombre || 'sin nombre')}</span></summary><div class="cb"><pre class="code">${colorearCodigo(b.codigo)}</pre>${b.produce.length ? `<div class="out-l">Produce</div><pre class="out">${esc(b.produce.join(', '))}</pre>` : ''}${salida ? `<div class="out-l">Salida</div><pre class="out">${esc(salida)}</pre>` : ''}</div></details>`;
  return `${pantalla}<div class="calc-print-ref">Cálculo ${esc(titulo)}: ver ${ctx.t('calculationAppendix')}.</div><section class="calc-print"><h3>${esc(titulo)}</h3><pre class="code">${b.codigo.split('\n').map((l, i) => `<span class="code-line"><i>${i + 1}</i>${colorearCodigo(l) || ' '}</span>`).join('')}</pre><h4>${ctx.t('results')}</h4>${resultados}</section>`;
}

function circuitoHTML(ctx, b) {
  const c = b.circuito;
  const esc_ = c.escenarios.map((e) => e.nombre).join(' · ') || 'nominal';
  const nodo = (e, i) => e.nodos?.[i] || '—';
  const medido = c.escenarios.some((e) => e.nombre === 'medido');
  const filas = c.elementos.map((e) => { const m = ctx.variables[`${e.nombre}@medido`] || ctx.variables[`${e.nombre}:med`]; return `<tr><th class="l">${esc(e.nombre)}</th><td>${esc(nodo(e, 0))}</td><td>${esc(nodo(e, 1))}</td><td>${esc(fmtValor(e))}</td>${medido ? `<td>${m && Number.isFinite(m.valor) ? `${esc(formatear(m.valor, 3))}${m.unidad ? ` ${esc(m.unidad)}` : ''}` : '—'}</td>` : ''}</tr>`; }).join('');
  const sondas = c.sondas.map((s) => `<li><b>${esc(s.nombre)}</b> · ${esc(s.medida)} · ${esc(s.dir || s.ref || '—')}</li>`).join('');
  const pantalla = `<details class="calc"><summary><span class="car" aria-hidden="true">▸</span> Circuito ${esc(c.id)} · análisis ${esc(c.analisis)} · ${c.elementos.length} elementos<span class="cs">${esc(esc_)}</span></summary><div class="cb">${botonSim(ctx, c)}<pre class="code">${colorearCodigo(b.codigo)}</pre></div></details>`;
  return `${pantalla}<section class="calc-print circuito-print"><h3>A.0 · Netlist del circuito ${esc(c.id)}</h3><table class="grid"><thead><tr><th class="l">Elemento</th><th>Nodo +</th><th>Nodo −</th><th>Valor nominal</th>${medido ? '<th>Valor medido</th>' : ''}</tr></thead><tbody>${filas}</tbody></table><h4>Sondas</h4><ul>${sondas}</ul></section>`;
}

// ---------- desarrollo ----------
const circulado = (n) => (n >= 1 && n <= 20 ? String.fromCodePoint(0x2460 + n - 1) : `(${n})`);
const eqHTML = (ctx, t) => `<div class="eqc">${ctx.seg(t.includes('$') ? t : `$$${t}$$`)}</div>`;
const subInner = (nombre) => latexAMathML(nombre.replace(/^([A-Za-z]+)(\d+)$/, '$1_{$2}')).replace(/^<math[^>]*><mrow>|<\/mrow><\/math>$/g, '');
const sub = (nombre) => `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${subInner(nombre)}</mrow></math>`;

function desarrolloHTML(ctx, doc, b) {
  const c = doc.circuitos.find((x) => x.id === b.circuito);
  const parte = (tipo) => b.items.filter((i) => i.tipo === tipo);
  const fig = c ? `<figure class="dev-fig">${esquemaSVG(ctx, c, 'nominal', 'd' + b.n)}<figcaption>Circuito de la figura ${b.n}</figcaption></figure>` : '';
  let izq = '';
  for (const r of parte('ramas')) izq += `<div class="srow"><div class="sl">Corrientes de rama</div><div class="sc cols2">${r.ramas.map((x) => `<div class="c4"><b>${sub(x.corriente)}</b><span>${esc(x.sonda)}${x.detalle ? ' · ' + esc(x.detalle) : ''}</span></div>`).join('')}</div></div>`;
  for (const l of parte('lck')) izq += `<div class="srow"><div class="sl">LCK en el nodo ${esc(l.id)}</div><div class="sc">${eqHTML(ctx, l.ecuacion)}</div></div>`;
  let ancho = '';
  for (const l of parte('lkv')) ancho += `<div class="srow"><div class="sl">Lazo ${esc(l.id)}<small>${esc(l.elementos)}</small></div><div class="sc eqc">${ctx.seg(l.ecuacion.includes('$') ? l.ecuacion : `$$${l.ecuacion}$$`)}</div></div>`;
  for (const s of parte('sistema')) {
    const vec = (arr, u = '') => `<mrow><mo>[</mo><mtable>${arr.map((x) => `<mtr><mtd>${typeof x === 'number' ? `<mn>${x < 0 ? '−' + Math.abs(x) : x}</mn>${u ? `<mtext>&#8239;${u}</mtext>` : ''}` : `<mi>${esc(x)}</mi>`}</mtd></mtr>`).join('')}</mtable><mo>]</mo></mrow>`;
    const incs = s.incognitas.map((n) => subInner(n));
    const mat = `<mrow><mo>[</mo><mtable>${s.matriz.map((f) => `<mtr>${f.map((x) => `<mtd><mn>${x < 0 ? '−' + Math.abs(x) : x}</mn></mtd>`).join('')}</mtr>`).join('')}</mtable><mo>]</mo></mrow>`;
    const col = `<mrow><mo>[</mo><mtable>${incs.map((x) => `<mtr><mtd>${x}</mtd></mtr>`).join('')}</mtable><mo>]</mo></mrow>`;
    const rhs = vec(s.rhs, 'V').replace(/<mn>0<\/mn>/g, '<mn>0</mn>');
    const sol = s.incognitas.map((n) => ctx.variables[n]);
    const completa = sol.every((x) => x && Number.isFinite(x.valor));
    const solMath = completa ? `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${col}<mo>=</mo>${vec(sol.map((x) => Number(x.valor.toFixed(3))))}<mtext>&#8239;${esc(sol[0].unidad || '')}</mtext></mrow></math>` : '';
    ancho += `<div class="srow"><div class="sl">Sistema matricial<small>${esc(s.nota)}</small></div><div class="sc sys"><div class="eqc c"><math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${mat}<mo>·</mo>${col}<mo>=</mo>${rhs}</mrow></math></div>${solMath ? `<div class="eqc c">${solMath}</div>` : `<p class="note">Solución pendiente: ${s.resuelve ? 'ejecute la celda «' + esc(s.resuelve) + '»' : 'sin celda de resolución'}.</p>`}</div></div>`;
  }
  let cont = '';
  for (const o of parte('ohm')) {
    cont += `<div class="srow"><div class="sl">Ley de Ohm: tensiones</div><div class="sc cols6">${o.elementos.map((n) => {
      const e = c && c.elementos.find((x) => x.nombre === n);
      return `<div class="c6">${sub(`V_{${n}}`)}<span class="d">${e ? esc(fmtValor(e)) : ''}</span><b>${ctx.renderVivo({ k: 'var', clave: `V(${n})`, escenario: '', origen: 'calc', unidad: 'V', cifras: 3 })}</b></div>`;
    }).join('')}</div></div>`;
  }
  for (const o of parte('lck-nodos')) {
    cont += `<div class="srow"><div class="sl">Comprobación de LCK</div><div class="sc cols3">${o.nodos.map((n) => `<div class="c3"><h5>Nodo ${esc(n)}</h5><p>Suma = ${ctx.renderVivo({ k: 'formula', fn: 'suma', arg: 'lck' + n, unidad: 'mA', cifras: 3 })}</p></div>`).join('')}</div></div>`;
  }
  for (const o of parte('caracteristicas')) {
    if (!c) continue;
    const prev = ctx.unidades; ctx.unidades = new Set();
    const celda = (clave, u, cif) => ctx.renderVivo({ k: 'var', clave, escenario: '', origen: 'calc', unidad: u, cifras: cif });
    ctx.unidades = new Set(['V', 'mA', 'W']);
    const filas = c.elementos.map((e) => `<tr><th class="l" scope="row">${esc(e.nombre)}</th><td>${e.nombre[0] === 'R' ? esc(String(e.valor)) : '—'}</td><td>${celda(`V(${e.nombre})`, 'V', 3)}</td><td>${celda(`I(${e.nombre})`, 'mA', 3)}</td><td>${celda(`P(${e.nombre})`, 'W', 4)}</td></tr>`).join('');
    ctx.unidades = prev;
    cont += `<div class="srow"><div class="sl">Características eléctricas</div><div class="sc"><table class="grid mini"><thead><tr><th class="l">Elemento</th><th>Resistencia (Ω)</th><th>Tensión (V)</th><th>Corriente (mA)</th><th>Potencia (W)</th></tr></thead><tbody>${filas}</tbody></table></div></div>`;
  }
  for (const o of parte('reduccion')) cont += `<div class="srow"><div class="sl">Reducción equivalente</div><div class="sc"><p class="note">Terminales ${esc(o.atributos.terminales || '?')}: reducción serie/paralelo pendiente de conectar con el laboratorio.</p></div></div>`;
  return `<div class="dev-box"><span class="num" aria-label="Circuito ${b.n}">${circulado(b.n)}</span><div class="dev-grid">${fig}<div class="dev-steps">${izq}</div></div>${ancho ? `<div class="dev-wide" style="border-top:1px solid var(--grid)">${ancho}</div>` : ''}${cont}</div>`;
}

// ---------- portada ----------
function portadaHTML(doc, ctx) {
  const p0 = doc.meta.portada;
  const p = typeof p0 === 'string' ? { plantilla: p0 } : p0 || {};
  // Fuera de «reporte-practica» no hay «Práctica #»: el título es el de la portada o el del primer «#» del documento.
  const esPractica = (doc.meta.plantilla === undefined || doc.meta.plantilla === '' ? 'reporte-practica' : String(doc.meta.plantilla)) === 'reporte-practica';
  const h1 = (doc.bloques.find((b) => b.tipo === 'titulo' && b.nivel === 1) || {}).texto || '';
  const titulo = p.titulo !== undefined && p.titulo !== '' ? String(p.titulo) : h1.replace(/\{\{[^}]*\}\}|\$[^$]*\$/g, '').trim();
  const imp = portadaImportada(doc.meta, ctx.portadas);
  if (imp) return `<section class="page cover imp" aria-label="Portada" data-plantilla="importada" data-archivo="${esc(imp.nombre)}">${llenarPortada(imp.html, camposDePortada(esPractica || !titulo ? p : { ...p, titulo }))}</section>`;
  const ed = (txt, ph) => `<span contenteditable="plaintext-only" data-ph="${esc(ph)}">${esc(txt ?? '')}</span>`;
  const [u1, u2] = p.unidad ? String(p.unidad).split(/\s+en\s+/) : [];
  // Portada en inglés con «idioma: en» en el front matter (por omisión, español).
  const en = String(doc.meta?.idioma ?? p.idioma ?? '').toLowerCase().startsWith('en');
  const dic = textosDe(doc);
  const L = en ? { practica: dic.labReport, profesor: dic.professor, profesora: dic.professorFemale, fecha: (f) => texto(dic, 'cityDate', { date: f }) } : { practica: dic.labReport, profesor: dic.professor, profesora: dic.professorFemale, fecha: (f) => texto(dic, 'cityDate', { date: f }) };
  const cabeza = esPractica
    ? `<h1 class="cv-title">${L.practica}${p.numero !== undefined && p.numero !== '' ? ' #' + esc(p.numero) : ''}</h1>
<p class="cv-sub">${ed(p.subtitulo, 'Subtítulo de la práctica')}</p>`
    : `<h1 class="cv-title doc">${ed(titulo, 'Título del trabajo')}</h1>
<p class="cv-sub">${ed(p.subtitulo, 'Subtítulo')}</p>`;
  if (p.plantilla === 'duenio') return `<section class="page cover duenio" aria-label="Portada" data-plantilla="duenio"><div class="cv-column">
<div class="logos"><div class="logo" data-logo="upiita"></div><div class="logo" data-logo="ipn"></div></div>
<div class="cv-gap cv-gap-first"></div><div class="cv-heading">${cabeza}</div>
<div class="cv-gap"></div><div class="cv-mid"><div>${ed(p.grupo, 'Grupo')} – ${ed(p.curso ?? p.materia, 'Curso')}</div>${String(p.alumno ?? '').split(';').map((x) => `<div>${ed(x.trim(), 'Nombre del alumno')}</div>`).join('')}<div>${p.profesor ? `${L.profesor}: ${ed(p.profesor, 'Nombre del profesor')}` : `${L.profesora}: ${ed(p.profesora, 'Nombre de la profesora')}`}</div></div>
<div class="cv-gap"></div><div class="cv-low"><div>${ed(p.carrera, 'Nombre de la carrera')}</div><div>${u2 ? `${esc(u1)} en<br>${esc(u2)}` : esc(p.unidad || '') || 'Unidad Profesional Interdisciplinaria en<br>Ingeniería y Tecnologías Avanzadas'}</div></div>
<div class="cv-gap cv-gap-last"></div><div class="cv-date">${L.fecha(ed(p.fecha, 'fecha'))}</div></div></section>`;
  return `<section class="page cover" aria-label="Portada" data-plantilla="${esc(p.plantilla || 'clasica-upiita')}"><div class="logos"><div class="logo">logo<br>UPIITA</div><div class="logo">logo<br>IPN</div></div>
${cabeza}
<div class="cv-mid"><div>${ed(p.grupo, 'Grupo')} – ${ed(p.curso ?? p.materia, 'Curso')}</div>${String(p.alumno ?? '').includes(';') ? String(p.alumno).split(';').map((x) => `<div>${ed(x.trim(), 'Nombre del alumno')}</div>`).join('') : `<div>${ed(p.alumno, 'Nombre del alumno')}</div>`}<div>${p.profesor ? `${L.profesor}: ${ed(p.profesor, 'Nombre del profesor')}` : `${L.profesora}: ${ed(p.profesora, 'Nombre de la profesora')}`}</div></div>
<div class="cv-low"><div>${ed(p.carrera, 'Nombre de la carrera')}</div><div>${u2 ? `${esc(u1)} en<br>${esc(u2)}` : esc(p.unidad || '') || 'Unidad Profesional Interdisciplinaria en<br>Ingeniería y Tecnologías Avanzadas'}</div></div>
<div class="cv-date">${L.fecha(ed(p.fecha, 'fecha'))}</div></section>`;
}

// ---------- bloques → [{html, peso, tipo}] ----------
function bloqueHTML(ctx, doc, b, st) {
  const largo = (t) => Math.ceil(String(t).replace(/\$[^$]*\$|\{\{[^}]*\}\}/g, 'xxxxx').length / 100);
  switch (b.tipo) {
    case 'titulo': {
      if (b.nivel === 1) return { html: `<h1 class="t">${ctx.seg(b.texto)}</h1>${b.subtitulo ? `<p class="sub">${ctx.seg(b.subtitulo)}</p>` : ''}`, peso: b.subtitulo ? 1.1 : 0.8, titulo: true };
      if (b.nivel === 2) return { html: `<h2>${ctx.seg(b.texto)}</h2>`, peso: 0.65, titulo: true, salto: /^anexo/i.test(b.texto) };
      return { html: `<h${Math.min(b.nivel + 1, 4)}>${ctx.seg(b.texto)}</h${Math.min(b.nivel + 1, 4)}>`, peso: 0.5, titulo: true };
    }
    case 'referencias': return referenciasHTML(ctx);
    case 'parrafo':
      if (b.manual) return referenciasManuales(ctx, b, b.texto.split('\n'));
      return { html: `<p>${ctx.seg(b.texto)}</p>`, peso: largo(b.texto) * 0.2 + 0.14 };
    case 'lista': {
      if (b.manual) return referenciasManuales(ctx, b, b.items.map((i) => i.texto));
      const tag = b.ordenada ? 'ol' : 'ul';
      return { html: `<${tag} class="lit"${b.ordenada && b.inicio > 1 ? ` start="${b.inicio}"` : ''}>${b.items.map((i) => `<li>${ctx.seg(i.texto)}</li>`).join('')}</${tag}>`, peso: b.items.reduce((a, i) => a + largo(i.texto) * 0.2 + 0.12, 0.1) };
    }
    case 'tabla': {
      const rows = b.filas.length, color = b.filas.some((f) => f.celdas.some((c) => /\{\{color:/.test(c)));
      return { html: tablaHTML(ctx, b), peso: 0.35 + rows * (b.identificacion ? 0.38 : 0.32) + (color ? 0.3 : 0) + (b.pie ? 0.3 : 0) };
    }
    case 'circuito': return { html: circuitoHTML(ctx, b), peso: 0.45 };
    case 'figura': { st.fig++; return { html: figuraHTML(ctx, doc, b, st.fig), peso: 4.9 }; }
    case 'codigo': return { html: codigoHTML(ctx, b), peso: b.pliega ? 0.45 : 0.5 + b.codigo.split('\n').length * 0.2 };
    case 'campo': return { html: '<div contenteditable="plaintext-only" class="ans" aria-label="Campo editable"></div>', peso: 0.5 };
    case 'respuesta': {
      const alto = String(b.atributos.alto || '');
      const h = parseFloat(alto) || 0;
      return { html: b.nombre === 'respuesta' && b.texto ? `<div class="respuesta-texto"><b>Respuesta.</b> ${ctx.seg(b.texto)}</div>` : h ? `<div class="concl respuesta-lineas" contenteditable="plaintext-only" aria-label="Respuesta" style="min-height:${esc(alto)}"></div>` : '<div class="ans respuesta-lineas" contenteditable="plaintext-only" aria-label="Respuesta"></div>', peso: h ? h + 0.3 : 0.9 };
    }
    case 'contenedor': {
      if (b.nombre === 'requisito') return { html: `<div class="req">${ctx.seg(b.texto)}</div>`, peso: largo(b.texto) * 0.2 + 0.45 };
      if (b.nombre === 'respuesta') return { html: `<div class="respuesta-texto"><b>Respuesta.</b> ${ctx.seg(b.texto)}</div>`, peso: largo(b.texto) * 0.2 + 0.4 };
      return { html: `<div class="req">${ctx.seg(b.texto)}</div>`, peso: largo(b.texto) * 0.2 + 0.45 };
    }
    case 'paso': {
      const c = b.campos || {}, a = b.atributos || {};
      const get = (k, d = '') => esc(c[k] ?? d);
      const circuito = String(c.circuito || a.circuito || '');
      const dibujo = circuito ? `<img class="paso-circuito" src="${esc(circuito)}" alt="${get('alt', 'Circuito del paso')}" loading="lazy">` : '';
      const logMin=Math.log10(Number(a.min||100)),logMax=Math.log10(Number(a.max||1000000)),logStart=Math.log10(Number(a.inicio||a.min||100));
      const acciones = b.paso === 'grafica' ? `<p>${get('pregunta')}</p><label>${get('variable','AOL')} <input data-role="slider" type="range" min="${logMin}" max="${logMax}" value="${logStart}" step="0.01" aria-label="${get('variable','AOL')}"><output></output></label><label>Parámetros <input data-role="parametros" value="${get('parametros','R1=1kΩ, Rf=10kΩ, Vin=0.5V')}" readonly></label><div class="paso-grafica" data-role="grafica" aria-label="Gráfica de la respuesta"></div><p>Ganancia cerrada: <output class="paso-valor" data-role="ganancia"></output> · Diferencia entre entradas: <output class="paso-valor" data-role="diferencia"></output></p><button type="button" class="btn" data-action="confirmar">Confirmar variables</button>`
        : b.paso === 'mover' ? `<label>${get('control','AOL')} <input data-role="slider" type="range" min="${logMin}" max="${logMax}" value="${logStart}" step="0.01" aria-label="Ganancia de lazo abierto"><output></output></label><p>Ganancia de lazo abierto: <output class="paso-valor" data-role="aol"></output> · Diferencia entre entradas: <output class="paso-valor" data-role="diferencia"></output></p><p>${get('pregunta')}</p><label>Voltaje en vm (V) <input data-role="respuesta" aria-label="Voltaje en el nodo inversor"></label><button type="button" class="btn" data-action="responder" disabled>Responder</button>`
        : b.paso === 'predecir' ? `<label>Predicción (V) <input data-role="respuesta" aria-label="Predicción de voltaje" inputmode="decimal" type="number" step="any" required></label><button type="button" class="btn" data-action="simular">Enviar y simular</button><div class="paso-comparacion" data-role="comparacion" hidden><p>Tu predicción: <output data-role="prediccion"></output> V · Salida simulada: <output data-role="salida"></output> V</p><div class="paso-grafica" data-role="grafica" aria-label="Gráfica de predicción y simulación"></div></div>`
        : b.paso === 'derivar' ? `<math-field data-role="respuesta" aria-label="Expresión de ganancia" virtual-keyboard-mode="onfocus"></math-field><button type="button" class="btn" data-action="responder">Comprobar expresión</button>`
        : `<p>${get('pregunta')}</p><button type="button" class="btn" data-action="medir">Medir nodos</button><div data-role="medidas"></div><label>Componente con falla <select data-role="respuesta">${String(c.opciones || 'Rf abierta|Exceso de ganancia').split('|').map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><button type="button" class="btn" data-action="responder">Comprobar</button>`;
      const pasoId = String(a.id || `paso-${b.linea}`);
      const ecuacion=c.ecuacion?ctx.seg(`$${c.ecuacion}$`):'';
      const diagnosticos=b.paso==='derivar'?`<details data-role="pista-1"><summary>Pista 1</summary><p>Aplica la ley de corrientes de Kirchhoff en el nodo inversor y usa la corriente de entrada ideal nula.</p></details><details data-role="pista-2" hidden><summary>Pista 2</summary><p>Con realimentación negativa y operación lineal, vm≈0. Iguala (vin−vm)/R1 con (vm−vout)/Rf.</p></details>`:'';
      const gated=['predecir','derivar'].includes(b.paso);
      return { html: `<section class="paso-interactivo" data-paso="${esc(b.paso)}" data-id="${esc(pasoId)}" data-gated="${gated}" data-config="${esc(JSON.stringify({...a,...c}))}"><h3>${get('titulo', b.paso)}</h3>${get('texto') ? `<p>${get('texto')}</p>` : ''}${dibujo}${ecuacion?`<p class="paso-ecuacion">${ecuacion}</p>`:''}<div class="paso-controles">${acciones}</div><p class="paso-estado" role="status" aria-live="polite"></p>${diagnosticos}<details data-role="solucion"${gated?' hidden':''}><summary>Ver solución completa</summary><div>${get('solucion')}</div></details>${get('pista') ? `<details><summary>Pista</summary><p>${get('pista')}</p></details>` : ''}</section>`, peso: 2.1 };
    }
    case 'laboratorio': {
      const id = String(b.atributos.id || '');
      if (!/^[a-z0-9-]+$/.test(id)) return { html: '<p>Identificador de laboratorio inválido.</p>', peso: 0.3 };
      return { html: `<div class="req bloque-laboratorio" data-laboratorio="${esc(id)}"><button class="sim-btn" type="button" data-abrir-laboratorio="${esc(id)}">Abrir en el laboratorio</button><span role="status"></span></div>`, peso: 0.4 };
    }
    case 'estudio': {
      const preguntas = String(b.atributos.preguntas || '').split(',').filter(x => /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(x));
      const tarjetas = String(b.atributos.tarjetas || '').split(',').filter(x => /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(x));
      return { html: `<section class="req bloque-estudio" data-preguntas="${esc(preguntas.join(','))}" data-tarjetas="${esc(tarjetas.join(','))}"><p class="estudio-aviso" role="status">Cargando actividad de estudio…</p><div class="estudio-contenido"></div></section>`, peso: 1.4 };
    }
    case 'desarrollo': return { html: desarrolloHTML(ctx, doc, b), peso: 4.8 + b.items.filter((i) => ['lkv', 'ohm', 'caracteristicas', 'lck-nodos'].includes(i.tipo)).length * 0.8 };
    default: return { html: '', peso: 0 };
  }
}

const CAPACIDAD = 8.7;
const aPulgadas = (v) => { const m = String(v).match(/^([\d.]+)(cm|mm|in|pt)$/); return m ? Number(m[1]) / { cm: 2.54, mm: 25.4, in: 1, pt: 72 }[m[2]] : 0; };
/** Capacidad estimada de una hoja (unidades de peso): menos con letra o interlineado mayores y con márgenes más anchos. */
export function capacidadPagina(estilo) {
  if (!estilo) return CAPACIDAD;
  const util = Math.max(3, 11 - aPulgadas(estilo.margenes.sup) - aPulgadas(estilo.margenes.inf));
  const densidad = (estilo.tamanoPt * estilo.interlineado) / (10.5 * 1.45);
  return CAPACIDAD * (util / (11 - 0.85 - 1)) / densidad;
}
function paginar(items, capacidad = CAPACIDAD) {
  const paginas = [[]]; let usado = 0; let cola = [];
  const flush = (extra) => {
    const total = cola.reduce((a, x) => a + x.peso, 0) + extra.peso;
    if (usado > 0 && usado + total > capacidad) { paginas.push([]); usado = 0; }
    paginas[paginas.length - 1].push(...cola, extra); usado += total; cola = [];
  };
  for (const it of items) {
    if (it.salto && usado > 0) { paginas.push([]); usado = 0; }
    if (it.titulo) { cola.push(it); continue; }
    flush(it);
  }
  if (cola.length) { paginas[paginas.length - 1].push(...cola); }
  return paginas.filter((p) => p.length);
}

/** Variables CSS en línea del estilo de página (ver ESTILOS: .documento.con-estilo). */
function atributosEstilo(estilo) {
  const m = estilo.margenes;
  const v = { '--doc-fuente': estilo.pila, '--doc-tam': `${estilo.tamanoPt}pt`, '--doc-inter': String(estilo.interlineado), '--doc-alin': estilo.alineacion === 'justificada' ? 'justify' : 'left', '--doc-sangria': estilo.sangria, '--doc-m-sup': m.sup, '--doc-m-inf': m.inf, '--doc-m-izq': m.izq, '--doc-m-der': m.der };
  return ` class="documento con-estilo" lang="es" style="${esc(Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';'))}"`;
}

/**
 * Árbol → HTML del documento (secciones .page dentro de .documento).
 * opciones: {variables, esquemas:{idCircuito:svg}, salidas:{celda:texto}}
 */
export function renderDocumento(doc, opciones = {}) {
  opciones = { ...opciones, textos: textosDe(doc) };
  opciones = { ...opciones, codigos: doc.codigos };
  const ctx = crearCtx({ ...opciones, circuitos: doc.circuitos });
  const st = { fig: 0 };
  if (!opciones.tablasEdit) ctx.tablasEdit = tablasDeEscenarios(doc);
  ctx.entradas = doc.referencias || [];
  ctx.estado = prepararCitas((doc.citas || []).map((c) => `[@${c.clave}]`), ctx.entradas, doc.norma || 'apa');
  const items = doc.bloques.flatMap((b) => bloqueHTML(ctx, doc, b, st));
  const paginas = paginar(items, capacidadPagina(doc.estilo));
  const pie = doc.meta.pie ? ctx.seg(String(doc.meta.pie)) : '';
  const pieCrudo = doc.meta.pie ? String(doc.meta.pie) : '';
  const pieCSS = `"${[...pieCrudo].map((c) => `\\${c.codePointAt(0).toString(16)} `).join('')}"`;
  const hayPortada = !opciones.modoClase && doc.meta.portada !== undefined;
  // En papel los márgenes los aporta @page: una caja de 8.5in dentro del área
  // imprimible haría que Chromium redujera la escala de todo el PDF.
  const margenPortada = hayPortada && doc.meta.portada?.plantilla === 'duenio' && !portadaImportada(doc.meta, ctx.portadas) ? 'margin:1in;' : '';
  let n = 0; // la portada nunca lleva número.
  const hojas = paginas.map((p) => {
    n++;
    return `<section class="page" aria-label="${texto(opciones.textos, 'page', { n })}">${p.map((x) => x.html).join('')}<div class="pg-foot">${pie ? pie + ' · ' : ''}${texto(opciones.textos, 'page', { n })}</div></section>`;
  });
  const anexo = doc.codigos.length || doc.circuitos.length ? `<section class="page anexo"><h2>${texto(opciones.textos, 'calculationAppendix')}</h2>${doc.bloques.filter((b) => b.tipo === 'circuito' || b.tipo === 'codigo').map((b) => b.tipo === 'circuito' ? circuitoHTML(ctx, b) : codigoHTML(ctx, b)).join('')}<div class="pg-foot">${pie}</div></section>` : '';
  return `<style class="print-page-meta">@page{size:letter;margin:2.5cm;@bottom-center{content:${pieCSS} " · " counter(page) " / " counter(pages);font:8pt "Segoe UI",Arial,sans-serif;color:#555} }${hayPortada ? `@page:first{${margenPortada}@bottom-center{content:none} }` : ''}</style><div${doc.estilo ? atributosEstilo(doc.estilo) : ' class="documento"'}>${hayPortada ? portadaHTML(doc, ctx) : ''}${hojas.join('\n')}${anexo}</div>`;
}

/** Documento HTML completo e independiente (para exportar o probar). */
export function paginaCompleta(doc, opciones = {}) {
  const titulo = (doc.bloques.find((b) => b.tipo === 'titulo') || {}).texto || 'Documento AULA-C';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title><style>body{margin:0;background:#e6e8ec}${ESTILOS}</style></head><body>${renderDocumento(doc, opciones)}</body></html>`;
}

/** Cambia los valores de las sondas de las figuras según el escenario (uso en el navegador). */
export function activarEscenarios(raiz) {
  raiz.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('.seg button[data-esc]');
    if (!b) return;
    const fig = b.closest('figure');
    fig.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    fig.querySelectorAll('.pv').forEach((t) => { t.textContent = b.dataset.esc === 'medido' ? t.dataset.med : t.dataset.nom; });
  });
}

// Conserva la relación incluso si el párrafo original es un li y su continuación un p.
// WeakMap evita introducir identificadores o copias del texto en el HTML editable.
const continuaciones = new WeakMap();
const listasPaginadas = new WeakMap();
const ultimasJustificadas = new WeakMap();

/** Repagina con líneas reales, reuniendo primero los cortes de la pasada anterior. */
export function ajustarPaginas(raiz) {
  const hojas = [...raiz.querySelectorAll('.page:not(.cover)')];
  if (!hojas.length) return;
  const doc = hojas[0].ownerDocument;
  const bloques = (h) => [...h.children].filter((x) => !x.matches('.pg-foot'));
  const titulo = (el) => !!el?.matches('h1,h2,h3,h4');
  const pie = hojas[0].querySelector('.pg-foot');
  const base = (pie?.textContent || '').replace(/\s*·?\s*Página \d+$/, '');

  // El orden inverso permite reunir párrafos que ocuparon tres o más hojas.
  for (const p of [...raiz.querySelectorAll('.cont')].reverse()) {
    const parte = continuaciones.get(p);
    if (!parte) continue;
    // extractContents clona solo los antepasados del punto de corte. Se reúnen
    // esas ramas, sin fusionar elementos hermanos que ya eran distintos.
    const reunir = (izq, der, profundidad) => {
      if (profundidad) {
        const a = izq.lastChild, b = der.firstChild;
        reunir(a, b, profundidad - 1); b.remove();
      }
      izq.append(...der.childNodes);
    };
    reunir(parte.origen, p, parte.profundidad);
    parte.origen.normalize();
    p.remove(); continuaciones.delete(p);
  }

  const cola = [], numeros = new Map();
  for (const h of hojas) for (const el of bloques(h)) {
    if (el.matches('ol.lit,ul.lit')) {
      const lista = listasPaginadas.get(el) || el;
      let numero = numeros.get(lista) ?? Number(lista.getAttribute('start') || 1);
      for (const li of [...el.children]) {
        if (li.hasAttribute('value')) numero = Number(li.getAttribute('value'));
        cola.push({ el: li, lista, numero: numero++ });
      }
      numeros.set(lista, numero);
    } else cola.push({ el });
  }
  for (const { el } of cola) {
    const anterior = ultimasJustificadas.get(el);
    if (anterior !== undefined) {
      if (anterior) el.style.setProperty('text-align-last', anterior.valor, anterior.prioridad);
      else el.style.removeProperty('text-align-last');
      if (!el.getAttribute('style')) el.removeAttribute('style');
      ultimasJustificadas.delete(el);
    }
  }
  const modelo = hojas[0].cloneNode(false), pieModelo = pie?.cloneNode(true) || doc.createElement('div');
  pieModelo.className = 'pg-foot';
  hojas.slice(1).forEach((h) => h.remove());
  hojas.length = 1;
  hojas[0].replaceChildren(pieModelo.cloneNode(true));
  let h;
  const preparar = (hoja) => {
    h = hoja;
    // min-height permite crecer. Una carta fija revela el límite aunque desborde.
    // Se conserva también al imprimir: el alto automático puede crecer por el
    // margen del último párrafo y generar una hoja extra solo para el pie.
    hoja.style.height = '11in'; hoja.style.overflow = 'hidden';
  };
  const nueva = () => {
    const sig = modelo.cloneNode(false);
    sig.append(pieModelo.cloneNode(true));
    h.after(sig); hojas.push(sig); preparar(sig);
  };
  preparar(hojas[0]);
  const limite = () => {
    const r = h.getBoundingClientRect(), escala = r.width / h.offsetWidth;
    return Math.min(r.top + (h.clientHeight - parseFloat(getComputedStyle(h).paddingBottom)) * escala,
      h.querySelector('.pg-foot').getBoundingClientRect().top);
  };
  const cabe = (el) => {
    const escala = h.getBoundingClientRect().width / h.offsetWidth;
    let margen = 0;
    for (let a = el; a !== h; a = a.parentElement) margen += parseFloat(getComputedStyle(a).marginBottom) || 0;
    return el.getBoundingClientRect().bottom + margen * escala <= limite() + .5;
  };
  const lineas = (rango) => {
    const rects = [...rango.getClientRects()].filter((r) => r.width > .1 && r.height > .1).sort((a, b) => a.top - b.top);
    const grupos = [];
    for (const r of rects) {
      if (!grupos.some((g) => Math.min(g.bottom, r.bottom) - Math.max(g.top, r.top) > Math.min(g.height, r.height) / 2)) grupos.push(r);
    }
    return grupos;
  };
  const partir = (el) => {
    if (!el.matches('p,li') || el.matches('.ref,.eqc,.req,.dev-box') || el.querySelector('table,figure,details,.eqc,.dev-box,.req,.ref')) return null;
    const rango = doc.createRange(); rango.selectNodeContents(el);
    if (lineas(rango).length <= 3) return null;
    const puntos = [];
    const visitar = (nodo) => {
      if (nodo.nodeType === 3) {
        // No corta espacios inseparables (por ejemplo entre un valor y su unidad).
        for (const m of nodo.data.matchAll(/[ \t\r\n]+/g)) puntos.push({ nodo, offset: m.index + m[0].length });
      } else if (!nodo.matches('math,.v')) [...nodo.childNodes].forEach(visitar);
    };
    [...el.childNodes].forEach(visitar);
    // Busca el último límite de palabra cuya línea completa queda en la hoja.
    let bajo = 0, alto = puntos.length - 1, mejor = -1;
    while (bajo <= alto) {
      const medio = (bajo + alto) >> 1, p = puntos[medio];
      rango.setEnd(p.nodo, p.offset);
      if (lineas(rango).every((r) => r.bottom <= limite() + .5)) { mejor = medio; bajo = medio + 1; }
      else alto = medio - 1;
    }
    const resto = doc.createElement('p');
    for (const a of el.attributes) resto.setAttribute(a.name, a.value);
    resto.classList.add('cont');
    for (; mejor >= 0; mejor--) {
      const p = puntos[mejor];
      rango.setEnd(p.nodo, p.offset);
      if (lineas(rango).length < 2) return null;
      const prefijo = el.cloneNode(false);
      prefijo.append(rango.cloneContents());
      el.before(prefijo);
      const ajusta = cabe(prefijo);
      prefijo.remove();
      if (!ajusta) continue;
      const final = doc.createRange(); final.selectNodeContents(el); final.setStart(p.nodo, p.offset);
      resto.replaceChildren(final.cloneContents());
      h.insertBefore(resto, h.lastElementChild);
      const r = doc.createRange(); r.selectNodeContents(resto);
      const viudas = lineas(r).length;
      resto.remove();
      if (viudas < 2) continue;
      let profundidad = 0;
      for (let a = p.nodo.parentNode; a !== el; a = a.parentNode) profundidad++;
      resto.replaceChildren(final.extractContents());
      continuaciones.set(resto, { origen: el, profundidad });
      if (getComputedStyle(el).textAlign === 'justify') {
        const valor = el.style.getPropertyValue('text-align-last');
        ultimasJustificadas.set(el, valor ? { valor, prioridad: el.style.getPropertyPriority('text-align-last') } : null);
        el.style.textAlignLast = 'justify';
      }
      return resto;
    }
    return null;
  };
  const unidades = new Map(cola.map((u) => [u.el, u]));
  for (let i = 0; i < cola.length; i++) {
    const u = cola[i], el = u.el;
    // Conserva los saltos de anexo que ya introducía el paginador estimado.
    if (el.matches('h2') && /^anexo/i.test(el.textContent) && bloques(h).length) nueva();
    let contenedor = h;
    if (u.lista) {
      let lista = bloques(h).at(-1);
      if (listasPaginadas.get(lista) !== u.lista) {
        lista = u.lista.cloneNode(false);
        if (lista.matches('ol')) lista.setAttribute('start', String(u.numero));
        listasPaginadas.set(lista, u.lista);
        h.insertBefore(lista, h.lastElementChild);
      }
      contenedor = lista; lista.append(el);
    } else h.insertBefore(el, h.lastElementChild);
    if (cabe(el)) continue;
    const resto = partir(el);
    if (resto) { cola.splice(i + 1, 0, { el: resto }); nueva(); continue; }
    el.remove();
    if (contenedor !== h && !contenedor.children.length) contenedor.remove();
    const anteriores = bloques(h);
    if (!anteriores.length || anteriores.every(titulo)) {
      if (contenedor !== h) { h.insertBefore(contenedor, h.lastElementChild); contenedor.append(el); }
      else h.insertBefore(el, h.lastElementChild);
      console.warn('AULA-C: bloque indivisible mayor que el área útil de carta', { pagina: hojas.length, etiqueta: el.tagName, clase: el.className, alto: el.getBoundingClientRect().height });
      // Un objeto más alto que una carta no tiene corte válido. Se deja visible
      // con el diagnóstico, en vez de ocultar datos bajo overflow:hidden.
      h.style.height = 'auto'; h.style.overflow = 'visible';
      if (i + 1 < cola.length) nueva();
      continue;
    }
    const titulos = [];
    while (titulo(anteriores.at(-1))) titulos.unshift(unidades.get(anteriores.pop()));
    titulos.forEach((t) => t.el.remove());
    cola.splice(i, 1, ...titulos, u); i--;
    nueva();
  }
  hojas.filter((hoja) => !bloques(hoja).length).forEach((hoja) => hoja.remove());
  raiz.querySelectorAll('.page:not(.cover)').forEach((p, i) => {
    p.setAttribute('aria-label', `Página ${i + 1}`);
    p.querySelector('.pg-foot').textContent = `${base ? base + ' · ' : ''}Página ${i + 1}`;
  });
}
