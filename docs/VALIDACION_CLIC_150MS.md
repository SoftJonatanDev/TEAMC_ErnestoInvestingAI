# Validación: clic lateral y 150 ms

**Fecha:** 4 de diciembre de 2026.  
**ZIP base:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_Corregido.zip`.

## Hallazgo y corrección

La versión base ya contenía una defensa contra arrastre sobre enlaces y una
captura anticipada al acercar los dedos. Sus pruebas pasaron al revisarla, pero
un caso adicional de cierre progresivo desde una apertura amplia permitía que
el cursor avanzara antes del bloqueo. Con 21 puntos sintéticos, en un lienzo de
1280 × 900 px, se reprodujo un desvío de **19,8078 px** antes del contacto.
No es una medición de la mano o la cámara del usuario.

El detector ahora considera la disminución reciente de separación normalizada,
sin esperar únicamente al umbral fijo de proximidad. Fija la posición anterior
y el control apuntado antes de aplicar el movimiento de cierre. La misma
secuencia sintética arroja **0 px** de desvío y conserva el enlace.
El motor y el cursor dibujado permanecen fijos durante la espera.

El valor inicial/mínimo es **150 ms**, contado desde un fotograma con contacto
confirmado, no desde el inicio del acercamiento. Un fotograma a 149 ms no
activa el control; a 150 ms, si el objetivo y la mano siguen válidos, activa
un único clic. Las pruebas verifican la navegación y no solo un contador.

Sobre el fondo se habilita el arrastre al terminar el umbral; el punto de
referencia se reinicia sin saltos. Sobre enlaces y botones se conserva
prioridad de clic, también al apuntar a su texto o SVG. Un control cambiado o
inactivo se cancela, no se transforma en scroll. Se conserva el gesto del
pulgar hacia la palma, la estabilidad y los demás controles.

## Preferencias y traducciones

Se verificaron apertura limpia, migración del viejo valor 200 a 150 ms,
conservación de otros tiempos personalizados, persistencia posterior de una
elección nueva de 200 ms, normalización de valores fuera de rango y retención
de calibración, radio y voz. El panel y sus mensajes traducidos muestran
150 ms en los cinco idiomas; no se cambian identificadores ni datos.
Las traducciones de borrador conservan sus advertencias de revisión humana.

## Resultados ejecutados en esta entrega

| Grupo | Resultado | Evidencia |
|---|---:|---|
| Motor y estabilizador | 58/58 | `qa/clic-150ms/motor-y-estabilidad.json` |
| Navegador, preferencias e idiomas del panel | 58/58 | `qa/clic-150ms/navegador.json` |
| Navegación lateral real, texto/iconos y móvil | 14/14 | `qa/clic-150ms/navegacion.json` |
| Gesto anterior y otras modalidades | 44/44 | `qa/clic-150ms/pulgar-y-gestos.json` |
| Contratos de cámara y voz (dobles) | 30/30 | `qa/clic-150ms/dispositivos.json` |
| Interacción conectada | 12/12 | `qa/clic-150ms/interaccion.json` |
| Paneles independientes | 40/40 | `qa/clic-150ms/paneles.json` |
| Internacionalización | 235/235 | `qa/clic-150ms/idiomas.json` |
| Gráficas y sus límites | 101/101 | `qa/clic-150ms/graficas.json` |
| Integridad financiera | 28/28 | `qa/clic-150ms/integridad-financiera.json` |
| Recursos HTTP | 10/10 | `qa/clic-150ms/recursos-http.json` |
| Casos de invariantes de límites | 1000 aprobados | `qa/clic-150ms/limites-graficas.log` |
| Comparación SHA-256 con el ZIP base | 14/14 idénticos | `qa/clic-150ms/integridad-datos.json` |

Las primeras tres filas suman **130 comprobaciones** de motor, panel,
preferencias y navegación. Los totales de otros informes históricos no se
presentan como pruebas nuevas. La bitácora del ZIP base se conserva como prefijo
byte por byte y se le añade una sección con el prompt de 150 ms.

## Reproducción

```bash
node tests/gesture_pinch_stability.cjs
node tests/gesture_closure_trace.cjs
python tests/gesture_pinch_browser.py
python tests/gesture_sidebar_regression.py
node tests/multimodal_gestures.cjs
node tests/multimodal_devices.cjs
python tests/multimodal_interaction.py
python tests/multimodal_panels.py
python tests/i18n_regression.py
python tests/chart_navigation.py
python tests/chart_data_integrity.py
node tests/chart_clamp.cjs
python tests/multimodal_http.py
```

`gesture_closure_trace.cjs` acepta como primer argumento opcional la ruta
absoluta al motor de una versión previa para repetir la comparación. Sus trazas
están en `qa/clic-150ms/cierre-antes.json` y `cierre-despues.json`.
Las capturas del panel de escritorio y móvil están en esa misma carpeta.

## Límites y comprobación manual pendiente

- Se ejecutan HTML, CSS y JavaScript reales, incluyendo el adaptador DOM y
  Plotly. Se usan fotogramas/características de mano sintéticos y tiempos
  controlados; no se probó una webcam física ni se midieron exactitud o latencia
  de MediaPipe sobre vídeo real.
- Chromium bloquea la navegación HTTP local en este entorno con
  `ERR_BLOCKED_BY_ADMINISTRATOR`. Se utilizó el transporte local de pruebas
  existente para HTML, fetch, localStorage y navegación. Los recursos HTTP se
  verificaron por separado mediante el cliente de Python. No se declara una
  validación de despliegue HTTP de extremo a extremo ni de actualización de la
  PWA offline, aunque se renovó su identificador de caché.
- No se escuchó audio real. La prueba de contratos usa dobles de cámara y voz,
  no demuestra calidad de reconocimiento o pronunciación.
- El clic se confirma con la primera detección válida que alcanza 150 ms. La
  frecuencia de captura/inferencia puede añadir demora; no se promete una
  latencia física de exactamente 150 ms en cualquier equipo.

En el equipo de presentación, comprobar primero **Cámara → Estabilidad y
pinza: 150 ms**, apuntar al centro de un enlace del menú, cerrar los dedos
progresivamente y mantenerlos. Debe cambiar una vez de página sin desplazar la
barra. Separarlos permite otro clic. La barra se desplaza desde su fondo o con
índice y medio. Repetir con la mano utilizada, iluminación y cámara reales.
