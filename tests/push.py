# notifications, from "it's my turn" to the message on the phone. A stand-in for Google's and Apple's services opens each one with other people's code (http_ece, pyjwt), not ours
import base64,json,sys,threading,time; from http.server import BaseHTTPRequestHandler,HTTPServer
import http_ece,jwt; from cryptography.hazmat.primitives.asymmetric import ec; from cryptography.hazmat.primitives import serialization as S
from playwright.sync_api import sync_playwright; from freeze import Phone
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
u=lambda s: base64.urlsafe_b64decode(s+'='*(-len(s)%4)); b=lambda x: base64.urlsafe_b64encode(x).decode().rstrip('=')
KEY={n:ec.generate_private_key(ec.SECP256R1()) for n in ('Ann','Bob')}; AUTH={n:n.encode().ljust(16,b'0') for n in KEY}; got=[]; GONE=set()
pub=lambda k: k.public_key().public_bytes(S.Encoding.X962,S.PublicFormat.UncompressedPoint)
class H(BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_POST(s):
        n=s.path.strip('/'); d=s.rfile.read(int(s.headers['content-length'])); a=dict(x.strip().split('=',1) for x in s.headers['authorization'].split(' ',1)[1].split(','))
        try:
            pk=ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(),u(a['k'])); c=jwt.decode(a['t'],pk,algorithms=['ES256'],audience='http://localhost:8790'); m=json.loads(http_ece.decrypt(d,private_key=KEY[n],auth_secret=AUTH[n],version='aes128gcm')); got.append((n,m,time.time(),dict(s.headers),c))
        except Exception as e: got.append((n,'BROKEN '+repr(e),time.time(),{},{}))
        s.send_response(410 if n in GONE else 201); s.end_headers()
