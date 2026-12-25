import sys,glob;from PIL import Image
L=sys.argv[1:];im=Image.new('RGB',(len(L)*150,300),(90,120,90))
for i,n in enumerate(L):
    for j,d in enumerate('07'):
        f=sorted(glob.glob(f'rendu/persos5/{n}/*_{d}_00.png'))
        if f:q=Image.open(f[0]);b=q.getbbox();q=q.crop(b) if b else q;q.thumbnail((148,148));im.paste(q,(i*150,j*150),q)
im.save('rendu/v.jpg')
