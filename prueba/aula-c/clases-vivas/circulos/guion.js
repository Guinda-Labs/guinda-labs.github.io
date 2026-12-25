/* Guion: todo lo que la lección dice. La escena pide frases por clave; aquí no hay código. */
window.GUION = {
  titulo: "Todo lo que se repite",
  momentos: [
    { id: "vuelta", nombre: "Una vuelta", frases: {
      inicio: ["Una onda, una flor y tu propio dibujo se pueden hacer con lo mismo.", "Empieza por darle una vuelta al punto."],
      logro: ["Volvió a donde empezó. Si sigue girando, todo se repite.", ""] } },
    { id: "lado", nombre: "De lado", frases: {
      inicio: ["¿Cómo se ve este giro si también vemos pasar el tiempo?", "Jala el punto ámbar hacia la derecha para rodearlo."],
      medio: ["El punto gira y, a la vez, avanza en el tiempo.", "Sigue hasta verlo por completo de lado."],
      logro: ["De frente es un círculo; de lado, una onda.", "La onda guarda la altura del punto en cada momento <i>t</i>. A esa altura se le llama seno de <i>t</i>."] } },
    { id: "predice", nombre: "Dos círculos", frases: {
      inicio: ["Ahora un círculo va montado en otro y gira tres veces más rápido. ¿Qué onda va a dejar?", "Dibújala de izquierda a derecha. <button data-hacer=\"verla\">Prefiero verla</button>"],
      falta: ["Falta un tramo de la vuelta.", "Completa las partes que quedaron sin trazar."],
      corre: ["", ""],
      logro: ["Compara tu onda, en ámbar, con la que dejó. ¿Dónde se separan?", "El círculo chico agrega tres ondulaciones en cada vuelta. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      vista: ["El círculo chico agrega tres ondulaciones en cada vuelta.", "Las alturas se suman: <i>sen t</i> del grande y <i>sen 3t</i> del chico. <button data-hacer=\"redibujar\">Dibujarla yo</button>"] } },
    { id: "cuadrada", nombre: "Una esquina", frases: {
      inicio: ["¿Se puede hacer una onda con esquinas usando puros círculos?", "Cambia el tamaño del segundo y busca que lo que falta quede lo más parejo posible."],
      menos: ["Se pasó: ahora la onda se hunde donde debería ser plana.", "Prueba más chico y mira lo que falta."],
      mas: ["Todavía falta: a la onda le queda una joroba al centro.", "Prueba más grande y mira lo que falta."],
      ayuda: ["El círculo punteado tiene el tamaño que mejor cancela sus ondulaciones.", "Llévalo hasta ahí y compara su tamaño con su velocidad."],
      tercio: ["Un tercio: gira tres veces más rápido y mide tres veces menos.", "A lo que falta le quedaron cinco ondulaciones por vuelta: eso pide el siguiente. ¿De qué tamaño?"],
      quinto: ["Un quinto. Ya se ve una regla.", "Úsala con el que gira siete veces más rápido."],
      logro: ["Un séptimo: si gira 7 veces más rápido, mide 7 veces menos.", "Aquí los tamaños salieron a ojo. En tu curso se calculan con una integral."] } },
    { id: "muchos", nombre: "Muchos", frases: {
      inicio: ["La misma regla sirve para el noveno, el onceavo y los que quieras.", "Arrastra para sumar círculos."],
      medio: ["Junto al salto se forma un pico. Si sumas más, ¿desaparecerá?", "Decide antes de seguir y luego compruébalo."],
      logro: ["El pico se angosta, pero ya no baja: se pasa cerca de 9 % del salto.", "Esta suma se llama serie de Fourier. Cada círculo es un armónico, con su frecuencia y su amplitud."] } },
    { id: "sierra", nombre: "¿Qué le falta?", frases: {
      inicio: ["Otra meta. Con los mismos círculos impares no alcanza: ¿qué le falta?", "Cuenta las ondulaciones de lo que falta. Decide cuántas vueltas da el círculo nuevo y su tamaño."],
      impar: ["Los impares ya están todos en su tamaño. Otro más solo estorba.", "Cuenta cuántas veces por vuelta sube y baja lo que falta."],
      otra: ["Ese también hace falta, pero hay uno más grande antes.", "Busca el más lento de los que faltan."],
      menos: ["Dos vueltas, sí. El tamaño se pasó.", "Prueba más chico. ¿Qué regla usaste antes?"],
      mas: ["Dos vueltas, sí. Todavía es chico.", "Prueba más grande. ¿Qué regla usaste antes?"],
      ayuda: ["El círculo punteado tiene el tamaño que falta.", "Llévalo hasta ahí: ¿qué regla sigue?"],
      logro: ["Un medio. Faltaban los pares: 2, 4, 6…", "La regla del tamaño no cambió, cambió cuáles entran. Escucha cómo cambia el timbre."] } },
    { id: "flor", nombre: "Flores", frases: {
      inicio: ["De lado, los círculos hicieron esquinas. De frente, con dos del mismo tamaño, sale una flor.", "Cambia las vueltas de cada uno hasta dibujar la punteada. También pueden girar al revés."],
      casi: ["También tiene cinco pétalos, pero no es la punteada.", "Prueba otra pareja de vueltas."],
      logro: ["Cinco pétalos: en cada ciclo los dos brazos se alinean cinco veces.", "Con esa idea, ¿puedes hacer una de ocho?"],
      ocho: ["Los brazos se alinean ocho veces: ocho pétalos.", "Cuenta la diferencia de vueltas entre los dos. Prueba otra pareja y di cuántos tendrá antes de verla."],
      libre: ["", ""] } },
    { id: "trazo", nombre: "Tu trazo", frases: {
      inicio: ["Dibuja una figura cerrada. ¿Se podrá armar con círculos?", "Si no la cierras, se une sola. <button data-hacer=\"ejemplo\">Usar un ejemplo</button>"],
      logro: ["Empezaste con una vuelta. Con tamaños y velocidades distintos, los mismos círculos hacen tu dibujo.", "Suma y quita: los grandes dan la forma, los chicos el detalle. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"] } }
  ],
  salon: {
    entra: ["Cada teléfono del grupo controla un círculo de la misma onda.", "El tuyo gira siete veces más rápido que el grande."],
    menos: ["Se pasó: la onda del grupo se hunde junto al salto.", "Prueba más chico."],
    mas: ["Todavía es chico para emparejar la onda del grupo.", "Prueba más grande."],
    falta: ["El grupo ya ajustó los suyos. Falta el tuyo.", "Cambia su tamaño y mira la onda de todos."],
    logro: ["La onda del grupo ya incluye tu círculo.", "Llévalo a cero y mira qué cambia."],
    cero: ["Sin tu círculo, la onda ondula siete veces en cada vuelta.", "Vuelve a ponerlo en su tamaño."]
  },
  /* El salón con teléfonos. {llaves}: lo que pone la escena. */
  vivo: {
    rotulos: { meta: "la onda que buscan", todos: "la onda de todos", cerca: "la onda de todos, de cerca", falta: "lo que falta", pico: "se pasa 9 % del salto", vueltas: "{f} vueltas", circulos: "{n} círculos", persona: "1 persona", personas: "{n} personas", tamano: "{v} del grande", sinServidor: "Sin conexión con el servidor de la clase" },
    proyeccion: {
      entrada: ["Entren con la cámara de su teléfono.", "También pueden abrir {direccion} y escribir este código:"],
      soloAqui: ["Esta sala solo se abre en este equipo.", "Para que entren teléfonos hay que iniciarla con la opción --red."],
      tamano: ["¿De qué tamaño debe ser cada círculo para que juntos hagan la onda cuadrada?", "El grande mide 1 y los suyos giran más rápido. Cada quien escoge el tamaño en su teléfono."],
      tamanoVean: ["Los tamaños ya quedaron fijos.", "¿Qué onda esperan ver cuando se sumen?"],
      suma: ["Esta es la suma de sus círculos.", "En parejas: ¿por qué escogieron ese tamaño? Todavía lo pueden cambiar."],
      sumaVean: ["Esta es la suma de sus círculos.", "¿En qué partes se separa de la onda que buscaban?"],
      falta: ["A la onda le falta un círculo. ¿Qué velocidad tiene?", "Cuenten cuántas veces sube y baja lo que falta en una vuelta."],
      devuelto: ["Faltaba el que gira {f} veces más rápido.", "Por eso lo que faltaba subía y bajaba {f} veces en cada vuelta."],
      milSube: ["Se suman más círculos con la misma regla.", "Si gira <i>k</i> veces más rápido, mide 1/<i>k</i>."],
      mil: ["Con mil círculos, el pico es más angosto pero igual de alto.", "Esta suma se llama serie de Fourier. Cada círculo es un armónico, con su frecuencia y su amplitud."]
    },
    telefono: {
      codigo: ["Escribe el código que está en la pantalla del salón.", "Son seis letras y números."],
      entrando: ["Entrando al salón.", ""],
      otroCodigo: ["Ese código no es el de esta clase.", "Revísalo en la pantalla del salón."],
      lleno: ["Ya hay sesenta teléfonos en el salón.", "Comparte el de alguien que esté junto a ti."],
      sinRed: ["No se encontró el salón.", "Revisa que tu teléfono esté en la misma red y vuelve a intentar."],
      nuevo: ["Tu círculo gira {f} veces más rápido que el grande.", "Jala el punto ámbar para darle un tamaño."],
      puesto: ["Tu círculo gira {f} veces más rápido que el grande.", "Si el grande mide 1, ¿cuánto debe medir el tuyo? Lo puedes cambiar."],
      suma: ["Arriba está la onda de todo el grupo.", "Tu círculo gira {f} veces más rápido. ¿Por qué ese tamaño?"],
      vean: ["Tu círculo se queda de este tamaño.", "Mira la pantalla del salón."],
      falta: ["A la onda le falta un círculo. ¿Qué velocidad tiene?", "Búscalo en la pantalla del salón."],
      mil: ["¿Desaparece el pico con mil círculos?", "Mira la pantalla del salón."],
      compartido: "Alguien más sostiene este círculo: en la onda cuenta el promedio.",
      sinConexion: ["Se perdió la conexión con el salón.", "Se vuelve a conectar sola; no hace falta recargar. Tu tamaño se conserva."],
      cerrada: ["La clase terminó.", "Ya puedes cerrar esta página. No se guardó nada."]
    }
  }
};