srv=HTTPServer(('localhost',8790),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
def stub(n): return """(()=>{const u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));let s=null;const mk=o=>({endpoint:'http://localhost:8790/%s',options:{applicationServerKey:o.applicationServerKey.buffer},getKey:k=>u(k==='auth'?'%s':'%s').buffer,unsubscribe:async()=>{s=null;return true}});PushManager.prototype.subscribe=async o=>{if(!o.userVisibleOnly||o.applicationServerKey.length!==65)throw 1;return s=mk(o)};PushManager.prototype.getSubscription=async()=>s;const R={value:'default'};Object.defineProperty(Notification,'permission',{get:()=>localStorage.__perm||'default'});Notification.requestPermission=async()=>localStorage.__perm=window.__say||'granted'})();"""%(n,b(AUTH[n]),b(pub(KEY[n])))
def wait(n,t=12,k=0):
    e=time.time()+t
    while time.time()<e:
        L=[g for g in got[k:] if g[0]==n]
        if L: return L[-1]
        time.sleep(.1)
tap=lambda x,q: x.js(f"document.querySelector({q!r}).click()")
if __name__=='__main__':
    with sync_playwright() as p:
        for day in (True,False):
            print('-- all day' if day else '-- in one go'); a=Phone(p,'Ann',init=stub('Ann')).open(); z=Phone(p,'Bob',init=stub('Bob')).open(); got.clear()
            a.g.fill('#nm','Ann'); a.js("document.activeElement.blur()"); tap(a,'[data-a=new]'); a.g.wait_for_selector('.codebox .big'); code=a.g.inner_text('.codebox .big').strip(); z.g.fill('#nm','Bob'); z.js("document.activeElement.blur()"); tap(z,'[data-a=join]'); z.g.fill('#cd',code); tap(z,'[data-a=join-go]'); a.until('__cl.S&&__cl.S.players.length==2')
            if day: tap(a,'[data-k=day][data-v=true]'); time.sleep(.4)
            tap(a,'.two [data-a=bell]'); time.sleep(1.5); ok(a.js("__cl.S.players.find(p=>p.id===__cl.you).bell===true&&!!document.querySelector('.two .on')"),'switched on in the setup screen'); ok('8790' not in z.js("JSON.stringify(__cl.S)"),'nobody else is told the address')
            tap(a,'[data-a=start]'); [x.g.wait_for_selector('#dock') for x in (a,z)]; time.sleep(1.5)
            if day: ok(z.js("!!document.querySelector('.sheet [data-a=bell]')") and not a.js("!!document.querySelector('.sheet')"),'the one without them is asked once, the other is not'); tap(z,'.sheet [data-a=bell]'); time.sleep(1.2); ok(z.js("!document.querySelector('.sheet')&&__cl.S.players.every(p=>p.bell)"),'yes, notify me')
            else: z.js("__cl.A.menu()"); time.sleep(.3); tap(z,'.sheet [data-a=bell]'); time.sleep(1.2); ok(z.js("document.querySelector('.sheet [data-a=bell]').innerText").endswith('On'),'switched on in the settings'); z.js("__cl.shut()")
            ok(not got,'nothing is sent while they are looking'); m,o=(a,z) if a.js("__cl.S.players[__cl.S.turn].id===__cl.you") else (z,a); o.away(); time.sleep(1); ok(not got,'nor for switching away')
            for _ in range(80):
                if not m.js("__cl.S.players[__cl.S.turn].id===__cl.you"): break
                m.js("(document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=roll]')||document.querySelector('.acts .main:not([disabled])')||{click(){}}).click()"); time.sleep(.4)
                if m.js("!!__cl.S.auction"): time.sleep(2)
            g=wait(o.name,30); ok(bool(g) and isinstance(g[1],dict) and g[1]['t']==f'It’s your turn, {o.name}' and g[1]['c']==code,f'their turn comes: {g and g[1]}'); ok(g[3].get('ttl')=='86400' and g[4]['sub'].startswith('https://') and g[4]['exp']-time.time()<86400,'signed and addressed the way the services want it'); time.sleep(2.5); ok(len(got)==1,'once, not twice')
            if day: time.sleep(.5); ok('has been notified' in m.js("document.querySelector('#msg').innerText"),'and the other one sees that: '+m.js("document.querySelector('#msg').innerText"))
            n=len(got); m.js(f"__cl.link.send({{t:'a',a:{{t:'offer',to:__cl.S.players.find(p=>p.id!==__cl.you).id,give:{{cash:1000,lots:[],pass:0}},get:{{cash:0,lots:[],pass:0}}}}}})"); g=wait(o.name,3,n); print('     an offer meanwhile:',g and g[1])
            GONE.add(o.name); o.back(); o.until("!document.querySelector('#net')"); time.sleep(.5); ok(o.js("__cl.S.seq")==m.js("__cl.S.seq"),'they come back to the game'); GONE.clear()
            o.js("__cl.shut();__cl.A.menu()"); time.sleep(.3); tap(o,'.sheet [data-a=bell]'); time.sleep(1); ok(m.js("__cl.S.players.filter(p=>p.bell).length")==1,'and can switch them off again'); ok(not a.errs and not z.errs,'no errors '+str(a.errs+z.errs))
            if day: # the phone's side: showing it, and tapping it
                w=[x for x in m.c.service_workers if 'sw.js' in x.url][0]; s=m.b.new_browser_cdp_session(); m.c.grant_permissions(['notifications'],origin='http://localhost:8123'); r=w.evaluate("async c=>{const e=new PushEvent('push',{data:JSON.stringify({t:'It’s your turn, Bob',b:'Round 2.',c})});let p;e.waitUntil=x=>{p=x};self.dispatchEvent(e);try{await p}catch(x){return String(x)}const n=await registration.getNotifications();return n.map(n=>[n.title,n.body,n.tag,n.data.c])}",code); ok(r==[['It’s your turn, Bob','Round 2.',code,code]],f'shown on the phone: {r}')
                m.js("__cl.A['leave-now']()"); time.sleep(.5); w.evaluate("async()=>{const [n]=await registration.getNotifications();const e=new NotificationEvent('notificationclick',{notification:n});let p;e.waitUntil=x=>{p=x};self.dispatchEvent(e);try{await p}catch{}}"); m.t0=time.time(); ok(m.until(f"__cl.link&&__cl.link.code==='{code}'&&__cl.screen==='game'",8) is not None,'tapping it goes to that game')
            a.close(); z.close()
        # said no
        a=Phone(p,'Ann',init=stub('Ann')+"window.__say='denied';").open(); a.g.fill('#nm','Ann'); a.js("document.activeElement.blur()"); tap(a,'[data-a=new]'); a.g.wait_for_selector('.two [data-a=bell]'); tap(a,'.two [data-a=bell]'); time.sleep(.8); ok('blocked' in a.js("document.querySelector('#toast').innerText"),'blocked: says what to do'); a.close()
    print('all good' if not bad else f'{bad} BAD')
