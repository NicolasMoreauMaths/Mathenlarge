import json,urllib.request as u,os,sys
D=sys.argv[1]
def j(x): return json.load(u.urlopen(u.Request(x,headers={'User-Agent':'atelier'})))
def g(url,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(u.urlopen(u.Request(url,headers={'User-Agent':'atelier'})).read())
for t in ['rough_linen','oak_veneer_01']:
    f=j('https://api.polyhaven.com/files/'+t)
    for m in ['Diffuse','nor_gl','Rough']:
        if m in f: g(f[m]['2k']['jpg']['url'],f'{D}/{t}/{m}.jpg')
for m in ['potted_plant_04','alarm_clock_01']:
    f=j('https://api.polyhaven.com/files/'+m)['gltf']['1k']['gltf']
    g(f['url'],f'{D}/{m}/{m}.gltf')
    for k,v in f['include'].items(): g(v['url'],f'{D}/{m}/{k}')
