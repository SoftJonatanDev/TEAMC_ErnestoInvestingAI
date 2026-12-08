# Guía de cámara y voz · 4 de diciembre de 2026
## 1. Abrir el espacio de trabajo

Extrae el ZIP completo. Desde la carpeta `TEAMC_ErnestoInvestingAI`, ejecuta:

```powershell
py iniciar.py --multimodal
```

En macOS/Linux sustituye `py` por `python3`. El iniciador abre `interaccion.html`
en el servidor local. Deja la terminal abierta. En Windows también se incluye
`INICIAR_MULTIMODAL_WINDOWS.bat`.

Puedes continuar con el inicio tradicional (`py iniciar.py`) y pulsar **Asistente de voz** o **Cámara** en cualquier pantalla. Cada botón
abre exclusivamente el panel de su herramienta, sin activarla. Ningún recurso de seguimiento se carga ni se pide
permiso hasta activar la cámara. El asistente de voz funciona por separado.

La aplicación se muestra en un marco del mismo origen dentro del espacio de
asistencia. Así, al cambiar de módulo no se recrea el seguimiento ni se solicita
otra cámara. Al recargar o cerrar el espacio, ambos controles vuelven apagados.

### Paneles independientes

El **Asistente de voz** y el **Control por cámara** son dos paneles distintos,
con accesos, ajustes y botones de cerrar propios. No comparten pestañas.
En escritorio puedes mantener ambos abiertos. En pantallas estrechas se muestra
uno cada vez, pero cambiar de panel no apaga ni reinicia los servicios activos.

**Abrir o minimizar un panel no activa ni desactiva la función.** Usa
**Activar / Desactivar voz**, **Activar / Apagar cámara**, o la parada general.
Los indicadores inferiores permiten comprobar qué sigue encendido aunque el panel
esté minimizado. La guía de gestos está dentro del panel de cámara.

Esto no crea pestañas nuevas en el navegador: ambas modalidades siguen trabajando
sobre la misma aplicación. La regla de privacidad al ocultar la pestaña del
navegador (apagar la cámara) se mantiene.

## 2. Preparar los recursos de seguimiento

El ZIP contiene el código de integración, no los binarios de MediaPipe. Por defecto
se utiliza `@mediapipe/tasks-vision@0.10.21` y el modelo `hand_landmarker/float16/1`
desde jsDelivr y Google. La cámara necesita conexión para cargar esos recursos;
no se garantiza funcionamiento offline a partir de la caché.

Para una demostración sin Internet, instala los recursos **antes**, con conexión:

```powershell
py preparar_camara.py
py preparar_camara.py --verify
py iniciar.py --multimodal
```

El instalador usa exclusivamente la biblioteca estándar de Python. Descarga JS,
WASM, modelo y licencia; valida formatos y registra tamaños, origen y SHA-256.
Solo cambia `vendor/mediapipe/sources.json` a `local` después de completar la
instalación. Los hashes sirven para comprobar cambios posteriores, no como una
firma del proveedor. `--force` vuelve a descargar los recursos. Si la descarga
falla, corrige la conexión y repite el comando; no modifiques archivos a mano.

El resto de la plataforma, sus gráficas y los datos ya son locales. No se requiere
cuenta, clave API, npm ni un servidor de inteligencia artificial.

## 3. Activar y calibrar la mano

Abre el panel independiente **Cámara**, pulsa **Activar cámara** con el ratón o teclado y
acepta el permiso del navegador. No se solicita micrófono. El permiso del
navegador no se puede aceptar mediante el cursor de la propia página.

Muestra una sola mano completa, orientada hacia la cámara y bien iluminada,
con un fondo poco recargado. Dobla los dedos que no utilices. Extiende el índice
hasta que aparezca el cursor. El modelo busca una mano; no se deben alternar
varias personas o manos durante un gesto.

En **Calibrar área**, marca dos posiciones cómodas de tu espacio de movimiento:
superior izquierda e inferior derecha. Mantén el índice estable aproximadamente
un segundo en cada una o utiliza el botón de captura. No debes tocar las esquinas
físicas de la pantalla. Solo se guardan cuatro coordenadas, no imágenes.
Restablecer elimina esa calibración personalizada. Cambiar la vista espejo también
la restablece para evitar invertir el control accidentalmente.

