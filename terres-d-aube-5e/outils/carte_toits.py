# Les toits de Zénith : la ligne de Montrempart, soixante ans après. Un lieu neuf, « toits5 », vu d'en haut, la rue treize mètres plus bas :
# le toit des Perchés et son monte-charge, le toit du château d'eau, l'avenue que l'on franchit sur un câble, le toit des panneaux, puis la ligne morte sur son viaduc,
# l'épave de la Bleue et la forteresse des archives. Fabrique cinq/zones/toits5/carte.json (pour outils/ruines.py) et essai5/contenu/voyages/toits5.json (les points du voyage).
import json,os,math,random
S='/atelier';t=open(S+'/cinq/carte_fonds.py').read();exec(t[:t.index('\nD={')])
g=random.Random(7);FOND=-13.6;E_=1.5
MO.update({"Bleue":[K('train-kit','train-locomotive-c'),1.66*E_,90,n_(.5,.42,.42)],"Tender":[K('train-kit','train-carriage-coal'),1.65*E_,90,n_(.5,.42,.42)],"Plat":[K('train-kit','train-carriage-flatbed'),1.16*E_,90,n_(.5,.4,.45)],
 "Voie":[K('train-kit','track'),.15*E_,90,n_(.5,.35,.5)],"Caisse_b":[K('survival-kit','box-large'),.9,0,n_(.55,.5,.55)]})
MO["baril"]=[MO["baril"][0],1.0,0,n_(.5,.55,.78)] # pas de tonneau jaunâtre chez Naël
D={"_lisez-moi":"Les toits de Zénith : la vieille ligne de Montrempart, soixante ans après. Fabriqué par outils/carte_toits.py. Positions en mètres : [est, nord] ; on marche à la hauteur 0, la rue est à −13,6.",
 "nom":"Les toits de Zénith","sous":"La ligne haute","cadre":{"ouest":-36,"est":36,"sud":-19,"nord":22,"points_par_metre":80,"tuiles":[3,1]},"marche":{"ouest":-35.5,"est":35.5,"sud":-18.5,"nord":12},"modeles":MO,
 "interieur":True,"fond":FOND,"sol":{"maille":.2,"clair":.8,"teinte":"#5d6796"},"ambiance":{"ciel":"#4456a8","force_ciel":1.7,"lune":"#a9baff","force_lune":3.6},"maisons":[]}
O=[];B=[];W=[] # objets, rectangles où l'on bute, rectangles où l'on marche
def o(n,x,y,r=0,e=1,z=0,p=None,b=None):
    O.append([n,x,y,r,e,0,z,p])
    if b:w,h=(b,b) if not isinstance(b,(list,tuple)) else b;B.append([round(v,2) for v in(x-w,y-h,x+w,y+h)])
BO=[];NA=[];NE=[];LA=[]
COUL=['cyan','rose','violet','bleu','cyan','rose','violet','blanc']
def fenetres(x0,x1,y,haut,bas,part=.3,pas=1.9,h=1.0,l=.7): # des fenêtres allumées sur la face sud d'un immeuble
    z=haut-1.5
    while z-h>bas:
        x=x0+.9
        while x+l<x1-.5:
            if g.random()<part:NE.append([round(x,2),y-.05,round(z-h,2),round(x+l,2),y-.01,round(z,2),g.choice(COUL)])
            x+=pas
        z-=2.6
def immeuble(x0,y0,x1,y1,haut=0,mat='nuit',toit=None,part=.34,marche=False,bas=FOND): # un immeuble à toit plat ; « marche » : on s'y promène
    BO.append([x0,y0,bas,x1,y1,haut,mat,1 if haut<.12 else 5])
    if toit:NA.append([x0,y0,x1,y1,toit,haut+.012])
    fenetres(x0,x1,y0,haut,max(bas,haut-12),part)
    if marche:W.append([x0,y0,x1,y1])
    elif haut>.12:B.append([x0,y0,x1,y1])
    if not marche:habiller(x0,y0,x1,y1,haut)
