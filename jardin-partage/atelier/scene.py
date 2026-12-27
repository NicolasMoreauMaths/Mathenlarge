"""Le jardin partagé : bannière et petites plantes de la progression. python scene.py <hero|icones> largeur échantillons"""
import sys,os,math,random,glob
R='/tmp/claude-0/s/793942514607/scratchpad/'
sys.path.insert(0,R+'pyb');sys.path.insert(0,'/home/user/Mathenlarge/aire-de-jeux/atelier')
import bpy,outils as O
from mathutils import Vector
J=R+'jar/';quoi,L,ECH=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
O.debut(J+'dl/');S=O.S;random.seed(5)
D={os.path.basename(f)[:-4]:f for f in glob.glob(J+'dl/crops/**/*.obj',recursive=True)}
CO=dict(Lettuce=dict(DarkGreen='#7cc02a'),Carrot=dict(Green='#55a833',DarkGreen2='#3a8528',LightOrange='#f0801a'),Tomato=dict(Green='#4a9831',Red='#dc2a18'),Flower=dict(DarkGreen2='#46903a',Cyan='#f0408f'),Pumpkin=dict(DarkGreen='#4f9434',Green='#7cbf3c',Orange='#f07818'),Beet=dict(DarkGreen='#5fa83a',DarkRed='#b01e4e'))
MOD={}
def plante(n,pos,e,rot=0,pet=None):
    k=(n,pet)
    if k not in MOD:
        bpy.ops.wm.obj_import(filepath=D[n]);o=bpy.context.selected_objects[0];o.rotation_euler=(math.pi/2,0,0);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(rotation=True)
        for sl in o.material_slots:
            b=sl.material.name.split('.')[0];c=CO[n.split('_')[0]].get(b,'#4a9831')
            if b=='Cyan' and pet:c=pet
            sl.material=O.mat('p',c,.7)
        o.hide_render=True;MOD[k]=o
    o=bpy.data.objects.new('i',MOD[k].data);S.collection.objects.link(o);o.location=pos;o.scale=(e,)*3;o.rotation_euler=(0,0,rot);return o
def image(nom,f,ech,rug=.9):
    m=bpy.data.materials.new(nom);m.use_nodes=True;N,K=m.node_tree.nodes,m.node_tree.links;t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(J+'dl/tx/'+f+'.jpg');t.projection='BOX';t.projection_blend=.2
    c=N.new('ShaderNodeTexCoord');p=N.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(ech,)*3;K.new(c.outputs['Object'],p.inputs[0]);K.new(p.outputs[0],t.inputs[0]);b=N['Principled BSDF'];K.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rug
    d=N.new('ShaderNodeBump');d.inputs['Strength'].default_value=.6;d.inputs['Distance'].default_value=.04;K.new(t.outputs[0],d.inputs['Height']);K.new(d.outputs[0],b.inputs['Normal']);return m
terre=image('terre','farm_soil',.7);bois=O.bois('bois','#c98a4e','#b87a42',.25)
PET=['#f0408f','#ffc020','#8a5ae8','#ff6a3a']
TA=dict(Lettuce=.5,Carrot=.66,Tomato=.55,Flower=.85,Beet=.6,Pumpkin=.5);HA=dict(Carrot=.06,Beet=.0)
def rang(esp,x0,x1,y0,y1,pas,st=4):
    nx,ny=max(1,round((x1-x0)/pas)),max(1,round((y1-y0)/pas));e=TA[esp]
    for i in range(nx):
        for j in range(ny):
            f=e*random.uniform(.9,1.12);plante(f'{esp}_{st}',(x0+(x1-x0)*(i+.5)/nx+random.uniform(-.04,.04),y0+(y1-y0)*(j+.5)/ny+random.uniform(-.04,.04),HA.get(esp,.02)*f),f,random.uniform(0,6.3),random.choice(PET) if esp=='Flower' else None)
