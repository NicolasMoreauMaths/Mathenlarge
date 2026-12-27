import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
O='/chemin/vers/dossier-de-travail/atelier-journal/m/';H={'User-Agent':'generic-client'}
g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=50).read()
def m(n):
    d=json.loads(g('https://api.polyhaven.com/files/'+n))
    if 'gltf' in d:
        x=d['gltf']['1k']['gltf'];L=[(x['url'],n+'.gltf')]+[(v['url'],k) for k,v in x['include'].items()]
    elif 'hdri' in d:L=[(d['hdri']['1k']['hdr']['url'],n+'.hdr')]
    else:L=[(d[k]['1k']['jpg']['url'],k+'.jpg') for k in('Diffuse','Rough','nor_gl') if k in d]
    for u,p in L:
        q=O+n+'/'+p;os.makedirs(os.path.dirname(q),exist_ok=True);open(q,'wb').write(g(u))
    return n,len(L)
with ThreadPoolExecutor(8) as e:
    for r in e.map(m,sys.argv[1:]):print(r)
