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



