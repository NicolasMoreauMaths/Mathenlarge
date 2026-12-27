// Le train de la Compagnie Vesper : une locomotive, son tender, un wagon plat. On le conduit : la vapeur dans le sens de la marche, le frein dans l'autre.
// Il suit la voie de contenu/voyages/<lieu>.json (un point tous les demi-mètres) ; chaque véhicule prend le cap de la voie sous ses roues (32 vues, outils/objets_train.py).
// La cabine est ouverte : on y voit qui conduit. « L'avant » est ce qui, de la locomotive, passe devant les passagers.
// Sur le compteur et le plan, un mètre du jeu compte pour V.echelle mètres.
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {$,el} from './interface.js';import {chose} from './voyage.js';
export const VMAX=5.2,LENT=2.4;
const PI=Math.PI,doux=t=>t*t*(3-2*t),RAIL=.2,ECART=4.25,BOGIE=1.15;
export async function train(J,e,V,{s=30,caisses=0}={}){
  const M=J.M,P=e.P,O=await J.lire('voyages/train'),k=P.k,[iL,iA,iT,iW]=await Promise.all([['loco','loco'],['loco_avant','loco_avant'],['tender','tender'],['wagon','wagon']].map(([n,m])=>chose(e,n,O[m]))),tF=await T.Assets.load('images/effets/fumee.webp');
  const L=V.voie,PAS=.5,FIN=(L.length-1)*PAS,pt=s=>{const q=Math.max(0,Math.min(L.length-1.001,s/PAS)),i=Math.floor(q),f=q-i,a=L[i],b=L[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
  const haut=s=>RAIL+(V.pont?.3*Math.max(0,Math.min(1,(s-V.pont[0]+1.5)/1.5,(V.pont[1]+1.5-s)/1.5)):0);
  const R={s,v:0,cmd:0,arrete:true,passagers:[],caisses,t:0,exces:0,souffle:0,zone:null,vu:null,butee:null,pente:0,auto:null,e,V};
  const VEH=[{o:iL,d:0,nom:'loco'},{o:iT,d:-ECART,nom:'tender'},{o:iW,d:-2*ECART,nom:'wagon'}];
  const placer=q=>{const a=pt(R.s+q.d+BOGIE),b=pt(R.s+q.d-BOGIE);q.x=(a[0]+b[0])/2;q.y=(a[1]+b[1])/2;q.cap=Math.atan2(a[1]-b[1],a[0]-b[0]);q.z=haut(R.s+q.d)};
  const vue=(q,m)=>((Math.round(q.cap/(2*PI/m.n))%m.n)+m.n)%m.n;
  // les caisses du wagon (elles glissent si l'on prend une courbe trop vite)
  const LOGE=[[.9,.36],[.9,-.36],[.05,0]],iC=await Promise.all(LOGE.map(()=>e.objet('images/objets/caisse5.webp',0,0,.78,{pied:.9,visible:false})));
  // --- la fumée de la cheminée ---
  const bouffees=Array.from({length:22},()=>{const s=P.lueur(tF,0,0,k,0xf4f1ea,0,'normal');s.zIndex=3200;return{s,t:9,vie:1}});
  const fumer=(force)=>{const b=bouffees.find(q=>q.t>=q.vie);if(!b)return;const q=VEH[0],c=Math.cos(q.cap),si=Math.sin(q.cap);Object.assign(b,{t:0,vie:1.5+Math.random()*.8,x:q.x+c*1.58,y:q.y+si*1.58,z:q.z+2.5,vx:-c*R.v*.25+(Math.random()-.5)*.3,vy:-si*R.v*.25+(Math.random()-.5)*.3,r:.5+force*.5,a:.34+force*.3})};
  const fumee=dt=>{for(const b of bouffees){if(b.t>=b.vie){b.s.visible=false;continue}b.t+=dt;const f=b.t/b.vie;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=dt*(1.5-f*.7);b.s.visible=true;b.s.position.set(P.X(b.x),P.Y(b.y,b.z));const r=b.r*(1+f*2.2)*k;b.s.width=b.s.height=r;b.s.rotation+=dt*.4;b.s.alpha=b.a*(1-f)**1.3}};
  // --- les cadrans, en bas de l'écran : l'allure (la zone verte : « lent »), le compteur de mètres, la montée ---
  $('#cadrans')?.remove();const hud=el('<div id="cadrans" hidden><div class="allure5"><i class="lent5">'+(V.lent||'LENT')+'</i><img src="images/objets/manometre.webp" alt="" draggable="false"><img class="aig5" src="images/objets/aiguille_mano.webp" alt="" draggable="false"></div><div class="compteur5" hidden><b>0</b><span>m</span><small></small></div><div class="montee5" hidden><b>0</b><span>m</span><small></small></div></div>');document.body.append(hud);
  const aig=hud.querySelector('.aig5'),cpt=hud.querySelector('.compteur5'),mon=hud.querySelector('.montee5');
  R.cadrans=on=>{hud.hidden=!on};R.compter=(s0,nom='')=>{R.s0=s0;cpt.hidden=s0==null;cpt.querySelector('small').textContent=nom;R.vu=null};R.monter_=(s0,pc,nom='')=>{R.m0=s0;R.pc=pc;mon.hidden=s0==null;mon.querySelector('small').textContent=nom};
  Object.defineProperty(R,'metres',{get:()=>R.s0==null?0:Math.max(0,Math.round((R.s-R.s0)*V.echelle))});
  const afficher=()=>{aig.style.rotate=`${-120+240*Math.min(1.08,Math.abs(R.v)/VMAX)}deg`;hud.classList.toggle('vite5',!!R.zone&&R.v>R.zone.v+.15);hud.classList.toggle('zone5',!!R.zone||(V.limites||[]).some(z=>R.s>z.de-5&&R.s<=z.a));if(R.s0!=null){const n=R.metres;if(n!==R.vu){R.vu=n;cpt.querySelector('b').textContent=n}}if(R.m0!=null)mon.querySelector('b').textContent=(''+Math.round(Math.max(0,R.s-R.m0)*V.echelle*R.pc)/100).replace('.',',')};
  // --- le dessin ---
  const dessiner=()=>{for(const q of VEH)placer(q);const[l,t,w]=VEH;{const X=VEH.map(q=>q.x),Y=VEH.map(q=>q.y);R.mur.r=[Math.min(...X)-1.15,Math.min(...Y)-.55,Math.max(...X)+1.15,Math.max(...Y)+.45]}
    for(const p of R.passagers){const q=VEH.find(v=>v.nom==p.sur),c=Math.cos(q.cap),si=Math.sin(q.cap),a=p.a;a.poser(q.x+p.u*c-p.v*si,q.y+p.u*si+p.v*c,q.z+p.z);a.px=a.x;a.py=a.y;a.sol=q.z+p.z;if(p.face!=null)a.vise=p.face;else a.vers(a.x+c*3,a.y+si*3)}
    t.o.poser(t.x,t.y,t.z+O.tender.base,vue(t,O.tender));w.o.poser(w.x,w.y,w.z+O.wagon.base,vue(w,O.wagon));const i=vue(l,O.loco);l.o.poser(l.x,l.y,l.z+O.loco.base,i);iA.poser(l.x,l.y,l.z+O.loco.base,i);
    // qui est dans la cabine passe entre la locomotive et son avant
    const cab=R.passagers.filter(p=>p.sur=='loco').map(p=>100+(P.K.nord-p.a.y)*10);if(cab.length){l.o.m.zIndex=Math.min(l.o.m.zIndex,...cab)-.06;iA.m.zIndex=Math.max(l.o.m.zIndex,...cab)+.12;iA.m.visible=true}else iA.m.visible=false;
    const c=Math.cos(w.cap),si=Math.sin(w.cap);iC.forEach((o,j)=>{o.m.visible=j<R.caisses;if(j>=R.caisses)return;const[u,v]=LOGE[j],x=w.x+u*c-v*si,y=w.y+u*si+v*c;o.x=x;o.y=y;o.m.u.uRect.set([P.X(x)-o.l*k/2,P.Y(y,w.z+.72)-o.haut*k*o.pied,o.l*k,o.haut*k]);o.m.u.uPied=P.profondeur(w.y);o.m.zIndex=100+(P.K.nord-y)*10+.2;const tt=e.teinte(x,y);o.m.u.uTeinte.set([tt[0],tt[1],tt[2],1])})};
  // --- le mouvement ---
  R.maj=dt=>{R.t+=dt;let c=R.cmd;R.cmd=0;const Z=V.rampe;R.pente=Z&&R.s>=Z.de&&R.s<=Z.a?1:0;R.repos=R.v<.02&&!R.auto&&!R.arrete&&!c?(R.repos||0)+dt:0;
    if(R.auto){const A=R.auto,d=A.s-R.s,sens=Math.sign(d)||1,vm=Math.min(A.v,Math.sqrt(2*1.3*Math.abs(d))+.12);R.v+=(sens*vm-R.v)*Math.min(1,dt*3);if(Math.abs(d)<.06){R.s=A.s;R.v=0;R.auto=null;A.fait()}}
    else if(R.arrete)R.v=0;
    else{const ouvre=c>0?1:0,serre=c<0?1:0;let a=ouvre*1.15*(1-R.v/VMAX)-serre*2.7-.035*R.v-(R.v>0?.04:0)-R.pente*(ouvre?.55:.9);R.v=Math.max(0,R.v+a*dt);
      if(R.butee!=null){const d=R.butee-R.s;if(d<6)R.v=Math.min(R.v,Math.max(0,d)*.55+.05);if(d<.15){R.v=0;const f=R.surCale;R.surCale=null;f?.()}}
      R.souffle-=dt*(ouvre?1.2+R.v*1.1:.35+R.v*.25);if(R.souffle<0){R.souffle=1;fumer(ouvre);if(ouvre&&R.v<VMAX*.97)Sons.bruit('pas',.1+.1*ouvre,.5+R.v*.06)}
      if(serre&&R.v>.4&&Math.random()<dt*5)Sons.bruit('vent',.05,2.4)}
    R.s=Math.max(BOGIE+2*ECART+.5,Math.min(FIN-BOGIE-.5,R.s+R.v*dt));
    // les courbes et le viaduc : au-dessus de l'allure « lent », le wagon tangue
    R.zone=(V.limites||[]).find(z=>R.s>=z.de&&R.s<=z.a)||null;if(R.zone&&!R.auto&&R.v>R.zone.v+.35){R.exces+=dt;if(R.exces>.7&&!R.zone.fait){R.zone.fait=true;R.surExces?.(R.zone)}}else R.exces=Math.max(0,R.exces-dt*2);
    dessiner();fumee(dt);afficher();if(R.pilote){const q=VEH[0];M.regard=[Math.cos(q.cap)*R.v*.75,Math.sin(q.cap)*R.v*.75]}
    if(R.attente?.si()){const a=R.attente;R.attente=null;a.fait()}};
  R.aller=(s,v=2.2)=>new Promise(fait=>{R.arrete=false;R.auto={s,v,fait}});
  R.jusqua=si=>new Promise(fait=>{R.attente={si,fait}});
  R.siffler=()=>{Sons.bruit('vent',.5,2.9);for(let i=0;i<4;i++)fumer(1)};
  R.monter=(a,sur,u,v,z,face=null)=>{R.passagers=R.passagers.filter(p=>p.a!==a);R.passagers.push({a,sur,u,v,z,face});a.route=null;a.occupe=true;a.jouer(a.repos||'Idle');dessiner()};
  const bond=(a,de,vers,z0,z1,ms=430)=>new Promise(r=>{if(window.jeu?.sauter)ms=30;const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms),q=doux(t);a.poser(de[0]+(vers[0]-de[0])*q,de[1]+(vers[1]-de[1])*q,z0+(z1-z0)*q+.4*Math.sin(t*PI));a.px=a.x;a.py=a.y;a.sol=z0+(z1-z0)*q;t<1?requestAnimationFrame(pas):r()};a.vers(...vers);pas()});
  R.sauter=async(a,sur,u,v,z,face=null)=>{const q=VEH.find(x=>x.nom==sur),c=Math.cos(q.cap),si=Math.sin(q.cap);a.occupe=true;a.route=null;Sons.bruit('pas',.3);await bond(a,[a.x,a.y],[q.x+u*c-v*si,q.y+u*si+v*c],a.z||0,q.z+z);R.monter(a,sur,u,v,z,face)};
  R.quitter=async(a,vers)=>{const z=a.sol||0;R.passagers=R.passagers.filter(p=>p.a!==a);Sons.bruit('pas',.3);await bond(a,[a.x,a.y],vers,z,0);a.poser(vers[0],vers[1]);a.sol=0;a.px=a.x;a.py=a.y;a.occupe=false;a.jouer(a.repos||'Idle');dessiner()};
  R.descendre=(a,vers)=>{R.passagers=R.passagers.filter(p=>p.a!==a);if(vers){a.poser(vers[0],vers[1]);a.px=a.x;a.py=a.y}a.sol=0;a.occupe=false;dessiner()};
  // On tient le régulateur : la commande va dans le sens de la marche (vapeur) ou contre (frein).
  R.piloter=on=>{R.pilote=on?M.heros:null;R.arrete=!on;J.pilote=on?(dt,dir,suit)=>{const r=window.jeu?.robot,q=VEH[0],c=Math.cos(q.cap),si=Math.sin(q.cap);if(r!=null){R.cmd=r;return}let p=0;if(dir)p=dir[0]*c+dir[1]*si;else if(suit){const dx=suit[0]-q.x,dy=suit[1]-q.y;if(Math.hypot(dx,dy)>.8)p=(dx*c+dy*si)/Math.hypot(dx,dy)}R.cmd=p>.25?1:p<-.25?-1:0}:null;M.large=on?1.2:false;R.cadrans(true);if(!on)M.regard=null};
  R.loco=VEH[0];R.veh=VEH;R.pt=pt;R.mur={on:true,r:[0,0,0,0]};e.bloque.push(R.mur);
  R.retirer=()=>{if(R.fini)return;R.fini=true;{const i=e.bloque.indexOf(R.mur);if(i>=0)e.bloque.splice(i,1)}e.maj_=e.maj_.filter(f=>f!==R.maj);for(const o of[iL,iA,iT,iW]){const s=o.m.shader;o.m.destroy();s?.destroy()}for(const o of iC){const i=e.choses.indexOf(o);if(i>=0)e.choses.splice(i,1);o.m.destroy()}for(const b of bouffees)b.s.destroy();hud.remove();if(J.pilote)R.piloter(false);M.large=false;if(window.jeu)delete window.jeu.train};
  e.maj_.push(R.maj);dessiner();if(window.jeu)window.jeu.train=R;return R}
