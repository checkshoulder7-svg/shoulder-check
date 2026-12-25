# a whole game to the last round through the real screens, with the clock running fast: whole.py [set|pair|land] [rounds] [speed]
import sys,time
from playwright.sync_api import sync_playwright
from multi_tap import tapmain
mode=sys.argv[1] if len(sys.argv)>1 else 'pair'; rounds=int(sys.argv[2]) if len(sys.argv)>2 else 15; X=int(sys.argv[3]) if len(sys.argv)>3 else 14
FAST=f"window.CL_STILL=1;(()=>{{const st=window.setTimeout,t0=Date.now(),dn=Date.now.bind(Date);window.setTimeout=(f,ms=0,...a)=>st(f,ms/{X},...a);Date.now=()=>t0+(dn()-t0)*{X}}})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True); c.add_init_script(FAST); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Sam'); g.evaluate("__cl.A.solo()"); g.wait_for_selector('[data-a=start]:not([disabled])'); g.wait_for_timeout(300); g.evaluate("([m,r])=>{__cl.A.opt({dataset:{k:'build',v:m}});setTimeout(()=>__cl.A.opt({dataset:{k:'rounds',v:''+r}}),900)}",[mode,rounds]); g.wait_for_timeout(700)
    print('options', g.evaluate('__cl.S.opts')); g.click('[data-a=start]'); g.wait_for_selector('#dock'); t=time.time(); built=0; seen=set(); bad=0
    last=(0,time.time())
    while time.time()-t<240:
        q=g.evaluate('__cl.S.seq'); last=(q,time.time()) if q!=last[0] else last
        if time.time()-last[1]>15: print('STUCK',g.evaluate("JSON.stringify({you:__cl.you,busy:__cl.busy,sheet:__cl.sheet,turn:__cl.S.players[__cl.S.turn].id,step:__cl.S.step,dues:__cl.S.dues,claims:__cl.S.claims,auction:__cl.S.auction,trades:__cl.S.trades.length,cash:__cl.S.players.map(p=>p.cash),dock:(document.querySelector('.acts')||{}).innerText,card:(document.querySelector('#card')||{}).innerText,sh:(document.querySelector('#sh')||{}).innerText})")[:1500]); g.screenshot(path='/tmp/stuck.png'); break
        if g.evaluate("!!document.querySelector('.end')"): break
        if g.query_selector('.acts [data-a=build]'): seen.add('build prompt'); g.evaluate("(document.querySelector('#card .dc')?null:document.querySelector('.acts [data-a=build]'))?.click()")
        elif g.query_selector('.acts .badge') and not g.query_selector('#card .dc') and not g.evaluate('__cl.sheet'):
            try:
                g.click('.acts [data-a=lots]',timeout=400); g.wait_for_timeout(60); e=g.query_selector('.sheet [data-a=build]:not([disabled])')
                if e: e.click(timeout=400); built+=1; g.wait_for_timeout(60)
                g.evaluate('__cl.shut()')
            except Exception: g.evaluate('__cl.shut()')
        tapmain(g); g.wait_for_timeout(35)
        r=g.evaluate("(()=>{if(__cl.busy||!__cl.D||__cl.D.phase!=='play')return 0;const w=__cl.world;return JSON.stringify(__cl.D.players)!==JSON.stringify(__cl.S.players)&&__cl.D.seq===__cl.S.seq?1:0})()"); bad+=r
    g.wait_for_timeout(500); s=g.evaluate("({phase:__cl.S.phase,round:__cl.S.round,levels:Object.values(__cl.S.lots).map(l=>l.l).join(''),out:__cl.S.players.filter(p=>p.out).length,plots:__cl.G.owns.filter(i=>__cl.G.BOARD[i].b).length})"); print(mode,s,'you built',built,seen,'mismatches',bad,'seconds',int(time.time()-t)); g.screenshot(path='/tmp/whole.png')
    if s['phase']=='over':
        print('standings', g.inner_text('.end h1'), '|', g.inner_text('.stand').replace('\n',' ')[:160]); g.click('[data-a=look]'); g.wait_for_timeout(200); g.click('#over [data-a=standings]'); g.wait_for_timeout(200); g.click('[data-a=again]'); g.wait_for_selector('[data-a=start]'); print('back in the waiting room')
    print('errors',errs[:5]); b.close()
