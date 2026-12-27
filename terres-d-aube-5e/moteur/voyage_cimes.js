// Le voyage des Cimes (chapitre 4, côté Céleste) : du pied de la montagne à la porte de Givrepic. Ce qui se dit et se règle est dans contenu/cimes4.json ; ici, le déroulé.
// Le sentier du premier jeu est sous une avalanche. On monte par la télébenne (deux portées, à la manivelle), on redescend en luge.
//  4_cimes  : la gare d'en bas. Le charbon du refuge (on remplit des bennes : la division), les voyageurs, le registre ; Pia et sa soupe (un choix)
//  4_benne  : la première portée, au-dessus du ravin (les rafales, le givre que Tison fait fondre)
//  4_relais : le Pas-du-Vent. Les housses de Clotilde : des patrons que l'on plie (le pavé, puis le cylindre)
//  4_benne2 : la seconde portée
//  4_col    : le col. La pisteuse, sa règle du jour, son carnet (multiples de 3)
//  4_luge   : la piste, en trois tronçons (multiples de 3, de 9, puis une règle par rangée)
import {Sons} from './sons.js';import {UI,attendre,typo} from './interface.js';import {Ecran} from './ecran.js';
import {benne} from './benne.js';import {luge} from './luge.js';import {charger,file,registre,voir,morceaux,couture,tambour,somme,tri,neuf,tout} from './cimes.js';
export async function voyageCimes(J){
const{M,S,aller}=J,C=await J.lire('cimes4'),V=await J.lire('voyages/cimes4'),VP=await J.lire('voyages/piste4'),O=C.objectifs,A=C.agir,OB='images/objets/',PI=Math.PI;
const scene=(n,v)=>UI.scene(typeof n=='string'?C.scenes[n]:n,v),bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,note=k=>UI.note(...C.notes[k],7500),doux=t=>t*t*(3-2*t),LARGE=()=>Ecran.telephone?1.12:1;
const anim=(ms,f)=>new Promise(r=>{if(vite())ms=30;else if(window.jeu?.presse)ms=Math.min(ms,260);const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(pas):r()};pas()});
const placer=(a,[x,y],dir)=>{if(!a)return;a.route=null;a.poser(x,y,0);a.px=x;a.py=y;a.sol=0;a.ciel=false;if(dir!=null)a.dir=a.vise=dir};
const tours={},avant=J.causer;J.causer=async(k,a)=>{const L=C.causeries[k];if(!L||!['cimes4','piste4'].includes(M.ici))return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%L.length;await UI.scene(L[i])};
const face=(a,b)=>{a.vers(b.x,b.y);b.vers(a.x,a.y)};
const parler=async(a,n,vue)=>{const h=M.heros;a.occupe=true;face(a,h);M.cadrer(vue||{x:(a.x+h.x)/2,y:(a.y+h.y)/2+.5,m:11});await scene(n);a.occupe=false;M.cadrer(null)};
const bond=(a,vers,z1,ms=420)=>{const de=[a.x,a.y],z0=a.sol||0;a.route=null;a.occupe=true;a.vers(vers[0],vers[1]);bruit('pas',.3);return anim(ms,t=>{const q=doux(t),z=z0+(z1-z0)*q+.45*Math.sin(t*PI);a.poser(de[0]+(vers[0]-de[0])*q,de[1]+(vers[1]-de[1])*q,z);a.px=a.x;a.py=a.y;a.sol=z0+(z1-z0)*q;a.ciel=true})};
// --- ce que l'on ajoute aux deux lieux : la benne et son câble, le tambour du relais ; la luge et ses portes ---
const GARES=['gare','relais','col'];
J.crochets.cimes4=async e=>{const W=e.cimes={},n=S.portee||0,g=e.vie.gens,T=V.relais.tambour;W.benne=await benne(J,e,V,C.benne);W.mur={on:true,r:[0,0,0,0]};e.bloque.push(W.mur);
  W.garer=()=>{const R=W.benne;W.mur.r=[R.x-1.2,R.y-.75,R.x+1.2,R.y+.6]};W.benne.placer(n>=2?1:n,n>=2?1:0);W.garer();
  W.nu=await e.objet(OB+'tambour.webp',T[0],T[1],1.5,{pied:.7357,visible:!S.housse});W.housse=await e.objet(OB+'tambour_h.webp',T[0],T[1],1.5,{pied:.7357,visible:!!S.housse});e.bloque.push({on:true,r:[T[0]-.6,T[1]-.4,T[0]+.6,T[1]+.4]});
  if(S.pia&&n>=1&&g.pia)placer(g.pia,V.relais.pia,3)};
