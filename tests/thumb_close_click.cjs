/* Closing-thumb regression. Pure geometry/FSM; no physical camera claim. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Engine,features}=require(process.argv[2]||path.resolve(__dirname,'../js/multimodal/gesture-engine.js'));
const {hand}=require('./thumb_closure_fixture.js');
const results=[];
function check(test,fn){try{fn();results.push({test,passed:true});console.log('PASS',test);}catch(e){results.push({test,passed:false,error:e.message});console.error('FAIL',test,e.message);}}
const f=(state='open',x=.5,y=.5,shape='point',ratio=1.2)=>({shape,index:{x,y},mid:{x,y},separation:.5,thumbState:state,thumbNearPalm:state!=='open',fingertipRatio:ratio,pinchEligible:['point','pinch'].includes(shape)});
function fixture(kind='click',options={}){
 const log=[],target={kind,id:'original-link'},cb={};
 for(const key of ['click','drag','dragStart','dragEnd','press','release','cancel','cursor','status','clickProgress'])cb[key]=(...args)=>{log.push({key,args});};
 cb.thumbTarget=()=>{log.push({key:'capture',args:[]});return target;};
 cb.thumbResolve=t=>t?.kind||'blocked';
 const e=new Engine(cb,{mirror:false,bounds:{left:0,right:1,top:0,bottom:1},...options});
 return {e,log,target,events:k=>log.filter(v=>v.key===k),send:(t,v=f())=>e.step(v,t,{width:1000,height:800})};
}
function ready(a){for(const t of [0,100,200])a.send(t);}
function closed(a,t,x=.5,y=.5){a.send(t,f('closed',x,y));}
function until(a,end,start=300){for(let t=start;t<end;t+=50)closed(a,t);closed(a,end);}
check('The thumb clicks on CLOSURE at 150 ms, without reopening',()=>{const a=fixture();ready(a);closed(a,300);closed(a,400);closed(a,449);assert.equal(a.events('click').length,0);closed(a,450);assert.equal(a.events('click').length,1);assert.equal(a.events('click')[0].args[1].gesture,'thumb');});
check('Closing captures the pre-movement point and freezes the rendered callback',()=>{const a=fixture();ready(a);const anchor={...a.e.cursor};closed(a,300,.65,.65);closed(a,400,.75,.75);assert.deepEqual(a.e.cursor,anchor);assert.deepEqual(a.events('cursor').at(-1).args[0],anchor);closed(a,450,.8,.8);assert.deepEqual(a.events('click')[0].args[0],anchor);});
check('The target is captured once, before any wait-time hand movement',()=>{const a=fixture();ready(a);until(a,450);assert.equal(a.events('capture').length,1);assert.equal(a.events('click')[0].args[1].target,a.target);});
check('Holding a folded thumb for three seconds gives only one click',()=>{const a=fixture();ready(a);until(a,3300);assert.equal(a.events('click').length,1);assert.equal(a.events('dragStart').length,0);});
check('Reopening after the click does not issue another click',()=>{const a=fixture();ready(a);until(a,450);a.send(500);a.send(580);assert.equal(a.events('click').length,1);assert.equal(a.e.thumbPress,null);});
check('Release at 149 ms cancels the pending closure',()=>{const a=fixture();ready(a);closed(a,300);closed(a,400);a.send(449);assert.equal(a.events('click').length,0);assert.equal(a.events('dragStart').length,0);});
check('Open frame at the exact deadline cancels instead of firing stale data',()=>{const a=fixture();ready(a);closed(a,300);closed(a,400);a.send(450);assert.equal(a.events('click').length,0);});
check('A closed thumb first appearing in view cannot click',()=>{const a=fixture();for(let t=0;t<1000;t+=50)closed(a,t);assert.equal(a.events('click').length,0);});
check('The hand must be pointing and open before clicking',()=>{const a=fixture();a.send(0);closed(a,60);closed(a,160);closed(a,220);assert.equal(a.events('click').length,0);});
check('A second deliberate open-close cycle produces exactly a second click',()=>{const a=fixture();ready(a);until(a,450);for(const t of [500,580,650,780])a.send(t);for(const t of [850,950,1000])closed(a,t);assert.equal(a.events('click').length,2);});
check('Stable reopening rearms without a hidden second debounce delay',()=>{const a=fixture();ready(a);until(a,450);for(const t of [500,580,650,750])a.send(t);closed(a,800);closed(a,950);assert.equal(a.events('click').length,2);});
check('A button can never become a drag even with large hand motion',()=>{const a=fixture();ready(a);closed(a,300);closed(a,400,.7,.7);closed(a,450,.8,.8);closed(a,550,.9,.9);assert.equal(a.events('click').length,1);assert.equal(a.events('dragStart').length,0);assert.deepEqual(a.e.cursor,{x:500,y:400});});
check('Blank surface waits 150 ms and then becomes drag, never a click',()=>{const a=fixture('drag');ready(a);closed(a,300);closed(a,449);assert.equal(a.events('dragStart').length,0);closed(a,450);assert.equal(a.events('dragStart').length,1);assert.equal(a.events('click').length,0);});
check('Drag origin ignores hand motion used to close the thumb',()=>{const a=fixture('drag');ready(a);closed(a,300,.6,.6);closed(a,450,.8,.8);assert.equal(a.events('drag').length,0);closed(a,500,.8,.8);assert.deepEqual(a.events('drag').at(-1).args[0],{x:500,y:400});closed(a,550,.9,.9);assert.ok(a.e.cursor.x>500);});
check('Reopening ends dragging once, with no delayed click',()=>{const a=fixture('drag');ready(a);until(a,450);closed(a,500,.65,.6);a.send(550);a.send(630);assert.equal(a.events('dragEnd').length,1);assert.equal(a.events('click').length,0);});
check('Disabled or replaced target does not click or start scroll',()=>{for(const kind of ['blocked','cancel']){const a=fixture();ready(a);closed(a,300);a.e.cb.thumbResolve=()=>kind;closed(a,450);assert.equal(a.events('click').length,0);assert.equal(a.events('dragStart').length,0);}});
check('Missing detection cancels closure before the deadline',()=>{const a=fixture();ready(a);closed(a,300);a.send(449,null);closed(a,450);closed(a,600);assert.equal(a.events('click').length,0);});
check('A stalled frame cannot finish a 150 ms closure timer',()=>{const a=fixture();ready(a);closed(a,300);closed(a,600);assert.equal(a.events('click').length,0);assert.equal(a.e.thumbPress,null);});
check('Loss following a click does not click again with the thumb still closed',()=>{const a=fixture();ready(a);until(a,450);a.send(500,null);for(let t=550;t<1000;t+=50)closed(a,t);assert.equal(a.events('click').length,1);});
check('Two fingers, fist and neutral posture cancel pending closure',()=>{for(const shape of ['two','fist','neutral','palm']){const a=fixture();ready(a);closed(a,300);a.send(400,f('closed',.5,.5,shape));closed(a,450);assert.equal(a.events('click').length,0);assert.equal(a.e.thumbPress,null);}});
check('Pause and preferences changes cancel, not commit, pending closure',()=>{for(const action of ['pause','configure']){const a=fixture();ready(a);closed(a,300);if(action==='pause')a.e.pause(true);else a.e.configure({deadZone:20});closed(a,450);assert.equal(a.events('click').length,0);}});
check('A configured 300 ms hold applies to the thumb and is not hard-coded',()=>{const a=fixture('click',{thumbHoldMs:300});ready(a);until(a,599);assert.equal(a.events('click').length,0);closed(a,600);assert.equal(a.events('click').length,1);});
check('Visible progress is 50 percent at 75 ms',()=>{const a=fixture();ready(a);closed(a,300);closed(a,375);assert.equal(a.events('clickProgress').at(-1).args[0],.5);});
check('Uncertain thumb posture resets continuous closure time, not the anchor',()=>{const a=fixture();ready(a);closed(a,300);a.send(400,f('transition',.6,.6));closed(a,450);closed(a,599);assert.equal(a.events('click').length,0);closed(a,600);assert.equal(a.events('click').length,1);assert.deepEqual(a.e.cursor,{x:500,y:400});});
check('Palm transition freezes the cursor before the closed threshold',()=>{const a=fixture();ready(a);a.send(250,f('transition',.6,.6));a.send(300,f('transition',.7,.7));closed(a,350,.8,.8);closed(a,500,.9,.9);assert.equal(a.events('click').length,1);assert.deepEqual(a.e.cursor,{x:500,y:400});});
check('Fingertip pinch and thumb do not double-fire in one continuous closure',()=>{const a=fixture();ready(a);until(a,450);for(const t of [500,550,650])a.send(t,f('transition',.5,.5,'pinch',.1));assert.equal(a.events('click').length,1);});
check('A pending thumb is cancelled, not converted, on fingertip contact',()=>{const a=fixture();ready(a);closed(a,300);for(const t of [400,550,700])a.send(t,f('transition',.6,.6,'point',.1));assert.equal(a.events('click').length,0);assert.equal(a.events('dragStart').length,0);assert.equal(a.e.thumbPress,null);});
check('Holding fingertip contact cannot rearm a thumb click',()=>{const a=fixture();ready(a);for(const t of [300,450,600])a.send(t,f('transition',.5,.5,'point',.1));for(const t of [700,800,900])closed(a,t);assert.equal(a.events('click').length,0);});
for(const mirrored of [false,true])for(const degrees of [-35,0,35]){
 check(`21 landmarks: gradual palm fold clicks while CLOSED; mirrored=${mirrored}, rotation=${degrees}`,()=>{
  const a=fixture();const rad=degrees*Math.PI/180;
  const transform=world=>world.map(p=>{const x=mirrored?1-p.x:p.x;return {x:x*Math.cos(rad)-p.y*Math.sin(rad),y:x*Math.sin(rad)+p.y*Math.cos(rad),z:0};});
  const send=(v,t)=>{const h=hand(v);a.e.update(h,transform(h),t,{width:1000,height:800});};
  for(const t of [0,100,200])send(0,t);
  const anchor={...a.e.cursor};let contact=null;
  for(let i=1;i<=10;i++){const t=200+i*33,h=hand(i/10);if(features(h,transform(h)).thumbState==='closed'&&contact===null)contact=t;send(i/10,t);}
  assert.ok(contact!==null);send(1,contact+149);assert.equal(a.events('click').length,0);send(1,contact+150);assert.equal(a.events('click').length,1);assert.deepEqual(a.e.cursor,anchor);
 });
}
check('Regression: shrinking tip distance at start of PALM fold no longer swallows click',()=>{const a=fixture();for(const t of [0,100,200])a.e.update(hand(),null,t);for(let i=1;i<=10;i++)a.e.update(hand(i/10),null,200+i*50);for(const t of [750,800,850])a.e.update(hand(1),null,t);assert.equal(a.events('click').length,1);assert.equal(a.e.pinchPress,undefined);});
check('Full 21-landmark fingertip pinch has no timed action',()=>{const a=fixture();for(const t of [0,100,200])a.e.update(hand(),null,t);for(let i=1;i<=10;i++)a.e.update(hand(i/10,'pinch'),null,200+i*33);for(let t=550;t<1200;t+=50)a.e.update(hand(1,'pinch'),null,t);assert.equal(a.events('click').length,0);assert.equal(a.events('dragStart').length,0);assert.equal(a.e.thumbPress,null);});
const out=process.env.THUMB_REPORT||path.resolve(__dirname,'../test-results/sensibilidad-2x/motor-pulgar.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({method:'Synthetic 21-landmark hands and deterministic frame timing. No webcam inference.',results},null,2));
console.log(`Thumb-close checks: ${results.filter(x=>x.passed).length}/${results.length}`);if(results.some(x=>!x.passed))process.exitCode=1;
