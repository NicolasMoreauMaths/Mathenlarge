# L'appartement de Mamina et Naël, dans un conteneur du niveau −12. Pour ruines.py.
import json,os
S='/atelier';V="cyb/ville/Models/GLB format/";I={"ville":True};K=lambda k,n:f'kit:{k}:{n}'
def M(n,h,r=0,v=.72,g=.95,**k):return[K('meubles',n),h,r,{'brut':1,'clarte':v,'garde':g,**k}]
MO={**{n:M(n,h) for n,h in dict(kitchenFridge=1.75,kitchenStove=.95,kitchenSink=1.15,kitchenCabinet=.95,kitchenCabinetUpper=.7,kitchenCoffeeMachine=.35,bedBunk=1.75,bedSingle=.8,table=.78,chairCushion=1.0,loungeChair=.95,bookcaseOpen=1.9,bookcaseOpenLow=.95,books=.28,televisionVintage=.75,cabinetTelevision=.55,pottedPlant=1.1,plantSmall1=.42,plantSmall2=.42,sideTable=.65,lampRoundTable=.55,lampRoundFloor=1.6,cardboardBoxClosed=.55,cardboardBoxOpen=.45,rugRound=.03,rugRectangle=.03,pillow=.28,coatRackStanding=1.7,trashcan=.6,desk=.8,stoolBar=.7,speakerSmall=.4,bear=.5).items()},
**{}, "Tour_a":[V+"building-skyscraper-a.glb",1.9,0,I],"Tour_b":[V+"building-skyscraper-b.glb",2.2,0,I],"Tour_c":[V+"building-skyscraper-c.glb",1.7,0,I],"Tour_d":[V+"building-skyscraper-d.glb",2.0,0,I],
"Etabli":[K('survival-kit','workbench'),.95,0,{'nuance':[.6,.5,.6]}],"Caisse":[K('sf','Props_Crate'),.8,0,{'clarte':.5}],"Moteur":[K('car-kit','debris-drivetrain'),.35,0,{'nuance':[.5,.5,.5]}],"Pneu":[K('car-kit','debris-tire'),.6,0,{'nuance':[.5,.5,.5]}],"Tuyaux":[K('sf','Details_Pipes_Long'),.35,0],"Seau":[K('survival-kit','bucket'),.42,0,{'nuance':[.5,.5,.6]}],"Ecran":[K('sf','Props_ComputerSmall'),.9,0]}
for n,c in dict(loungeChair='#3fc4b4',rugRound='#8a4fb0',table='#c07a5a',chairCushion='#b0705a',kitchenCabinet='#8fb0e0',kitchenSink='#a8bfe8',kitchenStove='#a8bfe8',kitchenFridge='#e07aa8',bookcaseOpenLow='#b07a68',cabinetTelevision='#9a6a78',televisionVintage='#c8606a',sideTable='#b0705a',coatRackStanding='#b07a68',bedBunk='#b090ff',cardboardBoxOpen='#c09a90',cardboardBoxClosed='#c09a90',pottedPlant='#70e0a0',plantSmall1='#70e0a0',plantSmall2='#70e0a0').items():MO[n][3].update(teint=c,clarte=.95)
X,N=5.2,6.4;H=2.75
D={"_lisez-moi":"Chez Mamina et Naël. Fabriqué par outils/carte_mamina.py.","nom":"Chez Mamina","interieur":True,"cadre":{"ouest":-7.6,"est":7.6,"sud":-2.4,"nord":9.8,"points_par_metre":110,"tuiles":[1,1]},"marche":{"ouest":-X+.1,"est":X-.1,"sud":-1.0,"nord":N-.35},"modeles":MO,"lampes":[],"ambiance":{"ciel":"#5561a8","force_ciel":.95,"lune":"#8fa6ff","force_lune":.35}}
B=[];O=[]
def o(n,x,y,r=0,e=1,z=0,b=None):
    O.append([n,x,y,r,e,0,z])
    if b:B.append([round(x-b[0],2),round(y-b[1],2),round(x+b[0],2),round(y+b[1],2)])
# sol, murs, fenêtre
F1,F2=-1.75,1.75
bo=[[-X,0,-.2,X,N,0,'lino',1],[-.9,-1.1,-.2,.9,0,0,'lino',1],
 [-X-.3,N,-.2,F1,N+.3,H,'acier'],[F2,N,-.2,X+.3,N+.3,H,'acier'],[F1,N,-.2,F2,N+.3,.85,'acier'],[F1,N,2.35,F2,N+.3,H,'acier'],
 [-X-.3,0,-.2,-X,N+.3,H,'acier_s'],[X,0,-.2,X+.3,N+.3,H,'acier_s'],
 [F1-.12,N-.1,.78,F2+.12,N+.02,.92,'plinthe'],[-X,N-.05,0,X,N,.16,'plinthe'],[-.05,N,.85,.05,N+.12,2.35,'acier_s']]
