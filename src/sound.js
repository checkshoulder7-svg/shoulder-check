/* ---------- sound: plucked strings worked out on the spot, nothing is recorded ---------- */
let ac,bus,SND=rd('gsp1-snd')!==0,VB=null;const vo=[],bufs=new Map,OPN=[40,45,50,55,59,64],hz=m=>440*2**((m-69)/12);
function aud(ask){if(!SND&&!ask)return 0;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});wire()}
  if(ask&&navigator.audioSession)navigator.audioSession.type='playback';if(ac.state!='running')ac.resume();return 1}catch{return 0}}
/* the guitar's body: a few wood and air resonances, then a small room */
function wire(c=ac){const eq=(t,f,q,g)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b};
  let x=bus=c.createGain();bus.gain.value=.85;for(const a of[['highpass',72,.7,0],['peaking',108,2.4,5],['peaking',214,2.8,5],['peaking',430,1.8,2.5],['peaking',1500,.9,-3.5],['peaking',3000,1,2.5],['highshelf',6500,.7,-7]])x=x.connect(eq(...a));
  const l=c.createDynamicsCompressor();l.threshold.value=-9;l.knee.value=8;l.ratio.value=8;l.attack.value=.002;l.release.value=.16;
  const n=c.sampleRate*.8|0,ir=c.createBuffer(2,n,c.sampleRate),cv=c.createConvolver(),w=c.createGain();for(let h=0;h<2;h++){const d=ir.getChannelData(h);let y=0;for(let i=c.sampleRate*.007|0;i<n;i++){y+=.3*(Math.random()*2-1-y);d[i]=y*Math.exp(-i/(c.sampleRate*.14))}}
  cv.buffer=ir;w.gain.value=.15;x.connect(cv).connect(w).connect(l);x.connect(l);l.connect(c.destination)}
/* one note of one string. Each trip along the string takes off a little, more from the high end, like a real one */
function strBuf(m,thin,c=ac){const k=m+(thin?'t':'w');let b=bufs.get(k);if(b){bufs.delete(k);bufs.set(k,b);return b}
  const sr=c.sampleRate,f=hz(m),p=Math.round(sr/f),T=6.5*(82.4/f)**.55,n=sr*Math.min(3.6,T*.75+.3)|0,ro=Math.exp(-6.9078/(f*T)),a=Math.min(.25,Math.max(.012,6.9078/(f*(thin?.85:.75))/(2*(1-Math.cos(8000*Math.PI/sr))))),h=1-2*a;
  b=c.createBuffer(1,n,sr);b.p=p;const x=b.getChannelData(0),be=.13;let sd=m*7919+1,y=0,av=0;const rn=()=>(sd=sd*16807%2147483647)/1073741823.5-1;
  for(let i=0;i<p;i++){y+=(thin?.5:.42)*((i<be*p?1-be:-be)*1.5+rn()*.34-y);x[i]=y}for(let i=0;i<p;i++)av+=x[i]/p;for(let i=0;i<p;i++)x[i]-=av;
  for(let i=p;i<n;i++)x[i]=ro*(a*x[i-p+1]+h*x[i-p]+a*(x[i-p-1]||0));
  let e=0;const q=sr*.35|0;for(let i=0;i<q;i++)e+=x[i]*x[i];e=.13/Math.sqrt(e/q);const z=sr*.12|0;for(let i=0;i<n;i++)x[i]*=e*(i>n-z?(n-i)/z:1);
  bufs.set(k,b);if(bufs.size>56)bufs.delete(bufs.keys().next().value);return b}
const now=()=>ac.currentTime+.015,strOf=m=>{for(let s=5;s>0;s--)if(m>=OPN[s])return s;return 0};
function pl(m,s,t,v=.8){const o=vo[s];if(o)try{o.g.gain.setTargetAtTime(0,t,.007);o.b.stop(t+.07)}catch{}
  const b=ac.createBufferSource(),g=ac.createGain(),l=ac.createBiquadFilter(),u=strBuf(m,s>3);b.buffer=u;b.playbackRate.value=hz(m)*u.p/ac.sampleRate;l.type='lowpass';l.frequency.value=1400+v*v*9000;l.Q.value=.4;g.gain.value=v;b.connect(l).connect(g).connect(bus);b.start(t);vo[s]={g,b};shake(s,t,v)}
