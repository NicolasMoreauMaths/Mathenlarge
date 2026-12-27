# Vue en coupe : tout ce qui tient dans la bande du rempart est tranché à hauteur h pour la caméra, mais garde son ombre et sa lumière.
import bpy,bmesh,math,numpy as np;from mathutils import Vector,Matrix
def couper(s,y0=4.0,y1=6.3,h=.42,haut=1.2):
    bpy.context.view_layer.update();cap=bpy.data.materials.new('tranche');cap.use_nodes=True;b=cap.node_tree.nodes['Principled BSDF'];nuit='zenith' in __import__('sys').argv[0];c=(.035,.05,.16,1) if nuit else (.16,.13,.12,1);b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=1;b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=.55;n=0
    for o in list(s.objects):
        if o.type!='MESH' or o.hide_render or not o.visible_camera:continue
        P=np.array([o.matrix_world@Vector(q) for q in o.bound_box]);lo,hi=P.min(0),P.max(0);cy=(lo[1]+hi[1])/2
        if not(y0<cy<y1 or 2.8<cy<y1 and lo[2]>1.2) or hi[2]<haut or hi[1]-lo[1]>9 or abs(P[:,0]).min()>24:continue
        o.visible_camera=False;n+=1
        if lo[2]>h-.02:continue
        me=o.data.copy();me.transform(o.matrix_world);bm=bmesh.new();bm.from_mesh(me);me.materials.append(cap);k=len(me.materials)-1
        g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,h),plane_no=(0,0,1),clear_outer=True);E=[e for e in g['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
        if E:
            bmesh.ops.remove_doubles(bm,verts=list({v for e in E if e.is_valid for v in e.verts}),dist=.004);E=[e for e in bm.edges if all(abs(v.co.z-h)<.003 for v in e.verts)]
            r=bmesh.ops.triangle_fill(bm,edges=E,use_beauty=True)
            for f in r['geom']:
                if isinstance(f,bmesh.types.BMFace):f.material_index=k;f.smooth=False
        bm.to_mesh(me);bm.free();cx,cy_=(lo[0]+hi[0])/2,(lo[1]+hi[1])/2;me.transform(Matrix.Translation((cx,cy_,0))@Matrix.Diagonal((1.006,1.02,1,1))@Matrix.Translation((-cx,-cy_,0)))
        w=bpy.data.objects.new('coupe',me);s.collection.objects.link(w);w.pass_index=o.pass_index;w.visible_shadow=False
    print('COUPE',n)
