// Le chapitre 8, « Le dernier matin ». Tout ce qui se dit et se règle est dans contenu/chapitre8.json ; ici, le déroulé.
// Naël et Mamina traversent le lac que Zénith a bâti par-dessus. Deux regards sur le même lieu : le lac sous la ville (lac8), et le gué de Mirelac
// tel que Mamina s'en souvient (lac8s). Puis le sommet, Midi, la cage, et les Bas-Fonds au matin.
import {Sons} from './sons.js';import {UI,$,attendre,typo} from './interface.js';import {duel} from './repartie.js';import {Veille} from './veille.js';
import {calque,gue,relais,tringle,signes,mosaique} from './symetrie.js';
export async function chapitre8(J,C1){
const{M,S,IN,PA,aller,baisser}=J,C=await J.lire('chapitre8'),O=C.objectifs,A=C.agir,bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,mini=(f,...a)=>window.jeu?.essai?window.jeu.essai(f,a,0):vite()?attendre(60).then(()=>0):f(...a),note=k=>UI.note(C.notes[k][0],UI.remplir(C.notes[k][1]),UI.remplir(C.notes[k][2]),6500),scene=(n,v)=>UI.scene(C.scenes[n],v),court=n=>attendre(window.jeu?.presse?30:n);
const tours={},avant=J.causer;J.causer=async(k,a)=>{const Q=S.chapitre==8&&C.causeries[k];if(!Q)return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%Q.length;await UI.scene(Q[i])};
const placer=(a,[x,y],dir)=>{if(!a)return;a.route=null;a.poser(x,y);a.px=x;a.py=y;if(dir!=null)a.dir=a.vise=dir},pas=(a,p,v=2.6,g)=>{const c=a.ep.chemin([a.x,a.y],p);return M.marcher(a,c.length?c:[p],v,g)};
const gens=()=>M.e.vie.gens,CLASSES=['eteint7','lanternes7','sombre7','sombre6','eteint6','nuit6','aube6'],ambiance=c=>{document.body.classList.remove(...CLASSES);if(c)document.body.classList.add(c)};
// --- le gué : des cases de 1,5 m comptées depuis la borne ---
const U=1.5,BORNE=[0,1],W=([i,j])=>[BORNE[0]+U*i,BORNE[1]+U*j],NORD=C.gue.sud.map(([i,j])=>[-i,-j]).reverse(),RELAIS=[2.5,16.5];
const ENTREE=[-7.6,-10.6],PONTON=[-7.5,-8.7],PILE=[-5.4,-8.8],QUAI_N=[7.5,10.9],GRILLE=[0,23.0],TABLE=[-4.35,2.2];
const LENT={...PA.heros.nael,vitesse:3.1,geste:'Walking_A',lent:[9,'Walking_A']}; // au bras de Mamina, on ne court pas
// la ronde des deux drones (et, dans le souvenir, des deux flotins) : une boucle autour du relais ; le second est toujours le symétrique du premier
const boucle=t=>{const g=t*.42,r=3.2+.7*Math.sin(2*g+.6);return[RELAIS[0]+r*Math.cos(g),RELAIS[1]+r*Math.sin(g)]},jumeau=([x,y])=>[2*RELAIS[0]-x,2*RELAIS[1]-y];
const mam=()=>M.E.lac8?.vie.betes.find(a=>a.d.id=='mamina');
// --- ce que le chapitre ajoute aux lieux ---
// le plan des pas : chaque dalle du gué est peinte à part ; on relie ici leurs milieux pour que l'on marche de l'une à l'autre sans tomber dans un trou du plan
const ouvrir=(e,[x0,y0,x1,y1])=>{const K=e.P.K,p=e.pas;for(let l=Math.max(0,Math.floor((y0-K.sud)/p));l<=Math.floor((y1-K.sud)/p)&&l<e.G.length;l++){const r=e.G[l],a=Math.max(0,Math.floor((x0-K.ouest)/p)),b=Math.min(r.length-1,Math.floor((x1-K.ouest)/p));e.G[l]=typeof r=='string'?r.slice(0,a)+'1'.repeat(b-a+1)+r.slice(b+1):r.map((v,i)=>i>=a&&i<=b?'1':v)}};
const relier=(e,L,d=.5)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]];ouvrir(e,[Math.min(a[0],b[0])-d,Math.min(a[1],b[1])-d,Math.max(a[0],b[0])+d,Math.max(a[1],b[1])+d])}};
const SUD=[[-7.5,-9.5],...[[-5,-6],...C.gue.sud,[-1,-2]].map(W)],NORD_=[[1.5,4],...NORD.map(W),[7.5,10],[7.5,10.9]];
const plaques=on=>{const e=M.E.lac8;if(!e?.plaques8)return;e.plaques8.forEach(o=>o.m.visible=on);e.eau8.forEach(b=>b.on=!on);e.pile8.forEach(o=>o.m.visible=!on)};
J.crochets.lac8=async e=>{relier(e,SUD);relier(e,NORD_);e.plaques8=[];e.eau8=[];e.pile8=[];for(const c of NORD){const[x,y]=W(c),b={on:true,r:[x-.76,y-.76,x+.76,y+.76]};e.bloque.push(b);e.eau8.push(b);e.plaques8.push(await e.objet('images/objets/plaque8_sol.webp',x,y,U*e.P.s,{pied:.5,sol:true,visible:false}))}
  for(let i=0;i<4;i++)e.pile8.push(await e.objet('images/objets/plaque8_sol.webp',PILE[0]+1.5+i*.05,PILE[1]+.5+i*.13,.75,{pied:.5}));plaques(!!S.gue8)};
