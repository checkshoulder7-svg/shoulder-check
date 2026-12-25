# the button on the opening screen: updbutton.py THIS_SITE NEWER_SITE
import subprocess, shutil, sys, time, json, tempfile
from playwright.sync_api import sync_playwright
OLD,NEW=sys.argv[1:3]; PORT='8127'; U=f'http://localhost:{PORT}/'; O,N=[json.load(open(d+'/version.json'))['n'] for d in (OLD,NEW)]
def ok(c,t): print(('ok   ' if c else 'BAD  ')+t)
L=tempfile.mkdtemp(); shutil.copytree(OLD,L,dirs_exist_ok=True); start=lambda: subprocess.Popen(['node','tests/serve.mjs',L,PORT],stdout=subprocess.DEVNULL); srv=start(); time.sleep(1.2)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist'])
    def phone():
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); g=c.new_page(); g.goto(U); g.wait_for_function('navigator.serviceWorker.controller',timeout=30000); g.wait_for_timeout(1500); g.fill('#nm','Sam'); g.evaluate('document.activeElement.blur()'); return c,g
    toast=lambda g: g.evaluate("(document.querySelector('#toast')||{}).innerText||''")
    def until(g,x,t):
        e=time.time()+t
        while time.time()<e:
            try:
                if x in toast(g): return True
            except Exception: pass
            time.sleep(.1)
        return False
    c,g=phone(); c2,g2=phone(); g.click('[data-a=update]'); ok(until(g,f'newest version, number {O}',9),'says so when it is the newest'); 
    srv.kill(); g.wait_for_timeout(3500); g.click('[data-a=update]'); ok(until(g,'reach the internet',12),'says so with no internet'); srv=start(); time.sleep(1.2)
    shutil.copytree(NEW,L,dirs_exist_ok=True); g.wait_for_timeout(3000); g.evaluate('window.__same=1'); g.click('[data-a=update]'); ok(until(g,f'Updated to version {N}',25),'gets the new one and says it has'); g.wait_for_timeout(500); ok(not g.evaluate('window.__same') and g.evaluate("document.querySelector('#nm').value")=='Sam','the page is the new one, the name is kept')
    g2.route('**/sw.js',lambda r:r.abort()); c2.route('**/sw.js',lambda r:r.abort()); g2.evaluate('window.__same=1'); g2.click('[data-a=update]'); ok(until(g2,f'Updated to version {N}',35),'even when the usual way is stuck'); ok(g2.evaluate("document.querySelector('#nm').value")=='Sam','name kept there too')
    b.close()
srv.kill(); shutil.rmtree(L)
