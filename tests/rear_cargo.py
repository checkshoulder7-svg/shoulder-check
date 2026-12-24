# every cargo from behind, very big, to judge the drawing itself: rear_cargo.py [vehicle]
import sys
from h import *; from play import *
CAR=sys.argv[1] if len(sys.argv)>1 else 'sedan'
async def m():
    async with T(1440,1000,1.5) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        await t.g.evaluate("""car=>{const {TOPPERS,rearSvg}=__t;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#5b557f,#c07a7a 60%,#2a3158);display:grid;grid-template-columns:repeat(6,1fr);gap:4px;color:#fff;font:14px sans-serif;overflow:hidden';d.innerHTML=Object.keys(TOPPERS).filter(k=>TOPPERS[k].b).map(k=>`<div style='position:relative;height:490px;overflow:hidden'>${rearSvg(car,k).replace('<svg','<svg style=\"position:absolute;left:-80px;bottom:0;width:400px;height:auto;overflow:visible\"')}<span style='position:absolute;left:6px;top:4px'>${k}</span></div>`).join('');document.body.append(d)}""",CAR)
        await t.shot('rear_cargo',wait=300)
go(m)
