const H=require('./h.js');
const [,, file, query, tag, outdir]=process.argv;
const fs=require('fs'); fs.mkdirSync(outdir,{recursive:true});
const R=(a)=>a*Math.PI/180;
(async()=>{
 const {b,p}=await H.open(file,query||'');
 const meta={};
 const shot=async(name)=>{await p.screenshot({path:`${outdir}/${tag}_${name}.png`});
  meta[name]=await p.evaluate(()=>{const g=window.__game,c=g.renderer.cam,w=g.world;const f=(e)=>[(e.x-c.x)*2,(e.z*0.6-c.y)*2];return {h:f(w.hunter),m:f(w.monster)}});};
 const M={state:'idle',t:0,dur:99,shape:null,atk:null};
 // S1 standing on ground (front facing + back + side for hunter, monster idle)
 for(const [nm,face] of [['front',R(90)],['back',R(270)],['side',0]]){
  await H.setup(p,{hunter:{x:560,z:470,face,state:'free',vx:0,vz:0,h:0},monster:{...M,x:830,z:430,ang:Math.PI}});
  await shot('s1_'+nm);
 }
 // S2 overlap: hunter behind / in front of monster
 for(const [nm,z] of [['behind',398],['front',512]]){
  await H.setup(p,{hunter:{x:700,z,face:R(90),state:'free',vx:0,vz:0,h:0},monster:{...M,x:700,z:450,ang:Math.PI}});
  await shot('s2_'+nm);
 }
 // S3 grounded vs jump apex (same x,z)
 for(const [nm,h] of [['ground',0],['apex',56]]){
  await H.setup(p,{hunter:{x:640,z:690,face:R(90),state:'free',vx:0,vz:0,h},monster:{...M,x:900,z:640,ang:Math.PI}});
  await shot('s3_'+nm);
 }
 // S4 telegraph shapes
 const shapes={
  circle:{kind:'circle',x:800,z:450,r:145},
  fan:{kind:'fan',x:760,z:450,angle:Math.PI,r:180,halfAngle:R(110)/2},
  line:{kind:'line',x:900,z:450,angle:Math.PI,length:360,width:90},
  fand:{kind:'fan',x:780,z:430,angle:R(145),r:180,halfAngle:R(55)},
  lined:{kind:'line',x:800,z:410,angle:R(160),length:360,width:90}};
 for(const [nm,sh] of Object.entries(shapes)){
  await H.setup(p,{hunter:{x:640,z:470,face:0,state:'free',vx:0,vz:0,h:0},monster:{...M,state:'atk',atk:(nm==='fand'?'fan':nm==='lined'?'line':nm),t:0.1,dur:1,x:800,z:450,ang:Math.PI,shape:sh}});
  await shot('s4_'+nm);
 }
 fs.writeFileSync(`${outdir}/${tag}_meta.json`,JSON.stringify(meta));
 await b.close();
})();
