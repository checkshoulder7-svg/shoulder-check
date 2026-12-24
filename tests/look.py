# single screens at full size, side by side: look.py sheet "name|js|km|car|wxh" ...   ( - for the usual value; car can be moped+goose+bear)
import sys
from h import *; from play import *; from sheetw import sheet
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1,'semi':1,'bus':1},'car':'rust','stop':6,'box':{'tin':2,'chrome':1,'gold':0},'stars':3,'rounds':31,'mocks':{'c5':[{'s':27,'p':1,'d':20800}]},'track':'c5','seen':{'inst':1,'gift':1}}
async def m():
    names=[]
    for a in sys.argv[2:]:
        name,js,km,car,wh=(a.split('|')+['-']*4)[:5]; st=dict(ST)
        if km!='-': st['km']=int(km); st.pop('stop')
        if car!='-': # "moped" or "moped+goose+bear": the vehicle, then what is on it
            car,*on=car.split('+'); st['car']=car; st['own']={**st['own'],car:1}
            FL='toque jam cord skeet dill flam cat pero snow disc elev bison quin aur bear'.split()
            for x in on: st['flag' if x in FL else 'top']=x; st.setdefault('tops',{})[x]=1
        w,h=(390,844) if wh=='-' else map(int,wh.split('x'))
        async with T(w,h,2) as t:
            await t.open(st)
            for part in js.split(';;'):
                if part.startswith('wait'): await t.g.wait_for_timeout(int(part[4:]))
                else: await t.g.evaluate(part)
            await t.shot(name,wait=700); names.append(name)
    if len(names)>1: sheet(names,sys.argv[1],1688 if len(names)<3 else 1100)
go(m)