Menor **Respuesta del cursor** produce más suavizado. **Sensibilidad al apuntar**
empieza en **2.0x**: duplica el desplazamiento objetivo por el mismo movimiento
del dedo, alrededor del centro calibrado y antes de aplicar el suavizado y los
límites de pantalla. **Sensibilidad de desplazamiento y zoom** es independiente
y conserva su valor anterior. Ratón y teclado siguen disponibles; el movimiento
real del ratón tiene prioridad temporal frente a los gestos.

## 4. Gestos implementados

| Postura / movimiento | Acción |
|---|---|
| Solo índice extendido | Mover el cursor estabilizado. |
| Índice arriba + pulgar abierto y cerrado hacia la palma durante 150 ms | Un clic con el pulgar aún cerrado. Abrir solo prepara el siguiente gesto. |
| Índice arriba + pulgar cerrado hacia la palma, mantener y mover | Arrastrar una gráfica, un deslizador o el contenido. Reabrir el pulgar para soltar, sin otro clic. |
| Índice y medio extendidos, mover juntos verticalmente | Desplazar página o panel. |
| Los mismos índice y medio, mover juntos horizontalmente sobre una gráfica | Desplazar la ventana de datos. |
| Separar esos mismos índice y medio sobre la gráfica | Acercar la gráfica. |
| Acercar esos mismos índice y medio | Alejar la gráfica. |
| Índice estable un segundo tras una pausa | Reanudar los gestos. |

### Gestos retirados

La pinza entre las puntas del índice y el pulgar ya no hace clic, no inicia
arrastre ni activa una espera. La palma abierta y el puño cerrado tampoco
ejecutan comandos: no pausan la cámara ni detienen la voz.

Para pausar usa **Pausar gestos**, para detener la lectura usa **Detener**
en el asistente. Se conservan **Esc**, la parada general y la reanudación
mediante el botón o manteniendo un índice un segundo tras una pausa manual.
Una postura incompatible con un clic o arrastre pendiente lo libera por
seguridad; no es una orden de puño ni tiene efectos sobre la voz.

### Cursor estabilizado y preferencias

En **Cámara → Estabilidad y clic**, ajusta el radio móvil de tolerancia
(14 px al inicio; de 0 a 40 px). Dentro de él, los movimientos pequeños no desplazan
el cursor. Al salir, el cursor avanza suavemente y el radio lo acompaña. Cero
desactiva el radio. También se aplica durante los arrastres gestuales.

El suavizado adaptativo está activado inicialmente. Conservas el ajuste de
**Respuesta del cursor**, la opción de mostrar el radio y la espera del clic con pulgar
entre **150 y 800 ms**. **Restablecer estabilidad** recupera 2x al apuntar, 14 px de radio y 150 ms de espera, sin
borrar cuenta virtual, idioma, voz ni calibración. Las preferencias se guardan
en el navegador.

Al actualizar, el ajuste nuevo de apuntado comienza en 2x. La espera que antes
compartían ambos gestos se conserva como **Espera del clic con pulgar**;
se respeta un valor personalizado mayor de 150 ms. El ajuste de pinza se
retira. No se borra calibración, radio, idioma ni voz. La migración no vuelve a
duplicar la sensibilidad en futuras cargas: un cambio manual posterior persiste.

### Clic con el pulgar hacia la palma

Mantén el índice extendido y los dedos medio, anular y meñique doblados. Señala el botón con el pulgar abierto; después ciérralo hacia la palma y mantenlo cerrado durante la espera configurada (**150 ms** inicialmente). **El clic ocurre mientras el pulgar está cerrado: no hay que reabrirlo para activarlo.**

El movimiento reconocido de cierre conserva el último cursor estabilizado y el elemento original. Durante la espera no se mueve el cursor ni se desplaza la barra lateral. Mantener el cierre tras el clic no repite la acción. Abrir prepara el siguiente gesto; no genera otro clic.

El acercamiento anticipado se reconoce por el movimiento del pulgar hacia la palma, no por juntar las puntas. El contacto de puntas queda excluido como clic. La posición estabilizada y el objetivo se conservan durante el cierre válido.

