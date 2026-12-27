// Le voyage du chapitre 5 : de Halle-Grain à Montrempart par le chemin de fer de la Compagnie Vesper. Ce qui se dit et se règle est dans contenu/voyage5.json ; ici, le déroulé.
// Au chapitre 3, on posait les rails ; deux semaines et une première neige plus tard, la ligne est ouverte. On conduit la Bleue soi-même.
//  5_gare  : la halte de Halle-Grain, la feuille de marche du chef de gare (durées et horaires), on monte dans la cabine
//  5_ligne : le viaduc de la Vive et la grande courbe (aiguille dans le vert, sinon une caisse tombe), jusqu'à la halte du Col
//  5_col   : la planche du garde (4 %, c'est 4 m pour 100 m), le panier, les pelletées, la rampe : trop peu de feu, la Bleue cale et redescend
//  5_brume : en haut, la brume ; le plan de la ligne (1 cm pour 20 m), puis l'arrêt au compteur devant le quai de Montrempart
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {UI,attendre,typo} from './interface.js';import {train} from './train.js';import {horaires,pente,foyer,plan} from './gare.js';
export async function voyage5(J){
const{M,S,aller}=J,C=await J.lire('voyage5'),O=C.objectifs,A=C.agir,scene=(n,v)=>UI.scene(C.scenes[n],v),bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,note=k=>UI.note(...C.notes[k],7500);
const placer=(a,[x,y],dir)=>{if(!a)return;a.route=null;a.poser(x,y);a.px=x;a.py=y;a.sol=0;if(dir!=null)a.dir=a.vise=dir};
const tours={},avant=J.causer;J.causer=async(k,a)=>{const L=C.causeries[k];if(!L||M.ici!='ligne5')return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%L.length;await UI.scene(L[i])};
let R=null;const CAB=[-1.12,.3,.84],WAGON=[-.75,0,.69],TENDER=[.15,0,1.62];
// --- ce que l'on ajoute au lieu : les bornes de la voie, la brume du haut de la rampe ---
J.crochets.ligne5=async e=>{const V=e.voyage=await J.lire('voyages/ligne5'),P=e.P,f=await T.Assets.load('images/effets/fumee.webp');
  for(const q of V.bornes)await e.objet(`images/objets/borne_${q.nom}.webp`,q.ou[0],q.ou[1],.95,{pied:.95});
  // La brume de Montrempart : un voile qui ne laisse voir que la Bleue. Quatre pans pleins autour d'un trou ; des halos posés sur le bord du trou le fondent ; un peu de fumée y passe.
  const TEINTE=0xe9eef7,RX=4.7,RY=3.5,B=e.brume={k:S.etape=='5_brume'?1:0,cible:S.etape=='5_brume'?1:0},h0=await T.Assets.load('images/effets/halo.webp');
  const pans=[0,1,2,3].map(()=>{const pan=new T.Graphics().rect(0,0,100,100).fill(TEINTE);pan.zIndex=3290;pan.visible=false;P.monde.addChild(pan);return pan}),L=[],N=40,tour=2*(2*RX+2*RY);
  for(let i=0;i<N;i++){let u=i/N*tour,x,y;if(u<2*RX){x=-RX+u;y=-RY}else if(u<2*RX+2*RY){x=RX;y=-RY+u-2*RX}else if(u<4*RX+2*RY){x=RX-(u-2*RX-2*RY);y=RY}else{x=-RX;y=RY-(u-4*RX-2*RY)}const s=P.lueur(h0,0,0,P.k*5,TEINTE,0,'normal');s.zIndex=3291;L.push({s,x,y,p:i*1.7})}
  for(let i=0;i<7;i++){const s=P.lueur(f,0,0,P.k*(3.4+Math.random()*2),TEINTE,0,'normal');s.zIndex=3292;L.push({s,f:1,a:Math.random()*6.283,r:.72+Math.random()*.2,p:Math.random()*7,t:(i%2?1:-1)*(.05+Math.random()*.06)})}
  let t=0;e.maj_.push(dt=>{t+=dt;B.k+=(B.cible-B.k)*Math.min(1,dt*(B.cible?.9:.5));const vu=B.k>.01;for(const pan of pans)pan.visible=vu;for(const q of L)q.s.visible=vu;if(!vu)return;
    const c=R&&R.e===e&&!R.fini?R.loco:M.heros,k=P.k,X=P.X(c.x),Y=P.Y(c.y,1.1),rx=RX*k,ry=RY*k,G=70*k,a=Math.min(1,B.k*1.06);
    pans[0].position.set(X-G,Y-G);pans[0].scale.set(2*G/100,(G-ry)/100);pans[1].position.set(X-G,Y+ry);pans[1].scale.set(2*G/100,(G-ry)/100);pans[2].position.set(X-G,Y-ry);pans[2].scale.set((G-rx)/100,2*ry/100);pans[3].position.set(X+rx,Y-ry);pans[3].scale.set((G-rx)/100,2*ry/100);for(const pan of pans)pan.alpha=a;
    for(const q of L){if(q.f){const an=q.a+t*q.t;q.s.position.set(X+Math.cos(an)*rx*q.r,Y+Math.sin(an)*ry*q.r);q.s.rotation+=dt*q.t;q.s.alpha=.5*B.k}else{q.s.position.set(X+q.x*k+Math.sin(t*.5+q.p)*.18*k,Y+q.y*k+Math.cos(t*.4+q.p)*.18*k);q.s.alpha=a}}})};
// --- le train ---
// On pose la Bleue à l'abscisse s ; qui est « à bord » y est déjà installé.
async function rame(s,{bord=true,ou=null}={}){if(M.ici!='ligne5'){const V0=await J.lire('voyages/ligne5'),p=ou||V0.voie[Math.round(s*2)];await J.entrer('ligne5',ou||[p[0],p[1]+2.4],0)}const e=M.e,V=e.voyage,g=e.vie.gens;
  if(!R||R.e!==e||R.fini){R?.retirer();R=await train(J,e,V,{s,caisses:S.caisses??3})}else{R.s=s;R.v=0;R.auto=null}R.arrete=true;R.butee=null;R.surCale=null;
  R.monter(g.bertille,'loco',CAB[0],-CAB[1],CAB[2]);if(g.tison)R.monter(g.tison,'tender',...TENDER);if(bord){R.monter(M.heros,'loco',...CAB);if(g.ancien)R.monter(g.ancien,'wagon',...WAGON)}R.cadrans(bord);return R}
const conduire=o=>{UI.objectif(o);J.muet=true;R.piloter(true);J.jouer(true)},lacher=()=>{R.piloter(false);R.arrete=true;J.jouer(false)};
const pause=async f=>{const a=R.arrete,p=R.pilote;R.arrete=true;J.jouer(false);await f();R.arrete=a;if(p)J.jouer(true)};
// Dans une courbe prise trop vite, une caisse glisse du wagon (une seule : il en restera toujours deux).
const perdre=async()=>{if(R.caisses<3)return;R.caisses=2;S.caisses=2;const e=M.e,w=R.veh[2],c=Math.cos(w.cap),si=Math.sin(w.cap),o=await e.objet('images/objets/caisse5.webp',w.x,w.y,.78,{pied:.9}),x0=w.x,y0=w.y,x1=w.x+si*2.6-c*1.2,y1=w.y-c*2.6-si*1.2,t0=performance.now();bruit('coup',.5,.7);
  const f=()=>{const t=Math.min(1,(performance.now()-t0)/650);o.poser(x0+(x1-x0)*t,y0+(y1-y0)*t);o.m.u.uPied=e.P.profondeur(o.y);o.m.zIndex=100+(e.P.K.nord-o.y)*10;if(t<1)requestAnimationFrame(f)};f();await pause(async()=>{await attendre(800);await scene('caisse')})};

// 1. La halte de Halle-Grain
async function gare(){J.muet=false;const V0=await J.lire('voyages/ligne5'),H=V0.haltes.halle;await rame(H.s,{bord:false,ou:[-33.6,-7.7]});const e=M.e,g=e.vie.gens,h=M.heros,w=g.ancien;S.caisses=3;R.caisses=3;
  M.cadrer({x:-26,y:-9.6,m:17});await attendre(vite()?10:900);await scene('gare');M.cadrer(null);
  await aller({a:g.hippolyte,z:2,r:2.2,texte:A.hippolyte},O.hippolyte);const c=g.hippolyte;c.occupe=true;c.vers(h.x,h.y);h.vers(c.x,c.y);await scene('hippolyte');if(!vite())await horaires(C.horaires);await scene('hippolyte_fin');c.occupe=false;
  const q=R.loco,pied=[q.x-1.1,q.y+2.0];await aller({x:pied[0],y:pied[1],z:1.9,r:1.8,texte:A.monter},O.monter);if(w){w.occupe=true;await R.sauter(w,'wagon',...WAGON)}await R.sauter(h,'loco',...CAB);R.cadrans(true);S.train=1}
// 2. De Halle-Grain au Col
async function ligne(){const V0=await J.lire('voyages/ligne5'),H=V0.haltes;await rame(R&&M.ici=='ligne5'?R.s:H.halle.s);const V=R.V;await scene('depart');R.siffler();note('vapeur');setTimeout(()=>{if(R?.pilote)note('lent')},9000);
  R.surExces=()=>perdre();R.butee=H.col.s+.6;const arrive=new Promise(r=>R.surCale=r);conduire(O.col);
  R.jusqua(()=>R.s>V.pont[0]-7).then(()=>R?.pilote&&note('viaduc'));R.jusqua(()=>R.s>H.col.s-24).then(()=>R?.pilote&&note('halte'));
  await arrive;R.butee=null;R.surExces=null;lacher();await R.aller(H.col.s,1);R.arrete=true;bruit('vent',.4,1.6);S.train=2}
// 3. La halte du Col et la rampe
async function col(){const V0=await J.lire('voyages/ligne5'),H=V0.haltes.col,Z=V0.rampe;await rame(H.s);const e=M.e,V=R.V,g=e.vie.gens,h=M.heros,m=g.mathurin;J.muet=false;
  if(!S.pente){await scene('col');await R.quitter(h,H.quai);await aller({a:m,z:2,r:2.2,texte:A.mathurin},O.mathurin);m.occupe=true;m.vers(h.x,h.y);h.vers(m.x,m.y);M.cadrer({x:H.quai[0],y:H.quai[1]+.6,m:12});await scene('mathurin');if(!vite())await pente(C.pente);
    if(S.panier==null){await scene('panier');const K=C.choix.panier,r=t=>typo(UI.remplir(t));S.panier=vite()?1:await UI.confirmer(`<div class="carte choix_vie"><h2>${r(K.titre)}</h2><p>${r(K.texte)}</p></div>`,[[r(K.oui),1],[r(K.non),0]]);await scene(S.panier?'panier_oui':'panier_non')}
    m.occupe=false;M.cadrer(null);S.pente=1;J.garder();const q=R.loco;await aller({x:q.x-1.1,y:q.y+1.9,z:1.9,r:1.8,texte:A.remonter},O.remonter);await R.sauter(h,'loco',...CAB)}
  // le foyer, puis la rampe : tant que le compte n'est pas bon, on redescend au Col
  for(;;){const r=vite()?{ok:true,n:1,N:1}:await foyer(C.pente,S.foyer||0,Z.m*Z.pour_cent/100);
    if(r.n>r.N){for(let i=0;i<5;i++){R.siffler();await attendre(160)}await scene('soupape');S.foyer=(S.foyer||0)+1;J.garder();continue}
    if(r.ok)await scene('col_fin');R.siffler();R.compter(Z.de,'rampe');R.monter_(Z.de,Z.pour_cent,'montée');const haut=Z.a-2;R.butee=r.ok?null:Z.de+(Z.a-Z.de)*r.n/r.N;const cale=new Promise(f=>R.surCale=()=>f(1));conduire(O.rampe);
    const fin=await Promise.race([cale,R.jusqua(()=>R.s>=haut).then(()=>0)]);R.surCale=null;R.butee=null;
    if(!fin){R.compter(null);R.monter_(null);break}
    lacher();await attendre(vite()?10:900);await scene('cale');M.regard=null;await R.aller(H.s,2.4);R.arrete=true;R.compter(null);R.monter_(null);S.foyer=(S.foyer||0)+1;J.garder()}
  S.train=3}
// 4. La brume, le plan, l'arrêt au compteur
async function brume(){const V0=await J.lire('voyages/ligne5'),Q=V0.haltes.mont,B=V0.bornes;if(!R||M.ici!='ligne5'||R.fini)await rame(V0.rampe.a-2);const e=M.e,V=R.V,g=e.vie.gens,h=M.heros,w=g.ancien;e.brume.cible=1;
  const ordre=[1,2,0];let b=B[ordre[(S.borne||0)%3]];
  if(R.s<b.s-.5&&!S.brume){R.butee=b.s;const la=new Promise(f=>R.surCale=f);conduire(O.rampe);await la;R.butee=null;lacher();await scene('brume');S.brume=1;J.garder()}
  for(;;){b=B[ordre[(S.borne||0)%3]];if(Math.abs(R.s-b.s)>.1){M.regard=null;await R.aller(b.s,R.s>b.s?3.2:1.6);R.arrete=true}
    const r=vite()?{ok:true}:await plan(C.plan,V,b);if(!r.ok){S.borne=(S.borne||0)+1;J.garder();continue}
    R.compter(b.s,UI.remplir(C.plan.borne,{b:b.nom}));note('compteur');R.butee=V.fin;let mur=false;R.surCale=()=>{mur=true};conduire(O.borne);
    if(vite())await R.aller(Q.s,3);else await R.jusqua(()=>mur||(R.s>b.s+2&&R.repos>.8));R.surCale=null;R.butee=null;lacher();const x=R.metres;
    if(Math.abs(R.s-Q.s)<=1.3)break;await scene(R.s<Q.s?'court':'long',{x});R.compter(null);S.borne=(S.borne||0)+1;J.garder()}
  // la brume se lève
  e.brume.cible=0;bruit('juste',.5);M.cadrer({x:Q.quai[0],y:Q.quai[1]+1.4,m:17});await attendre(vite()?10:2200);await scene('arrivee');await scene(R.caisses>=3?'arrivee_3':'arrivee_2');R.compter(null);R.cadrans(false);
  await R.quitter(h,[R.loco.x-.6,Q.quai[1]+.1]);if(w){await R.quitter(w,[R.veh[2].x,Q.quai[1]+.2]);w.occupe=false}if(g.tison){await R.quitter(g.tison,[R.veh[1].x,Q.quai[1]-.1]);g.tison.occupe=false}
  if(S.panier)await scene('honorine');await scene('montrempart');M.cadrer(null);J.muet=false;await aller({x:25.9,y:17.6,z:2.4,r:1.3,texte:A.porte},O.porte);R.retirer();R=null}
const E=[['5_gare',gare],['5_ligne',ligne],['5_col',col],['5_brume',brume]];
return{C,E,oublier:()=>{for(const k of['train','caisses','pente','panier','foyer','borne','brume'])delete S[k];R?.retirer();R=null;J.oublier('ligne5')}}}
