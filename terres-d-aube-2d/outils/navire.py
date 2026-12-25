# Le navire de Coralie, vu du ciel et vu du pont : une coque en planches, un pont, une dunette avec la barre, deux mâts aux voiles ferlées.
# Appelé par decor.py quand la carte a une clé « navire » : {pont: hauteur du pont, demi: demi-largeur, arriere, avant, pointe: positions nord-sud, dunette: [de, hauteur]}.
import bpy,math,numpy as np
from mathutils import Matrix,Vector
def batir(s,q,PIECES,poser,lin,OBST,LAMPES):
    z0,l,n1,n0,p=q['pont'],q['demi'],q['arriere'],q['avant'],q['pointe'];B=[]
    def contour(k=1.0,dz=0): # le tour du pont, de la poupe à la proue
        L=[(-l*k*.96,n1),(-l*k,n1-3)];m=14;L+=[(-l*k*(1-(i/m)**2.3),n0-(n0-p)*(i/m)) for i in range(m)]+[(0,p)];return L+[(-x,y) for x,y in L[-2::-1]]
    def mat(nom,c,r=.7,met=0):
        m=bpy.data.materials.get(nom) or bpy.data.materials.new(nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=met;b.inputs['Specular IOR Level'].default_value=.3;return m
    bois=PIECES['Floor_WoodDark'][0][0].data.materials[0];clair=mat('voile','#f2e6cf',.9);corde=mat('cordage','#b98a52',.9);brun=mat('mature','#8a5a34',.75);dore=mat('dorure','#d9a441',.35,.6)
    def maille(nom,V,F,UV,m,ix=1,lisse=False):
        me=bpy.data.meshes.new(nom);me.from_pydata(V,[],F);u=me.uv_layers.new();k=0
        for f in me.polygons:
            for li in f.loop_indices:u.data[li].uv=UV[me.loops[li].vertex_index];k+=1
            f.use_smooth=lisse
        me.materials.append(m);o=bpy.data.objects.new(nom,me);s.collection.objects.link(o);o.pass_index=ix;return o
    def forme(op,m,ix=5,ech=None,rot=None,**k):
        op(**k);o=bpy.context.object;o.data.materials.append(m);o.pass_index=ix
        if ech:o.scale=ech
        if rot:o.rotation_euler=rot
        for f in o.data.polygons:f.use_smooth=True
        return o
    def tube(a,b,r,m,ix=5,r2=None):
        a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);o.pass_index=ix
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
        return o
    # le pont : des lattes nord-sud, une par une, coupées au contour
    C=contour();import random;rd=random.Random(4);w=.34;larg=lambda y:np.interp(y,[c[1] for c in C[:len(C)//2+1]][::-1],[-c[0] for c in C[:len(C)//2+1]][::-1])
    M=[]
    for i,c in enumerate(('#a8693c','#9b5f36','#b27444','#93582f')):
        m=mat('latte%d'%i,c,.8);N,L=m.node_tree.nodes,m.node_tree.links;b_=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(9,.8,1);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=4;L.new(g.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],no.inputs['Vector']);r_=N.new('ShaderNodeValToRGB');e=r_.color_ramp.elements;e[0].position=.36;e[1].position=.68;a_=np.array(lin(c));e[0].color=(*(a_*.62),1);e[1].color=(*(a_*1.22),1);L.new(no.outputs[0],r_.inputs[0]);L.new(r_.outputs[0],b_.inputs['Base Color']);M.append(m)
    for i in range(-int(l/w)-1,int(l/w)+2):
        x=i*w;Y=[y for y in np.arange(p,n1,.1) if larg(y)>abs(x)+w*.45]
        if not Y:continue
        y=min(Y);fin=max(Y)
        while y<fin-.05:
            lg=min(fin-y,rd.uniform(2.2,4.2));lg=fin-y if fin-y-lg<.8 else lg;bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y+lg/2,z0-.06));o=bpy.context.object;o.scale=(w*.95,lg-.025,.12);o.data.materials.append(M[rd.randrange(4)]);o.pass_index=1;y+=lg
    # la coque : trois rangs de planches, plus étroits vers l'eau, et une lisse dorée
    K=[contour(1.02),contour(1.05),contour(.98),contour(.84)];Z=[z0+.12,z0-.75,z0-1.7,-2.6]
    for j in range(3):
        V,F,UV=[],[],[];d=0
        for i in range(len(C)):
            if i:d+=math.dist(K[j][i],K[j][i-1])
            for t in(0,1):V.append((*K[j+t][i],Z[j+t]));UV.append((d/2,Z[j+t]*.5))
        F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(C)-1)];maille('coque%d'%j,V,F,UV,mat('coque%d'%j,('#8d4f2b','#a5633a','#7d4527')[j],.8),1)
    for a,b in zip(contour(1.04),contour(1.04)[1:]):tube((*a,z0+.1),(*b,z0+.1),.11,dore)
    # le bastingage
    G=contour(.97);P_=[]
    for a,b in zip(G,G[1:]):
        n=max(1,round(math.dist(a,b)/1.3));P_+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    P_.append(G[-1]);H=z0+.95;ouvert=q.get('ouvert') # un côté sans bastingage : la place de la caméra
    trou=lambda x,y:bool(q.get('porte')) and x>0 and q['porte'][0]<y<q['porte'][1]
    for i,(x,y) in enumerate(P_):
        if (ouvert and y<ouvert) or trou(x,y):continue
        tube((x,y,z0),(x,y,H),.075,brun);forme(bpy.ops.mesh.primitive_uv_sphere_add,brun,radius=.11,location=(x,y,H+.06))
        if i and not(ouvert and P_[i-1][1]<ouvert) and not trou(*P_[i-1]) and y<=q['dunette'][0]+1.4:tube((*P_[i-1],H-.04),(x,y,H-.04),.06,brun);tube((*P_[i-1],z0+.48),(x,y,z0+.48),.035,corde)
    # la dunette, sa façade et la barre
    yd,hd=q['dunette'];x1=larg(yd);x2=larg(n1-.4)
    for i in range(-int(x1/w),int(x1/w)+1):
        x=i*w;lg=n1-.1-yd;bpy.ops.mesh.primitive_cube_add(size=1,location=(x,yd+lg/2,z0+hd-.06));o=bpy.context.object;o.scale=(w*.95,lg,.12);o.data.materials.append(M[(i*7)%4]);o.pass_index=1
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,yd+.08,z0+hd/2));o=bpy.context.object;o.scale=(w*.95,.12,hd);o.data.materials.append(M[(i*5+1)%4]);o.pass_index=5
    nuit=mat('joint','#3a2114',.95) # le noir des joints, sous le pont et derrière la cloison
    maille('fond_pont',[(x*.99,y,z0-.13) for x,y in C],[tuple(range(len(C)))],[(0,0)]*len(C),nuit,1);maille('fond_mur',[(-x1,yd+.2,z0),(x1,yd+.2,z0),(x1,yd+.2,z0+hd-.1),(-x1,yd+.2,z0+hd-.1)],[(0,1,2,3)],[(0,0)]*4,nuit,5);maille('fond_dun',[(-x1,yd+.1,z0+hd-.13),(x1,yd+.1,z0+hd-.13),(x2,n1-.1,z0+hd-.13),(-x2,n1-.1,z0+hd-.13)],[(0,1,2,3)],[(0,0)]*4,nuit,1)
    for y in(yd,):tube((-x1,y,z0+hd+.02),(x1,y,z0+hd+.02),.1,dore)
    for x in(-2.5,2.5): # les fenêtres de la cabine
        v=mat('vitre_navire','#ffdf9e',.3);b_=v.node_tree.nodes['Principled BSDF'];b_.inputs['Emission Color'].default_value=(*lin('#ffc766'),1);b_.inputs['Emission Strength'].default_value=.8
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,yd-.0,z0+hd*.56));o=bpy.context.object;o.scale=(.9,.1,.8);o.data.materials.append(v);o.pass_index=5
        for a,b in(((x-.5,yd-.06,z0+hd*.56-.45),(x+.5,yd-.06,z0+hd*.56-.45)),((x-.5,yd-.06,z0+hd*.56+.45),(x+.5,yd-.06,z0+hd*.56+.45)),((x-.5,yd-.06,z0+hd*.56-.45),(x-.5,yd-.06,z0+hd*.56+.45)),((x+.5,yd-.06,z0+hd*.56-.45),(x+.5,yd-.06,z0+hd*.56+.45)),((x,yd-.07,z0+hd*.56-.45),(x,yd-.07,z0+hd*.56+.45))):tube(a,b,.055,dore)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,yd-.02,z0+.92));o=bpy.context.object;o.scale=(1.1,.12,1.84);o.data.materials.append(brun);o.pass_index=5;forme(bpy.ops.mesh.primitive_uv_sphere_add,dore,radius=.07,location=(.38,yd-.12,z0+.95))
    for c in(-1,1):
        maille('flanc',[(c*x1,yd,z0),(c*x2,n1,z0),(c*x2,n1,z0+hd),(c*x1,yd,z0+hd)],[(0,1,2,3)],[(0,0),(2,0),(2,1),(0,1)],M[1],5)
        for i in range(4):
            y=yd+(n1-.1-yd)*i/3;xx=c*(np.interp(y,[yd,n1],[x1,x2])-.1);tube((xx,y,z0+hd),(xx,y,z0+hd+.9),.07,brun);forme(bpy.ops.mesh.primitive_uv_sphere_add,brun,radius=.1,location=(xx,y,z0+hd+.95))
        tube((c*(x1-.1),yd,z0+hd+.88),(c*(x2-.1),n1-.1,z0+hd+.88),.06,brun)
    for i in range(9):
        x=-x2+.1+(2*x2-.2)*i/8;tube((x,n1-.1,z0+hd),(x,n1-.1,z0+hd+.9),.07,brun)
    tube((-x2+.1,n1-.1,z0+hd+.88),(x2-.1,n1-.1,z0+hd+.88),.06,brun)
    xb,yb=q['barre'];zb=z0+1.15;tube((xb,yb+.16,z0),(xb,yb+.16,zb+.1),.17,brun,r2=.12);tube((xb,yb+.16,z0),(xb,yb+.16,z0+.14),.4,brun,r2=.34);tube((xb,yb+.16,zb),(xb,yb-.1,zb),.12,dore);OBST.append((xb,yb+.1,.5))
    forme(bpy.ops.mesh.primitive_torus_add,brun,major_radius=.66,minor_radius=.075,location=(xb,yb,zb),rotation=(math.pi/2,0,0));forme(bpy.ops.mesh.primitive_torus_add,dore,major_radius=.66,minor_radius=.035,location=(xb,yb-.06,zb),rotation=(math.pi/2,0,0))
    for i in range(8):
        a=i*math.pi/4;tube((xb,yb,zb),(xb+.95*math.cos(a),yb,zb+.95*math.sin(a)),.045,brun);forme(bpy.ops.mesh.primitive_uv_sphere_add,brun,radius=.075,location=(xb+.95*math.cos(a),yb,zb+.95*math.sin(a)))
    # les mâts, les vergues, les voiles roulées et les haubans
    for x,y,h,zm in q['mats']:
        z1=z0+zm;tube((x,y,z1),(x,y,z1+h),.26,brun,r2=.15);tube((x,y,z1),(x,y,z1+.3),.42,dore,r2=.36);OBST.append((x,y,.45))
        for hv,lv in((h*.6,l*.98),(h*.88,l*.64)): # une voile roulée : un long rouleau de toile, serré par des liens
            zv=z1+hv;tube((x-lv,y-.25,zv),(x+lv,y-.25,zv),.11,brun);n,m,k=96,20,7;V=[];ph=rd.random()*9
            for i in range(n+1):
                u=-1+2*i/n;lien=max(math.exp(-((u-(-.92+1.84*j/k))/.022)**2) for j in range(k+1));bout=max(0,1-abs(u)**14)**.5;R=(.27+.15*(1-u*u))*(1-.3*lien)*(.25+.75*bout)*(1+.05*math.sin(u*23+ph))
                for j in range(m):
                    a=2*math.pi*j/m;w_=1+.07*math.sin(a*3+u*17+ph)*(1-lien);V.append((x+u*lv*.97,y-.34+R*.85*w_*math.cos(a),zv-.24-.14*(1-u*u)+R*w_*math.sin(a)))
            maille('voile',V,[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n) for j in range(m)],[(0,0)]*len(V),clair,5,True)
            for j in range(k+1):
                u=-.92+1.84*j/k;forme(bpy.ops.mesh.primitive_torus_add,corde,major_radius=.24+.1*(1-u*u),minor_radius=.035,location=(x+u*lv*.97,y-.3,zv-.17-.1*(1-u*u)),rotation=(0,math.pi/2,0))
        for c in(-1,1):
            for dy in(-1.2,0,1.2):tube((x+c*(larg(y)-.12),y+dy,z1+.05),(x+c*.1,y,z1+h*.8),.03,corde)
        tube((x,y,z1+h),(x,y,z1+h+1.0),.05,brun);fl=mat('flamme','#c8443c',.8);nf=12;V=[];F=[]
        for i in range(nf+1):
            u=i/nf;e=.24*(1-u);V+=[(x+2.4*u,y-.1-.12*math.sin(u*7),z1+h+.7+e+.1*math.sin(u*6)),(x+2.4*u,y-.1-.12*math.sin(u*7),z1+h+.7-e+.1*math.sin(u*6))]
        maille('flamme',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(nf)],[(0,0)]*len(V),fl,5,True)
    for x,y,h,b,lv in q.get('voiles',[]): # une voile gonflée : [mât, hauteur du bas, hauteur de la toile, demi-largeur]
        n,m=28,16;V=[];UV=[];tube((x,y+.1,z0+.2),(x,y+.1,b+h+1.2),.2,brun);tube((x-lv,y,b+h),(x+lv,y,b+h),.12,brun)
        for i in range(n+1):
            for j in range(m+1):
                u,v=-1+2*i/n,j/m;V.append((x+u*lv*(1.0-.06*v),y-.1-3.1*(1-abs(u)**2.4)*math.sin(math.pi*(.1+.86*(1-v)))**.8+.9*(1-v),b+h*v));UV.append((u,v))
        maille('toile',V,[(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(n) for j in range(m)],UV,clair,5,True)
    tube((0,p+.6,z0+.35),(0,p-3.0,z0+1.7),.14,brun,r2=.07) # le beaupré
    for x,y,z,k in q.get('lanternes',[]):
        poser('Lantern_Wall',x,y,0,.8,z);LAMPES.append((x,y-.6,z+.2,k))
