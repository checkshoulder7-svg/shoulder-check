# joining by code: a slip keeps its letters and never costs you the game you were in; a game that is gone says so; messages never sit on the choices or behind the keyboard
import sys, time
from playwright.sync_api import sync_playwright
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t)
U='http://localhost:8123/?server=http://localhost:8787'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    def phone(w=390,h=844,**ls):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto(U); g.evaluate('o=>{localStorage.clear();for(const k in o)localStorage["cl."+k]=JSON.stringify(o[k])}',ls); g.goto(U); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(1900); return g
    tap=lambda g,q: g.evaluate('q=>document.querySelector(q).click()',q); toast=lambda g: g.inner_text('#toast'); rows=lambda g: g.evaluate("[...document.querySelectorAll('.dep')].map(d=>[...d.querySelectorAll('i:not(.p)')].map(i=>i.textContent||' ').join('').trim())")
    BOX="q=>{const a=document.querySelector('#toast span').getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),[...document.querySelectorAll(q)].some(e=>{const r=e.getBoundingClientRect();return r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top})]}"
    a=phone(name='Ann'); tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big',timeout=30000); code=a.inner_text('.codebox .big').strip(); print('     code',code)
    wrong=code[:3]+('X' if code[3]!='X' else 'Z'); z=phone(name='Bob',last={'code':code,'at':time.time()*1000,'v':5}); ok(rows(z)[0]=='BACK TO '+code,'a game to go back to'); tap(z,'[data-a=join]'); z.fill('#cd',wrong); tap(z,'[data-a=join-go]'); z.wait_for_function("document.querySelector('#toast').innerText.includes('No game')",timeout=15000); z.wait_for_timeout(500)
    ok(z.input_value('#cd')==wrong and z.evaluate("[...document.querySelectorAll('.cflaps b')].map(b=>b.textContent).join('')")==wrong,f'a wrong code stays up to be put right: {z.input_value("#cd")}'); t=z.evaluate(BOX,'.cflaps'); ok(t[1]<100 and not t[2],f'the message is at the top, clear of the keyboard and the letters {t}'); z.screenshot(path='/tmp/code1.png')
    z.touchscreen.tap(60,120); z.wait_for_timeout(200); z.keyboard.press('Backspace'); z.keyboard.type(code[3].lower()); tap(z,'[data-a=join-go]'); z.wait_for_selector('.codebox .big',timeout=15000); ok(z.inner_text('.codebox .big').strip()==code,'one letter put right and they are in'); tap(z,'.lobby [data-a=quit],.lobby [data-a=home],.lobby .iconb'); z.context.close()
    z=phone(name='Bob',last={'code':code,'at':time.time()*1000,'v':5}); tap(z,'[data-a=join]'); z.fill('#cd',wrong); tap(z,'[data-a=join-go]'); z.wait_for_function("document.querySelector('#toast').innerText.includes('No game')",timeout=15000); tap(z,'[data-a=home]'); z.wait_for_timeout(500); ok(rows(z)[0]=='BACK TO '+code,'the wrong code did not cost them their own game'); z.context.close()
    z=phone(name='Bob',last={'code':wrong,'at':time.time()*1000,'v':5}); tap(z,'[data-a=re-online]'); z.wait_for_function("document.querySelector('#toast').innerText.length>5",timeout=15000); z.wait_for_timeout(400); ok('any more' in toast(z) and rows(z)[0]=='PLAY ONLINE',f'a game that is gone: "{toast(z)}", and it leaves the board'); t=z.evaluate(BOX,'.deps,.star,.title'); ok(not t[2],f'the message covers none of the choices {t}'); z.screenshot(path='/tmp/code2.png'); z.context.close()
    for w,h in ((360,640),(320,568),(844,390),(667,375)):
        z=phone(w,h); tap(z,'[data-a=new]'); z.wait_for_timeout(400); t=z.evaluate(BOX,'.deps,.title'); ok('name' in toast(z) and not t[2],f'{w}x{h}: a message beside the choices, not on them {t}'); z.screenshot(path=f'/tmp/code3_{w}.png'); z.context.close()
    ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
