# L'Aubélion : le renard animé de Khronos (glTF Sample Assets, « Fox » : modèle de PixelMannen en CC0, squelette et marche de tomkranis en CC BY 4.0, conversion d'AsoboStudio et scurest en CC BY 4.0),
# mis aux proportions de nos Familiers : grosse tête, pattes courtes, oreilles et queue immenses, yeux noirs brillants, poil doré qui rosit au bout comme un lever de jour.
# Employé par accorder.py quand monstres.json dit « renard ».
import bpy,math,os,numpy as np
from mathutils import Vector,Matrix,Euler
S=__import__('os').environ['ATELIER']
lisse=lambda a,b,x:max(0,min(1,(x-a)/(b-a)))**2*(3-2*max(0,min(1,(x-a)/(b-a))))
def corps(v): # le corps plus court et plus rond, les pattes plus courtes
    x,y,z=v;zz=z*.55 if z<34 else 18.7+(z-34)*1.0
    return Vector((x*1.32,y*.80,zz))
COU=corps(Vector((0,-34,58)))
def tete(v):
    d=v-COU;o=lisse(8,20,d.z)*lisse(3,9,abs(d.x)) # les oreilles
    return COU+Vector((d.x*1.95*(1+.18*o),d.y*1.5-1,d.z*1.95*(1+.42*o)+8))
QB=corps(Vector((0,40,50)))
def queue(v):
    d=v-QB;t=max(0,d.y);e=1+1.05*math.sin(min(1,t/52)*math.pi)**.8
    return QB+Vector((d.x*e*1.15,d.y*1.18,(d.z+.62*t)*e*.72-.62*t*1.18*.2+t*.18))
