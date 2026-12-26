# phones that are still on an older page at a table that is on this version: a thumb tapping Roll twice as an offer comes in must not make a trade. oldslip.py OLD_SITE   (needs `node tests/online.mjs` and the new build on 8123)
import subprocess,sys,time; from playwright.sync_api import sync_playwright
OLD=sys.argv[1]; bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
web=subprocess.Popen(['node','tests/serve.mjs',OLD,'8126'],stdout=subprocess.DEVNULL); time.sleep(1.2)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
        def phone(n,old):
            c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block'); c.add_init_script("window.CL_SERVER='http://localhost:8787';window.CL_STILL=1"); g=c.new_page(); g.on('pageerror',lambda x:E.append(n+' '+str(x)[:200])); g.goto('http://localhost:8126/' if old else 'http://localhost:8123/?server=http://localhost:8787'); g.wait_for_selector('#nm',timeout=60000); g.wait_for_timeout(1500); g.fill('#nm',n); g.evaluate('document.activeElement.blur()'); return g
        tap=lambda g,q: g.evaluate("q=>document.querySelector(q).click()",q); send=lambda g,a: g.evaluate("a=>__cl.link.send({t:'a',a})",a)
        a=phone('Ann',False); z=phone('Bob',True); tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big',timeout=30000); code=a.inner_text('.codebox .big').strip(); tap(z,'[data-a=join]'); z.fill('#cd',code); tap(z,'[data-a=join-go]'); z.wait_for_selector('.codebox .big',timeout=20000); time.sleep(.5); tap(a,'[data-a=start]'); [g.wait_for_selector('#dock') for g in (a,z)]; time.sleep(1.5)
        bob=a.evaluate("__cl.S.players.find(p=>p.name==='Bob').id"); hits=0; n=0; t=time.time(); trades=0; back=0
        while n<5 and time.time()-t<150:
            s=a.evaluate("(()=>{const S=__cl.S,w=__cl.G.waiting(S);return {w,step:S.step,auction:!!S.auction,claims:S.claims.filter(c=>c.to===__cl.you).map(c=>c.id),trades:S.trades.length,busy:__cl.busy}})()")
            if s['claims']: send(a,{'t':'collect','id':s['claims'][0]})
            if s['auction']: send(a,{'t':'nobid'}); tap(z,'#card [data-a=nobid]') if z.query_selector('#card [data-a=nobid]') else None; time.sleep(.3); continue
            if s['w']==bob:
                q=z.query_selector('.acts .main:not([disabled])'); r=q and q.bounding_box()
                if z.query_selector('#card [data-a=buy]:not([disabled]),#card [data-a=skip]'): tap(z,'#card [data-a=skip]'); time.sleep(.4); continue
                if r and r['width']>60 and not z.query_selector('.sheet'):
                    c0=a.evaluate("__cl.S.players.map(p=>p.cash).join()"); a.evaluate("bob=>__cl.link.send({t:'a',a:{t:'offer',to:bob,give:{cash:1000,lots:[],pass:0},get:{cash:0,lots:[],pass:0}}})",bob); time.sleep([.05,.15,.25,.35,.5][n]); x,y=r['x']+r['width']*.5,r['y']+r['height']*.55; z.touchscreen.tap(x,y); time.sleep(.27); z.touchscreen.tap(x,y); time.sleep(1.2); n+=1
                    o=a.evaluate("bob=>({mine:__cl.S.trades.filter(t=>t.to===bob).length,back:__cl.S.trades.filter(t=>t.from===bob).length,deal:__cl.S.log.filter(l=>/make a trade/.test(l.x)).length})",bob); hits+=o['back']; trades=o['deal']; back+=o['mine']
                    z.evaluate("(()=>{const s=document.querySelector('.sheet [data-a=shut]');s&&s.click()})()"); send(a,{'t':'no','id':a.evaluate("bob=>(__cl.S.trades.find(t=>t.to===bob)||{}).id",bob)}); time.sleep(.6)
                else: z.evaluate("(document.querySelector('.sheet [data-a=shut]')||document.querySelector('.acts .main:not([disabled])')||{click(){}}).click()"); time.sleep(.4)
            elif s['w'] and not s['busy']: send(a,{'t':'skip'} if s['step']=='buy' else {'t':'roll'} if s['step']=='roll' else {'t':'end'}); time.sleep(.5)
            else: time.sleep(.2)
        ok(n>=3 and not hits and not trades,f'{n} double taps on an older phone: {trades} trades, {hits} offers sent back by accident, {back} times the offer was still open'); ok(not E,f'no errors {E[:2]}'); b.close()
finally: web.kill()
print('all good' if not bad else f'{bad} BAD')
