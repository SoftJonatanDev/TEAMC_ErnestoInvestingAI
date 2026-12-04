# Bitácora de prompts y declaración de uso de inteligencia artificial

**Proyecto:** Ernesto Investing AI · Equipo C · Interacción Humano–Computador  
**Fecha de esta actualización:** 3 de diciembre de 2026  
**Base de esta entrega:** `TEAMC\\\_ErnestoInvestingAI.zip`, proporcionado por el usuario como la versión actualizada por el equipo.  
**Alcance de esta entrega:** corrección de internacionalización y documentación del uso de IA.

## 1\. Propósito y alcance del registro

Esta bitácora explica cómo se solicitó asistencia de IA y qué partes del trabajo requieren validación humana. No es un registro exhaustivo de cada consulta que todos los integrantes pudieron realizar. Se basa en dos fuentes identificables:

1. El archivo heredado [`PROMPTS\\\_USADOS.md`](PROMPTS_USADOS.md), que registra prompts atribuidos a **Figma Make** y **Claude**. Se conserva sin modificaciones. Su existencia permite documentar lo que el equipo registró, pero no verifica por sí sola que cada instrucción se ejecutara ni que todas sus exigencias se cumplan.
2. Las solicitudes del usuario visibles en la conversación de desarrollo con **ChatGPT**. Los fragmentos entre comillas de la tabla siguiente son citas del usuario; las celdas indicadas como resumen son una síntesis, no una transcripción literal.

No se han inventado fechas de las consultas anteriores, identificadores de sesión, versiones de modelos, resultados de evaluación humana ni métricas de reconocimiento con una cámara real. La fecha del encabezado corresponde a esta actualización del documento.

## 2\. Registro heredado del equipo

|Referencia|Herramienta atribuida en el archivo original|Finalidad documentada|Evidencia y límite|
|-|-|-|-|
|H01|Figma Make|Integrar pantallas, navegación, diseño adaptable y componentes del sistema financiero educativo.|Sección 1 de `PROMPTS\\\_USADOS.md`. Describe lo solicitado; no constituye una certificación de implementación.|
|H02|Claude|Implementar Clasificación.|Sección 2.1 del mismo archivo; conservarla como registro histórico.|
|H03|Claude|Implementar Regresión.|Sección 2.2.|
|H04|Claude|Implementar Optimizador.|Sección 2.3.|
|H05|Claude|Implementar Portafolios.|Sección 2.4.|
|H06|Claude|Implementar Backtesting.|Sección 2.5.|

Los nombres de las herramientas de esta tabla proceden del registro entregado por el equipo. Esta actualización no reconstruye sus sesiones ni certifica su uso individual por cada integrante.

## 3\. Uso de IA en la actualización de idiomas

ChatGPT se utilizó como asistente para inspeccionar el código, proponer y aplicar cambios, redactar traducciones, preparar pruebas y documentar la entrega. Las acciones técnicas concretas de esta actualización son:

* Revisar los diccionarios existentes y recuperar traducciones previas cuando una clave había quedado idéntica al inglés. La recuperación fue selectiva: no se sustituyó el código actual por una versión anterior. El detalle está en `docs/qa/i18n/diccionarios-restaurados.json`.
* Incorporar un catálogo de textos de presentación y un mecanismo para actualizar contenido estático y contenido creado después de la carga: mensajes, formularios, cuadros de diálogo, etiquetas de gráficas y atributos de accesibilidad.
* Sincronizar la preferencia de idioma entre la aplicación y el contenedor de cámara y voz, y seleccionar voces compatibles con el idioma, cuando el dispositivo las ofrezca.
* Mantener los valores de opciones, símbolos de activos, identificadores y series numéricas separados de las etiquetas traducidas.
* Ejecutar comprobaciones de regresión y generar la documentación de cambios y validación.

El catálogo de traducción se entrega con el código. **La aplicación no envía texto a un servicio de traducción ni realiza llamadas a ChatGPT para cambiar el idioma.** La traducción de interfaz es local. La lectura puede usar voces del dispositivo; las voces remotas conservan su autorización explícita independiente.

