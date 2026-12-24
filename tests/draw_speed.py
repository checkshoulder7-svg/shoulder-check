# how long one frame of the drive takes, with the processor slowed 4 times like a cheap phone: draw_speed.py
from h import *; from play import *
JS=r"""([th,o])=>{const {Scene,THEMES}=__t;document.querySelector('#pp')?.remove();Scene.all.clear();const h=document.createElement('div');h.id='pp';h.style.cssText='position:fixed;left:0;top:0;width:412px;height:560px;z-index:99999';document.body.append(h);const s=new Scene(h,{theme:th,...o});Scene.all.delete(s);s.x=900;for(let i=0;i<60;i++){s.x+=3;s.draw()}const c=s.c,T=[];for(let i=0;i<300;i++){s.x+=1.2;const a=performance.now();s.draw();T.push(performance.now()-a)}c.getImageData(0,0,1,1);T.sort((a,b)=>a-b);return [T[150],T[285],T[299]].map(x=>+x.toFixed(2))}"""
async def m():
    async with T(412,892,2) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}}); c=await t.c.new_cdp_session(t.g); await c.send('Emulation.setCPUThrottlingRate',{'rate':4})
        for th in ('canola','wheat','lake','park','winter'): print(th,'middle, slow, worst ms:',await t.g.evaluate(JS,[th,{'hz':.64,'vx':.53}]))
go(m)
