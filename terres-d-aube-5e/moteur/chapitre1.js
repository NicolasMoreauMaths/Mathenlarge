// Le chapitre 1, « L'anniversaire ». Tout ce qui se dit et se règle est dans contenu/chapitre1.json ; ici, le déroulé.
import {depot} from './depot.js';
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {UI,$,el,attendre,hasard,melanger,ico,typo} from './interface.js';import {Ecran} from './ecran.js';
import {piles} from './piles.js';import {radio} from './radio.js';import {tarte} from './tarte.js';import {serrure} from './serrure.js';import {duel} from './repartie.js';import {Veille} from './veille.js';
export async function chapitre1(J){
const{M,S,IN,TX,parler,aller,choisir,jouer,baisser,carnet}=J,C=await J.lire('chapitre1'),O=C.objectifs,scene=(n,v)=>UI.scene(C.scenes[n],v),bruit=(n,v,t)=>Sons.bruit(n,v,t);
const note=k=>UI.note(C.notes[k][0],C.notes[k][1],C.notes[k][2],6000),vie=()=>M.e.vie,gens=()=>M.e.vie.gens;
// Le héros de 6e et son premier Familier, tels que l'élève les a joués.
const connaitre=()=>{UI.fille=!!S.fille;UI.alias={ancien:S.fille?'aieule':'aieul'};UI.noms.ancien=S.prenom||'Aube';UI.mots={heros:S.prenom,premier:C.familiers[S.familier]}};
J.qui=n=>({ancien:S.fille?'aieule':'aieul',premier:C.familiers[S.familier]?S.familier:'flotin'})[n]||n;
// Ce que disent les habitants, à tour de rôle.
const tours={};J.causer=async(k,a)=>{const L=C.causeries[k];if(!L)return;const i=tours[k]=((tours[k]??-1)+1)%L.length;await UI.scene(L[i])};
// --- ce que l'on ajoute aux lieux ---
J.crochets.fonds=async e=>{const t=await T.Assets.load(depot('peintures/fonds/porte.webp')),P=e.P,b=[.7625,.258,.822,.3733],s=new T.Sprite(t);s.position.set(b[0]*P.L,(1-b[3])*P.H);s.width=(b[2]-b[0])*P.L;s.height=(b[3]-b[1])*P.H;s.zIndex=1;P.monde.addChild(s);const v={on:true,r:[23.35,-5.9,23.85,-3.4]};e.bloque.push(v);
  e.grille={mettre(on){v.on=on;if(on)bruit('porte',.4,.8);const de=s.alpha,t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/700);s.alpha=de+((on?1:0)-de)*k;if(k<1&&!s.destroyed)requestAnimationFrame(f)};f()}};
  e.caisses=[];for(const[x,y]of C.ko7.places){const o=await e.objet('images/objets/caisse.webp',x,y,1.02,{pied:.86});e.bloque.push({on:true,r:[x-.36,y-.26,x+.36,y+.3]});e.caisses.push(o)}
  e.antenne=await e.objet('images/objets/antenne.webp',C.veille.antenne[0],C.veille.antenne[1]+.5,1.7,{pied:1.5});e.antenne.m.visible=!S.faits?.antenne};