J.crochets.lac8s=async e=>{relier(e,SUD);const h=e.heros,a=await M.acteur('lac8s','celeste50',h.x,h.y,{fantome:.3});a.repos='Idle';h.visible=h.m.visible=h.o.visible=false;const i=e.gens.indexOf(h);if(i>=0)e.gens.splice(i,1);e.heros=a;a.jouer('Idle');
  // le blanc du souvenir : au nord de la borne, Mamina ne voit plus le gué
  e.brume8=[];for(const[x,y,t]of[[-2.5,6.2,4.2],[1.5,7.4,4.8],[5.2,6.0,4.4],[8.6,7.6,4.6],[3.4,8.8,4.2],[-.6,8.6,3.8],[11.2,6.4,3.8],[6.8,9.0,3.6]]){const o=await e.objet('images/objets/brume8.webp',x,y,t,{pied:.62});o.m.zIndex+=300;o.x0=x;e.brume8.push(o)}
  e.flotins8=[];for(const s of[0,1]){const f=await M.acteur('lac8s','flotin',RELAIS[0]+(s?-3:3),RELAIS[1],{taille:.9});f.occupe=true;f.repos='Walk';f.jouer('Walk');e.flotins8.push(f)}
  let t=0;e.maj_.push(dt=>{t+=dt;e.brume8.forEach((o,k)=>o.poser(o.x0+Math.sin(t*.22+k*1.7)*.7,o.y));const p=boucle(t*1.5),q=boucle(t*1.5+.08),[a,b]=e.flotins8;a.poser(...p);a.px=a.x;a.py=a.y;a.vers(...q);const p2=jumeau(p);b.poser(...p2);b.px=b.x;b.py=b.y;b.vers(...jumeau(q))})};
