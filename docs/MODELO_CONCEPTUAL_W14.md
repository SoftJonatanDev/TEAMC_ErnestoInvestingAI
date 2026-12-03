# Modelo conceptual — Semana 14

Este documento describe el modelo observado en la rama `Rodro`. El diagrama PlantUML asociado es [01_modelo_conceptual_clases.puml]

## 1. Objetos, atributos, operaciones y relaciones

| Objeto | Atributos observados | Operaciones reales/derivadas | Relaciones y multiplicidades |
|---|---|---|---|
| ActivoFinanciero | `ticker`, `nombre`, `grupo`, `sector`, `ultimo`, `var_1d_pct`, `var_5d_pct`, `var_1m_pct`, `var_3m_pct`, `volatilidad_anual_pct`, `beta_vs_SPY`, `volumen` | `quote(ticker)`, `series(ticker)`, selección y consulta de cotización | 1 activo ofrece 504 sesiones bursátiles; pertenece 0..* veces a Vigilancia; tiene 18 predicciones direccionales, 1 proyección de regresión, 0..* recomendaciones y 0..* órdenes |
| SesionBursatil | `fecha`, `apertura/O`, `máximo/H`, `mínimo/L`, `cierre/C`, `volumen/V` | `at(ticker, paso)`, acceso a la serie histórica y generación suavizada de una cotización | 504 sesiones por activo en el dataset principal de OHLCV |
| ListaVigilancia | lista persistida `eia_watch` de tickers | `agregar`, `quitar`, `contiene`, `listar`; persiste en `localStorage` | 1 PerfilConfiguracion administra 1 lista; la lista contiene 0..* ActivoFinanciero |
| AlertaPrecio | `id`, `ticker`, `tipo`, `umbral`, `activa`, `createdAt`, `triggeredAt` | `crear`, `activarPausar`, `eliminar`, `verificar` | 1 activo dispara 0..* alertas |
| PrediccionDireccional | `modelo`, `familia`, `prob_sube`, `senal`, `votos_sube`, `votos_baja`, `prob_media`, `consenso`, `confianza` | `calcularProbabilidad`, `clasificar`, `consensuar` | 1 activo tiene exactamente 18 predicciones (ML/DL); una predicción puede alimentar 0..* recomendaciones |
| ProyeccionRegresion | `horizonte=30`, fechas, `ensamble_mediana`, `banda_p10`, `banda_p90`, `cono_volatilidad_inf/sup`, `retorno_proyectado_30d_pct` | `proyectar30`, `medianaEnDia30`, `bandaP10P90EnDia30` | 1 activo tiene exactamente 1 proyección actual; puede alimentar 0..* recomendaciones |
| RecomendacionExplicable | `regla`, `senalClasificacion`, `retornoRegresionPct`, `conflicto`, `explicacion`, `limitacion` | `generarRegla`, `explicarConflicto`, `seleccionarSenal` | 0..* por activo; puede depender de 1 predicción direccional y 1 proyección de regresión |
| PortafolioModelo | `nivel`, `origen`, `descripcion`, `restricciones`, retornos, volatilidad, Sharpe, CVaR, `pesos` | `optimizar`, `seleccionarNivel`, `llevarATrading` | 1 portafolio se compone de 1..* activos y posee 1 resultado de backtesting; 0..1 puede estar seleccionado por el perfil |
| ResultadoBacktesting | `metodo`, ventana, comisión, fechas, curva, rebalanceos, métricas, turnover, drawdown | `ejecutarWalkForward`, `calcularMetricas`, `explicarResultado` | 1 resultado pertenece exactamente a 1 PortafolioModelo |
| OrdenSimulada | `id`, `ticker`, `lado`, `cantidad`, `tipo`, `limite`, `createdAt`, estado, precio ejecutado, comisión | `placeOrder`, `validate`, `fill`, `cancelar`, `checkOrders` | 1 perfil registra 0..* órdenes; 1 activo puede ser objeto de 0..* órdenes |
| PerfilConfiguracion | `locale`, `timeZone`, `tema`, `pseudoLocalizacion`, preferencias locales | `setLocale`, `setTimeZone`, `setTheme`, `setPseudo`, `reset(all)` | 1 perfil administra 1 lista, selecciona 0..1 portafolio y registra 0..* órdenes |

### Relaciones principales

