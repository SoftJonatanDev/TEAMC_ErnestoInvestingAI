# Validación: apuntado 2x y clic solo con pulgar

**Fecha:** 4 de diciembre de 2026.  
**Base:** `TEAMC_ErnestoInvestingAI_Clic_Pulgar_Corregido.zip`.  
**Evidencia:** `docs/qa/apuntado-2x/`.

## Resultado de las ejecuciones de esta entrega

| Área | Informe | Aprobadas |
|---|---|---:|
| Ganancia de apuntado y gestos retirados | `apuntado-y-retirados.json` | 32 / 32 |
| Clic con pulgar, anclaje y seguridad | `pulgar.json` | 36 / 36 |
| Geometria y zoom con dos dedos | `geometria.json` | 22 / 22 |
| Preferencias, migracion, cinco idiomas y movil | `ajustes-idiomas.json` | 39 / 39 |
| Menu real: 14 destinos, iconos, texto y movil | `menu-real.json` | 62 / 62 |
| Controles, deslizador, confirmaciones y Optimizador | `controles.json` | 11 / 11 |
| Interaccion conectada con graficas y voz | `interaccion.json` | 12 / 12 |
| Paneles independientes | `paneles.json` | 40 / 40 |
| Contratos de dispositivos con dobles explicitos | `dispositivos.json` | 30 / 30 |
| Consistencia de datos financieros | `consistencia-datos.json` | 28 / 28 |
| Recursos HTTP | `recursos-http.json` | 10 / 10 |
| **Total de comprobaciones de la selección ejecutada** | `resumen.json` | **322 / 322** |

Adicionalmente, `node tests/chart_clamp.cjs` aprobó **1.000 casos** de invariantes de límites. No se suman al total de la tabla. `node --check` se ejecutó sobre `gesture-engine.js`, `host.js`, `input-bridge.js` y `sw.js`.

## Qué se comprobó

La ganancia de apuntado 2x duplica el desplazamiento objetivo en ambos ejes, incluyendo vista espejo y calibración personalizada. El centro no cambia y se respetan los bordes. El radio de tolerancia sigue deteniendo el temblor dentro de su zona; el movimiento fuera sigue suavizado. La ganancia se aplica antes del suavizado y los límites, por lo que no se promete duplicar la velocidad instantánea de todos los fotogramas ni la frecuencia de inferencia.

Las secuencias de palma abierta y puño no pausan el motor ni llaman al lector para detenerlo. Las secuencias de contacto de puntas no producen clic, temporizador, arrastre ni captura de cursor. Una postura incompatible con un clic/arrastre pendiente lo libera por seguridad, sin detener la voz. Pausa manual, reanudación, Esc y parada general siguen disponibles.

Se prueban los 14 destinos reales del menú lateral con texto, iconos, bordes interiores y vista móvil. Se mantiene el cursor en el objetivo del pulgar, no hay clic a los 149 ms y sí a los 150 ms con cierre válido; mantenerlo cerrado no repite ni desplaza el menú. También se comprueban cancelaciones, estados deshabilitados, controles protegidos, deslizadores y puntos del Optimizador.

El zoom con índice y medio se conecta a las gráficas reales. La ganancia nueva de apuntado no modifica los deltas de reconocimiento de scroll y zoom. Las preferencias migran a 2x una sola vez, conservando calibración, radio, voz y demora personalizada del pulgar. La recarga respeta el valor elegido; no lo vuelve a multiplicar.

Los textos nuevos se revisaron automáticamente en cinco idiomas sin recargar y se inspeccionaron capturas de escritorio y móvil. Eso comprueba conexión de traducciones y presentación, no calidad lingüística humana. Árabe, japonés y quechua siguen siendo borradores.

## Integridad

`integridad.json` compara SHA-256 de los **14 JSON de datos** con el ZIP base: todos permanecen idénticos. Conserva también la bitácora anterior como prefijo exacto y verifica que lector interpretativo, cámara, mercado y los principales motores gráficos/financieros no cambiaron.

`archivos-cambiados.json` registra modificaciones frente a la base. Los informes de otras entregas siguen siendo históricos; no se presentan sus resultados como pruebas nuevas. Los antiguos puntos de entrada de pinza ahora remiten a comprobaciones de ausencia de esa funcionalidad.

## Entorno y límites

Se ejecutó Chromium con Playwright sobre el HTML, CSS y JavaScript reales, usando el transporte local de pruebas (`srcdoc`, recursos y almacenamiento de prueba) ya incluido. Las gráficas y sus datos no se sustituyeron por dibujos o cifras de prueba. La disponibilidad de recursos por HTTP se comprobó por separado: estas pruebas no equivalen a una sesión nativa completa del navegador del usuario, con su caché y permisos.

**No se usó una webcam física, no se ejecutó inferencia de MediaPipe sobre vídeo real y no se escuchó voz real.** Se utilizaron 21 puntos sintéticos o características deterministas. Los contratos de dispositivos usan dobles explícitos. La revisión no certifica precisión gestual ni latencia física; la espera de 150 ms se procesa con la siguiente detección válida.

## Reproducción y prueba manual pendiente

Los comandos vigentes están al inicio de `tests/README.md`. Los reportes actuales del nuevo motor, preferencias y menú se generan en `test-results/sensibilidad-2x/`; otras baterías mantienen sus rutas existentes.

Para comprobar con dispositivos reales: extraer en una carpeta nueva, iniciar `py iniciar.py --multimodal` o `python3 iniciar.py --multimodal`, recargar con Ctrl + F5 y activar la cámara. Verificar apuntado 2x, clic con pulgar en el menú, scroll y zoom con dos dedos y pausa manual. Comprobar que la pinza no hace clic y que palma/puño no interrumpen la voz. La revisión del equipo y esta prueba física siguen pendientes.
