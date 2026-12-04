# Apuntado 2x y gestos simplificados

**Fecha:** 4 de diciembre de 2026.
**Base:** `TEAMC_ErnestoInvestingAI_Clic_Pulgar_Corregido.zip`.

## Cambios

- **Sensibilidad al apuntar: 2.0x inicial.** El mismo desplazamiento del índice produce el doble de desplazamiento objetivo respecto del mapa anterior, alrededor del centro calibrado. Se aplica antes del radio móvil, el suavizado y los límites de pantalla; no duplica los FPS de la cámara. El control es ajustable de 0.5x a 4.0x.
- **Sensibilidad de desplazamiento y zoom independiente.** Se conserva el valor anterior; subir el apuntado no acelera accidentalmente el scroll ni cambia el reconocimiento del zoom con índice y medio.
- **Eliminados como comandos:** palma abierta, puño cerrado y pinza temporizada. La pinza no captura un objetivo, no inicia temporizador, no bloquea el cursor y no hace clic ni arrastra. No hay una orden de palma para pausar ni una orden de puño para detener la voz.
- **Clic conservado:** índice extendido, otros tres dedos doblados, pulgar abierto y luego hacia la palma. El cursor y objetivo se conservan durante la espera inicial de 150 ms; se hace un clic durante el cierre, sin esperar reapertura. Abrir prepara el siguiente clic.
- El cierre hacia la palma se anticipa con la geometría propia del pulgar, no con una aproximación de pinza. Esto mantiene el anclaje de los enlaces laterales sin depender del gesto retirado.
- El arrastre con pulgar sobre fondo, gráficas y deslizadores sigue disponible; un botón no se convierte en scroll. El delta de arrastre se calcula antes de limitarlo a la pantalla para evitar una zona sin movimiento al iniciar cerca de un borde.

## Pausa y seguridad

Siguen disponibles Pausar/Reanudar gestos, Detener voz, Esc y la parada de la barra inferior. Un índice mantenido durante un segundo puede reanudar después de una pausa manual. Una postura inválida o la pérdida de la mano libera una interacción pendiente por seguridad; esto no es un comando de puño y no detiene la voz. Las confirmaciones protegidas siguen exigiendo dos cierres separados por una reapertura.

## Preferencias y contenidos

La migración de ajustes es única: el nuevo apuntado empieza en 2x y la espera antigua se conserva solo como espera del pulgar. Se elimina la preferencia de pinza. Un tiempo personalizado, calibración, radio, suavizado, velocidad de scroll/zoom y voz permanecen. Cargar otra vez la página no multiplica nuevamente el apuntado.

Se actualizan el panel existente, guía y textos en los cinco idiomas, sin nuevas pantallas. Árabe, japonés y quechua siguen siendo borradores pendientes de revisión humana. Los 14 archivos de datos y el asistente interpretativo se conservan. La caché tiene una versión nueva.

Consulta `docs/VALIDACION_APUNTADO_2X.md` y `docs/qa/apuntado-2x/`. Las manos de prueba son sintéticas; no se ha validado una webcam física ni audio audible.
