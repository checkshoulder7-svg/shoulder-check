import time, json, os
from wk import WK
from sheetw import sheet, ROOT
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1'
root=lambda p: open('/tmp/sc_root','w').write(p); W=ROOT+'out/'
root(W+'site'); k=WK(440,860,UA); U='http://localhost:8123/shoulder-check/'
ERR="if(!window.__e){window.__e=[];addEventListener('error',e=>__e.push(e.message+' @'+e.lineno));addEventListener('unhandledrejection',e=>__e.push('promise '+(e.reason&&e.reason.message||e.reason)))}return 1"
def right():
    from play import RIGHT
    return k.js('return ('+RIGHT+')(true)')
try:
    k.go(U); time.sleep(2.2); k.js(ERR); k.click('.dlg [data-x]'); time.sleep(.4)
    # a whole quick drive with real clicks
    k.click('[data-k=sign]'); time.sleep(.6); k.click('[data-m=drive]'); time.sleep(1.6)
    for i in range(10):
        n=right(); k.js(f"document.querySelectorAll('.opt')[{n}].setAttribute('data-hit','1')"); k.click('[data-hit]'); time.sleep(.55); k.click('.pfoot .btn'); time.sleep(.35)
    time.sleep(2.8); k.shot('m1'); print('round:',k.js("return [__t.cur,document.querySelector('.rstage h1').textContent,__t.S.km,__t.S.nuts]"))
    k.click('#ag'); time.sleep(.6)
    for i in range(3): k.click('.bx'); time.sleep(.35)
    time.sleep(1); k.shot('m2')
    for i in range(4):
        if k.js("return document.querySelector('#ovl').hidden"): break
        k.js("document.querySelector('#ovl').click()"); time.sleep(.7)
    for v,n in (("'drill',{id:'park',k:'road'}",'m3'),("'drill',{id:'shoulder',k:'road'}",'m4'),("'drill',{id:'first',k:'road'}",'m5'),("'drill',{id:'walk',k:'road'}",'m6'),("'trip'",'m7'),("'garage'",'m8')):
        k.js(f"__t.go({v})"); time.sleep(.7)
        if n=='m3': k.click('.dlg .btn'); time.sleep(.5); k.click('#lk'); time.sleep(.2); k.click('[data-q=\"1\"]'); time.sleep(.5)
        if n=='m5': time.sleep(1)
        k.shot(n)
    k.js("__t.go('home')"); time.sleep(.3); k.click('#h-set'); time.sleep(.4); a=k.js("return document.querySelector('.sw').getAttribute('aria-checked')"); k.click('.sw'); time.sleep(.3); print('switch',a,'->',k.js("return document.querySelector('.sw').getAttribute('aria-checked')"),'| vibration switch shown:',k.js("return !!document.querySelector('[data-s=buzz]')")); k.shot('m9')
    k.js("__t.S.nuts=777;__t.flush()"); print('errors:',k.js('return window.__e'))
    print('worker ready:',k.ajs("const d=arguments[0];navigator.serviceWorker.ready.then(r=>d(!!navigator.serviceWorker.controller))"))
    # no internet: the server is gone completely
    os.system("pkill -f 'serve.py 8123'"); time.sleep(.6); k.go(U); time.sleep(1.5); print('opened with no server:',k.js("return [typeof __t!=='undefined'&&__t.cur,typeof __t!=='undefined'&&__t.S.nuts,typeof __t!=='undefined'&&__t.VER.n]"))
    # back online with a newer release
    root(W+'site3'); os.system('./up.sh'); k.go(U); v0=k.js('return __t.VER.n'); time.sleep(5); print('opened version',v0,'-> now',k.js('return __t.VER.n'),'| nuts',k.js('return __t.S.nuts'),'| Gander:',k.js("return (document.querySelector('.bub')||{}).textContent"))
finally: k.close(); root(W+'site')
sheet(['m1','m2','m3','m4','m5'],'ms0',900); sheet(['m6','m7','m8','m9'],'ms1',900)
