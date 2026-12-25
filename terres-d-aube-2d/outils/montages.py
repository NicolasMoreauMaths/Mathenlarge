import os
# Les pièces montées sur mesure des maisons : cheminée, horloge, tableaux, guirlande, couverture, râtelier de clés… Appelées par « montages » dans carte.json.
from commun import *
import numpy as np
from mathutils import Matrix
NOMS=('cheminee','horloge','image_','guirlande','couverture','cles','caisse','miroir','etagere','cloison','corde_','ardoise_','feuille')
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
