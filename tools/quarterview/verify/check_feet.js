const H=require('./h.js');
(async()=>{
 const {b,p}=await H.open(process.argv[2],process.argv[3]||'?qvdebug=1');
 const res=await p.evaluate(()=>{
  const q=window.__qv,out=[];
  for(const a of ['idle','run']) for(let k=0;k<8;k++){
   const face=k*Math.PI/4, r=q.bn({a,f:a==='run'?0:0},face), s=r.sprite, B=s.buf;
   let bot=-1,sx=0,n=0,left=1e9,right=-1;
   const isBoot=(v)=>{const R=v&255,G=(v>>8)&255,Bl=(v>>16)&255;return R>30&&R<140&&R>G&&G>=Bl&&R-Bl>=24&&G<95;};
   for(let y=Math.max(0,s.ay-14);y<B.h;y++)for(let x=0;x<B.w;x++){const v=B.data[y*B.w+x]; if(v>>>24===255&&isBoot(v)){ if(y>bot)bot=y; }}
   for(let y=bot-5;y<=bot;y++)for(let x=0;x<B.w;x++){const v=B.data[y*B.w+x]; if(v>>>24===255&&isBoot(v)){sx+=x;n++;left=Math.min(left,x);right=Math.max(right,x)}}
   let cx=sx/n, ax=s.ax; if(r.mirror){cx=B.w-1-cx; ax=B.w-1-ax;}
   out.push({pose:a,k,bootBottomBelowGround:bot-s.ay,bootCenterDx:+(cx-ax).toFixed(1),spanPx:right-left+1});
  }
  return out;
 });
 console.table(res); await b.close();
})();
