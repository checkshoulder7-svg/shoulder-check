RIGHT="""(ok)=>{const t=window.__t,h=document.querySelector('.qt');if(!h)return null;const tx=h.textContent;const bs=[...document.querySelectorAll('.opt')];let want=null;
const sg=document.querySelector('.rs:not(.out) .sgn svg.sign, .msign svg.sign');
for(const q of Object.values(t.Q)){if(!q.sg&&q.q===tx){want=q.a[0];const i=bs.findIndex(b=>b.querySelector('span:last-child').textContent===want);if(i>=0)return ok?i:(i+1)%bs.length}}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const m=tx.match(/^Which sign means "(.*)"\\?$/);if(m){const id=Object.keys(t.SIGNS).find(k=>cap(t.SIGNS[k].n)===m[1]);const strip=e=>e.replace(/hz\\d+/g,'hz');const tmp=document.createElement('div');tmp.innerHTML='<svg>'+t.SIGNS[id].s+'</svg>';const want2=strip(tmp.firstChild.innerHTML);const i=bs.findIndex(b=>strip(b.querySelector('svg.sign').innerHTML)===want2);return ok?i:(i+1)%bs.length}
for(const id in t.SIGNS){const g=t.SIGNS[id];const names=g.q?[g.a]:[cap(g.n)];for(const n of names){const i=bs.findIndex(b=>b.querySelector('span:last-child').textContent===n);if(i<0)continue;const strip=e=>e.replace(/hz\\d+/g,'hz');const tmp=document.createElement('div');tmp.innerHTML='<svg>'+g.s+'</svg>';if(sg&&strip(sg.innerHTML)===strip(tmp.firstChild.innerHTML))return ok?i:(i+1)%bs.length}}return -9}"""
async def answer(g,ok=True):
    await g.wait_for_selector('.opt:not([disabled])',timeout=8000)
    i=await g.evaluate(RIGHT,ok)
    assert i is not None and i>=0, ('no answer found',i,await g.inner_text('.qt'))
    await g.evaluate(f"document.querySelectorAll('.opt')[{i}].click()"); return i
async def playthrough(g,wrong=(),mx=60,hook=None,wait=330):
    n=0
    while n<mx:
        if await g.query_selector('.res'): return n
        if await g.query_selector('.opt:not([disabled])'):
            await answer(g,n not in wrong); n+=1
            if hook: await hook(n)
            await g.wait_for_timeout(wait)
        b=await g.query_selector('.pfoot .btn:not([disabled])')
        if b:
            await b.evaluate('b=>b.click()'); await g.wait_for_timeout(430)
        else: await g.wait_for_timeout(120)
    return n
