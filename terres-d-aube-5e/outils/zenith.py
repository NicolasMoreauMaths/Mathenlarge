# Compose la même cour, soixante ans plus tard : Zénith, sous la nuit. Mêmes sorties que outils/decor.py.
# python zenith.py <nuit|donnees|plan> <points par mètre> <échantillons> [x0 y0 x1 y1]
import sys,json;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np;from mathutils import Matrix
quoi,ppm,ech=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);bord=[float(x) for x in sys.argv[4:8]];AVEC=os.environ.get('AVEC','')
D=json.load(open(S+'/cinq/zones/zenith/carte.json'));K=D['cadre'];X0,X1,Y0,Y1=K['ouest'],K['est'],K['sud'],K['nord'];s=neuve();rng=np.random.default_rng(5)
CYAN,ROSE,VIOLET,BLEU=lin('#2fe0ff'),lin('#ff3fb4'),lin('#8a5bff'),lin('#4f86ff')
TEX=S+'/src/handpainted-style-textures-3_0/'
def peinte(nom,img,ech_,clair=1,sat=1,teinte=None,rug=.8,part=.85,metal=0):
    z=bpy.data.materials.get(nom)
    if z:return z
    z=bpy.data.materials.new(nom);z.use_nodes=True;N,L=z.node_tree.nodes,z.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img if img[0]=='/' else TEX+img,check_existing=True);t.projection='BOX';t.projection_blend=.2;g=N.new('ShaderNodeNewGeometry');v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=ech_;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0])
    h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=clair;L.new(t.outputs[0],h.inputs['Color']);so=h.outputs[0]
    if teinte:
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=part;L.new(so,x.inputs[6]);x.inputs[7].default_value=(*lin(teinte),1);so=x.outputs[2]
    L.new(so,b.inputs['Base Color']);return z
def neon(nom,c,f):
    z=bpy.data.materials.get(nom)
    if not z:z=bpy.data.materials.new(nom);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=f
    return z
