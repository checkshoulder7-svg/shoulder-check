# the opening screen and the settings: everything fits and nothing is cut at any size, every switch does what it says and is remembered, and vibration has a switch of its own
import sys, time
from playwright.sync_api import sync_playwright
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t)
VIB="window.__v=[];Object.defineProperty(Navigator.prototype,'vibrate',{value(p){__v.push(p);return true},configurable:true});"
SEE="""(()=>{const out=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('.hbar>:not(span),.title,.mypic,.plate,.dep,.sheet header,.wdw,.door,.leave')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1))out.push(e.className+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}
for(const b of document.querySelectorAll('.dep i:not(.p) b')){if(!b.textContent)continue;const g=document.createRange();g.selectNodeContents(b);const r=g.getBoundingClientRect(),i=b.parentElement.getBoundingClientRect();if(r.width>i.width+.5)out.push('letter '+b.textContent+' '+r.width.toFixed(1)+'>'+i.width.toFixed(1))}
for(const e of document.querySelectorAll('.wdw span,.door span,.pill,.ver')){if(e.scrollWidth>e.clientWidth+1)out.push('text '+e.innerText)}
{const t=document.querySelector('.title');if(t){const f=parseFloat(getComputedStyle(t).fontSize),l=[...t.children].map(x=>x.getBoundingClientRect()),g=document.querySelector('.gate').getBoundingClientRect();if(l[l.length-1].top-l[0].top>f/2)out.push('title on two lines');if(g.top<l[0].bottom&&l[l.length-1].right>g.left)out.push('title under the board')}}
const P=document.querySelector('.deps'),h=document.querySelector('.hbar'),t=document.querySelector('.title');if(P&&h&&t){const a=P.getBoundingClientRect(),b=h.getBoundingClientRect(),c=t.getBoundingClientRect(),m=document.querySelector('.plate').getBoundingClientRect();if(b.bottom>a.top||c.right>a.left&&c.bottom>m.top&&c.left<a.right)out.push('on top of each other')}return out})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    def phone(w=390,h=844,init='',touch=True,ls={}):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); c.add_init_script(init); g=c.new_page(); g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://localhost:8123/')
        if ls: g.evaluate('o=>{localStorage.clear();for(const k in o)localStorage["cl."+k]=JSON.stringify(o[k])}',ls); g.reload()
        g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(1900); return g
    tap=lambda g,q: g.evaluate('q=>document.querySelector(q).click()',q); LS=lambda g,k: g.evaluate('k=>localStorage["cl."+k]',k)
    # every size, with and without games to go back to
    g=phone(ls={'name':'Wwwwwwwwwwww'}); tap(g,'[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); tap(g,'[data-a=start]'); g.wait_for_selector('#dock'); g.wait_for_timeout(1500); solo=g.evaluate('JSON.parse(localStorage["cl.solo"])'); g.context.close()
    rows=lambda g: g.evaluate("[...document.querySelectorAll('.dep')].map(d=>[...d.querySelectorAll('i:not(.p)')].map(i=>i.textContent||' ').join('').trim())")
    for w,h in ((568,320),(667,375)) if "quick" in sys.argv else ((320,568),(360,640),(360,800),(390,844),(430,932),(568,320),(667,375),(844,390),(932,430),(768,1024),(1280,800)):
        for n,ls in ((4,{'name':'Ann'}),(5,{'name':'Ann','last':{'code':'WMWM','at':time.time()*1000,'v':5}}),(7,{'name':'Wwwwwwwwwwww','last':{'code':'WMWM','at':time.time()*1000,'v':5},'solo':solo,'lan':solo})):
            g=phone(w,h,ls=ls,touch=w<1000); s=g.evaluate(SEE); R=rows(g)
            if n==7: g.screenshot(path=f'/tmp/home7_{w}.png')
            tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(500); s2=g.evaluate(SEE); ok(not s and not s2 and len(R)==n,f'{w}x{h} with {n} rows {s} {s2}'); g.context.close()
    print('    ',R)
    # the switches
    g=phone(init=VIB,ls={'name':'Ann'}); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); on=lambda g,a: g.evaluate("a=>{const e=document.querySelector(`.sheet [data-a=${a}]`);return e&&[e.classList.contains('on'),e.getAttribute('aria-checked'),e.innerText.trim().split('\\n').pop()]}",a); YES=[True,'true','On']; NO=[False,'false','Off']
    for a in ('sound','music','buzz','follow'):
        x=on(g,a); tap(g,f'.sheet [data-a={a}]'); g.wait_for_timeout(120); y=on(g,a); k=LS(g,a); tap(g,f'.sheet [data-a={a}]'); g.wait_for_timeout(120); ok(x==YES and y==NO and k=='false' and on(g,a)==YES and LS(g,a)=='true',f'{a}: lit, dark, lit again {x} {y} {k}')
    g.evaluate('__v.length=0'); tap(g,'.sheet [data-a=buzz]'); g.wait_for_timeout(60); q=g.evaluate('__v.slice()'); tap(g,'.sheet [data-a=buzz]'); g.wait_for_timeout(60); ok(q==[] and g.evaluate('__v.length')==1,'switching vibration on is felt, switching it off is not')
    def turn(g): # a turn of your own, against the computer
        tap(g,'[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); tap(g,'[data-a=start]'); g.wait_for_selector('#dock'); g.evaluate('__v.length=0'); t=time.time(); rolled=False
        while time.time()-t<45:
            rolled=g.evaluate("(()=>{const s=__cl.S;if(!s||__cl.busy)return false;const b=document.querySelector('.acts .main:not([disabled])');if(s.players[s.turn].id===__cl.you&&s.step==='roll'&&b){b.click();return true}return false})()")
            if rolled: break
            time.sleep(.3)
        g.wait_for_timeout(3500); return rolled
    r=turn(g); ok(r and g.evaluate('__v.length')>0,f"a turn is felt ({g.evaluate('__v.length')} times)"); g.context.close()
    g=phone(init=VIB,ls={'name':'Ann','buzz':False}); r=turn(g); ok(r and g.evaluate('__v.length')==0,'with vibration off nothing is felt, sounds or no sounds'); g.context.close()
    g=phone(init=VIB,ls={'name':'Ann','sound':False,'buzz':True}); r=turn(g); ok(r and g.evaluate('__v.length')>0,'and with the sounds off it is still felt'); g.context.close()
    g=phone(init=VIB,ls={'name':'Ann','sound':False}); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); x=on(g,'buzz'); tap(g,'.sheet [data-a=sound]'); g.reload(); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); ok(x==NO and on(g,'buzz')==NO and on(g,'sound')==YES,'a phone that had it all off from before stays still until asked'); g.context.close()
    g=phone(init=VIB,ls={'name':'Ann'}); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); tap(g,'.sheet [data-a=sound]'); g.reload(); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); ok(on(g,'buzz')==YES and on(g,'sound')==NO,'turning the sounds off leaves it alone, also next time'); g.context.close()
    g=phone(init="delete Navigator.prototype.vibrate;",ls={'name':'Ann'}); tap(g,'.hbar [data-a=menu]'); g.wait_for_timeout(300); ok(on(g,'buzz') is None and on(g,'sound')==YES,'no switch on a phone that cannot vibrate from a web page'); g.context.close()
    # the board of choices, the code
    g=phone(ls={'name':'Ann'}); ok(rows(g)==['PLAY ONLINE','ENTER A CODE','SAME WI-FI','VS COMPUTER'],f'the choices {rows(g)}'); ok(g.evaluate("[...document.querySelectorAll('.home button')].every(b=>(b.getAttribute('aria-label')||b.innerText).trim().length>1)"),'every button has a name to read out')
    tap(g,'[data-a=join]'); g.focus('#cd'); g.keyboard.type('k1 w-zq9',delay=30); g.wait_for_timeout(600); ok(g.input_value('#cd')=='KWZQ' and g.evaluate("[...document.querySelectorAll('.cflaps b')].map(b=>b.textContent).join('')")=='KWZQ','a code goes up letter by letter, only letters'); [g.keyboard.press('Backspace') for _ in range(2)]; g.wait_for_timeout(200); ok(g.evaluate("[...document.querySelectorAll('.cflaps b')].map(b=>b.textContent).join('')")=='KW','and comes down again'); tap(g,'[data-a=join-go]'); g.wait_for_timeout(200); ok('four letters' in g.inner_text('#toast'),'two letters are not enough'); g.context.close()
    g=phone(); tap(g,'[data-a=new]'); g.wait_for_timeout(300); ok('name' in g.inner_text('#toast') and g.evaluate("document.activeElement.id")=='nm','no name yet: it asks'); g.keyboard.type('Bo'); g.route('**/new',lambda r:r.abort()); tap(g,'[data-a=new]'); g.wait_for_timeout(1500); ok(rows(g)[0]=='PLAY ONLINE' and not g.evaluate("document.querySelector('.dep').disabled"),'no game server: the row comes back as it was, '+g.inner_text('#toast')); tap(g,'.star [data-a=piece]'); g.wait_for_timeout(500); w=g.evaluate("document.querySelector('.star img').src.length"); s0=g.evaluate("document.querySelector('.star img').src"); tap(g,'.pieces button:not(.on)'); g.wait_for_timeout(500); ok(w>20 and g.evaluate("document.querySelector('.star img').src")!=s0,'another piece steps onto the board'); g.context.close()
    ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
