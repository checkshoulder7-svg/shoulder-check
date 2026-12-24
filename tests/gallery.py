import json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
J="""async()=>{const G=await import('/engine-test.js');const S=G.create(5);G.addPlayer(S,'p1','Samantha');for(let i=0;i<5;i++)G.act(S,'p1',{t:'bot'},0);G.act(S,'p1',{t:'opts',o:{rounds:0}},0);G.act(S,'p1',{t:'start'},0);S.round=24;S.turn=S.players.findIndex(p=>p.id==='p1');
const o=(i,p,l=0,m=false)=>S.lots[i]={o:p,l,m};[1,3,4].forEach((i,k)=>o(i,'p1',[4,3,4][k]));[8,9,11].forEach((i,k)=>o(i,'b1',[1,2,1][k]));o(5,'b2');o(20,'b2');o(10,'p1');o(12,'b3',0,true);o(14,'b4');o(16,'p1',0,true);o(26,'b5');o(27,'b5');o(29,'p1');[32,33,35].forEach(i=>o(i,'b3',2));o(31,'p1');
S.players.forEach((p,i)=>{p.cash=[1340,220,985,60,1810,430][i];p.pos=[19,19,2,7,33,12][i]});S.players[3].held=2;S.players[2].passes=1;S.ev=[];window.T={S,G};return 1}"""
B={
 'turn':"S.step='roll'",'buy':"me.pos=19;S.step='buy'",'auction':"S.step='manage';S.auction={i:19,bid:180,by:'b2',no:['b1'],ends:Date.now()+8000}",
 'debt':"me.cash=95;me.pos=33;S.step='manage';S.dues=[{who:'p1',to:'b3',n:910,why:'rent at Skyline',short:true}]",'held':"me.pos=7;me.held=2;me.passes=1;S.step='roll'",
 'manage':"me.pos=5;S.step='manage';S.dice=[2,3]",'lots':"S.step='manage';S.dice=[2,3]",'space':"S.step='manage'",'over':"S.phase='over';S.players.sort((a,b)=>b.cash-a.cash).forEach((p,i)=>{p.rank=i+1;p.worth=i==5?0:p.cash*2;p.out=i==5})"}
import shutil; shutil.copy('src/engine.js','out/engine-test.js')
sizes=[(390,844),(360,560),(320,568)] if len(sys.argv)<2 else [tuple(map(int,sys.argv[1].split('x')))]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h in sizes:
        g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5).new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        g.goto('http://localhost:8123/'); g.fill('#nm','Samantha'); g.click('[data-a=solo]'); g.click('[data-a=start]'); g.wait_for_selector('#board'); g.wait_for_timeout(300); g.evaluate("__cl.link.close()"); g.wait_for_timeout(1200); g.evaluate(J); ims=[]
        for n,x in B.items():
            g.evaluate("x=>{const S=JSON.parse(JSON.stringify(T.S)),me=S.players.find(p=>p.id==='p1');eval(x);document.getElementById('over').innerHTML='';__cl.A.shut();__cl.set(S)}",x)
            if n=='lots': g.evaluate("__cl.open({k:'lots'})")
            if n=='space': g.evaluate("__cl.open({k:'space',i:3})")
            g.wait_for_timeout(420); f=f'/tmp/g_{n}.png'; g.screenshot(path=f); ims.append(Image.open(f).convert('RGB'))
            c=g.evaluate("""()=>{const r=[];const s=document.getElementById('stage');if(s.scrollHeight>s.clientHeight+2)r.push('stage cut '+(s.scrollHeight-s.clientHeight));document.querySelectorAll('.btn,.nm,.pr,.pr1 .n,.mine .c').forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)r.push(e.textContent+' wide '+(e.scrollWidth-e.clientWidth))});const m=document.getElementById('mid');if(m.scrollHeight>m.clientHeight+2)r.push('mid over '+(m.scrollHeight-m.clientHeight));return r}""")
            if c: print(w,h,n,c)
        W,H=ims[0].size; S=Image.new('RGB',(W*5+40,H*2+10),'#777')
        for k,i in enumerate(ims): S.paste(i,((k%5)*(W+10),(k//5)*(H+10)))
        S.save(f'/tmp/gal_{w}.png'); print(w,h,errs)
    b.close()
