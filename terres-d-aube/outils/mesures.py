# Les deux petites mesures de la machine à grain : un bol (un dixième de kilo) et une cuillère (un centième). -> jeu/images/manip/bol_grain.webp, cuillere_grain.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image,ImageFilter;from mathutils import noise;from peinture import peindre
def mat(nom,c,rug=.7):m=bpy.data.materials.new(nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=rug;b.inputs['Specular IOR Level'].default_value=.3;return m
def tour(P,m,n=48): # un profil tourné autour de l'axe
    V=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in P for i in range(n)];F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(P)-1) for i in range(n)]
    me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons];o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);return o
def grains(x,y,z,rx,ry,h,m,nb,rng): # un tas de blé : un dôme et des grains
    for i in range(nb):
        a,q=rng.uniform(0,6.28),math.sqrt(rng.uniform(0,1));u,v=q*math.cos(a),q*math.sin(a);bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=1,location=(x+u*rx,y+v*ry,z+h*(1-q*q)+rng.uniform(-.01,.012)),rotation=tuple(rng.uniform(0,3.1,3)));o=bpy.context.object;o.scale=(.075,.036,.036);o.data.materials.append(m[i%3]);[setattr(f,'use_smooth',True) for f in o.data.polygons]
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(x,y,z-.02));o=bpy.context.object;o.scale=(rx*1.0,ry*1.0,h);o.data.materials.append(m[0])
for nom in('bol_grain','cuillere_grain'):
    s=neuve();s.cycles.samples=24;rng=np.random.default_rng(3);B=[mat('b0','#e3ab3f'),mat('b1','#f0c462'),mat('b2','#c98a2c')];bo=mat('bois','#9a5f33')
    if nom=='bol_grain':tour([(0,0),(.28,0),(.3,.04),(.5,.16),(.64,.36),(.68,.52),(.655,.545),(.62,.52),(.57,.36),(.4,.2),(0,.14)],bo);tour([(.655,.4),(.7,.41),(.7,.45),(.665,.46)],mat('liseré','#c4453a'));grains(0,0,.44,.56,.56,.26,B,420,rng);el,t,(cx,cz)=32,1.62,(0,.36)
    else:
        o=tour([(0,0),(.16,.02),(.3,.1),(.38,.24),(.36,.255),(.27,.13),(.14,.06),(0,.05)],bo);o.scale=(1.25,1,1);grains(0,0,.2,.4,.31,.17,B,190,rng)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.055,depth=1.0,location=(.86,0,.42),rotation=(0,math.radians(68),0));o=bpy.context.object;o.data.materials.append(bo);[setattr(f,'use_smooth',True) for f in o.data.polygons];bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(1.32,0,.605));bpy.context.object.data.materials.append(bo);el,t,(cx,cz)=30,2.05,(.42,.3)
    fond(s,lin('#cfd8ff'),.75);soleil(s,lin('#ffdcab'),3.4,-120,48,math.radians(4));c=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',c);s.collection.objects.link(k);s.camera=k;c.type='ORTHO';c.ortho_scale=t;e=math.radians(el);k.location=Vector((cx,0,cz))+Vector((0,-10*math.cos(e),10*math.sin(e)));k.rotation_euler=(math.pi/2-e,0,0)
    s.render.resolution_x=s.render.resolution_y=320;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/manip/{nom}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');im=im.crop(im.getbbox());p=Image.new('RGBA',(im.width+8,im.height+8));p.paste(im,(4,4));a=np.asarray(p).astype(np.float32)/255;al=a[...,3:];q=peindre(a[...,:3]*al,1,.4,.4);m=np.asarray(p.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)[...,None]/255*.7;tt=al+m*(1-al);o=q+np.array([.12,.07,.06])*m*(1-al)
    Image.fromarray((np.concatenate([np.clip(o/np.maximum(tt,1e-4),0,1),tt],-1)*255+.5).astype(np.uint8)).save(S+f'/jeu/images/manip/{nom}.webp',quality=92);print(nom,p.size)