J.crochets.aube8=async e=>{for(const a of e.vie.betes)if(a.d.fige){a.pierre=1;a.t=.01;a.occupe=true;a.route=null}};
// --- les deux regards : le même endroit, vu par Naël ou par Mamina ---
const B=$('#b_epoque');let offert=false,passe=false,bras=true;
const offrir=on=>{offert=on;B.hidden=!on;if(on){const t=C.regards[M.ici=='lac8s'?'zenith':'souvenir'];B.setAttribute('aria-label',t);B.title=t+' (T)';let s=B.querySelector('span');if(!s){s=document.createElement('span');B.append(s)}s.textContent=t}B.classList.toggle('regard8',on)};
const basculer=async vers=>{vers??=M.ici=='lac8'?'lac8s':'lac8';if(passe||M.ici==vers||!['lac8','lac8s'].includes(M.ici))return false;passe=true;try{const h=M.heros,ou=[h.x,h.y],d=h.dir,etait=J.libre;await J.lieu(vers);{const e=M.E[vers];let p=e.libre(...ou)?ou:null;for(let r=.4;!p&&r<=1.2;r+=.4)for(let k=0;k<10&&!p;k++){const q=[ou[0]+r*Math.cos(k*.628),ou[1]+r*Math.sin(k*.628)];if(e.libre(...q))p=q}if(!p){note(vers=='lac8s'?'blanc':'mur');bruit('rate',.3);return false}ou[0]=p[0];ou[1]=p[1]}
  J.jouer(false);J.allure=vers=='lac8'&&bras?LENT:null;await J.passer(vers,ou,d,{});M.heros.visible=true;if(vers=='lac8'){const m=mam();if(m&&!m.reste){const p=M.e.vie.derriere(M.heros,m.d.cote);placer(m,p,d)}}offrir(offert);if(etait)J.jouer(true);return true}finally{passe=false}};
B.addEventListener('click',()=>{if(offert&&J.libre&&S.chapitre==8&&['lac8','lac8s'].includes(M.ici)){bruit('clic',.4);basculer()}});
const attendreRegard=async(vers,objectif)=>{UI.objectif(objectif);B.classList.add('appel8');if(vite())await basculer(vers);else{J.jouer(true);await new Promise(r=>{const i=setInterval(()=>{if(M.ici==vers&&J.libre){clearInterval(i);r()}},120)});J.jouer(false)}B.classList.remove('appel8')};
// --- arriver quelque part ---
const chezMamina=async(ou=[-3.3,2.3],dir=6)=>{J.gardes=null;await J.noir(true);if(M.ici=='m_mamina')placer(M.heros,ou,dir);else await J.entrer('m_mamina',ou,dir,{doux:true});ambiance('eteint7');offrir(false);J.allure=null;M.cadrer({x:-2,y:3,m:9},true);await attendre(250);await J.noir(false)};
const lac=async(ou,dir=4)=>{J.gardes=['lac8','lac8s'];if(M.ici=='lac8s')await basculer('lac8');if(M.ici=='lac8'){plaques(!!S.gue8);J.allure=bras?LENT:null;return}await J.noir(true);await J.entrer('lac8',ou,dir,{doux:true});ambiance(null);plaques(!!S.gue8);const m=mam();if(m){m.reste=false;placer(m,[ou[0]-.9,ou[1]-.6],dir)}J.allure=bras?LENT:null;M.cadrer(null,true);await attendre(250);await J.noir(false)};
const DEVANT=[0,12.9],FLEUR=[0,16.3],PLATEAUX=[[-2.03,20.2],[2.03,20.2]],COINS=[[-.3,.16],[.3,.16],[-.3,-.16],[.3,-.16]];
const lever=(o,z)=>{const P=o.ep.P,k=P.k;o.m.u.uRect.set([P.X(o.x)-o.l*k/2,P.Y(o.y,z)-o.haut*k*o.pied,o.l*k,o.haut*k])};
// les Pierres sur les deux plateaux de la Grande Balance : une à gauche, une à droite, et ainsi de suite
const pierres=async n=>{const e=M.E.sommet6;e.pierres8??=[];for(let i=e.pierres8.length;i<n;i++){const[px,py]=PLATEAUX[i%2],[dx,dy]=COINS[i>>1],o=await e.objet('images/objets/pierre8.webp',px+dx,py+dy,.5,{pied:.5});o.ep=e;lever(o,2.12);o.m.u.uPied=e.P.profondeur(18.4);o.m.zIndex=100+(e.P.K.nord-18.4)*10+i*.01;e.pierres8.push(o);
  if(i<2){const L=e.P.lueur(M.troupe.ombre,e.P.X(px),e.P.Y(py,2.1),e.P.k*1.5,0xbfe8ff,.3);L.zIndex=3}}};
