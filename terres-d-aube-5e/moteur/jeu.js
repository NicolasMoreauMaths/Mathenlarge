// Le jeu : l'image, les commandes, les lieux et leurs habitants, la partie gardée. L'histoire est dans chapitre1.js (et cour.js pour la suite déjà jouable).
import {depot,trouverDepot} from './depot.js';
import * as T from '../lib/bibliotheques.js';import {Ecran} from './ecran.js';import {Sons} from './sons.js';import {Reglages} from './reglages.js';import {UI,$,el,attendre,hasard,ico,typo} from './interface.js';
import {Monde} from './monde.js';import {Pas} from './pas.js';import {Vie} from './vie.js';import {boussole} from './boussole.js';
// CONTENU : tous les textes en un seul fichier, quand le jeu est livré en paquet (outils/paquet.py)
const lire=f=>Promise.resolve(window.CONTENU).then(C=>C?.[f]?structuredClone(C[f]):fetch(`contenu/${f}.json`).then(r=>r.json())),tactile=matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('tactile',tactile);
// Les chapitres sont demandés tout de suite, tous ensemble ; ils se préparent plus bas, dans l'ordre.
const chap=k=>import(`./chapitre${k}.js`);for(let k=1;k<9;k++)chap(k).catch(()=>{});
const ou=trouverDepot();const [PA,TX,RE,IN,SO]=await Promise.all(['partie','textes','repartie','infiltration','sons'].map(lire));const persos=await ou;
Sons.preparer(SO);Reglages.preparer(PA.reglages);UI.noms=PA.noms;const H=TX.titres;$('#titre h1').textContent=H.nom;$('#titre .sur').textContent=H.sur;$('#titre .sous').textContent=PA.seul?H.sous_nael:H.sous;$('#titre .essai').textContent=PA.seul?H.essai_nael:H.essai;
const app=new T.Application();await app.init({background:'#070b20',resolution:Math.min(devicePixelRatio||1,Ecran.telephone?2:1.5),autoDensity:true,antialias:false,width:Ecran.l,height:Ecran.h,preference:'webgl'});$('#vue').append(app.canvas);Ecran.quand=()=>{app.renderer.resize(Ecran.l,Ecran.h)};
const M=new Monde(app);let libre=false,main=null,tenu=null,action=null;const etat={};
const jauge=$('#charge i'),avance=v=>jauge&&(jauge.style.width=4+v*94+'%');await M.preparer(persos);
// --- commandes ---
const touches=new Set(),DIR={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
addEventListener('keydown',e=>{if(e.code=='KeyM')$('#b_son').click();if((e.code=='KeyC'||e.key=='Shift')&&!e.repeat&&!$('#b_allure').hidden)$('#b_allure').click();if(e.code=='KeyT'&&!$('#b_epoque').hidden)$('#b_epoque').click();if(DIR[e.code]){touches.add(e.code);if(libre)e.preventDefault()}if(libre&&action&&['Space','Enter','NumpadEnter'].includes(e.code)&&!e.repeat){e.preventDefault();$('#action').click()}});addEventListener('keyup',e=>touches.delete(e.code));addEventListener('blur',()=>{touches.clear();tenu=null});
const vue=$('#vue');vue.addEventListener('pointerdown',e=>{if(!libre||e.button)return;e.preventDefault();vue.setPointerCapture(e.pointerId);const p=Ecran.point(e);tenu={p0:p,p,t:performance.now(),tac:e.pointerType!='mouse'}});vue.addEventListener('pointermove',e=>{if(tenu)tenu.p=Ecran.point(e)});
const pas=new Pas(M);
// Un appui bref : le héros va jusqu'au point touché. Un appui long : il suit, et s'arrête quand on lâche.
const lacher=()=>{if(!tenu)return;const t=tenu;tenu=null;main?.remove();main=null;if(!libre||J.pilote)return;if(performance.now()-t.t<230&&Math.hypot(t.p[0]-t.p0[0],t.p[1]-t.p0[1])<14)pas.aller(M.P.sol(...t.p))};vue.addEventListener('pointerup',lacher);vue.addEventListener('pointercancel',lacher);
// Debout ou accroupi : deux allures (contenu/partie.json, « heros »).
let bas=false;const allure=()=>{const c=J.allure||PA.heros[M.heros.nom];return bas&&c.accroupi||c};
const baisser=(on,bruit)=>{const h=M.heros;bas=on;if(h){h.repos=allure().repos||'Idle';if(!h.fige&&!h.route)h.jouer(h.repos)}const b=$('#b_allure');b.querySelector('span').textContent=on?'Se lever':'S\'accroupir';b.querySelector('.ico').style.setProperty('--i',`url(images/icones/${on?'person-simple-run':'arrow-fat-down'}.svg)`);if(bruit)Sons.bruit('foulee1',.3,on?.8:1.15)};
$('#b_allure').onclick=()=>{if(libre)baisser(!bas,1)};
// Clavier et manette : une direction. Souris maintenue : le héros va vers le pointeur, tout de suite.
function diriger(dt){const h=M.heros,c=allure();let x=0,y=0,f=1,suit=null;for(const k of touches){x+=DIR[k][0];y+=DIR[k][1]}
  if(tenu&&!x&&!y){if(tenu.tac){const dx=tenu.p[0]-tenu.p0[0],dy=tenu.p[1]-tenu.p0[1],d=Math.hypot(dx,dy);if(d>5){x=dx;y=-dy/M.P.s;f=Math.max(.4,Math.min(1,d/34));if(!main){main=el('<div class="manette"><i></i></div>');document.body.append(main);main.style.translate=`${tenu.p0[0]}px ${tenu.p0[1]}px`}const r=Math.min(1,40/d);main.firstElementChild.style.transform=`translate(${dx*r}px,${dy*r}px)`;
      // le doigt part loin : la manette le suit, on n'a jamais à revenir en arrière
      if(d>56){const e=(d-56)/d;tenu.p0=[tenu.p0[0]+dx*e,tenu.p0[1]+dy*e];main.style.translate=`${tenu.p0[0]}px ${tenu.p0[1]}px`}}}
    else suit=M.P.sol(...tenu.p)}
  if(J.pilote){J.pilote(dt,x||y?[x,y,f]:null,suit);return} // un voyage : les mêmes commandes conduisent le radeau (voyage.js)
  if(h.route&&!x&&!y&&!suit){pas.arreter();M.regard=null;return}h.route=null;pas.maj(dt,x||y?[x,y,f]:null,suit,c);
  // la caméra prend un peu d'avance du côté où l'on va
  M.regard=[pas.vx*.32,pas.vy*.32];
  const m=marque();if(pas.but&&!suit){m.position.set(M.P.X(pas.but[0]),M.P.Y(pas.but[1]));m.alpha=.75+.2*Math.sin(performance.now()/130)}else m.alpha=Math.max(0,m.alpha-dt*4)}
// le rond de lumière, là où l'on a cliqué
const marques={};function marque(){const e=M.e;return marques[e.nom]?.destroyed===false?marques[e.nom]:marques[e.nom]=(()=>{const m=e.P.lueur(M.troupe.ombre,0,0,e.P.k*1.1,e.qui=='nael'?0x9ff2ff:0xffe2a0,0);m.height*=.7;m.zIndex=2;return m})()}
// --- ce que l'on peut faire ici ---
// Un point de quête porte une balise. S'il est dans un autre lieu, la balise se pose sur la porte qui y mène. Le reste (parler, caresser, entrer) se propose sans balise.
let points=[],B=null;const porteVers=n=>B?.porteVers(n);
const point=o=>{o.lieu??=M.ici;o.et=o.discret?{retirer(){}}:UI.etiquette('<i></i>',()=>{if(o.lieu==M.ici)return[o.a?.x??o.x,o.a?.y??o.y,o.z||1.7];const p=porteVers(o.lieu);return p?[p.x,p.y,p.z||2]:[0,0,-99]},'balise');points.push(o);return new Promise(r=>o.fait=r)};const effacer=()=>{points.forEach(o=>o.et.retirer());points=[];montrerAction(null)};
const montrerAction=o=>{if(action===o)return;action=o;const b=$('#action');b.hidden=!o;if(o)b.querySelector('span').textContent=o.texte};
$('#action').onclick=()=>{const o=action;if(!o||!libre)return;Sons.bruit('clic',.4);M.heros.route=null;pas.arreter();M.heros.vers(o.a?.x??o.x,o.a?.y??o.y);if(o.agir)o.agir();else o.fait(o)};
const jouer=on=>{libre=on;if(!on)M.regard=null;tenu=null;main?.remove();main=null;pas.arreter();if(!on)for(const n in marques)if(!marques[n].destroyed)marques[n].alpha=0;if(!on){if(M.heros){M.heros.route=null;M.heros.jouer(M.heros.repos)}$('#action').hidden=true;action=null}UI.cine(!on);$('#hud').classList.toggle('off',!on)};
const parler=async(k,v)=>{jouer(false);await UI.scene(typeof k=='string'?TX[k]:k,v)};
const aller=async(o,objectif)=>{if(objectif)UI.objectif(objectif);jouer(true);const p=point(o);await p;effacer();jouer(false)};
// Plusieurs choses à faire, dans l'ordre que l'on veut : rend celle que l'élève a choisie.
const choisir=async(L,objectif)=>{if(objectif)UI.objectif(objectif);jouer(true);const o=await Promise.race(L.map(o=>point(o)));effacer();jouer(false);return o};
const noir=async on=>{document.body.classList.toggle('noir',on);await attendre(430)};
// La liste de ce que l'on a appris ou trouvé, en haut à gauche. L : [texte, fait ?] ou les indices entendus.
const carnet=L=>{const c=$('#carnet');c.hidden=!L;if(L)c.innerHTML=typeof L[0]=='object'?L.map(([t,f])=>`<li class="${f?'su':''}">${f?ico('check-circle')+' ':''}${typo(t)}</li>`).join(''):[0,1,2].map(i=>`<li class="${L[i]?'su':''}">${L[i]||`Indice ${i+1} : à écouter`}</li>`).join('')};
// --- les lieux ---
const J={app,M,PA,TX,RE,IN,etat,pas,tactile,lire,jouer,parler,aller,choisir,point,effacer,noir,carnet,baisser,images:[],boucle:null,S:{},crochets:{},causer:async()=>{},vrai:k=>!/^ch\d$/.test(k)||J.S.chapitre==+k[2],get points(){return points},get libre(){return libre},get bas(){return bas}};
J.boussole=B=boussole(J);const prets={};const musique=n=>Sons.musique(PA.musiques[n]?.[M.E[n].soir?1:0]||PA.musiques[n]?.[0]||'titre');
// sur téléphone, on ne garde que les lieux du héros que l'on joue ; ailleurs, on prépare déjà la pièce voisine
const voisins=()=>{if(Ecran.telephone)for(const k in M.E)if(M.E[k].qui!=M.e.qui&&!J.gardes?.includes(k)){M.oublier(k);delete prets[k]}for(const p of M.e.portes||[])setTimeout(()=>J.lieu(p.vers).catch(()=>{}),1500)};
// Une histoire que l'on recommence : le lieu repart de zéro.
J.oublier=k=>{if(M.E[k]&&M.ici!=k){M.oublier(k);delete prets[k]}};
// Prépare un lieu : la peinture, le héros, les habitants, les portes.
J.lieu=(n,av)=>prets[n]??=(async()=>{const vie=lire('vie/'+n).catch(()=>null);vie.then(D=>M.troupe.annoncer(Vie.noms(D,n=>J.qui?.(n)||n)));const e=await M.charger(n,av);e.heros??=await M.acteur(n,e.qui,...(PA.entrees[n]||[0,0]),{fantome:.3});e.heros.repos='Idle';const D=await vie;e.vie=new Vie(J,e,D);await e.vie.poser();
  e.portes=(PA.portes[n]||[]).map(p=>({...p,agir:()=>J.passerPorte(p)}));if(e.C.eau||e.C.nuit){}await J.crochets[n]?.(e);return e})().catch(x=>{delete prets[n];throw x});
J.passerPorte=async p=>{const m=J.S.ferme?.[p.vers]||(PA.portes_fermees&&null);if(m){jouer(false);await UI.scene(J.texte(m));return jouer(true)}jouer(false);Sons.bruit('porte',.5);await J.entrer(p.vers,p.a,p.dir);jouer(true)};
J.entrer=async(n,ou,dir=0,{doux}={})=>{const deja=!!M.E[n]?.vie;if(!doux)await noir(true);let t=0;if(!deja){t=setTimeout(()=>$('#attente').hidden=false,350);await J.lieu(n)}clearTimeout(t);$('#attente').hidden=true;baisser(false);M.aller(n);const h=M.heros;if(ou){h.poser(...ou);h.px=h.x;h.py=h.y}h.dir=h.vise=dir;h.jouer(h.repos);h.visible=true;M.cadrer(null,true);const c=M.e.vie?.gens.tison;if(c?.d.suit){const p=M.e.vie.derriere(h);c.poser(...p);c.px=c.x;c.py=c.y}musique(n);await attendre(120);if(!doux)await noir(false);
  voisins()};
// Le cercle vers un autre lieu : il s'ouvre autour du héros.
J.passer=async(n,ou,dir=0,o={vise:true})=>{if(!M.E[n]?.vie){const t=setTimeout(()=>$('#attente').hidden=false,350);await J.lieu(n);clearTimeout(t);$('#attente').hidden=true}const h=M.E[n].heros;if(ou){h.poser(...ou);h.px=h.x;h.py=h.y}h.dir=h.vise=dir;h.jouer(h.repos);h.visible=true;Sons.bruit('epoque',.45);musique(n);await M.passer(n,null,o);voisins()};
// --- la boucle ---
app.ticker.add(t=>{const dt=Math.min(.05,t.deltaMS/1000);if(Ecran.attend||!M.ici||!M.heros)return;if(libre)diriger(dt);for(const f of J.images)f(dt);
  if(libre){const h=M.heros;let m=null,dm=1e9;const voir=(o,plus)=>{if(o.si&&!o.si())return;const d=Math.hypot((o.a?.x??o.x)-h.x,(o.a?.y??o.y)-h.y);if(d<(o.r||1.7)&&d-plus<dm){dm=d-plus;m=o}};for(const o of points)if(o.lieu==M.ici)voir(o,3);for(const o of M.e.portes||[])voir(o,.3);if(!J.muet)for(const o of M.e.vie?.libres||[])voir(o,0);if(m?.auto){m.fait(m);m=null}montrerAction(m);J.boucle?.(dt)}
  M.maj(dt)});
// Un ordinateur qui peine : on dessine un peu moins fin, pour rester fluide.
let lent=0;app.ticker.add(t=>{if(app.renderer.resolution<=1||document.hidden||!libre)return;lent=t.deltaMS>24&&t.deltaMS<400?lent+t.deltaMS:Math.max(0,lent-t.deltaMS*1.5);if(lent>2500){app.renderer.resize(Ecran.l,Ecran.h,1);lent=0}});
// --- réglages, son, titre ---
const icoSon=()=>$('#b_son .ico').style.setProperty('--i',`url(images/icones/speaker-${Sons.actif?'high':'slash'}.svg)`);icoSon();$('#b_son').onclick=()=>{Sons.basculer();icoSon()};
$('#b_reglages').onclick=()=>{if(!libre&&!$('#panneau').hidden)return;const c=UI.ouvrir('<div class="carte"><h2>Réglages</h2><div class="lignes"></div><div class="rangee fin"><button class="gros">Fermer</button></div></div>');const l=c.querySelector('.lignes');const f=()=>{l.innerHTML='';for(const k of['dialogues','chrono']){const b=el(`<button class="simple"><span>${Reglages.textes[k]}</span><b>${Reglages.nom(k)}</b></button>`);b.onclick=()=>{Reglages.suivant(k);Sons.bruit('clic',.4);f()};l.append(b)}for(const k of['musiques','bruitages']){const b=el(`<button class="simple"><span>${k=='musiques'?'Musique':'Bruits'}</span><b>${Sons[k]?'oui':'non'}</b></button>`);b.onclick=()=>{Sons.regler(k);icoSon();Sons.bruit('clic',.4);f()};l.append(b)}};f();c.querySelector('.gros').onclick=()=>{Sons.bruit('clic',.4);UI.fermer()};
  if(window.mlXpAteliers){const q=el(`<button class="simple"><i class="ico" style="--i:url(images/icones/${TX.mathenlarge.ico}.svg)"></i> ${TX.mathenlarge.retour}</button>`);c.querySelector('.rangee').prepend(q);q.onclick=async()=>{Sons.bruit('clic',.4);UI.fermer();if(await UI.confirmer(`<div class="carte"><h2>${TX.mathenlarge.quitter}</h2><p>${TX.mathenlarge.quitter_texte}</p></div>`,[['Rester',0,1],[TX.mathenlarge.quitter,1]]))location.href='../'}}};
document.addEventListener('visibilitychange',()=>Sons.veille(document.hidden));
// --- la partie gardée sur l'appareil ---
const CLE='aube5_partie'+(PA.seul?'_'+PA.seul:'');let sauve=null;try{const p=JSON.parse(localStorage.getItem(CLE));if(p?.v===2)sauve=p}catch{}
// le lien avec Mathenlarge : chaque chapitre terminé rapporte de l'XP sur le site, une seule fois par appareil (voir ../xp-ateliers.js).
// Les nombres sont dans contenu/textes.json (« mathenlarge »). Hors du site (script absent), rien ne se passe.
const Site={n:-1,reussites(){const S=J.S,X=TX.mathenlarge.xp,o={};for(let k=1;k<=8;k++)if((S.atteint||1)>k||(k==8&&S.etape=='8_fin'))o['chapitre-'+k]=X.chapitre;if(S.etape=='8_fin')o.fin=X.fin;return o},
  crediter(){if(!window.mlXpAteliers||PA.seul)return;const o=this.reussites(),n=Object.keys(o).length;if(n==this.n)return;this.n=n;const g=window.mlXpAteliers.crediter('terres-d-aube-5e',o);if(g)UI.note('star',TX.mathenlarge.gagne.replace('{n}',g),TX.mathenlarge.detail,5000)}};J.Site=Site;
J.garder=()=>{try{J.S.atteint=Math.max(J.S.atteint||1,J.S.chapitre||1);localStorage.setItem(CLE,JSON.stringify({v:2,...J.S}))}catch{}try{Site.crediter()}catch(e){console.error(e)}};J.garderPoint=e=>{J.S.cour=e||null;J.S.passe=etat.passe;J.S.code=etat.code;J.garder()};
// La partie de Terres d'Aube (6e), si elle a été jouée sur cet appareil : prénom, fille ou garçon, premier Familier.
J.ancienne=()=>{try{const p=JSON.parse(localStorage.getItem('aube2d_partie'));return p?.v===1&&p.prenom?{prenom:p.prenom,fille:!!p.fille,familier:p.familier}:null}catch{return null}};
const cour=J.cour=async av=>etat.cour??=await(await import('./cour.js')).preparerCour(J,av);
// --- le titre ---
const C1=PA.seul?null:await(await chap(1)).chapitre1(J),C2=J.C2=C1&&await(await chap(2)).chapitre2(J,C1),C3=J.C3=C1&&await(await chap(3)).chapitre3(J,C1),C4=J.C4=C1&&await(await chap(4)).chapitre4(J,C1),C5=J.C5=C1&&await(await chap(5)).chapitre5(J,C1),C6=J.C6=C1&&await(await chap(6)).chapitre6(J,C1),C7=J.C7=C1&&await(await chap(7)).chapitre7(J,C1),C8=J.C8=C1&&await(await chap(8)).chapitre8(J,C1);
const fond=PA.seul?'zenith':'fonds';
// Le décor du titre se prépare derrière l'image fixe (#avant) : « Commencer » n'a pas à l'attendre. S'il manque encore au moment de jouer, « On y va… » patiente.
let pret=false;const decor=(PA.seul?cour(avance):J.lieu(fond,avance)).then(()=>{M.aller(fond);M.heros.visible=!!PA.seul;M.cadrer(PA.titre[fond],true);pret=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{const a=$('#avant');a.classList.add('parti');setTimeout(()=>a.remove(),900)}));document.body.classList.add('pret')});decor.catch(e=>console.error(e));if(PA.seul)await decor;
J.decor=async()=>{if(pret)return;$('#attente').hidden=false;try{await decor}finally{$('#attente').hidden=true}};
const lancer=async(f,charge,tot)=>{$('#titre').classList.add('part');Sons.ambiance();await Ecran.coucher('portraits/nael_calme.webp',PA.ecran);$('#titre').hidden=true;$('#hud').hidden=false;UI.objectif(null);try{if(!tot)await J.decor();if(charge){$('#attente').hidden=false;await charge();$('#attente').hidden=true}if(M.heros)M.heros.visible=true;await f()}catch(e){console.error(e);throw e}};
const bouton=(t,g,f,charge,tot)=>{const b=el(`<button class="${g?'gros':'simple'}">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);lancer(f,charge,tot)};$('#titre .actions').append(b);return b};$('#charge').remove();
if(PA.seul=='nael'){const c=etat.cour;if(sauve?.cour)bouton('Reprendre',1,async()=>{Object.assign(J.S,sauve);etat.passe=sauve.passe;etat.code=sauve.code;await(sauve.cour=='archives'?c.archives():c.chapitreNael())});bouton(H.jouer,!sauve?.cour,()=>introNael(c))}
else{const Q=new URLSearchParams(location.search).get('ici');if(sauve?.etape&&!Q){bouton('Reprendre',1,()=>{Object.assign(J.S,sauve);return({2:C2,3:C3,4:C4,5:C5,6:C6,7:C7,8:C8}[J.S.chapitre]||C1).reprendre()})}
  const neuf=bouton(sauve?.etape?'Recommencer':H.commencer,!sauve?.etape,()=>C1.debut(),null,true);if(sauve?.etape){const f=neuf.onclick;neuf.onclick=async()=>{Sons.bruit('clic',.4);if(await UI.confirmer(`<div class="carte"><h2>${H.recommencer}</h2><p>${H.recommencer_texte}</p></div>`,[['Garder ma partie',0],['Recommencer',1,1]]))f()}}
  // rejouer un chapitre : seulement ceux que la partie gardée a déjà atteints ; les choix faits avant ce chapitre sont gardés
  const atteint=Math.min(8,Math.max(sauve?.atteint||1,sauve?.chapitre||1)),AVANT={verite:3,bras:3,maison:4,pia:4,dispute:5,aveu:6,mer7:7,cassette7:7};
  if(atteint>1){const plus=el(`<button class="simple">${H.plus_loin}</button>`);$('#titre .actions').append(plus);plus.onclick=async()=>{Sons.bruit('clic',.4);const v=await UI.confirmer(`<div class="carte"><h2>${H.plus_loin}</h2><p>${H.plus_loin_texte}</p></div>`,[['Retour',0],...Array.from({length:atteint},(_,k)=>[H['chapitre'+(k+1)]||'Chapitre '+(k+1),k+2,k+1==atteint?1:0])]);if(!v)return;
    lancer(async()=>{Object.assign(J.S,{prenom:sauve.prenom,fille:sauve.fille,familier:sauve.familier,atteint});for(const k in AVANT)if(AVANT[k]<v-1&&sauve[k]!=null)J.S[k]=sauve[k];await[C1,C2,C3,C4,C5,C6,C7,C8][v-2].debut()})}}}
async function introNael(c){etat.passe=true;etat.code=null;M.aller('zenith');Sons.musique('zenith');const nael=c.nael;nael.poser(-4.6,-6.6);nael.vers(-3,-9);M.cadrer({x:-1.6,y:-6.6,m:10},true);await UI.scene(TX.intro_nael);await M.marcher(nael,[[-3,-8],[.3,-8]],3);nael.vers(0,3);await c.chapitreNael()}
Sons.musique('titre');window.jeu={J,M,pas,baisser,lancer,etat,UI,IN,jouer,C1,C2,C3,C4,C5,C6,C7,C8,cour,get libre(){return libre},get points(){return points},get montre(){return etat.cour?.montre},get nael(){return etat.cour?.nael},get veilleurs(){return etat.cour?.veilleurs},get robots(){return etat.cour?.robots},archives:()=>etat.cour.archives()};
