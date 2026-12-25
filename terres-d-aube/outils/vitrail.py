# Les verres du vitrail, son cadre de pierre en demi-lune, et la feuille du billet : matières Blender photographiées de face, sur fond transparent.
#   python vitrail.py [verre_rose verre_bleu verre_or verre_clair demi_lune papier]
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from peinture import peindre
import random,commun
TE={'verre_rose':('#ff5f98','#c2185b'),'verre_bleu':('#4fb4ff','#1558c0'),'verre_or':('#ffc93f','#d9791a'),'verre_clair':('#b9dcd8','#6fa5b2')}
def mat(n,c,r=.6):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;return m,b,m.node_tree
def vue(s,l,h,px):
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';o=bpy.data.objects.new('c',cd);s.collection.objects.link(o);o.location=(0,0,20);cd.ortho_scale=max(l,h);s.camera=o;s.render.resolution_x=int(px*l/max(l,h));s.render.resolution_y=int(px*h/max(l,h))
def bosse(t,b,ech,force,det=6):
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=ech;n.inputs['Detail'].default_value=det;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=force;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return n
def melange(t,f,c1,c2,b):
    r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(*lin(c1),1);r.color_ramp.elements[1].color=(*lin(c2),1);t.links.new(f.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);return r
for n in sys.argv[1:] or [*TE,'demi_lune','papier']:
    s=neuve();s.cycles.samples=24;random.seed(4);fond(s,(1,1,1),.35 if n!='demi_lune' else .55);soleil(s,(1,.95,.85),{'papier':2.0}.get(n,1.5) if n!='demi_lune' else 3.2,130,52,.06)
    if n in TE:
        m,b,t=mat(n,TE[n][0],.12);f=bosse(t,b,3.2,.35,3);v=t.nodes.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=1.6;v.inputs['Distortion'].default_value=1.4;r=melange(t,v,TE[n][1],TE[n][0],b);t.links.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.45
        bpy.ops.mesh.primitive_plane_add(size=2.2);bpy.context.object.data.materials.append(m);vue(s,2,2,512)
    elif n=='papier':
        m,b,t=mat(n,'#f3e3bd',.85);f=bosse(t,b,5,.18);melange(t,f,'#e2c892','#f8ecce',b);bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=90,size=1);o=bpy.context.object;o.data.materials.append(m)
        for v in o.data.vertices:
            x,y=v.co.x,v.co.y;q=max(abs(x),abs(y))*2;j=.012*math.sin(37*x+9*y)+.009*math.sin(61*y-13*x)+.006*math.sin(97*(x+y));k=1+(j if q>.96 else 0);v.co=(x*3.0*k,y*1.9*k,.05*math.sin(5*x+3*y)+.14*max(0,q-.8)**2*8)
        for f_ in o.data.polygons:f_.use_smooth=True
        vue(s,3.1,2.0,900)
    else:
        # voussoirs de pierre en demi-cercle (rayon intérieur 1), appui en bas, filet de plomb
        m,b,t=mat('pierre','#a99a8c',.85);f=bosse(t,b,3,.4);melange(t,f,'#7d6f66','#b9aa9a',b);mp,bp,_=mat('plomb','#3a3b48',.35);bp.inputs['Metallic'].default_value=.8;K=13
        for i in range(K):
            a0,a1=math.pi*i/K+.012,math.pi*(i+1)/K-.012;r0,r1=1.02,1.30+(.07 if i==K//2 else random.uniform(-.02,.02));P=[(math.cos(a)*r,math.sin(a)*r) for r,L in((r0,(a0,(a0+a1)/2,a1)),(r1,(a1,(a0+a1)/2,a0))) for a in L]
            me=bpy.data.meshes.new('v');z=.22+random.uniform(-.02,.03);nP=len(P);me.from_pydata([(x,y,0) for x,y in P]+[(x,y,z) for x,y in P],[],[list(range(nP,2*nP))]+[[j,(j+1)%nP,(j+1)%nP+nP,j+nP] for j in range(nP)]);o=bpy.data.objects.new('v',me);s.collection.objects.link(o);me.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=.03;q.segments=3
        for i in range(5):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(-1.12+i*.56,-.12,.13));o=bpy.context.object;o.scale=(.54,.2,.3+random.uniform(-.02,.02));bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=.03;q.segments=3
        cu=bpy.data.curves.new('p','CURVE');cu.dimensions='3D';cu.bevel_depth=.022;sp=cu.splines.new('POLY');L=[(math.cos(math.pi*i/60)*1.005,math.sin(math.pi*i/60)*1.005,.16,1) for i in range(61)];sp.points.add(60)
        for p,c in zip(sp.points,L):p.co=c
        sp.use_cyclic_u=True;o=bpy.data.objects.new('p',cu);s.collection.objects.link(o);cu.materials.append(mp);vue(s,2.8,2.8,1100)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';os.makedirs(S+'/rendu/manip',exist_ok=True);s.render.filepath=S+f'/rendu/manip/{n}.png';bpy.ops.render.render(write_still=True)
    im=Image.open(S+f'/rendu/manip/{n}.png');a=np.asarray(im).astype(np.float32)/255;c=peindre(a[...,:3],2,.3,.8);im=Image.fromarray((np.concatenate([np.clip(c,0,1),a[...,3:]],-1)*255+.5).astype(np.uint8))
    if n=='demi_lune':W=im.width;bb=im.getbbox();u=W/2.8;print('pied',(W/2-bb[0])/(bb[2]-bb[0]),(W/2-bb[1])/(bb[3]-bb[1]),'rayon',u);im=im.crop(bb)
    elif n=='papier':im=im.crop(im.getbbox())
    if n in TE:im=im.resize((256,256),Image.LANCZOS)
    im.save(S+f'/jeu/images/manip/{n}.webp',quality=88,method=5);print(n,im.size)
