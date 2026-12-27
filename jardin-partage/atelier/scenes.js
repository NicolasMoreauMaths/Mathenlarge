/* ══════════ LE JARDIN PARTAGÉ : LES SCÈNES 3D ══════════
   Source de jardin-partage/scenes.js. Pour la reconstruire : voir LISEZMOI.md.
   Jardin(canvas, nom, options) rend { monte(), coupe(parts), juste(parts), pousse(etape, oui) }.
   « parts » est une liste d'un nombre (ou deux pour le tissu : longueur, largeur). Un seul moteur 3D pour toute la page : theme-commun/atelier/moteur3d.js.
   Plantes : « Nature Crops Pack » de Quaternius (CC0). Bois, terre et tissu : Poly Haven (CC0). */
import * as T from 'three';
import {prepare,compile,dessine,anime} from '../../theme-commun/atelier/moteur3d.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import P from './plantes.json';
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
const alea=g=>()=>{g=g*16807%2147483647;return g/2147483647};
/* bois et terre : textures de Poly Haven (CC0) */
/* chaque image est chargée une seule fois ; une scène attend ses images avant de se dessiner */
const TX=new T.TextureLoader(),IM={},charge=f=>IM[f]||=TX.loadAsync('jardin-partage/'+f+'.webp').then(async t=>{await t.image.decode?.().catch(()=>{});t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return IM[f].t=t},()=>null),tex=(f,x,y)=>{const t=IM[f]?.t?.clone();if(t){t.repeat.set(x,y);t.needsUpdate=true}return t||null};
let BOIS,TERRE,TISSU;
const COUL={Lettuce:{DarkGreen:'#86c832'},Carrot:{Green:'#5cae38',DarkGreen2:'#3f8a2c',LightOrange:'#f58a1c'},Tomato:{Green:'#4f9f35',Red:'#e2301c'},Flower:{DarkGreen2:'#4b9238',Cyan:'#fff'}};
const PETALES=['#f0489a','#ffc42b','#8f62ea','#ff6f43'];
const geo={};function modele(n){if(geo[n])return geo[n];const esp=n.split('_')[0];return geo[n]=Object.entries(P[n]).map(([m,b])=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const f=Float32Array.from(new Int16Array(u.buffer),v=>v/10000),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.computeVertexNormals();return[g,mat(COUL[esp][m],{side:T.DoubleSide,flatShading:true}),m==='Cyan']})}
const TAILLE={Lettuce:.36,Carrot:.5,Tomato:.34,Flower:.6},HAUT={Lettuce:.02,Carrot:.1,Tomato:0,Flower:0};
/* un carré de plantes entre x0 et x1 ; pousse(k) : 0 jeune, 1 mûr */
function culture(S,esp,x0,x1,z0,z1,graine){
  const r=alea(graine),pas=esp==='Flower'?.2:esp==='Tomato'?.3:.33,bord=Math.min((x1-x0)/2-.001,{Lettuce:.15,Carrot:.09,Tomato:.12,Flower:.07}[esp]),nz=Math.max(1,Math.round((z1-z0)/pas)),A=[];x0+=bord;x1-=bord;const nx=Math.max(1,Math.round((x1-x0)/pas)+1);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)A.push({x:(nx<2?(x0+x1)/2:x0+(x1-x0)*i/(nx-1))+(i&&i<nx-1?(r()-.5)*.05:0),z:z0+(z1-z0)*(j+.5)/nz+(r()-.5)*.05,a:r()*6.28,e:.9+r()*.2,d:r()*.45,c:PETALES[Math.floor(r()*4)]});
  const J=[],mk=n=>modele(n).map(([g,m,p])=>{const o=new T.InstancedMesh(g,m,A.length);o.castShadow=true;o.receiveShadow=true;if(p)A.forEach((a,i)=>o.setColorAt(i,new T.Color(a.c)));o.frustumCulled=false;S.add(o);return o});
  const jeune=mk(esp+'_3'),mur=mk(esp+'_4'),m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
  const p=new T.Vector3(),v=new T.Vector3(),pose=(O,f)=>{let vu=false;A.forEach((a,i)=>{const t=f(a),s=Math.max(1e-4,t*a.e*TAILLE[esp]);if(t>0)vu=true;m.compose(p.set(a.x,HAUT[esp]*s,a.z),q.setFromAxisAngle(Y,a.a),v.set(s,s,s));O.forEach(o=>o.setMatrixAt(i,m))});O.forEach(o=>{o.visible=vu;o.instanceMatrix.needsUpdate=true})};   /* rien à montrer : rien à dessiner */
  return{pousse(k,vide){const u=a=>Math.max(0,Math.min(1,(k-a.d)/.55)),el=t=>t>=1?1:t<=0?0:1+Math.pow(2,-9*t)*Math.sin((t*8-.75)*2.09)*-1*-1;
    pose(jeune,a=>vide?0:(u(a)<.35?(esp==='Carrot'?1.35:.85)*(1-u(a)/.35*.3):0));pose(mur,a=>{const t=(u(a)-(vide?0:.3))/(vide?1:.7);return t<=0?0:Math.max(0,Math.min(1.12,el(t)))});}};
}
const boite=(l,h,p,m,x,y,z,r=.02)=>{const o=new T.Mesh(new RoundedBoxGeometry(l,h,p,2,r),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
/* une planche de culture : cadre en bois, terre foncée où c'est planté, terre claire où c'est vide */
const BLEU='#0a7be0',ORANGE='#ff8a1f';
function planche(S,x,z,l,p,plante=1){
  const sol=(a,b,c)=>{if(b-a<1e-4)return;const m=TERRE(b-a,p);m.color.set(c);const t=new T.Mesh(new T.BoxGeometry(b-a,.14,p),m);t.position.set((a+b)/2,-.07,z);t.receiveShadow=true;S.add(t)};
  sol(x,x+l*plante,'#a58a78');sol(x+l*plante,x+l,'#fff');
  const e=.05,h=.2;S.add(boite(l+e*2,h,e,BOIS,x+l/2,-.06,z-p/2-e/2),boite(l+e*2,h,e,BOIS,x+l/2,-.06,z+p/2+e/2),boite(e,h,p,BOIS,x-e/2,-.06,z),boite(e,h,p,BOIS,x+l+e/2,-.06,z));
}
/* les ficelles, toujours visibles par-dessus les plantes ; part entamée : orange ; limite qui tombe juste : bleu, plus large */
function cordeaux(S,p,y=.012){
  const g=new T.Group();S.add(g);const plan=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m=(c,o=1)=>new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:o,depthTest:o<1,depthWrite:false}),mb=m('#fff'),mj=m(BLEU),mo=m(ORANGE,.62),mc=m(ORANGE);let A=[];
  const pose=(l,h,mt,x,z,o)=>{const f=new T.Mesh(plan,mt);f.scale.set(l,1,h);f.position.set(x,y,z);f.renderOrder=o;g.add(f);return f};
  /* bandes : [x de gauche, longueur, z, [limites entre 0 et 1], nombre d'unités] */
  return{coupe(bandes,n){g.clear();A=[];if(n<2)return;const e=Math.min(.034,.2*bandes[0][1]/bandes[0][4]/n);
    for(const[x,l,z,F,U]of bandes){const N=n*U,juste=new Set();
      for(const f of F){const v=f*N,k=Math.round(v);if(Math.abs(v-k)<1e-6){if(k<N)juste.add(k)}else{const a=Math.floor(v);pose(l/N,p,mo,x+l*(a+.5)/N,z,1);for(const b of[-1,1])pose(l/N,.05,mc,x+l*(a+.5)/N,z+b*(p/2-.025),8)}}
      for(let k=1;k<N;k++)A.push(juste.has(k)?pose(e*2.6,p+.16,mj,x+l*k/N,z,10):pose(e,p,mb,x+l*k/N,z,9))}},
   tombe(k){A.forEach((c,i)=>{const t=Math.max(0,Math.min(1,(k-.4*i/Math.max(1,A.length))/.6)),h=c.renderOrder===10?p+.16:p;c.scale.z=Math.max(.001,h*(1-(1-t)**3))})}};
}
function etiquette(txt,l=.62,fond='#fff6dd',encre='#2b4a22'){const w=512,h=170,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=fond;x.fillRect(0,0,w,h);x.fillStyle=encre;x.font='104px "Bree Serif",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+4);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(l,l*h/w),new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:fond==='#0000'}));return m}

/* les fractions que les parts doivent rejoindre (une liste par nombre de parts) */
const LIM={planches:o=>[o.rangs.map(r=>r[1])],terrain:o=>[[o.zones[0][1],o.zones[0][1]+o.zones[1][1]]],verres:o=>[o.v],tablette:()=>[[1/3,7/12]],tissu:()=>[[5/3],[3/4]]},pile=v=>Math.abs(v-Math.round(v))<1e-6;
const SC={
  /* rangs : [[plante, fraction, nombre d'unités]] */
  planches(S,o){const p=.62,ec=.95,U=Math.max(...o.rangs.map(r=>r[2])),C=[],n0=o.rangs.length,a=1,l=Math.min(9.4,o.asp*(n0*ec*Math.sin(a)+.3*Math.cos(a))*.93)/U;o={...o,l};
    o.rangs.forEach(([e,f,u],i)=>{const z=(i-(n0-1)/2)*ec,x=-U/2;for(let k=0;k<u;k++)planche(S,(x+k)*o.l,z,o.l,p,Math.max(0,Math.min(1,f-k)));C.push(culture(S,e,x*o.l+.04,(x+f)*o.l-.04,z-p/2+.04,z+p/2-.04,7+i*13))});
    const co=cordeaux(S,p);
    return{boite:[U*o.l+.2,.35,n0*ec],plong:1,coupe:n=>co.coupe(o.rangs.map(([e,f,u],i)=>[-U/2*o.l,u*o.l,(i-(n0-1)/2)*ec,[f/u],u]),n),anime:k=>co.tombe(k),pousse:(q,k)=>C.forEach(c=>c.pousse(k)),q:['a']}},
  /* zones : [[plante, fraction, étape], …] ; la dernière est « le reste », vide au départ */
  terrain(S,o){const p=o.r?2.4:1.5,l=o.r?p*o.r:Math.min(8.6,o.asp*1.62),b=p/2-.05,[z1,z2,z3]=o.zones,a=z1[1],c=a+z2[1];planche(S,-l/2,0,l,p,c);
    const cu=(z,u,v,g)=>[z[2],culture(S,z[0],-l/2+l*u+.03,-l/2+l*v-.03,-b,b,g)],C=[cu(z1,0,a,5),cu(z2,a,c,9)],F=cu(z3,c,1,21),co=cordeaux(S,p);
    return{boite:[l+.2,o.r?.9:.5,p+.25],plong:o.r?1.05:.95,coupe:n=>co.coupe([[-l/2,l,0,[a,c],1]],n),anime:k=>co.tombe(k),pousse(q,k){C.forEach(([e,x])=>{if(e===q)x.pousse(k)});if(F[0]===q)F[1].pousse(k,true)}}},
  /* la tablette : la part de Tom, celle de Léa, le reste. Étapes : a (parts mangées), b (24 carrés) */
  tablette(S,o){const l=Math.min(8.6,o.asp*1.5),p=1.05,h=.2,x0=-l/2;S.add(boite(l+.5,.12,p+.42,BOIS,0,-.07,.06,.03));
    const bout=(u,v,c)=>{const g=new T.Group(),L=l*(v-u);g.add(boite(L-.012,h,p,mat(c,{roughness:.38}),0,h/2,0,.03));g.position.x=x0+l*(u+v)/2;S.add(g);return g};
    const tom=bout(0,1/3,'#8f4f22'),lea=bout(1/3,7/12,'#d9b878'),reste=bout(7/12,1,'#371709'),carres=new T.Group(),c=l/12;for(let i=7;i<12;i++)for(const z of[-1,1]){const m=boite(c-.05,h,p/2-.05,mat('#371709',{roughness:.38}),x0+c*(i+.5),h/2,z*p/4,.04),m2=boite(c*.62,.05,p*.3,mat('#45200f',{roughness:.38}),x0+c*(i+.5),h+.01,z*p/4,.02);carres.add(m,m2)}S.add(carres);
    [['Tom',1/6],['Léa',11/24]].forEach(([t,f])=>{const e=etiquette(t,.8);e.rotation.x=-.95;e.position.set(x0+l*f,.14,p/2+.17);S.add(e)});const co=cordeaux(S,p,h+.012);
    const part=(g,k,s)=>{g.visible=k<1;g.position.y=k*k*1.1;g.rotation.z=s*k*.35;g.scale.setScalar(1-k*.55)};
    return{boite:[l+.6,.5,p+.6],plong:.95,coupe:n=>co.coupe([[x0,l,0,[1/3,7/12],1]],n),anime:k=>co.tombe(k),pousse(q,k){if(q==='a'){part(tom,Math.min(1,k*1.8),1);part(lea,Math.max(0,Math.min(1,k*1.8-.8)),-1)}else{const e=k<=0?0:k*k*(3-2*k);reste.visible=e<=0;carres.visible=e>0;carres.children.forEach((m,i)=>{m.position.y=(i%2?h+.01:h/2)+Math.sin(Math.min(1,Math.max(0,e*1.6-Math.floor(i/4)*.12))*Math.PI)*.22})}},duree:1700}},
  /* le tissu, posé sur deux carrés d'un mètre de côté. Étape b : les morceaux d'un huitième de mètre carré */
  tissu(S){const u=2.2,L=5/3*u,W=3/4*u,x0=-u,z0=-u/2,bl=new T.MeshBasicMaterial({color:'#1d4023',toneMapped:false}),pl=(l,h,m,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(l,h).rotateX(-Math.PI/2),m);o.position.set(x,y,z);o.receiveShadow=true;S.add(o);return o};
    pl(2*u,u,mat('#c3dab0'),0,0,0);for(const x of[-u,0,u])pl(.035,u+.035,bl,x,.004,0);for(const z of[z0,-z0])pl(2*u+.035,.035,bl,0,.004,z);
    for(const x of[-u/2,u/2]){const e=etiquette('1 m²',.9,'#0000','#1d4023');e.rotation.x=-Math.PI/2;e.position.set(x,.006,u/2-.27);S.add(e)}
    const M=[],t=TISSU();for(let i=0;i<5;i++)for(let j=0;j<2;j++){const g=new T.PlaneGeometry(L/5,W/2,1,1).rotateX(-Math.PI/2),U=g.attributes.uv;for(let k=0;k<U.count;k++)U.setXY(k,(i+U.getX(k))*.62,(1-j+U.getY(k))*.7);const m=new T.Mesh(g,t);m.castShadow=m.receiveShadow=true;S.add(m);M.push([m,x0+L*(i+.5)/5,z0+W*(j+.5)/2,i-2,j-.5])}
    const g=new T.Group();S.add(g);const mm=(c,o=1)=>new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:o,depthTest:false}),mb=mm('#fff'),mg=mm('#4d5a48'),mj=mm(BLEU),mo=mm(ORANGE,.62);
    const tr=(l,h,m,x,z,o)=>{const q=new T.Mesh(new T.PlaneGeometry(l,h).rotateX(-Math.PI/2),m);q.position.set(x,.03,z);q.renderOrder=o;g.add(q)};
    return{boite:[2*u+.2,.05,u+.2],plong:1.25,coupe(n,m){g.traverse(q=>q.geometry&&q.geometry.dispose());g.clear();
      const vx=5/3*n,vz=3/4*m,ex=pile(vx),ez=pile(vz);
      if(n>1){if(!ex)tr(u/n,u,mo,x0+u*(Math.floor(vx)+.5)/n,0,3);for(let k=1;k<2*n;k++)if(k!==n||k<vx)tr(.022,u,k<vx?mb:mg,x0+u*k/n,0,5)}
      if(m>1){if(!ez)tr(2*u,u/m,mo,0,z0+u*(Math.floor(vz)+.5)/m,3);for(let k=1;k<m;k++)tr(2*u,.022,mb,0,z0+u*k/m,4),tr(2*u-L,.022,mg,x0+L+(2*u-L)/2,z0+u*k/m,5)}
      if(n>1&&ex)tr(.07,u+.1,mj,x0+L,0,8);if(m>1&&ez)tr(2*u+.1,.07,mj,0,z0+W,8)},anime(){},
      pousse(q,k){if(q!=='b')return;const e=k*k*(3-2*k);g.visible=k<=0;   /* une fois les morceaux découpés, les traits s'effacent */M.forEach(([m,x,z,a,b])=>m.position.set(x+a*.075*e+.15*e,.012+e*.05,z+b*.1*e+.05*e))}}},
  /* verres doseurs d'un litre. v : les deux quantités ; étape a : on les verse dans le troisième ; étape b (o.petits) : on remplit les petits verres */
  verres(S,o){const h=1.7,r=.42,P=o.petits||0,d=P?-1:0,X=[-1.75+d,-.15+d,2.05+d],V=[...o.v,0],XP=[...Array(P)].map((_,i)=>X[2]+1.05+i*.92),cap=o.cap||0;
    const vm=new T.MeshPhysicalMaterial({color:'#e6f5f2',transparent:true,opacity:.3,roughness:.04,clearcoat:1,side:T.DoubleSide,depthWrite:false}),liq=o.c.map(c=>mat(c,{roughness:.35})),G=[];
    S.add(boite(P?7:5.6,.16,1.7,BOIS,.1,-.09,0,.03));
    const recipient=(x,ht,l,plein)=>{const g=new T.Group();g.position.set(x,0,0);const v=new T.Mesh(new T.CylinderGeometry(r,r*.94,ht+(plein?.04:.18),64,1,true),vm);v.position.y=(ht+(plein?.04:.18))/2+.05;v.renderOrder=3;const f=new T.Mesh(new T.CylinderGeometry(r*.94,r*.94,.05,64),vm);f.position.y=.03;const b=new T.Mesh(new T.TorusGeometry(r,.018,10,64),mat('#cfe6e0',{roughness:.1}));b.rotation.x=Math.PI/2;b.position.y=ht+(plein?.09:.23);
      const m=new T.Mesh(new T.CylinderGeometry(r*.95,r*.92,1,64),l);m.castShadow=true;g.add(v,f,b,m);S.add(g);return{g,x,niveau(q){m.visible=q>.002;m.scale.y=Math.max(.001,q*h);m.position.y=.055+q*h/2}}};
    const N=X.map((x,i)=>{const n=recipient(x,h,liq[i]),e=etiquette(o.noms[i],1.05);e.position.set(x,-.13,.9);S.add(e);const gr=new T.Group();n.g.add(gr);G.push(gr);return n}),Q=XP.map(x=>recipient(x,cap*h,liq[2],1));
    const jet=new T.Mesh(new T.CylinderGeometry(.045,.035,1,16),liq[0]);jet.visible=false;S.add(jet);
    const signe=(t,x)=>{const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.fillStyle='#2b4a22';k.font='120px "Bree Serif",serif';k.textAlign='center';k.textBaseline='middle';k.fillText(t,64,70);const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({map:a,transparent:true,toneMapped:false}));m.position.set(x,.95,0);S.add(m)};signe('+',(X[0]+X[1])/2);signe('=',(X[1]+X[2])/2);
    /* graduations : trait foncé ; part entamée : bande orange cerclée ; niveau qui tombe juste : trait bleu tout autour */
    const arc=(e,a)=>new T.TorusGeometry(r+.008,e,6,32,Math.PI*a),tr=arc(.01,.36),tj=arc(.026,1),tb=arc(.014,1),uni=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),md=uni('#2b4a22'),mj=uni(BLEU),mc=uni('#d95f00'),mo=new T.MeshBasicMaterial({color:ORANGE,toneMapped:false,transparent:true,opacity:.62,depthWrite:false}),bande=new T.CylinderGeometry(r+.004,r+.004,1,48,1,true);let nb=1,niv=[...V];
    const gradue=()=>G.forEach((g,c)=>{g.clear();const v=niv[c]*nb,k0=Math.round(v),ok=nb>1&&k0>0&&pile(v),pose=(ge,m,y,a=0)=>{const q=new T.Mesh(ge,m);q.rotation.set(Math.PI/2,0,a);q.position.y=.055+y;q.renderOrder=5;g.add(q)};
      if(nb>1&&niv[c]>1e-6&&!ok){const m=new T.Mesh(bande,mo),b=Math.floor(v);m.scale.y=h/nb;m.position.y=.055+h*(b+.5)/nb;m.renderOrder=4;g.add(m);pose(tb,mc,h*b/nb);pose(tb,mc,h*(b+1)/nb)}
      for(let i=1;i<=nb;i++)ok&&i===k0?pose(tj,mj,h*i/nb):pose(tr,md,h*i/nb,Math.PI*.64)});
    const s=x=>x*x*(3-2*x),c01=x=>Math.max(0,Math.min(1,x)),A={a:0,b:0},T3=V[0]+V[1];
    /* le récipient n se lève, se penche au-dessus de x (hauteur y0 à y1) et se vide */
    const verse=(k,n,l,q0,q1,x,y0,y1,haut)=>{const f=c01((k-.3)/.45),d=c01((k-.75)/.25),a=s(c01(k/.3))*(1-s(d));n.g.position.set(n.x+(x-1.12-n.x)*a,a*haut,0);n.g.rotation.z=-1.25*Math.min(s(c01((k-.22)/.16)),1-s(d));n.niveau(q0+(q1-q0)*f);jet.material=l;jet.visible=f>0&&f<1;const y=.06+h*(y0+(y1-y0)*f),t=haut+.72;if(jet.visible){jet.position.set(x-.12,(y+t)/2,0);jet.scale.y=t-y}return f};
    const montre=w=>{if(w.some((x,i)=>x!==niv[i])){niv=[...w];gradue()}},pose=()=>{const w=A.b?[0,0,T3-P*cap]:A.a?[0,0,T3]:V;N.forEach((n,i)=>{n.niveau(w[i]);n.g.position.set(n.x,0,0);n.g.rotation.z=0});Q.forEach(q=>{q.g.visible=!!A.b;q.niveau(A.b?cap:0)});jet.visible=false;montre(w)};
    const melange=k=>{const f=verse(c01(k*2),N[0],liq[0],V[0],0,X[2],0,V[0],1.36);let g=0;if(k>.5)g=verse(k*2-1,N[1],liq[1],V[1],0,X[2],V[0],T3,1.36);N[2].niveau(V[0]*f+V[1]*g)};
    const sert=k=>{Q.forEach((q,i)=>{q.g.visible=true;const u=c01(k*P-i);if(u>0||!i)q.niveau(cap*c01((u-.3)/.45))});const i=Math.min(P-1,Math.floor(k*P));verse(k*P-i,N[2],liq[2],T3-i*cap,T3-(i+1)*cap,XP[i],0,cap,.35+.6*0)};
    let seul=0;
    return{boite:[P?7.1:5.7,3.5,.5],plong:.05,centre:1.5,coupe(n){nb=n;gradue()},anime(){},duree:5200,
      pousse(q,k){if(k<=0||k>=1){A[q]=k>=1?1:0;seul=0;pose();return}montre([0,0,0]);if(q==='a')return melange(k);if(!A.a&&!seul)seul=1;if(seul&&k<.5)return melange(k*2);if(seul&&seul<2){seul=2;N.slice(0,2).forEach(n=>{n.niveau(0);n.g.position.set(n.x,0,0);n.g.rotation.z=0})}sert(seul?k*2-1:k)}}},
};
window.Jardin=function(cv,nom,o={}){
  let S,cam,s,so,n=[1,1],etat={},t0=0,pret=null,file=Promise.resolve();const moi={};
  const cadre=()=>{const w=cv.clientWidth||900,h=cv.clientHeight||200,d=Math.min(2,devicePixelRatio||1),l=Math.floor(w*d),u=Math.floor(h*d);if(cam.fait&&cv.width===l&&cv.height===u)return false;cam.fait=1;cv.width=l;cv.height=u;const[bx,by,bz]=s.boite,a=s.plong,H=by*Math.cos(a)+bz*Math.sin(a),e=Math.max(bx/w,H/h)*1.03,D=25;cam.left=-w*e/2;cam.right=w*e/2;cam.top=h*e/2;cam.bottom=-h*e/2;const y=s.centre||0.05;cam.position.set(0,y+Math.sin(a)*D,Math.cos(a)*D);cam.lookAt(0,y,0);cam.updateProjectionMatrix();return true};
  const ombre=()=>{so.shadow.needsUpdate=true};   /* les ombres ne sont recalculées que si une plante, un verre… bouge */
  moi.dessine=()=>{if(S&&cam)dessine(cv,S,cam)};
  /* une animation à la fois par scène */
  const joue=(ms,f)=>file=file.then(()=>anime(cv,S,cam,ms,f)).catch(()=>{});
  const construit=async env=>{await Promise.all([charge('bois'),charge('terre'),nom==='tissu'&&charge('tissu')]);
    if(!BOIS){BOIS=mat('#fff',{map:tex('bois',1,1),roughness:.75});TISSU=()=>mat('#fff',{map:tex('tissu',1,1),roughness:.95,side:T.DoubleSide});TERRE=(l,p)=>mat('#fff',{map:tex('terre',l/1.6,p/1.6),roughness:1})}
    const Z=new T.Scene();Z.environment=env;Z.environmentIntensity=.75;so=new T.DirectionalLight('#fff0d0',2.6);so.position.set(-3.5,6,3.2);so.castShadow=true;so.shadow.mapSize.set(2048,1024);Object.assign(so.shadow.camera,{left:-6,right:6,top:3.5,bottom:-3.5,near:.5,far:16});so.shadow.bias=-.0006;so.shadow.normalBias=.015;so.shadow.autoUpdate=false;Z.add(so,so.target);
    const sol=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.22}));sol.rotation.x=-Math.PI/2;sol.position.y=-.165;sol.receiveShadow=true;Z.add(sol);
    cam=new T.OrthographicCamera(-1,1,1,-1,1,60);s=SC[nom](Z,{...o,asp:(cv.clientWidth||900)/(cv.clientHeight||200)});
    await compile(Z,cam);S=Z;for(const q of o.q||['a'])s.pousse(q,etat[q]?1:0);s.coupe(...n);s.anime(1);cadre();ombre();moi.dessine();new ResizeObserver(()=>{if(cadre())moi.dessine()}).observe(cv)};
  moi.monte=()=>pret||=prepare(.82,construit);
  moi.coupe=k=>{n=k;if(!S)return;const m=++t0;s.coupe(...n);return joue(420,u=>{if(m===t0)s.anime(u)})};
  moi.juste=k=>LIM[nom](o).flatMap((L,i)=>L.map(f=>pile(f*k[i])));
  moi.pousse=(q,oui,direct)=>{etat[q]=oui;if(!S)return;if(!oui||direct){file=file.then(()=>{s.pousse(q,etat[q]?1:0);ombre();moi.dessine()});return}return joue(s.duree||1900,k=>{s.pousse(q,k);ombre()})};
  moi.prete=()=>!!S;
  return moi};
