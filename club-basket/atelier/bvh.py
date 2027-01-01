import numpy as np,re
# capture CMU -> noms du jeu
LIEN={'hanches':'Hips','dos':'Spine','buste':'Spine1','cou':'Neck1','tete':'Head','claviG':'LeftShoulder','brasG':'LeftArm','avantG':'LeftForeArm','mainG':'LeftHand','claviD':'RightShoulder','brasD':'RightArm','avantD':'RightForeArm','mainD':'RightHand','cuisseG':'LeftUpLeg','jambeG':'LeftLeg','piedG':'LeftFoot','orteilG':'LeftToeBase','cuisseD':'RightUpLeg','jambeD':'RightLeg','piedD':'RightFoot','orteilD':'RightToeBase'}
def lire(f):
    t=open(f).read();h,m=t.split('MOTION');pile=[];J=[];cur=None
    for l in h.split('\n'):
        l=l.split()
        if not l:continue
        if l[0] in('ROOT','JOINT'):J.append(dict(n=l[1],p=pile[-1] if pile else -1,o=None));cur=len(J)-1
        elif l[0]=='End':cur=None
        elif l[0]=='{':pile.append(cur if cur is not None else -9)
        elif l[0]=='}':pile.pop()
        elif l[0]=='OFFSET' and cur is not None and J[cur]['o'] is None:J[cur]['o']=np.array(l[1:4],float)
    L=m.strip().split('\n');D=np.array([x.split() for x in L[2:]],float);return J,D
def rot(a,ax):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);o,z=np.ones_like(a),np.zeros_like(a)
    return np.stack({'x':[o,z,z,z,c,-s,z,s,c],'y':[c,z,s,z,o,z,-s,z,c],'z':[c,-s,z,s,c,z,z,z,o]}[ax],-1).reshape(*a.shape,3,3)
def monde(J,D):
    G={};P={};n=len(D)
    for i,j in enumerate(J):
        k=6+(i-1)*3 if i else 3;r=rot(D[:,k],'z')@rot(D[:,k+1],'y')@rot(D[:,k+2],'x')
        if i==0:G[j['n']]=r;P[j['n']]=D[:,:3]
        else:p=J[j['p']]['n'];G[j['n']]=G[p]@r;P[j['n']]=P[p]+(G[p]@j['o'])
    return G,P