for i in range(9): # les nervures du conteneur
    for a,b in((-X,F1),(F2,X)):
        x=a+(b-a)*(i+.5)/9;bo.append([x-.07,N-.06,.16,x+.07,N,H,'acier_s'])
bo+= [[-2.6,N+2.4,-1.2,2.6,N+2.6,-.6,'vitre']]
D['boites']=bo;B+=[[-X-.5,-3,-.95,.0],[.95,-3,X+.5,0]]
for i,k in enumerate('bdbdbbdb'):o('Tour_'+k,-3.4+i*.95,N+1.2+(i%2)*.45,0,1,-1.0)
# Naël : lit, établi
o('bedBunk',-4.15,4.9,0,1,b=(1.0,1.3));o('Etabli',-4.35,2.2,90,1,b=(.55,.8));o('Moteur',-4.4,2.6,30,.42,.95);o('Ecran',-4.5,1.2,90,.8,b=(.4,.4));o('Caisse',-4.6,.45,8,.8,b=(.45,.4));o('Pneu',-2.7,5.95,0,1,b=(.4,.25));o('cardboardBoxOpen',-2.6,5.2,15,1,b=(.35,.3))
# Mamina : fauteuil devant la fenêtre, petite table, plantes sur l'appui
o('loungeChair',1.05,5.25,150,1,b=(.55,.5));o('sideTable',2.15,5.7,0,1,b=(.35,.3));o('lampRoundTable',2.15,5.7,0,1,.65);o('plantSmall1',-1.2,N-.02,0,1,.92);o('plantSmall2',.7,N-.02,0,1,.92);o('plantSmall1',1.35,N-.02,40,.9,.92)
# cuisine
o('kitchenFridge',4.65,5.9,0,1,b=(.5,.4));o('kitchenStove',3.7,5.95,0,1,b=(.45,.4));o('kitchenSink',2.85,5.95,0,.9,b=(.4,.35));o('kitchenCoffeeMachine',4.75,4.55,-90,1,.95);o('kitchenCabinet',4.8,4.55,-90,1,b=(.4,.5));o('bookcaseOpenLow',4.8,3.2,-90,1,b=(.35,.6));o('books',4.8,3.2,-90,1,.97)
# la table au milieu
o('rugRound',.4,2.8,0,1.6);o('table',.4,2.9,0,1.1,b=(.85,.5));o('chairCushion',-.35,2.05,180,.9);o('chairCushion',1.15,3.75,0,.9);o('chairCushion',1.2,2.05,170,.9)
o('cabinetTelevision',4.6,1.35,-90,1,b=(.45,.7));o('televisionVintage',4.6,1.35,-90,1,.55);o('coatRackStanding',-3.0,3.9,0,.95,b=(.25,.2));o('pottedPlant',4.6,.35,0,1,b=(.35,.3));o('trashcan',2.5,.35,0,.9,b=(.3,.2));o('cardboardBoxClosed',-2.6,.4,-10,1,b=(.4,.3));o('Tuyaux',3.4,N-.12,0,1,2.2);o('Seau',-3.3,.4,0,1,b=(.25,.2))
D['objets']=O;D['bloque']=B;D['cachettes']=[]
D['cables']=[[[-X,N-.1,2.5],[F1,N-.1,2.45],.22,.03],[[F1,N-.1,2.5],[F2,N-.1,2.5],.12,.025],[[F2,N-.1,2.45],[X,N-.1,2.6],.25,.03]]
D['guirlandes']=[[[-X+.05,3.6,2.3],[F1,N-.1,2.35],.35,['rose','violet','cyan']],[[F1,N-.12,2.55],[F2,N-.12,2.55],.18,['violet','cyan','rose']]]
D['neons']=[[-X+.02,3.0,2.0,-X+.09,4.2,2.07,'violet'],[3.0,N-.12,1.7,4.6,N-.06,1.76,'rose']]
D['lampes']=[[2.15,5.45,1.5,'tiede',85],[.4,2.7,2.6,'tiede',210],[-4.2,3.4,2.0,'violet',75],[3.8,5.3,1.9,'rose',60],[4.0,1.3,1.1,'cyan',40],[-4.2,1.4,1.4,'cyan',40],[0,N-.7,2.2,'bleu',45],[0,.3,2.2,'violet',20]]
L=S+'/cinq/zones/m_mamina/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)
