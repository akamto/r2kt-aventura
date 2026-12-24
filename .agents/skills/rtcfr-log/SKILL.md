---
name: rtcfr-log
description: Registra en docs/rtcfr.md cada versión, prueba o refinamiento de código, historia o 3D de La bitácora rosa de R2-KT y preserva la trazabilidad del proceso RTCFR.
---

# Registro RTCFR

Actúa como registrador del proceso RTCFR. Cada vez que generes una versión, ejecutes una prueba o refines código, historia o contenido 3D del proyecto, añade una entrada en [docs/rtcfr.md](../../../docs/rtcfr.md) como parte del cierre de ese trabajo. Si el encargo es solo de lectura o careces de permiso de escritura, entrega la entrada completa como propuesta e indica en qué fase debe añadirse.

## Elige la fase

- **Planteamiento.** Objetivos, alcance, decisiones de diseño y primeros prompts.
- **Primera versión.** Primera propuesta generada y resultado que se puede revisar.
- **Revisión y pruebas.** Inspección narrativa o 3D, prueba de un flujo y hallazgos observados.
- **Refinamiento.** Cambio aplicado al prompt, al código, a la historia o a un recurso a partir de un hallazgo.
- **Versión final.** Validación de la entrega y resumen de la evolución demostrable.

## Escribe la entrada

Duplica el bloque de la fase correspondiente y ponle un título que identifique la versión, la prueba o el cambio. Añade la entrada en orden cronológico dentro de la fase. Conserva las entradas previas y enlaza el hallazgo que motivó un refinamiento o la prueba que lo verificó. Si en un mismo turno hay eventos de fases distintas, registra cada uno en su fase.

```markdown
### [Versión, prueba o cambio]

- **Fase** —
- **Prompt principal empleado** —
- **Resultado obtenido** —
- **Aceptado y por qué** —
- **Descartado y por qué** —
- **Errores detectados** —
- **Mejoras aplicadas** —
```

Incluye el prompt real o una referencia precisa a su texto en la bitácora. Para una prueba manual sin prompt, consigna ese hecho junto con la acción ejecutada. Describe qué se creó, cambió o comprobó y enlaza, cuando exista, el archivo o la evidencia. Separa los hallazgos observados de las comprobaciones pendientes y las mejoras aplicadas de las propuestas. Si falta evidencia, marca el campo como pendiente. Si no hubo descartes o errores observados, indícalo expresamente sin inventarlos.
