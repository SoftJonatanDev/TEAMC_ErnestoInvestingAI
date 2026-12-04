"""Timed thumb closing through real input adapter; synthetic landmarks only."""
import json,os,shutil
from playwright.sync_api import sync_playwright
from multimodal_harness import ROOT,open_workspace
OUT=ROOT/'test-results/sensibilidad-2x';OUT.mkdir(exist_ok=True,parents=True);results=[];errors=[]
def check(test,ok,detail=None):
 results.append(dict(test=test,passed=bool(ok),detail=detail));(OUT/'controles.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8');print(('PASS ' if ok else 'FAIL ')+test,flush=True);assert ok,(test,detail)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1440,'height':1000});p.on('pageerror',lambda e:errors.append(str(e)));open_workspace(p);p.locator('#mm-panel-close').click();p.add_script_tag(content=(ROOT/'tests/thumb_closure_fixture.js').read_text())
 p.evaluate(r'''()=>{
  window.tt={doc:()=>document.getElementById('mm-app').contentDocument};
  tt.point=el=>{const r=el.getBoundingClientRect(),o=document.getElementById('mm-app').getBoundingClientRect();return {x:r.left+r.width/2+o.left,y:r.top+r.height/2+o.top};};
  tt.send=(q,v,t)=>{const e=EIAMultimodal.engine,b=e.options.bounds,w=ThumbTestHand.hand(v),origin=ThumbTestHand.hand()[8];let x=b.left+(.5+(q.x/innerWidth-.5)/e.options.pointingSensitivity)*(b.right-b.left);if(e.options.mirror)x=1-x;const y=b.top+(.5+(q.y/innerHeight-.5)/e.options.pointingSensitivity)*(b.bottom-b.top);e.update(w.map(p=>({...p,x:x+p.x-origin.x,y:y+p.y-origin.y})),w,t,{width:innerWidth,height:innerHeight});};
  tt.arm=q=>{EIAMultimodal.engine.reset();for(const t of [0,100,200])tt.send(q,0,t);};
  tt.click=(q,t=300)=>{tt.send(q,1,t);tt.send(q,1,t+100);tt.send(q,1,t+150);};
  const wrap=tt.doc().createElement('div');wrap.id='thumb-contract';wrap.style='position:fixed;top:120px;left:480px;z-index:99999;background:#123;padding:10px;width:340px';wrap.innerHTML='<button id="thumb-safe" style="height:50px;width:130px">Action</button><button data-confirm-order id="thumb-confirm" style="height:50px;width:130px">Confirm</button><input id="thumb-range" type="range" min="0" max="100" value="50" style="width:280px"><label><input type="checkbox" id="thumb-check"> Check</label>';
  tt.doc().body.append(wrap);window.safeClicks=0;window.confirms=0;tt.doc().querySelector('#thumb-safe').onclick=()=>safeClicks++;tt.doc().querySelector('#thumb-confirm').onclick=()=>confirms++;
 }''')
 p.evaluate("()=>{const q=tt.point(tt.doc().querySelector('#thumb-safe'));tt.arm(q);tt.click(q)}")
 check('Native button clicks once while the thumb is still closed',p.evaluate('safeClicks===1'))
 p.evaluate("()=>{const el=tt.doc().querySelector('#thumb-safe'),q=tt.point(el);tt.arm(q);tt.send(q,1,300);el.disabled=true;tt.send(q,1,450)}")
 check('Disabling a captured button cancels activation without scrolling',p.evaluate('safeClicks===1&&!EIAMultimodal.bridge.dragging'))
 p.evaluate("()=>{const q=tt.point(tt.doc().querySelector('#thumb-confirm'));tt.arm(q);tt.click(q);for(let t=500;t<=1000;t+=50)tt.send(q,1,t);}")
 check('Protected confirmation cannot be accepted by holding the first thumb closure',p.evaluate('confirms===0'))
 p.evaluate("()=>{const q=tt.point(tt.doc().querySelector('#thumb-confirm'));for(const t of [1050,1130,1200,1300])tt.send(q,0,t);tt.click(q,1400);}")
 check('Separate second thumb closure accepts protected confirmation once',p.evaluate('confirms===1'))
 p.evaluate("()=>{const q=tt.point(tt.doc().querySelector('#thumb-check'));tt.arm(q);tt.click(q);for(let t=500;t<900;t+=50)tt.send(q,1,t)}")
 check('Checkbox toggles once, not repeatedly while held',p.evaluate('tt.doc().querySelector("#thumb-check").checked'))
 p.evaluate("()=>{const el=tt.doc().querySelector('#thumb-range'),q=tt.point(el);window.sliderPoint=q;tt.arm(q);tt.click(q)}")
 check('Slider is a drag target, with no value jump at the 150 ms threshold',p.evaluate('EIAMultimodal.engine.thumbPress.mode==="drag"&&tt.doc().querySelector("#thumb-range").value==="50"'))
 p.evaluate('tt.send({x:sliderPoint.x+110,y:sliderPoint.y},1,550)')
 check('Held thumb moves the actual slider',p.evaluate('+tt.doc().querySelector("#thumb-range").value>50'))
 p.evaluate('tt.send(sliderPoint,0,600);tt.send(sliderPoint,0,680)')
 check('Reopening releases the slider without a click',p.evaluate('!EIAMultimodal.bridge.dragging'))
 p.evaluate("tt.doc().querySelector('#thumb-contract').remove();__testNavigate('optimizador.html')")
 p.wait_for_function("EIAMultimodal.ready&&document.getElementById('mm-app').contentDocument?.querySelector('#grafico')?._eiaViewport&&!document.getElementById('mm-app').contentDocument.querySelector('#grafico')._eiaViewport.rendering")
 p.evaluate(r'''()=>{const d=tt.doc(),g=d.querySelector('#grafico');g.scrollIntoView({block:'center',behavior:'instant'});const r=g.getBoundingClientRect(),o=document.getElementById('mm-app').getBoundingClientRect(),l=g._fullLayout;let q=null;
  for(const tr of g.data){if(tr._viewportIgnore||tr.visible===false||tr.visible==='legendonly')continue;for(let i=0;i<tr.x.length;i++){const x=r.left+l.xaxis._offset+l.xaxis.d2p(tr.x[i]),y=r.top+l.yaxis._offset+l.yaxis.d2p(tr.y[i]);if(x>r.left+55&&x<r.right-20&&y>r.top+30&&y<r.bottom-60){q={x:x+o.left,y:y+o.top};break;}}if(q)break;}
  if(!q)throw new Error('No visible portfolio point');window.portfolioPoint=q;window.oldDetail=d.querySelector('#detalle').textContent;window.pointTarget=EIAMultimodal.bridge.clickTarget(q);tt.arm(q);tt.click(q);
 }''')
 check('An actual selectable portfolio point retains click semantics',p.evaluate('pointTarget.kind==="click"&&!!pointTarget.point'))
 p.wait_for_timeout(200)
 check('Thumb closure updates the real optimizer detail, without dragging the chart',p.evaluate('tt.doc().querySelector("#detalle").textContent!==oldDetail&&!EIAMultimodal.bridge.dragging'))
 check('No JavaScript exceptions in buttons, protected confirmation, slider or optimizer',not errors,errors)
 b.close()
print('Thumb control checks:',len(results))
