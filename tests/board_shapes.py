# the leaderboard on small, wide and sideways screens, empty, and for somebody far down the list
from bd import *
AUD=open('layout.py').read().split('AUD="""')[1].split('"""')[0]
async def m():
    T(now=1798062000000); L=[]
    async with Game(320,568,state=ST) as s: await s.g.click('[data-go=board]'); await s.shot('c0',900)
    crowd(75,base=1000); wk=ask('look',{})['wk']
    for i,(w,h) in enumerate(((320,568),(360,640),(412,915),(820,1180),(844,390),(1366,768)),1):
        async with Game(w,h,state={**ST,'wk':{'n':wk,'km':150,'p':None,'o':0}}) as s:
            g=s.g; await g.click('[data-go=board]'); await g.wait_for_timeout(700); [print(w,h,'before joining:',x) for x in await g.evaluate(AUD)]
            await g.click('#bj'); await g.wait_for_timeout(300); [print(w,h,'name box:',x) for x in await g.evaluate(AUD)]; await g.fill('#nm','WWWWWWMMMMMMM'+'ABCDEFG'[i]); await s.shot(f'cn{i}',200); await g.click('#ng'); await g.wait_for_timeout(3800)
            [print(w,h,'joined:',x) for x in await g.evaluate(AUD)]; await s.shot(f'c{i}'); await g.evaluate("document.querySelector('.lr.mine')&&document.querySelector('.lr.mine').scrollIntoView({block:'center'})"); await s.shot(f'cc{i}')
            print(w,h,[t for t in await g.evaluate("[...document.querySelectorAll('.gap~.lr')].map(x=>x.innerText.replace(/\\n/g,' '))")])
    sheet(['c0','c1','cn1','cc1','c2','cc2'],'cc_a',900); sheet(['c3','cc3','c4'],'cc_b',1000); sheet(['c5','cn5','c6'],'cc_c',600)
with Server(): asyncio.run(m())
