import sys;S='/atelier';sys.path.insert(0,S+'/atelier')
import bpy;from coiffures import cheveux
h=cheveux('chibi')
for f in h.data.polygons:
    c=f.center
    if c.x<-.2 and c.y<0 and c.z<2.3:print(f.index,[round(v,2) for v in c],'n',[round(v,2) for v in f.normal],[[round(v,2) for v in h.data.vertices[i].co] for i in f.vertices])
