# pose.py <anim> <fraction 0..1> perso… : fige une pose d'animation d'un mini-personnage → pose-<perso>-<anim>.glb (même dossier)
import json,struct,sys,glob,os
K=os.environ.get('KITS','kits').rstrip('/')+'/'   # dossier des kits Kenney décompressés
an,fr=sys.argv[1],float(sys.argv[2])
for n in sys.argv[3:]:
    p=glob.glob(f'{K}mini-*/Models/GLB format/{n}.glb')[0];b=open(p,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);rest=b[20+l:];bin=rest[8:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];return [struct.unpack_from('<%df'%k,bin,o+i*(v.get('byteStride') or 4*k)) for i in range(a['count'])]
    a=[a for a in j['animations'] if a['name']==an][0]
    for c in a['channels']:
        s=a['samplers'][c['sampler']];t=[x[0] for x in acc(s['input'])];v=acc(s['output']);T=fr*t[-1];i=min(range(len(t)),key=lambda i:abs(t[i]-T));
        if s.get('interpolation')=='CUBICSPLINE':i=3*i+1
        j['nodes'][c['target']['node']][c['target']['path']]=list(v[i])
    d=json.dumps(j,separators=(',',':')).encode();d+=b' '*(-len(d)%4)
    o=f'{os.path.dirname(p)}/pose-{n}-{an}.glb';open(o,'wb').write(struct.pack('<III',0x46546C67,2,20+len(d)+len(rest))+struct.pack('<II',len(d),0x4E4F534A)+d+rest);print(o)
