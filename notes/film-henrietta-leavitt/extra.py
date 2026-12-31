exec(open('film.py').read())
import time
config(1280,720,12);f,D=PL['4'];cacher('4',D,f);t=time.time();k=0
for n in range(66,172):
    o=os.path.abspath(f'img/4/{n:04d}.png')
    if os.path.exists(o):continue
    zero();f(n/24,D);S.render.filepath=o[:-4]+'_tmp.png';bpy.ops.render.render(write_still=True);os.rename(o[:-4]+'_tmp.png',o);k+=1;print('CLE',n,k,round(time.time()-t),flush=True)
print('FINI',flush=True)
