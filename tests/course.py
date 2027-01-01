# the whole course against the real server code: linking, two devices, ticking the tree, going offline, all 32 lessons
import json,subprocess,sys,time,urllib.request
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.sync_api import sync_playwright
P=8142; U=f'http://127.0.0.1:{P}/'; mf=subprocess.Popen(['node','server.mjs',str(P)],cwd=__import__('os').path.dirname(__import__('os').path.abspath(__file__)),stdout=subprocess.PIPE); mf.stdout.readline(); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x); c or bad.append(n)
def post(p,d): return json.loads(urllib.request.urlopen(urllib.request.Request(U+p,data=json.dumps(d).encode(),method='POST')).read() or b'0')
sql=lambda db,q: post('_sql',{'db':db,'sql':q})
def tree(): return {int(s['u'].split('-')[-1]):s['st'] for s in json.loads(sql('tree',"SELECT data FROM docs WHERE path='projects/guitar'")[0]['data'])['b'][0]['s']}
A=r"""(good)=>{ // answer the question on screen from the page's own saved copy
 const q=JSON.parse(localStorage.getItem('gsp1-q')),x=q.list[q.i],c=s=>document.querySelector(s),ck=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 if(x.t=='mc')ck(c(`[data-do=opt][data-i="${good?x.a:(x.a+1)%x.o.length}"]`));
 else{ if(x.t=='tap'){const n=good?(x.any?[x.need[0]]:x.need):[[...document.querySelectorAll('.cell')].map(e=>e.dataset.c).find(k=>!x.need.includes(k))||x.need[0]];n.forEach(k=>ck(c(`.cell[data-c="${k}"]`)))}
  if(x.t=='pick'){const n=good?x.n:(x.ord?[...x.n].reverse():[...Array(12).keys()].filter(i=>!x.n.includes(i)).slice(0,x.n.length));n.forEach(i=>ck(c(`[data-do=note][data-i="${i}"]`)))}
  if(x.t=='order'){const n=good?x.a:[...x.a].reverse();n.forEach(v=>ck([...document.querySelectorAll('[data-do=tok]')].find(b=>b.textContent==v)))}
  if(x.t=='multi'){(good?x.a:x.items.slice(0,1)).forEach(v=>ck([...document.querySelectorAll('[data-do=tog]')].find(b=>b.textContent==v)))}
  ck(c('[data-do=chk]'))}
 return [x.t,x.q,c('.act strong')?.textContent]}"""
def dev(p,w=390,h=844,init=''):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':w,'height':h},is_mobile=w<700,has_touch=w<1000,device_scale_factor=1.3); c.route('https://www.youtube.com/**',lambda r:r.fulfill(body='video',content_type='text/html'))
    g=c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e))); g.add_init_script('window.GTEST=1;'+init); g.goto(U); g.wait_for_timeout(400); return b,g
def run(g,wrong=0):
    g.wait_for_selector('.quiz .qt b'); n=g.evaluate("()=>JSON.parse(localStorage.getItem('gsp1-q')).list.length"); pr=[]; ty={}
    for i in range(n):
        good=i>=wrong; t,q,r=g.evaluate(A,good); ty[t]=ty.get(t,0)+1
        if (r=='Right')!=good: pr.append((t,q,good,r))
        o=g.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
        if o>0: pr.append(('too wide',t,q,o))
        g.click('[data-do=next]')
    return n,ty,pr,g.inner_text('.big')
