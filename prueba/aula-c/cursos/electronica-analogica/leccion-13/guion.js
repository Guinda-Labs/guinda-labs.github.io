/* Texto y secuencia de la lección. */
(typeof window === "undefined" ? globalThis : window).GUION = {
  "titulo": "Punto de operación",
  "leccion": "Módulo 3, lección 2",
  "partes": [
    "Los límites",
    "Una resistencia de base",
    "Divisor y emisor",
    "Tu elección",
    "Recuperación",
    "Al simulador"
  ],
  "pasos": [
    {
      "id": "interruptor_no",
      "parte": 0,
      "indice": "El colector junto al techo",
      "pregunta": "El colector junto al techo",
      "texto": [
        "Tu sensor necesita una señal amplificada sin recortes.",
        "v_C es el voltaje del colector respecto a tierra; descansa en 11 V.",
        "Una señal pequeña en la base (no dibujada) hace variar I_C.",
        "Por eso v_C sube y baja.",
        "Con fuente V_CC = 12 V, intentas una oscilación de ±3 V."
      ],
      "tarea": "¿Qué máximo real alcanza v_C?",
      "campo": {
        "k": "interruptor_no",
        "t": "Máximo",
        "u": "V"
      },
      "ayudas": [
        "La onda intenta subir desde 11 V hasta 14 V.",
        "El colector recibe alimentación mediante R_C desde la fuente.",
        "Sin corriente, R_C no descuenta voltaje: el colector alcanza la fuente."
      ],
      "bien": "Topa en 12 V: las crestas quedan planas. En saturación recortaría los valles.",
      "mal": {
        "suma": "14 V es el máximo intentado. La fuente limita el máximo real.",
        "valle": "11 V − 3 V = 8 V es el valle; buscas el máximo.",
        "reposo": "11 V es el reposo. La onda todavía puede subir.",
        "amplitud": "3 V es la variación intentada; buscas el voltaje total.",
        "margen": "12 V − 11 V = 1 V es solamente el margen disponible.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "centro",
      "parte": 0,
      "indice": "Mueve el reposo",
      "pregunta": "Mueve el reposo",
      "texto": [
        "La altura representa v_C; el largo, tiempo entre 0 ms y 20 ms.",
        "Prueba 10 V y luego 1.5 V con el asa.",
        "Intentas ±4 V; límites: 0.2 V y 12 V."
      ],
      "tarea": "¿Dónde dejas el reposo para conservar la onda?",
      "libre": 1,
      "antes": "Primero recorre ambos extremos",
      "opciones": [
        {
          "id": "medio",
          "t": "Entre 4.2 V y 8 V",
          "r": "Ahí cabe ±4 V. Ese estado sin señal se llama punto de operación.",
          "bien": 1
        },
        {
          "id": "alto",
          "t": "Entre 9 V y 11 V",
          "r": "Incluso desde 9 V, sumar 4 V rebasa la fuente."
        },
        {
          "id": "bajo",
          "t": "Entre 1 V y 3 V",
          "r": "Incluso desde 3 V, restar 4 V rebasa el piso."
        }
      ]
    },
    {
      "id": "extremos_recta",
      "parte": 1,
      "indice": "Los extremos del circuito",
      "pregunta": "Los extremos del circuito",
      "texto": [
        "Cambian los ejes: altura I_C, corriente de colector; largo V_CE, voltaje colector-emisor.",
        "I_B es corriente de base: curvas de 0 mA a 0.05 mA, cada 0.01 mA.",
        "Con emisor a tierra, V_CE = v_C. Aplica I_C = (V_CC − V_CE) ÷ R_C.",
        "Ejemplo de Ohm: 10 V ÷ 5 kΩ = 2 mA."
      ],
      "tarea": "Con R_C = 2 kΩ, ¿qué I_C corresponde al extremo ideal V_CE = 0 V?",
      "campo": {
        "k": "extremos_recta",
        "t": "I_C ideal",
        "u": "mA"
      },
      "ayudas": [
        "El extremo ideal usa 0 V, aunque la saturación real quede cerca.",
        "En ese extremo, los 12 V caen completos sobre R_C.",
        "Divide 12 V entre 2 kΩ."
      ],
      "bien": "12 V ÷ 2 kΩ = 6 mA. Une ese extremo con (12 V, 0 mA).",
      "mal": {
        "saturacion": "5.9 mA = (12 V − 0.2 V) ÷ 2 kΩ corresponde a saturación.",
        "multi": "Multiplicaste 12 por 2. Ohm pide voltaje dividido entre resistencia.",
        "inverso": "Invertiste 2 ÷ 12. El voltaje va en el numerador.",
        "amperes": "0.006 A equivale a 6 mA. El campo sin unidad interpreta mA.",
        "fuente": "12 V es voltaje. Todavía falta dividir entre R_C.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "recta_carga",
      "parte": 1,
      "indice": "Recorre los cruces",
      "pregunta": "Recorre los cruces",
      "texto": [
        "β, beta, es la ganancia de corriente: en activa, I_C = β · I_B.",
        "Usamos β = 100. La línea satisface V_CE = 12 V − I_C · 2 kΩ.",
        "Arrastra horizontalmente R_B entre 1130 kΩ y 226 kΩ."
      ],
      "tarea": "Al reducir R_B, ¿hacia dónde viaja el cruce?",
      "libre": 1,
      "antes": "Primero recorre R_B desde 1130 kΩ hasta 226 kΩ.",
      "opciones": [
        {
          "id": "sube",
          "t": "Mayor I_C y menor V_CE",
          "r": "Más corriente aumenta la caída en R_C. Esa línea es la recta de carga.",
          "bien": 1
        },
        {
          "id": "derecha",
          "t": "Mayor I_C y mayor V_CE",
          "r": "La fuente permanece fija. Más caída en R_C deja menos V_CE."
        },
        {
          "id": "quieto",
          "t": "Igual I_C e igual V_CE",
          "r": "La recta queda fija, pero cambia la curva de I_B que la cruza."
        }
      ]
    },
    {
      "id": "punto_rb",
      "parte": 1,
      "indice": "La cuenta con R_B",
      "pregunta": "La cuenta con R_B",
      "texto": [
        "R_B alimenta la base desde V_CC; el emisor sigue a tierra.",
        "En activa, I_B = (V_CC − 0.7 V) ÷ R_B.",
        "Revisa 470 kΩ; después completa el caso de 390 kΩ."
      ],
      "tarea": "Con I_B ≈ 0.029 mA y β = 100, ¿cuánto vale V_CE?",
      "campo": {
        "k": "punto_rb",
        "t": "V_CE",
        "u": "V"
      },
      "ayudas": [
        "Calcula I_C = 100 · 0.029 mA = 2.9 mA.",
        "La caída vale 2.9 mA · 2 kΩ = 5.8 V.",
        "Resta esa caída a 12 V."
      ],
      "bien": "12 V − 5.8 V ≈ 6.2 V. Sin redondear I_B obtienes 6.205 V.",
      "mal": {
        "caida": "5.8 V es la caída en R_C. Falta restarla a la fuente.",
        "sinR": "Restaste 2.9 mA directamente a 12 V. Falta multiplicar por R_C.",
        "corriente": "2.9 mA es I_C. Faltan la caída en R_C y la resta.",
        "suma": "Sumaste 5.8 V a 12 V; R_C descuenta voltaje.",
        "ejemplo": "7.2 V corresponde al ejemplo con 470 kΩ. Ahora R_B es menor.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      },
      "cuenta": [
        "I_B = (12 V − 0.7 V) ÷ 470 kΩ ≈ 0.024 mA.",
        "I_C ≈ 100 · 0.024 mA = 2.4 mA.",
        "V_CE ≈ 12 V − 2.4 mA · 2 kΩ = 7.2 V."
      ],
      "boton": "Ver cuenta {n}"
    },
    {
      "id": "cambia_beta",
      "parte": 1,
      "indice": "Cambia el transistor",
      "pregunta": "Cambia el transistor",
      "texto": [
        "Mantienes R_B = 390 kΩ, R_C = 2 kΩ y V_CC = 12 V.",
        "Ahora β = 200; I_B sigue aproximadamente en 0.029 mA.",
        "Usa I_C = β · I_B y V_CE = V_CC − I_C · R_C."
      ],
      "tarea": "¿Cuánto vale ahora V_CE?",
      "campo": {
        "k": "cambia_beta",
        "t": "V_CE",
        "u": "V"
      },
      "ayudas": [
        "Multiplica la misma I_B por la nueva β.",
        "I_C ≈ 5.8 mA; en R_C caen 11.6 V.",
        "Resta 11.6 V a 12 V."
      ],
      "bien": "12 V − 11.6 V ≈ 0.4 V. Sin redondear obtienes 0.410 V: casi saturado.",
      "mal": {
        "anterior": "6.2 V puede conservar β = 100 u omitir R_C. Revisa ambas operaciones.",
        "mitad": "Dividiste V_CE entre dos. Se duplica la caída en R_C, no se divide V_CE.",
        "caida": "11.6 V cae en R_C. Todavía falta restarlo de 12 V.",
        "corriente": "5.8 mA es I_C. Faltan la caída y la resta.",
        "piso": "0.2 V es el modelo saturado. Con β = 200 aún queda por encima.",
        "suma": "Sumaste la caída a la fuente. Debes restarla.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "sostiene",
      "parte": 2,
      "indice": "Explora el divisor y R_E",
      "pregunta": "Explora el divisor y R_E",
      "texto": [
        "La gráfica vuelve a ser v_C contra tiempo.",
        "Si la corriente de emisor I_E sube, V_E también. Baja V_B − V_E y eso la frena.",
        "Mueve β entre 100 y 300; compara la onda de ±2 V."
      ],
      "tarea": "¿Qué combinación conserva el reposo al cambiar de transistor?",
      "libre": 1,
      "antes": "Primero lleva β desde 100 hasta 300.",
      "opciones": [
        {
          "id": "fija",
          "t": "El divisor sostiene V_B y R_E limita I_E",
          "r": "Con V_B casi fijo, I_E ≈ (V_B − 0.7 V) ÷ R_E.",
          "bien": 1
        },
        {
          "id": "beta",
          "t": "El divisor sostiene β y R_E limita V_CC",
          "r": "β sí cambia. El divisor no modifica la ganancia interna del transistor."
        },
        {
          "id": "cero",
          "t": "El divisor bloquea I_B y R_E elimina I_C",
          "r": "Hay corriente continua en base y colector. R_E limita su crecimiento."
        }
      ]
    },
    {
      "id": "metodo_div",
      "parte": 2,
      "indice": "Del divisor al colector",
      "pregunta": "Del divisor al colector",
      "texto": [
        "Fuente V_CC = 10 V. Suponemos divisor poco cargado por I_B.",
        "R1 va arriba; R2, a tierra: V_B ≈ V_CC · R2 ÷ (R1 + R2).",
        "I_C ≈ I_E; luego v_C = V_CC − I_C · R_C."
      ],
      "tarea": "Con I_C ≈ 1 mA, ¿a qué voltaje v_C queda el colector?",
      "campo": {
        "k": "metodo_div",
        "t": "v_C",
        "u": "V"
      },
      "ayudas": [
        "R_C = 2.7 kΩ conecta el colector con 10 V.",
        "La caída vale 1 mA · 2.7 kΩ = 2.7 V.",
        "Resta 2.7 V a 10 V."
      ],
      "bien": "10 V − 2.7 V = 7.3 V. V_CE = v_C − V_E = 4 V.",
      "mal": {
        "vce": "4 V es V_CE. Aquí mides v_C desde tierra.",
        "caida": "2.7 V cae en R_C. Falta restarlo de 10 V.",
        "emisor": "Restaste V_E a la fuente. Debes restar la caída en R_C.",
        "suma": "Sumaste la caída a 10 V; R_C la descuenta.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      },
      "cuenta": [
        "V_B ≈ 10 V · 10 kΩ ÷ (15 kΩ + 10 kΩ) = 4 V.",
        "V_E ≈ 4 V − 0.7 V = 3.3 V.",
        "I_E = 3.3 V ÷ 3.3 kΩ = 1 mA; I_C ≈ I_E."
      ],
      "boton": "Ver cuenta {n}"
    },
    {
      "id": "completa_div",
      "parte": 2,
      "indice": "Completa desde el emisor",
      "pregunta": "Completa desde el emisor",
      "texto": [
        "Mismo divisor: V_B ≈ 4 V y V_E ≈ 3.3 V.",
        "Ahora R_E = 2.2 kΩ y R_C = 2.2 kΩ; fuente de 10 V.",
        "Completa I_C ≈ V_E ÷ R_E; después v_C = V_CC − I_C · R_C."
      ],
      "tarea": "¿A qué voltaje v_C queda el colector?",
      "campo": {
        "k": "completa_div",
        "t": "v_C",
        "u": "V"
      },
      "ayudas": [
        "I_C ≈ 3.3 V ÷ 2.2 kΩ = 1.5 mA.",
        "En R_C caen 1.5 mA · 2.2 kΩ = 3.3 V.",
        "Resta esa caída a 10 V."
      ],
      "bien": "I_C ≈ 1.5 mA; v_C = 10 V − 3.3 V = 6.7 V.",
      "mal": {
        "vce": "3.4 V es V_CE. Aquí buscas v_C respecto a tierra.",
        "caida": "3.3 V coincide con V_E y la caída en R_C. Falta la resta.",
        "corriente": "1.5 mA es I_C. Faltan la caída de R_C y la resta.",
        "sinUnion": "Usaste V_B sobre R_E. Antes debes descontar los 0.7 V de la unión.",
        "anterior": "Conservaste 1 mA del ejemplo anterior. Cambiar R_E modifica la corriente.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "ejercicio_div",
      "parte": 2,
      "indice": "Tu cuenta completa",
      "pregunta": "Tu cuenta completa",
      "texto": [
        "Fuente V_CC = {vcc} V; R1 = {r1} kΩ y R2 = {r2} kΩ.",
        "R_E = {re} kΩ; R_C = {rc} kΩ. Usa el método anterior."
      ],
      "tarea": "¿A qué voltaje v_C descansa el colector?",
      "campo": {
        "k": "ejercicio_div",
        "t": "v_C",
        "u": "V"
      },
      "ayudas": [
        "Calcula V_B = {vcc} V · {r2} kΩ ÷ ({r1} kΩ + {r2} kΩ).",
        "Resta 0.7 V; después divide entre R_E = {re} kΩ.",
        "Resta I_C · {rc} kΩ a {vcc} V."
      ],
      "bien": "V_B ≈ {vb} V; V_E ≈ {ve} V; I_C ≈ {ic} mA; v_C ≈ {vc} V.",
      "mal": {
        "sinUnion": "Usaste V_B directamente sobre R_E. Falta descontar 0.7 V antes de dividir.",
        "vce": "Calculaste V_CE restando además V_E. Aquí buscas v_C desde tierra.",
        "caida": "Calculaste la caída en R_C. Falta restarla de la fuente.",
        "base": "Calculaste V_B. Faltan V_E, I_C y la caída en R_C.",
        "emisor": "Ese número corresponde a V_E; puede coincidir numéricamente con I_C. Continúa hasta v_C.",
        "corriente": "Ese valor es I_C en mA. Faltan la caída de R_C y la resta.",
        "invertido": "Invertiste R1 y R2; R2 va en el numerador. El resultado negativo tampoco es físico.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      },
      "variantes": {
        "ejercicio_div": {
          "vcc": 10,
          "r1": 8.2,
          "r2": 1.8,
          "re": 1,
          "rc": 3.9,
          "vb": 1.8,
          "ve": 1.1,
          "ic": 1.1,
          "vc": 5.71,
          "solucion": [
            "V_B ≈ 1.80 V; V_E ≈ 1.10 V.",
            "I_C ≈ 1.10 V ÷ 1 kΩ = 1.10 mA.",
            "v_C ≈ 10 V − 1.10 mA · 3.9 kΩ = 5.71 V."
          ]
        },
        "ejercicio_divb": {
          "vcc": 9,
          "r1": 6.8,
          "r2": 2.2,
          "re": 1.5,
          "rc": 3.9,
          "vb": 2.2,
          "ve": 1.5,
          "ic": 1.0,
          "vc": 5.1,
          "solucion": [
            "V_B ≈ 2.20 V; V_E ≈ 1.50 V.",
            "I_C ≈ 1.50 V ÷ 1.5 kΩ = 1.00 mA.",
            "v_C ≈ 9 V − 1.00 mA · 3.9 kΩ = 5.10 V."
          ]
        }
      }
    },
    {
      "id": "decide1",
      "parte": 3,
      "indice": "Otro candidato",
      "pregunta": "Otro candidato",
      "texto": [
        "Fuente V_CC = 12 V; R1 = 6.8 kΩ y R_E = 1 kΩ.",
        "R_C = 4.7 kΩ. Compara candidatos para tu sensor.",
        "Con R2 = 0.56 kΩ, el reposo aproximado es 11.0 V."
      ],
      "tarea": "Con R2 = 1.2 kΩ, ¿cuánto vale v_C en reposo?",
      "campo": {
        "k": "decide1",
        "t": "v_C",
        "u": "V"
      },
      "ayudas": [
        "V_B ≈ 12 V · 1.2 kΩ ÷ 8 kΩ = 1.8 V.",
        "V_E ≈ 1.8 V − 0.7 V = 1.1 V; I_C ≈ 1.1 mA.",
        "Resta 1.1 mA · 4.7 kΩ = 5.17 V a 12 V."
      ],
      "bien": "12 V − 5.17 V = 6.83 V. Ahora comprueba ambos márgenes.",
      "mal": {
        "sinUnion": "Usaste V_B directamente sobre R_E. Falta descontar 0.7 V antes de dividir.",
        "vce": "Calculaste V_CE restando además V_E. Aquí buscas v_C desde tierra.",
        "caida": "Calculaste la caída en R_C. Falta restarla de la fuente.",
        "base": "Calculaste V_B. Faltan V_E, I_C y la caída en R_C.",
        "emisor": "Ese número corresponde a V_E; puede coincidir numéricamente con I_C. Continúa hasta v_C.",
        "invertido": "Invertiste R1 y R2; R2 va en el numerador. El resultado negativo tampoco es físico.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "decide2",
      "parte": 3,
      "indice": "Elige R2 comercial",
      "pregunta": "Elige R2 comercial",
      "texto": [
        "Tu señal debe variar ±3.5 V sin recortes, con β entre 100 y 300.",
        "Techo: 12 V. Piso: 0.2 V sobre el emisor, que R_E levanta.",
        "Piso ≈ 0.2 V + 11.8 V · 1 kΩ ÷ 5.7 kΩ = 2.27 V.",
        "Reposos: 0.56 kΩ, 11.0 V; 1.2 kΩ, 6.83 V; 1.8 kΩ, 3.49 V."
      ],
      "tarea": "¿Qué R2 cumple ambos márgenes en todo el lote?",
      "corto": 1,
      "opciones": [
        {
          "id": "alta",
          "t": "0.56 kΩ",
          "r": "11.0 V + 3.5 V rebasa 12 V: recorta arriba."
        },
        {
          "id": "centro",
          "t": "1.2 kΩ",
          "r": "La onda aproximada va de 3.33 V a 10.33 V: cumple ambos límites.",
          "bien": 1
        },
        {
          "id": "baja",
          "t": "1.8 kΩ",
          "r": "3.49 V − 3.5 V cae por debajo de 2.27 V: recorta abajo."
        }
      ],
      "nota": "La comprobación incluye la carga de base para β entre 100 y 300."
    },
    {
      "id": "recuerda1",
      "parte": 4,
      "indice": "Recupera la cuenta",
      "pregunta": "Recupera la cuenta",
      "texto": [
        "Sin mirar: fuente de 12 V; V_B = 2.7 V.",
        "R_E = 1 kΩ y R_C = 3 kΩ. Usa las aproximaciones anteriores."
      ],
      "tarea": "¿A qué voltaje v_C respecto a tierra queda el colector?",
      "campo": {
        "k": "recuerda1",
        "t": "v_C",
        "u": "V"
      },
      "ayudas": [
        "V_E ≈ 2.7 V − 0.7 V = 2 V.",
        "I_C ≈ 2 V ÷ 1 kΩ = 2 mA.",
        "Resta 2 mA · 3 kΩ a 12 V."
      ],
      "bien": "V_E ≈ 2 V; I_C ≈ 2 mA; v_C = 12 V − 6 V = 6 V.",
      "mal": {
        "sinUnion": "Usaste V_B directamente en R_E. Falta descontar 0.7 V.",
        "vce": "4 V es V_CE. Se pide v_C desde tierra.",
        "emisor": "2 coincide numéricamente con V_E en V e I_C en mA. Continúa hasta v_C.",
        "base": "Restaste V_B a la fuente. Faltan la corriente y la caída en R_C.",
        "otro": "Revisa qué magnitud calculaste y desde dónde se mide.",
        "ilegible": "Escribe un número con su unidad, o solamente el número."
      }
    },
    {
      "id": "recuerda2",
      "parte": 4,
      "indice": "La función de R_E",
      "pregunta": "La función de R_E",
      "texto": [
        "El divisor deja V_B casi fijo. Imagina un aumento de I_E.",
        "Piensa qué pasa con V_E y con la unión base-emisor."
      ],
      "tarea": "¿Para qué sirve R_E junto al divisor?",
      "opciones": [
        {
          "id": "frena",
          "t": "Para frenar cambios de corriente cuando cambia β",
          "r": "Al subir V_E disminuye el voltaje base-emisor; eso frena el aumento de corriente.",
          "bien": 1
        },
        {
          "id": "satura",
          "t": "Para provocar saturación al cambiar β",
          "r": "R_E no busca saturar: limita la corriente para alejarse de saturación."
        },
        {
          "id": "techo",
          "t": "Para elevar el techo por encima de V_CC",
          "r": "Sin corriente no cae voltaje en R_C. El techo sigue siendo V_CC."
        }
      ]
    },
    {
      "id": "simulador",
      "parte": 5,
      "indice": "Predice antes de simular",
      "pregunta": "Predice antes de simular",
      "texto": [
        "Fuente de 12 V en las tres corridas; predice usando el modelo aproximado.",
        "Fija: R_B = 390 kΩ; R_C = 2 kΩ. Divisor: el elegido anteriormente."
      ],
      "tarea": "¿Cuánto vale v_C en reposo en cada corrida?",
      "prediccion": 1,
      "campos": [
        {
          "k": "c1",
          "t": "Corrida 1",
          "u": "V",
          "f": "Fija",
          "pide": "100",
          "mide": "v_C"
        },
        {
          "k": "c2",
          "t": "Corrida 2",
          "u": "V",
          "f": "Fija",
          "pide": "250",
          "mide": "v_C"
        },
        {
          "k": "c3",
          "t": "Corrida 3",
          "u": "V",
          "f": "Divisor",
          "pide": "300",
          "mide": "v_C"
        }
      ],
      "ayudas": [
        "En la fija, I_B ≈ (12 V − 0.7 V) ÷ 390 kΩ.",
        "Calcula β · I_B; si la cuenta rebasa saturación, usa aproximadamente 0.2 V.",
        "En el divisor sigue V_B, V_E, I_C y la caída en R_C."
      ],
      "bien": "{n} de 3 predicciones coinciden con el modelo aproximado.",
      "ilegible": "Revisa el número de la corrida {n}.",
      "mal": {
        "c1": {
          "caida": "En la primera diste la caída en R_C. Falta restarla de 12 V.",
          "piso": "Con β = 100 todavía hay margen; comprueba la corriente.",
          "otro": "En la primera revisa la caída de R_C con β = 100."
        },
        "c2": {
          "lineal": "La cuenta lineal pide −2.5 V. Debes limitarla por saturación.",
          "anterior": "Conservaste β = 100. La segunda corrida usa β = 250.",
          "beta200": "0.4 V correspondía a β = 200; ahora β = 250.",
          "otro": "En la segunda comprueba si la corriente cabe antes de saturación."
        },
        "c3": {
          "vce": "Diste V_CE; la tercera pide v_C respecto a tierra.",
          "piso": "El divisor con R_E limita la corriente aunque β llegue a 300.",
          "caida": "5.17 V es la caída de R_C. Falta restarla de 12 V.",
          "otro": "En la tercera aplica el método del divisor."
        }
      },
      "cierre": "Compara la tabla: ngspice usa una unión exponencial; la cuenta usa 0.7 V y 0.2 V.",
      "nota": "En las corridas 1 y 2 la señal entra como corriente. En la 3, por un capacitor.",
      "boton": "Simular las tres",
      "ver": "Ver corrida {n}",
      "archivo": "Descargar circuito"
    },
    {
      "id": "fin",
      "parte": 5,
      "indice": "Lo que puedes comprobar",
      "pregunta": "Lo que puedes comprobar",
      "texto": [
        "Puedes ubicar el reposo, leer la recta de carga y calcular ambas polarizaciones.",
        "Puedes elegir R2 verificando margen arriba y abajo para todo el lote."
      ],
      "completa": "Resolviste todos los pasos.",
      "queda": "Repite las cuentas sin ayudas en una semana.",
      "falta": "Te faltan estos pasos: {lista}.",
      "curso": "Volver al curso",
      "nota": "No calculamos ganancia de alterna, carga acoplada, efecto Early ni deriva térmica."
    }
  ],
  "botones": {
    "atras": "Atrás",
    "seguir": "Continuar",
    "saltar": "Saltar",
    "revisar": "Revisar",
    "ayuda": "Pedir ayuda",
    "otraAyuda": "Más ayuda ({n} de 3)",
    "repetir": "Hacerlo otra vez",
    "solucion": "Ver la solución",
    "variante": "Intentar con otros números",
    "porAyuda": "Usaste las tres ayudas. Prueba otros números sin ellas.",
    "resumen": "Resumen",
    "tema": "Cambiar entre claro y oscuro",
    "cerrar": "Cerrar",
    "indice": "Pasos de la lección",
    "hecho": "resuelto",
    "paso": "Paso {n} de {m}",
    "pusiste": "Pusiste {v}."
  },
  "tabla": {
    "nombre": "Predicciones y medidas del colector",
    "corrida": "N.º",
    "f": "Circuito",
    "pide": "β",
    "mide": "Mide",
    "tuyo": "Tú, V",
    "salio": "SPICE, V"
  },
  "resumen": {
    "titulo": "Resumen de la lección",
    "nota": "En activa aproximamos V_BE = 0.7 V; en saturación, V_CE = 0.2 V.",
    "filas": [
      {
        "fig": "centro",
        "t": "Punto de operación",
        "d": "Es el estado sin señal. Deja espacio hacia ambos topes para evitar recortes."
      },
      {
        "fig": "recta",
        "t": "Recta de carga",
        "d": "Con emisor a tierra, V_CE = V_CC − I_C · R_C."
      },
      {
        "fig": "fija",
        "t": "Una sola R_B",
        "d": "I_B = (V_CC − 0.7 V) ÷ R_B. Al cambiar β cambia I_C."
      },
      {
        "fig": "divisor",
        "t": "Divisor con R_E",
        "d": "V_B ≈ V_CC · R2 ÷ (R1 + R2). V_E ≈ V_B − 0.7 V. I_C ≈ V_E ÷ R_E. v_C = V_CC − I_C · R_C."
      }
    ]
  },
  "rotulos": {
    "ms": "ms"
  }
};
