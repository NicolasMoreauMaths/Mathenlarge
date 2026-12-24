# Remplace les formes de outils.py par des versions sans bpy.ops (beaucoup plus rapides quand la scène grossit).
import bpy,bmesh,math
from mathutils import Vector,Matrix,Euler
CACHE={}
def mets(O,me,c,rot,m,ech=None):
    o=bpy.data.objects.new('r',me); O.S.collection.objects.link(o); o.location=c; o.rotation_euler=rot
    if ech: o.scale=ech
    if not me.materials: me.materials.append(m)
    o.material_slots[0].link='OBJECT'; o.material_slots[0].material=m; return O.note(o)
def maille(cle,fait,lisse):
    if cle in CACHE: return CACHE[cle]
    bm=bmesh.new(); fait(bm); me=bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free()
    if lisse: me.shade_smooth()
    CACHE[cle]=me; return me
def pose(O):
    CACHE.clear()
    def boite(c,d,m,b=.02,rot=(0,0,0)):
        def f(bm):
            bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=d,verts=bm.verts); w=min(b,min(d)*.4)
            if w>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=w,segments=2,affect='EDGES',profile=.5)
        return mets(O,maille(('b',tuple(d),b),f,False),c,rot,m)
    def cyl(c,r,h,m,r2=None,seg=32,rot=(0,0,0)):
        r2=r if r2 is None else r2; L=round(h,3)
        def f(bm):
            bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=max(r2,1e-4),depth=L)
            for e in bm.edges: e.smooth=e.calc_face_angle(0)<.6
        return mets(O,maille(('c',r,L,r2,seg),f,True),c,rot,m)
    def barre(a,b,r,m,seg=12):
        a,b=Vector(a),Vector(b); return cyl((a+b)/2,r,(b-a).length,m,seg=seg,rot=(b-a).to_track_quat('Z','Y').to_euler())
    def boule(c,r,m,ech=(1,1,1)):
        return mets(O,maille(('s',r),lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=r),True),c,(0,0,0),m,ech)
    O.boite,O.cyl,O.barre,O.boule=boite,cyl,barre,boule