def at(g,h): g.evaluate(f"location.hash='{h}'"); g.wait_for_timeout(120)
try:
  with sync_playwright() as p:
    b1,a=dev(p); ok('starts unlinked','Link your Project tree' in a.inner_text('#link')); at(a,'lesson-1'); a.click('[data-do=check]'); r=run(a,3); ok('3 wrong fails',r[3]=='Not yet' and not r[2],r); at(a,'lesson-2'); ok('lesson 2 still locked',a.inner_text('.sheet h2 >> nth=0')=='Locked for now')
    at(a,'lesson-1'); a.click('[data-do=check]'); r=run(a,1); ok('lesson 1 passed offline of any account',r[3]=='Lesson 1 passed',r); ok('end page offers the tree','Link your Project tree' in a.inner_text('#tick'),a.inner_text('#tick')); ok('tree untouched',tree()[1]=='todo')
    at(a,'lessons'); a.fill('#pc','wrong one'); a.click('#link .go'); a.wait_for_timeout(500); ok('wrong passcode says so','passcode' in a.inner_text('#lerr'),a.inner_text('#lerr')); a.fill('#pc','letmein'); a.click('#link .go'); a.wait_for_timeout(1600)
    ok('linked',not a.query_selector('#link') and 'Linked to your Project tree' in a.inner_text('#sync'),a.inner_text('#sync')); ok('the earlier pass reached the tree',tree()[1]=='done'); ok('lesson 3 was already done there',tree()[3]=='done')
    at(a,'lesson-2'); a.click('[data-do=check]'); r=run(a); a.wait_for_timeout(1500); ok('lesson 2 ticks off',tree()[2]=='done'); ok('and the page says so','Ticked off in your Project tree' in a.inner_text('#tick'),a.inner_text('#tick')); ok('next fret lights up',a.evaluate("document.querySelector('.solo .now')?.dataset.n")=='3')
    b2,b=dev(p); b.fill('#pc','letmein'); b.click('#link .go'); b.wait_for_timeout(900); ok('second device sees both',b.evaluate('Object.keys(gt.S.pass).join()')=='1,2',b.inner_text('.hero .pg small'))
    at(b,'lesson-3'); b.fill('#note','B and C <have> no sharp & between'); b.wait_for_timeout(1700); at(a,'lesson-3'); a.evaluate("window.dispatchEvent(new Event('online'))"); a.wait_for_timeout(700); ok('notes cross over',a.input_value('#note')=='B and C <have> no sharp & between',a.input_value('#note'))
    a.click('[data-do=check]'); a.wait_for_selector('.quiz'); q=a.inner_text('.qb h1'); b.fill('#note','changed'); b.wait_for_timeout(1500); a.evaluate("window.dispatchEvent(new Event('online'))"); a.wait_for_timeout(600); ok('a checkpoint is left alone by syncing',q==a.inner_text('.qb h1')); run(a); a.wait_for_timeout(1300)
    s0=sql('guitar','SELECT seq FROM course')[0]['seq']; a.evaluate("window.dispatchEvent(new Event('online'))"); b.evaluate("window.dispatchEvent(new Event('online'))"); a.wait_for_timeout(1500); s1=sql('guitar','SELECT seq FROM course')[0]['seq']; a.evaluate("window.dispatchEvent(new Event('online'))"); b.evaluate("window.dispatchEvent(new Event('online'))"); a.wait_for_timeout(1500); ok('no endless saving',sql('guitar','SELECT seq FROM course')[0]['seq']==s1,(s0,s1))
    post('_down',{'v':1}); at(a,'lesson-4'); a.click('[data-do=check]'); run(a); a.wait_for_timeout(1200); ok('server away: pass kept here',a.evaluate('!!gt.S.pass[4]') and 'back online' in a.inner_text('#tick'),a.inner_text('#tick')); post('_down',{'v':0}); a.evaluate("window.dispatchEvent(new Event('online'))"); a.wait_for_timeout(1500); ok('and it catches up',tree()[4]=='done')
    pr=[]
    for n in range(5,33):
        at(a,f'lesson-{n}')
        if not a.query_selector('[data-do=check]'): pr.append(f'lesson {n} did not open'); break
        a.click('[data-do=check]'); r=run(a,2 if n<32 else 4); pr+=r[2]
        if n in(9,24,32): print('    ',n,r[0],r[1],r[3])
    a.wait_for_timeout(1600); ok('all 32 lessons pass, nothing odd on the way',not pr,pr[:6]); ok('tree: all 32 done',set(tree().values())=={'done'} and len(tree())==32); at(a,'lessons'); ok('home says so','All 32 passed' in a.inner_text('.hero .pg'),a.inner_text('.hero .pg small')); ok('other steps left alone',json.loads(sql('tree',"SELECT data FROM docs WHERE path='projects/guitar'")[0]['data'])['b'][1]['s'][0]['st']=='todo')
    a.click('[data-do=mix]'); r=run(a); ok('mixed review',r[3]=='10 of 10' and not r[2],r)
    at(a,'lessons'); a.click('[data-do=reset]'); a.click('[data-do=reset]'); a.wait_for_timeout(1500); t=tree(); ok('reset takes its own ticks back',t[1]=='todo' and t[3]=='done' and t[6]=='doing',(t[1],t[3],t[6])); b.evaluate("window.dispatchEvent(new Event('online'))"); b.wait_for_timeout(900); ok('reset reaches the other device, notes stay',b.evaluate('Object.keys(gt.S.pass).length+gt.S.note[3].t')=='0changed',b.evaluate('Object.keys(gt.S.pass).length+gt.S.note[3].t'))
    a.click('[data-do=out]'); a.wait_for_timeout(500); ok('unlink',a.query_selector('#link')is not None or 'Not linked' in a.inner_text('#sync'),a.inner_text('#sync')); print('errors',a.errs,b.errs); b1.close(); b2.close()
    # test into lesson 5 from nothing: fail, pass, resume after a reload; cards; back button
    b3,c=dev(p); at(c,'lesson-5'); c.click('[data-do=in]'); r=run(c,4); ok('test-in fails with 4 wrong',r[3]=='Not yet',r[0]); c.click('[data-do=in]'); c.wait_for_selector('.quiz .qt b'); [(c.evaluate(A,True),c.click('[data-do=next]')) for _ in range(3)]; c.reload(); c.wait_for_timeout(300); at(c,'lesson-5'); ok('resumes at question 4','question 4' in c.inner_text('[data-do=in]'),c.inner_text('[data-do=in]'))
    c.click('[data-do=in]'); c.wait_for_selector('.quiz .qt b')
    while c.query_selector('.quiz .qt b'): c.evaluate(A,True); c.click('[data-do=next]')
    ok('test-in passes','lesson 5' in c.inner_text('.big'),c.inner_text('.big')); c.click('[data-do=open]'); c.wait_for_timeout(150); k=0
    while c.query_selector('#fc [data-do=fc-flip]') or c.query_selector('#fc [data-do=fc-yes]'):
        if not c.query_selector('#fc .card.b'): c.click('#fc .card')
        c.click('[data-do=fc-yes]'); k+=1
    ok('cards done',c.evaluate('!!gt.S.cards[5]') and 'y'==c.get_attribute('[data-id=s-cards]','class'),k); ok('back button steps out',c.evaluate('gpBack()')is True and c.evaluate('new Promise(r=>setTimeout(()=>r(gt.V),150))')=='lessons' and c.evaluate('gpBack()')is False); print('errors',c.errs); b3.close()
finally: mf.terminate()
print('FAILED:',bad)
