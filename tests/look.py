# opens the real game at a phone size and photographs a few moments: look.py 390x844 out_prefix
import sys
from playwright.sync_api import sync_playwright
w,h=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); pre=sys.argv[2] if len(sys.argv)>2 else '/tmp/s'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type in('error','warning') and 'GL Driver' not in m.text and '404' not in m.text and errs.append(m.text[:300]))
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(2500); g.fill('#nm','Sam'); g.evaluate('document.activeElement.blur()'); g.wait_for_timeout(600); g.screenshot(path=pre+'1.png')
    g.evaluate("__cl.A.solo()"); g.wait_for_timeout(3500); g.screenshot(path=pre+'2.png')
    g.click('[data-a=options]'); g.wait_for_timeout(700); g.screenshot(path=pre+'3.png'); g.click('.sheet [data-a=shut]')
    g.click('[data-a=start]'); g.wait_for_timeout(4500); g.screenshot(path=pre+'4.png'); print(errs); b.close()