def renard(s,C,teinter):
    bpy.ops.import_scene.gltf(filepath=S+'/oga10/khr/Fox.glb')
    for o in list(s.objects):
        if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
    arm=next(o for o in s.objects if o.type=='ARMATURE');o=next(o for o in s.objects if o.type=='MESH');me=o.data;G={g.index:g.name for g in o.vertex_groups}
    A=arm.matrix_world.copy();AI=A.inverted();O=o.matrix_world.copy();OI=O.inverted();aube=me.attributes.new('aube','FLOAT','POINT');ventre=me.attributes.new('ventre','FLOAT','POINT')
    for v in me.vertices:
        p=A@v.co;q=corps(p);w={'t':0,'q':0}
        for g in v.groups:
            n=G[g.group]
            if 'Head' in n:w['t']+=g.weight
            if 'Tail' in n:w['q']+=g.weight
        r=q+(tete(q)-q)*min(1,w['t'])+(queue(q)-q)*min(1,w['q']);aube.data[v.index].value=max(w['q']*lisse(9,34,q.y-QB.y),w['t']*lisse(9,20,q.z-COU.z)*lisse(3,8,abs(q.x)));ventre.data[v.index].value=lisse(-.1,.8,-v.normal.z)*(1-w['q'])+w['t']*0
        v.co=AI@r
    bpy.context.view_layer.objects.active=arm;arm.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for b in arm.data.edit_bones:
        if b.name.startswith('_') or 'Root' in b.name:continue
        h,t=A@b.head,A@b.tail;L=(t-h);h2=corps(h)
        if 'Tail' in b.name:h2=queue(h2)
        b.head=AI@h2;b.tail=AI@(h2+L)
    bpy.ops.object.mode_set(mode='OBJECT')
    # la peau : les facettes soudées, le poil roux devient doré, le bout des oreilles et de la queue prend les couleurs du matin
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.05);b.to_mesh(me);b.free()
    if me.has_custom_normals:
        with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for f in me.polygons:f.use_smooth=True
    m=me.materials[0];t=m.node_tree;P=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');im=next(x for x in t.nodes if x.type=='TEX_IMAGE')
    im.image=teinter(im.image,C['teintes']);src=im.outputs[0];P.inputs['Roughness'].default_value=.7;P.inputs['Metallic'].default_value=0
    def attr(n):a=t.nodes.new('ShaderNodeAttribute');a.attribute_name=n;return a.outputs['Fac']
    def mel(fac,a,coul,mode='MIX'):
        q=t.nodes.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type=mode;t.links.new(fac,q.inputs[0]);t.links.new(a,q.inputs[6]);q.inputs[7].default_value=(*coul,1);return q.outputs[2]
    rampe=t.nodes.new('ShaderNodeValToRGB');e=rampe.color_ramp.elements;e[0].position=.0;e[0].color=(1,.52,.07,1);e[1].position=1;e[1].color=(1,.30,.36,1);x=e.new(.45);x.color=(1,.24,.05,1);t.links.new(attr('aube'),rampe.inputs[0])
    q=t.nodes.new('ShaderNodeMix');q.data_type='RGBA';k=t.nodes.new('ShaderNodeMapRange');k.inputs[1].default_value=.02;k.inputs[2].default_value=.45;k.inputs[4].default_value=.88;t.links.new(attr('aube'),k.inputs[0]);t.links.new(k.outputs[0],q.inputs[0]);t.links.new(src,q.inputs[6]);t.links.new(rampe.outputs[0],q.inputs[7]);c=q.outputs[2]
    c=mel(attr('ventre'),c,(1,.90,.66));t.links.new(c,P.inputs['Base Color'])
    # la peau peinte des autres Familiers (accorder.py) : un grain doux et des creux plus sombres
    co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,9,4);t.links.new(co.outputs['Generated'],mp.inputs[0]);no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.7;no.inputs['Detail'].default_value=5;no.inputs['Distortion'].default_value=1.4;t.links.new(mp.outputs[0],no.inputs['Vector'])
    g=t.nodes.new('ShaderNodeValToRGB');g.color_ramp.elements[0].position=.36;g.color_ramp.elements[0].color=(.80,.62,.56,1);g.color_ramp.elements[1].position=.62;g.color_ramp.elements[1].color=(1,.98,.94,1);t.links.new(no.outputs[0],g.inputs[0])
    ao=t.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.2;ao.samples=6;ga=t.nodes.new('ShaderNodeValToRGB');ga.color_ramp.elements[0].position=.2;ga.color_ramp.elements[0].color=(.55,.28,.22,1);ga.color_ramp.elements[1].position=.85;t.links.new(ao.outputs['AO'],ga.inputs[0])
    for z in(g,ga):
        mu=t.nodes.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;t.links.new(c,mu.inputs[6]);t.links.new(z.outputs[0],mu.inputs[7]);c=mu.outputs[2]
    t.links.new(c,P.inputs['Base Color']);t.links.new(c,P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=.05;P.inputs['Subsurface Weight'].default_value=.15;P.inputs['Subsurface Scale'].default_value=4
    # les yeux : deux billes noires et leurs reflets, attachées à la tête
    bpy.context.view_layer.update();noir=bpy.data.materials.new('oeil');noir.use_nodes=True;z=noir.node_tree.nodes['Principled BSDF'];z.inputs['Base Color'].default_value=(.012,.010,.013,1);z.inputs['Roughness'].default_value=.14
    blanc=bpy.data.materials.new('reflet');blanc.use_nodes=True;z=blanc.node_tree.nodes['Principled BSDF'];z.inputs['Emission Color'].default_value=(1,1,1,1);z.inputs['Emission Strength'].default_value=.8
    arm.data.pose_position='REST';bpy.context.view_layer.update();M=o.matrix_world;MI=M.inverted();E=C.get('yeux',{})
    def bille(p,r,mat,ech=(1,1,1)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=r,location=p);e=s.view_layers[0].objects.active;e.scale=ech;e.data.materials.append(mat)
        for f in e.data.polygons:f.use_smooth=True
        bpy.context.view_layer.update();W=e.matrix_world.copy();e.parent=arm;e.parent_type='BONE';e.parent_bone='b_Head_05';bpy.context.view_layer.update();e.matrix_world=W;return e
    r=E.get('r',5.4)
    for cote in(-1,1):
        d=Vector((-E.get('cote',.72)*cote,1-E.get('cote',.72)*.4,0)).normalized();dep=Vector((E.get('x',9)*cote,E.get('y',-52),E.get('z',70)))-d*60;ok,p,n,_=o.ray_cast(MI@dep,(MI.to_3x3()@d).normalized());p=M@p if ok else dep+d*60
        c=p+d*r*.42;bille(c,r,noir,(.92,.92,1.12));av=-d;h=Vector((0,0,1));l=av.cross(h);bille(c+(av*.80+h*.44+l*.22).normalized()*r*.93,r*.30,blanc);bille(c+(av*.86-h*.36-l*.30).normalized()*r*.95,r*.14,blanc)
    # la crinière : deux rangs de mèches en rayons de soleil, dorées au pied et roses au bout
    cr=bpy.data.materials.new('criniere');cr.use_nodes=True;ct=cr.node_tree;cz=ct.nodes['Principled BSDF'];cz.inputs['Roughness'].default_value=.7;ca=ct.nodes.new('ShaderNodeAttribute');ca.attribute_name='long';cv=ct.nodes.new('ShaderNodeValToRGB');ce=cv.color_ramp.elements;ce[0].color=(.93,.36,.03,1);ce[1].color=(1,.20,.26,1);ce[1].position=.92;x=ce.new(.42);x.color=(1,.55,.06,1);ct.links.new(ca.outputs['Fac'],cv.inputs[0]);ct.links.new(cv.outputs[0],cz.inputs['Base Color']);ct.links.new(cv.outputs[0],cz.inputs['Emission Color']);cz.inputs['Emission Strength'].default_value=.22
    K=C.get('criniere',{});ce_=Vector((0,K.get('y',-31),K.get('z',62)));fo=Vector((0,-1,K.get('leve',.22))).normalized();dr=Vector((1,0,0));ha=dr.cross(fo).normalized()*-1;ha=ha if ha.z>0 else -ha
    for rang,(nb,ray,lon,lar,rec) in enumerate(K.get('rangs',[[15,13,36,8.5,.42],[15,12,28,7.5,.05],[13,9,34,8.5,1.25],[9,4,26,8,2.6]])):
        for i in range(nb):
            an=2*math.pi*(i+rang*.5)/nb;vers=(dr*math.sin(an)*K.get('large',1.08)+ha*math.cos(an));bas=max(0,-math.cos(an));L=lon*(1+.12*((i*7)%3-1))*(1-.15*bas);dd=(vers-fo*rec).normalized();me2=bpy.data.meshes.new('meche');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=10,v_segments=12,radius=1);la=bm.verts.layers.float.new('long')
            Z=dd;X=fo.cross(Z).normalized();Y=Z.cross(X);po=ce_+Vector((vers.x*ray,vers.y*ray,vers.z*ray))
            for v in bm.verts:
                k=(v.co.z+1)/2;g_=(1-k)**.75*1.25 if k>.25 else 1;p=X*(v.co.x*lar*g_)+Y*(v.co.y*lar*.5*g_)+Z*(k*L-3)-fo*(k*k*5*rec)+X*(k*k*2.2);v[la]=k;v.co=po+p
            bm.to_mesh(me2);bm.free();me2.materials.append(cr)
            for f in me2.polygons:f.use_smooth=True
            e=bpy.data.objects.new('meche',me2);s.collection.objects.link(e);bpy.context.view_layer.update();e.parent=arm;e.parent_type='BONE';e.parent_bone='b_Head_05';bpy.context.view_layer.update();e.matrix_world=Matrix.Identity(4)
    # le petit soleil du ventre : une lumière douce entre les pattes
    lu=bpy.data.lights.new('ventre','POINT');lu.energy=C.get('ventre',2600);lu.color=(1,.62,.2);lu.shadow_soft_size=8;lo=bpy.data.objects.new('ventre',lu);s.collection.objects.link(lo);lo.location=(0,-4,9);lo.parent=arm
    arm.data.pose_position='POSE';gestes(arm)
    P_=[M@v.co for v in me.vertices];lo_,hi=min(p.z for p in P_),max(p.z for p in P_);e=C['haut']/(hi-lo_);print('RENARD',round(lo_,1),round(hi,1),'ECHELLE',round(e,4),flush=True);return arm,e,-lo_*e
