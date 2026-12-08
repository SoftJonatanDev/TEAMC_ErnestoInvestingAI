# Validación de internacionalización y preservación funcional

**Actualización:** 3 de diciembre de 2026.  
**Entrada:** `TEAMC_ErnestoInvestingAI.zip`, identificado por el usuario como el archivo actualizado por el equipo.  
**Objeto:** cambios de idioma de la aplicación principal y sus herramientas de asistencia; no se evalúa el prototipo independiente `figma-src/`.

## Resultado de las comprobaciones

Se aprobaron **512 comprobaciones automatizadas**, agrupadas en las siete suites de la tabla. Por separado, se ejecutaron **1.000 casos de invariantes del límite de gráficas**. Estos números describen comprobaciones de software, no participantes, sesiones de usuarios ni medidas de precisión de una cámara.

| Suite | Comprobaciones aprobadas | Evidencia |
|---|---:|---|
| Internacionalización | 235 / 235 | `test-results/i18n-regression.json` |
| Navegación y límites de gráficas | 101 / 101 | `test-results/chart-navigation.json` |
| Integridad y coherencia de datos | 28 / 28 | `test-results/chart-data-integrity.json` |
| Flujos financieros y persistencia | 34 / 34 | `test-results/flows.json` |
| Paneles independientes de cámara y voz | 40 / 40 | `test-results/multimodal-panels.json` |
| Contratos del motor gestual | 44 / 44 | `test-results/multimodal-gestures.json` |
| Ciclo de vida de cámara y voz, con dobles | 30 / 30 | `test-results/multimodal-devices.json` |

El resumen legible por máquina está en `docs/qa/i18n/resumen-pruebas.json`. Se comprobó además la sintaxis de los archivos JavaScript modificados y que los recursos literales referenciados por el precache existan en el paquete.

## 1. Alcance del recorrido de idiomas

Se cargaron las fuentes reales de estas catorce páginas: Dashboard, Watchlist, Trading, Leaderboard, Clasificación, Regresión, Recomendaciones, Optimizador, Portafolios, Backtesting, Perfil, Configuración, Ayuda y Acerca del proyecto. En cada una se alternaron `en-US`, `ar-EG`, `ja-JP`, `qu-PE` y `es-PE` sin recargar. Se verificaron el idioma del documento, la dirección de lectura, la navegación, la preferencia almacenada y la ausencia de excepciones JavaScript.

También se utilizó el selector real de Configuración en una vista móvil de 390 píxeles, y se abrió Trading con las preferencias guardadas. El contenedor `interaccion.html` se comprobó por separado: el idioma debe propagarse desde Configuración dentro del iframe al panel de cámara y al panel de voz.

La suite comprueba que cada entrada del nuevo catálogo tenga las cinco traducciones y que se conserven los parámetros de las plantillas. Los diccionarios base mantienen sus claves funcionales; los campos de metadatos que comienzan con `_` no se consideran etiquetas de interfaz.

`test-results/i18n-coverage.json` registra los textos de origen que no requieren o no encuentran una traducción exacta durante el recorrido. Incluye nombres comerciales, tickers, nombres técnicos, fechas y números. **No es una lista de errores automática:** un identificador como AAPL o un nombre como Microsoft no debe traducirse indiscriminadamente.

## 2. Contenido generado al interactuar

Se verificó la traducción de la validación de una cantidad de orden inválida y del diálogo de revisión. Cambiar a otro idioma mientras ese diálogo estaba abierto mantuvo la cantidad y no ejecutó la operación.

Las pruebas de persistencia comprueban que el cambio de idioma no sustituya el activo seleccionado ni los valores internos de las opciones. En las páginas analíticas se compararon los datos de las trazas y el intervalo de navegación antes y después de recorrer los cinco idiomas. Las cotizaciones dinámicas de la demo no se comparan como si fueran constantes: su actualización temporal es una función existente del sistema.

La actualización de precios, alertas y operaciones conserva sus pruebas de compra, venta, saldo, comisión, reserva de efectivo, cancelación, posiciones y almacenamiento local.

## 3. Gráficas y datos originales

Los controles de desplazamiento y zoom conservan sus límites y la adaptación vertical a los datos visibles. La suite de gráficas incluye navegación mediante ratón, teclado y eventos táctiles; sincronización de capital y drawdown; selección de portafolios; y ausencia de desbordamiento horizontal en las vistas probadas.

