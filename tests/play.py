# one phone against computers with the picture switched on: play.py seconds
import sys,time,json
from playwright.sync_api import sync_playwright
from multi_tap import tapmain
secs=int(sys.argv[1]) if len(sys.argv)>1 else 90
CHK="""()=>{const w=__cl.world,D=__cl.D,S=__cl.S,bad=[];if(__cl.busy)return null;for(const p of D.players){const o=w.pieces[p.id];if(p.out){if(o)bad.push(p.name+' is out but still on the board');continue}if(!o){bad.push('no piece for '+p.name);continue}if(o.at!==p.pos)bad.push(p.name+' stands on '+o.at+' not '+p.pos);if(!!o.k.visible!==!!p.held)bad.push('cage '+p.name)}if(JSON.stringify(D.players)!==JSON.stringify(S.players))bad.push('screen and game differ');const m=D.players.find(p=>p.id===__cl.you),t=document.querySelector('.mine .cash');if(m&&!m.out&&t&&!t.textContent.startsWith(__cl.G.money(m.cash)))bad.push('cash shows '+t.textContent+' not '+__cl.G.money(m.cash));return bad}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=.4,has_touch=True,is_mobile=True); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and '404' not in m.text and errs.append(m.text[:300]))
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Sam'); g.evaluate("__cl.A.solo()"); g.wait_for_selector('[data-a=start]:not([disabled])'); g.wait_for_timeout(500); g.click('[data-a=start]'); g.wait_for_selector('#dock'); t=time.time(); n=0; seen={}
    while time.time()-t<secs:
        tapmain(g); g.wait_for_timeout(110); r=g.evaluate(CHK)
        if r is not None:
            n+=1
            for x in r: seen[x]=seen.get(x,0)+1
        if g.evaluate("__cl.D&&__cl.D.phase")=='over': break
    print('checks',n,'problems',{k:v for k,v in seen.items() if v>2}); print('round',g.evaluate("__cl.D.round"),'errors',errs[:5]); g.screenshot(path='/tmp/play.png'); b.close()