const sommet=async(ou=[1.2,5.6],n=0)=>{J.gardes=null;await J.noir(true);S.funi6=1;offrir(false);J.allure=null;if(M.ici=='sommet6')placer(M.heros,ou,4);else await J.entrer('sommet6',ou,4,{doux:true});ambiance('eteint6');const e=M.e;e.mamina8??=await M.acteur('sommet6','mamina',ou[0]-1.7,ou[1]-.3);e.mamina8.repos='Idle';e.mamina8.occupe=true;placer(e.mamina8,n?[-1.9,12.4]:[ou[0]-1.7,ou[1]-.3],n?3:4);await pierres(n);M.cadrer(null,true);await attendre(250);await J.noir(false)};
// 1. Chez Mamina : la huitième Pierre, et le médaillon du passeur
async function leDepart(){await chezMamina();const g=gens().mamina;if(g){g.visible=true;g.occupe=true}await scene('depart');await aller({x:TABLE[0],y:TABLE[1],z:1.7,r:1.6,texte:A.medaillon},O.medaillon);M.heros.une?.('Interact');await mini(calque,C);await scene('depart_fin');if(g)g.occupe=false;M.cadrer(null)}
// 2. Le lac sous la ville, puis le même lac dans le souvenir de Mamina
async function laRive(){bras=true;await lac(ENTREE,4);offrir(false);note('lac');M.cadrer({x:-3,y:-3,m:24});await scene('rive');await scene(S.mer7==2?'rive_taire':'rive_dire');await scene('rive2');M.cadrer(null);offrir(true);await attendreRegard('lac8s',O.souvenir);
  note('mirelac');await scene('souvenir');note('regards');await aller({x:PONTON[0],y:PONTON[1],z:1.4,r:1.7,texte:A.ponton},O.ponton);M.cadrer({x:-4.5,y:-4,m:13});await UI.scene(C.scenes.ponton.slice(0,2));M.cadrer({x:3.5,y:6,m:16});await UI.scene(C.scenes.ponton.slice(2));M.cadrer(null);await basculer('lac8')}
// 3. Les sept plaques : à l'envers des sept dalles, autour de la borne
async function leGue(){await lac(PONTON,4);offrir(true);await scene('plaques');await aller({x:PILE[0],y:PILE[1],z:1.2,r:1.7,texte:A.plaques},O.plaques);if(M.ici!='lac8')await basculer('lac8');M.heros.une?.('Interact');M.cadrer({x:1,y:1,m:22});
  await mini(gue,C,async()=>{bruit('epoque',.3,.6);await scene('gue_bruit')});S.gue8=1;J.garder();const e=M.E.lac8;e.pile8.forEach(o=>o.m.visible=false);for(const[i,o]of e.plaques8.entries()){o.m.visible=true;e.eau8[i].on=false;bruit('eau',.35,1+i*.05);await court(330)}await scene('gue_fin');M.cadrer(null)}
// 4. La borne du milieu, puis la rive nord
async function laBorne(){await lac(PILE,4);offrir(true);await aller({x:BORNE[0],y:BORNE[1],z:1.6,r:2.1,texte:A.borne},O.borne);if(M.ici!='lac8')await basculer('lac8');M.cadrer({x:0,y:1,m:11});await scene('borne');await scene(S.maison?'borne_maison':'borne_quelconque');M.cadrer(null);
  await aller({x:QUAI_N[0],y:QUAI_N[1],z:1.4,r:1.6,texte:'Monter sur le quai'},O.nord);if(M.ici!='lac8')await basculer('lac8')}
