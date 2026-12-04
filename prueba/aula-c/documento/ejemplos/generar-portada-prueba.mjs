// Genera ejemplos/portada-prueba.docx: portada SINTÉTICA (texto ficticio, logo PNG generado) para probar el importador.
// Uso: D:/Tools/nodejs/node.exe documento/ejemplos/generar-portada-prueba.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const TABLA = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export const crc32 = (u8) => { let c = 0xffffffff; for (const b of u8) c = TABLA[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** ZIP sin compresión (store). entradas: [[nombre, Uint8Array]] */
export function zipStore(entradas) {
  const partes = [], central = []; let off = 0;
  const enc = new TextEncoder();
  for (const [nombre, datos] of entradas) {
    const nb = enc.encode(nombre), crc = crc32(datos);
    const loc = Buffer.alloc(30); loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(0x0800, 6); loc.writeUInt32LE(crc, 14); loc.writeUInt32LE(datos.length, 18); loc.writeUInt32LE(datos.length, 22); loc.writeUInt16LE(nb.length, 26);
    partes.push(loc, nb, Buffer.from(datos));
    const ce = Buffer.alloc(46); ce.writeUInt32LE(0x02014b50, 0); ce.writeUInt16LE(20, 4); ce.writeUInt16LE(20, 6); ce.writeUInt16LE(0x0800, 8); ce.writeUInt32LE(crc, 16); ce.writeUInt32LE(datos.length, 20); ce.writeUInt32LE(datos.length, 24); ce.writeUInt16LE(nb.length, 28); ce.writeUInt32LE(off, 42);
    central.push(ce, nb);
    off += 30 + nb.length + datos.length;
  }
  const cd = Buffer.concat(central);
  const fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(entradas.length, 8); fin.writeUInt16LE(entradas.length, 10); fin.writeUInt32LE(cd.length, 12); fin.writeUInt32LE(off, 16);
  return Buffer.concat([...partes, cd, fin]);
}

/** PNG 64x64: cuadrado guinda con franja blanca (logo ficticio). */
export function pngLogo() {
  const W = 64, H = 64, filas = [];
  for (let y = 0; y < H; y++) { const f = Buffer.alloc(1 + W * 3); for (let x = 0; x < W; x++) { const franja = y >= 28 && y < 36; f[1 + x * 3] = franja ? 255 : 0x7a; f[2 + x * 3] = franja ? 255 : 0x1f; f[3 + x * 3] = franja ? 255 : 0x45; } filas.push(f); }
  const chunk = (tipo, datos) => { const b = Buffer.alloc(12 + datos.length); b.writeUInt32BE(datos.length, 0); b.write(tipo, 4, 'ascii'); datos.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + datos.length)), 8 + datos.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(filas))), chunk('IEND', Buffer.alloc(0))]);
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:v="urn:schemas-microsoft-com:vml"';
const par = (texto, { jc = 'left', b = false, sz = 24, antes = 0, despues = 120 } = {}) =>
  `<w:p><w:pPr><w:jc w:val="${jc}"/><w:spacing w:before="${antes}" w:after="${despues}"/></w:pPr>${texto === '' ? '' : `<w:r><w:rPr>${b ? '<w:b/>' : ''}<w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${texto}</w:t></w:r>`}</w:p>`;
const EMU = 64 * 9525;
const LOGO = 548640; // 0.6 in
const imagen = '<a:graphic><a:graphicData><a:pic><a:blipFill><a:blip r:embed="rId1"/></a:blipFill></a:pic></a:graphicData></a:graphic>';
const ancla = (offset, id) => `<wp:anchor behindDoc="0"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="margin"><wp:posOffset>${offset}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${LOGO}" cy="${LOGO}"/><wp:docPr id="${id}" name="Logo ${id}"/>${imagen}</wp:anchor>`;
// Dos logos juntos a la derecha; el segundo va en mc:AlternateContent con Fallback VML.
const logos = `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>` +
  `<w:r><w:drawing>${ancla(4684395, 1)}</w:drawing></w:r>` +
  `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>${ancla(5284470, 2)}</w:drawing></mc:Choice>` +
  `<mc:Fallback><w:pict><v:shape style="position:absolute;margin-left:416.1pt;width:43.2pt;height:43.2pt"><v:imagedata r:id="rId1"/></v:shape></w:pict></mc:Fallback></mc:AlternateContent></w:r></w:p>`;
