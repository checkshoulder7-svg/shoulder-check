# buildings keep their height, and never hide a name or a price: towers.py [WxH]   (first `node tests/pages.mjs world`)
# 1. nothing the camera does makes a building taller or shorter  2. with skyscrapers on every lot, the names and prices are as readable as with none, from all four sides  3. the same up close, on your own move  4. the city changes size between two scenes, never during one
import sys; from playwright.sync_api import sync_playwright
W=sys.argv[1] if len(sys.argv)>1 else '390x844'; w,h=map(int,W.split('x')); PAGE=sys.argv[2] if len(sys.argv)>2 else 'world.html'; bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
SETUP="""()=>{const T=w,S=window.S,me=S.players[0].id;window.LOTS=Object.keys(T.plots).map(Number);for(const i of LOTS)S.lots[i]={o:me,l:T.isLot(i)?4:0,m:false};S.players.forEach((p,i)=>p.pos=[0,10,20,30][i%4]);T.sync(S,true);for(let i=0;i<60;i++)T.step(1/60)}"""
HIGH="()=>Object.values(w.plots).map(p=>p.m.scale.y*p.u.uGrow.value)"
STILL="""()=>{const T=w,hs=()=>Object.values(T.plots).map(p=>p.m.scale.y*p.u.uGrow.value),a=hs();let most=0;const see=()=>hs().forEach((v,i)=>most=Math.max(most,Math.abs(v-a[i])));
 for(const s of [[0,0,1],[.8,-.2,1],[1.57,0,1],[1.57,-.7,.7],[2.4,.3,1],[3.14,0,1],[4.71,-.4,.5],[6.28,0,1]]){Object.assign(T.seat,{w:s[0],p:T.low.p+s[1],k:s[2],x:0,z:0});for(let i=0;i<90;i++){T.step(1/60);see()}}
 T.setTop(1);for(let i=0;i<120;i++){T.step(1/60);see()}T.setTop(0);for(let i=0;i<120;i++){T.step(1/60);see()}T.recentre();for(let i=0;i<120;i++)T.step(1/60);return [most,Math.min(...a),Math.max(...a)]}"""
# the outer half of a space holds its name and price. Look at it twice in the same breath, once with the buildings and once without, and count what changed
READ="""([mode,q])=>{const T=w,S=window.S,V=T.cam.position.constructor,cv=document.getElementById('c'),c2=document.createElement('canvas');c2.width=cv.width;c2.height=cv.height;const x=c2.getContext('2d',{willReadFrequently:true}),shot=on=>{for(const k in T.plots)T.plots[k].m.visible=on;T.draw();x.drawImage(cv,0,0);return x.getImageData(0,0,c2.width,c2.height).data};
 const steps=n=>{for(let i=0;i<n;i++)T.step(1/60)},out=[];Object.assign(T.seat,{w:q*Math.PI/2,x:0,z:0,k:1,p:T.low.p});
 const check=L=>{const A=shot(true),B=shot(false);for(const i of L){const [cx,cz,sw,sd]=T.spot(i),ox=Math.abs(cx)>Math.abs(cz)?Math.sign(cx):0,oz=ox?0:Math.sign(cz);let n=0,hit=0;for(let a=.06;a<.97;a+=.06)for(let b=-.44;b<.45;b+=.05){const p=new V(cx+ox*sw/2*a+(ox?0:b*sw),.02,cz+oz*sd/2*a+(oz?0:b*sd)).project(T.cam),X=Math.round((p.x+1)/2*c2.width),Y=Math.round((1-p.y)/2*c2.height);if(X<0||Y<0||X>=c2.width||Y>=c2.height)continue;n++;const j=(Y*c2.width+X)*4;if(Math.abs(A[j]-B[j])+Math.abs(A[j+1]-B[j+1])+Math.abs(A[j+2]-B[j+2])>40)hit++}out.push([i,n,+(hit/Math.max(1,n)).toFixed(3)])}};
 if(mode==='all'){T.look(null);steps(300);check(LOTS)}else for(const i of LOTS){const p=S.players[0];p.pos=i;T.sync(S,true);T.follow(null);T.look(null);if(mode==='move')T.follow(p.id,5);else T.look(i);steps(260);check([i])}
 for(const k in T.plots)T.plots[k].m.visible=true;return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); ins='60,190,0,0' if h>w else '10,10,0,300'
    g.goto(f'http://localhost:8123/{PAGE}?s=late&in={ins}&p=4&at=0,10,20,30'); g.wait_for_function("document.title==='ok'",timeout=90000); g.evaluate("async()=>{const m=await 0;w.isLot=i=>w.plots[i].u&&S.lots&&!['Night Train','Duty Free','Red-eye','Last Ferry'].includes(w.names?w.names[i]:'')&&![5,15,25,35].includes(i)}"); g.evaluate(SETUP); g.wait_for_timeout(500)
    r=g.evaluate(STILL); ok(r[0]<1e-6 and r[1]==r[2]==1,f'turning, tilting, zooming, from above and back: no building changes its height {r}')
    for q in range(4):
        r=g.evaluate(READ,['all',q]); worst=sorted(r,key=lambda x:-x[2])[:3]; ok(worst[0][2]<=.02 and all(x[1]>200 for x in r),f'side {q} in front, skyscrapers on every lot: names and prices clear (most hidden: {worst})')
    for mode,what in (('move','your own move'),('look','a city you tapped')):
        r=[x for q in (0,2) for x in g.evaluate(READ,[mode,q])]; worst=sorted(r,key=lambda x:-x[2])[:3]; ok(worst[0][2]<=.04,f'{what}, close up, every square from two sides: clear as well (most hidden: {worst})')
    r=g.evaluate("""()=>{const T=w,out=[];for(const m of ['home','lobby','play','home','play']){T.mode(m);const a=T.info().tall;let most=0;for(let i=0;i<90;i++){T.step(1/60);most=Math.max(most,Math.abs(T.info().tall-a))}out.push([m,a,most])}return out}"""); ok(all(x[2]==0 for x in r) and len({x[1] for x in r if x[0]!='home'})==1,f'from the opening screen into a game and back, the city never grows or sinks while you look {r}')
    ok(not E,f'no errors {E[:2]}'); b.close()
print('all good' if not bad else f'{bad} BAD'); sys.exit(bad>0)
