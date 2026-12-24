# one vehicle at a time, big: every cargo from the side and from behind. small_ones.py id[,id] [cargo,cargo] [flag]
import sys
from h import *; from play import *
IDS=sys.argv[1].split(','); L=sys.argv[2] if len(sys.argv)>2 else ''; FL=sys.argv[3] if len(sys.argv)>3 else 'bear'
JS=r"""([id,l,fl])=>{const {TOPPERS,vehSvg,rearSvg}=__t;document.querySelector('#sheet')?.remove();const L=[''].concat(l?l.split(','):Object.keys(TOPPERS).filter(k=>TOPPERS[k].b));const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#5b557f,#8a6f8f);display:grid;grid-template-columns:repeat(4,1fr);gap:4px 10px;align-content:start;padding:6px;color:#fff;font:13px sans-serif;overflow:hidden';d.innerHTML=L.map(k=>{const g=[k,fl==='-'?'':fl].filter(Boolean).join('+');return `<div style='position:relative;display:flex;align-items:flex-end;justify-content:center;gap:26px;padding-top:34px'>${vehSvg(id,k?g:'').replace('<svg','<svg style=\"width:205px;height:auto;overflow:visible\"')}${rearSvg(id,k?g:'').replace('<svg','<svg style=\"width:118px;height:auto;overflow:visible;margin-top:-34px\"')}<span style='position:absolute;left:4px;top:2px'>${id} ${k||'empty'}</span></div>`}).join('');document.body.append(d)}"""
async def m():
    async with T(1440,860,1.6) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        for i in IDS:
            await t.g.evaluate(JS,[i,L,FL]); await t.shot('small_'+i,wait=250)
go(m)
