# the whole road trip map and the front page sign, close up
from h import *; from sheetw import sheet, D
from PIL import Image
import sys
ST={'v':1,'tv':2,'nuts':1284,'km':433,'streak':12,'last':20809,'own':{'rust':1},'car':'rust','stop':6,'box':{'tin':0,'chrome':0,'gold':0},'stars':3,'rounds':31,'mocks':{},'track':'c5'}
async def m():
    tag=sys.argv[1] if len(sys.argv)>1 else 'old'
    async with T(412,892,2) as t:
        g=t.g; await t.open(ST); await t.shot('p0',wait=900)
        await g.evaluate("__t.go('trip')"); await g.wait_for_timeout(500)
        H=await g.evaluate("document.querySelector('.trip').offsetHeight"); print('trip height',H)
        # render the whole map in one go: make the window as tall as the map
        await g.set_viewport_size({'width':412,'height':int(H)}); await g.wait_for_timeout(900); await t.shot('trip_'+tag)
    im=Image.open(D+'trip_'+tag+'.png').convert('RGB'); W,HH=im.size; n=4; h=HH//n+1
    s=Image.new('RGB',((W+16)*n,h),'#222')
    for i in range(n): s.paste(im.crop((0,i*h,W,min(HH,(i+1)*h))),(i*(W+16),0))
    s.save(D+'tripsheet_'+tag+'.png'); print(s.size)
    a=Image.open(D+'p0.png').convert('RGB'); a.crop((0,0,824,640)).save(D+'sign_'+tag+'.png')
go(m)
