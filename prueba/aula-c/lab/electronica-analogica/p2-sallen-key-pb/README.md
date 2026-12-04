# P2. Filtro Sallen-Key pasa bajas Butterworth ($f_c = 2.3\text{ kHz}$)

## 1. Objetivo

Analizar y verificar en frecuencia y tiempo un filtro activo pasa bajas Sallen-Key de segundo orden con respuesta Butterworth ($Q \approx 1/\sqrt{2}$) implementado con TL082 y resistencias comerciales en serie.

## 2. Valores de diseño

- **Red RC**: $R_1 = R_2 = 6.8\text{ k}\Omega + 120\ \Omega = 6.92\text{ k}\Omega$ (`R1A+R1B`, `R2A+R2B`), $C_1 = C_2 = 10\text{ nF}$.
- **Ganancia no inversora**: $R_3 = 10\text{ k}\Omega$ a tierra, $R_4 = 5.6\text{ k}\Omega + 270\ \Omega = 5.87\text{ k}\Omega$ (`R4A+R4B`) $\Rightarrow K = 1 + R_4/R_3 = 1.587$, $Q = \frac{1}{3-K} = 0.7077$.
- **Función de transferencia**: $H(s) = \frac{K}{(sRC)^2 + (3-K)sRC + 1}$, con $f_0 = \frac{1}{2\pi RC} = 2299.9\text{ Hz}$.
- **Amplificador operacional**: TL082 (`upiita-v0`), alimentación $\pm 12\text{ V}$; mitad libre configurada como seguidor con `IN2+` a tierra.
- **Excitación**: `VIN` con `ac = 1` y seno de $1\text{ V}_\text{pk}$ a $500\text{ Hz}$ (banda de paso) para el osciloscopio.

## 3. Cómo abrirla en el laboratorio

En el laboratorio elegir **Ejemplos y prácticas → Electrónica Analógica · Filtros activos → P2 · Filtro Sallen-Key pasa bajas Butterworth**. Pulsar **Simular** y revisar **Bode** y **Osciloscopio** (`CH1 = VIN:0`, `CH2 = XA:0`).

**Cómo leer el dibujo (sirve como figura de reporte).** La señal entra por la izquierda (`VIN`) y avanza por `R1` y `R2` (cada una de dos resistencias en serie) hasta `IN1+`; `C1` sube desde el nodo entre ambas y vuelve por arriba a la salida (`OUT1`), `C2` baja a tierra desde `IN1+`. El divisor de ganancia queda arriba y a la derecha de la red RC, dentro del lazo de realimentación: `R4` va de la salida a `IN1−` y `R3` baja desde `IN1−` a su propio símbolo de tierra. Cada rama a tierra termina en su propio símbolo de tierra (`G`), que en el circuito es el mismo nodo 0: así el dibujo no necesita cables que crucen otros. La alimentación ±12 V queda debajo y a la derecha del opamp y la mitad libre del TL082 al lado. El dibujo no tiene cruces de cables.

## 4. Qué mide cada prueba (`lab/analogica.test.mjs`)

| Magnitud | Valor esperado | Tolerancia |
|---|---:|---:|
| Ganancia en banda de paso $K$ | 1.587 V/V | ±0.01 |
| Frecuencia de corte $-3\text{ dB}$ ($f_c$) | 2300 Hz | ±25 Hz |
