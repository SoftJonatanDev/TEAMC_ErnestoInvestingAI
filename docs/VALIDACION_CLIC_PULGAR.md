# Validación: clic al cerrar el pulgar

**Fecha:** 4 de diciembre de 2026.  
**Base de código:** `TEAMC_ErnestoInvestingAI_Clic_Navegacion_150ms.zip`.  
**Alcance:** corregir el clic con el pulgar hacia la palma, especialmente en la navegación lateral, preservando la pinza y la espera inicial de 150 ms.

## 1. Diagnóstico y reproducción

El motor anterior conservaba el clic al reabrir el pulgar. Mantenerlo cerrado no activaba el enlace y podía cancelar la pulsación. Además, el reconocimiento anticipado de la pinza podía capturar el inicio del cierre hacia la palma: esperaba un contacto de puntas que no iba a producirse y perdía el clic.

Se contrastó el motor anterior con una secuencia de 21 puntos de mano y con el menú lateral real. Las comprobaciones que esperan clic durante el cierre fallan antes de aplicar la corrección. Las evidencias de ese estado son `qa/clic-pulgar/reproduccion-motor-anterior.json` y `qa/clic-pulgar/reproduccion-menu-anterior.json`. Sus fallos son deliberados: documentan el comportamiento anterior y no se contabilizan como resultados de la versión corregida.

La corrección conserva el objetivo y el cursor desde el acercamiento reconocido, resuelve el gesto entre pinza y pulgar, y activa una única vez al alcanzar la espera mientras el pulgar permanece cerrado. Reabrir solo libera y rearma. Se corrigió también la preparación del siguiente gesto para no imponer una segunda espera oculta al reabrir.

## 2. Resultados ejecutados en esta entrega

Los siguientes informes son nuevas ejecuciones completadas sobre el código corregido. Se encuentran en `qa/clic-pulgar/`.

| Área | Informe | Comprobaciones aprobadas |
|---|---|---:|
| Motor del clic con pulgar cerrado | `motor.json` | 36 de 36 |
| Menú real, destinos, iconos, texto, fondo y móvil | `navegacion.json` | 62 de 62 |
| Controles, confirmaciones protegidas y puntos de gráfica | `controles.json` | 11 de 11 |
| Pinza, estabilización y arbitraje de gestos | `pinza-estabilidad.json` | 58 de 58 |
| Pinza en navegador, preferencias y cinco idiomas | `pinza-idiomas-navegador.json` | 58 de 58 |
| Geometría de mano, otros gestos y calibración | `geometria-y-gestos.json` | 22 de 22 |
| Interacción conectada con la interfaz | `interaccion.json` | 12 de 12 |
| Paneles separados de cámara y voz | `paneles.json` | 40 de 40 |
| Contratos de cámara y voz con dobles explícitos | `dispositivos.json` | 30 de 30 |
| Consistencia de series, cierres y resultados financieros | `consistencia-datos.json` | 28 de 28 |
| Recursos servidos por HTTP local | `recursos-http.json` | 10 de 10 |
| **Total de la selección completada** | `resumen.json` | **367 de 367** |

Adicionalmente, `node tests/chart_clamp.cjs` aprobó 1.000 casos de invariantes de límites de gráficas; su salida está en `limites-graficas.log`. Estos casos no se suman a los 367 anteriores. Se comprobaron sintaxis de `gesture-engine.js`, `input-bridge.js`, `host.js` y `sw.js` mediante `node --check`.

### Qué cubre el problema reportado

- El menú se prueba con sus **14 destinos existentes**, no con enlaces artificiales añadidos para la prueba. Se alternan texto, iconos y zonas interiores del enlace.
- Se comprueba que no hay clic a los 149 ms y sí al alcanzar 150 ms, con el pulgar todavía cerrado y el cursor anclado.
- La navegación carga el destino esperado sin desplazar antes la barra lateral; mantener el cierre tras navegar no produce otro clic.
- Se incluyen posiciones de mano reflejadas, cierre progresivo, movimiento durante la espera, reapertura, menú móvil y su cierre al navegar.
- La pinza sigue activa y el fondo sigue permitiendo desplazamiento. Un botón o enlace no se transforma en arrastre por mantener el gesto.
- Un control deshabilitado o que cambia durante la espera no se activa. Los deslizadores no saltan al empezar a arrastrar.
- Un primer cierre sobre una confirmación protegida no completa la operación: se exige reabrir y realizar un segundo gesto deliberado.
- Los puntos seleccionables del Optimizador conservan su selección y actualizan el detalle. El resto de la superficie sigue siendo desplazable.

