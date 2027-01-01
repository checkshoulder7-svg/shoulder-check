# photographs screens of the built app: see.py NAME WIDTH HEIGHT HASH [js to run first] [full]
import sys,json,threading,http.server
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import serve
from playwright.sync_api import sync_playwright
def page(p,w,h,state=None,tests=1,touch=True,extra=''):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=touch,is_mobile=touch and w<1000)
    c.route('https://www.youtube.com/**',lambda r:r.fulfill(body='<body style="margin:0;background:#111;color:#999;font:16px sans-serif;display:grid;place-items:center;height:100vh">video</body>',content_type='text/html'))
    g=c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e))); g.on('console',lambda m:m.type=='error' and g.errs.append(m.text))
    g.add_init_script(f"window.GTEST={tests};{extra}"+(f"if(!sessionStorage.s_){{sessionStorage.s_=1;localStorage.setItem('gsp1',JSON.stringify({json.dumps(state)}))}}" if state else '')); return b,g
P8={str(i):{'s':9,'o':10,'at':1798831819034+i} for i in range(1,9)}
STATES={'none':None,'one':{'v':1,'pass':{'1':{'s':9,'o':10,'at':1798831819034}},'seen':{'1':{'on':True,'at':1}},'cards':{'1':{'at':1}}},'eight':{'v':1,'pass':P8,'seen':{'9':{'on':True,'at':1}},'seq':{'at':5,'l':[{'nm':'G','q':''},{'nm':'E','q':'m'},{'nm':'C','q':'maj7'},{'nm':'D','q':'7'}]}},'all':{'v':1,'pass':{str(i):{'s':9,'o':10,'at':1798831819034+i} for i in range(1,33)}}}
if __name__=='__main__':
    s=http.server.ThreadingHTTPServer(('127.0.0.1',8124),serve.H); threading.Thread(target=s.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        for a in sys.argv[1:]:
            f=a.split('|'); name,w,h,hash_=f[0],int(f[1]),int(f[2]),f[3]; st=f[4] if len(f)>4 and f[4] else 'one'; js=f[5] if len(f)>5 else ''; full=len(f)>6
            b,g=page(p,w,h,STATES[st],touch=w<1000); g.goto('http://127.0.0.1:8124/#'+hash_); g.wait_for_timeout(900)
            if js: g.evaluate(js); g.wait_for_timeout(500)
            g.screenshot(path=f'/tmp/{name}.png',full_page=full); ov=g.evaluate('document.documentElement.scrollWidth-innerWidth'); print(name,'overflow',ov,'errors',g.errs[:4]); b.close()