## 4\. Declaración de uso de IA

Se declara que este proyecto contiene contribuciones desarrolladas con asistencia de IA generativa, según el registro histórico proporcionado y las intervenciones documentadas en esta conversación. La asistencia comprende diseño propuesto, redacción, programación, revisión técnica, traducciones, preparación de pruebas y documentación. Esto no implica que todo el proyecto haya sido generado por IA ni que cada sugerencia se haya incorporado.

La IA no actúa como autora responsable de una entrega académica, no sustituye la comprensión del equipo y no certifica corrección, accesibilidad, seguridad o calidad lingüística por sí sola. Corresponde a los integrantes revisar el código, comprender las decisiones, contrastar las pruebas y decidir qué versión presentan. **Este documento no afirma que esa revisión humana ya se haya completado.**

### Datos y resultados financieros

El sistema es una simulación educativa. Esta actualización no entrena modelos financieros, no añade cotizaciones reales ni convierte pronósticos simulados en resultados de inversión. Los catorce archivos JSON de `data/` se conservan íntegros respecto del ZIP recibido. La comprobación específica de esta entrega consta en `docs/qa/i18n/integridad-datos.json`.

El cambio de idioma puede modificar separadores numéricos, fechas y dirección de lectura, pero no debe modificar importes, moneda de denominación, cantidades, probabilidades, pesos, identificadores o series. Los nombres comerciales de activos, tickers, códigos técnicos y nombres nativos de idiomas no se traducen indiscriminadamente.

### Traducciones y accesibilidad

Los textos añadidos con IA requieren revisión editorial. **Árabe, japonés y quechua deben considerarse traducciones de borrador pendientes de revisión por hablantes competentes**, especialmente en vocabulario financiero. El aviso de revisión de esos idiomas se mantiene en la aplicación. Que una cadena cambie de idioma no demuestra que su formulación sea lingüísticamente óptima.

Se verifican atributos y comportamientos relacionados con accesibilidad, pero no se declara conformidad total con una norma a partir de estas pruebas. Tampoco se da por comprobada la pronunciación de voces instaladas en equipos de terceros.

### Privacidad, permisos y revisión de fuentes

La lógica de localización no necesita cámara, micrófono, claves API ni envío de datos financieros. Las funciones de cámara y voz existentes conservan sus activaciones y permisos. No se han incorporado credenciales ni datos personales nuevos en la bitácora. No se modifica la licencia del proyecto; sigue aplicándose lo indicado en `LICENSE` y en las dependencias correspondientes.

## 5\. Evidencia y límites de validación

Los resultados de **esta** actualización están en [`docs/VALIDACION\\\_IDIOMAS.md`](docs/VALIDACION_IDIOMAS.md) y sus reportes asociados. Los documentos de validación anteriores se conservan como evidencia histórica, pero sus números no se presentan como resultados nuevos sin volver a ejecutar las pruebas.

En el entorno de preparación se ejecutan las fuentes reales de HTML, CSS y JavaScript con transporte local de pruebas porque la navegación HTTP del navegador está restringida. Los componentes financieros y las gráficas no se sustituyen por resultados ficticios de prueba. Las comprobaciones de dispositivos utilizan dobles explícitos; no equivalen a una cámara real, a inferencia física de manos ni a escuchar audio real.

La disponibilidad de voces depende del equipo. Cuando no haya una voz compatible con el idioma elegido, debe conservarse el texto y mostrarse una indicación clara, no reproducir silenciosamente el texto con otra lengua.

## 6\. Revisión que corresponde completar al equipo

Antes de presentar el proyecto, el equipo debe recorrer las pantallas en los idiomas que va a demostrar, comprobar los controles con sus dispositivos reales, revisar que las interpretaciones sean coherentes con los datos sintéticos y contrastar esta declaración con la política académica aplicable. La revisión de los idiomas de borrador debe asignarse a personas competentes; no se marca como terminada por disponer de traducciones generadas.

