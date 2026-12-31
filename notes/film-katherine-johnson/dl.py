import json,os,sys,subprocess,concurrent.futures as cf
UA='mathfilm/1.0'
def get(u,o=None):
    if o and os.path.exists(o) and os.path.getsize(o)>0: return
    if o: os.makedirs(os.path.dirname(o),exist_ok=True)
    return subprocess.run(['curl','-sf','-m','60','--retry','3','-A',UA,u]+(['-o',o] if o else []),capture_output=True).stdout
M='metal_office_desk SchoolDesk_01 standing_chalkboard_01 Television_01 television_02 vintage_spacecraft_instrument filmstrip_projector_8mm projector_screen clipboard office_notepads stationery_supplies round_spectacles desk_lamp_arm_01 vintage_telephone_wall_clock wall_clock drawer_cabinet binder_notebook dining_chair_02 SchoolChair_01 hanging_picture_frame_01 fancy_picture_frame_01 fancy_picture_frame_02 vintage_radio_transceiver mantel_clock_01 modern_ceiling_lamp_01 hanging_industrial_lamp industrial_wall_lamp'.split()
T='painted_plaster_wall wood_floor beige_wall_001 plywood concrete_floor_painted'.split()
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
