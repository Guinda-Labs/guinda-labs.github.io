// SPDX-License-Identifier: AGPL-3.0-only
// Barra compartida de AULA-C con destinos que existen en la salida web.
import textos from './barra-aulac-textos.json' with { type: 'json' };
const links = [['lab', textos.laboratorio, 'lab/'], ['fisicoquimica', textos.fisicoquimica, 'lab-fq/'], ['documento', textos.documento, 'documento/'], ['folio', textos.folio, 'folio/'], ['octave', textos.octave, 'octave/'], ['clases', textos.clases, '#clases']];

export function montarBarra(host) {
  const activo = host.dataset.componente || 'inicio';
  const base = host.dataset.base || host.dataset.inicio || './';
  const destino = (url) => new URL(url, new URL(base, location.href)).href;
  const marca = `<a class="bar-marca" href="${destino('./')}" aria-label="${textos.inicio}"${activo === 'inicio' ? ' aria-current="page"' : ''}>AULA-C</a>`;
  const enlace = ([id, nombre, url]) => `<a href="${destino(url)}"${activo === id ? ' aria-current="page"' : ''}>${nombre}</a>`;
  const ajustes = host.dataset.ajustes ? `<a class="bar-ajustes" href="${host.dataset.ajustes}">${textos.ajustes}</a>` : '';
  host.innerHTML = `<header class="bar-host"><div class="barra-comun" data-barra>${marca}<nav class="bar-nav" aria-label="${textos.aria}">${links.map(enlace).join('')}</nav><span class="bar-actual">${links.find((x) => x[0] === activo)?.[1] || ''}</span><details class="bar-menu"><summary aria-label="${textos.menu}">${textos.menu}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></summary><nav class="bar-panel" aria-label="${textos.aria}">${links.map(enlace).join('')}</nav></details>${ajustes}<label class="tema"><span class="tx">${textos.tema}</span><select aria-label="${textos.temaAria}"><option value="sistema">${textos.sistema}</option><option value="light">${textos.claro}</option><option value="dark">${textos.oscuro}</option></select></label></div></header>`;
  if (host.hasAttribute('data-pie-comun') && !document.querySelector('.pie-comun')) {
    const footer = document.createElement('footer');
    footer.className = 'pie-comun';
    footer.textContent = textos.pie;
    document.body.append(footer);
  }
  const details = host.querySelector('details');
  details.addEventListener('keydown', (e) => { if (e.key === 'Escape') { details.open = false; details.querySelector('summary').focus(); } });
  const cerrarFuera = (e) => { if (!details.contains(e.target)) details.open = false; };
  document.addEventListener('click', cerrarFuera);
  const selector = host.querySelector('select');
  let tema = 'sistema';
  try { tema = localStorage.getItem('aulac-theme') || 'sistema'; } catch {}
  selector.value = ['sistema', 'light', 'dark'].includes(tema) ? tema : 'sistema';
  function aplicar(valor) { if (valor === 'sistema') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = valor; }
  aplicar(selector.value);
  selector.addEventListener('change', () => { aplicar(selector.value); try { localStorage.setItem('aulac-theme', selector.value); } catch {} });
  return () => document.removeEventListener('click', cerrarFuera);
}
