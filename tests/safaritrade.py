# saying yes to a trade in Safari's engine: tap, "Sure? Tap again", tap. And with a finger that stays down (run under xvfb-run)
import sys, time, os, re
sys.path.insert(0,os.path.dirname(__file__)); from wk import WK
S=open(os.path.join(os.path.dirname(__file__),'slip.py')).read(); SET=re.search(r'SET="""(.*?)"""',S,re.S).group(1); OFFER=re.search(r'OFFER="""(.*?)"""',S,re.S).group(1)
k=WK(440,860); bad=[]
def ok(c,t): print(('ok   ' if c else 'BAD  ')+t); (None if c else bad.append(t))
def wait(c,t=30):
    e=time.time()+t
    while time.time()<e:
        if k.js('return !!('+c+')'): return True
        time.sleep(.2)
    return False
YES='.sheet [data-a=yes]'; label=lambda: k.js(f"const b=document.querySelector('{YES}');return b&&b.innerText.trim()"); traded=lambda: k.js("const S=__cl.link.room.S;return S.lots[4].o!==__cl.you||S.lots[6].o===__cl.you")
def offered():
    k.js(f"({SET})('End');return 1"); wait("!__cl.busy&&!__cl.sheet"); time.sleep(.4); k.js(f"({OFFER})(0);return 1"); wait("document.querySelector('#park .pkd')"); time.sleep(.6); k.click('#park .pkd .n'); wait(f"document.querySelector('{YES}')"); time.sleep(.6)
def press(q,ms):
    x,y=k.js(f"const r=document.querySelector('{q}').getBoundingClientRect();return [Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]"); k.actions([{'type':'pointer','id':'f','parameters':{'pointerType':'touch' if TOUCH else 'mouse'},'actions':[{'type':'pointerMove','duration':0,'x':x,'y':y},{'type':'pointerDown','button':0},{'type':'pause','duration':ms},{'type':'pointerUp','button':0}]}])
try:
    k.go('http://localhost:8123/'); ok(wait('window.__cl&&__cl.world',90),'the game starts'); k.js("window.CL_STILL=1;window.__e=[];addEventListener('error',e=>__e.push(e.message));return 1"); time.sleep(2); k.type('#nm','Sam'); k.click('[data-a=solo]'); wait("document.querySelector('[data-a=start]:not([disabled])')"); time.sleep(.6); k.click('[data-a=start]'); wait("document.querySelector('#dock')"); time.sleep(2); k.js("window.__out=[];return 1")
    offered(); a=label(); k.click(YES); time.sleep(.5); b=label(); time.sleep(.8); ok(a=='Trade' and b=='Sure? Tap again' and not traded(),f'one tap: "{a}" becomes "{b}", nothing traded'); k.click(YES); time.sleep(1); ok(traded(),'the second one trades')
    if hasattr(k,'actions'):
        TOUCH=False; offered(); press(YES,80); press(YES,80); time.sleep(.9); ok(not traded() and label()=='Sure? Tap again','two in a row at once: nothing traded'); offered(); press(YES,800); time.sleep(.5); ok(label()=='Sure? Tap again' and not traded(),'a long press counts as one tap, not two'); press(YES,800); time.sleep(1); ok(traded(),'and as the second')
    ok(not k.js('return window.__e.length'),'no errors')
finally: k.close()
print('all good' if not bad else f'{len(bad)} BAD'); sys.exit(1 if bad else 0)