**Responsable de revisión humana:** pendiente de completar por el equipo.  
**Fecha de revisión humana:** pendiente de completar.  
**Observaciones y correcciones adoptadas:** pendiente de completar.  
**Versión aprobada para presentación:** pendiente de completar.

## 7\. Cómo continuar la bitácora

En cada actualización posterior, registrar el prompt realmente utilizado o identificarlo como resumen, anotar la base de archivos, separar la propuesta de lo implementado, indicar qué se aceptó o descartó y enlazar evidencia reproducible. No agregar nombres de herramientas, fechas o pruebas que no estén documentados. Mantener el historial original y añadir entradas nuevas, sin reescribir retrospectivamente lo solicitado.




---

## 8. Actualización del 4 de diciembre de 2026: ambos gestos y estabilización

### Base documental y alcance
Esta sección se añade al archivo `BITACORA_PROMPTS_Y_DECLARACION_IA.md` enviado por el usuario. El contenido anterior se conserva íntegro, incluida su fecha y su declaración relativa a la entrega de idiomas. Por tanto, los resultados y afirmaciones de esa entrega no se presentan como pruebas nuevas.

La base de código de esta actualización es `TEAMC_ErnestoInvestingAI_Idiomas_y_Bitacora_IA.zip`. Se limita a añadir la pinza temporizada, conservar el gesto del pulgar hacia la palma, estabilizar el cursor y mantener actualizados los textos, la guía y las pruebas relacionadas.

### Prompts realmente utilizados
Los siguientes fragmentos son citas de mensajes del usuario en esta conversación; no son prompts inventados ni una reconstrucción de consultas de otros integrantes.

**G200-01 — Nueva pinza y sustitución de la bitácora.**
> Quiero que actualices con este nuevo .md la anterior bitácora.
> Ahora quiero agregar en la funcionalidad de hacer click con la cámara, que con el cierre del indice y el pulgar se mantenga el cursor en el mismo lugar, si pasan 0.3 segundos hacer un click, si no está en algo clickeable entonces liberar el cursor, pero aún manteniéndolo presionado así hacer lo que normalmente se hacía que es desplazar las pantallas. ¿Tienes preguntas o mejoras antes de empezar?

**G200-02 — Conservar ambos gestos y estabilizar el cursor.**
> Sí quiero conservar ambos gestos, también hacer el cursor más estable. Como que el cursor tenga un radio de desplazamiento y si se sale de ese radio, desplazarlo, así como en las aplicaciones de dibujo cuando se quiere hacer el trazo más estable sin que el trazo del dibujo se vea muy desordenado. ¿Tienes preguntas antes de empezar?

**G200-03 — Cambio del tiempo inicial y autorización de implementación.**
> Está bien, pero que empiecen de 200 ms en vez de 300 ms. Devuelve el zip

La última instrucción sustituye el umbral inicial de 300 ms por **200 ms**. Se conserva la solicitud anterior tal como fue formulada; no se reescribe retrospectivamente.

### Contribuciones realizadas con asistencia de ChatGPT
Se inspeccionó el ZIP base y se modificó la máquina de estados de gestos para distinguir la pinza del movimiento del pulgar hacia la palma. Se incorporaron captura del objetivo, bloqueo de posición, progreso de espera, cancelación, un clic por cierre y arrastre sobre superficies no clicables. Se añadieron radio móvil de tolerancia, suavizado dependiente del tiempo y ajustes persistentes en el panel existente.

Se actualizaron las cadenas relacionadas en los cinco idiomas del proyecto, la guía y la caché. No se añadió reconocimiento de voz, seguimiento ocular, nuevas pantallas, nuevos datos financieros ni un servicio remoto de interpretación. La asistencia incluyó programación, traducción y redacción de documentación y pruebas.

### Decisiones y aceptación
- Ambos gestos de clic quedan disponibles; una interacción activa no puede ejecutarlos simultáneamente.
- El umbral inicial y mínimo de la pinza es 200 ms; puede ajustarse hasta 800 ms.
- El cursor permanece inmóvil durante la espera. Un control cambiado o deshabilitado no recibe el clic pendiente.
- La superficie de una gráfica se trata como arrastrable; los controles propios de la gráfica conservan su interacción. Se conserva el gesto anterior para seleccionar puntos.
- Se preservan las confirmaciones protegidas y los límites de gráficas.
- La bitácora suministrada no se reemplaza por un resumen de una versión anterior.

