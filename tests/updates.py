# offline start, automatic update, saved progress, status bar colours - in Chrome with a real service worker
import asyncio, json, shutil, os, subprocess, re, sys
from sheetw import ROOT
sys.path.insert(0,ROOT)
from playwright.async_api import async_playwright
U='http://localhost:8123/shoulder-check/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
root=lambda p: open('/tmp/sc_root','w').write(p)
def variant(name,n,text):
    # a new release: same game with a changed line and version number
    v=json.load(open(ROOT+'src/version.json')); keep=open(ROOT+'src/version.json').read(); c5=open(ROOT+'src/core.js').read()
    json.dump({**v,'n':n,'news':text},open(ROOT+'src/version.json','w')); open(ROOT+'src/core.js','w').write(c5.replace("'All 107 of them'","'RELEASE %d'"%n))
    try:
        import importlib, build; importlib.reload(build); print('  built release',n,build.site(ROOT+'out/'+name+'/',build.page('web'),build.expose))
    finally: open(ROOT+'src/version.json','w').write(keep); open(ROOT+'src/core.js','w').write(c5)
async def main():
    N=json.load(open(ROOT+'src/version.json'))['n']; root(ROOT+'out/site'); variant('site3',N+1,'New version! Ten more truck questions.'); variant('site4',N+2,'New version! Fixed a sign.')
    p=await async_playwright().start(); b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    c=await b.new_context(viewport={'width':393,'height':790},device_scale_factor=1,has_touch=True,is_mobile=True,user_agent=UA); await c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await g.goto(U); await g.wait_for_timeout(1500); print('card shown in installed app:',await g.evaluate("!!document.querySelector('.inst')"),'| banner:',await g.evaluate("!!document.querySelector('.getapp')"))
    await g.evaluate("__t.S.nuts=777;__t.S.km=1300;__t.S.rounds=5;__t.flush()"); print('worker in control:',await g.evaluate("navigator.serviceWorker.ready.then(()=>new Promise(r=>setTimeout(()=>r(!!navigator.serviceWorker.controller),500)))"))
    # colours behind the clock
    async def bar(): return await g.evaluate("[document.querySelector('meta[name=theme-color]').content,getComputedStyle(document.querySelector('#sbar')).backgroundColor]")
    print('home',await bar()); await g.evaluate("__t.go('track','sign')"); print('signs',await bar()); await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); print('question',await bar()); await g.evaluate("__t.go('trip')"); print('trip',await bar()); await g.evaluate("__t.go('home')"); await g.click('#h-set'); print('dialog',await bar()); await g.click('.dlg [data-x]:last-of-type'); print('closed',await bar())
    # offline
    await c.set_offline(True); await g.reload(); await g.wait_for_timeout(1200); print('offline start: nuts',await g.evaluate("__t.S.nuts"),'| signs tile:',await g.evaluate("document.querySelector('[data-k=sign] small').textContent"),'| version',await g.evaluate('__t.VER.n'))
    await c.set_offline(False)
    # the next release arrives while the app is closed; the person opens it and touches nothing
    root(ROOT+'out/site3'); await g.close(); g=await c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300])); nav=[]; g.on('framenavigated',lambda f:nav.append(1)); await g.goto(U)
    try: v0=await g.evaluate('__t.VER.n')
    except Exception: v0='(already swapping)'
    await g.wait_for_timeout(4500)
    print('opened with version',v0,'-> now',await g.evaluate('__t.VER.n'),'| page loads',len(nav),'| tile:',await g.evaluate("document.querySelector('[data-k=sign] small').textContent"),'| Gander says:',await g.evaluate("document.querySelector('.bub').textContent"),'| nuts kept',await g.evaluate("__t.S.nuts"))
    # another arrives while they are mid-round
    await g.evaluate("__t.go('play',{k:'c5',mode:'drive'})"); await g.mouse.click(200,300); root(ROOT+'out/site4'); n0=len(nav)
    await g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); await g.wait_for_timeout(2500); print('mid-round: still on',await g.evaluate('__t.VER.n'),'reloads',len(nav)-n0,'| screen',await g.evaluate('__t.cur'))
    await g.evaluate("__t.go('home')"); await g.wait_for_timeout(300); print('home shows update row:',await g.evaluate("(document.querySelector('.upd')||{}).innerText")); await g.screenshot(path='shots/w_upd.png'); await g.click('.upd .btn'); await g.wait_for_timeout(2000); print('after tapping Update:',await g.evaluate('__t.VER.n'),'| nuts',await g.evaluate("__t.S.nuts"),'| Gander:',await g.evaluate("document.querySelector('.bub').textContent"),'| row gone:',await g.evaluate("!document.querySelector('.upd')"))
    print('caches kept:',await g.evaluate("caches.keys()"))
    # settings button, nothing new; then a new one
    await g.click('#h-set'); await g.click('#cku'); await g.wait_for_timeout(900); print('check, nothing new:',await g.evaluate("document.querySelector('#cku').textContent")); root(ROOT+'out/site'); await g.evaluate("document.querySelector('#cku').disabled=false"); await g.click('#cku'); await g.wait_for_timeout(3500); print('check, something new -> version',await g.evaluate('__t.VER.n'))
    print('errors',errs); await b.close(); await p.stop()
asyncio.run(main())
