# the whole-set rule through the real buttons: two cities can't build, trade for the third, then all three can
import sys
from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); g=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True).new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300])); g.add_init_script('window.CL_STILL=1')
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Sam'); g.click('[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); g.click('[data-a=start]'); g.wait_for_selector('#dock')
    who=g.evaluate("""()=>{const G=__cl.G,r=__cl.link.room,S=r.S,me=S.players.find(p=>!p.bot),o=S.players.find(p=>p.bot),A=G.at,L=(n,p)=>S.lots[A(n)]={o:p.id,l:0,m:false};S.lots={};L('La Paz',me);L('Kathmandu',me);L('Cusco',o);L('Oslo',me);S.turn=S.players.indexOf(me);S.step='manage';S.claims=[];S.dues=[];S.auction=null;S.trades=[];S.ev=[];S.evMs=0;S.seq++;S.round=2;me.pos=A('La Paz');me.cash=20000;o.cash=9000;r.all(Date.now());return o.name}""")
    g.wait_for_function("__cl.D&&!__cl.busy&&__cl.D.lots[__cl.G.at('Cusco')]",timeout=30000); g.wait_for_timeout(500)
    ok(not g.query_selector('.badge'),'nothing to build with two of the three')
    g.evaluate("__cl.A.peek({dataset:{i:''+__cl.G.at('La Paz')}})"); g.wait_for_timeout(300); t=g.inner_text('#peek'); ok('Needs all 3' in t and 'Build' not in t,'the card says it needs all three'); g.evaluate('__cl.A.unpeek()')
    g.evaluate("__cl.A.build({dataset:{i:''+__cl.G.at('La Paz')}})"); g.wait_for_timeout(300); ok('whole set' in g.inner_text('#toast'),'and the rules refuse it: '+g.inner_text('#toast')); ok(g.evaluate("__cl.link.room.S.lots[__cl.G.at('La Paz')].l")==0,'nothing was built')
    g.click('.acts [data-a=lots]'); g.wait_for_selector('.sheet'); ok(not g.query_selector('.sheet [data-a=build]'),'no Build button in My cities'); n=g.query_selector_all('.sheet [data-a=trade-for]'); ok(len(n)==1 and n[0].inner_text()==f'Offer {who} a trade for Cusco','one tap to trade: '+(n[0].inner_text() if n else 'missing'))
    g.wait_for_timeout(420); n[0].click(); g.wait_for_timeout(420); ok(g.inner_text('.sheet h2')==f'Trade with {who}' and "own all of Thin air" in g.inner_text('.sheet').replace('\u2019',"'"),'the trade opens with Cusco picked')
    for _ in range(4): g.evaluate("document.querySelector('[data-a=t-cash][data-k=give][data-n=\"1000\"]').click()")
    g.click('[data-a=t-send]'); seen=set()
    for _ in range(240):
        if 'Full set!' in seen and not globals().get('shot'): shot=1; g.wait_for_timeout(250); g.screenshot(path='/tmp/fullset.png')
        seen.add(g.evaluate("document.querySelector('#msg').innerText")); seen.add(g.evaluate("(document.querySelector('.ban')||{}).innerText||''")); g.wait_for_timeout(50)
        if any('can build there now' in s for s in seen) and g.evaluate("!__cl.busy&&__cl.D.lots[__cl.G.at('Cusco')].o===__cl.you"): break
    ok(any('You have all of Thin air and can build there now' in s for s in seen) or 'You have all of Thin air' in g.inner_text('#msg'),'everyone is told the set is finished'); ok('Full set!' in seen,'and you get the big words')
    g.wait_for_function('!__cl.busy',timeout=15000); g.wait_for_timeout(400); ok(g.inner_text('.acts .badge')=='3','three things to build')
    g.click('.acts [data-a=lots]'); g.wait_for_selector('.sheet [data-a=build]'); B=lambda: g.evaluate("[...document.querySelectorAll('.sheet [data-a=build]')].map(e=>[__cl.G.BOARD[e.dataset.i].n,!e.disabled])"); ok(B()==[['La Paz',True],['Cusco',True],['Kathmandu',True]],'all three can go up, and Oslo still can\u2019t '+str(B()))
    g.wait_for_timeout(420); g.click('.sheet [data-a=build]'); g.wait_for_timeout(900); ok(B()==[['La Paz',False],['Cusco',True],['Kathmandu',True]],'one step at a time round the set')
    for i in (1,2): g.query_selector_all('.sheet [data-a=build]')[i].click(); g.wait_for_timeout(900)
    ok(g.evaluate("['La Paz','Cusco','Kathmandu'].map(n=>__cl.link.room.S.lots[__cl.G.at(n)].l)")==[1,1,1],'all three are low-rise now'); g.screenshot(path='/tmp/sets.png'); print('errors',errs); b.close()
sys.exit(1 if bad or errs else 0)
