# every vehicle (side and back) and every roof topper on one sheet: garage_art.py [tops|cars|fit] [ids,...]
import sys
from h import *; from play import *
W=sys.argv[1]; ids=sys.argv[2] if len(sys.argv)>2 else ''
Q='style=\"width:%spx;height:auto\"'
JS={'tops':"(L)=>L.map(k=>`<div style='width:226px;text-align:center'>${topperSvg(k,'').replace('<svg','<svg width=226')}<br>${TOPPERS[k].n}</div>`)",
'cars':"(L)=>L.map(k=>`<div style='width:470px;display:flex;align-items:flex-end'>${vehSvg(k).replace('<svg','<svg style=\"width:290px;height:auto\"')}${rearSvg(k).replace('<svg','<svg style=\"width:170px;height:auto\"')}</div>`)",
'fit':"(L)=>Object.keys(VEHICLES).slice(FROM,FROM+15).map((c,i)=>{const k=L[i%L.length];return `<div style='width:460px;display:flex;align-items:flex-end;margin-bottom:-26px'>${vehSvg(c,k).replace('<svg','<svg style=\"width:260px;height:auto;overflow:visible\"')}${rearSvg(c,k).replace('<svg','<svg style=\"width:180px;height:auto;overflow:visible;margin-top:-20px\"')}</div>`})"}
JS['back']="(L)=>Object.keys(TOPPERS).filter(k=>TOPPERS[k].b).map(k=>rearSvg('sedan',k+'+dill').replace('<svg','<svg style=\"width:230px;height:auto;overflow:visible\"')).concat(['ice','mus','comb','bush','loco','ship'].map(c=>`<div style='width:460px;display:flex;align-items:flex-end'>${vehSvg(c,'sticks+bear').replace('<svg','<svg style=\"width:240px;height:auto;overflow:visible\"')}${rearSvg(c,'sticks+bear').replace('<svg','<svg style=\"width:170px;height:auto;overflow:visible\"')}</div>`))"
JS['fit2']=JS['fit'].replace('FROM','15'); JS['fit']=JS['fit'].replace('FROM','0')
async def m():
    async with T(1440,900,1.25) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}})
        await t.g.evaluate("([w,ids,src])=>{const {VEHICLES,TOPPERS,vehSvg,rearSvg,topperSvg}=__t,f=eval(src),L=ids?ids.split(','):Object.keys(w=='cars'?VEHICLES:TOPPERS);const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#2b3560;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;padding:8px;color:#fff;font:14px sans-serif;overflow:hidden';d.innerHTML=f(L).join('');document.body.append(d)}",[W,ids,JS[W]])
        await t.shot('art_'+W,wait=500)
go(m)
