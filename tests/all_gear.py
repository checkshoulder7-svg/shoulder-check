# all 29 vehicles, side and back, with the same gear: all_gear.py "gear" [out]   e.g. "bear", "canoe", "goose+bison"
import sys
from h import *; from play import *
G=sys.argv[1] if len(sys.argv)>1 else 'bear'; OUT=sys.argv[2] if len(sys.argv)>2 else 'all_gear'
JS=r"""([g])=>{const {VEHICLES,vehSvg,rearSvg}=__t;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#5b557f,#8a6f8f);display:grid;grid-template-columns:repeat(6,1fr);gap:2px 8px;align-content:start;padding:4px;color:#fff;font:12px sans-serif;overflow:hidden';d.innerHTML=Object.keys(VEHICLES).map(id=>`<div style='position:relative;display:flex;align-items:flex-end;justify-content:flex-end;gap:24px;padding:34px 12px 0 0'>${vehSvg(id,g).replace('<svg','<svg style=\"width:150px;height:auto;overflow:visible\"')}${rearSvg(id,g).replace('<svg','<svg style=\"width:92px;height:auto;overflow:visible;margin-top:-34px\"')}<span style='position:absolute;left:2px;top:0'>${id}</span></div>`).join('');document.body.append(d)}"""
async def m():
    async with T(1880,800,1.3) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        await t.g.evaluate(JS,[G]); await t.shot(OUT,wait=300)
go(m)
