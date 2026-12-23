# old saves move to the new trip; parking, walk-around, order and the head-turn views
import asyncio,json
from h import T,go
from sheetw import sheet
async def m():
    async with T() as t:
        g=t.g; await t.open({'v':1,'nuts':90,'km':1180,'stop':3,'stars':4,'own':{'rust':1,'bus':1},'car':'bus','q':{},'set':{'sfx':True,'music':True,'buzz':True},'rounds':9,'streak':2,'last':20445})
        print('old save at Gimli (1,180 km) ->',await g.evaluate("[__t.S.km,__t.S.stop,__t.STOPS[__t.S.stop].n,__t.S.nuts,__t.S.stars,__t.S.car,__t.S.tv]"))
        await g.evaluate("__t.flush()"); await g.reload(); await g.wait_for_timeout(600); print('after reload ->',await g.evaluate("[__t.S.km,__t.S.stop,__t.S.tv]"))
        await g.evaluate("__t.S.km=60;__t.S.stop=2;__t.go('trip')"); await t.shot('a1',wait=700)
        await g.evaluate("document.querySelector('#view').scrollTop=0"); await t.shot('a2',wait=300)
        await g.evaluate("__t.go('drill',{id:'park',k:'road'})"); await g.wait_for_timeout(400); await g.click('.dlg .btn'); await t.shot('a3',wait=700)
        await g.evaluate("__t.go('drill',{id:'walk',k:'road'})"); await g.wait_for_timeout(500)
        b=await g.query_selector('.dlg .btn'); 
        if b: await b.click()
        await t.shot('a4',wait=500)
        await g.evaluate("__t.go('drill',{id:'order',k:'road'})"); await g.wait_for_timeout(500); await t.shot('a5',wait=400)
        await g.evaluate("__t.go('drill',{id:'shoulder',k:'road'})"); await g.wait_for_timeout(500); await g.evaluate("document.querySelector('.pL').innerHTML=__t.sideView('L','car');document.querySelector('.head').classList.add('L')"); await t.shot('a6',wait=500)
        await g.evaluate("document.querySelector('.pR').innerHTML=__t.sideView('R','bike');document.querySelector('.head').classList.remove('L');document.querySelector('.head').classList.add('R')"); await t.shot('a7',wait=500)
        await g.evaluate("__t.go('home')"); await g.wait_for_timeout(300); await g.evaluate("document.querySelector('#view').scrollTop=9999"); await t.shot('a8',wait=300)
        await g.evaluate("__t.go('mock','c5')"); await g.wait_for_timeout(300); await g.click('#go1'); await g.click('.opt >> nth=1'); await t.shot('a9',wait=400)
    sheet(['a1','a2','a3','a4','a5'],'as0',1000); sheet(['a6','a7','a8','a9'],'as1',1000)
go(m)
