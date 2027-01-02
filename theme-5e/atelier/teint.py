# teint.py kit nom… : couleurs de nature-kit assombries (la lumière de planche.js les délave) → pose-<nom>.glb
import json,struct,sys,os
K=os.environ.get('KITS','kits').rstrip('/')+'/'   # dossier des kits Kenney décompressés
C={'leafsGreen':(.055,.33,.10),'leafsDark':(.03,.22,.11),'wood':(.38,.17,.07),'woodBark':(.27,.13,.06),'woodBarkDark':(.2,.09,.04),'woodDark':(.25,.11,.05),'woodInner':(.6,.36,.17),'stone':(.36,.4,.46),'stoneDark':(.25,.28,.34),'dirt':(.34,.17,.08),'grass':(.1,.42,.14),'_defaultMat':(.7,.7,.7),'colorRed':(.62,.05,.04),'colorRedDark':(.4,.03,.03),'colorYellow':(.8,.5,.06),'colorWhite':(.8,.8,.8),'colorPurple':(.3,.1,.5)}
k=sys.argv[1]
for n in sys.argv[2:]:
    d=f'{K}{k}/Models/'+('GLTF format/' if os.path.isdir(f'{K}{k}/Models/GLTF format') else 'GLB format/');b=open(d+n+'.glb','rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);r=b[20+l:]
    for m in j['materials']:
        p=m.setdefault('pbrMetallicRoughness',{});o=p.get('baseColorFactor',[1,1,1,1]);p['baseColorFactor']=list(C.get(m['name'],[v*.5 for v in o[:3]]))+[1]
        if m['name'] not in C:print(n,m['name'],o)
    t=json.dumps(j).encode();t+=b' '*(-len(t)%4);open(d+'pose-'+n+'.glb','wb').write(struct.pack('<III',0x46546C67,2,20+len(t)+len(r))+struct.pack('<II',len(t),0x4E4F534A)+t+r)
