# chocolats.py dossier : fabrique les bouchées au chocolat en .glb (style anguleux du Food Kit de Kenney, qui n'a pas de bouchées).
# python3 chocolats.py <kits>/chocolats   puis   node planche.js chocolats
import sys,os,json,struct,math
K=16;G=V=(1,1,1)
NO=(.30,.17,.11);LA=(.52,.30,.17);BL=(.98,.91,.78);RO=(.86,.28,.38);OR=(.93,.68,.22);PI=(.55,.75,.36)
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
D=sys.argv[1];os.makedirs(D,exist_ok=True)
def boite(m,c,a,h,y=0,b=.86):                # bloc carré aux bords biseautés
    P=lambda e,y:[(e,y,e),(e,y,-e),(-e,y,-e),(-e,y,e)]
    for (e,y1),(f,y2) in (((a,y),(a,y+h*.7)),((a,y+h*.7),(a*b,y+h))):
        for i in range(4):p,q=P(e,y1),P(f,y2);m.quad(c,p[i],p[(i+1)%4],q[(i+1)%4],q[i])
    p=P(a*b,y+h);m.quad(c,*p)
def trait(m,c,x0,z0,x1,z1,y,l=.05):
    d=math.hypot(x1-x0,z1-z0);u,v=(z1-z0)/d*l,-(x1-x0)/d*l;m.quad(c,(x0+u,y,z0+v),(x1+u,y,z1+v),(x1-u,y,z1-v),(x0-u,y,z0-v))
m=M();m.tour([(.44,0,NO),(.47,.1,NO),(.42,.28,NO),(.28,.42,NO),(0,.47,NO)]);m.tour([(.12,.44,OR),(.09,.53,OR),(0,.55,OR)],k=8);m.ecrit(D+'/p0.glb')        # dôme noir, noisette dorée
m=M();boite(m,LA,.42,.34)
for x in(-.2,0,.2):trait(m,BL,x-.1,-.34,x+.1,.34,.348)
m.ecrit(D+'/p1.glb')                                                                                                                                    # carré au lait, filets blancs
m=M();m.tour([(.45,0,BL),(.45,.22,BL),(.36,.36,BL),(0,.37,BL)],k=6);m.tour([(.17,.37,RO),(.14,.5,RO),(0,.55,RO)],k=8);m.ecrit(D+'/p2.glb')                  # blanc à la framboise
m=M();boite(m,NO,.42,.34);m.tour([(.22,.33,PI),(.2,.4,PI),(0,.42,PI)],k=8);m.ecrit(D+'/p3.glb')                                                            # carré noir à la pistache
m=M();m.tour([(.45,0,LA),(.47,.12,LA),(.34,.26,LA),(.37,.3,LA),(.2,.44,LA),(.22,.47,LA),(0,.6,LA)]);m.ecrit(D+'/p4.glb')                                     # rosace au lait
