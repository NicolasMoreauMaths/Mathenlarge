// Le voyage des toits (chapitre 5, côté Naël) : de la ruelle aux archives de Midi par les toits de Zénith. Ce qui se dit et se règle est dans contenu/toits5.json ; ici, le déroulé.
// Soixante ans après le train de Céleste, la ligne de Montrempart est un viaduc mort au-dessus de la ville. Les rues sont barrées : on passe par en haut.
//  5_toits    : le monte-charge de la ruelle (une charge pile, les deux sacs à ajouter, le sac qui manque) ; le plateau monte pour de bon, en trois fois
//  5_perches  : le camp des Perchés ; Sidoine donne le colis de graines
//  5_cable    : l'échelle de la tour de l'eau, le lance-câble, le frein de la poulie (les sacs et le colis partent vraiment), puis on se lance au-dessus de l'avenue
//  5_panneaux : les panneaux de Tonin (aires), pour donner du courant au pont roulant
//  5_bleue    : la vieille ligne ; l'épave de la Bleue, ce qu'il reste du voyage de Céleste, la manivelle
//  5_pont     : le pont roulant sort au-dessus de la brèche ; la porte des archives
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {UI,attendre} from './interface.js';import {Ecran} from './ecran.js';import {cote} from './cote.js';import {equilibre,palier,manque,para,tri,champ,frein} from './perches.js';
export async function voyageToits(J){
const{M,S,aller}=J,C=await J.lire('toits5'),V=await J.lire('voyages/toits5'),O=C.objectifs,A=C.agir,OB='images/objets/',PI=Math.PI;
const scene=(n,v)=>UI.scene(C.scenes[n],v),bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,note=k=>UI.note(...C.notes[k],7500),doux=t=>t*t*(3-2*t);
const anim=(ms,f)=>new Promise(r=>{if(vite())ms=30;else if(window.jeu?.presse)ms=Math.min(ms,260);const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(pas):r()};pas()});
const placer=(a,[x,y],dir,z=0)=>{if(!a)return;a.route=null;a.poser(x,y,z);a.px=x;a.py=y;a.sol=z;a.ciel=z!=0;if(dir!=null)a.dir=a.vise=dir};
const tours={},avant=J.causer;J.causer=async(k,a)=>{const L=C.causeries[k];if(!L||M.ici!='toits5')return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%L.length;await UI.scene(L[i])};
const face=(a,b)=>{a.vers(b.x,b.y);b.vers(a.x,a.y)},LARGE=()=>Ecran.telephone?1.12:1;
// --- ce que l'on ajoute au lieu : le plateau et ses câbles, le câble de la tyrolienne, la travée du pont ---
J.crochets.toits5=async e=>{const P=e.P,k=P.k,L=V.monte,Q=V.pont,W=e.toits={},haut=(S.monte||0)>=3;
  const mettre=(o,x,y,z)=>{o.x=x;o.y=y;o.z=z;o.m.u.uRect.set([P.X(x)-o.l*k/2,P.Y(y,z)-o.haut*k*o.pied,o.l*k,o.haut*k])},trait=()=>({width:Math.max(1.5,k*.035),color:0x0d1126,alpha:.92});W.mettre=mettre;
  // le monte-charge : quand le plateau monte, le contrepoids descend
  const cp=await e.objet(OB+'sac.webp',L.x,L.y+.8,1.236,{pied:.643,sol:true}),fils=new T.Graphics(),pl=await e.objet(OB+'plateau.webp',L.x,L.y,2.561,{pied:.5828,sol:true}),chute=await e.objet(OB+'sac.webp',L.x+.9,L.y+.8,1.0,{pied:.643,sol:true,visible:false});
  const bleu=o=>{const c=o.m.u.uTeinte;c[0]*=.55;c[1]*=.8;c[2]*=1.45};bleu(cp);bleu(chute);cp.m.zIndex=1.42;chute.m.zIndex=1.43;fils.zIndex=1.45;pl.m.zIndex=1.5;P.monde.addChild(fils);W.bloc={on:!haut,r:L.bloc};e.bloque.push(W.bloc);
  W.lever=(z,dx=0)=>{W.z=z;mettre(pl,L.x+dx,L.y,z);const zc=L.bas-z+1.1;mettre(cp,L.x,L.y+.8,zc);fils.clear();
    for(const s of[-1,1])for(const v of[-.52,.52])fils.moveTo(P.X(L.x+dx+s*1.98),P.Y(L.y+v,z+.08)).lineTo(P.X(L.x+s*1.8),P.Y(-2.1,3.3));
    fils.moveTo(P.X(L.x),P.Y(L.y+.8,zc+.7)).lineTo(P.X(L.x),P.Y(-2.1,3.0)).stroke(trait())};W.lever(haut?0:L.bas);
  W.tomber=()=>{const z0=cp.z;chute.m.visible=true;return anim(900,t=>mettre(chute,L.x+.9,L.y+.8,z0+(L.bas+.4-z0)*t*t)).then(()=>{bruit('eclat',.45,.7);chute.m.visible=false})};
  // la tyrolienne : le câble (tendu ou non), la poulie, ce que l'on y pend
  const cab=new T.Graphics();cab.zIndex=3950;P.monde.addChild(cab);const[c0,c1]=V.tour.cable,sur=u=>[0,1,2].map(i=>c0[i]+(c1[i]-c0[i])*u);W.sur=sur;
  W.cable=(t,u=.5,fleche=.16)=>{cab.clear();W.tendu=t;if(t<=0)return;const p=sur(Math.min(u,t)),q=sur(t);p[2]-=fleche*4*u*(1-u)*(t>=1?1:0);cab.moveTo(P.X(c0[0]),P.Y(c0[1],c0[2])).lineTo(P.X(p[0]),P.Y(p[1],p[2])).lineTo(P.X(q[0]),P.Y(q[1],q[2])).stroke({width:Math.max(1.5,k*.04),color:0xa9dcff,alpha:.9});return p};W.cable(S.cable?1:0);
  const halo=await T.Assets.load('images/effets/halo.webp'),pendu=async(f,haut,pied,c)=>{const o=await e.objet(OB+f,0,0,haut,{pied,visible:false});o.m.zIndex=3960;o.m.u.uPied=0;o.m.u.uTeinte.set([...c,1]);return o};W.poulie=await pendu('poulie.webp',.95,.2,[1.15,1.25,1.5]);W.sac=await pendu('sac.webp',1.95,.12,[.62,.95,1.6]);W.colis=await pendu('caisse5.webp',1.5,.1,[1.05,1.1,1.4]);W.halo=P.lueur(halo,0,0,k*3,0x6fd0ff,0);W.halo.zIndex=3955;
  // pend o (ou rien) sous la poulie, à l'abscisse u du câble
  W.pendre=(o,u,balance=0)=>{const p=W.cable(1,u,o?.42:.16);mettre(W.poulie,p[0],p[1],p[2]);W.poulie.m.visible=true;if(o){mettre(o,p[0]+balance,p[1],p[2]-.5);o.m.visible=true;W.halo.position.set(P.X(p[0]+balance),P.Y(p[1],p[2]-1.2));W.halo.alpha=.5}return p};W.depend=()=>{for(const o of[W.poulie,W.sac,W.colis])o.m.visible=false;W.halo.alpha=0;W.cable(W.tendu?1:0)};
  // la Bleue : la troisième caisse, si Céleste ne l'a pas perdue en route
  if((S.caisses??3)>=3){const[x,y]=V.bleue.caisses[2],o=await e.objet(OB+'caisse_b.webp',x,y,1.7,{pied:.6872});mettre(o,x,y,1.05);o.m.u.uPied=P.profondeur(y-.6);o.m.u.uTeinte.set([.6,.9,1.2,1]);W.caisse3=o}
  // l'armoire de Tonin, quand le courant passe
  W.lampe=P.lueur(halo,P.X(V.panneaux.armoire[0]),P.Y(V.panneaux.armoire[1]+.9,1.5),k*1.5,0x4f9bff,S.courant?.85:0);
  // le pont roulant : la travée sort du tablier, on ne la voit qu'au-dessus de la brèche
  const tr=await e.objet(OB+'travee.webp',0,0,2.892,{pied:.5122,sol:true}),trou=new T.Graphics().rect(P.X(Q.de-.3),P.Y(Q.y[1]+1.6),(Q.a-Q.de+.6)*k,(Q.y[1]-Q.y[0]+3.2)*P.s*k).fill(0xffffff);P.monde.addChild(trou);tr.m.mask=trou;{const c=tr.m.u.uTeinte;c[0]*=.6;c[1]*=.55;c[2]*=.62}
  W.pont={on:!S.pont,r:Q.bloc};e.bloque.push(W.pont);W.travee=t=>{tr.m.visible=t>0;mettre(tr,(Q.de+Q.a)/2-(1-t)*(Q.a-Q.de+.3),7.8,0)};W.travee(S.pont?1:0)};
