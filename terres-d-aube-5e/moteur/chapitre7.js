// Le chapitre 7, « Soixante ans ». Tout ce qui se dit et se règle est dans contenu/chapitre7.json ; ici, le déroulé.
// Un jour pour Naël, quarante ans pour Céleste : on la joue à 20, 35 et 50 ans dans le même port, et Naël retrouve, sur le quai sec, ce qu'elle y a laissé.
import {Sons} from './sons.js';import {UI,$,attendre,typo} from './interface.js';import {serrure} from './serrure.js';import {rythme} from './rythme.js';
import {derive,chute} from './derive.js';import {echelle} from './echelle.js';import {arpent} from './arpent.js';import {scie,lests,huile} from './etabli.js';import {cassette} from './cassette.js';import {plan,barres,angles,croix} from './bras.js';
export async function chapitre7(J,C1){
const{M,S,aller}=J,C=await J.lire('chapitre7'),O=C.objectifs,A=C.agir,bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,mini=(f,...a)=>window.jeu?.essai?window.jeu.essai(f,a,0):vite()?attendre(60).then(()=>0):f(...a),note=k=>UI.note(C.notes[k][0],UI.remplir(C.notes[k][1]),UI.remplir(C.notes[k][2]),6500),scene=(n,v)=>UI.scene(C.scenes[n],v),court=n=>attendre(window.jeu?.presse?30:n);
let AGE=20;const tours={},avant=J.causer;J.causer=async(k,a)=>{const Q=S.chapitre==7&&(C.causeries[k+'_'+AGE]||C.causeries[k]);if(!Q)return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%Q.length;await UI.scene(Q[i])};
const placer=(a,[x,y],dir)=>{if(!a)return;a.route=null;a.poser(x,y);a.px=x;a.py=y;if(dir!=null)a.dir=a.vise=dir},pas=(a,p,v=2.6,g)=>{const c=a.ep.chemin([a.x,a.y],p);return M.marcher(a,c.length?c:[p],v,g)};
const gens=()=>M.e.vie.gens,CLASSES=['eteint7','lanternes7','sombre7','sombre6','eteint6','nuit6','aube6'],ambiance=c=>{document.body.classList.remove(...CLASSES);if(c)document.body.classList.add(c)};
// Les lieux du chapitre
const MAT=[-19.6,-4.3],RANG={x0:-17.6,y:-3.7,pas:2,n:14},ETABLI=[11.5,-3.1],FAUTEUIL=[-12.4,4.0],PHARE=[15.6,-9.6],RADIO=[-4.35,2.0];
// Céleste vieillit : le même port, une autre silhouette, d'autres voisins
const vieillir=async n=>{AGE=n;const e=M.e,h=e.heros,nom='celeste'+n;e.ages7??={};if(h.nom!=nom){const a=e.ages7[n]??=await M.acteur(M.ici,nom,h.x,h.y,{fantome:.3});a.repos='Idle';if(!e.gens.includes(a))e.gens.push(a);placer(a,[h.x,h.y],h.dir);a.visible=a.m.visible=a.o.visible=true;h.visible=h.m.visible=h.o.visible=false;const i=e.gens.indexOf(h);if(i>=0)e.gens.splice(i,1);e.heros=a;a.jouer('Idle')}
  const g=e.vie?.gens||{};for(const k in g){const L=g[k].d?.ages;if(!L)continue;const la=L.includes(n);g[k].visible=la;g[k].occupe=!la;if(g[k].bloc)g[k].bloc.on=la}};
const port=async(n,ou,dir=4)=>{await J.noir(true);if(M.ici=='port7')placer(M.heros,ou,dir);else await J.entrer('port7',ou,dir);await vieillir(n);placer(M.heros,ou,dir);ambiance('lanternes7');M.cadrer(null,true);await attendre(250);bruit('epoque',.3,1.2);await J.noir(false)};
const quai=async(ou,dir=2)=>{await J.noir(true);if(M.ici=='sec7')placer(M.heros,ou,dir);else await J.entrer('sec7',ou,dir);ambiance('eteint7');M.cadrer(null,true);await attendre(250);bruit('epoque',.3,.8);await J.noir(false)};
const mamina=async(ou=[-3.3,2.3],dir=6)=>{await J.noir(true);if(M.ici=='m_mamina')placer(M.heros,ou,dir);else await J.entrer('m_mamina',ou,dir);ambiance('eteint7');M.cadrer({x:-2,y:3,m:9},true);await attendre(250);await J.noir(false)};
// la radio dérive : la manche i, puis la voix revient
const rattraper=async i=>{bruit('grille',.3,.7);await mini(derive,C.derive,i)};
// 1. La radio dérive : seize, dix-sept ans… vingt
async function laDerive(){await mamina();const g=gens().mamina;if(g){g.occupe=true}await scene('derive');await aller({x:RADIO[0],y:RADIO[1]+.2,z:1.7,r:1.6,texte:'Écouter'},O.radio);await rattraper(0);await scene('derive_fin');if(g)g.occupe=false;M.cadrer(null)}
// 2. Le fauteuil vide
async function leFauteuil(){await port(20,[-20.6,-3.0],2);note('port');M.cadrer({x:-13,y:2.6,m:16});await scene('port');M.cadrer(null);await aller({x:FAUTEUIL[0],y:FAUTEUIL[1]-.9,z:1.2,r:1.7,texte:A.fauteuil},O.fauteuil);
  placer(M.heros,[FAUTEUIL[0]-1.25,FAUTEUIL[1]-.5],2);M.cadrer({x:FAUTEUIL[0]-.3,y:FAUTEUIL[1]+.3,m:7});await UI.scene(C.scenes.mot.slice(0,2));M.heros.une?.('Interact');await UI.scene(C.scenes.mot.slice(2));M.cadrer(null)}
// 3. Halle-Grain, huit ans après : la mèche au cou de Tison
async function tison(){await J.noir(true);if(M.ici=='halle5')J.oublier('halle5');await J.entrer('halle5',[-3.4,-7.6],4);await vieillir(20);const e=M.e,g=gens();e.soir=true;e.vite=true;ambiance('sombre7');
  for(const n in g){g[n].visible=false;g[n].occupe=true;if(g[n].bloc)g[n].bloc.on=false}for(const a of e.vie.betes){if(/pousselin|petalou|flotin|lievreclair/.test(a.nom)){a.pierre=1;a.t=.01;a.occupe=true;a.route=null}else if(a.suit||/chameche/.test(a.nom)){a.visible=false;a.occupe=true}}
  const B=C.frappe.banc||[-.9,-5.5],ti=e.tison6??=await M.acteur('halle5','chameche',B[0]+.75,B[1]+.25,{taille:.9});placer(ti,[B[0]+.75,B[1]+.25],5);ti.pierre=1;ti.t=.01;ti.occupe=true;placer(M.heros,[-3.4,-7.6],4);M.cadrer({x:-2,y:-5.6,m:13},true);await attendre(250);await J.noir(false);note('halle');await scene('halle');M.cadrer(null);
  await aller({x:B[0],y:B[1],z:1.2,r:1.6,texte:A.banc},O.banc);placer(M.heros,[B[0],B[1]],1);M.heros.vers(ti.x,ti.y);M.cadrer({x:B[0]+.4,y:B[1]+.5,m:6.2});await UI.scene(C.scenes.tison.slice(0,1));M.heros.une?.('Interact');bruit('objet',.3,1.3);await UI.scene(C.scenes.tison.slice(1));
  await mini(rythme,M,{...C.frappe,etapes:C.frappe.tison},{acteur:ti});S.meche7=1;await scene('tison_fin');M.cadrer(null)}
// 4. La carte : trois croix, à l'échelle
async function laCarte(){await port(20,[-14.6,-2.6],6);M.cadrer({x:-17,y:-3,m:11});await scene('carte');M.cadrer(null);await aller({x:MAT[0]+1.1,y:MAT[1]+.5,z:2.4,r:1.7,texte:A.carte},O.carte);M.heros.vers(MAT[0]+8,MAT[1]);await mini(echelle,C.carte);await scene('carte_fin')}
// 5. Le quai sec : compter depuis le mât
async function leQuaiSec(){await quai([-21.4,1.6],3);note('sec');M.cadrer({x:-6,y:-6,m:22});await scene('sec');
  if(!S.mer7){const K=C.choix,r=t=>typo(UI.remplir(t)),v=vite()?(S.mer_essai||1):await UI.confirmer(`<div class="carte choix_vie"><h2>${r(K.titre)}</h2><p>${r(K.texte)}</p></div>`,[[r(K.dire),1],[r(K.taire),2]]);S.mer7=v;J.garder()}
  await scene(S.mer7==1?'mer_dire':'mer_taire');UI.note(...(S.mer7==1?C.choix.note_dire:C.choix.note_taire).map(t=>UI.remplir(t)),4200);await scene('sec2');M.cadrer(null);
  await aller({x:MAT[0]+.9,y:MAT[1]+.7,z:2.2,r:1.7,texte:A.mat},O.mat);placer(M.heros,[MAT[0]+.6,RANG.y-.9],2);await mini(arpent,J,C.arpent,{mat:MAT,rang:RANG});M.cadrer({x:M.heros.x,y:M.heros.y+.4,m:7});bruit('objet',.4,.8);S.boite7=1;await scene('boite');M.cadrer(null)}
// 6. La radio glisse : trente-cinq ans
async function derive2(){if(M.ici!='sec7')await quai([MAT[0]+22,RANG.y-.9],2);await scene('derive2');await rattraper(1);note('trente');await scene('derive2_fin')}
// 7. L'établi : scier, équilibrer, compter l'huile
async function lEtabli(){await port(35,[6.6,-3.4],2);M.cadrer({x:10,y:-1,m:14});await scene('etabli');M.cadrer(null);await aller({x:ETABLI[0],y:ETABLI[1],z:1.3,r:1.6,texte:A.etabli},O.etabli);placer(M.heros,ETABLI,4);M.cadrer({x:ETABLI[0],y:ETABLI[1]+1,m:8});
  await mini(scie,C.etabli);M.heros.une?.('Interact');await mini(lests,C.etabli);M.heros.une?.('Interact');await mini(huile,C.etabli);await scene('etabli_fin');M.cadrer(null)}
// 8. La cassette : quinze minutes, pas une seconde de trop
async function laCassette(){if(M.ici!='port7'||AGE!=35)await port(35,ETABLI,4);else placer(M.heros,ETABLI,4);M.cadrer({x:ETABLI[0],y:ETABLI[1]+1,m:8});await scene('cassette');
  const r=vite()?{choix:S.cassette_essai||'verite'}:await cassette(C.cassette);S.cassette7=r.choix;J.garder();await scene('cassette_fin');M.cadrer(null)}
// 9. La remise, soixante ans après : la serrure, puis sa voix
async function laRemise(){await quai([4.6,-3.2],2);M.cadrer(null);await aller({x:ETABLI[0],y:ETABLI[1],z:1.3,r:1.7,texte:A.remise},O.remise);placer(M.heros,ETABLI,4);M.cadrer({x:ETABLI[0],y:ETABLI[1]+1,m:8});await scene('remise');
  if(!vite())while(!await serrure(C.serrure,{}))await court(300);bruit('verrou',.7,.8);await scene('ecoute');bruit('grille',.25,.6);
  if(S.cassette7=='berceuse'){await scene('ecoute_midi');await scene('ecoute_berceuse')}else{await scene('ecoute_tison');await scene(S.aveu==2?'ecoute_verite_taire':'ecoute_verite_dire')}M.cadrer(null)}
// 10. La radio glisse encore : cinquante ans
async function derive3(){if(M.ici!='sec7')await quai(ETABLI,4);await scene('derive3');await rattraper(2);note('cinquante');await scene('derive3_fin');await scene(S.mer7==2?'mer50_taire':'mer50_dire')}
// 11. La porte à bras, au pied du phare
async function laPorte(){await port(50,[9.6,-3.6],2);M.cadrer({x:15,y:-8,m:16});await scene('porte');M.cadrer(null);await aller({x:PHARE[0],y:PHARE[1],z:1.4,r:1.8,texte:A.phare},O.phare);M.heros.vers(PHARE[0]+3,PHARE[1]-1.4);M.cadrer({x:PHARE[0]+1,y:PHARE[1],m:9});
  await mini(plan,C.bras);await mini(barres,C.bras);await mini(angles,C.bras);await scene('porte_fin');M.cadrer(null)}
// 12. Les bras rouillés : les diagonales
async function lesBras(){await quai([9.6,-3.4],2);await aller({x:PHARE[0],y:PHARE[1],z:1.4,r:1.8,texte:A.dalle},O.dalle);M.heros.vers(PHARE[0]+3,PHARE[1]-1.4);M.cadrer({x:PHARE[0]+1,y:PHARE[1],m:9});await scene('bras');await mini(croix,C.bras);bruit('verrou',.6,.6);S.pierres7=1;note('pierres');await scene('pierres');M.cadrer(null)}
// 13. L'écho : l'aiguille fait le tour, puis tombe à zéro
async function lEcho(){await mamina();const g=gens().mamina;if(g){g.visible=false;g.occupe=true}await UI.scene(C.scenes.echo.slice(0,4));bruit('grille',.4,1.5);
  if(!vite())await chute(C.derive,[22,60],async()=>{});await UI.scene(C.scenes.echo.slice(4));if(!vite())await chute(C.derive,[60,40,15,12,3,0],async b=>{if(C.scenes['echo'+b])await scene('echo'+b)});else for(const b of[40,15,12,3])await scene('echo'+b);
  await scene('zero');const mur={x:1.6,y:5.6};await mini(rythme,M,{...C.frappe,etapes:C.frappe.cloison},{acteur:mur});
  if(g){g.visible=true;g.d.gestes=null;g.repos='Idle';g.g=null;g.lever();placer(g,[3.6,4.6],6);g.jouer('Idle');M.cadrer({x:.4,y:3.4,m:8});pas(g,[1.4,3.2],1.1)}await UI.scene(C.scenes.mamina.slice(0,3));M.heros.vers(g?.x??1,g?.y??3);await UI.scene(C.scenes.mamina.slice(3));M.cadrer(null)}
async function fin(){S.etape='7_fin';J.garder();const F=C.fin;await J.noir(false);await attendre(400);const v8=await UI.confirmer(`<div class="carte bilan_fin"><h2>${F.titre}</h2><div class="jours"><div><b>${F.gauche[0]}</b><span>${F.gauche[1]}</span><small>${F.gauche[2]}</small></div><div class="n"><b>${F.droite[0]}</b><span>${F.droite[1]}</span><small>${F.droite[2]}</small></div></div><p>${typo(F.texte)}</p></div>`,[[F.promenade,1],['Chapitre 8',2,1]]);if(v8==2)return J.C8.debut();
  UI.objectif(null);M.cadrer(null);J.muet=false;await J.noir(true);ambiance('eteint7');if(M.ici!='m_mamina')await J.entrer('m_mamina',[0,1.6],4);M.heros.visible=true;await J.noir(false);J.jouer(true)}
const E=[['7_derive',laDerive],['7_fauteuil',leFauteuil],['7_tison',tison],['7_carte',laCarte],['7_sec',leQuaiSec],['7_derive2',derive2],['7_etabli',lEtabli],['7_cassette',laCassette],['7_remise',laRemise],['7_derive3',derive3],['7_porte',laPorte],['7_bras',lesBras],['7_echo',lEcho]];
const CLES={meche7:3,boite7:5,pierres7:12},TOUT={radio:1,grand:1,grille:1,ballon:1,banc:1,jardin:1,barriere:1,carnet_i:1,fil:1,flocon:1,gros:1,tison:1,boite:1,foulard:1,vesper:1,barreau:1,galerie:1,cage:1,garde6:1,funi6:1,calme6:1,nuit6:1};
async function suite(id){C1.connaitre();ambiance(null);Object.assign(S,TOUT,{chapitre:7,dormeurs:3,faits:{pile:1,antenne:1,lampes:1},fete:{oeufs:1,cerises:1,maman:1},vannes:[0,1,2]});S.dispute??=2;S.aveu??=1;const n=Math.max(0,E.findIndex(e=>e[0]==id));for(const k in CLES)if(n>=CLES[k])S[k]=1;if(n>=5)S.mer7??=1;if(n>=8)S.cassette7??='verite';
  for(let i=n;i<E.length;i++){S.etape=E[i][0];J.garder();await E[i][1]()}await fin()}
return{C,suite,E,debut:()=>{for(const k of[...Object.keys(CLES),'mer7','cassette7'])delete S[k];for(const l of['port7','sec7','halle5','m_mamina'])J.oublier(l);return suite('7_derive')},reprendre:()=>{if(S.etape!='7_fin')return suite(S.etape);C1.connaitre();S.chapitre=7;return fin()}}}
