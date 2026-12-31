def metal(nom,coul,tex='metal_plate_02',ech=3,rmin=.18,rmax=.42):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Metallic'].default_value=1;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(ech,)*3;l.new(tc.outputs['Object'],mp.inputs[0])
    t=n.new('ShaderNodeTexImage');t.image=img(f'{H}/tex/{tex}_Rough.jpg',1);t.projection='BOX';t.projection_blend=.3;l.new(mp.outputs[0],t.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=.2;mr.inputs[2].default_value=.8;mr.inputs[3].default_value=rmin;mr.inputs[4].default_value=rmax;l.new(t.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],b.inputs['Roughness'])
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=9;no.inputs['Detail'].default_value=6;l.new(tc.outputs['Object'],no.inputs['Vector']);ra=n.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.3;ra.color_ramp.elements[0].color=(*[c*.55 for c in coul],1);ra.color_ramp.elements[1].position=.6;ra.color_ramp.elements[1].color=(*coul,1);l.new(no.outputs[0],ra.inputs[0]);l.new(ra.outputs[0],b.inputs['Base Color']);return m
def tour(n,p,m,seg=48):
    v=[];f=[]
    for r,z in p:
        for i in range(seg):a=i*2*math.pi/seg;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(p)-1):
        for i in range(seg):k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m);lisse(me);return me
def lisse(me,a=.6):
    for q in me.polygons:q.use_smooth=True
    me.set_sharp_from_angle(angle=a)
def objet(me,x,y,z,r=0,s=1):
    o=bpy.data.objects.new(me.name,me);o.location=(x,y,z);o.rotation_euler[2]=r;o.scale=(s,)*3;C.objects.link(o);return o
def engrenage(n,nb,r,h,e,m,moyeu=.02,rayons=5):
    # roue dentee a rayons ajouree : contour des dents + jante + rayons
    import bmesh
    bm=bmesh.new();pts=[]
    for i in range(nb):
        for da,rr in((-.30,r-h),(-.14,r),(.14,r),(.30,r-h)):a=(i+da)*2*math.pi/nb;pts.append((rr*math.cos(a),rr*math.sin(a)))
    ri=(r-h)*.80
    def anneau(ext,ri_):
        N=len(ext);V_=[[bm.verts.new((x,y,z)) for x,y in ext] for z in(0,e)];W_=[[bm.verts.new((ri_*math.cos(math.atan2(y,x)),ri_*math.sin(math.atan2(y,x)),z)) for x,y in ext] for z in(0,e)]
        for i in range(N):
            j=(i+1)%N
            for q in((V_[0][i],V_[0][j],V_[1][j],V_[1][i]),(W_[0][j],W_[0][i],W_[1][i],W_[1][j]),(V_[1][i],V_[1][j],W_[1][j],W_[1][i]),(V_[0][j],V_[0][i],W_[0][i],W_[0][j])):bm.faces.new(q)
    anneau(pts,ri);cc=lambda rr,k=48:[(rr*math.cos(2*math.pi*i/k),rr*math.sin(2*math.pi*i/k)) for i in range(k)];anneau(cc(moyeu*2),moyeu*.6)
    for k in range(rayons):
        a=k*2*math.pi/rayons;w=moyeu*.45;c,s_=math.cos(a),math.sin(a);P_=[(moyeu*1.8,-w*1.3),(ri*1.02,-w*.8),(ri*1.02,w*.8),(moyeu*1.8,w*1.3)];Q=[[bm.verts.new((x*c-y*s_,x*s_+y*c,z)) for x,y in P_] for z in(e*.15,e*.85)]
        bm.faces.new(Q[1]);bm.faces.new(Q[0][::-1])
        for i in range(4):bm.faces.new((Q[0][i],Q[0][(i+1)%4],Q[1][(i+1)%4],Q[1][i]))
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();me.materials.append(m);lisse(me,.4);return me
