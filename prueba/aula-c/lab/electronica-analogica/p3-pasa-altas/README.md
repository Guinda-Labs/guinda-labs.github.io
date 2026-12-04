# P3. Filtros activos pasa altas de 1.er y 2.º orden ($f_c = 2.9\text{ kHz}$)

## 1. Objetivo

Comparar la pendiente de atenuación en banda de rechazo ($20\text{ dB/déc}$ vs $40\text{ dB/déc}$) y el efecto del factor de calidad $Q$ (Butterworth $K = 1.587$ frente a respuesta subamortiguada $K = 2$) en filtros activos pasa altas con TL082.

## 2. Valores de diseño

En las tres configuraciones: $C = 10\text{ nF}$ y $R = 5.1\text{ k}\Omega + 390\ \Omega = 5.49\text{ k}\Omega$, con $f_0 = \frac{1}{2\pi RC} = 2899.0\text{ Hz}$, TL082 (`upiita-v0`, $\pm 12\text{ V}$, mitad libre como seguidor con `IN2+` a tierra) y `VIN` con `ac = 1` y seno de $1\text{ V}_\text{pk}$ a $10\text{ kHz}$.

- **Circuito B — esquema principal (`esquema.aulac.json`, Sallen-Key 2.º orden Butterworth)**: `C1` (`VIN→n1`), `C2` (`n1→IN1+`), `R1A+R1B` (`n1→OUT1`), `R2A+R2B` (`IN1+→GND`), `R3 = 10 kΩ` (`IN1−→GND`), `R4A+R4B = 5.6 kΩ + 270 Ω` (`OUT1→IN1−`, $K = 1.587$, $Q = 0.7077$).
- **Circuito A (`circuito-a.aulac.json`, 1.er orden, $G = 2$)**: `C1 = 10 nF` en serie a la entrada, `R1A+R1B = 5.49 kΩ` a tierra, etapa no inversora con $R_g = R_f = 10\text{ k}\Omega$.
- **Variante $K = 2$ (`k2.aulac.json`)**: igual que Circuito B con $R_4 = 10\text{ k}\Omega$ ($K = 2$, $Q = 1$), lo que produce un sobrepico resonante cerca de $\sqrt{2} f_0 \approx 4.09\text{ kHz}$ de $\approx 7.25\text{ dB}$.

## 3. Cómo abrirla en el laboratorio

Abrir **Ejemplos y prácticas → Electrónica Analógica · Filtros activos** y elegir `p3-pasa-altas` (Circuito B), `p3-pasa-altas:a` (Circuito A) o `p3-pasa-altas:k2` (variante $K = 2$). Pulsar **Simular** y revisar **Bode** y **Osciloscopio** (`CH1 = VIN:0`, `CH2 = XA:0`).

**Cómo leer el dibujo (sirve como figura de reporte).** La señal entra por la izquierda (`VIN`, `C1`, `C2`) hacia `IN1+`; `R1` sube desde el nodo entre capacitores y vuelve por arriba a la salida; `R2` baja a tierra desde `IN1+`. En los circuitos B y K2 el divisor `R4`/`R3` queda arriba y a la derecha de la red RC, dentro del lazo de realimentación: `R4` va de la salida a `IN1−` y `R3` baja desde `IN1−` a su propio símbolo de tierra. Cada rama a tierra termina en su propio símbolo de tierra (`G`), que en el circuito es el mismo nodo 0: así el dibujo no necesita cables que crucen otros. La alimentación ±12 V y la mitad libre del TL082 quedan a la derecha. Ningún circuito de la práctica tiene cruces de cables.

## 4. Qué mide cada prueba (`lab/analogica.test.mjs`)

| Variante | Magnitud | Valor esperado | Tolerancia |
|---|---|---:|---:|
| Circuito A (1.er orden) | Corte $-3\text{ dB}$ ($f_c$) | 2899.65 Hz | ±3 Hz |
| Circuito A (1.er orden) | Pendiente entre $f_c/100$ y $f_c/10$ | 19.96 dB/déc | ±0.1 dB/déc |
| Circuito B (Butterworth) | Corte $-3\text{ dB}$ ($f_c$) | 2897.12 Hz | ±3 Hz |
| Circuito B (Butterworth) | Pendiente entre $f_c/100$ y $f_c/10$ | 40.0 dB/déc | ±0.2 dB/déc |
| Variante $K = 2$ | Pico en magnitud | 7.245 dB | ±0.05 dB |
| Variante $K = 2$ | Frecuencia del pico | 4094 Hz | ±40 Hz |
