# the Settings switches up close, on screens of different sharpness: is the knob exactly as tall as its slot?
from h import *
from PIL import Image
async def m():
    for d,w in ((3,412),(2,390),(2.625,412),(1,1366)):
        async with T(w,892,d) as t:
            g=t.g; await t.open({'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'stars':3,'rounds':31,'set':{'sfx':True,'music':False,'buzz':True}})
            await g.click('#h-set'); await t.shot('sw_all',wait=700); im=Image.open(D+'sw_all.png').convert('RGB'); out=[]
            for x,y,W,H,on in await g.evaluate("[...document.querySelectorAll('.sw')].slice(0,2).map(s=>{const i=s.querySelector('i'),r=i.getBoundingClientRect();return [r.left,r.top,r.width,r.height,s.getAttribute('aria-checked')==='true']})"):
                cx=round((x+(W-H/2 if on else H/2))*d); sx=round((x+W/2)*d); col=lambda px,ok:[v for v in range(round((y-5)*d),round((y+H+5)*d)) if ok(im.getpixel((px,v)))]
                knob=col(cx,lambda p:p[0]>235 and p[2]>200); bg=im.getpixel((sx,round((y-4)*d))); slot=col(sx,lambda p:sum(abs(a-b) for a,b in zip(p,bg))>40); out.append(('on' if on else 'off','knob',knob[0],knob[-1],'slot',slot[0],slot[-1]))
            print('sharpness',d,out)
go(m)
