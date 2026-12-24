# a phone with no 3D at all still gets a working board
import sys
from playwright.sync_api import sync_playwright
from multi_tap import tapmain
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); 
    for w,h in ((390,844),(844,390)):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,has_touch=True,is_mobile=True); c.add_init_script("const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:o.call(this,k,...a)}"); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Sam'); g.screenshot(path=f'/tmp/f0_{w}.png'); g.evaluate("__cl.A.solo()"); g.wait_for_selector('[data-a=start]:not([disabled])'); g.wait_for_timeout(500); g.click('[data-a=start]'); g.wait_for_selector('#dock')
        for _ in range(70): tapmain(g); g.wait_for_timeout(130)
        g.wait_for_timeout(1500); g.screenshot(path=f'/tmp/f1_{w}.png'); print(w,h,'round',g.evaluate('__cl.D.round'),'flat',g.evaluate('__cl.world.flat'),'button hidden',g.evaluate("document.querySelector('#vw').hidden"),'errors',errs)
    b.close()
