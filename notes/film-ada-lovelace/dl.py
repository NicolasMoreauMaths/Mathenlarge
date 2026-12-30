import json,os,sys,subprocess,concurrent.futures as cf
UA='mathfilm/1.0'
def get(u,o=None):
    if o and os.path.exists(o) and os.path.getsize(o)>0: return
    if o: os.makedirs(os.path.dirname(o),exist_ok=True)
    return subprocess.run(['curl','-sf','-m','60','--retry','3','-A',UA,u]+(['-o',o] if o else []),capture_output=True).stdout
M='brass_candleholders wooden_candlestick decorative_book_set_01 book_encyclopedia_set_01 ornate_mirror_01 fancy_picture_frame_01 fancy_picture_frame_02 vintage_grandfather_clock_01 mantel_clock_01 GothicCabinet_01 gothic_coffee_table dining_table side_table_01 round_wooden_table_01 round_wooden_table_02 ArmChair_01 dining_chair_02 Chandelier_01 brass_goblets brass_vase_01 antique_ceramic_vase_01 marble_bust_01 vintage_pocket_watch pocket_watch magnifying_glass_01 painted_wooden_cabinet hanging_picture_frame_02 stationery_supplies tea_set_01 GothicCommode_01'.split()
T='dark_paneled_wood herringbone_parquet decrepit_wallpaper dark_wooden_planks metal_plate metal_plate_02 velour_velvet floral_jacquard brown_leather worn_plaster_wall wood_planks'.split()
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
