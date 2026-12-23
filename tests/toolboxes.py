# opening toolboxes: every stage
from h import *; from sheetw import sheet, D
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'box':{'tin':2,'chrome':2,'gold':2},'stars':3,'rounds':31,'mocks':{},'track':'c5'}
async def m():
    import sys
    W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (412,892)
    async with T(W,H,2) as t:
        g=t.g; await t.open(ST); await t.shot('u0',wait=300)
        for n,tier in enumerate(('tin','chrome','gold')):
            await g.evaluate("__t.go('home')"); await g.wait_for_timeout(200); await g.evaluate(f"document.querySelector('.boxbtn[data-b={tier}]').click()"); await t.shot(f'u{n}a',wait=700)
            for i in range(3): await g.mouse.click(W//2,H//2); await g.wait_for_timeout(380)
            await t.shot(f'u{n}b',wait=1100)
            for j in range(4):
                await g.mouse.click(W//2,H//2); await g.wait_for_timeout(900)
                if await g.evaluate("document.querySelector('#ovl').hidden"): break
                await t.shot(f'u{n}c'); print(tier,j,await g.evaluate("document.querySelector('.prize')?.innerText+' | '+document.querySelector('#ub')?.textContent"))
    import os
    L=[x for x in ['u0','u0a','u0b','u0c','u1a','u1b','u1c','u2a','u2b','u2c'] if os.path.exists(D+x+'.png')]
    sheet(L[1:6],'uu0',1100); sheet(L[6:],'uu1',1100)
go(m)
