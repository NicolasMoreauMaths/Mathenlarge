// Brume basse et rayons de lumière. Chargé seulement en qualité belle ; réglages dans contenu/ambiances.json et contenu/monde.json (rayons).
import * as T from '../lib/bibliotheques.js';
const LAMPES=3,u=o=>new T.Uniform(o);
// La brume suit le relief : une carte des hauteurs du terrain (et de la mer) dit à quelle hauteur du sol se trouve chaque point vu.
class Brume extends T.Effect{
  constructor(M,cam){const L=M.D.limites,l=L.est-L.ouest,p=L.sud-L.nord,W=Math.round(l/1.5),H=Math.round(p/1.5),h=new Uint16Array(W*H);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++)h[j*W+i]=T.DataUtils.toHalfFloat(Math.max(0,M.hauteur(L.ouest+(i+.5)/W*l,L.nord+(j+.5)/H*p)));
    const sol=new T.DataTexture(h,W,H,T.RedFormat,T.HalfFloatType);sol.minFilter=sol.magFilter=T.LinearFilter;sol.needsUpdate=true;
    const n=128,b=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)b[j*n+i]=128+118*(M.bruit.noise(i*.0625,j*.0625,5)*.8+M.bruit.noise(i*.17,j*.17,9)*.35);
    const bruit=new T.DataTexture(b,n,n,T.RedFormat);bruit.wrapS=bruit.wrapT=T.MirroredRepeatWrapping;bruit.minFilter=bruit.magFilter=T.LinearFilter;bruit.needsUpdate=true;
    super('Brume',`uniform sampler2D tSol,tBruit;uniform vec4 zone;uniform mat4 inv;uniform vec3 oeil,teinte,lueur,soleil;uniform float force,haut,maxi,halo,uT;uniform vec4 lampes[${LAMPES}];
      float nappe(vec3 p){float y=max(p.y-texture2D(tSol,(p.xz-zone.xy)/zone.zw).r,0.)/haut;float n=texture2D(tBruit,p.xz*.016+uT*vec2(.004,.0015)).r+texture2D(tBruit,p.xz*.045-uT*vec2(.002,.005)).r;return exp(-y*y)*smoothstep(.6,1.35,n);}
      void mainImage(const in vec4 e,const in vec2 uv,const in float depth,out vec4 s){
        vec4 q=inv*vec4(uv*2.-1.,depth*2.-1.,1.);vec3 v=q.xyz/q.w-oeil;float loin=length(v);v/=loin;vec3 r=e.rgb;
        // Trois nappes sur les derniers mètres du regard : la brume prend de l'épaisseur sans grain.
        if(loin<300.){vec3 p=oeil+v*loin;float a=(nappe(p)*.5+nappe(p-v*min(2.5,loin*.2))*.3+nappe(p-v*min(6.,loin*.4))*.2)*(1.-exp(-max(loin-7.,0.)*force));r=mix(r,teinte+lueur*pow(max(dot(v,soleil),0.),6.),a*maxi);}
        // Halo des lanternes dans l'air humide (lumière diffusée le long du regard).
        float D=min(loin,75.);for(int i=0;i<${LAMPES};i++){vec3 o=oeil-lampes[i].xyz;float b=dot(o,v),h=sqrt(max(dot(o,o)-b*b,.02));r+=vec3(1.,.62,.26)*lampes[i].w*halo*(atan((D+b)/h)-atan(b/h))/h*pow(max(1.-h/3.5,0.),2.);}
        s=vec4(r,e.a);}`,{attributes:T.EffectAttribute.DEPTH,uniforms:new Map(Object.entries({tSol:u(sol),tBruit:u(bruit),zone:u(new T.Vector4(L.ouest,L.nord,l,p)),inv:u(new T.Matrix4()),oeil:u(new T.Vector3()),teinte:u(new T.Color()),lueur:u(new T.Color()),soleil:u(new T.Vector3()),force:u(0),haut:u(1),maxi:u(.7),halo:u(0),uT:u(0),lampes:u(Array.from({length:LAMPES},()=>new T.Vector4()))}))});
    this.M=M;this.cam=cam}
  update(r,b,dt){const M=this.M,a=M.ambiance,U=k=>this.uniforms.get(k);U('uT').value+=dt;U('inv').value.multiplyMatrices(this.cam.matrixWorld,this.cam.projectionMatrixInverse);U('oeil').value.setFromMatrixPosition(this.cam.matrixWorld);
    U('teinte').value.copy(a.bt);U('lueur').value.copy(a.lueur).multiplyScalar(a.bl);U('soleil').value.copy(a.so);U('force').value=a.bf;U('haut').value=a.bh;U('maxi').value=a.bm;U('halo').value=a.ha;
    M.points.slice(0,LAMPES).forEach((p,i)=>U('lampes').value[i].set(p.position.x,p.position.y,p.position.z,p.intensity/13))}}

