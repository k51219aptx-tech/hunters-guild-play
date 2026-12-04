const H=require('./h.js');
const file=process.argv[2], query=process.argv[3]||'';
(async()=>{
 const {b,p}=await H.open(file,query);
 const res=await p.evaluate(()=>{
  const g=window.__game, w=g.world, h=w.hunter, m=w.monster, r=g.renderer;
  g.freeze=true;
  const me=(e,t)=>{const n=Math.PI*2;let r=(e-t)%n;return r>Math.PI?r-=n:r<=-Math.PI&&(r+=n),r};
  const he=(e,t,n,rr=0)=>{let i=t-e.x,a=n-e.z;if(e.kind==='circle')return i*i+a*a<=(e.r+rr)**2;
   if(e.kind==='fan'){let t=Math.hypot(i,a);return t>e.r+rr?false:(t<=rr+1||Math.abs(me(Math.atan2(a,i),e.angle))<=e.halfAngle+Math.asin(Math.min(1,rr/t)))}
   let o=Math.cos(e.angle),s=Math.sin(e.angle),c=i*o+a*s,l=-i*s+a*o;return c>=-rr&&c<=e.length+rr&&Math.abs(l)<=e.width/2+rr};
  const R=(a)=>a*Math.PI/180;
  const shapes=[
   ['circle',{kind:'circle',x:800,z:450,r:145}],
   ['fan',{kind:'fan',x:760,z:450,angle:Math.PI,r:180,halfAngle:R(55)}],
   ['fan-diag',{kind:'fan',x:700,z:420,angle:R(40),r:180,halfAngle:R(55)}],
   ['line',{kind:'line',x:900,z:450,angle:Math.PI,length:360,width:90}],
   ['line-diag',{kind:'line',x:600,z:300,angle:R(35),length:360,width:90}],
   ['spit',{kind:'circle',x:700,z:500,r:72}]];
  const out=[];
  for(const [name,sh] of shapes){
   Object.assign(h,{x:sh.x,z:sh.z+30,face:0}); Object.assign(m,{x:sh.x+20,z:sh.z,ang:Math.PI,state:'atk',atk:'circle',t:.1,dur:1,shape:null});
   r.snapCamera(w);
   const cam={x:Math.round(r.cam.x),y:Math.round(r.cam.y)};
   // move actors far away, keep camera
   Object.assign(h,{x:5,z:5}); Object.assign(m,{x:5,z:5});
   g.render(); const C=Uint32Array.from(g.fb.data);
   m.shape=sh; g.render(); const B=Uint32Array.from(g.fb.data); m.shape=null;
   const W=g.fb.w,Hh=g.fb.h; let both=0,fp=0,fn=0,disp=0,exp=0;
   for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){
     const d=B[y*W+x]!==C[y*W+x];
     const wx=(x-(x&1)+1)+cam.x, wz=((y-(y&1)+1)+cam.y)/0.6;
     const e=he(sh,wx,wz);
     if(d)disp++; if(e)exp++;
     if(d&&e)both++; else if(d&&!e)fp++; else if(!d&&e){ if(y<270)fn++; }
   }
   out.push({name,displayed:disp,expected:exp,both,falsePositive:fp,falseNegative:fn});
  }
  return out;
 });
 console.table(res); await b.close();
})();
