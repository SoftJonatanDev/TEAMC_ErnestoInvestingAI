# Pruebas vigentes · Apuntado 2x y clic solo con pulgar

Ejecutar desde la raíz del proyecto. No se necesita Node o Playwright para usar la aplicación; solo para estas pruebas.

```bash
node tests/pointing_thumb_only.cjs
node tests/thumb_close_click.cjs
node tests/multimodal_gestures.cjs
node tests/multimodal_devices.cjs
python tests/pointing_settings_browser.py
python tests/thumb_sidebar_browser.py
python tests/thumb_controls_browser.py
python tests/multimodal_interaction.py
python tests/multimodal_panels.py
python tests/chart_data_integrity.py
python tests/multimodal_http.py
node tests/chart_clamp.cjs
```

Las pruebas principales de esta revisión escriben en `test-results/sensibilidad-2x/`; los contratos heredados conservan sus rutas de salida. La evidencia seleccionada de la entrega está copiada en `docs/qa/apuntado-2x/`. Consulta `docs/VALIDACION_APUNTADO_2X.md`.

Los antiguos puntos de entrada `gesture_pinch_stability.cjs`, `gesture_pinch_browser.py` y `gesture_sidebar_regression.py` ahora delegan en pruebas de la versión actual: no comprueban que una pinza haga clic, porque esa función se retiró. Los informes positivos de pinza de entregas anteriores son históricos.

Las pruebas de navegador utilizan HTML/CSS/JavaScript reales con el transporte local documentado. Los puntos de mano son sintéticos; los contratos de cámara y síntesis usan dobles explícitos. No acreditan precisión de la cámara física ni audio audible.


---

## Historial de pruebas de versiones anteriores

Las secciones siguientes son el registro histórico, no la especificación gestual actual.

# Pruebas opcionales

La aplicacion no necesita estas dependencias. Son herramientas de desarrollo.

## Navegador real sobre HTTP local

Inicia el servidor desde la raiz con `python iniciar.py --no-browser`.
En otra terminal, instala Playwright para el script Node:

```bash
npm install --no-save --prefix tests playwright
npx --prefix tests playwright install chromium
node tests/smoke.mjs
```

Usa `BASE` para indicar otra direccion; el valor por defecto es
`http://127.0.0.1:8000/`. Usa `CHROMIUM_PATH` si dispones de un ejecutable propio.
El script comprueba 13 pantallas en escritorio/movil, errores, carga de graficos,
referencias locales y persistencia entre paginas. No sustituye el motor grafico.
Genera `test-results/http-smoke.json`. Ejecutalo en un perfil de prueba aislado.

## Reproducir la validacion offline de esta entrega

```bash
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/offline_flows.py
python tests/offline_analysis.py
python tests/offline_extra.py
python tests/offline_render.py desktop
python tests/offline_render.py mobile
```

Estos scripts usan los HTML/CSS/JS reales y Plotly local, pero transportan los
JSON y emulan localStorage porque el entorno de preparacion bloqueaba la
navegacion HTTP del navegador. NO prueban persistencia nativa, concurrencia
entre pestanas ni despliegue HTTP de extremo a extremo. Consulta
`docs/VALIDACION.md` para distinguir lo ejecutado de lo pendiente.
Los resultados se guardan en `test-results/`.

## Graficas acotadas e integridad de datos (v2.1)

```bash
python tests/chart_data_integrity.py
python tests/chart_navigation.py
```

La primera prueba solo usa Python estandar; verifica los SHA-256 de los 13 archivos
originales, cierres, velas, anclas, bandas y resultados, y reproduce el nuevo historial.
La segunda usa Playwright y el mismo transporte offline documentado arriba. Prueba
arrastres reales de raton (tambien antes de soltar), tacto movil, limites, ausencia
de zoom involuntario, escalado Y, selectores, resumenes, puntos del optimizador y
sincronizacion de capital/drawdown. No sustituye el motor grafico.

Se actualizo la asercion de periodo en offline_flows.py: ahora espera 504 puntos
cargados y una ventana visible de 20 al seleccionar 1M, en lugar de eliminar datos.
Los reportes de esta entrega se conservan en docs/qa/ con prefijo graficas-.


## Camara y voz (v3.0)

La aplicacion no necesita Node ni Playwright para ejecutarse. Estos comandos
son exclusivamente para reproducir pruebas de desarrollo:

```bash
node tests/multimodal_gestures.cjs
node tests/multimodal_devices.cjs
python tests/multimodal_http.py
python tests/multimodal_browser.py
python tests/multimodal_interaction.py
```

Los dos scripts Node usan solo modulos nativos. La prueba HTTP usa Python
estandar. Las pruebas del navegador usan las dependencias de requirements.txt.
Admiten CHROMIUM_PATH, chromium/chromium-browser en PATH o el Chromium de
Playwright instalado por `python -m playwright install chromium`.

`multimodal_harness.py` carga el codigo real del host y las pantallas, pero
sustituye el transporte debido a la restriccion de HTTP del navegador del entorno.
`multimodal_devices.cjs` usa dobles de camara/voz; no acredita inferencia del
modelo, webcam fisica ni audio audible. `multimodal_interaction.py` conecta
caracteristicas gestuales sinteticas al adaptador real de graficas/formularios.

