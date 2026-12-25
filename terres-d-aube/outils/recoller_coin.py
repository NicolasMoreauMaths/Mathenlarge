# Recolle un coin refait (rendu recadré) dans la grande peinture : recoller_coin.py <grande.png> <coin.png> x0 y0 x1 y1 (bords, de 0 à 1, comme pour decor.py ; y part du bas)
import sys,os,numpy as np;from PIL import Image;Image.MAX_IMAGE_PIXELS=None
S=__import__('os').environ['ATELIER'];S+='/rendu/decor/';g=Image.open(S+sys.argv[1]).convert('RGB');c=Image.open(S+sys.argv[2]).convert('RGB');x0,y0,x1,y1=map(float,sys.argv[3:7])
W,H=g.size;px,py=round(x0*W),round((1-y1)*H);print(g.size,c.size,(px,py));a=np.asarray(c).astype(float);G=np.asarray(g);best=None
for dx in range(-2,3): # calage au point près
    for dy in range(-2,3):
        b=G[py+dy:py+dy+c.height,px+dx:px+dx+c.width].astype(float);e=np.abs(b[:60]-a[:60]).mean()+np.abs(b[-60:]-a[-60:]).mean()
        if best is None or e<best[0]:best=(e,dx,dy)
print('calage',best);y,x=np.mgrid[:c.height,:c.width];d=np.clip(np.minimum(np.minimum(x,c.width-1-x),np.minimum(y,c.height-1-y))/30,0,1)
g.paste(c,(px+best[1],py+best[2]),Image.fromarray((d*255).astype('uint8')));g.save(S+sys.argv[1],compress_level=1)
