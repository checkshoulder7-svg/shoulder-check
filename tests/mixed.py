# phones still on the version before this one, at a table that is already on the new one: mixed.py OLD_SITE   (needs `node tests/online.mjs` and the new build on 8123)
import subprocess,sys,time; from playwright.sync_api import sync_playwright
OLD=sys.argv[1]; bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
web=subprocess.Popen(['node','tests/serve.mjs',OLD,'8126'],stdout=subprocess.DEVNULL); time.sleep(1.2)
SEE="window.T=[];window.B=[];new MutationObserver(L=>{const t=document.querySelector('#toast');if(t&&t.innerText&&T[T.length-1]!==t.innerText)T.push(t.innerText);L.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains('bub')&&B.push(1)))}).observe(document.body,{childList:true,subtree:true,characterData:true})"
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
        def phone(n,old,code=None):
            c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block'); c.add_init_script("window.CL_SERVER='http://localhost:8787'"); g=c.new_page(); g.on('pageerror',lambda x:E.append(n+' '+str(x)[:200])); g.goto('http://localhost:8126/' if old else 'http://localhost:8123/?server=http://localhost:8787'); g.wait_for_selector('#nm',timeout=60000); g.wait_for_timeout(1500); g.fill('#nm',n); g.evaluate('document.activeElement.blur()'); g.evaluate(SEE)
            if code: tap(g,'[data-a=join]'); g.fill('#cd',code); tap(g,'[data-a=join-go]')
            return g
        tap=lambda g,q: g.evaluate("q=>document.querySelector(q).click()",q); has=lambda g,q: g.evaluate("q=>!!document.querySelector(q)",q); money=lambda g: g.evaluate("[...document.querySelectorAll('.pc .c')].map(e=>e.innerText).concat(document.querySelector('.mine .cash').innerText.split('\\n')[0]).sort().join()")
        def play(gs,secs):
            e=time.time()+secs
            while time.time()<e:
                for g in gs:
                    try: g.evaluate("(document.querySelector('#card [data-a=collect]')||document.querySelector('#card [data-a=buy]:not([disabled])')||document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=nobid]')||document.querySelector('.acts .main[data-a=roll]:not([disabled])')||document.querySelector('.acts .main[data-a=end]:not([disabled])')||{click(){}}).click()")
                    except Exception: pass
                time.sleep(.4)
        a=phone('Ann',True); tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big'); code=a.inner_text('.codebox .big').strip(); z=phone('Bob',False,code); z.wait_for_selector('.codebox .big',timeout=20000); time.sleep(.5); tap(a,'[data-a=bot]'); time.sleep(.8); tap(a,'[data-a=start]'); [g.wait_for_selector('#dock') for g in (a,z)]; time.sleep(1.5); ok(True,'an older phone starts a game with one on this version')
        play([a,z],45); time.sleep(5); ok(money(a)==money(z) and a.evaluate("+document.querySelector('.mine .cash small').innerText.match(/\\d+/)[0]")>1,f'they play, and both show the same: {money(a)} / {money(z)}')
        say=lambda g: (tap(g,'[data-a=saymenu]'),time.sleep(.4),tap(g,'.sheet [data-a=say][data-n=\"3\"]')); say(a); time.sleep(.8); say(z); time.sleep(.8); ok(len(a.evaluate('B'))==2 and len(z.evaluate('B'))==2,'what they say reaches both')
        tap(z,'[data-a=menu]'); time.sleep(.3); tap(z,'[data-a=leave]'); time.sleep(.3); tap(z,'[data-a=leave-now]'); time.sleep(1.5); play([a],15); ok(has(a,'#dock') and not E,'the other leaves, and the older phone plays on without trouble')
        c=phone('Cy',True,code); c.wait_for_selector('#dock',timeout=20000); time.sleep(1); tap(c,'[data-a=seats]'); time.sleep(.5); n=c.evaluate("document.querySelectorAll('.sheet [data-a=sit]').length"); c.evaluate("[...document.querySelectorAll('.sheet [data-a=sit]')].find(e=>e.innerText.includes('Bob')).click()"); time.sleep(1.5); ok('Cy' in a.evaluate("document.querySelector('#tops').innerText") and has(c,'.mine .cash'),f'an older phone can take over from the computer ({n} seats to choose from)')
        a.close(); d=phone('Dee',True,code); d.wait_for_selector('#dock',timeout=20000); time.sleep(1.5); tap(d,'[data-a=seats]'); time.sleep(.5); d.evaluate("([...document.querySelectorAll('.sheet [data-a=sit]')].find(e=>e.innerText.includes('Ann'))||{click(){}}).click()"); time.sleep(1); kept=d.evaluate("[...document.querySelectorAll('.sheet [data-a=seat-me]')].some(e=>e.innerText.includes('Ann'))"); ok((kept or 'Ann is only away. That seat is kept for them.' in d.evaluate('T')) and 'Ann' in d.evaluate("document.querySelector('#tops').innerText"),'but not a friend\u2019s seat who is only away: '+('it is listed as kept' if kept else str(d.evaluate('T')))); ok(not E,f'no errors {E[:2]}'); b.close()
finally: web.kill()
print('all good' if not bad else f'{bad} BAD')
