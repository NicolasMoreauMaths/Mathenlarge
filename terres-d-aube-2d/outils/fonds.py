# Les décors qui ne sont pas un lieu du monde : fonds.py eau | montagne [largeur] [échantillons]  ->  jeu/peintures/duel/<nom>_aube*.webp
# eau : la mer vue par la tranche, pour la pêche. montagne : ce que l'on voit du haut de la piste de luge. Modèles : Stylized Nature MegaKit (Quaternius), matières peintes à la main.
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np,json;from PIL import Image,ImageFilter;from mathutils import Matrix,noise;from scipy.ndimage import gaussian_filter;from peinture import peindre
NAT=S+'/src/stylized_nature_megakitstandard/glTF/';quoi=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 1920;ech=int(sys.argv[3]) if len(sys.argv)>3 else 12
s=neuve();r=np.random.default_rng(5);TE=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'))['teintes'];P={}
def piece(n):
    if n not in P:
        av=set(s.objects);bpy.ops.import_scene.gltf(filepath=NAT+n+'.gltf');bpy.context.view_layer.update();P[n]=[(o,o.matrix_world.copy()) for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')]
        for o in [o for o in s.objects if o not in av]:o.hide_render=True;o.location.z-=500
    return P[n]
def melange(N,L,a,b,mode='MULTIPLY',f=1):
    x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=mode;x.inputs[0].default_value=f
    for q,i in((a,6),(b,7)):
        if isinstance(q,str):x.inputs[i].default_value=(*lin(q),1)
        else:L.new(q,x.inputs[i])
    return x.outputs[2]
def colorer(m,tsv,neige=None):
    """Une matière reteintée (teinte, saturation, clarté), et de la neige sur ce qui regarde le ciel."""
    m=m.copy();N,L=m.node_tree.nodes,m.node_tree.links;b=next(n for n in N if n.type=='BSDF_PRINCIPLED');l=b.inputs['Base Color'].links;h=N.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value=.5+tsv[0];h.inputs['Saturation'].default_value=tsv[1];h.inputs['Value'].default_value=tsv[2]
    if l:L.new(l[0].from_socket,h.inputs['Color'])
    else:h.inputs['Color'].default_value=b.inputs['Base Color'].default_value
    so=h.outputs[0] if len(tsv)<4 else melange(N,L,tsv[3],h.outputs[0],'MULTIPLY',.45);b.inputs['Roughness'].default_value=.85
    if neige is not None:
        g=N.new('ShaderNodeNewGeometry');z=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],z.inputs[0]);mr=N.new('ShaderNodeMapRange');L.new(z.outputs[2],mr.inputs[0]);mr.inputs[1].default_value,mr.inputs[2].default_value=neige;x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(mr.outputs[0],x.inputs[0]);L.new(so,x.inputs[6]);x.inputs[7].default_value=(*lin('#eef5ff'),1);so=x.outputs[2]
    L.new(so,b.inputs['Base Color']);return m
CA={}
def poser(n,x,y,z,e=1,t=0,tsv=None,neige=None,penche=0):
    for o,m in piece(n):
        k=(o.name,str(tsv),str(neige))
        if k not in CA:
            d=o.data.copy()
            for i,q in enumerate(d.materials):
                te=tsv or next((v for c,v in TE.items() if c!='_lisez-moi' and q.name.startswith(c)),(0,1,1.4));d.materials[i]=colorer(q,te,neige)
            CA[k]=d
        c=bpy.data.objects.new(n,CA[k]);s.collection.objects.link(c);c.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(t),4,'Z')@Matrix.Rotation(math.radians(penche),4,'Y')@Matrix.Scale(e,4)@m
def peinte(nom,img,maille,c,f=1,sat=0,val=1.4,rug=.9):
    m=bpy.data.materials.new(nom);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rug;t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/'+img,check_existing=True);t.projection='BOX';t.projection_blend=.3
    g=N.new('ShaderNodeNewGeometry');v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=maille;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0]);h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=val;L.new(t.outputs[0],h.inputs['Color']);L.new(melange(N,L,c,h.outputs[0],'MULTIPLY',f),b.inputs['Base Color']);return m
