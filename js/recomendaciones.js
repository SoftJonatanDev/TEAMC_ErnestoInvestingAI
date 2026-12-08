(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  let classification = null;
  let regression = null;
  let ticker = 'AAPL';

  function directionMedian(asset) {
    const median = asset.ensamble_mediana[29];
    const returnPct = asset.retorno_proyectado_30d_pct;
    return median >= asset.precio_ultimo && returnPct >= 0 ? 'SUBE' : 'BAJA';
  }

  function classificationDirection(assetPred) {
    const models = assetPred.modelos;
    const up = models.filter(m => m.senal === 'SUBE').length;
    const down = models.length - up;
    return up >= down ? 'SUBE' : 'BAJA';
  }

  function localTime() {
    const tz = EIA.timeZone();
    return new Intl.DateTimeFormat(EIA.lang(), { dateStyle: 'medium', timeStyle: 'short', timeZone: tz }).format(new Date());
  }

  function setUrl(mode) {
    try {
      const url = new URL(location.href);
      url.searchParams.set('ticker', ticker);
      url.searchParams.set('horizonte', '30');
      history[mode](null, '', url);
    } catch (_) {}
  }

  function decisions() {
    try { return JSON.parse(localStorage.getItem('eia_recommendation_decisions') || '{}'); }
    catch (_) { return {}; }
  }

  function saveDecision(action) {
    const all = decisions();
    all[ticker] = { action, time: new Date().toISOString(), localTime: localTime() };
    localStorage.setItem('eia_recommendation_decisions', JSON.stringify(all));
  }

  function renderStatus() {
    const decision = decisions()[ticker];
    $('#recommendation-status').textContent = decision
      ? `${decision.action === 'accepted' ? 'Aceptada' : 'Descartada'} · ${new Intl.DateTimeFormat(EIA.lang(),{dateStyle:'medium',timeStyle:'short',timeZone:EIA.timeZone()}).format(new Date(decision.time))}`
      : 'Sin decisión persistida.';
  }

  function render() {
    const c = classification.predicciones[ticker];
    const r = regression.predicciones[ticker];
    if (!c || !r) {
      $('#recommendation-error').textContent = 'No hay datos suficientes para el activo seleccionado.';
      $('#recommendation-error').hidden = false;
      $('#recommendation-content').hidden = true;
      return;
    }
    $('#recommendation-error').hidden = true;
    $('#recommendation-loading').hidden = true;
    $('#recommendation-content').hidden = false;
    const classDir = classificationDirection(c);
    const medianDir = directionMedian(r);
    const conflict = classDir !== medianDir;
    const bandLow = r.banda_p10[29];
    const bandHigh = r.banda_p90[29];
    $('#recommendation-summary').innerHTML =
      `<article class="metric-card"><div class="metric-top"><span>Clasificación SUBE/BAJA</span></div><div class="metric-value ${classDir === 'SUBE' ? 'up' : 'dn'}">${classDir}</div><div class="metric-bottom">${c.votos_sube} SUBE · ${c.votos_baja} BAJA</div></article>` +
      `<article class="metric-card"><div class="metric-top"><span>Regresión a 30 sesiones</span></div><div class="metric-value ${medianDir === 'SUBE' ? 'up' : 'dn'}">${medianDir}</div><div class="metric-bottom">${UI.pct(r.retorno_proyectado_30d_pct)}</div></article>` +
      `<article class="metric-card"><div class="metric-top"><span>Banda p10–p90</span></div><div class="metric-value">${UI.money(bandLow)} – ${UI.money(bandHigh)}</div><div class="metric-bottom">Horizonte: 30 sesiones bursátiles</div></article>`;

    const alert = $('#conflict-alert');
    alert.hidden = !conflict;
    alert.innerHTML = conflict
      ? `<strong>Señales en conflicto</strong><p>Clasificación SUBE/BAJA indica <strong>${classDir}</strong>, mientras la mediana de Regresión a 30 sesiones indica <strong>${medianDir}</strong>. Ambas señales se muestran sin ocultar la contradicción.</p>`
      : `<strong>Señales coincidentes</strong><p>Clasificación SUBE/BAJA y la mediana de Regresión a 30 sesiones indican <strong>${classDir}</strong>.</p>`;

    $('#recommendation-rule').textContent = `Para ${ticker}: considerar atención cuando la Clasificación SUBE/BAJA sea SUBE y la mediana de Regresión a 30 sesiones sea positiva; mostrar cautela si existe conflicto o si la banda p10–p90 incluye escenarios opuestos.`;
    $('#recommendation-limit').textContent = 'Limitación estadística: los datos son sintéticos y las predicciones no garantizan resultados futuros. Confianza baja, señales cercanas al empate o una banda p10–p90 amplia requieren interpretar incertidumbre y no constituye asesoría de inversión.';
    renderStatus();
  }

  window.init = async function () {
    window.onLocale=render;
    try {
      [classification, regression] = await Promise.all([
        loadJSON('05_clasificadores_binarios.json'),
        loadJSON('06_regresores_precio_30d.json')
      ]);
      const tickers = Object.keys(classification.predicciones).filter(t => regression.predicciones[t]);
      $('#recommendation-ticker').innerHTML = tickers.map(t => `<option value="${t}">${t}</option>`).join('');
      const params = new URLSearchParams(location.search);
      const requested = (params.get('ticker') || EIA.ticker() || tickers[0]).toUpperCase();
      ticker = tickers.includes(requested) ? requested : tickers[0];
      $('#recommendation-ticker').value = ticker;
      setUrl('replaceState');
      $('#recommendation-ticker').onchange = () => { ticker = $('#recommendation-ticker').value; EIA.setTicker(ticker); setUrl('pushState'); render(); };
      $('#recommendation-accept').onclick = () => { saveDecision('accepted'); renderStatus(); };
      $('#recommendation-discard').onclick = () => { saveDecision('discarded'); renderStatus(); };
      window.addEventListener('popstate', () => {
        const p = new URLSearchParams(location.search);
        const t = (p.get('ticker') || '').toUpperCase();
        if (tickers.includes(t)) { ticker = t; $('#recommendation-ticker').value = ticker; EIA.setTicker(ticker); render(); }
      });
      render();
    } catch (error) {
      $('#recommendation-loading').hidden = true;
      $('#recommendation-error').hidden = false;
      $('#recommendation-error').textContent = error.message;
    }
  };
})();
