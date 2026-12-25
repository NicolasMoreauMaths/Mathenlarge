# Le rapporteur de Lou : un demi-disque de verre cerclé de laiton, avec ses deux rangées de nombres.  -> jeu/images/manip/rapporteur.webp
# Le centre (la petite croix) tombe exactement en (largeur / 2, CENTRE) ; un rayon de 1 = RAYON points.
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from peinture import peindre
W,H,RAYON,CENTRE=1840,1060,880,930
s=neuve();s.cycles.samples=24
def mat(n,c,r=.4,m=0,a=1,e=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Alpha'].default_value=a;b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=e;return M
LAITON=mat('laiton','#d9a441',.34,.25);SOMBRE=mat('sombre','#8a5a22',.5,.1);CREME=mat('creme','#fbeccb',.7);VERRE=mat('verre','#bfeaff',.1,0,.16);ENCRE=mat('encre','#33200f',.8);BLEU=mat('bleu','#1c5f9e',.8)
def anneau(r0,r1,z0,z1,m,a0=0,a1=180,n=120,bas=0):
    V=[];F=[]
    for i in range(n+1):
        t=math.radians(a0+(a1-a0)*i/n);c,q=math.cos(t),math.sin(t);V+=[(r0*c,r0*q-bas,z0),(r1*c,r1*q-bas,z0),(r1*c,r1*q-bas,z1),(r0*c,r0*q-bas,z1)]
    for i in range(n):
        for k in range(4):a=i*4+k;b=i*4+(k+1)%4;F.append((a,b,b+4,a+4))
    F+=[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)];me=bpy.data.meshes.new('a');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('a',me);s.collection.objects.link(o);me.materials.append(m)
    d=o.modifiers.new('b','BEVEL');d.width=.006;d.segments=3;return o
def barre(x0,y0,x1,y1,l,z,h,m):
    a=math.atan2(y1-y0,x1-x0);L=math.hypot(x1-x0,y1-y0);bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,z+h/2),rotation=(0,0,a));o=bpy.context.object;o.scale=(L,l,h);o.data.materials.append(m);return o
anneau(.0,.60,.0,.012,VERRE);anneau(.60,.955,.0,.03,CREME);anneau(.955,1.0,-.01,.06,LAITON);anneau(.592,.61,.0,.045,LAITON)
barre(-1.0,-.045,1.0,-.045,.075,-.01,.065,LAITON);barre(-.955,0,.955,0,.006,.056,.004,ENCRE)
f=bpy.data.fonts.load(S+'/rendu/fredoka.ttf')
def nombre(t,r,a,ta,m):
    c=bpy.data.curves.new('n','FONT');c.body=str(t);c.font=f;c.size=ta;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.001;c.offset=.0022;o=bpy.data.objects.new('n',c);s.collection.objects.link(o);q=math.radians(a);o.location=(r*math.cos(q),r*math.sin(q),.034);o.rotation_euler=(0,0,q-math.pi/2);c.materials.append(m)
for a in range(0,181,5):
    g=2 if a%10==0 else 0;g=3 if a%20==0 else g;l={0:.03,2:.055,3:.07}[g];q=math.radians(a);c,z=math.cos(q),math.sin(q)
    if 0<a<180:barre((.95-l)*c,(.95-l)*z,.95*c,.95*z,.0065 if g else .004,.031,.003,ENCRE);barre(.612*c,.612*z,(.612+l*.7)*c,(.612+l*.7)*z,.0065 if g else .004,.031,.003,BLEU)
    if a%20==0:
        d={0:5.2,180:-5.2}.get(a,0);nombre(a,.822,a+d,.098,ENCRE);nombre(180-a,.712,a+d*1.15,.086,BLEU)
# le centre : une petite croix dans un cercle
anneau(.03,.042,.05,.066,LAITON,0,360,48);barre(-.03,0,.03,0,.006,.058,.006,ENCRE);barre(0,-.03,0,.03,.006,.058,.006,ENCRE)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=W/RAYON;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=(0,(CENTRE-H/2)/RAYON,10);s.camera=c
soleil(s,(1,.93,.82),3.0,-128,52,.3);soleil(s,(.62,.78,1),1.4,58,40,.3);fond(s,(.86,.88,1),.9)
r=s.render;r.resolution_x,r.resolution_y=W,H;r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=S+'/rendu/manip/rapporteur.png';os.makedirs(S+'/rendu/manip',exist_ok=True);bpy.ops.render.render(write_still=True)
im=Image.open(r.filepath).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];c=a[...,:3];l=(c@np.array([.3,.59,.11],np.float32))[...,None];c=np.clip(l+(c-l)*1.15,0,1)
# le verre se voit à peine : la scène reste nette derrière
o=Image.fromarray((np.concatenate([c,al],-1)*255+.5).astype(np.uint8));o=o.resize((W//2,H//2),Image.LANCZOS);o.save(S+'/jeu/images/manip/rapporteur.webp',quality=92,method=5);print('RAPPORTEUR',o.size,os.path.getsize(S+'/jeu/images/manip/rapporteur.webp')//1024,'Ko')
