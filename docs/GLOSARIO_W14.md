# Glosario único de rótulos — Semana 14

## Alcance

Este glosario fija un único rótulo visible y estable por concepto en la rama `Rodro`. Debe aplicarse de forma uniforme en menús, atributos `<title>`, encabezados `<h1>`, botones, ayudas y claves de `locales/*.json`. Los nombres internos de archivos, clases, variables y rutas no se renombran por este documento.

## Convención bilingüe

| Concepto | Español (ES-PE) | English (EN-US) |
|---|---|---|
| Dashboard / Panel | **Panel** | **Dashboard** |
| Vigilancia | **Vigilancia** | **Watchlist** |
| Operación simulada | **Operación simulada** | **Simulated trading** |
| Ranking simulado | **Ranking simulado** | **Simulated ranking** |
| Clasificación SUBE/BAJA | **Clasificación SUBE/BAJA** | **UP/DOWN classification** |
| Regresión a 30 sesiones | **Regresión a 30 sesiones** | **30-session regression** |
| Recomendaciones | **Recomendaciones** | **Recommendations** |
| Optimizador de cartera | **Optimizador de cartera** | **Portfolio optimizer** |
| Portafolios en 3 niveles | **Portafolios en 3 niveles** | **Three-tier portfolios** |
| Backtesting | **Backtesting** | **Backtesting** |
| Banda p10–p90 | **Banda p10–p90** | **p10–p90 band** |
| Sesión bursátil | **Sesión bursátil** | **Trading session** |

## Glosario de conceptos

| Concepto | Rótulo obligatorio | Definición conceptual | Contexto visible |
|---|---|---|---|
| Panel | Panel | Vista principal del universo de activos, cotizaciones sintéticas, pulso del mercado y navegación a los módulos. | `index.html`, menú y ayuda |
| Vigilancia | Vigilancia | Lista personal de activos y alertas de precio administradas en el navegador. | `watchlist.html` y perfil |
| Operación simulada | Operación simulada | Compra y venta con efectivo, posiciones y comisiones virtuales; nunca ejecuta dinero real. | `trading.html` y recibos de orden |
| Ranking simulado | Ranking simulado | Clasificación ilustrativa de participantes ficticios y cuenta local educativa. | `leaderboard.html` |
| Clasificación SUBE/BAJA | Clasificación SUBE/BAJA | Predicción binaria a 30 sesiones: SUBE si el precio proyectado supera el actual; BAJA en caso contrario. | `clasificacion.html` |
| Regresión a 30 sesiones | Regresión a 30 sesiones | Pronóstico multimodelo de 30 sesiones con mediana del ensamble y banda p10–p90. | `regresion.html` |
| Recomendaciones | Recomendaciones | Explicación accionable derivada de señales, reglas y nivel de riesgo; debe declarar conflictos y limitaciones. | Módulo conceptual; hoy no existe una página dedicada |
| Optimizador de cartera | Optimizador de cartera | Exploración de combinaciones Markowitz/NSGA-II bajo riesgo, retorno y restricciones sintéticas. | `optimizador.html` |
| Portafolios en 3 niveles | Portafolios en 3 niveles | Carteras Conservador, Moderado y Agresivo con pesos, razones y señales asociadas. | `portafolios.html` |
| Backtesting | Backtesting | Evaluación walk-forward sobre historia sintética, con curva, rebalanceos, métricas y drawdown. | `backtesting.html` |
| Banda p10–p90 | Banda p10–p90 | Intervalo empírico entre percentiles 10 y 90 de las proyecciones del ensamble. | Regresión y ayuda |
| Sesión bursátil | Sesión bursátil | Observación cronológica de precio OHLCV en la serie sintética; no equivale necesariamente a un día calendario. | Gráficos, rangos e historial |

## Rótulo de línea base resuelto

En español se adopta exclusivamente **“Regresión a 30 sesiones”** y en inglés **“30-session regression”**. Ya no se admite “Regresión 30 días”, “Regresión de precios a 30 sesiones”, “30-día”, ni variantes equivalentes en menús, títulos o ayuda.

