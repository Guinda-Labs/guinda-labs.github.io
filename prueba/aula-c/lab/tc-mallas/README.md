# TC · Método de mallas

En la raíz ejecuta `D:\Tools\nodejs\node.exe aulac.mjs`. Abre la URL local, entra al Laboratorio y selecciona **Teoría de los Circuitos → TC · Método de mallas**; pulsa **Simular**. Las lecturas P1–P7 conservan el signo de las flechas de la guía. Para el análisis, abre el panel **Mallas**.

## 1. Reporte R36-TC-P2B

`practica-2.aulac` es el reporte completado con marcadores de portada. `practica-2.pdf` es la vista previa de 14 páginas, sin logos ni identidades. No se cambió de rama ni se hicieron commits.

La transcripción completa está en `datos-medidos.md`, con unidades y páginas de los dos PDF autorizados. Se recuperaron 20 lecturas: cinco resistencias, tres fuentes, siete corrientes y cinco voltajes. Se conservaron los resultados manuscritos para el cotejo, incluidos sus signos. `Solo_simulaciones.pdf` contiene resultados nominales en tablas; no contiene capturas adicionales del simulador.

El cálculo usa los ocho valores reales de la Tabla 1, con el mismo orden de mallas del manuscrito: izquierda, derecha y superior. Las potencias con lecturas se obtienen mediante V·I. Los resultados calculados, simulados y errores del reporte son valores vivos. `membrana.svg` se incluye también como URI SVG en el documento para que el dibujo se conserve sin ampliar las rutas públicas del servidor.

## 2. Validación y evidencia

| Comprobación | Resultado | Registro |
|---|---|---|
| Validador, ejecutado desde la skill con `--esperado` del manuscrito | 0 errores, 12 avisos, 29 comprobaciones correctas; 19 valores esperados | `validacion.txt` |
| Cálculo independiente por nodos frente a celda y MNA | 36 cotejos con tolerancia absoluta de 1e-7; además se comprueban residuos, lecturas y eliminación | `verificar.mjs`, `verificacion.json` |
| Exportación mediante visor local, puerto 8163 | 0 errores de página JavaScript | `exportar.mjs`, `exportacion.log` |
| Texto y revisión visual del PDF | 14 páginas; sin valores vivos pendientes, bloques ausentes ni páginas vacías | `revisar_pdf.py`, `revision-pdf.json` |

Explicación de los doce avisos:

| Aviso | Motivo |
|---|---|
| P1 | Calculado con fuentes y resistencias reales; difiere del nominal y coincide con `@medido` |
| P2 | Misma diferencia de escenario, comprobada contra `@medido` |
| P3 | Misma diferencia de escenario, comprobada contra `@medido` |
| P4 | Misma diferencia de escenario, comprobada contra `@medido` |
| P5 | Misma diferencia de escenario, comprobada contra `@medido` |
| P6 | Misma diferencia de escenario, comprobada contra `@medido` |
| P7 | Misma diferencia de escenario, comprobada contra `@medido` |
| VR1 | Misma diferencia de escenario, comprobada contra `@medido` |
| VR2 | Misma diferencia de escenario, comprobada contra `@medido` |
| VR3 | Misma diferencia de escenario, comprobada contra `@medido` |
| VR4 | Misma diferencia de escenario, comprobada contra `@medido` |
| Cinco celdas `?` en Tabla 1 | Colores y tolerancias observadas ausentes en la fuente; no faltan lecturas eléctricas |

VR5 difiere menos que la tolerancia relativa del validador respecto al nominal, por eso no genera aviso; la comprobación independiente exige que todas las sondas calculadas coincidan con el escenario medido a 1e-7.

## 3. Reproducción

Desde la raíz del proyecto:

```
python practicas\tc-mallas\cerrar_validacion.py
```

Este comando guarda los registros del validador, el cotejo nodal, la exportación y la revisión del PDF. La exportación usa el mismo Playwright headless del patrón autorizado, con `D:/Tools/playwright-browsers`, sin perfiles ni argumentos de depuración. Solo se cierran el navegador y el servidor iniciados por el exportador. No se incorporan logos.

El paginador de pantalla del visor mezcla el anexo automático con el cuerpo y conserva alturas que producen espacios y páginas vacías al imprimir. El exportador recompone el documento con el renderer existente, conserva el anexo de código y deja que la impresión fluya en carta. La adaptación se limita a `exportar.mjs`; no modifica el visor compartido. El SVG del circuito solo añade los números de nodo de la guía; sus lecturas las actualiza el renderer.

`inspeccionar.py` vuelve a renderizar los PDF autorizados en esta carpeta; recorta los campos de identidad de la primera página. Las imágenes transitorias de las fuentes se eliminaron después de revisarlas. `revisar_pdf.py` genera imágenes de vista previa y una hoja de contacto para QA; no son fuentes de datos.

## 4. Diferencias y decisiones pendientes

El manuscrito usa valores nominales. Además, P6, P7, VR1 y VR3 tienen signos opuestos a las referencias de la guía. El Anexo 1 compara cada valor recibido con el nominal correcto y el cálculo con datos medidos, sin ocultar ninguna diferencia.

P7 se midió de nuevo (primera lectura 1.09 mA descartada): 0.976 mA frente a 0.854034 mA calculada. Los residuos medidos de LCK en nodos 1, 3 y 5 son −0.210, +0.076 y −0.090 mA. Las tres LVK dejan +0.010, +0.010 y −0.050 V. El balance calculado es cero; el balance con lecturas es −0.1497 mW. No se afirma cierre exacto ni una causa dominante sin datos del instrumento.

Pendiente del dueño: códigos de colores/tolerancias observadas y modelo/escala del multímetro; confirmar o repetir P7. No se requieren esos datos para reproducir el cálculo con las 20 lecturas recuperadas. Las respuestas y conclusiones originales estaban vacías y se redactaron a partir de los datos disponibles.

## 5. Seguridad

V1 y V2 son fuentes de CD referidas a GND. V3 es flotante entre los nodos 4 y 3: usa una batería o una salida aislada. Una fuente de laboratorio cuyo negativo esté unido a tierra puede cortocircuitar parte del circuito. Desenergiza antes de modificar conexiones y comprueba polaridades. Cada resistencia es de ½ W; con valores nominales, la disipación aproximada es:

| Resistencia | Potencia [W] | Límite [W] |
|---|---:|---:|
| R1 | 0.00088 | 0.5 |
| R2 | 0.02056 | 0.5 |
| R3 | 0.00088 | 0.5 |
| R4 | 0.05185 | 0.5 |
| R5 | 0.05185 | 0.5 |

## 6. Procedencia

Topología y sentidos de las sondas: guía de Práctica 2 de Teoría de los Circuitos, encargo R32-TC2A. El esquema original AULA-C se publica bajo CC0-1.0; no contiene datos personales. Los motores y demás componentes conservan sus licencias del repositorio.
