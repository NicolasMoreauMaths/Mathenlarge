# Le caméléon de Nicolas en volume. bandes : une couleur par question.
import bpy, numpy as np, math
from mathutils import Vector
from outils import mat,lin
import outils as O_
GRIS='#cfd4da'; POS=(-4.05,-3.3,.2); ECH=.72
def fait(SP,bandes,etat='couleur',groupe=None):
    """etat : 'gris', 'couleur' ou 'id' (masque : les bandes du groupe en rouge, vert, bleu, le reste en noir)."""
    n=len(bandes); S=bpy.context.scene; e=bpy.data.objects.new('cameleon',None); S.collection.objects.link(e); d=np.load(SP+'/ville/peau.npz'); O=[]; M={}
    ide=etat=='id'; B_=[lin(b) for b in bandes]
    if ide: B_=[tuple(1. if (groupe and k<len(groupe) and groupe[k]==i) else 0. for k in range(3))+(1,) for i in range(n)]
    gris=lin(GRIS)
    def m_id(c):
        k=('id',)+tuple(c)
        if k not in M: M[k]=O_.emission(c)
        return M[k]
    idx=lambda xb: min(n-1,max(0,int((xb-66)/(704/n))))
    me=bpy.data.meshes.new('peau'); me.from_pydata(d['v'].tolist(),[],d['f'].tolist()); me.update(); o=bpy.data.objects.new('peau',me); S.collection.objects.link(o); O.append(o)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); i=(d['xb']-66)/(704/n); c=np.array(B_); a=np.clip(np.floor(i),0,n-1).astype(int); s=np.clip(a+1,0,n-1); f=np.clip((i-np.floor(i)-.88)/.12,0,1)*(i>0)*(a<n-1); C=c[a]*(1-f)[:,None]+c[s]*f[:,None]
    if etat=='gris': C[:]=gris
    at=me.color_attributes.new('peau','FLOAT_COLOR','POINT'); at.data.foreach_set('color',C.astype('f').ravel())
    if ide:
        m=bpy.data.materials.new('pid'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='peau'; em=nt.nodes.new('ShaderNodeEmission'); ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(v.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],ou.inputs[0])
    else:
        m=mat('peau',GRIS,.42,**{'Coat Weight':.25}); nt=m.node_tree; v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='peau'; b=nt.nodes['Principled BSDF']; vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=11; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.16; bu.inputs['Distance'].default_value=.05; bu.invert=True
        nt.links.new(v.outputs[0],b.inputs['Base Color']); nt.links.new(vo.outputs['Distance'],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    me.materials.append(m)
    ep,X,Y=d['ep'],d['X'],d['Y']; surf=lambda x,y: ep[np.abs(Y-y).argmin(),np.abs(X-x).argmin()]/100; P=lambda x,y,z:(x/100,z,(354-y)/100)
    def coul(x,y,clair=0):
        b=idx(x+math.tan(math.radians(10))*y)
        if ide: return m_id(B_[b])
        h=GRIS if etat=='gris' else bandes[b]
        if clair: h='#'+''.join(f'{int(int(h[k:k+2],16)*(1-clair)+255*clair):02x}' for k in (1,3,5))
        if h not in M: M[h]=mat('c'+h,h,.42)
        return M[h]
    def fixe(nom,h,r): return m_id((0,0,0,1)) if ide else mat(nom,h,r)
    def boule(p,r,m,sc=(1,1,1)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=p); q=bpy.context.object; q.scale=sc; q.data.materials.append(m); bpy.ops.object.shade_smooth(); O.append(q)
    noir,blanc=fixe('noir_c','#0d2b36',.2),fixe('oeil','#fbfcfd',.18); A=[(276,116),(334,80),(430,76),(498,128)]
    for t in np.linspace(0,1,13):
        x,y=[sum(k*(1-t)**(3-j)*t**j*A[j][q] for j,k in enumerate((1,3,3,1))) for q in (0,1)]; boule(P(x,y+4,0),.105,coul(x,y))
    for s in (-1,1):
        x,y=146,172; z=surf(x,y); dv=Vector((-.30,s,.10)).normalized(); p0=Vector(P(x,y,s*(z-.10))); boule(p0,.42,coul(x,y),(1,.8,1)); boule(p0+dv*.17,.33,blanc)
        if s<0: e['oeil']=list(Vector(POS)+ECH*(p0+dv*.50))          # la pupille de cet œil est ajoutée par la page : elle suit la souris
        else: boule(p0+dv*.40,.135,noir)
        cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.026; sp=cu.splines.new('POLY'); L=[(66+122*t,210+26*t*(1-t)*2-16*t**3) for t in np.linspace(0,1,26)]; sp.points.add(len(L)-1)
        for k,(x,y) in enumerate(L): sp.points[k].co=(*P(x,y,s*(surf(x,y)-.003)),1); sp.points[k].radius=min(1,.4+k/6,.4+(25-k)/6)
        cu.materials.append(noir); q=bpy.data.objects.new('b',cu); S.collection.objects.link(q); O.append(q)
        for x,y,r in [(330,150,13),(384,136,9),(438,158,14),(366,192,8),(300,196,9),(478,200,9),(418,210,7)]: boule(P(x,y,s*(surf(x,y)-.02)),r/100,coul(x,y,.38),(1,.32,1))
    for q in O: q.parent=e
    e.location=POS; e.scale=(ECH,)*3; return e
def retire(e):
    for q in list(e.children)+[e]: bpy.data.objects.remove(q,do_unlink=True)
