import os
# Les pièces montées sur mesure des maisons : cheminée, horloge, tableaux, guirlande, couverture, râtelier de clés… Appelées par « montages » dans carte.json.
from commun import *
import numpy as np
from mathutils import Matrix
NOMS=('cheminee','horloge','image_','guirlande','couverture','cles','caisse','miroir','etagere','cloison','corde_','ardoise_','feuille','mannequin','portechapeaux','rouleaux','miroir_pied','cuve','bobines','echevettes','rideau','garde_corps','longuevue')
def lier(g):globals().update({k:g[k] for k in('mat','forme','chaine','poser','LAMPES','OBST','s')})
BRIQUE=S+'/src/medieval_village_megakitstandard/Textures/T_UnevenBrick_BaseColor.png'
def boite(ou,t,m,b=.02,cat=5):o=forme(bpy.ops.mesh.primitive_cube_add,m,lisse=False,biseau=b,cat=cat,size=1,location=ou);o.scale=t;return o
def pierre(nom='pierre_foyer',coul='#b9aca0'):return mat(nom,coul,.9,0,BRIQUE,.35)
def cheminee(q):
    """Une cheminée contre le mur du nord. ou = [x, y du mur] ; large, haut ; feu."""
    x,y=q['ou'];l,h=q.get('large',2.2),q.get('haut',3.);p=.75;e=.36;f=q.get('foyer',1.05);m=pierre()
    for k in(-1,1):boite((x+k*(l/2-e/2),y-p/2,f/2),(e,p,f),m,.05)
    boite((x,y-p/2,f+.17),(l+.06,p+.06,.34),m,.05);boite((x,y-p/2-.05,f+.4),(l+.36,p+.24,.13),mat('planche1'),.035)
    boite((x,y-p/2+.08,f+.46+(h-f-.46)/2),(l*.66,p*.72,h-f-.46),m,.05);boite((x,y-.06,f/2),(l-.1,.08,f),mat('suie','#1a1112',1),0);boite((x,y-p/2-.2,.04),(l+.3,p+.5,.08),m,.03,1)
    for i,(dx,dy,z,r) in enumerate(((-.2,.1,.16,8),(.2,.1,.17,-10),(0,-.06,.33,4))):forme(bpy.ops.mesh.primitive_cylinder_add,mat('buche','#4d3020',.9),biseau=.02,vertices=14,radius=.09,depth=l*.42,location=(x+dx*.5,y-p/2+dy,z),rotation=(0,math.pi/2,math.radians(r)))
    b=mat('braise','#ff7a1e',.8);n=b.node_tree.nodes['Principled BSDF'];n.inputs['Emission Color'].default_value=(*lin('#ff6a14'),1);n.inputs['Emission Strength'].default_value=5
    rng=np.random.default_rng(3)
    for i in range(16):
        o=forme(bpy.ops.mesh.primitive_ico_sphere_add,b,radius=.05,location=(x+rng.uniform(-.38,.38),y-p/2+rng.uniform(-.16,.16),.1))
    LAMPES.append((x,y-p*.8,.62,q.get("feu",1.5)*.62));
def horloge(q):
    """Une grande horloge à balancier. L'heure est peinte par le jeu s'il le faut."""
    x,y=q['ou'];z=q.get('z',0);b1,b2,la=mat('planche1'),mat('planche0'),mat('laiton')
    boite((x,y,z+.12),(.72,.42,.24),b1,.04);boite((x,y,z+.95),(.52,.32,1.5),b2,.03);boite((x,y,z+1.98),(.78,.44,.72),b1,.05);boite((x,y,z+2.4),(.9,.5,.12),b1,.04)
    boite((x,y-.17,z+.95),(.34,.02,1.2),mat('nuit','#140d12',.9),0);forme(bpy.ops.mesh.primitive_cylinder_add,la,radius=.018,depth=.8,location=(x+.03,y-.19,z+1.15));forme(bpy.ops.mesh.primitive_cylinder_add,la,biseau=.015,radius=.11,depth=.04,location=(x+.03,y-.2,z+.72),rotation=(math.pi/2,0,0))
    cadran((x,y-.23,z+1.98),.29)
