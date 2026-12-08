/* Deterministic 21-landmark hands for regression only; NOT webcam recordings. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.ThumbTestHand=a;})(globalThis,function(){
  function hand(progress=0,kind='thumb'){
    const a=Array.from({length:21},()=>({x:.5,y:.6,z:0}));a[0]={x:.5,y:.85,z:0};
    for(let i=0;i<4;i++){const b=5+i*4;for(let j=0;j<4;j++)a[b+j]={x:.38+i*.08,y:i===0?.65-j*.105:[.65,.59,.69,.73][j],z:0};}
    a[1]={x:.42,y:.78,z:0};a[2]={x:.32,y:.72,z:0};a[3]={x:.24,y:.67,z:0};
    const end=kind==='pinch'?{x:.40,y:.48}:{x:.48,y:.70};
    a[4]={x:.15+(end.x-.15)*progress,y:.62+(end.y-.62)*progress,z:0};
    if(kind==='pinch')a[8].y+=.13*progress;
    return a;
  }
  return {hand};
});
