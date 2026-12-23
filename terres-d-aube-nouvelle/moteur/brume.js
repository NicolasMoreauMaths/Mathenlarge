// Brume basse et rayons de lumière. Chargé seulement en qualité belle ; tous les réglages sont dans contenu/ambiances.json.
import * as T from '../lib/bibliotheques.js';
const LAMPES=3;
// La brume suit le relief : une carte des hauteurs du terrain (et de la mer) est lue le long de chaque regard.
class Brume extends T.Effect{
  constructor(M,cam){const L=M.D.limites,l=L.est-L.ouest,p=L.sud-L.nord,W=Math.round(l/1.5),H=Math.round(p/1.5),h=new Uint16Array(W*H);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++)h[j*W+i]=T.DataUtils.toHalfFloat(Math.max(0,M.hauteur(L.ouest+(i+.5)/W*l,L.nord+(j+.5)/H*p)));
    const sol=new T.DataTexture(h,W,H,T.RedFormat,T.HalfFloatType);sol.minFilter=sol.magFilter=T.LinearFilter;sol.needsUpdate=true;
    const n=128,b=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)b[j*n+i]=128+118*(M.bruit.noise(i*.0625,j*.0625,5)*.8+M.bruit.noise(i*.17,j*.17,9)*.35);
    const bruit=new T.DataTexture(b,n,n,T.RedFormat);bruit.wrapS=bruit.wrapT=T.MirroredRepeatWrapping;bruit.minFilter=bruit.magFilter=T.LinearFilter;bruit.needsUpdate=true;
    const u=o=>new T.Uniform(o);
    super('Brume',`uniform sampler2D tSol,tBruit;uniform vec4 zone;uniform mat4 inv;uniform vec3 oeil,teinte,lueur,soleil;uniform float force,haut,maxi,halo,uT;uniform vec4 lampes[${LAMPES}];
      void mainImage(const in vec4 e,const in vec2 uv,const in float depth,out vec4 s){
        vec4 q=inv*vec4(uv*2.-1.,depth*2.-1.,1.);vec3 v=q.xyz/q.w-oeil;float loin=length(v);v/=loin;float D=min(loin,75.),g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),som=0.,a=0.;
        for(int i=0;i<12;i++){float k=(float(i)+1.)/12.,b=D*k*k,t=mix(a,b,g);vec3 p=oeil+v*t;float y=p.y-texture2D(tSol,(p.xz-zone.xy)/zone.zw).r;
          float n=texture2D(tBruit,p.xz*.021+uT*vec2(.0045,.002)).r+texture2D(tBruit,p.xz*.058-uT*vec2(.003,.006)).r;
          som+=(b-a)*exp(-max(y,0.)/haut)*smoothstep(.62,1.35,n)*smoothstep(3.,14.,t);a=b;}
        float voile=(1.-exp(-som*force))*maxi;vec3 c=teinte+lueur*pow(max(dot(v,soleil),0.),6.);vec3 r=mix(e.rgb,c,voile);
        // Halo des lanternes dans l'air humide (lumière diffusée le long du regard).
        for(int i=0;i<${LAMPES};i++){vec3 o=oeil-lampes[i].xyz;float b=dot(o,v),h=sqrt(max(dot(o,o)-b*b,.02));r+=vec3(1.,.62,.26)*lampes[i].w*halo*(atan((D+b)/h)-atan(b/h))/h;}
        s=vec4(r,e.a);}`,{attributes:T.EffectAttribute.DEPTH,uniforms:new Map(Object.entries({tSol:u(sol),tBruit:u(bruit),zone:u(new T.Vector4(L.ouest,L.nord,l,p)),inv:u(new T.Matrix4()),oeil:u(new T.Vector3()),teinte:u(new T.Color()),lueur:u(new T.Color()),soleil:u(new T.Vector3()),force:u(0),haut:u(1),maxi:u(.7),halo:u(0),uT:u(0),lampes:u(Array.from({length:LAMPES},()=>new T.Vector4()))}))});
    this.M=M;this.cam=cam}
  update(r,b,dt){const M=this.M,a=M.ambiance,U=k=>this.uniforms.get(k);U('uT').value+=dt;U('inv').value.multiplyMatrices(this.cam.matrixWorld,this.cam.projectionMatrixInverse);U('oeil').value.setFromMatrixPosition(this.cam.matrixWorld);
    U('teinte').value.copy(a.bt);U('lueur').value.copy(a.lueur).multiplyScalar(a.bl);U('soleil').value.copy(a.so);U('force').value=a.bf;U('haut').value=a.bh;U('maxi').value=a.bm;U('halo').value=a.ha;
    M.points.slice(0,LAMPES).forEach((p,i)=>U('lampes').value[i].set(p.position.x,p.position.y,p.position.z,p.intensity/13))}}

export async function ambiance(J,compo){const M=J.monde,{GodraysPass}=await T.chargerEffets();compo.addPass(new T.EffectPass(J.cam,J.brume=new Brume(M,J.cam)));
  // Les rayons passent par les vraies ombres : troncs et maisons les découpent.
  const R=J.rayons=new GodraysPass(M.soleil,J.cam,{});compo.addPass(R);let vu='';
  R.regler=()=>{const a=M.ambiance,k=[a.rf,a.rm,a.lc.getHex()].join();R.enabled=!R.coupe&&a.rf>1e-4;if(k===vu)return;vu=k;R.setParams({density:a.rf,maxDensity:a.rm,color:a.lc.clone(),distanceAttenuation:0,raymarchSteps:36,edgeStrength:2,edgeRadius:2,blur:true,gammaCorrection:false,resolutionScale:.5})}}
