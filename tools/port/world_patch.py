# edits applied to the (minified) game by build.py: (old, new) exact single-occurrence replacements
EDITS = [
 # --- table drives the timing numbers (values identical to before) ---
 ('{dmg:28,gauge:1.5,startup:.1,active:.08,recover:.17,', '{dmg:28,gauge:1.5,startup:TACHI.combo[0].startup,active:TACHI.combo[0].active,recover:TACHI.combo[0].recover,'),
 ('{dmg:34,gauge:1.8,startup:.1,active:.08,recover:.19,', '{dmg:34,gauge:1.8,startup:TACHI.combo[1].startup,active:TACHI.combo[1].active,recover:TACHI.combo[1].recover,'),
 ('{dmg:48,gauge:2.7,startup:.17,active:.1,recover:.36,', '{dmg:48,gauge:2.7,startup:TACHI.combo[2].startup,active:TACHI.combo[2].active,recover:TACHI.combo[2].recover,'),
 ('chainFrom:.35,inputBuffer:.14,', 'chainFrom:.35,inputBuffer:TACHI.inputBuffer,'),
 ('cooldown:2.5,startup:.1,active:.1,recover:.25,hitstopMs:100', 'cooldown:2.5,startup:TACHI.kiri.startup,active:TACHI.kiri.active,recover:TACHI.kiri.recover,hitstopMs:100'),
 # --- hunter state: single reservation slot + read bookkeeping ---
 ('walkPh:0,stats:{hits:0,counters:0,kabutos:0,taken:0,dealt:0,breaks:0}}',
  'walkPh:0,rsv:{k:null,life:0,seq:0},lastKiriSeq:0,readIds:new Set,stats:{hits:0,counters:0,kabutos:0,taken:0,dealt:0,breaks:0}}'),
 # --- inputs are latched every tick, including hit-stop ticks (no update runs then) ---
 ('step(e,t=we){this.shake=', 'step(e,t=we){this.latch(t),this.shake='),
 # --- reservation life ages only while the hunter updates (hit-stop freezes it); buffer = view of the slot for plain attacks ---
 ('n.kiriCd=Math.max(0,n.kiriCd-e),n.buffer=Math.max(0,n.buffer-e)',
  'n.kiriCd=Math.max(0,n.kiriCd-e),n.rsv.life=Math.max(0,n.rsv.life-e),n.rsv.life<=0&&(n.rsv.k=null),n.buffer=n.rsv.k===`attack`?n.rsv.life:0'),
 ('t.attack&&(n.buffer=xe.inputBuffer),', ''),
 # --- attack state: evade (dash / 見切り) only inside the table window; next stroke only inside its window while the reservation lives ---
 ('(t.attack||n.buffer>0)&&(n.chainBuffered=!0),this.tryDashKiriKabuto(n,t,a,o))break;if(n.chainBuffered&&n.n<2&&c>=i.recover*xe.chainFrom){this.startAttack(n,n.n+1);break}',
  'this.tryDashKiriKabuto(n,t,a,o,TACHI.combo[n.n].cancel.evade))break;if(n.buffer>0&&n.n<2&&tachiOpen(TACHI.combo[n.n].cancel.slash,n.t)){this.startAttack(n,n.n+1);break}'),
 ('e.chainBuffered=!1,e.buffer=0;let i=xe.combo[t];', 'e.chainBuffered=!1,e.buffer=0,e.rsv.k=null,e.rsv.life=0;let i=xe.combo[t];'),
 # --- dash / 見切り / 奥義 read the reservation (not the raw press); success consumes it ---
 ('tryDashKiriKabuto(e,t,n,r){if(t.dash&&e.dashCd<=0){',
  'latch(t){let n=this.hunter,k=t.dash?`dash`:t.kabuto?`kabuto`:t.kiri?`kiri`:t.attack?`attack`:null;k&&this.outcome===`battle`&&(n.rsv.k=k,n.rsv.life=TACHI.inputBuffer,n.rsv.seq++)}'
  'tryDashKiriKabuto(e,t0,n,r,w){let q=e.rsv,t={dash:q.life>0&&q.k===`dash`,kiri:q.life>0&&q.k===`kiri`,kabuto:q.life>0&&q.k===`kabuto`};if(w&&!tachiOpen(w,e.t)&&(t.dash=!1,t.kiri=!1),!(t.dash||t.kiri||t.kabuto))return!1;let ok=this.tryDKK0(e,t,n,r);return ok&&(t.kiri&&(e.lastKiriSeq=q.seq),q.k=null,q.life=0,e.buffer=0),ok}'
  'kiriReaccept(n){let q=n.rsv,m=this.monster;return q.k!==`kiri`||q.life<=0||q.seq<=n.lastKiriSeq||m.state===`dead`||!tachiOpen(TACHI.kiri.reaccept,n.t)?!1:(n.state=`kiri_ready`,n.t=0,n.kiriWindow=xe.kiri.window,n.kiriCd=xe.kiri.cooldown,n.vx=n.vz=0,n.face=Math.atan2(m.z-n.z,m.x-n.x),n.lastKiriSeq=q.seq,q.k=null,q.life=0,n.chainReads=(n.chainReads||0)+1,this.emit({t:`kiri_ready`}),!0)}'
  'tryDKK0(e,t,n,r){if(t.dash&&e.dashCd<=0){'),
 # --- 見切り chain: re-accept inside the counter blow ---
 ('n.t>=t.startup+t.active+t.recover&&(n.state=`free`,n.t=0);break}case`kabuto`:',
  'if(this.kiriReaccept(n))break;n.t>=t.startup+t.active+t.recover&&(n.state=`free`,n.t=0);break}case`kabuto`:'),
 # --- a read attack id is spent (cannot score twice) ---
 ('t.hitDone=!0,this.counterSuccess()', 't.hitDone=!0,n.readIds.has(t.atkId)||(n.readIds.add(t.atkId),this.counterSuccess())'),
]
