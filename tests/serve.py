# local test server: the built site, plus a stand-in for the tree's passcode and the saved course
import http.server,json,os,sys,threading,mimetypes
O=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'out'); ST={'data':{},'seq':1,'log':[],'down':0}
mimetypes.add_type('image/webp','.webp'); mimetypes.add_type('font/woff2','.woff2'); mimetypes.add_type('application/manifest+json','.webmanifest')
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def out(s,c,b,t='application/json',h={}):
        b=b if isinstance(b,bytes) else json.dumps(b).encode(); s.send_response(c); s.send_header('content-type',t); s.send_header('content-length',str(len(b))); [s.send_header(k,v) for k,v in h.items()]; s.end_headers(); s.wfile.write(b)
    def inn(s): return 'gt=ok' in (s.headers.get('cookie') or '')
    def body(s): return json.loads(s.rfile.read(int(s.headers.get('content-length') or 0)) or b'{}')
    def do_GET(s):
        p=s.path.split('?')[0]
        if p=='/api/course':
            if ST['down']: return s.out(503,{'error':'x'})
            return s.out(200,{'data':ST['data'],'seq':ST['seq']}) if s.inn() else s.out(401,{'error':'Sign in'})
        if p=='/_st': return s.out(200,ST)
        f=O+(p if p!='/' else '/index.html')
        if not os.path.isfile(f): return s.out(404,b'no','text/plain')
        s.out(200,open(f,'rb').read(),mimetypes.guess_type(f)[0] or 'application/octet-stream',{'cache-control':'no-store'})
    def do_POST(s):
        b=s.body()
        if s.path=='/api/login': return s.out(200,{'ok':True},h={'set-cookie':'gt=ok; Path=/; HttpOnly; SameSite=Strict'}) if b.get('pass')=='letmein' else s.out(401,{'error':'That’s not it.'})
        if s.path=='/api/logout': return s.out(200,{'ok':True},h={'set-cookie':'gt=; Path=/; Max-Age=0'})
        if s.path=='/_down': ST['down']=b['v']; return s.out(200,{})
        s.out(404,{})
    def do_PUT(s):
        b=s.body()
        if not s.inn(): return s.out(401,{'error':'Sign in'})
        if ST['down']: return s.out(503,{'error':'x'})
        if b['base']!=ST['seq']: ST['log'].append('409'); return s.out(409,{'data':ST['data'],'seq':ST['seq']})
        old=set(ST['data'].get('pass',{})); ST['data']=b['data']; ST['seq']+=1; new=sorted(set(b['data'].get('pass',{}))-old,key=int); ST['log'].append('put '+','.join(new)); s.out(200,{'seq':ST['seq'],'tree':{'ok':True,'n':len(new)} if new else None})
if __name__=='__main__': http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8123),H).serve_forever()
