# fusee.py dossier : fabrique les trois fusées de « Le décollage » en .glb (même style anguleux et mêmes couleurs que le Space Kit de Kenney, qui n'a pas de fusée).
# python3 fusee.py <kits>/fusees   puis   node planche.js fusee
import sys,os,json,struct,math
O=(.91,.38,.24);B=(.97,.97,1);G=(.62,.66,.75);N=(.16,.17,.22);V=(.45,.78,.95);J=(.98,.74,.2);U=(.2,.38,.75);K=14
class M:
    def __init__(s):s.g={}
    def tri(s,c,a,b,d):
        u=[b[i]-a[i] for i in range(3)];v=[d[i]-a[i] for i in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];l=math.sqrt(sum(x*x for x in n)) or 1;n=[x/l for x in n]
        p,q=s.g.setdefault(c,([],[]))
        for w in(a,b,d):p.extend(w);q.extend(n)
    def quad(s,c,a,b,d,e):s.tri(c,a,b,d);s.tri(c,a,d,e)
    def tour(s,prof,ox=0,oz=0,k=K):          # prof : [(rayon, hauteur, couleur du tronçon suivant)]
        P=lambda r,y,i:(ox+r*math.sin(2*math.pi*i/k),y,oz+r*math.cos(2*math.pi*i/k))
        for (r,y,c),(r2,y2,_) in zip(prof,prof[1:]):
            for i in range(k):s.quad(c,P(r,y,i),P(r,y,i+1),P(r2,y2,i+1),P(r2,y2,i))
        for r,y,c,h in((*prof[0],0),(*prof[-1],1)):
            if r>.001:
                for i in range(k):
                    a,b=P(r,y,i),P(r,y,i+1);s.tri(prof[0][2] if not h else prof[-2][2],(ox,y,oz),*((a,b) if h else (b,a)))
    def aileron(s,c,an,r,pts,e=.045):         # pts : contour (distance à l'axe, hauteur)
        ca,sa=math.cos(an),math.sin(an);f=lambda d,y,z:(d*sa+z*ca,y,d*ca-z*sa);n=len(pts)
        for z in(-e,e):
            for i in range(1,n-1):
                t=[f(*pts[0],z),f(*pts[i],z),f(*pts[i+1],z)];s.tri(c,*(t if z<0 else t[::-1]))
        for i in range(n):a,b=pts[i],pts[(i+1)%n];s.quad(c,f(*a,-e),f(*a,e),f(*b,e),f(*b,-e));s.quad(c,f(*a,e),f(*a,-e),f(*b,-e),f(*b,e))
    def hublot(s,an,r,y,t=.17,c=G,v=V):
        for rr,c2,d in((t,c,.02),(t*.68,v,.045)):
            P=lambda i:(lambda u,w:(r_(u)*0+math.sin(an)*(r+d)+math.cos(an)*u,y+w,math.cos(an)*(r+d)-math.sin(an)*u))(rr*math.cos(i*math.pi/8),rr*math.sin(i*math.pi/8))
            r_=lambda u:0;ce=(math.sin(an)*(r+d),y,math.cos(an)*(r+d))
            for i in range(16):s.tri(c2,ce,P(i),P(i+1))
            if d<.03:
                Q=lambda i:tuple(a-b*.12 for a,b in zip(P(i),(math.sin(an),0,math.cos(an))))
                for i in range(16):s.quad(c2,Q(i),Q(i+1),P(i+1),P(i))
    def ecrit(s,f):
        b=b'';bv=[];ac=[];pr=[];ms=[]
        for c,(p,q) in s.g.items():
            at={}
            for nm,d in(('POSITION',p),('NORMAL',q)):
                x=struct.pack('<%df'%len(d),*d);bv.append({"buffer":0,"byteOffset":len(b),"byteLength":len(x)});b+=x;a={"bufferView":len(bv)-1,"componentType":5126,"count":len(d)//3,"type":"VEC3"}
                if nm=='POSITION':a["min"]=[min(d[i::3]) for i in range(3)];a["max"]=[max(d[i::3]) for i in range(3)]
                ac.append(a);at[nm]=len(ac)-1
            ms.append({"pbrMetallicRoughness":{"baseColorFactor":[x**2.2 for x in c]+[1],"metallicFactor":0,"roughnessFactor":.9},"doubleSided":True});pr.append({"attributes":at,"material":len(ms)-1})
        j=json.dumps({"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":pr}],"materials":ms,"accessors":ac,"bufferViews":bv,"buffers":[{"byteLength":len(b)}]}).encode();j+=b' '*(-len(j)%4)
        open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