### Evidencia, privacidad y límites
Los resultados nuevos están en `docs/VALIDACION_GESTOS_200MS.md` y `test-results/gestos-200ms/`. La integridad de los catorce archivos JSON se comprueba contra el ZIP base mediante SHA-256.

Las comprobaciones gestuales utilizan coordenadas y secuencias temporales sintéticas. Las pruebas del navegador ejecutan el código de la aplicación con un transporte local de pruebas, ya que la navegación HTTP del navegador del entorno está bloqueada. Los gráficos y datos financieros no se sustituyen por resultados ficticios de prueba.

**No se probó una cámara física, la precisión del modelo sobre vídeo real ni la voz audible de un equipo del usuario.** La prueba de recursos HTTP y los dobles de dispositivos no equivalen a ello. El umbral de 200 ms se procesa al llegar una detección válida: no se promete latencia exacta en todos los equipos.

Las traducciones nuevas de árabe, japonés y quechua conservan la condición de borrador sujeto a revisión humana. No se declara completada esa revisión. El reconocimiento sigue siendo local y voluntario; no se añaden permisos ni captura de micrófono.

**Revisión humana de esta actualización:** pendiente del equipo.  
**Prueba de cámara real y ajustes de estabilidad:** pendiente en el equipo de demostración.  
**Versión aprobada para presentación:** pendiente de completar.

---

## 9. Corrección del clic en la barra lateral y del bloqueo temporal (4 de diciembre de 2026)

**Base:** `TEAMC_ErnestoInvestingAI_Clic_200ms_y_Cursor_Estable.zip`.

**G200-04 — Solicitud de corrección (cita del usuario):**

> Hay un problema, cuando trato de hacer click a los botones para cambiar de pantalla (Los que están al lado izquierdo de la página) su primera acción es desplazar la barra de estos botones, pero no los presiona. ¿Me llego a entender? Esto da a que cuando quiera cambiar de pantalla me invita a desplazarme pero no me deja hacer click. Y cuando cierro los dedos, el cursor no se queda estático por 200ms como habíamos acordado. Identifícalo antes de devolverme el zip.

**Diagnóstico:** se reprodujo con la interfaz y secuencias de mano sintéticas que, durante el acercamiento de la pinza, la actualización prematura del cursor podía desplazarlo a un hueco entre enlaces. Ese hueco se clasificaba como arrastre. Se identificó además que el gesto de pulgar no protegía los controles contra el inicio de arrastre. No se reconstruyen ni se certifican los fotogramas físicos del usuario.

**Contribución de ChatGPT:** corrección del orden de detección, anclaje del cursor y del objetivo desde el acercamiento, espera completa de 200 ms desde el contacto, arbitraje entre ambos gestos y defensa en el adaptador contra arrastres sobre controles. Se añadió una prueba de regresión específica con enlaces reales de navegación, se actualizaron las pruebas del motor y se renovó la versión de caché. Se conservaron las preferencias del estabilizador, ambos gestos, el arrastre de superficies y deslizadores y los límites de las gráficas. Se conservaron los 14 archivos de datos byte por byte y las traducciones existentes.

**Decisiones técnicas:** umbral de acercamiento anterior al contacto, con histéresis y cancelación segura; el tiempo configurado se cuenta desde la detección de contacto, no desde el acercamiento. El objetivo original conserva prioridad sobre su contenedor desplazable; un cambio de objetivo cancela la acción. Los parámetros de geometría se eligieron por pruebas sintéticas y requieren confirmación con cámara real.

**Evidencia:** `docs/VALIDACION_CLIC_NAVEGACION.md`, `docs/qa/clic-navegacion/` y `tests/gesture_sidebar_regression.py`. Se registran los resultados nuevos por separado y se mantiene el historial previo. No se declara una validación física de la webcam ni revisión humana completada.


