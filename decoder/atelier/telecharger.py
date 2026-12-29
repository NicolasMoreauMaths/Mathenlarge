import json,os,sys,urllib.request,concurrent.futures as cf
H={'User-Agent':'Mozilla/5.0'}
def g(u):return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()
IDS="Camera_01 wall_clock".split()
def one(i):
    try:
        d=json.loads(g('https://api.polyhaven.com/files/'+i))['gltf']['1k']['gltf'];b='ph/'+i;os.makedirs(b,exist_ok=True)
        open(b+'/m.gltf','wb').write(g(d['url']))
        for p,x in d['include'].items():
            os.makedirs(os.path.dirname(b+'/'+p) or b,exist_ok=True);open(b+'/'+p,'wb').write(g(x['url']))
        return i,'ok'
    except Exception as e:return i,repr(e)
with cf.ThreadPoolExecutor(12) as ex:
    for r in ex.map(one,IDS):
        if r[1]!='ok':print(r)