// 5. Le relais : deux drones, toujours à l'opposé l'un de l'autre. Un seul est allumé.
async function leRelais(){await lac(QUAI_N,4);offrir(false);const e=M.E.lac8,h=M.heros,m=mam(),V=new Veille(J,e,{...IN,vue:{...IN.vue,...C.relais_vue}});await V.ajouter(boucle(0),null,0);await V.ajouter(jumeau(boucle(0)),null,1);const[a,b]=V.L;let t=0,qui=null;V.abri=[...QUAI_N];
  const f=dt=>{if(!V.repere&&!V.L.some(d=>d.doute>.12))t+=dt;const p=boucle(t),q=boucle(t+.06),c=Math.atan2(q[1]-p[1],q[0]-p[0]),p2=jumeau(p);a.x=p[0];a.y=p[1];a.cap=c;a.vers(...q);b.x=p2[0];b.y=p2[1];b.cap=c+Math.PI;b.vers(...jumeau(q));V.maj(dt);
    // pris : le drone éteint se montre s'il est celui qui a vu Naël ; une fois revenu sur le quai, une note dit lequel des deux c'était
    if(V.repere&&!qui)qui=b.doute>=a.doute?'pris_eteint':'pris_allume';else if(!V.repere&&qui&&J.libre){note(qui);qui=null}
    const montre=V.repere&&qui=='pris_eteint';b.visible=montre;b.lampe.m.visible=montre;b.halo.alpha=montre?1:.3};J.images.push(f);
  M.cadrer({x:RELAIS[0],y:RELAIS[1]-1.5,m:17});await scene('nord');M.cadrer(null);offrir(true);await attendreRegard('lac8s',O.flotins);M.cadrer({x:RELAIS[0],y:RELAIS[1]-1,m:14});await scene('flotins');M.cadrer(null);await basculer('lac8');offrir(false);
  M.cadrer({x:RELAIS[0],y:RELAIS[1]-1.5,m:17});await scene('relais');await mini(relais,C);await scene('relais_passer');M.cadrer(null);
  // Naël y va seul, accroupi s'il veut : Mamina attend sur le quai
  if(m)m.reste=true;bras=false;J.allure=null;baisser(true);$('#b_allure').hidden=false;M.large=true;if(vite()){placer(h,[RELAIS[0],RELAIS[1]-1.4],4)}else{V.active=true;await aller({x:RELAIS[0],y:RELAIS[1],z:2.2,r:1.7,texte:A.relais},O.relais);V.active=false}
  h.une?.('Interact');bruit('verrou',.6,.6);J.images.splice(J.images.indexOf(f),1);V.active=false;$('#alerte').style.opacity=0;
  // les deux drones se posent, face à face, de part et d'autre du relais
  {const P=[[RELAIS[0]+2.2,RELAIS[1]-1.2],jumeau([RELAIS[0]+2.2,RELAIS[1]-1.2])];for(const[i,d]of V.L.entries()){d.oeil?.retirer();d.lampe.m.visible=false;d.halo.visible=false;d.visible=true;d.x=P[i][0];d.y=P[i][1];d.z=-.25;d.vers(...RELAIS)}V.L=[];for(const s of V.traces)s.destroy();V.traces=[]}baisser(false);$('#b_allure').hidden=true;M.large=false;S.relais8=1;J.garder();if(m){m.reste=false}bras=true;J.allure=LENT;M.cadrer({x:RELAIS[0],y:RELAIS[1]-2,m:14});await court(900);await scene('relais_fin');M.cadrer(null)}
// 6. La Porte du Reflet : la tringle de droite, dans le prolongement de l'autre
async function laPorte(){await lac(QUAI_N,4);offrir(true);await aller({x:GRILLE[0],y:GRILLE[1],z:2,r:1.9,texte:A.porte},O.porte);if(M.ici!='lac8')await basculer('lac8');M.heros.vers(0,26);M.cadrer({x:0,y:23.6,m:11});await scene('porte');await mini(tringle,C);bruit('verrou',.6,.8);await UI.scene(C.scenes.porte_fin.slice(0,1));await UI.scene(C.scenes.porte_fin.slice(1));offrir(false);J.allure=null;M.cadrer(null)}
// 7. Le sommet : huit Pierres, quatre et quatre
async function laBalance(){await sommet();note('sommet');M.cadrer({x:0,y:18,m:21});await scene('sommet');M.cadrer(null);pas(M.e.mamina8,[-1.9,12.4],1.5);await aller({x:DEVANT[0],y:DEVANT[1],z:2,r:2,texte:A.balance},O.balance);placer(M.heros,DEVANT,4);M.cadrer({x:0,y:19.5,m:17});await mini(signes,C);
  for(let i=1;i<=8;i++){await pierres(i);bruit('gem',.4,.8+i*.06);await court(280)}S.balance8=1;J.garder();await court(500);bruit('verrou',.6,.5);await scene('balance_fin');M.cadrer(null)}
