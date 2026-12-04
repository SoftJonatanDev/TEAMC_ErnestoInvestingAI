/* Thumb/palm regression. Synthetic geometry, NOT a physical-camera benchmark. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Engine,features}=require('../js/multimodal/gesture-engine.js');
const results=[];
function check(name,test){try{test();results.push({test:name,passed:true});console.log('PASS',name);}catch(e){results.push({test:name,passed:false,error:e.message});console.error('FAIL',name,e.stack);}}
function fixture(){const log=[],cb={};for(const name of ['click','press','release','cancel','visible','zoom','scroll','pan','stopReading'])cb[name]=(...args)=>{log.push({name,args});};cb.thumbTarget=()=>({kind:'click'});cb.thumbResolve=t=>t.kind;const e=new Engine(cb,{mirror:false,smoothing:.6,bounds:{left:0,right:1,top:0,bottom:1}});return {e,log};}
const f=(shape='point',x=.5,y=.5,sep=.4,thumb='open')=>({shape,index:{x,y},mid:{x,y},separation:sep,thumbState:thumb});
const thumb=(state,x=.5,y=.5)=>f('point',x,y,.4,state);
const events=(log,name)=>log.filter(x=>x.name===name);
function ready(e,t=0){e.step(thumb('open'),t);e.step(thumb('open'),t+250);}
function press(e,t=300){e.step(thumb('closed'),t);e.step(thumb('closed'),t+100);}
function release(e,t=520,x=.5){e.step(thumb('open',x),t);e.step(thumb('open',x),t+80);}
// Detailed click-on-closure cases are in thumb_close_click.cjs.
check('Open palm no longer pauses gestures',()=>{const {e}=fixture();ready(e);e.step(f('palm'),300);e.step(f('palm'),900);assert.equal(e.paused,false);});
check('Fist no longer stops reading or pauses gestures',()=>{const {e,log}=fixture();ready(e);e.step(f('fist'),300);e.step(f('fist'),600);assert.equal(events(log,'stopReading').length,0);assert.equal(e.paused,false);});
check('Paused engine cannot perform thumb click',()=>{const {e,log}=fixture();ready(e);e.pause(true);press(e);release(e);assert.equal(events(log,'click').length,0);});
check('Index-middle vertical motion chooses scroll only',()=>{const {e,log}=fixture();ready(e);e.step(f('two'),300);e.step(f('two'),450);e.step(f('two',.5,.55),550);e.step(f('two',.5,.6),650);assert.ok(events(log,'scroll').length);assert.equal(events(log,'zoom').length,0);assert.equal(events(log,'pan').length,0);});
check('Index-middle horizontal motion chooses pan only',()=>{const {e,log}=fixture();ready(e);e.step(f('two'),300);e.step(f('two'),450);e.step(f('two',.55,.5),550);e.step(f('two',.6,.5),650);assert.ok(events(log,'pan').length);assert.equal(events(log,'scroll').length,0);});
check('Spreading the SAME index and middle fingers zooms in',()=>{const {e,log}=fixture();ready(e);e.step(f('two'),300);e.step(f('two'),450);e.step(f('two',.5,.5,.5),550);e.step(f('two',.5,.5,.7),650);assert.ok(events(log,'zoom')[0].args[0]<1);assert.equal(events(log,'scroll').length,0);});
check('Bringing index and middle together zooms out',()=>{const {e,log}=fixture();ready(e);e.step(f('two',.5,.5,.7),300);e.step(f('two',.5,.5,.7),450);e.step(f('two',.5,.5,.5),550);e.step(f('two',.5,.5,.35),650);assert.ok(events(log,'zoom')[0].args[0]>1);});
check('Chosen scroll cannot simultaneously become zoom',()=>{const {e,log}=fixture();ready(e);e.step(f('two'),300);e.step(f('two'),450);e.step(f('two',.5,.55),550);e.step(f('two',.5,.6,.8),650);assert.ok(events(log,'scroll').length);assert.equal(events(log,'zoom').length,0);});
check('Returning from two fingers requires a new thumb cycle',()=>{const {e,log}=fixture();ready(e);e.step(f('two'),300);e.step(f('two'),450);e.step(thumb('closed'),550);e.step(thumb('closed'),750);release(e,800);assert.equal(events(log,'click').length,0);});
check('Cursor mapping retains calibration, mirror and screen limits',()=>{const {e}=fixture();e.configure({mirror:true,bounds:{left:.2,right:.8,top:.2,bottom:.8}});const p=e.map({x:.8,y:.2},{width:1000,height:1000});assert.ok(p.x<3&&p.y<3);const q=e.map({x:.2,y:.8},{width:1000,height:1000});assert.ok(q.x>997&&q.y>997);});
check('Invalid and degenerate landmark arrays are rejected',()=>{assert.equal(features(null),null);assert.equal(features([]),null);assert.equal(features(Array(21).fill(null)),null);assert.equal(features(Array(21).fill({x:NaN,y:1})),null);assert.equal(features(Array(21).fill({x:.5,y:.5,z:0})),null);});
function hand(state='open',shape='point'){
 const a=Array.from({length:21},()=>({x:.5,y:.6,z:0}));a[0]={x:.5,y:.85,z:0};
 for(let i=0;i<4;i++){
  const base=5+i*4,ext=shape==='palm'||(shape==='point'&&i===0)||(shape==='two'&&i<2);
  for(let j=0;j<4;j++)a[base+j]={x:.38+i*.08,y:ext?.65-j*.105:[.65,.59,.69,.73][j],z:0};
 }
 a[1]={x:.42,y:.78,z:0};a[2]={x:.32,y:.72,z:0};a[3]={x:.24,y:.67,z:0};
 a[4]=state==='closed'?{x:.48,y:.70,z:0}:state==='pinchtip'?{...a[8]}:{x:.15,y:.62,z:0};
 return a;
}
check('Geometry recognizes index-up and thumb open to palm side',()=>{const q=features(hand());assert.equal(q.shape,'point');assert.equal(q.thumbState,'open');});
check('Geometry recognizes thumb folded towards palm, index still up',()=>{const q=features(hand('closed'));assert.equal(q.shape,'point');assert.equal(q.thumbState,'closed');assert.equal(q.thumbNearPalm,true);});
check('Touching thumb to raised INDEX TIP is NOT palm closure',()=>{const q=features(hand('pinchtip'));assert.equal(q.shape,'point');assert.notEqual(q.thumbState,'closed');assert.equal(q.thumbNearPalm,false);});
check('Mirrored left/right hand geometry gives same thumb state',()=>{for(const state of ['open','closed']){const h=hand(state),mirrored=h.map(p=>({...p,x:1-p.x}));assert.equal(features(h).thumbState,features(mirrored).thumbState);}});
check('Palm-local thumb geometry survives scale and rotation in 3D world coordinates',()=>{
 for(const state of ['open','closed'])for(const scale of [.4,1,2.1])for(const deg of [-120,-45,0,55,130]){
  const h=hand(state),rad=deg*Math.PI/180,world=h.map(p=>({x:scale*(p.x*Math.cos(rad)-p.y*Math.sin(rad))+.4,y:scale*(p.x*Math.sin(rad)+p.y*Math.cos(rad))-.2,z:scale*p.z+.3}));
  assert.equal(features(h,world).thumbState,state,`${state}, scale=${scale}, rotation=${deg}`);
 }
});
check('World palm geometry makes thumb state independent of image size',()=>{const world=hand('closed'),small=world.map(p=>({x:p.x*.45,y:p.y*.45,z:p.z*.45}));assert.equal(features(small,world).thumbState,features(world,world).thumbState);});
check('Open-hand geometry is neutral, not a command',()=>assert.equal(features(hand('open','palm')).shape,'neutral'));
check('Two-finger geometry still identifies index and middle',()=>assert.equal(features(hand('closed','two')).shape,'two'));
check('Finger separation remains uniform-scale invariant',()=>{const h=hand('open','two'),b=h.map(p=>({x:p.x*1.4+.1,y:p.y*1.4-.1,z:p.z*1.4}));assert.ok(Math.abs(features(h).separation-features(b).separation)<1e-10);});
check('Actual landmarks click while closed, then release without another click',()=>{const {e,log}=fixture();for(const t of [0,250])e.update(hand(),null,t);for(const t of [300,400,450])e.update(hand('closed'),null,t);for(const t of [520,600])e.update(hand(),null,t);assert.equal(events(log,'click').length,1);});
check('Fingertip contact never activates a thumb click',()=>{const {e,log}=fixture();for(const t of [0,250])e.update(hand(),null,t);for(const t of [300,400])e.update(hand('pinchtip'),null,t);for(const t of [520,600])e.update(hand(),null,t);assert.equal(events(log,'click').length,0);});
const out=path.join(__dirname,'../test-results');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'multimodal-gestures.json'),JSON.stringify(results,null,2));
console.log(`Gesture checks: ${results.filter(x=>x.passed).length}/${results.length}`);if(results.some(x=>!x.passed))process.exitCode=1;
