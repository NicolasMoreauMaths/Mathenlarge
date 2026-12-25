# Photographie les objets que l'élève prend en main (défis, marché), un par un, sur fond transparent.
# python manip.py [nom…]  ->  jeu/images/manip/<nom>.webp. Un objet peut être composé de plusieurs modèles.
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np,json;from PIL import Image,ImageFilter;from mathutils import Matrix;from peinture import peindre
PR=S+'/src/fantasy_props_megakitstandard/Exports/glTF/';VI=S+'/src/medieval_village_megakitstandard/';NAT=S+'/src/stylized_nature_megakitstandard/glTF/'
CR=S+'/oga2/crops/Nature Crops Pack - Jan 2020/FBX/';FO=S+'/oga2/food2/Ultimate Food Pack - Oct 2019/FBX/';FI=S+'/oga2/fish/Animated Fish Pack by @Quaternius/FBX/';KF=S+'/oga2/food/Models/GLB format/'
HO=S+'/oga2/holiday/Models/GLB format/';CA=S+'/oga2/castle/Models/GLB format/'
def trouver(n):
    for d,e in((PR,'.gltf'),(NAT,'.gltf'),(CR,'.fbx'),(FO,'.fbx'),(FI,'.fbx'),(KF,'.glb'),(HO,'.glb'),(S+'/oga2/town/Models/GLB format/','.glb'),(CA,'.glb'),(S+'/oga7/pieces/','.glb'),(S+'/oga7/grave/Models/GLB format/','.glb'),(S+'/oga7/arena/Models/GLB format/','.glb'),(S+'/oga5/pirate/Models/GLB format/','.glb'),(S+'/oga5/watercraft/Models/GLB format/','.glb'),(S+'/oga4/mine_glb/','.glb'),(S+'/oga4/cristaux/','.glb')):
        if os.path.exists(d+n+e):return d+n+e
    import glob;return glob.glob(VI+'**/'+n+'.gltf',recursive=True)[0]
# nom : {el: hauteur de la caméra, t: taille de l'image, m: [[modèle, (x,y,z), (tourne x,y,z), hauteur voulue en mètres], …], eau: [(x,y,z,rayon)…], teinte}
O=json.load(open(S+'/atelier/manip.json'))
def charger(s,n):
    av=set(s.objects);f=trouver(n)
    (bpy.ops.import_scene.gltf if f.endswith(('.gltf','.glb')) else bpy.ops.import_scene.fbx)(filepath=f)
    for o in [o for o in s.objects if o not in av]:
        if o.name.startswith('Icosphere') or o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
    ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update()
    for m in bpy.data.materials:
        if m.use_nodes:
            for b in m.node_tree.nodes:
                if b.type=='BSDF_PRINCIPLED' and not b.inputs['Alpha'].links and 'verre_sablier' not in m.name:b.inputs['Alpha'].default_value=1
    return ne
def boite(L):
    P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];return Vector([min(p[i] for p in P) for i in range(3)]),Vector([max(p[i] for p in P) for i in range(3)])