def cadran(ou,r,aiguilles=(300,120)):
    x,y,z=ou;la=mat('laiton');forme(bpy.ops.mesh.primitive_cylinder_add,mat('ivoire','#f4ead2',.5),vertices=48,radius=r,depth=.04,location=ou,rotation=(math.pi/2,0,0));forme(bpy.ops.mesh.primitive_torus_add,la,major_radius=r,minor_radius=r*.1,major_segments=48,location=(x,y-.02,z),rotation=(math.pi/2,0,0));n=mat('encre','#2a1a14',.7)
    for i in range(12):
        a=math.radians(30*i);o=boite((x+math.sin(a)*r*.8,y-.025,z+math.cos(a)*r*.8),(r*.05,.012,r*(.2 if i%3==0 else .12)),n,0);o.rotation_euler=(0,a,0)
    if os.environ.get('ARENE'):return # de près, c'est le jeu qui dessine les aiguilles
    for a,l,w in((aiguilles[0],.5,.09),(aiguilles[1],.74,.06)):
        a=math.radians(a);o=boite((x+math.sin(a)*r*l/2,y-.035,z+math.cos(a)*r*l/2),(r*w,.012,r*l),n,0);o.rotation_euler=(0,a,0)
def image_(q):
    """Une peinture du jeu, encadrée au mur. ou = [x, y, z du centre], taille = [largeur, hauteur], image = fichier depuis jeu/."""
    x,y,z=q['ou'];l,h=q['taille'];nom='toile_'+q['image'].replace('/','_')+str(q.get('coupe',''))
    m=bpy.data.materials.get(nom)
    if not m:
        from PIL import Image
        im=Image.open(S+'/jeu/'+q['image']).convert('RGB');W,H=im.size;c=q.get('coupe') or [0,0,1,1];im=im.crop((int(c[0]*W),int(c[1]*H),int(c[2]*W),int(c[3]*H)));r=l/h;W,H=im.size
        if W/H>r:d=int((W-H*r)/2);im=im.crop((d,0,W-d,H))
        else:d=int((H-W/r)/2);im=im.crop((0,d,W,H-d))
        im.thumbnail((900,900));os.makedirs(S+'/rendu/toiles',exist_ok=True);f=S+'/rendu/toiles/'+str(__import__('zlib').crc32(nom.encode()))+'.png';im.save(f)
        m=bpy.data.materials.new(nom);m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.9;m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
    me=bpy.data.meshes.new('toile');v=[(-l/2,0,-h/2),(l/2,0,-h/2),(l/2,0,h/2),(-l/2,0,h/2)];me.from_pydata(v,[],[(0,1,2,3)]);u=me.uv_layers.new();[setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];me.materials.append(m)
    o=bpy.data.objects.new('toile',me);o.location=(x,y-.05,z);s.collection.objects.link(o);o.pass_index=5
    if q.get('cadre',1):
        c=mat('planche1') if q.get('cadre')!='or' else mat('laiton');e=q.get('bord',.09)
        for dx,dz,a,b in((0,h/2,l+2*e,e),(0,-h/2,l+2*e,e),(-l/2,0,e,h),(l/2,0,e,h)):boite((x+dx,y-.05,z+dz),(a,.09,b),c,.02)
