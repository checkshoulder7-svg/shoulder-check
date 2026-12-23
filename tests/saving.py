from h import *; from play import *; import base64
async def m():
    async with T() as t:
        await t.open(); g=t.g
        await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.wait_for_timeout(900); await playthrough(g,wrong=(2,)); await g.wait_for_timeout(1500)
        a=await g.evaluate("JSON.stringify(__t.S)"); await g.reload(); await g.wait_for_timeout(800); b=await g.evaluate("JSON.stringify(__t.S)"); print('reload keeps everything:',a==b,len(a))
        code=await g.evaluate("__t.toCode()"); print('code length',len(code)); r=await g.evaluate("(c)=>{const x=__t.fromCode(c);return [JSON.stringify({...x,recent:[]})===JSON.stringify({...__t.S,recent:[]}),__t.fromCode('hello'),__t.fromCode('SC1-abc')]}",code); print('code round trip:',r)
        evil={'v':1,'nuts':'<img src=x onerror=window.pwn=1>','km':'9e99','best':{'shoulder':'<img src=x onerror=window.pwn=1>','__proto__':3},'mocks':{'c5':[{'s':'<b>','p':1,'d':1}],'<img>':[]},'own':{'rust':1,'<x>':1},'car':'<x>','track':'constructor','goals':{'d':1,'l':[{'k':'constructor'},{'k':'right'},{'k':'haul'}]},'q':{'<i>':[1]},'stop':99,'box':{'tin':'<b>'}}
        c='SC1-'+base64.b64encode(json.dumps(evil).encode()).decode()
        print(await g.evaluate("(c)=>{const x=__t.fromCode(c);return JSON.stringify(x)}",c))
        # through the UI
        await g.click('#h-set'); await g.wait_for_timeout(300); await g.click('#mv'); await g.wait_for_timeout(300); await g.fill('#c2',c); await g.click('#ld'); await g.wait_for_timeout(700)
        for k in ("'track','road'","'track','c5'","'garage'","'trip'"): await g.evaluate(f"__t.go({k})"); await g.wait_for_timeout(300)
        print('injected?',await g.evaluate("window.pwn"))
        # streak over days
        print(await g.evaluate("""(()=>{const o=[],D=Date,b=D.now();let off=0;window.Date=class extends D{constructor(...a){a.length?super(...a):super(b+off*864e5)}static now(){return b+off*864e5}};const S=__t.S;Object.assign(S,{streak:0,last:0,heater:0});return o})()"""))
    # storage blocked
    async with T() as t:
        await t.c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
        await t.open(); g=t.g; await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.wait_for_timeout(900); print('blocked storage, round played:',await playthrough(g)); await g.wait_for_timeout(800); print('nuts',await g.evaluate("__t.S.nuts"))
    async with T(reduced_motion='reduce') as t:
        await t.open(); g=t.g; await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.wait_for_timeout(900); print('reduced motion, round played:',await playthrough(g)); await g.wait_for_timeout(1500); await t.shot('rm1')
        await g.evaluate("__t.S.box.gold=1;__t.go('garage')"); await g.wait_for_timeout(500); await g.click('.boxbtn'); 
        for i in range(8):
            if await g.evaluate("document.querySelector('#ovl').hidden"): break
            await g.mouse.click(195,500); await g.wait_for_timeout(700)
        print('toolbox closed after',i,'taps'); await g.evaluate("__t.go('drill',{id:'first',k:'road'})"); await g.wait_for_timeout(1500); await t.shot('rm2')
go(m)
