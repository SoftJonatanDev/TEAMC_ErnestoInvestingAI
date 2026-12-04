# Cámara: pinza de 200 ms y cursor estabilizado
**Actualización:** 4 de diciembre de 2026  
**Base:** `TEAMC_ErnestoInvestingAI_Idiomas_y_Bitacora_IA.zip`.

## Cómo usarlo
Extrae todo el ZIP en una carpeta nueva y cierra el servidor anterior. Desde la carpeta `TEAMC_ErnestoInvestingAI`, ejecuta `py iniciar.py --multimodal` (Windows) o `python3 iniciar.py --multimodal` (macOS/Linux). Recarga con **Ctrl + F5**. Se conserva la preparación opcional de recursos mediante `preparar_camara.py`.

Abre **Cámara → Activar cámara**, acepta el permiso y calibra el área con el índice. Cámara y voz siguen separadas y apagadas inicialmente.

## Dos gestos de clic, sin cambiar de modo

### Pinza de índice y pulgar
1. Apunta con el índice, con los otros tres dedos doblados. Empieza con índice y pulgar separados.
2. Junta sus puntas. El cursor conserva inmediatamente su posición estabilizada anterior; el anillo muestra el avance.
3. Mantén el contacto durante **200 ms**, el umbral inicial:
   - Sobre un botón, enlace, casilla o selector disponible, se ejecuta **un solo clic**. El cursor sigue anclado hasta separar los dedos.
   - Sobre fondo, texto o la superficie de una gráfica, el cursor se libera para **arrastrar/desplazar mientras sigues haciendo la pinza**.
   - Los deslizadores se arrastran: no saltan de valor al cerrar la pinza.
4. Separa los dedos para terminar. Abrir antes de completar el umbral cancela sin clic ni desplazamiento.

El movimiento empleado para juntar los dedos no desplaza la pantalla: al empezar el arrastre se toma una nueva referencia de posición. Las gráficas usan los mismos límites horizontales y el ajuste vertical de antes.

El umbral se comprueba al recibir una detección válida. No es una garantía de respuesta de exactamente 200 ms en cualquier cámara: la frecuencia de detección y la carga del dispositivo influyen. No se completa un clic durante una interrupción del seguimiento.

### Pulgar hacia la palma
Se mantiene el gesto anterior: **índice arriba y pulgar abierto → doblado hacia la palma → abierto**. Hace clic al reabrir. Mantener el pulgar doblado y mover permite el arrastre anterior. Para seleccionar un punto del Optimizador, utiliza este gesto: la nueva pinza sobre la superficie de una gráfica se reserva para arrastrarla.

Los dos mecanismos están disponibles simultáneamente, pero solo uno puede ser propietario de una interacción. No producen dos clics por un mismo movimiento. El zoom continúa con **índice y medio**, no con índice y pulgar.

## Estabilidad dentro del panel de Cámara
| Ajuste | Inicio | Rango / uso |
|---|---:|---|
| Radio de tolerancia | 14 px | 0–40 píxeles CSS; cero desactiva el radio. |
| Respuesta del cursor | 0,30 | Menor respuesta suaviza más; mayor respuesta sigue más rápidamente. |
| Suavizado adaptativo | Activado | Reduce lentitud en desplazamientos amplios. |
| Espera del clic por pinza | **200 ms** | 200–800 ms, pasos de 50 ms. |
| Mostrar radio de tolerancia | Desactivado | Superpone un círculo, sin interceptar el ratón. |

El radio es móvil: su centro acompaña al cursor estabilizado. El dedo puede temblar dentro del círculo sin desplazar el cursor. Al salir, el cursor avanza progresivamente hacia el límite del radio, sin saltar a la punta del dedo. El suavizado tiene en cuenta el tiempo entre fotogramas.

**Restablecer estabilidad** recupera estos valores, sin borrar calibración, cuenta virtual, idioma ni preferencias de voz. Los ajustes se guardan localmente.

## Prevención de errores
No hay clic al aparecer con la mano ya cerrada, al soltar antes del umbral, al perder la mano o cuando cambia/desaparece el control capturado. Los controles deshabilitados o protegidos por permisos no se activan. El cursor no se redirige automáticamente a otro botón que aparezca durante la espera.

Las confirmaciones protegidas siguen exigiendo dos gestos completos y separados sobre el mismo botón. Mantener una pinza no cuenta como segunda confirmación. Ratón, teclado, pausa y parada general siguen disponibles.

## Archivos y límites
Se actualizan el motor gestual, su puente de entrada, el panel de cámara, sus estilos, el catálogo de idiomas y la versión de caché. Se conservan datos, modelos financieros simulados, lector y controladores de gráficas.

La bitácora parte del `.md` enviado por el usuario, conservado íntegramente como bloque histórico, al que se añade la actualización del 4 de diciembre.

Consulta `docs/VALIDACION_GESTOS_200MS.md` y `test-results/gestos-200ms/`. Las pruebas usan geometría y secuencias de detección simuladas. No acreditan precisión con una cámara física ni calidad del reconocimiento del modelo descargable.
