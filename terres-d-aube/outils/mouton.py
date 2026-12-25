# Les moutons de la Fermière : le modèle animé de Quaternius (Animated Farm Animals, CC0), avec les yeux et la laine du jeu.  ->  images/manip/mouton.webp (une planche de 4 colonnes)
# rangées : 0 debout, qui respire ; 1 un petit bond ; 2 il broute (la tête descend avec le corps qui se penche)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np,glob;from PIL import Image;from mathutils import Matrix;from peinture import peindre
s=neuve();s.cycles.samples=14;bpy.ops.import_scene.fbx(filepath=glob.glob(S+'/oga2/animals/Farm*/FBX/Sheep.fbx')[0]);arm=next(o for o in s.objects if o.type=='ARMATURE');me=next(o for o in s.objects if o.type=='MESH')
for o in list(s.objects):
    if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
for m in bpy.data.materials:
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b:continue
    b.inputs['Base Color'].default_value=(*lin('#3b3040' if m.name=='Black' else '#fff6ea'),1);b.inputs['Roughness'].default_value=.9;b.inputs['Alpha'].default_value=1
    if m.name=='White': # la laine : de petites boucles
        N,L=m.node_tree.nodes,m.node_tree.links;v=N.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=2.6;g=N.new('ShaderNodeTexCoord');L.new(g.outputs['Object'],v.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.5;u.invert=True;L.new(v.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
for f in me.data.polygons:f.use_smooth=True
q=me.modifiers.new('l','SUBSURF');q.levels=q.render_levels=1
rac=arm
while rac.parent:rac=rac.parent
piv=bpy.data.objects.new('p',None);s.collection.objects.link(piv);rac.parent=piv;bpy.context.view_layer.update();h=max((me.matrix_world@Vector(c)).z for c in me.bound_box);piv.scale=(1.12/h,1.12/h,.86/h)
A={a.name.split('|')[-1]:a for a in bpy.data.actions};soleil(s,(1,.93,.82),3.1,-128,48,.25);soleil(s,(.62,.78,1),1.6,62,30,.3);fond(s,(.86,.9,1),.75)
e=math.radians(28);cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=1.86;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=Vector((0,0,.5))+Vector((0,-math.cos(e),math.sin(e)))*20;c.rotation_euler=(math.pi/2-e,0,0);s.camera=c;T=256;s.render.resolution_x=s.render.resolution_y=T*2;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.use_persistent_data=True
SENS=float(sys.argv[2]) if len(sys.argv)>2 else 1;P=Image.new('RGBA',(T*4,T*3));piv.rotation_euler[2]=math.radians(float(sys.argv[1]) if len(sys.argv)>1 else 65)
for r,(g,n) in enumerate((('Idle',4),('Jump',4),('broute',4))):
    a=A['Idle' if g=='broute' else g];arm.animation_data_create();arm.animation_data.action=a;arm.animation_data.action_slot=a.slots[0];lon=a.frame_range[1]
    for i in range(n):
        f=lon*i/n;s.frame_set(int(f),subframe=f%1)
        if g=='broute':arm.animation_data.action=None
        for n_,d_ in(('Neck',44),('Head',-34)): # la tête descend dans l'herbe
            o_=arm.pose.bones[n_]
            if g=='broute':
                m_=o_.matrix.copy();ax=m_.to_3x3().inverted()@Vector((1,0,0));o_.matrix=m_@Matrix.Rotation(math.radians(d_*(.8,1,.9,1)[i])*SENS,4,ax);bpy.context.view_layer.update()
        p=S+f'/rendu/fonds/mouton_{r}{i}.png';s.render.filepath=p;bpy.ops.render.render(write_still=True);im=Image.open(p).convert('RGBA');z=np.asarray(im).astype(np.float32)/255;al=z[...,3:];c_=np.clip(peindre(z[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);im=Image.fromarray((np.concatenate([np.where(al>.02,c_,0),al],-1)*255+.5).astype(np.uint8)).resize((T,T),Image.LANCZOS);P.paste(im,(i*T,r*T))
P.save(S+'/jeu/images/manip/mouton.webp',quality=88)
