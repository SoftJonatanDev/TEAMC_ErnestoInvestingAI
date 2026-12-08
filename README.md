# Ernesto Investing AI · Apuntado 2x y clic con pulgar

**Actualización del 4 de diciembre de 2026 sobre `TEAMC_ErnestoInvestingAI_Clic_Pulgar_Corregido.zip`.**

El apuntado empieza en **2.0x**, con un control independiente del scroll y zoom. Se conservan el radio de tolerancia, suavizado adaptativo y calibración. Se retiraron los comandos de **palma abierta**, **puño cerrado** y **pinza temporizada** del motor y de la guía de acciones.

**Clic actual:** índice extendido y pulgar que se cierra hacia la palma. Mantener el cierre durante **150 ms** inicialmente activa un solo clic, sin reabrir; la reapertura prepara el siguiente. El menú lateral conserva la prioridad de clic. Para arrastrar, cierra el pulgar sobre fondo, gráfica o deslizador, espera y mueve. El zoom sigue usando índice y medio de la misma mano.

**Pausa y detención:** botones del panel, Esc y parada general. Mostrar toda la mano o el puño no ejecuta esas órdenes. Una postura no válida libera una interacción pendiente por seguridad, sin detener la voz.

## Abrir esta entrega

Cierra el servidor anterior, extrae todo el ZIP en una carpeta nueva y ejecuta:

```bash
# Windows
py iniciar.py --multimodal
# macOS / Linux
python3 iniciar.py --multimodal
```

Recarga con **Ctrl + F5**. La migración inicial configura apuntado a 2x sin borrar calibración, voz o estabilidad ni duplicarlo en cargas posteriores. Una espera personalizada se conserva para el clic con pulgar.

[Guía actual](GUIA_CAMARA_Y_VOZ.md) · [Cambios](CAMBIOS_APUNTADO_2X.md) · [Validación](docs/VALIDACION_APUNTADO_2X.md) · [Bitácora de IA](BITACORA_PROMPTS_Y_DECLARACION_IA.md)

**Límite:** pruebas automatizadas con manos sintéticas y fuentes reales de la interfaz. No se certifica precisión de una webcam física ni pronunciación en otro equipo.

---

## Descripción del proyecto

## Interfaz simulada de alta fidelidad - v2.1

**Equipo C - Interaccion Humano-Computador, FISI-UNMSM.**

Una experiencia financiera educativa con Dashboard, Watchlist, Trading,
Clasificacion, Regresion, Optimizador, Portafolios, Backtesting y Leaderboard.
La interfaz incluye navegacion lateral, temas oscuro/claro, graficos interactivos
locales y una cuenta virtual compartida entre pantallas.

> No es una plataforma de inversion real. No envia ordenes a un intermediario,
> no conecta con mercados y no entrena modelos de IA. Los resultados analiticos
> proceden de los JSON sinteticos suministrados. Sin dinero real ni asesoria financiera.

## Actualizacion de graficas (v2.1)

Los graficos de Dashboard, Trading, Regresion, Optimizador y Backtesting ya tienen
limites de desplazamiento. Arrastrar contra un borde no cambia el zoom ni deja
una ventana sin datos; Y se ajusta al tramo visible y no admite arrastre libre.
La barra inferior permite desplazar, acercar, alejar, ver todo y restablecer.
En las series temporales tambien puedes enfocar el grafico con Tab y usar
flechas izquierda/derecha, Inicio, Fin, +, - y 0. Doble clic restaura la vista inicial.

Dashboard y Trading incluyen 504 sesiones; Regresion ofrece esa misma historia
mas las 30 proyecciones originales. Optimizador conserva los puntos originales.
Capital y drawdown de Backtesting comparten exactamente el mismo intervalo.
No se inventan proyecciones adicionales ni se extiende artificialmente un rendimiento.

Consulta `CAMBIOS_GRAFICAS.md` y `docs/VALIDACION_GRAFICAS.md` para la procedencia
de los datos nuevos, alcance, pruebas y limitaciones del entorno de validacion.

## Abrir la aplicacion

Extrae el ZIP completo y abre una terminal en la carpeta que contiene `iniciar.py`.
Con Python 3 instalado:

```powershell
# Windows
py iniciar.py
```

```bash
# macOS / Linux
python3 iniciar.py
```

