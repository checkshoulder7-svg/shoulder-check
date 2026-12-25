# phones that can be frozen solid, the way a phone does to an app you've switched away from: each is a whole Chrome of its own, and freeze() stops every process in it
import os, signal, subprocess, tempfile, shutil, time, urllib.request, json, socket
def port():
    s=socket.socket(); s.bind(('127.0.0.1',0)); p=s.getsockname()[1]; s.close(); return p
class Phone:
    def __init__(self,p,name,url='http://localhost:8123/',server='http://localhost:8787',init=''):
        self.p=p; self.name=name; self.url=url; self.dir=tempfile.mkdtemp(); self.server=server; self.init=init; self.errs=[]; self.launch()
    def launch(self):
        n=port(); self.proc=subprocess.Popen(['/usr/bin/google-chrome','--headless=new','--no-sandbox','--ignore-gpu-blocklist','--no-first-run',f'--user-data-dir={self.dir}',f'--remote-debugging-port={n}','--window-size=390,844','--disable-features=WebRtcHideLocalIpsWithMdns','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
        for _ in range(80):
            try: urllib.request.urlopen(f'http://127.0.0.1:{n}/json/version',timeout=1).read(); break
            except Exception: time.sleep(.15)
        self.b=self.p.chromium.connect_over_cdp(f'http://127.0.0.1:{n}'); self.c=self.b.contexts[0]; self.c.add_init_script(f"window.CL_STILL=1;window.CL_SERVER='{self.server}';(()=>{{let v='visible';Object.defineProperty(document,'visibilityState',{{get:()=>v}});Object.defineProperty(document,'hidden',{{get:()=>v!=='visible'}});window.__put=x=>{{v=x;document.dispatchEvent(new Event('visibilitychange'))}}}})();"+self.init)
        self.g=self.c.pages[0]; self.g.on('pageerror',lambda e:self.errs.append(str(e)[:200]))
    def open(self,q=''): self.g.goto(self.url+'?server='+self.server+q); self.g.wait_for_function('window.__cl',timeout=60000); return self
    def js(self,x): return self.g.evaluate(x)
    def away(self,frozen=True): # switched to another app
        self.js("__put('hidden')"); time.sleep(.25); frozen and os.killpg(self.proc.pid,signal.SIGSTOP)
    def back(self): os.killpg(self.proc.pid,signal.SIGCONT); time.sleep(.1); self.js("__put('visible')"); self.t0=time.time()
    def killed(self): # the phone threw the app away meanwhile; opened again from its icon. (Phones tell a browser to write its things down when you leave it. This Chrome only does that when it closes, so it is closed properly)
        os.killpg(self.proc.pid,signal.SIGCONT); time.sleep(.3)
        try: self.b.new_browser_cdp_session().send('Browser.close')
        except Exception: pass
        try: self.proc.wait(8)
        except Exception: os.killpg(self.proc.pid,signal.SIGKILL)
        self.proc.wait(); time.sleep(.4)
        for f in ('SingletonLock','SingletonCookie','SingletonSocket'):
            try: os.unlink(self.dir+'/'+f)
            except OSError: pass
        self.launch(); self.t0=time.time()
    def until(self,x,t=20):
        e=time.time()+t
        while time.time()<e:
            try:
                if self.js('!!('+x+')'): return round(time.time()-self.t0,1) if hasattr(self,'t0') else True
            except Exception: pass
            time.sleep(.1)
        return None
    def close(self):
        try: os.killpg(self.proc.pid,signal.SIGCONT); os.killpg(self.proc.pid,signal.SIGKILL); self.proc.wait()
        except Exception: pass
        shutil.rmtree(self.dir,ignore_errors=True)
