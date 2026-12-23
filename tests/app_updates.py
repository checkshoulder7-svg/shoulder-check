# The page inside the Android file: does it fetch a newer version, keep progress, survive a broken one, and start with no internet?
import asyncio, json, os, shutil, tempfile
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; LIVE='https://checkshoulder7-svg.github.io/shoulder-check/'
page0=open(ROOT+'out/app.html').read(); N=json.load(open(ROOT+'src/version.json'))['n']
def variant(n,news,brk=False):
    t=page0.replace(f'data-n="{N}"',f'data-n="{n}"').replace(f'const VER = {json.dumps(json.load(open(ROOT+"src/version.json")))}',f'const VER = {json.dumps(dict(n=n,d="January 1, 2027",news=news))}').replace(f'own = {N},',f'own = {n},'); assert t!=page0
    return t.replace('const VER = ','null.x; const VER = ') if brk else t
live={'n':N,'html':page0,'up':True,'asked':[]}
async def route(r):
    u=r.request.url[len(LIVE):]; live['asked'].append(u.split('?')[0])
    if not live['up']: return await r.abort()
    h={'access-control-allow-origin':'*'}
    if u.startswith('version.json'): await r.fulfill(status=200,headers=h,content_type='application/json',body=json.dumps({'n':live['n']}))
    elif u.startswith('app.html'): await r.fulfill(status=200,headers=h,content_type='text/html',body=live['html'])
    else: await r.abort()
async def m():
    d=tempfile.mkdtemp(); p=await async_playwright().start(); c=await p.chromium.launch_persistent_context(d,executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'],viewport={'width':390,'height':844})
    await c.route(LIVE+'**',route); g=c.pages[0]; errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:120]))
    async def state(tag):
        ok=await g.evaluate("!!document.querySelector('.hero')"); say=await g.evaluate("(document.querySelector('.hero .bub')||{}).textContent"); ver='-'
        if ok: await g.click('#hud button[aria-label*=ettings]'); ver=await g.evaluate("document.querySelector('.ver').textContent"); await g.click('.dlg [data-x]')
        print(f'{tag:44}', 'plays' if ok else 'BLANK', '|', ver, '|', say, '| nuts', await g.evaluate("(JSON.parse(localStorage['shoulder-check-1']||'{}').nuts)"), '| errors', errs[:1]); errs.clear()
    U='file://'+ROOT+'out/app.html'
    await g.goto(U); await g.wait_for_timeout(1500); await state('first start, nothing newer')
    blank=d+'/blank.html'; open(blank,'w').write('<p>'); await g.goto('file://'+blank); await g.evaluate("(()=>{const k='shoulder-check-1',s=JSON.parse(localStorage[k]||'{}');s.nuts=777;s.rounds=5;localStorage[k]=JSON.stringify(s)})()")
    live.update(n=N+1,html=variant(N+1,'Fresh from the website.')); await g.goto(U); await g.wait_for_timeout(2500); await state('newer one online: went in by itself')
    live['up']=False; await g.goto(U); await g.wait_for_timeout(1500); await state('no internet: still the newer one')
    live.update(up=True,n=N+2,html=variant(N+2,'Broken.',True)); await g.goto(U); await g.wait_for_timeout(2500); print('   after a broken one arrived:', 'plays' if await g.evaluate("!!document.querySelector('.hero')") else 'blank until the next start'); errs.clear()
    await g.goto(U); await g.wait_for_timeout(2500); await state('next start after a broken one'); await g.goto(U); await g.wait_for_timeout(2500); await state('and the one after that')
    live.update(n=N+3,html=variant(N+3,'Fixed.')); await g.goto(U); await g.wait_for_timeout(700); await g.mouse.click(200,700); await g.goto(U); await g.wait_for_timeout(2500); await state('a fixed one later')
    await c.close(); await p.stop(); shutil.rmtree(d,ignore_errors=True)
asyncio.run(m())
