def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
def mix(a,b,u):return tuple(p+(q-p)*u for p,q in zip(a,b))
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));C.objects.link(cam);S.camera=cam;cam.data.sensor_width=36;cam.data.dof.use_dof=True;cam.data.clip_start=.02
def vue(p,c,f,fs=0,net=None):
    p,c=Vector(p),Vector(c);cam.location=p;cam.rotation_mode='QUATERNION';cam.rotation_quaternion=(c-p).to_track_quat('-Z','Y');cam.data.lens=f;cam.data.dof.use_dof=bool(fs);cam.data.dof.aperture_fstop=fs or 5;cam.data.dof.focus_distance=(Vector(net)-p).length if net else (c-p).length
def zero():
    for a,b in SP:a.data.energy=b.data.energy=0
def bougies(t,k):
    for i,(l,e,ph,_) in enumerate(BG):l.data.energy=9*e*k*(1+.07*math.sin(t*9+ph)*math.sin(t*5.3+ph*2))
    FL.default_value=26*k
    for i,f in enumerate(FLA):f.scale=(1.6,1.6,1.6*(1+.06*math.sin(t*8+i*2)));f.rotation_euler[0]=.04*math.sin(t*5+i)
CIB=Vector((-1.02,-.36,1.27))
def p1(t,D):  # ouverture : la galerie dans la penombre, puis la bougie
    bougies(t,1);LUNE.data.energy=60;u=ease(t/10*.97+.01);r=.10*ease((t-8.6)/3.4)
    for i,(a,b) in enumerate(SP):a.data.energy=10*(1-ease((t-6)/3));b.data.energy=.5*(1-ease((t-6)/3))
    vue(mix((8.6,-3.4,1.62),(-.66-.05*r,-1.75+r,1.42),u),mix((5.4,0,1.95),(-.90,-.36,1.30),u**1.6),mix((30,0),(40,0),u)[0],2.8,tuple(mix((5.2,0,2),tuple(CIB),ease(u*1.6))))
def p2(t,D):  # fin : les quatre portraits s'eclairent, puis un cadre vide
    bougies(t,.55);LUNE.data.energy=45;T=[.6,2.4,4.2,6.0,9.4]
    for i,(a,b) in enumerate(SP):e=ease((t-T[i])/1.1);a.data.energy=95*e;b.data.energy=5*e
    a=ease(t/8.6);b=ease((t-7.4)/6.6);p=mix((0.35,-2.6,1.80),(PASX*2.55,-4.9,1.80),a);c=mix((.35,0,2.0),(PASX*1.75,0,1.92),a);p=mix(p,(PASX*4-1.05,-2.55,1.84),b);c=mix(c,(PASX*4-.30,0,1.86),b);vue(p,c,30,3.6,(c[0],0,2))
PL={'1':(p1,12),'2':(p2,17)};PAS={'1':5,'2':2}
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'
def config(w,h,spp):
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=16;c.min_transparent_bounces=16;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True;S.render.use_persistent_data=True
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def cacher(p,D,f):pass
