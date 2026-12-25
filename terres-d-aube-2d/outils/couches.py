# Le salon : une seule pièce visible par rendu (COUCHE=tete:raie, corps:Mage, cape:Mage, chapeau:Mage_Hat), les autres la cachent là où elles passent devant.
# PASSE=teinte : la même image, mais en rouge la zone de la première couleur, en vert celle de la seconde (le jeu y met la couleur choisie).
import os,json,math,bpy,numpy as np
from coiffures import tete_nue,tete_origine,cheveux,C,S
T=json.load(open(S+'/atelier/tenues.json'));NEUTRE=.6
def zones(o,R):
    # 1 : première couleur, 2 : seconde, 0 : on n'y touche pas. Une valeur par point de la texture.
    im=next(x.image for x in o.material_slots[0].material.node_tree.nodes if x.type=='TEX_IMAGE');a=np.array(im.pixels[:]).reshape(-1,4);r,g,b=a[:,0],a[:,1],a[:,2]
    mx=a[:,:3].max(1);mn=a[:,:3].min(1);l=(mx+mn)/2;d=mx-mn;d0=np.where(d==0,1,d);h=np.where(mx==r,((g-b)/d0)%6,np.where(mx==g,(b-r)/d0+2,(r-g)/d0+4))*60;s=np.where(d==0,0,d/np.maximum(1e-6,1-abs(2*l-1)));z=np.zeros(len(a),int)
    for k,L in enumerate(R,1):
        for h0,h1,s0,s1,l0,l1 in L:z[(h>=h0)&(h<h1)&(s>=s0)&(s<=s1)&(l>=l0)&(l<=l1)&(z==0)]=k
    return im,a,l,z
def matiere(nom,im=None,coul=None,emet=False,rug=.62):
    m=bpy.data.materials.new(nom);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    if emet:
        e=t.nodes.new('ShaderNodeEmission');t.links.new(e.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]);cible=e.inputs[0]
    else:cible=b.inputs['Base Color'];b.inputs['Roughness'].default_value=rug;b.inputs['Specular IOR Level'].default_value=.25
    if im:x=t.nodes.new('ShaderNodeTexImage');x.image=im;t.links.new(x.outputs[0],cible)
    else:cible.default_value=(*coul,1)
    return m
def habiller(o,R,emet):
    im,a,l,z=zones(o,R);n=im.copy()
    if emet:q=np.zeros_like(a);q[:,3]=1;q[z==1,0]=1;q[z==2,1]=1;n.colorspace_settings.name='Non-Color'
    else:
        q=a.copy();lum=(a[:,:3]@np.array([.3,.59,.11]));W,H=im.size;uv=o.data.uv_layers.active.data
        pts=[(min(H-1,int((sum(uv[l].uv.y for l in f.loop_indices)/len(f.loop_indices)%1)*H))*W+min(W-1,int((sum(uv[l].uv.x for l in f.loop_indices)/len(f.loop_indices)%1)*W)),f.area) for f in o.data.polygons]
        for k in(1,2):
            m=z==k
            if m.any():u=[(lum[i],w) for i,w in pts if z[i]==k];v=np.clip(lum[m]/(sum(x*w for x,w in u)/sum(w for x,w in u) if u else np.median(lum[m])),.05,3)**(.4 if o.name.endswith('_Head') and k==1 else 1)*NEUTRE;v=np.clip(v,0,1);q[m,:3]=v[:,None]
    n.pixels[:]=q.ravel().tolist();n.update();o.material_slots[0].material=matiere(o.name,n,emet=emet)
def appliquer(s,couche):
    sorte,nom=couche.split(':');emet=os.environ.get('PASSE')=='teinte';B={o.name:o for o in s.objects if o.type=='MESH'};corps=nom if sorte in('corps','cape') else 'Rogue'
    membres=[B[corps+'_'+m] for m in('ArmLeft','ArmRight','Body','LegLeft','LegRight')];t=[];poils=[]
    og=T['tetes_origine'].get(nom) if sorte=='tete' else None
    t=[tete_origine(og['piece'])] if og else list(tete_nue())
    if sorte=='tete' and nom!='nue' and not og:h=cheveux(nom);poser(h,t[0]);poils=[h]+(t[1:] if C[nom].get('calotte') else [])
    if sorte=='tete':vis,cache=t+[h for h in poils if h not in t],membres
    elif sorte=='corps':vis,cache=membres,[]
    elif sorte=='cape':vis,cache=[B[nom+'_Cape']],membres+t
    else:vis,cache=[B[nom]],t+membres
    for o in list(s.objects):
        if o.type=='MESH' and o not in vis+cache:bpy.data.objects.remove(o)
    for o in cache:o.is_holdout=True
    for o in vis:
        if o in poils:o.data.materials.clear();o.data.materials.append(matiere('poils',coul=(1,0,0) if emet else (NEUTRE**2.2,)*3,emet=emet,rug=.5));continue
        habiller(o,(og['zones'] if og else T['peau']) if sorte=='tete' else T[sorte][nom]['zones'],emet)
    for o in vis+cache:
        for f in o.data.polygons:f.use_smooth=True
    if emet:s.cycles.samples=6;s.view_settings.view_transform='Raw';s.world.use_nodes=True
def poser(h,modele):
    # Les cheveux suivent la tête : même squelette, tout le poids sur l'os de la tête.
    arm=modele.find_armature();g=h.vertex_groups.new(name='head');g.add(range(len(h.data.vertices)),1,'REPLACE');h.parent=modele.parent;h.matrix_parent_inverse=modele.matrix_parent_inverse.copy();h.matrix_basis=modele.matrix_basis.copy()
    m=h.modifiers.new('a','ARMATURE');m.object=arm
