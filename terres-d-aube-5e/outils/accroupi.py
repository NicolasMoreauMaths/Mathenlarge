# Les gestes de discrétion : les mouvements de la Universal Animation Library (Quaternius, CC0) reportés sur le squelette KayKit.
# Employé par persos.py. Seul : python accroupi.py [Crouch_Fwd_Loop] -> rendu/essai/accroupi.png
import sys,math;sys.path.insert(0,'/atelier/atelier')
from commun import *
from mathutils import Quaternion,Matrix
import numpy as np
CAPE=17
OS=[('hips','DEF-hips'),('spine','DEF-spine.001'),('chest','DEF-spine.003'),('head','DEF-head'),*[(a+'.'+c.lower(),'DEF-'+b+'.'+c) for c in 'LR' for a,b in(('upperarm','upper_arm'),('lowerarm','forearm'),('wrist','hand'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toes','toe'))]]
def reporter(arm,s,geste,N,tete=.85,buste=.62,garde=.35,ampleur=1.9):
    av=set(bpy.data.objects);aa=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=S+'/src/glb/ual.glb');neufs=[o for o in bpy.data.objects if o not in av];src=next(o for o in neufs if o.type=='ARMATURE')
    for o in neufs:o.hide_render=True
    act=next(a for a in bpy.data.actions if a not in aa and a.name.split('.')[0]==geste);src.animation_data_create()
    for t in list(src.animation_data.nla_tracks):src.animation_data.nla_tracks.remove(t)
    A=src.matrix_world.to_quaternion();rs={b.name:A@b.matrix_local.to_quaternion() for b in src.data.bones};ps={b.name:src.matrix_world@b.head_local for b in src.data.bones};rt={b.name:b.matrix_local.to_quaternion() for b in arm.data.bones};pt={b.name:b.head_local.copy() for b in arm.data.bones}
    # les deux squelettes ne se tiennent pas tout à fait pareil au repos : on redresse chaque os source sur l'axe du nôtre
    ax=lambda q:q@Vector((0,1,0));rep={t:(ax(rs[o]).rotation_difference(ax(rt[t]))@rs[o]) if t not in('foot.l','foot.r','toes.l','toes.r','hips','spine','chest','head') else rs[o] for t,o in OS}
    # la cape est cousue au buste : sans cela elle resterait tendue à l'horizontale. On la rabat vers les jambes, surtout en bas.
    for o in s.objects:
        if o.type=='MESH' and 'Cape' in o.name and o not in neufs and not o.data.get('rabat'):
            V=o.data.vertices;zh=max(v.co.z for v in V);zb=min(v.co.z for v in V);yh=sum(v.co.y for v in V if v.co.z>zh-.05)/max(1,sum(1 for v in V if v.co.z>zh-.05));o.data['rabat']=1
            for v in V:
                p=(zh-v.co.z)/(zh-zb);w=math.radians(CAPE)*min(1,p*1.6);y,z=v.co.y-yh,v.co.z-zh;v.co.y=yh+y*math.cos(w)+z*math.sin(w);v.co.z=zh-y*math.sin(w)+z*math.cos(w)
    k=pt['hips'].z/ps['DEF-hips'].z;src.animation_data.action=act;src.animation_data.action_slot=act.slots[0];d,f=act.frame_range;P=[];pb=arm.pose.bones;arm.animation_data.action=None;maj=bpy.context.view_layer.update;foulee=[]
    for i in range(N):
        t=d+(f-d)*i/N;s.frame_set(int(t),subframe=t%1);maj();W={b.name:src.matrix_world@b.matrix for b in src.pose.bones}
        for b in pb:b.location=(0,0,0);b.rotation_quaternion=(1,0,0,0);b.scale=(1,1,1)
        maj();h=W['DEF-hips'].translation;foulee.append(((W['DEF-foot.L'].translation-h).y*k,(W['DEF-foot.R'].translation-h).y*k))
        for n,o in OS:
            q=W[o].to_quaternion()@rep[n].inverted()
            if n=='head':q=Quaternion().slerp(q,1-tete)      # le regard reste devant
            elif n in('spine','chest'):q=Quaternion().slerp(q,buste)
            m=pb[n].matrix.copy();o_=m.translation.copy()
            if n=='hips':o_=Vector((h.x*k,h.y*k,h.z*k))
            pb[n].matrix=Matrix.Translation(o_)@(q@rt[n]).to_matrix().to_4x4();maj()
        # le corps rond de KayKit : les bras s'écartent un peu pour ne pas entrer dedans
        for c,x in(('l',1),('r',-1)):
            b=pb['upperarm.'+c];m=b.matrix.copy();o_=m.translation.copy();b.matrix=Matrix.Translation(o_)@Quaternion((0,1,0),-x*garde).to_matrix().to_4x4()@Matrix.Translation(-o_)@m;maj()
        P.append([{b.name:(b.location.copy(),b.rotation_quaternion.copy(),b.scale.copy()) for b in pb},0])
    # des jambes courtes font de petits pas : on agrandit leur va-et-vient autour de la pose moyenne
    for n,x in(('upperleg.l',ampleur),('upperleg.r',ampleur),('lowerleg.l',1.3),('lowerleg.r',1.3),('upperarm.l',1.5),('upperarm.r',1.5)):
        Q=[p[0][n][1] for p in P];m=Q[0].copy()
        for q in Q[1:]:m=Quaternion([a+(b if m.dot(q)>=0 else -b) for a,b in zip(m,q)])
        m.normalize()
        for p in P:
            e=m.inverted()@p[0][n][1]
            if e.w<0:e.negate()
            v,a=e.to_axis_angle();p[0][n]=(p[0][n][0],m@Quaternion(v,a*x),p[0][n][2])
    for p in P:
        for b in pb:b.location,b.rotation_quaternion,b.scale=p[0][b.name]
        maj();dg=bpy.context.evaluated_depsgraph_get();p[1]=min((o.evaluated_get(dg).matrix_world@v.co).z for o in s.objects if o.type=='MESH' and o not in neufs and 'Leg' in o.name for v in o.evaluated_get(dg).data.vertices)/arm.matrix_world.to_scale().z
    B=np.array([p[1] for p in P]);B=sum(np.roll(B,j) for j in(-1,0,1))/3
    for o in neufs:bpy.data.objects.remove(o)
    F=np.array(foulee);v=[-(F[(i+1)%N]-F[i-1])/2 for i in range(N)];metres=float(np.mean([max(x) if max(x)>0 else 0 for x in v]))*N # le pied posé recule : c'est le pas
    def poser(i):
        for b in pb:b.location,b.rotation_quaternion,b.scale=P[i][0][b.name]
        maj();h=pb['hips'];m=h.matrix.copy();m.translation.z-=B[i];h.matrix=m;maj()
    poser.metres=abs(metres);poser.duree=(f-d)/s.render.fps;return poser
if __name__=='__main__':
    g=sys.argv[1] if len(sys.argv)>1 else 'Crouch_Fwd_Loop';s=neuve();s.cycles.samples=8;bpy.ops.import_scene.gltf(filepath=S+'/src/glb/humains.glb');arm=next(o for o in s.objects if o.type=='ARMATURE')
    for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
    for o in list(s.objects):
        if o.type=='MESH' and not(o.name.startswith('Rogue_') and o.name!='Rogue_Head'):bpy.data.objects.remove(o)
    rac=arm
    while rac.parent:rac=rac.parent
    p=bpy.data.objects.new('p',None);s.collection.objects.link(p);rac.parent=p;poser=reporter(arm,s,g,8);print('PAS',poser.metres,'DUREE',poser.duree)
    C=210;camera(s,0,0,0,C,C,100,z=.7);soleil(s,(1,.93,.82),2.9,-128,48,.25);fond(s,(.8,.86,1),.8);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';D=S+'/rendu/essai/acc_'+g;os.makedirs(D,exist_ok=True)
    from PIL import Image
    o=Image.new('RGB',(8*C,3*C),(110,120,90))
    for r,d in enumerate((2,1,0)):
        for i in range(8):p.rotation_euler[2]=math.radians(45*d);poser(i);f=D+f'/{d}_{i}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True);m=Image.open(f).convert('RGBA');o.paste(m,(i*C,r*C),m)
    o.save(S+f'/rendu/essai/acc_{g}.png')
