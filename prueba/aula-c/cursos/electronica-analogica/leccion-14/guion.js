/* Guion: todo lo que la lección dice. Ninguna oración pasa de 15 palabras (lo revisa modelo.test.cjs).
   `pregunta` es el título del paso, sin pregunta; la única pregunta va en `tarea`.
   v_B, v_E, v_C, v_entr, R_C, R_E, R_E1, R_E2, C_E, I_E, r_e y V_CC se dibujan con subíndice. */
(typeof window === "undefined" ? globalThis : window).GUION = {
  titulo: "Emisor común", leccion: "Módulo 3, lección 3",
  partes: ["La base y el colector", "Con R_E", "Capacitor en el emisor", "R_E partida", "El op amp por dentro", "Comprobación", "Al simulador"],
  pasos: [
    { id: "invierte", parte: 0, indice: "La base y el colector", pregunta: "Mueve la base del transistor", libre: 1, antes: "Primero sube el punto ámbar a +0.10 V y luego bájalo a −0.10 V.",
      texto: ["Fuente V_CC = 12 V; R_E = 1 kΩ y R_C = 4 kΩ.", "v_B, v_E y v_C son los voltajes de base, emisor y colector.", "C1 suma señal. Aquí desprecia la corriente de base.", "Sube y baja el punto ámbar."],
      tarea: "Cuando la señal sube la base +0.10 V, ¿por qué v_C baja 0.40 V?", opciones: [
        { id: "corriente", t: "Aumenta la corriente y la caída en R_C", bien: 1, r: "Sí: el emisor copia los +0.10 V. En R_E: 0.10 V ÷ 1 kΩ = 0.10 mA más.</p><p>En R_C: 0.10 mA · 4 kΩ = 0.40 V más de caída. Este circuito es un <b>amplificador en emisor común</b>." },
        { id: "capacitor", t: "C1 invierte la señal antes de la base", r: "Mira la línea de v_B: cuando la entrada sube, la base también sube." },
        { id: "fuente", t: "Disminuye el voltaje de la fuente de 12 V", r: "La fuente no cambia. Mira qué pasa con la corriente." }] },

    { id: "razon_rc_re", parte: 1, indice: "Cuánto amplifica", pregunta: "Del cambio en la base a la ganancia",
      texto: ["Ahora entra una senoidal de 0.10 V de amplitud a 1 kHz.", "Δ indica un cambio; v_entr es el voltaje de entrada.", "I_E es corriente del emisor, en mA. Aproxima 0.7 V entre base y emisor."],
      cuenta: ["El emisor sigue a la base: un cambio Δv_entr aparece casi igual en R_E.", "Ese cambio mueve la corriente del emisor: ΔI_E = Δv_entr ÷ R_E.", "Esa corriente cruza R_C y resta voltaje arriba: Δv_C = −R_C · (Δv_entr ÷ R_E)."], boton: "Ver el paso {n} de 3",
      tarea: "Al dividir Δv_C entre Δv_entr, ¿qué ganancia queda?",
      ayudas: ["Mira el tercer paso: Δv_C = −R_C · (Δv_entr ÷ R_E).", "Divide los dos lados entre Δv_entr.", "Se cancela Δv_entr y queda la razón entre las dos resistencias."],
      opciones: [
        { id: "rcre", t: "−R_C ÷ R_E, aquí −4 kΩ ÷ 1 kΩ = −4", bien: 1, r: "Sí: la ganancia es R_C entre lo que hay en el emisor.</p><p>El signo menos dice que la salida sale invertida." },
        { id: "rerc", t: "−R_E ÷ R_C, aquí −1 kΩ ÷ 4 kΩ = −0.25", r: "Con −0.25 la onda del colector saldría más chica que la de la base." },
        { id: "noinv", t: "1 + R_C ÷ R_E, aquí 1 + 4 kΩ ÷ 1 kΩ = 5", r: "Esa es la fórmula del no inversor con op amp. Aquí la salida sale invertida." }] },

    { id: "completa_re", parte: 1, indice: "Con R_E: completa", pregunta: "Emisor común con R_E: completa la cuenta",
      texto: ["La amplitud de una onda mide cuánto se aparta de su centro.", "La amplitud siempre se escribe positiva.", "Revisa el ejemplo con R_C = 4.7 kΩ y R_E = 1.0 kΩ."],
      cuenta: ["Ganancia: −4.7 kΩ ÷ 1.0 kΩ = −4.7. Su magnitud es 4.7.", "Entra una senoidal de 0.20 V de amplitud.", "Sale invertida con amplitud 4.7 · 0.20 V = 0.94 V. Ahora R_C = 3.9 kΩ y R_E = 1.0 kΩ."], boton: "Ver el paso {n} de 3",
      tarea: "Si siguen entrando 0.20 V, ¿con qué amplitud sale la onda en v_C?", campo: { k: "completa_re", t: "Amplitud", u: "V" },
      ayudas: ["La magnitud de la ganancia es 3.9 kΩ ÷ 1.0 kΩ = 3.9.", "Cada volt de entrada produce 3.9 V a la salida.", "Multiplica 3.9 por 0.20 V."],
      bien: "3.9 · 0.20 V = 0.78 V de amplitud, invertida y fijada solo por dos resistencias.</p><p>Comprueba: 0.78 < 0.94, porque R_C bajó.",
      mal: { signo: "El menos indica inversión, pero la amplitud se escribe positiva.", ganancia: "Esa es la magnitud de la ganancia. Falta aplicarla a la entrada.", suma1: "Sumaste 1 a la ganancia. Aquí la magnitud es solo R_C ÷ R_E.", divide: "Dividiste entre la ganancia. El amplificador multiplica la entrada.", copia: "Eso salía con 4.7 kΩ. Ahora R_C mide 3.9 kΩ.", otro: "Revisa qué hace la ganancia con los 0.20 V de entrada.", ilegible: "Escribe un número de volts." } },

    { id: "ejercicio_re", parte: 1, indice: "Ejercicio: con R_E", pregunta: "Ejercicio: salida con resistencia de emisor",
      texto: ["Sin capacitor en el emisor: R_C = {rc} kΩ y R_E = {re} kΩ.", "Entra una señal de {v} V de amplitud a 1 kHz."],
      tarea: "¿Con qué amplitud sale la señal en el colector?", campo: { k: "ejercicio_re", t: "Amplitud", u: "V" },
      ayudas: ["Calcula primero la magnitud de la ganancia: R_C ÷ R_E.", "Aquí {rc} kΩ ÷ {re} kΩ = {g}.", "Multiplica {g} por {v} V."],
      bien: "Ganancia −{g}: con {v} V de entrada salen {g} · {v} V = {s} V de amplitud.</p><p>Comprueba: {s} V supera la entrada y cabe en 12 V.",
      variantes: {
        ejercicio_re: { rc: "4.7", re: "1.0", v: "0.30", g: "4.7", s: "1.41", solucion: ["La magnitud de la ganancia es 4.7 kΩ ÷ 1.0 kΩ = 4.7.", "La salida es 4.7 · 0.30 V = 1.41 V.", "Sale invertida, pero la amplitud es positiva: 1.41 V."] },
        ejercicio_reb: { rc: "3.3", re: "1.5", v: "0.50", g: "2.2", s: "1.10", solucion: ["La magnitud de la ganancia es 3.3 kΩ ÷ 1.5 kΩ = 2.2.", "La salida es 2.2 · 0.50 V = 1.10 V.", "Sale invertida, pero la amplitud es positiva: 1.10 V."] } },
      mal: { signo: "La inversión es correcta, pero escribe la amplitud positiva.", ganancia: "Esa es la magnitud de la ganancia. Multiplícala por los {v} V.", invierte: "Invertiste la razón: va R_C arriba y R_E abajo.", suma1: "Sumaste 1 a la ganancia. Usa solo R_C ÷ R_E.", entra: "Esa es la entrada. Falta multiplicarla por R_C ÷ R_E.", otro: "Revisa la razón entre R_C y R_E y qué haces con la entrada.", ilegible: "Escribe un número de volts." } },

    { id: "atajo_ce", parte: 2, indice: "Capacitor en el emisor", pregunta: "Un capacitor junto a R_E", libre: 1, antes: "Primero lleva el punto ámbar hasta puentear toda R_E con C_E.",
      texto: ["R_C = 4.7 kΩ; R_E = 1.1 kΩ.", "I_E es corriente de emisor: 1.0 mA en reposo.", "Entran 0.01 V a 1 kHz. Usa la aproximación de señal pequeña.", "Desliza la conexión de C_E = 220 µF sobre R_E."],
      tarea: "Al puentear toda R_E con C_E, ¿qué cambia en el colector?", opciones: [
        { id: "crece", t: "Conserva el reposo y aumenta mucho la onda", bien: 1, r: "Sí: C_E no deja pasar corriente continua, así que el reposo no se mueve.</p><p>A 1 kHz sostiene fijo el emisor y la ganancia sube. Es un <b>capacitor de desvío</b>." },
        { id: "cae", t: "Reduce el reposo y casi elimina la onda", r: "Un capacitor bloquea la corriente continua: en reposo siguen pasando 1.0 mA por R_E." },
        { id: "cero", t: "Eleva el reposo hasta la fuente de 12 V", r: "Mira la línea gruesa: su centro no se mueve de 7.3 V." }] },

    { id: "origen_re_int", parte: 2, indice: "La resistencia interna r_e", pregunta: "La resistencia interna r_e del emisor",
      texto: ["Sin resistencia externa, el cálculo anterior daría ganancia infinita. Falta considerar la unión.", "Queda la unión base-emisor. Para señales chicas opone r_e = 26 mV ÷ I_E.", "Con I_E en mA, r_e sale en Ω."],
      cuenta: ["Con I_E = 1.0 mA: r_e = 26 mV ÷ 1.0 mA = 26 Ω.", "Pasamos R_C a ohms: 4.7 kΩ = 4700 Ω.", "Ganancia = −R_C ÷ r_e = −4700 Ω ÷ 26 Ω = −181. Ahora I_E = 2.0 mA y R_C = 3.9 kΩ."], boton: "Ver el paso {n} de 3",
      tarea: "¿Qué magnitud de ganancia alcanza ese circuito con I_E = 2.0 mA?", campo: { k: "origen_re_int", t: "Magnitud de ganancia", u: "" },
      ayudas: ["Con I_E = 2.0 mA: r_e = 26 mV ÷ 2.0 mA = 13 Ω.", "Pasa R_C a la misma unidad: 3.9 kΩ = 3900 Ω.", "Divide 3900 Ω entre 13 Ω."],
      bien: "3900 Ω ÷ 13 Ω = 300 veces: enorme para un transistor. Ahora mira su precio.</p><p>Comprueba: doble I_E, doble ganancia: 150 → 300. Mantén R_C = 3.9 kΩ.",
      mal: { signo: "La ganancia sí es negativa, pero se pide su magnitud positiva.", unidades: "Dividiste kΩ entre Ω sin igualar unidades: usa 3900 Ω.", sinDividir: "Usaste r_e = 26 Ω. Con 2.0 mA, r_e cambia.", soloRe: "Esos 13 Ω son r_e. Falta dividir R_C entre r_e.", multiplica: "Multiplicaste 26 por 2. A mayor I_E, r_e es menor.", otro: "Recuerda cómo cambia r_e cuando cambia I_E.", ilegible: "Escribe un número, sin unidad." } },

    { id: "que_se_pierde", parte: 2, indice: "Entrada de 20 mV", pregunta: "Una señal más grande con toda R_E puenteada", libre: 1, antes: "Primero sube la entrada con el punto ámbar desde 2 mV hasta 20 mV.",
      texto: ["C_E puentea toda R_E; queda r_e = 26 Ω.", "El sensor entrega hasta 0.02 V, equivalentes a 20 mV.", "Sube el punto ámbar desde 2 mV hasta 20 mV."],
      tarea: "¿Qué pierdes cuando dejas sola a r_e en el emisor?", opciones: [
        { id: "lineal", t: "La simetría de la onda", bien: 1, r: "Sí: dentro de cada onda cambia I_E y con ella r_e.</p><p>Cuando la corriente sube, r_e baja y amplifica de más. Por eso baja más de lo que sube." },
        { id: "reposo", t: "El margen para sostener el reposo sin señal", r: "R_E sostiene el reposo sin señal. Con señal grande, el promedio puede desplazarse." },
        { id: "fase", t: "La inversión de fase respecto a la base", r: "Sigue invertida: cuando la base sube, el colector baja." }] },

    { id: "re_dividida", parte: 3, indice: "R_E partida en dos", pregunta: "R_E partida en dos",
      texto: ["Partimos la resistencia del emisor: R_E1 libre y R_E2 con C_E en paralelo.", "En continua suman R_E1 + R_E2. En alterna quedan r_e + R_E1. 100 Ω equivalen a 0.1 kΩ."],
      cuenta: ["Con I_E = 1.3 mA: r_e = 26 mV ÷ 1.3 mA = 20 Ω.", "Con R_E1 = 180 Ω libre, en el emisor quedan 20 Ω + 180 Ω = 200 Ω.", "Con R_C = 4000 Ω: ganancia = −4000 Ω ÷ 200 Ω = −20. Ahora R_E1 = 100 Ω y R_C = 3600 Ω."], boton: "Ver el paso {n} de 3",
      tarea: "Con r_e = 20 Ω, R_E1 = 100 Ω y R_C = 3600 Ω, ¿cuánto amplifica?", campo: { k: "re_dividida", t: "Magnitud de ganancia", u: "" },
      ayudas: ["En alterna C_E solo puentea a R_E2: en el emisor quedan r_e + R_E1.", "Suma 20 Ω + 100 Ω = 120 Ω.", "Divide 3600 Ω entre 120 Ω."],
      bien: "3600 Ω ÷ 120 Ω = 30. R_E1 domina sobre r_e y la onda sale limpia.</p><p>Comprueba: 30 < 3600 ÷ 100 = 36.",
      mal: { signo: "La ganancia es negativa; escribe aquí su magnitud positiva.", sinRe: "Dividiste solo entre R_E1. Suma también r_e = 20 Ω.", soloRe: "Usaste solo r_e, como si R_E1 también estuviera puenteada.", unidades: "Pasa los 3.6 kΩ a 3600 Ω antes de dividir.", soloSuma: "Esos 120 Ω son lo que queda en el emisor. Falta dividir R_C entre ellos.", otro: "Distingue la parte puenteada de la que queda libre.", ilegible: "Escribe un número, sin unidad." } },

    { id: "ejercicio_ce", parte: 3, indice: "Ejercicio: R_E partida", pregunta: "Ejercicio: amplitud con R_E partida",
      texto: ["El circuito tiene I_E = {ie} mA, R_E1 = {re1} Ω libre y R_C = {rc} kΩ.", "C_E puentea toda R_E2. Entra una señal de {v} V a 1 kHz."],
      tarea: "¿Con qué amplitud sale la onda en el colector?", campo: { k: "ejercicio_ce", t: "Amplitud", u: "V" },
      ayudas: ["r_e = 26 mV ÷ {ie} mA = {re} Ω. Súmale R_E1: {re} Ω + {re1} Ω = {rt} Ω.", "Magnitud de ganancia: {rco} Ω ÷ {rt} Ω = {g}.", "Multiplica {g} por {v} V."],
      bien: "r_e + R_E1 = {rt} Ω, ganancia −{g} y salida {g} · {v} V = {s} V.</p><p>Comprueba: {g} < {rco} ÷ {re1}.",
      variantes: {
        ejercicio_ce: { ie: "2.0", re1: "47", rc: "3.3", rco: "3300", v: "0.02", re: "13", rt: "60", g: "55", s: "1.10", solucion: ["r_e = 26 mV ÷ 2.0 mA = 13 Ω; en el emisor quedan 13 Ω + 47 Ω = 60 Ω.", "Ganancia: 3300 Ω ÷ 60 Ω = 55.", "Salida: 55 · 0.02 V = 1.10 V."] },
        ejercicio_ceb: { ie: "0.5", re1: "68", rc: "3.9", rco: "3900", v: "0.04", re: "52", rt: "120", g: "32.5", s: "1.30", solucion: ["r_e = 26 mV ÷ 0.5 mA = 52 Ω; en el emisor quedan 52 Ω + 68 Ω = 120 Ω.", "Ganancia: 3900 Ω ÷ 120 Ω = 32.5.", "Salida: 32.5 · 0.04 V = 1.30 V."] } },
      mal: { ganancia: "Esa es la magnitud de la ganancia. Multiplícala por los {v} V.", sinRe: "Olvidaste sumar r_e a los {re1} Ω de R_E1.", re26: "Usaste r_e = 26 Ω. Con I_E = {ie} mA, r_e = 26 mV ÷ {ie} mA.", multiplica: "Multiplicaste 26 por {ie}. Debes dividir 26 mV entre {ie} mA.", soloRe: "Omitiste R_E1 = {re1} Ω: ella no está puenteada por C_E.", unidades: "Convierte R_C = {rc} kΩ a {rco} Ω antes de dividir.", signo: "Escribe la amplitud positiva.", otro: "Revisa qué resistencia queda en el emisor y cómo pasas R_C a ohms.", ilegible: "Escribe un número de volts." } },

    { id: "decide", parte: 3, indice: "Elige R_E1", pregunta: "Elige R_E1 para el sensor",
      texto: ["El sensor entrega 0.02 V a 1 kHz; R_C = 4.7 kΩ (4700 Ω).", "Con R_E1 = 220 Ω: ganancia 19.2 y salida 19.2 · 0.02 V = 0.38 V.", "Con R_E1 = 100 Ω y R_E2 = 1.0 kΩ: I_E = 1.0 mA y r_e = 26 Ω."],
      huecos: [
        { tarea: "¿Qué amplitud de salida entrega la opción de R_E1 = 100 Ω?", campo: { k: "decide1", t: "Amplitud", u: "V" },
          ayudas: ["En alterna quedan en el emisor r_e + R_E1 = 26 Ω + 100 Ω = 126 Ω.", "La magnitud de la ganancia es 4700 Ω ÷ 126 Ω = 37.3.", "Multiplica 37.3 por los 0.02 V de entrada."],
          bien: "(4700 Ω ÷ 126 Ω) · 0.02 V = 0.75 V: casi nueve veces más que sin capacitor.</p><p>Comprueba: 0.75 queda entre 0.38 y 2.74.",
          mal: { ganancia: "Esa es la magnitud de la ganancia. Multiplícala por los 0.02 V.", sinRe: "Olvidaste sumar r_e = 26 Ω a los 100 Ω del emisor.", soloRe: "Usaste solo r_e. R_E1 = 100 Ω no está puenteada: súmala.", unidades: "Pasa 4.7 kΩ a 4700 Ω antes de dividir entre 126 Ω.", signo: "Escribe la amplitud como valor positivo.", otro: "Distingue qué resistencia conserva la señal y cuál queda puenteada.", ilegible: "Escribe un número de volts." } },
        { texto: ["Amplitud mínima: 0.70 V. Asimetría máxima entre semipicos: 0.15 V.", "Asimetría: lo que baja menos lo que sube."],
          tarea: "¿Qué valor comercial de R_E1 cumple las dos condiciones?", corto: 1, fijo: 1,
          ayudas: ["Descarta primero la fila que no alcance 0.70 V de amplitud.", "En las dos que quedan, revisa la columna de asimetría.", "Elige la que tenga 0.15 V o menos de asimetría."],
          opciones: [
            { id: "r220", t: "220 Ω", r: "Su asimetría redondea a 0.00 V; la amplitud se queda en 0.38 V." },
            { id: "r100", t: "100 Ω", bien: 1, r: "Sí: el modelo da 0.74 V con 0.02 V de asimetría.</p><p>Como R_E1 domina sobre r_e, casi no cambia entre transistores." },
            { id: "r10", t: "10 Ω", r: "Da mucha amplitud, pero r_e domina y la asimetría pasa de 1 V." }] }],
      nota: "Es un sensor simulado de maqueta: no conectes circuitos sin aislamiento médico a nadie." },

    { id: "opamp_dentro", parte: 4, indice: "Dentro del op amp", pregunta: "Dentro de un amplificador operacional",
      texto: ["Ahora abres por dentro el op amp del módulo 1.", "Tiene una entrada que resta, un emisor común y una salida de unos 20 mA.", "La ganancia total interna ronda 100 000; cambia con el chip y la temperatura.", "Cambia, como −R_C ÷ r_e.", "En el módulo 1 devolvías parte de la salida a la entrada −."],
      tarea: "¿Cómo lograste en el módulo 1 una ganancia exacta, como 4 o −20?",
      ayudas: ["No inversor: 1 + R2 ÷ R1; inversor: −R2 ÷ R1.", "Eran resistencias externas que devolvían parte de la salida a la entrada −.", "Aquí R_E1 domina sobre r_e; allá las resistencias dominaban sobre los 100 000."],
      opciones: [
        { id: "realim", t: "Con realimentación negativa de resistencias externas, que mandan sobre la ganancia", bien: 1, r: "Sí: dejar R_E1 libre es realimentación negativa en un transistor.</p><p>Poner R2 y R1 afuera del op amp hace lo mismo a gran escala." },
        { id: "fabrica", t: "Con chips elegidos en fábrica para que su ganancia interna valga justo 4", r: "Ninguna fábrica controla así la ganancia interna; la realimentación vuelve innecesario ese ajuste." },
        { id: "fuente", t: "Con una alimentación baja que reduce la ganancia interna hasta el valor buscado", r: "La alimentación fija los topes de salida; la ganancia exacta la fijaron R2 y R1." }] },

    { id: "recuerda", parte: 5, indice: "Sin mirar la figura", pregunta: "Sin mirar la figura",
      texto: ["Un emisor común tiene I_E = 1.0 mA y C_E puentea toda R_E.", "Tiene R_C = 2.6 kΩ (2600 Ω) y entra una señal de 0.005 V.", "Recuerda que r_e = 26 mV ÷ I_E."],
      huecos: [
        { tarea: "¿Con qué amplitud sale la señal en el colector?", campo: { k: "recuerda1", t: "Amplitud", u: "V" },
          ayudas: ["A 1.0 mA, la resistencia interna vale r_e = 26 mV ÷ 1.0 mA = 26 Ω.", "Con toda R_E puenteada, la magnitud de ganancia es 2600 Ω ÷ 26 Ω = 100.", "Multiplica 100 por 0.005 V."],
          bien: "r_e = 26 Ω, ganancia −100 y amplitud 100 · 0.005 V = 0.50 V.</p><p>Comprueba: 9.4 + 0.5 < 12.",
          mal: { ganancia: "Esa es la magnitud de la ganancia. Multiplícala por los 0.005 V.", unidades: "Pasa 2.6 kΩ a 2600 Ω antes de dividir entre r_e.", signo: "La amplitud se escribe positiva.", soloRe: "Esos 26 Ω son r_e. Falta sacar la ganancia y aplicarla.", otro: "Recuerda qué resistencia queda cuando C_E puentea toda R_E.", ilegible: "Escribe un número de volts." } },
        { texto: ["En tu diseño dejaste R_E1 = 100 Ω libre.", "Pusiste C_E en paralelo con R_E2 = 1.0 kΩ."],
          tarea: "¿Para qué sirve puentear con C_E solo a R_E2?",
          ayudas: ["Piensa qué ve la corriente continua, que no cruza C_E.", "Ve los 1.1 kΩ completos, que sostienen el punto de reposo.", "En alterna C_E puentea R_E2 y deja R_E1 = 100 Ω frente a r_e."],
          opciones: [
            { id: "ambos", t: "Para conservar el reposo y subir la ganancia sin deformar la onda", bien: 1, r: "Sí: en continua los 1.1 kΩ sostienen el reposo.</p><p>En alterna C_E quita 1.0 kΩ y los 100 Ω restantes mantienen limpia la señal." },
            { id: "fase", t: "Para que la salida del colector deje de salir invertida", r: "En emisor común la salida por colector sale invertida, con C_E o sin él." },
            { id: "satura", t: "Para llevar al transistor a saturación en cuanto entra la señal", r: "Al contrario: lo mantiene amplificando en el centro de su región activa." }] }] },

    { id: "simulador", parte: 6, indice: "Predice el simulador", pregunta: "Predice antes de simular", prediccion: 1,
      texto: ["Las tres corridas usan R_C = 4.7 kΩ (4700 Ω) y 1 kHz.", "La 1 no lleva C_E. La 2 puentea toda R_E y queda r_e = 26 Ω.", "La 3 prueba tu diseño: R_E1 = 100 Ω y r_e = 26 Ω."],
      tarea: "¿Qué amplitud de señal alterna mide el colector en cada corrida?", boton: "Ver el resultado",
      campos: [
        { k: "c1", t: "Amplitud de v_C, corrida 1", u: "V", f: "Sin C_E (1 kΩ)", pide: "0.20 V", mide: "amplitud v_C" },
        { k: "c2", t: "Amplitud de v_C, corrida 2", u: "V", f: "C_E en toda R_E", pide: "0.002 V", mide: "amplitud v_C" },
        { k: "c3", t: "Amplitud de v_C, corrida 3", u: "V", f: "R_E1 100 Ω", pide: "0.02 V", mide: "amplitud v_C" }],
      ayudas: ["En la 1 no hay C_E: domina R_E = 1.0 kΩ frente a R_C = 4.7 kΩ.", "En la 2 quedan r_e = 26 Ω. Entran 0.002 V.", "En la 3 quedan 26 Ω + 100 Ω = 126 Ω. Entran 0.02 V."], ilegible: "Falta un número en la corrida {n}.",
      mal: {
        c1: { ganancia: "En la 1 faltó multiplicar la ganancia por los 0.20 V.", signo: "En la 1 escribe la amplitud positiva.", reposo: "En la 1 se pide la amplitud de la onda, no el voltaje de reposo.", otro: "En la 1, distingue ganancia y amplitud de salida." },
        c2: { ganancia: "En la 2 faltó multiplicar la ganancia por los 0.002 V.", sinCE: "En la 2 C_E puentea toda R_E: en el emisor solo queda r_e.", diez: "En la 2 entran 0.002 V, diez veces menos que 0.02 V.", otro: "En la 2, distingue la resistencia de continua y la de señal." },
        c3: { ganancia: "En la 3 faltó multiplicar por los 0.02 V del sensor.", sinRe: "En la 3 recuerda sumar r_e = 26 Ω a los 100 Ω de R_E1.", sinCE: "En la 3 C_E puentea R_E2 y deja solo 126 Ω en el emisor.", otro: "En la 3, identifica la parte del emisor que conserva la señal." } },
      bien: "Acertaste {n} de 3.", cierre: "En la 3 salieron {a3} V limpios e invertidos alrededor de {r3} V.</p><p>En la 1 salió {a1} V; la cuenta ideal daba 0.94 V. SPICE incluye r_e y corriente de base.",
      nota: "Resultados de {version}.", archivo: "Descargar el circuito (.cir)", ver: "Ver la {n}" },

    { id: "fin", parte: 6, indice: "Lo que ya sabes", pregunta: "Lo que ya sabes hacer",
      texto: ["Explicas por qué un emisor común entrega la señal invertida.", "Calculas su ganancia dividiendo R_C entre lo que ve la señal en el emisor.", "Explicas qué sube y qué se pierde al puentear R_E con un capacitor.", "Partes R_E para amplificar sin deformar y reconoces esta etapa dentro de un op amp."],
      nota: "Quedan fuera cargas externas, corte inferior de C_E y seguidor de emisor.",
      queda: "Queda estudiada. Para dominarla, repite los ejercicios sin ayudas en una semana.", falta: "Te faltan {n} pasos. Puedes encontrarlos en el índice.", completa: "Resolviste todos los pasos.", curso: "Volver al curso" }
  ],
  tabla: { nombre: "Corridas del simulador", corrida: "Nº", f: "Circuito", pide: "Entra", mide: "Mide", tuyo: "Tu valor, V", salio: "Simulador" },
  candidatos: { nombre: "Valores comerciales de R_E1 con R_C = 4.7 kΩ y 0.02 V de entrada", re1: "R_E1", ie: "I_E, r_e", amp: "Amplitud", asim: "Asimetría", falta: "?", luego: "—" },
  rotulos: { vb: "v_B", ve: "v_E", vc: "v_C", entra: "v_entr", ms: "ms", vcc: "12 V", c1: "C1", ce: "C_E", re: "r_e",
    R1: "R1 6.8 kΩ", R2: "R2 1.2 kΩ", R1c: "6.8 kΩ", R2c: "1.2 kΩ", RC: "R_C {r} kΩ", RE: "R_E {r} kΩ", RE1: "R_E1 {r} Ω", RE2: "R_E2 {r} kΩ",
    bloque1: "Resta", bloque2: "Emisor común", bloque3: "Salida", bajo2: "×100 000", bajo3: "~20 mA",
    oculta: "La figura vuelve cuando respondas.", c1t: "Corrida 1", c2t: "Corrida 2", c3t: "Corrida 3",
    sim1: "Sin C_E · R_E 1 kΩ", sim2: "C_E en toda R_E", sim3: "R_E1 100 Ω + C_E",
    base: "Δv_B {d} V · Δv_E {d} V · Δv_C {c} V", desvio: "R_E puenteada: {p} % · amplitud de v_C: {a} V",
    pierde: "Entrada {m} mV · v_C baja {b} V y sube {s} V", ejemplo: "4.7 kΩ: {a} V", nuevo: "3.9 kΩ: {a}",
    amp: "Amplitud de v_C: {a} V", escala: "Escala de 0 a 12 V", ventana: "Ventana: 2 ms",
    l220: "220 Ω", l100: "100 Ω", l10: "10 Ω" },
  asas: { base: "Cambio de voltaje en la base", baseV: "{d} volts en la base; el colector cambia {c} volts",
    desvio: "Parte de R_E puenteada por C_E", desvioV: "{p} por ciento puenteada; amplitud del colector {a} volts",
    entrada: "Amplitud de la señal de entrada", entradaV: "{m} milivolts; el colector baja {b} volts y sube {s} volts" },
  figura: {
    ejes: "Voltaje de 0 a 12 volts contra tiempo de 0 a 2 milisegundos.",
    invierte: "La base cambia {d} volts; el emisor igual; el colector cambia {c} volts.",
    razon: "Base y emisor oscilan 0.1 volts; el colector oscila al revés alrededor de 7.6 volts.",
    completa: "Ejemplo con 4.7 kiloohms: el colector oscila 0.94 volts.",
    completaSale: "Con 3.9 kiloohms el colector oscila menos, alrededor de 7.7 volts.",
    ejercicio: "Entrada en la base; la salida aparece al responder.",
    ejercicioSale: "El colector oscila invertido con la amplitud calculada.",
    desvio: "C_E puentea el {p} por ciento de R_E. El colector oscila {a} volts alrededor de 7.3 volts.",
    origen: "Con toda R_E puenteada, el emisor queda fijo y se marca r_e.",
    pierde: "Entrada de {m} milivolts. El colector baja {b} volts y sube {s} volts.",
    dividida: "R_E partida: R_E1 libre y R_E2 con C_E. La onda del colector sale simétrica.",
    decide: "Circuito del sensor con R_E1 por elegir.",
    decideCurvas: "Ondas del colector con 220, 100 y 10 ohms.",
    opamp: "Tres bloques del op amp: resta, emisor común y salida.",
    oculta: "La figura vuelve cuando respondas.",
    recuerda: "Circuito con R_E1 de 100 ohms y R_E2 de 1 kiloohm en paralelo con C_E.",
    simAntes: "Las tres corridas: sin C_E, con C_E en toda R_E y con R_E partida.",
    sim: "Corrida {n}: voltajes de base, emisor y colector, de 0 a 12 V." },
  botones: { atras: "Atrás", seguir: "Continuar", saltar: "Saltar", revisar: "Revisar", ayuda: "Pedir ayuda", otraAyuda: "Más ayuda ({n} de 3)", repetir: "Hacerlo otra vez", solucion: "Ver la solución", variante: "Intentar con otros números", porAyuda: "Usaste las tres ayudas. Inténtalo con otros números, sin ellas.", resumen: "Resumen", tema: "Cambiar entre claro y oscuro", cerrar: "Cerrar", indice: "Pasos de la lección", hecho: "resuelto", paso: "Paso {n} de {m}", pusiste: "Pusiste {v}." },
  resumen: { titulo: "Resumen de la lección", nota: "r_e = 26 mV ÷ I_E (en Ω) es la resistencia interna del emisor para señales chicas.", filas: [
    { fig: "invierte", t: "Por qué invierte", d: "Al subir la base sube la corriente en R_C. Cae más voltaje desde V_CC y el colector baja." },
    { fig: "ganancia", t: "Con R_E sin capacitor", d: "<span class=\"v\">ganancia ≈ −R_C ÷ R_E.</span> Moderada, limpia y casi igual entre transistores." },
    { fig: "desvio", t: "Con toda R_E puenteada", d: "<span class=\"v\">ganancia = −R_C ÷ r_e.</span> Sube mucho sin mover el reposo, pero cambia con I_E y deforma pronto." },
    { fig: "dividida", t: "R_E partida y op amp", d: "<span class=\"v\">ganancia = −R_C ÷ (r_e + R_E1).</span> Equilibra ganancia y limpieza, como la realimentación de un op amp." }] }
};
