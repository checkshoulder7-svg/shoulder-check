# shared by the leaderboard checks: the game with a real copy of the server behind it, on this computer
import asyncio, json, os, subprocess, urllib.request, urllib.error
from playwright.async_api import async_playwright
from sheetw import D, ROOT, sheet
U='http://localhost:8123/shoulder-check/'; P=8799; API='https://scores.shoulder-check.workers.dev/'
def call(path,b,ip='1.1.1.1'):
    r=urllib.request.Request(f'http://localhost:{P}/{path}',data=json.dumps(b).encode(),headers={'x-ip':ip},method='POST')
    try:
        with urllib.request.urlopen(r,timeout=8) as x: return x.status,x.read()
    except urllib.error.HTTPError as e: return e.code,e.read()
def T(**b): return json.loads(call('_test',b)[1])
def ask(path,b,ip='1.1.1.1'): return json.loads(call(path,b,ip)[1])
class Server:
    def __enter__(s):
        s.p=subprocess.Popen(['node','--no-warnings',ROOT+'tests/scores_server.mjs'],env={**os.environ,'PORT':str(P)},stdout=subprocess.PIPE); s.p.stdout.readline(); return s
    def __exit__(s,*a): s.p.kill()
NAMES=['Muddy Moose','Snow Plow Pro','Big Rig Betty','Shifty Sheila','Peg City Pete','Diesel Dan','Yield Yolanda','Slow Poke','Lead Foot','Grid Road Gord','Zoë','Low Beam','Bumper Bev','Hwy 6','Clutch Carl','Flin Flon Flo','Tow Truck Tina','Mr. Wiper','Gimli Glider','Rusty']
CARS=['pick','semi','bus','camp','sedan','dump','van','moto','moped','comb','amb','plow','mus','rust','van','sedan','semi','bus','camp','pick']
def crowd(n=20,wk=None,base=300,step=13):
    w=ask('look',{})['wk']; out=[]
    for i in range(n):
        nm=NAMES[i] if i<len(NAMES) else 'Extra '+chr(65+i%26)+chr(97+(i*7+i//26)%26)+chr(97+(i*3+5)%26)
        r=ask('join',{'name':nm,'km':base*3-i*step*2+90,'wk':w,'wkm':max(1,base-i*step),'car':CARS[i%20],'top':['','fish','','antl','','','cone'][i%7]},f'2.2.{i%200}.1'); out.append(r) if r.get('ok') else print('crowd:',nm,r)
    return out
class Game:
    def __init__(s,w=390,h=844,d=2,state=None,**k): s.w,s.h,s.d,s.state,s.k=w,h,d,state,k; s.errs=[]; s.up=True; s.log=[]
    async def __aenter__(s):
        s.p=await async_playwright().start(); s.b=await s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
        s.c=await s.b.new_context(viewport={'width':s.w,'height':s.h},device_scale_factor=s.d,has_touch=True,service_workers='block',**s.k)
        async def route(r):
            if not s.up: return await r.abort()
            q=r.request; path=q.url[len(API):]; s.log.append((path,json.loads(q.post_data or '{}'))); code,body=await asyncio.to_thread(call,path,json.loads(q.post_data or '{}'),'5.5.5.5')
            await r.fulfill(status=code,headers={'access-control-allow-origin':'*','content-type':'application/json'},body=body)
        await s.c.route(API+'**',route)
        if s.state: await s.c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('shoulder-check-1',%s)}"%json.dumps(json.dumps(s.state)))
        s.g=await s.c.new_page(); s.g.on('pageerror',lambda e:s.errs.append(str(e)[:300])); await s.g.goto(U); await s.g.wait_for_timeout(900); return s
    async def shot(s,n,wait=300): await s.g.wait_for_timeout(wait); await s.g.screenshot(path=f'{D}{n}.png')
    async def __aexit__(s,*a):
        if s.errs: print('PAGE ERRORS',s.errs[:4])
        await s.b.close(); await s.p.stop()
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1,'semi':1,'bus':1},'car':'rust','stop':6,'box':{'tin':0,'chrome':0,'gold':0},'stars':3,'rounds':31,'track':'c5','seen':{'inst':1,'gift':1,'play':1}}
