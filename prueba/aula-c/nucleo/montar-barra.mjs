// SPDX-License-Identifier: AGPL-3.0-only
import { montarBarra } from './barra-aulac.mjs';

for (const host of document.querySelectorAll('.bar-mount')) montarBarra(host);

// El anfitrión pertenece al escritorio. El laboratorio web local también usa
// loopback y no sirve ese contrato; consultarlo allí produce un 404 visible.
if (location.hostname === '127.0.0.1' && new URLSearchParams(location.search).get('escritorio') === '1') {
  import('../app-local/anfitrion.mjs')
    .then(({ crearAnfitrion }) => crearAnfitrion())
    .then(anfitrion => { window.aulacAnfitrion = anfitrion; })
    .catch(() => {});
}