def relief(nom,X,Y,f,mat):
    nx,ny=len(X),len(Y);me=bpy.data.meshes.new(nom);me.from_pydata([(x,y,f(x,y)) for y in Y for x in X],[],[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]);me.materials.append(mat)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(nom,me);s.collection.objects.link(o);return o
def bruit(x,y,e,o=3):return noise.fractal(Vector((x*e,y*e,3.1)),1,2,o)
def perspective(oeil,vise,angle):
    cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=oeil;c.rotation_euler=(Vector(vise)-Vector(oeil)).to_track_quat('-Z','Y').to_euler();cd.angle=math.radians(angle);cd.clip_end=5000;s.camera=c
def rendre():
    import OpenEXR
    q=s.render;q.resolution_x=W;q.resolution_y=W*9//16;q.film_transparent=True;s.cycles.samples=ech;s.view_layers[0].use_pass_z=True;q.image_settings.media_type='MULTI_LAYER_IMAGE';q.image_settings.file_format='OPEN_EXR_MULTILAYER';q.image_settings.color_depth='16';f=S+f'/rendu/fonds/{quoi}_{W}.exr';q.filepath=f;bpy.ops.render.render(write_still=True);ch={}
    for p in OpenEXR.File(f).parts:ch.update(p.channels)
    a=next(np.asarray(c.pixels,np.float32) for k,c in ch.items() if 'Combined' in k and np.asarray(c.pixels).ndim==3);z=next(np.asarray(c.pixels,np.float32) for n,c in ch.items() if 'Depth' in n or n.endswith('.Z') or n=='Z');z=z[...,0] if z.ndim==3 else z
    al=a[...,3:];c=np.clip(a[...,:3],0,1);c=np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055);return c,al,np.where(z>1e4,1e4,z)
