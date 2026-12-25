import * as T from 'three';import {modele} from './dessin.js';import {EN} from './recit.js';import {ALIX,CORPS_ALIX,SAM,INES} from './distribution.js';
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),lisse=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),hasard=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const ID={Alix:'alix',Sam:'sam','Inès':'ines','Sam, en Inès':'sam'};const SON={a:'A',à:'A',â:'A',e:'E',é:'E',è:'E',ê:'E',i:'I',y:'I',o:'O',ô:'O',u:'U',ù:'U',w:'U',p:'_',b:'_',m:'_',f:'I',v:'I',s:'I',z:'I',c:'I',j:'U',r:'E',l:'E'};
const bouche=x=>{const s=[];for(const m of x.toLowerCase().split(/[\s'’-]+/)){const w=m.replace(/[.,?!]/g,'').replace(/(ent|es|e|s|t|d|x)$/,(z,_,i)=>i>2?'':z).replace(/eau|au/g,'o').replace(/ou/g,'u').replace(/oi/g,'oa').replace(/ai/g,'è').replace(/(.)\1/g,'$1');for(const c of w)if(SON[c])s.push(SON[c]);s.push(/[.,?!]/.test(m)?'_':null)}return s.filter(x=>x!==null)};
const q1=Q(),q2=Q(),q3=Q(),un=Q();
// tourner un os dans le repère du monde
const tourner=(b,q)=>{b.updateWorldMatrix(true,false);const w=b.getWorldQuaternion(q1),p=b.parent.getWorldQuaternion(q2).invert();b.quaternion.copy(p.multiply(q3.copy(q).multiply(w)))};
const diriger=(b,e,d)=>{b.updateWorldMatrix(true,true);const a=e.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();tourner(b,Q().setFromUnitVectors(a,d.clone().normalize()));b.updateWorldMatrix(false,true)};
export async function acteur(nom,{pos,rot,ech,tenue},suivi=()=>{}){
 const VETU=['tops','bottoms','shoes','body','accessory','eyeextra'],TE={passant:'sam',dame:'ines',jeune:'alix'}[nom]||nom,deux=TE=='alix'||nom=='dame';const tete=await modele(TE,tenue?{...tenue,cacher:deux?VETU:[]}:{alix:ALIX,sam:SAM,ines:INES}[nom]);if(TE=='alix'){const g=tete.P.face.geometry;g.computeBoundingBox();tete.P.face.material.uniforms.oreille.value=g.boundingBox.max.x*.8}if(nom=='ines')tete.P.tops.material.uniforms.plat.value=.05;suivi();const corps=deux?await modele('sam',tenue?{...tenue,cacher:CORPS_ALIX.cacher}:CORPS_ALIX):tete;suivi();const G=new T.Group();G.add(corps.R);G.position.set(...pos);G.rotation.y=rot;corps.R.rotation.y=Math.PI;corps.R.scale.setScalar(ech);
 const O=corps.os,av=V(0,0,1).applyAxisAngle(V(0,1,0),rot),dr=V(1,0,0).applyAxisAngle(V(0,1,0),rot),dirc=(x,y,z)=>V().addScaledVector(dr,x).addScaledVector(V(0,1,0),y).addScaledVector(av,z);G.updateMatrixWorld(true);
 if(tete!==corps){G.add(tete.R);tete.R.rotation.y=Math.PI;tete.R.scale.setScalar(ech*1.0);G.updateMatrixWorld(true)}
 const H=tete.os.C_Head;const rel=f=>f.getWorldQuaternion(Q()).invert();const avT=av.clone().applyQuaternion(rel(H)),yeux=[tete.os.L_FaceEye,tete.os.R_FaceEye].filter(Boolean),avY=yeux.map(y=>av.clone().applyQuaternion(rel(y)));
 // pose de départ : bras le long du corps, ou mains dans la poche du sweat
 for(const c of ['L','R']){const s=O[c+'_UpperArm'].getWorldPosition(V()).sub(O.C_Neck.getWorldPosition(V())).dot(dr)>0?1:-1;const poche=nom=='sam'||c=='R'&&0;tourner(O[c+'_Shoulder'],Q().setFromAxisAngle(av,-s*.1));G.updateMatrixWorld(true);
  if(poche){diriger(O[c+'_UpperArm'],O[c+'_LowerArm'],dirc(s*.36,-1,-.12));diriger(O[c+'_LowerArm'],O[c+'_Hand'],dirc(-s*.62,-.55,.42));diriger(O[c+'_Hand'],O[c+'_Middle1'],dirc(-s*.9,-.35,-.35));O[c+'_Hand'].scale.setScalar(.45)}
  else{diriger(O[c+'_UpperArm'],O[c+'_LowerArm'],dirc(s*.22,-1,-.03));diriger(O[c+'_LowerArm'],O[c+'_Hand'],dirc(s*.08,-1,.16));for(const d of ['Index','Middle','Ring','Little'])for(const k of [1,2])tourner(O[c+'_'+d+k],Q().setFromAxisAngle(av,s*-.28))}}
 G.updateMatrixWorld(true);const repos=[],meches=[];for(const r of new Set([corps,tete]))r.R.traverse(b=>{if(b.isBone){repos.push([b,b.quaternion.clone()]);if(/HairJoint|HoodString|Hair/i.test(b.name)&&b.parent?.isBone)meches.push(b)}});
 const A={G,H,tete,corps,nom,av,dirc};
 A.jouer=(t,u,cibles)=>{for(const [b,q] of repos)b.quaternion.copy(q);G.updateMatrixWorld(true);const k0={sam:1.7,ines:3.1}[nom]||0;
  // respiration, poids du corps
  const re=Math.sin(u*1.55+k0),ba=Math.sin(u*.47+k0*2);const tr=(b,ax,a)=>b&&tourner(b,Q().setFromAxisAngle(ax,a));tr(O.C_Spine,av,ba*.012);tr(O.C_Chest,dr,-re*.011);tr(O.C_UpperChest,dr,-re*.009);for(const s of ['L_Shoulder','R_Shoulder'])O[s].position.y+=0;G.updateMatrixWorld(true);
  const K=EN.c.R[nom];let k=0;while(k+1<K.length&&K[k+1][0]<=t)k++;const n=K[k],p=K[Math.max(0,k-1)],m=lisse((t-n[0])/.85),my=lisse((t-n[0])/.18);
  const cT=cibles(p[1],A).lerp(cibles(n[1],A),m),cY=cibles(p[1],A).lerp(cibles(n[1],A),my),pT=p[2]+(n[2]-p[2])*m;cT.y+=.014*Math.sin(u*.8+k0);cT.x+=.022*Math.sin(u*.5+k0*3);
  const viser=(b,a,c,po,mx)=>{b.updateWorldMatrix(true,false);const f=a.clone().applyQuaternion(b.getWorldQuaternion(Q())),d=c.clone().sub(b.getWorldPosition(V())).normalize(),q=Q().setFromUnitVectors(f,d),an=2*Math.acos(Math.min(1,Math.abs(q.w)));tourner(b,Q().slerp(q,po*Math.min(1,mx/(an+1e-4))))};
  const tc=O.C_Head,avC=tc===H?avT:A.avC??=av.clone().applyQuaternion(rel(tc));
  {const f=avC.clone().applyQuaternion(tc.getWorldQuaternion(Q()));const d=cT.clone().sub(tc.getWorldPosition(V())).normalize(),q=Q().setFromUnitVectors(f,d);tourner(O.C_Neck,Q().slerp(q,pT*.35));O.C_Neck.updateWorldMatrix(false,true);viser(tc,avC,cT,pT*.8,.8)}
  // la tête se penche un peu quand on parle ou qu'on doute
  let parle=0;for(const l of EN.c.L)if(ID[l.q]==nom&&t>l.de-.2&&t<l.a+.3)parle=Math.max(parle,lisse(Math.min(t-l.de+.2,l.a+.3-t)/.3));const f=avC.clone().applyQuaternion(tc.getWorldQuaternion(Q()));tr(tc,f,.05*Math.sin(u*.37+k0)+({alix:.05,ines:-.02}[nom]??-.04)+parle*.035*Math.sin(t*3.3));tr(tc,dr,parle*.03*Math.sin(t*4.7));G.updateMatrixWorld(true);
  if(tete!==corps){// la tête d'Alix suit exactement le cou du corps
   const wq=tc.getWorldQuaternion(Q()),wp=tc.getWorldPosition(V()),hq=H.getWorldQuaternion(Q());A.dq??=0;const base=tete.R;const qb=base.getWorldQuaternion(Q());const nq=wq.clone().multiply(hq.invert().multiply(qb));base.quaternion.copy(G.getWorldQuaternion(Q()).invert().multiply(nq));base.updateMatrixWorld(true);const hp=H.getWorldPosition(V());base.position.add(G.worldToLocal(wp.clone()).sub(G.worldToLocal(hp)));base.updateMatrixWorld(true)}
  yeux.forEach((y,i)=>viser(y,avY[i],cY,.62,.24));
  meches.forEach((b,i)=>{const a=(/String/.test(b.name)?.05:.028)*(1+.6*hasard(i));b.rotateX(a*Math.sin(u*(1.3+.5*hasard(i+4))+i*.9));b.rotateZ(a*(.35+Math.sin(u*(.9+.4*hasard(i+7))+i*.7)))});
  const W={},hu=EN.c.H[nom];let h=0;while(h+1<hu.length&&hu[h+1][0]<=t)h++;const hm=lisse((t-hu[h][0])/.55),pr=hu[Math.max(0,h-1)][1];for(const x in pr)W[x]=(W[x]||0)+pr[x]*(1-hm);for(const x in hu[h][1])W[x]=(W[x]||0)+hu[h][1][x]*hm;
  const te=H.getWorldPosition(V()),bas=Math.max(0,Math.min(1,(te.y-cY.y)/(Math.hypot(cY.x-te.x,cY.z-te.z)+.01)*.8));let cl=0;const nb=Math.floor(u/3.1);for(const z of [nb-1,nb]){const d=u-(z*3.1+hasard(z+k0*7)*2.6);if(d>0&&d<.22)cl=Math.max(cl,Math.sin(Math.PI*d/.22)**.6)}const dp=t-n[0];if(k&&dp>0&&dp<.22)cl=Math.max(cl,Math.sin(Math.PI*dp/.22)**.6);W.EYE_CLOSE=Math.max(cl,bas*.38);for(const x of ['EYE_SORROW','EYE_ANGRY','EYE_SURPRISED'])if(W[x])W[x]*=1-cl;
  for(const l of EN.c.L){if(ID[l.q]!=nom||t<l.de||t>l.a)continue;l.s??=bouche(l.x);const x=(t-l.de)/(l.a-l.de)*l.s.length,fo=Math.min(1,Math.min(t-l.de,l.a-t)/.08);for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++){const s=l.s[i];if(!s||s=='_')continue;W['MTH_'+s]=(W['MTH_'+s]||0)+Math.max(0,1-Math.abs(x-i-.5)/1.05)*fo*(s=='A'?.62:s=='I'?.42:.7)}for(const z of ['MTH_DOWN','MTH_SORROW','MTH_FUN'])if(W[z])W[z]*=1-.75*fo}
  tete.mimique(W)};
 return A}