// On arrive sur les toits : par le lieu déjà ouvert, ou par une reprise.
const ici=async(ou,dir=0)=>{if(M.ici!='toits5')await J.entrer('toits5',ou,dir);const e=M.e,g=e.vie.gens;return{e,W:e.toits,h:M.heros,g,mo:g.moineau}};
const parler=async(a,n,vue)=>{const h=M.heros;a.occupe=true;face(a,h);M.cadrer(vue||{x:(a.x+h.x)/2,y:(a.y+h.y)/2+.5,m:11});await scene(n);a.occupe=false;M.cadrer(null)};
// un petit panneau au bord : une phrase, un geste
const geste=async(titre,texte,bouton,genre)=>{const P_=cote({titre});P_.texte(texte);const att=P_.attente(bouton);if(window.jeu)window.jeu.epreuve=()=>({genre,resoudre:()=>P_.q('.go').click(),rater:()=>P_.q('.go').click()});if(vite())P_.q('.go').click();await att;P_.fermer()};
// 1. La ruelle et le monte-charge
async function montee(){const L=V.monte,Zm=L.bas*.5,n0=S.monte||0;await J.noir(true);await J.entrer('toits5',[L.x,L.y],0,{doux:true});const{e,W,h,mo}=await ici();J.muet=true;
  const vue={x:L.x,y:0,l:15.5*LARGE(),dx:-.2},poser=(z,dx=0)=>{W.lever(z,dx);h.poser(L.x+dx,L.y-.15,z+.14);h.px=h.x;h.py=h.y;h.sol=z+.1;h.ciel=true;vue.y=L.y+z+1.3};
  W.bloc.on=true;mo.occupe=true;placer(mo,[L.x-2.75,L.y+.1],1);poser(n0?Zm:L.bas);h.dir=h.vise=0;
  const monter=(de,a,ms)=>{bruit('poignee',.4,.7);const id=setInterval(()=>bruit('clic',.16,.6),230);return anim(ms,t=>poser(de+(a-de)*doux(t))).then(()=>{clearInterval(id);bruit('verrou',.45,.8)})};
  const trembler=(z,ms=650,a=.07)=>anim(ms,t=>poser(z+Math.sin(t*30)*a*(1-t),Math.sin(t*23)*a*.6*(1-t)));
  if(!n0){M.cadrer({x:L.x,y:L.y+L.bas+1.6,m:11},true);await J.noir(false);await UI.scene(C.scenes.ruelle.slice(0,5));M.cadrer({x:L.x-.9,y:L.y+.6,m:11});await attendre(vite()?10:1500);await UI.scene(C.scenes.ruelle.slice(5));await scene('moineau_bas');note('charge');
    M.cadrer(vue);if(!vite())await equilibre(C.monte,async q=>{if(q=='bon')await monter(L.bas,Zm,2600);else if(q=='leger'){bruit('vent',.4,1.5);await anim(900,t=>poser(L.bas+1.7*Math.sin(PI*t)));await trembler(L.bas,350)}else await trembler(L.bas)});else await monter(L.bas,Zm,30);
    S.monte=1;J.garder()}else{M.cadrer(vue,true);await J.noir(false)}
  if((S.monte||0)<2){await trembler(Zm,700,.12);await W.tomber();await scene('palier');M.cadrer(vue);const r=vite()?{i:0}:await palier(C.monte);S.monte_i=r.i;S.monte=2;J.garder()}
  await scene('dernier');M.cadrer(vue);if(!vite())await manque(C.monte,S.monte_i||0,async q=>{if(q=='bon')await monter(Zm,0,2600);else{bruit('verrou',.5,.6);await anim(500,t=>poser(Zm-.7*Math.sin(PI*t)));await trembler(Zm,300)}});else await monter(Zm,0,30);
  W.lever(0);placer(h,[L.x,L.y],6);W.bloc.on=false;S.monte=3;J.garder();face(mo,h);M.cadrer({x:L.x-4.5,y:L.y-1.6,m:13});await scene('haut');note('toits');mo.occupe=false;M.cadrer(null);J.muet=false}
