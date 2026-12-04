// helper for playwright harness
const {chromium}=require('playwright');
exports.open=async(file,query='')=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('pageerror',e.message));
 p.on('console',m=>{const t=m.text(); if(!t.startsWith('%c')) console.log('console:',t)});
 await p.goto('file://'+file+query);
 await p.waitForFunction(()=>window.__game&&window.__game.mode==='title');
 await p.keyboard.press('Enter');
 await p.waitForFunction(()=>window.__game.mode==='battle');
 return {b,p};
};
exports.setup=async(p,o)=>{
 await p.evaluate((o)=>{
  const g=window.__game; g.freeze=true; const w=g.world,h=w.hunter,m=w.monster;
  Object.assign(h,o.hunter||{}); Object.assign(m,o.monster||{});
  if(o.shape!==undefined){m.shape=o.shape;}
  g.renderer.snapCamera(w);
 },o);
 await p.waitForTimeout(250);
};