Además de la suite de coherencia heredada, se comparó el SHA-256 de **cada uno de los 14 JSON de `data/` contra su entrada exacta en el ZIP actual**. Los catorce coinciden. Ver `docs/qa/i18n/integridad-datos.json`. No se utilizan como sustituto hashes de una versión antigua.

El generador de historia ampliada y las pruebas financieras existentes se conservaron. Las traducciones no añaden datos de mercado, no entrenan modelos y no cambian probabilidades, pesos, curvas o cantidades.

## 4. Herramientas de asistencia

La prueba multimodal confirma que los paneles permanezcan independientes. Cambiar el idioma no solicita acceso a la cámara. Las pruebas del gesto conservan la secuencia del índice levantado con cierre y apertura del pulgar hacia la palma y el zoom con índice y medio.

Para la síntesis se suministraron voces y objetos de voz de prueba explícitos. Se verificó que un idioma inglés seleccionara una voz inglesa y no la voz española disponible. Con japonés y sin una voz japonesa disponible, el lector produjo un estado de error recuperable, conservando el texto y sin emitir una lectura en otra lengua.

Estos resultados validan la selección, los permisos y los estados programados. **No se escuchó audio real, no se conectó una cámara física y no se midió precisión de MediaPipe con personas.**

## 5. Revisión visual

Se inspeccionaron capturas de escritorio en inglés y árabe, Configuración en árabe a 390 píxeles y los paneles independientes en inglés. El recorrido automatizado verificó que las páginas no excedieran el ancho de la ventana en las configuraciones documentadas. Se conservaron capturas adicionales de japonés y del contenedor móvil en `test-results/idioma-*.png`.

Los paneles de escritorio mantienen su separación; el modo árabe utiliza derecha a izquierda; las gráficas conservan ejes numéricos estables. Esta revisión no equivale a una auditoría exhaustiva de todas las resoluciones, navegadores o tecnologías de asistencia.

## 6. Entorno y límites de la evidencia

La navegación a URLs del navegador de este entorno está restringida por una política administrativa. No se eludió esa restricción. Las pruebas usan `tests/offline_harness.py` y `tests/multimodal_harness.py` para cargar las fuentes reales de HTML, CSS y JavaScript, con transporte local de `fetch`, navegación y almacenamiento. La lógica financiera y los métodos de gráficas no se sustituyen por dobles.

Se corrigió el arnés para conservar los nodos de estilo durante la transformación del HTML. Las verificaciones finales comprueban que las hojas de estilo reales estén cargadas, de modo que los resultados de disposición no correspondan a una página sin CSS.

La validación de caché PWA en esta entrega es estructural: versión renovada, recursos existentes y alcance de limpieza restringido al prefijo de la aplicación. **No se certifica aquí una instalación PWA real sin conexión** ni todos los ciclos de actualización del navegador. Se recomienda cerrar la versión anterior y recargar al instalar la entrega.

Las traducciones de árabe, japonés y quechua siguen en borrador y necesitan revisión por hablantes competentes. La calidad lingüística no se deduce de que una prueba de estado o de diccionario sea satisfactoria. Los nombres de meses y días provienen de los datos regionales de `Intl`; en quechua algunos formatos pueden heredar términos españoles según el navegador. No se cambia una cifra financiera para modificar su apariencia.

## 7. Cómo reproducir

Con Python, las dependencias de `tests/requirements.txt`, Playwright y Chromium disponibles, ejecutar desde la raíz:

```bash
python tests/i18n_regression.py
python tests/chart_data_integrity.py
python tests/chart_navigation.py
python tests/offline_flows.py
python tests/multimodal_panels.py
node tests/multimodal_gestures.cjs
node tests/multimodal_devices.cjs
node tests/chart_clamp.cjs
```

En sistemas donde el ejecutable se llame `python3`, usar ese nombre. Las suites de navegador admiten `CHROMIUM_PATH` cuando necesitan una ruta distinta al ejecutable detectado. Estos comandos son para pruebas de desarrollo; **el usuario final no necesita Node ni Playwright para abrir la aplicación** con `iniciar.py`.

## 8. Revisión local pendiente

Antes de una presentación, abrir el ZIP extraído mediante el servidor incluido, cambiar entre los idiomas que se demostrarán, probar una orden simulada sin comprometer datos que se quieran conservar, revisar los textos de los gráficos y comprobar una voz real instalada en el equipo. Validar la cámara con sus permisos y condiciones reales cuando vaya a utilizarse. No marcar esta revisión humana como completada solo por disponer de reportes automáticos.