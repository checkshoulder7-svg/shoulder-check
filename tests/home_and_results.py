from h import *
from sheetw import sheet
async def m():
    for i,(w,h) in enumerate(((360,640),(360,780),(412,915))):
        async with T(w,h,2) as t:
            g=t.g; await t.open({'v':1,'nuts':90,'km':300,'stop':1,'own':{'rust':1},'car':'rust','rounds':6,'q':{}}); print(w,h,'Gander:',await g.evaluate("document.querySelector('.bub').textContent")); await t.shot(f'h{i}',wait=500)
            await g.evaluate("__t.go('result',{o:{k:'c5',mode:'drive'},R:{ok:9,n:10,combo:3,top:6,km:9,miss:[],fixed:0},of:10})"); await t.shot(f'j{i}',wait=3300)
    sheet(['h0','j0','h1','j1','h2','j2'],'hs',900)
go(m)