J.crochets.piste4=async e=>{e.piste={luge:await luge(J,e,VP,C.piste)}};
// On arrive dans le lieu : par la suite du voyage, ou par une reprise. Les deux compagnons sont posés près de Céleste.
const ici=async(ou,dir=0)=>{const neuf=M.ici!='cimes4';if(neuf)await J.entrer('cimes4',ou,dir);const e=M.e,g=e.vie.gens;if(neuf){placer(g.ancien,[ou[0]-1.3,ou[1]-.7],dir);placer(g.tison,[ou[0]+1.1,ou[1]-.9],dir)}return{e,W:e.cimes,h:M.heros,g,an:g.ancien,ti:g.tison}};
// 1. La gare d'en bas
async function quai(){const G=V.gare,neuf=M.ici!='cimes4';if(neuf){await J.noir(true);await J.entrer('cimes4',G.arrivee,4,{doux:true})}const{e,W,h,g,an,ti}=await ici(G.arrivee,4),ar=g.armel,pia=g.pia;if(neuf){placer(an,[G.arrivee[0]-1.3,G.arrivee[1]-.7],4);placer(ti,[G.arrivee[0]+1.1,G.arrivee[1]-.9],4)}J.muet=true;
  const vue={x:G.ou[0]+.6,y:G.ou[1]-.2,l:15.5*LARGE(),dx:-.2},R=W.benne;
  if(!S.quai){M.cadrer({x:G.sentier[0]-1,y:G.sentier[1]+4,m:13},true);await J.noir(false);await scene(C.scenes.sentier.slice(0,4));M.cadrer({x:G.ou[0]+3,y:G.ou[1]+1.5,m:14});await attendre(vite()?10:1500);await scene(C.scenes.sentier.slice(4));M.cadrer(null);note('cimes');J.muet=false;
    await aller({a:ar,z:2,r:2.3,texte:A.armel},O.armel);await parler(ar,'armel');S.quai=1;J.garder()}else await J.noir(false);
  // le charbon : chaque benne remplie part pour de bon
  const partir=async(n,ms)=>{if(W.route)return;W.route=true;R.charge=n;await R.glisser(0,0,.92,ms);R.charge=0;await R.glisser(0,.92,0,ms*.6);W.route=false;W.garer()};
  if(S.quai<2){UI.objectif(O.quai);M.cadrer(vue);if(!vite())await charger(C.quai,async q=>{if(q=='benne'){bruit('poignee',.35,.8);partir(3,1500)}else{while(W.route)await attendre(120);await partir(2,1700)}});S.quai=2;J.garder()}
  if(S.quai<3){await parler(ar,'voyageurs',vue);M.cadrer(vue);if(!vite())await file(C.quai);S.quai=3;J.garder()}
  if(S.quai<4){await parler(ar,'registre',vue);M.cadrer(vue);if(!vite())await registre(C.quai);S.quai=4;J.garder()}
  // Pia et sa soupe
  if(S.pia==null){UI.objectif(null);pia.occupe=true;M.cadrer({x:h.x-.6,y:h.y+.4,m:10});await M.marcher(pia,[[h.x-1.3,h.y-.5]],2.6,'Walking_A');face(pia,h);await scene('pia');
    const K=C.choix,v=vite()?(S.pia_essai??1):await UI.confirmer(`<div class="carte choix_vie"><h2>${K.titre}</h2><p>${typo(K.texte)}</p></div>`,[[K.non,2],[K.oui,1]]);S.pia=v==1?1:0;J.garder();UI.note(...(S.pia?K.note_oui:K.note_non),4200);await scene(S.pia?'pia_oui':'pia_non');pia.occupe=false}
  face(ar,h);await scene('depart');note('benne');M.cadrer(null);J.muet=false}
