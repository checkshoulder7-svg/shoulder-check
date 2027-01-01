# A tiny font of our own for the signs the text fonts don't have: sharps, flats, ticks, arrows.
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
import math
G={}
def g(name,adv,f): p=T2CharStringPen(adv,None); f(p); G[name]=(adv,p.getCharString())
def poly(p,*a): p.moveTo(a[0]); [p.lineTo(x) for x in a[1:]]; p.closePath()
def circ(p,x,y,r,cw=0):
    k=.5523*r; s=-1 if cw else 1; p.moveTo((x+r,y)); p.curveTo((x+r,y+s*k),(x+k,y+s*r),(x,y+s*r)); p.curveTo((x-k,y+s*r),(x-r,y+s*k),(x-r,y)); p.curveTo((x-r,y-s*k),(x-k,y-s*r),(x,y-s*r)); p.curveTo((x+k,y-s*r),(x+r,y-s*k),(x+r,y)); p.closePath()
def line(p,x1,y1,x2,y2,w):
    d=math.hypot(x2-x1,y2-y1); a,b=(y2-y1)/d*w/2,-(x2-x1)/d*w/2; poly(p,(x1+a,y1+b),(x2+a,y2+b),(x2-a,y2-b),(x1-a,y1-b))
def sharp(p):
    for x,lo in((265,-170),(590,-30)): poly(p,(x,lo),(x+145,lo),(x+145,lo+1660),(x,lo+1660))
    for y in(300,860): poly(p,(110,y),(860,y+215),(860,y+425),(110,y+210))
def flat(p,o=0):
    M=lambda *a:[(x+o,y) for x,y in a]
    p.moveTo(*M((110,-90))); p.curveTo(*M((560,160),(820,420),(820,700))); p.curveTo(*M((820,880),(710,985),(560,985))); p.curveTo(*M((440,985),(330,935),(262,850))); p.lineTo(*M((262,1700))); p.lineTo(*M((110,1700))); p.closePath()
    p.moveTo(*M((262,150))); p.lineTo(*M((262,690))); p.curveTo(*M((290,790),(385,850),(470,850))); p.curveTo(*M((575,850),(620,780),(620,670))); p.curveTo(*M((620,480),(460,300),(262,150))); p.closePath()
def dsharp(p):
    line(p,190,390,710,910,135); line(p,190,910,710,390,135)
    for x,y in((120,320),(580,320),(120,780),(580,780)): poly(p,(x,y),(x+200,y),(x+200,y+200),(x,y+200))
def dflat(p): flat(p); flat(p,640)
g('.notdef',900,lambda p:None); g('space',500,lambda p:None)
g('sharp',970,sharp); g('flat',900,flat); g('dsharp',900,dsharp); g('dflat',1540,dflat)
g('check',1500,lambda p:poly(p,(130,640),(300,800),(590,500),(1220,1260),(1390,1110),(600,160)))
g('cross',1400,lambda p:(line(p,230,230,1170,1170,215),line(p,230,1170,1170,230,215)))
g('play',1400,lambda p:poly(p,(220,20),(1260,700),(220,1380)))
g('ring',1400,lambda p:(circ(p,700,700,540),circ(p,700,700,400,1)))
g('up',1300,lambda p:poly(p,(560,60),(740,60),(740,980),(1040,690),(1170,820),(650,1340),(130,820),(260,690),(560,980)))
g('down',1300,lambda p:poly(p,(560,1340),(560,420),(260,710),(130,580),(650,60),(1170,580),(1040,710),(740,420),(740,1340)))
g('stop',1300,lambda p:poly(p,(200,200),(1100,200),(1100,1200),(200,1200)))
n=list(G); fb=FontBuilder(2000,isTTF=False); fb.setupGlyphOrder(n)
fb.setupCharacterMap({32:'space',0x266f:'sharp',0x266d:'flat',0x1d12a:'dsharp',0x1d12b:'dflat',0x2713:'check',0x2715:'cross',0x25b6:'play',0x25cb:'ring',0x2191:'up',0x2193:'down',0x25a0:'stop'})
fb.setupCFF('GuitarSigns-Bold',{'FullName':'Guitar Signs'},{k:v[1] for k,v in G.items()},{}); fb.setupHorizontalMetrics({k:(v[0],0) for k,v in G.items()}); fb.setupHorizontalHeader(ascent=1930,descent=-500)
fb.setupNameTable({'familyName':'Guitar Signs','styleName':'Bold'}); fb.setupOS2(sTypoAscender=1930,sTypoDescender=-500,usWinAscent=1930,usWinDescent=500,sCapHeight=1400,sxHeight=980); fb.setupPost()
import os; fb.font.flavor='woff2'; O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/site/f/signs.woff2'; fb.save(O); print(os.path.getsize(O),'bytes')