// 8. Tenir tête à Midi : huit mensonges, un nombre après l'autre
async function midi(){if(M.ici!='sommet6'||!M.e.mamina8)await sommet(DEVANT,8);else await pierres(8);const g=M.e.mamina8;M.cadrer({x:0,y:15,m:13});await scene('midi');await scene(S.cassette7=='berceuse'?'midi_cassette':'midi_conseil');note('midi');
  const r=vite()?{piques:S.cris_essai||0}:await duel(M,C.duel,{celeste:M.heros,garde:{visible:true,poser(){},vers(){}},sommeil:C.duel.reglages.sommeil[0]});S.cris8=r.piques;placer(M.heros,DEVANT,4);M.heros.visible=true;M.cadrer({x:0,y:15,m:13});
  bruit('epoque',.4,.6);await scene('midi_fin');await scene(S.cris8?'midi_crie':'midi_doux');await scene(S.aveu==2?'midi_aveu_taire':'midi_aveu_dire');await scene('midi_question');
  if(!S.ville8){const K=C.choix,v=vite()?(S.ville_essai||1):await UI.confirmer(`<div class="carte choix_vie"><h2>${typo(K.titre)}</h2><p>${typo(K.texte)}</p></div>`,[[typo(K.dire),1],[typo(K.taire),2]]);S.ville8=v;J.garder()}
  await scene(S.ville8==1?'ville_dire':'ville_taire');UI.note(...(S.ville8==1?C.choix.note_dire:C.choix.note_taire),4200);if(g)g.vers(0,16);M.cadrer(null)}
// 9. La serrure de verre, l'Aubélion, la mèche
async function laCage(){if(M.ici!='sommet6'||!M.e.mamina8)await sommet(DEVANT,8);const e=M.e,g=e.mamina8;M.cadrer({x:0,y:15,m:12});await scene('cage');M.cadrer(null);await aller({x:0,y:13.3,z:2.2,r:2.4,texte:A.cage},O.cage);M.heros.une?.('Interact');M.cadrer({x:0,y:15,m:12});await mini(mosaique,C);
  bruit('gem',.6,.6);const L=e.P.lueur(M.troupe.ombre,e.P.X(FLEUR[0]),e.P.Y(FLEUR[1],1.6),e.P.k*9,0xbfe8ff,.0);L.zIndex=900;for(let k=0;k<=20;k++){L.alpha=Math.sin(k/20*Math.PI)*.95;await court(70)}L.visible=false;
  const au=e.aubelion8??=await M.acteur('sommet6','aubelion',0,13.4,{taille:1.15});au.occupe=true;au.pierre=1;au.t=.01;placer(au,[0,13.6],0);placer(M.heros,[1.5,11.2],5);if(g)placer(g,[-1.7,11.4],3);M.cadrer({x:0,y:12.6,m:10});await scene('cage_fin');M.cadrer(null);
  await aller({a:au,z:2.2,r:2,texte:A.aubelion},O.aubelion);M.heros.vers(au.x,au.y);M.cadrer({x:0,y:12.8,m:8});M.heros.une?.('Interact');await scene('meche');await UI.scene(C.scenes.leve.slice(0,2));au.pierre=0;au.jouer('Idle');bruit('niveau',.5,.7);await UI.scene(C.scenes.leve.slice(2,3));
  if(g){placer(g,[-.95,12.7],2);g.vers(au.x,au.y)}au.vers(-1,12.7);await UI.scene(C.scenes.leve.slice(3,5));au.occupe=true;M.cadrer({x:4,y:13,m:16});M.marcher(au,[[5,12.6],[12,13.4],[19,14]],4.6,'Walk');await UI.scene(C.scenes.leve.slice(5));await J.noir(true);au.visible=au.m.visible=au.o.visible=false;M.cadrer(null)}