// 2 et 4. Une portée : on monte dans la benne, on traverse à la manivelle
async function portee(i){const de=V[GARES[i]],a=V[GARES[i+1]],{e,W,h,g,an,ti}=await ici(de.quai,2),R=W.benne,pia=g.pia,lourd=!!S.pia&&i==0;J.muet=false;
  if((S.portee||0)>i)return;R.placer(i,0);W.garer();if(i==1){await parler(g.clotilde,'depart2')}
  await aller({x:de.quai[0],y:de.quai[1],z:2.2,r:1.7,texte:A.benne},i?O.benne2:O.benne);UI.objectif(null);W.mur.on=false;
  // tout le monde monte : Céleste à la manivelle, l'ancien derrière, Tison sur le bord, Pia au milieu
  const P_=[[h,.42,.07,2],[an,-.58,.07,2],[ti,.86,.74,2]];if(lourd)P_.push([pia,-.08,.07,0]);for(const[q,du,dz,f]of P_){if(!q)continue;const p=R.dans(du,dz);await bond(q,[p[0],p[1]],p[2],q===h?420:300);R.monter(q,du,dz,f)}R.tison=ti;
  const suit={x:R.x,y:R.y+R.z+1.5,m:12.5*LARGE()};M.cadrer(suit);UI.objectif(O.portee);
  if(vite())await R.glisser(i,0,1,30);else{await attendre(350);J.jouer(true);await R.traverser(i,{lourd,suit});R.lacher();J.jouer(false)}
  // on descend
  bruit('verrou',.5,.8);R.placer(i,1);W.garer();const q=a.quai;for(const[p,dx,dy]of[[h,0,0],[an,-1.3,-.4],[ti,1.0,-.7],...(lourd?[[pia,-.6,.9]]:[])]){if(!p)continue;await bond(p,[q[0]+dx,q[1]+dy],0,300);R.descendre(p,[q[0]+dx,q[1]+dy],2)}
  if(lourd)pia.occupe=true;W.mur.on=true;S.portee=i+1;S.freins=(S.freins||0)+R.freins;J.garder();UI.objectif(null);M.cadrer(null)}
// 3. Le Pas-du-Vent : les housses
async function relais(){const Q=V.relais,{e,W,h,g,an,ti}=await ici(Q.quai,4),cl=g.clotilde,pia=g.pia;J.muet=false;
  if(!S.relais){M.cadrer({x:.4,y:-.6,m:13});await attendre(vite()?10:700);await scene('relais');
    if(S.pia){pia.occupe=true;await M.marcher(pia,[[Q.pia[0]+.4,Q.pia[1]-1.4],Q.pia],3.4,'Walking_A');face(pia,cl);await scene('relais_pia');pia.occupe=false}
    M.cadrer(null);await aller({a:cl,z:2,r:2.3,texte:A.clotilde},O.clotilde);if(!S.pia)await parler(cl,'relais_soupe');await parler(cl,'housse');note('patron');S.relais=1;J.garder()}
  UI.objectif(O.housse);
  if(S.relais<2){if(!vite()){await voir(C.bache);await morceaux(C.bache)}S.relais=2;J.garder()}
  if(S.relais<3){if(!vite())await couture(C.bache);S.relais=3;J.garder()}
  const couvrir=()=>{W.nu.m.visible=false;W.housse.m.visible=true;S.housse=1};
  if(S.relais<4){if(!vite())await tambour(C.bache,async()=>{couvrir();bruit('objet',.5,.7)});couvrir();S.relais=4;J.garder()}
  UI.objectif(null);M.cadrer({x:Q.tambour[0]-.6,y:Q.tambour[1]+.6,m:9});await attendre(vite()?10:500);await scene('cousu');
  if(S.pia&&!S.toile){face(cl,h);await scene('cadeau');S.toile=1;note('toile')}S.relais=5;J.garder();M.cadrer(null)}
