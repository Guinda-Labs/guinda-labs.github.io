// SPDX-License-Identifier: AGPL-3.0-only
import { montarBarra } from './barra-aulac.mjs';

for (const host of document.querySelectorAll('.bar-mount')) montarBarra(host);

// El servidor local sirve este módulo opcional; el sitio remoto no hace esta solicitud.
if (location.hostname === '127.0.0.1') {
  import('../app-local/anfitrion.mjs')
    .then(({ crearAnfitrion }) => crearAnfitrion())
    .then(anfitrion => { window.aulacAnfitrion = anfitrion; })
    .catch(() => {});
}
