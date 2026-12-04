const H=require('./h.js'); const fs=require('fs');
(async()=>{
 const {b,p}=await H.open(process.argv[2],process.argv[3]||'?qvdebug=1');
 const poses=[['idle',{a:'idle',f:0}],['run0',{a:'run',f:0}],['run2',{a:'run',f:2}],['dash',{a:'dash',f:3}],['atk0s',{a:'atk',n:0,f:0,p:.5}],['atk0a',{a:'atk',n:0,f:1,p:.5}],['atk0r',{a:'atk',n:0,f:2,p:.5}],['atk2a',{a:'atk',n:2,f:1,p:.5}],['kiri',{a:'kiri',f:0}],['kslash',{a:'kiri_slash',f:1,p:.5}],['kabuto',{a:'kabuto',f:1,p:.5}],['hurt',{a:'hurt'}],['down',{a:'down'}]];
 const faces=[0,2,6]; // right-side, front, back
 const url=await p.evaluate(({poses,faces})=>{
  const q=window.__qv; const cw=150,ch=150; const c=document.createElement('canvas'); c.width=cw*poses.length; c.height=ch*faces.length; const x=c.getContext('2d'); x.fillStyle='#8a7050'; x.fillRect(0,0,c.width,c.height);
  poses.forEach(([nm,pose],i)=>faces.forEach((k,j)=>{
   const r=q.bn(pose,k*Math.PI/4), s=r.sprite, B=s.buf; const cv=document.createElement('canvas'); cv.width=B.w;cv.height=B.h;
   cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(B.data.buffer.slice(0)),B.w,B.h),0,0);
   const ox=i*cw+75,oy=j*ch+120; x.save(); x.translate(ox,oy);
   x.fillStyle='rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(0,1,14,5,0,0,7); x.fill();
   if(r.mirror){x.scale(-1,1); x.drawImage(cv,-(B.w-1-s.ax)-0,-s.ay); } else x.drawImage(cv,-s.ax,-s.ay);
   x.restore();
  }));
  return c.toDataURL();
 },{poses,faces});
 fs.writeFileSync('poses.png',Buffer.from(url.split(',')[1],'base64')); await b.close();
})();