// 5. Le col : la pisteuse et son carnet
async function col(){const Q=V.col,{e,W,h,g,an,ti}=await ici(Q.quai,2),yu=g.yuka;J.muet=false;
  if(!S.col){M.cadrer({x:Q.vue[0],y:Q.vue[1],m:14});await attendre(vite()?10:900);await scene(C.scenes.col.slice(0,2));M.cadrer(null);await aller({a:yu,z:2,r:2.3,texte:A.yuka},O.yuka);await parler(yu,C.scenes.col.slice(2));S.col=1;J.garder()}
  if(S.col<2){M.cadrer({x:yu.x-1.6,y:yu.y+.3,l:14*LARGE(),dx:-.2});if(!vite()){await somme(C.piste);await tri(C.piste)}S.col=2;J.garder()}
  if(S.col<3){M.cadrer({x:h.x,y:h.y+.6,m:9});await scene('radio');S.col=3;J.garder()}
  await parler(yu,'luge');await aller({x:Q.depart[0],y:Q.depart[1],z:2.2,r:1.7,texte:A.luge},O.luge);UI.objectif(null);J.muet=true;await J.noir(true)}
// 6. La piste : trois tronçons, un replat entre deux
async function descente(){const ax=y=>VP.axe[Math.round(VP.nord-y)][1],t0=S.piste||0,y0=VP.replats[t0]+(t0?0:1);await J.noir(true);if(M.ici!='piste4')await J.entrer('piste4',[ax(y0),y0],0,{doux:true});
  const e=M.e,g=e.vie.gens,h=M.heros,an=g.ancien,ti=g.tison,L=e.piste.luge,repos=h.repos;J.muet=true;if(g.yuka)g.yuka.occupe=true;
  L.poser(y0);h.repos='Assis';L.asseoir(h,-.12,.3,'Assis');if(an)L.asseoir(an,.62,.3,'Sit_Floor_Idle',.3);if(ti)L.asseoir(ti,-.78,.26);
  const suit={x:L.x,y:L.y-3.4,m:14.5*LARGE()};L.suit=suit;M.cadrer(suit,true);L.apercu(t0);await J.noir(false);if(!t0)note('luge');
  for(let t=t0;t<3;t++){L.poser(VP.replats[t]+(t?0:1));L.apercu(t);
    if(t==1){await scene('replat2');if(!vite())await neuf(C.piste)}if(t==2){await scene('replat3');if(!vite())await tout(C.piste)}M.cadrer(suit);
    if(!vite())for(;;){UI.objectif(null);/* la règle et les numéros tiennent lieu d'objectif */J.jouer(true);const r=await L.descendre(t,{toile:!!S.toile,suit});L.lacher();J.jouer(false);h.jouer('Assis');S.poudre=(S.poudre||0)+L.rates;L.rates=0;if(r.ok)break;
      await attendre(500);await scene('repris');await J.noir(true);L.poser(VP.replats[t]+(t?0:1));L.apercu(t);M.cadrer(suit,true);await J.noir(false)}
    S.piste=t+1;J.garder()}
  UI.objectif(null);L.poser(VP.fin);M.cadrer({x:L.x,y:VP.fin-.6,m:11});await attendre(vite()?10:600);await scene('arrivee');h.repos=repos;J.muet=true;await J.noir(true);M.cadrer(null)}
const E=[['4_cimes',quai],['4_benne',()=>portee(0)],['4_relais',relais],['4_benne2',()=>portee(1)],['4_col',col],['4_luge',descente]];
// quand on reprend à une étape sans avoir vécu les précédentes (essais, raccourcis) : ce qu'elles auraient laissé
// k : le nombre d'étapes du voyage déjà derrière soi
const rattraper=k=>{if(k>=1){S.quai=4;S.pia??=1}if(k>=2)S.portee=Math.max(S.portee||0,1);if(k>=3){S.relais=5;S.housse=1;if(S.pia)S.toile=1}if(k>=4)S.portee=2;if(k>=5)S.col=3;if(k>=6)S.piste=3};
return{C,E,rattraper,oublier:()=>{for(const k of['quai','pia','portee','relais','housse','toile','col','piste','freins','poudre'])delete S[k];J.oublier('cimes4');J.oublier('piste4')}}}
