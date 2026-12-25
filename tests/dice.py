# does the number on top always match the roll, on the board and on the stand-in roundabout?   (node tests/pages.mjs world first)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':390,'height':700}); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:8123/world.html?s=late&in=60,200,0,0&t=1'); g.wait_for_function("document.title==='ok'",timeout=90000)
    print(g.evaluate("""()=>{const F={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]},out={rolls:0,wrong:0,far:0,tilt:0,over:0,sunk:0,tray:0,long:0,apart:9};
      for(const place of [0,1,2]) { if(place===1) Object.assign(w.seat,{k:.42,x:3,z:3}); if(place===2) Object.assign(w.seat,{k:1,x:0,z:0,p:.9,w:2.1}); for(let i=0;i<90;i++) w.step(1/30);
       for(let a=1;a<7;a++) for(let c=1;c<7;c++) { const h=w.roll([a,c],true); out.long=Math.max(out.long,Math.max(...h.map(x=>x[0]))); out.tray+=w.onTray()?1:0; const D=[]; for(let i=0;i<45;i++){ w.step(1/30) }
        const L=w.onTray()?w.shown:w.dice; L.forEach((o,i)=>{ const V=o.m.position.constructor, n=[a,c][i]; let best=0,y=-2; for(const k in F){ const v=new V(...F[k]).applyQuaternion(o.m.quaternion); if(v.y>y){y=v.y;best=+k} } out.rolls++; if(best!==n) out.wrong++; out.tilt=Math.max(out.tilt,1-y); const r=Math.hypot(o.m.position.x,o.m.position.z)+o.m.scale.x*.5; out.far=Math.max(out.far,r); D.push(o.m.position.clone()) }); out.apart=Math.min(out.apart,D[0].distanceTo(D[1])/L[0].m.scale.x); w.clearDice(); for(let i=0;i<12;i++) w.step(1/30) } }
      return out}""")); b.close()
