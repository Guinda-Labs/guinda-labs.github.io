# 1. Fuentes y criterio de transcripción

Únicas fuentes de datos: `Practica_2_Mallas.pdf` (8 páginas) y `Solo_simulaciones.pdf` (6 páginas), recibidos en la carpeta autorizada `fuente/`. Páginas numeradas desde 1 en cada PDF. Se revisaron las 14 páginas renderizadas: las anotaciones manuscritas no aparecen en los textos extraídos. No se transcriben identidades.

# 2. Resistencias

| Elemento | Nominal · Ω | Medido · Ω | Desviación anotada por el dueño · % | Fuente y página |
|---|---:|---:|---:|---|
| R1 | 1000 | 1050 | 5 | Practica_2_Mallas, 3 |
| R2 | 220 | 230 | 4.54 | Practica_2_Mallas, 3 |
| R3 | 1000 | 1080 | 8 | Practica_2_Mallas, 3 |
| R4 | 680 | 685 | 0.73 | Practica_2_Mallas, 3 |
| R5 | 680 | 687 | 1.029 | Practica_2_Mallas, 3 |

El código de colores observado y la tolerancia de cada pieza son `?`: la fila correspondiente está vacía. Las bandas nominales pueden inferirse, pero no sustituyen una observación experimental.

# 3. Fuentes de tensión

| Fuente | Nominal · V | Medido · V | Valor usado en el manuscrito · V | Fuente y página |
|---|---:|---:|---:|---|
| V1 | 5 | 4.99 | 5 | Practica_2_Mallas, 4 (MV1 / CV1) |
| V2 | 9 | 8.99 | 9 | Practica_2_Mallas, 4 (MV2 / CV2) |
| V3 | 9 | 8.99 | 9 | Practica_2_Mallas, 4 (MV3 / CV3) |

# 4. Corrientes de rama

| Punta | Calculado manuscrito · mA | Medido · mA | Simulado entregado · mA | Fuente y página |
|---|---:|---:|---:|---|
| P1 | 7.794 | 7.77 | 7.793710 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P2 | 0.936 | 0.82 | 0.936633 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P3 | -8.731 | -8.79 | -8.730342 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P4 | -9.667 | -9.52 | -9.666975 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P5 | 8.73 | 8.80 | 8.730342 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P6 | 8.73 | -8.62 | -8.730342 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |
| P7 | -0.937 | 0.976 (repetida; primera lectura 1.09) | 0.936633 | Practica_2_Mallas, 3; Solo_simulaciones, 3 |

Se conservan literalmente los signos manuscritos. P6 y P7 calculados no siguen la Tabla A, aunque sus mediciones sí concuerdan en signo con la simulación entregada.

# 5. Voltajes de resistencias

| Elemento y polaridad de Tabla A | Calculado manuscrito · V | Medido · V | Simulado entregado · V | Fuente y página |
|---|---:|---:|---:|---|
| VR1, nodo 5 → nodo 1 | -0.936 | 0.89 | 0.936633 | Practica_2_Mallas, 3 y 7; Solo_simulaciones, 4 |
| VR2, nodo 5 → nodo 3 | -2.126 | -2.15 | -2.126735 | Practica_2_Mallas, 3 y 8; Solo_simulaciones, 4 |
| VR3, nodo 2 → nodo 3 | -0.937 | 0.94 | 0.936633 | Practica_2_Mallas, 3 y 7; Solo_simulaciones, 4 |
| VR4, tierra → nodo 5 | -5.937 | -5.89 | -5.936633 | Practica_2_Mallas, 3 y 7; Solo_simulaciones, 4 |
| VR5, nodo 1 → nodo 4 | 5.936 | 5.90 | 5.936633 | Practica_2_Mallas, 3 y 8; Solo_simulaciones, 4 |

Las lecturas medidas están en la página 4 de Practica_2_Mallas. Los valores calculados están en la página 3 y se desarrollan en 7–8. VR1 y VR3 manuscritos tienen polaridad opuesta a la requerida.

# 6. Mallas del manuscrito

| Magnitud | Valor · mA | Trayectoria horaria | Fuente y página |
|---|---:|---|---|
| i1 | 7.794 | inferior izquierda: V1, R1, R4 | Practica_2_Mallas, 7 |
| i2 | -0.937 | inferior derecha: R4, R2, R3, V2 | Practica_2_Mallas, 7 |
| i3 | 8.73 | superior: R5, V3, R2, R1 | Practica_2_Mallas, 7 |

Sistema manuscrito, resistencias en Ω y corrientes en A:

| Ecuación | Término independiente · V | Fuente y página |
|---|---:|---|
| 1680 i1 − 680 i2 − 1000 i3 | 5 | Practica_2_Mallas, 7 |
| −680 i1 + 1900 i2 − 220 i3 | -9 | Practica_2_Mallas, 7 |
| −1000 i1 − 220 i2 + 1900 i3 | 9 | Practica_2_Mallas, 7 |

El reporte conserva esta numeración de mallas para el cotejo: izquierda, derecha, superior. La simulación entregada reproduce el escenario nominal, no los valores reales de la Tabla 1.

# 7. Evidencia ausente y decisiones pendientes

| Evidencia | Registro en las fuentes | Tratamiento |
|---|---|---|
| Código de colores observado y tolerancias | ?; fila vacía, Practica_2_Mallas, 3 | Conservar ?; no inferir tolerancia |
| Comprobaciones numéricas LCK/LVK | ?; tabla vacía, Practica_2_Mallas, 4 | Derivar de las lecturas, sin atribuirlas al dueño |
| Potencias calculadas por el dueño | ?; tabla vacía, Practica_2_Mallas, 4 | Calcular con convención pasiva; medidas mediante V·I |
| Respuestas y conclusiones del dueño | ?; sin responder, Practica_2_Mallas, 4–5 | Redactar con los datos recuperados |
| Capturas adicionales del simulador | ?; Solo_simulaciones solo contiene guía y tablas | Usar captura AULA-C y distinguirla de las tablas recibidas |
| Modelo, escala efectiva, exactitud del multímetro; tiempos y carga al medir fuentes | ? | No asignar incertidumbres ni causas dominantes sin evidencia |
| Secuencia real detallada de montaje | ? | Describir el método, sin inventar repeticiones ni ajustes realizados |

No falta ninguna de las 20 lecturas numéricas necesarias (5 resistencias, 3 fuentes, 7 corrientes, 5 voltajes). Las discrepancias de signos y el uso de nominales en el manuscrito deben mantenerse visibles en el reporte.
