"""Local stand-in for the real website: serves ROOT at /shoulder-check/ with short caching, like GitHub Pages. ROOT can be swapped by writing a path to /tmp/sc_root."""
import http.server, os, sys, functools, time, gzip
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8123; LOG=open('/tmp/sc_serve.log','a',buffering=1)
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_HEAD(s): s.do_GET()
    def do_GET(s):
        root=open('/tmp/sc_root').read().strip(); p=s.path.split('?')[0]; LOG.write(f'{time.time():.2f} {s.path}\n')
        if not p.startswith('/shoulder-check/'): return s.out(404,b'no','text/plain')
        f=p[len('/shoulder-check/'):] or 'index.html'; f=os.path.join(root,f)
        if '..' in f or not os.path.isfile(f): return s.out(404,b'not found','text/plain')
        t={'html':'text/html; charset=utf-8','js':'application/javascript; charset=utf-8','webmanifest':'application/manifest+json','png':'image/png','jpg':'image/jpeg','txt':'text/plain'}.get(f.rsplit('.',1)[-1],'application/octet-stream'); s.out(200,open(f,'rb').read(),t)
    def out(s,c,b,t):
        s.send_response(c); s.send_header('Content-Type',t); s.send_header('Cache-Control','max-age=600'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
http.server.ThreadingHTTPServer(('127.0.0.1',PORT),H).serve_forever()
