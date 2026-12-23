# somebody finds the leaderboard, picks a name, plays, moves up, wins a week, loses their name, goes offline and leaves
from bd import *
import datetime
async def m():
    T(now=1798062000000); crowd()  # Wednesday 23 December 2026
    async with Game(state={**ST,'wk':{'n':ask('look',{})['wk'],'km':200,'p':None,'o':0}}) as s:
        g=s.g; tx=lambda q:g.evaluate(f"(document.querySelector({json.dumps(q)})||{{}}).innerText")
        await s.shot('b1'); print('asked before joining, on the front page:',s.log)
        await g.click('#nav [data-go=board]'); await s.shot('b2',900); print('sent just to look:',s.log)
        await g.click('#bj'); await s.shot('b3',500)
        for n in ('','x7','Sh1t Head','Muddy  M00se','Gander','Al 2045551234'):
            await g.fill('#nm',n); await g.click('#ng'); await g.wait_for_timeout(400); print(f'  {n!r:18}',await tx('#ne'))
        await s.shot('b4'); await g.fill('#nm','Gravel Goose'); await g.keyboard.press('Enter'); await s.shot('b5',1200); print('joined:',await tx('.stand'),'|',await tx('.note'))
        await g.evaluate("document.querySelector('#view').scrollTop=99999"); await s.shot('b6',400)
        await g.evaluate("__t.drive(30);__t.go('result',{o:{k:'c5',mode:'drive'},R:{ok:10,n:10,combo:3,top:7,km:30,miss:[],fixed:0},of:10})"); await s.shot('b7',4200); print('after a round:',await tx('.got.lb'))
        await g.click('.got.lb'); await s.shot('b8',900); print('board:',await tx('.stand')); await g.click('.seg [data-t=ever]'); await s.shot('b9'); print('all time:',await tx('#bs'))
        await g.click('.lr'); await s.shot('b10',500); await g.click('#rp'); await g.wait_for_timeout(500); print('report:',await tx('.thx')); await g.click('.who [data-x]')
        me=await g.evaluate("__t.S.bd.id"); s.up=False; await g.evaluate("__t.go('home')"); await g.click('#nav [data-go=board]'); await s.shot('b11',900); print('no internet:',(await tx('.bnote')).replace('\n',' ')); s.up=True
        # someone goes past while the game is closed
        T(sql=f"UPDATE players SET wkm=253 WHERE name='Rusty'"); await g.goto(U); await s.shot('b12',2600); print('came back:',await tx('.bub'),'| dot on the tab:',await g.evaluate("!!document.querySelector('[data-go=board] .dot')"))
        # next Monday
        T(sql="UPDATE players SET wkm=290 WHERE name='Gravel Goose'")
        await g.evaluate("__t.go('home')"); await g.clock.install(time=datetime.datetime.fromtimestamp(1798560000)); T(now=1798560000000); await g.goto(U); await g.clock.run_for(3000); await g.wait_for_timeout(500); await g.clock.run_for(1500); await s.shot('b13',300); print('Monday:',(await tx('.won')or'').replace('\n',' '),'| boxes',await g.evaluate("JSON.stringify(__t.S.box)"),'| week',await g.evaluate("JSON.stringify(__t.S.wk)"))
        await g.clock.resume(); await g.evaluate("document.querySelector('.won [data-x]')&&document.querySelector('.won [data-x]').click();__t.go('board')"); await s.shot('b14',1500); print('new week:',await tx('.stand'),'|',await tx('#bs'))
        # three drivers report the name
        for i in range(3): x=ask('join',{'name':'Rep '+'QXZ'[i],'km':50,'wk':0},f'3.3.3.{i}'); ask('report',{'id':x['id'],'key':x['key'],'who':me})
        await g.evaluate("__t.go('home');__t.go('board')"); await s.shot('b15',1500); print('name taken down:',(await tx('.joinp')or'').replace('\n',' ')); await g.click('#bj'); await g.fill('#nm','Gravel Goose'); await g.click('#ng'); await g.wait_for_timeout(500); print('  same one again:',await tx('#ne')); await g.fill('#nm','Prairie Goose'); await g.click('#ng'); await g.wait_for_timeout(900); print('  new one:',await tx('.note'))
        await g.click('#bl'); await g.click('#ly'); await g.wait_for_timeout(900); print('left:',await g.evaluate("__t.S.bd"),'| on the server:',T(sql="SELECT COUNT(*) AS n FROM players WHERE name='Prairie Goose'"))
    sheet(['b1','b2','b3','b4','b5'],'bb0',1100); sheet(['b6','b7','b8','b9','b10'],'bb1',1100); sheet(['b11','b12','b13','b14','b15'],'bb2',1100)
with Server(): asyncio.run(m())
