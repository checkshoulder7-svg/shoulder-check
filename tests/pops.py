# does anything pop while driving? For every step of road where the picture changes, halve the step again and again.
# Ordinary motion shrinks to nothing; a pop stays. Prints how many real pops there are per landscape and the worst (0-255, over a 10 px block).
# pops.py [landscapes] [first metre] [metres]
import sys
from h import *; from play import *
TH=(sys.argv[1] if len(sys.argv)>1 else 'canola,wheat,lake,park,dusk,winter,north').split(','); X0=float(sys.argv[2]) if len(sys.argv)>2 else 900; N=int(sys.argv[3]) if len(sys.argv)>3 else 700
JS=r"""([th,n,x0,o])=>{const LIM=7;/* thin wires step by up to 6 as the screen rounds them */const {Scene,THEMES}=__t;document.querySelector('#pp')?.remove();Scene.all.clear();const h=document.createElement('div');h.id='pp';h.style.cssText=`position:fixed;left:0;top:0;width:${o.w||390}px;height:340px;z-index:99999;background:#141a30`;document.body.append(h);
THEMES._p={...THEMES[th],geese:0,snow:0,aurora:0,tones:null,...(o.np?{poles:0}:{})};const s=new Scene(h,{theme:'_p',calm:1,...o});Scene.all.delete(s);const W=39,H=34,sm=document.createElement('canvas');sm.width=W;sm.height=H;const c=sm.getContext('2d',{willReadFrequently:true});c.imageSmoothingQuality='high';
const at=x=>{s.t=1;s.x=x;s.draw();c.drawImage(s.cv,0,0,W,H);return c.getImageData(0,0,W,H).data.slice()},df=(a,b)=>{let m=0,k=0;for(let i=0;i<a.length;i+=4){const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;if(d>m){m=d;k=i/4}}return[m,k]};
const pops=[];let P=at(x0);for(let i=1;i<=n;i++){const Q=at(x0+i);if(df(P,Q)[0]>2.5){let a=x0+i-1,b=x0+i,A=P,B=Q;for(let j=0;j<11;j++){const m=(a+b)/2,M=at(m);if(df(A,M)[0]>=df(M,B)[0]){b=m;B=M}else{a=m;A=M}}const[d,k]=df(A,B);if(d>LIM)pops.push([+d.toFixed(1),+a.toFixed(2),k%W*10+5,(k/W|0)*10+5])}P=Q}
return pops.sort((a,b)=>b[0]-a[0])}"""
async def m():
    async with T(1366,844,1) as t:
        await t.open({'v':1,'tv':2,'km':1,'seen':{'inst':1,'gift':1}}); total=0
        for th in TH:
            for nm,o in (('home',{'hz':.64,'vx':.53}),('quiz',{'hz':.56,'vx':.34,'slope':.9,'pic':1}),('wide',{'hz':.64,'vx':.53,'w':1366})):
                r=await t.g.evaluate(JS,[th,N,X0,o]); total+=len(r); print(f'{th:7}{nm:5} real pops {len(r):3}  worst (size, metre, x, y) {r[:3]}')
        print('all pops:',total)
go(m)
