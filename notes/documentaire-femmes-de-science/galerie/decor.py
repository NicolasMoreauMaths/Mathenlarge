exec(open('outils.py').read());exec(open('mecano.py').read());exec(open('aides.py').read());exec(open('bougie.py').read())
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.15,.30,1);bg.inputs[1].default_value=.015
boisp=pbr('dark_paneled_wood',.55,.62,.6);pap=pbr('decrepit_wallpaper',.42,.42);parq=pbr('herringbone_parquet',.5,.6,.45)
X0,X1,HP=-4,14,3.7;PASX=2.05;L_=X1-X0
quad('sol',[(X0,-7,0),(X1,-7,0),(X1,0,0),(X0,0,0)],parq,[(0,0),(L_,0),(L_,7),(0,7)])
quad('bas',[(X0,0,0),(X1,0,0),(X1,0,1.05),(X0,0,1.05)],boisp,[(0,0),(L_,0),(L_,1.05),(0,1.05)]);quad('haut',[(X0,0,1.05),(X1,0,1.05),(X1,0,HP),(X0,0,HP)],pap,[(0,0),(L_,0),(L_,HP-1),(0,HP-1)])
boite(L_,.07,.06,(X0+X1)/2,-.03,1.07,boisp);boite(L_,.05,.16,(X0+X1)/2,-.02,.08,boisp);quad('plaf',[(X0,-7,HP),(X1,-7,HP),(X1,0,HP),(X0,0,HP)],pbr('worn_plaster_wall',.4,.3),[(0,0),(9,0),(9,4),(0,4)])
quad('dos',[(X0,-7,0),(X1,-7,0),(X1,-7,HP),(X0,-7,HP)],boisp,[(0,0),(L_,0),(L_,3),(0,3)])
LA=metal('laiton2',(.75,.48,.18),rmin=.2,rmax=.45);ZC,ES=2.02,1.75;SP=[]
for i,k in enumerate(['ada','curie','leavitt','johnson',None]):
    x=i*PASX;pose('fancy_picture_frame_02',x,-.015,ZC,0,ES,sauf=['canvas'])
    if k:
        m=peint(k,(1,1,1),.55);n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath(f'q-{k}.jpg'));m.node_tree.links.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color']);cw,ch=.40*ES*1.02,.50*ES*1.02;quad(k,[(x-cw/2,-.03,ZC-ch/2),(x+cw/2,-.03,ZC-ch/2),(x+cw/2,-.03,ZC+ch/2),(x-cw/2,-.03,ZC+ch/2)],m,UV)
    # applique de tableau : tige et abat-jour de laiton
    o=objet(tour('tube',[(0,0),(.028,0),(.028,.44),(0,.44)],LA,32),x-.22,-.30,ZC+.86);o.rotation_euler=(0,P,0);o=objet(tour('tige',[(0,0),(.007,0),(.007,.30),(0,.30)],LA,12),x,0,ZC+.86);o.rotation_euler=(P,0,0)
    SP.append((lum('SPOT',(x,-1.05,ZC+1.35),(1,.80,.55),0,.07,(x,-.02,ZC-.04),False,1.0),lum('AREA',(x,-.30,ZC+.82),(1,.76,.48),0,.36,(x,0,ZC+.3),False,sy=.04)))
fonce('side_table_01',.28,.8)
for x,nom in((-1.02,'holder_02'),(PASX*.5,'holder_03'),(PASX*4+1.02,'holder_02')):pose('side_table_01',x,-.36,0,0,1.6);bougie(nom,x,-.36,.88,.3,1. if nom=='holder_02' else .9,1.4)
LUNE=lum('AREA',(5,-6.5,3.4),(.30,.48,1),0,5,(5,0,1),False)
