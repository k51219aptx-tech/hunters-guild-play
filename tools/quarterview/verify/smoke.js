const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:720}});
 let errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/user/hunters-guild-play/index.html'); await p.waitForFunction(()=>window.__game&&window.__game.mode==='title');
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 const keys=['KeyW','KeyA','KeyS','KeyD'];
 const t0=Date.now(); let i=0;
 while(Date.now()-t0<25000){
   const k=keys[Math.floor(Math.random()*4)]; await p.keyboard.down(k);
   await p.keyboard.press('KeyJ'); await p.waitForTimeout(150); await p.keyboard.press('KeyJ'); await p.waitForTimeout(150); await p.keyboard.press('KeyJ');
   if(i%4==0) await p.keyboard.press('Shift'); if(i%5==0) await p.keyboard.press('Space');
   await p.waitForTimeout(350); await p.keyboard.up(k); i++;
   if(i==12) await p.screenshot({path:'smoke_play.png'});
 }
 const st=await p.evaluate(()=>({mode:window.__game.mode,hp:window.__game.world.hunter.hp,mhp:window.__game.world.monster.hp,t:window.__game.world.battleT}));
 console.log(JSON.stringify(st),'errors:',errs.length,errs.slice(0,3)); await b.close();
})();
