from moteur import *
CH=(.35,.70,1.);BL=(1.,.80,.35);OR=(.45,.75,1.)
# (film, plan) puis transition vers le suivant : (type, duree, reglages)
SUITE=[
('galerie','1',('lumiere',2.6,dict(a=(.404,.528),b=(.454,.394),k=2.25,kb=0,col=CH,ra=.16,rb=.16))),
('ada','1',('zoom',1.5,dict(a=(.42,.88),b=(.55,.45),k=2.2))),
('ada','2',('fondu',1.3,dict(k=.10,c=(.4,.5)))),
('ada','3',('fondu',1.3,dict(k=.04,c=(.5,.6)))),
('ada','4',('eclat',2.0,dict(k=.10,c=(.5,.5)))),
('ada','5',('zoom',1.6,dict(a=(.45,.35),b=(.45,.45),k=4.))),
('ada','6',('zoom',1.5,dict(a=(.86,.42),b=(.78,.45),k=2.2))),
('ada','7',('lumiere',2.0,dict(a=(.30,.52),b=(.53,.79),col=OR))),
('ada','8',('lumiere',2.8,dict(a=(.516,.80),b=(.447,.335),k=2.4,col=CH,ra=.09,rb=.09))),
('curie','1',('pano',1.4,dict(d=(0,1)))),
('curie','2',('fondu',1.4,dict(k=.12,c=(.75,.4)))),
('curie','3',('zoom',1.6,dict(a=(.885,.40),b=(.60,.60),k=5.))),
('curie','4',('lumiere',1.8,dict(a=(.685,.72),b=(.232,.165),col=BL))),
('curie','5',('lumiere',1.7,dict(a=(.5,.50),b=(.555,.72),col=BL))),
('curie','6',('lumiere',1.8,dict(a=(.495,.76),b=(.69,.50),col=BL,k=1.4))),
('curie','7',('grains',3.2,dict(c0=(1,.75,.35),c1=(1,.93,.85),za=(.58,.12,.93,.88),zb=(.53,.0,.92,.60),n=230,sa=.02,sb=.45))),
('leavitt','1',('zoom',1.6,dict(a=(.365,.57),b=(.62,.52),k=3.4))),
('leavitt','2',('zoom',1.5,dict(a=(.42,.50),b=(.45,.42),k=2.2))),
('leavitt','3',('inverse',2.2,dict(c=(.46,.58)))),
('leavitt','4',('pano',1.9,dict(d=(0,1)))),
('leavitt','5',('pano',1.9,dict(d=(0,-1)))),
('leavitt','6',('lumiere',2.0,dict(a=(.445,.53),b=(.72,.50),col=(.7,.9,1.),k=1.5))),
('leavitt','7',('grains',3.2,dict(c0=(.80,.92,1),c1=(.90,.97,1),za=(.56,.12,.95,.95),zb=(.0,.0,1.,1.),n=420,sa=.02,sb=.40,tb=3.4))),
('johnson','1',('fondu',1.6,dict(k=.10,c=(.8,.6)))),
('johnson','9',('zoom',1.6,dict(a=(.72,.70),b=(.30,.60),k=3.))),
('johnson','2',('pano',1.4,dict(d=(1,0)))),
('johnson','3',('fondu',1.3,dict(k=.10,c=(.45,.45)))),
('johnson','4',('zoom',1.7,dict(a=(.40,.45),b=(.25,.30),k=5.))),
('johnson','5',('fondu',1.9,dict(k=.14,c=(.40,.55)))),
('johnson','6',('globe',2.4,dict(a=(.321,.501,.251),b=(.131,.2055,.035)))),
('johnson','7',('lumiere',2.0,dict(a=(.62,.5),b=(.75,.50),col=(.9,.95,1.),k=1.3))),
('johnson','8',('lumiere',2.8,dict(a=(.79,.47),b=(.60,.73),k=1.35,col=CH,ra=.14,rb=.08))),
('galerie','2',None)]
if os.environ.get('FILMS'):SUITE=[s for s in SUITE if s[0] in os.environ['FILMS'].split(',')]
def chrono(S=None):
    S=S or SUITE;g=0;R=[];ent=0
    for f,p,tr in S:
        D=film(f)['DUR'][p];so=tr[1] if tr else 0;L=D+(ent+so)*.5;R.append(dict(f=f,p=p,D=D,L=L,g=g,ent=ent,so=so,tr=tr));g+=L-so;ent=so
    return R
def source(r,tau):return min(max(tau*r['D']/r['L'],0),r['D']-1/FPS)
def titrer(im,r,tau):
    ns=film(r['f']);p=r['p'];tt=tau-r['ent']*.5;fin=r['L']-r['so']+.45-r['ent']*.5;deb=r['ent']*.5+.05;old=ns['TIT'].get(p,[])
    ns['TIT'][p]=[(max(x[0],deb),min(x[1],fin) if r['so'] else x[1])+tuple(x[2:]) for x in old];o=ns['T_'](im,p,tt);ns['TIT'][p]=old;return o
def prepare(tr,A,B_,ra,rb):
    par=dict(tr[2]);par['n']=round(tr[1]*FPS)
    if tr[0]=='grains':
        a=A.image(ra['D']-.5);b=B_.image(source(rb,par.get('tb',tr[1]*.95)));par['p0']=points(a,par['n_'] if 0 else tr[2]['n'],par['sa'],1,par['za']);par['p1']=points(b,tr[2]['n'],par['sb'],2,par['zb']);r=np.random.default_rng(8)
        for q in('p0','p1'):
            k=par[q]
            if len(k)<tr[2]['n']:par[q]=np.concatenate([k,k[r.integers(0,len(k),tr[2]['n']-len(k))]+r.normal(0,3,(tr[2]['n']-len(k),2)).astype('f4')])
        par['n']=round(tr[1]*FPS)
    return par
