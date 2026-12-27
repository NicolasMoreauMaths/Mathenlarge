from PIL import Image,ImageOps
for e,L in {1:[(1,20),(1,33),(2,14),(3,10),(3,26),(4,16),(4,33),(5,14),(5,34)],2:[(21,8),(21,16),(21,26),(22,20),(22,33),(23,10),(23,22),(24,4),(24,18),(24,34)],3:[(31,12),(32,4),(32,16),(32,30),(33,6),(33,16),(34,4),(34,18),(34,34)]}.items():
    W=Image.new('RGB',(100*len(L),64))
    for i,(p,f) in enumerate(L):W.paste(ImageOps.autocontrast(ImageOps.fit(Image.open(f'film/p{p}-{f:03d}.png').convert('L'),(100,64),centering=(.55,.5)),cutoff=1).convert('RGB'),(i*100,0))
    W.save(f'/home/user/Mathenlarge/seance/images{e}.webp',quality=80)
