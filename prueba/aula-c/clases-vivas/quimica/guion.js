/* Guion: todo lo que la lección dice. La escena pide frases por clave y llena las {variables}; aquí no hay código.
   Regla: antes de actuar, una pregunta; después, la frase que nombra lo que se vio. Máximo 15 palabras por frase. */
(typeof window === "undefined" ? globalThis : window).GUION = {
  momentos: [
    { id: "pareja", nombre: "Una pareja", frases: {
      inicio: ["¿Qué le pasará a esta pareja si la separas?", "Jala el punto ámbar hasta que el enlace se rompa."],
      rota: ["Separadas son dos NO₂, de color café rojizo. ¿Y si las juntas?", "Acerca otra vez el punto ámbar a su compañera."],
      logro: ["Unidas son una N₂O₄, sin color.", "Romper el enlace pide energía; formarlo la devuelve: 57 kJ por mol."] } },
    { id: "color", nombre: "El color", frases: {
      inicio: ["Aquí hay sesenta parejas. ¿Qué verás si calientas el gas?", "Lleva el punto ámbar hacia caliente."],
      caliente: ["Al calentar se oscureció: ahora hay {no2} NO₂. ¿Y si lo enfrías?", "Lleva el punto ámbar hacia frío y mira las cuentas."],
      frio: ["Al enfriar se aclaró: quedan {no2} NO₂. ¿Y si lo calientas?", "Lleva el punto ámbar hacia caliente y mira las cuentas."],
      logro: ["Con calor se separan más parejas y oscurece; con frío se unen y aclara.", "Solo NO₂ tiene color: más NO₂ por litro, más oscuro."] } },
    { id: "predice", nombre: "Tu predicción", cierres: ["agota", "sigue", "corta", "larga", "cerca", "vista"], frases: {
      inicio: ["Empiezan 60 N₂O₄ y ninguna NO₂. ¿Cuántas NO₂ habrá con el tiempo?", "Dibuja su cuenta desde el punto ámbar. <button data-hacer=\"verla\">Prefiero verla</button>"],
      falta: ["¿Y después, qué hará la cuenta de NO₂?", "Sigue tu trazo hasta el borde derecho. <button data-hacer=\"verla\">Prefiero verla</button>"],
      corre: ["¿Seguirá la cuenta tu trazo?", "Cada columna apila las moléculas que hay en ese instante."],
      agota: ["Esperabas que todas quedaran separadas, pero hay {n2o4} N₂O₄.", "La cuenta de NO₂ se detuvo en {no2}. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      sigue: ["Tu trazo sigue subiendo; la cuenta se detuvo en {no2}.", "Al equilibrio hay cerca de {n2o4} N₂O₄. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      corta: ["Se formaron más NO₂ de las que esperabas: {no2}.", "Cada N₂O₄ que se rompe deja dos. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      larga: ["Se formaron menos NO₂ de las que esperabas: {no2}.", "Al equilibrio hay cerca de {n2o4} N₂O₄. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      cerca: ["Como en tu trazo, la cuenta subió y se detuvo cerca de {no2}.", "Al equilibrio hay cerca de {n2o4} N₂O₄. <button data-hacer=\"redibujar\">Dibujar otra vez</button>"],
      vista: ["La cuenta de NO₂ subió y se detuvo en {no2}.", "Al equilibrio hay cerca de {n2o4} N₂O₄. <button data-hacer=\"redibujar\">Dibujarla yo</button>"] } },
    { id: "dinamico", nombre: "Sigue cambiando", frases: {
      inicio: ["Cuando las cuentas se detienen, ¿se detienen también las moléculas?", "Mira cuántas se separan y se unen cada segundo. <button data-hacer=\"soltar\">Soltar la mezcla</button>"],
      corre: ["¿Qué hará cada rapidez?", "Al principio todas pueden separarse y ninguna puede unirse."],
      marcada: ["Las dos rapideces se igualaron. ¿Qué hará ahora la molécula marcada?", "Síguela, o lleva el punto ámbar a otra."],
      logro: ["Las cuentas están quietas; las moléculas, no: eso es equilibrio dinámico.", "Cada segundo se separan tantas como se unen. <button data-hacer=\"soltar\">Verlo otra vez</button>"] } },
    { id: "comprime", nombre: "Comprimir", frases: {
      inicio: ["Si comprimes el gas, ¿qué pasará con su color?", "Empuja el punto ámbar del émbolo y suéltalo."],
      poco: ["El cambio fue pequeño. ¿Qué pasará si comprimes más?", "Empuja el émbolo hasta la mitad del recipiente."],
      empuja: ["¿Hay más NO₂, o las mismas en menos espacio?", "Mira la cuenta y el color; luego suelta el émbolo."],
      oscurece: ["Se oscureció: las mismas NO₂ en menos espacio. ¿Se quedará así?", "Ahora la reacción avanza. Mira la franja de color."],
      logro: ["Primero se oscureció por el espacio; después aclaró un poco al unirse.", "Quedaron {no2} NO₂ de {antes}. <button data-hacer=\"restaura\">Volver al volumen inicial</button>"],
      expande: ["Se aclaró: las mismas NO₂ en más espacio. ¿Se quedará así?", "Ahora la reacción avanza. Mira la franja de color."],
      logroAbre: ["Primero se aclaró por el espacio; después oscureció un poco al separarse.", "Ahora empuja el punto ámbar hacia adentro."] } },
    { id: "constante", nombre: "La constante", frases: {
      inicio: ["Q compara las dos concentraciones. ¿Qué cambio moverá su meta punteada, K?", "Prueba el émbolo o la temperatura, uno a la vez."],
      espera: ["¿A dónde regresará Q?", "Espera a que la reacción se detenga."],
      movioV: ["Cambió el volumen y Q regresó a la misma K: {k}.", "Ahora mueve solo la temperatura."],
      movioT: ["Cambió la temperatura y la meta cambió: ahora K es {k}.", "Ahora mueve solo el émbolo."],
      ambas: ["Cambiaste las dos cosas. ¿Cuál movió la meta?", "Deja una quieta y mueve la otra."],
      logro: ["El volumen no cambia K; la temperatura sí.", "NO₂ va al cuadrado por su coeficiente 2 en N₂O₄ ⇌ 2 NO₂."] } },
    { id: "transfiere", nombre: "Antes de soltar", frases: {
      inicio: ["La reacción está detenida. Al soltarla, ¿qué hará la cuenta de NO₂?", "Lleva el punto ámbar a la derecha: arriba, igual o abajo."],
      primera: ["La reacción está detenida. Al soltarla, ¿qué hará la cuenta de NO₂?", "En equilibrio, Q vale K. Con 4 y 8, Q = 4²/8 &lt; K: subiría."],
      ayuda: ["Compara Q con K. ¿Qué hará la cuenta de NO₂?", "Si Q es menor, se separan parejas; si es mayor, se unen."],
      corre: ["¿Irá la cuenta hacia donde dijiste?", "La reacción avanza hasta que Q vale lo mismo que K."],
      bienSube: ["Q valía {q}, menos que K: se separaron parejas y subió NO₂.", "Terminó en {fin} NO₂. <button data-hacer=\"otra\">Otra mezcla</button>"],
      bienBaja: ["Q valía {q}, más que K: se unieron NO₂ y bajó su cuenta.", "Terminó en {fin} NO₂. <button data-hacer=\"otra\">Otra mezcla</button>"],
      bienIgual: ["Q ya valía casi lo mismo que K: estaba en equilibrio.", "Las moléculas cambian; la cuenta no. <button data-hacer=\"otra\">Otra mezcla</button>"],
      logro: ["Acertaste cuando sube, cuando baja y cuando se queda igual.", "Esta vez Q valía {q} y K, {k}. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraSubeDijoIgual: ["Había tantas NO₂ como N₂O₄, pero eso no es equilibrio.", "Lo decide Q: valía {q} y K vale {k}. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraSubeDijoBaja: ["Dijiste que bajaría, pero faltaban NO₂: Q valía {q}, menos que K.", "Se separaron parejas. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraBajaDijoIgual: ["No estaba en equilibrio: Q valía {q} y K vale {k}.", "Sobraban NO₂ y se unieron. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraBajaDijoSube: ["Dijiste que subiría, pero sobraban NO₂: Q valía {q}, más que K.", "Se unieron más de las que se separaron. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraIgualDijoSube: ["No subió: Q ya valía {q} y K vale {k}.", "Se separan tantas como se unen. <button data-hacer=\"otra\">Otra mezcla</button>"],
      eraIgualDijoBaja: ["No bajó: aunque hay más NO₂ que N₂O₄, Q ya igualaba a K.", "Se unen tantas como se separan. <button data-hacer=\"otra\">Otra mezcla</button>"] } }
  ],
  salon: {
    entra: ["Cada teléfono empieza como quiera. ¿Terminará el salón siempre en la misma cuenta?", "Decide cuántas parejas de tu muestra empiezan unidas."],
    corre: ["¿Se detendrá tu muestra? ¿Y la suma de todas?", "La línea gruesa suma las veinte muestras del salón."],
    logro: ["Cada muestra salta; las veinte juntas quedan cerca de la misma cuenta.", "Empiecen distinto: <button data-hacer=\"unidas\">todas unidas</button> <button data-hacer=\"libres\">todas separadas</button>"]
  },
  rotulos: {
    escala: "Dibujo: 3 moléculas = 1 mmol/L; reacción frenada para verla", escalaCorta: "Reacción frenada para verla", escala1: "Pareja ampliada", frio: "frío", caliente: "caliente", tiempo: "tiempo", moleculas: "moléculas", porSeg: "parejas por segundo",
    separan: "se separan", unen: "se unen", unida: "unida", libre: "libre", color: "color del gas", concNo2: "[NO₂], mmol/L", espacio: "menos espacio", masEspacio: "más espacio", seUnen: "se unen", seSeparan: "se separan", qLog: "Q, mmol/L (cada marca, ×10)", sube: "sube", igual: "queda igual", baja: "baja",
    tel: "Empiezan unidas: {n} de 6", telCorre: "{n} NO₂ en tu muestra", salon: "NO₂ en todo el salón"
  },
  etiquetas: { pareja: "Separación de la pareja", temp: "Temperatura", trazo: "Tu trazo de la cuenta de NO₂", marcada: "Molécula marcada", embolo: "Volumen del recipiente", dir: "Tu predicción para NO₂", muestra: "Parejas unidas al empezar" }
};
