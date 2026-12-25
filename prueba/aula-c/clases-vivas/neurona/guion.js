/* Guion: todo lo que la lección dice. La escena pide frases por clave; {así} entran los números que da el modelo. Aquí no hay código. */
window.GUION = {
  titulo: "Cómo decide una neurona",
  momentos: [
    { id: "empuja", nombre: "Un empujón", frases: {
      inicio: ["Una neurona recibe empujones eléctricos de otras. ¿Cuándo responde?", "Esta línea es su membrana. Jala el punto hacia arriba y suéltalo."],
      regresa: ["Regresó sola a su reposo: esta vez no respondió.", "Empújala más fuerte."],
      ayuda: ["Regresó otra vez.", "Llega hasta la línea punteada y suelta."],
      logro: ["La empujaste {tuyo} milivolts y ella subió {suyo} más por su cuenta.", "Esa respuesta es un impulso; su nombre formal es potencial de acción."] } },
    { id: "umbral", nombre: "El límite", frases: {
      inicio: ["¿Qué tan fuerte hay que empujarla para que ya no regrese?", "Sube la línea ámbar hasta donde crees que está ese límite. <button data-hacer=\"ver\">Prefiero verlo</button>"],
      busca: ["Ahora busca el límite.", "Jala, suelta y mira si la línea regresa o se escapa hacia arriba."],
      baja: ["Regresó: el límite está más arriba.", "Empuja más fuerte."],
      alta: ["Se escapó: el límite está más abajo.", "Empuja menos."],
      cerca: ["El límite está entre tus dos empujones.", "Prueba uno intermedio."],
      ayuda: ["La línea punteada parte a la mitad lo que falta por revisar.", "Empuja hasta ahí y suelta."],
      logro: ["Difieren en una centésima de milivolt: uno regresa y el otro se dispara.", "Ese límite se llama umbral. En este modelo, sin ruido y con un empujón breve, está {umbral} milivolts arriba del reposo."] } },
    { id: "altura", nombre: "La altura", frases: {
      inicio: ["Este es el impulso completo. ¿Puedes hacer que suba el doble?", "Jala el punto: la respuesta cambia mientras lo mueves."],
      debajo: ["Por debajo del umbral no hay impulso.", "Vuelve a subir el punto."],
      medio: ["Lo empujas más fuerte. ¿Qué cambia y qué se queda igual?", "Sigue subiendo."],
      logro: ["Con {menos} o con {mas} milivolts llega casi a la misma altura; solo sale antes.", "Al pasar el umbral se abren canales de sodio, y cada uno hace que se abran más. Por eso se dice que responde todo o nada."] } },
    { id: "otravez", nombre: "Otra vez", frases: {
      inicio: ["Dos empujones iguales, dos impulsos. ¿Qué tan juntos pueden ir?", "Acerca el segundo al primero."],
      lejos: ["Todavía salen los dos.", "Acércalo más."],
      medio: ["El segundo ya no salió.", "Déjalo en ese momento y empújalo más fuerte."],
      fuerte: ["Con {f} milivolts sí salió, {ms} milisegundos después del primero.", "Acércalo más y vuelve a probar con fuerza."],
      ayuda: ["El círculo punteado marca un empujón fuerte y muy cercano al primero.", "Lleva ahí el segundo."],
      logro: ["Ni con {f} milivolts volvió a salir: solo subió lo que tú la empujaste.", "Es el periodo refractario: los canales de sodio se traban un rato y los de potasio siguen abiertos. La franja muestra cuántos de sodio ya están listos."] } },
    { id: "seguido", nombre: "La cuenta", frases: {
      inicio: ["Si los impulsos miden casi lo mismo, ¿cómo se distingue un empujón fuerte de uno débil?", "Ahora el empujón no se suelta. Súbelo poco a poco."],
      medio: ["Ya dispara una y otra vez.", "Sube más y compara cuántos salen y qué tan altos son."],
      logro: ["Al empujarla más fuerte salen más impulsos en el mismo tiempo, y no son más altos.", "Eso es la frecuencia de disparo. En tu piel hay receptores que la usan para avisar cuánto aprietas."] } },
    { id: "viaja", nombre: "Viaja", frases: {
      inicio: ["Hasta aquí viste un solo tramo. Detrás hay {cm} centímetros de axón.", "Empuja solo el de enfrente. ¿Se enterará el otro extremo?"],
      regresa: ["No alcanzó: parte del empujón se repartió entre los tramos vecinos.", "Empújalo más fuerte."],
      ayuda: ["Se volvió a repartir entre los vecinos.", "Llega hasta la línea punteada y suelta."],
      corre: ["", ""],
      medio: ["Cada tramo empujó al siguiente hasta pasarlo del umbral. El último llegó igual de alto.", "¿Y si una parte no tuviera canales de sodio? Baja el punto ámbar de la derecha."],
      logro: ["Donde no hay canales de sodio, el empujón se apaga en un par de centímetros.", "Con canales viaja a {vel} metros por segundo en este modelo. En tu mano, las fibras más rápidas llegan a unos 50 porque tienen mielina; sin ella, cerca de 1."] } },
    { id: "choque", nombre: "Dos impulsos", frases: {
      inicio: ["Ahora salen dos impulsos, uno de cada extremo.", "Empuja el de atrás; el de enfrente sale al mismo tiempo."],
      regresa: ["No alcanzó a disparar.", "Empújalo más fuerte."],
      corre: ["", ""],
      pregunta: ["Están por encontrarse. ¿Qué va a pasar?", "<button data-hacer=\"cruzan\">Se cruzan</button> <button data-hacer=\"rebotan\">Rebotan</button> <button data-hacer=\"apagan\">Se apagan</button>"],
      choque: ["Se apagaron: cada uno llegó a membrana que el otro acababa de usar.", "¿Cuánto hay que retrasar el de atrás para que cada uno llegue al otro extremo? Mueve el punto ámbar."],
      chocan: ["Volvieron a encontrarse a medio camino.", "Prueba otro retraso."],
      nada: ["El de atrás ni siquiera salió.", "¿Qué había pasado en ese extremo un momento antes?"],
      logro: ["Cada uno recorrió todo el axón, uno después del otro, con {ms} milisegundos de diferencia.", "¿De qué se compone ese tiempo? <button data-hacer=\"mitad\">Medio viaje</button> <button data-hacer=\"viaje\">El viaje y la recuperación</button> <button data-hacer=\"solo\">Solo la recuperación</button>"],
      mitad: ["A medio viaje se encuentran, y ahí se apagaron.", "<button data-hacer=\"viaje\">El viaje y la recuperación</button> <button data-hacer=\"solo\">Solo la recuperación</button>"],
      solo: ["Falta algo: antes de recuperarse, ese extremo tuvo que recibir al primer impulso.", "<button data-hacer=\"mitad\">Medio viaje</button> <button data-hacer=\"viaje\">El viaje y la recuperación</button>"],
      viaje: ["Sí: el primero recorre todo el axón y ese extremo se recupera. Solo entonces sale el segundo.", "Mueve otra vez el punto ámbar y ve en qué momento deja de salir."] } }
  ],
  salon: {
    entra: ["Cada teléfono del grupo es un tramo del mismo axón.", "Simulación con 29 compañeros ficticios. En tu tramo, los canales de sodio están tapados."],
    falta: ["El impulso llega hasta tu tramo y ahí se apaga.", "Destapa tus canales en el teléfono."],
    poco: ["Con {pc} por ciento de tus canales, tu tramo no alcanza a empujar al siguiente.", "Destapa más."],
    logro: ["El impulso llegó al otro extremo: los 30 tramos dispararon.", "Empezaste con un tramo que regresaba solo. La anestesia local logra eso mismo: tapa los canales de sodio de un tramo del nervio."]
  },
  rotulos: {
    modelo: "Modelo de Hodgkin y Huxley: axón de calamar a 6.3 °C, sin sinapsis ni mielina", modeloCorto: "Modelo: axón de calamar a 6.3 °C", reposo: "reposo, −65 mV", empujon: "{v} mV", tuyo: "tu empujón", marca: "tu marca", umbral: "umbral: {v} mV", sodio: "canales de sodio abiertos",
    listas: "canales de sodio listos", cuenta: "{v} impulsos en 100 ms", uno: "1 impulso", cero: "ningún impulso", cerca: "extremo de enfrente", lejos: "a {cm} cm", con: "con canales", sin: "sin canales", retraso: "retraso: {v} ms", tel: "Tu tramo del axón", tapados: "tapados", libres: "libres"
  },
  etiquetas: {
    empuja: "Empujar la membrana. Prepara con las flechas y suelta con Entrar", marca: "Dónde crees que está el límite. Fíjalo con Entrar", altura: "Fuerza del empujón", segundo: "Segundo empujón: izquierda y derecha cambian cuándo; arriba y abajo, su fuerza",
    corriente: "Empujón sostenido", borde: "Hasta dónde hay canales de sodio", cuando: "Retraso del impulso de atrás", canales: "Canales de sodio libres en tu tramo", mv: "{v} milivolts", ms: "{v} milisegundos después, {f} milivolts", cm: "{v} centímetros", ua: "{v} microamperes por centímetro cuadrado", pc: "{v} por ciento"
  }
};