D=sys.argv[1];os.makedirs(D,exist_ok=True);q=math.pi/4
# 0 : la légère
m=M();m.tour([(.34,-.3,N),(.2,0,N)]);m.tour([(.5,0,G),(.5,.14,B),(.5,1.25,O),(.5,1.45,B),(.5,1.6,B)])
for i in range(4):m.aileron(O,q+i*2*q,.5,[(.45,.1),(.98,-.28),(.98,.18),(.45,.85)])
m.ecrit(D+'/a1.glb')
m=M();m.tour([(.5,0,B),(.5,.2,G),(.5,.28,B),(.5,1.1,G),(.5,1.18,B),(.5,1.3,B)]);m.ecrit(D+'/a2.glb')
m=M();m.tour([(.5,0,O),(.5,.12,B),(.47,.5,B),(.39,.85,O),(.24,1.2,O),(.1,1.42,O),(0,1.52,O)]);m.hublot(.35,.455,.5);m.ecrit(D+'/a3.glb')
# 1 : la lourde, avec deux propulseurs
m=M();m.tour([(.34,-.3,N),(.2,0,N)]);m.tour([(.5,0,N),(.5,.2,J),(.5,1.5,N),(.5,1.62,B),(.5,1.8,B)])
for x in(-.74,.74):m.tour([(.2,-.28,N),(.12,0,N)],x);m.tour([(.27,0,N),(.27,.14,B),(.27,1.2,N),(.27,1.3,B),(.2,1.5,J),(0,1.85,J)],x)
m.ecrit(D+'/b1.glb')
m=M();m.tour([(.5,0,B),(.5,.85,N),(.5,1,B),(.5,1.5,B)]);m.ecrit(D+'/b2.glb')
m=M();m.tour([(.5,0,N),(.56,.16,B),(.56,.8,B),(.46,1.1,J),(.28,1.42,J),(.1,1.6,J),(0,1.68,J)]);m.hublot(.35,.55,.5);m.ecrit(D+'/b3.glb')
# 2 : la lunaire
m=M()
for x,z in((-.24,.24),(.24,.24),(-.24,-.24),(.24,-.24)):m.tour([(.2,-.3,N),(.1,0,N)],x,z,10)
m.tour([(.56,0,N),(.56,.3,B),(.56,1.3,N),(.56,1.5,B),(.56,2,B)])
for i in range(4):m.aileron(U,q+i*2*q,.5,[(.5,.02),(.9,-.2),(.9,.1),(.5,.55)])
m.ecrit(D+'/c1.glb')
m=M();m.tour([(.56,0,N),(.56,.16,B),(.56,1,N),(.42,1.3,B),(.42,1.9,B)]);m.ecrit(D+'/c2.glb')
m=M();m.tour([(.42,0,U),(.42,.12,B),(.42,.5,G),(.12,1.02,G)]);m.tour([(.05,1,O),(.05,1.5,O),(0,1.66,O)],k=8);m.hublot(.35,.41,.3,.13);m.ecrit(D+'/c3.glb')
# fumée, flamme, étoile : le Particle Pack est en blanc sur noir ; la clarté devient la transparence
from PIL import Image
P=os.path.join(D,'..','particle-pack-80-sprites','PNG')+'/'
def lueur(src,dst,ramp,t=160):
    i=Image.open(P+src).convert('L').resize((t,t),Image.LANCZOS);o=Image.new('RGBA',i.size);o.putdata([(*ramp(v/255),min(255,int(v*1.15))) for v in i.getdata()]);o.save(D+'/'+dst)
lueur('smoke_07.png','fumee.png',lambda v:(int(205+50*v),)*2+(int(215+40*v),));lueur('smoke_04.png','fumeeb.png',lambda v:(int(225+30*v),)*3);lueur('muzzle_02.png','flamme.png',lambda v:(255,int(110+145*v),int(20+215*v*v)));lueur('star_04.png','etoile.png',lambda v:(255,255,255),60)
