# Écrit contenu/zones/m_<maison>/carte.json : les pièces où l'on entre. python carte_maisons.py [noms]
# Repère : x = 0 au milieu, y = 0 au bord sud, y = prof au mur du fond. o(modèle, x, y, tourne, taille, encombrement, hauteur).
import json,os,sys
S=__import__('os').environ['ATELIER']
AUBE={"ciel":["#c4b2c4",.95],"soleil":["#ffd9a6",1.6,-60,58,6],"fenetres":3.0,"lampes":1,"exposition":.22}
class M:
    def __init__(m,nom,lisez,large,prof,murs,sol='Floor_WoodDark',mur='Plaster',porte=0,etages=1,**k):
        m.nom=nom;m.l=large;m.p=prof;m.O=[];m.T=[];m.L=[];m.B=[];m.J=[];m.A={};m.P=[];m.porte=porte;x=large/2;m.k=k
        m.sols=[[sol,-x,0,x,prof]];m.murs=[{"mur":mur,"nord":prof,"ouest":-x,"etages":murs.split('/'),"poteaux":2}];m.h=3*len(murs.split('/'));m.lisez=lisez
        for e,mot in enumerate(murs.split('/')):
            for i,c in enumerate(mot):
                if c in'Ff':m.J.append([-x+2*i+1,prof-.8,3*e+1.8,1.2,1.3,{'Floor_WoodLight':.28,'Floor_UnevenBrick':.4,'Floor_RedBrick':.45}.get(sol,.62)])
        if not k.get('etage'):m.T.append({"quoi":"tapis","ou":[porte-.75,.12,porte+.75,.95],"couleur":k.get('paillasson','#7a5a34')})
    def o(m,n,x,y,r=0,e=1,enc=0,z=0):m.O.append([n,x,y,r,e,enc,round(z+BAS.get(n,0)*(e if not isinstance(e,tuple) else e[2]),3)]);return m
    def bloc(m,*q):m.B.append(list(q));return m
    def t(m,quoi,**k):m.T.append({"quoi":quoi,**k});return m
    def livres(m,x,y,larg=1.45):
        for i,z in enumerate(LZ):
            k=(i+int(x*3))%4
            if k==3:m.o('Book_Stack_1',x-.35,y,20,1.1,0,z).o('BookGroup_Small_%d'%(1+i%3),x+.3,y,0,1.1,0,z)
            else:m.o('BookGroup_Medium_%d'%(k+1),x,y,0,1.12,0,z)
        return m
    def monte(m,x,y,e=.8): # un escalier que l'on gravit vers le nord : son pied est en y
        m.o('Stair_Interior_Solid',x,y,0,(e,e,.92)).o('Stair_Interior_Rails',x,y,0,(e,e,.92)).bloc(x-.86*e-.12,y+.1,x-.86*e+.08,y+4.4*e).bloc(x+.86*e-.08,y+.1,x+.86*e+.12,y+4.4*e);m.P=[{"de":[x,y],"a":[x,y+4.3*e],"demi":.86*e,"hauteur":0,"pente":2.75}];return m
    def trou(m,x,y0,y1,l=1.7): # à l'étage : l'ouverture contre un mur, et l'escalier qui descend vers le sud
        X=m.l/2;S=m.sols[0][0];o=x<0;m.sols=[q for q in([S,-X,0,x-l/2,m.p],[S,x-l/2,0,x+l/2,y0],[S,x-l/2,y1,x+l/2,m.p],[S,x+l/2,0,X,m.p]) if q[3]-q[1]>.05];m.o('Stair_Interior_Solid',x,y1-4.35*.8,0,(.8*l/1.45,.8,.98),0,-3.0)
        c=x+l/2 if o else x-l/2;m.bloc(c-.12,y0-.15,c+.12,y1-.1).bloc(x-l/2,y0-.15,x+l/2,y1-1.3).lampe(x,y0+1.2,-1.1,2.2);m.t('garde_corps',ou=[x-l/2,y0,x+l/2,y1],mur='ouest' if o else 'est');m.P=[{"de":[x,y1],"a":[x,y1-1.3],"demi":l/2-.1,"hauteur":0,"pente":-1.0}];return m
    def lampe(m,x,y,z,k=.6):m.L.append([x,y,z,k]);return m
    def table(m,x,y,l=2.55,p=1.0,n='Table_Large',e=1,r=0):m.o(n,x,y,r,e);m.bloc(x-l/2,y-p/2,x+l/2,y+p/2);return m
    def tableau(m,img,x,z,l,h,cadre=1,coupe=None):return m.t('image_',ou=[x,m.p-.12,z],taille=[l,h],image=img,cadre=cadre,**({'coupe':coupe} if coupe else {}))
    def gros(m,nom,oeil,vise,angle,**k):m.A[nom]={"oeil":oeil,"vise":vise,"angle":angle,**k};return m
    def carte(m):
        x=m.l/2;marge=max(0,(18.4-m.l)/2)
        K={"ouest":-x-marge,"est":x+marge,"sud":-2.6,"nord":m.p+m.h+1.0,"points_par_metre":120,"tuiles":[2,1]}
        D={"_lisez-moi":m.lisez+" Écrite par outils/carte_maisons.py, composée par outils/interieur.py.","interieur":True,"cadre":K,"marche":[[-x+.35,.25,x-.35,m.p-.55],*([] if m.k.get('etage') else [[m.porte-.8,-.75,m.porte+.8,.6]])],"blocs":m.B,"planchers":m.P,"herbes_hautes":[],
         "sols":m.sols+([] if m.k.get('etage') else [["Floor_WoodDark",m.porte-1,-1.0,m.porte+1,0]]),"murs":m.murs,"cotes":[[-x-.1,0,m.p,m.h],[x+.1,0,m.p,m.h]],"objets":m.O,"montages":m.T,"lampes":[[a,b,c+.25,k*.5] for a,b,c,k in m.L]+[[a,m.p*b,5.6,.95*m.k.get('clarte',.9)] for a,b in((-x*.62,.3),(0,.45),(x*.62,.3))],"jours":m.J,
         "ambiances":{"aube":{**AUBE,**m.k.get('ambiance',{})}},"arenes":{"ciels":{"aube":{"degrade":[[0,"#2a1c1a"],[1,"#120b10"]],"nuage":"#2a1c1a","nuages":0,"clarte":1}},**m.A}}
        d=S+'/jeu/contenu/zones/m_'+m.nom;os.makedirs(d,exist_ok=True);json.dump(D,open(d+'/carte.json','w'),ensure_ascii=False,indent=1)