---

## 10. Clic lateral reforzado y espera de 150 ms (4 de diciembre de 2026)

**Base de código y documento:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_Corregido.zip`.
Se conserva íntegro el contenido anterior de esta bitácora; sus resultados y
umbrales corresponden a las entregas allí identificadas.

**G150-01 — Solicitud literal del usuario:**

> Corrige lo que me acabas de decir. Y que sean 150ms de espera. Devuelve el zip

**Alcance aceptado:** reforzar la congelación y el clic de navegación lateral;
cambiar el umbral inicial y mínimo de 200 a 150 ms; conservar ambos gestos,
estabilidad, cámara/voz separadas, idiomas y datos.

**Diagnóstico adicional:** se inspeccionó el ZIP base y se verificaron sus pruebas.
Estas no cubrían suficientemente una pinza que empezara con los dedos muy
abiertos y cerrara progresivamente el índice. Una secuencia de 21 puntos
sintéticos reprodujo 19,81 px de desplazamiento antes del bloqueo. Se distingue
esta evidencia de una grabación real del usuario: no se dispuso de dicha grabación.

**Contribuciones con asistencia de ChatGPT:** reconocimiento anticipado mediante
separación relativa reciente, posición interna y visual congeladas durante la
espera, conservación del objetivo y su prioridad frente al scroll, umbral de
150 ms, migración de preferencias, traducciones de los valores, caché,
documentación y pruebas. No se incorporan nuevas fuentes de datos ni servicios
remotos. La misma secuencia sintética queda con 0 px de desplazamiento.

**Decisiones:** la cuenta comienza en el contacto detectado; el acercamiento
no la reduce. Un clic no se repite al mantener los dedos cerrados. Un control
alterado se cancela en vez de convertir el gesto en arrastre. El valor antiguo
de 200 ms se migra una sola vez; ajustes antiguos distintos se conservan, y
los nuevos ajustes se respetan tras la migración. No se reescriben los prompts
históricos que solicitaban 300 o 200 ms.

**Evidencia:** `docs/VALIDACION_CLIC_150MS.md`, `docs/qa/clic-150ms/` y las pruebas
versionadas de motor, navegador y navegación lateral. Los resultados nuevos se
separan de los informes históricos. La integridad de los 14 archivos de datos
se compara mediante SHA-256 con el ZIP base.

**Límites:** fotogramas y tiempo de gestos sintéticos, sin webcam física ni
escucha de voz real. La navegación HTTP de Chromium está bloqueada en este
entorno; se utiliza el transporte local de pruebas existente y se comprueban
los recursos HTTP por separado. No se certifican precisión de la cámara,
latencia física exacta, pronunciación o revisión lingüística humana.

**Revisión humana y prueba de webcam en el equipo de presentación:** pendientes.


---

## 11. Corrección del clic al cerrar el pulgar (4 de diciembre de 2026)

**Base:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_150ms.zip`. Se conserva el contenido anterior de esta bitácora, incluida la versión del documento proporcionada por el usuario.

**GP-01 — Solicitud literal del usuario:**

> No hace click al momento de cerrar con el pulgar, sobretodo el la barra izquierda de pantallas. Corrígelo. Devuelve el zip

**Diagnóstico sustentado por código y reproducción:** el gesto de pulgar conservaba una activación al reabrir. Asimismo, el reconocimiento anticipado de la pinza podía apropiarse del cierre hacia la palma y esperar un contacto de puntas inexistente. Una prueba con 21 puntos sintéticos y el menú lateral real falla con el motor anterior y navega con el corregido. No se afirma haber observado la cámara del usuario.

**Intervención asistida por ChatGPT:** modificar el arbitraje entre gestos y el ciclo de pulsación para hacer clic al mantener el pulgar cerrado durante la espera configurada, sin exigir reapertura. Conservar el ancla y el elemento capturado desde el acercamiento. Impedir repeticiones y desplazamiento sobre controles. Mantener arrastre sobre superficies y selección de puntos del Optimizador. Conservar el instante de inicio de apertura para que el siguiente gesto se prepare sin una segunda espera oculta. Actualizar ayudas, traducciones, caché, documentación y pruebas.

