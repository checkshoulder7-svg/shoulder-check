import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto('http://localhost:8123/'); g.fill('#nm','Sam'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/1home.png')
    g.click('[data-a=solo]'); g.wait_for_timeout(500); g.screenshot(path='/tmp/2lobby.png')
    g.click('[data-a=start]'); g.wait_for_timeout(1200); g.screenshot(path='/tmp/3game.png')
    # play for a while by tapping the main button
    n=0
    for i in range(400):
        st=g.evaluate("()=>({r:__cl.D&&__cl.D.round,over:__cl.D&&__cl.D.phase,step:__cl.D&&__cl.D.step})")
        for a in ['no','settle','buy','roll','end','nobid']:
            e=g.query_selector(f'[data-a={a}]:not([disabled])')
            if e:
                if a=='buy' and n==0: n=1; g.wait_for_timeout(300); g.screenshot(path='/tmp/4buy.png')
                try: e.click(timeout=500)
                except Exception as x: pass
                break
        if st['r'] and st['r']>=int(sys.argv[1] if len(sys.argv)>1 else 4): break
        g.wait_for_timeout(300)
    g.wait_for_timeout(1500); g.screenshot(path='/tmp/5mid.png'); print(st,errs)
    b.close()
