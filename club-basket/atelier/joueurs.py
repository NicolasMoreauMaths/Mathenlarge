# Fabrique modeles/joueurs.bin et les textures des joueurs à partir de Microsoft Rocketbox (licence MIT).
# python3 atelier/joueurs.py <dossier Rocketbox>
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
CORPS={'h':'Professions/Sports_Male_04'}
def affine(g,pos):   # la même tenue sur une silhouette plus fine
    g={k:dict(v) for k,v in g.items()};b=g['body'];P=b['p'].copy();W=b['w']
    for j,e,k in((6,7,.76),(7,8,.78),(10,11,.76),(11,12,.78),(13,14,.95),(14,15,.84),(17,18,.95),(18,19,.84)):
        a=pos[e]-pos[j];a=a/np.linalg.norm(a);d=P-pos[j];r=d-np.outer(d@a,a);P-=r*(1-k)*W[:,j:j+1]
    E=np.array([.9,1,.92]);b['p']=P*E;return g,pos*np.array([.9,1,1])
B={'h':avatar(CORPS['h'])};B['f']=affine(*B['h'])
ORANGE=((240,92,36),(255,214,120));BLEU=((24,112,168),(190,240,255))
J=[('moussa','h','Adults/Male_Adult_12',7,'n'),('ines','f','Adults/Female_Adult_12',10,'n'),('tom','h','Adults/Male_Adult_16',23,'n'),('naim','h','Adults/Male_Adult_04',4,'n'),('awa','f','Adults/Female_Party_02',15,'n'),
   ('hugo','h','Professions/Sports_Male_04',9,'e'),('yanis','h','Adults/Male_Adult_10',31,'e'),('mei','f','Adults/Female_Adult_03',12,'e'),
   ('ilyes','h','Adults/Male_Adult_06',8,'c'),('sarah','f','Adults/Female_Adult_01',21,'c'),('leo','h','Adults/Male_Adult_08',5,'c'),
   ('karim','h','Adults/Male_Adult_20',14,'o'),('jade','f','Adults/Female_Adult_17',6,'o'),('enzo','h','Adults/Male_Adult_11',33,'o')]
EQ={'n':dict(c=(232,74,38),b=(255,226,190),short=(232,74,38)),'e':dict(c=(38,54,128),b=(140,220,255),short=(38,54,128)),'c':dict(c=(22,120,84),b=(240,250,190),short=(22,120,84)),'o':dict(c=(104,48,140),b=(255,220,250),short=(104,48,140))}
tete={};mail=[];dat=b''
def ajoute(nom,g,dec=np.zeros(3)):
    global dat
    w=g['w'];o=np.argsort(-w,axis=1)[:,:4];v=np.take_along_axis(w,o,1);v=v/v.sum(1,keepdims=True);q=np.round(v*255).astype(int);q[:,0]+=255-q.sum(1)
    t=dict(n=nom,nv=len(w),ni=len(g['i']),d=len(dat));dat+=(g['p']+dec).astype('<f4').tobytes()+(g['n']*127).round().astype('i1').tobytes().ljust((3*len(w)+3)//4*4,b'\0')+g['uv'].astype('<f4').tobytes()+o.astype('u1').tobytes()+q.astype('u1').tobytes()+g['i'].tobytes();dat+=b'\0'*(-len(dat)%4);mail.append(t)
for k,(g,pos) in B.items():ajoute('corps_'+k,g['body'])
coul=lambda im:np.asarray(im.convert('RGB')).astype(float)
def tex(p,s):
    import glob
    return Image.open(glob.glob(f'{R}{p}/Textures/*_{s}_color.tga')[0])
police=lambda t:ImageFont.truetype(ICI+'/atelier/police.ttf',t)
for nom,c,src,num,eq in J:
    g,pos=(B[c] if CORPS.get(c)==src else avatar(src));dec=B[c][1][3]-pos[3]
    ajoute('tete_'+nom,g['head'],dec)
    if 'opacity' in g:ajoute('meche_'+nom,g['opacity'],dec);m=tex(src,'opacity').convert('RGBA').resize((512,512),Image.LANCZOS);m.save(f'{ICI}/images/meche_{nom}.webp',quality=80)
    h=tex(src,'head').resize((1024,1024),Image.LANCZOS);h.resize((512,512),Image.LANCZOS).save(f'{ICI}/images/tete_{nom}.webp',quality=86)
    H=coul(h);cou=H[400:600,420:600].reshape(-1,3);lu=cou.sum(1);peau=np.median(cou[lu>np.percentile(lu,55)],axis=0)
    A=coul(tex(CORPS['h'],'body').resize((1024,1024),Image.LANCZOS));E=EQ[eq];L=A.mean(2)/255;r,ve,b=A[...,0],A[...,1],A[...,2];sat=(A.max(2)-A.min(2))/(A.max(2)+1)
    mp=(r>ve*1.1)&(ve>b*1.02)&(r>70)&(sat>.18)
    Y,X=np.mgrid[0:1024,0:1024]/1024
    if True:ma=(b>r*1.25)&(X>.3)&(X<.7);sh=(Y<.215)&(~mp)&((X<.31)|(X>.69));chau=(Y>.85)&(~mp)
    else:ma=(X>.33)&(X<.67)&(Y<.83)&(~mp)&~((Y>.31)&(Y<.5)&(X>.45)&(X<.55));sh=(Y>.51)&(~mp)&((X<.34)|(X>.66));chau=None
    ref=np.median(A[mp],axis=0);A=np.where(mp[...,None],np.clip(A*(peau/ref),0,255),A)
    def peint(ma,col,ga):
        m=np.asarray(Image.fromarray((ma*255).astype('u1')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1))).astype(float)/255;l=L/np.median(L[ma]);return A*(1-m[...,None])+np.clip(np.array(col)*(1+(l[...,None]-1)*ga),0,255)*m[...,None]
    fonce=ma&(ve<62) if True else ma&False
    A=peint(ma,E['c'],.55)
    if fonce.any():A=peint(fonce,tuple(x*.78 for x in E['c']),.3)
    A=peint(sh,E['short'] if eq=='n' else E['short'],.6)
    im=Image.fromarray(A.astype('u1'));d=ImageDraw.Draw(im)
    for cy,t,rot in(((.70,150,0),(.17,210,180)) if True else ((.66,120,0),(.14,160,180))):
        q=Image.new('L',(300,260));e=ImageDraw.Draw(q);e.text((150,130),str(num),font=police(t),fill=255,anchor='mm');q=q.rotate(rot);im.paste(Image.new('RGB',q.size,E['b']),(512-150,int(cy*1024)-130),q)
    im.save(f'{ICI}/images/corps_{nom}.webp',quality=86)
# le coach garde ses propres habits
g,pos=avatar('Adults/Female_Adult_04');B['c']=(g,pos)
for k,a in(('body','corps_'),('head','tete_'),('opacity','meche_')):
    if k in g:ajoute(a+('c' if k=='body' else 'coach'),g[k]);tex('Adults/Female_Adult_04',k).resize((512,512),Image.LANCZOS).save(f'{ICI}/images/{a}coach.webp',quality=84)
tt=json.dumps(dict(os=OS,pere=PERE,pos={k:B[k][1].round(5).tolist() for k in B},m=mail)).encode();tt+=b' '*(-len(tt)%4)
open(ICI+'/modeles/joueurs.bin','wb').write(struct.pack('<I',len(tt))+tt+dat);print('joueurs.bin',len(dat));print({k:B[k][1].round(2).tolist() for k in B})