**Decisiones:** 150 ms siguen siendo el valor inicial y mínimo; los valores personalizados se respetan. La espera se comparte entre pinza y pulgar. Solo una modalidad puede poseer una interacción. Reabrir libera, nunca agrega clic. Una confirmación protegida exige dos gestos separados. No se modifica la interpretación de datos de la voz ni se añaden pantallas.

**Evidencia de esta entrega:** `docs/VALIDACION_CLIC_PULGAR.md`, `docs/qa/clic-pulgar/`, `tests/thumb_close_click.cjs`, `tests/thumb_sidebar_browser.py` y `tests/thumb_controls_browser.py`. La comparación SHA-256 verifica los 14 archivos JSON financieros. Los informes nuevos se separan de los históricos.

**Límites:** señales de mano y tiempos sintéticos; sin webcam física, inferencia sobre vídeo real ni audio audible. El navegador del entorno bloquea HTTP: las comprobaciones visuales usan el transporte local documentado y los recursos HTTP se verifican por separado. El umbral se procesa con una detección válida y no certifica latencia física exacta. Traducciones de árabe, japonés y quechua pendientes de revisión lingüística. La revisión humana del código y la prueba en el equipo de presentación siguen pendientes.


---

## 12. Apuntado al doble y retirada de gestos (4 de diciembre de 2026)

**Base:** `TEAMC_ErnestoInvestingAI_Clic_Pulgar_Corregido.zip`. Se conserva íntegramente todo el contenido anterior de esta bitácora; esta entrada sustituye únicamente el comportamiento vigente, no el registro de solicitudes pasadas.

**GA-01 — Solicitud literal del usuario:**

> Haz que la sensibilidad al apuntar sea el doble. Elimina la funcionalidad de palma abierta y cerrada, y también de la pinza temporizada. Devuelve el zip

**Hallazgo del código:** el ajuste de sensibilidad anterior intervenía en scroll, desplazamiento y zoom, pero no en el mapeo del puntero. Duplicar solo ese valor no duplicaría el apuntado.

**Intervención asistida por ChatGPT:** incorporar ganancia de apuntado independiente, inicialmente 2.0x, aplicada alrededor del centro calibrado y antes del suavizado y los límites. Retirar la máquina de estados y el temporizador de pinza y los comandos de palma abierta y puño cerrado. Mantener la anticipación del cierre hacia la palma mediante geometría del pulgar, la espera de 150 ms y la captura del control del menú. Actualizar preferencias, traducciones, instrucciones, pruebas y caché.

**Decisiones y conservación:** el único clic gestual es el cierre del pulgar hacia la palma con índice levantado. La pinza entre puntas ya no hace clic ni arrastra. Se mantienen arrastre del pulgar, zoom/desplazamiento con índice y medio, estabilizador, controles manuales de pausa y detención, voz interpretativa y los 14 archivos de datos. Una postura inválida libera una interacción pendiente por seguridad, sin ser una orden de puño ni detener la voz. No se añaden pantallas, permisos ni servicios remotos.

La migración configura apuntado a 2x una sola vez, conserva calibración y ajustes personales, y transforma la antigua espera compartida en espera solo del pulgar. Las cargas siguientes conservan el valor elegido y no vuelven a duplicarlo.

**Evidencia:** `docs/VALIDACION_APUNTADO_2X.md`, `docs/qa/apuntado-2x/`, `tests/pointing_thumb_only.cjs`, `tests/pointing_settings_browser.py` y las pruebas actualizadas de pulgar, menú y controles. Los informes anteriores se conservan como evidencia histórica, no como pruebas nuevas.

**Límites:** se usan coordenadas y tiempos sintéticos; no se valida webcam física, inferencia sobre vídeo real ni voz audible. La ganancia 2x no duplica los FPS ni certifica latencia física. Traducciones de árabe, japonés y quechua pendientes de revisión humana. La revisión del equipo y las pruebas con su cámara siguen pendientes.
