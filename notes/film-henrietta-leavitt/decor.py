exec(open('outils.py').read())
exec(open('../ada/decor.py').read().split("LAITON=metal")[0].split("exec(open('outils.py').read())")[1])
LAITON=metal('laiton',(.86,.56,.22),'dark_wooden_planks')
exec("def tour"+open('../ada/decor.py').read().split("def tour",1)[1].split("def engrenage")[0])
def lum(t,p,c,e,s,vers=None,vis=True,cone=1.):
    d=bpy.data.lights.new('l',t);d.color=c;d.energy=e
    if t=='AREA':d.size=s
    else:d.shadow_soft_size=s
    if t=='SPOT':d.spot_size=cone;d.spot_blend=.8
    o=bpy.data.objects.new('l',d);o.location=p
    if vers:o.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    C.objects.link(o);o.visible_camera=False;o.visible_glossy=vis;return o
def emis(nom,col,f=1):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;n.clear();a=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=f;m.node_tree.links.new(e.outputs[0],a.inputs[0]);m.cycles.emission_sampling='NONE';return m,e.inputs[1]
# --- ciel reel
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n['Background'];tc=n.new('ShaderNodeTexCoord');mpc=n.new('ShaderNodeMapping');en=n.new('ShaderNodeTexEnvironment');en.image=img(os.path.abspath('ciel/rogland_clear_night.jpg'));cu=n.new('ShaderNodeRGBCurve');l.new(tc.outputs[0],mpc.inputs[0]);l.new(mpc.outputs[0],en.inputs[0]);l.new(en.outputs[0],cu.inputs[1]);l.new(cu.outputs[0],bg.inputs[0])
c_=cu.mapping.curves[3];c_.points.new(.10,.03);c_.points.new(.30,.21);cu.mapping.update()
w.cycles.sampling_method='MANUAL';w.cycles.sample_map_resolution=512
# --- ponton (au loin, y>=100)
def fonce(k,v,sat=.8):
    modele(k)
    for m in bpy.data.materials:
        if m.name.startswith(k) and m.use_nodes and not m.get('fonce'):
            b=m.node_tree.nodes.get('Principled BSDF')
            if not b or not b.inputs['Base Color'].links:continue
            li=b.inputs['Base Color'].links[0];h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v;h.inputs['Saturation'].default_value=sat;m.node_tree.links.new(li.from_socket,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color']);m['fonce']=1
Y0=100;ZE=2.02;ZP=2.68
for q in range(16):
    k=['section_02','section_03','section_04'][q%3];b_={'section_02':2.62,'section_03':5.54,'section_04':8.82}[k]
    pose('modular_wooden_pier',0,Y0+q*3.12-b_,0,0,1,garde=[k])
EAU=bpy.data.materials.new('eau');EAU.use_nodes=True;n=EAU.node_tree.nodes;l=EAU.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(.002,.005,.010,1);b.inputs['Roughness'].default_value=.02;b.inputs['IOR'].default_value=1.33
tc=n.new('ShaderNodeTexCoord');no=n.new('ShaderNodeTexNoise');no.noise_dimensions='4D';no.inputs['Scale'].default_value=1.1;no.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],no.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.05;bu.inputs['Strength'].default_value=.35;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);ONDE=no.inputs['W']
quad('eau',[(-300,80,ZE),(300,80,ZE),(300,700,ZE),(-300,700,ZE)],EAU,[(0,0),(1,0),(1,1),(0,1)])
VL=verre((1,.97,.9));modele('Lantern_01')
for o,d,_ in M['Lantern_01']:
    if 'glass' in o:d.materials[0]=VL
FLM,FLA=emis('flamme',(1,.42,.10),16);fme=tour('flam',[(0,-.012),(.0045,-.010),(.0075,-.003),(.0082,.004),(.0075,.012),(.0058,.021),(.0036,.030),(.0016,.038),(0,.044)],FLM,24)
LAN=[]
def lanterne(x,y,z,s=2.4,r=0,e=1):
    pose('Lantern_01',x,y,z,r,s);f=objet(fme,x,y,z+.075*s,0,s);f.visible_shadow=False;L_=lum('POINT',(x,y,z+.09*s),(1,.55,.24),0,.02,vis=False);LAN.append((L_,f,R.random()*9,e));return L_
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
for i in range(12):
    y=Y0+2.3+i*3.3
    for s in((-1,) if 1 else (-1,1)):
        x=s*.92;ok,p,_,_,_,_=S.ray_cast(dg,Vector((x,y,2.95)),Vector((0,0,-1)));lanterne(x,y,p.z if ok and p.z>2.4 else ZP,2.5,R.random()*3)
