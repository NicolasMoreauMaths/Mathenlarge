import json,os,sys,subprocess,concurrent.futures as cf
UA='mathfilm/1.0'
def get(u,o=None):
    if o and os.path.exists(o) and os.path.getsize(o)>0: return
    if o: os.makedirs(os.path.dirname(o),exist_ok=True)
    return subprocess.run(['curl','-sf','-m','60','--retry','3','-A',UA,u]+(['-o',o] if o else []),capture_output=True).stdout
M='vintage_oil_lamp chemistry_set wooden_table_02 WoodenTable_01 wooden_display_shelves_01 wooden_bookshelf_worn barrel_stove wine_barrel_01 wooden_barrels_01 wooden_stool_01 metal_jug wine_bottles_01 fancy_picture_frame_02 wooden_bucket_01 wooden_crate_01 brass_pot_01 book_encyclopedia_set_01 bunsen_burner standing_chalkboard_01 round_spectacles WoodenChair_01 rock_07 rock_moss_set_01 vintage_pocket_watch hanging_picture_frame_01 wooden_bowl_01'.split()
T='worn_planks worn_plaster_wall red_brick_03 weathered_brown_planks old_wooden_floor_02 rough_plaster_broken'.split()
jobs=[]
def m(k):
    d=json.loads(get(f'https://api.polyhaven.com/files/{k}'));g=d['gltf'];r='2k' if '2k' in g else '1k';g=g[r]['gltf']
    L=[(g['url'],f'src/{k}/{k}.gltf')]+[(v['url'],f'src/{k}/{p}') for p,v in g['include'].items()]
    for u,o in L: assert '..' not in o; get(u,o)
    return k,sum(os.path.getsize(o) for _,o in L)//10**5/10
def t(k):
    d=json.loads(get(f'https://api.polyhaven.com/files/{k}'))
    for c in('Diffuse','nor_gl','Rough','Displacement'):
        if c in d: get(d[c]['2k']['jpg']['url'] if 'jpg' in d[c]['2k'] else d[c]['2k']['png']['url'],f'src/tex/{k}_{c}.jpg')
    return k
with cf.ThreadPoolExecutor(8) as ex:
    fs=[ex.submit(m,k) for k in M]+[ex.submit(t,k) for k in T]
    for f in fs:
        try: print(f.result(),end=' ')
        except Exception as e: print('RATE',e)
