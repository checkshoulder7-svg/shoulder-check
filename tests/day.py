# an all-day game between two phones that are hardly ever open at the same time
import sys,time; from playwright.sync_api import sync_playwright; from freeze import Phone; from mini import msg
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
def turn(x): # plays this phone's turn right through
    for _ in range(80):
        s=x.js("({m:__cl.S.players[__cl.S.turn].id===__cl.you,p:__cl.S.phase,b:__cl.busy})")
        if not s['m'] or s['p']!='play': return True
        x.js("(document.querySelector('.sheet [data-a=shut]')||document.querySelector('#card [data-a=buy]:not([disabled])')||document.querySelector('#card [data-a=skip]')||document.querySelector('#card [data-a=roll]')||document.querySelector('.acts .main:not([disabled])')||{click(){}}).click()"); time.sleep(.45)
    return False
with sync_playwright() as p:
    a=Phone(p,'Ann').open(); a.g.fill('#nm','Ann'); a.js("document.activeElement.blur()"); a.js("document.querySelector('[data-a=new]').click()"); a.g.wait_for_selector('.codebox .big'); code=a.g.inner_text('.codebox .big').strip(); z=Phone(p,'Bob').open(); z.g.fill('#nm','Bob'); z.js("document.activeElement.blur()"); z.js("document.querySelector('[data-a=join]').click()"); z.g.fill('#cd',code); z.js("document.querySelector('[data-a=join-go]').click()"); a.until('__cl.S&&__cl.S.players.length==2')
    a.js("document.querySelector('[data-k=day][data-v=true]').click()"); time.sleep(.6); a.g.screenshot(path='/tmp/day1.png'); ok(a.js("__cl.S.opts.day===true&&!document.querySelector('[data-k=timer]')") and z.js("__cl.S.opts.day===true"),'all day is on for both, the timer row steps aside'); a.js("document.querySelector('[data-a=start]').click()"); [x.g.wait_for_selector('#dock') for x in (a,z)]; time.sleep(1.5)
    m,o=(a,z) if a.js("__cl.S.players[__cl.S.turn].id===__cl.you") else (z,a); o.g.screenshot(path='/tmp/day2.png'); print('     the one who waits sees:',repr(msg(o)))
    for r in range(3):
        o.killed() if r==0 else None; ok(turn(m),f'{m.name} takes a turn with nobody else there'); m.t0=time.time(); time.sleep(1); print('     then:',repr(msg(m))); m.killed(); time.sleep(4); o.open(); t=o.until("__cl.screen==='game'",12); ok(t is not None and o.js("__cl.S.players[__cl.S.turn].id===__cl.you"),f'{o.name} opens the game: straight in, their turn'); time.sleep(.8); k=o.js("(document.querySelector('.sheet')||{}).innerText||''"); r==0 and o.g.screenshot(path='/tmp/day3.png'); ok('happened' in k,'and sees what happened meanwhile'); o.js("__cl.shut()"); m,o=o,m
    ok(not a.errs and not z.errs,'no errors '+str(a.errs+z.errs)); a.close(); z.close()
print('all good' if not bad else f'{bad} BAD')
