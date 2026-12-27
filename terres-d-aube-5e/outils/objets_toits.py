# Les images des toits de Zénith : le plateau du monte-charge, la travée du pont roulant, la poulie de la tyrolienne (dans le monde),
# et ce qu'on voit de près dans les épreuves : la réglette des douzièmes, les cellules des panneaux, le cadran du frein.   python objets_toits.py nom…
import sys;t=open('/atelier/cinq/objets_voyage.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
MES=S+'/rendu/obj5/mesures_toits.json';PPM=96
def monde(nom,W,V,zc,**extra): # une image du monde : W mètres de large, V de haut à l'écran ; pied = où tombe le point (0,0,0)
    vue(W,V,zc);sortir(nom,None,False);M=json.load(open(MES)) if os.path.exists(MES) else {};M[nom]={'l':round(W,3),'haut':round(V,3),'pied':round(.5+zc*R2/V,4),**extra};json.dump(M,open(MES,'w'),indent=1);print('MONDE',nom,M[nom],flush=True)
for n in sys.argv[1:]:
    s=s_(40);random.seed(7);s.render.film_transparent=True;nuit()
    ac=mat('ac',lin('#55607f'),.45,.7);so=mat('so',lin('#2c3350'),.55,.6);bo=plat('bois',TX_+'tx_weathered_planks.jpg',1.4,(.6,.55,.95),.6);cy=mat('cy',lin('#35d6ff'),.4,0,3.0,lin('#35d6ff'));ro=mat('ro',lin('#ff4fa8'),.4,0,3.0,lin('#ff4fa8'))
    if n=='plateau': # 4,3 m sur 1,5 : des planches dans un cadre d'acier, un garde-corps au nord, quatre anneaux
        L,P_=4.3,1.5;cube((L,P_,.1),0,0,-.05,bo,.01);cube((L+.12,.1,.16),0,-P_/2,-.06,ac,.02);cube((L+.12,.1,.16),0,P_/2,-.06,ac,.02)
        for x in(-L/2,L/2):cube((.1,P_+.1,.16),x,0,-.06,ac,.02)
        for x in(-L/2+.05,-L/6,L/6,L/2-.05):cube((.07,.07,.95),x,P_/2,.47,ac,.01)
        cube((L,.06,.06),0,P_/2,.92,ac,.02);cube((L,.05,.05),0,P_/2,.5,so,.02);cube((1.2,.04,.1),0,P_/2-.04,.72,cy,.01)
        for x in(-L/2+.15,L/2-.15):
            for y in(-P_/2+.12,P_/2-.12):tore(.09,.025,.03,so,x,y)
        monde('plateau',4.7,1.5*R2+1.5,.3)
    elif n=='travee': # la travée du pont roulant : 5,4 m sur 3,1, un platelage d'acier, les deux rails, des traverses
        L,P_=5.4,3.1;cube((L,P_,.16),0,0,-.08,so,.02);cube((L,.12,.3),0,-P_/2,-.1,ac,.02);cube((L,.12,.3),0,P_/2,-.1,ac,.02)
        for i in range(9):cube((.22,1.5,.05),-L/2+.35+i*(L-.7)/8,0,.025,bo,.01)
        for y in(-.52,.52):cube((L,.07,.09),0,y,.08,ac,.01)
        for x in(-L/2+.3,L/2-.3):
            for y in(-P_/2+.2,P_/2-.2):cube((.3,.08,.04),x,y,.02,ro,.005)
        monde('travee',5.8,3.1*R2+.7,.05)
    elif n=='poulie': # deux flasques, un réa, une poignée en dessous
        for y in(-.035,.035):rond(.15,.02,0,ac,0,y,48)
        for o in [o for o in s.objects if o.type=='MESH']:o.rotation_euler=(rad(90),0,0);o.location=(0,o.location.y,.62)
        cube((.04,.04,.42),0,0,.36,so,.01);cube((.46,.05,.05),0,0,.15,ac,.02);cube((.1,.06,.06),-.2,0,.15,cy,.02);cube((.1,.06,.06),.2,0,.15,cy,.02)
        monde('poulie',.7,.95,.42)
    elif n=='caisse_b': # la troisième caisse du wagon de la Bleue : la même que les deux qui sont peintes dans le décor
        import glob;L=glb(glob.glob(S+'/qt/og/survival-kit/**/box-large.glb',recursive=True)[0]);lisse(L);p=pivot(L,1,(0,0,-8));k=.9/p['h'];p.scale=(k,)*3;p.location=(0,0,.45);bpy.context.view_layer.update()
        monde('caisse_b',1.5,1.7,.45)
    # ---- ce qu'on voit de près ----
    elif n in('reglette12','reglette'): # la réglette de la charge : de 0 à 1, un trait par douzième (ou nue : seulement 0 et 1)
        cl=mat('cl',lin('#c9d6f2'),.5);cube((12.6,.9,.08),0,0,0,ac,.03)
        for i in range(13):
            if n=='reglette' and i%12:continue
            g=i%12==0;m6=i%6==0;h=.62 if g else .46 if m6 else .3;cube((.05 if g else .03,h,.02),i-6,.45-h/2,.045,cl,.003)
        carre(n,12.8,1.0,1536)
    elif n=='cellules': # un mètre carré de panneau : quatre cellules de verre bleu nuit, leurs fils d'argent
        ve=mat('ve',lin('#16204a'),.12,.3);ar=mat('ar',lin('#9fb0d8'),.35,.8);cube((2,2,.04),0,0,0,ve,.001)
        for v in(-1,0,1):cube((.035 if v==0 else .07,2,.012),v,0,.024,ar,.001);cube((2,.035 if v==0 else .07,.012),0,v,.024,ar,.001)
        for v in(-.5,.5):
            for w in(-.75,-.25,.25,.75):cube((.012,.44,.008),v+w*.0+(.0),w,.022,ar,.001)
        carre('cellules',2,2,256)
    elif n=='frein': # le cadran du frein : douze crans
        cl=mat('cl',lin('#c9d6f2'),.5);no=mat('no',lin('#1b2036'),.5);rond(1.5,.14,0,ac);rond(1.38,.06,.06,mat('fd',lin('#232a48'),.6));tore(1.43,.06,.08,so)
        for i in range(25):
            a=90+135-270*i/24;g=i%2==0;l=.24 if g else .12;cube((l,.05 if g else .028,.02),math.cos(rad(a))*(1.3-l/2),math.sin(rad(a))*(1.3-l/2),.095,cl,.003,(0,0,rad(a)))
            if g:texte(str(i//2),.22,cl,(math.cos(rad(a))*.86,math.sin(rad(a))*.86,.1),relief=.008)
        texte('FREIN',.17,cy,(0,-.62,.1),relief=.008);carre('frein',3.1,3.1,520)
    elif n=='aiguille_frein':
        cube((.07,1.25,.04),0,.48,.05,ro,.03);rond(.13,.1,.08,ac);carre(n,3.1,3.1,420)