def habiller(x0,y0,x1,y1,z): # ce qui traîne sur un toit où l'on ne va pas : verrières allumées, tuyaux, antennes, panneaux
    n=int((x1-x0)*(y1-y0)/26)
    for i in range(n):
        x,y=g.uniform(x0+1.2,x1-1.2),g.uniform(y0+1.0,y1-1.0);q=g.random()
        if x1-x0<3 or y1-y0<2.4:return
        if q<.3:w,h=g.choice(((1.5,.9),(1.0,1.0),(2.2,.8)));BO.append([round(x-w/2-.08,2),round(y-h/2-.08,2),z,round(x+w/2+.08,2),round(y+h/2+.08,2),z+.16,'acier_s',5]);NE.append([round(x-w/2,2),round(y-h/2,2),z+.16,round(x+w/2,2),round(y+h/2,2),z+.19,g.choice(('cyan','violet','bleu','rose'))])
        elif q<.5:O.append(['Tuyaux',x,y,g.choice((0,90)),g.uniform(1.1,1.6),0,z,None])
        elif q<.66:O.append(['Antenne',x,y,0,g.uniform(.9,1.6),0,z,None])
        elif q<.84:O.append(['Panneau',x,y,g.choice((0,90)),g.uniform(1.1,1.5),0,z,None])
        else:O.append([g.choice(('Caisse','Fut','conteneur_a','muret')),x,y,g.uniform(-20,20),1,0,z,None])
def muret(x0,y0,x1,y1,h=.42):BO.append([x0,y0,0,x1,y1,h,'beton',5])
# ---- les trois toits où l'on marche ----
A=(-34,-15,-20,-1.5);Bt=(-16,-14,-4,-2);Ct=(6,-12,20,2);LIFT=(-3.6,-2.3) # le monte-charge monte dans la ruelle, entre les deux premiers toits
immeuble(*A,toit='pave',marche=True);immeuble(*Bt,toit='beton',marche=True);immeuble(*Ct,toit='asphalte',marche=True)
for x0,y0,x1,y1 in(A,Bt,Ct): # des murets au nord et sur les côtés (pas au sud : on doit voir les pieds)
    if (x0,y0)==Ct[:2]:muret(x0,y1-.25,11.1,y1);muret(12.9,y1-.25,x1,y1) # la passerelle vers la ligne
    else:muret(x0,y1-.25,x1,y1)
    muret(x0,y0,x0+.25,LIFT[0]-.2 if x0==Bt[0] else y1);muret(x1-.25,y0,x1,LIFT[0]-.2 if x1==A[2] else y1)
# le portique du monte-charge, au-dessus de la ruelle : deux poteaux, une poutre, la poulie
for x in(-20.12,-16.08):BO.append([x,-2.2,0,x+.2,-2.0,3.3,'acier',5])
BO.append([-20.12,-2.2,3.3,-15.88,-2.0,3.55,'acier',5]);BO.append([-18.3,-2.35,2.9,-17.7,-1.95,3.3,'acier_s',5]);NE.append([-19.6,-2.22,3.36,-16.4,-2.2,3.48,'cyan'])
W.append([-20.5,LIFT[0],-15.5,LIFT[1]])
# ---- le viaduc de la vieille ligne : un tablier sur des piles, la brèche du pont roulant ----
VY0,VY1=5.4,9.6;BR=(20.0,25.2) # la brèche
for x0,x1 in((-36,BR[0]),(BR[1],36)):
    BO.append([x0,VY0,-1.3,x1,VY1,0,'beton',1]);NA.append([x0,VY0,x1,VY1,'terre',.012]);BO.append([x0,VY0,-1.6,x1,VY0+.3,-1.3,'acier',1])
