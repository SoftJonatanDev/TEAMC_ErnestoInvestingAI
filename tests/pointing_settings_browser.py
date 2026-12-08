"""Real UI with offline transport; synthetic gestures and explicit voice spy.
Tests 2x pointing preferences, removed commands, localization and mobile layout.
"""
import json,os,shutil
from playwright.sync_api import sync_playwright
from multimodal_harness import ROOT,open_workspace
OUT=ROOT/'test-results/sensibilidad-2x';OUT.mkdir(parents=True,exist_ok=True)
results=[];errors=[]
def check(test,ok,detail=None):
 results.append(dict(test=test,passed=bool(ok),detail=detail));(OUT/'ajustes-idiomas.json').write_text(json.dumps({'method':'Real UI sources with offline transport; synthetic landmarks, no webcam or audible speech.','results':results},ensure_ascii=False,indent=2));print(('PASS ' if ok else 'FAIL ')+test,flush=True);assert ok,(test,detail)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1440,'height':1000});p.on('pageerror',lambda e:errors.append(str(e)));open_workspace(p)
 p.locator('#mm-panel-close').click();p.locator('#mm-camera-dock').click()
 check('2x pointing is the initial value in UI, preferences and engine',p.evaluate('EIAMultimodal.prefs.pointingSensitivity===2&&EIAMultimodal.engine.options.pointingSensitivity===2&&document.getElementById("mm-pointingSensitivity").value==="2"'))
 check('Scroll and zoom retain their separate initial gain',p.evaluate('EIAMultimodal.prefs.sensitivity===1&&EIAMultimodal.engine.options.sensitivity===1'))
 check('Thumb-only delay remains 150 to 800 ms',p.evaluate('EIAMultimodal.prefs.thumbHoldMs===150&&document.getElementById("mm-thumbHoldMs").min==="150"&&document.getElementById("mm-thumbHoldMs").max==="800"'))
 check('Old pinch control, old engine states and shared timing field are absent',p.evaluate('!document.getElementById("mm-pinchHoldMs")&&!("pinchHoldMs" in EIAMultimodal.prefs)&&!("pinchPress" in EIAMultimodal.engine)&&typeof EIAMultimodal.engine.handlePinch==="undefined"'))
 check('Guide has no timed pinch, open palm or fist commands',p.evaluate('!Array.from(document.querySelectorAll(".mm-gesture-guide dt"),e=>e.textContent).some(t=>/pinza|palma abierta|pu.o cerrado/i.test(t))'))
 check('Camera and voice remain separate and start disabled',p.evaluate('document.querySelectorAll("aside.mm-panel").length===2&&!EIAMultimodal.reader.enabled&&EIAMultimodal.camera.state==="off"'))
 p.locator('#mm-pointingSensitivity').fill('2.8');p.locator('#mm-deadZone').fill('20');p.locator('#mm-thumbHoldMs').fill('300')
 check('Pointing, radius and thumb delay persist independently',p.evaluate('()=>{const s=JSON.parse(localStorage.getItem("eia_multimodal_v1"));return s.pointingSensitivity===2.8&&s.deadZone===20&&s.thumbHoldMs===300&&s.sensitivity===1&&EIAMultimodal.engine.options.pointingSensitivity===2.8;}'))
 p.locator('#mm-reset-stability').click()
 check('Restore stability resets 2x, 14px and thumb 150ms without enabling devices',p.evaluate('EIAMultimodal.prefs.pointingSensitivity===2&&EIAMultimodal.prefs.deadZone===14&&EIAMultimodal.prefs.thumbHoldMs===150&&!EIAMultimodal.reader.enabled&&EIAMultimodal.camera.state==="off"'))
 # Callback spy checks absence of a voice command. No real synthesis is invoked.
 p.evaluate('''()=>{window.__originalStop=EIAMultimodal.reader.stop;window.__gestureStops=0;EIAMultimodal.reader.stop=()=>__gestureStops++;const e=EIAMultimodal.engine;e.reset();for(const t of [0,100,200])e.step({shape:'point',thumbState:'open',index:{x:.5,y:.5}},t);for(let t=300;t<2000;t+=50)e.step({shape:t<1000?'palm':'fist',index:{x:.5,y:.5}},t);}''')
 check('Open/closed hand does not call voice.stop or pause the engine',p.evaluate('__gestureStops===0&&!EIAMultimodal.engine.paused'))
 p.evaluate('EIAMultimodal.reader.stop=__originalStop;EIAMultimodal.engine.reset()')
 # Manual pause is explicitly available; device status is a test double only.
 p.evaluate('EIAMultimodal.camera.status("on","Camera status test double; no stream")')
 p.locator('#mm-pause-hand').click()
 check('Manual pause button remains operational',p.evaluate('EIAMultimodal.engine.paused'))
 p.locator('#mm-pause-hand').click()
 check('Manual resume remains operational',p.evaluate('!EIAMultimodal.engine.paused'))
 p.evaluate('EIAMultimodal.camera.stop()')
 catalogue=json.loads((ROOT/'locales/ui.json').read_text())
 title=next(e['translations'] for e in catalogue['entries'] if e['source']=='Sensibilidad al apuntar')
 delay=next(e['translations'] for e in catalogue['entries'] if e['source']=='Espera del clic con pulgar')
 guide=next(e['translations'] for e in catalogue['entries'] if e['source']=='Pausa y detenci\u00f3n manuales')
 for loc in ['en-US','ar-EG','ja-JP','qu-PE','es-PE']:
  p.evaluate('(loc)=>{localStorage.setItem("eia_locale",JSON.stringify(loc));EIAHostLocale.sync();}',loc);p.wait_for_timeout(150)
  actual=p.locator('label[for="mm-pointingSensitivity"]').inner_text()
  check('Pointing sensitivity localizes without reload: '+loc,title[loc] in actual,actual)
  actual=p.locator('label[for="mm-thumbHoldMs"]').inner_text()
  check('Thumb-only delay and manual controls localize: '+loc,delay[loc] in actual and guide[loc] in p.locator('.mm-gesture-guide').text_content(),actual)
  check('Gain and delay remain numeric across language change: '+loc,p.locator('#mm-pointingSensitivity').input_value()=='2' and p.locator('#mm-thumbHoldMs').input_value()=='150')
 p.locator('#mm-pointingSensitivity').scroll_into_view_if_needed();p.evaluate('document.getElementById("mm-notice").hidden=true')
 p.screenshot(path=str(OUT/'sensibilidad-escritorio.png'))
 p.set_viewport_size({'width':390,'height':844});p.evaluate('EIAMultimodal.showPanel("camera")');p.locator('#mm-pointingSensitivity').scroll_into_view_if_needed();p.screenshot(path=str(OUT/'sensibilidad-movil.png'))
 check('Mobile panel has no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and p.locator('#mm-camera-window').bounding_box()['width']<=390)
 saved=p.evaluate('JSON.parse(localStorage.getItem("eia_multimodal_v1"))');saved['pointingSensitivity']=2.6;saved['thumbHoldMs']=350
 p2=b.new_page(viewport={'width':1280,'height':900});open_workspace(p2,storage={'eia_multimodal_v1':json.dumps(saved)})
 check('Fresh reload retains chosen gain and does not double it a second time',p2.evaluate('EIAMultimodal.prefs.pointingSensitivity===2.6&&EIAMultimodal.prefs.thumbHoldMs===350'))
 p2.close()
 for label,old,expected in [
  ('previous release',{'gestureSettingsVersion':2,'pinchHoldMs':150},150),
  ('custom thumb delay',{'gestureSettingsVersion':2,'pinchHoldMs':450},450),
  ('explicit 200 ms',{'gestureSettingsVersion':2,'pinchHoldMs':200},200),
  ('old initial 200 ms',{'pinchHoldMs':200},150),
  ('no existing settings',{},150),
 ]:
  old.update({'deadZone':23,'smoothing':.4,'sensitivity':1.3,'rate':1.2,'bounds':{'left':.2,'right':.8,'top':.2,'bottom':.8}})
  q=b.new_page(viewport={'width':1280,'height':900});open_workspace(q,storage={'eia_multimodal_v1':json.dumps(old)})
  state=q.evaluate('({prefs:EIAMultimodal.prefs,saved:JSON.parse(localStorage.getItem("eia_multimodal_v1"))})');v=state['prefs'];w=state['saved']
  check('Upgrade to 2x and thumb-only delay: '+label,v['pointingSensitivity']==2 and v['thumbHoldMs']==expected and 'pinchHoldMs' not in v and 'pinchHoldMs' not in w and w['gestureSettingsVersion']==3,state)
  check('Calibration, voice, radius and scroll/zoom preferences preserved: '+label,v['bounds']==old['bounds'] and v['deadZone']==23 and v['smoothing']==.4 and v['sensitivity']==1.3 and v['rate']==1.2)
  q.close()
 check('No JavaScript exceptions',not errors,errors)
 b.close()
print('Pointing settings browser checks:',len(results))