# --- ses gestes (la marche et la course viennent du modèle) ---
def gestes(arm):
    for a in list(bpy.data.actions):a.name=a.name.split('|')[-1]
    B=arm.pose.bones
    for b in B:b.rotation_mode='QUATERNION'
    R={b.name:b.bone.matrix_local.copy() for b in B}
    def tourne(n,**k): # en degrés, autour des axes du corps : x = pencher, y = rouler, z = tourner
        q=Matrix.Identity(3)
        for ax,v in k.items():q=Matrix.Rotation(math.radians(v),3,ax.upper())@q
        r=R[n].to_3x3();return (r.inverted()@q@r).to_quaternion()
    def bouge(n,v):return R[n].to_3x3().inverted()@Vector(v)
    s_=math.sin;PI=math.pi
    PAT=['b_LeftUpperArm_09','b_RightUpperArm_06','b_LeftLeg01_015','b_RightLeg01_019'];GEN=['b_LeftForeArm_010','b_RightForeArm_07','b_LeftLeg02_016','b_RightLeg02_020']
    def pose(f): # f : os -> degrés ; '_' -> déplacement du corps
        return f
    def action(nom,N,fn):
        a=bpy.data.actions.new(nom);arm.animation_data_create();arm.animation_data.action=a
        for i in range(N+1):
            p=fn(i/N)
            for b in B:
                if b.name.startswith('_'):continue
                b.rotation_quaternion=tourne(b.name,**p[b.name]) if b.name in p else (1,0,0,0);b.location=bouge(b.name,p['_']) if b.name=='b_Root_00' and '_' in p else (0,0,0)
                b.keyframe_insert('rotation_quaternion',frame=i);b.keyframe_insert('location',frame=i)
        a.use_fake_user=True
    def queue_(a,b=0,l=0):return {'b_Tail01_012':dict(x=l,z=a),'b_Tail02_013':dict(x=l*.6,z=a*.9+b),'b_Tail03_014':dict(x=l*.4,z=a*.8+b)}
    def repos(k):
        t=k*2*PI;return {'_':(0,0,.7*s_(t)),'b_Spine02_03':dict(x=1.6*s_(t)),'b_Neck_04':dict(x=-3+2*s_(t+.6)),'b_Head_05':dict(x=3*s_(t+1),y=5*s_(t),z=4*s_(t+.5)),**queue_(16*s_(t),8*s_(t-1),4*s_(t))}
    def saut(k):
        h=max(0,s_((k-.18)/.64*PI)) if .18<k<.82 else 0;c=max(0,1-abs(k-.1)/.1)+max(0,1-abs(k-.9)/.1);q={'_':(0,0,30*h-5*c),'b_Hip_01':dict(x=-10*h*(1 if k<.5 else -.7)),'b_Head_05':dict(x=-10*h),**queue_(0,0,-26*h)}
        for i,n in enumerate(PAT):q[n]=dict(x=(34 if i<2 else -34)*h)
        return q
    def morsure(k):
        a=lisse(0,.25,k)*(1-lisse(.25,.42,k));b=lisse(.28,.45,k)*(1-lisse(.6,1,k));q={'_':(0,9*a-26*b,-4*a+9*b),'b_Hip_01':dict(x=-9*a+9*b),'b_Neck_04':dict(x=-12*a+6*b),'b_Head_05':dict(x=-10*a+6*b,z=7*s_(k*26)*b),**queue_(0,0,-20*a-34*b)}
        for i,n in enumerate(PAT):q[n]=dict(x=(16*a-36*b) if i<2 else (-6*a+30*b))
        return q
    def touche(k):
        a=s_(min(1,k*1.6)*PI) if k<.625 else 0;q={'_':(0,14*a,3*a),'b_Hip_01':dict(x=-14*a),'b_Neck_04':dict(x=-10*a),'b_Head_05':dict(x=-14*a,z=20*a,y=12*a),**queue_(24*a,0,20*a)}
        for i,n in enumerate(PAT):q[n]=dict(x=(26 if i<2 else -10)*a)
        return q
    def couche(k): # battu, il se couche : le menton sur les pattes, la queue autour
        a=lisse(0,.75,k);q={'_':(0,0,-13*a),'b_Neck_04':dict(x=14*a),'b_Head_05':dict(x=-4*a,y=9*a),**queue_(46*a,20*a,8*a)}
        for i,n in enumerate(PAT):q[n]=dict(x=(-82 if i<2 else 78)*a,z=(8 if i%2 else -8)*a)
        for i,n in enumerate(GEN):q[n]=dict(x=(4 if i<2 else -70)*a)
        return q
    def danse(k): # il se dresse, il remue tout entier, il retombe
        t=k*4*PI;h=abs(s_(t));q={'_':(3*s_(t),0,13*h),'b_Hip_01':dict(x=-9*h,z=9*s_(t)),'b_Neck_04':dict(x=-4*h),'b_Head_05':dict(x=-5*h,y=15*s_(t),z=-9*s_(t)),**queue_(38*s_(t+.8),16*s_(t),-14)}
        for i,n in enumerate(PAT):q[n]=dict(x=(30 if i<2 else -14)*h)
        return q
    for n,N,f in(('Idle',36,repos),('Jump',20,saut),('Bite_Front',24,morsure),('HitRecieve',18,touche),('Death',22,couche),('Dance',48,danse)):action(n,N,f)
