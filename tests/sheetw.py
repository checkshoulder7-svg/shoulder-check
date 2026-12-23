import os, sys
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; D=ROOT+'shots/'; os.makedirs(D,exist_ok=True)
def sheet(names,out,h=900):
    ims=[Image.open(D+n+'.png').convert('RGB') for n in names]; ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]
    s=Image.new('RGB',(sum(i.width+12 for i in ims),h),'#333'); x=0
    for i in ims: s.paste(i,(x,0)); x+=i.width+12
    s.save(D+out+'.png')
if __name__=='__main__': sheet(sys.argv[2:],sys.argv[1])