// 2. Le camp des Perchés
async function perches(){const{h,g,mo}=await ici(V.monte.ouest,6),s=g.sidoine;J.muet=false;await aller({a:s,z:2,r:2.3,texte:A.sidoine},O.sidoine);mo.occupe=true;placer(mo,[s.x+1.5,s.y-1.2],6);await parler(s,'sidoine');S.colis=1;J.garder();note('lance');
  // Moineau file devant, jusqu'au pied de la tour
  const p=V.tour.pied;mo.occupe=true;M.marcher(mo,[[V.monte.ouest[0],V.monte.y],[V.monte.est[0],V.monte.y],[p[0]-1.6,p[1]-.2]],4.6,'Running_A').then(()=>{mo.dir=mo.vise=1})}
// 3. La tour de l'eau, le lance-câble, le frein, la tyrolienne
async function cable(){const U=V.tour,{e,W,h,mo}=await ici(V.monte.est,2),p=U.pied,AV=U.avenue;J.muet=false;
  const grimper=async(a,q,ms=1500)=>{a.occupe=true;a.route=null;a.ciel=true;a.dir=a.vise=4;a.rythme=2.4;a.jouer('Walking_A');bruit('pas',.3);await anim(ms,t=>{a.poser(q[0],p[1]+.5*Math.min(1,t*5),q[2]*t);a.px=a.x;a.py=a.y;a.sol=0});a.rythme=1;placer(a,q,1,q[2]);a.jouer(a.repos||'Idle')};
  const HAUT=[U.haut[0]-1.3,U.haut[1]+.9,U.haut[2]],vue={x:-.4,y:-1.9,l:25.5*LARGE(),dx:-.2};
  if(!S.cable){if(!mo.route)placer(mo,[p[0]-1.6,p[1]-.2],1);mo.occupe=true;await aller({x:p[0],y:p[1],z:2.4,r:1.5,texte:A.grimper},O.tour);mo.route=null;M.cadrer({x:p[0]+.6,y:p[1]+3.4,m:12});
    await grimper(mo,[p[0],p[1]+1.2,U.haut[2]],900);placer(mo,HAUT,1,HAUT[2]);placer(h,p,4);await grimper(h,U.haut);M.cadrer({x:1,y:-1.2,m:19});await scene('tour');
    await anim(500,t=>{h.poser(U.haut[0]+(U.depart[0]-U.haut[0])*t,U.haut[1]+(U.depart[1]-U.haut[1])*t,U.haut[2]);h.px=h.x;h.py=h.y});h.dir=h.vise=2;M.cadrer(vue);UI.objectif(O.tirer);await geste(C.frein.titre,C.frein.viser,A.tirer,'tirer');
    bruit('coup',.5,1.5);h.une?.('Interact');await anim(700,t=>W.cable(t*t));W.cable(1);bruit('verrou',.5,1.4);S.cable=1;J.garder();await scene('tir')}
  else{mo.occupe=true;placer(mo,HAUT,1,HAUT[2]);placer(h,U.depart,2,U.depart[2])}
  // le frein : les sacs et le colis partent pour de bon
  const lancer=async({m,c,bon,sac})=>{const o=sac?W.sac:W.colis,ok=c==bon,stop=ok?.965:c<bon?.985:Math.max(.3,.965*bon/c);W.pendre(o,.03);bruit('poignee',.35,1.3);
    await anim(ok?2600:c<bon?1500:1900,t=>W.pendre(o,.03+(stop-.03)*(ok?1-(1-t)*(1-t):c<bon?t*t*(.6+.4*t):1-(1-t)*(1-t)*(1-t)),c>bon?Math.sin(t*18)*.12*t:0));
    if(ok){bruit('objet',.5,.8);await attendre(vite()?10:500)}else if(c<bon){bruit('eclat',.6,.6);await anim(600,t=>W.pendre(o,.985,Math.sin(t*26)*.45*(1-t)))}else{await anim(1300,t=>W.pendre(o,stop,Math.sin(t*14)*.3*(1-t)));await anim(900,t=>W.pendre(o,stop+(.03-stop)*doux(t)))}
    W.depend()};
  UI.objectif(O.frein);M.cadrer(vue);if(!vite())await frein(C.frein,{lancer});M.cadrer({x:U.depart[0]+1,y:U.depart[1]+U.depart[2]+.6,m:11});await scene('depart');M.cadrer(vue);await geste(C.frein.titre,C.frein.pret,C.frein.partir,'partir');
  // on se lance : la caméra suit
  const suit={x:h.x,y:h.y+h.z,m:13};M.cadrer(suit);UI.objectif(null);h.occupe=true;h.ciel=true;h.dir=h.vise=2;h.jouer('Saut');bruit('vent',.45,1.3);
  await anim(4300,t=>{const u=.03+.935*(1-(1-t)*(1-t)),q=W.pendre(null,u),z=q[2]-1.85;h.poser(q[0],q[1]-.05,z);h.px=h.x;h.py=h.y;h.sol=h.x>AV[0]&&h.x<AV[1]?V.fond:0;suit.x=h.x;suit.y=h.y+z+1});
  bruit('pas',.4);h.jouer(h.repos||'Idle');placer(h,U.arrivee,2);h.occupe=false;W.poulie.m.visible=true;mo.occupe=false;placer(mo,[V.monte.x-3.4,V.monte.y-1.65],1);S.colis=2;M.cadrer(null)}
