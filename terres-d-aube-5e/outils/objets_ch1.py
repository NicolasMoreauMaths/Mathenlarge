# Les objets du chapitre 1 : pile, lampe de radio, antenne, caisse, radio de face, tarte et assiette vues de dessus.  python objets_ch1.py nom…
import sys;t=open('/atelier/cinq/objets5.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
import glob;ES=S+'/qt/og/espace/z/';trouve=lambda m:glob.glob(S+'/'+m,recursive=True)[0]
def teindre(C):
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None);c=C.get(m.name.split('.')[0]) if C else None
        if not b:continue
        if C and 'hue' in C and b.inputs['Base Color'].links: # la palette du modèle, tournée vers nos couleurs
            L=m.node_tree.links;h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=C['hue'];L.new(b.inputs['Base Color'].links[0].from_socket,h.inputs['Color']);L.new(h.outputs[0],b.inputs['Base Color'])
        print('  matiere',m.name,[round(v,2) for v in b.inputs['Base Color'].default_value][:3],bool(b.inputs['Base Color'].links))
        if c:
            for l in list(b.inputs['Base Color'].links):m.node_tree.links.remove(l)
            b.inputs['Base Color'].default_value=(*lin(c[0]),1);b.inputs['Roughness'].default_value=.4
            if len(c)>1:b.inputs['Emission Color'].default_value=(*lin(c[0]),1);b.inputs['Emission Strength'].default_value=c[1]
def lisse(L):
    for o in L:
        if o.type=='MESH':
            for q in o.data.polygons:q.use_smooth=True
            v=o.modifiers.new('b','BEVEL');v.width=.012;v.segments=2;v.limit_method='ANGLE'
def taille(L):P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];return max(max(q[k] for q in P)-min(q[k] for q in P) for k in range(3))
D={'pile':(ES+'Pickup Jar.glb',(0,-1,.3),(0,0,0),420,'nuit',{'hue':(.93,1.1,1.15)}),'lampe':(ES+'Pickup Jar.glb',(0,-1,.42),(0,0,0),300,'nuit',{'hue':(.34,.9,1.2)}),
 'antenne':(ES+'Roof Antenna.glb',(0,-1,.5),(0,0,30),460,'nuit',{}),'caisse':(ES+'Pickup Crate.glb',(0,-1,1),(0,0,0),420,'nuit',{'hue':(.2,.8,1.05)}),
 'radio_face':(S+'/oga9/kenney/Models/radio.obj',(0,-1,.12),(0,0,180),1500,'jour',{'wood':('#8a5a34',),'metal':('#7f9598',),'metalMedium':('#4a5b60',)}),'tarte':(trouve('**/gltf/pie_cherry.gltf'),(0,-.001,1),(0,0,0),900,'jour',{}),'assiette':(S+'/src/fantasy_props_megakitstandard/Exports/glTF/Table_Plate.gltf',(0,-.001,1),(0,0,0),420,'jour',{'hue':(.5,.25,1.7)}),'tarte_table':(trouve('**/gltf/pie_cherry.gltf'),(0,-1,1),(0,0,0),260,'jour',{}),'oeufs':(S+'/oga2/food/Models/GLB format/egg.glb',(0,-1,.5),(0,0,20),200,'jour',{}),'cerises':(S+'/oga2/food/Models/GLB format/cherries.glb',(0,-1,.5),(0,0,20),260,'jour',{}),'radio_table':(S+'/oga9/kenney/Models/radio.obj',(0,-1,1),(0,0,165),260,'jour',{'wood':('#8a5a34',),'metal':('#7f9598',),'metalMedium':('#4a5b60',)})}
for n in sys.argv[1:]:
    f,c,r,px,am,C=D[n];s=s_(20);L=glb(f);teindre(C);p=pivot(L,1,r);lisse(L);(jour if am=='jour' else nuit)();e=taille(L);print(n,'taille',e);cam(c,e*(2.6 if n=='antenne' else 1.4),1500 if n=='radio_face' else 800,1500 if n=='radio_face' else 800);sortir(n,px)
