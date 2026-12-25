/* Guion: todo lo que la lección dice. Ninguna oración pasa de 15 palabras (lo revisa modelo.test.cjs).
   `pregunta` es el título del paso, sin pregunta; la única pregunta va en `tarea`.
   v_entr, v_1, v_sal, v_m, f_1, f_2, parte_1 y parte_2 se dibujan con subíndice. */
(typeof window === "undefined" ? globalThis : window).GUION = {
  titulo: "El filtro pasabanda", leccion: "Módulo 2, lección 3",
  partes: ["El problema", "Dos etapas", "Cuánto pasa", "Cortes cercanos", "La decisión", "Comprobación", "Al simulador"],
  pasos: [
    { id: "problema", parte: 0, indice: "El ruido que sí pasó", pregunta: "El ruido que el pasaaltas dejó pasar",
      texto: ["El pasaaltas de ganancia −20 ya quitó el nivel fijo y bajó el movimiento.", "De la señal de 0.1 V a 100 Hz dejó salir 1.9 V.", "Pero entra ruido de 0.2 V a 1000 Hz, donde pasa casi todo."],
      tarea: "¿Con qué amplitud sale ese ruido de 0.2 V?", campo: { k: "problema", t: "Amplitud", u: "V" },
      ayudas: ["A 1000 Hz el pasaaltas deja pasar casi toda la entrada: parte 1.", "El amplificador multiplica esa entrada por 20.", "Multiplica 0.2 V por 20."],
      bien: "20 · 0.2 V = 4 V: el ruido sale a más del doble que la señal.</p><p>El pasaaltas limpió lo lento, pero dejó pasar casi todo lo rápido.",
      mal: { entra: "Esa es la amplitud del ruido que entra. Falta la ganancia, 20.", sumo: "Sumaste la ganancia. La ganancia multiplica.", senal: "Eso pediría la señal de 0.1 V. Se pregunta por el ruido de 0.2 V.", util: "Esa es la señal útil que ya salía. Se pide el ruido de 0.2 V.", tope: "Ese es el tope del amplificador. La cuenta da menos de 8 V.", dividio: "Dividiste entre la ganancia. El amplificador multiplica por 20.", otro: "Toma la amplitud del ruido a 1000 Hz y aplica la ganancia.", ilegible: "Escribe un número de volts." } },

    { id: "ventana", parte: 1, indice: "Dos etapas seguidas", pregunta: "Dos etapas, una detrás de otra", libre: 1, antes: "Primero pasa el punto ámbar por 20 Hz y también por 800 Hz.",
      texto: ["Cambió el eje horizontal: ahora es frecuencia, de 0 a 1000 Hz. Entran 5 V.", "La salida del pasaaltas, v_1, entra a un pasabajas. Ninguna etapa amplifica aquí.", "Arrastra el punto ámbar para probar frecuencias lentas, medias y rápidas."],
      tarea: "¿Qué frecuencias salen con más de 4 V?", opciones: [
        { id: "medio", t: "Las del medio, lejos de 0 Hz y de 1000 Hz", bien: 1, r: "Sí: la primera etapa baja las lentas y la segunda, las rápidas.</p><p>Solo pasan bien las intermedias. El conjunto es un <b>filtro pasabanda</b>." },
        { id: "lentas", t: "Las lentas, entre 0 Hz y 30 Hz", r: "Ahí v_1 ya sale chica de la primera etapa: v_sal no pasa de 3.4 V." },
        { id: "rapidas", t: "Las rápidas, entre 700 Hz y 1000 Hz", r: "Ahí v_1 llega grande, pero v_sal queda debajo de 2.9 V." }] },

    { id: "aisla", parte: 1, indice: "R3 y el primer corte", pregunta: "La primera etapa con R3 conectada",
      texto: ["Una carga pasiva movía el corte. Aquí R3 = 10 kΩ toma corriente de v_1.", "C1 = 0.47 µF está en serie con R1 = 10 kΩ."],
      tarea: "¿Por qué R3 no cambia el corte f_1 de la primera etapa?",
      ayudas: ["Mira en el esquema de dónde viene la corriente que entra a R3.", "v_m sigue en 0 V: por eso C1 solo ve a R1.", "La salida del primer amplificador alimenta a R3 sin pedir corriente a C1."],
      opciones: [
        { id: "opamp", t: "Porque el amplificador entrega corriente a R3 sin alterar C1", bien: 1, r: "Sí: C1 solo se carga por R1 hacia v_m = 0 V.</p><p>f_1 depende solo de R1 y C1; f_2, solo de R4 y C2." },
        { id: "serie", t: "Porque R3 y R1 están en serie y compensan corrientes", r: "R3 no está en serie con R1: entre ellas está la salida del primer amplificador." },
        { id: "bloquea", t: "Porque C2 bloquea toda la corriente de R3", r: "Toda la corriente de R3 pasa hacia R4 y C2; nada la bloquea antes." }] },

    { id: "segunda", parte: 2, indice: "Lo que recibe la segunda", pregunta: "Lo que recibe la segunda etapa",
      texto: ["El eje horizontal llega ahora a 400 Hz. Aquí f_1 = 150 Hz y f_2 = 200 Hz.", "Entran 5 V a 200 Hz y v_1 vale 4 V. La parte es salida entre entrada: 4 ÷ 5 = 0.8.", "Esos 4 V entran a la segunda etapa, que corta justo en 200 Hz."],
      tarea: "¿Con qué amplitud sale v_sal de la segunda etapa?", campo: { k: "segunda", t: "Amplitud", u: "V" },
      ayudas: ["200 Hz es justo el corte f_2 de la segunda etapa.", "En su corte, el pasabajas deja pasar 0.71 de lo que recibe.", "Multiplica 0.71 por los 4 V que salen de la primera etapa."],
      bien: "0.7071 · 4 V ≈ 2.83 V. La segunda etapa recorta lo que dejó la primera, no los 5 V iniciales.",
      mal: { entrada: "Aplicaste 0.71 a los 5 V iniciales. A la segunda etapa solo entran 4 V.", v1: "Esa es v_1, antes del pasabajas. Falta el 0.71 de la segunda etapa.", parte: "Esa es la parte del conjunto. Falta aplicarla a los 5 V.", parte2: "Esa es solo la parte de la segunda etapa. Aplícala a los 4 V.", mitad: "En el corte de una etapa no queda la mitad: queda 0.71.", resta: "Restaste las dos pérdidas a los 5 V. La segunda reduce los 4 V.", promedio: "Promediaste las dos partes. La segunda etapa actúa sobre los 4 V.", otro: "A la segunda etapa entran 4 V justo en su frecuencia de corte.", ilegible: "Escribe un número de volts." } },

    { id: "producto", parte: 2, indice: "Combina las dos etapas", pregunta: "Combina lo que deja cada etapa",
      texto: ["Entraron 5 V y del conjunto salieron 2.83 V.", "La primera etapa dejó pasar la parte 0.8; la segunda, la parte 0.71."],
      tarea: "¿Qué operación representa el paso por las dos etapas?",
      ayudas: ["Divide lo que salió al final, 2.83 V, entre los 5 V que entraron.", "2.83 ÷ 5 da 0.57.", "Compara 0.57 con el resultado de cada opción."],
      opciones: [
        { id: "mult", t: "Multiplicar las dos partes: 0.8 · 0.71", bien: 1, r: "Sí: 2.83 V ÷ 5 V = 0.57. Tomar 0.71 de 0.8 es multiplicar.</p><p>En general, <b>parte = parte_1 · parte_2</b>." },
        { id: "prom", t: "Promediar las dos partes: (0.8 + 0.71) ÷ 2", r: "El promedio exacto daría 3.77 V. La segunda etapa volvió a bajar los 4 V." },
        { id: "resta", t: "Restar las dos pérdidas: 1 − 0.2 − 0.29", r: "La segunda etapa no quita 0.29 de 5 V: quita 0.29 de los 4 V." }] },

    { id: "completa", parte: 2, indice: "Fuera de los cortes", pregunta: "Fuera de los cortes: completa la cuenta",
      texto: ["Otro pasabanda corta en f_1 = 150 Hz y f_2 = 250 Hz.", "El eje vertical muestra la parte que sale. Revisa la cuenta a 100 Hz."],
      cuenta: ["Pasaaltas: f_1 ÷ f = 150 ÷ 100 = 1.5. Sale parte_1 = 1 ÷ √(1 + 1.5²) = 0.555.", "Pasabajas: f ÷ f_2 = 100 ÷ 250 = 0.4. Sale parte_2 = 1 ÷ √(1 + 0.4²) = 0.928.", "Conjunto: parte = 0.555 · 0.928 = 0.515. Ahora entran 200 Hz: parte_1 = 0.8 y f ÷ f_2 = 0.8."], boton: "Ver el paso {n} de 3",
      tarea: "¿Qué parte sale del conjunto a 200 Hz?", campo: { k: "completa", t: "Parte", u: "" },
      ayudas: ["Empieza por parte_2 del pasabajas, usando la razón 0.8.", "La diagonal del pasabajas mide √(1 + 0.8²) = 1.281; divide 1 entre 1.281.", "Multiplica esa parte_2 (0.781) por parte_1 (0.8)."],
      bien: "parte_2 = 1 ÷ 1.281 = 0.781, y 0.8 · 0.781 = 0.625.",
      mal: { solo2: "Esa es solo parte_2, del pasabajas. Falta multiplicarla por parte_1 (0.8).", solo1: "Esa es parte_1, que ya estaba dada. Calcula parte_2 y multiplícalas.", resta: "Restaste las pérdidas a 1. Las dos partes se multiplican.", promedio: "Promediaste parte_1 y parte_2. En cascada se multiplican.", invirtio: "Invertiste la razón del pasabajas: va f entre f_2 (0.8).", sinRaiz: "Falta sacar la raíz cuadrada en parte_2.", sinCuadrado: "Falta elevar 0.8 al cuadrado dentro de la raíz.", sinAmbos: "En parte_2 faltan dos cosas: el cuadrado y la raíz.", sinUno: "Falta sumar 1 dentro de la raíz de parte_2.", suma: "Sumaste las dos partes. Ninguna etapa amplifica: multiplícalas.", ejemplo: "Eso salía a 100 Hz. Ahora la señal está en 200 Hz.", otro: "Calcula primero parte_2 con la razón 0.8 y combínala con parte_1.", ilegible: "Escribe un número, por ejemplo 0.6." } },

    { id: "ejercicio", parte: 2, indice: "Ejercicio: cuánto sale", pregunta: "Ejercicio: cuánto sale en volts",
      texto: ["Un pasabanda sin ganancia extra corta en f_1 = {f1} Hz y f_2 = {f2} Hz.", "Entran {v} V a {f} Hz. El eje vertical vuelve a volts."],
      tarea: "¿Con qué amplitud sale?", campo: { k: "ejercicio", t: "Amplitud", u: "V" },
      ayudas: ["parte_1 = 1 ÷ √(1 + (f_1 ÷ f)²). parte_2 = 1 ÷ √(1 + (f ÷ f_2)²).", "parte_1 usa {f1} ÷ {f} = {r1} (da {p1}). parte_2 usa {f} ÷ {f2} = {r2} (da {p2}).", "Multiplica {p1} · {p2} y aplica ese producto a {v} V."],
      bien: "{p1} · {p2} = {p}, y {p} · {v} V = {s} V.",
      variantes: {
        ejercicio: { f1: "80", f2: "200", v: "5", f: "100", r1: "0.8", r2: "0.5", p1: "0.781", p2: "0.894", p: "0.698", s: "3.49", solucion: ["Pasaaltas: 80 ÷ 100 = 0.8, sale parte_1 = 1 ÷ √(1 + 0.8²) = 0.781.", "Pasabajas: 100 ÷ 200 = 0.5, sale parte_2 = 1 ÷ √(1 + 0.5²) = 0.894.", "Producto: 0.781 · 0.894 = 0.698, y 0.698 · 5 V = 3.49 V."] },
        ejerciciob: { f1: "150", f2: "200", v: "4", f: "300", r1: "0.5", r2: "1.5", p1: "0.894", p2: "0.555", p: "0.496", s: "1.98", solucion: ["Pasaaltas: 150 ÷ 300 = 0.5, sale parte_1 = 1 ÷ √(1 + 0.5²) = 0.894.", "Pasabajas: 300 ÷ 200 = 1.5, sale parte_2 = 1 ÷ √(1 + 1.5²) = 0.555.", "Producto: 0.894 · 0.555 = 0.496, y 0.496 · 4 V = 1.98 V."] } },
      mal: { parte: "Esa es la parte del conjunto. Aplícala a los {v} V.", solo1: "Contaste solo el pasaaltas. Falta multiplicar por parte_2 del pasabajas.", solo2: "Contaste solo el pasabajas. Falta multiplicar por parte_1 del pasaaltas.", resta: "Restaste las dos pérdidas. Debes multiplicar parte_1 por parte_2.", inv1: "En el pasaaltas va f_1 entre f, no al revés.", inv2: "En el pasabajas va f entre f_2, no al revés.", invAmbas: "Invertiste las dos razones: usa f_1 ÷ f y f ÷ f_2.", sinRaiz: "Faltó sacar la raíz cuadrada en las dos etapas.", sinCuadrado: "Faltó elevar al cuadrado las dos razones.", sinAmbos: "Faltaron dos cosas en cada etapa: el cuadrado y la raíz.", entra: "Esa es la entrada. Cada etapa reduce una parte.", otro: "Calcula por separado la parte de cada etapa y combínalas con la entrada.", ilegible: "Escribe un número de volts." } },

    { id: "cerca", parte: 3, indice: "Cortes que se acercan", pregunta: "Cuando los dos cortes se acercan", libre: 1, antes: "Primero lleva f_2 desde 500 Hz hasta 100 Hz.",
      texto: ["Cambió el eje vertical: muestra la parte que sale, de 0 a 1.", "El horizontal llega a 600 Hz. f_1 sigue fijo en 100 Hz.", "Arrastra el punto ámbar a la izquierda para acercar f_2 hacia 100 Hz."],
      tarea: "¿Qué le pasa a la cima de la curva gruesa al acercar f_2?", opciones: [
        { id: "hunde", t: "Se hunde y nunca llega a 1", bien: 1, r: "Sí: ninguna etapa llega exactamente a 1, así que su producto tampoco.</p><p>Al acercarlos, la segunda etapa cae antes de que suba toda la primera." },
        { id: "uno", t: "Se queda en 1 y se vuelve más angosta", r: "Con f_2 en 500 Hz la cima apenas llega a 0.83, y baja aún más." },
        { id: "sube", t: "Sube arriba de 1 al juntarse los cortes", r: "Multiplicar dos partes menores que 1 siempre da menos que cualquiera de ellas." }] },

    { id: "juntos", parte: 3, indice: "Dos cortes iguales", pregunta: "Los dos cortes en la misma frecuencia",
      texto: ["Deja los dos cortes iguales: f_1 = 100 Hz y f_2 = 100 Hz.", "La cima del conjunto queda justo en 100 Hz."],
      tarea: "¿Qué parte sale del conjunto en esa cima de 100 Hz?", campo: { k: "juntos", t: "Parte", u: "" },
      ayudas: ["100 Hz es el corte de las dos etapas al mismo tiempo.", "En su propio corte, cada etapa deja pasar la parte 0.71.", "Multiplica 0.71 de la primera etapa por 0.71 de la segunda."],
      bien: "0.71 · 0.71 = 0.5: con cortes iguales, ni en la cima pasa más de la mitad.</p><p>Para conservar 0.8 de la señal, f_1 y f_2 deben separarse.",
      mal: { una: "Eso deja pasar una sola etapa en su corte. Aquí pasa por las dos.", todo: "En 100 Hz las dos etapas ya recortaron la señal.", suma: "Sumaste las dos partes. En cascada debes multiplicarlas.", resta: "Restaste las dos pérdidas a 1. Debes multiplicar 0.71 por 0.71.", mitad: "Dividiste 0.71 entre 2. La segunda etapa multiplica por 0.71, no por 0.5.", pierde: "Eso pierde una etapa sola. Se pide lo que sale de las dos.", otro: "A 100 Hz cada etapa está en su corte. Combina las dos etapas.", ilegible: "Escribe un número, por ejemplo 0.6." } },

    { id: "ganancia", parte: 4, indice: "Etapas con ganancia", pregunta: "Dos etapas activas que también amplifican",
      texto: ["Ahora la primera etapa multiplica por −10 (R1 = 10 kΩ, R2 = 100 kΩ).", "En la segunda, R3 = 10 kΩ, R4 = 20 kΩ y C2 = 0.015 µF.", "Juntas dan ganancia 20. Entran 0.1 V; el eje vertical vuelve a volts. El horizontal llega a 1000 Hz."],
      tarea: "¿Cuál es el corte f_2 de esta segunda etapa?", campo: { k: "ganancia", t: "f_2", u: "Hz" },
      ayudas: ["En el pasabajas activo, el corte lo fijan C2 y R4.", "R4 · C2 = 20 kΩ · 0.015 µF = 0.3 ms.", "Multiplica 6.28 por 0.3 ms, divide 1 entre eso y pásalo a Hz."],
      bien: "1 ÷ (6.28 · 0.3 ms) = 0.531 kHz = 531 Hz.</p><p>La ganancia total es (−10) · (−2) = 20. Cada componente sale con 20 · parte · entrada.",
      mal: { conR3: "Usaste R3. En el pasabajas activo, C2 se vacía solo por R4.", suma: "Sumaste R3 y R4. Con v_m en 0 V, C2 solo acompaña a R4.", paralelo: "Pusiste R3 y R4 en paralelo. C2 solo va junto a R4.", sin: "Falta el 6.28 en la cuenta.", khz: "Eso está en kHz. El campo pide Hz.", inverso: "Eso es 6.28 · R4 · C2, en ms. Falta dividir 1 entre eso.", etapa1: "Ese es f_1, de la primera etapa. Se pide f_2, de la segunda.", otro: "Recuerda qué resistencia está en paralelo con C2 en el pasabajas activo.", ilegible: "Escribe un número de hertz." } },

    { id: "decide", parte: 4, indice: "Elige los dos capacitores", pregunta: "Elige los dos capacitores",
      texto: ["Cambió el eje vertical a parte que sale. La ganancia total sigue en 20.", "Entran movimiento (0.5 V, 2 Hz) y señal (0.1 V, 100 Hz). También ruido (0.2 V, 1000 Hz).", "Fila 1 a 1000 Hz: sale parte 0.167, por 20 y 0.2 V da 0.67 V."],
      huecos: [
        { tarea: "Con 0.47 µF y 0.033 µF, ¿cuántos volts de ruido salen?", campo: { k: "ruido1", t: "Ruido", u: "V" },
          ayudas: ["A 1000 Hz el pasaaltas deja parte_1 ≈ 1; calcula parte_2 con f_2 = 241 Hz.", "1000 ÷ 241 = 4.15, así que parte_2 = 1 ÷ √(1 + 4.15²) = 0.234.", "Multiplica 0.234 por la ganancia 20 y por los 0.2 V de ruido."],
          bien: "1000 ÷ 241 = 4.15: sale la parte 0.234. Por 20 y 0.2 V quedan 0.94 V.",
          mal: { parte: "Esa es la parte a 1000 Hz. Faltan la ganancia 20 y los 0.2 V.", sinVolts: "Faltó multiplicar por los 0.2 V del ruido que entra.", sinGanancia: "Faltó multiplicar por la ganancia total: 20.", soloG1: "Usaste ganancia 10. Falta el factor 2 de la segunda etapa.", soloG2: "Usaste ganancia 2. Falta el factor 10 de la primera etapa.", todo: "Eso saldría sin el pasabajas. Calcula antes qué parte pasa a 1000 Hz.", razon: "Esa es la razón 1000 ÷ 241. Falta sacar la parte, la ganancia y los volts.", senal: "Esa es la señal a 100 Hz. Se pregunta por el ruido a 1000 Hz.", otro: "Calcula la parte a 1000 Hz y aplica ganancia total y entrada.", ilegible: "Escribe un número de volts." } },
        { texto: ["Piden a 100 Hz parte 0.8 o más.", "Movimiento y ruido: 1 V o menos cada uno."],
          tarea: "¿Qué par de capacitores cumple las tres condiciones?", fijo: 1,
          ayudas: ["Revisa primero qué filas conservan al menos 0.80 en la columna de señal.", "Descarta la fila donde el movimiento pase de 1 V.", "Comprueba en la que queda que el ruido tampoco pase de 1 V."],
          opciones: [
            { id: "c1", t: "0.22 µF y 0.047 µF", r: "Baja movimiento y ruido, pero sus cortes cercanos dejan la señal en 0.70." },
            { id: "c2", t: "0.47 µF y 0.033 µF", bien: 1, r: "Sí: la señal conserva 0.87 (1.75 V). El movimiento queda en 0.59 V y el ruido en 0.94 V.</p><p>Además, el nivel fijo de 1 V sale en 0 V." },
            { id: "c3", t: "1 µF y 0.015 µF", r: "Conserva 0.97 de la señal, pero deja pasar demasiado movimiento y ruido." }] }],
      nota: "Son condiciones de ejemplo; el músculo real abarca toda una banda. Es simulación: no conectes electrodos a nadie." },

    { id: "recuerda1", parte: 5, indice: "Sin figura: cortes iguales", pregunta: "Sin mirar la figura: dos cortes iguales",
      texto: ["Un pasaaltas y un pasabajas sin ganancia extra cortan los dos en 300 Hz.", "Entran 4 V de amplitud, justo a 300 Hz."],
      tarea: "¿Con qué amplitud sale del conjunto?", campo: { k: "recuerda1", t: "Amplitud", u: "V" },
      ayudas: ["300 Hz es la frecuencia de corte de ambas etapas.", "Cada etapa deja pasar 0.71, así que juntas dejan 0.71 · 0.71 = 0.5.", "Aplica esa mitad a los 4 V de entrada."],
      bien: "0.71 · 0.71 = 0.5, y 0.5 · 4 V = 2 V.",
      mal: { una: "Eso sale de una sola etapa. Falta pasar por la segunda.", entra: "En 300 Hz las dos etapas están en su corte y reducen la señal.", parte: "Esa es la parte del conjunto. Aplícala a los 4 V.", parte1: "Esa es la parte de una sola etapa, sin la otra ni los 4 V.", resta: "Restaste las pérdidas. En cascada las partes se multiplican.", otro: "Recuerda cuánto deja cada etapa en su corte y combina las dos.", ilegible: "Escribe un número de volts." } },

    { id: "recuerda2", parte: 5, indice: "El nivel fijo", pregunta: "El nivel fijo y la primera etapa",
      texto: ["A tu circuito entran 1 V fijo del electrodo y 0.1 V de señal.", "La primera etapa tiene ganancia −10 y su salida topa en ±8 V."],
      tarea: "¿Para qué sirve colocar C1 desde la primera etapa?",
      ayudas: ["Piensa qué voltaje pediría 1 V fijo multiplicado por −10.", "Pediría −10 V, pero el amplificador no pasa de −8 V.", "Piensa qué pieza frena ese 1 V fijo desde la entrada."],
      opciones: [
        { id: "fijo", t: "Para bloquear el nivel fijo antes de saturar la primera etapa", bien: 1, r: "Sí: sin C1 al inicio, el 1 V fijo pediría −10 V.</p><p>La primera salida se pegaría en −8 V y borraría la señal." },
        { id: "ruido", t: "Para bajar el ruido de 1000 Hz desde la entrada", r: "C1 es el pasaaltas: deja pasar casi todo el ruido de 1000 Hz. Lo rápido lo reduce C2." },
        { id: "doble", t: "Para duplicar la ganancia de la primera etapa", r: "La ganancia la fijan R2 y R1. C1 bloquea lo fijo y reduce lo lento." }] },

    { id: "simulador", parte: 6, indice: "Predice el simulador", pregunta: "Predice antes de simular", prediccion: 1,
      texto: ["En cada corrida la figura volverá a mostrar voltaje contra tiempo, en ms.", "La 1 junta dos etapas sin ganancia extra que cortan ambas en 159 Hz.", "La 2 y la 3 usan tu filtro, de ganancia 20. Entra una mezcla."],
      tarea: "¿Qué amplitud sale en cada corrida?", boton: "Ver el resultado",
      campos: [
        { k: "c1", t: "Amplitud de la salida, corrida 1", u: "V", f: "iguales", pide: "6 V, 159 Hz", mide: "v_sal, V" },
        { k: "c2", t: "Amplitud de la señal, corrida 2", u: "V", f: "elegido", pide: "0.1 V, 100 Hz", mide: "señal, V" },
        { k: "c3", t: "Amplitud del ruido, corrida 3", u: "V", f: "elegido", pide: "0.15 V, 1000 Hz", mide: "ruido, V" }],
      ayudas: ["En la 1, cada etapa deja pasar 0.71 de lo que recibe.", "En la 2, la tabla daba parte 0.87 a 100 Hz; incluye ganancia y volts.", "En la 3 pasa la parte 0.234, pero ahora entran 0.15 V."], ilegible: "Falta un número en la corrida {n}.",
      mal: {
        c1: { una: "En la 1 contaste una sola etapa: pasa por las dos.", entra: "En la 1, 159 Hz es el corte de ambas etapas.", parte: "En la 1 faltó aplicar la parte del conjunto a los 6 V.", resta: "En la 1 restaste las pérdidas en vez de multiplicar las partes.", otro: "En la 1, las dos etapas están en su corte al mismo tiempo." },
        c2: { sinGanancia: "En la 2 faltó la ganancia total, 20.", soloG2: "En la 2 faltó la ganancia 10 de la primera etapa.", parte: "En la 2 revisa que estén incluidas las dos ganancias y los 0.1 V.", sinVolts: "En la 2 faltaron los 0.1 V de la señal.", todo: "En la 2 faltó la parte 0.87 que conservan las dos etapas.", entra: "En la 2 pusiste lo que entra.", otro: "En la 2 combina la parte de 100 Hz, la ganancia total y la entrada." },
        c3: { sinGanancia: "En la 3 faltó la ganancia total, 20.", soloG1: "En la 3 faltó la ganancia 2 de la segunda etapa.", soloG2: "En la 3 faltó la ganancia 10 de la primera etapa.", parte: "En la 3 pusiste la parte: faltan la ganancia y los 0.15 V.", todo: "En la 3 faltó la reducción del pasabajas a 1000 Hz.", tabla: "En la 3 entran 0.15 V de ruido, no los 0.2 V de la tabla.", otro: "En la 3 junta la parte a 1000 Hz, la ganancia y los 0.15 V." } },
      bien: "Acertaste {n} de 3.", cierre: "En la mezcla entraron 1 V fijo, movimiento, señal y ruido.</p><p>La salida quedó centrada en 0 V, con 1.75 V de señal. Aún quedan movimiento y ruido.",
      nota: "Resultados de {version}. El amplificador es un modelo propio, no un chip real.", archivo: "Descargar el circuito (.cir)", ver: "Ver la {n}" },

    { id: "fin", parte: 6, indice: "Lo que ya sabes", pregunta: "Lo que ya sabes hacer",
      texto: ["Conectas un pasaaltas y un pasabajas activos para conservar una banda intermedia.", "Calculas cuánto sale del conjunto multiplicando las partes de cada etapa.", "Explicas por qué acercar demasiado los dos cortes hunde la cima de la curva.", "Eliges los dos cortes y explicas por qué C1 va al inicio."],
      nota: "Quedan fuera pasabandas de un amplificador, tolerancias y ruido de muchas frecuencias.",
      queda: "Queda estudiada. Para dominarla, repite los ejercicios sin ayudas en una semana.", falta: "Te faltan por resolver: {lista}.", completa: "Resolviste todos los pasos.", curso: "Volver al curso" }
  ],
  tabla: { nombre: "Corridas del simulador", corrida: "Nº", f: "Circuito", pide: "Entra", mide: "Mide", tuyo: "Tu valor", salio: "Simulador" },
  pares: { nombre: "Pares de capacitores y lo que sale", par: "C1 / C2", cortes: "f_1 / f_2", senal: "Señal", mov: "Mov., V", ruido: "Ruido, V", falta: "?" },
  rotulos: {
    entra: "v_entr", v1: "v_1", sale: "v_sal", p1: "parte_1", p2: "parte_2", prod: "conjunto",
    ms: "ms", Hz: "Hz", amplitud: "v_sal (V)", parte: "parte que sale", oculta: "La figura vuelve cuando respondas.",
    c1: "Corrida 1: cortes iguales", c23: "Corridas 2 y 3: pasabanda elegido",
    f1: "f_1 = {f} Hz", f2: "f_2 = {f} Hz", tope: "tope: ±8 V", meta: "meta: 0.8 o más",
    lecturaF: "f = {f} Hz · v_1 = {a} V · v_sal = {b} V",
    lecturaC: "f_1 = 100 Hz · f_2 = {f} Hz",
    alta: "pasaaltas ({f} Hz)", baja: "pasabajas ({f} Hz)", falta: "?"
  },
  asas: {
    frec: "Frecuencia de la señal de entrada", frecV: "{f} hertz; v 1, {a} volts; v sal, {b} volts",
    corte2: "Frecuencia de corte f 2 del pasabajas", corte2V: "{f} hertz"
  },
  figura: {
    problema: "Voltaje contra tiempo, de 0 a 20 milisegundos. La entrada combina nivel de 1 volt, señal y ruido de 1000 hertz.",
    problemaSale: "La salida del pasaaltas aparece centrada en 0 volts con una onda rápida grande.",
    ventana: "Amplitud en volts contra frecuencia. En {f} hertz, v 1 mide {a} volts y v sal mide {b} volts.",
    aisla: "Curva del filtro pasabanda con cortes en 34 hertz y 482 hertz. Se destaca la unión entre v 1 y R3.",
    segunda: "Barras en 200 hertz con cortes en 150 y 200 hertz: entran 5 volts, v 1 mide 4 volts y se pregunta v sal.",
    segundaSale: "En 200 hertz, v sal mide 2.83 volts.",
    producto: "En 200 hertz se comparan las tres barras: entran 5 volts, v 1 vale 4 volts y salen 2.83 volts.",
    completa: "Parte que sale contra frecuencia, con cortes en 150 y 250 hertz. Se marca un signo de pregunta en 200 hertz.",
    completaPaso: "En 100 hertz se marca la parte 0.515.",
    completaSale: "En 200 hertz la curva pasa por la parte 0.625.",
    ejercicio: "Amplitud contra frecuencia. Cortes en {f1} y {f2} hertz; entran {v} volts.",
    ejercicioSale: "Curva del pasabanda: en {f} hertz salen {s} volts.",
    cerca: "Parte que sale contra frecuencia. f 1 vale 100 hertz; f 2 vale {f} hertz.",
    juntos: "Dos curvas individuales con corte común en 100 hertz; se pregunta qué parte sale en la cima.",
    juntosSale: "La curva del producto alcanza su cima de 0.5 en 100 hertz.",
    ganancia: "Amplitud hasta 2.4 volts para entrada de 0.1 volts. Dos etapas activas con ganancia total 20.",
    gananciaSale: "Curva amplificada con segundo corte en 531 hertz.",
    decide: "Parte que sale contra frecuencia. En 100 hertz se marca la meta de 0.8 o más.",
    decideSale: "Curvas de los tres pares comerciales: solo 0.47 y 0.033 microfarads cumple las tres metas.",
    oculta: "La figura vuelve cuando respondas.",
    recuerda1Sale: "Curva con dos cortes en 300 hertz: de 4 volts salen 2 volts.",
    recuerda2: "Dos etapas activas con ganancias menos 10 y menos 2. Cada una topa en 8 volts y C1 va al inicio.",
    simAntes: "Circuitos de las corridas: dos etapas de cortes iguales y el pasabanda elegido.",
    sim: "Corrida {n}: v entrada y v sal contra el tiempo en milisegundos."
  },
  botones: { atras: "Atrás", seguir: "Continuar", saltar: "Saltar", revisar: "Revisar", ayuda: "Pedir ayuda", otraAyuda: "Más ayuda ({n} de 3)", repetir: "Hacerlo otra vez", solucion: "Ver la solución", variante: "Intentar con otros números", porAyuda: "Usaste las tres ayudas. Inténtalo con otros números, sin ellas.", resumen: "Resumen", tema: "Cambiar entre claro y oscuro", cerrar: "Cerrar", indice: "Pasos de la lección", hecho: "resuelto", paso: "Paso {n} de {m}", pusiste: "Pusiste {v}." },
  resumen: { titulo: "Resumen de la lección", nota: "f_1 es el corte del pasaaltas (etapa 1); f_2, el del pasabajas (etapa 2).", filas: [
    { fig: "banda", t: "Qué deja pasar", d: "El pasaaltas quita el nivel fijo y lo lento; el pasabajas baja lo rápido. Pasan mejor las frecuencias entre f_1 y f_2." },
    { fig: "producto", t: "Cuánto sale", d: "La segunda etapa recorta lo que dejó la primera: <span class=\"v\">parte = parte_1 · parte_2.</span> Pasaaltas: parte_1 = 1 ÷ √(1 + (f_1 ÷ f)²). Pasabajas: parte_2 = 1 ÷ √(1 + (f ÷ f_2)²). Con ganancias, se multiplican todas." },
    { fig: "cerca", t: "Cortes cercanos", d: "La parte nunca llega a 1. Si f_1 = f_2, la cima cae a <span class=\"v\">0.71 · 0.71 = 0.5.</span>" },
    { fig: "orden", t: "Orden de las etapas", d: "Con nivel fijo grande, el pasaaltas va primero para no saturar la primera etapa." }] }
};
