# P1. Filtro RC pasivo y activo inversor con carga

## 1. Objetivo

Comparar un filtro pasa bajas RC pasivo de primer orden ($f_c = 159.15\text{ Hz}$) frente a su equivalente activo inversor con amplificador operacional TL082, observando el efecto de conectar una carga resistiva $R_L = 500\ \Omega$ sobre la ganancia de banda de paso y la frecuencia de corte.

## 2. Valores de diseño

- **Capacitor $C = 0.5\ \mu\text{F}$**: en los esquemas se modela como un capacitor único `C1 = 0.5 µF` (`5e-7 F`) para evitar nodos DC flotantes entre capacitores en serie; en montaje físico se obtiene con dos capacitores de $1\ \mu\text{F}$ en serie.
- **Pasivo sin carga (`esquema.aulac.json`)**: $R_1 = 2\text{ k}\Omega$, $C_1 = 0.5\ \mu\text{F} \Rightarrow |H(0)| = 1$, $f_c = \frac{1}{2\pi R_1 C_1} = 159.15\text{ Hz}$.
- **Pasivo con carga (`pasivo-carga.aulac.json`)**: añade $R_L = 500\ \Omega$ en paralelo con $C_1 \Rightarrow \alpha = \frac{R_L}{R_1+R_L} = 0.2$, $R_{\text{th}} = R_1 \parallel R_L = 400\ \Omega$, $f_c = 795.77\text{ Hz}$.
- **Activo inversor (`activo.aulac.json` y `activo-carga.aulac.json`)**: TL082 (`upiita-v0`, alimentación $\pm 12\text{ V}$, mitad libre como seguidor con `IN2+` a tierra), $R_1 = 1\text{ k}\Omega$ en entrada, $R_2 = 2\text{ k}\Omega \parallel C_1 = 0.5\ \mu\text{F}$ en realimentación $\Rightarrow A_0 = -R_2/R_1 = -2$ ($|A_0| = 2$), $f_c = \frac{1}{2\pi R_2 C_1} = 159.15\text{ Hz}$, prácticamente invariante al conectar $R_L = 500\ \Omega$.
- **Excitación**: `VIN` con `ac = 1` y seno de $1\text{ V}_\text{pk}$ a $50\text{ Hz}$ para inspección en osciloscopio.

## 3. Cómo abrirla en el laboratorio

En el laboratorio abrir **Ejemplos y prácticas → Electrónica Analógica · Filtros activos** y elegir la entrada principal (`p1-rc-inversor`) o sus variantes (`p1-rc-inversor:cargado`, `p1-rc-inversor:activo`, `p1-rc-inversor:activo-carga`). Pulsar **Simular** y abrir **Bode** u **Osciloscopio**.

## 4. Qué mide cada prueba (`lab/analogica.test.mjs`)

| Variante | Magnitud | Valor esperado | Tolerancia |
|---|---|---:|---:|
| Pasivo sin carga | Ganancia DC/banda de paso $|H|$ | 1.00 | ±0.01 |
| Pasivo sin carga | Corte $-3\text{ dB}$ ($f_c$) | 159.15 Hz | ±2 Hz |
| Pasivo con carga | Ganancia banda de paso $|H|$ | 0.20 | ±0.005 |
| Pasivo con carga | Corte $-3\text{ dB}$ ($f_c$) | 795.8 Hz | ±8 Hz |
| Activo sin carga | Ganancia banda de paso $|H|$ | 2.00 | ±0.02 |
| Activo sin carga | Corte $-3\text{ dB}$ ($f_c$) | 159.15 Hz | ±2 Hz |
| Activo con carga | Ganancia banda de paso $|H|$ | 2.00 | ±0.02 |
| Activo con carga | Corte $-3\text{ dB}$ ($f_c$) | 159.15 Hz | ±2 Hz |
