(() => {
  'use strict';
  let candle,ohlc,classifiers,ticker='AAPL',tab='all',sortKey='',descending=true;
  const $=s=>document.querySelector(s);
  const metric=(title,value,sub,change,series,featured=false)=>`<article class="metric-card ${featured?'featured':''}"><div class="metric-top"><span>${title}</span>${UI.icon(featured?'wallet':'external',14)}</div><div class="metric-value">${value}</div><div class="metric-bottom"><span class="pill ${UI.sign(change)}">${UI.pct(change)}</span><span>${sub}</span></div>${series?UI.spark(series,90,30,UI.sign(change)):''}</article>`;
  function renderMetrics(){const p=Market.portfolio();$('#dashboard-metrics').innerHTML=metric('Valor de tu cuenta virtual',UI.money(p.nav),'desde el inicio',p.returnPct,null,true)+['SPY','QQQ','EPU'].map(t=>{const q=Market.quote(t);return metric(`${t} <span style="color:var(--mut);font-weight:400">/ ${t==='SPY'?'S&P 500':t==='QQQ'?'Nasdaq 100':'Per\u00fa'}</span>`,UI.money(q.last),'cambio demo',q.change,Market.series(t));}).join('');}
  function renderQuote(){const q=Market.quote(ticker),watched=Market.watch().includes(ticker);$('#asset-price').textContent=UI.money(q.last);$('#asset-change').innerHTML=`<span class="pill ${UI.sign(q.change)}">${UI.pct(q.change)}</span>`;$('#chart-watch').classList.toggle('active',watched);$('#chart-watch').style.color=watched?'var(--warn)':'';$('#chart-watch').setAttribute('aria-pressed',String(watched));$('#chart-watch').setAttribute('aria-label',(watched?'Quitar de':'A\u00f1adir a')+' Vigilancia');}
  function renderAsset(){const q=Market.quote(ticker);$('#chart-avatar').innerHTML=UI.asset(ticker,'').match(/<span class="asset-avatar[\s\S]*?<\/span>/)?.[0]||'';$('#chart-name').textContent=q.nombre+' \u00b7 '+q.sector;$('#chart-trade').href='trading.html?ticker='+ticker;$('#sel').value=ticker;renderQuote();renderSummary();renderInsight();candle.setTicker(ticker);}
  function renderSummary(){
    const d=ohlc.series[ticker],{first,last}=candle.visible();
    const h=d.h.slice(first,last+1),l=d.l.slice(first,last+1),v=d.v.slice(first,last+1);
    $('#chart-summary').innerHTML=[['Apertura del tramo',UI.money(d.o[first])],['Máximo del tramo',UI.money(Math.max(...h))],['Mínimo del tramo',UI.money(Math.min(...l))],['Volumen del tramo',UI.num(v.reduce((a,b)=>a+b,0)/1e6,2)+' M']].map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join('');
    $('#chart-caption').textContent='504 sesiones sintéticas hasta el 11 nov 2026. Cierres originales; apertura, extremos y volumen de las primeras 384 sesiones reconstruidos. La cotización demo es independiente del historial.';
  }
  function renderBreadth(){const quotes=Market.assets.map(a=>Market.quote(a.ticker)),up=quotes.filter(q=>q.change>=0).length,down=quotes.length-up;$('#market-breadth').innerHTML=`<p class="breadth-count">${up}<span> / 26 activos al alza</span></p><div class="breadth-bar" aria-label="${up} al alza, ${down} a la baja"><span style="width:${up/26*100}%"></span><span style="width:${down/26*100}%"></span></div><div class="breadth-legend"><span class="up">\u2197 ${up} al alza</span><span class="dn">\u2198 ${down} a la baja</span></div>`;
    $('#market-movers').innerHTML=quotes.sort((a,b)=>b.change-a.change).slice(0,3).map(q=>`<a class="mover" href="index.html?ticker=${q.ticker}">${UI.asset(q.ticker,'',true)}${UI.spark(Market.series(q.ticker),50,22,UI.sign(q.change))}<span class="change ${UI.sign(q.change)}">${UI.pct(q.change)}</span></a>`).join('');}
  function renderInsight(){const rows=classifiers.predicciones[ticker]?.modelos||[],up=rows.filter(m=>m.senal==='SUBE').length,total=rows.length;
    $('#market-insight').innerHTML=`<div class="insight-heading">${UI.icon('spark',15)} INTELIGENCIA EXPLICABLE</div><h3>${ticker}: ${up} de ${total} modelos proyectan una subida.</h3><p>Explora el consenso, las probabilidades y las m\u00e9tricas detr\u00e1s de la se\u00f1al. Resultados precalculados y simulados.</p><a class="btn" href="clasificacion.html?ticker=${ticker}">Explorar clasificaci\u00f3n ${UI.icon('arrow',14)}</a>`;
  }
  function visibleAssets(){const search=$('#asset-filter').value.toLowerCase().trim(),group=$('#grp').value,watched=Market.watch();let list=Market.assets.filter(a=>(!search||(a.ticker+' '+a.nombre).toLowerCase().includes(search))&&(!group||a.grupo===group)&&(tab!=='watch'||watched.includes(a.ticker))).map(a=>Market.quote(a.ticker));if(sortKey)list.sort((a,b)=>(descending?-1:1)*(a[sortKey]-b[sortKey]));return list;}
  function renderTable(){const watched=Market.watch(),rows=visibleAssets();$('#market-table').innerHTML=rows.map(a=>`<tr><td><button class="icon-btn star-btn ${watched.includes(a.ticker)?'active':''}" data-watch="${a.ticker}" aria-pressed="${watched.includes(a.ticker)}" aria-label="${watched.includes(a.ticker)?'Quitar':'Guardar'} ${a.ticker} en Vigilancia">${UI.icon('star',14)}</button><a href="index.html?ticker=${a.ticker}">${UI.asset(a.ticker,a.nombre,true)}</a></td><td><span class="pill neutral">${UI.esc(a.grupo.replace('Magnificas 7','Magn\u00edficas 7').replace('ETF sectoriales','ETF sectorial'))}</span></td><td>${UI.money(a.last)}</td><td><span class="pill ${UI.sign(a.change)}">${UI.pct(a.change)}</span></td><td>${UI.spark(Market.history.cierres[a.ticker].slice(-60),100,26,UI.sign(a.var_1m_pct))}</td><td class="mut">${UI.num(a.volatilidad_anual_pct,1)}%</td><td><a class="btn table-trade" href="trading.html?ticker=${a.ticker}">Operar ${UI.icon('arrow',11)}</a></td></tr>`).join('');$('#market-count').textContent=`${rows.length} de ${Market.assets.length} activos`;$('#market-empty').hidden=!!rows.length;$('#market-empty').innerHTML=rows.length?'':UI.empty('No hay activos en esta vista','Cambia los filtros o a\u00f1ade activos a tu Vigilancia.');}
  window.init=async()=>{
    try {
      [ohlc,classifiers]=await Promise.all([loadJSON('14_ohlcv_sintetico_504d.json'),loadJSON('05_clasificadores_binarios.json')]);
      $('#market-loading').hidden=true;
    } catch(error) {
      $('#market-loading').hidden=true;
      $('#market-error').hidden=false;
      $('#market-error').textContent='Error de datos: '+error.message;
      throw error;
    }
    const desired=(new URLSearchParams(location.search).get('ticker')||EIA.ticker()||'AAPL').toUpperCase();ticker=Market.assets.some(a=>a.ticker===desired)?desired:'AAPL';EIA.setTicker(ticker);
    try {const u=new URL(location.href);u.searchParams.set('ticker',ticker);history.replaceState({ticker},'',u);}catch(_){}
    document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=UI.icon(el.dataset.icon,16));$('#pulse-icon').innerHTML=UI.icon('activity',16);$('#chart-watch').innerHTML=UI.icon('star',15);$('#chart-reset').innerHTML=UI.icon('refresh',14);
    $('#sel').innerHTML=Market.assets.map(a=>`<option value="${a.ticker}">${a.ticker}</option>`).join('');$('#grp').insertAdjacentHTML('beforeend',[...new Set(Market.assets.map(a=>a.grupo))].map(g=>`<option value="${UI.esc(g)}">${UI.esc(g)}</option>`).join(''));
    candle=new FinancialChart($('#market-chart'),ohlc,ticker);
    $('#market-chart').addEventListener('chart:viewport',renderSummary);
    $('#sel').onchange=e=>{ticker=e.target.value;EIA.setTicker(ticker);try{const u=new URL(location.href);u.searchParams.set('ticker',ticker);history.pushState({ticker},'',u);}catch(_){ }renderAsset();};
    window.addEventListener('popstate',()=>{const t=(new URLSearchParams(location.search).get('ticker')||'AAPL').toUpperCase();if(Market.assets.some(a=>a.ticker===t)){ticker=t;EIA.setTicker(ticker);renderAsset();}});
    $('#chart-watch').onclick=()=>Market.toggleWatch(ticker);
    $('#chart-ranges').onclick=e=>{const b=e.target.closest('[data-range]');if(!b)return;$('#chart-ranges').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));candle.setRange(Number(b.dataset.range));renderSummary();};
    $('#chart-modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;$('#chart-modes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));candle.setMode(b.dataset.mode);};$('#chart-reset').onclick=()=>candle.reset();
    $('#asset-filter').oninput=renderTable;$('#grp').onchange=renderTable;$('#market-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;$('#market-tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderTable();};
    $('#market-table').onclick=e=>{const b=e.target.closest('[data-watch]');if(b)Market.toggleWatch(b.dataset.watch);};
    document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{descending=sortKey===b.dataset.sort?!descending:true;sortKey=b.dataset.sort;document.querySelectorAll('[data-sort]').forEach(x=>x.closest('th').removeAttribute('aria-sort'));b.closest('th').setAttribute('aria-sort',descending?'descending':'ascending');renderTable();});
    $('#export-market').onclick=()=>UI.csv('mercado-simulado.csv',['Ticker','Nombre','Precio demo USD','Cambio demo %','Volatilidad anual %','Naturaleza de datos'],visibleAssets().map(a=>[a.ticker,a.nombre,a.last,Number(a.change.toFixed(2)),a.volatilidad_anual_pct,'Sinteticos / simulados']));
    window.addEventListener('market:tick',()=>{renderMetrics();renderQuote();renderBreadth();if(!$('#market-table').contains(document.activeElement))renderTable();});
    window.addEventListener('market:watch',()=>{renderQuote();renderTable();});window.addEventListener('market:state',renderMetrics);
    window.onLocale=()=>{renderMetrics();renderQuote();renderSummary();renderBreadth();renderInsight();renderTable();};
    renderMetrics();renderAsset();renderBreadth();renderTable();await candle.promise;
  };
})();
