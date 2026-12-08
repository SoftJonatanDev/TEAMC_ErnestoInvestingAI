# Clic lateral corregido y espera de 150 ms

**Fecha:** 4 de diciembre de 2026.  
**Base:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_Corregido.zip`.

## Problema adicional identificado

La corrección anterior fijaba el cursor cuando la separación normalizada de las
puntas bajaba de un umbral fijo. Con los dedos inicialmente muy abiertos, el
índice podía desplazarse antes de llegar a ese umbral. En una secuencia sintética
de 21 puntos, el cursor se alejó 19,81 px del objetivo antes de quedar fijo.
No es una medición de los movimientos reales del usuario.

El motor ahora detecta la disminución de separación relativa a una historia
reciente de 180 ms, antes de aplicar el movimiento al cursor. Esta ventana
sirve para reconocer el inicio del acercamiento; NO añade otra espera al clic.
La misma secuencia mantiene el cursor en su posición inicial (0 px de desvío).
El historial corto evita conservar indefinidamente una postura antigua.

## Comportamiento

- El acercamiento congela la posición y captura el control señalado.
- El contacto confirmado inicia **150 ms**, valor inicial y mínimo; ajustable hasta 800 ms.
- Durante la espera no hay movimiento ni arrastre. Abrir antes cancela.
- El botón/enlace original se revalida y recibe un único clic. Los iconos y textos internos pertenecen al enlace.
- Mantener los dedos juntos no repite el clic ni desplaza el menú.
- Una superficie no clicable permite arrastrar después del umbral, tomando una nueva referencia sin salto.
- Si el objetivo cambia, desaparece o se deshabilita, se cancela: no se convierte en desplazamiento.
- El gesto de pulgar hacia palma se conserva y no puede arrastrar un contenedor desde uno de sus enlaces.

## Ajustes y actualización

La preferencia guardada antigua de 200 ms se convierte una sola vez a 150 ms.
Tiempos antiguos distintos, como 350 o 450 ms, se respetan. No se borra la
calibración, el estabilizador, el idioma ni la configuración de voz. Después de
migrar, todo nuevo ajuste se conserva, incluido volver a elegir 200 ms.

Se actualizan el motor, el panel, la restauración de preferencias, los textos de
los cinco idiomas y la versión de caché. No se añaden pantallas, permisos,
servicios externos ni cambios financieros. Se mantiene el contenido previo de
la bitácora y se añade una entrada de esta entrega.

## Ejecución y límites

Cierra el servidor anterior, extrae el ZIP completo en otra carpeta y ejecuta
`py iniciar.py --multimodal` (Windows) o `python3 iniciar.py --multimodal`
(macOS/Linux). Recarga con Ctrl + F5. Comprueba el ajuste en
**Cámara → Estabilidad y pinza → Espera del clic por pinza**.

Los 150 ms se comprueban en la primera detección válida que alcanza el umbral;
la frecuencia de la cámara/inferencia puede añadir latencia. No se ejecuta un
clic mediante un temporizador ciego cuando se pierde la mano.

Las pruebas utilizan manos sintéticas y la interfaz real. No validan una webcam
física ni garantizan el reconocimiento en toda iluminación o postura. Ver
`docs/VALIDACION_CLIC_150MS.md` para resultados reproducibles.
