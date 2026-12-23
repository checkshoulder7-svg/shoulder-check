# the map, home, garage and toolbox on many shapes of screen
from h import *; from sheetw import sheet
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'box':{'tin':1,'chrome':0,'gold':0},'stars':3,'rounds':31,'mocks':{},'track':'c5'}
async def m():
    A=[];B=[]
    for i,(w,h) in enumerate(((412,892),(360,640),(320,568),(852,393),(820,1180))):
        async with T(w,h,2 if w<700 else 1.5) as t:
            g=t.g; await t.open(ST); await t.shot(f'h{i}',wait=900)
            await g.evaluate("__t.go('trip')"); await t.shot(f'm{i}',wait=700)
            await g.evaluate("document.querySelector('#view').scrollTop=0"); await t.shot(f'n{i}',wait=300)
            await g.evaluate("document.querySelector('#view').scrollTop=99999"); await t.shot(f'o{i}',wait=300)
            (A if w<700 else B).extend([f'h{i}',f'm{i}',f'n{i}',f'o{i}'])
    sheet(A[:6],'qa0',1000); sheet(A[6:],'qa1',1000); sheet(B[:4],'qa2',420); sheet(B[4:],'qa3',900)
go(m)
