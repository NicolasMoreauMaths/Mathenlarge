# Prépare les spectateurs (photographiés ensuite par atelier/public.html) à partir de Microsoft Rocketbox (licence MIT).
# python3 atelier/public.py <dossier Rocketbox> <dossier de travail>
import sys,os,json,struct,colorsys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,fbx
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=sys.argv[1]+'/Assets/Avatars/';ICI=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OS=['hanches','dos','buste','cou','tete','claviG','brasG','avantG','mainG','claviD','brasD','avantD','mainD','cuisseG','jambeG','piedG','orteilG','cuisseD','jambeD','piedD','orteilD']
PERE=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,15,0,17,18,19]
NOM={'Pelvis':0,'Spine':0,'Spine1':1,'Spine2':2,'Neck':3,'Head':4}
for c,o in(('L',5),('R',9)):
    for k,n in enumerate(['Clavicle','UpperArm','Forearm','Hand']):NOM[f'{c} {n}']=o+k
for c,o in(('L',13),('R',17)):
    for k,n in enumerate(['Thigh','Calf','Foot','Toe0']):NOM[f'{c} {n}']=o+k
def joint(n):
    n=n.replace('Bip01 ','')
    if n in NOM:return NOM[n]
    if 'Finger' in n:return 8 if n[0]=='L' else 12
    return 4
def avatar(p):
    a=os.path.basename(p);v,T=fbx.lire(f'{R}{p}/Export/{a}.fbx');O=fbx.f1(T,'Objects')[2];C=fbx.f1(T,'Connections')[2]
    M={x[1][0]:x[1][1].split('\0')[0] for x in fbx.fs(O,'Model')};G=fbx.fs(O,'Geometry')[0][2];P=fbx.f1(G,'Vertices')[1][0].reshape(-1,3)
    monde=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1)/100
    W=np.zeros((len(P),21));lie={};pos=np.zeros((21,3));vu=set()
    for c in C:
        if c[1][0]=='OO' and c[1][1] in M:lie[c[1][2]]=M[c[1][1]]
    for d in fbx.fs(O,'Deformer'):
        if d[1][2]!='Cluster':continue
        n=lie.get(d[1][0]);j=joint(n);i=fbx.f1(d[2],'Indexes')
        L=fbx.f1(d[2],'TransformLink')[1][0].reshape(4,4)
        if n.replace('Bip01 ','') in NOM and n!='Bip01 Pelvis' or n=='Bip01 Pelvis':
            b=n.replace('Bip01 ','')
            if b!='Spine':pos[j]=L[3,:3]
        if i:np.add.at(W[:,j],i[1][0],fbx.f1(d[2],'Weights')[1][0])
    pos=monde(pos) if pos[4,2]>pos[4,1] else pos/100
    P=monde(P);f=fbx.f1(G,'PolygonVertexIndex')[1][0]
    N=fbx.f1(fbx.f1(G,'LayerElementNormal')[2],'Normals')[1][0].reshape(-1,3);N=monde(N)*100
    U=fbx.f1(G,'LayerElementUV')[2];uv=fbx.f1(U,'UV')[1][0].reshape(-1,2);ui=fbx.f1(U,'UVIndex')[1][0]
    mt=fbx.f1(fbx.f1(G,'LayerElementMaterial')[2],'Materials')[1][0];noms=[x[1][1].split('\0')[0] for x in fbx.fs(O,'Material')]
    # ordre des matériaux : celui des connexions vers le modèle
    parts={};deb=0;k=0
    for i,x in enumerate(f):
        if x<0:
            co=list(range(deb,i+1));deb=i+1;m=int(mt[k]) if len(mt)>1 else int(mt[0]);k+=1
            for t in range(1,len(co)-1):parts.setdefault(m,[]).extend([co[0],co[t],co[t+1]])
    f=np.where(f<0,~f,f);print(a,noms,{m:len(x)//3 for m,x in parts.items()},'taille',round(P[:,1].max(),2))
    out={}
    for m,c in parts.items():
        c=np.array(c);cle=np.stack([f[c],ui[c]],1);u,pr,inv=np.unique(cle,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
        n=np.zeros((len(u),3));np.add.at(n,inv,N[c]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        out[noms[m].split('_')[-1]]=dict(p=P[u[:,0]],n=n,uv=uv[u[:,1]],w=W[u[:,0]],i=inv.astype('u2'))
    return out,pos
SORTIE=sys.argv[2];CORPS={'h':'Professions/Sports_Male_04','f':'Professions/Sports_Female_02'}
os.makedirs(SORTIE+'/modeles',exist_ok=True);os.makedirs(SORTIE+'/images',exist_ok=True)
tete={};mail=[];dat=b''
def ajoute(nom,g,dec=np.zeros(3)):
    global dat
    w=g['w'];o=np.argsort(-w,axis=1)[:,:4];v=np.take_along_axis(w,o,1);v=v/v.sum(1,keepdims=True);q=np.round(v*255).astype(int);q[:,0]+=255-q.sum(1)
    t=dict(n=nom,nv=len(w),ni=len(g['i']),d=len(dat));dat+=(g['p']+dec).astype('<f4').tobytes()+(g['n']*127).round().astype('i1').tobytes().ljust((3*len(w)+3)//4*4,b'\0')+g['uv'].astype('<f4').tobytes()+o.astype('u1').tobytes()+q.astype('u1').tobytes()+g['i'].tobytes();dat+=b'\0'*(-len(dat)%4);mail.append(t)

import glob
L=['Male_Adult_01','Female_Adult_01','Male_Adult_06','Female_Adult_12','Male_Adult_04','Female_Adult_17','Male_Adult_08','Female_Adult_08','Male_Adult_16','Female_Adult_14','Male_Adult_11','Female_Adult_04','Male_Adult_20','Male_Adult_09','Male_Adult_13','Male_Adult_12']
pos={}
for n in L:
    g,p=avatar('Adults/'+n);pos[n]=p.round(5).tolist()
    for k,a in(('body','corps_'),('head','tete_'),('opacity','meche_')):
        if k not in g:continue
        q=ajoute;nom=a+n;q(nom,g[k]);Image.open(glob.glob(f'{R}Adults/{n}/Textures/*_{k}_color.tga')[0]).resize((512,512)).save(f'{SORTIE}/images/{nom}.webp',quality=85)
tt=json.dumps(dict(os=OS,pere=PERE,pos=pos,m=mail,L=L)).encode();tt+=b' '*(-len(tt)%4)
open(SORTIE+'/modeles/joueurs.bin','wb').write(struct.pack('<I',len(tt))+tt+dat)
