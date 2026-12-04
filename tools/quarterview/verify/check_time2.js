const H=require('./h.js');
(async()=>{
 const {b,p}=await H.open(process.argv[2],'');
 const res=await p.evaluate(()=>{
  const g=window.__game; g.freeze=true; const w=g.world,h=w.hunter,m=w.monster,r=g.renderer;
  const idle={mx:0,mz:0,attack:false,dash:false,kiri:false,kabuto:false,lock:false};
  h.hp=1e9; const out=[];
  const cases={circle:{dx:-90,dz:10},fan:{dx:-110,dz:0},line:{dx:-220,dz:5},spit:{dx:-420,dz:0}};
  for(const [kind,c] of Object.entries(cases)){
    Object.assign(m,{x:700,z:450,ang:Math.PI,state:'idle',t:0,dur:99,shape:null,atk:null,hitDone:false,spitCd:0,chargeCd:0});
    Object.assign(h,{x:700+c.dx*-1*-1,z:450+c.dz,state:'free',invuln:0,vx:0,vz:0});
    h.x=700+c.dx; 
    w.startTel(kind); const t0=0; let tick=0, atk0=null, hit=null, hpPrev=h.hp;
    for(;tick<400;tick++){
      const ps=m.state; w.step(1/60,idle); w.drain();
      if(m.state==='atk'&&ps==='tel')atk0=tick;
      if(h.hp<hpPrev){hit=tick;break;}
      if(m.state!=='tel'&&m.state!=='atk')break;
    }
    out.push({kind,telDur:+G_dur(m,kind),atk0,hit,gapTicks:hit==null?null:hit-atk0});
  }
  function G_dur(m,k){return 0;}
  return out;
 });
 console.table(res); await b.close();
})();
