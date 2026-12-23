# drag, fling and pinch at the page like a real thumb: does anything that should stay put move?
import asyncio
from playwright.async_api import async_playwright
U='http://localhost:8123/shoulder-check/'; UA='Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Mobile Safari/537.36'
P="()=>{const r=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top)]};const v=visualViewport;return JSON.stringify({page:[scrollX,scrollY,v.scale,Math.round(v.offsetLeft),Math.round(v.offsetTop)],hud:r('#hud'),nav:r('#nav'),bar:r('.pbar')})}"
async def main():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    c=await b.new_context(viewport={'width':393,'height':790},device_scale_factor=1,has_touch=True,is_mobile=True,user_agent=UA,service_workers='block'); await c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})"); g=await c.new_page(); await g.goto(U); await g.wait_for_timeout(900); s=await c.new_cdp_session(g)
    async def drag(x0,y0,x1,y1,n=8):
        await s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
        for i in range(1,n+1): await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/n,'y':y0+(y1-y0)*i/n}]}); await g.wait_for_timeout(12)
        mid=await g.evaluate(P); await s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(350); return mid
    async def pinch(cx,cy):
        await s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx-20,'y':cy,'id':0},{'x':cx+20,'y':cy,'id':1}]})
        for i in range(1,9): await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx-20-i*14,'y':cy,'id':0},{'x':cx+20+i*14,'y':cy,'id':1}]}); await g.wait_for_timeout(12)
        await s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(300)
    for name,js in (('home',"__t.go('home')"),('subject',"__t.go('track','c5')"),('question',"__t.go('play',{k:'c5',mode:'drive'})"),('garage',"__t.go('garage')"),('road trip',"__t.go('trip')")):
        await g.evaluate(js); await g.wait_for_timeout(700); a=await g.evaluate(P); bad=[]
        for d in ((200,300,40,300),(200,300,380,310),(200,200,200,700),(200,600,200,80),(100,650,360,120)):
            m=await drag(*d); e=await g.evaluate(P)
            if m!=a or e!=a: bad.append((d,m,e))
        await pinch(200,400); e=await g.evaluate(P)
        if e!=a: bad.append(('pinch',e))
        print(name,'held still' if not bad else bad,'| content scrolled to',await g.evaluate("Math.round(document.querySelector('#view').scrollTop)"))
    await b.close(); await p.stop()
asyncio.run(main())
