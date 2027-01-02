import sys,struct,json,os
def conv(src,dst):
    d=os.path.dirname(src);V=[];N=[];mats={};cur=None;G={}
    for l in open(src):
        p=l.split()
        if not p: continue
        if p[0]=='mtllib':
            m=None
            for q in open(os.path.join(d,' '.join(p[1:]))):
                q=q.split()
                if not q: continue
                if q[0]=='newmtl': m=q[1];mats[m]=[.8,.8,.8]
                elif q[0]=='Kd': mats[m]=[float(x) for x in q[1:4]]
        elif p[0]=='v': V.append(tuple(map(float,p[1:4])))
        elif p[0]=='vn': N.append(tuple(map(float,p[1:4])))
        elif p[0]=='usemtl': cur=p[1]
        elif p[0]=='f':
            I=[x.split('/') for x in p[1:]]
            for i in range(1,len(I)-1):
                for k in (I[0],I[i],I[i+1]): G.setdefault(cur,[]).append((V[int(k[0])-1],N[int(k[2])-1]))
    b=b'';acc=[];bv=[];prim=[];ms=[]
    lin=lambda c:((c+.055)/1.055)**2.4 if c>.04045 else c/12.92
    for m,L in G.items():
        for j in (0,1):
            bv.append({"buffer":0,"byteOffset":len(b),"byteLength":12*len(L)});a={"bufferView":len(bv)-1,"componentType":5126,"count":len(L),"type":"VEC3"}
            if j==0: a["min"]=[min(x[0][k] for x in L) for k in range(3)];a["max"]=[max(x[0][k] for x in L) for k in range(3)]
            acc.append(a);b+=b''.join(struct.pack('<3f',*x[j]) for x in L)
        prim.append({"attributes":{"POSITION":len(acc)-2,"NORMAL":len(acc)-1},"material":len(ms)})
        ms.append({"name":m,"pbrMetallicRoughness":{"baseColorFactor":[lin(c) for c in mats[m]]+[1],"metallicFactor":0,"roughnessFactor":.9},"doubleSided":True})
    g=json.dumps({"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":prim}],"materials":ms,"accessors":acc,"bufferViews":bv,"buffers":[{"byteLength":len(b)}]}).encode();g+=b' '*(-len(g)%4)
    open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(g)+len(b))+struct.pack('<I4s',len(g),b'JSON')+g+struct.pack('<I4s',len(b),b'BIN\0')+b)
import glob
os.makedirs(sys.argv[2],exist_ok=True)
for f in glob.glob(sys.argv[1]+'/*.obj'):
    try: conv(f,os.path.join(sys.argv[2],os.path.basename(f)[:-3]+'glb'))
    except Exception as e: print(f,e)
