# Feuille 1 : la route de la mer
import math
def fait(O,M):
    e,b,c=O.element,O.boite,O.cyl; Y=1.55
    # Exercice 1 : la voiture d'Inès, la station-service, la route
    e(1); O.prends('car','sedan',(-.4,Y-.28,.04),.44,math.radians(90)); b((-.45,Y-.28,.62),(.26,.34,.13),M['jaune'],.03); b((-.13,Y-.28,.6),(.26,.34,.13),M['vert'],.03)
    e(2); x,y=4.15,-.0; b((x,y,.03),(2.3,1.35,.08),M['pave'],.02)
    for s in (-.85,.85): c((x+s,y+.1,.75),.06,1.4,M['blanc'])
    b((x,y+.05,1.5),(2.45,1.3,.36),M['blanc'],.05); b((x,y+.05,1.69),(2.5,1.35,.05),M['orange'],.02); O.texte('STATION',(x,y-.61,1.49),.3,M['noir'])
    for s in (-.42,.42):
        b((x+s,y,.42),(.34,.26,.72),M['orange'],.05); b((x+s,y-.135,.56),(.22,.02,.2),M['blanc'],.01); b((x+s,y,.82),(.38,.3,.1),M['noir'],.03); O.fil([(x+s+.17,y,.62),(x+s+.27,y-.03,.5),(x+s+.27,y-.03,.25),(x+s+.19,y-.03,.18)],.02,M['noir'])
    e(3); O.route(M,Y,lamp=(-6.6,-2.3,2.2))
    # Exercice 2 : le marché
    e(4); O.prends('town','stall-red',(-6.75,-.45,0),1.5)
    for i,(d,f,s) in enumerate([(-.42,'cheese',.6),(-.02,'cheese-cut',.6),(.36,'cheese',.52)]): O.prends('food',f,(-6.75+d,-.72,.58),s,i)
    e(5); b((-2.9,-.4,.0),(10.3,2.35,.05),M['pave'],.03); O.prends('com','detail-parasol-a',(-2.75,-.2,.02),2.5,1); O.prends('com','detail-parasol-b',(-5.65,.4,.02),2.5,2)
    for x,y,r,f in ((-7.75,-.9,.2,'orange'),(-5.5,-1.05,-.1,'apple'),(-3.35,-1.0,.15,'lemon')):
        O.prends('pir','crate',(x,y,.02),.5,r)
        for k in range(6): O.prends('food',f,(x-.14+(k%3)*.14,y-.08+(k//3)*.16,.36),.75,k)
    e(6); O.prends('town','stall-green',(-4.55,-.45,0),1.5); ol=[O.mat('o1','#8fae3a',.3),O.mat('o2','#4b3a55',.3),O.mat('o3','#b8642f',.3)]
    for i in range(3):
        c((-5.0+i*.42,-.78,.64),.13,.13,M['bois'],.18)
        for k in range(12): a=k*2.4; r=.035*math.sqrt(k); O.boule((-5.0+i*.42+r*math.cos(a),-.78+r*math.sin(a),.72),.042,ol[i])
    # Exercices 3 et 4 : l'école et sa cour, les maisons, l'imprimerie
    def maison(q,x,f,mur,toit): e(q); O.prends('sub','building-type-'+f,(x,4.05,0),2.05,0,O.palette('p%d'%q,mur,toit))
    maison(7,-6.75,'d','#ff9aa8','#c9515f'); O.enseigne('ÉCOLE',(-6.4,2.86,1.42),1.5,.42,M['blanc'],M['noir'],.34)
    e(8); O.dalle([(-7.95,-2.3),(-5,-2.75),(-1,-2.7),(1.2,-1.9),(2.1,-.4),(3.6,.35),(6.2,.55),(7.5,1.2),(7.85,3),(7.2,4.95),(3,5.3),(-3,5.3),(-7,5.15),(-7.95,4)],-.2,-.005,M['herbe'],.08)
    for x,y,s,t in ((-7.75,2.7,2.3,'large'),(-5.15,3.2,2.0,'small'),(-5.2,4.9,2.9,'large'),(-2.65,5.0,2.9,'large'),(-.45,3.1,1.9,'small'),(2.7,3.2,2.1,'small'),(2.75,4.95,2.9,'large'),(5.75,4.6,2.8,'large'),(6.3,3.2,2.2,'small')): O.arbre(x,y,s,t)
    O.fleurs([(-7.4+i*.62,-1.95+.22*math.sin(i*2.1)) for i in range(16)])
    maison(9,-3.75,'k','#ffc45c','#d9772c'); maison(10,-1.55,'c','#8fd98a','#2f8f62')
    maison(11,1.05,'b','#7cc8f5','#3a6fc4'); O.enseigne('PHOTOS',(.55,2.74,1.36),1.7,.4,M['jaune'],M['noir'],.32)
    maison(12,4.05,'o','#c4a4f5','#7d55c7')
    # Exercice 5 : la mer, le phare, l'arrivée
    e(13); O.dalle(O.rect(-8.5,8.5,-4.6,5.8,1.45),-.44,-.22,M['mer'],.05); O.dalle([(-8.3,-3.95),(-3,-4.2),(.9,-4.05),(2.6,-3.0),(3.4,-1.6),(4.8,-1.05),(6.6,-.6),(8.1,.4),(8.35,3),(7.6,5.3),(3,5.65),(-3,5.65),(-7.4,5.5),(-8.35,4),(-8.4,0)],-.4,-.06,M['sable'],.16); O.prends('pir','palm-detailed-straight',(5.95,-.75,-.06),.5,.4)
    e(14); O.prends('pir','rocks-a',(6.85,.75,-.3),.42,.6); x,y=6.75,1.0; H=.62; R=lambda k:.62-.045*k
    for k in range(6): c((x,y,.35+H*(k+.5)),R(k),H,M['rouge'] if k%2 else M['blanc'],R(k+1))
    z=.35+H*6; c((x,y,z+.05),.52,.1,M['ardoise']); c((x,y,z+.34),.25,.5,O.mat('lampe','#ffe9a0',.2,**{'Emission Color':O.lin('#ffd45c'),'Emission Strength':1.2})); c((x,y,z+.76),.4,.36,M['rouge'],.02)
    for k in range(10): a=k*.628; c((x+.47*math.cos(a),y+.47*math.sin(a),z+.2),.015,.24,M['blanc'])
    O.prends('boat','boat-sail-a',(4.95,-3.0,-.3),.62,math.radians(-62)); O.prends('boat','boat-row-small',(7.1,-1.75,-.28),.42,.5); O.prends('boat','buoy',(3.0,-4.0,-.24),.36,0)
    e(15); x,y=1.25,-.75
    for s in (-1,1): c((x+s,y,.95),.055,1.9,M['blanc']); c((x+s,y,.06),.16,.1,M['ardoise'])
    b((x,y,1.68),(1.98,.06,.48),O.mat('ban','#ff4f6b'),.02); O.texte('ARRIVÉE',(x,y-.045,1.68),.4,M['blanc'],gras=.008)
    for i in range(10):
        for j in range(3): b((x-.81+i*.18,y-.18+j*.18,.03),(.18,.18,.012),M['blanc'] if (i+j)%2 else M['noir'],.002)