BAS=json.load(open(S+'/atelier/bas.json'))
T={}
LZ=(.77,1.15,1.53,1.92)
def piece(*a,**k):m=M(*a,**k);T[m.nom]=m;return m
# ---------- Bourg-Aurore ----------
m=piece('maman',"Chez toi : la grande pièce.",12,7.4,'F#p##F')
m.o('Bookcase_2',-4.9,6.95,0,1,0).livres(-4.9,6.95).bloc(-5.7,6.6,-4.1,7.4)
m.t('cheminee',ou=[3.0,7.4],large=2.3).bloc(1.7,6.3,4.3,7.4)
m.o('Cauldron',1.5,6.2,20,.62,.35).o('Cabinet',5.1,7.0,0,1,0).bloc(4.4,6.6,5.9,7.4).o('Pot_1',5.0,7.0,0,.8,0,1.0).o('Mug',5.5,6.95,0,1.2,0,1.0)
m.t('tapis',ou=[-1.9,2.1,2.7,5.0],couleur='#8e3b3f').table(.4,3.5)
for x,y,r in((-.35,4.35,0),(1.15,4.35,0),(-.35,2.6,180),(1.15,2.6,180)):m.o('Chair_1',x,y,r,.95,.3)
m.o('bread',0.1,3.5,60,1,0,.82).o('CandleStick_Triple',.75,3.55,0,.8,0,.82).o('Mug',-.4,3.3,0,1.2,0,.82).o('Table_Plate',1.3,3.3,0,1,0,.82).lampe(.75,3.4,1.7,.55)
m.o('Chair_1',-4.6,4.9,60,.95,.32)
m.o('Barrel',-5.35,3.3,20,.9,.45).o('Barrel',-5.3,2.35,60,.9,.45).o('Barrel_Apples',5.2,1.2,0,.9,.45)
m.o('Vase_2',5.3,2.4,0,.9,.4).o('Vase_4',4.7,.8,0,1,.3).o('Vase_4',-5.4,.75,0,1.05,.3).o('Vase_2',-3.2,6.6,0,.75,.35)
m.o('grande_plante',5.4,5.6,0,.9,.35)
m.tableau('peintures/village/plan.webp',.9,2.0,1.35,.95,'or',[.25,.3,.65,.72])
m.o('FarmCrate_Carrot',3.9,.9,10,.8,.45)
m.o('Banner_1',-3.55,7.25,0,.7,0,2.3).o('Bench',-5.0,5.9,0,.01) if 0 else None
m.o('plante1',-3.6,6.9,0,1.3,0,0) if 0 else None
m.t('etagere',ou=[-2.95,7.3,1.55],large=1.0).o('plante2',-3.2,7.1,0,.9,0,1.58).o('Bottle_1',-2.85,7.1,0,1,0,1.58).o('SmallBottles_1',-2.6,7.1,0,1.3,0,1.58)
# ta chambre : presque vide, à meubler
m=piece('chambre',"Ta chambre : presque vide, l'élève la meuble.",12,8,'F##F#F',sol='Floor_WoodLight',clarte=1.2,paillasson='#3f6ea8')
m.t('etagere',ou=[-2.0,7.9,1.75],large=3.7).t('etagere',ou=[3.0,7.9,1.75],large=1.5).o('Torch_Metal',-4.1,7.75,0,.85,0,1.9).lampe(-4.1,7.3,2.4,.5)
m=piece('jeanne',"La chaumière de Jeanne, la grand-mère de Timéo.",10,6.6,'F#F##')
m.t('horloge',ou=[-2.0,6.35]).bloc(-2.5,6.0,-1.5,6.6).o('poele',2.0,6.05,0,1,0).bloc(1.2,5.6,2.9,6.6).lampe(2.0,5.3,1.1,.5)
m.o('Cabinet',-3.5,6.2,0,1,0).bloc(-4.3,5.9,-2.8,6.6).o('Vase_4',-3.9,6.2,0,.8,0,.99).o('BookGroup_Small_1',-3.2,6.2,0,1,0,.99)
m.o('tapis_rond',-.4,3.2,0,1.35).o('fauteuil',-2.0,3.6,50,1,.6).o('fauteuil_rouge',1.4,3.7,-50,1,.6).o('table_ronde',-.3,3.4,0,.72,.5).o('Mug',-.45,3.4,0,1.1,0,.99).o('cookie',-.1,3.3,0,1.2,0,.99).o('cookie',-.05,3.45,0,1.2,0,.64)
m.table(3.7,3.5,1.7,.95,'table_nappe').o('pie_apple',3.45,3.5,0,1.1,0,.86).o('Pot_1',4.05,3.5,0,.6,0,.86)
m.o('Bed_Twin2',-3.9,1.9,0,.85,0).bloc(-4.8,.8,-3.0,3.0).o('coussin',1.55,3.75,-50,.8,0,.5).o('plante2',.45,6.3,0,1.2,.25).o('grande_plante',4.4,6.0,0,.85,.35).o('Barrel_Apples',4.4,1.0,0,.85,.45).o('BookStand',3.0,1.3,-20,.9,.4)
m.tableau('peintures/route1/plan.webp',4.0,2.0,1.1,.9,1,[.1,.2,.5,.5])
m=piece('ysee',"L'atelier d'Ysée.",12,7.4,'F#F###',mur='UnevenBrick',sol='Floor_UnevenBrick')
m.o('Workbench',-3.0,6.55,0,1.15,0).bloc(-4.2,6.0,-1.8,7.4).o('Book_Stack_2',-3.8,6.55,15,1.2,0,.9).o('SmallBottles_1',-2.3,6.5,0,1.5,0,.9)
m.t('etagere',ou=[-3.0,7.25,1.95],large=2.3)
for i,(n,x,e) in enumerate((('Potion_2',-3.9,1.7),('Potion_1',-3.45,2.0),('Potion_2',-3.0,1.7),('Potion_4',-2.55,1.9),('Potion_2',-2.1,1.7))):m.o(n,x,7.08,0,e,0,1.98)
m.o('Bookcase_2',4.7,6.95,0,1,0).livres(4.7,6.95).bloc(3.8,6.6,5.6,7.4).o('Bookcase_2',3.0,6.95,0,1,0).livres(3.0,6.95).bloc(2.2,6.6,3.9,7.4)
m.o('Cauldron',.2,4.9,0,1.0,.65).lampe(.2,4.7,1.2,.6).table(-3.2,3.1).o('Scroll_1',-3.7,3.1,20,1.2,0,.82).o('Scroll_2',-2.7,3.3,-30,1.3,0,.82).o('CandleStick',-3.1,3.35,0,1,0,.82).o('Book_7',-2.4,2.9,15,1.1,0,.82).o('Potion_4',-4.1,3.4,0,1.3,0,.82).lampe(-3.1,3.1,1.7,.45)
m.o('Stool',-3.2,2.1,0,1,.3).o('BookStand',3.4,3.4,-25,1.1,.45).o('CandleStick_Stand',4.6,3.6,0,1,.3).lampe(4.6,3.4,1.9,.55)
m.t('ardoise_',ou=[1.05,7.3,1.75],taille=[1.5,1.05]).o('Book_Stack_1',4.9,1.6,20,1.4,.35).o('Book_Stack_2',5.3,2.3,-10,1.3,.3).o('Crate_Wooden',-5.2,1.0,14,.9,.55).o('Cage_Small',-5.2,4.9,20,.9,.55).o('Vase_2',-5.3,6.6,0,.85,.4).o('grande_plante',5.4,5.4,0,.85,.35)
m.t('tapis',ou=[-1.2,1.5,2.4,3.8],couleur='#3c4f86')
F_=['Potion_2','Potion_1','Potion_2','Potion_4','Potion_2']
m.gros('fioles',[-3.0,4.4,2.55],[-3.0,7.2,2.02],50,oter=[[-3.7,6.6]],reperes={'f%d'%i:[-3.9+.45*i,6.95,1.86] for i in range(5)})
m=piece('fanchon',"La grange de la Fermière, prêtée à Fanchon, l'ébéniste : son atelier.",14,7.6,'F#F##F#',mur='Plaster',sol='Floor_WoodDark')
m.t('cloison',de=-7,a=7,y=7.5,haut=1.15)
m.o('Workbench',-4.6,6.5,0,1.15,0).bloc(-5.8,5.9,-3.4,7.6).o('Workbench_Drawers',-5.2,6.6,0,1,0,1.0).o('Chair_1',-4.3,6.55,20,.62,0,1.02).o('Peg_Rack',-4.6,7.35,0,1.2,0,2.0)
m.o('Workbench',-3.6,3.3,0,1.1,0).bloc(-4.8,2.7,-2.4,3.9).o('livres',-4.2,3.3,0,1,0,.98).o('Axe_Bronze',-3.2,3.3,80,1,0,1.0)
m.o('chaise_ronde',-1.3,4.9,25,1,.3).o('tabouret',-1.5,2.2,0,1,.3).o('petite_table',.7,6.6,0,1,0).bloc(0,6.2,1.4,7.6).o('lampe',.7,6.6,0,1,0,.86).lampe(.7,6.3,1.6,.5).o('fauteuil_rouge',2.6,6.3,-15,1,.65)
m.t('caisse',ou=[3.6,2.4],n=[4,3,3],c=.72,e=.78).bloc(3.6,2.4,6.5,4.56)
m.o('Bookcase_2',5.6,7.15,0,1,0).livres(5.6,7.15).bloc(4.8,6.8,6.4,7.6).o('Barrel',-6.3,4.9,0,.95,.5).o('Bag',-6.2,1.2,30,1.1,.5).o('Bag',-5.6,.8,90,.9,.45).o('Whetstone',.9,1.6,-30,.9,.6).o('CandleStick_Stand',2.6,3.0,0,1,.3).lampe(2.6,2.9,2.0,.6)
for i in range(5):m.t('planche',ou=[-6.72+i*.09,3.2,1.15],taille=[.05,.26,2.3],matiere='planche%d'%(i%3))
m.t('tapis',ou=[-.6,2.6,1.9,4.4],couleur='#4b6b45')
m.gros('atelier_fanchon',[-3.6,.2,2.3],[-3.6,4.6,1.1],52,oter=[[-1.5,2.2]])
m.gros('caisses',[2.0,-3.4,4.6],[5.0,3.3,1.15],38,oter=[[-1.5,2.2],[2.6,3.0]],reperes={'pile':[5.0,2.4,2.3]})
T['jeanne'].gros('horloge_jeanne',[-2.0,4.3,2.05],[-2.0,6.3,1.98],34)
# ---------- Halle-Grain ----------
m=piece('fournil',"Le fournil du Boulanger.",12,7,'#F##F#',mur='UnevenBrick',sol='Floor_RedBrick',clarte=1.0)
m.t('cheminee',ou=[-3.6,7.0],large=3.0,foyer=1.0,feu=2.2).bloc(-5.2,5.9,-2.0,7.0)
m.o('comptoir',0,0,0,.01) if 0 else None
m.monte(5.15,2.7)
m.table(2.2,6.2,3.6,.9,'Table_Large',(1.4,.9,1))
for i,(n,e) in enumerate((('bread',1.15),('croissant',1.5),('pie_cherry',1.15),('cake_strawberry',1.0),('muffin',1.5))):m.o(n,.8+.7*i,6.2,20 if n!='bread' else 80,e,0,.82)
m.t('etagere',ou=[1.0,6.85,2.0],large=1.8)
for i in range(4):m.o('bread_roll',.4+.4*i,6.65,0,1.4,0,2.03)
m.table(-1.2,3.3).o('baguette',-1.9,3.3,10,1.2,0,.82).o('baguette',-1.75,3.3,14,1.2,0,.82).o('baguette',-1.6,3.3,8,1.2,0,.82).o('bread_roll',-.7,3.2,0,1.2,0,.82).o('bread_roll',-.45,3.4,0,1.2,0,.82).o('cinnamon_roll',-.2,3.15,0,1.3,0,.82).o('Pot_1',-1.15,3.35,0,.7,0,.82)
for x,y,r,e in((-5.2,4.5,20,1.1),(-5.3,3.6,90,1.05),(-5.1,2.7,150,1.0)):m.o('Bag',x,y,r,e,.5)
m.o('Bag',-5.2,4.05,60,.95,0,.5).o('Barrel',3.9,4.7,0,.95,.5).o('FarmCrate_Apple',5.3,.65,-8,.95,.4).o('FarmCrate_Empty',-1.7,1.0,10,.95,.5).o('Bucket_Wooden_1',4.3,.6,0,1,.3).o('BookStand',3.2,3.4,-20,1.0,.42).o('chaise_ronde',1.0,1.7,150,1,.3)
m.lampe(2.2,5.0,2.8,.7)
m.gros('etal_pains',[2.2,3.2,2.2],[2.2,6.3,1.0],60,reperes={'p%d'%i:[.8+.7*i,5.75,.93] for i in range(5)})
m=piece('auberge',"L'auberge de Barnabé.",16,8.6,'F##F##F#/#f##f##f',sol='Floor_WoodDark',clarte=1.0)
m.t('cheminee',ou=[4.8,8.6],large=2.8,foyer=1.15,feu=2.2,haut=5.2).bloc(3.3,7.5,6.3,8.6)
for i in range(3):m.o('comptoir',-5.6+1.02*i,6.3,0,1,0)
m.bloc(-6.2,5.9,-3.0,6.7).o('Barrel_Holder',-6.3,7.9,0,1,0).bloc(-7.3,7.3,-5.2,8.6).o('Mug',-5.6,6.2,0,1.3,0,1.0).o('Mug',-5.2,6.35,40,1.3,0,1.0).o('Book_Simplified_Single',-3.9,6.25,0,1.6,0,1.0).o('CandleStick_Triple',-4.5,6.3,0,.8,0,1.0).lampe(-4.5,6.1,1.8,.5)
m.t('cles',ou=[-3.9,8.45,2.0],colonnes=3,lignes=3,absentes=[3,5,6,8],pas=.44,cle=1.3)
for x,y in((-3.8,3.0),(1.2,2.9)):
    m.table(x,y);[m.o('Stool',x+d,y+s_*.95,0,1,.28) for d in(-.75,.0,.75) for s_ in(1,-1)];m.o('Mug',x-.5,y+.1,0,1.3,0,.82).o('Table_Plate',x+.4,y,0,1.1,0,.82).o('CandleStick',x,y+.2,0,1,0,.82).lampe(x,y,1.7,.45)
