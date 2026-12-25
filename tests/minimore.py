# away for long, "don't wait", the timer, and a game against the computer
import sys,time; from playwright.sync_api import sync_playwright; from freeze import Phone; from mini import table,st,msg,talks
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
turn=lambda x: x.js("__cl.S.players[__cl.S.turn].id===__cl.you"); toast=lambda x: x.js("document.querySelector('#toast').innerText")
def click(x,a): x.js(f"document.querySelector('[data-a={a}]').click()")
with sync_playwright() as p:
    print("-- don't wait"); a,z,_=table(p); me,ot=(a,z) if turn(a) else (z,a); me.away(); time.sleep(21); n=ot.js(st)['seq']; click(ot,'nudge'); e=time.time(); ot.t0=e; t=ot.until("__cl.S.players[__cl.S.turn].id===__cl.you",30); ok(t is not None,f'pressed: the turn has moved on after {t} s'); me.back(); talks(me,ot,3); r=me.until("document.querySelector('#toast').innerText.includes('while you were away')",6); ok(r is not None,'told about it: '+toast(me)); a.close(); z.close()
    print('-- gone 3 minutes'); a,z,_=table(p); me,ot=(a,z) if turn(a) else (z,a); t0=time.time(); me.away(); ot.t0=t0; t=ot.until("__cl.S.players[__cl.S.turn].id===__cl.you",170); ok(t is not None and 115<t<150,f'the house takes over after {t} s'); time.sleep(10); me.back(); r=talks(me,ot,5); ok(r is not None and r<5,f'and it is still theirs when they come back ({r} s): '+toast(me)); a.close(); z.close()
    print('-- with a 30 second timer'); a,z,_=table(p,timer=30); me,ot=(a,z) if turn(a) else (z,a); t0=time.time(); me.away(); ot.t0=t0; ok(not ot.js("document.querySelector('#clk').hidden"),'the clock is on show for a player who is away'); t=ot.until("__cl.S.players[__cl.S.turn].id===__cl.you",80); ok(t is not None and 20<t<75,f'the timer still decides: moved on after {t} s'); a.close(); z.close()
    print('-- against the computer')
    for s,kill in ((40,False),(12,True)):
        a=Phone(p,'Ann').open(); a.g.fill('#nm','Ann'); a.js("document.activeElement.blur()"); a.js("__cl.A.solo()"); a.g.wait_for_selector('[data-a=start]:not([disabled])'); click(a,'start'); a.g.wait_for_selector('#dock'); time.sleep(2); n=a.js('__cl.S.seq'); a.away(); time.sleep(s)
        if kill: a.killed(); a.open(); t=a.until("__cl.screen==='game'",10); ok(t is not None,f'closed by the phone: straight back in the game after {t} s')
        else: a.back(); time.sleep(.2); ok(a.js('__cl.S.seq')-n<=1,'nothing happened while away')
        for _ in range(60):
            if a.js("__cl.S.seq")>n+2: break
            a.js("(document.querySelector('#card [data-a=skip]')||document.querySelector('.acts [data-a=roll]:not([disabled])')||document.querySelector('.acts [data-a=end]:not([disabled])')||{click(){}}).click()"); time.sleep(.5)
        ok(a.js('__cl.S.seq')>n+2,'and it carries on'); ok(not a.errs,'no errors '+str(a.errs)); a.close()
print('all good' if not bad else f'{bad} BAD')