LANT={'rouge':'#e2463a','jaune':'#ffc53d','bleu':'#3f86e0','vert':'#4fb457','violet':'#9a5fd0','blanc':'#f3ead8'}
def guirlande(q):
    """Une corde tendue et ses lampions. de, a : [x, y, z] ; motif : couleurs qui se répètent ; nombre."""
    a,b=Vector(q['de']),Vector(q['a']);n=q['nombre'];cr=q.get('creux',.35);t=q.get('taille',.17);co=mat('corde','#8a6a44',.95);P=[a.lerp(b,i/40)-Vector((0,0,cr*4*(i/40)*(1-i/40))) for i in range(41)]
    for i in range(40):
        d=P[i+1]-P[i];o=forme(bpy.ops.mesh.primitive_cylinder_add,co,vertices=8,radius=.018,depth=d.length*1.05,location=(P[i]+P[i+1])/2);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
    for i in range(n):
        k=(i+.5)/n;p=a.lerp(b,k)-Vector((0,0,cr*4*k*(1-k)));c=q['motif'][i%len(q['motif'])];nm='lampion_'+c;m=bpy.data.materials.get(nm)
        if not m:m=mat(nm,LANT[c],.6);e=m.node_tree.nodes['Principled BSDF'];e.inputs['Emission Color'].default_value=(*lin(LANT[c]),1);e.inputs['Emission Strength'].default_value=q.get('eclat',.55)
        z=p.z-t*1.35;o=forme(bpy.ops.mesh.primitive_uv_sphere_add,m,segments=24,ring_count=14,radius=t,location=(p.x,p.y,z));o.scale=(1,1,1.12)
        for zz in(z+t*1.08,z-t*1.08):forme(bpy.ops.mesh.primitive_cylinder_add,mat('laiton'),biseau=.01,vertices=20,radius=t*.42,depth=t*.22,location=(p.x,p.y,zz))
TISSU={'r':'#b23a3a','b':'#3c6ea6','j':'#e0ad3e','v':'#4b8152','c':'#efe4cb'}
def couverture(q):
    """Une couverture de carrés cousus, tendue au mur. ou = centre ; motif = lignes de lettres (r b j v c)."""
    x,y,z=q['ou'];L=q['motif'];c=q['carre'];h,w=len(L)*c,len(L[0])*c;boite((x,y-.02,z),(w+.12,.03,h+.12),mat('ourlet','#6a3b22',.95),.012)
    for j,l in enumerate(L):
        for i,t in enumerate(l):boite((x-w/2+(i+.5)*c,y-.045,z+h/2-(j+.5)*c),(c*.955,.05,c*.955),mat('tissu_'+t,TISSU[t],.95),.022)
    forme(bpy.ops.mesh.primitive_cylinder_add,mat('planche1'),radius=.045,depth=w+.5,location=(x,y-.05,z+h/2+.08),rotation=(0,math.pi/2,0))
def cle(x,y,z,e,argent): # une clé pendue à son clou, l'anneau en haut
    av=set(s.objects);poser('Key_Metal' if argent else 'Key_Gold',0,0,0,e,0)
    for o in s.objects:
        if o not in av:o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(90),4,'X')@Matrix.Rotation(math.radians(180),4,'Z')@o.matrix_world
