"""Pictures for the website version: the card people see when you send the link, and the screens Android shows before installing."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
import asyncio
from playwright.async_api import async_playwright
import sys
X0=int(sys.argv[1]) if len(sys.argv)>1 else 860
O=ROOT + 'web-icons/'; U='file://' + ROOT + 'out/test.html'
async def m():
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    g=await b.new_page(viewport={'width':1200,'height':630}); await g.goto(U); await g.add_style_tag(content='#hud,#nav,.fields{display:none!important}.hero{height:630px!important}.logo{left:56px!important;top:58px!important;animation:none!important}.logo .board{font-size:104px!important;padding:26px 44px 30px!important;border-width:7px!important;border-radius:28px!important;box-shadow:0 0 0 9px #1f2838,0 18px 0 #1f283833!important}.logo small{font-size:38px!important;margin-top:14px!important}.logo::before,.logo::after{width:34px!important;height:330px!important;border-width:7px!important}.hero .rig{width:460px!important;right:330px!important;bottom:3%!important}.hero .gander{height:400px!important;right:34px!important;bottom:3%!important}.hero .bub{right:52px!important;top:52px!important;max-width:420px!important;font-size:37px!important;padding:18px 28px 16px!important;border-width:7px!important;border-radius:30px!important;animation:none!important}.hero .bub::after{width:28px!important;height:28px!important;border-width:0 7px 7px 0!important;bottom:-19px!important;right:120px!important}')
    await g.evaluate("document.querySelector('.bub').textContent='Could you pass?';[...__t.Scene.all].pop().x=X0".replace('X0',str(X0))); await g.wait_for_timeout(700); await g.screenshot(path=O+'preview.jpg',type='jpeg',quality=86)
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); g=await c.new_page(); await g.goto(U); await g.wait_for_timeout(1200); await g.evaluate("Object.assign(__t.S,{nuts:345,km:52,stop:2,rounds:4,streak:3,last:__t.dayNo()});for(const id of Object.keys(__t.Q).slice(0,330))if(Math.random()<.45)__t.S.q[id]=[2,1,0,1];__t.go('home')"); await g.wait_for_timeout(1300)
    await g.screenshot(path=O+'shot-1.jpg',type='jpeg',quality=84)
    await g.evaluate("(()=>{const r=Math.random;let n=0;__t.S.seen.play=1;__t.go('play',{k:'sign',mode:'drive'})})()"); await g.wait_for_timeout(1500); await g.evaluate("document.querySelectorAll('.opt')[0].click()"); await g.wait_for_timeout(1000); await g.screenshot(path=O+'shot-2.jpg',type='jpeg',quality=84)
    await g.evaluate("__t.go('drill',{id:'park',k:'road'})"); await g.wait_for_timeout(400); await g.click('.dlg .btn'); await g.wait_for_timeout(700); await g.screenshot(path=O+'shot-3.jpg',type='jpeg',quality=84)
    await b.close(); await p.stop()
asyncio.run(m())