def hexa(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def degrade(H,L):y=np.linspace(0,1,H);return np.stack([np.interp(y,[p for p,_ in L],[hexa(c)[i] for _,c in L]) for i in range(3)],-1).astype(np.float32)[:,None,:]
def sortir(a,nom):
    a=peindre(np.clip(a,0,1).astype(np.float32),2,.5,.5) if W>900 else a;im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8));im.save(S+f'/rendu/fonds/{nom}.png');O=S+'/jeu/peintures/duel/'
    if W>=1920:
        for suf,w in(('_g',2560),('',1920),('_l',1280)):im.resize((w,w*9//16),Image.LANCZOS).save(O+f'{nom}_aube{suf}.webp',quality=86,method=5)
        Image.new('RGB',(640,360),(60,0,0)).save(O+nom+'_donnees.webp',quality=90)
if quoi=='eau':
    sable=lambda x,y:-4.5+.5*bruit(x,y,.22)+max(0,y-7)*.055+.07*math.sin(y*3.4+x*.6+2*bruit(x,y,.3))*(1 if y<14 else .4)+1.5*max(0,(abs(x)-7.5)/6)**1.6
    relief('sable',np.linspace(-34,34,240),np.linspace(1.5,60,260),sable,peinte('sable','hp_04.png',.16,'#ffe2a6',.75,.25,1.75))
    RO=(.0,.55,1.25)
    for n,x,y,e,t in(('Rock_Medium_1',-9.6,10,2.0,20),('Rock_Medium_2',-11.8,13,3.0,80),('Rock_Medium_3',10.2,11,2.2,150),('Rock_Medium_1',12.4,14.5,3.3,200),('Rock_Medium_2',7.6,17,1.7,40),('Rock_Medium_3',-6.4,17,1.5,10),('Rock_Medium_2',1.6,24,2.6,120),('Rock_Medium_1',-4,31,3.4,300),('Rock_Medium_3',9,33,4,60),('Rock_Medium_1',-15,26,5,0),('Rock_Medium_2',17,27,5,33)):poser(n,x,y,sable(x,y)-.25*e,e,t,RO)
    CO=[(0,0,3.4,'#ff6f78'),(0,0,3.4,'#ffab4a'),(0,0,3.4,'#c987ff'),(0,0,3.4,'#ff8fc4')] # coraux : des branches nues, reteintées
    for i,(n,x,y,e,t) in enumerate((('DeadTree_1',-7.4,9.6,.20,20),('DeadTree_3',-8.4,8.8,.16,90),('DeadTree_2',8.3,9.4,.20,200),('DeadTree_4',9.3,8.6,.15,40),('DeadTree_5',5.2,15.5,.24,70),('DeadTree_1',-3.6,15,.2,150),('DeadTree_2',-10.4,16,.34,0),('DeadTree_3',12.6,12.4,.3,130),('DeadTree_4',2.4,20,.26,20))):poser(n,x,y,sable(x,y)-.05,e*1.3,t,CO[i%4])
    AL=[(-.06,1.25,2.6),(.05,1.2,2.2),(-.12,1.2,2.8)] # algues : de grandes herbes
    for i in range(170):
        x=r.uniform(-15,15);y=r.uniform(6.2,30)
        if abs(x)<5.5 and y<15 or abs(x)<9 and y<9:continue
        n=['Grass_Wispy_Tall','Grass_Common_Tall','Fern_1'][r.choice(3,p=[.55,.25,.2])];poser(n,x,y,sable(x,y)-.05,r.uniform(.9,1.9)*(1 if y<12 else 1.25) if 'Grass' in n else r.uniform(.7,1.3),r.uniform(0,360),AL[i%3])
    for i in range(60):x,y=r.uniform(-13,13),r.uniform(5,22);poser(f'Pebble_Round_{r.integers(1,6)}',x,y,sable(x,y),r.uniform(1,2.4),r.uniform(0,360),RO)
    soleil(s,(1,.97,.86),3.6,-70,66,.5);fond(s,(.45,.82,.95),1.15);perspective((0,-3.4,-.35),(0,12,-.85),62);a,al,z=rendre();H=a.shape[0]
    d=degrade(H,[(0,'#7fe0e6'),(.16,'#54c6dc'),(.45,'#2a93c6'),(.75,'#1b6cab'),(1,'#175a98')]);f=(1-np.exp(-np.maximum(0,z-8)/15))[...,None]*.97;f=np.where(al>.5,f,1);a=a*(1-f)+d*f
    y=np.linspace(0,1,H)[:,None,None];a=a*(1-.26*y*np.array([1,.55,.2],np.float32)) # plus on descend, plus les rouges s'éteignent
    # au-dessus de l'eau : l'horizon peint du ponton
    ha=round(H*.148);c=Image.open(S+'/jeu/peintures/duel/ponton_aube_g.webp').convert('RGB');k=c.width/1920;c=c.crop((int(560*k),int(8*k),int(1560*k),int((8+1000*ha/W)*k))).resize((W,ha),Image.LANCZOS);c=np.asarray(c.filter(ImageFilter.GaussianBlur(W/900))).astype(np.float32)/255;a[:ha]=c;sortir(a,'eau')
elif quoi=='montagne':
    nei=peinte('neige','hp_02.png',.05,'#e9f2ff',.35,0,2.3)
    def mont(x,y):
        d=y-150;k=max(0,min(1,d/60));c=1-abs(bruit(x,y,.011,5));v=max(0,1-abs(x)/95)*.75;return -26+k*(1-v)*(16+92*max(0,c-.35)**1.35)*min(1,.35+abs(x)/150)+4*bruit(x,y,.03)
    ro=peinte('roche','hp_02.png',.06,'#8f9cc4',.8,0,1.7);N,L=ro.node_tree.nodes,ro.node_tree.links;b=N['Principled BSDF'];so=b.inputs['Base Color'].links[0].from_socket;g=N.new('ShaderNodeNewGeometry');z=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],z.inputs[0]);mr=N.new('ShaderNodeMapRange');L.new(z.outputs[2],mr.inputs[0]);mr.inputs[1].default_value,mr.inputs[2].default_value=.52,.74;x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(mr.outputs[0],x.inputs[0]);L.new(so,x.inputs[6]);x.inputs[7].default_value=(*lin('#f2f7ff'),1);L.new(x.outputs[2],b.inputs['Base Color'])
    relief('monts',np.linspace(-420,420,420),np.linspace(120,620,250),mont,ro)
    pente=lambda x,y:-.1*y+1.2*bruit(x,y,.03)+.03*max(0,abs(x)-16)**1.35*min(1,y/60)
    relief('pente',np.linspace(-200,200,200),np.linspace(-6,170,120),pente,nei)
    lac=bpy.data.materials.new('lac');lac.use_nodes=True;b=lac.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#5fb4e6'),1);b.inputs['Roughness'].default_value=.1;relief('lac',np.linspace(-60,60,2),np.linspace(172,240,2),lambda x,y:-19.4,lac)
    for i in range(620):
        x=r.uniform(-130,130);y=r.uniform(74,165)
        if abs(x)<12+y*.10:continue
        poser(f'Pine_{r.integers(1,6)}',x,y,pente(x,y)-.2,r.uniform(.9,1.5),r.uniform(0,360),(.01,.8,1.9),(.18,.75))
    soleil(s,(1,.86,.7),3.6,205,30,1);fond(s,(.6,.76,1),1.0);perspective((0,-4,5.2),(0,60,.6),58);a,al,z=rendre();H=a.shape[0]
    d=degrade(H,[(0,'#5e9fe6'),(.22,'#9cc8f2'),(.38,'#f3dfe0'),(.46,'#ffe6cc')]);c=np.asarray(Image.open(S+'/jeu/peintures/duel/place_aube_g.webp').convert('RGB').resize((W,H)))/255.
    f=((1-np.exp(-np.maximum(0,z-60)/330))*.75)[...,None];h=hexa('#cfe0f6');a=a*(1-f)+h*f;a=a*al+np.broadcast_to(d,a.shape)*(1-al);sortir(a,'montagne')
