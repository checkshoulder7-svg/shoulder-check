# Drives WebKit (the engine behind Safari on iPhone) at iPhone sizes. A tiny WebDriver client, no extra packages.
import json, subprocess, time, urllib.request, urllib.error, base64, os
IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1'
class WK:
    def __init__(s,w=393,h=760,ua=IPHONE,port=4499):
        s.d=subprocess.Popen(['WebKitWebDriver',f'--port={port}'],env=dict(os.environ),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); s.b=f'http://127.0.0.1:{port}'; time.sleep(1)
        args=['--automation']+([f'--user-agent={ua}'] if ua else [])
        r=s.q('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':args}}}}); s.s='/session/'+r['sessionId']; s.caps=r['capabilities']; s.size(w,h)
    def q(s,m,p,b=None):
        o=urllib.request.build_opener(urllib.request.ProxyHandler({})); r=urllib.request.Request(s.b+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
        try: return json.load(o.open(r,timeout=90))['value']
        except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:600])
    def size(s,w,h):
        s.q('POST',s.s+'/window/rect',{'width':w,'height':h}); time.sleep(.5); iw,ih=s.js('return [innerWidth,innerHeight]'); s.q('POST',s.s+'/window/rect',{'width':w+(w-iw),'height':h+(h-ih)}); time.sleep(.5); return s.js('return [innerWidth,innerHeight]')
    def go(s,u): s.q('POST',s.s+'/url',{'url':u})
    def js(s,c,*a): return s.q('POST',s.s+'/execute/sync',{'script':c,'args':list(a)})
    def ajs(s,c,*a): return s.q('POST',s.s+'/execute/async',{'script':c,'args':list(a)})
    def find(s,css): return list(s.q('POST',s.s+'/element',{'using':'css selector','value':css}).values())[0]
    def click(s,css): s.q('POST',s.s+'/element/'+s.find(css)+'/click',{})
    def actions(s,L): s.q('POST',s.s+'/actions',{'actions':L})
    def type(s,css,t): s.q('POST',s.s+'/element/'+s.find(css)+'/value',{'text':t})
    def shot(s,n): open(n,'wb').write(base64.b64decode(s.q('GET',s.s+'/screenshot')))
    def close(s):
        try: s.q('DELETE',s.s)
        except Exception: pass
        s.d.terminate()