W.append([-11.5,VY0,BR[0],VY1]);W.append([BR[0],VY0+.55,BR[1],VY1-.55]);W.append([BR[1],VY0,33.6,VY1])
for x in range(-33,36,11):o('pile',x,VY0+1.8,0,1.5,FOND)
x=-35.2
while x<35.5: # les rails : il en manque, d'autres ont glissé
    dans=BR[0]-.4<x<BR[1]+.4
    if not dans and g.random()>.08:o('Voie',round(x,2),7.8+(g.uniform(-.08,.08) if g.random()<.25 else 0),g.uniform(-4,4) if g.random()<.2 else 0,1,.02,None)
    x+=1.5
D['fermetures']={'pont':{'objets':[['Voie',BR[0]+.85+i*1.75,7.8,0,1.18,0,.03] for i in range(3)]+[['poutre',BR[0]+2.6,6.75,90,2.2,0,-.5],['poutre',BR[0]+2.6,8.85,90,2.2,0,-.5]]}}
# ---- l'épave de la Bleue, sur la ligne, à l'ouest : la loco, son tender, le wagon plat et ses caisses ----
o('Plat',-7.6,7.8,0,1,.2);o('Tender',-3.2,7.8,0,1,.2);o('Bleue',1.2,7.8,0,1,.2);B.append([-10.2,6.95,3.6,8.75])
for i,(x,y) in enumerate(((-8.5,7.75),(-7.5,7.9))):o('Caisse_b',x,y,g.uniform(-10,10),1,1.05);o('Herbe',x,y,0,.5,1.9) # la troisième caisse est posée par le jeu, si Céleste ne l'a pas perdue
o('Herbe',-1.2,9.2,0,1.0);o('Herbe',-9.9,8.9,0,1.3);o('Herbe',-4.8,6.6,0,1.4);o('Herbe',2.75,7.8,0,.45,2.3);o('Herbe_c',4.4,8.9,0,.9);o('Mort_a',-11.6,8.4,20,.8,b=.5)
o('gravats',-12.6,6.9,30,1.4,b=.6);o('bloc',-13.6,8.3,10,1.3,b=.6);o('poutre',-12.9,8.9,60,1.4);o('Herbe_c',9.2,9.1,0,1.3);o('gravats2',16.6,9.0,0,1.0);o('Herbe',27.3,6.0,0,1.2);o('Mort_b',6.4,9.2,0,.7);B.append([-36,VY0,-11.5,VY1])
# ---- la forteresse des archives, au bout de la ligne (Montrempart) ----
BO.append([28.5,VY1,FOND,36,22,8.5,'acier',5]);fenetres(28.5,36,VY1,8.5,4.8,.5);B.append([28.5,VY1,36,22]);BO.append([33.6,3.0,FOND,36,VY1,6.0,'acier_s',5]);B.append([33.6,3.0,36,VY1])
o('Porte_d',31.2,VY1-.06,0,1.0,0);o('Radar',30.4,11.4,0,1.6,8.5);o('Antenne',34.6,12,0,1.5,8.5);o('Fut',29.3,9.1,0,1,b=.42);o('Fut',33.0,9.15,0,1,b=.42)
NE+=[[29.9,VY1-.06,3.0,32.5,VY1-.02,3.12,'rose'],[29.85,VY1-.06,.0,29.95,VY1-.02,3.0,'rose'],[32.45,VY1-.06,.0,32.55,VY1-.02,3.0,'rose']]
# ---- le toit des Perchés (A) : le monte-charge au sud-ouest, le campement ----
BO.append([-5.1,-6.0,5.0,-4.9,-5.8,6.5,'acier',5]);BO.append([-5.3,-6.0,6.3,-4.7,-5.8,6.5,'acier',5]);o('benne',-18.9,-1.5,0,1,FOND+.05);o('carton',-17.2,-.4,30,1,FOND+.05)
o('etabli',-21.6,-6.6,90,1.1,b=(.55,.8));o('baril',-27.6,-13.9,0,1,b=.42)
o('tente',-31.2,-6.4,20,1.25,b=(1.5,1.2));o('bache',-25.2,-6.2,-8,1.2);B.append([-26.9,-6.6,-23.5,-5.4]);o('canape',-25.3,-7.6,-8,1.25,b=(1.0,.5));o('tele',-25.2,-9.3,172,1.2,b=.4);o('baril',-23.4,-2.6,0,1,b=.42)
o('Etal',-22.6,-12.2,-90,.95,b=(.8,1.3));o('carton',-21.4,-9.4,20,1,b=.4);o('Bench',-28.4,-11.2,10,.9,b=(.8,.35))
for x,y,e in((-33.0,-2.6,.9),(-32.1,-2.3,1.1),(-29.2,-2.3,1.0),(-33.2,-9.6,1.0),(-26.6,-2.3,1.0)):o('Caisse_b',x,y,0,.7,b=.42);o(g.choice(('Plante','Buisson','Fougere')),x,y,g.uniform(0,90),e,.62)
o('Antenne',-33.2,-12.6,0,1.2,b=.3)
# ---- le toit du château d'eau (B) : la tour, son échelle au sud, la citerne en haut ----
T=(-8.8,-6.6,-4.6,-2.6);BO.append([T[0],T[1],0,T[2],T[3],5.0,'acier_s',5]);B.append(list(T));NA.append([T[0],T[1],T[2],T[3],'beton',5.012])
o('balcony-ladder-bottom',-6.7,T[1]-.04,180,1,.05);o('balcony-ladder-bottom',-6.7,T[1]-.04,180,1,2.5);o('citerne',-7.5,-3.9,0,.55,5.0);o('Antenne',-5.3,-3.1,0,1.0,5.0)
NE+=[[T[0]+.5,T[1]-.05,3.9,T[0]+1.6,T[1]-.01,4.5,'cyan'],[T[2]-1.3,T[1]-.05,1.2,T[2]-.5,T[1]-.01,2.2,'violet']]
o('conteneur_b',-12.6,-4.2,0,1,b=(3.1,1.35));o('Fut',-14.9,-9.4,0,1,b=.42);o('Caisse',-9.6,-12.6,10,.9,b=.6);o('Caisse_l',-11.4,-12.9,-6,1,b=(.9,.45));o('tole',-13.4,-12.2,0,.9);B.append([-14.9,-13.4,-12.0,-11.2])
o('Tuyaux',-5.2,-8.6,90,1.4,b=(.5,1.1));o('Antenne',-15.2,-2.8,0,1.5,b=.3)
# ---- le toit des panneaux (C) : le champ de panneaux, l'armoire, le mât où le câble s'accroche ----
for i in range(4):
    for j in range(3):o('Panneau',12.4+i*1.9,-9.4+j*2.6,0,1.25,b=(.8,.55))
