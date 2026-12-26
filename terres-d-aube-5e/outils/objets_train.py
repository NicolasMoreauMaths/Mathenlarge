# Les images du train de la Compagnie Vesper : la locomotive (sans toit : on y voit qui conduit), le tender et le wagon plat, chacun sous 32 caps (grille de 8 colonnes),
# et, pour la locomotive et le tender, « l'avant » : ce qui passe devant les passagers (les flancs côté caméra).   python objets_train.py loco tender wagon | essai
import sys;t=open('/atelier/cinq/objets_voyage.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
import bmesh
MES=S+'/rendu/obj5/mesures_train.json';PPM=88;TR=S+'/qt/og/train-kit/z/Models/GLB format/';E_=1.5;NC=32;COL=8;CAB=1.02;CU,CV,SOL=-1.12,.3,.84 # la cabine : où l'on se tient (en arrière du milieu, de part et d'autre), hauteur du plancher
PASS=lambda cap:min(CU*math.sin(math.radians(cap))+v*math.cos(math.radians(cap)) for v in(-CV,CV))-.14 # le nord du plus au sud des deux passagers
def grille(nom,W,V,zc,groupes,extra): # comme passes(), mais en plusieurs rangées
    vue(W,V,zc);I=[]
    for g in groupes:
        for o in s.objects:
            if o.type in('MESH','CURVE'):o.hide_render=o not in g
        s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/obj5/_{nom}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True);im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.4,.5)/np.maximum(al,.02),0,1)**.92;I.append(np.concatenate([np.where(al>.01,rgb,0),al],-1))
    while len(I)%COL:I.append(np.zeros_like(I[0]))
    Image.fromarray((np.concatenate([np.concatenate(I[i:i+COL],1) for i in range(0,len(I),COL)],0)*255+.5).astype(np.uint8)).save(SO+nom+'.webp',quality=88)
    M=json.load(open(MES)) if os.path.exists(MES) else {};M[nom]={'l':round(W,3),'haut':round(V,3),'pied':round(.5+zc*R2/V,4),'n':len(groupes),'col':COL,**extra};json.dump(M,open(MES,'w'),indent=1);print('OBJET',nom,I[0].shape,M[nom],flush=True)
def modele(f,cabine=False): # un véhicule du kit, l'avant du côté des x, à l'échelle du jeu ; la cabine de la locomotive est coupée à hauteur de poitrine
    L=[o for o in glb(TR+f) if o.type=='MESH']
    if cabine:
        for o in L:
            b=bmesh.new();b.from_mesh(o.data);mw=o.matrix_world;F=[q for q in b.faces if all((mw@v.co).y>.12 for v in q.verts)];G=list({v for q in F for v in q.verts})+list({e for q in F for e in q.edges})+F
            if G:bmesh.ops.bisect_plane(b,geom=G,plane_co=mw.inverted()@Vector((0,0,CAB)),plane_no=mw.inverted().to_3x3()@Vector((0,0,1)),clear_outer=True)
            b.to_mesh(o.data);b.free()
    lisse(L);pivot(L,E_,(0,0,90));bpy.context.view_layer.update();return L
def livree(L,bleu,bois=None): # les wagons du kit sont gris : la caisse prend le bleu de la Compagnie, le plancher du wagon plat devient du bois
    z0=min((o.matrix_world@v.co).z for o in L for v in o.data.vertices)
    for o in L:
        me=o.data;uv=me.uv_layers.active;img=next((n.image for m in me.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image),None)
        if o.name.startswith('wheel') or not uv or not img:continue
        W_,H_=img.size;px=np.array(img.pixels[:]).reshape(H_,W_,-1);ib=len(me.materials);me.materials.append(bleu);iw=ib
        if bois:iw=len(me.materials);me.materials.append(bois)
        R3=o.matrix_world.to_3x3()
        for q in me.polygons:
            u=np.mean([uv.data[i].uv[:] for i in q.loop_indices],0);c=px[int(u[1]%1*H_)%H_,int(u[0]%1*W_)%W_,:3]
            if c.min()>.5 and c.max()-c.min()<.14:q.material_index=iw if bois and (R3@q.normal).z>.9 and (o.matrix_world@q.center).z-z0>.5 else ib
def devant(G0,cap,y0): # la copie tournée, dont on ne garde que ce qui est au sud de y0 (devant le passager)
    G=copie(G0,(0,0,cap))
    for o in G:
        o.data=o.data.copy();b=bmesh.new();b.from_mesh(o.data);mw=o.matrix_world;r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=mw.inverted()@Vector((0,y0,0)),plane_no=mw.inverted().to_3x3()@Vector((0,1,0)),clear_outer=True);b.to_mesh(o.data);b.free()
    return G
