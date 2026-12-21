import sys; from c4data import *
from PIL import Image, ImageDraw
fs = sys.argv[1:]
ims=[]
for fn in fs:
    G = grid(fn); C = colors(fn); n=len(G); s=20
    im = Image.new('RGB',(n*s+10,n*s+30),'white'); d=ImageDraw.Draw(im)
    for r in range(n):
        for c in range(n):
            d.rectangle([5+c*s,25+r*s,5+c*s+s-1,25+r*s+s-1],fill=C[G[r][c]])
    d.text((5,5),fn[:22],fill='black'); ims.append(im)
W=sum(i.width for i in ims); H=max(i.height for i in ims)
out=Image.new('RGB',(W,H),'white'); x=0
for i in ims: out.paste(i,(x,0)); x+=i.width
out.save('/tmp/claude-0/s/097664853170/scratchpad/shots/orig_images.png')
for fn in fs: print(fn, len(grid(fn)), colors(fn))