Sobre el fondo, una gráfica sin punto seleccionable o un deslizador, mantener el cierre habilita arrastre tras la espera. El origen se reinicia para evitar saltos por el movimiento usado al cerrar. Reabrir termina el arrastre. Los puntos seleccionables del Optimizador siguen respondiendo al clic; el resto de la gráfica sigue siendo arrastrable.

Si abres antes de la espera, bajas el índice, pierdes seguimiento, cambias a otra postura o pausas el control, la pulsación pendiente se cancela. Un control que desaparece o se deshabilita no recibe el clic. Aparecer con el pulgar cerrado no basta: primero debe reconocerse la postura abierta.

La vista previa indica si el pulgar está abierto, cerrado o en transición, y el anillo muestra la espera. Esta depende de la siguiente detección válida; 150 ms no significa una latencia física idéntica en todas las cámaras.

Para pasar de scroll a zoom, o de zoom a desplazamiento, **vuelve primero a un
solo índice**. La primera variación clara bloquea el tipo de gesto mientras sigues
mostrando dos dedos. De esta forma no se desplaza y amplía una gráfica a la vez.

Se utiliza la distancia entre las puntas del índice y el medio normalizada por
el tamaño de la palma, preferentemente con coordenadas 3D del modelo. Esto reduce
la confusión por acercar toda la mano, pero no elimina los errores de perspectiva,
oclusiones o detección. Mantén una distancia y orientación cómodas y estables.

El zoom actúa sobre la gráfica, no sobre el navegador. Se conserva su ventana
mínima y máxima, el tope horizontal y el ajuste vertical automático. Capital y
drawdown continúan sincronizados. No se agregan ni cambian datos financieros.

Al perder la mano, se cancela cualquier clic pendiente; no se ejecuta al reaparecer.
Para seleccionar un punto del Optimizador, apúntalo con el índice y mantén el pulgar cerrado hacia la palma durante la espera. El clic ocurre antes de reabrir. La superficie sin punto seleccionable conserva el arrastre.

## 5. Formularios y confirmaciones

Un clic gestual en un selector abre una lista grande de opciones. Un clic gestual
en un campo editable abre un teclado virtual alfanumérico o numérico. Al aplicar
se ejecutan los mismos eventos y validaciones del formulario original. Las
contraseñas y los selectores de archivo requieren entrada convencional.

Las órdenes conservan la revisión previa: llenar el formulario o leerlo no opera.
Para pulsar **Confirmar** mediante gestos se exigen dos cierres del pulgar separados por una reapertura sobre
el mismo botón dentro de seis segundos. La primera muestra un aviso; la segunda hace
el clic normal, sin saltarse saldo, cantidad, comisión ni validaciones. Con ratón
se conserva el flujo original. **La parada de cámara y voz siempre es inmediata**.

## 6. Lector contextual

En el panel **Asistente de voz**, pulsa **Activar voz** con ratón o teclado al menos la primera vez
para satisfacer las restricciones de audio del navegador. No hay escucha de voz,
reconocimiento de comandos, micrófono, chat remoto ni respuestas generativas.
Es un lector y resumidor determinista de la propia interfaz.

Puedes preparar un resumen de pantalla, leer su contenido principal completo,
leer una selección de texto o el último elemento apuntado, y describir una gráfica.
El desplegable de gráficas permite elegir capital o drawdown, por ejemplo. Las
descripciones usan las series visibles, los filtros vigentes y el tramo que estás
mirando; no extraen cifras del dibujo ni inventan resultados.

**Leer al señalar** es opcional: mantener el índice o ratón dos segundos sobre un
elemento inicia su lectura, no hace clic. Mantenerse sobre él no repite
indefinidamente la lectura. Al moverte a otro elemento se inicia otra espera.
También hay opciones independientes para leer al cambiar de módulo y anunciar
confirmaciones/alertas. No se anuncian todas las oscilaciones de precio.

El texto es una instantánea del momento de solicitar la lectura. Si cambias un
filtro o un precio mientras habla, solicita un resumen nuevo. Una notificación
no interrumpe una lectura ya activa. El panel muestra la transcripción aunque no
haya una voz disponible o el navegador bloquee el audio.

