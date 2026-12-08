# Corrección del clic con el pulgar cerrado

**Fecha:** 4 de diciembre de 2026.
**Base:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_150ms.zip`.

## Problema identificado

1. El gesto de pulgar hacia la palma todavía hacía clic al reabrir, no durante el cierre. Además, la lógica anterior podía cancelar una pulsación prolongada o con movimiento.
2. El acercamiento anticipado de la pinza podía capturar el comienzo del cierre del pulgar hacia la palma. Después esperaba un contacto de puntas que no iba a ocurrir, perdiendo ese clic.

Se reprodujo el segundo fallo con la barra lateral real y una secuencia sintética de 21 puntos. No se dispuso de una grabación ni una webcam del usuario.

## Comportamiento corregido

- Señala con el índice extendido, otros tres dedos doblados y pulgar abierto.
- Cierra el pulgar hacia la palma. El objetivo y el cursor se conservan desde el acercamiento reconocido.
- Mantén el cierre durante **150 ms** inicialmente. Sobre un botón o enlace, el clic ocurre **mientras el pulgar sigue cerrado**.
- Mantenerlo cerrado no repite el clic ni convierte un enlace en desplazamiento. Reabrir solo libera y prepara otro gesto.
- Sobre fondo, gráfica sin punto seleccionable o deslizador, la misma espera habilita arrastre. El origen se reajusta para ignorar el movimiento usado para cerrar.
- Los puntos seleccionables del Optimizador conservan el clic; no se clasifica toda la gráfica como botón.
- La pinza entre las puntas sigue disponible, con su propio reconocimiento, sin disparar ambos gestos a la vez.

La espera ajustable de **150 a 800 ms** se aplica a ambos gestos. Se preservan tiempos personalizados, calibración y radio de tolerancia. Los 150 ms son el umbral: el evento se procesa en la siguiente detección válida, no mediante un temporizador que sobreviva a la pérdida de seguimiento.

## Seguridad y compatibilidad

Un objetivo deshabilitado, sustituido o desplazado durante la espera cancela la acción. Perder la mano, bajar el índice o pausar el control cancela una pulsación pendiente. La confirmación protegida de operaciones continúa exigiendo dos gestos separados; mantener el primero no la completa.

Se actualizan los textos del panel, la guía y las traducciones de los cinco idiomas. Las traducciones de árabe, japonés y quechua siguen pendientes de revisión humana. Se renueva la versión de caché, sin borrar preferencias ni datos.

No se añaden pantallas, permisos, servicios remotos ni datos financieros. Cámara, voz interpretativa, zoom con índice y medio y estabilización siguen separados y disponibles.

## Evidencia

Consulta `docs/VALIDACION_CLIC_PULGAR.md`, `docs/qa/clic-pulgar/` y `test-results/clic-pulgar/`. La validación con webcam física sigue pendiente.