def cles(q):
    """Le tableau des clés d'une auberge : numeros, et ceux dont la clé est là."""
    x,y,z=q['ou'];c,l=q['colonnes'],q['lignes'];p=q.get('pas',.52);boite((x,y-.03,z),(c*p+.24,.07,l*p*1.12+.24),mat('planche1'),.03);boite((x,y-.06,z),(c*p+.06,.05,l*p*1.12+.06),mat('planche0'),.02)
    for i in range(c*l):
        X=x+(i%c-(c-1)/2)*p;Z=z+((l-1)/2-i//c)*p*1.12;forme(bpy.ops.mesh.primitive_cylinder_add,mat('laiton'),radius=.018,depth=.12,location=(X,y-.13,Z+.02),rotation=(math.pi/2,0,0))
        boite((X,y-.09,Z+.17),(.26,.03,.17),mat('ivoire','#f4ead2',.6),.012)
        if i+1 not in q['absentes']:cle(X,y-.14,Z-.1,q.get('cle',2.0),i%2)
def caisse(q):
    """Des caisses empilées en pavé : ou = [x ouest, y sud], n = [large, profond, haut], c = côté."""
    x,y=q['ou'];c=q['c'];z0=q.get('z',0)
    for i in range(q['n'][0]):
        for j in range(q['n'][1]):
            for k in range(q['n'][2]):poser('Prop_Crate',x+(i+.5)*c,y+(j+.5)*c,0,q['e'],z0+k*c*.985)
def miroir(q):
    x,y,z=q['ou'];l,h=q['taille'];m=mat('miroir','#dfe9f2',.03,1);boite((x,y-.05,z),(l,.03,h),m,0)
    for dx,dz,a,b in((0,h/2,l+.2,.12),(0,-h/2,l+.2,.12),(-l/2,0,.12,h),(l/2,0,.12,h)):boite((x+dx,y-.07,z+dz),(a,.12,b),mat('laiton'),.03)
def etagere(q):
    x,y,z=q['ou'];l=q['large'];boite((x,y-.17,z),(l,.34,.06),mat('planche1'),.015)
    for k in(-1,1):boite((x+k*(l/2-.15),y-.1,z-.12),(.06,.2,.2),mat('planche0'),.015)
def cloison(q): # un mur de planches, contre le mur du fond : x0, x1, hauteur
    x0,x1=q['de'],q['a'];y,h=q['y'],q['haut'];n=round((x1-x0)/.34);w=(x1-x0)/n
    for i in range(n):boite((x0+(i+.5)*w,y,h/2+q.get('z',0)),(w-.02,.1,h),mat('planche%d'%(i*7%3)),.015)
    boite(((x0+x1)/2,y-.05,h+q.get('z',0)),(x1-x0,.16,.1),mat('planche1'),.02)
def corde_(q):
    a,b=Vector(q['de']),Vector(q['a']);d=b-a;o=forme(bpy.ops.mesh.primitive_cylinder_add,mat('corde','#8a6a44',.95),vertices=8,radius=q.get('r',.02),depth=d.length,location=(a+b)/2);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
def ardoise_(q):
    x,y,z=q['ou'];l,h=q['taille'];boite((x,y-.03,z),(l,.05,h),mat('ardoise','#27333a',.85),0)
    for dx,dz,a,b in((0,h/2,l+.14,.09),(0,-h/2,l+.14,.09),(-l/2,0,.09,h),(l/2,0,.09,h)):boite((x+dx,y-.05,z+dz),(a,.09,b),mat('planche0'),.02)
def feuille(q): # une grande feuille de papier, à plat ou au mur
    x,y,z=q['ou'];l,h=q['taille'];o=boite((x,y,z),(l,h,.012) if q.get('plat') else (l,.012,h),mat('papier',q.get('couleur','#dccaa4'),.95),0);o.rotation_euler=(0,0,math.radians(q.get('tourne',0)))

# --- le salon : mannequins, chapeaux, tissus, teintures ---
_K={}
def _kay(noms): # les vêtements des personnages (KayKit), sans leur squelette
    if not _K:
        av=set(s.objects);bpy.ops.import_scene.gltf(filepath=S+'/src/glb/humains.glb');bpy.context.view_layer.update()
        for o in [o for o in s.objects if o not in av]:
            if o.type=='MESH':_K[o.name.split('.')[0]]=(o.data.copy(),o.matrix_world.copy())
        for o in [o for o in s.objects if o not in av]:bpy.data.objects.remove(o)
    return [(n,*_K[n]) for n in noms]
def _teint(d,coul,nom): # la même matière, dans une autre couleur
    m=d.materials[0].copy();m.name=nom;d.materials[0]=m;t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');l=b.inputs['Base Color'].links
    if not l:return
    a=l[0].from_socket;g=t.nodes.new('ShaderNodeRGBToBW');x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*[min(1,c*3.2) for c in lin(coul)],1);t.links.new(a,g.inputs[0]);t.links.new(g.outputs[0],x.inputs[6]);t.links.new(x.outputs[2],b.inputs['Base Color'])
def _mettre(noms,x,y,z,e,r,coul=None):
    for n,d,m in _kay(noms):
        d=d.copy();c=coul.get(n.split('_')[1],coul.get('')) if coul else None
        if c:_teint(d,c,'habit_%s_%s'%(n,c))
        o=bpy.data.objects.new(n,d);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(e,4)@m;s.collection.objects.link(o);o.pass_index=5
        for f in d.polygons:f.use_smooth=True
