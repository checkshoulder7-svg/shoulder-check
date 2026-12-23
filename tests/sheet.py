import cv2, numpy as np, sys
from sheetw import D
def sheet(names,out,fx=.6,h=None):
    ims=[cv2.imread(f'{D}{n}.png') for n in names]
    H=h or max(i.shape[0] for i in ims); ims=[cv2.copyMakeBorder(i[:H],0,max(0,H-i.shape[0]),0,12,cv2.BORDER_CONSTANT,value=(255,255,255)) for i in ims]
    cv2.imwrite(f'{D}{out}.png',cv2.resize(np.hstack(ims),None,fx=fx,fy=fx,interpolation=cv2.INTER_AREA))
