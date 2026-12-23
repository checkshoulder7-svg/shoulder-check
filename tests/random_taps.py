# random tapping for a minute and a half on three phones at once: any script error shows up here
import random
from h import *
B={'v':1,'tv':2,'nuts':5284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'box':{'tin':3,'chrome':2,'gold':1},'stars':3,'rounds':31,'mocks':{},'track':'c5'}
async def one(seed,w,h,km,st):
    r=random.Random(seed); seen={}
    async with T(w,h,1) as t:
        g=t.g; await t.open({**B,'km':km,'stop':st})
        import time; t0=time.time(); n=0
        while time.time()-t0<85:
            if n%40==39: await g.evaluate(r.choice(["__t.go('trip')","__t.go('home')","__t.go('garage')","__t.go('drill',{id:'park',k:'road'})","__t.go('mock','c5')","__t.go('play',{k:'air',mode:'blitz'})","__t.go('play',{k:'c1',mode:'haul'})"]))
            if n%55==54: s=r.choice([(w,h),(h,w),(w,h-200),(320,568)]); await g.set_viewport_size({'width':s[0],'height':s[1]})
            k=await g.evaluate("""s=>{const b=[...document.querySelectorAll('#ovl:not([hidden]) button,#ovl:not([hidden]) .unbox')];const a=b.length?b:[...document.querySelectorAll('button,[role=button]')].filter(e=>e.offsetParent&&!e.disabled);if(!a.length)return 'none';const e=a[Math.floor(s*a.length)];if(/Erase my progress|^Erase/.test(e.textContent))return 'skip';e.click();return __t.cur}""",r.random())
            seen[k]=seen.get(k,0)+1; n+=1; await g.wait_for_timeout(r.choice([40,120,300]))
        print(seed,'taps',n,'screens',seen,'km',await g.evaluate("__t.S.km"),'page wider than window:',await g.evaluate("document.documentElement.scrollWidth>innerWidth"))
async def m(): await asyncio.gather(one(1,412,892,433,6),one(2,360,640,2240,18),one(3,393,852,0,0))
go(m)