def mannequin(q):
    """Un buste sur pied qui porte une tenue. ou, tenue (Mage, Knight…), cape, couleurs {Body, Cape}."""
    x,y=q['ou'];e=q.get('taille',.84);b,la=mat('planche1'),mat('laiton');z=.42;t=q['tenue'];forme(bpy.ops.mesh.primitive_cylinder_add,b,biseau=.03,vertices=32,radius=.3,depth=.08,location=(x,y,.04));forme(bpy.ops.mesh.primitive_cylinder_add,la,radius=.035,depth=.6,location=(x,y,.34))
    _mettre([t+'_Body']+([q['cape']+'_Cape'] if q.get('cape') else []),x,y,z-.35*e,e,q.get('tourne',0),q.get('couleurs'))
    h=z-.35*e+q.get('cou',1.02)*e;forme(bpy.ops.mesh.primitive_cylinder_add,mat('toile','#d9c3a0',.9),biseau=.03,radius=.09,depth=.2,location=(x,y,h));forme(bpy.ops.mesh.primitive_uv_sphere_add,b,radius=.075,location=(x,y,h+.15))
def portechapeaux(q):
    """Une planche à champignons de bois, et des chapeaux posés dessus. chapeaux : [pièce, x, couleur]."""
    y=q['y'];z=q['z'];x0,x1=q['x'];b=mat('planche1');boite(((x0+x1)/2,y-.22,z),(x1-x0,.46,.07),b,.02)
    for x in(x0+.2,x1-.2):boite((x,y-.16,z-.16),(.08,.3,.26),b,.02)
    for n,x,c in q['chapeaux']:
        _K or _kay([]);d,m=_K[n];P=np.array([m@v.co for v in d.vertices]);e=q.get('taille',.62);forme(bpy.ops.mesh.primitive_uv_sphere_add,mat('toile','#d9c3a0',.9),radius=.17,location=(x,y-.26,z+.17));_mettre([n],x,y-.26-e*(P[:,1].min()+P[:,1].max())/2,z+.05-e*P[:,2].min(),e,0,{'':c,n.split('_')[1]:c} if c else None)
def rouleaux(q):
    """Un casier de rouleaux de tissu. ou = [x, y du mur], colonnes, lignes, couleurs."""
    x,y=q['ou'];n,l=q['colonnes'],q['lignes'];p=.34;b=mat('planche1');W=n*p+.12;z0=q.get('z',.12);H=l*p+.12
    boite((x,y-.04,z0+H/2),(W,.05,H),mat('planche2'),.01)
    for k in(-1,1):boite((x+k*W/2,y-.34,z0+H/2),(.08,.68,H+.1),b,.02)
    for k in range(l+1):boite((x,y-.34,z0+k*p+.03),(W,.66,.05),b,.012)
    C=q['couleurs'];rng=np.random.default_rng(4)
    for i in range(n):
        for j in range(l):
            c=C[(i*3+j*5)%len(C)];X=x-W/2+.06+(i+.5)*p;Z=z0+j*p+.05+.145;r=.14;f=rng.uniform(0,.1)
            forme(bpy.ops.mesh.primitive_cylinder_add,mat('drap'+c,c,.92),biseau=.02,vertices=32,radius=r,depth=.62,location=(X,y-.4-f,Z),rotation=(math.pi/2,0,0))
            for a in(.105,.07):forme(bpy.ops.mesh.primitive_torus_add,mat('drapf'+c,c,.95),major_radius=a,minor_radius=.012,major_segments=32,location=(X,y-.715-f,Z),rotation=(math.pi/2,0,0))
            forme(bpy.ops.mesh.primitive_cylinder_add,mat('planche0'),radius=.035,depth=.68,location=(X,y-.41-f,Z),rotation=(math.pi/2,0,0))