o('Ecran',18.3,.4,180,.95,b=(.6,.45));o('Fut',19.1,-2.2,0,1,b=.42);o('Antenne',7.4,-4.6,0,1.7,b=.3);o('Caisse',8.6,-10.6,20,.9,b=.6);o('muret',7.4,.9,0,1.2,b=(1.0,.3));o('Radar',9.6,-.4,0,1.0,b=.6)
# ---- les passerelles ----
BO.append([11.3,1.8,-.14,12.7,5.6,.0,'rondin',1]);W.append([11.3,1.5,12.7,6.0])
# ---- ce que l'on voit autour : immeubles plus bas au sud, plus hauts au nord, tours au loin ----
immeuble(-16,-19,-4,-15.2,-3.4,'nuit','beton',.4);immeuble(6,-19,21,-13.2,-5.0,'acier_s','asphalte',.4);immeuble(21.4,-19,36,-3.4,-2.2,'nuit','beton',.4);immeuble(21.4,-2.4,33,2.6,2.6,'acier_s','beton',.5)
immeuble(-36,-1.0,-21,4.6,3.8,'acier_s','beton',.5);immeuble(-19.4,-.6,-5.2,4.8,-6.5,'nuit','asphalte',.4);immeuble(-36,-19,-35,-15.4,-1.2,'nuit','beton',0);immeuble(-34,-19,-20.4,-15.6,-4.2,'acier_s','beton',.4)
immeuble(-36,11,-22,22,6.5,'nuit','beton',.5);immeuble(-20.6,11.6,-9,22,10.5,'acier_s','beton',.55);immeuble(-7.4,12.4,3.6,22,4.2,'nuit','asphalte',.5);immeuble(7,11,17.4,22,8.8,'acier_s','beton',.55);immeuble(18.6,11.6,27.4,22,5.6,'nuit','beton',.5)
o('Gratte_b',-3.4,17.6,0,1.25,FOND);o('Gratte_d',22.8,16.6,0,1.3,FOND);o('Radar',-15,16,0,1.8,10.5);o('Antenne',12,15,0,2.0,8.8);o('citerne',-28.5,15.5,0,.8,6.5);o('Panneau',21.5,14.4,0,1.6,5.6);o('Panneau',24.5,14.4,0,1.6,5.6)
D['enseignes']=[['ARCHIVES',31.2,VY1-.08,3.75,.62,'rose',6,0],['ZÉNITH',-14.8,11.52,9.75,1.05,'cyan',6,0],['TOUT VA BIEN',12.2,10.92,8.12,.66,'violet',5,0],['LIGNE FERMÉE',-28.4,4.52,2.3,.55,'rose',5,0],['EAU',-6.7,T[1]-.08,3.1,.5,'cyan',5,0]]
# ---- la rue, tout en bas : l'avenue et la ruelle, leurs lueurs ----
NA+=[[-70,-50,70,80,'asphalte',FOND+.02],[-4,-19,6,22,'asphalte',FOND+.05],[-20,-19,-16,6,'asphalte',FOND+.05],[-36,4.6,36,11.6,'asphalte',FOND+.09]]
for x,y,r,n in((-1.2,-6.5,84,'auto_a'),(2.9,3.2,-88,'auto_c'),(1.4,-14.6,90,'auto_b'),(-18.2,-11,90,'auto_a')):o(n,x,y,r,1,FOND+.05)
NE+=[[-3.95,-12,FOND+2.2,-3.9,-6,FOND+2.5,'rose'],[5.9,-4,FOND+2.6,5.95,3,FOND+2.9,'cyan'],*[[.92,y,FOND+.06,1.08,y+1.6,FOND+.09,'bleu'] for y in range(-19,22,4)]]
LA+=[[-1,-8,FOND+3,'rose',900],[3,2,FOND+3,'cyan',900],[0,12,FOND+4,'violet',700],[-18,-9,FOND+3,'cyan',600],[-18,2,FOND+3,'rose',500],[-2,-1,FOND+4,'violet',1300],[3,-11,FOND+3,'rose',1000],[1,7.5,FOND+5,'cyan',1200],[-12,8,FOND+5,'violet',900],[24,8,FOND+5,'rose',900],[20.7,-8,FOND+4,'cyan',700]]
# ---- les lumières des toits ----
LA+=[[-25.4,-7.6,2.0,'rose',300],[-30.6,-14.6,2.2,'cyan',260],[-22.8,-12.4,2.2,'violet',220],[-10,-8,2.6,'cyan',260],[-6.7,-7.6,3.0,'bleu',240],[13,-3,2.6,'violet',240],[18.2,-.4,2.0,'cyan',260],[12,4,2.2,'bleu',160],
     [-2,7.2,2.8,'bleu',320],[8,8.6,2.6,'violet',200],[16,7.8,2.4,'cyan',160],[27.5,7.8,2.6,'rose',220],[31.2,8.8,2.4,'rose',420],[-28,7.8,2.4,'bleu',160],[-20,7.8,2.4,'violet',140]]
