#!/usr/bin/env python3
"""Port build: roar sample (embedded base64) + 太刀 timing table / reservation / 見切り chain, applied to the quarter-view base.
usage: build.py <base index.html (main)> <out index.html>   Aborts if an anchor is not found exactly once."""
import sys, base64, pathlib
here = pathlib.Path(__file__).parent
src, out = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf8').read()
def rep(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:70])
    t = t.replace(a, b)
exec((here/'world_patch.py').read_text(encoding='utf8'))
mp3 = (here/'../../assets/wyvern_roar_cham_v1.mp3').read_bytes()
b64 = base64.b64encode(mp3).decode()
# 1) table + roar constant, before the field-size block (everything after it may use them)
rep('var fe={width:1152', (here/'tachi_table.js').read_text(encoding='utf8') + "\nvar ROAR_SAMPLE_B64=`" + b64 + "`;\nvar fe={width:1152")
# 2) sim edits
for a, b in EDITS: rep(a, b)
# 3) audio: decode once when the AudioContext is created; play at unity gain through the existing master chain (volume untouched);
#    the original synth roar stays as the fallback until decoded / if decoding fails
rep('attach(e){this.ctx=e,', 'roarBuf=null;decodeRoar(e){try{let b=atob(ROAR_SAMPLE_B64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let p=e.decodeAudioData(u.buffer,x=>{this.roarBuf=x},()=>{});p&&p.catch&&p.catch(()=>{})}catch{}}attach(e){this.decodeRoar(e),this.ctx=e,')
rep('case`roar`:this.voice(1.5', 'case`roar`:if(this.roarBuf){let s=this.ctx.createBufferSource();s.buffer=this.roarBuf,s.connect(this.master),s.start(this.ctx.currentTime);break}this.voice(1.5')
# 4) test hook (only with ?hgtest=1)
rep('new le.Game({type:le.CANVAS', 'typeof window<`u`&&/[?&]hgtest=1/.test(location.search)&&(window.__hg={Oe,xe,G,be,TACHI,we,he,ke,Xn,ROAR_SAMPLE_B64});new le.Game({type:le.CANVAS')
open(out, 'w', encoding='utf8').write(t)
print('built', out, len(t))