J.crochets.m_mamina=async e=>{e.radio=await e.objet('images/objets/radio_table.webp',-4.35,2.0,.62,{pied:2.1});e.radio.m.visible=!!S.radio};
J.crochets.m_celeste=async e=>{e.radio=await e.objet('images/objets/radio_table.webp',-5.6,6.5,.62,{pied:2.3})};
J.crochets.aurore=async e=>{e.poules=[];const rentrees=!!S.fete?.oeufs;for(const[i,p]of C.poules.depart.entries()){const a=await M.acteur('aurore','poule',...(rentrees?[-10.6+i*1.1,-11.6-i%2]:p),{taille:1});a.att=1+i*.6;a.dir=a.vise=i*2;a.d=rentrees?enclos():{ou:p,rayon:1.6,gestes:['Picore'],repos:3,vitesse:.7};a.rentree=rentrees;e.poules.push(a);e.vie.betes.push(a)}};
const enclos=()=>{const Z=C.poules.enclos;return{ou:[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zone:Z,rayon:2,gestes:['Picore'],repos:4,vitesse:.6}};
// (essais automatiques : window.jeu.sauter saute les mini-jeux)
const mini=(f,...a)=>window.jeu?.essai?window.jeu.essai(f,a,true):window.jeu?.sauter?attendre(60).then(()=>true):f(...a);
// --- la liste des choses à trouver ---
const liste=(L,F)=>carnet(L.map(([k,t])=>[t,!!F[k]]));
const gagne=(im,t,x)=>{bruit('juste',.6);UI.note(im,t,x)};

// 1. Le matin de Naël
async function matin(){await J.entrer('m_mamina',[-2.6,3.4],1);await attendre(300);await scene('matin');
  UI.note(J.tactile?'hand-pointing':'arrows-out-cardinal','Pour te déplacer',J.tactile?'Touche le sol, ou glisse ton doigt.':'Clique au sol, garde le bouton appuyé, ou utilise les flèches.',5200);
  await aller({x:1.05,y:4.95,z:1.9,r:1.9,texte:'Parler à Mamina'},O.mamina);M.cadrer({x:.6,y:4.6,m:6.4});M.heros.vers(1.05,4.95);
  const L=C.scenes.cadeau;await UI.scene(L.slice(0,5));await offrir();await UI.scene(L.slice(5));M.cadrer(null);
  await aller({x:-4.35,y:2.2,z:1.7,r:1.5,texte:'Poser la radio'},O.etabli);S.radio=1;M.e.radio.m.visible=true;bruit('objet',.6,.7);M.cadrer({x:-3,y:2.6,m:6.4});M.heros.vers(-4.35,2.2);await scene('etabli');M.cadrer(null);
  await aller({x:0,y:-.6,z:1.6,r:1.1,texte:'Sortir'},O.sortir);S.faits={};await J.entrer('fonds',[-.9,16.4],0);await quartier()}
const offrir=async()=>{const z=$('#outil');z.innerHTML='<div class="cadeau"><img src="images/objets/radio_face.webp" alt="Une vieille radio"></div>';z.hidden=false;bruit('eclat',.5);await attendre(1500);z.firstElementChild.classList.add('part');await attendre(350);z.hidden=true;z.innerHTML=''};
async function quartier(){M.cadrer({x:.5,y:6,m:17});await attendre(700);await scene('quartier');M.cadrer(null);setTimeout(()=>note('parler'),900)}

// 2. Les trois pièces, dans l'ordre que l'on veut
const Q={pile:{x:14.3,y:1,z:2,r:1.9,texte:'Parler à Rivet',f:quetePile},antenne:{x:23.5,y:-4.65,z:2,r:1.7,texte:'Regarder la serrure',f:queteAntenne},lampes:{x:5,y:-8.3,z:2,r:1.9,texte:'Parler à KO-7',f:queteLampes}};
async function pieces(){S.faits??={};if(M.ici!='fonds'&&M.ici!='m_mamina')await J.entrer('fonds',[-.9,16.4],0);
  for(;;){liste(C.pieces,S.faits);const L=Object.keys(Q).filter(k=>!S.faits[k]);if(!L.length)break;const o=await choisir(L.map(k=>({...Q[k],lieu:'fonds'})),O.pieces);await o.f();J.garder()}
  carnet(null);await scene('tout')}
async function quetePile(){const r=gens().rivet;r.occupe=true;r.vers(M.heros.x,M.heros.y);await scene('rivet');await mini(piles,C.piles);await scene('rivet_fin');r.occupe=false;S.faits.pile=1;gagne('images/objets/pile.webp','Une pile pleine','')}
// L'antenne : une petite serrure, puis le fond de la mer, sans se faire voir
async function queteAntenne(){const e=M.e,h=M.heros;h.vers(24,-4.65);await scene('grille');while(!await mini(serrure,C.serrure,{}))await scene('grille_ratee');
  e.grille.mettre(false);await attendre(600);const V=new Veille(J,e,{...IN,vue:{...IN.vue,...C.veille.vue}});for(const[i,R]of C.veille.rondes.entries())await V.ajouter(R.points[0],R,i);V.bruyant=true;const A=C.veille.abris;V.abri=A[0];const f=dt=>{V.maj(dt);for(const a of A)if(Math.hypot(h.x-a[0],h.y-a[1])<1.1)V.abri=a};J.images.push(f);J.muet=true;
  baisser(true);$('#b_allure').hidden=false;M.large=true;await M.marcher(h,[A[0]],2.6,'Accroupi');M.cadrer({x:28.5,y:2,m:20});await attendre(900);await scene('port');M.cadrer(null);note('accroupi');
  V.active=true;await aller({x:C.veille.antenne[0],y:C.veille.antenne[1],z:3.4,r:1.5,texte:'Prendre l\'antenne'},O.port);V.active=false;h.une('Interact');await attendre(400);e.antenne.m.visible=false;gagne('images/objets/antenne.webp','L\'antenne','');await scene('antenne');
  V.active=true;await aller({x:22.4,y:-4.65,z:1.7,r:1.2,texte:'Sortir du port',auto:1},O.retour);V.active=false;V.retirer();J.images.splice(J.images.indexOf(f),1);J.muet=false;baisser(false);$('#b_allure').hidden=true;M.large=false;e.grille.mettre(true);await scene('antenne_fin');S.faits.antenne=1}
// KO-7 dit toujours le contraire : on retourne ses phrases pour trouver la bonne caisse
const K=C.ko7;
function tirerCaisses(k){for(let e=0;e<20000;e++){const m=hasard(k?[3,5,7,9]:[3,4,6,7,9]),t=m*(2+Math.floor(Math.random()*7));if(t<12||t>69)continue;const plus=Math.random()<.5,b=k&&Math.random()<.45?t:Math.round((t+(plus?1:-1)*(3+Math.random()*9)));if(b<8||b>75)continue;
    // vrai(n) : ce qu'il faut comprendre une fois chaque phrase retournée
    const D=[{t:'multiple',v:{m},vrai:n=>n%m==0}];if(k)D.push(t%2?{t:'pair',v:{},vrai:n=>n%2==1}:{t:'impair',v:{},vrai:n=>n%2==0});D.push(plus?{t:'plus',v:{b},vrai:n=>n<=b}:{t:'moins',v:{b},vrai:n=>n>=b});
    if(!D.every(d=>d.vrai(t)))continue;const N=new Set([t]);let g=0;while(N.size<8&&g++<300){const n=Math.random()<.6?m*(1+Math.floor(Math.random()*11)):8+Math.floor(Math.random()*62);if(n<8||n>75||N.has(n)||D.every(d=>d.vrai(n)))continue;N.add(n)}if(N.size<8)continue;
    const L=[...N];if(D.some(d=>L.filter(n=>n!=t&&D.every(q=>q===d||q.vrai(n))).length<1))continue;return{t,D,N:melanger(L)}}}
J.tirerCaisses=tirerCaisses;
async function queteLampes(){const e=M.e,r=gens().ko7;r.occupe=true;r.vers(M.heros.x,M.heros.y);await scene('ko7');note('retourne');
  document.body.classList.add('caisses');for(let k=0;k<2;k++){for(;;){const X=tirerCaisses(k),et=X.N.map((n,i)=>UI.etiquette(`<b>${n}</b>`,()=>[K.places[i][0],K.places[i][1],1.0],'numero'));bruit('objet',.4,1.3);const dit=X.D.map(d=>UI.remplir(K.dit[d.t],d.v));M.cadrer({x:.8,y:-6.6,m:10});r.une('Non');for(const t of dit)await UI.dire('ko7',t);UI.fermerDialogue();M.cadrer(null);
      carnet(dit.map(t=>[`KO-7 : « ${t} »`,0]));const o=await choisir(X.N.map((n,i)=>({x:K.places[i][0],y:K.places[i][1],r:1.12,discret:1,texte:`Ouvrir la caisse ${n}`,n,i})),O.caisses);
      M.heros.une('Interact');bruit('verrou',.5);await attendre(520);carnet(null);const c=K.places[o.i];
      if(o.n==X.t){for(let j=0;j<12;j++)vie().eclat('star_06',c[0],c[1],.7,{teinte:0xff9ae0,taille:.35,vx:Math.random()*2-1,vy:Math.random()-.5,vz:1+Math.random(),vie:1});gagne('images/objets/lampe.webp','Une lampe de radio',`${k+1} sur 2`);et.forEach(x=>x.retirer());break}
      bruit('rat',.4);const rat=await M.acteur('fonds','rat',c[0],c[1]-.4);M.marcher(rat,[[c[0]+(Math.random()-.5)*3,-4.6],[c[0]-6,-3.4]],4.4,'Walk').then(()=>M.retirer(rat));
      await UI.dire('nael:surpris',hasard(K.rate));const faux=X.D.find(d=>!d.vrai(o.n));await UI.dire('nael:calme',`KO-7 a dit : « ${UI.remplir(K.dit[faux.t],faux.v)} » À l'envers : ${UI.remplir(K.vrai[faux.t],faux.v)}. Et ${o.n}, ça ne va pas.`);r.une('Oui');await UI.dire('ko7',K.mele);UI.fermerDialogue();et.forEach(x=>x.retirer())}
    if(!k)await scene('ko7_une')}
  document.body.classList.remove('caisses');r.une('Oui');await scene('ko7_fin');r.occupe=false;S.faits.lampes=1}

// 3. Réparer la radio, puis la voix
async function reparer(){if(M.ici!='fonds'&&M.ici!='m_mamina')await J.entrer('m_mamina',[0,1],4);
  await aller({lieu:'m_mamina',x:-4.35,y:2.2,z:1.7,r:1.5,texte:'Réparer la radio'},O.rentrer);UI.objectif(O.radio);M.cadrer({x:-3,y:2.6,m:6.4});M.heros.vers(-4.35,2.2);await scene('reparer');await mini(radio,C.radio);UI.objectif(null);Sons.musique('titre');bruit('radio',.35);await scene('reparee');
  const L=C.scenes.contact,i=L.findIndex(l=>l[1].startsWith('La voix'));await UI.scene(L.slice(0,i));const q=M.e.P.lueur(M.troupe.ombre,M.e.P.X(-4.35),M.e.P.Y(2.0,1.1),M.e.P.k*3,0xffb98a,0);q.zIndex=3600;let t=0;const f=dt=>{t+=dt;q.alpha=Math.min(.75,t*.4)*(.85+.15*Math.sin(t*2.2))};J.images.push(f);bruit('eclat',.5,.7);await UI.scene(L.slice(i));J.images.splice(J.images.indexOf(f),1);q.destroy();M.cadrer(null);S.pierre=1}

// 4. Le jour de Céleste
async function village(){const neuf=!S.fete;if(neuf){S.fete={};await J.lieu('m_celeste');const e=M.E.m_celeste;e.soir=false;const h=await M.acteur('m_celeste','helene',2.7,2.2);h.dir=h.vise=6;h.visible=true;if(M.ici=='m_celeste')await J.entrer('m_celeste',[-4.7,5.4],6);else await J.passer('m_celeste',[-4.7,5.4],6);
      M.heros.vers(3,6);await attendre(500);await scene('celeste');M.marcher(h,[[1.2,1.2],[0,-.4]],2.6).then(()=>{bruit('porte',.4);M.retirer(h)});
      await aller({x:0,y:-.5,z:1.6,r:1.1,texte:'Sortir'},O.sortirC)}
  if(M.ici!='aurore')await J.entrer('aurore',[17.4,3.2],0);M.e.soir=false;if(neuf){J.garder();M.cadrer({x:9,y:1.5,m:19});await attendre(900);await scene('village');M.cadrer(null);setTimeout(()=>note('tison'),800)}
  const F=S.fete,R={oeufs:{x:-5.2,y:-8.2,z:2,r:1.9,texte:'Parler à Ninon',f:poules},cerises:{x:2.9,y:-1.4,z:2,r:1.9,texte:'Parler à Malo',f:malo},maman:{x:12.9,y:1.85,z:2,r:1.9,texte:'Parler à maman',f:helene}};
  for(;;){liste(C.fete,F);const L=Object.keys(R).filter(k=>!F[k]);if(!L.length)break;const o=await choisir(L.map(k=>({...R[k],lieu:'aurore'})),O.village);await o.f();F[Object.keys(R).find(k=>R[k].f==o.f)]=1;J.garder()}
  carnet(null)}
async function helene(){const a=gens().helene;a.occupe=true;a.vers(M.heros.x,M.heros.y);M.cadrer({x:12.4,y:2.2,m:8.5});await scene('helene');a.occupe=false;await scene('helene_plus');M.cadrer(null)}
// Les poules fuient à l'opposé : on les pousse, on ne les attrape pas
async function poules(){const a=gens().ninon,e=M.e;a.occupe=true;a.vers(M.heros.x,M.heros.y);await scene('poules');a.occupe=false;const Z=C.poules.enclos,L=e.poules;for(const p of L)if(!p.rentree)p.d={ou:[...C.poules.depart[0]],zone:C.poules.zone,rayon:9,peur:2.3,fuite:2.2,elan:4,vitesse:.8,gestes:['Picore'],envie:.5,repos:3,cri:'poule',fort:.12};
  note('poules');const cx=(Z[0]+Z[2])/2,cy=(Z[1]+Z[3])/2,P=e.P,rond=P.lueur(M.troupe.ombre,P.X(cx),P.Y(cy),P.k*6.4,0xffd98a,.34),bal=UI.etiquette('<i></i>',()=>[cx,cy,1.6],'balise');rond.height*=.62;rond.zIndex=2;const n=()=>L.filter(p=>p.rentree).length;UI.objectif(`${O.poules} : ${n()} / 4`);jouer(true);J.muet=true;let t=0;await new Promise(r=>{J.boucle=dt=>{t+=dt;if(t>70){t=0;UI.note('question','Doucement',C.scenes.perdu_poules[0][1],6000)}for(const p of L)if(!p.rentree&&p.x>Z[0]&&p.x<Z[2]&&p.y>Z[1]&&p.y<Z[3]){p.rentree=true;p.d=enclos();p.fuit=false;p.route=[[Z[0]+1+Math.random()*3,Z[1]+.7+Math.random()*1.6]];p.vitesse=2;t=0;bruit('poule',.3);bruit('niveau',.3,.8+n()*.12);vie().coeurs(p);UI.objectif(`${O.poules} : ${n()} / 4`)}if(n()==4){J.boucle=null;setTimeout(r,700)}}});
  rond.destroy();bal.retirer();J.muet=false;jouer(false);await scene('poules_fin');gagne('images/objets/oeufs.webp','Les œufs','')}
async function malo(){const a=gens().malo,h=M.heros;a.occupe=true;a.vers(h.x,h.y);await scene('malo');const g=C.regle_malo||TX.regle_duel;await UI.confirmer(`<div class="carte"><h2>${g.titre}</h2><ol class="regles">${g.points.map(p=>`<li>${p}</li>`).join('')}</ol></div>`,[['J\'y vais',1,1]]);const D=JSON.parse(UI.remplir(JSON.stringify(await J.lire('repartie_malo'))));Sons.musique('duel');await mini(duel,M,D,{celeste:h,garde:a});Sons.musique('cour');M.cadrer(null);await scene('malo_fin');a.poser(2.9,-1.4);a.occupe=false;gagne('images/objets/cerises.webp','Les cerises','')}

// 5. Le soir : l'Aubélion traverse le village
async function soir(){if(M.ici!='aurore')await J.entrer('aurore',[17.4,3.2],0);const e=M.e,g=gens(),h=M.heros;e.soir=false;UI.objectif(null);await scene('soir');jouer(false);await J.noir(true);J.muet=true;
  const v=[g.milo,g.lise,g.cliente,g.promeneur,g.ninon,g.achille,g.malo,g.helene],P=[[-1.7,-5.2],[-.9,-5.6],[4.6,-3.0],[-4.4,-2.6],[-3.6,-4.4],[-4.9,-1.0],[3.6,-4.4],[2.8,-5.4]];v.forEach((a,i)=>{a.occupe=true;a.route=null;a.attend=false;a.poser(...P[i]);a.px=a.x;a.py=a.y;a.jouer('Idle');a.vers(0,6)});
  const w=await M.acteur('aurore',J.qui('ancien'),1.5,-5.6),b=await M.acteur('aurore','aubelion',1.4,15,{taille:1.15});w.vers(0,6);h.poser(.5,-5.9);h.px=h.x;h.py=h.y;h.vers(0,6);const ti=g.tison;if(ti){ti.reste=true;ti.poser(-.2,-6.4);ti.px=ti.x;ti.py=ti.y}
  M.cadrer({x:.6,y:1.5,m:17},true);e.soir=true;Sons.musique('fin');await attendre(300);await J.noir(false);await UI.scene(C.scenes.aubelion.slice(0,1));M.cadrer({x:.4,y:-2.6,m:12});
  await M.marcher(b,e.chemin([b.x,b.y],[-1.6,-3.2]),2.6,'Walk');b.vers(1.5,-5.6);await attendre(300);if(b.D.gestes.Dance)b.une('Dance');vie().coeurs(b);await UI.scene(C.scenes.aubelion.slice(1));await J.noir(true);M.retirer(b);M.retirer(w);v.forEach(a=>a.occupe=false);const mm=g.malo;mm.visible=false;g.helene.visible=false;if(ti)ti.reste=false;J.muet=false;for(const k of['milo','lise'])g[k].visible=false}

// 6. Le dîner et la tarte
const invites=[];
async function diner(){await J.lieu('m_celeste');const e=M.E.m_celeste;e.soir=e.vite=true;e.jour=0;await J.entrer('m_celeste',[-3.5,4.5],2);const A=e.vie.gens.ancien,L=[];A.occupe=true;const asseoir=(a,x)=>{a.poser(x,4.88,.52);a.px=a.x;a.py=a.y;a.dir=a.vise=0;a.jouer(a.D.gestes.Sit_Floor_Idle?'Sit_Floor_Idle':'Idle')};asseoir(A,-1.52);for(const[n,x]of[['helene',-.4],['vieux_malo',.72]]){const a=await M.acteur('m_celeste',n,x,6.35);asseoir(a,x);L.push(a);invites.push(a)}M.cadrer({x:-.4,y:5.3,m:9});await attendre(500);await scene('diner');
  await mini(tarte,C.tarte,{noms:UI.noms});await scene('recit');S.soiree=1;await scene('part');M.cadrer(null);
  await aller({x:0,y:-.5,z:1.6,r:1.1,texte:'Sortir'},O.tison);await J.lieu('aurore');const u=M.E.aurore;u.soir=u.vite=true;u.jour=0;await J.entrer('aurore',[17.4,3.4],0);u.vite=false;const t=gens().tison;t.reste=true;t.poser(18.5,3.0);t.px=t.x;t.py=t.y;
  await aller({a:t,x:18.5,y:3,z:1.3,r:1.5,texte:'Donner sa part à Tison'},O.tison);M.cadrer({x:18,y:3.4,m:7});t.vers(M.heros.x,M.heros.y);M.heros.vers(t.x,t.y);M.heros.une('Interact');const T1=C.scenes.tison;await UI.scene(T1.slice(0,2));t.une('Dance');vie().coeurs(t);t.vers(17.4,6);await UI.scene(T1.slice(2,4));bruit('radio',.25);await UI.scene(T1.slice(4));M.cadrer(null);
  await aller({lieu:'m_celeste',x:-5.4,y:6.4,z:1.8,r:1.7,texte:'Répondre à Naël'},O.appel)}

// 7. L'appel du soir
async function nuit(){await J.lieu('m_celeste');const e=M.E.m_celeste;invites.splice(0).forEach(a=>{if(a.bloc)a.bloc.on=false;M.retirer(a)});if(e.vie.gens.ancien){e.vie.gens.ancien.visible=false}if(M.ici!='m_celeste'){e.soir=e.vite=true;e.jour=0;await J.entrer('m_celeste',[-4.7,5.6],6)}UI.objectif(null);M.heros.vers(-6,6.4);M.cadrer({x:-3.4,y:5.4,m:6.4});await attendre(500);await scene('nuit');S.radio=1;await J.lieu('m_mamina');M.E.m_mamina.radio.m.visible=true;await J.passer('m_mamina',[-3.5,2.3],6,{vise:{x:-1.2,y:3.4,m:7.4}});await scene('nuit_nael')}
async function fin(){S.etape='fin';J.garder();const F=C.fin;await attendre(400);const v=await UI.confirmer(`<div class="carte bilan_fin"><h2>${F.titre}</h2><div class="jours"><div><b>30</b><span>${F.jours}</span><small>${F.celeste}</small></div><div class="n"><b>30</b><span>${F.jours}</span><small>${F.nael}</small></div></div><p>${typo(F.texte)}</p></div>`,[['Me promener avec Céleste',1],['Me promener avec Naël',2],['Chapitre 2',3,1]]);if(v==3)return J.C2.debut();await promenade(v)}
async function promenade(v){UI.objectif(null);carnet(null);M.cadrer(null);J.muet=false;if(v==1){await J.entrer('aurore',[17.4,3.2],0);M.e.soir=false}else if(M.ici!='m_mamina')await J.entrer('fonds',[-.9,16.4],0);jouer(true)}

// --- le fil des étapes ---
const E=[['matin',matin],['pieces',pieces],['radio',reparer],['village',village],['soir',soir],['diner',diner],['nuit',nuit]];
async function suite(id){connaitre();for(let i=Math.max(0,E.findIndex(e=>e[0]==id));i<E.length;i++){S.etape=E[i][0];J.garder();await E[i][1]()}await fin()}
// Avant de commencer : qui a sauvé le soleil ?
async function questions(){const Q=C.questions,a=J.ancienne();if(a){const f=C.familiers[a.familier]?a.familier:'flotin';UI.mots={heros:a.prenom,premier:C.familiers[f]};UI.fille=a.fille;const z=document.createElement('i');z.textContent=a.prenom;const v=await UI.confirmer(`<div class="carte"><h2>${Q.titre}</h2><p>${Q.connu.replace('{heros}',z.innerHTML).replace('{premier}',C.familiers[f])}</p></div>`,[[Q.autre,0],[Q.ok,1,1]]);if(v)return{prenom:a.prenom,fille:a.fille,familier:f}}
  return new Promise(r=>{const c=UI.ouvrir(`<div class="carte memoire"><h2>${Q.titre}</h2><label>${Q.nom}<input maxlength="14" placeholder="${Q.exemple}" autocomplete="off" spellcheck="false"></label><div class="choix2">${Q.genre.map((g,i)=>`<button class="simple" data-g="${i}">${g}</button>`).join('')}</div><p>${Q.familier}</p><div class="choix3">${Object.entries(C.familiers).map(([k,n])=>`<button class="simple" data-f="${k}"><img src="portraits/fam_${k}.webp" alt=""><span>${n}</span></button>`).join('')}</div><div class="rangee fin"><button class="gros" disabled>${Q.ok}</button></div></div>`);let g=null,f=null;const i=c.querySelector('input'),b=c.querySelector('.gros'),nom=()=>i.value.replace(/[<>&"{}|]/g,'').trim(),maj=()=>b.disabled=!nom()||g==null||!f;i.oninput=maj;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')i.blur()};
    c.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{g=+e.dataset.g;c.querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('pris',x===e));bruit('clic',.4);maj()});c.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{f=e.dataset.f;c.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('pris',x===e));bruit('clic',.4);maj()});
    b.onclick=()=>{bruit('clic',.4);const n=nom();UI.fermer();r({prenom:n[0].toUpperCase()+n.slice(1),fille:!!g,familier:f})}})}
return{C,S,Q,suite,connaitre,questions,promenade,
  async debut(){for(const k in S)delete S[k];if(M.heros)M.heros.visible=false;jouer(false);Object.assign(S,await questions());await J.decor();M.heros.visible=false;connaitre();await J.noir(true);$('#attente').hidden=false;await J.lieu('aurore');$('#attente').hidden=true;
    // la statue, au soleil couchant ; puis le noir
    M.aller('aurore');const e=M.e;M.heros.visible=false;e.soir=false;e.jour=1;M.cadrer({x:.6,y:-1.6,m:7},true);Sons.musique('titre');await attendre(150);M.cadrer({x:.6,y:.4,m:13});e.soir=true;await J.noir(false);const P=C.scenes.prologue;await UI.scene(P.slice(0,-1));document.body.classList.add('prologue');await J.noir(true);await UI.scene(P.slice(-1));document.body.classList.remove('prologue');e.soir=false;e.jour=1;M.heros.visible=true;await suite('matin')},
  async reprendre(){connaitre();if(S.etape=='fin')return fin();await suite(S.etape)}}}
