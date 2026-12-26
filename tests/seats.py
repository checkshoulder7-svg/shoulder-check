# four phones and the seats: coming in late, taking over from the computer, leaving, dropping out, and getting your own seat back: seats.py [WxH]
import sys,time; from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    def phone(n,q=''):
        c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda x:E.append(n+' '+str(x)[:200])); g.goto('http://localhost:8123/?server=http://localhost:8787'+q); g.wait_for_function('window.__cl',timeout=60000); g.wait_for_timeout(300); g.fill('#nm',n); g.evaluate('document.activeElement.blur()'); g.evaluate("window.T=[];new MutationObserver(()=>{const t=document.querySelector('#toast');if(t&&t.innerText&&T[T.length-1]!==t.innerText)T.push(t.innerText)}).observe(document.body,{childList:true,subtree:true,characterData:true})"); return g
    tap=lambda g,q: g.evaluate("q=>document.querySelector(q).click()",q); has=lambda g,q: g.evaluate("q=>!!document.querySelector(q)",q); shot=lambda g,n: g.screenshot(path=f'/tmp/seat_{n}_{W}.png')
    robots=lambda g: sorted(g.evaluate("[...document.querySelectorAll('#tops .pc')].filter(e=>e.querySelector('.n .ic')).map(e=>e.querySelector('.n').innerText.trim())"))
    def join(n,code): g=phone(n); tap(g,'[data-a=join]'); g.fill('#cd',code); tap(g,'[data-a=join-go]'); return g
    def play(gs,secs): # everybody present takes their turns
        e=time.time()+secs
        while time.time()<e:
            for g in gs:
                try: g.evaluate("(document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=nobid]')||document.querySelector('.acts .main[data-a=roll]:not([disabled])')||document.querySelector('.acts .main[data-a=end]:not([disabled])')||{click(){}}).click()")
                except Exception: pass
            time.sleep(.4)
    a=phone('Ann'); tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big'); code=a.inner_text('.codebox .big').strip(); z=join('Bob',code); z.wait_for_selector('.codebox .big',timeout=20000); time.sleep(.5); tap(a,'[data-a=bot]'); time.sleep(.8); tap(a,'[data-a=start]'); [g.wait_for_selector('#dock') for g in (a,z)]; time.sleep(1.5)
    bot=a.evaluate("__cl.D.players.find(p=>p.bot).name"); ok(robots(a)==[bot],f'a robot stands beside {bot} and nobody else'); shot(a,'table')
    c=join('Cy',code); c.wait_for_selector('.sheet .jns',timeout=20000); time.sleep(.8); t=c.inner_text('.sheet'); shot(c,'late'); ok('The computer is playing these' in t and bot in t and 'Computer player' in t,'coming in late: it says which seats the computer plays'); ok(c.evaluate("[...document.querySelectorAll('.jns button.jn')].map(e=>e.querySelector('.n').firstChild.nextSibling?.textContent||'').join()").strip()==bot,'only those can be taken'); ok('Ann' in t.split('Playing now')[1] and 'Bob' in t.split('Playing now')[1],'and who is really there: '+[x for x in t.split('\n') if 'Playing now' in x][0]); ok(c.evaluate("[...document.querySelectorAll('.sheet .jn, .sheet button')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&r.left>=0})"),'nothing sticks out')
    tap(z,'[data-a=menu]'); time.sleep(.3); tap(z,'[data-a=leave]'); time.sleep(.3); tap(z,'[data-a=leave-now]'); time.sleep(1.5); ok('Bob left. The computer plays for them now.' in a.evaluate('T'),'Bob leaves, and Ann is told'); ok(robots(a)==sorted([bot,'for Bob']),'with a robot beside his name too'); shot(a,'left'); t=c.inner_text('.sheet'); ok('Bob left the game' in t,'the late one sees that he left'); shot(c,'late2')
    c.evaluate("[...document.querySelectorAll('.jns button.jn')].find(e=>e.innerText.includes('Bob')).click()"); c.wait_for_function('__cl.you'); time.sleep(1); ok('Cy takes over from the computer, in Bob\u2019s place.' in a.evaluate('T'),'taking over, and Ann is told: '+a.evaluate('T[T.length-1]')); t1=time.time()
    while time.time()-t1<15 and robots(a)!=[bot]: time.sleep(.2) # it may still be showing somebody's move
    ok(robots(a)==[bot] and not has(c,'.sheet'),f'the robot is gone after {time.time()-t1:.1f} s, a person plays there now')
    ac=a.context; a.close(); t0=time.time(); d=join('Dee',code); d.wait_for_selector('.sheet .jns',timeout=20000); time.sleep(.8); t=d.inner_text('.sheet'); ok('Away, seat kept' in t and 'Ann' in t,'Ann drops out: her seat is shown as kept, not as free'); shot(d,'away')
    while time.time()-t0<200 and not c.evaluate("__cl.D.players.some(p=>p.auto)"): play([c],3)
    ok(c.evaluate("__cl.D.players.some(p=>p.auto)") and any('The computer plays for Ann until' in x for x in c.evaluate('T')),f'after {time.time()-t0:.0f} s the computer covers for her, and it says so'); time.sleep(1); ok('for Ann' in robots(c),'with the robot beside her name'); shot(c,'cover'); ok('the computer is covering' in d.inner_text('.sheet'),'and in the list')
    d.evaluate("[...document.querySelectorAll('.jns button.jn')].find(e=>e.innerText.includes('Ann')).click()"); time.sleep(.5); t=d.inner_text('.sheet'); shot(d,'sure'); ok('Are you Ann?' in t and not d.evaluate('__cl.you'),'tapping it asks first'); tap(d,'.sheet [data-a=seats]'); time.sleep(.4); ok('Away, seat kept' in d.inner_text('.sheet') and not d.evaluate('__cl.you'),'and going back takes nothing')
    a=ac.new_page(); a.on('pageerror',lambda x:E.append('Ann '+str(x)[:200])); a.goto('http://localhost:8123/?server=http://localhost:8787'); t0=time.time()
    while time.time()-t0<25 and 'for Ann' in robots(c): time.sleep(.3)
    ok('for Ann' not in robots(c) and any('Ann is back' in x for x in c.evaluate('T')),'she opens the game again and plays on, and everybody is told: '+a.evaluate('JSON.stringify(__cl.D&&__cl.D.players.map(p=>[p.name,!!p.bot,!!p.auto]))')); time.sleep(1); shot(a,'back'); ok(not E,f'no errors {E[:2]}'); b.close()
print('all good' if not bad else f'{bad} BAD')
