# Corrección integral del cambio de idioma

**Entrega:** 3 de diciembre de 2026.  
**Base:** `TEAMC_ErnestoInvestingAI.zip`, actualizado por el equipo.  
**Idiomas configurados:** español de Perú (`es-PE`), inglés de Estados Unidos (`en-US`), árabe de Egipto (`ar-EG`), japonés (`ja-JP`) y quechua (`qu-PE`).

## 1. Problemas corregidos

Había claves de diccionario copiadas en inglés dentro de otros idiomas. Además, varios componentes de la interfaz renovada generaban textos españoles directamente, sin conectarse al selector de Configuración. Cambiar la preferencia actualizaba solo parte de la página. Algunos formateadores capturaban el idioma anterior durante la carga y el contenedor de cámara y voz no compartía toda la configuración de la aplicación.

Se corrigieron los diccionarios y se añadió un catálogo de presentación con **922 entradas**, además de las claves ya existentes. La traducción se aplica tanto a textos iniciales como a elementos generados al utilizar la aplicación.

## 2. Qué responde al idioma

La navegación, encabezados, botones, filtros, campos, ayudas, etiquetas de accesibilidad y textos de estado comparten la preferencia seleccionada. También se actualizan los mensajes de órdenes, validaciones y confirmaciones, las alertas, los resúmenes financieros, las tablas y las etiquetas de gráficas.

La corrección abarca las 14 páginas principales, incluido **Recomendaciones**, y el contenedor multimodal `interaccion.html`. No se añadieron módulos ni pantallas. El prototipo separado `figma-src/` se conserva sin modificaciones: no es la aplicación principal que utiliza este selector de Configuración.

El estado regional se aplica sin recargar la página. Se guarda en las claves existentes y se sincroniza con el contenedor de asistencia. Los selectores no cambian sus valores internos al cambiar sus etiquetas visibles.

## 3. Cámara y voz

Los paneles siguen separados y sus controles se traducen. Cambiar de idioma no activa la cámara ni modifica el gesto del pulgar. El motor de reconocimiento gestual y los límites de las gráficas se conservan.

Al cambiar de idioma se detiene una lectura en curso para evitar que siga hablando en la lengua anterior. La lista de voces se filtra por el idioma elegido y por la autorización existente de voces remotas. Si no hay una voz compatible, el texto queda disponible y se informa de la limitación. **No se utiliza silenciosamente una voz española para un texto inglés, japonés o árabe.**

La corrección no incorpora un servicio externo de traducción ni requiere claves API. Los nombres propios de las voces se conservan tal como los informa el sistema operativo.

## 4. Datos e identidad interna

Los **14 archivos JSON de `data/` permanecen idénticos byte por byte** respecto del archivo entregado por el usuario. La evidencia está en `docs/qa/i18n/integridad-datos.json`.

Se traducen etiquetas de presentación, no tickers, rutas, claves de modelos, identificadores de portafolios ni valores de formularios. Los datos de las gráficas no se transforman por cambiar de idioma. Los números y fechas se presentan con el formato regional disponible en `Intl`; no hay conversión de divisas y la denominación financiera sigue siendo USD. Los formatos de quechua pueden conservar nombres calendáricos heredados del proveedor de internacionalización del navegador.

Los nombres de empresas, productos, algoritmos y siglas técnicas pueden permanecer iguales en varios idiomas. Eso es intencional y no debe confundirse con una etiqueta funcional sin traducir.

## 5. Diseño y aplicación instalada

Se mantiene la dirección derecha a izquierda en árabe, con controles lógicos y gráficas numéricas de dirección estable. Se comprobaron vistas de escritorio y móviles sin desbordamiento horizontal en los recorridos documentados.

Se actualizó la versión de caché de la PWA y se incorporaron los nuevos recursos al precache. Las navegaciones intentan obtener la versión del servidor y conservan una alternativa almacenada sin conexión. No se eliminan cachés ajenas a esta aplicación.

## 6. Cómo utilizar esta entrega

1. Cerrar el servidor anterior y extraer todo el ZIP en una carpeta nueva.
2. Desde `TEAMC_ErnestoInvestingAI`, ejecutar `py iniciar.py --multimodal` en Windows, o `python3 iniciar.py --multimodal` en macOS/Linux. También se puede usar el iniciador incluido.
3. Recargar con **Ctrl + F5**. En Configuración / Settings, elegir el idioma. El cambio se aplica inmediatamente; **Guardar preferencias** conserva también las demás opciones de configuración.
4. Si se utiliza una PWA instalada, cerrar y volver a abrir su ventana después de cargar la actualización. No borrar el almacenamiento de la cuenta como primera medida: contiene operaciones y preferencias locales.

La cámara conserva sus requisitos anteriores de permisos, recursos de MediaPipe y origen local seguro. Esta actualización no incluye nuevas dependencias de cámara ni promete que existan voces para todos los idiomas en cada dispositivo.

## 7. Archivos principales de la corrección

`locales/ui.json` contiene las traducciones de presentación. `js/i18n-ui.js` aplica esas traducciones a texto, atributos y gráficas; guarda las fuentes originales para poder cambiar de idioma repetidamente. `js/i18n-host.js` sincroniza el contenedor multimodal. `css/i18n.css` recoge los ajustes de disposición. Los módulos mantienen sus propios manejadores de actualización regional y el mecanismo financiero existente.

Para añadir un texto nuevo, agregar su entrada a `locales/ui.json` con las cinco traducciones y los mismos marcadores de parámetros. No usar traducciones como identificadores de datos. Para narración fuera del DOM, usar `I18NUI.text(texto, parametros)`; para claves existentes, `I18N.t(clave, parametros)`. Las traducciones se insertan como texto, no como HTML ejecutable.

## 8. Documentación y límites

Se añadió `BITACORA_PROMPTS_Y_DECLARACION_IA.md` y se conservó `PROMPTS_USADOS.md`. La bitácora distingue los prompts heredados, las solicitudes de esta conversación, las propuestas y los cambios de esta entrega.

Los resultados reproducibles están en `docs/VALIDACION_IDIOMAS.md`. Árabe, japonés y quechua siguen identificados como borradores pendientes de revisión por hablantes competentes. Las pruebas automáticas comprueban aplicación y coherencia técnica, no certifican calidad lingüística ni pronunciación real.