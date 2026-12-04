#!/usr/bin/env python3
"""Build the quarter-view check build from the untouched pre-change index.html.
usage: build.py <pre-change index.html> <out index.html>
All edits are exact-match replacements; the script aborts if an anchor is not found exactly once."""
import sys, pathlib
src, out = sys.argv[1], sys.argv[2]
here = pathlib.Path(__file__).parent
t = open(src, encoding='utf8').read()
hunter = (here/'qv_hunter.js').read_text(encoding='utf8')
debug = (here/'qv_debug.js').read_text(encoding='utf8')
def rep(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:60])
    t = t.replace(a, b)
# 1 new code (before the monster-state helper block; all game identifiers it uses are defined earlier)
rep('var En={circle:`circle`', hunter + '\n' + debug + '\nvar En={circle:`circle`')
# 2 flags: qv = quarter-view hunter art (default on), dbg = outline overlay
rep('en={hd:!0}', 'en={hd:!0,qv:!0,dbg:!1}')
# 3 sprite source
rep('function bn(e,t){if(en.hd)return $t(e);', 'function bn(e,t){if(en.qv)return QVsprite(e,t);if(en.hd)return $t(e);')
# 4 URL switches: ?art=hd (previous front-facing HD sprite) / ?art=legacy (oldest rig) / ?qvdebug=1
rep('/[?&]art=legacy/.test(location.search)&&(en.hd=!1),',
    '/[?&]art=legacy/.test(location.search)&&(en.hd=!1,en.qv=!1),/[?&]art=hd/.test(location.search)&&(en.qv=!1),/[?&]qvdebug=1/.test(location.search)&&(en.dbg=!0),')
# 5 shadow of the hunter: always on the ground (H=0); a little larger for the larger figure
rep('Cn(n,f(i.x),p(i.z)+1,11,4,0x66101820)', 'Cn(n,f(i.x),p(i.z)+1,en.qv?14:11,en.qv?5:4,0x66101820)')
# 6 body (and ghosts / trail / x-ray) is drawn at height i.h (visual only, default 0); shadow & rings stay at H=0
rep('t=f(i.x),n=p(i.z);(!e||e.sprite!==_.sprite', 't=f(i.x),n=p(i.z,i.h||0);(!e||e.sprite!==_.sprite')
rep('at(n,_.sprite,f(i.x),p(i.z),_.mirror,{alpha:b?.5:1,tint:x})', 'at(n,_.sprite,f(i.x),p(i.z,i.h||0),_.mirror,{alpha:b?.5:1,tint:x})')
rep('this.slashTrail(i,f(i.x),p(i.z),A)', 'this.slashTrail(i,f(i.x),p(i.z,i.h||0),A)')
rep('this.silhouette(_.sprite,f(i.x),p(i.z),_.mirror)', 'this.silhouette(_.sprite,f(i.x),p(i.z,i.h||0),_.mirror)')
# 7 sword trail for the quarter-view rig (model units scaled by QVK)
rep('if(en.hd){let r=Zt(Tn(e,i));', 'if(en.hd&&!en.qv){let r=Zt(Tn(e,i));')
rep('let u=pn(Tn(e,i)),d=u[0]*o-u[1]*s,f=u[0]*s+u[1]*o;l.push({x:t+(a.mirror?-d:d),y:n+f*c-u[2]})',
    'let u=pn(Tn(e,i)),kq=en.qv?QVK:1,d=u[0]*o*kq-u[1]*s*kq,f=u[0]*s*kq+u[1]*o*kq;l.push({x:t+(a.mirror?-d:d),y:n+f*c-u[2]*kq})')
# 8 debug overlay
rep('n.fillRect(0,0,n.w,n.h,J(q(`#ffffff`),r))}return n}slashTrail(', 'n.fillRect(0,0,n.w,n.h,J(q(`#ffffff`),r))}return en.dbg&&QVdebug(n,e,u,d),n}slashTrail(')
open(out, 'w', encoding='utf8').write(t)
print('built', out, len(t))
