# the messages: the faces reach phones that know them, and older versions never get one they can't show
import sys,time; from playwright.sync_api import sync_playwright; from freeze import Phone
from push import stub,ok
import push
W=sys.argv[1] if len(sys.argv)>1 else '390x844'; w,h=map(int,W.split('x'))
with sync_playwright() as p:
    a=Phone(p,'Ann',init=stub('Ann')); z=Phone(p,'Bob',init=stub('Bob')+"(()=>{const S=WebSocket.prototype.send;WebSocket.prototype.send=function(d){if(window.__old&&d.includes('\"hi\"')){const m=JSON.parse(d);delete m.f;d=JSON.stringify(m)}return S.call(this,d)}})();")
    [x.g.set_viewport_size({'width':w,'height':h}) for x in (a,z)]; a.open(); z.open(); z.js("window.__old=1")
    a.g.fill('#nm','Ann'); a.js("document.activeElement.blur();document.querySelector('[data-a=new]').click()"); a.g.wait_for_selector('.codebox .big'); code=a.g.inner_text('.codebox .big').strip(); z.g.fill('#nm','Bob'); z.js("document.activeElement.blur();document.querySelector('[data-a=join]').click()"); z.g.fill('#cd',code); z.js("document.querySelector('[data-a=join-go]').click()"); a.until('__cl.S&&__cl.S.players.length==2'); time.sleep(.6)
    a.g.screenshot(path=f'/tmp/e_lobby_{W}.png'); r=a.js("(()=>{const q=document.querySelector('.two').closest('.optrow').getBoundingClientRect(),s=document.querySelector('.two').closest('.optrow').querySelector('span').getBoundingClientRect(),g=document.querySelector('.two').getBoundingClientRect();return s.right<=g.left&&q.right<=innerWidth})()"); ok(r,'the switch fits its row')
    a.js("document.querySelector('[data-a=start]').click()"); [x.g.wait_for_selector('#dock') for x in (a,z)]; time.sleep(2.5)
    seen="window.__b=[];new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains('bub')&&__b.push([n.textContent||n.querySelector('img').alt,n.className,n.querySelector('img').naturalWidth>0||n.querySelector('img').src.length>200])))).observe(document.body,{childList:true,subtree:true})"; a.js(seen); z.js(seen)
    a.js("__cl.open({k:'say'})"); time.sleep(.7); a.g.screenshot(path=f'/tmp/e_say_{W}.png'); n=a.js("document.querySelectorAll('.sheet [data-a=say]').length"); ok(n==22,f'{n} to choose from'); ok(a.js("[...document.querySelectorAll('.sheet [data-a=say]')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&r.width>=38})"),'all on the screen and big enough to tap')
    a.js("document.querySelector('.sheet [data-n=\"8\"]').click()"); time.sleep(.9); a.g.screenshot(path=f'/tmp/e_bub_{W}.png'); a.js("__cl.open({k:'say'})"); time.sleep(.3); a.js("document.querySelector('.sheet [data-n=\"2\"]').click()"); time.sleep(.6); ok([x[0] for x in a.js('__b')]==['Laughing','Pay up'],f"{a.js('__b')}"); ok([x[0] for x in z.js('__b')]==['Pay up'],f"an older version: {z.js('__b')}")
    z.g.reload(); z.until("__cl.S&&__cl.screen==='game'"); time.sleep(1); z.js(seen); a.js("__cl.link.send({t:'say',n:20})"); time.sleep(.6); ok([x[0] for x in z.js('__b')]==['Love'],f"the same phone once it's up to date: {z.js('__b')}")
    a.js("__cl.A.menu()"); time.sleep(.7); a.g.screenshot(path=f'/tmp/e_menu_{W}.png'); ok(not a.errs and not z.errs,f'no errors {a.errs+z.errs}'); a.close(); z.close()
print('all good' if not push.bad else f'{push.bad} BAD')