elif quoi=='bord': # ce qui borde la piste, sur fond transparent : sapins enneigés, rochers, bonhommes de neige  ->  images/manip/piste_*.webp
    L=[('sapin1','Pine_1',1.15,0),('sapin2','Pine_3',1.05,60),('sapin3','Pine_5',1.1,140),('rocher','Rock_Medium_1',.62,30),('rocher2','Rock_Medium_3',.55,200)];X=0;C=[]
    for i,(n,m,e,t_) in enumerate(L):poser(m,i*14,0,0,e,t_,(.01,.85,2.1) if 'Pine' in m else (0,.4,1.5),(.18,.75))
    soleil(s,(1,.88,.74),3.4,215,34,.6);fond(s,(.66,.8,1),1.05);cd=bpy.data.cameras.new('c');cd.type='ORTHO';c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);s.camera=c;e=math.radians(9);c.rotation_euler=(math.pi/2-e,0,0);q=s.render;q.film_transparent=True;s.cycles.samples=16;q.image_settings.file_format='PNG';q.image_settings.color_mode='RGBA'
    for i,(n,m,_,_) in enumerate(L):
        g='Pine' in m;h=13 if g else 3;cd.ortho_scale=h;c.location=Vector((i*14,0,h*.46))+Vector((0,-math.cos(e),math.sin(e)))*60;q.resolution_x=q.resolution_y=1040 if g else 520;f=S+f'/rendu/fonds/{n}.png';q.filepath=f;bpy.ops.render.render(write_still=True)
        im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));im.thumbnail((520,520) if g else (260,260),Image.LANCZOS);im.save(S+f'/jeu/images/manip/piste_{n}.webp',quality=88);print('OBJET',n,im.size,flush=True)
