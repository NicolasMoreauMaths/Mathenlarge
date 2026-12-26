// La passerelle : le pylône, le tablier, les câbles, les lampions, et ceux qui sont dessus.
import * as T from 'three';import {encrer,LUM} from './dessin.js';import {acteur} from './acteur.js';
const V=(...a)=>new T.Vector3(...a),lin=c=>new T.Color().setStyle(c,T.LinearSRGBColorSpace),ha=i=>{const s=Math.sin(i*91.7+3.1)*43758.5453;return s-Math.floor(s)};
export const LONG=30;const H=4.5,LA=1.05,PENTE=1.9*Math.PI/180,EAU=-1.7;
export async function passerelle(A,r,{bois,uni,feux,toile}){
 const S=new T.Scene(),G=new T.Group();S.add(G);const gris=toile(256,256,x=>{x.fillStyle='#9a948c';x.fillRect(0,0,256,256);for(let i=0;i<700;i++){x.fillStyle=['#a49e95','#8f8981','#aaa49a','#857f78'][i%4];x.fillRect(ha(i)*256,ha(i+.5)*256,2+ha(i+9)*9,2+ha(i+4)*4)}});gris.wrapS=gris.wrapT=T.RepeatWrapping;
 const mb=encrer(bois,.92,[.5,1]),mp=encrer(bois,.72,[.6,2.4]),boite=(p,m,w,h,d,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
 const ref=new T.MeshBasicMaterial({map:toile(8,64,(x,w,h)=>{const d=x.createLinearGradient(0,0,0,h);d.addColorStop(0,'#2a2838aa');d.addColorStop(1,'#2a283800');x.fillStyle=d;x.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,side:T.DoubleSide});
 // les deux rives
 for(const s of [0,1]){const g=new T.Group();g.position.x=s?LONG:0;g.scale.x=s?-1:1;boite(g,encrer(gris,1,[4,.8]),12,-EAU,3.4,-6,EAU/2,0);{const q=new T.Mesh(new T.PlaneGeometry(12,1.6),ref);q.position.set(-6,EAU-.8,1.7);g.add(q)}G.add(g)}
 // les pylônes : celui de gauche penche un peu vers le lac
 const PY=[0,1].map(s=>{const g=new T.Group();g.position.x=s?LONG:0;for(const z of [-1,1]){boite(g,mp,.24,H,.24,.12,H/2,z*(LA+.12));boite(g,uni('#4d5560'),.34,.16,.34,.12,.08,z*(LA+.12));boite(g,uni('#4d5560'),.3,.12,.3,.12,H-.02,z*(LA+.12))}boite(g,mp,.2,.22,2.3,.12,H-.55,0);boite(g,mp,.16,.16,2.3,.12,H-1.05,0);G.add(g);return g});
 // les lattes du tablier
 const N=60,lat=[];for(let i=0;i<N;i++){const m=boite(G,mb,LONG/N-.03,.07,LA*2,0,0,0);m.userData.x=(i+.5)*LONG/N;lat.push(m)}const fl=x=>.32*Math.sin(Math.PI*x/LONG);
 // câbles, suspentes et garde-corps : des tiges fines
 const NT=420,tige=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6,1,true),new T.MeshBasicMaterial({color:lin('#3b3a48')}),NT),M=new T.Matrix4,Q=new T.Quaternion,U=V(0,1,0);tige.frustumCulled=false;G.add(tige);let nt=0;const trait=(a,b,e)=>{if(nt>=NT)return;const d=b.clone().sub(a),l=d.length();Q.setFromUnitVectors(U,d.divideScalar(l||1));M.compose(a.clone().add(b).multiplyScalar(.5),Q,V(e,l,e));tige.setMatrixAt(nt++,M)};
 const cable=(x,k)=>{const u=x/LONG*2-1;return 1.25+(H-.1-1.25)*u*u-k*2.4*(1-u*u)};
 // lampions : du papier, et une lumière dedans
 const NL=62,NG=130,pap=new T.InstancedMesh(new T.SphereGeometry(.13,14,10),new T.MeshBasicMaterial({}),NL);pap.frustumCulled=false;const pc=['#ffd9a0','#ffb27a','#fff0cf','#ff9a6a'].map(lin);G.add(pap);
 const pt=(n,t,c)=>{const p=feux(Array.from({length:n},()=>[0,-99,0]),t,c);G.add(p);return p},FL=pt(NL,.95,'#ffc070'),RL=pt(NL*3,.8,'#ff9c50'),FG=pt(NG,.62,'#ffc887'),RG=pt(NG*2,.6,'#ff9c50');
 const mettre=(p,i,x,y,z)=>p.geometry.attributes.position.setXYZ(i,x,y,z),fini=p=>p.geometry.attributes.position.needsUpdate=true;
 // ceux qui traversent : photographiés une fois depuis les vrais personnages
 const NV=8,cw=192,chh=384,cible=new T.WebGLRenderTarget(cw*NV,chh,{samples:4});let gens=null;
 const photographier=async()=>{const TN=[['passant','#5d6b86','#a59c96',1.1],['dame','#c97f6a','#2f2a35',1],['jeune','#8aa58a','#8a6a4a',.98],['passant','#d9c08a','#45353a',1.08],['dame','#a78ab0','#3a2c2c',1.02],['jeune','#b0524a','#2b2230',.86],['passant','#7f8f86','#6a4a3a',1.05],['dame','#5f8285','#c09a6a',.97]];
  const acts=await Promise.all(TN.map(([n,t,h,e],i)=>acteur(n,{pos:[0,0,0],rot:(i%2?-1:1)*.75,ech:e,tenue:{couleurs:{tops:[t,0],hair:[h,0],hairback:[h,0],bottoms:['#8a8aa0',.2]}}}))),s=new T.Scene(),c=new T.OrthographicCamera(-.525,.525,2.06,-.04,.1,10),av={};c.position.set(0,0,5);for(const k of ['clair','ombre','lis'])av[k]=LUM[k].value.clone();LUM.clair.value.setRGB(1,1,1);LUM.ombre.value.setRGB(.66,.6,.74);LUM.lis.value.setRGB(1,.7,.4);
  const cc=r.getClearColor(new T.Color),ca=r.getClearAlpha();r.setRenderTarget(cible);r.setClearColor(0,0);cible.scissorTest=true;for(let i=0;i<NV;i++){s.clear();s.add(acts[i].G);acts[i].G.updateMatrixWorld(true);cible.viewport.set(i*cw,0,cw,chh);cible.scissor.set(i*cw,0,cw,chh);r.setRenderTarget(cible);r.clear();r.render(s,c)}r.setRenderTarget(null);r.setClearColor(cc,ca);for(const k in av)LUM[k].value.copy(av[k])};
 await photographier();
 const gq=new T.PlaneGeometry(1.05,2.1);gq.translate(0,1.01,0);gq.setAttribute('va',new T.InstancedBufferAttribute(new Float32Array(Array.from({length:NG},(_,i)=>(i*3+Math.floor(i/8))%NV)),1));const mg=new T.ShaderMaterial({uniforms:{f:{value:cible.texture},te:{value:V(1,1,1)}},vertexShader:'attribute float va;varying vec2 u;void main(){u=vec2((uv.x+va)/8.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D f;uniform vec3 te;varying vec2 u;void main(){vec4 c=texture2D(f,u);if(c.a<.5)discard;float b=smoothstep(.25,.55,u.y)*(1.-smoothstep(.62,1.,u.y));gl_FragColor=vec4(c.rgb/max(c.a,.01)*te*(1.+b*.9*step(te.x,.7)),1.);}',side:T.DoubleSide});gens=new T.InstancedMesh(gq,mg,NG);gens.frustumCulled=false;G.add(gens);
 // l'éclaboussure de lumières quand la passerelle tombe
 const PL={loin:[V(-LONG/2,-.15,-27),0],pres:[V(1.75,0,-3.3),2.2],pylone:[V(.1,0,-4.4),0]};
 const E=A.pont={long:LONG,foule:[],chute:-1,lampions:0,allume:0,vent:.3,guides:[],eau:EAU,ou:PL};
 // un point du tablier, dans le repère du monde, pour y accrocher l'interface
 E.monde=(x,y,z=0)=>G.localToWorld(V(x,y,z)).toArray();E.repere=(h,cote)=>{const g=PY[0],p=V(0,h,cote*(LA+.24));g.updateWorldMatrix(true,false);return g.localToWorld(p).toArray()};
 let vu='';
 return (plan,u,nuit)=>{const w=PL[plan];G.position.copy(w[0]);G.rotation.y=w[1];const k=Math.max(0,E.chute),tombe=E.chute>=0,ba=E.vent*(tombe?0:1);
  PY[0].rotation.z=-PENTE-Math.min(1.25,k*k*.35);PY[1].rotation.z=tombe?Math.min(.5,k*k*.1):0;G.updateMatrixWorld(true);
  const pos=x=>{const y0=fl(x)-.04+ba*.035*Math.sin(u*1.1+x*.35),z0=ba*.03*Math.sin(u*.8+x*.2);if(!tombe)return [y0,z0,ba*.012*Math.sin(u*.9+x*.3),0];const t=Math.max(0,k-.12*x*.55),y=y0-2.6*t*t;return [y,z0+.3*t*Math.sin(x),t*.5*Math.sin(x*1.7),-t*.55*Math.cos(x*.6)]};
  for(const m of lat){const x=m.userData.x,[y,z,rx,rz]=pos(x);m.visible=y>EAU-.1;m.position.set(x+(tombe?.0:0),y,z);m.rotation.set(rx,0,rz)}
  nt=0;const haut=s=>PY[s].localToWorld(V(.12,H-.05,0)).applyMatrix4(G.matrixWorld.clone().invert()),h0=haut(0),h1=haut(1),kc=Math.min(1,k*.5);for(const z of [-1,1]){const zz=z*(LA+.12),P=[];for(let i=0;i<=24;i++){const x=LONG*i/24;P.push(V(i==0?h0.x:i==24?h1.x:x,i==0?h0.y:i==24?h1.y:cable(x,0)-(tombe?Math.min(6,k*k*2.2*Math.sin(Math.PI*x/LONG)):0),zz))}
   for(let i=0;i<24;i++)if(P[i].y>EAU||P[i+1].y>EAU)trait(P[i],P[i+1],.035);if(!tombe)trait(V(-6.5,0,zz),h0,.035);trait(V(LONG+6.5,0,zz),h1,.035);
   for(let i=0;i<=30;i++){const x=LONG*i/30,[y,oz]=pos(x);if(y<EAU)continue;const q=V(x,y+1.08,zz-z*.06+oz);if(!tombe&&i&&i<30)trait(V(x,y,zz-z*.06),V(x,cable(x,0),zz),.012);trait(V(x,y,zz-z*.06+oz),q,.02);if(i<30){const x2=LONG*(i+1)/30,[y2,o2]=pos(x2);if(y2<EAU)continue;for(const [hh,e] of [[1.08,.026],[.72,.01],[.38,.01]])trait(V(x,y+hh,zz-z*.06+oz),V(x2,y2+hh,zz-z*.06+o2),e)}}}
  tige.count=nt;tige.instanceMatrix.needsUpdate=true;tige.material.color.copy(lin(nuit?'#26233a':'#4a4852'));
  // les lampions suivent le câble, puis flottent
  const al=E.allume;pap.visible=E.lampions>0;for(const p of [FL,RL])p.visible=E.lampions>0&&al>.01;for(let i=0;i<NL;i++){const c=i%2?1:-1,x=.6+(LONG-1.2)*Math.floor(i/2)/(NL/2-1),zz=c*(LA+.12);let y=cable(x,0)-.24,z=zz,X=x;if(tombe){const t=Math.max(0,k-.05*x);y=Math.max(EAU+.05+.03*Math.sin(u*1.3+i),y-2.2*t*t);const f=y<EAU+.2?Math.min(6,Math.max(0,k-1.6)):0;X+=f*.35*(ha(i)-.5)*2;z+=f*.5*(ha(i+40)-.35)}else z+=.05*Math.sin(u*1.4+i*.8)*(.4+ba);
   M.makeTranslation(X,y,z);pap.setMatrixAt(i,M);const pcf=pc[i%4].clone().multiplyScalar(al>.01?.55+.45*al:nuit?.35:.78);pap.setColorAt(i,pcf);mettre(FL,i,X,y,z);for(let j=0;j<3;j++)mettre(RL,i*3+j,X+.12*Math.sin(u*1.7+i+j*2),2*EAU-y+(j-1)*.55-(y-EAU)*.0,z)}
  pap.instanceMatrix.needsUpdate=true;if(pap.instanceColor)pap.instanceColor.needsUpdate=true;fini(FL);fini(RL);FL.material.opacity=al*(.8+.12*Math.sin(u*2.3));RL.material.opacity=al*.2;
  // la foule : chacun tient un lampion
  mg.uniforms.te.value.set(...(nuit?[.6,.47,.44]:[.92,.92,.97]));const ry=-G.rotation.y;Q.setFromAxisAngle(U,ry+(plan=='pres'?.1:0));let n=0;for(let i=0;i<NG;i++){const g=E.foule[i];if(!g||g.x<-6||g.x>LONG+6){mettre(FG,i,0,-99,0);mettre(RG,i*2,0,-99,0);mettre(RG,i*2+1,0,-99,0);continue}const sur=g.x>0&&g.x<LONG,y=sur?pos(g.x)[0]+.04:0,b=g.va?.03*Math.abs(Math.sin(u*5+i*2)):.008*Math.sin(u*1.3+i);M.compose(V(g.x,y+b,g.z),Q,V(1,1,1));gens.setMatrixAt(i,M);const lx=g.x+(ha(i+7)>.5?.2:-.2),ly=y+.82+b;mettre(FG,i,lx,ly,g.z+.12);const r_=sur?1:-60;mettre(RG,i*2,lx+.1*Math.sin(u*2+i),(2*EAU-ly)*r_-(sur?0:99),g.z);mettre(RG,i*2+1,lx-.08*Math.sin(u*1.6+i),(2*EAU-ly-.6)*r_-(sur?0:99),g.z);n=i+1}
  for(let i=0;i<n;i++)if(!E.foule[i]||E.foule[i].x<-6||E.foule[i].x>LONG+6){M.makeTranslation(0,-99,0);gens.setMatrixAt(i,M)}gens.count=n;gens.instanceMatrix.needsUpdate=true;fini(FG);fini(RG);FG.visible=RG.visible=nuit&&n>0;RG.material.opacity=.16;
  return S}}