// 10. Les Bas-Fonds : le premier matin
const BANC=[3.4,1.2],TISON=[17.4,4.8],SIEGE_M=[3.05,1.45],SIEGE_N=[3.75,.65],DEBOUT=[3.8,-.4];
// Mamina sur le banc, Tison à ses pieds
const asseoir=()=>{const e=M.E.aube8,m=e.vie.betes.find(a=>a.d.id=='mamina'),ti=e.vie.betes.find(a=>a.d.id=='tison8');if(m){m.reste=true;m.route=null;m.repos='Sit_Floor_Idle';m.poser(...SIEGE_M,.3);m.px=m.x;m.py=m.y;m.dir=m.vise=7;m.jouer('Sit_Floor_Idle');m.occupe=true}if(ti){ti.pierre=0;ti.d.suit=1;ti.reste=true;ti.route=null;placer(ti,[2.45,.55],1);ti.occupe=false}};
async function lAube(){const v=$('#vue');J.gardes=null;await J.noir(true);ambiance(null);if(M.ici=='aube8')J.oublier('aube8');await J.entrer('aube8',[-.9,15.4],0,{doux:true});offrir(false);J.allure=LENT;const e=M.e,h=M.heros,m=e.vie.betes.find(a=>a.d.id=='mamina'),ti=e.vie.betes.find(a=>a.d.id=='tison8');if(m)placer(m,[-1.9,15.0],0);
  v.style.transition='';v.style.filter='brightness(.34) saturate(.5)';M.cadrer({x:0,y:6,m:26},true);await attendre(250);await J.noir(false);note('aube');await UI.scene(C.scenes.aube.slice(0,1));v.style.transition='filter 7s ease-in';v.style.filter='brightness(1.06) saturate(1.08)';bruit('epoque',.35,.5);await court(2600);await UI.scene(C.scenes.aube.slice(1));await scene(S.ville8==2?'aube_taire':'aube_dire');
  M.cadrer({x:2,y:1,m:30});await scene('statues');for(const a of e.vie.betes)if(a.d.fige&&a!==ti){a.pierre=0;a.occupe=false;bruit('gem',.3,1+Math.random()*.5);await court(420)}await court(600);
  if(ti){M.cadrer({x:TISON[0]-2,y:TISON[1],m:11});await scene('tison');ti.pierre=0;ti.occupe=true;bruit('niveau',.5,1.1);await court(500);M.cadrer({x:((m||h).x+TISON[0])/2,y:(m||h).y-2,m:24});await pas(ti,[(m||h).x+.9,(m||h).y-.5],5.4,'Walk');ti.vers((m||h).x,(m||h).y);ti.jouer(ti.D?.gestes?.Dance?'Dance':'Idle');await scene('tison_fin');M.cadrer({x:(m||h).x,y:(m||h).y,m:10});ti.jouer('Idle');ti.occupe=false;ti.d.suit=1;ti.d.cote=-1.3;ti.d.vmax=4}
  v.style.transition='';v.style.filter='brightness(1.06) saturate(1.08)';M.cadrer(null);await aller({x:DEBOUT[0],y:DEBOUT[1],z:1.3,r:1.8,texte:A.banc},O.banc);
  asseoir();h.route=null;h.poser(...SIEGE_N,.3);h.px=h.x;h.py=h.y;h.dir=h.vise=7;h.repos='Assis';h.jouer('Assis');M.cadrer({x:BANC[0],y:BANC[1],m:8});const n=[S.verite,S.maison,S.aveu==1,S.mer7==1].filter(Boolean).length;
  await scene('banc');await scene(n==4?'banc_vrai':n==0?'banc_doux':'banc_entre');await UI.scene(C.scenes.dernier.slice(0,3));bruit('niveau',.4,.6);await UI.scene(C.scenes.dernier.slice(3));await court(900)}