def miroir_pied(q):
    """Un grand miroir ovale sur pied."""
    x,y=q['ou'];h=q.get('haut',2.1);la=mat('laiton');b=mat('planche1');a=math.radians(q.get('tourne',0));g=mat('miroir','#cfe3ee',.08,.9);c=Vector((x,y,h*.55));R=Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.radians(-8),4,'X')
    def pose(o,v,e=(1,1,1)):o.matrix_world=Matrix.Translation(c)@R@Matrix.Translation(v)@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Diagonal((*e,1))
    pose(forme(bpy.ops.mesh.primitive_cylinder_add,g,vertices=64,radius=.5,depth=.03),(0,0,0),(1,h*.86,1));pose(forme(bpy.ops.mesh.primitive_torus_add,la,major_radius=.51,minor_radius=.05,major_segments=64),(0,0,0),(1,h*.86,1));pose(forme(bpy.ops.mesh.primitive_cylinder_add,b,vertices=64,radius=.5,depth=.04),(0,.04,0),(1,h*.86,1))
    for k in(-1,1):
        d=R@Vector((k*.62,0,0));d.z=0;boite((c.x+d.x,c.y+d.y,h*.32),(.08,.08,h*.64),b,.02);o=boite((c.x+d.x,c.y+d.y,.05),(.1,.7,.09),b,.03);o.rotation_euler[2]=a;forme(bpy.ops.mesh.primitive_uv_sphere_add,la,radius=.07,location=(c.x+d.x,c.y+d.y,h*.66))
def cuve(q):
    """Une cuve de teinture : le baquet du paquet, rempli d'un bain de couleur."""
    x,y=q['ou'];r=q.get('rayon',.5);h=q.get('haut',.72);b=mat('planche0');n=18
    for i in range(n):
        a=2*math.pi*i/n;o=boite((x+r*math.cos(a),y+r*math.sin(a),h/2),(.07,2*r*math.pi/n*1.02,h),mat('planche%d'%(i%3)),.015);o.rotation_euler[2]=a
    for z in(.14,h-.16):forme(bpy.ops.mesh.primitive_torus_add,mat('fer_','#5a5560',.5,.6),major_radius=r+.045,minor_radius=.022,major_segments=48,location=(x,y,z))
    m=mat('bain'+q['couleur'],q['couleur'],.18);forme(bpy.ops.mesh.primitive_cylinder_add,m,vertices=48,radius=r-.02,depth=.04,location=(x,y,h-.13));OBST.append((x,y,r+.05))
    if q.get('tissu'): # une étoffe qui trempe, le bout sur le bord
        o=boite((x+r*.55,y-.02,h-.02),(.5,.42,.05),mat('drap'+q['tissu'],q['tissu'],.92),.02);o.rotation_euler[1]=math.radians(-24);boite((x+r+.09,y-.02,h-.24),(.05,.42,.5),mat('drap'+q['tissu'],q['tissu'],.92),.02)
def bobines(q): # des bobines de fil en rang : ou [x, y, z], couleurs
    x,y,z=q['ou']
    for i,c in enumerate(q['couleurs']):
        X=x+i*.17;forme(bpy.ops.mesh.primitive_cylinder_add,mat('drap'+c,c,.9),radius=.055,depth=.13,location=(X,y,z+.09))
        for d in(.02,.165):forme(bpy.ops.mesh.primitive_cylinder_add,mat('planche2'),biseau=.008,radius=.07,depth=.025,location=(X,y,z+d))
def echevettes(q): # des écheveaux de laine teinte qui sèchent, pendus à une barre : x0, x1, y, z
    x0,x1=q['x'];y,z=q['y'],q['z'];o=forme(bpy.ops.mesh.primitive_cylinder_add,mat('planche1'),radius=.035,depth=x1-x0,location=((x0+x1)/2,y,z),rotation=(0,math.pi/2,0));n=len(q['couleurs'])
    for i,c in enumerate(q['couleurs']):
        X=x0+(i+.5)*(x1-x0)/n
        for k in(-.05,0,.05):o=forme(bpy.ops.mesh.primitive_torus_add,mat('drap'+c,c,.95),major_radius=.13,minor_radius=.045,major_segments=32,minor_segments=10,location=(X+k*.6,y-abs(k)*.4,z-.27),rotation=(math.pi/2,0,0));o.scale=(.62,2.3,1)
