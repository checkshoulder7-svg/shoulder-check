# every page at every size under the real security rules: nothing sticks out, nothing is blocked, and it opens without the internet
import subprocess,sys
from playwright.sync_api import sync_playwright
P=8150; U=f'http://127.0.0.1:{P}/'; mf=subprocess.Popen(['node','server.mjs',str(P)],cwd=__import__('os').path.dirname(__import__('os').path.abspath(__file__)),stdout=subprocess.PIPE); mf.stdout.readline(); bad=[]
CHK='''()=>{const W=document.documentElement.clientWidth,o=[];if(document.documentElement.scrollWidth>W)o.push('page '+document.documentElement.scrollWidth);
for(const e of document.querySelectorAll('button,.btn,a,h1,h2,h3,p,strong,label,select,td,.pg,.lbl,.card,.steps,.rl')){const r=e.getBoundingClientRect();if(!r.width||e.closest('.scroll,.pk2,.end,.vh,.rl-w'))continue;if(r.right>W+1||r.left<-1)o.push(e.tagName+' '+(e.textContent||'').slice(0,24)+' '+Math.round(r.left)+'..'+Math.round(r.right));
 if(e.matches('button,.btn')&&e.scrollWidth>e.clientWidth+2)o.push('cut '+(e.textContent||'').slice(0,24));if(e.matches('button:not(.txt,.cl),.btn')&&r.height<39&&!e.closest('.ints'))o.push('small '+(e.textContent||'').slice(0,20)+' '+Math.round(r.height))}return[...new Set(o)].slice(0,4)}'''
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in[(320,640),(360,740),(412,915),(600,960),(768,1024),(1024,768),(1366,900)]:
        c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1024,is_mobile=w<1000); c.route('https://www.youtube.com/**',lambda r:r.fulfill(body='video',content_type='text/html')); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:m.type in('error','warning') and er.append(m.text[:160]))
        g.add_init_script("window.GTEST=1;if(!localStorage.gsp1)localStorage.setItem('gsp1',JSON.stringify({v:1,pass:Object.fromEntries([...Array(31)].map((x,i)=>[i+1,{s:9,o:10,at:1}])),seq:{at:1,l:[{nm:'B♭',q:'maj7'},{nm:'F♯',q:'m7♭5'},{nm:'G',q:''}]}}))"); g.goto(U); g.wait_for_timeout(500); n=0
        for v in['lessons','slide-rule','chords','fretboard','sequence']+[f'lesson-{i}' for i in range(1,33)]:
            g.evaluate(f"location.hash='{v}'"); g.wait_for_timeout(60); r=g.evaluate(CHK); n+=1
            if r: bad.append((w,v,r))
        g.evaluate("location.hash='slide-rule'"); g.wait_for_timeout(60)
        for k in range(12):
            g.evaluate("document.querySelector('[data-do=upk]').click()"); r=g.evaluate(CHK)
            if r: bad.append((w,'rule',k,r))
        print(w,n,'pages',er[:3]); c.close()
    c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.add_init_script('window.GTEST=1'); g.goto(U); g.evaluate("navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>new Promise(r=>setTimeout(r,1500)))"); print('stored',g.evaluate("caches.keys().then(async k=>[k,(await(await caches.open(k[0])).keys()).length])")); g.reload(); g.wait_for_timeout(500); mf.terminate(); mf.wait(); g.goto('about:blank'); g.goto(U+'#chords'); g.wait_for_timeout(900); print('opens with the server gone:',g.inner_text('#where'),'| title',g.title(),'| wood loaded',g.evaluate("(async()=>{const i=new Image;i.src=getComputedStyle(document.documentElement).getPropertyValue('--tor').match(/url\\(\"?(.*?)\"?\\)/)[1];await i.decode();return i.width})()"),er); g.screenshot(path='/tmp/off.png'); b.close()
finally: mf.terminate()
print('PROBLEMS',len(bad)); [print(x) for x in bad[:20]]
