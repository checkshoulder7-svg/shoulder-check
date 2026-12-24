# the rides that tow, big enough to judge the drawing: four_small.py "cargo+flag,cargo+flag" [ids] [out]
import sys
from h import *; from play import *
G=(sys.argv[1] if len(sys.argv)>1 else 'fish+bear,goose+pero').split(','); IDS=(sys.argv[2] if len(sys.argv)>2 else 'moped,moto,quad,sled').split(','); OUT=sys.argv[3] if len(sys.argv)>3 else 'four_small'
JS=r"""([gs,ids])=>{const {vehSvg,rearSvg}=__t;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#5b557f,#8a6f8f);display:grid;grid-template-columns:repeat('+gs.length+',1fr);gap:0 20px;align-content:start;padding:10px 20px 10px 70px;overflow:hidden';d.innerHTML=ids.map(id=>gs.map(g=>`<div style='display:flex;align-items:flex-end;gap:60px;height:235px'>${vehSvg(id,g).replace('<svg','<svg style=\"width:340px;height:auto;overflow:visible\"')}${rearSvg(id,g).replace('<svg','<svg style=\"width:190px;height:auto;overflow:visible\"')}</div>`).join('')).join('');document.body.append(d)}"""
async def m():
    async with T(720*len(G)+60,235*len(IDS)+20,1.4) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        await t.g.evaluate(JS,[G,IDS]); await t.shot(OUT,wait=300)
go(m)