async function fin(){S.etape='8_fin';J.garder();const F=C.fin,v=$('#vue');v.style.transition='';v.style.filter=M.ici=='aube8'?'brightness(1.06) saturate(1.08)':'';await J.noir(false);await attendre(400);
  // la carte de fin ; « Mes choix » ouvre le carnet : ce que l'élève a répondu au fil des chapitres, et ce que cela a changé
  const K=C.carnet,val=k=>S[k]==null?null:typeof S[k]=='boolean'?(S[k]?'oui':'non'):String(S[k]),nv=[S.verite,S.maison,S.aveu==1,S.mer7==1].filter(Boolean).length;
  const lignes=K.lignes.map(L=>[L,L.cas[val(L.cle)]]).filter(x=>x[1]).map(([L,c])=>`<li><small>${L.ou}</small><b>${typo(c[0])}</b>${c[1]?`<span>${typo(c[1])}</span>`:''}</li>`).join('');
  for(;;){const v=await UI.confirmer(`<div class="carte bilan_fin fin8"><h2>${F.titre}</h2><div class="jours"><div><b>${F.gauche[0]}</b><span>${F.gauche[1]}</span><small>${F.gauche[2]}</small></div><div class="n"><b>${F.droite[0]}</b><span>${F.droite[1]}</span><small>${F.droite[2]}</small></div></div><p>${typo(F.texte)}</p></div>`,[[K.bouton,2],[F.promenade,1,1]]);if(v!=2)break;
    await UI.confirmer(`<div class="carte carnet8"><h2>${K.titre}</h2><p>${typo(K.texte)}</p><ul>${lignes}</ul><p class="banc8">${typo(K.banc[nv==4?'tout':nv==0?'rien':'entre'])}</p></div>`,[[K.retour,1,1]])}

  UI.objectif(null);M.cadrer(null);J.muet=false;offrir(false);if(M.ici!='aube8'){await J.noir(true);ambiance(null);await J.entrer('aube8',DEBOUT,0,{doux:true});for(const a of M.e.vie.betes)if(a.d.fige){a.pierre=0;a.occupe=false}v.style.filter='brightness(1.06) saturate(1.08)';asseoir();await J.noir(false)}
  const h=M.heros;h.repos='Idle';h.jouer('Idle');placer(h,DEBOUT,0);J.allure=null;h.visible=true;J.jouer(true)}
const E=[['8_depart',leDepart],['8_rive',laRive],['8_gue',leGue],['8_borne',laBorne],['8_relais',leRelais],['8_porte',laPorte],['8_balance',laBalance],['8_midi',midi],['8_cage',laCage],['8_aube',lAube]];
const CLES={gue8:3,relais8:5,balance8:7},TOUT={radio:1,grand:1,grille:1,ballon:1,banc:1,jardin:1,barriere:1,carnet_i:1,fil:1,flocon:1,gros:1,tison:1,boite:1,foulard:1,vesper:1,barreau:1,galerie:1,cage:1,garde6:1,funi6:1,calme6:1,nuit6:1,meche7:1,boite7:1,pierres7:1};
async function suite(id){C1.connaitre();ambiance(null);$('#vue').style.filter='';Object.assign(S,TOUT,{chapitre:8,dormeurs:3,faits:{pile:1,antenne:1,lampes:1},fete:{oeufs:1,cerises:1,maman:1},vannes:[0,1,2]});S.dispute??=2;S.aveu??=1;S.mer7??=1;S.cassette7??='verite';S.verite??=true;S.maison??=true;const n=Math.max(0,E.findIndex(e=>e[0]==id));for(const k in CLES)if(n>=CLES[k])S[k]=1;if(n>=8)S.ville8??=1;
  for(let i=n;i<E.length;i++){S.etape=E[i][0];J.garder();await E[i][1]()}await fin()}
return{C,suite,E,basculer,essai:{sommet,pierres},debut:()=>{for(const k of[...Object.keys(CLES),'ville8','cris8'])delete S[k];for(const l of['lac8','lac8s','aube8','sommet6','m_mamina'])J.oublier(l);return suite('8_depart')},reprendre:()=>{if(S.etape!='8_fin')return suite(S.etape);C1.connaitre();S.chapitre=8;return fin()}}}
