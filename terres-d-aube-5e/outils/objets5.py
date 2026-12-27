# Les objets que l'on manipule dans l'essai : cadenas, serrure, goupille, crochet, montre, coffre, plans, fleur, dalles.  python objets5.py nom…
import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
from mathutils import Matrix
import numpy as np;from PIL import Image;from peinture import peindre
O=S+'/cinq/oga/';PR=S+'/src/fantasy_props_megakitstandard/Exports/glTF/';NAT=S+'/src/stylized_nature_megakitstandard/glTF/';SF=S+'/cyb/scifi/Ultimate Modular Sci-Fi - Feb 2021/FBX/';SO=S+'/essai5/images/objets/';os.makedirs(SO,exist_ok=True)
CYAN,ROSE=lin('#2fe0ff'),lin('#ff3fb4');POL=None
def mat(n,c,r=.5,m=0,e=0,ec=None):
    z=bpy.data.materials.new(n);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Emission Color'].default_value=(*(ec or c),1);b.inputs['Emission Strength'].default_value=e;return z
def blend(f,noms=None):
    with bpy.data.libraries.load(f) as (a,b):b.objects=[o for o in a.objects if noms is None or o in noms]
    for o in b.objects:bpy.context.scene.collection.objects.link(o)
    return b.objects
def glb(f):
    av=set(bpy.data.objects);(bpy.ops.wm.obj_import if f.endswith('obj') else bpy.ops.import_scene.fbx if f.lower().endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=f)
    for o in list(bpy.data.objects):
        if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
    for z in bpy.data.materials:
        if z.use_nodes:
            for b in z.node_tree.nodes:
                if b.type=='BSDF_PRINCIPLED' and not b.inputs['Alpha'].links:b.inputs['Alpha'].default_value=1
    bpy.context.view_layer.update();return [o for o in bpy.data.objects if o not in av]
def pivot(L,ech=1,rot=(0,0,0),ou=(0,0,0)):
    s=bpy.context.scene;p=bpy.data.objects.new('p',None);s.collection.objects.link(p);M=[o for o in L if o.type=='MESH'];P=[o.matrix_world@Vector(c) for o in M for c in o.bound_box];a=[min(q[k] for q in P) for k in range(3)];b=[max(q[k] for q in P) for k in range(3)]
    for o in L:
        if o.parent is None:o.parent=p;o.matrix_parent_inverse=Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-(a[2]+b[2])/2))
    p.scale=(ech,)*3;p.rotation_euler=[math.radians(r) for r in rot];p.location=ou;p['h']=b[2]-a[2];p['l']=b[0]-a[0];bpy.context.view_layer.update();return p
def cam(d,ech,px,py,roule=0,vise=(0,0,0)):
    s=bpy.context.scene;cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=ech;cd.clip_end=100;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);d=Vector(d).normalized();c.location=Vector(vise)+d*20;c.matrix_world=Matrix.Translation(c.location)@(-d).to_track_quat('-Z','Y').to_matrix().to_4x4()@Matrix.Rotation(math.radians(roule),4,'Z');s.camera=c;s.render.resolution_x=px;s.render.resolution_y=py
def jour():s=bpy.context.scene;soleil(s,(1,.94,.84),3.2,-128,48,.25);soleil(s,(.62,.78,1),2,58,30,.3);fond(s,(.86,.9,1),.8)
def nuit():s=bpy.context.scene;soleil(s,(.75,.86,1),2.8,-128,48,.25);soleil(s,lin('#ff5fc0'),1.8,40,20,.3);fond(s,(.45,.58,1),.7)
def sortir(n,t=None,rogne=True,vif=1.06,ton=None):
    s=bpy.context.scene;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/obj5/{n}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True);im=Image.open(f).convert('RGBA')
    if rogne:im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
    a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);rgb=np.clip(rgb*vif,0,1)**.92
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8))
    if t:im.thumbnail((t,t),Image.LANCZOS)
    im.save(SO+n+'.webp',quality=90);print('OBJET',n,im.size,flush=True)
def texte(t,taille,z,ou,rot=(0,0,0),relief=.02):
    global POL
    POL=bpy.data.fonts.load(S+'/cinq/pol/fredoka.ttf',check_existing=True);c=bpy.data.curves.new('t','FONT');c.body=t;c.font=POL;c.size=taille;c.align_x=c.align_y='CENTER';c.extrude=relief;c.bevel_depth=relief*.3;c.materials.append(z);o=bpy.data.objects.new('t',c);o.location=ou;o.rotation_euler=[math.radians(r) for r in rot];bpy.context.scene.collection.objects.link(o);return o
