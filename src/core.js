const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},wr=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const N=LES.length,LIST='PLJwa8GA7pXCWAnIeTQyw_mvy1L7ryxxPH',yt=n=>`https://www.youtube.com/watch?v=${LES[n-1].id}&list=${LIST}&index=${n}`,mins=m=>m>=60?`${Math.floor(m/60)} h ${m%60?m%60+' min':''}`.trim():m+' min';
const TREE='https://project-tree.shoulder-check.workers.dev/',CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- progress: kept on the device, and on the server once the tree's passcode is in ---------- */
const norm=s=>{s=s&&typeof s=='object'?s:{};const o={v:1,reset:+s.reset||0};for(const k of['pass','best','seen','cards','note','pos','weak'])o[k]=s[k]&&typeof s[k]=='object'?{...s[k]}:{};o.seq=s.seq&&Array.isArray(s.seq.l)?{at:+s.seq.at||0,l:s.seq.l.filter(x=>x&&typeof x.nm=='string'&&/^[A-G][♯♭𝄪𝄫]*$/u.test(x.nm)&&CH[x.q])}:{at:0,l:[]};return o};
function merge(a,b){const o=norm({}),r=o.reset=Math.max(a.reset,b.reset);
  for(const s of[a,b]){for(const k of['pass','best','seen','cards','note','pos'])for(const n in s[k]){const v=s[k][n],c=o[k][n];if(!v||typeof v!='object'||(k!='note'&&k!='pos'&&(+v.at||0)<r))continue;if(!c||(k=='pass'?(v.s||0)>(c.s||0)||(v.s||0)==(c.s||0)&&v.at<c.at:v.at>c.at))o[k][n]=v}
    for(const n in s.weak)o.weak[n]=Math.max(o.weak[n]||0,+s.weak[n]||0);if(s.seq.at>=o.seq.at)o.seq=s.seq}
  return o}
const flat=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
const API=location.protocol=='https:'||!!window.GTEST;
let S=norm(rd('gsp1')),IN=API&&!!rd('gsp1-in'),BASE=0,SRV=null,busy=0,again=0,tmr,SYNC=IN?'wait':'local',TICK=null;
const passed=n=>!!S.pass[n],open_=n=>n==1||passed(n-1)||passed(n),cur=()=>{for(let n=1;n<=N;n++)if(!passed(n))return n;return N},count=()=>LES.filter((l,i)=>passed(i+1)).length;
const save=()=>{wr('gsp1',S);clearTimeout(tmr);tmr=setTimeout(push,700)};
const sync=s=>{SYNC=s;const e=$('#sync'),k=$('#tick');if(e)e.textContent=syncTx();if(k)k.innerHTML=tickTx()};
const syncTx=()=>!API?'Progress is saved on this device only.':SYNC=='wait'?'Loading your saved progress…':SYNC=='late'?'Can’t reach your saved progress right now. Working from this device.':SYNC=='local'?'Not linked to your Project tree. Progress stays on this device.':'Linked to your Project tree. Progress follows you between devices.';
async function api(m,p,b,k){const r=await fetch('/api/'+p,{method:m,credentials:'same-origin',cache:'no-store',keepalive:!!k,headers:{'x-g':'1',...(b?{'content-type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});let d={};try{d=await r.json()}catch{}return{...d,s:r.status}}
const today=(t=Date.now())=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const typing=()=>/^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement?.tagName||'');
function out(){IN=false;wr('gsp1-in',null);SRV=null;sync('local');if(!Q)draw(1)}
function take(r){BASE=+r.seq||0;const d=norm(r.data),m=merge(S,d),ch=flat(m)!=flat(S);S=m;SRV=flat(d);sync('');if(ch){wr('gsp1',S);if(!Q&&!typing())draw(1)}if(r.tree)ticked(r.tree)}
async function pull(){if(!IN||busy)return;busy=1;try{const r=await api('GET','course');if(r.s==200)take(r);else if(r.s==401)out();else sync('late')}catch{sync('late')}busy=0;if(IN&&SYNC==''&&flat(S)!=SRV)push()}
async function push(k){if(!IN)return;if(SRV==null)return pull();if(busy){again=1;return}const sent=flat(S);if(sent==SRV)return;busy=1;let more=0;
  try{const body={data:S,base:BASE,tz:Intl.DateTimeFormat().resolvedOptions().timeZone},r=await api('PUT','course',body,k===1&&sent.length<5e4);
    if(r.s==200){BASE=r.seq;SRV=sent;sync('');ticked(r.tree)}else if(r.s==409){take(r);more=1}else if(r.s==401)out();else sync('late')}catch{sync('late')}
  busy=0;if((again||more)&&IN){again=0;if(flat(S)!=SRV)push()}}
function ticked(t){if(!t)return;TICK=t;const e=$('#tick');if(e)e.innerHTML=tickTx()}
const tickTx=()=>!API?'':!IN?'<a href="#lessons">Link your Project tree</a> and passes tick off there too.':SYNC=='late'?'It ticks off in your tree as soon as you’re back online.':TICK&&TICK.ok?`Ticked off in your <a href="${TREE}" target="_blank" rel="noopener">Project tree</a>.`:TICK?'Your tree didn’t answer. It’ll tick off next time.':'';
async function login(pass){const r=await api('POST','login',{pass});if(r.s==200){IN=true;wr('gsp1-in',1);SRV=null;sync('wait');await pull();return''}return r.error||'Something went wrong. Try again.'}