os.makedirs(S+'/rendu/manip',exist_ok=True);os.makedirs(S+'/jeu/images/manip',exist_ok=True)
for n in sys.argv[1:] or O:
    d=O[n];s=neuve();s.cycles.samples=20;tout=[];K={}
    for mod,loc,rot,haut in d['m']:
        ne=charger(s,mod);lo,hi=boite(ne);axe=d.get('mesure',2);k=haut/((hi-lo)[axe] if not isinstance(haut,list) else 1) if not isinstance(haut,list) else 1
        E=Matrix.Diagonal((*( [haut[i]/max(1e-6,(hi-lo)[i]) for i in range(3)] if isinstance(haut,list) else [k]*3),1))
        M=Matrix.Translation(loc)@Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[1]),4,'Y')@Matrix.Rotation(math.radians(rot[0]),4,'X')@E@Matrix.Translation(-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)))
        for o in ne:
            if o.type!='MESH':continue
            w=M@o.matrix_world;o.modifiers.clear() if o.parent and o.parent.type=='ARMATURE' else None;o.parent=None;o.matrix_world=w
            if d.get('lisse',mod not in('FarmCrate_Empty',)) :
                for f in o.data.polygons:f.use_smooth=True
                if d.get('rond'):q=o.modifiers.new('r','SUBSURF');q.levels=q.render_levels=2
            tout.append(o)
    if d.get('sans_fond'): # une torche prise en main : on laisse au mur la plaque qui la tenait
        import bmesh
        for o in tout:
            b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);reste=set(b.verts);I=[]
            while reste:
                p=[reste.pop()];i=set(p)
                while p:
                    for e in p.pop().link_edges:
                        for v in e.verts:
                            if v in reste:reste.discard(v);i.add(v);p.append(v)
                I.append(i)
            y=lambda i:sum((o.matrix_world@v.co).y for v in i)/len(i);print('MORCEAUX',[(len(i),round(y(i),3)) for i in I]);ref=sorted(y(i) for i in I)[len(I)//2]
            bmesh.ops.delete(b,geom=list(set().union(*[i for i in I if y(i)>ref+.06] or [set()])),context='VERTS');b.to_mesh(o.data)
    for x,y,z,r in d.get('eau',[]):
        bpy.ops.mesh.primitive_circle_add(vertices=48,radius=r,fill_type='NGON',location=(x,y,z));o=bpy.context.object;M=bpy.data.materials.new('eau');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(d.get('eau_c','#2b86b4')),1);b.inputs['Roughness'].default_value=.12;b.inputs['Emission Color'].default_value=(*lin(d.get('eau_c','#2b86b4')),1);b.inputs['Emission Strength'].default_value=.06;o.data.materials.append(M);tout.append(o)
    for nom_m,c in d.get('couleurs',{}).items(): # une matière repeinte, ou pour tous : "*"
        for m in bpy.data.materials:
            if m.use_nodes and (nom_m=='*' or nom_m in m.name):
                for b in m.node_tree.nodes:
                    if b.type=='BSDF_PRINCIPLED':
                        for l in list(b.inputs['Base Color'].links):m.node_tree.links.remove(l)
                        b.inputs['Base Color'].default_value=(*lin(c),1)
    if d.get('lueur'): # un cristal : poli, et un peu de lumière au-dedans
        for m in bpy.data.materials:
            for b in(m.node_tree.nodes if m.use_nodes else []):
                if b.type=='BSDF_PRINCIPLED':b.inputs['Roughness'].default_value=.25;b.inputs['Emission Color'].default_value=b.inputs['Base Color'].default_value;b.inputs['Emission Strength'].default_value=d['lueur']
    if d.get('glace'): # de la glace taillée : des bleus fondus, un grain peint, les bords clairs
        z=bpy.data.materials.new('glace');z.use_nodes=True;N,L=z.node_tree.nodes,z.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.2
        g=N.new('ShaderNodeNewGeometry');t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/medieval_village_megakitstandard/Textures/T_UnevenBrick_BaseColor.png');t.projection='BOX';t.projection_blend=.2;v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=.42;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0]);h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=1.15;L.new(t.outputs[0],h.inputs['Color'])
        no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;L.new(g.outputs['Position'],no.inputs['Vector']);r=N.new('ShaderNodeValToRGB');L.new(no.outputs[0],r.inputs[0]);e=r.color_ramp.elements;e[0].position=.36;e[0].color=(*lin('#4f97d2'),1);e[1].position=.64;e[1].color=(*lin('#9fd4f2'),1)
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.7;L.new(r.outputs[0],x.inputs[6]);L.new(h.outputs[0],x.inputs[7]);se=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],se.inputs[0]);y=N.new('ShaderNodeMix');y.data_type='RGBA';L.new(se.outputs[2],y.inputs[0]);L.new(x.outputs[2],y.inputs[6]);y.inputs[7].default_value=(*lin('#f4faff'),1);L.new(y.outputs[2],b.inputs['Base Color'])
        for o in tout:
            o.data.materials.clear();o.data.materials.append(z);q=o.modifiers.new('b','BEVEL');q.width=d.get('bord',.045);q.segments=3
    if d.get('nuance'):
        for m in bpy.data.materials:
            for b in(list(m.node_tree.nodes) if m.use_nodes else []):
                if b.type=='BSDF_PRINCIPLED' and b.inputs['Base Color'].links:l=b.inputs['Base Color'].links[0].from_socket;h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=d['nuance'];m.node_tree.links.new(l,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color'])
    if d.get('dire'):print(n,[(m.name,[round(x,2) for x in next(b for b in m.node_tree.nodes if b.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value][:3]) for m in bpy.data.materials if m.use_nodes and m.users])
    if d.get('bouton'): # le haut du modèle dans une autre couleur : le bouton d'une fleur fermée
        bpy.context.view_layer.update();lo,hi=boite(tout);M=bpy.data.materials.new('bouton');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(d['bouton'][1]),1);b.inputs['Roughness'].default_value=.6
        for o in tout:
            o.data.materials.append(M);i=len(o.data.materials)-1
            for f in o.data.polygons:
                if (o.matrix_world@f.center).z>lo.z+d['bouton'][0]*(hi.z-lo.z):f.material_index=i
    bpy.context.view_layer.update();lo,hi=boite(tout);ce=(lo+hi)/2;D=(hi-lo).length;e=math.radians(d.get('el',20))
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=D*1.05;cd.clip_end=100;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=ce+Vector((0,-math.cos(e),math.sin(e)))*20;c.rotation_euler=(math.pi/2-e,0,0);s.camera=c
    soleil(s,(1,.93,.82),3.4,-128,48,.25);soleil(s,(.62,.78,1),2.2,58,30,.3);fond(s,(.86,.88,1),.8)
    t=d.get('t',320);s.render.resolution_x=s.render.resolution_y=min(1600,t*2);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/manip/{n}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);rgb=np.clip(rgb*1.08,0,1)**.92;l=(rgb@np.array([.3,.59,.11],np.float32))[...,None];rgb=np.clip(l+(rgb-l)*d.get('vif',1.08),0,1)
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));im.thumbnail((t,t),Image.LANCZOS);im.save(S+f'/jeu/images/manip/{n}.webp',quality=90);print('OBJET',n,im.size,flush=True)
