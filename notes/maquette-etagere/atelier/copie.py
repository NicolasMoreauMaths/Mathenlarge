"""La copie et son étiquette, vues de dessus. python3 copie.py <sortie.png>"""
import bpy,sys,math,random,io,os
import segno
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1]; T=OUT+'.tex.png'; W,H=1200,1500
im=Image.new('RGB',(W,H),'#fdfcf7'); d=ImageDraw.Draw(im)
for y in range(150,H,44): d.line((0,y,W,y),fill='#bcd0e6',width=2 if (y-150)%176 else 4)
for x in range(230,W,44): d.line((x,0,x,H),fill='#dde7f2',width=2)
d.line((215,0,215,H),fill='#e58b93',width=5)
f=lambda t:ImageFont.truetype(os.environ['POLICE'],t)
for y,t in ((232,'Exercice 1'),(330,'AB = 5 cm ; AC = 12 cm'),(420,'BC² = AB² + AC²'),(508,'BC² = 25 + 144')): d.text((260,y),t,fill='#21408f',font=f(74))
d.text((830,500),'bien !',fill='#c0322b',font=f(84))
# l'étiquette
x,y,w,h=300,740,800,480; d.rounded_rectangle((x+7,y+9,x+w+7,y+h+9),26,fill='#d9d5c8'); d.rounded_rectangle((x,y,x+w,y+h),26,fill='#ffffff',outline='#cfc9ba',width=3)
b=io.BytesIO(); segno.make('https://mathenlarge.fr/r#43E1',error='m').save(b,kind='png',scale=12,border=1); q=Image.open(b).convert('RGB').resize((400,400),0); im.paste(q,(x+35,y+40))
d.text((x+460,y+120),'Scanne',fill='#2b2a33',font=f(104)); d.text((x+460,y+225),'moi !',fill='#2b2a33',font=f(104)); im.save(T)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=40; S.cycles.use_denoising=True; S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=640; S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Standard'
n=24; v=[];fa=[];uv=[]
for j in range(n+1):
    for i in range(n+1):
        a,b2=i/n,j/n; v.append(((a-.5)*1.6,(b2-.5)*2,.02+.22*max(0,a+(1-b2)-1.45)**1.5+.012*math.sin(a*5+b2*3))); uv.append((a,b2))
for j in range(n):
    for i in range(n): k=j*(n+1)+i; fa.append((k,k+1,k+n+2,k+n+1))
me=bpy.data.meshes.new('p'); me.from_pydata(v,[],fa); u=me.uv_layers.new()
for l in me.loops: u.data[l.index].uv=uv[l.vertex_index]
for p in me.polygons: p.use_smooth=True
o=bpy.data.objects.new('p',me); S.collection.objects.link(o); o.rotation_euler=(0,0,.1)
m=bpy.data.materials.new('m'); m.use_nodes=True; t=m.node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.abspath(T)); t.links.new(i.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']); t.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9; me.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=9); bpy.context.object.is_shadow_catcher=True
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.65; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
l=bpy.data.lights.new('s','SUN'); l.energy=2; l.angle=.12; l.color=(1,.95,.87); s=bpy.data.objects.new('s',l); S.collection.objects.link(s); s.rotation_euler=(math.radians(28),math.radians(-38),0)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=2.45; k=bpy.data.objects.new('c',c); S.collection.objects.link(k); k.location=(0.02,-.02,6); S.camera=k
S.render.filepath=os.path.abspath(OUT); bpy.ops.render.render(write_still=True); os.remove(T)
