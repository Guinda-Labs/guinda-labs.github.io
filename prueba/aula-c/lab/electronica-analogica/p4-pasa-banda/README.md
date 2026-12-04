# P4. Filtros activos pasa banda ($f_0 = 1\text{ kHz}$)

## 1. Objetivo

Diseñar, simular y contrastar tres topologías de filtro pasa banda con TL082 (`upiita-v0`, $\pm 12\text{ V}$): banda angosta por realimentación múltiple (**MFB**), banda angosta de ganancia positiva (**KRC / Sallen-Key**) y banda ancha en **cascada** (pasa altas + pasa bajas usando ambas mitades del TL082).

## 2. Valores de diseño y funciones de transferencia

- **MFB — esquema principal (`esquema.aulac.json`)**:
  - Topología inversora de realimentación múltiple: `R1 = 39 kΩ + 1 kΩ` ($40\text{ k}\Omega$) de `VIN` a `n1`; `R2 = 1648 Ω` de `n1` a tierra (modela $1.5\text{ k}\Omega$ en serie con trimmer ajustado a $148.4\ \Omega \Rightarrow 1648.4\ \Omega$); `C1 = 10 nF` de `n1` a `IN1−`; `C2 = 10 nF` de `n1` a `OUT1`; `R3 = 150 kΩ + 10 kΩ` ($160\text{ k}\Omega$) de `IN1−` a `OUT1`; `IN1+` a tierra; mitad libre como seguidor.
  - $H(s) = \frac{-s/(R_1 C)}{s^2 + \frac{2}{R_3 C}s + \frac{1}{(R_1 \parallel R_2) R_3 C^2}}$, con $f_0 = 1000.1\text{ Hz}$, $Q = 5.03$, $K = -R_3/(2R_1) = -2$, $BW = 199\text{ Hz}$ ($f_L = 905.5\text{ Hz}$, $f_H = 1104.5\text{ Hz}$).
- **Variante KRC (`krc.aulac.json`)**:
  - Topología Sallen-Key / KRC pasa banda de componentes iguales ($R = 22\text{ k}\Omega + 510\ \Omega = 22.51\text{ k}\Omega$, $C = 10\text{ nF}$): `R1` de `VIN` a `n1`, `C2` de `n1` a tierra, `R3` de `n1` a `OUT1` (realimentación resistiva), `C1` de `n1` a `IN1+`, `R2` de `IN1+` a tierra; etapa no inversora con $R_A = 10\text{ k}\Omega$ (`IN1−→GND`) y $R_B = 27\text{ k}\Omega + 180\ \Omega$ (`OUT1→IN1−`), ganancia $k = 1 + R_B/R_A = 3.718$. Mitad libre como seguidor.
  - Función de transferencia:
    $$H(s) = \frac{k\, sRC}{(sRC)^2 + (4 - k)sRC + 2}$$
    de donde $f_0 = \frac{\sqrt{2}}{2\pi RC} = 999.9\text{ Hz}$, $Q = \frac{\sqrt{2}}{4 - k} = 5.015$, y $|H(j\omega_0)| = \frac{k}{4-k} = 13.18\text{ V/V}$ ($22.4\text{ dB}$). La sensibilidad $S_k^Q = \frac{k}{4-k} \approx 13.2$ hace que el $Q$ real varíe visiblemente por el GBW y $R_{\text{out}}$ finitos del TL082. Excitación `VIN` a $0.2\text{ V}_\text{pk}$, $1\text{ kHz}$ para operar sin saturación.
- **Variante cascada (`cascada.aulac.json`)**:
  - Etapa 1 (`OUT1/INM1/INP1`): pasa altas Sallen-Key $f_c = 300\text{ Hz}$ ($R = 51\text{ k}\Omega + 2\text{ k}\Omega = 53\text{ k}\Omega$, $C = 10\text{ nF}$, $K_1 = 1.587$).
  - Etapa 2 (`OUT2/INM2/INP2`): pasa bajas Sallen-Key $f_c = 3.4\text{ kHz}$ ($R = 4.7\text{ k}\Omega$, $C = 10\text{ nF}$, $K_2 = 1.587$).
  - Sondas: `VIN:0` → `XA:6` (`OUT2`). Respuesta de banda ancha: $f_L \approx 297.8\text{ Hz}$, $f_H \approx 3414\text{ Hz}$, pico $\approx 7.96\text{ dB}$ cerca de $1\text{ kHz}$.

## 3. Cómo abrirla en el laboratorio

Abrir **Ejemplos y prácticas → Electrónica Analógica · Filtros activos** y elegir `p4-pasa-banda` (MFB), `p4-pasa-banda:krc` o `p4-pasa-banda:cascada`. Pulsar **Simular** y revisar **Bode** y **Osciloscopio**.

**Cómo leer el dibujo (sirve como figura de reporte).** En los tres esquemas la señal entra por la izquierda (`VIN`) y avanza hacia el opamp; la realimentación va por arriba, las ramas a tierra bajan y el divisor de ganancia queda arriba y a la derecha de la red RC, dentro del lazo de realimentación, con `R3`/`RA`/`R7` terminando en su propio símbolo de tierra. Cada rama a tierra termina en su propio símbolo de tierra (`G`), que en el circuito es el mismo nodo 0: así el dibujo no necesita cables que crucen otros. **MFB**: `R2` baja a tierra desde el nodo entre `R1` y los capacitores. **KRC**: `C1` lleva al nodo de `IN1+`, `R3` realimenta por arriba y `RB`/`RA` forman el divisor. **Cascada**: a la izquierda la etapa pasa altas (`C1`, `C2`, `R1`, `R2`, `R4`/`R3`) sobre la mitad 1 del TL082 y a la derecha la etapa pasa bajas (`R5`, `R6`, `C3`, `C4`, `R8`/`R7`) sobre la mitad 2, unidas por un solo cable (`OUT1` → `R5`) que pasa por arriba; como las patillas de la mitad 2 están a la derecha del encapsulado, esa etapa se lee de derecha a izquierda hacia el opamp (la entrada `R5` está en el extremo derecho). Ningún esquema tiene cruces de cables.

## 4. Qué mide cada prueba (`lab/analogica.test.mjs`)

| Variante | Magnitud | Valor esperado | Tolerancia |
|---|---|---:|---:|
| MFB | Frecuencia central $f_0$ | 1000 Hz | ±15 Hz |
| MFB | Ganancia en $f_0$ ($|H(f_0)|$) | 2.0 V/V | ±0.1 |
| MFB | Ancho de banda $-3\text{ dB}$ ($BW$) | 199 Hz | ±10 Hz |
| Cascada | Corte inferior $f_L$ | 297.8 Hz | ±5 Hz |
| Cascada | Corte superior $f_H$ | 3414 Hz | ±40 Hz |
| Cascada | Pico en banda de paso | 7.96 dB | ±0.15 dB |
| KRC | Frecuencia central $f_0$ | 1000 Hz | ±30 Hz |
| KRC | Factor de calidad $Q$ | ~5 (informado) | sin aserción estricta |
