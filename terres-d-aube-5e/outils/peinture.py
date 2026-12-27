# Transforme un rendu en peinture : filtre de Kuwahara (aplats qui suivent les formes) puis réglage des couleurs.
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,shift
def kuwahara(a,r,q=8.):
    """8 secteurs autour de chaque point : on garde surtout les plus unis. Les bords restent nets."""
    a=a.astype(np.float32);num=np.zeros_like(a);den=np.zeros(a.shape[:2],np.float32)[...,None];s=r*.45
    m0=np.stack([gaussian_filter(a[...,c],s) for c in range(3)],-1);v0=np.stack([gaussian_filter(a[...,c]**2,s) for c in range(3)],-1)-m0**2
    for k in range(8):
        dx,dy=int(round(np.cos(k*np.pi/4)*r*.72)),int(round(np.sin(k*np.pi/4)*r*.72))
        m,v=np.roll(m0,(dy,dx),(0,1)),np.roll(v0,(dy,dx),(0,1));w=1/(1+(255*np.sqrt(np.maximum(v.sum(-1,keepdims=True),0)))**(q/2));num+=m*w;den+=w
    w=1/(1+(255*np.sqrt(np.maximum(v0.sum(-1,keepdims=True),0)))**(q/2))*1.0;num+=m0*w;den+=w
    return num/den
def peindre(a,r=4,force=.75,detail=.45):
    k=kuwahara(a,r);o=a*(1-force)+k*force
    fl=np.stack([gaussian_filter(o[...,c],1.1) for c in range(3)],-1);return np.clip(o+(o-fl)*detail,0,1)
if __name__=='__main__':
    import cv2
