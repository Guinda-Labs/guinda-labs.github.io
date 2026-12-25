/* Panel común. La escena conserva el modelo, el dibujo y sus transiciones. */
(function (raiz) {
  const $ = (id) => document.getElementById(id);
  const llena = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && k in o ? o[k] : m));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const par = (a) => a.map((x) => `<p>${x}</p>`).join("");
  const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const respuesta = (mensajes, error, datos) => llena(mensajes[error], datos);
  function crear({ M, K, G, clave, indice, cambiarIndice, estado, entrar, pintar, mini, junta, ensuciar }) {
    const P = G.pasos, B = G.botones, movimientoReducido = quieto();
    let guardado = null; try { guardado = localStorage.getItem(clave); } catch { /* almacenamiento opcional */ }
    const inicial = M.restaurar(guardado, P.length);
    const p = () => P[indice()], S = (id = p().id) => (estado()[id] ||= {}), hecho = id => !!estado()[id]?.hecho, val = k => S().val?.[k] ?? "";
    // El avance cuenta los mismos pasos resueltos que el guardado histórico.
    const emitirAvance = () => document.dispatchEvent(new CustomEvent("aulac:avance", {detail:{avance:P.filter(q => hecho(q.id)).length / P.length, clave}}));
    document.addEventListener("aulac:consultar-avance", emitirAvance);
    const guardar = () => { try { localStorage.setItem(clave, JSON.stringify({i:indice(),st:estado()})); } catch { /* almacenamiento opcional */ } emitirAvance(); };
    const alInicio = () => { $("panel").scrollTop = 0; $("pregunta").focus({preventScroll:true}); };
    function ir(k) { if (k < 0 || k >= P.length) return; cambiarIndice(k); entrar(); guardar(); pintar(); alInicio(); }
    function lograr() { S().hecho = true; guardar(); }
    function progreso() {
      const q = p(), s = S();
      $("atras").disabled = indice() === 0; $("seguir").disabled = indice() === P.length - 1;
      $("seguir").textContent = s.hecho ? B.seguir : B.saltar; $("seguir").classList.toggle("principal", !!s.hecho);
      $("indice").innerHTML = `<span>${llena(B.paso, { n: indice() + 1, m: P.length })}<span class="ancho"> · </span></span><span>${G.partes[q.parte]}</span>`;
    }
    const alaVista = () => { const a = $("aviso"), q = $("panel"); if (a.firstChild) { const r = a.getBoundingClientRect(), c = q.getBoundingClientRect(); if (r.bottom > c.bottom) q.scrollBy({ top: Math.min(r.bottom - c.bottom + 12, r.top - c.top - 8), behavior: movimientoReducido ? "auto" : "smooth" }); } };
    const actualiza = () => { guardar(); pintar(); alaVista(); };
    function pedirAyuda(destino) { S().ay = (S().ay || 0) + 1; guardar(); pintar(); const a = $("ayudas"); (a.querySelector("button") || destino())?.focus({preventScroll:true}); a.scrollIntoView({block:"nearest"}); }
    function repetir() { const v = S().variante; estado()[p().id] = v ? {variante:v} : {}; entrar(); actualiza(); alInicio(); }
    function iniciar() {
      const cuerpo = $("cuerpo"), altoInicial = innerHeight;
      const campoVisible = () => {
        const activo = document.activeElement, e = activo?.dataset.signo ? $(activo.dataset.signo) : activo, campo = e?.matches("#cuerpo input") && !e.readOnly;
        const alto = Math.min(innerHeight, window.visualViewport?.height || innerHeight);
        document.body.toggleAttribute("data-teclado", !!campo && alto < altoInicial * .7);
        if (campo) {
          const panel = $("panel"), r = e.getBoundingClientRect(), c = panel.getBoundingClientRect();
          if (r.bottom > c.bottom - 8) panel.scrollTop += r.bottom - c.bottom + 8;
          else if (r.top < c.top + 8) panel.scrollTop -= c.top - r.top + 8;
        }
      };
      cuerpo.addEventListener("focusin", campoVisible);
      cuerpo.addEventListener("focusout", () => queueMicrotask(campoVisible));
      window.addEventListener("resize", campoVisible);
      window.visualViewport?.addEventListener("resize", campoVisible);
      // WebKit puede actualizar el panel antes de notificar visualViewport.
      new ResizeObserver(() => requestAnimationFrame(campoVisible)).observe($("panel"));
      const signos = () => {
        const q = p(), s = S();
        for (const e of cuerpo.querySelectorAll("input[data-v]")) {
          if (e.readOnly || e.disabled || e.nextElementSibling?.dataset.signo === e.id) continue;
          let k = e.dataset.v;
          if (!M.preguntas[k]) {
            k = q.variantes ? s.variante || (M.preguntas[q.id + "a"] ? q.id + "a" : q.id) : q.huecos ? q.id + ((s.k || 0) + 1) : q.id;
          }
          if (!Entrada.admiteNegativo(M.preguntas[k])) continue;
          e.inputMode = "decimal";
          const b = document.createElement("button"); b.type = "button"; b.textContent = "±"; b.dataset.signo = e.id;
          b.setAttribute("aria-label", "Cambiar el signo de " + (e.labels?.[0]?.textContent || e.getAttribute("aria-label") || "la respuesta"));
          b.addEventListener("click", () => { e.value = Entrada.cambiarSigno(e.value); e.dispatchEvent(new Event("input", {bubbles:true})); e.focus({preventScroll:true}); campoVisible(); });
          e.after(b);
        }
      };
      new MutationObserver(signos).observe(cuerpo, {childList:true, subtree:true});
      $("cuerpo").addEventListener("input", e => { const k = e.target.dataset.v; if(k) { (S().val ||= {})[k] = e.target.value; guardar(); } });
      let tema = null; try { tema = localStorage.getItem("aula-tema"); } catch { /* almacenamiento opcional */ } if (tema !== "claro" && tema !== "oscuro") tema = matchMedia("(prefers-color-scheme:dark)").matches ? "oscuro" : "claro";
      const vestir = () => { document.documentElement.dataset.tema = tema; K.leerColores(); ensuciar(); }; $("tema").onclick = () => { tema = tema === "claro" ? "oscuro" : "claro"; try { localStorage.setItem("aula-tema", tema); } catch { /* almacenamiento opcional */ } vestir(); };
      $("titulo").innerHTML = `<span class="ancho">${G.titulo}</span><span class="angosto">${G.leccion}</span>`; $("resumen").textContent = B.resumen; $("tema").setAttribute("aria-label", B.tema); $("dcerrar").textContent = B.cerrar; $("atras").textContent = B.atras; $("volver").setAttribute("aria-label", "AULA-C. " + P[P.length - 1].curso);
      vestir(); emitirAvance();
    }
    function abrir(que) {
      const r = G.resumen; $("dtitulo").textContent = que === "resumen" ? r.titulo : B.indice;
      $("dcuerpo").innerHTML = junta(que === "resumen" ? `<p>${r.nota}</p><ul class="res">${r.filas.map((q) => `<li>${mini(q.fig)}<p><b>${q.t}</b>${q.d}</p></li>`).join("")}</ul>` : `<div class="pasos">${G.partes.map((q, k) => `<h3>${q}</h3><ol>${P.map((x, j) => (x.parte === k ? `<li><button data-ir="${j}" ${j === indice() ? 'aria-current="step"' : ""}><span>${j + 1}. ${x.indice}</span><span>${hecho(x.id) ? B.hecho : ""}</span></button></li>` : "")).join("")}</ol>`).join("")}</div>`);
      $("dialogo").showModal(); $("dialogo").scrollTop = 0;
    }
    $("dcuerpo").onclick = (e) => { const b = e.target.closest("[data-ir]"); if (b) { $("dialogo").close(); ir(+b.dataset.ir); } }; $("dcerrar").onclick = () => $("dialogo").close(); $("dialogo").onclick = (e) => { if (e.target === $("dialogo")) $("dialogo").close(); };
    $("resumen").onclick = () => abrir("resumen"); $("indice").onclick = () => abrir("indice"); $("atras").onclick = () => ir(indice() - 1); $("seguir").onclick = () => ir(indice() + 1);
    return { inicial, p, S, hecho, val, guardar, ir, lograr, progreso, actualiza, pedirAyuda, repetir, abrir, iniciar };
  }
  function ayudas(q, s, datos, B) {
    const a = s.ay || 0;
    return (a ? `<ol>${q.ayudas.slice(0, a).map((x) => `<li>${llena(x, datos)}</li>`).join("")}</ol>` : "") + (a < 3 ? `<button class="liga" data-hacer="ayuda">${a ? llena(B.otraAyuda, { n: a + 1 }) : B.ayuda}</button>` : "");
  }
  function orden(q, s) {
    if(q.fijo) return q.opciones;
    if (!Array.isArray(s.orden) || s.orden.length !== q.opciones.length || !s.orden.every(o => q.opciones.some(x => x.id === o))) {
      s.orden = q.opciones.map(o => o.id);
      for(let k = s.orden.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [s.orden[k],s.orden[j]] = [s.orden[j],s.orden[k]]; }
    }
    return s.orden.map(o => q.opciones.find(x => x.id === o));
  }
  raiz.Lecciones = {crear, llena, esc, par, quieto, ayudas, orden, respuesta};
})(window);