- `ActivoFinanciero` se observa a través de `SesionBursatil` con una asociación de 1 a 504 sesiones.
- `ListaVigilancia` es una colección persistida local que apunta a 0..* activos.
- `AlertaPrecio` pertenece a un activo y puede estar activa o haber sido alcanzada.
- `PrediccionDireccional` representa los 18 modelos por activo y conserva consenso y confianza.
- `ProyeccionRegresion` representa la ventana a 30 sesiones, mediana y banda p10–p90 por activo.
- `RecomendacionExplicable` es una entidad conceptual derivada de predicción, regresión y regla de riesgo; no existe aún como módulo independiente completo.
- `PortafolioModelo` contiene pesos de activos y mantiene relación 1:1 con un `ResultadoBacktesting`.
- `OrdenSimulada` mantiene una relación N:1 con `ActivoFinanciero` y N:1 con `PerfilConfiguracion`.

## 2. Matriz de los modelos de Norman

| Concepto clave | Modelo de diseño | Imagen del sistema | Modelo mental de las personas usuarias |
|---|---|---|---|
| Panel | Controla navegación, universo de activos y selección de ticker mediante componentes HTML/JS y datos sintéticos locales. | Pantalla principal con cotización, tabla, pulso, filtros y acciones de navegación/Operación simulada. | `sin evidencia` |
| Vigilancia | Lista persistida de tickers, alertas locales y eventos de Mercado; CRUD sin persistir deshacer. | Sección con activos seguidos, resumen, alertas, alta/baja y activación/pausa. | `sin evidencia` |
| Clasificación SUBE/BAJA | 18 modelos producen probabilidad y señal; el consenso se obtiene por votación sobre el activo. | Mapa de calor, consenso, KPI y enlace a la proyección; no existe un neutral. | `sin evidencia` |
| Regresión a 30 sesiones | 18 modelos generan una proyección de 30 sesiones; el ensamble usa mediana, p10 y p90. | Gráfico, mediana, banda de incertidumbre y tabla de resultados con sello sintético. | `sin evidencia` |
| Portafolios en 3 niveles | Tres modelos pesan activos bajo restricción de 25 % y métricas de retorno/riesgo. | Tarjetas Conservador, Moderado y Agresivo, detalle de pesos y enlace a Trading. | `sin evidencia` |

## 3. Diagnóstico rápido de brechas técnicas

- **Recomendaciones:** no existe una página o servicio independiente de Recomendaciones. Los rótulos “Recomendación” se sustituyen implícitamente por filtros de elegibilidad del optimizador y razones de composición en Portafolios. La matriz exige introducir una regla explícita y resolver conflictos entre la señal SUBE/BAJA y el retorno proyectado a 30 sesiones, mostrando ambas señales y una limitación antes de convertir una señal en sugerencia.
- **Estados de Mercado:** existe manejo global de error en `common.js`, además de estados vacíos específicos de tablas y gráficos. Mercado todavía no presenta de forma uniforme estados explícitos de carga, vacío y error para el índice, el gráfico y los indicadores; el cargador visual debe diferenciar datos pendientes, datos vacíos por filtro y fallos de JSON/red.
- **Vigilancia:** ya existen alta, eliminación y activación/pausa de alertas, alta/baja de activos y persistencia local. Faltan edición completa de alertas, deshacer visible tras eliminar/quitar, estados vacíos consistentes y presentación uniforme de fecha/hora local basada en la zona horaria seleccionada para `createdAt` y `triggeredAt`.
- **Operación simulada:** Trading ya tiene barra virtual, comisiones, confirmación y recibos que indican naturaleza simulada. Falta reforzar el mismo sello y el concepto único en menús, títulos, botones, exportaciones e idiomas, evitando “Trading” como rótulo principal.
- **History API:** existen llamadas `history.replaceState()` en Clasificación, Panel/Dashboard, Regresión y el host multimodal. Ya alcanza o supera cuatro módulos, pero el comportamiento debe auditarse por consistencia al cargar, cambiar ticker y volver atrás, conservando el origen de la URL y sin depender de API no disponible.
- **Aceleradores:** existe el acelerador global `Ctrl/Cmd+K`, Escape para cerrar navegación/modales y navegación por teclado adicional. Falta una ayuda consolidada y verificable de aceleradores, semántica uniforme de foco y cobertura sistemática en menús, tablas y controles.
- **PWA:** no se encontró `manifest.webmanifest`, service worker, ni instalación/offline de PWA. Deben incorporarse a la implementación únicamente en Paso 3, sin confundirlo con el almacenamiento local actual.
- **Localización:** conviven rótulos English/ES y variantes internas como “Trading”, “Leaderboard”, “Watchlist”, “Panorama de mercado”, “Tu lista de seguimiento” y “Proyecciones a 30 sesiones”. Debe aplicarse el glosario único sin modificar los datos financieros ni la línea base de 30 sesiones.
