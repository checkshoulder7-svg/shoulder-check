# the drive as a strip of frames, in every landscape: drive.py strip [landscape] [metre] [step]   or   drive.py lands [metre]
import sys
from h import *; from play import *
M=sys.argv[1]; A=sys.argv[2:]
JS=r"""(L)=>{const {Scene,THEMES}=__t;document.querySelector('#pp')?.remove();Scene.all.clear();const d=document.createElement('div');d.id='pp';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b0e1c;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;padding:6px;color:#fff;font:13px sans-serif';document.body.append(d);L.forEach(([th,x,w,h,o])=>{const b=document.createElement('div');b.style.cssText=`position:relative;width:${w}px;height:${h}px;background:#141a30;overflow:hidden`;d.append(b);const s=new Scene(b,{theme:th,calm:1,...o});Scene.all.delete(s);s.t=3;s.x=x;s.draw();b.insertAdjacentHTML('beforeend',`<i style="position:absolute;left:6px;top:4px">${th} ${x}</i>`)})}"""
HM={'hz':.64,'vx':.53}; QZ={'hz':.56,'vx':.34,'slope':.9,'pic':1}
async def m():
    async with T(1600,1030,1.3) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        if M=='strip':
            th=A[0] if A else 'canola'; x=float(A[1]) if len(A)>1 else 1000; dx=float(A[2]) if len(A)>2 else 14
            L=[[th,x+i*dx,390,500,HM] for i in range(8)]
        else:
            x=float(A[0]) if A else 1040; L=[[k,x,390,500,HM] for k in ('canola','wheat','lake','park')]+[[k,x,390,340,QZ] for k in ('dusk','winter','north','wheat')]
        await t.g.evaluate(JS,L); await t.shot('drive_'+M,wait=300)
go(m)
