"""Locale regression using real HTML/CSS/JS, with offline HTTP/storage transport.
Camera and speech checks use explicit doubles; no physical or audible testing.
Run: python tests/i18n_regression.py
"""
import json,re,sys,hashlib,os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from offline_harness import open_local
from multimodal_harness import open_workspace
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'test-results';OUT.mkdir(exist_ok=True)
LOCALES=['es-PE','en-US','ar-EG','ja-JP','qu-PE']
PAGES=['index','watchlist','trading','leaderboard','clasificacion','regresion','recomendaciones','optimizador','portafolios','backtesting','perfil','configuracion','ayuda','acerca']
results=[];coverage={};errors=[]
def check(test,ok,detail=None):
 results.append({'test':test,'passed':bool(ok),'detail':detail})
 (OUT/'i18n-regression.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 print(('PASS ' if ok else 'FAIL ')+test+((' '+str(detail)[:200]) if not ok else ''),flush=True)
def settle(p):p.wait_for_timeout(180)

def snapshot(p):
 return p.evaluate('''()=>({ticker:window.EIA?.ticker(),options:[...document.querySelectorAll('select')].filter(e=>!['lang','eia-locale'].includes(e.id)).map(e=>({id:e.id,value:e.value,values:[...e.options].map(o=>o.value)})),data:[...document.querySelectorAll('.js-plotly-plot')].map(e=>({id:e.id,data:(e.data||[]).map(t=>({x:t.x,y:t.y,open:t.open,high:t.high,low:t.low,close:t.close,values:t.values})),range:e._eiaViewport?.range}))})''')

catalog=json.loads((ROOT/'locales/ui.json').read_text())
check('Every presentation entry has all five languages',all(set(e['translations'])>=set(LOCALES) and all(isinstance(e['translations'][l],str) and e['translations'][l].strip() for l in LOCALES) for e in catalog['entries']))
for entry in catalog['entries']:
 expected=set(re.findall(r'\{([A-Za-z]\w*)\}',entry['source']))
 for loc,value in entry['translations'].items():
  actual=set(re.findall(r'\{([A-Za-z]\w*)\}',value))
  if expected!=actual:check('Template placeholders: '+entry['source']+' / '+loc,False,{'source':list(expected),'target':list(actual)})
base=json.loads((ROOT/'locales/es-PE.json').read_text())
for loc in LOCALES:
 data=json.loads((ROOT/'locales'/f'{loc}.json').read_text())
 check(loc+': base dictionary key parity',{k for k in data if not k.startswith('_')}=={k for k in base if not k.startswith('_')})
 for key,value in data.items():
  if key in base and isinstance(value,str) and isinstance(base[key],str):
   if set(re.findall(r'\{(\w+)\}',value))!=set(re.findall(r'\{(\w+)\}',base[key])):check(loc+': base placeholder '+key,False)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in PAGES:
  p=browser.new_page(viewport={'width':1440,'height':1000});page_errors=[];p.on('pageerror',lambda e:page_errors.append(str(e)))
  try:
   open_local(p,name)
   check(name+': real styles loaded',p.evaluate('document.styleSheets.length>=2'))
   initial=snapshot(p)
   for loc in ['en-US','ar-EG','ja-JP','qu-PE','es-PE']:
    p.evaluate('(locale)=>EIA.setLocale(locale)',loc);settle(p)
    state=p.evaluate('({state:I18N.state(),lang:document.documentElement.lang,dir:document.documentElement.dir,nav:document.querySelector("[data-i18n=nav_config]").textContent,wanted:I18N.t("nav_config"),stored:JSON.parse(localStorage.getItem("eia_locale")),unknown:I18NUI.audit(),overflow:document.documentElement.scrollWidth-innerWidth})')
    check(name+' / '+loc+': live locale, navigation and persistence',state['lang']==loc and state['state']['locale']==loc and state['nav']==state['wanted'] and state['stored']==loc and state['dir']==('rtl' if loc=='ar-EG' else 'ltr'))
    check(name+' / '+loc+': no horizontal page overflow',state['overflow']<=1,state['overflow'])
    coverage.setdefault(name,{})[loc]={'unknown':state['unknown'],'heading':p.locator('h1').first.inner_text()}
    if name in ['index','configuracion'] and loc in ['en-US','ar-EG','ja-JP']:
     p.screenshot(path=str(OUT/('idioma-'+name+'-'+loc+'.png')))
   final=snapshot(p)
   # Market values are deliberately live; static analysis traces must remain equal.
   if name in ['clasificacion','regresion','optimizador','portafolios','backtesting']:
    check(name+': language does not change chart data or viewport',initial['data']==final['data'])
   check(name+': selected asset is preserved',initial['ticker']==final['ticker'])
   if name not in ['configuracion']:
    check(name+': original option values preserved',initial['options']==final['options'])
   check(name+': no JavaScript exceptions',not page_errors,page_errors)
  except Exception as e:check(name+': workflow completed',False,str(e));errors.append(str(e))
  finally:p.close()
  (OUT/'i18n-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2))
 # Actual Settings interaction, not just the public function.
 p=browser.new_page(viewport={'width':390,'height':844});open_local(p,'configuracion')
 for loc in LOCALES:
  p.select_option('#eia-locale',loc);settle(p)
  check('Settings selector / '+loc,p.evaluate('I18N.state().locale')==loc)
  check('Settings mobile / '+loc+': fits width',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  if loc=='ar-EG':p.screenshot(path=str(OUT/'idioma-settings-ar-movil.png'),full_page=True)
 saved=p.evaluate('window.__testStorage');p.close()
 p=browser.new_page();open_local(p,'trading',saved);check('Locale survives navigation to Trading',p.evaluate('I18N.state().locale')=='qu-PE')
 p.evaluate("EIA.setLocale('en-US')");settle(p)
 p.select_option('#order-asset','AAPL');p.fill('#order-qty','1.5');p.click('#review-order');settle(p)
 err=p.locator('#order-error').inner_text();check('Dynamically generated order validation is English',bool(err) and not re.search('cantidad|acciones|debe|Ingresa',err),err)
 p.fill('#order-qty','2');p.click('#review-order');settle(p)
 dialog=p.locator('dialog[open]').inner_text();check('Order review dialog is translated',bool(dialog) and not re.search('Revisar compra|Confirmar compra|Comisi.n simulada',dialog),dialog[:300])
 p.evaluate("EIA.setLocale('ja-JP')");settle(p);check('Open dialog changes language without confirming order',p.evaluate('Market.orders().length')==0 and p.locator('dialog[open]').count()==1 and p.locator('#order-qty').input_value()=='2')
 p.keyboard.press('Escape');p.close()
 # Parent/iframe propagation with separate voice and camera panels.
 p=browser.new_page(viewport={'width':1440,'height':1000});host_errors=[];p.on('pageerror',lambda e:host_errors.append(str(e)))
 open_workspace(p,'configuracion.html');frame=p.frame_locator('#mm-app')
 p.evaluate("window.__spoken=[]; window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}; EIAMultimodal.reader.synth={getVoices:()=>[{voiceURI:'es-local',name:'Test ES',lang:'es-PE',localService:true},{voiceURI:'en-local',name:'Test EN',lang:'en-US',localService:true}],cancel(){},speak(u){__spoken.push({lang:u.lang,text:u.text})},pause(){},resume(){}}")
 for loc in LOCALES:
  frame.locator('#eia-locale').select_option(loc);settle(p)
  check('Host and application share '+loc,p.evaluate('I18N.state().locale')==loc and p.evaluate('document.getElementById("mm-app").contentWindow.I18N.state().locale')==loc)
  check('Voice and camera remain independent / '+loc,p.locator('#mm-panel #mm-camera-enable').count()==0 and p.locator('#mm-camera-window #mm-voice-enable').count()==0 and p.evaluate('EIAMultimodal.camera.state')=='off')
  if loc=='en-US':
   check('English voice panel text',p.locator('#mm-panel-title').inner_text()=='Voice assistant',p.locator('#mm-panel-title').inner_text())
   p.evaluate("EIAMultimodal.reader.enable(true);EIAMultimodal.reader.speak('English test')")
   check('Speech uses an English voice instead of Spanish (double)',p.evaluate('__spoken.at(-1)?.lang')=='en-US')
  if loc=='ja-JP':
   p.evaluate("EIAMultimodal.reader.enable(true);EIAMultimodal.reader.speak('Test')")
   check('Missing matching voice fails gracefully, never unrelated speech',p.evaluate('EIAMultimodal.reader.state')=='error' and p.evaluate('__spoken.length')==1)
  if loc in ['en-US','ar-EG']:
   p.locator('#mm-camera-dock').click();settle(p);p.screenshot(path=str(OUT/('idioma-paneles-'+loc+'.png')))
 check('No parent or iframe JavaScript exceptions',not host_errors,host_errors)
 p.set_viewport_size({'width':390,'height':844});settle(p);p.screenshot(path=str(OUT/'idioma-paneles-movil.png'));check('Localized host mobile fits width',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
 p.close();browser.close()
(OUT/'i18n-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2))
print('RESULT',sum(r['passed'] for r in results),'/',len(results),flush=True)
sys.exit(0 if all(r['passed'] for r in results) else 1)