// 4. Tonin et ses panneaux
async function panneaux(){const{W,h,g}=await ici(V.tour.arrivee,2),t=g.tonin;J.muet=false;if(!S.pan){await aller({a:t,z:2,r:2.3,texte:A.tonin},O.tonin);await parler(t,'tonin');S.pan=1;J.garder()}
  if(!vite()){if(S.pan<2){await para(C.panneaux);S.pan=2;J.garder()}if(S.pan<3){await tri(C.panneaux);S.pan=3;J.garder()}await champ(C.panneaux)}
  S.courant=1;S.pan=4;J.garder();bruit('juste',.5);t.occupe=true;face(t,h);M.cadrer({x:V.panneaux.armoire[0]-.6,y:V.panneaux.armoire[1]+.4,m:10});await anim(700,k=>W.lampe.alpha=.85*k);await scene('courant');t.occupe=false;M.cadrer(null)}
// 5. La vieille ligne, la Bleue
async function bleue(){const{e,W,h}=await ici(V.panneaux.armoire,4),B=V.bleue,Q=V.passerelle;J.muet=false;W.lampe.alpha=.85;
  if(h.y<Q[2]-.4){await aller({x:Q[0],y:Q[2]+.5,r:1.7,auto:true,discret:false},O.ligne);note('ligne')}
  await aller({x:B.plaque[0],y:B.plaque[1],z:2.6,r:1.7,texte:A.bleue},O.bleue);h.vers(B.ou[0],B.ou[1]);M.cadrer({x:B.ou[0]-2.4,y:B.ou[1]+.3,m:12});await attendre(vite()?10:900);
  await scene('bleue');await scene((S.caisses??3)>=3?'bleue_3':'bleue_2');M.cadrer({x:B.ou[0],y:B.ou[1],m:9});bruit('objet',.4);await scene((S.panier??1)?'boite_oui':'boite_non');S.manivelle=1;M.cadrer(null)}
