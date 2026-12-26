# Habille les personnages, les anime et les photographie sous 8 angles.
# python persos.py <nom> [geste:images:directions ...]
import sys,json;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np,colorsys
Z=int(os.environ.get('ZOOM','1'));PPM=100*Z;  # ZOOM=4 : grands portraits pour les dialogues
REF=S+'/ref/terres-d-aube-nouvelle/contenu/'
P=json.load(open(REF+'personnages.json'));F=json.load(open(REF+'familiers.json'))['familiers']
# Cheveux auburn : de dos, l'héroïne ne doit pas paraître chauve.
P['teintes']['auburn']=[[0,40,0,.62,14,1.55,.7]];P['personnages']['heros_fille']['tete']=['Rogue_Head','auburn']
# Garçon : un roux soutenu, bien distinct de la peau.
P['teintes']['cuivre']=[[30,60,0,1,15,1.05,.45]];P['personnages']['heros_garcon']['tete']=['Knight_Head','cuivre']
for _f in('gens_halle','gens_route2','gens_grotte','gens_montrempart','gens_givrepic','gens_mirelac','gens_sablier','gens_sanctuaire','gens_routes','gens_maisons','gens_defis','gens_cinq','gens_aube5','gens_ch3','gens_ch4','gens_ch5','gens_voyage','gens_ch7'):
    _g=json.load(open(S+f'/atelier/{_f}.json'));P['teintes'].update(_g['teintes']);P['personnages'].update(_g['personnages']);F.update(_g.get('familiers',{}))
