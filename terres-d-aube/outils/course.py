# Une foulée naturelle, faite avec les mouvements du paquet : les jambes de Running_A, le balancement des bras de Walking_A, un buste plus droit.
# Employé par persos.py. Seul : python course.py -> rendu/essai/course.png (de côté, de trois quarts, de face).
import sys,math;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
from mathutils import Quaternion,Matrix
import numpy as np
PENCHE=.45;BRAS=50;COUDE=66;REBOND=.62;TORSION=11 # part du buste penché d'origine ; balancement et pli des bras, en degrés ; hauteur des bonds ; épaules qui tournent, en degrés
def course(arm,s,N=16,sol=0.):
    pb=arm.pose.bones;act=bpy.data.actions;haut=('spine','chest','head','upperarm.l','lowerarm.l','wrist.l','hand.l','upperarm.r','lowerarm.r','wrist.r','hand.r')
    def lire(g,k):
        a=act[g];arm.animation_data.action=a;arm.animation_data.action_slot=a.slots[0];f=a.frame_range[1]*k;s.frame_set(int(f),subframe=f%1);return{b.name:(b.location.copy(),b.rotation_quaternion.copy(),b.scale.copy()) for b in pb}
    R=[lire('Running_A',i/N) for i in range(N)];M=[lire('Walking_A',i/N) for i in range(N)];hz=np.mean([r['hips'][0] for r in R],0)
    arm.animation_data.action=None;P=[]
    for i in range(N):
        t=2*math.pi*i/N
        for b in pb:b.location,b.rotation_quaternion,b.scale=R[i][b.name]
        h=pb['hips'];h.location=Vector(hz+(np.array(R[i]['hips'][0])-hz)*[1,REBOND,1]) if abs(np.ptp([r['hips'][0][1] for r in R]))>.05 else h.location
        for n in('spine','chest'):pb[n].rotation_quaternion=M[i][n][1].slerp(R[i][n][1],PENCHE)
        maj=bpy.context.view_layer.update;maj()
        def tourner(n,q): # tourne un os autour de sa tête, dans l'espace du squelette
            m=pb[n].matrix;o=m.translation.copy();pb[n].matrix=Matrix.Translation(o)@q.to_matrix().to_4x4()@Matrix.Translation(-o)@m;maj()
        # le bassin d'origine est penché : on redresse le buste jusqu'à l'inclinaison voulue, et les épaules répondent aux jambes
        v=pb['chest'].matrix.to_3x3()@Vector((0,1,0));inc=math.atan2(-v.y,v.z);tourner('spine',Quaternion((1,0,0),(inc-math.radians(29*PENCHE))));tourner('spine',Quaternion((0,0,1),math.radians(TORSION)*math.cos(t)))
        for c,sg in(('l',1),('r',-1)):
            u=math.cos(t)*sg;a=math.radians(BRAS)*u*(.62 if u<0 else 1);e=pb['upperarm.'+c];x=1 if e.matrix.translation.x>0 else -1 # bras opposé à la jambe : jambe gauche devant, bras gauche derrière
            d=Vector((x*.36,math.sin(a),-math.cos(a))).normalized();tourner('upperarm.'+c,(e.matrix.to_3x3()@Vector((0,1,0))).rotation_difference(d))
            k=a-math.radians(COUDE+(10 if u>0 else 0)*u);d2=Vector((x*-.10,math.sin(k),-math.cos(k))).normalized();e=pb['lowerarm.'+c];tourner('lowerarm.'+c,(e.matrix.to_3x3()@Vector((0,1,0))).rotation_difference(d2))
            for n in('wrist.','hand.'):pb[n+c].rotation_quaternion=M[0][n+c][1]
        maj();T=pb['head'].matrix;o=T.translation.copy();q0=Quaternion((1,0,0),math.radians(-5));v=T.to_3x3()@Vector((0,1,0));tourner('head',v.rotation_difference(q0@Vector((0,0,1))))
        v=pb['head'].matrix.to_3x3()@Vector((0,0,1));tourner('head',Quaternion((0,0,1),-math.atan2(v.x,-v.y)))
        P.append({b.name:(b.location.copy(),b.rotation_quaternion.copy(),b.scale.copy()) for b in pb})
    def poser(i): # la pose i ; le pied le plus bas touche le sol pendant l'appui
        for b in pb:b.location,b.rotation_quaternion,b.scale=P[i][b.name]
        bpy.context.view_layer.update()
    return poser
if __name__=='__main__':
    s=neuve();s.cycles.samples=8;bpy.ops.import_scene.gltf(filepath=S+'/src/glb/humains.glb');arm=next(o for o in s.objects if o.type=='ARMATURE')
    for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
    for o in list(s.objects):
        if o.type=='MESH' and not(o.name.startswith('Rogue_') and 'Cape' not in o.name or o.name=='Knight_Head') or o.name in('Rogue_Head_Hooded','Rogue_Head'):bpy.data.objects.remove(o)
    print([o.name for o in s.objects if o.type=='MESH']);rac=arm
    while rac.parent:rac=rac.parent
    p=bpy.data.objects.new('p',None);s.collection.objects.link(p);rac.parent=p
    poser=course(arm,s,8);C=210;camera(s,0,0,0,C,C,100,z=.8);soleil(s,(1,.93,.82),2.9,-128,48,.25);fond(s,(.8,.86,1),.8);s.render.image_settings.file_format='PNG';os.makedirs(S+'/rendu/essai/course',exist_ok=True)
    for d in(2,1,0):
        for i in range(8):
            p.rotation_euler[2]=math.radians(45*d);poser(i);dg=bpy.context.evaluated_depsgraph_get()
            if d==2:print(i,'bas %.3f'%min((o.evaluated_get(dg).matrix_world@v.co).z for o in s.objects if o.type=='MESH' and 'Leg' in o.name for v in o.evaluated_get(dg).data.vertices))
            s.render.filepath=S+f'/rendu/essai/course/{d}_{i}.png';bpy.ops.render.render(write_still=True)
    from PIL import Image
    o=Image.new('RGB',(8*C,3*C),(110,120,90))
    for r,d in enumerate((2,1,0)):
        for i in range(8):m=Image.open(S+f'/rendu/essai/course/{d}_{i}.png').convert('RGBA');o.paste(m,(i*C,r*C),m)
    o.save(S+'/rendu/essai/course.png')
