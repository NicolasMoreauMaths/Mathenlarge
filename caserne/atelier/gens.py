"""Les six pompiers : le corps de l'ouvrier du kit (tenue marine), la tête d'un autre personnage, et le même casque rouge.
   python gens.py <dossier des kits> <dossier de sortie> <face|marche|glisse|cote|lance|assis>
   Images : <pose>-1.png à <pose>-6.png (une seule image pour « cote », « lance » et « assis »)."""
import sys,os
sys.argv=sys.argv[:3]+['']+sys.argv[3:]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'decors.py'),encoding='utf8').read())
import colorsys
MM={}
def mm(n,c,r=.6):
    if n not in MM:MM[n]=O.mat(n,c,r)
    return MM[n]
def lire(o):
    m=o.data;uv=m.uv_layers[0].data;img=[n.image for n in m.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0];W,H=img.size;px=img.pixels[:]
    for p in m.polygons:
        u=sum((uv[l].uv for l in p.loop_indices),Vector((0,0)))/len(p.loop_indices);i=(int(u.y%1*H)*W+int(u.x%1*W))*4;yield p,px[i:i+3]
def fait(tete,x,y,rot,pose,im,h=1.75):
    e=O.perso('character-worker',(x,y,0),rot,pose,im,h/.82);W={o.name.split('.')[0]:o for o in e.children_recursive if o.type=='MESH' and not o.hide_render}
    peau=None
    if tete!='worker':
        e2=O.perso('character-'+tete,(x,y,0),rot,pose,im,h/.82);T={o.name.split('.')[0]:o for o in e2.children_recursive if o.type=='MESH' and not o.hide_render}
        T['body-mesh'].hide_render=True
        # teinte de peau : la couleur la plus fréquente parmi les oranges peu saturés du visage
        from collections import Counter
        C=Counter()
        for p,c in lire(T['head-mesh']):
            hh,s,v=colorsys.rgb_to_hsv(*c)
            if hh<.12 and v>.3:C[tuple(round(q,3) for q in c)]+=p.area
        peau=C.most_common(1)[0][0]
        # le casque seul, pris sur l'ouvrier
        import bmesh
        w=W['head-mesh'];garde={p.index for p,c in lire(w) if .07<colorsys.rgb_to_hsv(*c)[0]<.16 and colorsys.rgb_to_hsv(*c)[1]>.4 and colorsys.rgb_to_hsv(*c)[2]>.75}
        b=bmesh.new();b.from_mesh(w.data);b.faces.ensure_lookup_table();bmesh.ops.delete(b,geom=[f for f in b.faces if f.index not in garde],context='FACES');b.to_mesh(w.data);b.free()
    bpy.context.view_layer.update()
    for nom,o in W.items():
        L=list(lire(o));m=o.data;n0=len(m.materials);m.materials.append(mm('marine','#24345a',.8));m.materials.append(mm('jaune','#ffd23e',.5));m.materials.append(mm('casque','#e2342b',.25))
        if peau:
            k='peau'+tete
            if k not in MM:
                q=bpy.data.materials.new(k);q.use_nodes=True;bs=q.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in peau],1);bs.inputs['Roughness'].default_value=.7;MM[k]=q
            m.materials.append(MM[k])
        for p,c in L:
            a,s,v=colorsys.rgb_to_hsv(*c)
            if .55<a<.75 and s>.25:p.material_index=n0
            elif 'head' in nom and .07<a<.16 and s>.4 and v>.75:p.material_index=n0+2
            elif 'head' not in nom and .02<a<.09 and s>.6 and v>.8:p.material_index=n0+1
            elif peau and 'head' not in nom and a<.09 and v<.8 and s>.3:p.material_index=n0+3
SEUL={'cote':0,'lance':3,'assis':5}
TETES=['worker','female-a','male-b','female-d','male-f','female-e']
if __name__=='__main__':
    quoi=sys.argv[4]
    b=-.4 if quoi=='assis' else -.08
    cam(-.8,.8,b,b+2.03,340,40,6)
    P={'face':(0,'idle',1),'marche':(-2.36,'walk',6),'glisse':(-math.pi/2,'holding-both',1),'cote':(math.pi*.35,'idle',1),'lance':(math.pi/2,'holding-both',1),'assis':(.5,'sit',1)}
    for i,t in enumerate(TETES):
        for n,(r,p,f) in P.items():
            if quoi!=n or (n in SEUL and i!=SEUL[n]):continue
            av=set(bpy.data.objects);fait(t,0,0,r,p,f);rends(f'{n}-{i+1}')
            for o in [o for o in bpy.data.objects if o not in av]:bpy.data.objects.remove(o,do_unlink=True)
