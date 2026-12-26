# a new version goes online while two phones are in the middle of a game on the old one: moveon.py OLD_PROJECT OLD_SITE NEW_SITE. OLD_PROJECT is the old source, for its server
import subprocess,shutil,sys,time,json,tempfile,os,signal
from playwright.sync_api import sync_playwright
OLD,OSITE,NSITE=sys.argv[1:4]; PORT='8127'; U=f'http://localhost:{PORT}/'; KEEP=tempfile.mkdtemp(); L=tempfile.mkdtemp(); shutil.copytree(OSITE,L,dirs_exist_ok=True); bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
def server(d): 
    p=subprocess.Popen(['node','tests/online.mjs'],cwd=d,env={**os.environ,'PORT':'8797','KEEP':KEEP},stdout=subprocess.PIPE,text=True,start_new_session=True); assert 'ready' in p.stdout.readline(); return p
def stop(p): os.killpg(p.pid,signal.SIGTERM); p.wait()
STATE="""()=>{const t=q=>(document.querySelector(q)||{}).innerText||'';return {screen:t('#dock')?'game':t('.codebox .big')?'lobby':'other',cash:t('.mine .cash').split('\\n')[0],round:(t('.mine .cash small').match(/\\d+/)||[])[0],others:[...document.querySelectorAll('#tops .pc')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()),n:document.querySelectorAll('#nw').length,toast:t('#toast')}}"""
srv=server(OLD); web=subprocess.Popen(['node','tests/serve.mjs',L,PORT],stdout=subprocess.DEVNULL); time.sleep(1.2)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); P=[]; E=[]
        for n in ('Ann','Bob'):
            c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); c.add_init_script("window.CL_SERVER='http://localhost:8797'"); g=c.new_page(); g.on('pageerror',lambda x:E.append(str(x)[:200])); g.goto(U); g.wait_for_function('navigator.serviceWorker.controller',timeout=30000); g.wait_for_timeout(800); g.fill('#nm',n); g.evaluate('document.activeElement.blur()'); P.append(g)
        a,z=P; a.evaluate("document.querySelector('[data-a=new]').click()"); a.wait_for_selector('.codebox .big'); code=a.inner_text('.codebox .big').strip(); z.evaluate("document.querySelector('[data-a=join]').click()"); z.fill('#cd',code); z.evaluate("document.querySelector('[data-a=join-go]').click()"); z.wait_for_selector('.codebox .big',timeout=20000); time.sleep(1); a.evaluate("document.querySelector('[data-a=start]').click()"); [g.wait_for_selector('#dock') for g in P]
        end=time.time()+75
        while time.time()<end:
            for g in P: g.evaluate("(document.querySelector('#card [data-a=collect]')||document.querySelector('#card [data-a=buy]:not([disabled])')||document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=nobid]')||document.querySelector('.acts .main:not([disabled])')||{click(){}}).click()")
            time.sleep(.5)
        time.sleep(6); before=[g.evaluate(STATE) for g in P]; print('     before:',before[0]); last=[json.loads(g.evaluate("localStorage['cl.last']")) for g in P]
        stop(srv); shutil.copytree(NSITE,L,dirs_exist_ok=True); time.sleep(3); srv=server('.'); new=json.load(open(NSITE+'/version.json'))
        for n,g in zip(('Ann','Bob'),P):
            t=time.time(); on=None
            while time.time()-t<60:
                try:
                    if g.evaluate(f"async()=>(await caches.keys()).includes('corner-lot-{new['id']}')&&!!document.querySelector('#nw')"): on=round(time.time()-t,1); break
                except Exception: pass
                time.sleep(.3)
            ok(on is not None,f'{n} is back in the game on the new version after {on} s')
        time.sleep(3); after=[g.evaluate(STATE) for g in P]; print('     after: ',after[0])
        for n,x,y in zip(('Ann','Bob'),before,after): ok(x['cash']==y['cash'] and x['round']==y['round'] and x['others']==y['others'],f"{n}: same money, same round, same people ({y['cash']}, round {y['round']})")
        t0=time.time(); seen=[]
        while time.time()-t0<120:
            q=P[0].evaluate(STATE); seen.append((q['round'],q['cash'],q['others'][0])) if not seen or seen[-1]!=(q['round'],q['cash'],q['others'][0]) else None
            if int(q['round'])>int(after[0]['round']): break
            for g in P: g.evaluate("(document.querySelector('#card [data-a=collect]')||document.querySelector('#card [data-a=buy]:not([disabled])')||document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=nobid]')||document.querySelector('.acts .main:not([disabled])')||{click(){}}).click()")
            time.sleep(.5)
        time.sleep(4); later=[g.evaluate(STATE) for g in P]; ok(later[0]!=after[0] and int(later[0]['round'])>int(after[0]['round']),f"and it plays on (round {later[0]['round']} after {time.time()-t0:.0f} s): {seen[:6]}"); ok(not E,f'no errors {E[:2]}'); b.close()
finally:
    web.kill(); stop(srv); shutil.rmtree(L); shutil.rmtree(KEEP)
print('all good' if not bad else f'{bad} BAD')
