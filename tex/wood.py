# Every wood in the app is made here from noise, so there is no photo to license. All tiles repeat without a seam.
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
import os; OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/site/t/'; os.makedirs(OUT,exist_ok=True)
rs=np.random.RandomState
def noise(h,w,cy,cx,seed):                       # smooth noise that wraps; cy/cx = feature length in px
    f=np.fft.fft2(rs(seed).randn(h,w)); ky=np.fft.fftfreq(h)[:,None]; kx=np.fft.fftfreq(w)[None,:]
    n=np.real(np.fft.ifft2(f*np.exp(-2*(np.pi**2)*((ky*cy)**2+(kx*cx)**2)))); n-=n.mean(); return n/n.std()
def warp(a,dy,dx):
    h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype(float); return map_coordinates(a,[Y+dy,X+dx],order=1,mode='wrap')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
C=lambda *v:np.array(v,float)
def save(n,a,q): 
    im=Image.fromarray(np.clip(a+rs(1).rand(*a.shape[:2],1)-.5,0,255).astype('uint8')); im.save(OUT+n+'.webp',quality=q,method=6); print(n,im.size,os.path.getsize(OUT+n+'.webp')//1024,'KB'); return im
def pores(h,w,n,lo,hi,wd,seed,slant=0):          # short dark dashes along the grain
    r=rs(seed); m=np.zeros((h,w))
    for _ in range(n):
        x,y,l=r.randint(w),r.randint(h),r.uniform(lo,hi); k=np.arange(int(l)); e=np.sin(np.pi*(k+.5)/l)**.6*r.uniform(.4,1)
        for j in range(wd+(r.rand()<.3)): yy=(y+k)%h; xx=(x+j+(k*slant).astype(int))%w; m[yy,xx]=np.maximum(m[yy,xx],e*(1 if j==0 else .6))
    return m
def rings(w,lo,hi,seed):                         # growth rings across the board: dark late wood, then a sharp edge
    r=rs(seed); s=[]; c=r.uniform(lo,hi)
    while sum(s)<w: c=np.clip(c+r.normal(0,(hi-lo)*.16),lo,hi); s.append(c)
    s=np.array(s)*w/sum(s); e=np.cumsum(s); o=np.zeros(w*4)
    for i,(a,b) in enumerate(zip(e-s,e)):
        x=np.arange(int(a*4),min(int(b*4),w*4)); p=(x-a*4)/(b*4-a*4); o[x]=ss(.35,.9,p)*(1-ss(.93,1,p))*r.uniform(.45,1)
    return o
def spruce(w=720,h=960):
    R=rings(w,7,14,3); dx=noise(h,w,380,260,5)*4.5+noise(h,w,90,200,6)*.7
    X=(np.arange(w)[None,:]+dx)%w; late=np.interp(X.ravel()*4,np.arange(w*4),R,period=w*4).reshape(h,w)
    fib=noise(h,w,70,.8,7); silk=noise(h,w,1.5,15,8); m=ss(-1.1,2.2,noise(h,w,170,120,9)); tone=noise(h,w,420,110,10)
    a=mix(np.broadcast_to(C(233,199,143),(h,w,3)),C(178,124,66),late*.52); a=a*(1+.016*fib+.014*tone)[...,None]+(silk*m)[...,None]*C(4.6,4.2,3.2); return a
def rosewood(w=512,h=1024):
    dx=noise(h,w,260,120,11)*11+noise(h,w,70,60,12)*2; s=warp(noise(h,w,520,13,13),0,dx); t=warp(noise(h,w,460,4.2,14),0,dx); u=warp(noise(h,w,300,1.3,15),0,dx)
    a=mix(np.broadcast_to(C(70,40,27),(h,w,3)),C(104,62,40),ss(-.6,1.9,s)); a=mix(a,C(25,13,9),ss(.55,1.7,t)*.82); a=mix(a,C(120,66,44),ss(1,2.4,-t)*.3); a=a*(1+.05*u)[...,None]
    p=pores(h,w,3000,7,38,1,16); a=mix(a,C(16,8,5),p*.72); a+=(np.roll(p,1,1)*(1-p))[...,None]*C(17,11,8); return a
def mahogany(w=720,h=960):
    dx=noise(h,w,340,200,21)*9; r=warp(noise(h,w,900,26,22),0,dx); f=warp(noise(h,w,210,2.2,23),0,dx); c=noise(h,w,26,60,24)*ss(0,1.5,noise(h,w,200,90,25))
    a=mix(np.broadcast_to(C(74,36,23),(h,w,3)),C(108,55,34),ss(-1.7,1.9,r)); a=a*(1+.05*f+.028*c)[...,None]; p=pores(h,w,5200,5,20,1,26); a=mix(a,C(33,14,9),p*.5); a+=(np.roll(p,1,1)*(1-p))[...,None]*C(10,6,4); return a
def ebony(w=480,h=640):
    dx=noise(h,w,240,90,31)*6; s=warp(noise(h,w,520,9,32),0,dx); f=warp(noise(h,w,160,1.1,33),0,dx); a=mix(np.broadcast_to(C(25,19,16),(h,w,3)),C(52,37,28),ss(.5,2.3,s)*.8); a=a*(1+.1*f)[...,None]; p=pores(h,w,1700,6,26,1,34); a+=p[...,None]*C(13,11,9); return a
def maple(w=720,h=560):
    dy=noise(h,w,60,44,41)*9; fl=warp(noise(h,w,10,58,42),dy,0); fl2=warp(noise(h,w,5,40,43),dy*.7,0); g=noise(h,w,130,1.1,44); R=rings(w,22,54,45); late=np.broadcast_to(R[::4],(h,w)); m=ss(-1.2,1.2,noise(h,w,150,120,46))*.6+.4
    a=mix(np.broadcast_to(C(243,215,166),(h,w,3)),C(214,168,108),ss(-1.5,2.3,fl+.35*fl2)*m*.62); a=a*(1+.011*g)[...,None]; return mix(a,C(190,140,84),late*.15)
def tortoise(w=720,h=520):
    d1,d2=noise(h,w,46,46,51)*26,noise(h,w,46,46,52)*26; b=warp(noise(h,w,24,34,53),d1,d2); c=warp(noise(h,w,9,13,54),d2*.6,d1*.6); g=noise(h,w,90,120,55)
    e=warp(noise(h,w,5,7,56),d2*.5,d1*.5); v=b+.55*c+.3*g+.2*e; a=mix(np.broadcast_to(C(122,56,22),(h,w,3)),C(70,28,14),ss(-1.9,-.3,v)); a=mix(a,C(29,13,9),ss(-.5,1.1,v)); return mix(a,C(146,76,32),ss(1.5,2.9,-v)*.6)*(1+.02*e)[...,None]
def nacre(w,seed,base,amp,tilt):                 # shell: thin layers bend light, so colour follows the height lines
    d=noise(w,w,34,34,seed)*30; z=warp(noise(w,w,44,20,seed+1),d,d*.5); k=warp(noise(w,w,5,26,seed+2),d,d*.4); ph=z*3.4+k*.8
    a=np.stack([base[i]+amp[i]*np.cos(ph+tilt[i]) for i in range(3)],-1); return a*(1+.045*k)[...,None]+ss(1.3,2.6,np.sin(ph*1.7)+k*.5)[...,None]*26
def strings(W=96,H=60,k=4,xs=(9,24.6,40.2,55.8,71.4,87),ws=(3.5,3,2.5,2.05,1.5,1.2)):   # six strings with their shadows; four are wound
    w,h=W*k,H*k; X=(np.arange(w)+.5)/k; Y=(np.arange(h)+.5)/k; rgb=np.zeros((h,w,3)); al=np.zeros((h,w)); sh=np.zeros(w)
    for x,t in zip(xs,ws): sh=np.maximum(sh,np.exp(-((X-x-t*.5-1.3)/(1.1+t*.25))**2)*.5)
    for i,(x,t) in enumerate(zip(xs,ws)):
        u=(X-x)/(t/2); ins=np.clip((1-np.abs(u))*t/2*k+.5,0,1); hl=np.exp(-((u+.32)/.3)**2); rim=np.sqrt(np.clip(1-u*u,0,1))
        if i<4: wind=.5+.5*np.cos(2*np.pi*(Y[:,None]/1.25+u[None,:]*.16)); col=C(176,118,62)[None,None]*(.34+.66*rim[None,:,None])*(.62+.38*wind[...,None])+hl[None,:,None]*wind[...,None]*C(96,90,70)
        else: col=np.broadcast_to(C(176,183,187)[None]*(.35+.65*rim[:,None])+hl[:,None]*C(78,72,68),(h,w,3))
        m=ins[None,:,None]; rgb=rgb*(1-m)+col*m; al=np.maximum(al,np.broadcast_to(ins[None,:],(h,w)))
    A=al+(1-al)*sh[None,:]; out=np.where(A[...,None]>0,rgb*al[...,None]/np.maximum(A,1e-6)[...,None]+(1-al)[...,None]*sh[None,:,None]/np.maximum(A,1e-6)[...,None]*C(10,5,3),0)
    im=Image.fromarray(np.dstack([np.clip(out,0,255),A*255]).astype('uint8'),'RGBA'); im.save(OUT+'strings.webp',quality=88,method=6); print('strings',im.size,os.path.getsize(OUT+'strings.webp')//1024,'KB')
if __name__=='__main__':
    save('spruce',spruce(),74); save('rosewood',rosewood(),76); save('mahogany',mahogany(),70); save('ebony',ebony(),72); save('maple',maple(),74); save('tortoise',tortoise(),76)
    save('pearl',nacre(200,61,(232,233,224),(13,9,15),(0,2.2,4.1)),82); save('abalone',nacre(200,71,(80,142,140),(56,42,52),(0,1.9,3.7)),82); strings()
    im=Image.open(OUT+'rosewood.webp').convert('RGB').rotate(90,expand=True).crop((0,40,1024,200)); im.save(OUT+'rosewood-h.webp',quality=78,method=6)   # grain running sideways, for the bridge and the progress neck