En las preferencias puedes elegir voz, velocidad, tono y volumen. Por defecto
solo son elegibles voces marcadas como locales por el navegador. Si no hay una
voz española local, instala una voz en tu sistema o permite expresamente voces
remotas: **estas pueden enviar el texto al proveedor**. No todas las voces
respetan tono/velocidad igual. La compatibilidad y calidad dependen del dispositivo.
El lector complementa, no reemplaza, los lectores de pantalla habituales.

## 7. Seguridad y privacidad operativa

Cámara y voz comienzan apagadas. No se guardan fotografías ni vídeo. La inferencia
de manos ocurre en el navegador; la red se utiliza para recursos descargables,
no para enviar fotogramas. El instalador tampoco abre la cámara.

Ocultar la vista previa **no apaga la cámara**. El botón de la barra sigue marcado.
En cambio, ocultar la pestaña, salir del espacio, apagar la cámara o pulsar la
parada libera el flujo. Volver a la pestaña no lo reactiva automáticamente.
Solo se persisten preferencias y calibración, no el permiso ni el estado encendido.

Atajos: **Esc** detiene la lectura, cierra el panel emergente y pausa gestos;
**Alt + Mayús + A** abre el asistente; **Alt + Mayús + C** abre el panel de cámara sin encenderla.
La parada de la barra inferior apaga cámara y voz. El botón de salir vuelve a
la página tradicional y libera los recursos.

## 8. Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| No solicita permiso | Abrir mediante `iniciar.py` en localhost/127.0.0.1 o HTTPS. No usar `file://`. |
| Permiso denegado | Ajustar los permisos de cámara del sitio y volver a activarla. |
| Cámara ocupada | Cerrar otras aplicaciones que la usen y comprobar permisos del sistema. |
| No carga el seguimiento | Comprobar Internet, bloqueo de CDN/proxy o ejecutar `preparar_camara.py`. |
| Modelo local incompleto | Ejecutar `preparar_camara.py --verify`; reinstalar con `--force` si corresponde. |
| No aparece el cursor | Mostrar mano completa, extender solo índice, mejorar luz y calibrar. |
| No reconoce el clic | Mantener el índice extendido, doblar los otros tres dedos y abrir el pulgar hacia un lado antes de cerrarlo hacia la palma. Mantener el cierre durante la espera: no hace falta reabrir para el clic. Reabrir prepara el siguiente gesto. Mirar el indicador. |
| Se mueve a saltos | Ajustar el radio de tolerancia y la Respuesta del cursor; evitar contraluz y fondo complejo. |
| Confunde zoom y scroll | Volver al índice y comenzar el nuevo gesto con claridad; mantener estable la distancia a la cámara. |
| No hay voz | Activarla con ratón, revisar volumen y voces del sistema; consultar el aviso del panel. |
| El modelo va lento | Cerrar aplicaciones pesadas; se usa un worker y un fallback de CPU, pero el rendimiento varía. |
| Cambios no aparecen | Recargar con Ctrl+F5 y comprobar que se extrajo todo el ZIP en una carpeta nueva. |

Este control es de la página web, no del escritorio ni del sistema operativo. No
se certifica compatibilidad con todos los navegadores, dispositivos, pantallas
táctiles o configuraciones corporativas. Verifica la cámara, precisión, permisos y
audio en el equipo de la demostración antes de presentarlo.


## 9. Validación de esta revisión

Consulta `docs/VALIDACION_PANEL_Y_PULGAR.md` y `CAMBIOS_PANEL_Y_PULGAR.md`.
Las pruebas de geometría emplean coordenadas sintéticas; las de dispositivos
usan dobles controlados. No prueban la exactitud del modelo con una cámara
física ni la voz audible de tu equipo. La detección puede fallar con oclusiones,
contraluz, manos de perfil o movimientos demasiado rápidos. Conserva ratón y
teclado como alternativa.


La evidencia actual está en `docs/VALIDACION_APUNTADO_2X.md`. `docs/VALIDACION_CLIC_PULGAR.md` es histórico. `docs/VALIDACION_CLIC_150MS.md` corresponde a la entrega anterior. La entrega inicial del estabilizador está documentada en `docs/VALIDACION_GESTOS_200MS.md`. Las validaciones de versiones anteriores son históricas.
