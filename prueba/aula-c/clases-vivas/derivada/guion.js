/* Guion: todo lo que la lección dice. La escena pide frases por clave; {llaves} son valores que ella llena. Aquí no hay código. */
window.GUION = {
  titulo: "Todo lo que cambia",
  momentos: [
    { id: "trazo", nombre: "Tu trazo", frases: {
      inicio: ["¿Cuánto sube un camino que cambia a cada paso? Dibuja uno.", "De izquierda a derecha, con subidas y bajadas. <button data-hacer=\"ejemplo\">Usar el que ya está</button>"],
      corto: ["Quedó corto: tiene que cruzar casi todo el espacio.", "Empieza en el punto ámbar y llega al otro lado. <button data-hacer=\"ejemplo\">Usar el que ya está</button>"],
      plano: ["Quedó casi plano. Hazle subidas y bajadas más grandes.", "<button data-hacer=\"ejemplo\">Usar el que ya está</button>"],
      logro: ["En unas partes sube mucho y en otras baja. ¿Cómo se mide eso en un solo punto?", "A tu trazo solo le quitamos el temblor de la mano. <button data-hacer=\"redibujar\">Dibujar otro</button>"],
      ejemplo: ["En unas partes sube mucho y en otras baja. ¿Cómo se mide eso en un solo punto?", "<button data-hacer=\"redibujar\">Dibujar uno mío</button>"] } },
    { id: "cerca", nombre: "De cerca", frases: {
      inicio: ["¿Cuánto sube justo en este punto, si el trazo es curvo? Acércate.", "Abre el anillo ámbar. También puedes tocar otro lugar del trazo."],
      sigue: ["Todavía se ve que es curvo.", "Abre más el anillo."],
      logro: ["De cerca ya no se distingue de una recta, y a una recta sí se le puede medir la inclinación.", "Cierra el anillo y mira cómo queda esa recta en tu trazo."] } },
    { id: "inclinacion", nombre: "La inclinación", frases: {
      inicio: ["La barra mide cuánto sube la recta en un paso.", "Arrastra el punto. ¿En cuántos lugares desaparece la barra?"],
      nada: ["Aquí todavía hay barra.", "Mueve el punto hacia donde se haga más corta."],
      parcial: ["Ahí la recta queda horizontal y la barra mide cero.", "Hay otro lugar así. Búscalo."],
      ayuda: ["Las marcas grises señalan dónde buscar.", "Lleva el punto hasta ahí. ¿Qué tienen en común esos lugares?"],
      ninguno: ["La barra mide cuánto sube la recta en un paso.", "Arrastra el punto hasta donde la barra sea más larga."],
      noLarga: ["Hay otro lugar donde la barra es más larga.", "Busca donde el trazo esté más inclinado."],
      logro: ["La barra es la pendiente de la recta. En las cimas y en los valles mide cero.", "Antes de una cima, ¿apunta hacia arriba o hacia abajo? Arrastra el punto y compruébalo."],
      larga: ["Aquí la barra es la más larga: es donde el trazo está más inclinado.", ""] } },
    { id: "predice", nombre: "Todas las barras", frases: {
      inicio: ["Si pones juntas las barras de todos los puntos, ¿qué curva forman?", "Dibújala abajo, de izquierda a derecha. <button data-hacer=\"verla\">Prefiero verla</button>"],
      falta: ["Falta un tramo.", "Tiene que ir de un extremo al otro."],
      corre: ["", ""],
      logro: ["A esta curva se le llama <b>derivada</b>: su altura es la inclinación del trazo en ese punto.", "En ámbar, la que dibujaste. ¿Dónde se separan? <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      altura: ["Tu curva se parece a la altura del trazo. Las barras miden otra cosa: cuánto sube.", "En una cima la barra mide cero, por alta que esté. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      signo: ["Tu curva va al revés: donde el trazo sube, la barra apunta hacia arriba.", "<button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      otra: ["Compara un solo punto: ¿ahí el trazo sube, baja o queda horizontal?", "Arrastra el punto y mira su barra. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      ayuda: ["Vuelve a intentarlo con siete barras ya medidas.", "<button data-hacer=\"redibujar\">Dibujar con esa ayuda</button>"],
      conAyuda: ["Estas siete barras ya están medidas sobre el trazo.", "Dibuja la curva que pasa por sus puntas. <button data-hacer=\"verla\">Prefiero verla</button>"],
      vista: ["A esta curva se le llama <b>derivada</b>: su altura es la inclinación del trazo en ese punto.", "Arrastra el punto y compruébalo donde quieras. <button data-hacer=\"redibujar\">Dibujarla yo</button>"] } },
    { id: "esquina", nombre: "Una esquina", frases: {
      inicio: ["¿Todos los puntos tienen una inclinación? Jala el trazo hasta que le salga una punta.", "Mientras jalas, mira la curva de abajo."],
      poco: ["Casi no se nota la punta.", "Jálala más."],
      medio: ["La curva de abajo se partió en dos. Si te acercas a la punta, ¿se verá recta?", "Abre el anillo ámbar."],
      sigue: ["Va igual que al principio: dos rectas y una punta.", "Abre más el anillo."],
      logro: ["Mil veces más cerca, y sigue siendo una punta.", "Por la izquierda llega con una inclinación y por la derecha sale con otra. En ese punto no hay derivada."] } },
    { id: "reves", nombre: "Al revés", frases: {
      inicio: ["Ahora solo queda la derivada. ¿Se puede recuperar el trazo?", "Arrastra el punto a la derecha: en cada lugar avanza con la inclinación de abajo."],
      sigue: ["Cada avance suma una franja: inclinación por avance.", "La suma de las franjas de abajo es lo que ha subido arriba; bajo cero, resta. Sigue hasta el final."],
      forma: ["Volvió la forma, pero el trazo original pasaba por el círculo gris.", "Mueve el punto de partida hasta que la curva pase por ahí."],
      alto: ["Pasa por encima del círculo gris.", "Baja el punto de partida."],
      bajo: ["Pasa por debajo del círculo gris.", "Sube el punto de partida."],
      ayuda: ["Al mover la partida, toda la curva se mueve lo mismo.", "Las dos líneas punteadas miden lo que falta mover."],
      logro: ["La derivada dio la forma. Para saber la altura hizo falta un punto conocido.", "En la fórmula, ∫ indica sumar las franjas y <i>C</i> es la altura de partida: lo único que distingue a las curvas tenues."] } },
    { id: "tuyo", nombre: "Sin pistas", frases: {
      inicio: ["Al principio, tu trazo dio una derivada. Ahora la derivada está dada: es la punteada.", "Dibuja arriba un trazo que la tenga."],
      falta: ["Falta un tramo.", "Tiene que ir de un extremo al otro."],
      signo: ["Mira el {tramo} tramo: la punteada va {donde}.", "¿Qué tiene que hacer ahí tu trazo? Vuelve a dibujarlo."],
      mucho: ["En el {tramo} tramo tu trazo está demasiado inclinado.", "Compara las dos curvas de abajo y vuelve a dibujarlo."],
      poco: ["En el {tramo} tramo tu trazo está poco inclinado.", "Compara las dos curvas de abajo y vuelve a dibujarlo."],
      chueco: ["En el {tramo} tramo tu inclinación cambia, y la punteada no.", "Vuelve a dibujarlo más parejo."],
      ayuda: ["Las rectas grises tienen la inclinación que pide cada tramo.", "Dibuja un trazo que las siga, sin saltos."],
      logro: ["Tu trazo tiene esa derivada en cada tramo. Otro igual, más arriba o más abajo, también.", "Donde la punteada salta, tu trazo hace una punta: ahí no hay derivada. <button data-hacer=\"redibujar\">Dibujar otro</button>"] } }
  ],
  tramos: ["primer", "segundo", "tercer"], alturas: { mas: "arriba de cero", cero: "justo en cero", menos: "abajo de cero" },
  salon: {
    entra: ["El mismo trazo en veinte pedazos. Cada teléfono del grupo inclina uno.", "Simulación con 19 compañeros. Cada quien solo conoce la derivada de su pedazo."],
    falta: ["Falta el tuyo, y por eso el final del trazo no cae en el círculo gris.", "En el teléfono, lleva la punta de tu pedazo a la altura donde termina la barra."],
    mucho: ["Se pasó: tu pedazo está más inclinado de lo que pide la barra.", "Mira cómo se mueve todo lo que va después."],
    poco: ["Todavía falta: tu pedazo está menos inclinado de lo que pide la barra.", "Mira cómo se mueve todo lo que va después."],
    ayuda: ["La línea punteada marca hasta dónde debe llegar la punta de tu pedazo.", ""],
    logro: ["El trazo llegó al círculo: su altura final suma lo que sube o baja cada pedazo.", "Mueve otra vez el tuyo. ¿Qué parte del trazo cambia y cuál no?"]
  },
  rotulos: {
    paso: "un paso", sube: "sube", baja: "baja", ecuacion: "<i>f</i>(<i>x</i>) = <span class=\"v\"><i>C</i></span> + <b>∫</b><span class=\"lim\"><i>x</i><br>0</span><b><i>f</i> ′</b>(<i>t</i>) d<i>t</i>",
    f: "<i>f</i>", derivada: "<b><i>f</i> ′</b>", c: "<span class=\"v\"><i>C</i></span>", telefono: "Tu teléfono", pedazo: "Tienes el pedazo {n} de 20"
  },
  asas: {
    pluma: "Pluma: flecha derecha avanza, arriba y abajo cambian la altura", pluma_v: "a {x} por ciento del camino", anillo: "Anillo para acercarse", aumento: "{n} veces más cerca", punto: "Punto sobre el trazo", enPunto: "a {x} por ciento del camino, inclinación {m}",
    jalar: "Jalar el trazo hacia arriba o hacia abajo", jalado: "jalado {n} por ciento", reves: "Punto que avanza con las inclinaciones", avance: "{n} por ciento del camino",
    partida: "Altura de donde parte", alto: "a {n} pasos de donde empezó", pedazo: "Inclinación de tu pedazo", inclina: "inclinación {m}"
  },
  botones: { oir: "Escuchar<span class=\"mas\">&nbsp;la inclinación</span>", salon: "En el salón", salonCorto: "Salón", tema: "Cambiar entre claro y oscuro", seguir: "Seguir", volver: "Volver", pausa: "Pausar el movimiento", reanuda: "Reanudar el movimiento" }
};
