// Le mode aperçu : ouvrir un mini-jeu tout de suite, par son adresse (?apercu=nom), sans jouer l'histoire. La liste : apercu.html et contenu/apercu.json.
// Chargé seulement avec ?apercu. La mémoire de l'appareil est déjà remplacée par une mémoire vide (index.html), et J.essai coupe la sauvegarde et l'XP.
// Les mini-jeux eux-mêmes ne sont pas modifiés : on prépare le lieu, l'équipe et le sac, puis on appelle le même code que l'histoire.
import {UI,el,ico} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {Equipe} from './equipe.js';import {Minis} from './minis.js';
const $=s=>document.querySelector(s),pause=ms=>new Promise(r=>setTimeout(r,ms)),P=new URLSearchParams(location.search),jamais=()=>new Promise(()=>{}),au=L=>L[Math.random()*L.length|0];
const adresse=(id,n)=>`?apercu=${id}${n?`&niveau=${n}`:''}`,NIVEAUX=['Facile','Moyen','Difficile'],SAC={lanterne:1,potion:9,super_potion:9,demi:9,tiers:9};
let J,F,x,suivant,liste,niveau,lance;

export async function preparer(j,f){J=j;F=f;J.essai=true;document.head.append(el('<link rel="stylesheet" href="apercu.css">'));
  const L=(await fetch('contenu/apercu.json').then(r=>r.json())).lieux.flatMap(l=>l.jeux),id=P.get('apercu');x=L.find(k=>k.id==id||k.n==id);if(!x){location.replace('apercu.html');return jamais()}
  suivant=L[L.indexOf(x)+1];liste='apercu.html#n'+x.n;niveau=Math.min(3,Math.max(1,+P.get('niveau')||1));document.title=`${x.n}. ${x.nom} (aperçu)`;
  const e=x.etape,Z=J.D.partie.zones[x.zone],fam=x.familier||(x.niveau>=12?'amiraile':'flotin');J.jour=J.cible=x.jour??(e>=9?1:0);F.mettre('prenom',J.prenom);F.mettre('fille',J.fille);F.mettre('etape',e);
  J.familier='flotin';J.equipe=[Equipe.creer(fam,x.genre=='tactique'?[12,24,40][niveau-1]:x.niveau||Math.max(8,Math.min(50,e)))];if(x.genre=='duel'&&x.duel!='malo'||x.genre=='viser'||x.genre=='garde')for(const f of x.niveau>=12?['braserion','grandepine']:['pousselin'])J.equipe.push(Equipe.creer(f,x.niveau));
  for(const f of J.equipe)f.attend=999; // ici, pas de « prêt à grandir » au milieu d'un essai
  F.mettre('starter',J.D.fam.familiers.flotin.nom);F.mettre('adversaire',J.D.fam.familiers[J.D.fam.contre.flotin].nom);J.sac={...SAC};J.bourse=6000;
  if(x.genre=='coffret'||x.genre=='dalles')Z.passages=[]; // on reste dans la pièce
  if(x.genre=='dalles'){delete Z.sauvages;F.mettre('brouilleur_place_battu',true)}
  // La pêche, la luge et les enclos : tous les lieux sont ouverts.
  const choisir=Minis.choisir;Minis.choisir=o=>choisir.call(Minis,{...o,cartes:o.cartes.map(c=>({...c,ferme:''}))});
  return{zone:x.zone,ouvrir}}

// --- l'accueil : ce qu'on va essayer. Le bouton est nécessaire au téléphone (plein écran, sens de l'écran) ; sur ordinateur, le jeu s'ouvre seul. ---
function ouvrir(){barre();$('#titre').classList.add('apercu');const a=$('#titre .actions');a.innerHTML=`<div class="apercu_fiche"><em>${x.n}</em><h2>${x.nom}</h2><p>${x.notion}</p></div><button class="gros">${ico('caret-right')} Jouer</button>`;const b=a.querySelector('.gros');b.onclick=()=>jouer();if(!Ecran.telephone)jouer()}
async function jouer(){if(lance)return;lance=true;Sons.ambiance();await Ecran.coucher('portraits/grand/heros_fille.webp',J.D.partie.ecran);await J.decor();$('#titre .actions').innerHTML='';await UI.fondu(true);await F.poser(...(x.ou||[0,.7,4]));J.occupe=true;Sons.musique(J.Z.musique);
  if(x.genre!='coffret'&&x.genre!='dalles')UI.cine(true);if(x.genre=='coffret'||x.genre=='dalles'||x.duel||x.genre=='tactique'||x.genre=='capture')await UI.fondu(false);fin(await GENRES[x.genre]())}

