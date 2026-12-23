# the train ride and the end of the line
from h import *; from sheetw import sheet
B={'v':1,'tv':2,'nuts':1284,'km':2110,'streak':12,'last':20809,'own':{'rust':1,'semi':1},'car':'semi','stop':18,'box':{'tin':0,'chrome':0,'gold':0},'stars':3,'rounds':31,'mocks':{},'track':'c5'}
async def m():
    L=[]
    for i,(km,st,car) in enumerate(((1962,18,'rust'),(2110,18,'semi'),(2300,19,'tund'),(0,0,'rust'))):
        async with T(412,892,2) as t:
            await t.open({**B,'km':km,'stop':st,'car':car,'own':{'rust':1,'semi':1,'tund':1}}); await t.g.evaluate("__t.go('trip')"); await t.shot(f'w{i}',wait=800); L.append(f'w{i}')
    sheet(L,'qb',1100)
go(m)
