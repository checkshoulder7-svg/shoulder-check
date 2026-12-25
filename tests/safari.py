# a look at the game in Safari's engine, at an iPhone's size: does it start, draw the city, play, and leave nothing cut off
import sys, time, os
sys.path.insert(0,os.path.dirname(__file__)); from wk import WK
W,H=(int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '440x860').split('x')); O='/tmp/wk'; os.makedirs(O,exist_ok=True)
k=WK(W,H); bad=[]
def ok(c,t): print(('ok   ' if c else 'BAD  ')+t); (None if c else bad.append(t))
def wait(c,t=60):
    e=time.time()+t
    while time.time()<e:
        if k.js('return !!('+c+')'): return True
        time.sleep(.3)
    return False
try:
    print('size',k.js('return [innerWidth,innerHeight,devicePixelRatio]'))
    k.go('http://localhost:8123/'); k.js("window.CL_STILL=1;if(!window.__e){window.__e=[];addEventListener('error',e=>__e.push(e.message+' @'+e.lineno));addEventListener('unhandledrejection',e=>__e.push('promise '+(e.reason&&e.reason.message||e.reason)))}return 1")
    ok(wait('window.__cl'),'the game starts'); time.sleep(3); print('3D:',k.js("return !!(window.__cl&&__cl.world)"),'webgl:',k.js("const c=document.createElement('canvas');const g=c.getContext('webgl2');return g?g.getParameter(g.VERSION):null"))
    k.shot(f'{O}/a-home.png'); k.type('#nm','Sam'); k.click('[data-a=solo]'); time.sleep(1); ok(not k.js('return !!(document.fullscreenElement||document.webkitFullscreenElement)'),'nothing tries to take over an iPhone tab'); k.shot(f'{O}/b-lobby.png')
    ok(wait("document.querySelector('[data-a=start]:not([disabled])')",15),'a table opens'); k.click('[data-a=start]'); ok(wait("document.querySelector('#dock')",15),'the game begins'); time.sleep(3); k.shot(f'{O}/c-game.png')
    print('strip for the clock:',k.js("const s=getComputedStyle(document.getElementById('sbar'));return [s.position,s.backgroundColor,s.top,s.height]"),'page colour',k.js("return [getComputedStyle(document.documentElement).backgroundColor,getComputedStyle(document.body).backgroundColor]"))
    k.js("__cl.A.peek({dataset:{i:'3'}});return 1"); time.sleep(.8); k.shot(f'{O}/e-city.png'); print('city card:',k.js("return document.querySelector('#peek').innerText.replace(/\\n+/g,' / ')")); k.js('__cl.A.unpeek();__cl.world.setTop(true);return 1'); time.sleep(2.5); k.shot(f'{O}/f-top.png'); k.js('__cl.world.setTop(false);__cl.A.menu();return 1'); time.sleep(.6); k.shot(f'{O}/d-menu.png'); print('menu:',k.js("return [...document.querySelectorAll('#sheet [data-a],.sheet [data-a]')].map(e=>e.dataset.a+':'+e.textContent.trim())"))
    print('errors',k.js('return window.__e')); ok(not k.js('return window.__e.length'),'no errors')
finally: k.close()
sys.exit(1 if bad else 0)
