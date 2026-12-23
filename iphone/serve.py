"""Serves the website version on 8123. Port 8124 switches it off and on, which stands in for airplane mode."""
import http.server, os, sys, threading, socketserver
ROOT = sys.argv[1]; state = {'on': True, 'log': []}
class S(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_HEAD(s): s.do_GET()
    def do_GET(s):
        p = s.path.split('?')[0]; print(('ON ' if state['on'] else 'OFF'), s.path, s.headers.get('User-Agent', '')[:60], flush=True)
        if not state['on']: s.close_connection = True; s.connection.close(); return
        f = os.path.join(ROOT, p[len('/shoulder-check/'):] or 'index.html') if p.startswith('/shoulder-check/') else ''
        b = open(f, 'rb').read() if f and '..' not in f and os.path.isfile(f) else None
        t = {'html': 'text/html; charset=utf-8', 'js': 'application/javascript; charset=utf-8', 'webmanifest': 'application/manifest+json', 'png': 'image/png', 'jpg': 'image/jpeg', 'txt': 'text/plain'}.get((f or 'x.txt').rsplit('.', 1)[-1], 'application/octet-stream')
        s.send_response(200 if b is not None else 404); b = b or b'no'; s.send_header('Content-Type', t); s.send_header('Cache-Control', 'max-age=600'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.command == 'GET' and s.wfile.write(b)
class C(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s): state['on'] = s.path.strip('/') != 'off'; print('SWITCH', s.path, flush=True); s.send_response(200); s.end_headers(); s.wfile.write(str(state['on']).encode())
class T(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True
threading.Thread(target=T(('127.0.0.1', 8124), C).serve_forever, daemon=True).start(); T(('127.0.0.1', 8123), S).serve_forever()
