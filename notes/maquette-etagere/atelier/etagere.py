"""Livres et bibliothèque de « Réviser ». python3 etagere.py <ressources> <sortie> <quoi> [échelle]
   quoi : livres-couleur, livres-pale, livres-poussiere, meuble-pc, meuble-tel"""
import bpy,sys,math,random,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as wcv
R,OUT,QUOI=sys.argv[1:4]; PX=int(sys.argv[4]) if len(sys.argv)>4 else 150
COUL=['7f2b25','1d5450','8a621c','2b4470','5f364f','465c30','94461f','33495f','6b2c3e']
N=18; TILT=math.radians(13); PAS=3.3; PROF=1.5
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=48 if QUOI.startswith('livres') else 24; S.cycles.max_bounces=6; S.cycles.use_denoising=True; S.render.film_transparent=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.35
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.threads_mode='FIXED'; S.render.threads=2
def lin(h): return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def mat(nom,tex=None,teinte=None,ech=1,rough=.8,melange=1,poussiere=0,bump=.4,rot=0):
    m=bpy.data.materials.new(nom); m.use_nodes=True; t=m.node_tree; L=t.links.new; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    c=None
    if tex:
        co=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(ech,)*3; mp.inputs['Rotation'].default_value=(0,0,0)
        if rot: mp.inputs['Rotation'].default_value=rot
        L(co.outputs['Object'],mp.inputs['Vector'])
        def im(f,cs):
            n=t.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(f'{R}/{tex}/{f}.jpg'); n.image.colorspace_settings.name=cs; n.projection='BOX'; n.projection_blend=.2; L(mp.outputs['Vector'],n.inputs['Vector']); return n
        d=im('Diffuse','sRGB'); c=d.outputs['Color']
        if teinte:
            g=t.nodes.new('ShaderNodeRGBToBW'); L(c,g.inputs[0]); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.1; r.inputs[2].default_value=.75; r.inputs[3].default_value=.55; r.inputs[4].default_value=1.25; L(g.outputs[0],r.inputs[0])
            x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[6].default_value=lin(teinte); L(r.outputs[0],x.inputs[7]); c=x.outputs[2]
        bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; L(d.outputs['Color'],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    elif teinte: b.inputs['Base Color'].default_value=lin(teinte)
    if poussiere:      # grise, en nuages, plus épaisse sur ce qui regarde le ciel et vers le haut
        no=t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3.4; no.inputs['Detail'].default_value=9; ge=t.nodes.new('ShaderNodeNewGeometry'); se=t.nodes.new('ShaderNodeSeparateXYZ'); L(ge.outputs['Normal'],se.inputs[0]); L(ge.outputs['Position'],no.inputs['Vector'])
        po=t.nodes.new('ShaderNodeSeparateXYZ'); L(ge.outputs['Position'],po.inputs[0])
        h=t.nodes.new('ShaderNodeMath'); h.operation='MULTIPLY_ADD'; L(po.outputs[2],h.inputs[0]); h.inputs[1].default_value=.11; h.inputs[2].default_value=-.2
        a=t.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; L(no.outputs[0],a.inputs[0]); a.inputs[1].default_value=.95; L(h.outputs[0],a.inputs[2])
        s=t.nodes.new('ShaderNodeMath'); s.operation='ADD'; s.use_clamp=True; L(a.outputs[0],s.inputs[0]); L(se.outputs[2],s.inputs[1])
        x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=.66; L(s.outputs[0],q.inputs[0]); L(q.outputs[0],x.inputs[0]); x.inputs[7].default_value=lin('a89c8a')
        if c: L(c,x.inputs[6])
        else: x.inputs[6].default_value=lin(teinte)
        c=x.outputs[2]
    if c: L(c,b.inputs['Base Color'])
    return m
def maille(nom,v,f,m,lisse=False):
    me=bpy.data.meshes.new(nom); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(nom,me); S.collection.objects.link(o); me.materials.append(m)
    if lisse:
        for p in me.polygons: p.use_smooth=True
    return o
def boite(nom,x0,x1,y0,y1,z0,z1,m,bis=.012):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    o=maille(nom,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=3; return o
def dos(nom,cx,l,z0,z1,bombe,m,e=0):      # dos arrondi, face vers -y
    K=20; v=[]; f=[]
    for i in range(K+1):
        a=-1+2*i/K; x=cx+a*(l/2+e); y=-bombe*math.sqrt(max(0,1-a*a*.92))-e+bombe*.28
        v+=[(x,y,z0),(x,y,z1),(x,y+.1,z0),(x,y+.1,z1)]
    for i in range(K):
        a,b=i*4,i*4+4; f+=[(a,b,b+1,a+1),(a+1,b+1,b+3,a+3),(a+2,a,a+1,a+3) if i==0 else (a,a+2,b+2,b)]
    return maille(nom,v,f,m,True)
def livres(places,etat,cam=True):
    random.seed(4); pages=mat('pages',None,'e9dcc0',rough=.95,poussiere=etat=='poussiere'); orr=mat('or',None,'d9a94a',rough=.32); orr.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.85
    creme=mat('filet',None,'c9bda6' if etat!='poussiere' else 'b9a06c',rough=.8); obs=[]
    for i in range(N):
        t=COUL[(i*4)%9] if etat!='pale' else 'd8cbb2'
        to=mat('t%d'%i,'rough_linen',t,ech=.9,rough=.82,poussiere=etat=='poussiere',bump=.55)
        l=.86+random.random()*.08; h=2.36+random.random()*.34; cx,z=places[i]; fil=orr if etat=='couleur' else creme
        obs+=[boite('pa',cx-l/2+.06,cx+l/2-.06,.06,PROF-.06,z+.05,z+h-.07,pages,.004),boite('c1',cx-l/2,cx-l/2+.055,.0,PROF,z,z+h,to),boite('c2',cx+l/2-.055,cx+l/2,.0,PROF,z,z+h,to),dos('d',cx,l,z,z+h,.15,to)]
        for q in ((.17,.03),(.235,.012),(h-.2,.03),(h-.265,.012)): obs.append(dos('f',cx,l,z+q[0],z+q[0]+q[1],.15,fil,.006))
        if i%3==1:
            for q in (.42,h-.45): obs.append(dos('n',cx,l,z+q-.035,z+q+.035,.16,to,.022))
    for o in obs: o.visible_camera=cam
def importer(nom,x,y,z,haut,tourne=0):
    av=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{R}/{nom}/{nom}.gltf'); n=[o for o in bpy.data.objects if o not in av]; bpy.context.view_layer.update()
    for m in bpy.data.materials:      # la vitre du réveil cachait le cadran
        if 'Glass' in m.name: t=m.node_tree; t.links.new(t.nodes.new('ShaderNodeBsdfTransparent').outputs[0],next(q for q in t.nodes if q.type=='OUTPUT_MATERIAL').inputs[0])
    p=[o.matrix_world@Vector(c) for o in n if o.type=='MESH' for c in o.bound_box]; lo=Vector(map(min,zip(*p))); hi=Vector(map(max,zip(*p))); k=haut/(hi.z-lo.z); e=bpy.data.objects.new('e',None); S.collection.objects.link(e)
    for o in n:
        if o.parent is None: o.parent=e
    c=(lo+hi)/2; e.scale=(k,)*3; e.rotation_euler=(0,0,tourne); off=Vector((c.x*k,c.y*k,0)); off.rotate(e.rotation_euler); e.location=(x-off.x,y-off.y,z-lo.z*k)
def cadre(x0,x1,z0,z1,y0=-.3,y1=PROF):      # caméra orthographique légèrement plongeante
    ct,st=math.cos(TILT),math.sin(TILT); haut=lambda y,z: z*ct+y*st
    h0,h1=haut(y0,z0),haut(y1,z1); c=bpy.data.cameras.new('c'); c.type='ORTHO'; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); S.camera=o
    m=(h0+h1)/2; d=30; o.rotation_euler=(math.pi/2-TILT,0,0); o.location=((x0+x1)/2,-d*ct+m*st*0,0); o.location=Vector(((x0+x1)/2,0,0))+Vector((0,st,ct))*m+Vector((0,-ct,st))*d
    w,h=x1-x0,h1-h0; S.render.resolution_x=round(w*PX); S.render.resolution_y=round(h*PX); c.ortho_scale=max(w,h); c.clip_end=100
    bpy.context.view_layer.update()
    return lambda x,y,z:(lambda v:(round(v.x,5),round(1-v.y,5)))(wcv(S,o,Vector((x,y,z))))
def lampe(x,y,z,t,w,cible,coul=(1,.9,.76)):
    l=bpy.data.lights.new('l','AREA'); l.size=t; l.energy=w; l.color=coul; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector(cible)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.93,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
def soleil(f=2.6):
    l=bpy.data.lights.new('s','SUN'); l.energy=f; l.angle=.25; l.color=(1,.92,.8); o=bpy.data.objects.new('s',l); S.collection.objects.link(o); o.rotation_euler=(math.radians(52),0,math.radians(-24))
info={}
if QUOI.startswith('livres'):
    livres([(i+.5,0) for i in range(N)],QUOI.split('-')[1]); soleil(); v=cadre(0,N,0,2.75); info={'bas':v(0,-.1,0)[1],'rapport':S.render.resolution_x/N/S.render.resolution_y}
else:
    K,G=(10,2) if QUOI.endswith('pc') else (5,4); B=.22
    bois=mat('bois','oak_veneer_01',ech=.28,rough=.55,bump=.15); fond=mat('fond','oak_veneer_01',ech=.22,rough=.75,bump=.1)
    hmax=(G-1)*PAS+3.05
    pl=[((i%K)+.5,(G-1-i//K)*PAS) for i in range(N)]; livres(pl,'couleur',False); soleil()
    boite('fond',-B,K+B,PROF+.05,PROF+.13,-.2,hmax,fond)
    for x0,x1 in((-B-.0,-.04),(K+.04,K+B)): boite('cote',x0,x1,-.22,PROF+.1,-.24,hmax+.0,bois,.02)
    for g in range(G): boite('pl',-.05 if g else -B-.06,K+.05 if g else K+B+.06,-.24,PROF+.1,g*PAS-.2,g*PAS-.005,bois,.02)
    boite('haut',-B-.06,K+B+.06,-.27,PROF+.13,hmax,hmax+.2,bois,.025)
    importer('alarm_clock_01',K-1.45,.55,0,1.05,0); importer('potted_plant_04',K-.55,.75,0,1.75,.6)
    v=cadre(-B-.1,K+B+.1,-.26,hmax+.22,-.28,PROF+.1); info={'places':[[*v(x-.5,-.1,z),*v(x+.5,-.1,z)] for x,z in pl],'taille':[S.render.resolution_x,S.render.resolution_y],'colonnes':K}
json.dump(info,open(f'{OUT}/{QUOI}.json','w'))
S.render.filepath=f'{OUT}/{QUOI}.png'; bpy.ops.render.render(write_still=True)