D['guirlandes']=[[[-31.2,-5.6,2.3],[-25.2,-5.6,2.5],.5,['rose','cyan','violet']],[[-25.2,-5.6,2.5],[-22.6,-11.6,2.4],.5,['cyan','rose','bleu']],[[-33.2,-12.6,2.9],[-31.2,-5.6,2.3],.4,['violet','cyan','rose']]]
c=lambda a,b,fl=1.0,ep=.035:[list(a),list(b),fl,ep]
D['cables']=[c((-33.2,-12.6,2.9),(-36,-2.6,3.8),.6),c((-15.2,-2.8,3.7),(-20.6,11.6,10.5),1.6),c((-5.3,-3.1,8.1),(7,11,8.8),2.2),c((7.4,-4.6,4.2),(21.4,-2.4,2.6),1.0),c((12,15,13.5),(28.5,12,8.5),1.4),c((-15,16,14.5),(-7.4,14,4.2),1.6),c((9.6,-.4,1.8),(7,11,8.8),1.2,.03)]
# ---- où l'on bute : tout ce qui n'est pas un toit, plus les objets ----
p=.25;q=D['marche'];nx,ny=round((q['est']-q['ouest'])/p),round((q['nord']-q['sud'])/p);libre=[[any(a<=q['ouest']+(i+.5)*p<=c_ and b<=q['sud']+(j+.5)*p<=d for a,b,c_,d in W) for i in range(nx)] for j in range(ny)]
vides=[];cours={}
for j in range(ny+1):
    runs=set()
    if j<ny:
        i=0
        while i<nx:
            if not libre[j][i]:
                k=i
                while k<nx and not libre[j][k]:k+=1
                runs.add((i,k));i=k
            else:i+=1
    for r in list(cours):
        if r not in runs:j0=cours.pop(r);vides.append([q['ouest']+r[0]*p+.3,q['sud']+j0*p+.3,q['ouest']+r[1]*p-.3,q['sud']+j*p-.3])
    for r in runs:cours.setdefault(r,j)
