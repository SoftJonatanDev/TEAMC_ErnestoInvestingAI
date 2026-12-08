const CACHE = 'ernesto-investing-ai-pointing2x-thumbonly-20261204-v6';
const BASE = new URL('./', self.location);

function offlineResponse() {
  return new Response('Sin conexión', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

const PAGES = [
  'index.html','watchlist.html','trading.html','leaderboard.html',
  'clasificacion.html','regresion.html','recomendaciones.html',
  'optimizador.html','portafolios.html','backtesting.html',
  'perfil.html','configuracion.html','ayuda.html','acerca.html','interaccion.html'
];
const STATIC = [
  'css/styles.css','css/premium.css','css/multimodal.css','css/i18n.css',
  'js/i18n-ui.js','js/i18n-host.js','locales/ui.json',
  'js/multimodal/reader.js','js/multimodal/host.js','js/multimodal/camera.js',
  'js/multimodal/gesture-engine.js','js/multimodal/input-bridge.js',
  'js/multimodal/hand-worker.js','vendor/mediapipe/sources.json',
  'js/common.js','js/premium-shell.js','js/ui.js','js/i18n.js',
  'js/market.js','js/dashboard.js','js/watchlist-pro.js','js/trading-pro.js',
  'js/league.js','js/clasificacion.js','js/regresion.js',
  'js/recomendaciones.js','js/optimizador.js','js/portafolios.js',
  'js/backtesting.js','js/cuenta.js','js/chart-bridge.js',
  'vendor/plotly.min.js',
  'js/chart-viewport.js','js/financial-chart.js','js/multimodal/launcher.js',
  'assets/favicon.svg','manifest.webmanifest'
];
const LOCALES = ['es-PE','en-US','ar-EG','ja-JP','qu-PE'];
const DATA = [
  '01_universo_tickers.json','02_precios_sinteticos_504d.json',
  '03_ohlcv_sintetico_120d.json','04_matriz_correlacion_covarianza.json',
  '05_clasificadores_binarios.json','06_regresores_precio_30d.json',
  '07_optimizador_markowitz_nsga.json','08_portafolios_3_niveles_riesgo.json',
  '09_backtesting_portafolios.json','10_dashboard_mercado.json',
  '11_watchlist_alertas_portafolio_demo.json','12_leaderboard_liga.json',
  '13_patrones_y_parametros.json','14_ohlcv_sintetico_504d.json'
];

function url(path) {
  return new URL(path, BASE).href;
}

self.addEventListener('install', event => {
  const precache = [
    ...PAGES.map(url),
    ...STATIC.map(url),
    ...LOCALES.map(code => url('locales/' + code + '.json')),
    ...DATA.map(file => url('data/' + file))
  ];
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(precache)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('ernesto-investing-ai-') && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(event.request,copy)); }
      return response;
    }).catch(async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(event.request) || await cache.match(event.request,{ignoreSearch:true}) || await cache.match(url('index.html')) || offlineResponse();
    }));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached || offlineResponse());
      return cached || network;
    })
  );
});