m.monte(7.1,4.5).o('fauteuil',3.1,5.6,40,1,.6).o('fauteuil_rouge',5.6,5.5,-40,1,.6).o('tapis_ovale',4.3,5.3,0,1).o('Barrel',7.3,2.9,0,1,.5).o('Barrel',7.2,1.9,40,1,.5).o('Bench',5.4,1.5,0,1.1,0).bloc(4.4,1.1,6.4,1.9).o('Vase_2',-7.2,1.0,0,.9,.45).o('Barrel_Apples',-7.2,3.8,0,.95,.5)
m.o('Banner_1',.2,8.35,0,1.1,0,4.9).o('Banner_2',1.9,8.35,0,1.1,0,4.9).tableau('peintures/halle/plan.webp',1.0,1.95,1.9,1.2,'or',[.25,.25,.75,.75])
m.gros('cles_auberge',[-3.9,4.9,2.15],[-3.9,8.5,1.98],50,oter=[[-4.5,6.3],[-3.9,6.25]],reperes={'k%d'%(i+1):[-3.9+(i%3-1)*.44,8.3,2.0+(1-i//3)*.44*1.12+.17] for i in range(9)})
m=piece('salon',"Le salon d'Ondine : coiffure, couture et teinture, dans la tour de Halle-Grain.",12,7.6,'F#FF#F',sol='Floor_WoodLight',clarte=1.05,paillasson='#7d3b5e')
DR=['#b5413b','#e0a83c','#3f7fa8','#5f9a4c','#7d4a8c','#e8dcc4','#d5743a','#2f4a7a','#c9607e']
m.t('rouleaux',ou=[-3.0,7.6],colonnes=5,lignes=4,couleurs=DR).bloc(-4.0,6.8,-2.0,7.6)
m.t('portechapeaux',x=[1.75,4.25],y=7.6,z=1.75,chapeaux=[['Mage_Hat',2.35,'#5c4a86'],['Knight_Helmet',3.1,None],['Barbarian_Hat',3.8,None]],taille=.58)
m.o('Cabinet',3.0,7.2,0,1.0,0).bloc(2.1,6.7,3.9,7.6)
m.t('miroir_pied',ou=[.0,6.95],haut=2.2).bloc(-.75,6.5,.75,7.6)
m.t('mannequin',ou=[-4.9,6.9],tenue='Mage',cape='Mage',tourne=14,couleurs={'Body':'#3f7f7a'}).bloc(-5.4,6.4,-4.4,7.6)
m.t('mannequin',ou=[5.05,6.8],tenue='Knight',cape='Knight',tourne=-14).bloc(4.6,6.3,5.6,7.6)
m.t('mannequin',ou=[5.2,4.9],tenue='Barbarian',tourne=-30).bloc(4.8,4.5,5.7,5.4)
m.table(-3.4,3.9).t('planche',ou=[-3.4,3.85,.845],taille=[1.7,.72,.02],matiere='drap#c9607e',couleur='#c9607e').t('bobines',ou=[-4.4,4.15,.83],couleurs=['#b5413b','#e0a83c','#3f7fa8'])
m.t('rouleaux',ou=[-5.55,1.6],colonnes=2,lignes=2,couleurs=DR[3:]).bloc(-5.95,.8,-5.1,1.6)
m.t('cuve',ou=[3.1,2.0],couleur='#b03a48',tissu='#e8dcc4').t('cuve',ou=[4.6,1.7],couleur='#2f6fa6').t('cuve',ou=[4.5,3.1],rayon=.42,couleur='#dba22e')
m.t('echevettes',x=[-1.9,-.75],y=7.4,z=2.7,couleurs=DR[:4]).t('echevettes',x=[.75,1.7],y=7.4,z=2.7,couleurs=DR[4:7])
m.o('tapis_ovale',.0,4.9,0,1.05).o('Stool',.0,5.2,0,1.1,.0).o('chaise_ronde',-1.6,2.6,140,1,.3).o('Vase_2',-5.5,5.4,0,.9,.35).o('Chair_1',1.7,4.6,-60,1,.35)
m.lampe(-3.4,3.9,2.3,.5).lampe(0,6.4,2.9,.55).lampe(3.9,2.2,2.2,.5)
m.gros('salon_miroir',[1.35,1.9,1.55],[1.35,7.2,1.12],50,oter=[[0.0,5.2],[1.7,4.6]])
m.gros('salon_table',[-3.4,3.3,3.15],[-3.4,3.86,.8],44,sans_montages=True,montages=[{"quoi":"bobines","ou":[-4.5,4.28,.83],"couleurs":["#b5413b","#e0a83c","#3f7fa8"]}])
m.gros('salon_comptoir',[-3.1,1.55,1.75],[-3.1,5.6,.98],54,oter=[[-1.6,2.6]])
# ---------- Montrempart ----------
m=piece('forge',"La forge de Montrempart.",12,7.2,'F####F',mur='UnevenBrick',sol='Floor_UnevenBrick',clarte=.8)
m.t('cheminee',ou=[0,7.2],large=3.4,foyer=1.1,feu=3.0).bloc(-1.9,6.0,1.9,7.2)
m.o('Anvil_Log',-1.6,4.2,20,1.1,.55).o('Bucket_Metal',-2.6,4.8,0,1.1,.3).o('Whetstone',2.4,4.0,-25,1.05,.65).o('Workbench',-4.4,6.4,0,1.1,0).bloc(-5.6,5.8,-3.2,7.2).o('Pickaxe_Bronze',-4.6,6.4,70,1,0,1.0).o('Sword_Bronze',-3.9,6.4,90,1,0,1.0)
m.o('WeaponStand',4.6,6.4,0,1.1,0).bloc(3.8,5.8,5.5,7.2).o('Shield_Wooden',3.0,7.05,0,1.35,0,1.35).o('Shield_Wooden',-2.6,7.05,0,1.2,0,1.6).o('Dummy',5.2,3.3,-30,1,.45).o('Crate_Metal',-5.2,3.6,8,1,.6).o('Crate_Metal',-5.1,2.4,-10,.9,.55).o('Chain_Coil',4.4,1.1,0,1.1,.4).o('Barrel',5.3,1.7,0,.95,.5).o('Crate_Wooden',-5.0,1.0,14,.95,.55).o('Torch_Metal',-3.5,7.0,0,1,0,2.0).o('Torch_Metal',3.8,7.0,0,1,0,2.1).lampe(-3.5,6.4,2.7,.5).lampe(3.8,6.4,2.7,.5)
# ---------- Givrepic ----------
m=piece('aput',"Le chalet d'Aput.",10,6.8,'F###F',clarte=1.0,paillasson='#8c3232')
m.t('cloison',de=-5,a=5,y=6.72,haut=1.1).t('cheminee',ou=[3.2,6.8],large=2.2).bloc(2.0,5.7,4.5,6.8)
m.t('couverture',ou=[-.0,6.55,1.95],carre=.3,motif=['rbjrbr','brvbjb','rbrvrb','jrbjrv'])
m.o('lit_haut_rouge',-4.2,5.3,0,1,0).bloc(-4.9,3.9,-3.4,6.8).o('tapis_carre',.1,3.4,0,1.15).o('table_ronde',.2,3.5,0,1,.75).o('chaise_ronde',-.9,3.6,60,1,.3).o('chaise_ronde',1.4,3.5,-60,1,.3).o('Pot_1',.2,3.6,0,.75,0,.86).o('Table_Spoon',-.2,3.3,0,1,0,.86).o('porte_manteau',-2.4,6.1,0,1,.3).o('Barrel',4.3,1.2,0,.9,.45).o('Crate_Wooden',4.2,2.6,10,.9,.55).o('Bag',-4.3,1.0,0,1,.45).o('fauteuil_rouge',2.9,4.0,-30,1,.6).o('Bucket_Wooden_1',1.6,6.1,0,1,.3)
m.gros('couverture',[0,3.0,2.05],[0,6.6,1.93],46,oter=[[-2.4,6.1]])
# ---------- Mirelac ----------
m=piece('tim',"La maison de Tim, au bord du lac.",10,6.6,'F#F#F',sol='Floor_WoodLight',clarte=1.1,paillasson='#3b7f86')
m.t('miroir',ou=[-1.72,6.5,1.7],taille=[1.0,1.5]).o('chevet',-1.72,6.2,0,1,0).bloc(-2.2,5.8,-1.2,6.6)
m.o('Bed_Twin1',3.8,5.1,0,.85,0).bloc(2.9,4.0,4.7,6.6).o('bureau',-3.6,6.0,0,1,0).bloc(-4.5,5.4,-2.6,6.6).t('feuille',ou=[-3.5,5.95,.915],taille=[.62,.44],plat=1,tourne=8).o('CandleStick',-4.2,6.05,0,1,0,.9).lampe(-4.2,5.8,1.5,.4).o('chaise_coussin',-3.5,5.0,170,1,.3)
m.o('voilier',1.2,6.1,30,.75,.35).o('tapis_ovale',.3,3.0,0,1.05).o('pouf',-1.3,3.0,0,1,.45).o('pouf',1.9,3.3,30,1,.45).o('fougere',4.3,3.0,0,.8,.3).o('grande_plante',-4.5,3.6,0,.95,.35).o('Bucket_Wooden_1',4.3,1.2,0,1.1,.3).o('Bag',-4.2,1.1,0,.9,.4).o('biblio_basse',2.2,6.35,0,1,.4).o('livres',2.2,6.3,0,.8,0,.5).o('plante1',2.2,6.35,0,1,0,.96)
m.tableau('peintures/mirelac/plan.webp',1.95,2.0,1.35,.95,1,[.2,.35,.7,.8])
m.gros('bureau_tim',[-3.5,4.75,2.45],[-3.5,5.95,.9],42,sans_lampes=True,lampes=[[-4.6,5.2,2.6,.22],[-2.2,4.6,3.4,.3]])
# ---------- Port-Sablier ----------
m=piece('capitainerie',"La capitainerie de Port-Sablier.",12,7.4,'##F#F#',clarte=1.1,paillasson='#2f5f8a')
m.tableau('peintures/sablier/plan.webp',-3.0,1.9,1.75,1.25,'or').table(-.4,4.0,3.2,1.2,'Table_Large',(1.25,1.2,1)).t('feuille',ou=[-.4,4.0,.83],taille=[2.3,.95],plat=1).o('Coin_Pile_2',.95,4.2,0,1,0,.82).o('Scroll_1',-1.75,4.1,70,1.2,0,.82).o('CandleStick_Triple',1.0,3.75,0,.7,0,.82).lampe(.9,3.7,1.8,.5)
m.o('chaise_ronde',-.4,5.1,0,1,.3).o('petite_table',2.2,6.8,0,1,0).bloc(1.5,6.4,2.9,7.4).o('navire2',2.2,6.8,60,1,0,.86).o('Bookcase_2',4.9,6.95,0,1,0).livres(4.9,6.95).bloc(4.1,6.6,5.8,7.4).o('Cabinet',-3.0,7.0,0,.95,0).bloc(-3.8,6.6,-2.2,7.4).o('Lantern_Wall',.6,7.2,0,.7,0,1.7)
m.monte(-5.1,3.0).o('Barrel',-5.2,2.1,0,1,.5).o('Rope_1',4.8,3.6,0,1.2,.5).o('Rope_2',5.2,2.4,0,1.2,.4).o('Crate_Wooden',-5.1,.9,10,.95,.55).o('Chest_Wood',4.8,5.2,-30,.8,.55).o('Banner_2',.9,7.15,0,.75,0,2.75).o('tapis_long',-.4,3.9,0,1.05).o('Bench',4.9,.9,0,.9,.6)
m.gros('carte_marine',[-.4,2.7,3.4],[-.4,3.98,.82],54,oter=[[1.0,3.75],[-.4,5.1]],sans_lampes=True,lampes=[[-2.6,3.0,3.2,.35],[2.0,3.4,3.4,.35]])
# ---------- les étages ----------
m=piece('auberge_haut',"L'auberge, à l'étage : la chambre des voyageurs.",14,7.2,'#F##F##',sol='Floor_WoodDark',clarte=.95,etage=True)
m.trou(6.1,1.6,5.2)
for x in(-5.6,-2.5):m.o('Bed_Twin1',x,5.7,0,1,0).bloc(x-.75,4.5,x+.75,7.2).o('Nightstand_Shelf',x+1.15,6.8,0,1,.35).o('CandleStick',x+1.15,6.75,0,.9,0,.75).lampe(x+1.15,6.5,1.5,.5)
m.tableau('images/maisons/plan_etage.webp',.05,1.75,1.75,1.3,1).o('petite_table',2.0,6.85,0,1,0).o('livres',2.0,6.8,0,1.1,0,.86).bloc(1.4,6.4,2.6,7.2).o('tapis_long',.4,3.3,0,1.35).o('tapis_rond',-4.6,2.5,0,1.2).o('fauteuil_rouge',-6.0,2.4,70,.95,.55).o('petite_table',-6.3,3.8,90,.9,.4).o('Banner_1',4.0,7.0,0,.9,0,2.8).o('porte_manteau',4.4,6.7,0,1,.3).o('Crate_Wooden',3.6,.8,8,.8,.5).o('grande_plante',-6.3,.8,0,.95,.4).o('Bench',1.4,.7,0,.9,0).bloc(.5,.4,2.3,1.0).lampe(.6,5.6,2.4,.6)
m.gros('plan_etage',[.05,3.75,1.8],[.05,7.05,1.72],46,oter=[[-1.35,6.75],[-1.35,6.8]])
m=piece('capitainerie_haut',"La vigie de la capitainerie : des fenêtres partout, et une longue-vue.",10,6.4,'FFFFF',sol='Floor_WoodLight',clarte=.7,etage=True,ambiance={"vitre":"#7fb0ff","fenetres":2.2})
m.trou(-4.05,1.3,4.8)
m.t('longuevue',ou=[-.4,4.9],tourne=8).bloc(-.9,4.5,.1,5.3).table(2.9,4.2,2.55,1.2,'Table_Large',(1.0,1.2,1)).t('feuille',ou=[2.85,4.2,.83],taille=[1.9,.95],plat=1).o('Lantern_Wall',-1.0,6.2,0,1,0,1.9).o('Scroll_1',4.0,4.1,70,1.2,0,.82).o('CandleStick_Triple',3.95,4.5,0,.7,0,.82).o('Stool',2.8,2.9,0,1.1,.3).o('Rope_2',-1.9,1.0,0,1.2,.4).o('Chest_Wood',4.2,.9,-30,.8,.55).o('Barrel',4.4,2.2,0,1,.5).o('tapis_rond',.1,2.6,0,1.4).o('Banner_2',2.0,6.15,0,.7,0,2.75).lampe(3.9,4.3,1.7,.6).lampe(-1.0,5.8,2.0,.5)
m.gros('table_vigie',[2.85,3.0,3.1],[2.85,4.19,.82],54,oter=[[3.95,4.5],[2.8,2.9]],sans_lampes=True,lampes=[[1.2,3.2,3.2,.1],[4.4,3.4,3.2,.1]])
m=piece('fournil_haut',"Le grenier à farine du fournil.",12,6.6,'##F###',mur='Plaster',sol='Floor_WoodLight',clarte=.9,etage=True)
m.trou(5.1,1.2,4.7)
for i in range(5):m.o('Bag',-4.7+1.1*i,5.6,(10,-30,40,0,60)[i],1.25,.55)
m.o('Workbench',-3.9,2.6,0,.95,0).bloc(-5.0,2.1,-2.8,3.1).o('Bucket_Metal',-4.2,2.6,0,.9,0,.95).o('FarmCrate_Empty',-.9,1.0,14,.95,.55).o('Barrel',-5.3,.9,0,.95,.5).o('Cage_Small',3.4,5.8,20,1.0,.4).o('Rope_3',2.5,3.2,0,1.1,.4).o('Crate_Wooden',3.3,.8,-10,.9,.55).o('Stool',.6,3.3,0,1,.3).lampe(-3.4,3.0,2.0,.6).lampe(-1.8,4.6,2.4,.6)
m.gros('sacs_farine',[-2.5,1.9,1.7],[-2.5,5.6,.75],74,reperes={'s%d'%i:[-4.7+1.1*i,5.1,.5] for i in range(5)},oter=[[.6,3.3],[-3.9,2.6],[-4.2,2.6]])
# ---------- les routes ----------
m=T['refuge']=M('refuge',"Le refuge du col.",14,7.2,'F#F###F',mur='UnevenBrick',clarte=.95,paillasson='#6a4a2a')
m.t('cheminee',ou=[0,7.2],large=2.6,feu=2.0).bloc(-1.5,6.1,1.5,7.2)
for x in(-6.1,-4.6):m.o('lit_haut',x,5.9,0,1,0)
m.bloc(-6.9,4.5,-3.8,7.2).table(.2,3.0).o('Bench',.2,4.0,0,1.05,0).bloc(-.8,3.75,1.2,4.25).o('Bench',.2,2.0,0,1.05,0).bloc(-.8,1.75,1.2,2.25).o('Pot_1',.2,3.0,0,.8,0,.82).o('Mug',-.6,3.1,0,1.3,0,.82).o('Mug',.9,2.9,60,1.3,0,.82)
m.tableau('peintures/route3/plan.webp',3.4,1.95,1.6,1.2,1).o('Cabinet',3.3,6.75,0,1.0,0).bloc(2.6,6.3,4.0,7.2).o('porte_manteau',2.0,6.5,0,1,.3).o('porte_manteau',5.2,6.4,0,1,.3).o('Crate_Wooden',6.1,5.9,0,1,.6).o('Crate_Wooden',6.0,4.7,12,.95,.6).o('Barrel',6.3,1.3,0,1,.5).o('Bag',-6.2,3.3,0,1.1,.5).o('Bag',-6.1,2.3,80,1.0,.5).o('tapis_carre',-3.0,2.6,0,1.1).o('fauteuil_rouge',-3.2,3.2,30,1,.6).o('Rope_1',5.2,1.2,0,1.1,.45)
m=piece('cabane',"La cabane de Firmin, dans la forêt des Lucioles.",10,6.6,'F#F#F',clarte=.8,paillasson='#4b6b45',ambiance={"vitre":"#9fc4ff","fenetres":2.0})
m.t('cloison',de=-5,a=5,y=6.52,haut=1.1).t('cheminee',ou=[-3.4,6.6],large=2.1).bloc(-4.6,5.5,-2.2,6.6)
m.t('guirlande',de=[-1.9,6.2,2.72],a=[4.7,6.2,2.72],motif=['rouge','jaune','bleu','jaune'],nombre=11)
m.o('Workbench',1.4,5.9,0,1.05,0).bloc(.3,5.3,2.5,6.6)
for n,x,e in(('Potion_1',.75,1.5),('Potion_4',1.1,1.4),('Bottle_1',1.45,1.0),('champignon',1.9,.5)):m.o(n,x,5.95,0,e,0,.94)
m.o('Bookcase_2',4.0,6.15,0,1,0).livres(4.0,6.15).bloc(3.2,5.8,4.8,6.6).o('fauteuil',-1.7,3.9,40,1,.6).o('tapis_rond',-.3,3.3,0,1.2).o('Cauldron',-3.4,4.7,0,.6,.35).o('champignon',4.5,3.2,0,1.3,.4).o('champignon2',4.3,2.4,0,1.2,.3).o('fougere',4.3,4.4,0,.8,.3).o('fougere',-4.3,3.0,0,.75,.3).o('champignon',-4.4,1.0,40,1.1,.35).o('Barrel',-4.5,2.0,0,.85,.45).o('table_ronde',.9,3.3,0,.9,.65).o('Book_7',.8,3.3,20,1.1,0,.78).o('CandleStick',1.2,3.4,0,1,0,.78).lampe(1.2,3.3,1.5,.4).o('Bed_Twin2',3.7,1.4,90,.8,0).bloc(2.7,.6,4.8,2.2)
m.gros('lampions',[1.4,1.0,1.9],[1.4,6.2,1.85],66,oter=[[4.0,6.15],[3.65,6.15],[4.3,6.15]])
for n in sys.argv[1:] or T:T[n].carte();print(n,end=' ')
print()
