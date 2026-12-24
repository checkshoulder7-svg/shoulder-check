from h import *; from play import *; from sheet import sheet
AUD="""()=>{const o=[],W=innerWidth,H=innerHeight;if(document.documentElement.scrollWidth>W+1)o.push('PAGE OVERFLOW '+document.documentElement.scrollWidth);
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.opacity!=='0'&&!e.closest('[hidden]')&&!e.closest('.vh')};
document.querySelectorAll('button,[role=button],a').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if((r.width<43.5||r.height<43.5)&&!e.closest('svg')&&!e.matches('.lnk,.link'))o.push('small target '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30));if(r.left<-1||r.right>W+1)o.push('off-screen '+(e.textContent||'').trim().slice(0,30)+' '+Math.round(r.left)+'-'+Math.round(r.right));if(e.scrollWidth>e.clientWidth+2&&e.clientWidth)o.push('text wider than button: '+(e.textContent||'').trim().slice(0,40)+' '+e.scrollWidth+'>'+e.clientWidth)});
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const seen=new Set();while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(!e||e.closest('svg,script,style,noscript,.vh')||!vis(e))continue;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<13)o.push('tiny text '+fs+' '+n.textContent.trim().slice(0,30));const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects()){if((r.right>W+1||r.left<-1)&&r.width){o.push('text off-screen '+n.textContent.trim().slice(0,40));break}}
const b=e.closest('button,.sgnp,.chip,.plate b,.tally div,.meter,.got,.dlg');if(b){const br=b.getBoundingClientRect();rg.selectNodeContents(n);const tr=rg.getBoundingClientRect();if(tr.right>br.right-2||tr.left<br.left+1||tr.bottom>br.bottom+1&&!b.matches('.dlg')){const k='text spills out of box: '+n.textContent.trim().slice(0,40);if(!seen.has(k)){seen.add(k);o.push(k)}}}}
const h=document.querySelector('.dr,.mk');if(h){const r=h.getBoundingClientRect();if(r.bottom>H+1)o.push('screen taller than window '+Math.round(r.bottom)+'>'+H)}
return [...new Set(o)]}"""
SCR=[('home',"__t.go('home')"),('track c5',"__t.go('track','c5')"),('track road',"__t.go('track','road')"),('track c4',"__t.go('track','c4')"),('track air',"__t.go('track','air')"),('garage',"__t.go('garage')"),('trip',"__t.go('trip')"),('play',"__t.go('play',{k:'c5',mode:'drive'})"),('play sign',"__t.go('play',{k:'sign',mode:'drive'})"),('shoulder',"__t.go('drill',{id:'shoulder',k:'road'})"),('first',"__t.go('drill',{id:'first',k:'road'})"),('walk',"__t.go('drill',{id:'walk',k:'road'})"),('order',"__t.go('drill',{id:'order',k:'road'})"),('couple',"__t.go('drill',{id:'couple',k:'c1'})"),('park',"__t.go('drill',{id:'park',k:'road'})"),('angle',"__t.go('drill',{id:'angle',k:'road'})"),('mock',"__t.go('mock','c1')"),('result',"__t.go('result',{o:{mode:'drive',k:'c5'},of:10,R:{ok:10,km:188,best:10,miss:[]}})")]
async def m():
    import sys
    sizes=eval(sys.argv[1]) if len(sys.argv)>1 else [(360,640),(320,568),(412,915),(844,390),(820,1180),(1366,768)]
    for w,h in sizes:
        async with T(w,h,1) as t:
            await t.open({'v':1,'nuts':12840,'km':2500,'streak':128,'last':20809,'own':{'rust':1,'semi':1,'ufo':1},'stop':6,'box':{'tin':12,'chrome':1,'gold':3},'stars':3,'mocks':{'c5':[{'s':27,'p':1,'d':20800}]}}); g=t.g
            for n,js in SCR:
                await g.evaluate(js); await g.wait_for_timeout(1500 if n in('play','play sign','first') else 800)
                if n in('park','angle'):
                    r=await g.evaluate(AUD); [print(w,h,n+' dialog:',x) for x in r]; await g.click('#pa'); await g.wait_for_timeout(500)
                if n=='mock':
                    r=await g.evaluate(AUD); [print(w,h,n+' dialog:',x) for x in r]; await g.click('#go1'); await g.wait_for_timeout(400)
                r=await g.evaluate(AUD); [print(w,h,n+':',x) for x in r]; await t.shot(f'a_{w}_{n.replace(" ","_")}')
go(m)
