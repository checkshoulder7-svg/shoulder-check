# every piece stays on its own square from every seat: fit.py WxH   (first `node tests/pages.mjs world`). Prints space:size/how far over the edge/how much of it
import sys,json; from playwright.sync_api import sync_playwright
W=sys.argv[1] if len(sys.argv)>1 else '390x844'; w,h=map(int,W.split('x')); shot=''; bad=0
JS="""([w_,p,k,x,z,foc])=>{const T=w; if(foc!=null)T.look(foc,5);else{T.look(null);Object.assign(T.seat,{w:w_,p:p||T.low.p,k,x,z})} for(let i=0;i<170;i++)T.step(1/30); T.draw();
 const cam=T.cam,V=cam.position.constructor,v=new V(),C=cam.position,out=[]; for(const id in T.pieces){const o=T.pieces[id]; const pos=o.m.geometry.attributes.position; o.m.updateWorldMatrix(true,false); const [sx,sz,sw,sd]=T.spot(o.at); const corner=sw===sd; const f=v.set(sx,0,sz).project(cam); if(Math.abs(f.x)>1||Math.abs(f.y)>1)continue; const alongX=Math.abs(sz)>Math.abs(sx); let over=0,name=0,cnt=0,tot=0;
  for(let i=0;i<pos.count;i+=3){v.fromBufferAttribute(pos,i).applyMatrix4(o.m.matrixWorld);const t=(C.y-.1)/(C.y-v.y),X=C.x+(v.x-C.x)*t,Z=C.z+(v.z-C.z)*t;tot++; const e=corner?Math.max(Math.abs(X-sx),Math.abs(Z-sz))-.75:Math.abs(alongX?X-sx:Z-sz)-.5; if(e>over)over=e; if(e>.03)cnt++}
  out.push([o.tk,o.at,+o.sc.toFixed(2),+over.toFixed(2),Math.round(cnt/tot*100)])} return out}"""
P=3.14159/180
SEATS=[('start',[0,0,1,0,0,None]),('turned 45',[45*P,0,1,0,0,None]),('low 50',[0,50*P,1,0,0,None]),('low 50 45',[45*P,50*P,1,0,0,None]),('low 35',[20*P,35*P,1,0,0,None]),('near',[0,0,.45,-3,0,None]),('near 50 30',[30*P,50*P,.45,3,0,None]),('card',[0,0,1,0,0,33]),('top',[0,1.57,1,0,0,None])]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist'])
    for at,tk in (('4,24,33,21,29,12','8,9,5,3,1,12'),('6,23,34,16,30,20','0,2,14,6,7,10'),('14,14,14,5,5,32','11,13,3,5,9,2')):
        g=b.new_page(viewport={'width':w,'height':h}); ins='60,190,0,0' if h>w else '10,10,0,300'; g.goto(f'http://localhost:8123/world.html?s=late&in={ins}&p=6&at={at}&tk={tk}'); g.wait_for_function("document.title==='ok'",timeout=90000); print('--',at,tk)
        for nm,a in SEATS: r=g.evaluate(JS,a); wrong=[x for x in r if x[4]>9]; bad+=len(wrong); print('BAD ' if wrong else 'ok  ',f'{nm:11}',' '.join(f'{x[1]}:{x[2]}/{x[3]}/{x[4]}%' for x in r))
        g.close()
    b.close()
print('all good' if not bad else f'{bad} BAD')