// 6. Le pont roulant, la porte des archives
async function pont(){const{W,h}=await ici(V.bleue.plaque,2),Q=V.pont,ym=(Q.y[0]+Q.y[1])/2;J.muet=false;
  if(!S.pont){await aller({x:Q.de-.9,y:ym,z:2.2,r:1.6,texte:A.pont},O.pont);h.vers(Q.a,ym);h.une?.('Interact');M.cadrer({x:(Q.de+Q.a)/2,y:ym+.4,m:12});await scene('manivelle');bruit('poignee',.5,.6);const id=setInterval(()=>bruit('clic',.2,.5),260);await anim(2800,t=>W.travee(doux(t)));clearInterval(id);W.travee(1);bruit('verrou',.6,.7);W.pont.on=false;S.pont=1;J.garder();await attendre(vite()?10:400);M.cadrer(null)}
  await aller({x:V.porte[0],y:V.porte[1],z:2.6,r:1.5,texte:A.porte},O.porte);h.vers(V.porte[0],V.porte[1]+3);M.cadrer({x:V.porte[0]-.6,y:V.porte[1]+1.2,m:12});await scene('mur');bruit('porte',.5);J.muet=true;await J.noir(true);M.cadrer(null)}
const E=[['5_toits',montee],['5_perches',perches],['5_cable',cable],['5_panneaux',panneaux],['5_bleue',bleue],['5_pont',pont]];
return{C,E,oublier:()=>{for(const k of['monte','monte_i','colis','cable','pan','courant','manivelle','pont'])delete S[k];J.oublier('toits5')}}}
