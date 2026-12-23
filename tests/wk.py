# Drives WebKit (the engine behind Safari on iPhone) at iPhone sizes. A tiny WebDriver client, no extra packages.
from sheetw import D
import json, subprocess, time, urllib.request, base64, os, sys
class WK:
    def __init__(s,w=393,h=760,ua=None,port=4499):
        s.env=dict(os.environ,DISPLAY=os.environ.get('DISPLAY',':77')); s.d=subprocess.Popen(['WebKitWebDriver',f'--port={port}'],env=s.env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); s.b=f'http://127.0.0.1:{port}'; time.sleep(1)
        args=['--automation']+([f'--user-agent={ua}'] if ua else [])
        r=s.q('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':args}}}}); s.s='/session/'+r['sessionId']; s.caps=r['capabilities']
        s.size(w,h)
    def q(s,m,p,b=None):
        o=urllib.request.build_opener(urllib.request.ProxyHandler({})); r=urllib.request.Request(s.b+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
        try: return json.load(o.open(r,timeout=60))['value']
        except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:600])
    def size(s,w,h):
        s.q('POST',s.s+'/window/rect',{'width':w,'height':h}); time.sleep(.4); iw,ih=s.js('return [innerWidth,innerHeight]'); s.q('POST',s.s+'/window/rect',{'width':w+(w-iw),'height':h+(h-ih)}); time.sleep(.4); return s.js('return [innerWidth,innerHeight]')
    def go(s,u): s.q('POST',s.s+'/url',{'url':u})
    def js(s,c,*a): return s.q('POST',s.s+'/execute/sync',{'script':c,'args':list(a)})
    def ajs(s,c,*a): return s.q('POST',s.s+'/execute/async',{'script':c,'args':list(a)})
    def find(s,css): return list(s.q('POST',s.s+'/element',{'using':'css selector','value':css}).values())[0]
    def click(s,css): s.q('POST',s.s+'/element/'+s.find(css)+'/click',{})
    def shot(s,n): open(f'{D}{n}.png','wb').write(base64.b64decode(s.q('GET',s.s+'/screenshot')))
    def close(s):
        try: s.q('DELETE',s.s)
        except Exception: pass
        s.d.terminate()
