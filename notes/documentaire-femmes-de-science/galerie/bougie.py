fmat=bpy.data.materials.new('flamme');fmat.use_nodes=True;n=fmat.node_tree.nodes;n.clear();o_=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.40,.09,1);fmat.node_tree.links.new(em.outputs[0],o_.inputs[0]);FL=em.inputs[1]
fme=tour('flam',[(0,-.012),(.0045,-.010),(.0075,-.003),(.0082,.004),(.0075,.012),(.0058,.021),(.0036,.030),(.0016,.038),(0,.044)],fmat,24)
def bougie(nom,x,y,z,r=0,s=1,e=1):
    o=pose('brass_candleholders',x,y,z,r,s,garde=[nom],centre=False)[0];me=o.data;ix=[i for i,m in enumerate(me.materials) if m and ('flame' in m.name or m.name=='cache')][0]
    # recentrer sur (x,y) et relever la position des flammes
    M_=o.matrix_world.copy();bb=[M_@Vector(c) for c in o.bound_box];ce=sum(bb,Vector())/8;o.matrix_world=Matrix.Translation((x-ce.x,y-ce.y,0))@M_;M_=o.matrix_world
    vs={v for p in me.polygons if p.material_index==ix for v in p.vertices};pts=[M_@me.vertices[v].co for v in vs];G_=[]
    for p in pts:
        for g in G_:
            if (g[0].xy-p.xy).length<.05*s:g[1].append(p);break
        else:G_.append((p,[p]))
    if len(me.materials) and not me.materials[ix].name.startswith('cache'):
        t=bpy.data.materials.get('cache') or bpy.data.materials.new('cache');t.use_nodes=True;tn=t.node_tree.nodes;tn.clear();a=tn.new('ShaderNodeOutputMaterial');q=tn.new('ShaderNodeBsdfTransparent');t.node_tree.links.new(q.outputs[0],a.inputs[0]);me.materials[ix]=t
    for g in G_:
        c=sum(g[1],Vector())/len(g[1]);c.z=min(p.z for p in g[1])+.012*s;f_=objet(fme,c.x,c.y,c.z,0,s*1.05);f_.visible_shadow=False;l_=lum('POINT',(c.x,c.y,c.z+.02*s),(1,.60,.32),0,.012,vis=False);BG.append((l_,e/len(G_),R.random()*9,(x,y)));FLA.append(f_)
FLA=[]
BG=[]
