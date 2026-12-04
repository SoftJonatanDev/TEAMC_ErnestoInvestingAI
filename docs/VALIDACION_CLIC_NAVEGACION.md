# Corrección del clic gestual en la navegación lateral

Fecha: 4 de diciembre de 2026. Base: `TEAMC_ErnestoInvestingAI_Clic_200ms_y_Cursor_Estable.zip`.

## Diagnóstico reproducido

El código previo reconocía la pinza al alcanzar la distancia de contacto, pero hasta entonces seguía moviendo el cursor con el índice. El acercamiento de los dedos podía llevar el cursor desde un enlace hasta el espacio entre dos enlaces antes de congelarlo. El adaptador clasificaba ese espacio como superficie arrastrable y desplazaba la barra lateral al cumplirse el tiempo de espera. También podía apuntar al enlace vecino. El gesto anterior del pulgar permitía iniciar un arrastre por movimiento incluso sobre un control clicable.

En Chromium con la interfaz real a 1280 × 650, se reprodujo una secuencia sintética iniciada sobre Watchlist: el cursor pasó de y=175.58 px a y=197.28 px (el espacio entre enlaces), se clasificó como `drag` y la barra se desplazó 71 px. No se atribuye esta trayectoria exacta a los movimientos físicos del usuario. La traza previa está en `qa/clic-navegacion/reproduccion-antes.json`; la traza posterior inicial muestra la misma secuencia reteniendo el objetivo de Watchlist en y=175.58 px. La prueba de regresión definitiva verifica también el cambio de página.

## Cambios

- El motor reconoce el acercamiento de la pinza antes de actualizar la posición del cursor. Fija el último punto estabilizado y captura el elemento DOM que se encontraba allí. La espera configurada (200 ms por defecto y como mínimo) empieza al detectar el contacto; el acercamiento no se descuenta de esos 200 ms.
- Al cumplirse la espera, el objetivo se revalida. Un enlace o botón, incluido su icono o texto, conserva prioridad de clic. Un control cambiado, deshabilitado o desaparecido no recibe el clic y no se convierte en arrastre. Se mantiene un clic por ciclo de cierre/apertura.
- Si la pinza se cierra sobre una superficie realmente no clicable, se libera el cursor al finalizar la espera y se establece una nueva referencia de arrastre sin salto. Los deslizadores conservan su comportamiento de arrastre. La barra puede desplazarse deliberadamente desde su fondo o con los dos dedos, no al pulsar un enlace.
- El gesto de pulgar hacia palma mantiene su ciclo abierto/cerrado/abierto. Sobre un control no inicia arrastre; una pinza de contacto puede adquirir una interacción de pulgar aún no comprometida, sin doble clic. Un arrastre de superficie ya iniciado no se convierte en clic.
- La fase de acercamiento cancela cuando se reabre la mano, cambia a una postura no válida, se pierde el seguimiento o vence su espera de preparación. Se conserva la zona muerta móvil y el suavizado existentes. Los umbrales normalizados de acercamiento y su histéresis son parámetros técnicos elegidos para reducir el desplazamiento previo al contacto, no mediciones sobre la cámara del usuario.
- Se cambia la versión de la caché de la PWA para evitar conservar el motor anterior.

## Validación de esta entrega

| Prueba ejecutada | Resultado |
|---|---:|
| `python tests/gesture_sidebar_regression.py` | 10/10 |
| `node tests/gesture_pinch_stability.cjs` | 53/53 |
| `python tests/gesture_pinch_browser.py` | 48/48 |
| `node tests/multimodal_gestures.cjs` | 44/44 |
| `python tests/multimodal_interaction.py` | 12/12 |
| `python tests/multimodal_panels.py` | 40/40 |
| `node tests/multimodal_devices.cjs` | 30/30 |
| `node tests/chart_clamp.cjs` | 1000 casos de límites |
| `python tests/chart_data_integrity.py` | 28/28 |
| `python tests/multimodal_http.py` | 10/10 recursos |
| Comparación SHA-256 con el ZIP base | 14/14 archivos de datos idénticos |

Las pruebas nuevas de navegación verifican las posiciones internas y visuales del cursor durante el acercamiento y a los 199 ms, la navegación a Watchlist a los 200 ms, enlaces de Trading, Clasificación, Dashboard y Regresión, los iconos y textos de los enlaces, la protección contra arrastre sobre controles y el desplazamiento deliberado desde el fondo de la barra. Incluyen escritorio y móvil. Los reportes se conservan en `qa/clic-navegacion/`. Los informes anteriores conservan carácter histórico.

Las pruebas se ejecutaron con fotogramas sintéticos, fuentes reales y un transporte local de pruebas para la navegación del navegador. La prueba HTTP verifica los recursos por separado. No se utilizó una webcam física ni se midió la latencia del modelo ni el audio de un dispositivo real. Los 200 ms se evalúan al llegar la primera detección válida al cumplirse el umbral; el ritmo de inferencia puede introducir latencia adicional. Se debe comprobar el gesto real en el equipo de demostración. No se alteraron los datos, la lógica financiera, los diccionarios de idioma, las modalidades de voz ni la disposición de los paneles.
