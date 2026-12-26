# minimizing in an online game: mini.py [seconds,...] [frozen,cut,dead,awake,killed]
import sys,time,subprocess; from playwright.sync_api import sync_playwright; from freeze import Phone
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
A=sys.argv[1:]; secs=[int(x) for x in (A[0] if A else '6,30').split(',')]; ways=(A[1] if len(A)>1 else 'frozen,cut,dead,awake,killed').split(',')
st="({turn:__cl.S.turn,round:__cl.S.round,step:__cl.S.step,seq:__cl.S.seq,away:__cl.S.players.map(p=>!!p.away),lots:Object.keys(__cl.S.lots).length})"
def table(p,ports=(8787,8787),timer=0):
    a=Phone(p,'Ann',server=f'http://localhost:{ports[0]}').open(); z=Phone(p,'Bob',server=f'http://localhost:{ports[1]}').open()
    a.g.fill('#nm','Ann'); a.js("document.activeElement.blur()"); a.js("document.querySelector('[data-a=new]').click()"); a.g.wait_for_selector('.codebox .big'); code=a.g.inner_text('.codebox .big').strip()
    z.g.fill('#nm','Bob'); z.js("document.activeElement.blur()"); z.js("document.querySelector('[data-a=join]').click()"); z.g.fill('#cd',code); z.js("document.querySelector('[data-a=join-go]').click()"); a.until('__cl.S&&__cl.S.players.length==2')
    if timer: a.js(f"document.querySelector('.tmr [data-v=\"{timer}\"]').click()"); time.sleep(.4)
    a.js("document.querySelector('[data-a=start]').click()"); [x.g.wait_for_selector('#dock') for x in (a,z)]; time.sleep(1.5); return a,z,code
msg=lambda x: x.js("document.querySelector('#msg').innerText+' | '+document.querySelector('.acts .main').innerText")
def talks(me,other,limit):
    t=time.time()
    while time.time()-t<limit+20:
        try: me.js("__cl.link.send({t:'say',n:1})")
        except Exception: pass
        if other.js("!!document.querySelector('.bub[aria-label=Ouch]')"): return round(time.time()-t,1)
        time.sleep(.2)
if __name__=='__main__':
    L=[subprocess.Popen([sys.executable,'line.py',str(n)]) for n in (8791,8792)]; time.sleep(.8); line=lambda x,m: open(f'/tmp/line-{x.server[-4:]}','w').write(m)
    with sync_playwright() as p:
        for way in ways:
            for s in secs:
                for mine in (True,False):
                    a,z,code=table(p,(8791,8792)); m,o=(a,z) if a.js("__cl.S.players[__cl.S.turn].id===__cl.you") else (z,a); me,ot=(m,o) if mine else (o,m); print(f'-- {way} {s} s, {"my own" if mine else "somebody else’s"} turn'); b4=ot.js(st)
                    me.away(way!='awake'); 
                    if way in('cut','dead'): line(me,way)
                    time.sleep(min(s,2.5)); first=msg(ot); fl=ot.js(st)['away']; time.sleep(max(0,s-2.5)); d=ot.js(st); end=msg(ot); ok(sum(fl)==1,'the others see it at once: '+(first if mine else 'flag on the card').replace('\n',' '))
                    if mine and s<=40: ok(d['seq']-b4['seq']<=1,'nobody plays for them'); 
                    if mine and s>20: ok('wait' in end,'the others can say: '+end)
                    if way in('cut','dead'): line(me,'ok')
                    if way=='killed': me.killed(); me.open()
                    else: me.back()
                    r=talks(me,ot,5); ok(r is not None and r<(9 if way=='killed' else 5),f'back in the game after {r} s'); time.sleep(.6); q=me.js(st); ok(q['seq']==ot.js(st)['seq'] and not any(q['away']) and me.js("__cl.screen=='game'&&!document.querySelector('#net')"),'same table on both, nobody marked away'); ok(not a.errs and not z.errs,'no errors '+str(a.errs+z.errs)); a.close(); z.close()
    [x.kill() for x in L]; print('all good' if not bad else f'{bad} BAD')
