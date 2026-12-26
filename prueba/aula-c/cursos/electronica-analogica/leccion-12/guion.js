(typeof window === "undefined" ? globalThis : window).GUION = {
  "titulo": "El transistor como interruptor",
  "leccion": "Módulo 3, lección 1",
  "partes": [
    "Del mando a la carga",
    "Elegir la resistencia",
    "Recuperar y comprobar"
  ],
  "pasos": [
    {
      "id": "limite_op",
      "parte": 0,
      "indice": "La lámpara y el mando",
      "pregunta": "La lámpara y el mando",
      "texto": [
        "Quieres encender una lámpara indicadora de 12 V en tu prótesis simulada.",
        "Caliente, equivale a R_C = 0.1 kΩ. Tu amplificador operacional, el mando, soporta hasta 20 mA.",
        "Recuerda: corriente = voltaje ÷ resistencia. Con V ÷ kΩ obtienes mA."
      ],
      "tarea": "A 12 V, ¿cuántos miliamperes pide la lámpara de 0.1 kΩ?",
      "campo": {
        "k": "limite_op",
        "t": "Corriente",
        "u": "mA"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "amperes": "Eso está en amperes. Escribe miliamperes.",
        "resistencia": "Usaste 1 kΩ. La carga mide 0.1 kΩ.",
        "multiplica": "Multiplicaste 12 por 100. Para corriente debes dividir voltaje entre resistencia.",
        "inverso": "Dividiste resistencia entre voltaje. Invierte ese orden.",
        "limite": "Ese es el límite del mando. Te piden la corriente de la lámpara."
      },
      "ayudas": [
        "Recupera la ley de Ohm.",
        "Con V ÷ kΩ obtienes mA.",
        "Divide 12 V entre 0.1 kΩ."
      ],
      "bien": "12 V ÷ 0.1 kΩ = 120 mA. Superas seis veces los 20 mA del mando."
    },
    {
      "id": "activa",
      "parte": 0,
      "indice": "El mando de base",
      "pregunta": "El mando de base",
      "texto": [
        "Un transistor NPN deja que una corriente pequeña gobierne la lámpara. I_B entra por la base; I_C, por el colector. El emisor va a tierra.",
        "v_C es el voltaje del colector. Azul: el de la lámpara.",
        "Arrastra I_B de 0 a 1 mA."
      ],
      "tarea": "Al subir I_B, ¿cómo cambian I_C y v_C?",
      "opciones": [
        {
          "id": "o0",
          "t": "I_C crece cien veces más; v_C baja",
          "bien": true,
          "r": "En activa, I_C = β · I_B. β nombra la ganancia de corriente: aquí vale 100."
        },
        {
          "id": "o1",
          "t": "I_C crece igual que I_B; v_C apenas cambia",
          "bien": false,
          "r": "Compara ambas corrientes bajo el esquema cuando llegues a 1 mA."
        },
        {
          "id": "o2",
          "t": "I_C crece; v_C supera la fuente",
          "bien": false,
          "r": "Más corriente provoca mayor caída en la lámpara. El colector baja."
        }
      ],
      "antes": "Primero recorre desde 0 mA hasta 1 mA."
    },
    {
      "id": "cuenta_activa",
      "parte": 0,
      "indice": "El voltaje del colector",
      "pregunta": "El voltaje del colector",
      "texto": [
        "β = 100 es la ganancia de corriente. En activa: I_C = β · I_B.",
        "Con I_B = 0.4 mA, I_C = 100 · 0.4 mA = 40 mA.",
        "La lámpara recibe 40 mA · 0.1 kΩ = 4 V desde 12 V.",
        "El colector queda en v_C = V_CC − I_C · R_C. V_CC nombra la fuente."
      ],
      "tarea": "¿A qué voltaje v_C queda el colector respecto a tierra?",
      "campo": {
        "k": "cuenta_activa",
        "t": "v_C",
        "u": "V"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "carga": "Esos 4 V caen en la carga. Te piden la altura respecto a tierra.",
        "suma": "Sumaste la caída. La lámpara consume parte del voltaje disponible.",
        "corte": "Con corriente ya hay caída en la lámpara. El colector queda debajo de la fuente.",
        "base": "Restaste la corriente de base directamente. Primero necesitas la caída en la lámpara.",
        "corriente": "Diste I_C en mA. Te piden v_C en V."
      },
      "ayudas": [
        "La fuente se reparte entre la carga y el transistor.",
        "La lámpara recibe 4 V.",
        "Resta 4 V a 12 V."
      ],
      "bien": "12 V − 4 V = 8 V. El transistor disipa 8 V · 40 mA = 320 mW."
    },
    {
      "id": "saturacion",
      "parte": 0,
      "indice": "El recorrido completo",
      "pregunta": "El recorrido completo",
      "texto": [
        "El eje horizontal llega ahora a 2.5 mA. Arrastra hasta el extremo.",
        "Sin I_B, I_C vale 0 mA: es corte. Observa qué ocurre al subir I_B."
      ],
      "tarea": "Después de 1.2 mA, ¿qué limita la corriente del colector?",
      "opciones": [
        {
          "id": "o0",
          "t": "La fuente y la carga",
          "bien": true,
          "r": "Es saturación: v_C llega a 0.2 V. La carga recibe 11.8 V: conduce 118 mA."
        },
        {
          "id": "o1",
          "t": "Una ganancia que cae a cero",
          "bien": false,
          "r": "Con otra carga podría conducir más. Aquí sigue habiendo corriente."
        },
        {
          "id": "o2",
          "t": "Una base que bloquea I_B",
          "bien": false,
          "r": "El asa sí aumenta I_B hasta 2.5 mA. Quien deja de crecer es I_C."
        }
      ],
      "antes": "Primero sube I_B más allá de 2 mA."
    },
    {
      "id": "ic_sat",
      "parte": 0,
      "indice": "La corriente por otra carga",
      "pregunta": "La corriente por otra carga",
      "texto": [
        "V_CE nombra el voltaje entre colector y emisor. En saturación quedan 0.2 V.",
        "Revisa la lámpara resuelta; después completa la bobina encendida. Al apagar una real hace falta un diodo de protección en paralelo (módulo 5)."
      ],
      "tarea": "En saturación, ¿cuántos miliamperes pasan por la bobina de 0.2 kΩ?",
      "campo": {
        "k": "ic_sat",
        "t": "I_C(sat)",
        "u": "mA"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "sinCE": "Usaste los 12 V completos. El transistor conserva 0.2 V.",
        "amperes": "Eso está en amperes. Escribe miliamperes.",
        "lampara": "Copiaste la lámpara de 0.1 kΩ. La bobina mide el doble.",
        "suma": "Sumaste 0.2 V. El transistor los descuenta.",
        "voltaje": "Diste voltaje en la carga. Falta dividir entre su resistencia."
      },
      "ayudas": [
        "La bobina recibe menos que la fuente.",
        "Descuenta 0.2 V del transistor.",
        "Divide 11.8 V entre 0.2 kΩ."
      ],
      "bien": "11.8 V ÷ 0.2 kΩ = 59 mA. La fuente y la carga fijan este techo.",
      "cuenta": [
        "Voltaje en la carga: 12 V − 0.2 V = 11.8 V.",
        "Lámpara: I_C(sat) = 11.8 V ÷ 0.1 kΩ = 118 mA.",
        "Ahora usas una bobina de R_C = 0.2 kΩ con la misma fuente."
      ],
      "boton": "Ver paso {n}"
    },
    {
      "id": "base_ley",
      "parte": 0,
      "indice": "Los extremos de R_B",
      "pregunta": "Los extremos de R_B",
      "texto": [
        "R_B es la resistencia entre el mando y la base. Fija I_B.",
        "El mando entrega 5 V. La unión base-emisor conduce como un diodo.",
        "V_BE nombra su caída: 0.7 V respecto al emisor."
      ],
      "tarea": "¿Cuántos volts quedan entre los dos extremos de R_B?",
      "campo": {
        "k": "base_ley",
        "t": "Voltaje en R_B",
        "u": "V"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "sinBE": "La base no está a tierra. Conserva 0.7 V.",
        "suma": "Sumaste la caída del diodo. Debes descontarla del mando.",
        "union": "Diste la caída base-emisor. Te piden la caída en R_B.",
        "colector": "Restaste 0.2 V del colector. La unión base-emisor conserva 0.7 V."
      },
      "ayudas": [
        "Compara los dos extremos de R_B.",
        "El mando está a 5 V; la base, a 0.7 V.",
        "Resta 0.7 V a 5 V."
      ],
      "bien": "5 V − 0.7 V = 4.3 V. Con mando encendido: I_B = 4.3 V ÷ R_B."
    },
    {
      "id": "lote_beta",
      "parte": 0,
      "indice": "Dos ejemplares del mismo transistor",
      "pregunta": "Dos ejemplares del mismo transistor",
      "texto": [
        "El eje horizontal llega a 3 mA. β varía entre 50 y 200.",
        "R_B = 3.3 kΩ: I_B = 4.3 V ÷ 3.3 kΩ = 1.30 mA.",
        "Arrastra para probar ambos ejemplares. La carga sigue en 0.1 kΩ."
      ],
      "tarea": "Con β = 50, ¿qué sucede con el colector?",
      "opciones": [
        {
          "id": "o0",
          "t": "Conduce menos; v_C sube",
          "bien": true,
          "r": "I_C = 50 · (4.3 ÷ 3.3) mA = 65.15 mA. v_C = 12 V − 6.52 V = 5.48 V."
        },
        {
          "id": "o1",
          "t": "Sigue saturado; v_C no cambia",
          "bien": false,
          "r": "El techo sigue igual. Con β menor, la corriente disponible puede quedar debajo."
        },
        {
          "id": "o2",
          "t": "Deja de conducir; v_C llega a 12 V",
          "bien": false,
          "r": "I_B sigue entrando. El colector conduce menos, pero todavía conduce."
        }
      ],
      "antes": "Primero cambia β desde 200 hasta 50."
    },
    {
      "id": "metodo_rb",
      "parte": 1,
      "indice": "Un diseño con margen",
      "pregunta": "Un diseño con margen",
      "texto": [
        "Diseñas con β mínima de 50 y duplicas la corriente justa: margen 2.",
        "El mando soporta 20 mA; le pediremos máximo 10 mA. Ejemplo: la bobina de 0.2 kΩ."
      ],
      "tarea": "Para dar entre 2.36 mA y 10 mA, ¿qué resistencia eliges?",
      "opciones": [
        {
          "id": "o0",
          "t": "1.5 kΩ",
          "bien": true,
          "r": "4.3 V ÷ 1.5 kΩ = 2.87 mA. Cumples el margen y cuidas al mando."
        },
        {
          "id": "o1",
          "t": "2.2 kΩ",
          "bien": false,
          "r": "4.3 V ÷ 2.2 kΩ = 1.95 mA. No alcanza el margen solicitado."
        },
        {
          "id": "o2",
          "t": "0.18 kΩ",
          "bien": false,
          "r": "4.3 V ÷ 0.18 kΩ = 23.89 mA. Superas incluso los 20 mA absolutos."
        }
      ],
      "cuenta": [
        "Base justa: I_B(mín) = 59 mA ÷ 50 = 1.18 mA.",
        "Duplica para margen 2: I_B = 2 · 1.18 mA = 2.36 mA.",
        "R_B máxima = 4.3 V ÷ 2.36 mA = 1.82 kΩ."
      ],
      "boton": "Ver paso {n}"
    },
    {
      "id": "completa_rb",
      "parte": 1,
      "indice": "Completa el método",
      "pregunta": "Completa el método",
      "texto": [
        "El tope vertical cambia a V_CC = 9 V. Ahora R_C = 0.22 kΩ.",
        "Ya tienes I_C(sat) = 8.8 V ÷ 0.22 kΩ = 40 mA.",
        "Con β mínima 50 y margen 2: I_B = 2 · 40 mA ÷ 50 = 1.6 mA."
      ],
      "tarea": "Con mando de 5 V, ¿qué R_B máxima da 1.6 mA?",
      "campo": {
        "k": "completa_rb",
        "t": "R_B",
        "u": "kΩ"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "sinBE": "Usaste los 5 V completos. La unión base-emisor conserva 0.7 V.",
        "sinMargen": "Usaste 0.8 mA. Falta duplicar para el margen 2.",
        "multiplica": "Multiplicaste voltaje por corriente. Para resistencia debes dividir.",
        "inverso": "Dividiste corriente entre voltaje. Invierte el orden.",
        "ohms": "Diste ohms. El campo pide kΩ.",
        "fuente": "Usaste 9 V de la carga. El mando entrega 5 V."
      },
      "ayudas": [
        "Usa el voltaje del mando, descontando la unión.",
        "Con V ÷ mA obtienes kΩ.",
        "Divide 4.3 V entre 1.6 mA."
      ],
      "bien": "4.3 V ÷ 1.6 mA = 2.69 kΩ. De los valores comerciales (serie E12), el inferior es 2.2 kΩ."
    },
    {
      "id": "ejercicio_rb",
      "parte": 1,
      "indice": "Tu cálculo completo",
      "pregunta": "Tu cálculo completo",
      "texto": [
        "El tope vertical cambia a V_CC = {vcc} V. La carga mide 0.1 kΩ.",
        "Tu transistor tiene β mínima de {bmin}. El mando entrega 5 V."
      ],
      "tarea": "¿Qué R_B máxima asegura saturación con margen 2?",
      "campo": {
        "k": "ejercicio_rb",
        "t": "R_B máxima",
        "u": "kΩ"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "sinMargen": "Calculaste la base justa. Falta duplicar I_B para el margen 2.",
        "sinBE": "Usaste los 5 V completos. Falta descontar 0.7 V en la base.",
        "ambos": "Faltan dos operaciones: descontar 0.7 V al mando y duplicar I_B por margen.",
        "sinCE": "Usaste la fuente completa. En saturación quedan 0.2 V en el transistor.",
        "corriente": "Diste I_B en mA. Falta hallar R_B.",
        "colector": "Diste I_C en mA. Falta obtener la base con margen y después R_B.",
        "ohms": "Diste ohms. El campo pide kΩ.",
        "fuente": "Usaste la fuente de la carga. El mando entrega 5 V."
      },
      "ayudas": [
        "Calcula el techo: ({vcc} V − 0.2 V) ÷ 0.1 kΩ.",
        "Divide ese techo entre {bmin}. Duplica la base para el margen 2.",
        "Divide 4.3 V entre la corriente de base con margen."
      ],
      "bien": "I_C(sat) = {ics} mA. Con margen 2: I_B = {ib} mA. R_B máxima = {rb} kΩ.",
      "variantes": {
        "ejercicio_rb": {
          "vcc": 9,
          "bmin": 80,
          "ics": 88,
          "ib": 2.2,
          "rb": 1.955,
          "solucion": [
            "I_C = 8.8 V ÷ 0.1 kΩ = 88 mA.",
            "I_B = 2 · 88 mA ÷ 80 = 2.2 mA.",
            "R_B = 4.3 V ÷ 2.2 mA = 1.955 kΩ."
          ]
        },
        "ejercicio_rbb": {
          "vcc": 5,
          "bmin": 50,
          "ics": 48,
          "ib": 1.92,
          "rb": 2.24,
          "solucion": [
            "I_C = 4.8 V ÷ 0.1 kΩ = 48 mA.",
            "I_B = 2 · 48 mA ÷ 50 = 1.92 mA.",
            "R_B = 4.3 V ÷ 1.92 mA = 2.240 kΩ."
          ]
        }
      }
    },
    {
      "id": "decide1",
      "parte": 1,
      "indice": "El candidato intermedio",
      "pregunta": "El candidato intermedio",
      "texto": [
        "Vuelves a 12 V y 0.1 kΩ. El eje horizontal llega a 25 mA.",
        "β mínima 50: necesitas I_B entre 4.72 mA y 10 mA.",
        "Con 2.2 kΩ: 4.3 V ÷ 2.2 kΩ = 1.95 mA."
      ],
      "tarea": "Con mando de 5 V, ¿cuánta I_B entrega R_B = 0.82 kΩ?",
      "campo": {
        "k": "decide1",
        "t": "I_B",
        "u": "mA"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "sinBE": "Usaste los 5 V completos. Falta descontar la caída base-emisor.",
        "amperes": "Diste amperes. Escribe miliamperes.",
        "multiplica": "Multiplicaste voltaje por resistencia. Para corriente debes dividir.",
        "inverso": "Dividiste resistencia entre voltaje. Invierte ese orden.",
        "fuente": "Usaste los 12 V de la carga. El mando entrega 5 V."
      },
      "ayudas": [
        "Descuenta la caída base-emisor del mando.",
        "Con V ÷ kΩ obtienes mA.",
        "Divide 4.3 V entre 0.82 kΩ."
      ],
      "bien": "4.3 V ÷ 0.82 kΩ = 5.24 mA. La base justa es 118 ÷ 50 = 2.36 mA; margen: 5.24 ÷ 2.36 = 2.22."
    },
    {
      "id": "decide2",
      "parte": 1,
      "indice": "La resistencia comercial",
      "pregunta": "La resistencia comercial",
      "texto": [
        "Mando de 5 V; β mínima 50. Necesitas I_B entre 4.72 mA y 10 mA."
      ],
      "tarea": "¿Qué R_B cumple ambas condiciones?",
      "opciones": [
        {
          "id": "o0",
          "t": "0.82 kΩ",
          "bien": true,
          "r": "Pides 5.24 mA y tienes margen 2.22. El transistor disipa unos 24 mW; con 2.2 kΩ serían 218 mW."
        },
        {
          "id": "o1",
          "t": "2.2 kΩ",
          "bien": false,
          "r": "Pides 1.95 mA: no saturas con β = 50. I_C queda en 97.73 mA."
        },
        {
          "id": "o2",
          "t": "0.18 kΩ",
          "bien": false,
          "r": "Pedirías 23.89 mA: superas los 20 mA absolutos del mando."
        }
      ],
      "nota": "Una bobina real requiere un diodo protector al apagarla. Lo estudiarás en el módulo 5."
    },
    {
      "id": "recuerda1",
      "parte": 2,
      "indice": "Recupera la cuenta sin figura",
      "pregunta": "Recupera la cuenta sin figura",
      "texto": [
        "Tienes V_CC = 10 V, R_C = 0.1 kΩ y β = 100.",
        "Recibe I_B = 2 mA. Saturado, V_CE vale 0.2 V. Comprueba si lo está."
      ],
      "tarea": "¿Cuántos miliamperes pasan por el colector?",
      "campo": {
        "k": "recuerda1",
        "t": "I_C",
        "u": "mA"
      },
      "mal": {
        "otro": "Revisa qué magnitud buscas y qué voltajes intervienen.",
        "ilegible": "Escribe un número. Puedes usar coma decimal.",
        "activa": "Aplicaste β · I_B. En saturación, la carga impone un techo menor.",
        "sinCE": "Usaste los 10 V completos. El transistor conserva 0.2 V.",
        "amperes": "Diste amperes. Escribe miliamperes.",
        "voltaje": "Diste el voltaje en la carga. Falta dividir entre su resistencia."
      },
      "ayudas": [
        "En saturación no manda β.",
        "Descuenta el voltaje que conserva el transistor.",
        "Divide 9.8 V entre 0.1 kΩ."
      ],
      "bien": "(10 V − 0.2 V) ÷ 0.1 kΩ = 98 mA. β · I_B daría 200 mA: supera el techo."
    },
    {
      "id": "recuerda2",
      "parte": 2,
      "indice": "La función de R_B",
      "pregunta": "La función de R_B",
      "texto": [
        "Elegiste R_B = 0.82 kΩ entre el mando de 5 V y la base.",
        "La base queda cerca de 0.7 V al conducir."
      ],
      "tarea": "¿Para qué calculas R_B con β mínima y margen?",
      "opciones": [
        {
          "id": "o0",
          "t": "Fija I_B para saturar sin sobrecargar el mando",
          "bien": true,
          "r": "Con 0.82 kΩ pides 5.24 mA. Saturas incluso con β = 50."
        },
        {
          "id": "o1",
          "t": "Fija I_C en saturación, sin importar la lámpara",
          "bien": false,
          "r": "Saturado, I_C la fijan la fuente y la carga; R_B fija I_B."
        },
        {
          "id": "o2",
          "t": "Mantiene v_C a mitad de la fuente",
          "bien": false,
          "r": "Para conmutar buscas corte o saturación. En activa el transistor disipa más potencia."
        }
      ]
    },
    {
      "id": "simulador",
      "parte": 2,
      "indice": "Predice antes de simular",
      "pregunta": "Predice antes de simular",
      "texto": [
        "Las tres corridas usan 12 V y R_C = 0.1 kΩ.",
        "Predice v_C, I_C y v_C en ese orden. Después verás ngspice contra tiempo."
      ],
      "tarea": "¿Cuánto vale la magnitud pedida en cada corrida?",
      "prediccion": true,
      "boton": "Simular",
      "ver": "Ver corrida {n}",
      "bien": "Comparaste tus tres predicciones con ngspice.",
      "cierre": "El modelo usa caídas fijas. ngspice calcula caídas variables; aquí casi coinciden con tus cuentas.",
      "ilegible": "Escribe un número en la corrida {n}.",
      "archivo": "Descargar circuito",
      "nota": "Resultados reales de {version}. Se omiten almacenamiento, calentamiento y protección inductiva.",
      "campos": [
        {
          "k": "c1",
          "t": "v_C de corrida 1",
          "u": "V",
          "f": "10 kΩ · β100",
          "pide": "5 V",
          "mide": "v_C · V"
        },
        {
          "k": "c2",
          "t": "I_C de corrida 2",
          "u": "mA",
          "f": "0.82 kΩ · β50",
          "pide": "5 V",
          "mide": "I_C · mA"
        },
        {
          "k": "c3",
          "t": "v_C de corrida 3",
          "u": "V",
          "f": "0.82 kΩ · β200",
          "pide": "0 V",
          "mide": "v_C · V"
        }
      ],
      "mal": {
        "c1": {
          "saturado": "Con 10 kΩ no alcanza la base para saturar. Revisa I_B.",
          "carga": "Diste la caída en la lámpara. Te piden el voltaje respecto a tierra.",
          "sinBE": "Calculaste I_B sin descontar los 0.7 V de la base.",
          "otro": "Comprueba el estado del transistor antes de elegir la fórmula.",
          "ilegible": "Escribe un número."
        },
        "c2": {
          "activa": "Aplicaste β · I_B después de saturar. La lámpara fija el techo.",
          "sinCE": "Usaste los 12 V completos. El transistor conserva aproximadamente 0.2 V.",
          "base": "Diste I_B. Te piden I_C en la carga.",
          "otro": "Comprueba el estado del transistor antes de elegir la fórmula.",
          "ilegible": "Escribe un número."
        },
        "c3": {
          "entrada": "Diste el mando. Sin corriente, no hay caída en la carga.",
          "saturado": "El mando está en 0 V. El transistor ya no conduce.",
          "otro": "Comprueba el estado del transistor antes de elegir la fórmula.",
          "ilegible": "Escribe un número."
        }
      },
      "ayudas": [
        "Primera corrida: calcula I_B y verifica si β · I_B alcanza el techo.",
        "Segunda corrida: tu resistencia asegura saturación incluso con β mínima.",
        "Tercera corrida: sin corriente no hay caída en la carga."
      ]
    },
    {
      "id": "fin",
      "parte": 2,
      "indice": "Lo que ya practicaste",
      "pregunta": "Lo que ya practicaste",
      "texto": [
        "Distingues corte, activa y saturación leyendo el colector.",
        "Dimensionas R_B con β mínima y margen, cuidando el mando."
      ],
      "completa": "Resolviste todos los pasos.",
      "queda": "Repite las cuentas sin ayudas dentro de una semana.",
      "falta": "Te faltan pasos. Vuelve al índice para completarlos.",
      "curso": "Volver al curso",
      "nota": "Modelo estático: lámpara caliente, V_BE fija y V_CE saturada fija. No predice tiempos de conmutación."
    }
  ],
  "tabla": {
    "nombre": "Predicciones del transistor",
    "corrida": "N.º",
    "f": "R_B · β",
    "pide": "Mando",
    "mide": "Mide",
    "tuyo": "Tú",
    "salio": "ngspice"
  },
  "resumen": {
    "titulo": "Resumen de la lección",
    "nota": "Modelo estático con emisor a tierra. Resistencias en kΩ; corrientes en mA.",
    "filas": [
      {
        "fig": "bjt",
        "t": "Tres regiones",
        "d": "Corte: I_C = 0 mA. Activa: I_C = β · I_B. Saturación: v_C = 0.2 V."
      },
      {
        "fig": "bjt",
        "t": "Fuente y carga",
        "d": "I_C(sat) = (V_CC − 0.2 V) ÷ R_C. v_C = V_CC − I_C · R_C."
      },
      {
        "fig": "bjt",
        "t": "Base con margen",
        "d": "I_B = 2 · I_C(sat) ÷ β mínima. R_B máxima = (5 V − 0.7 V) ÷ I_B."
      }
    ]
  }
,
"botones":{ atras: "Atrás", seguir: "Continuar", saltar: "Saltar", revisar: "Revisar", ayuda: "Pedir ayuda", otraAyuda: "Más ayuda ({n} de 3)", repetir: "Hacerlo otra vez", solucion: "Ver la solución", variante: "Intentar con otros números", porAyuda: "Usaste las tres ayudas. Inténtalo con otros números, sin ellas.", resumen: "Resumen", tema: "Cambiar entre claro y oscuro", cerrar: "Cerrar", indice: "Pasos de la lección", hecho: "resuelto", paso: "Paso {n} de {m}", pusiste: "Pusiste {v}." }
};
