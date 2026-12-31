import cv2,numpy as np
def flot(a,b):
    g=lambda x:cv2.cvtColor((np.clip(x,0,1)**.6*255).astype('u1'),cv2.COLOR_BGR2GRAY)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1);d.setUseSpatialPropagation(True);return d.calc(g(a),g(b),None)
def inter(a,b,fab,fba,t):
    h,w=a.shape[:2];Y,X=np.mgrid[:h,:w].astype('f4')
    W=lambda I,f:cv2.remap(I,X+f[...,0],Y+f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # flux au temps t vers a et vers b (approche symetrique)
    ta=-(1-t)*t*fab+t*t*fba; tb=(1-t)**2*fab-t*(1-t)*fba
    return W(a,ta)*(1-t)+W(b,tb)*t