nom=sys.argv[1];gestes=[a.split(':') for a in sys.argv[2:]]
s=neuve();s.cycles.samples=int(os.environ.get('ECHANT','40'))
humain=nom in P['personnages']
MONSTRE=json.load(open(S+'/atelier/monstres.json')).get(nom)
if not MONSTRE:bpy.ops.import_scene.gltf(filepath=S+f'/src/glb/{"humains" if humain else nom}.glb')
for o in list(s.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
def teinter(im,R):
    n=im.copy();n.name=im.name+'_t';a=np.array(im.pixels[:]).reshape(-1,4);r,g,b=a[:,0].copy(),a[:,1].copy(),a[:,2].copy()
    mx=a[:,:3].max(1);mn=a[:,:3].min(1);l=(mx+mn)/2;d=mx-mn;d0=np.where(d==0,1,d)
    h=np.where(mx==r,((g-b)/d0)%6,np.where(mx==g,(b-r)/d0+2,(r-g)/d0+4))*60;h=np.where(d==0,0,h);sa=np.where(d==0,0,d/np.maximum(1e-6,1-abs(2*l-1)))
    fait=np.zeros(len(a),bool)
    for h0,h1,l0,l1,t,ks,kl in R:
        m=(h>=h0)&(h<=h1)&(l>=l0)&(l<=l1)&~fait;fait|=m
        H=np.where(m,(t if t is not None else h),h);A=np.clip(sa*ks,0,1);L=np.clip(l*kl,0,.97)
        c=(1-abs(2*L-1))*A;x=c*(1-abs((H/60)%2-1));z=L-c/2;k=(H//60).astype(int)%6
        T=np.stack([np.choose(k,[c,x,0*c,0*c,x,c]),np.choose(k,[x,c,c,x,0*c,0*c]),np.choose(k,[0*c,0*c,x,c,c,x])],1)+z[:,None]
        a[m,:3]=T[m]
    n.pixels[:]=a.ravel().tolist();n.update();return n
def matiere(m,teinte,cache={}):
    k=(m.name,teinte)
    if k in cache:return cache[k]
    im=next(x.image for x in m.node_tree.nodes if x.type=='TEX_IMAGE')
    if teinte: im=teinter(im,P['teintes'][teinte])
    n=bpy.data.materials.new(m.name+str(teinte));n.use_nodes=True;t=n.node_tree;b=t.nodes['Principled BSDF'];x=t.nodes.new('ShaderNodeTexImage');x.image=im
    t.links.new(x.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.25
    b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Scale'].default_value=.05;b.inputs['Subsurface Radius'].default_value=(1,.4,.25)
    cache[k]=n;return n
if MONSTRE:
    from accorder import monstre
    arm,ECH,VOL=monstre(s,MONSTRE,teinter)
arm=next(o for o in s.objects if o.type=='ARMATURE');rac=arm
while rac.parent: rac=rac.parent
if humain and os.environ.get('COUCHE'):
    from couches import appliquer;appliquer(s,os.environ['COUCHE']);ech=P['personnages'][nom]['taille'];nom='c_'+os.environ['COUCHE'].replace(':','_')+('_t' if os.environ.get('PASSE')=='teinte' else '')
elif humain:
    p=P['personnages'][nom];g={p['tete'][0]:(p['tete']+[None])[1]}
    libres=[]
    if 'coiffe' in p:
        from coiffe import coiffer
        _k,_o,libres=coiffer(p);g={_k.name:p['tete'][1],_o.name:p['tete'][1]}
    for m in('ArmLeft','ArmRight','Body','LegLeft','LegRight'): g[p['corps'][0]+'_'+m]=(p['corps']+[None])[1]
    for k in('cape','chapeau'):
        if k in p: g[p[k][0]]=(p[k]+[None])[1]
    for o in list(s.objects):
        if o.type=='MESH':
            if o in libres:continue
            if o.name not in g: bpy.data.objects.remove(o);continue
            o.material_slots[0].material=matiere(o.material_slots[0].material,g[o.name])
            for f in o.data.polygons: f.use_smooth=True
    ech=p['taille']
elif MONSTRE:ech=ECH
else:
    for o in s.objects:
        if o.type=='MESH':
            for sl in o.material_slots: sl.material=matiere(sl.material,None)
    ech=.01*F[nom]['taille']
piv=bpy.data.objects.new('pivot',None);s.collection.objects.link(piv);rac.parent=piv;piv.scale=(ech,)*3
arm.animation_data_create()
for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
vol=VOL if MONSTRE else .35 if not humain and 'Idle' not in bpy.data.actions else 0
C=(290 if humain else 260 if MONSTRE else 210)*Z
camera(s,0,0,0,C,C,PPM,z=float(os.environ.get('VISE','.8')) if humain else .7 if MONSTRE else .45)
def cadrer(recale=False): # on ne calcule que la partie de l'image où se tient le monstre
    from bpy_extras.object_utils import world_to_camera_view as vue
    d=bpy.context.evaluated_depsgraph_get();xs=[];ys=[]
    for o in s.objects:
        if o.type!='MESH':continue
        e=o.evaluated_get(d);m=e.to_mesh();M=e.matrix_world
        for v in m.vertices:
            p=vue(s,s.camera,M@v.co);xs.append(p.x);ys.append(p.y)
        e.to_mesh_clear()
    # battu, un Familier qui vole se pose sur le sol au lieu de passer dessous ; et rien ne sort de l'image sur les côtés
    if not recale:
        bas=min((o.evaluated_get(d).matrix_world@Vector(c)).z for o in s.objects if o.type=='MESH' for c in o.evaluated_get(d).bound_box) if geste=='Death' else 0
        cote=max(0,.004-min(xs)) or -max(0,max(xs)-.996)
        if bas<-.005 or abs(cote)>1e-6:
            piv.location.z+=max(0,-bas);piv.location.x+=cote*C/PPM;bpy.context.view_layer.update();return cadrer(True)
    r=s.render;r.use_border=True;r.use_crop_to_border=False;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=max(0,min(xs)-.015),min(1,max(xs)+.015),max(0,min(ys)-.015),min(1,max(ys)+.015)
    if min(xs)<0 or max(xs)>1 or min(ys)<0 or max(ys)>1:print('DEBORDE',s.render.filepath[-30:],[round(v,2) for v in(min(xs),max(xs),min(ys),max(ys))],flush=True)
soleil(s,(1,.93,.82),2.9,-128,48,.25);soleil(s,(.62,.78,1),1.5,62,30,.3);fond(s,(.80,.86,1),.62)
D=S+('/rendu/persos/' if Z==1 else '/rendu/portraits/')+nom;os.makedirs(D,exist_ok=True);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
os.environ.get('PASSE')=='teinte' and setattr(s.cycles,'samples',6);os.environ.get('PASSE')=='teinte' and setattr(s.cycles,'use_denoising',False);s.render.use_persistent_data=True;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('FILS','4'))
REPORTS={'Grimpe':'Push_Loop','Pend':'Pistol_Aim_Up','Saut':'Jump_Loop','Vise':'Pistol_Aim_Neutral','Tire':'Pistol_Shoot','Elan':'Jump_Start','Pose':'Jump_Land'}
for geste,n,dirs in gestes:
    foulee=None
    if humain and geste=='Running_A':
        from course import course
        foulee=course(arm,s,int(n))
    elif humain and geste in('Accroupi','Accroupi_Idle'):
        from accroupi import reporter
        foulee=reporter(arm,s,'Crouch_Fwd_Loop' if geste=='Accroupi' else 'Crouch_Idle_Loop',int(n),ampleur=1.9 if geste=='Accroupi' else 1)
    elif humain and geste=='Assis':
        from accroupi import reporter
        foulee=reporter(arm,s,'Sitting_Idle_Loop',int(n),ampleur=1)
    elif humain and geste in REPORTS: # les gestes des toits : grimper à l'échelle, se pendre à la poulie, sauter, viser
        from accroupi import reporter
        foulee=reporter(arm,s,REPORTS[geste],int(n),ampleur=1)
    else:a=bpy.data.actions[geste];arm.animation_data.action=a;arm.animation_data.action_slot=a.slots[0];lon=a.frame_range[1]
    # « 16 » : seize angles, tous les 22,5 degrés (0, 0.5, 1, …) ; sinon une suite de chiffres, un par huitième de tour
    for d in([f'{k/2:g}' for k in range(16)] if dirs=='16' else dirs.split(',') if ',' in dirs else dirs):
        piv.rotation_euler[2]=math.radians(45*float(d));piv.location.z=vol
        for i in range(int(n)):
            piv.location.z=vol;piv.location.x=0
            if foulee:foulee(i)
            else:f=lon*i/int(n);s.frame_set(int(f),subframe=f%1)
            s.render.filepath=f'{D}/{geste}_{d}_{i:02d}.png';cadrer() if MONSTRE else None
            if not os.path.exists(s.render.filepath): bpy.ops.render.render(write_still=True)
print('FAIT',nom)
