# the screens every_screen.py doesn't reach: first run, results, practice test, a prize, the other drills, and each region on the front page
from h import *; from play import *; from sheetw import sheet
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1,'semi':1,'bus':1,'mus':1},'tops':{'fish':1},'top':'fish','car':'mus','stop':6,'box':{'tin':2,'chrome':1,'gold':1},'stars':6,'rounds':31,'mocks':{'c5':[{'s':27,'p':1,'d':20800}]},'track':'c5','seen':{'inst':1,'gift':1}}
async def m():
    async with T(390,844,2) as t:
        g=t.g; await t.open(); await t.shot('y1',wait=300)
        await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.wait_for_timeout(900); await t.shot('y2')
    async with T(390,844,2) as t:
        g=t.g; await t.open(ST)
        await g.evaluate("__t.go('result',{o:{k:'c5',mode:'drive'},R:{ok:9,n:10,combo:3,top:7,km:11,miss:[{q:__t.POOL.c5.find(q=>q.sg)},{q:__t.POOL.c5[3],fixed:1}],fixed:1},of:10})"); await t.shot('y3',wait=3600)
        await g.evaluate("__t.go('mock','c5')"); await g.wait_for_timeout(300); await t.shot('y4',wait=300); await g.click('#go1'); await g.wait_for_timeout(300); await g.evaluate("document.querySelectorAll('.opt')[1].click()"); await t.shot('y5',wait=300)
        await g.evaluate("document.querySelector('#ms').click()"); await t.shot('y6',wait=400); await g.evaluate("document.querySelector('#hd').click()"); await t.shot('y7',wait=1800)
        await g.evaluate("__t.go('drill',{id:'order',k:'road'})"); await g.wait_for_timeout(500); await g.evaluate("document.querySelectorAll('.steps button')[0].click()"); await t.shot('y8',wait=500)
        await g.evaluate("__t.go('drill',{id:'shoulder',k:'road'})"); await g.wait_for_timeout(500); await g.evaluate("document.querySelector('.head .pL').innerHTML=__t.sideView('L','car');document.querySelector('.head').classList.add('L')"); await t.shot('y9',wait=500)
        await g.evaluate("document.querySelector('.head').classList.remove('L');document.querySelector('.head .pR').innerHTML=__t.sideView('R','bike');document.querySelector('.head').classList.add('R')"); await t.shot('y10',wait=500)
        await g.evaluate("__t.go('home')"); await g.evaluate("document.querySelector('.boxbtn[data-b=gold]').click()"); await g.wait_for_timeout(300)
        for i in range(3): await g.mouse.click(195,380); await g.wait_for_timeout(260)
        await g.wait_for_timeout(900); await g.mouse.click(195,300); await t.shot('y11',wait=900)
        await g.evaluate("__t.go('drill',{id:'exam',k:'road'})"); await t.shot('y12',wait=500)
        n=13
        for km,car in ((0,'rust'),(50,'camp'),(180,'pick'),(360,'comb'),(900,'dump'),(1300,'plow'),(1900,'tund'),(2256,'ufo')):
            await g.evaluate(f"__t.S.km={km};__t.S.car='{car}';__t.go('home')"); await t.shot(f'y{n}',wait=500); n+=1
        await g.evaluate("__t.go('trip')"); await t.shot('y21',wait=700); await g.evaluate("document.querySelector('#view').scrollTop=0"); await t.shot('y22',wait=300)
        await g.evaluate("__t.S.km=5;__t.go('trip')"); await g.evaluate("document.querySelector('#view').scrollTop=99999"); await t.shot('y23',wait=500)
        await g.evaluate("__t.go('garage')"); await g.evaluate("document.querySelector('#view').scrollTop=99999"); await t.shot('y24',wait=500)
    sheet(['y1','y2','y3','y4','y5','y6'],'yy0',1000); sheet(['y7','y8','y9','y10','y11','y12'],'yy1',1000); sheet(['y13','y14','y15','y16','y17','y18'],'yy2',1000); sheet(['y19','y20','y21','y22','y23','y24'],'yy3',1000)
go(m)
