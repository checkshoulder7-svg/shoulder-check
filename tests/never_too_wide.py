# does anything ever make the page wider than the phone? (phones react by zooming out)
import asyncio, json, sys
from playwright.async_api import async_playwright
U='http://localhost:8123/shoulder-check/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
W="""()=>{window.__w={};const base=screen.width;(function f(){const k=__t.cur+(document.querySelector('#ovl').hidden?'':'+dialog');const w=Math.max(innerWidth,document.documentElement.scrollWidth);window.__w[k]=Math.max(window.__w[k]||0,w);requestAnimationFrame(f)})()}"""
async def main():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for w,h in ((393,790),(360,640),(320,568),(852,393)):
        c=await b.new_context(viewport={'width':w,'height':h},screen={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True,user_agent=UA,service_workers='block'); await c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300])); await g.goto(U); await g.wait_for_timeout(300); await g.evaluate(W)
        await g.evaluate("Math.random=(r=>()=>{const x=r();return x})(Math.random)"); await g.wait_for_timeout(9500)
        for v in ("'track','c5'","'track','road'","'play',{k:'sign',mode:'drive'}","'play',{k:'c5',mode:'haul'}","'play',{k:'sign',mode:'blitz'}","'mock','c5'","'drill',{id:'park',k:'road'}","'drill',{id:'shoulder',k:'road'}","'drill',{id:'first',k:'road'}","'drill',{id:'walk',k:'road'}","'drill',{id:'order',k:'road'}","'garage'","'trip'"):
            await g.evaluate(f"__t.go({v})"); await g.wait_for_timeout(500)
            if 'mock' in v: await g.click('#go1')
            if "'play'" in v and 'blitz' not in v:
                for i in range(3):
                    await g.click('.opt >> nth=1'); await g.wait_for_timeout(700); n=await g.query_selector('.pfoot .btn')
                    if n: await n.click()
                    await g.wait_for_timeout(600)
            await g.wait_for_timeout(1500)
        await g.evaluate("__t.S.box.gold=1;__t.S.seen.box1=0;__t.go('home')"); await g.evaluate("document.querySelector('[data-b=gold]').click()"); await g.wait_for_timeout(300)
        for i in range(6): await g.evaluate("document.querySelector('#ovl').click()"); await g.wait_for_timeout(600)
        r=await g.evaluate("window.__w"); print(w,h,'wider than the phone:',{k:v for k,v in r.items() if v>w} or 'never','| errors',errs); await c.close()
    await b.close(); await p.stop()
asyncio.run(main())
