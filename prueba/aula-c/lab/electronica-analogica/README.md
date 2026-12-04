# Electrónica Analógica · Filtros activos con TL082

Colección de esquemas para las prácticas 1–4 de Electrónica Analógica en el laboratorio de AULA-C, empleando el paquete `upiita-v0` (macromodelo `UPIITA_TL082` en encapsulado DIP-8, alimentación $\pm 12\text{ V}$).

## Prácticas

| Práctica | Carpeta | Esquema principal y variantes |
|---|---|---|
| P1 | [p1-rc-inversor](p1-rc-inversor/README.md) | RC pasivo sin carga (`esquema.aulac.json`); variantes `:cargado`, `:activo`, `:activo-carga` |
| P2 | [p2-sallen-key-pb](p2-sallen-key-pb/README.md) | Sallen-Key pasa bajas Butterworth $f_c = 2.3\text{ kHz}$ (`esquema.aulac.json`) |
| P3 | [p3-pasa-altas](p3-pasa-altas/README.md) | Sallen-Key pasa altas Butterworth $f_c = 2.9\text{ kHz}$ (`esquema.aulac.json`); variantes `:a` (1.er orden) y `:k2` ($K = 2$) |
| P4 | [p4-pasa-banda](p4-pasa-banda/README.md) | MFB pasa banda $f_0 = 1\text{ kHz}$ (`esquema.aulac.json`); variantes `:krc` (Sallen-Key pasa banda) y `:cascada` (PA 300 Hz + PB 3.4 kHz) |

## Uso y verificación

En el laboratorio abrir **Ejemplos y prácticas → Electrónica Analógica · Filtros activos**, elegir una práctica o variante y pulsar **Simular**. Para verificación automatizada con ngspice 47 desde la raíz del repositorio:

```sh
node --test lab/analogica.test.mjs
```
