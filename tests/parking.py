# drives both parking drills from start to finish: the lesson by following the pulsing button, then alone with and without signals
import sys
from h import *; from play import *
ST={'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}}
AT="document.querySelector('.dr canvas').__at()"; P="document.querySelector('.dr canvas').__park()"
async def lesson(t,id,shots):
    g=t.g; await g.evaluate(f"__t.go('drill',{{id:'{id}',k:'road'}})"); await g.wait_for_timeout(500)
    if shots: await t.shot(f'pk_{id}_intro')
    await g.click('#pa'); await g.wait_for_timeout(300); seen=-1
    for i in range(400):
        if await g.evaluate("__t.cur")=='result': break
        a=await g.evaluate(f"document.querySelector('.dr canvas')&&{AT}")
        if not a: await g.wait_for_timeout(200); continue
        if a['step']!=seen:
            seen=a['step']; print(id,'step',seen,await g.inner_text('.say p'))
            if shots: await g.wait_for_timeout(120); await t.shot(f'pk_{id}_{seen}')
        b=await g.query_selector('.nudge')
        if not b: await g.wait_for_timeout(120); continue
        ped=await b.evaluate("e=>e.classList.contains('pedal')"); bx=await b.bounding_box(); await g.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']/2); await g.mouse.down()
        if ped:
            for _ in range(80):
                await g.wait_for_timeout(100); x=await g.evaluate(f"document.querySelector('.dr canvas')&&{AT}")
                if not x or x['step']!=seen or x['over']: break
        await g.mouse.up(); await g.wait_for_timeout(120)
    await g.wait_for_timeout(1500); print(id,'result',await g.evaluate("__t.cur"),(await g.inner_text('#view')).replace('\n',' | ')[:160]); await t.shot(f'pk_{id}_end')
async def alone(t,id,careful):
    g=t.g; await g.evaluate(f"__t.go('drill',{{id:'{id}',k:'road'}})"); await g.wait_for_timeout(500); await g.click('#pb'); await g.wait_for_timeout(200)
    async def until(d,cond,w=None):
        if w is not None: await g.click(f'[data-q="{w}"]'); await g.wait_for_timeout(700)
        k={1:'ArrowUp',-1:'ArrowDown'}[d]; await g.keyboard.down(k)
        for _ in range(500):
            r=await g.evaluate(f"(()=>{{const p={P},a={AT},q=__t.carPts(p),D=p.a*57.2958;return [!!({cond}),a.over,!!(a.car2&&a.car2.w)]}})()")
            if r[2]:
                await g.keyboard.up(k)
                while await g.evaluate(f"!!({AT}.car2)"): await g.wait_for_timeout(100)
                print('   waited for a car'); await g.keyboard.down(k)
            if r[0] or r[1]: break
            await g.wait_for_timeout(16)
        await g.keyboard.up(k); await g.wait_for_timeout(150)
    if careful: await g.click('[data-g="R"]'); await g.click('#lk')
    if id=='park':
        await until(-1,'D<=-44',1); await until(-1,'(q.fl[1]+q.fr[1])/2<7.32',0); await until(-1,'D>=-2',-1)
    else:
        await until(1,'p.y>=-6.25',0); await until(1,'D>=44',1); await until(1,'(q.fr[0]+q.fr[1]-1.91)*.7071>-.5',0)
    await t.shot(f'pk_{id}_alone'); await g.click('#pd'); await g.wait_for_timeout(300); print(id,'careful' if careful else 'careless',await g.inner_text('.say p')); await t.shot(f'pk_{id}_alone2')
    if careful:
        if id=='park': await g.click('[data-g="L"]')
        await g.click('#lk')
    if id=='park': await g.keyboard.press('ArrowUp')
    else: await until(-1,'(p.x+p.y-1.91)*.7071<-6.5',0); await until(-1,'Math.abs(D)<3',1)
    await g.wait_for_timeout(5500); print('   ',await g.evaluate("__t.cur"),(await g.inner_text('#view')).replace('\n',' | ')[:330])
async def m():
    async with T(390,844,2) as t:
        await t.open(ST)
        for id in ('park','angle'): await lesson(t,id,1)
        for id in ('park','angle'):
            for c in (1,0): await alone(t,id,c)
go(m)
