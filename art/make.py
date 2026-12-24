# icons and link picture, drawn here: the corner of the board with one lot taken
import cairocffi as cairo, os
O='art/out'; os.makedirs(O,exist_ok=True)
C=dict(g=(0x1d,0x1f,0x22),t=(0x3a,0x3e,0x45),w=(0xf4,0xf2,0xec),o=(0xff,0x7a,0x45),b=(0x54,0xb4,0xff),y=(0xff,0xcf,0x3f),e=(0x3f,0xce,0x93),i=(0x17,0x18,0x1a))
def col(x,k): x.set_source_rgb(*[v/255 for v in C[k]])
def rr(x,X,Y,W,H,R):
    from math import pi
    x.new_sub_path(); x.arc(X+W-R,Y+R,R,-pi/2,0); x.arc(X+W-R,Y+H-R,R,0,pi/2); x.arc(X+R,Y+H-R,R,pi/2,pi); x.arc(X+R,Y+R,R,pi,1.5*pi); x.close_path(); x.fill()
def corner(x,X,Y,S):
    g=S*.055; s=(S-2*g)/3
    for c,r,k in ((0,0,'t'),(1,0,'t'),(2,0,'o'),(2,1,'t'),(2,2,'t')): col(x,k); rr(x,X+c*(s+g),Y+r*(s+g),s,s,s*.17)
    from math import pi
    cx,cy,R=X+s*.93,Y+S-s*.93,s*.9
    col(x,'w'); rr(x,cx-R,cy-R,2*R,2*R,R*.42); col(x,'g')
    q=R*.27
    for dx,dy in ((-.36,-.36),(.36,.36),(0,0)): x.arc(cx+dx*R*1.35,cy+dy*R*1.35,q*.68,0,2*pi); x.fill()
def icon(n,size,pad,bg=True):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,size,size); x=cairo.Context(s)
    if bg: col(x,'g'); x.paint()
    p=size*pad; corner(x,p,p,size-2*p); s.write_to_png(f'{O}/{n}.png')
for n,z,p in (('icon-192',192,.17),('icon-512',512,.17),('icon-180',180,.17),('icon-mask',512,.245)): icon(n,z,p)
for d,z in (('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)): icon('apk-'+d,z,.17)
icon('apk-fg',432,.31,False)
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,432,432); x=cairo.Context(s); col(x,'g'); x.paint(); s.write_to_png(f'{O}/apk-bg.png')
