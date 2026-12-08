# Validación: pinza de 200 ms y cursor estabilizado

**Fecha:** 4 de diciembre de 2026.  
**Base de código:** `TEAMC_ErnestoInvestingAI_Idiomas_y_Bitacora_IA.zip`.  
**Bitácora base:** el `.md` adjuntado por el usuario en esta conversación.

## Resultado de la ejecución

Se aprobaron **495/495 comprobaciones** en las suites siguientes, incluidas **96 nuevas comprobaciones** de la pinza, el estabilizador y su integración. Además, `node tests/chart_clamp.cjs` aprobó **1.000 casos parametrizados** de los límites de las gráficas. No se cuentan como nuevas pruebas los reportes históricos que no figuran aquí.

| Suite | Resultado | Comando | Reporte |
|---|---:|---|---|
| Motor nuevo: pinza y estabilidad | 48/48 | `node tests/gesture_pinch_stability.cjs` | `test-results/gestos-200ms/motor-y-estabilidad.json` |
| Navegador: pinza, paneles y ajustes | 48/48 | `python tests/gesture_pinch_browser.py` | `test-results/gestos-200ms/navegador.json` |
| Regresión del pulgar y otros gestos | 44/44 | `node tests/multimodal_gestures.cjs` | `test-results/multimodal-gestures.json` |
| Ciclo de dispositivos (dobles) | 30/30 | `node tests/multimodal_devices.cjs` | `test-results/multimodal-devices.json` |
| Paneles independientes | 40/40 | `python tests/multimodal_panels.py` | `test-results/multimodal-panels.json` |
| Interacciones conectadas | 12/12 | `python tests/multimodal_interaction.py` | `test-results/multimodal-interaction.json` |
| Integridad de series y portafolios | 28/28 | `python tests/chart_data_integrity.py` | `test-results/chart-data-integrity.json` |
| Recursos HTTP reales | 10/10 | `python tests/multimodal_http.py` | `test-results/multimodal-http.json` |
| Regresión de idiomas | 235/235 | `python tests/i18n_regression.py` | `test-results/i18n-regression.json` |

## Qué se comprueba

El clic por pinza se emite una sola vez al existir una detección cerrada a los
200 ms. A los 199 ms no hay clic. Soltar antes, perder seguimiento, pausar o
cambiar el objetivo cancela. El temporizador no se completa durante un bloqueo
de detección. Se verifica el anclaje previo al movimiento de cierre, la
histéresis, el arbitraje con el gesto del pulgar y la ausencia de clic al soltar.

El arrastre sobre superficies no clicables se inicia sin salto, usando una nueva
referencia de movimiento. Se prueban gráficas reales, paneles desplazables,
casillas, selectores, teclado virtual y controles de confirmación protegidos.
Los ajustes de estabilidad pueden arrastrarse con la propia cámara: los nuevos
parámetros se aplican al soltar, para no cancelar el gesto que los edita.

El radio móvil no acumula deriva ante ruido dentro de su límite. Fuera de él,
el cursor avanza progresivamente, sin sobrepasar el objetivo. Se comprueba
respuesta adaptativa y consistencia temporal a diferentes frecuencias simuladas.

Se verifica la persistencia, la restauración a 200 ms, los cinco idiomas del
panel, su presentación a 1440 y 390 píxeles de ancho y la independencia de voz
y cámara. No se activan dispositivos al abrir un panel o restaurar ajustes.

## Integridad y documentación

`test-results/gestos-200ms/integridad.json` compara por SHA-256 los **14 JSON**
con el ZIP base y confirma que no se ha modificado ninguno. También confirma
que los **9.016 bytes** de la bitácora entregada por el usuario se conservan como
prefijo íntegro del documento final; la nueva entrada se agrega al final.
`PROMPTS_USADOS.md` y los archivos de licencia se mantienen.

## Método y límites

Las secuencias de mano son sintéticas. Se ejecutan la geometría, la máquina de
estados y los adaptadores reales. Los controles de contrato añadidos en pruebas
viven únicamente en el DOM del navegador de prueba; no se incorporan a la interfaz
entregada. Los gráficos y las series financieras usados en las pruebas son los del
proyecto, no sustitutos que garanticen artificialmente un resultado.

El navegador de este entorno bloquea la navegación HTTP local mediante una
política de administrador. Por ello se emplea el transporte de pruebas ya
incluido en el proyecto: carga las fuentes locales e incorpora almacenamiento,
lectura de archivos y navegación de prueba. Por separado, el iniciador real sirve
correctamente los archivos verificados mediante el cliente HTTP de Python.

**No se ha probado una cámara física, inferencia sobre vídeo real, precisión
humana, latencia extremo a extremo ni voz audible.** Los dobles de dispositivos
prueban contratos y manejo de errores, no las prestaciones del hardware. Los
200 ms son un umbral lógico; se actúa en la siguiente detección válida.

Las traducciones de árabe, japonés y quechua siguen sujetas a revisión
lingüística. No se certifica accesibilidad completa ni compatibilidad universal.

## Verificación pendiente en el equipo de demostración

Activar la cámara real, calibrar, probar ambos clics con cada mano que se vaya a
usar, ajustar el radio y comprobar iluminación, latencia y permisos. Verificar
arrastre y zoom, confirmaciones protegidas, retorno tras perder la mano y audio.
Mantener ratón y teclado disponibles. Los recursos de MediaPipe conservan su
instalación opcional anterior; esta entrega no añade ni descarga sus binarios.

Capturas revisadas: `test-results/gestos-200ms/camara-estabilidad-escritorio.png`
y `test-results/gestos-200ms/camara-estabilidad-movil.png`.