def bac(x0,x1,y0,y1,h=.32):
    O.boite(((x0+x1)/2,(y0+y1)/2,-h/2-.02),(x1-x0,y1-y0,h),terre,.0)
    for y in(y0-.05,y1+.05):O.boite(((x0+x1)/2,y,-h/2+.04),(x1-x0+.2,.1,h+.08),bois,.02)
    for x in(x0-.05,x1+.05):o=O.boite((x,(y0+y1)/2,-h/2+.04),(y1-y0,.1,h+.08),bois,.02,(0,0,math.pi/2))
def camera(pos,vers,foc=None,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=pos;o.rotation_euler=(Vector(vers)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    else:c.lens=foc
def ambiance(ciel,f,sol,rot):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=O.lin(ciel);b.inputs[1].default_value=f
    s=bpy.data.lights.new('s','SUN');s.energy=sol;s.angle=.06;s.color=(1,.93,.8);o=bpy.data.objects.new('s',s);o.rotation_euler=[math.radians(a) for a in rot];S.collection.objects.link(o)
def rendu(f,l,h,transp):
    R_=S.render;R_.engine='CYCLES';R_.resolution_x=l;R_.resolution_y=h;R_.film_transparent=transp;R_.image_settings.file_format='PNG';R_.image_settings.color_mode='RGBA' if transp else 'RGB';S.cycles.samples=ECH;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.view_settings.view_transform='Standard';R_.use_persistent_data=True;R_.filepath=f;bpy.ops.render.render(write_still=True)
if quoi=='hero':
    # vue de haut : un grand carré de jardin partagé en parcelles inégales
    herbe=O.tachete('herbe','#4d8a34','#649c3e',1.4);O.boite((0,0,-.42),(40,30,.1),herbe,0)
    bac(-4.6,-1.5,-1.9,1.9);bac(-1,2.1,.3,1.9);bac(-1,2.1,-1.9,-.3);bac(2.6,6.8,-1.9,1.9)
    rang('Lettuce',-4.5,-3.1,-1.8,1.8,.62);rang('Carrot',-3,-1.6,-1.8,1.8,.45)
    rang('Flower',-.95,2.05,.35,1.85,.34);rang('Tomato',-.95,.5,-1.85,-.35,.5);rang('Beet',.6,2.05,-1.85,-.35,.5,4)
    rang('Lettuce',2.7,4,-1.8,1.8,.62);rang('Flower',4.1,5.3,-1.8,1.8,.34);rang('Carrot',5.4,6.7,-1.8,1.8,.45)
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=J+'dl/wc/w.gltf');n=[o for o in bpy.data.objects if o not in av]
    g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in n:
        if o.parent is None:o.parent=g
    g.location=(-5.6,-.3,-.37);g.scale=(3.2,)*3;g.rotation_euler=(0,0,2.2)
    ambiance('#cfe4f5',.7,4,(42,8,40));camera((1.0,-9.5,9.6),(1.0,-.15,0),44);rendu(J+'r/hero.png',L,int(L*.3),False)
else:
    ambiance('#e6eef5',.9,3.6,(45,5,35));camera((0,-6,4.2),(0,0,.42),ortho=1.75)
    for nom,mo,e,z in [('0',None,1,0),('1','Lettuce_2',1.15,.1)]+[(f'2{i}',m,e,z) for i,(m,e,z) in enumerate([('Lettuce_4',1.15,.15),('Carrot_4',1.15,.3),('Flower_4',1.35,.1),('Beet_4',1.1,.25),('Tomato_4',.72,.1),('Pumpkin_4',.85,.12)])]:
        av=set(bpy.data.objects)
        O.boule((0,0,0),.62,terre,(1,1,.3))
        if mo:o=plante(mo,(0,0,z),e,.6);o.name='x'
        rendu(J+f'r/i{nom}.png',L,L,True)
        for o in [o for o in bpy.data.objects if o not in av and not o.hide_render]:bpy.data.objects.remove(o)