def s_(e=48):s=neuve();s.cycles.samples=e;s.render.threads_mode='FIXED';s.render.threads=2;return s
for n in sys.argv[1:]:
    global_=None;POL=None
    if n=='cadenas': # le corps, puis les dix positions des quatre molettes
        s=s_(24);s.render.threads=int(os.environ.get('FILS','2'));L=blend(O+'s_code/padlock.blend');jour()
        for z,c,r,m in(('DarkGray','#6b5a48',.5,.5),('LightDarkGray','#2a2622',.4,.3),('DarkLightGray','#8a7356',.45,.6),('LightGray','#a48c68',.4,.6),('LightMetal','#c9b79a',.28,.8),('White','#fff4da',.5,0)):
            for q in bpy.data.materials:
                if q.name==z:q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
        bpy.context.view_layer.update();W=[o for o in L if o.name.startswith('Wheel')];cam((0,-1,0),3.7,1110,330,90,(0,0,.5))
        base=[o.matrix_world.copy() for o in W]
        for k in (map(int,os.environ['K'].split(',')) if 'K' in os.environ else range(10)):
            for o,b in zip(W,base):c=b.translation;o.matrix_world=Matrix.Translation(c)@Matrix.Rotation(math.radians(36*k),4,'Z')@Matrix.Translation(-c)@b
            bpy.context.view_layer.update();sortir(f'cadenas_{k}',None,False)
    if n in('serrure','cle'):
        s=s_();L=blend(O+'s_ancienne/l.blend',['lock' if n=='serrure' else 'key'])
        for q in bpy.data.materials:
            q.use_nodes=True;t=q.node_tree;b=t.nodes.get('Principled BSDF')
            if not b:continue
            im=next((i for i in bpy.data.images if i.name.startswith('tstxt.jpg')),None);x=t.nodes.new('ShaderNodeTexImage');x.image=im;h=t.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.55;h.inputs['Value'].default_value=1.5;t.links.new(x.outputs[0],h.inputs['Color'])
            for l in list(b.inputs['Base Color'].links):t.links.remove(l)
            t.links.new(h.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.5;b.inputs['Metallic'].default_value=.45
        nuit() if n=='serrure' else jour();p=pivot(L,1,(0,0,0))
        if n=='serrure':cam((1,-.1,0),2.8,900,900)
        else:cam((0,-1,.1),1.2,700,700,35)
        sortir(n,900 if n=='serrure' else 260)
    if n in('goupille','goupille_ok'):
        s=s_();L=glb(SF+'Props_Vessel_Tall.fbx')
        for z in bpy.data.materials:
            for b in z.node_tree.nodes:
                if b.type=='BSDF_PRINCIPLED':
                    c=b.inputs['Base Color'].default_value
                    if c[0]>c[2]*1.7 and c[0]>.12:k=ROSE if n=='goupille' else CYAN;b.inputs['Base Color'].default_value=(*k,1);b.inputs['Emission Color'].default_value=(*k,1);b.inputs['Emission Strength'].default_value=1.8
                    else:v=c[0]*.75;b.inputs['Base Color'].default_value=(v*.85,v*.92,v*1.1,1);b.inputs['Metallic'].default_value=.4;b.inputs['Roughness'].default_value=.35
        nuit();pivot(L);cam((0,-1,.12),1.15,500,500);sortir(n,360)
    if n=='crochet':
        s=s_();L=glb(PR+'Key_Metal.gltf');nuit();pivot(L,1,(90,0,0));P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];e=max((max(q[k] for q in P)-min(q[k] for q in P)) for k in(0,2));cam((0,-1,0),e*1.1,600,600);sortir(n,300)
    if n in('montre','aiguille'):
        s=s_(64);L=blend(O+'s_horloge/c.blend')
        for o in list(L):
            if ('Hand' in o.name or o.name=='gears')!=(n=='aiguille') or (n=='aiguille' and o.name!='bigHand'):bpy.data.objects.remove(o)
        L=[o for o in bpy.data.objects if o.type=='MESH'];Z={'cadre':mat('cadre',lin('#5b6796'),.3,.7),'fond':mat('fond_montre',lin('#0b1230'),.25,.1),'trait':mat('trait',CYAN,.4,0,1.6),'aig':mat('aig',ROSE,.4,0,1.5),'txt':mat('txt',lin('#cfe6ff'),.5,0,.8)}
        for o in L:o.data.materials.clear();o.data.materials.append(Z['aig'] if n=='aiguille' else Z['cadre'] if o.name=='clock' else Z['fond'] if o.name=='clockFace' else Z['trait'])
        for o in L:
            for f in o.data.polygons:f.material_index=0
        bpy.context.view_layer.update();nuit();P=[o.matrix_world@Vector(c) for o in L for c in o.bound_box];ce=[(min(q[k] for q in P)+max(q[k] for q in P))/2 for k in range(3)];print(n,ce,[round(min(q[k] for q in P),3) for k in range(3)],[round(max(q[k] for q in P),3) for k in range(3)])
        if n=='montre':
            y=min(q[1] for q in P)
            for i in range(12):
                a=math.radians(90-30*(i+1));texte(str(5*(i+1)),.026,Z['txt'],(ce[0]+.088*math.cos(a),y-.002,ce[2]+.088*math.sin(a)),(90,0,0),.0008)
            cam((0,-1,0),.42,900,900,0,(ce[0],0,ce[2]));sortir(n,900)
        else:
            o=L[0];o.rotation_mode='XYZ';o.rotation_euler=(math.pi/2,0,0);o.location=(0,0,0);o.scale=(.2,.34,.2);M=np.array([v.co[:] for v in o.data.vertices]);print('aig',M.min(0),M.max(0));cam((0,-1,0),.42,900,900,0,(0,0,0));sortir(n,None,False)
    if n in('coffre','coffre_ouvert','coffre_vieux','coffre_vieux_ouvert'):
        s=s_();L=glb(PR+'Chest_Wood.gltf');vieux='vieux' in n
        if 'ouvert' in n:
            for o in L:
                print(o.name,o.type,[round(v,2) for v in o.dimensions],[round(v,2) for v in o.location])
                if 'lid' in o.name.lower() or 'top' in o.name.lower():o.rotation_mode='XYZ';o.rotation_euler[0]-=math.radians(105)
        if vieux:
            for z in bpy.data.materials:
                b=next((x for x in z.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
                if b and b.inputs['Base Color'].links:
                    l=b.inputs['Base Color'].links[0].from_socket;h=z.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.5;h.inputs['Value'].default_value=.75;z.node_tree.links.new(l,h.inputs['Color']);z.node_tree.links.new(h.outputs[0],b.inputs['Base Color'])
        nuit() if vieux else jour();p=pivot(L,1);e=max(p['l'],p['h'])*1.9;cam((.0,-1,.62),e,800,800);sortir(n,420)
    if n in('fleur','plans','passe','radio','note'):
        s=s_();f={'fleur':NAT+'Flower_4_Single.gltf','plans':PR+'Scroll_1.gltf','passe':PR+'Key_Gold.gltf','radio':S+'/oga9/kenney/Models/radio.obj','note':PR+'Scroll_2.gltf'}[n];L=glb(f)
        if n=='fleur':
            for z in bpy.data.materials:
                b=next((x for x in z.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
                if b and b.inputs['Base Color'].links:print(z.name)
        jour();p=pivot(L,1,{'fleur':(0,0,20),'plans':(0,0,30),'passe':(0,0,40),'radio':(0,0,-24),'note':(0,0,-20)}[n]);P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];e=max((max(q[k] for q in P)-min(q[k] for q in P)) for k in range(3));el={'fleur':.5,'plans':1.2,'passe':1.4,'radio':.4,'note':1.2}[n];cam((0,-1,el),e*1.5,700,700);sortir(n,360)
    if n=='dalles': # les pavés gravés du duel, de −5 à +5, vus comme le décor
        for v in range(-5,6):
            s=s_(40);L=glb(S+'/oga2/holiday/Models/GLB format/floor-stone.glb');p=pivot(L);l=p['l'];p.scale=(.84/l,.84/l,.84/l*.8)
            c={-1:'#d8574a',0:'#fffaf0',1:'#f0b030'}[(v>0)-(v<0)];texte(('+' if v>0 else '−' if v<0 else '')+str(abs(v)),.56,mat('g',lin(c),.6,0,.25),(0,-.02,p['h']*p.scale[2]/2+.004),(0,0,0),.012)
            soleil(s,(1,.94,.84),3.0,-128,40,.05);fond(s,(.8,.88,1),.8);cam((0,-1,1),1,240,240);sortir(f'dalle_{v}',None,False)
