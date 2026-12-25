# Feuille 2 : la fête foraine, le canal et le musée
import math
BUS=dict(yellow='#ffc21f',wheel='#262c38',windows='#8fd6f5',details='#262c38',bumper='#4a5262',lights='#fff3c4'); VELO=dict(bike='#f2545b',wheel='#262c38',handle='#262c38',material='#4a5262')
def fait(O,M):
    e,b,c=O.element,O.boite,O.cyl; Y=1.55; T2=2*math.pi; COUL=[M[k] for k in ('rouge','jaune','vert','bleu','violet','orange')]
    O.element(-1); O.dalle(O.rect(-8.45,8.45,-4.55,5.75,1.45),-.44,-.36,O.mat('bord','#dde4ec',.8),.02)
    # Exercice 1 : la fête foraine
    e(1); x,y,z,R=-6.15,4.2,2.45,1.95
    for s in (-.32,.32): O.anneau((x,y+s,z),R,.05,M['blanc'],(math.pi/2,0,0)); O.anneau((x,y+s,z),R*.55,.03,M['blanc'],(math.pi/2,0,0))
    c((x,y,z),.2,.95,M['rouge'],rot=(math.pi/2,0,0))
    for k in range(12):
        a=k*T2/12; dx,dz=math.cos(a),math.sin(a)
        for s in (-.32,.32): O.barre((x,y+s,z),(x+R*dx,y+s,z+R*dz),.022,M['blanc'],10)
        O.barre((x+R*dx,y-.36,z+R*dz),(x+R*dx,y+.36,z+R*dz),.03,M['ardoise'],10); px,pz=x+R*dx,z+R*dz-.27; m=COUL[k%6]
        b((px,y,pz-.07),(.36,.5,.17),m,.06); c((px,y,pz+.2),.25,.12,m,.05); [O.barre((px+u,y,pz-.02),(px+u,y,pz+.16),.012,M['blanc'],8) for u in (-.15,.15)]
    for s in (-.6,.6):
        for u in (-1.1,1.1): O.barre((x,y+s,z),(x+u,y+s,.0),.07,M['bleu'])
    b((x,y,.06),(2.9,1.6,.14),M['bleu'],.04)
    e(2); x,y=-2.75,4.1; c((x,y,.1),1.35,.2,M['rose'],seg=64); c((x,y,.22),1.27,.05,M['creme'],seg=64); c((x,y,1.0),.26,1.6,M['creme']); c((x,y,2.15),1.5,.75,M['rouge'],.1,seg=12); O.anneau((x,y,1.78),1.45,.07,M['jaune']); O.boule((x,y,2.62),.12,M['jaune'])
    for k in range(6): a=k*T2/12*2; O.barre((x+1.505*math.cos(a),y+1.505*math.sin(a),1.79),(x+.12*math.cos(a),y+.12*math.sin(a),2.53),.045,M['blanc'],8)
    for k in range(8):
        a=k*T2/8+.2; px,py=x+.98*math.cos(a),y+.98*math.sin(a); h=.55+.13*(k%2); O.barre((px,py,.2),(px,py,1.8),.022,M['jaune'],10); O.prends('fair','coaster-train-front',(px,py,h-.12),.3,a+math.pi) if 0 else None
        m=COUL[(k+2)%6]; O.boule((px,py,h+.05),.17,m,(1.5*abs(math.sin(a))+.75,1.5*abs(math.cos(a))+.75,.85)); t=(-math.sin(a),math.cos(a)); O.boule((px+.24*t[0],py+.24*t[1],h+.25),.1,m,(1,1,1.2)); O.barre((px+.12*t[0],py+.12*t[1],h+.08),(px+.24*t[0],py+.24*t[1],h+.25),.06,m,12)
        for u in (-1,1): O.barre((px+u*.14*t[0],py+u*.14*t[1],h),(px+u*.2*t[0],py+u*.2*t[1],h-.2),.03,m,8)
    b((x+1.95,y-.35,.5),(.7,.6,1.0),M['bleu'],.04); c((x+1.95,y-.35,1.18),.58,.36,M['jaune'],.05,seg=4,rot=(0,0,math.pi/4)); b((x+1.95,y-.665,.62),(.42,.02,.34),M['blanc'],.01); O.texte('TICKETS',(x+1.95,y-.69,.92),.14,M['blanc'],gras=.003)
    # Exercice 2 : le goûter
    e(3); O.prends('fair','stall-drinks',(-6.6,-.75,0),1.45,math.pi)
    e(4); O.dalle([(-8.25,-4.1),(-5,-4.3),(0,-4.3),(2.55,-4.15),(2.9,-1),(2.9,3),(2.85,5.4),(-1,5.5),(-6,5.5),(-8.2,5.2),(-8.3,1)],-.38,-.005,M['herbe'],.12)
    for x,y,s,t in ((-7.9,2.75,2.2,'small'),(-4.35,3.0,2.0,'small'),(-4.3,5.0,2.9,'large'),(-.35,5.05,2.9,'large'),(-7.95,5.0,2.6,'large')): O.arbre(x,y,s,t)
    for x,y in ((-4.7,-.55),(-3.0,.15)):
        O.prends('com','detail-parasol-a',(x,y,0),2.6,1)
        for k in range(4): a=k*T2/4+.6; O.prends('food',['cocktail','glass','cocktail','cupcake'][k],(x+.27*math.cos(a),y+.27*math.sin(a)-.05,.38),.62,k)
    O.fleurs([(-7.6+i*.7,-2.35+.2*math.sin(i*2.1)) for i in range(5)])
    # Exercice 3 : le long du canal
    e(5); b((2.32,-1.75,.0),(.85,4.9,.05),M['sable'],.02); O.prends_obj(O.K+'lowpoly-public-transport/Public Transport/OBJ/Bicycle.obj',(2.3,-2.55,.03),1.75,math.radians(28),VELO)
    e(6); b((3.75,.55,-.3),(1.55,10.2,.22),M['mer'],.02)
    for x in (2.92,4.58): b((x,.55,-.13),(.16,10.2,.36),M['pierre'],.03)
    O.prends('boat','boat-row-small',(3.75,-1.55,-.26),.4,1.25); O.prends('nat','canoe',(3.6,3.75,-.17),1.15,.25)
    for x,y in ((3.3,-3.7),(4.15,-3.3),(3.45,-.35),(4.2,3.2)): O.prends('nat','lily_large',(x,y,-.17),1.5,x)
    # Exercice 4 : la sortie au musée
    e(7); x,y=6.45,4.15; 
    for k in range(3): b((x,y-.12*(2-k),.06+k*.1),(3.5-.16*k,2.2-.16*k+.2,.11),M['pierre'],.02)
    b((x,y+.25,1.1),(2.75,1.35,1.55),M['creme'],.02); b((x,y-.44,.95),(.62,.05,1.2),M['bois2'],.02)
    for k in range(6):
        px=x-1.36+k*.545; c((px,y-.82,1.05),.105,1.35,M['blanc'],.09); b((px,y-.82,.4),(.28,.28,.08),M['blanc'],.02); b((px,y-.82,1.76),(.28,.28,.08),M['blanc'],.02)
    b((x,y-.05,1.93),(3.2,2.0,.27),M['blanc'],.02); O.texte('MUSÉE',(x,y-1.06,1.93),.31,M['noir'],gras=.007)
    O.dalle_tri((x,y-.05,2.06),3.3,2.05,.62,O.mat('fronton','#ff8f6b',.6),M['blanc'])
    e(8); O.route(M,Y,-8.3,8.2,(-6.8,-1.4,5.6)); 
    for d in (-.86,.86): b((3.75,Y+d,.2),(2.1,.12,.42),M['pierre'],.03)
    b((3.75,Y,-.08),(1.9,1.8,.16),M['pierre'],.02); O.prends_obj(O.K+'lowpoly-public-transport/Public Transport/OBJ/SchoolBus.obj',(1.25,Y-.25,.05),2.1,math.radians(180),BUS)
    e(9); O.dalle([(4.65,-4.15),(6.9,-4.2),(8.2,-3.1),(8.3,0),(8.3,4),(7.6,5.4),(4.65,5.45),(4.6,2),(4.6,-1)],-.38,-.004,O.mat('gazon','#a5d66f',.95),.1); b((6.45,-.95,.0),(3.1,2.9,.05),M['pave'],.03); O.prends('town','fountain-round-detail',(6.45,-.9,.02),.82)
    for x,y,f,s in ((5.3,.15,'statue_head',1.15),(7.65,.15,'statue_ring',1.35),(5.3,-2.1,'statue_obelisk',1.5),(7.65,-2.1,'statue_column',1.2)): b((x,y,.1),(.72,.6,.2),M['pierre'],.03); O.prends('nat',f,(x,y,.24),s,math.pi if f=='statue_head' else 0)
    O.fleurs([(5.2+i*.5,-3.0+.15*math.sin(i*2)) for i in range(6)]); O.arbre(4.95,2.9,1.9,'small'); O.arbre(8.05,2.75,2.0,'small')
    e(10); O.prends('sub','building-type-c',(1.25,4.1,0),1.95,0,O.palette('atelier','#c4a4f5','#ff8a3c')); O.enseigne('ATELIER',(1.05,2.9,1.32),1.65,.38,M['blanc'],M['noir'],.29)
    for x,m in ((-.25,0),(2.35,3)):
        for u in (-.17,.17): O.barre((x+u,2.62,0),(x+u*.3,2.78,1.0),.022,M['bois2'],8)
        O.barre((x,3.0,0),(x,2.78,.95),.022,M['bois2'],8); b((x,2.64,.62),(.56,.03,.44),M['blanc'],.01,(-.15,0,0)); [O.boule((x-.14+.14*k,2.61,.56+.1*(k%2)),.07,COUL[(k*2+m)%6],(1,.15,1)) for k in range(3)]
