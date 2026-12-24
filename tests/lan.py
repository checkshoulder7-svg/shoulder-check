# Two phones, no server: host shows a code, friend scans (fed from the picture on the host's screen), waits 35 s like a slow human, host scans back.
import sys,base64,time
from playwright.sync_api import sync_playwright
from multi_tap import tapmain
U='http://localhost:8123/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    errs=[]
    def phone(n):
        c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True,permissions=['camera']); c.add_init_script('window.CL_STILL=1'); g=c.new_page(); g.on('pageerror',lambda e:errs.append(n+': '+str(e))); g.goto(U); g.fill('#nm',n); return g
    CAM="""src=>{const i=new Image();i.src=src;return new Promise(r=>i.onload=()=>{const c=document.createElement('canvas');c.width=1280;c.height=960;const x=c.getContext('2d');const d=()=>{x.fillStyle='#444';x.fillRect(0,0,1280,960);x.save();x.translate(640,480);x.rotate(.06);const h=900,w=h*i.width/i.height;x.drawImage(i,-w/2,-h/2,w,h);x.restore()};d();setInterval(d,50);navigator.mediaDevices.getUserMedia=async()=>c.captureStream(20);r()})}"""
    def see(g,other): g.evaluate(CAM,'data:image/png;base64,'+base64.b64encode(other.screenshot()).decode())
    a,c,d=phone('Ana'),phone('Bo'),phone('Cy')
    a.click('[data-a=lan]'); a.click('[data-a=lan-host]'); a.wait_for_selector('[data-a=lan-add]')
    def add(g,slow):
        a.click('[data-a=lan-add]'); a.wait_for_selector('.qr'); a.wait_for_timeout(300); a.screenshot(path='/tmp/l1.png')
        k=a.evaluate('__cl.inv.code'); print('code length',len(k),k[-50:])
        see(g,a); g.click('[data-a=lan]'); g.click('[data-a=lan-join]'); g.wait_for_selector('.qr',timeout=9000); g.wait_for_timeout(300); g.screenshot(path='/tmp/l2.png')
        time.sleep(slow); see(a,g); a.click('[data-a=lan-scan]')
        g.wait_for_selector('.seats',timeout=15000); a.wait_for_selector('.seats'); print('in', a.evaluate('__cl.S.players.map(p=>p.name)'))
    add(c,35); add(d,3); a.screenshot(path='/tmp/l3.png')
    a.click('[data-a=start]'); [g.wait_for_selector('#dock') for g in (a,c,d)]
    t=time.time()
    while time.time()-t<25:
        for g in (a,c,d): tapmain(g)
        a.wait_for_timeout(120)
    a.wait_for_timeout(3000); s=[g.evaluate('({seq:__cl.S.seq,c:__cl.S.players.map(p=>p.cash)})') for g in (a,c,d)]; print(s); assert s[0]==s[1]==s[2]
    me=c.evaluate('__cl.you'); c.reload(); a.wait_for_timeout(16000); print('away',a.evaluate('__cl.S.players.map(p=>!!p.away)'))
    a.evaluate('__cl.A.menu()'); a.click('[data-a=lan-add]'); a.wait_for_selector('.qr'); see(c,a); c.click('[data-a=lan]'); c.click('[data-a=lan-join]'); c.wait_for_selector('.qr'); see(a,c); a.click('[data-a=lan-scan]')
    c.wait_for_selector('#dock',timeout=15000); a.wait_for_selector('#dock',timeout=9000); c.wait_for_timeout(500); print('same seat',c.evaluate('__cl.you')==me, a.evaluate('__cl.S.players.map(p=>!!p.away)'))
    a.reload(); a.wait_for_selector('[data-a=re-lan]'); a.click('[data-a=re-lan]'); a.wait_for_selector('#dock'); print('host carries on, round',a.evaluate('__cl.S.round'))
    print('errors',errs); b.close()