vides=[[round(v,2) for v in r] for r in vides if r[2]>r[0] and r[3]>r[1]]
for l in LA:
    if l[2]>0:l[4]=round(l[4]*2.2)
    else:l[4]=round(l[4]*1.5)
D.update({'objets':O,'bloque':vides+B,'cachettes':[],'boites':BO,'nappes':NA,'neons':NE,'lampes':LA})
os.makedirs(S+'/cinq/zones/toits5',exist_ok=True);json.dump(D,open(S+'/cinq/zones/toits5/carte.json','w'),ensure_ascii=False)
# ---- les points du voyage, pour le jeu ----
Vy={"_lisez-moi":"Les toits de Zénith : les points du voyage (outils/carte_toits.py). Mètres : [est, nord, hauteur].","fond":FOND,
 "monte":{"x":-18,"y":-2.95,"bas":FOND+.05,"large":4.3,"bloc":[-20.2,LIFT[0]-.2,-15.8,LIFT[1]+.2],"ouest":[-21.2,-2.95],"est":[-14.8,-2.95],"treuil":[-21.6,-5.6]},
 "tour":{"pied":[-6.7,-7.3],"haut":[-6.7,-6.0,5.0],"depart":[-5.4,-6.1,5.0],"mat":[7.4,-4.6],"arrivee":[8.3,-5.3],"cable":[[-5.0,-5.9,6.42],[7.4,-4.6,2.3]],"avenue":[-4,6]},
 "panneaux":{"armoire":[18.3,-.5],"champ":[12.4,-9.4,18.1,-4.2]},
 "bleue":{"ou":[1.2,7.8],"plaque":[2.6,6.4],"caisses":[[-8.5,7.75],[-7.5,7.9],[-6.6,7.7]]},
 "pont":{"de":BR[0],"a":BR[1],"y":[VY0+.55,VY1-.55],"sud":VY0,"bloc":[BR[0]-.1,VY0,BR[1]+.1,VY1]},
 "porte":[31.2,8.8],"depart":[-18,-2.95],"ligne":[VY0,VY1],"passerelle":[12,1.5,6.0]}
json.dump(Vy,open(S+'/essai5/contenu/voyages/toits5.json','w'),ensure_ascii=False,indent=1)
print('toits5',len(O),'objets',len(BO),'blocs',len(NE),'fenêtres',len(D['bloque']),'butées')