## 3. Integridad y conservación

`integridad.json` compara por SHA-256 los **14 JSON de datos** con el ZIP base. Todos permanecen idénticos. El contenido previo de `BITACORA_PROMPTS_Y_DECLARACION_IA.md` se conserva como prefijo exacto y la intervención actual se añade al final.

El catálogo de presentación contiene los cinco idiomas en todas sus entradas y mantiene la correspondencia de variables. Se actualizan las instrucciones visibles para indicar clic durante el cierre, no al reabrir. Árabe, japonés y quechua siguen pendientes de revisión lingüística humana.

No se añaden pantallas, permisos, servicios remotos ni cálculos financieros. No se borra la calibración, la estabilización o la espera personalizada. La caché recibe una versión nueva para evitar reutilizar el motor anterior. La voz interpretativa y el zoom con índice y medio se conservan.

`archivos-cambiados.json` identifica los archivos añadidos o modificados frente a la base; excluye su propio contenido y archivos temporales de Python.

## 4. Entorno y límites de la evidencia

Las pruebas de navegador ejecutan el HTML, CSS y JavaScript de la aplicación, el motor de gestos y el adaptador de entrada reales. El entorno bloquea la navegación HTTP de Chromium; por eso se utiliza el transporte local de pruebas ya incluido. La carga de recursos HTTP se verifica por separado con el cliente de la biblioteca estándar de Python. Esto no constituye una prueba completa del despliegue HTTP en el equipo del usuario ni de la persistencia nativa entre procesos.

Los puntos de mano y tiempos se generan de forma controlada. **No se utilizó una webcam física, no se ejecutó la inferencia de MediaPipe sobre vídeo real ni se escuchó una voz real.** Por ello, no se certifican precisión gestual, iluminación tolerada, latencia física, permisos específicos de otro dispositivo ni calidad de pronunciación. Los 150 ms son un umbral lógico: el clic ocurre con la siguiente detección válida que lo alcance. Una pérdida de seguimiento cancela la interacción, en lugar de dejar un temporizador pendiente.

Los documentos e informes anteriores se conservan como evidencia histórica. No se presenta toda la batería histórica como reejecutada: únicamente las comprobaciones completadas de la tabla anterior forman el total de esta entrega. Hubo intentos de ejecución de otras baterías generales que no completaron la ejecución o conservaban expectativas de texto antiguas; no se contabilizan como aprobados ni sustituyen sus informes históricos.

## 5. Reproducción

Desde la raíz del proyecto, con Node y las dependencias de pruebas de Python/Playwright instaladas:

```bash
node tests/thumb_close_click.cjs
python tests/thumb_sidebar_browser.py
python tests/thumb_controls_browser.py
node tests/gesture_pinch_stability.cjs
python tests/gesture_pinch_browser.py
node tests/multimodal_gestures.cjs
python tests/multimodal_interaction.py
python tests/multimodal_panels.py
node tests/multimodal_devices.cjs
python tests/chart_data_integrity.py
python tests/multimodal_http.py
node tests/chart_clamp.cjs
```

Los tests de pulgar guardan sus resultados en `test-results/clic-pulgar/`; la copia de evidencia de esta entrega permanece en `docs/qa/clic-pulgar/`. Los requisitos y variables de entorno se documentan en `tests/README.md`.

Para repetir la comparación con el motor anterior, extráelo fuera del proyecto y usa el argumento de `tests/thumb_close_click.cjs` o la variable `BEFORE_ENGINE` de `tests/thumb_sidebar_browser.py`. Guarda los fallos esperados por separado mediante `THUMB_REPORT` o `THUMB_BROWSER_OUT`. No sobrescribas el motor actual.

## 6. Comprobación manual pendiente

Cerrar el servidor anterior, extraer esta versión en una carpeta nueva, iniciar `py iniciar.py --multimodal` (o `python3`), recargar con Ctrl + F5 y activar la cámara. Con el índice extendido, otros tres dedos doblados y el pulgar inicialmente abierto, señalar un destino del menú, cerrar el pulgar hacia la palma y mantenerlo. El enlace debe activarse durante el cierre, sin exigir reapertura ni desplazar la barra. Reabrir antes de intentar otro clic.

Comprobar después la pinza, el fondo desplazable, las gráficas y una confirmación protegida, con iluminación y distancia habituales. Cuando se conserva un tiempo personalizado mayor de 150 ms, ese ajuste sigue vigente; el panel permite revisarlo. La revisión humana en el equipo de presentación sigue pendiente.