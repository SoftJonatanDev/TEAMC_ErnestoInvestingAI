/* Pure hand geometry + deterministic gesture state machine.
 * Click: raised INDEX + THUMB open -> folded towards PALM for the configured hold.
 * The click occurs WHILE CLOSED, never on release. Reopening only rearms.
 * Fingertip pinches, open palms and fists have NO command assigned.
 * Pointing gain is independent from two-finger scroll/zoom sensitivity.
 * Index/middle separation remains the ONLY zoom gesture. No timers without live frames.
 * Coordinates are normalized to the palm, not the camera's image axes.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.EIAGestures=api;
})(globalThis,function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:(a.z||0)-(b.z||0)});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const norm=a=>Math.hypot(a.x,a.y,a.z);
const unit=a=>{const n=norm(a);return n>1e-8?{x:a.x/n,y:a.y/n,z:a.z/n}:null;};
function angle(a,b,c){
  const u=sub(a,b),v=sub(c,b);
  return Math.acos(clamp(dot(u,v)/(norm(u)*norm(v)||1),-1,1))*180/Math.PI;
}
const THUMB={open:.82,closed:.46,openMs:120,releaseMs:70,cooldownMs:250,holdMs:150,minMs:150,maxMs:800,approachMaxMs:1000,baselineWindowMs:180,maxFrameGap:250};
// This threshold only REJECTS tip contact. It does not implement a pinch gesture.
const TIP_CONTACT=.40;
// A moving dead zone (lazy-brush tether), not a fixed region on the screen.
// Movements inside the circle cannot accumulate into slow pointer drift.
function stabilizePoint(previous,raw,options={},dt=1000/30){
  if(!previous)return {...raw};
  const radius=clamp(Number.isFinite(+options.deadZone)?+options.deadZone:14,0,40);
  const dx=raw.x-previous.x,dy=raw.y-previous.y,d=Math.hypot(dx,dy);
  if(d<=radius||d<1e-8)return {...previous};
  const base=clamp(Number.isFinite(+options.smoothing)?+options.smoothing:.3,.05,1);
  const boost=options.adaptiveSmoothing===false?0:clamp((d-radius)/180,0,.45);
  const gain=Math.min(.95,base+boost),alpha=1-Math.pow(1-gain,clamp(dt,1,80)/(1000/30));
  const travel=(d-radius)*alpha/d;
  return {x:previous.x+dx*travel,y:previous.y+dy*travel};
}
function thumbGeometry(p,scale){
  // Across always points from the little-finger side towards the index side.
  // Therefore handedness, image mirroring and camera roll do not flip the test.
  const along=unit(sub(p[9],p[0]));
  if(!along)return null;
  const side=sub(p[5],p[17]),projection=dot(side,along);
  const across=unit({x:side.x-projection*along.x,y:side.y-projection*along.y,z:side.z-projection*along.z});
  if(!across)return null;
  const center=[0,5,9,13,17].reduce((s,i)=>({x:s.x+p[i].x/5,y:s.y+p[i].y/5,z:s.z+(p[i].z||0)/5}),{x:0,y:0,z:0});
  const spread=dot(sub(p[4],center),across)/scale;
  const length=dist(p[0],p[9]);
  const reach=dot(sub(p[4],p[0]),along)/Math.max(length,1e-8);
  // A thumb touching the raised index TIP is outside this palm band. It must
  // not be accepted as a closed thumb, even when the two tips are very close.
  const nearPalm=reach>=-.15&&reach<=1.35&&dist(p[4],center)/scale<=.95;
  const state=spread>=THUMB.open?'open':spread<=THUMB.closed&&nearPalm?'closed':'transition';
  return {thumbState:state,thumbSpread:spread,thumbReach:reach,thumbNearPalm:nearPalm};
}
function features(lm,world,aspect=4/3){
  if(!Array.isArray(lm)||lm.length!==21||lm.some(p=>!p||![p.x,p.y].every(Number.isFinite)||(p.z!==undefined&&!Number.isFinite(p.z))))return null;
  aspect=Number.isFinite(aspect)&&aspect>0?aspect:4/3;
  const validWorld=Array.isArray(world)&&world.length===21&&world.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite));
  const p=validWorld?world:lm.map(p=>({x:p.x*aspect,y:p.y,z:(p.z||0)*aspect}));
  const scale=Math.max(dist(p[5],p[17]),dist(p[0],p[9])*.75);
  if(scale<1e-8)return null;
  const thumb=thumbGeometry(p,scale);
  if(!thumb)return null;
  const extended=[5,9,13,17].map(i=>angle(p[i],p[i+1],p[i+3])>150&&dist(p[0],p[i+3])>dist(p[0],p[i+1])*1.13);
  const [index,middle,ring,pinky]=extended;
  // Only pointing and the index/middle pair are actionable postures.
  // Other postures may end an invalid drag safely, but cannot pause or stop voice.
  const shape=index&&middle&&!ring&&!pinky?'two':index&&!middle&&!ring&&!pinky?'point':'neutral';
  const fingertipRatio=dist(p[4],p[8])/scale;
  return {shape,...thumb,fingertipRatio,tipsTouching:fingertipRatio<=TIP_CONTACT,
    separation:dist(p[8],p[12])/scale,index:lm[8],mid:{x:(lm[8].x+lm[12].x)/2,y:(lm[8].y+lm[12].y)/2},extended,palmScale:scale};
}
class Engine{
  constructor(callbacks={},options={}){
    this.cb=callbacks;
    this.options={mirror:true,smoothing:.3,sensitivity:1,pointingSensitivity:2,deadZone:14,
      adaptiveSmoothing:true,thumbHoldMs:THUMB.holdMs,
      bounds:{left:.14,right:.86,top:.12,bottom:.88},...options};
    this.normalizeOptions();this.paused=false;this.reset();
  }
  normalizeOptions(){
    for(const [key,min,max,fallback] of [['deadZone',0,40,14],['smoothing',.05,1,.3],
      ['thumbHoldMs',THUMB.minMs,THUMB.maxMs,THUMB.holdMs],['sensitivity',.6,1.6,1],['pointingSensitivity',.5,4,2]]){
      const n=Number(this.options[key]);this.options[key]=Number.isFinite(n)?clamp(n,min,max):fallback;
    }
  }
  emit(name,...args){return this.cb[name]?.(...args);}
  resetThumb(cancel=true){
    const p=this.thumbPress;this.thumbPress=null;
    if(p){if(cancel)this.emit('cancel');else if(p.mode==='drag')this.emit('dragEnd');this.emit('release');}
    this.emit('clickProgress',null);
    this.thumbReady=false;this.thumbState=null;this.thumbSince=0;
    this.thumbAnchor=null;this.thumbAnchorTarget=null;this.thumbAnchorSince=null;this.thumbApproach=null;this.thumbSamples=[];
  }
  reset(){
    this.resetThumb();if(this.two)this.emit('cancel');
    this.two=null;this.cursor=null;this.rawShape=null;this.since=0;this.lastSeen=0;this.motionTime=null;
    this.lost=true;this.armed=false;this.lastClick=-Infinity;
  }
  configure(o){this.options={...this.options,...o};this.normalizeOptions();this.reset();}
  pause(value=true){this.paused=value;this.reset();this.emit('pause',value);}
  map(p,s,gain=this.options.pointingSensitivity,bounded=true){
    const b=this.options.bounds,x=this.options.mirror?1-p.x:p.x;
    // Scale around the calibrated centre BEFORE clamping. 2x means twice the
    // screen displacement for the same fingertip movement, away from edges.
    const u=(x-b.left)/(b.right-b.left),v=(p.y-b.top)/(b.bottom-b.top);
    const mapped={x:.5+(u-.5)*gain,y:.5+(v-.5)*gain};
    return {x:(bounded?clamp(mapped.x,.002,.998):mapped.x)*s.width,y:(bounded?clamp(mapped.y,.002,.998):mapped.y)*s.height};
  }
  move(raw,t,s){
    const dt=this.motionTime==null?1000/30:t-this.motionTime;
    this.cursor=stabilizePoint(this.cursor,raw,this.options,dt);this.motionTime=t;
    this.cursor.x=clamp(this.cursor.x,0,s.width);this.cursor.y=clamp(this.cursor.y,0,s.height);
    this.emit('cursor',{...this.cursor});return {...this.cursor};
  }
  update(lm,world,t,s={width:1280,height:720},aspect=4/3){return this.step(features(lm,world,aspect),t,s);}
  tipContact(f){return f.tipsTouching===true||Number.isFinite(f.fingertipRatio)&&f.fingertipRatio<=TIP_CONTACT;}
  trackThumb(f,t){
    this.thumbSamples=this.thumbSamples.filter(p=>t-p.t<=THUMB.baselineWindowMs);
    if(Number.isFinite(f.thumbSpread)&&Number.isFinite(f.thumbReach))
      this.thumbSamples.push({spread:f.thumbSpread,reach:f.thumbReach,t});
  }
  approachingThumb(f){
    if(this.tipContact(f))return false;
    if(f.thumbState==='closed')return true;
    if(f.thumbState==='transition'&&f.thumbNearPalm!==false)return true;
    // Thumb-only anticipation: BOTH lateral spread and longitudinal reach
    // must reduce towards the palm. Closing the tips towards a raised index
    // increases reach and cannot arm a timed pinch or steal a sidebar click.
    return this.thumbSamples.some(p=>p.spread-f.thumbSpread>=.08&&p.reach-f.thumbReach>=.025);
  }
  startThumb(anchor,raw,t,target){
    this.thumbPress={anchor:{...anchor},raw:{...raw},start:t,closedSince:t,
      hold:this.options.thumbHoldMs,mode:'pending',target:target??this.emit('thumbTarget',anchor)};
    this.thumbReady=false;this.thumbState='closed';this.thumbSince=t;
    this.cursor={...anchor};this.motionTime=t;this.thumbSamples=[];
    this.emit('dwell',null,t);this.emit('cursor',{...anchor});this.emit('press',anchor);
    this.emit('clickProgress',0);this.emit('status','Pulgar cerrado: mant\u00e9n para activar');
  }
  handleThumb(f,t,raw,s){
    const p=this.thumbPress;if(!p)return false;
    this.emit('dwell',null,t);
    // Invalid postures release safely. No palm/fist commands, no voice side effects.
    if(f.shape!=='point'||this.tipContact(f)){
      this.resetThumb();this.emit('status','Gesto cancelado: abre el pulgar');return true;
    }
    const state=['open','closed','transition'].includes(f.thumbState)?f.thumbState:'transition';
    if(state!==this.thumbState){this.thumbState=state;this.thumbSince=t;}
    if(state==='open'){
      if(p.mode==='pending'||t-this.thumbSince>=THUMB.releaseMs){
        const openedAt=this.thumbSince;
        this.resetThumb(false);this.motionTime=t;this.thumbState='open';this.thumbSince=openedAt;
        this.emit('status','Apuntar');return true;
      }
    }
    if(p.mode==='pending'){
      this.cursor={...p.anchor};this.emit('cursor',{...p.anchor});
      if(state!=='closed'){
        p.closedSince=null;this.emit('clickProgress',0);
        if(t-this.thumbSince>350){this.resetThumb();this.emit('status','Gesto cancelado: abre el pulgar');}
        return true;
      }
      if(p.closedSince===null)p.closedSince=t;
      this.emit('clickProgress',clamp((t-p.closedSince)/p.hold,0,1));
      if(t-p.closedSince<p.hold)return true;
      const action=this.emit('thumbResolve',p.target,p.anchor)??p.target?.kind??'blocked';
      this.emit('clickProgress',null);
      if(action==='click'){
        // Latch before UI callbacks; a click may navigate or reset this engine.
        p.mode='clicked';this.lastClick=t;this.thumbReady=false;
        this.emit('status','Clic hecho: abre el pulgar');
        this.emit('click',p.anchor,{gesture:'thumb',target:p.target});
      }else if(action==='drag'){
        p.mode='drag';p.raw={...raw};this.motionTime=t;
        if(this.emit('dragStart',p.anchor)===false){p.mode='blocked';this.emit('release');return true;}
        this.emit('status','Arrastrando con pulgar cerrado');
      }else{
        p.mode='blocked';this.emit('release');this.emit('status','Control no disponible: abre el pulgar');
      }
      return true;
    }
    if(p.mode==='drag'&&state==='closed'){
      const desired={x:clamp(p.anchor.x+raw.x-p.raw.x,0,s.width),y:clamp(p.anchor.y+raw.y-p.raw.y,0,s.height)};
      this.emit('drag',this.move(desired,t,s));
    }else if(p.mode!=='drag'){
      this.cursor={...p.anchor};this.emit('cursor',{...p.anchor});
    }
    return true;
  }
  step(f,t,s={width:1280,height:720}){
    if(!Number.isFinite(t))return;
    if(!f||!f.index||![f.index.x,f.index.y].every(Number.isFinite)){
      this.emit('visible',false);
      if(!this.lost){this.reset();this.emit('status','Sin mano');this.emit('lost');}return;
    }
    const gap=t-this.lastSeen;
    if((this.thumbPress||this.thumbAnchor)&&gap>THUMB.maxFrameGap){this.resetThumb();this.armed=false;this.since=t;}
    this.lastSeen=t;
    if(this.lost){this.lost=false;this.since=t;this.rawShape=f.shape;this.emit('status','Coloca el \u00edndice');}
    if(f.shape!==this.rawShape){this.rawShape=f.shape;this.since=t;}
    const held=t-this.since,raw=this.map(f.index,s);
    if(this.paused){
      this.emit('visible',false);
      // Manual pause and the established index-only resume remain available.
      if(f.shape==='point'&&held>=1000&&!this.tipContact(f)){this.pause(false);this.emit('status','Control reanudado');}return;
    }
    if(this.thumbPress){this.emit('visible',true);this.handleThumb(f,t,this.map(f.index,s,this.options.pointingSensitivity,false),s);return;}
    if(!['point','two'].includes(f.shape)){
      this.resetThumb();
      if(held>160){if(this.two)this.emit('cancel');this.two=null;this.emit('dwell',null,t);this.armed=false;this.emit('visible',false);}return;
    }
    this.emit('visible',true);if(!this.cursor)this.cursor={...raw};
    // Pinch contact has no action, no delay and no cursor lock. Pointing can
    // still move; the thumb must open again before a genuine click is armed.
    if(f.shape==='point'&&this.tipContact(f)){
      this.resetThumb();if(this.two){this.emit('twoEnd');this.two=null;}
      this.move(raw,t,s);this.emit('dwell',null,t);this.emit('status','Apuntar');return;
    }
    if(!this.armed&&f.shape==='point'&&held>=180)this.armed=true;
    if(f.shape==='two')this.resetThumb();
    if(this.thumbAnchor){
      const a=this.thumbApproach;
      const reopening=f.thumbState==='open'&&a&&Number.isFinite(f.thumbSpread)&&f.thumbSpread>a.minSpread+.05;
      if(reopening||t-this.thumbAnchorSince>THUMB.approachMaxMs){
        this.resetThumb();this.motionTime=t;this.emit('status','Apuntar');return;
      }
      if(a&&Number.isFinite(f.thumbSpread))a.minSpread=Math.min(a.minSpread,f.thumbSpread);
    }
    if(f.shape==='point'&&this.thumbReady&&!this.two&&!this.thumbAnchor&&this.approachingThumb(f)){
      this.thumbAnchor={...this.cursor};this.thumbAnchorTarget=this.emit('thumbTarget',this.thumbAnchor);this.thumbAnchorSince=t;
      this.thumbApproach={minSpread:f.thumbSpread};
    }
    if(f.shape==='point'&&f.thumbState==='closed'&&this.thumbReady&&this.armed&&!this.two){
      this.startThumb(this.thumbAnchor||this.cursor,raw,t,this.thumbAnchorTarget);return;
    }
    if(this.thumbAnchor){this.cursor={...this.thumbAnchor};this.emit('cursor',{...this.thumbAnchor});this.emit('dwell',null,t);}
    else if(!this.two)this.move(raw,t,s);
    if(f.shape==='two'&&held>=100&&this.armed){
      this.emit('dwell',null,t);
      if(!f.mid||!Number.isFinite(f.separation)||f.separation<=0)return;
      // Do NOT multiply scrolling/zoom recognition by the new pointing gain.
      const mid=this.map(f.mid,s,1);
      if(!this.two){
        this.two={start:mid,last:mid,sep:Math.max(f.separation,.08),lastSep:Math.max(f.separation,.08),mode:null,time:t,anchor:{...this.cursor}};
        this.emit('twoStart',this.two.anchor);this.emit('status','Dos dedos: mueve o separa');return;
      }
      const g=this.two,dx=mid.x-g.start.x,dy=mid.y-g.start.y,logRatio=Math.log(Math.max(f.separation,.08)/g.sep);
      if(!g.mode){
        if(Math.abs(logRatio)>.12&&Math.abs(logRatio)*180>Math.hypot(dx,dy)*.7)g.mode='zoom';
        else if(Math.hypot(dx,dy)>14)g.mode=Math.abs(dx)>Math.abs(dy)*1.2?'pan':'scroll';
        if(g.mode){g.last={...mid};g.lastSep=Math.max(f.separation,.08);this.emit('status',{zoom:'Zoom: \u00edndice y medio',pan:'Desplazamiento horizontal',scroll:'Desplazamiento vertical'}[g.mode]);}return;
      }
      if(g.mode==='zoom'){
        const r=clamp(Math.pow(g.lastSep/Math.max(f.separation,.08),this.options.sensitivity),.88,1.14);
        if(Math.abs(1-r)>.008){this.emit('zoom',r,g.anchor);g.lastSep=Math.max(f.separation,.08);}
      }else{
        const d={x:mid.x-g.last.x,y:mid.y-g.last.y};
        if(Math.hypot(d.x,d.y)>1.5){this.emit(g.mode,d,g.anchor);g.last={...mid};}
      }
      this.emit('cursor',g.anchor);return;
    }
    if(f.shape==='two')return;
    if(this.two){
      if(held<120)return;
      this.emit('twoEnd');this.two=null;this.motionTime=t;this.resetThumb();
    }
    const state=['open','closed','transition'].includes(f.thumbState)?f.thumbState:'transition';
    if(state!==this.thumbState){this.thumbState=state;this.thumbSince=t;}
    if(state==='open'&&t-this.thumbSince>=THUMB.openMs&&this.armed&&t-this.lastClick>THUMB.cooldownMs)this.thumbReady=true;
    if(!this.thumbAnchor)this.trackThumb(f,t);
    if(held>=100){
      this.emit('hover',this.cursor);
      if(state==='closed'){this.emit('dwell',null,t);this.emit('status','Abre el pulgar para preparar el clic');}
      else if(!this.thumbAnchor){this.emit('dwell',this.cursor,t);this.emit('status',this.thumbReady?'Apuntar \u00b7 cierra el pulgar':'Apuntar');}
    }
  }
}
return {Engine,features,thumbGeometry,THUMB,stabilizePoint,dist,angle,clamp};
});