// --- comment on ouvre chaque sorte de mini-jeu. Chacun rend true (réussi), false (raté) ou null (quitté). ---
const GENRES={
  geste:async()=>await J.gestes.jouer(x.id)||null,
  // Le salon d'Ondine : une couleur et un vêtement au hasard, comme dans moteur/miroir.js.
  async salon(){const D=J.D.tenues,g=J.D.gestes[x.id],C={...g},R=D.rayons.filter(r=>r.geste==x.id);if(x.id=='cuve')C.teinte=D.teintures[au(Object.keys(D.teintures))];
    else{const r=au(R),n=au(Object.keys(r.pieces));C.piece=n;C.quoi=x.id=='addition'?r.pieces[n]:'la '+r.pieces[n].toLowerCase();if(r.geste=='patron'&&!g.modeles[n])C.piece='Rogue';C.couleur=au(Object.values(D.naturels.tissu));C.plein_tarif=r.sur_mesure?.[n]||r.prix}
    return await J.gestes.jouer(C)||null},
  // Un coffret : l'élève cherche les indices dans la pièce, puis ouvre le cadenas.
  async coffret(){J.occupe=false;UI.note('eye','Cherche les indices',"Approche-toi des petits yeux, puis du coffret.",6500);const n=J.Z.maison;while(!J.maisons[n]?.ouvert)await pause(300);await pause(2600);J.occupe=true;return true},
  async dalles(){J.occupe=false;J.objectif('dalle1');while(J.histoire.variablesState.$('etape')<37||J.occupe||J.mode!='jeu')await pause(300);await pause(900);J.occupe=true;return true},
  duel:()=>J.duel.jouer(x.duel).then(r=>r==='fui'?null:r),
  // L'étoile de l'élève est déjà pleine : il vise dès le premier tour.
  viser:()=>{entrer((f,c)=>{if(c=='moi'){f.visee=J.duel.S.visee.moi;f.vit=99}});return GENRES.duel()},
  // L'adversaire vise dès le premier tour : c'est la garde de l'élève que l'on essaie.
  garde:()=>{entrer((f,c)=>{if(c=='eux'){f.visee=J.duel.S.visee.eux;f.vit=99}});return GENRES.duel()},
  // Le Familier sauvage est déjà assez fatigué : il ne reste qu'à poser le Lien.
  capture:()=>{const D=J.duel,part=J.D.partie.objets[x.part].part;entrer((f,c)=>{if(c=='moi')f.vit=99;else f.pv=Math.max(1,Math.floor(f.pvMax*part[0]/part[1])-1)});D.ordre=async()=>({lien:x.part});return D.jouer('sauvage',{id:x.sauvage,niv:x.niv}).then(r=>r==='fui'?null:r)},
  // Une tactique : le défi s'ouvre au premier tour, et l'aperçu s'arrête juste après son effet.
  tactique:()=>new Promise(r=>{const D=J.duel,n=[12,24,40][niveau-1];J.D.duels.duels.apercu={sauvage:true,visee:{moi:99,eux:99}};entrer((f,c)=>{if(c=='moi'){f.vit=99;if(f.type=='Onde')f.pv=1}});let vu=false;D.ordre=()=>vu?jamais():(vu=true,Promise.resolve({tactique:1}));const t=D.tactique;D.tactique=async(a,d)=>{await t.call(D,a,d);await pause(700);r(!!D.dernier?.ok);return jamais()};D.jouer('apercu',{id:x.familier=='rocaillou'?'champouin':'galetin',niv:n})})
};
// Prépare un Familier juste avant qu'il entre en scène.
function entrer(f){const D=J.duel,e=D.entree;D.entree=(q,c)=>{f(q,c);return e.call(D,q,c)}}

// --- Recommencer et revenir : toujours à portée, sans rien cacher du jeu ---
// Recommencer recharge la page : on repart exactement du début, avec de nouveaux nombres.
const refaire=()=>location.reload(),niveaux=()=>x.genre=='tactique'?`<div class="apercu_niveaux">${NIVEAUX.map((n,i)=>`<a href="${adresse(x.id,i+1)}"${i+1==niveau?' aria-current="true"':''}>${n}</a>`).join('')}</div>`:'';
function barre(){const b=el(`<nav id="apercu_barre" data-jeu="${x.id}" aria-label="Aperçu"><button data-refaire aria-label="Recommencer">${ico('arrow-counter-clockwise')}<span>Recommencer</span></button><a href="${liste}" aria-label="Retour à la liste">${ico('caret-left')}<span>Retour à la liste</span></a></nav>`);b.querySelector('button').onclick=refaire;document.body.append(b)}
function fin(ok){UI.cine(true);$('#hud').hidden=true;$('#apercu_barre').hidden=true;const c=el(`<div id="apercu_fin"><div class="carte"><em>${x.n}</em><h2>${ok?'Réussi !':ok===false?'Raté cette fois':'Mini-jeu quitté'}</h2><p>${x.nom}</p>${niveaux()}<div class="rangee fin"><button class="gros">${ico('arrow-counter-clockwise')} Recommencer</button><a class="simple" href="${liste}">Retour à la liste</a></div>${suivant?`<a class="lien" href="${adresse(suivant.id)}">Suivant : ${suivant.n}. ${suivant.nom}</a>`:''}</div></div>`);c.querySelector('.gros').onclick=refaire;document.body.append(c)}