El navegador se abre automaticamente. La terminal muestra la direccion elegida.
Por defecto usa `http://127.0.0.1:8000/`; si esta ocupado prueba puertos siguientes.
Deja la terminal abierta y presiona `Ctrl+C` para detener el servidor.
En Windows tambien puedes ejecutar `INICIAR_WINDOWS.bat`.

Alternativa sin iniciador:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8000/`. No abras `index.html` mediante `file://`.
No necesitas instalar paquetes de Python, Node.js, npm, pnpm ni configurar un backend.

**Esta entrega se ejecuta desde la raiz.** `figma-src/` se conserva sin cambios como
fuente del prototipo React original; no contiene el nuevo acabado de esta entrega.

## Que puedes hacer

- Explorar 26 activos, filtrar y ordenar la tabla, exportar CSV, guardar favoritos,
  cambiar entre velas y lineas, y seleccionar 20, 60, 120, 252 o 504 sesiones historicas.
  El historial completo permanece cargado: arrastre acotado, zoom, barra de posicion
  y escala vertical automatica que impide perder las series fuera de la pantalla.
- Buscar activos o pantallas con `Ctrl+K` / `Cmd+K`; consultar notificaciones reales
  de la simulacion y usar un menu lateral adaptable.
- Comprar y vender acciones virtuales mediante ordenes a mercado o limite,
  revisar la orden antes de enviarla, recibir su comprobante y cancelar pendientes.
- Consultar efectivo, posiciones, comisiones, ganancias y perdidas e historial.
  Las ordenes pendientes reservan saldo o acciones y no cobran antes de ejecutarse.
- Crear alertas de precio, activarlas o desactivarlas y recibir su aviso local.
- Explorar los modulos de analisis suministrados con la nueva identidad visual y
  graficos renderizados localmente, sin CDN.

## Simulacion y persistencia

La cuenta parte de los **USD 25 000 en efectivo y posiciones precargadas** del JSON
`11_watchlist_alertas_portafolio_demo.json`; el patrimonio total incluye esas posiciones.
Las operaciones aplican una comision simulada de **0.10 %** y un spread bid/ask
explicito. No hay ventas en corto, apalancamiento, acciones fraccionarias, ejecucion
parcial, prioridad de mercado real ni garantias de liquidez.

Las cotizaciones de demostracion varian cada cinco segundos con una funcion
reproducible y acotada alrededor del snapshot del archivo. No son precios actuales.
Los 13 archivos de datos originales permanecen intactos, con corte historico al
**11 de noviembre de 2026**. El archivo adicional `14_ohlcv_sintetico_504d.json`
conserva todos los cierres de la historia y las ultimas 120 velas originales;
reconstruye unicamente apertura, maximo, minimo y volumen de 384 sesiones anteriores,
de manera sintetica y reproducible. No agrega nuevas observaciones de mercado.
La cotizacion dinamica y la ultima vela historica pueden diferir: estan etiquetadas
por separado. Los resultados de Clasificacion, Regresion y Backtesting no se
recalculan al cambiar esas cotizaciones.

Las alertas y ordenes pendientes se evaluran mientras la aplicacion esta abierta
y la pestana esta visible. No funcionan como un servicio en segundo plano.
`Pausar demo` congela las cotizaciones, no borra ordenes ni desactiva alertas.

El estado se guarda solo en `localStorage`. No se sincroniza con una cuenta externa.
Usa el mismo navegador y origen (host y puerto) para conservarlo. Borrar datos del
sitio elimina la simulacion. No guardes informacion sensible.

## Apariencia, idioma y accesibilidad

Tema oscuro inicial y tema claro persistente, navegacion por teclado, foco visible,
ventanas de dialogo nativas, mensajes de estado y respeto por movimiento reducido.
Las tablas extensas se desplazan horizontalmente en su propio contenedor.

La interfaz nueva esta escrita en espanol. Se conserva el selector regional y las
traducciones existentes de navegacion, cuenta y modulos analiticos; **la traduccion
de los componentes nuevos no es completa**. Arabe, japones y quechua mantienen la
condicion de borrador del material original. La moneda sigue siendo USD.
No se declara conformidad certificada con WCAG.

## Archivos principales