// Cuadro de texto con «Nombre de la materia» (wps:txbx en Choice y v:textbox en Fallback con el mismo texto).
const textoCaja = `<w:txbxContent><w:p><w:r><w:t>Nombre de la materia</w:t></w:r></w:p></w:txbxContent>`;
const cuadro = `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:anchor behindDoc="0"><wp:extent cx="${EMU * 4}" cy="${EMU / 2}"/><wp:docPr id="3" name="Materia"/><a:graphic><a:graphicData><wps:wsp><wps:txbx>${textoCaja}</wps:txbx></wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice>` +
  `<mc:Fallback><w:pict><v:shape><v:textbox>${textoCaja}</v:textbox></v:shape></w:pict></mc:Fallback></mc:AlternateContent></w:r></w:p>`;
// Todo el contenido de la portada va dentro de un control de contenido de Word (alias «portada»).
const sdt = (x) => `<w:sdt><w:sdtPr><w:alias w:val="portada"/><w:tag w:val="portada"/></w:sdtPr><w:sdtContent>${x}</w:sdtContent></w:sdt>`;
const celda = (t, b) => `<w:tc><w:tcPr/>${par(t, { b, sz: 22, despues: 40 })}</w:tc>`;
const tabla = `<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single"/><w:bottom w:val="single"/><w:left w:val="single"/><w:right w:val="single"/><w:insideH w:val="single"/><w:insideV w:val="single"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol/><w:gridCol/></w:tblGrid>` +
  `<w:tr>${celda('Materia', true)}<w:tc><w:tcPr/>${cuadro}</w:tc></w:tr><w:tr>${celda('Profesora', true)}${celda('Nombre de la profesora')}</w:tr></w:tbl>`;
// Variante «practica» (portada-prueba.docx) y «trabajo» (portada-trabajo.docx, para resumen o ensayo: sin número de práctica).
const documentoXML = (variante = 'practica') => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>` +
  sdt(logos +
  par('Instituto Politécnico Nacional', { jc: 'center', b: true, sz: 40, antes: 120 }) +
  par('Unidad Profesional Interdisciplinaria en Ingeniería y Tecnologías Avanzadas', { jc: 'center', sz: 22, despues: 480 }) +
  (variante === 'trabajo'
    ? par('Título del trabajo', { jc: 'center', b: true, sz: 44, antes: 480, despues: 480 })
    : par('Práctica #1', { jc: 'center', b: true, sz: 56, antes: 480 }) +
      par('Subtítulo de la práctica', { jc: 'center', sz: 32, despues: 480 })) +
  par('Nombre del alumno', { jc: 'center', sz: 28 }) +
  par('Grupo 2XX0', { jc: 'center', sz: 24, despues: 360 }) +
  tabla +
  par('', {}) +
  par(variante === 'trabajo' ? 'Ciudad de México a Fecha de entrega.' : 'Ciudad de México a 29 de octubre de 2026.', { jc: 'right', sz: 22, antes: 960 })) +
  `<w:sectPr/></w:body></w:document>`;

export function construirDocx(variante = 'practica') {
  const documento = documentoXML(variante);
  const enc = new TextEncoder();
  return zipStore([
    ['[Content_Types].xml', enc.encode('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="png" ContentType="image/png"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')],
    ['_rels/.rels', enc.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')],
    ['word/document.xml', enc.encode(documento)],
    ['word/_rels/document.xml.rels', enc.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/></Relationships>')],
    ['word/media/logo.png', pngLogo()],
  ]);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').pop())) {
  for (const [archivo, variante] of [['portada-prueba.docx', 'practica'], ['portada-trabajo.docx', 'trabajo']]) {
    const destino = new URL('./' + archivo, import.meta.url);
    writeFileSync(destino, construirDocx(variante));
    console.log('Escrito', destino.pathname);
  }
}
