# the Settings switches up close, on screens of different sharpness: is the circle exactly as tall as its slot?
from h import *
from PIL import Image
import numpy as np
async def m():
    rows=[]
    for d,w in ((3,412),(2,390),(2.625,412),(1,1366)):
        async with T(w,892,d) as t:
            g=t.g; await t.open({'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'stars':3,'rounds':31,'set':{'sfx':True,'music':False,'buzz':True}})
            await g.click('#h-set'); await t.shot('sw_all',wait=700)
            im=Image.open(D+'sw_all.png').convert('L'); out=[]
            for b in await g.evaluate("[...document.querySelectorAll('.sw i')].slice(0,2).map(i=>{const r=i.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})"):
                x,y,W,H=b; a=np.array(im.crop([round((x-3)*d),round((y-6)*d),round((x+W+3)*d),round((y+H+6)*d)])); ink=a<110
                span=lambda c:(int(np.argmax(ink[:,c])),int(ink.shape[0]-1-np.argmax(ink[::-1,c]))); n=ink.shape[1]; q=lambda f:span(round((3+f*W)*d)); out.append((q(.25),q(.5),q(.75)))
            print('sharpness',d,'ink top and bottom at left, middle, right:',out)
            if d==3:
                b=await g.evaluate("(()=>{const a=document.querySelectorAll('.sw')[0].getBoundingClientRect(),z=[...document.querySelectorAll('.sw')].pop().getBoundingClientRect();return [a.left,a.top,a.right,z.bottom]})()")
                Image.open(D+'sw_all.png').crop([int(v*3) for v in b]).save(D+'sw_zoom.png'); Image.open(D+'sw_all.png').resize((618,1338)).save(D+'sw_dialog.png')
go(m)