| Archivo | Responsabilidad |
|---|---|
| `css/premium.css` | Sistema visual, componentes, temas y adaptacion responsive |
| `js/premium-shell.js` | Navegacion, buscador, notificaciones y marco comun |
| `js/ui.js` | Dialogos, iconos, formato, mensajes y exportacion CSV |
| `js/market.js` | Cotizaciones sinteticas, cartera, ordenes y alertas |
| `js/financial-chart.js` | Velas, lineas y volumen historico |
| `js/dashboard.js` | Dashboard y explorador de activos |
| `js/trading-pro.js` | Ticket de operacion, confirmacion e historial |
| `js/watchlist-pro.js` | Watchlist y alertas configurables |
| `js/league.js` | Liga ficticia y comparacion de la cuenta local |
| `js/chart-bridge.js` | Adaptacion especifica de los graficos analiticos originales |
| `vendor/plotly.min.js` | Motor grafico local con licencia MIT |
| `data/` | Los 13 archivos JSON originales, sin modificaciones |

`chart-bridge.js` traduce solo las opciones utilizadas en estos modulos. No es la
biblioteca ECharts ni un reemplazo universal de su API. El motor real es Plotly.js.

## Pruebas y documentacion

- `CAMBIOS_INTERFAZ.md`: cambios y alcance funcional.
- `docs/VALIDACION.md`: pruebas realizadas y limites del entorno de comprobacion.
- `tests/README.md`: como repetir las pruebas opcionales.
- `docs/README-original.md`: documentacion previa conservada como referencia historica.

Si la aplicacion no carga, confirma que el ZIP esta extraido, que el servidor sigue
abierto, que estas en la carpeta raiz y que usas la direccion que imprime el iniciador.
Con datos antiguos en el navegador, usa **Trading > Restablecer cuenta** para
comenzar con el escenario original. Recarga con `Ctrl+F5` tras sustituir una version.

## Licencias

Se conserva `LICENSE` del proyecto original (CC BY 4.0 y atribucion educativa).
Plotly.js se distribuye separadamente bajo MIT: consulta `vendor/LICENSE-plotly.txt`.
No se incluyen fuentes tipograficas comerciales ni servicios de terceros.

<details>
<summary>Historial de entregas anteriores (gestos e instrucciones anteriores, no vigentes)</summary>

# Corrección: clic al cerrar el pulgar · 4 de diciembre de 2026

**Ahora el cierre del pulgar hacia la palma activa el clic tras 150 ms, sin tener que reabrirlo.** El cursor queda fijo sobre el control durante la espera. Los enlaces de la barra lateral no se convierten en scroll. Abrir el pulgar libera y prepara el siguiente gesto; mantenerlo cerrado no repite clics.

La pinza entre índice y pulgar sigue disponible. Ambos gestos comparten **Cámara → Estabilidad y clic → Espera del clic gestual** (150–800 ms). Se preservan la calibración, estabilización, idiomas y voz interpretativa. El arrastre se inicia solo en superficies habilitadas, no en botones.

**Inicio:** cierra el servidor anterior, extrae todo el ZIP en una carpeta nueva y ejecuta `py iniciar.py --multimodal` o `python3 iniciar.py --multimodal`. Recarga con **Ctrl + F5**.

[Corrección y uso](CAMBIOS_CLIC_PULGAR_CIERRE.md) · [Validación de esta entrega](docs/VALIDACION_CLIC_PULGAR.md) · [Bitácora](BITACORA_PROMPTS_Y_DECLARACION_IA.md)

**Límite de validación:** interfaz real con fotogramas sintéticos; la prueba con webcam física y voz audible sigue pendiente en el equipo de presentación.

---

## Historial técnico de entregas anteriores

Las instrucciones históricas que describen el clic al reabrir quedan sustituidas por las de arriba y por la guía actual. No se presentan las métricas históricas como pruebas nuevas.

# Cámara: clic lateral corregido y espera de 150 ms · 4 de diciembre de 2026

**Novedad:** la pinza entre índice y pulgar fija el cursor y espera **150 ms**.
Sobre un control hace un solo clic; sobre el fondo o una gráfica permite arrastrar
manteniendo la pinza. Separar los dedos termina la acción. Se mantiene también
el clic anterior del pulgar hacia la palma y el zoom con índice y medio.

El panel de **Cámara** incluye un radio móvil de tolerancia (14 px iniciales),
suavizado adaptativo, visualización opcional del radio y espera ajustable entre
150 y 800 ms. No se añaden pantallas ni se combinan los paneles de cámara y voz.

**Inicio:** extrae todo el ZIP en una carpeta nueva; desde `TEAMC_ErnestoInvestingAI`
ejecuta `py iniciar.py --multimodal` o `python3 iniciar.py --multimodal`.
Cierra el servidor anterior y recarga con **Ctrl + F5**.