BRIQUE=next((os.path.join(d,f) for d,_,F in os.walk(S+'/src/medieval_village_megakitstandard') for f in F if 'UnevenBrick' in f and 'BaseColor' in f),None) or next((os.path.join(d,f) for d,_,F in os.walk(S+'/src/medieval_village_megakitstandard') for f in F if 'Brick' in f and f.endswith('.png') and 'ormal' not in f and 'ORM' not in f),None)
PIECES={}
def charger(n,q):
    f,h,r=q[0],q[1],q[2];op=q[3] if len(q)>3 else {};av=set(s.objects);p=S+'/'+f;(bpy.ops.import_scene.fbx if p.lower().endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=p);ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update()
    M=[o for o in ne if o.type=='MESH' and not o.name.startswith('Icosphere')];P=np.array([o.matrix_world@Vector(c) for o in M for c in o.bound_box]);a,b=P.min(0),P.max(0)
    T=Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(h/(b[2]-a[2]),4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
    if op.get('bas'):T=Matrix.Diagonal((1,1,op['bas'],1))@T # un rayonnage bas : même largeur, moins haut
    for z in{sl.material for o in M for sl in o.material_slots if sl.material}:
        if z.get('vu'):continue
        z['vu']=1;N,L=z.node_tree.nodes,z.node_tree.links;bs=next((x for x in N if x.type=='BSDF_PRINCIPLED'),None)
        if not bs:continue
        if not bs.inputs['Alpha'].links:bs.inputs['Alpha'].default_value=1
        l=bs.inputs['Base Color'].links
        if op.get('ville') and l: # immeubles : les vitres bleues s'allument, les murs s'assombrissent
            so=l[0].from_socket;sep=N.new('ShaderNodeSeparateColor');L.new(so,sep.inputs[0]);d=N.new('ShaderNodeMath');d.operation='SUBTRACT';L.new(sep.outputs[2],d.inputs[0]);L.new(sep.outputs[0],d.inputs[1]);mr=N.new('ShaderNodeMapRange');L.new(d.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.2;mr.inputs[2].default_value=.32
            g=N.new('ShaderNodeNewGeometry');sn=N.new('ShaderNodeVectorMath');sn.operation='SNAP';sn.inputs[1].default_value=(1.1,1.1,.9);L.new(g.outputs['Position'],sn.inputs[0]);wn=N.new('ShaderNodeTexWhiteNoise');L.new(sn.outputs[0],wn.inputs[0]);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.interpolation='CONSTANT';L.new(wn.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].color=(0.002,.006,.02,1);e[1].position=.42;e[1].color=(*BLEU,1)
            for po,c in((.62,CYAN),(.78,VIOLET),(.92,ROSE)):q_=e.new(po);q_.color=(*c,1)
            mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';L.new(mr.outputs[0],mm.inputs[0]);mm.inputs[1].default_value=2.4;L.new(cr.outputs[0],bs.inputs['Emission Color']);L.new(mm.outputs[0],bs.inputs['Emission Strength'])
            x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(so,x.inputs[6]);x.inputs[7].default_value=(.20,.21,.33,1);L.new(x.outputs[2],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.5
        else:
            c=tuple(bs.inputs['Base Color'].default_value)[:3] if not l else None
            orange=(c and c[0]>c[2]*1.7 and c[0]>.12)
            if orange: # les filets orange des kits deviennent des néons ; à Zénith, rien n'est jaune
                k=op.get('neon','cyan');col={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[k];y=z.copy();y.name=z.name+'_'+k;y['vu']=1;bb=next(x for x in y.node_tree.nodes if x.type=='BSDF_PRINCIPLED');bb.inputs['Base Color'].default_value=(*col,1);bb.inputs['Emission Color'].default_value=(*col,1);bb.inputs['Emission Strength'].default_value=op.get('eclat',2.2)
                z['remplace']=y.name
            elif l:
                so=l[0].from_socket;h=N.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=op.get('nuance',[.5,.8,.5]);L.new(so,h.inputs['Color']);L.new(h.outputs[0],bs.inputs['Base Color'])
                if op.get('allume'): # la partie orange de la palette (kit station) s'allume
                    col={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[op['allume']];sep=N.new('ShaderNodeSeparateColor');L.new(so,sep.inputs[0]);d=N.new('ShaderNodeMath');d.operation='SUBTRACT';L.new(sep.outputs[0],d.inputs[0]);L.new(sep.outputs[2],d.inputs[1]);mr=N.new('ShaderNodeMapRange');L.new(d.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.15;mr.inputs[2].default_value=.3;mr.inputs[4].default_value=1.8
                    x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(mr.outputs[0],x.inputs[0]);L.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*col,1);L.new(x.outputs[2],bs.inputs['Base Color']);bs.inputs['Emission Color'].default_value=(*col,1);L.new(mr.outputs[0],bs.inputs['Emission Strength'])
            else:
                v=op.get('clarte',.42);bs.inputs['Base Color'].default_value=(c[0]*v,c[1]*v*1.02,c[2]*v*1.22,1);bs.inputs['Roughness'].default_value=.45;bs.inputs['Metallic'].default_value=.35
    for o in M:
        for sl in o.material_slots:
            r_=sl.material and sl.material.get('remplace')
            if r_:sl.material=bpy.data.materials[r_]
        if op.get('matiere'):
            z={'pierre':lambda:peinte('vieille_pierre',BRIQUE,.31,.8,.45,'#7f8cb8'),'pierre_claire':lambda:peinte('vieille_pierre_c',BRIQUE,.31,1.0,.3,'#8c9ac8'),'statue':lambda:peinte('statue_verdie','hp_01.png',.5,1.2,0,'#6f9a96'),'fer':lambda:peinte('fer','hp_01.png',.5,.8,0,'#4a5478',.4,1,.5),'bois':lambda:peinte('bois_mort','hp_01.png',.5,.9,.3,'#6a6070')}[op['matiere']]()
            o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(z)
            for f_ in o.data.polygons:f_.material_index=0
    PIECES[n]=[(o,T@o.matrix_world.copy()) for o in M]
for n,q in D['modeles'].items():charger(n,q)
for o in list(s.objects):bpy.data.collections.new('h') if 0 else [c.objects.unlink(o) for c in list(o.users_collection)]
def poser(n,x,y,r=0,e=1,z=0,penche=None,idx=5):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@(Matrix.Rotation(math.radians(penche),4,'Y') if penche else Matrix())@Matrix.Scale(e,4)
    for o,m in PIECES[n]:
        c=bpy.data.objects.new(n,o.data);c.matrix_world=M@m;s.collection.objects.link(c);c.pass_index=idx
        for i,sl in enumerate(o.material_slots):
            if sl.link=='OBJECT':c.material_slots[i].link='OBJECT';c.material_slots[i].material=sl.material
def boite(x0,y0,z0,x1,y1,z1,mat,idx=5):
    me=bpy.data.meshes.new('b');V=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];me.from_pydata(V,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(mat);o=bpy.data.objects.new('b',me);s.collection.objects.link(o);o.pass_index=idx;return o
def lampe(x,y,z,c,f,r=.25):
    l=bpy.data.lights.new('l','POINT');l.energy=f;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z);s.collection.objects.link(o)
# --- le sol : de vieux pavés et des plaques, mouillés par la pluie ---
sol=bpy.data.meshes.new('sol');sol.from_pydata([(X0-30,Y0-30,0),(X1+30,Y0-30,0),(X1+30,Y1+60,0),(X0-30,Y1+60,0)],[],[(0,1,2,3)]);z=peinte('sol',BRIQUE,.2,.75,.25,'#5d6796',.5,1);N,L=z.node_tree.nodes,z.node_tree.links;b=N['Principled BSDF']
no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.34;no.inputs['Detail'].default_value=3;g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],no.inputs['Vector']);cr=N.new('ShaderNodeMapRange');L.new(no.outputs[0],cr.inputs[0]);cr.inputs[1].default_value=.46;cr.inputs[2].default_value=.56;cr.inputs[3].default_value=.62;cr.inputs[4].default_value=.06;L.new(cr.outputs[0],b.inputs['Roughness']);b.inputs['Specular IOR Level'].default_value=.7
sol.materials.append(z);o=bpy.data.objects.new('sol',sol);s.collection.objects.link(o);o.pass_index=1
for d in D['dalles']: # plaques de sol
    n,x0,y0,nx,ny,pas=d
    for i in range(nx):
        for j in range(ny):poser(n,x0+i*pas,y0+j*pas,0,1,-.06,idx=1)
for r in D['remparts']:
    (xa,y),(xb,_)=r['de'],r['a'];lon=abs(xa-xb);larg=max((o.matrix_world,0)[1] for o,_ in PIECES['Mur']) or 0
    P=np.array([m@Vector(c) for o,m in PIECES['Mur'] for c in o.bound_box]);w=P[:,0].max()-P[:,0].min();n=max(1,round(lon/w))
    for i in range(n):poser('Mur',min(xa,xb)+(i+.5)*lon/n,y)
for q in D['objets']+D['fermetures'].get(AVEC,{}).get('objets',[]):poser(q[0],q[1],q[2],q[3],q[4],q[6] if len(q)>6 else 0,q[7] if len(q)>7 else None)
for x0,y0,z0,x1,y1,z1,c in D['neons']+D['fermetures'].get(AVEC,{}).get('neons',[]):boite(x0,y0,z0,x1,y1,z1,neon('n_'+c,{'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[c],5))
for x,y,z_,c,f in D['lampes']:lampe(x,y,z_,{'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU,'blanc':lin('#cfe0ff')}[c],f)
# les baies de données : un fond sombre et des voyants par centaines
LED=[neon('led_'+k,c,f) for k,c,f in(('c',CYAN,3),('r',ROSE,3),('b',BLEU,2.4),('e',lin('#0d1838'),.3))];dos=peinte('dos_baie','hp_01.png',.5,.6,0,'#2b3866',.4,1)
for x,y,n in D['baies']:
    for i in range(n):
        cx=x+i*2.08;boite(cx-.86,y-.36,.1,cx+.86,y+.34,1.02,dos)
        for zz in np.arange(.2,.95,.15): # la façade
            for u in np.arange(-.78,.78,.115):
                if rng.random()<.62:boite(cx+u,y-.41,zz,cx+u+.07,y-.35,zz+.06,LED[rng.choice(4,p=[.42,.1,.28,.2])])
        for v in(-.18,.12): # le dessus, que la caméra voit autant
            for u in np.arange(-.72,.72,.16):
                if rng.random()<.3:boite(cx+u,y+v,1.01,cx+u+.08,y+v+.05,1.05,LED[rng.choice(4,p=[.5,.1,.4,0])])
soleil(s,lin('#8fa6ff'),1.25,-118,52,.4);fond(s,lin('#3a4a92'),.95)
if quoi=='plan':
    p=.25;xs,ys=np.arange(X0,X1,p)+p/2,np.arange(Y0,Y1,p)+p/2;X,Y=np.meshgrid(xs,ys);q=D['marche'];ok=(X>q['ouest'])&(X<q['est'])&(Y>q['sud'])&(Y<q['nord'])
    for x0,y0,x1,y1 in D['bloque']:ok&=~((X>x0-.3)&(X<x1+.3)&(Y>y0-.3)&(Y<y1+.3))
    vue=np.zeros(X.shape,bool)
    for x0,y0,x1,y1 in D['cachettes']:vue|=(X>x0)&(X<x1)&(Y>y0)&(Y<y1)
    json.dump({'pas':p,'grille':[''.join('1' if v else '0' for v in r) for r in ok],'opaque':[''.join('1' if v else '0' for v in r) for r in vue],'lampes':[],'fumees':[]},open(S+'/cinq/zones/zenith/plan.json','w'));print('marche',ok.mean(),ok.shape);sys.exit()
W,HT=round((X1-X0)*ppm),round((Y1-Y0)*ppm*math.sin(ELEV));camera(s,(X0+X1)/2,(Y0+Y1)/2,0,W,HT,ppm);r=s.render;s.cycles.samples=ech;r.film_transparent=False
if os.environ.get('COUPE'):sys.path.insert(0,S+'/atelier');import coupe;coupe.couper(s)
if bord:r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
sortie=S+f'/rendu/decor/zenith_{quoi}_{int(ppm)}'+('_%g_%g'%(bord[0],bord[1]) if bord else '')
if os.environ.get('COUPE'):sortie+='_coupe'
if quoi=='donnees':
    v=s.view_layers[0];v.use_pass_position=True;v.use_pass_object_index=True;v.use_pass_material_index=True;s.cycles.use_denoising=False;s.cycles.samples=1;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=0;s.cycles.pixel_filter_type='BOX';r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='32';r.filepath=sortie+'.exr'
else:r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.filepath=sortie+'.png'
import time;t=time.time();bpy.ops.render.render(write_still=True);print('RENDU',round(time.time()-t,1),r.filepath)
