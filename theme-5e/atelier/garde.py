# garde.py chemin.glb sortie.glb i,j : ne garde que les maillages des nœuds i,j
import json,struct,sys
p,o,k=sys.argv[1:];k=set(map(int,k.split(',')));b=open(p,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);r=b[20+l:]
for i,n in enumerate(j['nodes']):
    if i not in k:n.pop('mesh',None)
d=json.dumps(j).encode();d+=b' '*(-len(d)%4);open(o,'wb').write(struct.pack('<III',0x46546C67,2,20+len(d)+len(r))+struct.pack('<II',len(d),0x4E4F534A)+d+r)