Al abrir esta versión se migra una sola vez el valor antiguo de 200 ms a
150 ms. Otros tiempos personalizados se conservan. En **Cámara → Estabilidad y
pinza** puedes comprobar y ajustar la espera. La calibración, el radio, la voz
y el idioma no se restablecen.

El cierre progresivo ahora fija el objetivo antes de que el índice lo abandone.
Un enlace mantiene prioridad sobre el desplazamiento de la barra; el arrastre
solo se habilita desde superficies no clicables, no desde un botón.

Consulta [Cambios de esta entrega](CAMBIOS_CLIC_150MS.md),
[Validación actual](docs/VALIDACION_CLIC_150MS.md) y
[Bitácora actualizada](BITACORA_PROMPTS_Y_DECLARACION_IA.md).
La guía de cámara se ha actualizado. Las notas de versiones anteriores que siguen
son históricas: sus descripciones antiguas de la pinza no sustituyen estas instrucciones.

---

# Actualizacion de idiomas y bitacora de IA - 2026-12-03

El selector de **Configuracion / Settings** actualiza ahora la interfaz comun,
los textos dinamicos, las graficas y los paneles independientes de voz y camara.
La preferencia se guarda y se comparte con el contenedor multimodal.

**Inicio:** `py iniciar.py --multimodal` en Windows o
`python3 iniciar.py --multimodal` en macOS/Linux. Extraer el ZIP completo en una
carpeta nueva, cerrar el servidor anterior y recargar con **Ctrl + F5**.
No abrir los HTML mediante `file://`. Si hay una PWA instalada, cerrarla y volver
a abrirla despues de cargar esta version en el navegador; se actualizo su cache.

**Documentacion de esta entrega:**
- [Cambios y uso de idiomas](CAMBIOS_IDIOMAS.md).
- [Bitacora de prompts y declaracion de uso de IA](BITACORA_PROMPTS_Y_DECLARACION_IA.md).
- [Validacion y limites](docs/VALIDACION_IDIOMAS.md).

Los 14 JSON de datos son identicos a los del ZIP recibido. Los nombres comerciales,
tickers, identificadores y cantidades no se traducen ni se convierten.
Arabe, japones y quechua conservan la advertencia de traduccion en borrador:
requieren revision linguistica humana. La voz solo se reproduce cuando el equipo
ofrece una voz compatible; de lo contrario se conserva el texto y se informa.

---

## Notas de versiones anteriores (historial conservado)

# Asistente de voz y cámara independientes · v3.1

Esta revisión separa la lectura y el control gestual en **dos paneles con accesos
propios**, y cambia el clic al movimiento del **pulgar respecto a la palma**.

**Clic:** mantén el índice arriba y los otros tres dedos doblados. Abre el pulgar,
ciérralo hacia la palma y reábrelo. Se ejecuta un clic al soltar. No se usa la
pinza pulgar-índice. Para arrastrar, mantén el pulgar cerrado y mueve la mano.
El zoom continúa con los mismos índice y medio de una sola mano.

**Inicio directo:** `py iniciar.py --multimodal` (Windows) o
`python3 iniciar.py --multimodal` (macOS/Linux). También puedes abrir
`INICIAR_MULTIMODAL_WINDOWS.bat`. Desde las pantallas normales hay botones separados
**Asistente de voz** y **Cámara**. Abrir un panel no activa sus dispositivos;
minimizarlo no apaga la función. En móvil los paneles se alternan sin interrumpir
las modalidades ya activadas.

Los 14 JSON de datos, la lógica financiera, el lector de texto y el controlador
de gráficas permanecen iguales a los de la entrega anterior. Se conservan los
límites horizontales, ajuste vertical y sincronización de las gráficas.

**Recursos de cámara:** el ZIP no incluye los binarios de MediaPipe. Por defecto
se descargan de jsDelivr/Google al activar la cámara. Para instalarlos localmente,
ejecuta `py preparar_camara.py` (o `python3 preparar_camara.py`) con Internet.
No hacen falta npm, claves API ni base de datos. Las voces dependen del dispositivo.

Consulta `GUIA_CAMARA_Y_VOZ.md`, `CAMBIOS_PANEL_Y_PULGAR.md` y
`docs/VALIDACION_PANEL_Y_PULGAR.md`. Las pruebas automatizadas no sustituyen una
verificación local de la cámara, la inferencia del modelo y la voz audible.

---


</details>
