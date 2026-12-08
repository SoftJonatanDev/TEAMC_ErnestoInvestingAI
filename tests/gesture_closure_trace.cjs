'use strict';
const path=require('node:path');
// Optional first argument: absolute path to a previous engine for comparison.
const {Engine,features}=require(process.argv[2]||path.resolve(__dirname,'../js/multimodal/gesture-engine.js'));
function hand(){const a=Array.from({length:21},()=>({x:.5,y:.6,z:0}));a[0]={x:.5,y:.85,z:0};for(let i=0;i<4;i++){const base=5+i*4;for(let j=0;j<4;j++)a[base+j]={x:.38+i*.08,y:i===0?.65-j*.105:[.65,.59,.69,.73][j],z:0};}a[1]={x:.42,y:.78,z:0};a[2]={x:.32,y:.72,z:0};a[3]={x:.24,y:.67,z:0};a[4]={x:.15,y:.62,z:0};return a;}
const engine=new Engine({}, {mirror:false,bounds:{left:0,right:1,top:0,bottom:1}});
for(const t of [0,100,200])engine.update(hand(),null,t,{width:1280,height:900});
const anchor={...engine.cursor},trace=[];
for(let step=1;step<=10;step++){
 const lm=hand(),f=step/10;lm[4]={x:.15+(.40-.15)*f,y:.62+(.48-.62)*f,z:0};lm[8].y+=.13*f;
 const geometry=features(lm);engine.update(lm,null,200+step*33,{width:1280,height:900});
 trace.push({step,ratio:geometry.fingertipRatio??geometry.pinchRatio,mode:engine.pinchPress?.mode||(engine.pinchApproach?'approach':'free'),cursor:{...engine.cursor},driftPx:Math.hypot(engine.cursor.x-anchor.x,engine.cursor.y-anchor.y)});
}
console.log(JSON.stringify({method:'Synthetic 21-landmark gradual closure. Not a physical camera measurement.',anchor,trace},null,2));
