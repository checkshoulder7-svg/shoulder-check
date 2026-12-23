"""Pictures for the website version: the card people see when you send the link, and the screens Android shows before installing. Build first."""
import asyncio, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
O = ROOT + 'web-icons/'; U = 'file://' + ROOT + 'out/test.html'
CARD = '''#hud,#nav,.fields,.leg1{display:none!important}.hero{height:630px!important}.next{left:64px!important;top:58px!important}.next small{font-size:34px!important}.next.new b{font-size:112px!important;letter-spacing:-4px!important;margin-top:4px}
.hero .rig{bottom:44px!important;width:286px!important}.hero .bub{bottom:196px!important;font-size:33px!important;max-width:none!important;padding:21px 28px 22px!important;border-radius:27px!important;animation:none!important;white-space:nowrap}.hero .bub::after{width:22px!important;height:22px!important;right:-9px!important;top:30px!important}'''
STATE = "Object.assign(__t.S,{nuts:345,km:371,stop:5,rounds:14,streak:9,last:__t.dayNo(),track:'c5',stars:5,car:'pick',own:{rust:1,pick:1,sedan:1,moped:1,bus:1}});for(const id of Object.keys(__t.Q).slice(0,330))if(Math.random()<.45)__t.S.q[id]=[2,1,0,1];"


async def main():
    p = await async_playwright().start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking'])
    g = await b.new_page(viewport={'width': 1200, 'height': 630}); await g.goto(U); await g.add_style_tag(content=CARD); await g.evaluate("document.querySelector('.bub').textContent='Could you pass?';__t.go('home');document.querySelector('.bub').textContent='Could you pass?';const s=[...__t.Scene.all].pop();s.x=2235;s.v=s.want=0"); await g.wait_for_timeout(700)
    await g.screenshot(path=O + 'preview.jpg', type='jpeg', quality=88)
    c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True); g = await c.new_page(); await g.goto(U); await g.wait_for_timeout(1000)
    await g.evaluate(STATE + "__t.go('home')"); await g.wait_for_timeout(800); await g.screenshot(path=O + 'shot-1.jpg', type='jpeg', quality=86)
    await g.evaluate("__t.S.seen.play=1;__t.POOL.sign.splice(0,1e4,...__t.POOL.sign.filter(q=>['moose','deer','curveR'].includes(q.sg)||/moose|deer/i.test(__t.SIGNS[q.sg].n)));__t.go('play',{k:'sign',mode:'drive'})"); await g.wait_for_timeout(1300)
    await g.evaluate("(()=>{const q=[...document.querySelectorAll('.opt')];q[1].click()})()"); await g.wait_for_timeout(1100); await g.evaluate("document.activeElement&&document.activeElement.blur()"); await g.screenshot(path=O + 'shot-2.jpg', type='jpeg', quality=86)
    await g.evaluate("__t.go('trip')"); await g.wait_for_timeout(900); await g.screenshot(path=O + 'shot-3.jpg', type='jpeg', quality=86)
    await b.close(); await p.stop()
asyncio.run(main())
