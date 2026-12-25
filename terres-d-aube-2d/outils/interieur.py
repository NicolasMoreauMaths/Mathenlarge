# Compose un intérieur (une arène, une maison) d'après contenu/zones/<lieu>/carte.json, et le peint. Mêmes commandes que decor.py.
# ZONE=<lieu> python interieur.py <aube|donnees|plan> <points par mètre> <échantillons> [x0 y0 x1 y1 en part de l'image]   (ARENE=<nom> : décor de duel ; AVEC=<variante>)
# Le mur du nord se voit de face ; ceux des côtés, par la tranche ; au sud, la pièce est ouverte, sinon il cacherait le sol.
import sys,json,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np
from mathutils import Matrix
quoi,ppm,ech=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);bord=[float(x) for x in sys.argv[4:8]]
ZONE=os.environ['ZONE'];LIEU=S+'/jeu/contenu/zones/'+ZONE+'/';D=json.load(open(LIEU+'carte.json'));K=D['cadre'];X0,X1,Y0,Y1=K['ouest'],K['est'],K['sud'],K['nord'];A=D['ambiances'].get(quoi,D['ambiances']['aube']);AVEC=os.environ.get('AVEC','')
AR=D['arenes'].get(os.environ.get('ARENE',''),{});AVEC=AR.get('avec',AVEC)
for k in('murs','cotes'):D[k]=AR.get(k,D.get(k,[]))
from meubles import MEUBLES,meuble as _m
meuble=lambda n:_m(s,n)
s=neuve();s.cycles.max_bounces=8;OBST=[];LAMPES=[];PIECES={}
DOS=[S+'/src/medieval_village_megakitstandard/glTF/',S+'/src/fantasy_props_megakitstandard/Exports/glTF/',S+'/src/stylized_nature_megakitstandard/glTF/']
def piece(n):
    if n not in PIECES:
        av=set(s.objects)
        if n in MEUBLES:PIECES[n]=meuble(n);return PIECES[n]
        if n in D.get('modeles',{}):f=S+'/oga2/'+D['modeles'][n][0]
        else:f=next(p+n+'.gltf' for p in DOS if os.path.exists(p+n+'.gltf'))
        (bpy.ops.import_scene.fbx if f.lower().endswith('.fbx') else bpy.ops.import_scene.gltf)(filepath=f);bpy.context.view_layer.update();M=[o for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')];T_=Matrix()
        if n in D.get('modeles',{}):
            q=D['modeles'][n];P=np.array([o.matrix_world@Vector(c) for o in M for c in o.bound_box]);a,b=P.min(0),P.max(0);T_=Matrix.Rotation(math.radians(q[2] if len(q)>2 else 0),4,'Z')@Matrix.Scale(q[1]/(b[2]-a[2]),4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
        PIECES[n]=[(o.data,T_@o.matrix_world.copy()) for o in M]
        for o in [o for o in s.objects if o not in av]:bpy.data.objects.remove(o)
    return PIECES[n]
def poser(n,x,y,r=0,e=1,z=0,cat=5):
    e=e if isinstance(e,(list,tuple)) else (e,e,e);M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((*e,1))
    for d,m in piece(n):o=bpy.data.objects.new(n,d);o.matrix_world=M@m;s.collection.objects.link(o);o.pass_index=cat
# --- le sol : [modèle, ouest, sud, est, nord] ; chaque dalle du paquet fait 2 m ---
for q in D['sols']+AR.get('sols',[]):
    n,x0,y0,x1,y1=q[:5];nx,ny=max(1,round((x1-x0)/2)),max(1,round((y1-y0)/2));ex,ey=(x1-x0)/nx/2,(y1-y0)/ny/2
    for i in range(nx):
        for j in range(ny):poser(n,x0+(i+.5)*2*ex,y0+(j+.5)*2*ey,0,(ex,ey,1),q[5] if len(q)>5 else 0,1)
# --- les murs du nord : une lettre par pan de 2 m, un mot par étage ---
for m in D['murs']:
    B='Wall_'+m['mur']+'_'
    for e,mot in enumerate(m['etages']):
        z=e*3.
        for k,c in enumerate(mot):
            x=m['ouest']+k*2+1;y=m['nord'];q=lambda n,dx=0,dy=0,cat=5:poser(n,x+dx,y+dy,0,1,z,cat)
            if c=='p':q(B+'Door_Round');q('DoorFrame_Round_WoodDark');q('Door_1_Round',-.51)
            elif c=='F':q(B+'Window_Wide_Round');q('Window_Wide_Round1')
            elif c=='f':q(B+'Window_Thin_Round');q('Window_Thin_Round1')
            elif c!=' ':q(B+('Straight_Base' if m['mur']=='Plaster' and not e else 'Straight'))
        for k in range(len(mot)+1):
            if m.get('poteaux') and k%m['poteaux']==0:poser('Corner_Exterior_Wood',m['ouest']+k*2,m['nord'],0,1,z)
# --- les murs des côtés, vus par la tranche : une poutre au-dessus, un poteau au bout ---
for x,y0,y1,h in D.get('cotes',[]):
    n=max(1,round((y1-y0)/2))
    for i in range(n):poser('Floor_WoodDark',x,y0+(i+.5)*(y1-y0)/n,0,(.24,(y1-y0)/n/2,1),h)
    for z in np.arange(0,h-.1,3):poser('Corner_Exterior_Wood',x,y0,0,(1.7,1.4,min(1,(h-z)/3)),z)
# --- objets : [modèle, est, nord, tourne, taille, encombrement, hauteur] ---
for q in [q for q in D['objets'] if q[1:3] not in AR.get('oter',[])]+AR.get('objets',[]):
    n,x,y,r,e,ra=q[:6];poser(n,x,y,r,e,q[6] if len(q)>6 else 0)
    if ra:OBST.append((x,y,ra))
for x,y,z,k in ([] if AR.get('sans_lampes') else D['lampes'])+AR.get('lampes',[]):LAMPES.append((x,y,z,k))
# --- pièces montées sur mesure : grande balance, machine à grain ---
def mat(nom,coul=None,rug=.5,metal=0,image=None,ech_=.5):
    coul=coul or {'planche0':'#a8713f','planche1':'#8f5c32','planche2':'#b87f4a','laiton':'#c98f3a'}.get(nom);rug=.75 if nom.startswith('planche') else .32 if nom=='laiton' else rug;metal=.85 if nom=='laiton' else metal
    if nom in bpy.data.materials:return bpy.data.materials[nom]
    m=bpy.data.materials.new(nom);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    if coul:b.inputs['Base Color'].default_value=(*lin(coul),1)
    if image:
        g=N.new('ShaderNodeNewGeometry');t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(image);t.projection='BOX';t.projection_blend=.25;v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=ech_;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0])
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.6;x.inputs[6].default_value=(*lin(coul),1);h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.2;L.new(t.outputs[0],h.inputs['Color']);L.new(h.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
    return m
HP=S+'/src/handpainted-style-textures-3_0/'
def forme(op,m,lisse=True,biseau=0,cat=5,**k):
    op(**k);o=bpy.context.object;o.data.materials.append(m);o.pass_index=cat
    if biseau:v=o.modifiers.new('b','BEVEL');v.width=biseau;v.segments=3
    if lisse:
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def chaine(a,b,m,e=.13):
    a,b=Vector(a),Vector(b);d=b-a;n=max(2,round(d.length/(e*1.35)));q=d.to_track_quat('X','Z')
    for i in range(n):
        o=forme(bpy.ops.mesh.primitive_torus_add,m,major_radius=e*.5,minor_radius=e*.15,major_segments=12,minor_segments=6,location=a+d*(i+.5)/n);o.rotation_mode='QUATERNION';o.rotation_quaternion=q@Matrix.Rotation(math.pi/2*(i%2),4,'X').to_quaternion();o.scale=(1.35,.85,1)
def balance(q):
    """La grande balance : deux plateaux où l'on tient debout. haut = hauteur des plateaux."""
    x,y=q['ou'];e,h=q['bras'],q['hauteur'];z=q['variantes'].get(AVEC,q['haut']);la=mat('laiton','#c98f3a',.32,.85);bo=mat('bois_balance','#7a4a28',.7,0,HP+'hp_03.png',.45) if os.path.exists(HP+'hp_03.png') else mat('bois_balance','#7a4a28',.7)
    for r,zz,ep in((1.05,.0,.22),(.8,.22,.2)):forme(bpy.ops.mesh.primitive_cylinder_add,bo,biseau=.05,vertices=48,radius=r,depth=ep,location=(x,y,zz+ep/2))
    forme(bpy.ops.mesh.primitive_cylinder_add,bo,vertices=32,radius=.24,depth=h-.4,location=(x,y,(h+.4)/2))
    for zz in(.5,1.2,h-.35):forme(bpy.ops.mesh.primitive_torus_add,la,major_radius=.25,minor_radius=.06,location=(x,y,zz))
    forme(bpy.ops.mesh.primitive_uv_sphere_add,la,radius=.34,location=(x,y,h+.3));o=forme(bpy.ops.mesh.primitive_cube_add,bo,lisse=False,biseau=.08,size=1,location=(x,y-.02,h));o.scale=(2*e+.5,.3,.34);o['calque']='fleau'
    for k in(-1,1):
        X=x+k*e;forme(bpy.ops.mesh.primitive_uv_sphere_add,la,radius=.2,location=(X+k*.2,y,h))['calque']='fleau';av_=set(s.objects);zp=z if isinstance(z,(int,float)) else z[(k+1)//2];py=y+q.get('devant',0)
        cp=1 if zp<.3 else 5;R_=q['rayon'];forme(bpy.ops.mesh.primitive_cylinder_add,mat('sombre','#3a2114',.9),vertices=64,radius=R_,depth=.12,location=(X,py,zp-.09),cat=cp)
        for i,v_ in enumerate(np.arange(-R_+.18,R_,.36)): # des planches, coupées en rond
            l_=2*math.sqrt(max(.02,(R_-.05)**2-min(abs(v_-.17),abs(v_+.17),abs(v_)+.1)**2));o=forme(bpy.ops.mesh.primitive_cube_add,mat('planche%d'%(i%3),['#a8713f','#8f5c32','#b87f4a'][i%3],.75),lisse=False,biseau=.02,cat=cp,size=1,location=(X,py+v_,zp-.03));o.scale=(l_,.34,.08)
        forme(bpy.ops.mesh.primitive_torus_add,mat('camp%d'%k,'#3f6fc4' if k<0 else '#c4453a',.6),major_radius=R_*.62,minor_radius=.05,major_segments=64,location=(X,py,zp),cat=cp).scale=(1,1,.5)
        forme(bpy.ops.mesh.primitive_torus_add,la,major_radius=R_,minor_radius=.1,major_segments=64,location=(X,py,zp-.04),cat=cp)
        for a in(90,210,330):
            r=q['rayon']-.06;chaine((X+r*math.cos(math.radians(a)),py+r*math.sin(math.radians(a)),zp),(X,y,h-.25+(q.get('rallonge',0) if os.environ.get('ARENE') else 0)),la)
        marquer(av_,'plateau_g' if k<0 else 'plateau_d')
    OBST.append((x,y,1.1))
def roue(x,y,z,r,dents,ep=.16,coul='#c98f3a',tourne=0,face='y'):
    """Une roue dentée, dressée face au sud."""
    la=mat('laiton','#c98f3a',.32,.85) if coul=='#c98f3a' else mat('roue_'+coul,coul,.6);import bmesh;b=bmesh.new();N_=dents*4;V=[]
    for i in range(N_):
        a=2*math.pi*(i-.5)/N_+math.radians(tourne);ra=r*(1.13 if i%4 in(1,2) else .97);V.append((ra*math.cos(a),ra*math.sin(a)))
    ext=[b.verts.new((u,-ep/2,v)) for u,v in V];tr=[b.verts.new((r*.62*math.cos(2*math.pi*(i-.5)/N_+math.radians(tourne)),-ep/2,r*.62*math.sin(2*math.pi*(i-.5)/N_+math.radians(tourne)))) for i in range(N_)]
    F=[b.faces.new((ext[i],ext[(i+1)%N_],tr[(i+1)%N_],tr[i])) for i in range(N_)]
    for i in range(5): # les rayons
        a=2*math.pi*i/5+math.radians(tourne);u,v=math.cos(a),math.sin(a);w=r*.09;F.append(b.faces.new([b.verts.new((u*q1-v*q2,-ep/2,v*q1+u*q2)) for q1,q2 in((r*.1,-w),(r*.66,-w),(r*.66,w),(r*.1,w))]))
    g=bmesh.ops.extrude_face_region(b,geom=F);bmesh.ops.translate(b,vec=(0,ep,0),verts=[w for w in g['geom'] if isinstance(w,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces)
    me=bpy.data.meshes.new('roue');b.to_mesh(me);me.materials.append(la);o=bpy.data.objects.new('roue',me);o.location=(x,y,z);s.collection.objects.link(o);o.pass_index=5;v=o.modifiers.new('b','BEVEL');v.width=.018;v.segments=2
    forme(bpy.ops.mesh.primitive_cylinder_add,la,biseau=.03,radius=r*.2,depth=ep*1.7,location=(x,y,z),rotation=(math.pi/2,0,0));return o
def tapis(q):
    x0,y0,x1,y1=q['ou'];la=mat('or_tissu','#d9a441',.8)
    for d_,m,z in((0,la,.02),(.09,mat('tissu'+q['couleur'],q['couleur'],.9),.03),(.24,la,.036),(.29,mat('tissu'+q['couleur'],q['couleur'],.9),.042)):o=forme(bpy.ops.mesh.primitive_cube_add,m,lisse=False,cat=1,size=1,location=((x0+x1)/2,(y0+y1)/2,z/2));o.scale=(x1-x0-2*d_,y1-y0-2*d_,z)
def panneau(q): # un dosseret de bois : la machine à grain y est accrochée
    x,y,z=q['ou'];l,h=q['taille'];n=round(l/.42)
    for i in range(n):o=forme(bpy.ops.mesh.primitive_cube_add,mat('planche%d'%(i%3),None),lisse=False,biseau=.02,size=1,location=(x-l/2+(i+.5)*l/n,y,z+h/2));o.scale=(l/n-.02,.12,h)
    for zz in(z+.2,z+h-.2):o=forme(bpy.ops.mesh.primitive_cube_add,mat('planche1',None),lisse=False,biseau=.03,size=1,location=(x,y-.07,zz));o.scale=(l+.2,.14,.22)
def planche(q): # une planche posée : [x, y, z], [largeur, profondeur, épaisseur]
    o=forme(bpy.ops.mesh.primitive_cube_add,mat(q.get('matiere','planche1'),q.get('couleur')),lisse=False,biseau=.025,size=1,location=q['ou']);o.scale=q['taille']
def fenetre_(q): # la petite fenêtre d'un compteur : un cadre de laiton, un fond noir
    x,y,z=q['ou'];l,h=q['taille'];forme(bpy.ops.mesh.primitive_cube_add,mat('nuit','#140d12',.9),lisse=False,size=1,location=(x,y,z)).scale=(l,.05,h);la=mat('laiton')
    for dx,dz,a,b in((0,h/2,l+.12,.07),(0,-h/2,l+.12,.07),(-l/2,0,.07,h),(l/2,0,.07,h)):forme(bpy.ops.mesh.primitive_cube_add,la,lisse=False,biseau=.02,size=1,location=(x+dx,y-.05,z+dz)).scale=(a,.12,b)
def suspendu(q): # un plateau au bout de ses chaînes
    x,y,z=q['ou'];R_=q['rayon'];la=mat('laiton');bo=mat('planche0');forme(bpy.ops.mesh.primitive_cylinder_add,bo,biseau=.03,vertices=48,radius=R_,depth=.1,location=(x,y,z-.05));forme(bpy.ops.mesh.primitive_torus_add,la,major_radius=R_,minor_radius=.05,major_segments=48,location=(x,y,z-.02))
    for a in(90,210,330):chaine((x+(R_-.04)*math.cos(math.radians(a)),y+(R_-.04)*math.sin(math.radians(a)),z),(x,y,z+q['chaine']),la,.09)
    chaine((x,y,z+q['chaine']),(x,y,z+q['chaine']+5),la,.12)
def tremie(q): # l'entonnoir à grain, et sa goulotte
    x,y,z=q['ou'];la=mat('laiton',None);bo=mat('planche0',None)
    forme(bpy.ops.mesh.primitive_cone_add,bo,lisse=False,vertices=4,end_fill_type='NOTHING',radius1=.28,radius2=1.15,depth=1.1,location=(x,y,z),rotation=(0,0,math.pi/4));forme(bpy.ops.mesh.primitive_cube_add,mat('ble','#a87430',.95),lisse=False,biseau=.1,size=1,location=(x,y,z+.4)).scale=(1.36,1.36,.12);rng=np.random.default_rng(5);G=[mat('ble%d'%i,c,.9) for i,c in enumerate(('#b98238','#cf9a48','#9c6a2a'))];base=None
    for i in range(420): # le grain, en tas
        u,v=rng.uniform(-.68,.68,2);h=.46+.26*max(0,1-math.hypot(u,v)/.75);k=i%3
        if i<3:bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=1);o=bpy.context.object;o.data.materials.append(G[k]);globals().setdefault('_g',{})[k]=o.data
        else:o=bpy.data.objects.new('g',globals()['_g'][k]);s.collection.objects.link(o)
        o.scale=(.085,.045,.04);o.rotation_euler=tuple(rng.uniform(0,3,3));o.location=(x+u,y+v,z+h)
    forme(bpy.ops.mesh.primitive_cylinder_add,la,radius=.2,depth=.7,location=(x,y,z-.8))
from montages import *
import montages;montages.lier(globals())
SEUL=os.environ.get('SEUL','')
def marquer(av,nom):
    for o in s.objects:
        if o not in av:o['calque']=nom
for q in ([] if AR.get('sans_montages') else D.get('montages',[]))+AR.get('montages',[]):
    av_=set(s.objects)
    if q.get('calque'):q=dict(q);nom_=q.pop('calque')
    else:nom_=''
    if q['quoi'] in('tapis','panneau','tremie','planche','fenetre_','suspendu')+montages.NOMS:globals()[q['quoi']](q);marquer(av_,nom_) if nom_ else None;continue
    if q['quoi']=='balance':balance(q)
    elif q['quoi']=='roue':roue(*q['ou'],q['rayon'],q['dents'],tourne=q.get('tourne',0),coul=q.get('couleur','#c98f3a'))
    if nom_:marquer(av_,nom_)
# --- le noir autour de la pièce ---
m=mat('noir','#0b0710' if not ZONE.startswith('m_') else '#030205',1);me=bpy.data.meshes.new('noir');me.from_pydata([(-200,-200,-.6),(200,-200,-.6),(200,200,-.6),(-200,200,-.6)],[],[(0,1,2,3)]);me.materials.append(m);o=bpy.data.objects.new('noir',me);s.collection.objects.link(o);o.pass_index=1
# --- matières : vitres éclairées par le jour, bois et pierre sans reflet ---
for m in bpy.data.materials:
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if m.use_nodes else None
    if not b:continue
    if 'WindowGlass' in m.name:
        for l in list(b.inputs['Base Color'].links)+list(b.inputs['Normal'].links):m.node_tree.links.remove(l)
        b.inputs['Base Color'].default_value=(*lin('#ffe9bf'),1);b.inputs['Emission Color'].default_value=(*lin(A.get('vitre','#ffdf9e')),1);b.inputs['Emission Strength'].default_value=A['fenetres']
    if m.name not in('laiton','miroir','verre'):b.inputs['Specular IOR Level'].default_value=.25
# --- lumières ---
fond(s,lin(A['ciel'][0]),A['ciel'][1]);so=A['soleil'];soleil(s,lin(so[0]),so[1],so[2],so[3],math.radians(so[4]))
for x,y,z,k in LAMPES:
    l=bpy.data.lights.new('l','POINT');l.color=lin('#ffb055');l.energy=95*k*A['lampes'];l.shadow_soft_size=.22;o=bpy.data.objects.new('l',l);o.location=(x,y,z);s.collection.objects.link(o)
for x,y,z,w,h_,f in D.get('jours',[]): # la lumière du jour qui tombe d'une fenêtre : une nappe claire, inclinée vers la pièce
    l=bpy.data.lights.new('j','AREA');l.shape='RECTANGLE';l.size,l.size_y=w,h_;l.color=lin('#ffe2ae');l.energy=f*A['fenetres']*60;l.spread=math.radians(70);o=bpy.data.objects.new('j',l);o.location=(x,y,z);o.rotation_euler=Vector((0,.62,.78)).to_track_quat('Z','Y').to_euler();s.collection.objects.link(o)
s.view_settings.exposure=A['exposition']
if quoi=='plan':
    p=.25;X,Y=np.meshgrid(np.arange(X0,X1,p)+p/2,np.arange(Y0,Y1,p)+p/2);ok=np.zeros(X.shape,bool)
    for a,b,c,d in D['marche']:ok|=(X>a)&(X<c)&(Y>b)&(Y<d)
    for x,y,r in OBST:ok&=np.hypot(X-x,Y-y)>r+.22
    for a,b,c,d in D.get('blocs',[]):ok&=~((X>a-.2)&(X<c+.2)&(Y>b-.2)&(Y<d+.2))
    json.dump({'_lisez-moi':'Fabriqué par outils/interieur.py. 1 = on peut marcher. Première ligne = le sud.','pas':p,'origine':[X0,Y0],'angle':45,'lampes':[[round(x,2),round(y,2),round(z,2)] for x,y,z,k in D['lampes']],'champignons':[],'fumees':[],'grille':[''.join('1' if k else '0' for k in l) for l in ok]},open(LIEU+'plan.json','w'),ensure_ascii=False,indent=0);print('PLAN',ok.mean());sys.exit()
if os.environ.get('ARENE') and AR.get('calques'):
    for o in list(s.objects):
        c=o.get('calque','')
        if c in AR['calques'] and c!=SEUL:o.hide_render=True
        if SEUL and c!=SEUL:o.visible_camera=False
if os.environ.get('ARENE') and SEUL:
    W=int(ppm);r=s.render;cd=bpy.data.cameras.new('duel');cam=bpy.data.objects.new('duel',cd);s.collection.objects.link(cam);s.camera=cam;cam.location=AR['oeil'];cam.rotation_euler=(Vector(AR['vise'])-Vector(AR['oeil'])).to_track_quat('-Z','Y').to_euler();cd.angle=math.radians(AR['angle']);r.resolution_x,r.resolution_y=W,W*9//16;r.film_transparent=True;s.cycles.samples=ech
    if bord:r.use_border=True;r.use_crop_to_border=False;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=S+f'/rendu/decor/morceau_{os.environ["ARENE"]}_{SEUL}_{W}.png';bpy.ops.render.render(write_still=True);print('MORCEAU',r.filepath);sys.exit()
if os.environ.get('ARENE') and AR.get('reperes'):
    from bpy_extras.object_utils import world_to_camera_view as wv
    cd=bpy.data.cameras.new('rep');cam=bpy.data.objects.new('rep',cd);s.collection.objects.link(cam);cam.location=AR['oeil'];cam.rotation_euler=(Vector(AR['vise'])-Vector(AR['oeil'])).to_track_quat('-Z','Y').to_euler();cd.angle=math.radians(AR['angle']);r=s.render;r.resolution_x,r.resolution_y=1920,1080;bpy.context.view_layer.update()
    json.dump({k:(lambda q:[round(q[0]*1920,1),round((1-q[1])*1080,1)])(wv(s,cam,Vector(p))) for k,p in AR['reperes'].items()},open(S+f'/rendu/reperes_{os.environ["ARENE"]}.json','w'));bpy.data.objects.remove(cam)
    if os.environ.get('REPERES'):sys.exit()
if os.environ.get('ARENE'):
    from arene import photographier;photographier(s,D,A,'aube',os.environ['ARENE'],int(ppm),ech,None,{'mer':-60,'ile':False},900,-900,900,None,None,bord);sys.exit()
W,HT=round((X1-X0)*ppm),round((Y1-Y0)*ppm*math.sin(ELEV));camera(s,(X0+X1)/2,(Y0+Y1)/2,0,W,HT,ppm)
r=s.render;s.cycles.samples=ech;r.film_transparent=False
if bord:r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
sortie=S+f'/rendu/decor/{ZONE}_{quoi}_{int(ppm)}'+('_%g_%g'%(bord[0],bord[1]) if bord else '')
if quoi=='donnees':
    v=s.view_layers[0];v.use_pass_position=True;v.use_pass_object_index=True;v.use_pass_material_index=True;[setattr(m,'pass_index',0) for m in bpy.data.materials];v.pass_alpha_threshold=.01;s.cycles.use_denoising=False;s.cycles.samples=1;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=0;s.cycles.pixel_filter_type='BOX'
    r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='32';r.filepath=sortie+'.exr'
else:r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.filepath=sortie+'.png'
t=time.time();print('objets',len(s.objects),W,HT);bpy.ops.render.render(write_still=True);print('RENDU',round(time.time()-t,1),'s',r.filepath)
