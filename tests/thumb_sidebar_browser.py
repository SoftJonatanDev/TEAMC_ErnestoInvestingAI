"""Real UI + 21 synthetic landmarks. No physical camera or native HTTP navigation.
Set BEFORE_ENGINE to an old engine to reproduce the original failure.
"""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from multimodal_harness import ROOT, open_workspace
OUT=Path(os.environ.get('THUMB_BROWSER_OUT',ROOT/'test-results/sensibilidad-2x'));OUT.mkdir(parents=True,exist_ok=True)
results=[];errors=[]
def check(test,ok,detail=None):
 results.append(dict(test=test,passed=bool(ok),detail=detail))
 (OUT/'navegador.json').write_text(json.dumps({'method':'Real sidebar/iframe and handlers; synthetic 21-landmark hands; offline transport harness.','results':results},ensure_ascii=False,indent=2),encoding='utf-8')
 print(('PASS ' if ok else 'FAIL ')+test,flush=True)
 assert ok,(test,detail)
HELPER=r'''()=>{
 const e=EIAMultimodal.engine;
 window.__thumbClicks=0;
 const doc=()=>document.querySelector('#mm-app').contentDocument;
 const rect=()=>document.querySelector('#mm-app').getBoundingClientRect();
 const center=el=>{const r=el.getBoundingClientRect(),o=rect();return {x:r.left+r.width/2+o.left,y:r.top+r.height/2+o.top};};
 function select(href,part='text'){
  const el=doc().querySelector('.sidebar nav a[href="'+href+'"]');
  if(!el)throw new Error('Missing actual sidebar destination '+href);
  el.scrollIntoView({block:'nearest',behavior:'instant'});el.addEventListener('click',()=>__thumbClicks++);
  const child=part==='icon'?el.querySelector('svg'):part==='text'?el.querySelector('span[data-i18n]'):null;
  const q=center(child||el);if(part==='padding'){const r=el.getBoundingClientRect(),o=rect();q.x=r.right-7+o.left;}return q;
 }
 function at(q,v,t,kind='thumb',drift=0,mirror=false){
  const world=ThumbTestHand.hand(v,kind),origin=ThumbTestHand.hand()[8],b=e.options.bounds;
  let x=b.left+(.5+((q.x+drift*v*.3)/innerWidth-.5)/e.options.pointingSensitivity)*(b.right-b.left);if(e.options.mirror)x=1-x;
  const y=b.top+(.5+((q.y+drift*v)/innerHeight-.5)/e.options.pointingSensitivity)*(b.bottom-b.top);
  const lm=world.map(p=>({...p,x:x+p.x-origin.x,y:y+p.y-origin.y}));
  e.update(lm,mirror?world.map(p=>({...p,x:1-p.x})):world,t,{width:innerWidth,height:innerHeight});
 }
 function arm(q){e.reset();for(const t of [0,100,200])at(q,0,t);}
 function frozen(q){const r=document.querySelector('#mm-cursor').getBoundingClientRect();return Math.hypot(e.cursor.x-q.x,e.cursor.y-q.y)<.01&&Math.hypot(r.x+r.width/2-q.x,r.y+r.height/2-q.y)<.6;}
 function approach(q,kind='thumb',mirror=false,drift=50){
  let closed=null;const trace=[],s=doc().querySelector('.sidebar-scroll');
  for(let i=1;i<=10;i++){
   const v=i/10,t=200+i*33,w=ThumbTestHand.hand(v,kind),f=EIAGestures.features(w,mirror?w.map(p=>({...p,x:1-p.x})):w);
   if(closed===null&&(kind==='thumb'?f.thumbState==='closed':f.tipsTouching))closed=t;
   at(q,v,t,kind,drift,mirror);trace.push({t,locked:frozen(q),scroll:s.scrollTop,thumb:f.thumbState});
  }
  if(closed===null)throw new Error('No closed frame');return {closed,trace};
 }
 window.__thumbTest={doc,center,select,at,arm,frozen,approach};
}'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1440,'height':900});p.set_default_timeout(15000);p.on('pageerror',lambda e:errors.append(str(e)))
 open_workspace(p);p.locator('#mm-panel-close').click();p.add_script_tag(content=(ROOT/'tests/thumb_closure_fixture.js').read_text())
 before=os.environ.get('BEFORE_ENGINE')
 if before:
  p.add_script_tag(content=Path(before).read_text());p.evaluate('Object.setPrototypeOf(EIAMultimodal.engine,EIAGestures.Engine.prototype);EIAMultimodal.engine.reset()')
 p.evaluate(HELPER)
 links=p.evaluate("Array.from(__thumbTest.doc().querySelectorAll('.sidebar nav a[href]'),a=>a.getAttribute('href'))")
 check('Actual sidebar links are available',len(links)>=13,links)
 targets=['watchlist.html'] if before else [x for x in links if x!='index.html']+['index.html']
 for i,href in enumerate(targets):
  part=['text','icon','padding'][i%3];mirror=bool(i%2)
  r=p.evaluate(r'''({href,part,mirror})=>{
   const n=__thumbTest,q=n.select(href,part),s=n.doc().querySelector('.sidebar-scroll');n.arm(q);
   const before=s.scrollTop,clicks=__thumbClicks,{closed,trace}=n.approach(q,'thumb',mirror);
   n.at(q,1,closed+149,'thumb',50,mirror);window.__pendingThumb={q,closed,mirror};
   return {before,after:s.scrollTop,clicks:__thumbClicks-clicks,trace,locked:n.frozen(q),kind:EIAMultimodal.engine.thumbPress?.target?.kind};
  }''',dict(href=href,part=part,mirror=mirror))
  check(f'{href}: fold keeps link, cursor and 149 ms wait ({part})',r['clicks']==0 and r['locked'] and r['before']==r['after'] and r.get('kind')=='click',r)
  if i==0 and not before:p.screenshot(path=str(OUT/'menu-pulgar-149ms.png'))
  c=p.evaluate(r'''()=>{const n=__thumbTest,{q,closed,mirror}=__pendingThumb,s=n.doc().querySelector('.sidebar-scroll'),before=s.scrollTop,count=__thumbClicks;
   n.at(q,1,closed+150,'thumb',50,mirror);return {clicks:__thumbClicks-count,before,after:s.scrollTop,dragging:!!EIAMultimodal.bridge.dragging};}''')
  check(f'{href}: one click WHILE CLOSED at 150 ms, no sidebar scroll',c['clicks']==1 and c['before']==c['after'] and not c['dragging'],c)
  p.wait_for_function('(href)=>__testCurrentPage===href&&EIAMultimodal.ready&&__thumbTest.doc()?.querySelector(".sidebar nav a[aria-current]")?.getAttribute("href")===href',arg=href)
  check(f'{href}: actual destination changes before reopening',p.evaluate('__testCurrentPage')==href)
  held=p.evaluate(r'''()=>{const n=__thumbTest,{q,closed,mirror}=__pendingThumb,count=__thumbClicks;for(let t=closed+200;t<=closed+1000;t+=50)n.at(q,1,t,'thumb',50,mirror);return {clicks:__thumbClicks-count,dragging:!!EIAMultimodal.bridge.dragging};}''')
  check(f'{href}: holding after navigation cannot activate another page',held['clicks']==0 and not held['dragging'],held)
 r=p.evaluate(r'''()=>{const n=__thumbTest,q=n.select('watchlist.html','icon');n.arm(q);const count=__thumbClicks,s=n.doc().querySelector('.sidebar-scroll'),before=s.scrollTop,{closed}=n.approach(q,'pinch',false,0);for(let t=closed+50;t<=closed+700;t+=50)n.at(q,1,t,'pinch');return {clicks:__thumbClicks-count,scroll:s.scrollTop-before,pending:!!EIAMultimodal.engine.thumbPress,dragging:!!EIAMultimodal.bridge.dragging};}''')
 check('Fingertip pinch no longer clicks, freezes or scrolls the menu',r=={'clicks':0,'scroll':0,'pending':False,'dragging':False},r)
 p.set_viewport_size({'width':1280,'height':610})
 r=p.evaluate(r'''()=>{const n=__thumbTest,d=n.doc(),s=d.querySelector('.sidebar-scroll');s.scrollTop=0;const q=n.center(d.querySelector('.sidebar-label'));n.arm(q);const before=s.scrollTop,count=__thumbClicks;
  n.at(q,1,300);n.at(q,1,449);const noEarlyScroll=s.scrollTop===before;n.at(q,1,450);const mode=EIAMultimodal.engine.thumbPress?.mode;
  n.at({x:q.x,y:q.y-80},1,500);n.at({x:q.x,y:q.y-120},1,550);const after=s.scrollTop;n.at(q,0,600);n.at(q,0,680);
  return {before,after,noEarlyScroll,mode,clicks:__thumbClicks-count,dragging:!!EIAMultimodal.bridge.dragging};}''')
 check('Blank sidebar area still waits then scrolls, never clicks',r['noEarlyScroll'] and r['mode']=='drag' and r['after']>r['before'] and r['clicks']==0 and not r['dragging'],r)
 p.set_viewport_size({'width':390,'height':844});p.frame_locator('#mm-app').locator('.mobile-menu').click()
 r=p.evaluate(r'''()=>{const n=__thumbTest,q=n.select('regresion.html','icon');n.arm(q);const count=__thumbClicks,{closed}=n.approach(q,'thumb',true,0);n.at(q,1,closed+149,'thumb',0,true);const locked=n.frozen(q);n.at(q,1,closed+150,'thumb',0,true);return {locked,clicks:__thumbClicks-count};}''')
 check('Mobile drawer: thumb closure activates icon link without release',r['locked'] and r['clicks']==1,r)
 p.wait_for_function("__testCurrentPage==='regresion.html'&&EIAMultimodal.ready&&__thumbTest.doc()?.querySelector('.sidebar nav a[aria-current]')?.getAttribute('href')==='regresion.html'")
 p.locator('#mm-camera-dock').click();p.locator('#mm-camera-window').screenshot(path=str(OUT/'ayuda-clic-pulgar-movil.png'))
 check('Mobile has no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
 check('No JavaScript exceptions',not errors,errors)
 b.close()
print('Thumb sidebar browser checks:',len(results),flush=True)