// Faisceaux obliques sous les arbres, dans la direction de la lumière du moment.
function faisceaux(M){const R=M.D.rayons,L=[];let g=R.graine;const al=()=>(g=(g*16807)%2147483647)/2147483647;
  for(const w of M.murs)if(w.arbre&&M.distChemin(w.x,w.z)<R.proche&&al()<R.par_arbre)for(let k=0;k<R.groupe;k++){const a=al()*6.283,d=1+al()*2.2,x=w.x+Math.cos(a)*d,z=w.z+Math.sin(a)*d;L.push([x,M.hauteur(x,z)-.3,z,R.largeur[0]+al()*(R.largeur[1]-R.largeur[0]),R.longueur[0]+al()*(R.longueur[1]-R.longueur[0]),al()])}
  const G=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,1,6));G.instanceCount=L.length;G.setAttribute('pied',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(v=>v.slice(0,3))),3));G.setAttribute('forme',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(v=>v.slice(3))),3));
  const U={tF:u(new T.TextureLoader().load('images/effets/faisceau.webp')),dir:u(new T.Vector3()),teinte:u(new T.Color()),force:u(0),uT:u(0)};
  const m=new T.Mesh(G,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`attribute vec3 pied,forme;uniform vec3 dir;uniform float uT;varying vec2 vU;varying float vF;
    void main(){vec3 b=pied+dir*forme.y*uv.y,c=normalize(cross(dir,cameraPosition-b));b+=c*position.x*forme.x*(.7+.5*uv.y);vU=uv;float d=distance(cameraPosition,b);vF=smoothstep(3.,9.,d)*smoothstep(62.,34.,d)*(.62+.38*sin(uT*.35+forme.z*40.));gl_Position=projectionMatrix*viewMatrix*vec4(b,1.);}`,
    fragmentShader:'uniform sampler2D tF;uniform vec3 teinte;uniform float force;varying vec2 vU;varying float vF;void main(){float a=texture2D(tF,vU).r*smoothstep(0.,.25,vU.y);gl_FragColor=vec4(teinte*a*vF*force,1.);}'}));
  m.frustumCulled=false;M.scene.add(m);return{m,U}}

export function ambiance(J,compo){const M=J.monde,F=faisceaux(M);J.brume=new Brume(M,J.cam);
  // Le soleil lui-même : ses rayons débordent autour de ce qui le cache.
  const disque=new T.Mesh(new T.SphereGeometry(20,32,20),new T.MeshBasicMaterial({color:'#fff',transparent:true,fog:false,depthWrite:false}));
  const eclat=J.eclatSoleil=new T.GodRaysEffect(J.cam,disque,{blendFunction:T.BlendFunction.ADD,samples:60,density:.97,decay:.955,weight:.5,exposure:.55,clampMax:1,resolutionScale:.5,blur:true});
  compo.addPass(new T.EffectPass(J.cam,J.brume));const passe=new T.EffectPass(J.cam,eclat);compo.addPass(passe);const R=J.rayons={coupe:false};
  R.regler=()=>{const a=M.ambiance;F.m.visible=a.rf>.001;F.U.dir.value.copy(a.ld);F.U.teinte.value.copy(a.lc);F.U.force.value=a.rf;F.U.uT.value=performance.now()/1000;
    J.cam.getWorldDirection(REGARD);passe.enabled=!R.coupe&&a.rs>.001&&REGARD.dot(a.so)>.25;if(passe.enabled){disque.position.copy(J.cam.position).addScaledVector(a.so,380);disque.updateMatrixWorld();disque.material.color.copy(a.lueur).lerp(BLANC,.35);eclat.blendMode.opacity.value=a.rs}}}
const BLANC=new T.Color('#fff'),REGARD=new T.Vector3();
