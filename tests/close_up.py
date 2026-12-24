# a few vehicles very big, no gear, to judge the drawing itself: close_up.py ids [gear] [out] [columns]
import sys
from h import *; from play import *
IDS=sys.argv[1].split(','); G=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else ''; OUT=sys.argv[3] if len(sys.argv)>3 else 'close_up'
JS=r"""([ids,g])=>{const {vehSvg,rearSvg}=__t;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#5b557f,#8a6f8f);display:grid;grid-template-columns:1fr 1fr;gap:0 10px;align-content:start;padding:10px;overflow:hidden';d.innerHTML=ids.map(id=>`<div style='display:flex;align-items:flex-end;gap:20px;height:400px'>${vehSvg(id,g).replace('<svg','<svg style=\"width:560px;height:auto;overflow:visible\"')}${rearSvg(id,g).replace('<svg','<svg style=\"width:270px;height:auto;overflow:visible\"')}</div>`).join('');document.body.append(d)}"""
async def m():
    async with T(1760,400*((len(IDS)+1)//2)+20,1.2) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        await t.g.evaluate(JS,[IDS,G]); await t.shot(OUT,wait=300)
go(m)
