exec(open('film.py').read())
# args: larg spp plan:t ...
W=int(A[0]);config(W,W*9//16,int(A[1]))
for a in A[2:]:
    p,t=a.split(':');f,D=PL[p];cacher(p,D,f);zero();f(float(t),D);S.render.filepath=os.path.abspath(f'e-{p}-{t}.png');t0_=time.time();bpy.ops.render.render(write_still=True);print('PLAN',a,round(time.time()-t0_,1),'s',flush=True)