Consulta docs/VALIDACION_MULTIMODAL.md para los resultados exactos, los limites
de estas pruebas y la lista de verificaciones manuales. Las evidencias finales
entregadas estan en docs/qa/multimodal/; ejecutar pruebas genera test-results/.


## Paneles independientes y pulgar hacia palma (v3.1)

```bash
node tests/multimodal_gestures.cjs
node tests/multimodal_devices.cjs
python tests/multimodal_panels.py
python tests/multimodal_interaction.py
python tests/multimodal_browser.py
python tests/chart_data_integrity.py
python tests/multimodal_http.py
```

La geometria y maquina de estados comprueban el ciclo de pulgar abierto-cerrado
hacia palma-abierto, la exclusion de la pinza antigua, arrastre, cancelacion,
mano reflejada, rotacion y conservacion del zoom indice-medio. Los paneles prueban
accesos independientes y que minimizar o cambiar entre ellos no apaga servicios.
Estas pruebas usan coordenadas sinteticas y dobles de dispositivos donde se
indica; no acreditan exactitud de una webcam ni audio audible.

Resultados de esta revision: `docs/qa/paneles-pulgar/`. Consulta el informe
`docs/VALIDACION_PANEL_Y_PULGAR.md`; los reportes de v3.0 son historicos.

## Pinza de 200 ms y estabilización (4 de diciembre de 2026)

```bash
node tests/gesture_pinch_stability.cjs
python tests/gesture_pinch_browser.py
```

Los reportes nuevos se guardan en `test-results/gestos-200ms/`.
La prueba del motor comprueba geometría normalizada, arbitraje entre gestos,
umbral temporal, cancelaciones, radio móvil y suavizado. La prueba del navegador
usa las fuentes reales con transporte de pruebas y eventos de mano sintéticos;
comprueba formularios, objetivos cambiantes, arrastre, gráficas, persistencia,
traducciones y presentación en escritorio y móvil.

Estas pruebas no son una medición de precisión de una webcam. Consulta
`docs/VALIDACION_GESTOS_200MS.md` para los comandos ejecutados y sus límites.
Los títulos y expectativas sobre la exclusión de la antigua pinza en reportes
históricos corresponden a esas versiones, no al gesto temporizado actual.

## Corrección del clic en navegación lateral

```bash
python tests/gesture_sidebar_regression.py
```

Prueba los enlaces existentes (no botones de prueba), el bloqueo durante el acercamiento y hasta los 199 ms, la navegación a los 200 ms, ambos gestos, iconos y texto, fondo desplazable y móvil. El transporte es de pruebas y los fotogramas de mano son sintéticos. Evidencia y diagnóstico: `docs/VALIDACION_CLIC_NAVEGACION.md`.


## Versión actual: clic de 150 ms

```bash
node tests/gesture_pinch_stability.cjs
python tests/gesture_pinch_browser.py
python tests/gesture_sidebar_regression.py
```

Los scripts anteriores se actualizaron para el valor inicial/mínimo de 150 ms;
los resultados actuales van a `test-results/clic-150ms/`. Las descripciones de
200 ms de las secciones e informes anteriores son históricas. Se comprueba el
límite 149/150 ms, 21 puntos sintéticos con cierre progresivo, cursor visual e
interno, iconos/textos de enlaces reales, ausencia de scroll previo, navegación
única, cancelaciones, móvil y migración de preferencias sin borrar la calibración.

El informe actual es `docs/VALIDACION_CLIC_150MS.md`. No hay medición de webcam
física; las pruebas de navegador emplean fuentes reales y el transporte local
existente. Las pruebas de contrato de voz/cámara utilizan dobles explícitos.


## Clic al cerrar el pulgar (2026-12-04)

```bash
node tests/thumb_close_click.cjs
node tests/gesture_pinch_stability.cjs
node tests/multimodal_gestures.cjs
python tests/thumb_sidebar_browser.py
python tests/thumb_controls_browser.py
python tests/gesture_pinch_browser.py
python tests/multimodal_interaction.py
python tests/multimodal_panels.py
python tests/chart_data_integrity.py
python tests/multimodal_http.py
```

Las pruebas nuevas de pulgar escriben en `test-results/clic-pulgar/`; una copia de la evidencia de entrega está en `docs/qa/clic-pulgar/`. Se prueban cierre mantenido, reapertura sin clic adicional, arbitraje pinza/palma, 150 ms, controles protegidos y los 14 destinos reales del menú. Las manos son sintéticas: no se sustituye la lógica de navegación por un contador ficticio ni se certifica una webcam real.

Para contrastar el fallo con el ZIP anterior, extrae su `js/multimodal/gesture-engine.js` fuera del proyecto y pásalo como primer argumento a `node tests/thumb_close_click.cjs /ruta/al/motor-anterior.js`. En la prueba de navegador usa la variable `BEFORE_ENGINE`. Esas ejecuciones deben fallar y sus informes deben guardarse aparte con `THUMB_REPORT` o `THUMB_BROWSER_OUT`. No reemplaces el motor actual para realizar la comparación.
