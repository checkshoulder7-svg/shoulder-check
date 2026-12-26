# a phone on an older version meets the new one: update.py OLD_SITE NEW_SITE   (needs `node tests/online.mjs`, which is the new server)
import subprocess, shutil, sys, time, json, tempfile
from playwright.sync_api import sync_playwright
OLD,NEW=sys.argv[1:3]; PORT='8126'; U=f'http://localhost:{PORT}/'; N=json.load(open(NEW+'/version.json'))['id']
ON=f"async()=>(await caches.keys()).includes('corner-lot-{N}')&&!!document.querySelector('.page')"
def settle(g,t=25):
    e=time.time()
    while time.time()-e<t:
        time.sleep(.5)
        try:
            if g.evaluate(ON): return round(time.time()-e,1)
        except Exception: pass
    return None
def run(b,how):
    L=tempfile.mkdtemp(); shutil.copytree(OLD,L,dirs_exist_ok=True)
    srv=subprocess.Popen(['node','tests/serve.mjs',L,PORT],stdout=subprocess.DEVNULL); time.sleep(1.2)
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); c.add_init_script("window.CL_SERVER='http://localhost:8787'"); g=c.new_page(); errs=[]; g.on('pageerror',lambda x:errs.append(str(x)[:200]))
    try:
        g.goto(U); g.wait_for_function('navigator.serviceWorker.controller',timeout=30000); g.wait_for_timeout(1500); g.fill('#nm','Sam'); g.click('[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); g.click('[data-a=start]'); g.wait_for_selector('#dock'); g.wait_for_timeout(1500)
        code=json.loads(g.evaluate("fetch('http://localhost:8787/new',{method:'POST'}).then(r=>r.text())"))['code']
        live=lambda: shutil.copytree(NEW,L,dirs_exist_ok=True) # the new version goes online while this phone still has the old one
        if how!='playing': g.click('[data-a=menu]'); g.wait_for_timeout(420); g.click('[data-a=leave]'); g.wait_for_timeout(420); g.click('[data-a=leave-now]'); g.wait_for_selector('[data-a=join]') # since version 11 a game that wasn't left opens by itself
        if how!='join': live()
        if how=='playing': # nothing is swapped in the middle of a game, but it is ready when they go back to the opening screen
            g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(9000); print('  still in the game:', bool(g.query_selector('#dock')), end=', '); g.evaluate('window.__same=1'); g.click('[data-a=menu]'); g.wait_for_timeout(420); g.click('[data-a=leave]'); g.wait_for_timeout(420); g.click('[data-a=leave-now]'); t=settle(g); g.wait_for_timeout(5000); print('swapped on the opening screen:', not g.evaluate('window.__same'), end='')
        else:
            g.goto(U); g.evaluate('window.__same=1')
            if how=='back': g.wait_for_timeout(1500); g.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
            if how=='join':
                g.wait_for_timeout(1500); g.click('[data-a=join]'); g.fill('#cd',code); live(); told=set(); g.evaluate("document.querySelector('[data-a=join-go]').click()"); t0=time.time()
                while time.time()-t0<3:
                    try: told.add(g.evaluate("document.querySelector('#toast').innerText"))
                    except Exception: pass
                    time.sleep(.05)
                print('  told:', ' / '.join(x for x in told if x))
            t=settle(g); g.wait_for_timeout(5000); print(f'  new version ready after {t} s, page swapped:', not g.evaluate('window.__same'), end='')
        print(', now on:', (g.evaluate("(document.querySelector('.ltop h2')||document.querySelector('h1')||{}).innerText")), g.evaluate("(document.querySelector('.codebox .big')||{}).innerText||''"), '| name', g.evaluate("localStorage['cl.name']"), '| errors', errs)
    finally: c.close(); srv.kill(); shutil.rmtree(L)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist'])
    for how in (sys.argv[3].split(',') if len(sys.argv)>3 else ['open','back','join','playing']): print(how); run(b,how)
    b.close()
