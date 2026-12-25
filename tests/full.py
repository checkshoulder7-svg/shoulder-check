# full screen on an Android phone: the first tap fills it, minimizing and coming back never leaves it cut off, stepping out is respected, the menu brings it back
import sys
from playwright.sync_api import sync_playwright
bad=[]
def ok(c,t): print(('ok   ' if c else 'BAD  ')+t); (None if c else bad.append(t))
UA='Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
# a stand-in for the phone: a real full-screen request goes through Chrome's own rules, and the page can be put away and brought back
AWAY="""window.CL_STILL=1;(()=>{let v='visible';Object.defineProperty(document,'visibilityState',{get:()=>v});Object.defineProperty(document,'hidden',{get:()=>v!=='visible'});window.__put=x=>{v=x;document.dispatchEvent(new Event('visibilitychange'))};window.__asks=0;const f=Element.prototype.requestFullscreen;Element.prototype.requestFullscreen=function(o){window.__asks++;return f.call(this,o)};window.__tags=[];addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>__tags.push(document.querySelector('meta[name=viewport]').content.match(/viewport-fit=(\\w+)/)[1])).observe(document.querySelector('meta[name=viewport]'),{attributes:true}))})()"""
with sync_playwright() as p:
    b=p.chromium.launch(headless=False,executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist','--window-size=500,900'])
    c=b.new_context(viewport=None,user_agent=UA,has_touch=True); c.add_init_script(AWAY); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
    full=lambda: g.evaluate('!!document.fullscreenElement'); size=lambda: g.evaluate('[innerWidth,innerHeight,screen.width,screen.height,document.getElementById("cv").clientHeight]')
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(500); ok(not full(),'nothing happens by itself'); g.click('#nm'); g.wait_for_timeout(500); ok(not full(),'typing a name does not jump about'); g.fill('#nm','Sam')
    g.click('[data-a=solo]'); g.wait_for_timeout(900); s=size(); ok(full() and s[1]==s[3] and s[4]==s[3],f'the first tap fills the screen {s}')
    g.wait_for_selector('[data-a=start]:not([disabled])'); g.click('[data-a=start]'); g.wait_for_selector('#dock'); g.wait_for_timeout(700); ok(g.evaluate('__cl.world.W.h')==size()[1],'the board is measured for the whole screen')
    # minimize and come back, still full: the area by the camera is asked for again
    g.evaluate("__tags.length=0;__put('hidden')"); g.wait_for_timeout(300); g.evaluate("__put('visible')"); g.wait_for_timeout(1500); t=g.evaluate('__tags'); ok(t==['auto','cover'],f'coming back asks for the camera area again {t}'); ok(full(),'and it is still full')
    # minimize and come back to find the bars showing
    g.evaluate("__put('hidden');document.exitFullscreen()"); g.wait_for_timeout(500); g.evaluate("__put('visible')"); g.wait_for_timeout(600); ok(not full(),'(the phone dropped full screen while it was away)'); g.evaluate('__cl.shut()'); g.mouse.click(250,430); g.wait_for_timeout(900); ok(full(),'the next tap anywhere fills it again'); g.evaluate('__cl.shut()')
    # full, but with a strip missing beside the camera
    g.evaluate("window.__h=innerHeight;Object.defineProperty(window,'innerHeight',{get:()=>window.__h-(window.__strip||0),configurable:true});__strip=48;__asks=0"); g.wait_for_timeout(2000); g.mouse.click(250,430); g.wait_for_timeout(1300); ok(full() and g.evaluate('__asks')==1,'full but cut off at the camera: the next tap asks afresh'); g.evaluate('__cl.shut()'); g.wait_for_timeout(900); g.mouse.click(250,430); g.wait_for_timeout(700); ok(g.evaluate('__asks')==1,'a phone that never gives it up is asked once, not at every tap'); g.evaluate('__strip=0;__cl.shut()'); g.wait_for_timeout(2000)
    # stepping out on purpose
    g.evaluate('document.exitFullscreen()'); g.wait_for_timeout(700); g.mouse.click(250,430); g.wait_for_timeout(600); ok(not full(),'stepping out on purpose is left alone'); g.evaluate('__cl.shut()')
    g.evaluate('__cl.A.menu()'); g.wait_for_timeout(300); ok('off' in g.inner_text('[data-a=full]'),'the menu says it is off'); g.click('[data-a=full]'); g.wait_for_timeout(900); ok(full() and 'on' in g.inner_text('[data-a=full]'),'and turns it back on'); g.click('[data-a=full]'); g.wait_for_timeout(900); ok(not full(),'and off'); g.evaluate('__cl.shut()'); g.mouse.click(250,430); g.wait_for_timeout(500); ok(not full(),'and off stays off')
    g.reload(); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(400); g.click('[data-a=rules]'); g.wait_for_timeout(600); ok(not full(),'also next time'); print('errors',errs); c.close()
    # the Android app fills the screen itself; the page must leave it alone
    c=b.new_context(viewport=None,user_agent=UA+' CornerLotApp',has_touch=True); c.add_init_script(AWAY); g=c.new_page(); g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.click('[data-a=rules]'); g.wait_for_timeout(500); ok(g.evaluate('__asks')==0,'the Android app is left to do it itself'); g.evaluate("__put('hidden');__put('visible')"); g.wait_for_timeout(700); ok(g.evaluate('__tags')==['auto','cover'],'but still asks for the camera area on the way back'); c.close()
    # a computer: only if asked
    c=b.new_context(viewport=None); g=c.new_page(); g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.click('[data-a=rules]'); g.wait_for_timeout(500); ok(not g.evaluate('!!document.fullscreenElement'),'a computer is not taken over'); b.close()
sys.exit(1 if bad or errs else 0)
