# last look at every screen on an ordinary phone, final build
from h import *; from play import *; from sheetw import sheet
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1,'semi':1,'bus':1},'car':'rust','stop':6,'box':{'tin':2,'chrome':1,'gold':0},'stars':3,'rounds':31,'mocks':{'c5':[{'s':27,'p':1,'d':20800}]},'track':'c5'}
async def m():
    async with T(412,892,2) as t:
        g=t.g; await t.open(ST); await t.shot('z1',wait=500)
        await g.evaluate("document.querySelector('#view').scrollTop=9999"); await t.shot('z2',wait=400)
        await g.evaluate("__t.go('track','c5')"); await t.shot('z3',wait=700)
        await g.evaluate("__t.go('track','road')"); await t.shot('z4',wait=700)
        await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.wait_for_timeout(1500); await answer(g,True); await t.shot('z5',wait=900)
        await g.evaluate("document.querySelector('.pfoot .btn').click()"); await g.wait_for_timeout(600); await answer(g,False); await t.shot('z6',wait=900)
        await g.evaluate("__t.go('play',{k:'c5',mode:'blitz'})"); await t.shot('z7',wait=2500)
        await g.evaluate("__t.go('trip')"); await t.shot('z8',wait=900)
        await g.evaluate("__t.go('garage')"); await t.shot('z9',wait=900)
        await g.evaluate("__t.go('home')"); await g.wait_for_timeout(300); await g.click('#h-set'); await t.shot('z10',wait=600)
        await g.evaluate("document.querySelector('.dlg [data-x]').click()"); await g.wait_for_timeout(200)
        await g.evaluate("document.querySelector('.boxbtn').click()"); await t.shot('z11',wait=900)
        await g.evaluate("__t.go('drill',{id:'first',k:'road'})"); await t.shot('z12',wait=1600)
        await g.evaluate("__t.go('drill',{id:'shoulder',k:'road'})"); await t.shot('z13',wait=900)
        await g.evaluate("__t.go('drill',{id:'park',k:'road'})"); await g.wait_for_timeout(500); await g.click('.dlg .btn'); await t.shot('z14',wait=600)
        await g.evaluate("__t.go('drill',{id:'walk',k:'road'})"); await t.shot('z15',wait=900)
    sheet(['z1','z2','z3','z4','z5'],'zz0',1100); sheet(['z6','z7','z8','z9','z10'],'zz1',1100); sheet(['z11','z12','z13','z14','z15'],'zz2',1100)
go(m)
