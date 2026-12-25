import sys,glob;from PIL import Image
F=[];[F.extend(sorted(glob.glob(a))) for a in sys.argv[2:]];n=int(sys.argv[1]);I=[Image.open(f).convert('RGB') for f in F];w=1500//n;I=[i.resize((w,round(w*i.height/i.width))) for i in I];h=I[0].height;o=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)))
for k,i in enumerate(I):o.paste(i,(k%n*w,k//n*h))
o.save('/atelier/rendu/v.jpg',quality=85)
