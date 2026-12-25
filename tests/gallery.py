# every screen of a game in progress: gallery.py 390x844 [names]
import sys,time
from playwright.sync_api import sync_playwright
from PIL import Image
w,h=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); only=sys.argv[2].split(',') if len(sys.argv)>2 else None
J="""()=>{const G=__cl.G,S=G.create(5);G.addPlayer(S,'p1','Samantha',false,{tk:0,c:0});for(let i=0;i<5;i++)G.act(S,'p1',{t:'bot'},0);G.act(S,'p1',{t:'opts',o:{rounds:0}},0);G.act(S,'p1',{t:'start'},0);S.round=24;
const A=G.at,o=(n,p,l=0,m=false)=>S.lots[A(n)]={o:p,l,m};[['Winnipeg',4],['Oslo',3],['Reykjavik',4]].forEach(([n,l])=>o(n,'p1',l));[['Marrakech',1],['Mumbai',2],['Istanbul',1]].forEach(([n,l])=>o(n,'b1',l));o('La Paz','p1');o('Kathmandu','p1');o('Cusco','b5');o('Night Train','b2');o('Red-eye','b2');o('Duty Free','p1');o('Cairo','b3',0,true);o('Athens','b4');o('Venice','p1',0,true);o('Lisbon','b5');o('Havana','b5');o('Rio','p1');['Paris','New York','Tokyo'].forEach(n=>o(n,'b3',2));o('Last Ferry','p1');o('Cape Town','b4');
const by={p1:[8300,35],b1:[2200,22],b2:[9850,3],b3:[21750,39],b4:[1610,7],b5:[4300,14]};S.players.forEach(p=>{[p.cash,p.pos]=by[p.id]});S.players.sort((a,b)=>a.id<b.id?1:-1);S.turn=S.players.findIndex(p=>p.id==='p1');G.P(S,'b1').passes=1;S.ev=[];S.log=[{x:'Samantha buys Rio for $3.3M',who:'p1'},{x:'Marge pays Samantha $5.3M for rent in Reykjavik',who:'b1'},{x:'Three doubles in a row looks suspicious',who:'b2'}];window.T=S;return 1}"""
B=[('turn',"S.step='roll'",''),('buy',"me.pos=33;S.step='buy'",''),('auction',"me.pos=33;S.step='manage';S.auction={i:33,bid:3900,by:'b2',no:['b1'],ends:Date.now()+9000}",''),
 ('debt',"me.cash=950;me.pos=38;S.step='manage';S.dues=[{who:'p1',to:'b3',n:16400,why:'rent in Tokyo',short:true}]",''),('held',"me.pos=10;me.held=2;me.passes=1;S.step='roll'",''),
 ('double',"S.step='roll';S.dbl=1",''),
 ('collect',"S.turn=S.players.findIndex(p=>p.id==='b2');S.players[S.turn].pos=4;S.step='manage';S.dice=[1,2];S.claims=[{id:70,who:'b2',to:'p1',i:4,n:5400}];S.free=Date.now()+3000",''),
 ('slip',"me.pos=38;S.step='manage';S.dice=[1,2];S.claims=[{id:71,who:'p1',to:'b3',i:38,n:16400}];S.free=Date.now()+3900",''),
 ('manage',"me.pos=5;S.step='manage';S.dice=[1,3]",''),('others',"S.turn=S.players.findIndex(p=>p.id==='b2');S.step='roll'",''),('lots',"S.step='manage'","__cl.open({k:'lots'})"),('peek',"S.step='manage';","__cl.A.peek({dataset:{i:'4'}})"),('peek2',"S.step='roll';S.turn=S.players.findIndex(p=>p.id==='b2')","__cl.A.peek({dataset:{i:'38'}})"),('peek3',"me.pos=33;S.step='buy'","__cl.A.peek({dataset:{i:'18'}})"),('space',"S.step='manage'","__cl.A.unpeek();__cl.open({k:'space',i:4})"),
 ('trade',"S.step='manage'","__cl.A['trade-with']({dataset:{id:'b5'}});__cl.A['t-lot']({dataset:{k:'get',i:'7'}});__cl.A['t-lot']({dataset:{k:'give',i:'35'}});__cl.A['t-cash']({dataset:{k:'give',n:'1000'}})"),
 ('who',"S.step='manage'","__cl.open({k:'trade'});__cl.A.trade()"),('offer',"S.step='manage';S.trades=[{id:9,from:'b5',to:'p1',give:{cash:1500,lots:[23,24],pass:0},get:{cash:0,lots:[31],pass:0}}]","__cl.open({k:'offer',id:9})"),
 ('top',"S.step='roll'","__cl.world.setTop(true,true)"),
 ('news',"S.news=[{k:'dark',g:7,till:14},{k:'party',g:3,till:13}]",""),('paper',"S.step='manage'","__cl.step({t:'news',by:'b2',k:'storm',g:7,x:'A storm tears through Bright lights. Every building there loses a level.'},{seq:3,news:[],lots:__cl.D.lots})"),('need',"S.step='manage'","__cl.world.setTop(false,true);__cl.A.peek({dataset:{i:'6'}})"),('duty',"S.step='manage'","__cl.A.peek({dataset:{i:'15'}})"),('block',"__cl.A.unpeek();me.pos=32;delete S.lots[32];S.players.find(p=>p.id==='b2').name='Bartholomew1';S.lots[33]={o:'b2',l:0,m:false};S.lots[34]={o:'b2',l:0,m:false};S.step='buy'",''),('third',"__cl.A.unpeek();S.lots[7]=undefined;delete S.lots[7];me.pos=7;S.step='buy'",''),
 ('options',"S.step='manage'","__cl.open({k:'options'})"),('rules',"S.step='manage'","__cl.open({k:'rules'})"),
 ('player',"S.step='manage'","__cl.open({k:'player',id:'b3'})"),('menu',"S.step='manage'","__cl.open({k:'menu'})"),('say',"S.step='manage'","__cl.open({k:'say'})"),
 ('card',"S.step='manage'","__cl.step({t:'card',who:'p1',x:'Your aunt tucks some cash in with the holiday photos.',cash:500},{seq:3,lots:{}})"),
 ('full',"S.lots[7]={o:'p1',l:0,m:false};me.pos=7;S.step='manage'","__cl.step({t:'set',who:'p1',g:1,m:false},{seq:3,lots:{}})"),('full2',"S.step='manage'","__cl.step({t:'set',who:'b3',g:7,m:false},{seq:3,lots:{}})"),
 ('over',"S.phase='over';S.players.sort((a,b)=>b.cash-a.cash).forEach((p,i)=>{p.rank=i+1;p.worth=i==5?0:p.cash*2;p.out=i==5})",'')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,has_touch=True,is_mobile=True); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and '404' not in m.text and errs.append(m.text[:300]))
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Samantha'); g.evaluate('document.activeElement.blur()'); g.evaluate("__cl.A.solo()"); g.wait_for_timeout(1200); g.click('[data-a=start]'); g.wait_for_selector('#tops .pc'); g.evaluate("__cl.link.close()"); g.wait_for_timeout(1500); g.evaluate(J); ims=[]
    for n,x,y in B:
        if only and n not in only: continue
        g.evaluate("x=>{const S=JSON.parse(JSON.stringify(T)),me=S.players.find(p=>p.id==='p1');eval(x);const o=document.getElementById('over');o.innerHTML='';document.getElementById('game').style.display='';__cl.shut();if(S.phase!=='over'){__cl.world.unparty();__cl.world.mode('play')}__cl.set(S)}",x)
        if y: g.evaluate("y=>{eval(y)}",y)
        g.wait_for_timeout(1500 if n in('card',) else 2300); f=f'/tmp/g_{n}.png'; g.screenshot(path=f); ims.append(Image.open(f).convert('RGB'))
        r=g.evaluate("""()=>{const r=[];document.querySelectorAll('.btn:not(.side),.fam button,.facts b,.ct,.pc .n,.pc .c,.mini,.seat .n,.rents div,.cash,h2,h3').forEach(e=>{if(!e.offsetWidth)return;if(e.scrollWidth>e.clientWidth+2)r.push('wide:'+e.textContent.slice(0,24)+' '+(e.scrollWidth-e.clientWidth));const b=e.getBoundingClientRect();if(b.right>innerWidth+1||b.left<-1)r.push('off side:'+e.textContent.slice(0,24))});const d=document.querySelector('#dock');if(d&&d.offsetHeight&&document.querySelector('#tops')){const a=document.querySelector('#tops').getBoundingClientRect(),c=d.getBoundingClientRect();if(innerHeight>innerWidth&&c.top-a.bottom<120)r.push('board room '+Math.round(c.top-a.bottom));if(innerWidth>innerHeight&&a.bottom>c.top)r.push('panels overlap '+Math.round(a.bottom-c.top))}const k=document.querySelector('#card .dc');if(k&&k.offsetHeight>innerHeight-70&&innerHeight>innerWidth)r.push('card tall '+k.offsetHeight);return r}""")
        if r: print(n,r)
    print(w,h,'errors',errs); b.close()
W,H=ims[0].size; cols=8 if h>w else 4; rows=-(-len(ims)//cols); S=Image.new('RGB',((W+10)*min(cols,len(ims)),(H+10)*rows),'#777')
for k,i in enumerate(ims): S.paste(i,((k%cols)*(W+10),(k//cols)*(H+10)))
S.save(f'/tmp/gal_{w}.png'); print(S.size)