for n in sys.argv[1:]:
    s=s_(26);random.seed(7);s.render.film_transparent=True;jour()
    if n=='essai2': # regarder la livrée des wagons
        G=[]
        for i,f in enumerate(('train-carriage-coal.glb','train-carriage-flatbed.glb')):
            G0=modele(f);livree(G0,mat('bleu',lin('#3f5fc4'),.55),plat('bois',TX_+'tx_weathered_planks.jpg',1.4,(.5,.8,1.25),.6) if i else None);G+=[G0,copie(G0,(0,0,45))]
        W=4.6;V=W*R2+2.6;grille('_essai',W,V,.8,G,{});break
    if n=='essai':
        G0=modele('train-locomotive-c.glb',True);G=[G0,devant(G0,0,PASS(0)),copie(G0,(0,0,135)),devant(G0,135,PASS(135)),copie(G0,(0,0,270)),devant(G0,270,PASS(270))];W=4.9;V=W*R2+3.0;grille('_essai',W,V,.9,G,{})
    elif n in('loco','tender','wagon'):
        G0=modele({'loco':'train-locomotive-c.glb','tender':'train-carriage-coal.glb','wagon':'train-carriage-flatbed.glb'}[n],n=='loco')
        if n!='loco':livree(G0,mat('bleu',lin('#3f5fc4'),.55),plat('bois',TX_+'tx_weathered_planks.jpg',1.4,(.5,.8,1.25),.6) if n=='wagon' else None)
        W={'loco':4.9,'tender':4.6,'wagon':4.6}[n];H={'loco':3.0,'tender':2.6,'wagon':1.9}[n];V=W*R2+H;A=[360*i/NC for i in range(NC)]
        base=round(-min((o.matrix_world@v.co).z for o in G0 for v in o.data.vertices),3) # le modèle est centré : ses roues sont à -base
        grille(n,W,V,H*.3,[G0]+[copie(G0,(0,0,a)) for a in A[1:]],{'base':base,**({'cabine':[CU,CV,SOL]} if n=='loco' else {})})
        if n=='loco':
            for o in list(s.objects):
                if o.type=='MESH' and o not in G0:bpy.data.objects.remove(o)
            grille('loco_avant',W,V,H*.3,[devant(G0,a,PASS(a)) for a in A],{})
    # ---- ce qu'on voit de près dans les épreuves ----
    elif n=='pendule': # la pendule de gare : 60 traits, 12 nombres
        la=laiton();no=mat('no',lin('#2a2019'),.5);rond(1.5,.14,0,la);rond(1.38,.06,.06,mat('iv',lin('#cdbf9b'),.6));tore(1.43,.06,.08,la)
        for v in range(60):
            a=90-v*6;g=v%5==0;l=.2 if g else .09;cube((l,.05 if g else .022,.02),math.cos(rad(a))*(1.32-l/2),math.sin(rad(a))*(1.32-l/2),.095,no,.003,(0,0,rad(a)))
            if g:texte(str(v//5 or 12),.25,no,(math.cos(rad(a))*.93,math.sin(rad(a))*.93,.1),relief=.008)
        carre('pendule',3.1,3.1,820)
    elif n in('pendule_min','pendule_h'): # les aiguilles, pointées vers midi, sur un carré de la taille de la pendule
        a=mat('a',lin('#231a14'),.4,.3);l=1.16 if n=='pendule_min' else .74;cube((.075 if n=='pendule_min' else .11,l+.22,.04),0,l/2-.11,.05,a,.03)
        if n=='pendule_min':rond(.1,.1,.08,laiton())
        carre(n,3.1,3.1,620)
    elif n=='manometre': # l'allure : la zone verte, c'est « lent » ; au bout, le rouge
        la=laiton();no=mat('no',lin('#2a2019'),.5);ve=mat('ve',lin('#3f9a54'),.5);ro=mat('ro',lin('#b8432f'),.5);gr=mat('gr',lin('#b9ae97'),.5);rond(1.5,.14,0,la);rond(1.38,.06,.06,mat('iv',lin('#cdbf9b'),.6));tore(1.43,.06,.08,la)
        for i in range(81):
            f=i/80;a=90+120-240*f;m=ve if f<=2.4/5.2 else ro if f>.93 else gr;cube((.2,.062,.02),math.cos(rad(a))*1.2,math.sin(rad(a))*1.2,.095,m,.003,(0,0,rad(a)))
        for f in(0,2.4/5.2,1):a=90+120-240*f;cube((.34,.04,.025),math.cos(rad(a))*1.15,math.sin(rad(a))*1.15,.1,no,.003,(0,0,rad(a)))
        texte('LENT',.2,ve,(-.62,.1,.1),relief=.008);texte('ALLURE',.15,no,(0,-.72,.1),relief=.008);carre('manometre',3.1,3.1,520)
    elif n=='aiguille_mano':
        a=mat('a',lin('#a8321c'),.4,.2);cube((.07,1.3,.04),0,.5,.05,a,.03);rond(.13,.1,.08,laiton());carre(n,3.1,3.1,420)
    elif n=='regle_plan': # la règle du plan : 10 cm, un trait par millimètre, un nombre par centimètre
        la=laiton();no=mat('no',lin('#2a2019'),.5);cube((10.7,1.15,.08),0,0,0,la,.03)
        for i in range(101):
            g=i%10==0;m5=i%5==0;h=.5 if g else .36 if m5 else .22;cube((.035 if g else .02,h,.02),i/10-5,.575-h/2,.045,no,.003)
            if g:texte(str(i//10),.3,no,(i/10-5,-.22,.045),relief=.008)
        carre('regle_plan',10.9,1.3,2180)
    elif n=='pelle': # la pelle du kit, chargée de charbon
        L=glb(S+'/oga7/grave/Models/GLB format/shovel.glb');lisse(L);pivot(L,3.2/max(.01,taille(L)),(0,0,0));ch=mat('ch',lin('#22242a'),.45)
        B=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];print('PELLE',[round(min(q[k] for q in B),2) for k in range(3)],[round(max(q[k] for q in B),2) for k in range(3)])
        cam((0,-1,1),3.6,520,520);sortir('pelle',None)
    elif n=='charbon':
        ch=mat('ch',lin('#22242a'),.4)
        for x,y,r in((0,0,.5),(.55,.2,.36),(-.5,.25,.38),(.15,-.45,.34)):bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,r*.7));o=bpy.context.object;o.scale=(1,.85,.75);o.rotation_euler=(x*2,y*3,r*9);o.data.materials.append(ch)
        cam((0,-1,1),2.4,300,300);sortir('charbon',None)
    elif n=='foyer': # la porte du foyer, ouverte sur le feu
        fe=mat('fe',lin('#3a3f4a'),.45,.8);feu=mat('feu',lin('#e8601c'),.5,0,1.6,lin('#ff6a14'));br=mat('br',lin('#ffb040'),.5,0,2.6,lin('#ffa030'))
        cube((3.0,2.6,.2),0,0,0,fe,.08);rond(1.0,.1,.12,feu);rond(.55,.1,.16,br);tore(1.05,.1,.18,fe)
        for i in range(12):a=i*30;rond(.07,.08,.16,laiton(),math.cos(rad(a))*1.28,math.sin(rad(a))*1.28,12)
        carre('foyer',3.1,2.7,560)
    elif n=='rampe': # la planche de Mathurin, vue de côté : 100 de long, 4 de haut (le dessin grossit la pente)
        b=plat('b',TX_+'tx_weathered_planks.jpg',1.4,(.5,.85,1.4),.6);me=bpy.data.meshes.new('r');me.from_pydata([(-5,-.4,0),(5,-.4,0),(5,-.4,1.6),(-5,.4,0),(5,.4,0),(5,.4,1.6)],[],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]);o=bpy.data.objects.new('r',me);s.collection.objects.link(o);me.materials.append(b)
        no=mat('no',lin('#2a2019'),.5)
        for i in range(5):cube((.06,.3,.34),-5+i*2.5,-.45,-.2,no,.01)
        cam((0,-1,.12),10.6,1060,300,0,(0,0,.62));sortir('rampe',None,False)
    elif n=='loco_profil':
        G0=modele('train-locomotive-c.glb',True);cam((0,-1,.12),4.6,460,300,0,(0,0,.1));sortir('loco_profil',None)
    elif n=='borne': # les bornes de la voie, numérotées (trois images)
        pi=plat('pi',TX_+'tx_weathered_planks.jpg',1.2,(.52,.25,1.5),.5);no=mat('no',lin('#2a2019'),.5);bl=mat('bl',lin('#e9e2d0'),.6)
        for k in'123':
            for o in list(s.objects):
                if o.type in('MESH','FONT','CAMERA'):bpy.data.objects.remove(o)
            cube((.42,.3,.95),0,0,.475,pi,.05);cube((.36,.04,.4),0,-.16,.66,bl,.01);texte(k,.36,no,(0,-.19,.66),rot=(90,0,0),relief=.01);cam((0,-1,1),1.5,150,150);sortir('borne_'+k,None)
