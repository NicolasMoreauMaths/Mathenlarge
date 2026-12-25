import sys;from PIL import Image
o,h=sys.argv[1],int(sys.argv[2]);I=[]
for f in sys.argv[3:]:
    i=Image.open(f).convert('RGBA');i=i.crop(i.getbbox());i=i.resize((round(i.width*h/i.height),h));I.append(i)
P=Image.new('RGB',(sum(i.width+16 for i in I),h),(80,92,115));x=8
for i in I:P.paste(i,(x,0),i);x+=i.width+16
P.save(o)
