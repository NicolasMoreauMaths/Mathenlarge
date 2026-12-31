def peint(nom,c,r=.45,sp=.5):
    m=bpy.data.materials.new(nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;return m
def lum(t,p,c,e,s,vers=None,vis=True,cone=1.,sy=None):
    d=bpy.data.lights.new('l',t);d.color=c;d.energy=e
    if t=='AREA':
        d.size=s
        if sy:d.shape='RECTANGLE';d.size_y=sy
    elif t=='SUN':d.angle=s
    else:d.shadow_soft_size=s
    if t=='SPOT':d.spot_size=cone;d.spot_blend=.7
    o=bpy.data.objects.new('l',d);o.location=p
    if vers:o.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    C.objects.link(o);o.visible_camera=False;o.visible_glossy=vis;return o
def emis(nom,col,f=1):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;n.clear();a=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=f;m.node_tree.links.new(e.outputs[0],a.inputs[0]);m.cycles.emission_sampling='NONE';return m,e.inputs[1]
UV=[(0,0),(1,0),(1,1),(0,1)]
def fonce(k,v,sat=.8):
    modele(k)
    for m in bpy.data.materials:
        if m.name.startswith(k) and m.use_nodes and not m.get('fonce'):
            b=m.node_tree.nodes.get('Principled BSDF')
            if not b or not b.inputs['Base Color'].links:continue
            li=b.inputs['Base Color'].links[0];h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v;h.inputs['Saturation'].default_value=sat;m.node_tree.links.new(li.from_socket,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color']);m['fonce']=1