const hush=(t=ac.currentTime)=>vo.forEach((o,i)=>{if(o)try{o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,.03);o.b.stop(t+.25)}catch{}vo[i]=null});
function noise(t,d,f,q,v){const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(bus);s.start(t)}
function tone(t,f,d,v,to){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.0015);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)}
/* fingers on the wood */
function knock(k=0,t,v=1){if(!aud())return;t=t||now();const f=[176,238,132][k];tone(t,f,.11,.3*v,f*.84);tone(t,f*2.37,.05,.13*v);noise(t,.016,1500+k*500,.8,.3*v)}
function tick(){if(!aud())return;const t=now();tone(t,1150,.022,.1);noise(t,.008,3800,1.2,.28)}
const hit=(s,f,v=.8,t,ask)=>{if(aud(ask))pl(OPN[s]+f,s,t||now(),v)},note=(m,v=.8,t,ask)=>{if(aud(ask))pl(m,strOf(m),t||now(),v)};
/* a chord, string by string. A null is a string that stays quiet */
function strum(fr,{up=0,v=.62,t,gap=.024,ask}={}){if(!aud(ask))return;fr.forEach((f,s)=>f!=null&&strBuf(OPN[s]+f,s>3));t=Math.max(t||0,now());let i=0;for(const s of up?[5,4,3,2,1,0]:[0,1,2,3,4,5]){if(fr[s]==null){const o=vo[s];if(o)try{o.g.gain.setTargetAtTime(0,t,.01);o.b.stop(t+.1)}catch{}vo[s]=null;continue}pl(OPN[s]+fr[s],s,t+i*gap+Math.random()*.003,v*(up?.72+.05*i:1-.035*i));i++}}
function chunk(t,v=1,up){t=t||now();hush(t);for(let i=0;i<4;i++)noise(t+i*.011,.05,(up?1500:900)+i*260,1,.95*v);tone(t,150,.07,.28*v,110)}
function line(ms,{gap=.3,v=.75,t,ask=1}={}){if(!aud(ask))return 0;t=t||now();ms.forEach((m,i)=>m!=null&&pl(m,strOf(m),t+i*gap,v));return ms.length*gap}
function chime(m,t,v=.5){for(const[k,a,d]of[[1,1,1.9],[2,.3,1.1],[3,.1,.6]])tone(t,hz(m)*k,d,v*a*.5);noise(t,.01,3000,1,.12*v)}
/* right answers climb a G major scale: the 8th one lands on the octave */
const SCL=[0,2,4,5,7,9,11,12];
function good(k){if(!aud())return;const t=now(),m=67+SCL[(k-1)%8]+12*(k>8?1:0);chime(m,t,.5);if(k%8==0){chime(71,t+.1,.3);chime(74,t+.2,.3)}}
const bad=()=>{if(aud())chunk(0,.8)};
function play({n,m}){if(!aud(1))return;const t=now()+.05;hush(t-.04);const S6=n.map((x,i)=>i%6);if(m=='line')n.forEach((x,i)=>pl(x,S6[i],t+i*.42,.8));else if(m=='strum')n.forEach((x,i)=>pl(x,S6[i],t+i*.03,.6));else{n.forEach((x,i)=>pl(x,S6[i],t+i*.55,.8));n.forEach((x,i)=>pl(x,S6[i],t+n.length*.55+.3+i*.02,.58))}}
/* make the string that was plucked shake, in the picture it was plucked on */
function shake(s,t,v){const r=VB&&VB.isConnected?VB:null;if(!r||CALM)return;const e=r.querySelectorAll?.(`.str[data-s="${s}"]`),d=Math.max(0,(t-ac.currentTime)*1e3);if(!e.length)return;
  const K=[];for(let i=0;i<=26;i++)K.push({transform:`translateX(${((i%2?1:-1)*2.1*v*Math.exp(-i/9)).toFixed(2)}px)`});K.push({transform:'none'});e.forEach(x=>x.animate?.(K,{duration:900,delay:d,easing:'linear'}))}
/* little scores written in the page: kind:data */
let STOP=null;
function score(z,ask=1){const[k,d]=[z.slice(0,1),z.slice(2)];if(STOP){clearTimeout(STOP.t);STOP.off?.();STOP=null}if(!aud(ask))return 0;const t=now()+.02,L=d?d.split(','):[];
  if(k=='n')return note(+d,.8,t,ask),1;
  if(k=='l')return hush(t-.01),line(L.map(Number),{t,ask});
  if(k=='p'){hush(t-.01);L.forEach((c,i)=>{const[s,f]=c.split('-').map(Number);pl(OPN[s]+f,s,t+i*.27,.75)});return L.length*.27}
  if(k=='s')return strum(L.map(x=>x=='x'?null:+x),{t,ask}),1.5;
  if(k=='c'){const[r,q]=d.split(':');return strum(shapeOf(r,q).f,{t,ask}),1.5}
  if(k=='h'){L.forEach((x,i)=>{const[m,a]=x.split('/').map(Number);chime(m,t+i*.9,.8)});return L.length*.9}
  if(k=='r'){const D={w:4,h:2,q:1,e:.5,s:.25},B=.56;let b=0;hush(t);L.forEach(x=>{const r=x[0]=='r',u=D[x[r?1:0]];if(!r)strum([null,null,0,0,0,null],{t:t+b*B,v:.62,gap:.01,ask});else hush(t+b*B);b+=u});for(let i=0;i<Math.max(4,b);i++)knock(i?0:1,t+i*B,i?.5:.85);hush(t+b*B);return b*B}
  if(k=='d'){const f=shapeOf('G','').f;L.forEach((x,i)=>{if(x=='D'||x=='U')strum(f,{up:x=='U',t:t+i*.3,v:x=='U'?.44:.6,gap:.013,ask})});return L.length*.3}
  return 0}