def rideau(q): # le rideau de la cabine d'essayage : ou [x, y], large, haut, couleur
    x,y=q['ou'];l,h=q['large'],q['haut'];import bmesh;n=60;b=bmesh.new();V=[[b.verts.new((x-l/2+l*i/n,y+.07*math.sin(i*2*math.pi*7/n)*(1 if z else 1.35),z*h+.06)) for z in(0,1)] for i in range(n+1)]
    for i in range(n):b.faces.new((V[i][0],V[i+1][0],V[i+1][1],V[i][1]))
    me=bpy.data.meshes.new('rideau');b.to_mesh(me);me.materials.append(mat('drap'+q['couleur'],q['couleur'],.92));o=bpy.data.objects.new('rideau',me);s.collection.objects.link(o);o.pass_index=5;[setattr(f,'use_smooth',True) for f in me.polygons];v=o.modifiers.new('e','SOLIDIFY');v.thickness=.03
    forme(bpy.ops.mesh.primitive_cylinder_add,mat('laiton'),radius=.03,depth=l+.3,location=(x,y,h+.08),rotation=(0,math.pi/2,0))

def garde_corps(q):
    """La rambarde d'une trémie d'escalier : du côté libre et au sud. Le nord reste ouvert, l'autre côté est contre le mur."""
    x0,y0,x1,y1=q['ou'];b=mat('planche1');c=mat('planche2')
    def pan(a,z):
        n=max(2,round(math.dist(a,z)/.42));d=[(z[i]-a[i])/n for i in(0,1)]
        for i in range(n+1):boite((a[0]+d[0]*i,a[1]+d[1]*i,.5),(.07,.07,1.0) if i%n else (.13,.13,1.12),b if i%n else c,.015)
        m=((a[0]+z[0])/2,(a[1]+z[1])/2);l=math.dist(a,z);v=abs(d[1])>abs(d[0]);boite((*m,1.02),(.12,l+.1,.08) if v else (l+.1,.12,.08),c,.025)
    c_=x1 if q.get('mur')=='ouest' else x0;pan((c_,y0),(c_,y1-.05));pan((x0,y0),(x1,y0));f=mat('fosse','#4a2f1e',.95)
    for p,t in(((x0-.02,(y0+y1)/2,-1.6),(.04,y1-y0,3.0)),((x1+.02,(y0+y1)/2,-1.6),(.04,y1-y0,3.0)),(((x0+x1)/2,y0-.02,-1.6),(x1-x0,.04,3.0)),(((x0+x1)/2,(y0+y1)/2,-3.1),(x1-x0,y1-y0,.05))):boite(p,t,f,0)
def longuevue(q):
    """Une longue-vue de cuivre sur trois pieds, pointée vers la fenêtre."""
    x,y=q['ou'];la=mat('laiton');b=mat('planche1');n=mat('cuir_noir','#3a2620',.6);c=Vector((x,y,1.35));R=Matrix.Rotation(math.radians(q.get('tourne',0)),4,'Z')@Matrix.Rotation(math.radians(-90+12),4,'X')
    def tube(m,r,l,d,r2=None):
        o=forme(bpy.ops.mesh.primitive_cone_add,m,vertices=40,radius1=r,radius2=r2 or r,depth=l,biseau=.008);o.matrix_world=Matrix.Translation(c)@R@Matrix.Translation((0,0,d))
    tube(la,.13,.62,.42,.15);tube(la,.17,.09,.74);tube(n,.11,.5,-.05,.125);tube(la,.125,.05,-.3);tube(la,.075,.34,-.46);tube(la,.1,.05,-.62)
    forme(bpy.ops.mesh.primitive_uv_sphere_add,la,radius=.11,location=(x,y,1.22))
    for a in(90,210,330):
        u=Vector((math.cos(math.radians(a))*.5,math.sin(math.radians(a))*.5,0));d=Vector((x,y,1.2))-Vector((x,y,0))-u;o=forme(bpy.ops.mesh.primitive_cylinder_add,b,radius=.035,depth=d.length,location=Vector((x,y,0))+u+d/2);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
