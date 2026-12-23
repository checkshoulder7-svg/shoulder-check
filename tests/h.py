import asyncio,json,sys
from sheetw import ROOT,D
from playwright.async_api import async_playwright
URL='file://'+ROOT+'out/test.html'
class T:
    def __init__(s,w=390,h=844,d=2,**k): s.w,s.h,s.d,s.k=w,h,d,k; s.errs=[]
    async def __aenter__(s):
        s.p=await async_playwright().start()
        s.b=await s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-background-networking','--disable-sync','--disable-component-update'])
        s.c=await s.b.new_context(viewport={'width':s.w,'height':s.h},device_scale_factor=s.d,has_touch=s.w<700,**s.k)
        s.g=await s.c.new_page(); s.g.on('pageerror',lambda e:s.errs.append('PAGEERR '+str(e)[:400])); s.g.on('console',lambda m:s.errs.append('CONSOLE '+m.text[:300]) if m.type in('error','warning') else None)
        return s
    async def open(s,state=None):
        if state is not None:
            await s.c.add_init_script("try{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.setItem('shoulder-check-1',%s)}}catch(e){}"%json.dumps(json.dumps(state)))
        await s.g.goto(URL); await s.g.wait_for_timeout(900)
    async def shot(s,n,full=False,wait=0):
        if wait: await s.g.wait_for_timeout(wait)
        await s.g.screenshot(path=f'{D}{n}.png',full_page=full)
    async def __aexit__(s,*a):
        for e in dict.fromkeys(s.errs): print(e)
        await s.b.close(); await s.p.stop()
def go(f): asyncio.run(f())