## Tabla de auditoría

La siguiente tabla enumera exactamente los archivos fuente de la rama `Rodro` encontrados con rótulos antiguos o inconsistentes. Los archivos de documentación y QA no se incluyen.

| Archivo | Rótulo o variante encontrada | Rótulo estándar a aplicar |
|---|---|---|
| `index.html` | “Panorama de mercado”, “Mi watchlist”, “watchlist” | ES: “Panel”; “Vigilancia” / “Mi Vigilancia” |
| `watchlist.html` | “Tu lista de seguimiento”, “Watchlist” en metadatos y nombres internos visibles | ES: “Vigilancia”; EN: “Watchlist” |
| `trading.html` | “Centro de operaciones”, “Trading simulado”, “Cuenta de trading” | ES: “Operación simulada”; conservar el sello visible |
| `leaderboard.html` | “Liga de inversores”, “Leaderboard”, “Clasificación general”, “Ir a Trading” | ES: “Ranking simulado” y “Operación simulada” |
| `clasificacion.html` | “Ver regresión” | ES: “Ver Regresión a 30 sesiones” |
| `regresion.html` | “Regresión de precios a 30 sesiones” | ES: “Regresión a 30 sesiones” |
| `ayuda.html` | “Dashboard y Watchlist”, “Vigilancia…” sin rótulo uniforme | “Panel y Vigilancia”; usar el glosario bilingüe |
| `js/premium-shell.js` | “Panorama de mercado”, “Tu lista de seguimiento”, “Centro de operaciones”, “Liga de inversores”, “Trading”, “Leaderboard”, “Regresión”, “Watchlist” | Sustituir por los rótulos únicos del glosario |
| `js/common.js` | Claves visibles resueltas por `nav_watch`, `nav_trade`, `nav_lead` y `nav_reg` | Las claves pueden mantenerse; sus valores deben usar Vigilancia, Operación simulada, Ranking simulado y Regresión a 30 sesiones |
| `js/dashboard.js` | “watchlist”, “Mi watchlist” | “Vigilancia” / “Mi Vigilancia” |
| `js/watchlist-pro.js` | “watchlist” y “lista de seguimiento” | “Vigilancia” |
| `js/trading-pro.js` | “Mi watchlist”, “Trading” implícito | “Mi Vigilancia” y “Operación simulada” |
| `js/clasificacion.js` | URL a “Ver regresión” | “Ver Regresión a 30 sesiones” |
| `js/regresion.js` | Comentarios y CTA con “Regresión” / “Proyecciones a 30 sesiones” | “Regresión a 30 sesiones” |
| `locales/es-PE.json` | `nav_dash`, `nav_watch`, `nav_trade`, `nav_lead`, `nav_reg`, `trade_title`, `lead_title`, `watch_title`, `view_regression`, `reg_title` tienen rótulos antiguos o variantes | Aplicar los rótulos únicos ES del glosario |
| `locales/en-US.json` | `nav_dash`, `nav_watch`, `nav_trade`, `nav_lead`, `trade_title`, `lead_title`, `watch_title`, `view_regression`, `reg_title` usan nombres antiguos o variantes | Aplicar Dashboard/Watchlist/Simulated trading/Simulated ranking/30-session regression según corresponda |
| `locales/qu-PE.json` | Valores visibles asociados a `nav_watch`, `nav_trade`, `nav_lead` y módulos derivados | Traducir o adaptar con el significado de Vigilancia, Operación simulada y Ranking simulado |
| `locales/ar-EG.json` | Valores visibles asociados a Vigilancia/Watchlist y módulos de operación/ranking | Aplicar traducciones coherentes con Vigilancia, Operación simulada y Ranking simulado |
| `locales/ja-JP.json` | Valores visibles asociados a Dashboard/Watchlist/Trading/Leaderboard y regresión | Aplicar equivalentes únicos japoneses de Panel, Vigilancia, Operación simulada, Ranking simulado y 30-session regression |
