# Photographie un décor de duel dans le village composé par decor.py : caméra basse, ciel, brume au loin.
# ARENE=<nom> python decor.py <nuit|aube> <largeur en points> <échantillons>
from commun import *
import numpy as np,time,json,os
from mathutils import Vector
def ciel(s,c,lumiere):
    """Le ciel peint n'est vu que par la caméra ; la lumière du village reste celle de decor.py."""
    t=s.world.node_tree;N,L=t.nodes,t.links;out=next(n for n in N if n.type=='OUTPUT_WORLD');bg=next(n for n in N if n.type=='BACKGROUND')
    g=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Generated'],sx.inputs[0]);r=N.new('ShaderNodeValToRGB');L.new(sx.outputs[2],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=c[0][0];e[0].color=(*lin(c[0][1]),1);e[1].position=c[-1][0];e[1].color=(*lin(c[-1][1]),1)
    for p,h in c[1:-1]:q=e.new(p);q.color=(*lin(h),1)
    # nuages étirés
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2.2,2.2,9);L.new(g.outputs['Generated'],mp.inputs[0]);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=6;no.inputs['Roughness'].default_value=.55;L.new(mp.outputs[0],no.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange');L.new(no.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.5;mr.inputs[2].default_value=.72;mr.inputs[4].default_value=lumiere['nuages'];mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(mr.outputs[0],mx.inputs[0]);L.new(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*lin(lumiere['nuage']),1)
    b2=N.new('ShaderNodeBackground');L.new(mx.outputs[2],b2.inputs[0]);b2.inputs[1].default_value=lumiere['clarte'];lp=N.new('ShaderNodeLightPath');mi=N.new('ShaderNodeMixShader');L.new(lp.outputs['Is Camera Ray'],mi.inputs[0]);L.new(bg.outputs[0],mi.inputs[1]);L.new(b2.outputs[0],mi.inputs[2]);L.new(mi.outputs[0],out.inputs[0])
def photographier(s,D,A,quoi,nom,W,ech,cote,C,BX1,BY0,BY1,mm,msol,vues):
    R=D['arenes'][nom];am=D['arenes']['ciels'][quoi]
    # la mer continue jusqu'à l'horizon
    me=bpy.data.meshes.new('large');haut=C['mer']<-2;z=C['mer']+(.05 if haut else -.02);BX1-=8 if haut else 0;me.from_pydata([(BX1-1,-900,z),(1500,-900,z),(1500,1500,z),(BX1-1,1500,z)],[],[(0,1,2,3)]);o=bpy.data.objects.new('large',me);s.collection.objects.link(o)
    m=bpy.data.materials.new('large');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#1d62a3'),1);b.inputs['Roughness'].default_value=.35;me.materials.append(m);o.pass_index=2
    no=m.node_tree.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.5;no.inputs['Detail'].default_value=4;tc=m.node_tree.nodes.new('ShaderNodeNewGeometry');bu=m.node_tree.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.5;bu.inputs['Distance'].default_value=.6;m.node_tree.links.new(tc.outputs['Position'],no.inputs['Vector']);m.node_tree.links.new(no.outputs[0],bu.inputs['Height']);m.node_tree.links.new(bu.outputs[0],b.inputs['Normal'])
    if not haut: # au nord aussi, la mer va jusqu'à l'horizon
        me=bpy.data.meshes.new('large2');me.from_pydata([(-1500,BY1-1,z+.03),(BX1+2,BY1-1,z+.03),(BX1+2,1500,z+.03),(-1500,1500,z+.03)],[],[(0,1,2,3)]);me.materials.append(m);o=bpy.data.objects.new('large2',me);s.collection.objects.link(o);o.pass_index=2
    if C.get('ile'): # une île : la mer tout autour, jusqu'à l'horizon
        BX0=-BX1-60;me=bpy.data.meshes.new('large3');me.from_pydata([(-1500,-900,z-.03),(BX1+2,-900,z-.03),(BX1+2,BY1,z-.03),(-1500,BY1,z-.03)],[],[(0,1,2,3)]);me.materials.append(m);o=bpy.data.objects.new('large3',me);s.collection.objects.link(o);o.pass_index=2
    ciel(s,am['degrade'],am)
    cd=bpy.data.cameras.new('duel');cam=bpy.data.objects.new('duel',cd);s.collection.objects.link(cam);s.camera=cam;cd.clip_end=3000
    r=s.render;r.film_transparent=False;r.use_border=False;r.resolution_x=W;r.resolution_y=W*9//16;r.resolution_percentage=100;s.cycles.samples=ech;v=s.view_layers[0];v.use_pass_z=True;v.use_pass_object_index=True;v.use_pass_material_index=True;[setattr(k,'pass_index',3 if any(x in k.name for x in('Leaves','Vine')) else 0) for k in bpy.data.materials]
    r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='16';r.use_persistent_data=True
    if vues:r.use_border=True;r.use_crop_to_border=False;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=vues # BORD : un morceau seulement
    for i,(oeil,vise,fov) in enumerate((json.loads(os.environ['ESSAIS']) if os.environ.get('ESSAIS') else None) or [[R['oeil'],R['vise'],R['angle']]]):
        cam.location=oeil;cam.rotation_euler=(Vector(vise)-Vector(oeil)).to_track_quat('-Z','Y').to_euler();cd.angle=math.radians(fov)
        # où tombe chaque plant d'un massif nu, en points sur la peinture de 1920 × 1080
        from bpy_extras.object_utils import world_to_camera_view as wv;import json as js
        s.view_layers[0].update()
        for m in R.get('massifs',[]):
            f=lambda i,j:(lambda q:[round(q[0]*1920,1),round((1-q[1])*1080,1)])(wv(s,cam,Vector((m['de'][0]+i*m['pas'][0],m['de'][1]+j*m['pas'][1],0))))
            js.dump([[f(i,j) for i in range(m['colonnes'])] for j in range(m['rangees'])],open(S+f'/rendu/massif_{nom}.json','w'))
        r.filepath=S+f'/rendu/decor/arene_{nom}_{quoi}_{W}'+(f'_{i}' if os.environ.get('ESSAIS') else '')+('_morceau' if vues else '')+'.exr';t=time.time();bpy.ops.render.render(write_still=True);print('ARENE',r.filepath,round(time.time()-t),'s',flush=True)
