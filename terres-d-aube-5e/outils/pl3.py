import sys;from PIL import Image
S='/atelier/rendu/';L=[Image.open(S+'c3/'+f+'.jpg') for f in sys.argv[2:]];n=int(sys.argv[1]);w=min(960,1920//n);L=[i.resize((w,w*i.height//i.width)) for i in L];h=max(i.height for i in L);o=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for k,i in enumerate(L):o.paste(i,(k%n*w,k//n*h))
o.save(S+'_p.jpg',quality=88)
