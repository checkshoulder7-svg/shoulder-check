from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True); g=c.new_page(); e=[]; g.on('pageerror',lambda x:e.append(str(x)))
    g.goto('http://localhost:8124/?g=bcdf'); print('invite opens join page with', g.input_value('#cd'), '| address', g.url)
    g.goto('http://localhost:8124/'); g.wait_for_function('navigator.serviceWorker.controller'); g.wait_for_timeout(800); c.set_offline(True)
    import subprocess; subprocess.run(['pkill','-f','serve.mjs site 8124'])
    g.reload(); g.fill('#nm','Sam'); g.click('[data-a=solo]'); g.click('[data-a=start]'); g.wait_for_selector('#dock'); print('offline game starts', e)
    g.click('[data-a=menu]'); g.wait_for_timeout(420); g.click('[data-a=leave]'); g.wait_for_timeout(420); g.click('[data-a=leave-now]'); g.click('[data-a=new]'); g.wait_for_timeout(1500); print('online while offline:', g.inner_text('#toast')); b.close()
