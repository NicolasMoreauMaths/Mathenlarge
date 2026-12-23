// Le chef d'orchestre de la version 2D : charge les contenus, fait vivre le village, lit l'histoire et exécute ses ordres.
import * as T from '../lib/bibliotheques.js';import {Peintre} from './images.js';import {Troupe,cap} from './acteurs.js';import {UI,el,fr,ico} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {Duel} from './duel.js';
const $=s=>document.querySelector(s),pause=ms=>new Promise(r=>setTimeout(r,ms)),PARAM=new URLSearchParams(location.search),lisser=k=>k*k*(3-2*k);
const tactile=matchMedia('(pointer:coarse)').matches;const telephone=Ecran.telephone; // le reste (ordinateur, tablette) suit ordinateur.css
document.body.classList.toggle('tactile',tactile);document.body.classList.toggle('telephone',telephone);
const J=window.J={mode:'titre',sac:{},prenom:'Lou',fille:true,touches:new Set(),stick:null,jour:0,zoom:1,vues:new Set(),lampe:.35,anims:new Set(),elan:0};
const lire=n=>fetch('contenu/'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()});
J.anime=(d,f)=>new Promise(r=>J.anims.add({t:0,d,f,r}));

// --- chargement ---
async function demarrer(){T.loadTextures.config.preferWorkers=false;const barre=$('#charge i'),av=k=>barre.style.width=4+k*96+'%';
  const [appareils,village,plan,partie,fam,sons,lumiere,duels,histoire]=await Promise.all(['appareils','village','plan','partie','familiers','sons','lumiere','duels','histoire'].map(lire));
  J.D={village,partie,fam,duels};J.duel=new Duel(J);const A=J.A=appareils[telephone?'telephone':'ordinateur'];UI.D=J.D;J.plan2=plan;J.lum=lumiere;Sons.preparer(sons);J.histoire=new T.Story(histoire);J.histoire.onError=m=>console.error(m);
  const app=J.app=new T.Application();await app.init({preference:'webgl',background:'#0e1d4a',resizeTo:$('#vue'),resolution:Math.min(devicePixelRatio||1,A.points),autoDensity:true,antialias:false,powerPreference:'default'});$('#vue').append(app.canvas);Ecran.quand=()=>app.resize();Ecran.mesurer();
  const P=J.P=new Peintre(app,{...plan,cadre:village.cadre});av(.05);
  // Trois finesses de la même peinture : légère (téléphone), normale, et grande dès que l'écran a de quoi la montrer.
  const besoin=Ecran.h*Math.min(devicePixelRatio||1,A.points)/A.vue,gl=app.renderer.gl,fin=PARAM.has('finesse')?{l:'_l',g:'_g'}[PARAM.get('finesse')]||'':telephone?'_l':besoin>82&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096&&(navigator.deviceMemory||8)>=4?'_g':'';J.finesse=fin;
  J.troupe=new Troupe(P);await Promise.all([P.fond(fin,k=>av(.05+k*.75)),J.troupe.preparer()]);await peupler();av(.95);
  J.eff={};for(const n of['halo','fumee','star_08','star_06','faisceau'])J.eff[n]=await T.Assets.load(`images/effets/${n}.webp`);
  J.grille=new T.PF.Grid(plan.grille.map(l=>[...l].map(c=>c=='1'?0:1)));J.trouveur=new T.PF.AStarFinder({diagonalMovement:T.PF.DiagonalMovement.OnlyWhenNoObstacles});
  J.N=[plan.grille[0].length,plan.grille.length];decorVivant();montrerPlan('titre');app.ticker.maxFPS=60;app.ticker.add(t=>boucle(Math.min(.05,t.deltaMS/1000)));av(1);await pause(250);titre()}
async function peupler(){const P=J.D.partie;J.gens={};for(const h of P.habitants){const a=await J.troupe.creer(h.id);a.poser(...h.ou,surPonton(...h.ou));a.sol=a.z;a.info=h;a.dir=a.vise=a.dir0=h.vers;if(h.geste){a.repos=h.geste;a.jouer(h.geste)}J.gens[h.id]=a;a.etiq=UI.etiquette(h.nom,()=>[J.P.X(a.x),a.tete-4],'nomh')}
  J.betes=[];for(const d of P.decor_vivant){const a=await J.troupe.creer(d.familier,{taille:d.taille});a.poser(...d.ou);a.zone=[...d.ou,d.rayon];a.attend=Math.random()*3;J.betes.push(a)}
  J.etals={};for(const n of J.D.fam.premiers){const a=await J.troupe.creer(n);a.poser(...P.etals[n],P.etals.hauteur);a.sol=a.z;a.y-=.02;J.etals[n]=a}}
const surPonton=(x,y)=>{const p=J.D.village.ponton;return x>p.de[0]&&Math.abs(y-p.de[1])<1.1?p.hauteur:0};

// --- lueurs, fumées, lucioles, rayons ---
function decorVivant(){const P=J.P,L=J.eff.halo,al=(a,b)=>a+Math.random()*(b-a);
  J.halos=J.plan2.lampes.map(([x,y,z])=>{const s=P.lueur(L,P.X(x),P.Y(y,z),230,0xffa64a,.4);s.f=Math.random()*9;return s});
  J.lucioles=Array.from({length:70},()=>{const s=P.lueur(L,al(0,P.L*.72),al(P.H*.2,P.H),al(12,20),0xffe88a,1);Object.assign(s,{x0:s.x,y0:s.y,f:al(0,9),v:al(.4,1)});return s});
  J.poussieres=Array.from({length:60},()=>{const s=P.lueur(L,al(0,P.L),al(0,P.H),al(6,13),0xffdf9a,1);Object.assign(s,{f:al(0,9),v:al(8,22)});return s});
  J.fumees=J.plan2.fumees.flatMap(([x,y,z])=>Array.from({length:6},(_,i)=>{const s=P.lueur(J.eff.fumee,P.X(x),P.Y(y,z),60,0xc9d2ea,0,'normal');Object.assign(s,{x0:s.x,y0:s.y,f:i/6});return s}));
  J.rayons=Array.from({length:7},(_,i)=>{const s=P.lueur(J.eff.faisceau,P.L*(.08+i*.13),P.H*al(.25,.6),1,0xffe2a8,0);s.width=al(150,320);s.height=al(1100,1700);s.rotation=.62;s.f=al(0,9);return s})}
function vivre(dt,t){const n=1-J.jour,P=J.P;
  for(const s of J.halos)s.alpha=n*(.36+.05*Math.sin(t*7+s.f)+.03*Math.sin(t*13+s.f*3));
  for(const s of J.lucioles){s.x=s.x0+Math.sin(t*s.v*.7+s.f)*70+Math.sin(t*.23+s.f)*50;s.y=s.y0+Math.cos(t*s.v*.6+s.f*2)*42;s.alpha=n*Math.max(0,Math.sin(t*s.v*1.6+s.f))}
  for(const s of J.poussieres){s.x=(s.x+s.v*dt+P.L)%P.L;s.y=(s.y-s.v*.35*dt+P.H)%P.H;s.alpha=J.jour*.6*Math.max(0,Math.sin(t*.7+s.f))}
  for(const s of J.fumees){const k=(t*.11+s.f)%1;s.position.set(s.x0+k*k*60+Math.sin(t*.6+s.f*9)*8*k,s.y0-k*150);s.width=s.height=30+k*110;s.alpha=Math.sin(Math.PI*Math.min(1,k*1.15))*.3;s.rotation=k+s.f*6}
  for(const s of J.rayons)s.alpha=J.jour*(.10+.05*Math.sin(t*.35+s.f))}
function etincelles(x,y,n=16,tex='star_08',teinte=0xffe08a){for(let i=0;i<n;i++){const s=J.P.lueur(J.eff[tex],x,y,10+Math.random()*26,teinte,1),a=Math.random()*6.28,f=40+Math.random()*120;J.anime(.7+Math.random()*.7,k=>{s.position.set(x+Math.cos(a)*f*k,y+Math.sin(a)*f*k*.8-50*k+60*k*k);s.alpha=1-k;s.rotation=a+k*3}).then(()=>s.destroy())}}
// Lumière reçue par un personnage, d'après la peinture du sol à cet endroit.
function teinte(a){const L=J.lum,[W,H]=[L.largeur,L.hauteur],P=J.P,u=Math.min(W-1.001,Math.max(0,P.X(a.x)/P.L*W-.5)),v=Math.min(H-1.001,Math.max(0,P.Y(a.y)/P.H*H-.5)),i=u|0,j=v|0,fx=u-i,fy=v-j,o=[0,0,0];
  for(let c=0;c<3;c++){const s=k=>{const g=(x,y)=>L[k][(y*W+x)*3+c];return(g(i,j)*(1-fx)+g(i+1,j)*fx)*(1-fy)+(g(i,j+1)*(1-fx)+g(i+1,j+1)*fx)*fy};o[c]=s('nuit')*(1-J.jour)+s('aube')*J.jour}
  if(J.heros){const d=Math.hypot(a.x-J.heros.x,a.y-J.heros.y),l=Math.exp(-d*d/5)*J.lampe*(1-J.jour)*.42;o[0]+=l;o[1]+=l*.72;o[2]+=l*.4}for(let c=0;c<3;c++)o[c]=Math.min(1.14,o[c]);return o}

// --- titre et création ---
function titre(){const a=$('#titre .actions');a.innerHTML='<button class="gros" id="t_neuf">Commencer</button><button class="lien" id="t_cred">Crédits</button>';$('#t_neuf').onclick=()=>{Sons.bruit('juste',.5);Sons.musique('titre');Sons.ambiance();creation()};$('#t_cred').onclick=credits;addEventListener('pointerdown',()=>{Sons.musique(J.mode=='titre'?'titre':'village');Sons.ambiance()},{once:true});J.pret=true}
function credits(){UI.confirmer(`<div class="carte"><h2>Crédits</h2><p class="credits">Histoire et maths : Nicolas, Mathenlarge.<br><br>Peintures du village et images des personnages calculées avec <b>Blender</b> à partir de modèles libres : nature, maisons, objets et créatures de <b>Quaternius</b> (CC0), personnages de <b>Kay Lousberg, KayKit</b> (CC0), textures du sol et bruitages de <b>rubberduck</b> (CC0). Effets de lumière, cadres, boutons et touches du clavier : <b>Kenney</b> (CC0). Bruits d'interface : <b>netforge</b> (CC0).<br><br>Musiques : « Town Theme RPG », « Battle Theme A » et « Victory Fanfare Short » de <b>cynicmusic</b> (CC0) ; « Woodland Fantasy » de <b>Matthew Pablo</b> (matthewpablo.com, CC BY 3.0) ; « Rise of Spirit » d'<b>Alexandr Zhelanov</b> (CC BY 3.0) ; ambiance de forêt de <b>TinyWorlds</b> (CC0).<br><br>Moteurs : PixiJS, inkjs, PathFinding.js. Polices : Fredoka, Nunito. Icônes : Phosphor.</p></div>`,[['Fermer',0,1]])}
function creation(){const c=UI.ouvrir(`<div class="carte"><h2>Qui es-tu ?</h2><div class="perso"><button aria-pressed="true" data-f="1"><img src="portraits/grand/heros_fille.webp" alt="">Une fille</button><button aria-pressed="false" data-f="0"><img src="portraits/grand/heros_garcon.webp" alt="">Un garçon</button></div><label>Ton prénom<input type="text" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Lou" enterkeyhint="go"></label><div class="rangee fin"><button class="gros">C'est parti</button></div></div>`),i=c.querySelector('input');
  c.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{Sons.bruit('clic',.4);c.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b))});const ok=async()=>{if(c.pris)return;c.pris=true;i.blur();J.fille=c.querySelector('[aria-pressed=true]').dataset.f=='1';J.prenom=i.value.trim()||'Lou';UI.fermer();await Ecran.coucher(`portraits/grand/${J.fille?'heros_fille':'heros_garcon'}.webp`);nouvelle()};c.querySelector('.gros').onclick=ok;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')ok()};i.onfocus=i.onblur=()=>document.documentElement.classList.toggle('saisie',document.activeElement===i)}
async function nouvelle(){await UI.fondu(true);const d=J.D.partie.depart;J.heros=await J.troupe.creer(J.fille?'heros_fille':'heros_garcon',{fantome:.8});J.heros.poser(d[0],d[1]);J.heros.dir=J.heros.vise=d[2];J.trace=[];$('#titre').remove();$('#hud').hidden=false;commandes();majSon();majCiel();mettre('prenom',J.prenom);mettre('fille',J.fille);J.mode='jeu';J.jour=0;
  montrerPlan('intro_mer');UI.cine(true);setTimeout(()=>UI.fondu(false),200);if(PARAM.has('duel')){J.plan=null;UI.cine(false);J.familier=PARAM.get('familier')||'braisot';J.jour=J.cible=+PARAM.get('jour')||0;mettre('etape',3);J.occupe=true;await J.duel.jouer(PARAM.get('duel')||'malo');J.occupe=false;return}if(PARAM.has('direct')){J.plan=null;J.objectif('maman');UI.cine(false)}else await J.lancer('intro');Sons.musique('village');UI.note('person-simple-run','Pour te déplacer',tactile?'Touche le sol, ou glisse ton doigt.':'Avec ZQSD ou les flèches, ou en cliquant où tu veux aller.',7000)}
const lireVar=n=>J.histoire.variablesState.$(n),mettre=(n,v)=>J.histoire.variablesState.$(n,v);

// --- histoire (Ink) ---
J.lancer=async n=>{if(J.occupe)return;J.occupe=true;J.route=null;J.touches.clear();J.stick=null;const q0=J.gens[n];if(q0){J.heros.vers(q0.x,q0.y);if(!q0.info.geste)q0.vers(J.heros.x,J.heros.y);J.parle=q0}
  UI.cine(true);const H=J.histoire;H.ChoosePathString(n);while(H.canContinue){const l=H.Continue().trim();if(!l)continue;
    if(l.startsWith('>>>')){const[o,...a]=l.slice(3).trim().split(/\s+/);if(!ORDRES[o]){console.error('ordre inconnu',o);continue}await ORDRES[o](...a)}
    else{const m=l.match(/^([A-ZÉ][\wéèêïîçô'-]{1,18}) : (.*)$/),q=m&&Object.values(J.gens).find(g=>g.info.nom==m[1]);if(q){J.parle=q;if(!q.info.geste)q.vers(J.heros.x,J.heros.y)}await UI.dire(m?m[1]:'',m?m[2]:l,q?.info.id)}}
  UI.fermerDialogue();UI.cine(false);J.plan=null;for(const a of Object.values(J.gens))a.vise=a.dir0;J.parle=null;J.occupe=false;J.repit=1.2};
function montrerPlan(n){const p=J.D.partie.plans[n];J.plan=p;J.planT=0;J.coupe=true}
const ORDRES={
  plan:async n=>{UI.fermerDialogue();if(n=='jeu'){J.plan=null;return}const avant=J.plan;montrerPlan(n);if(!avant&&!n.startsWith('intro'))J.coupe=false},
  objectif:n=>J.objectif(n),geste:(q,g)=>{J.gens[q]?.une(g)},
  donner:async(o,n)=>{const d=J.D.partie.objets[o];J.sac[o]=(J.sac[o]||0)+ +n;if(o=='lanterne')J.anime(1.2,k=>J.lampe=.35+.65*lisser(k));Sons.bruit('objet',.7);UI.note(d.icone,d.nom+(+n>1?` × ${n}`:''),d.texte);await pause(700)},
  soigner:async()=>{Sons.bruit('niveau',.4);etincelles(J.P.X(J.heros.x),J.P.Y(J.heros.y,.8),16,'star_08',0x8dffb0);await pause(400)},
  defi:async n=>{UI.fermerDialogue();const d=J.D.partie.defis[n];const ok=await UI.calcul({titre:d.question,corps:`<p>${d.rappel}</p>`,unite:d.unite||'',reponse:d.reponse,aide:d.aide});mettre('victoire',ok);if(ok){Sons.bruit('niveau',.4);etincelles(J.P.X(J.heros.x),J.P.Y(J.heros.y,1));J.heros.vise=0;await J.heros.une('Cheer')}},
  combat:async n=>{const ok=await J.duel.jouer(n);mettre('victoire',ok);J.gens.malo?.vers(J.heros.x,J.heros.y)},
  proposer_revanche:async()=>{UI.fermerDialogue();mettre('accepte',!!await UI.confirmer('<div class="carte"><h2>Une revanche contre Malo ?</h2><p>Son Familier connaît maintenant une attaque de son type. Garde bien ta garde.</p></div>',[['Pas maintenant',0],['En duel !',1,1]],'cote'))},
  reculer:async()=>{UI.fermerDialogue();J.route=chemin(0.4,12.6);await pause(900)},
  choisir_familier:choisir,
  eclat:async()=>{UI.fermerDialogue();const x=J.P.X(34.6),y=J.P.Y(-3.2,.2);Sons.bruit('eclat',.7);etincelles(x,y,26);const s=J.P.lueur(J.eff.star_08,x,y,10,0xffd070,1);J.heros.vers(34.6,-3);const hx=J.P.X(J.heros.x),hy=J.P.Y(J.heros.y,2.3);await J.anime(1.8,k=>{const q=lisser(k);s.position.set(x+(hx-x)*q,y+(hy-y)*q-60*Math.sin(Math.PI*q));s.width=s.height=30+70*q+8*Math.sin(k*30);s.rotation=k*4});J.eclat=s;UI.note('diamond','Éclat de Pierre d\'Aube','Il est tiède.');await pause(500)},
  aube:async()=>{UI.fermerDialogue();Sons.musique('aube');Sons.bruit('niveau',.4);const s=J.eclat;if(s)J.anime(3,k=>{s.width=s.height=100+900*k;s.alpha=1-k}).then(()=>s.destroy());changerCiel(1,8);await pause(4200)},
  fin:async()=>{UI.fermerDialogue();await pause(300);await UI.confirmer(`<div class="carte"><h2>L'aube est là !</h2><p>Fin de l'essai du village en 2D. Tu peux continuer à te promener, parler aux habitants, demander une revanche à Malo, et repasser de l'aube à la nuit avec le bouton en haut à droite.</p></div>`,[['Continuer à explorer',0,1]]);Sons.musique('village')}
};
// Choix du premier Familier : on touche une carte, on lit sa fiche, on confirme.
async function choisir(){UI.fermerDialogue();const F=J.D.fam,id=await new Promise(r=>{let c=null;const c0=UI.ouvrir('<div class="carte fiche"><h2>Ton premier Familier</h2><div class="perso"></div><div class="f"></div></div>','bas cote'),voir=i=>{c=i;const f=F.familiers[i];Sons.bruit('cri',.4);c0.querySelectorAll('.perso button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==i));for(const[k,a]of Object.entries(J.etals)){if(k==i)etincelles(J.P.X(a.x),J.P.Y(a.y,a.z+.4),8);a.repos=k==i?'Dance':'Idle';a.jouer(a.repos)} // celui qu'on regarde danse sur son coffre
      c0.querySelector('.f').innerHTML=`<h2 class="nomf">${f.nom} ${UI.type(f.type)}</h2><p>${f.texte}</p><div class="stats"><div>${f.pv}<small>PV</small></div><div>${f.att}<small>ATQ</small></div><div>${f.def}<small>DÉF</small></div><div>${f.vit}<small>VIT</small></div></div><div class="rangee fin"><button class="gros">Je choisis ${f.nom}</button></div>`;c0.querySelector('.gros').onclick=()=>{UI.fermer();removeEventListener('keydown',clav);r(c)}},clav=e=>{const n=F.premiers.indexOf(c),k={ArrowLeft:n-1,ArrowRight:n+1,Digit1:0,Digit2:1,Digit3:2}[e.code];if(k!==undefined)voir(F.premiers[(k+3)%3]);else if(e.code=='Enter')c0.querySelector('.gros').click();else return;e.preventDefault()};addEventListener('keydown',clav);
    for(const i of F.premiers){const b=el(`<button data-i="${i}" aria-pressed="false"><img src="portraits/grand/${i}.webp" alt="">${F.familiers[i].nom}</button>`);b.onclick=()=>voir(i);c0.querySelector('.perso').append(b)}voir(F.premiers[0])});
  const adv=F.contre[id];J.familier=id;mettre('starter',F.familiers[id].nom);mettre('adversaire',F.familiers[adv].nom);Sons.bruit('capture',.7);const a=J.etals[id];for(const x of Object.values(J.etals)){x.repos='Idle';x.jouer('Idle')}etincelles(J.P.X(a.x),J.P.Y(a.y,a.z+.4),24);for(const[k,x]of Object.entries(J.etals))if(k!=id)x.visible=k!=adv;
  J.compagnon=a;delete J.etals[id];const[x0,y0,z0]=[a.x,a.y,a.z],x1=J.heros.x+.9,y1=J.heros.y+.2;a.vers(x1,y1);await J.anime(.7,k=>{a.x=x0+(x1-x0)*k;a.y=y0+(y1-y0)*k;a.z=z0*(1-k)+1.1*Math.sin(Math.PI*k);a.sol=k<.5?z0*(1-k):0});a.z=a.sol=0;J.trace=[];a.une('Dance');const ma=J.gens.malo;J.compagnon2=J.etals[adv];if(J.compagnon2){J.compagnon2.visible=true;J.compagnon2.poser(ma.x+.9,ma.y-.3,0);J.compagnon2.sol=0}UI.note('star',F.familiers[id].nom+' te suit !',F.familiers[id].texte);await pause(900)}

// --- ciel ---
function changerCiel(v,d=2.5){const a=J.jour,n=J.cielN=(J.cielN||0)+1;J.cible=v;majCiel();return J.anime(d,k=>{if(n===J.cielN)J.jour=a+(v-a)*lisser(k)})}
function majCiel(){$('#b_ciel i').style.setProperty('--i',`url(images/icones/${(J.cible??J.jour)>.5?'moon-stars':'sun'}.svg)`)}
function majSon(){$('#b_son i').style.setProperty('--i',`url(images/icones/speaker-${Sons.actif?'high':'slash'}.svg)`)}

// --- commandes ---
function commandes(){const dirs={ArrowUp:'h',KeyW:'h',ArrowDown:'b',KeyS:'b',ArrowLeft:'g',KeyA:'g',ArrowRight:'d',KeyD:'d',ShiftLeft:'c',ShiftRight:'c'};
  addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName))return;if(UI.suite&&['Space','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();if(!e.repeat)UI.suite();return}if(!$('#panneau').hidden)return;if(J.mode=='duel'){if(e.key.toLowerCase()=='m'&&!e.repeat)$('#b_son').click();return}const d=dirs[e.code];if(d){J.touches.add(d);if(d!='c')J.route=null;e.preventDefault()}if(!e.repeat&&['Space','Enter','KeyE'].includes(e.code)&&!J.occupe){e.preventDefault();$('#action').hidden||$('#action').click()}if(!e.repeat&&e.code=='KeyI'&&!J.occupe)$('#b_sac').click();if(!e.repeat&&e.code=='KeyN'&&!J.occupe)$('#b_ciel').click();if(!e.repeat&&e.key.toLowerCase()=='m')$('#b_son').click()});
  addEventListener('keyup',e=>J.touches.delete(dirs[e.code]));addEventListener('blur',()=>J.touches.clear());document.addEventListener('visibilitychange',()=>Sons.veille(document.hidden));
  const zone=$('#vue'),doigts=new Map();let ecart=0,appui=null;const libre=()=>!J.occupe&&J.mode=='jeu'&&$('#panneau').hidden;
  zone.addEventListener('pointerdown',e=>{const[ex,ey]=Ecran.point(e);doigts.set(e.pointerId,[ex,ey]);if(doigts.size==2){const[a,b]=[...doigts.values()];ecart=Math.hypot(a[0]-b[0],a[1]-b[1]);appui=null;finManche();return}appui={x:ex,y:ey,t:performance.now(),type:e.pointerType}});
  // Doigt : un appui court fait marcher jusque-là ; un doigt qui glisse devient une manette.
  const manche=el('<div class="manette" hidden><i></i></div>');document.body.append(manche);const finManche=()=>{manche.hidden=true;J.stick=null};
  addEventListener('pointermove',e=>{if(!doigts.has(e.pointerId))return;const[ex,ey]=Ecran.point(e);doigts.set(e.pointerId,[ex,ey]);if(doigts.size==2){const[a,b]=[...doigts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomer(J.zoom*d/ecart);ecart=d;return}
    if(!appui||!libre())return;const dx=ex-appui.x,dy=ey-appui.y,d=Math.hypot(dx,dy);if(appui.type=='mouse')return;if(d<14&&manche.hidden)return;J.route=null;manche.hidden=false;const m=Math.min(46,d);manche.style.transform=`translate(${appui.x}px,${appui.y}px)`;manche.firstElementChild.style.transform=`translate(${dx/d*m}px,${dy/d*m}px)`;J.stick={x:dx/d,y:-dy/d,f:Math.min(1,d/46)}});
  const lacher=e=>{doigts.delete(e.pointerId);if(appui&&manche.hidden&&libre()&&performance.now()-appui.t<500)toucher(...Ecran.point(e));appui=null;finManche()};addEventListener('pointerup',lacher);addEventListener('pointercancel',e=>{doigts.delete(e.pointerId);appui=null;finManche()});
  addEventListener('wheel',e=>{if($('#panneau').hidden)zoomer(J.zoom*Math.exp(-e.deltaY*.0011))},{passive:true});
  const zoomer=z=>J.zoom=Math.min(J.A.zoom[1],Math.max(J.A.zoom[0],z));
  // Souris : la main apparaît sur ceux à qui l'on peut parler.
  zone.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')zone.classList.toggle('main',libre()&&!!sous(e.clientX,e.clientY))});
  if(!tactile){const t=n=>`<img src="images/touches/${n}.svg" alt="">`;$('#touches').innerHTML=[[['keyboard_z','keyboard_q','keyboard_s','keyboard_d'],'marcher'],[['keyboard_shift_icon'],'courir'],[['mouse_left'],'aller là'],[['mouse_scroll'],'zoom'],[['keyboard_i'],'sac'],[['keyboard_n'],'nuit ou aube']].map(([i,x])=>`<span>${i.map(t).join('')} ${x}</span>`).join('');$('#touches').classList.add('on')}
  
  $('#action').onclick=()=>{const q=J.proche;if(q&&!J.occupe){Sons.bruit('clic',.4);J.lancer(q.info.id)}};$('#b_son').onclick=()=>{Sons.basculer();majSon()};$('#b_ciel').onclick=()=>{Sons.bruit('clic',.4);changerCiel((J.cible??J.jour)>.5?0:1)};
  $('#b_sac').onclick=async()=>{if(J.occupe)return;J.occupe=true;Sons.bruit('page',.5);if(await UI.sac(J))location.reload();J.occupe=false};
  $('#objectif').onclick=()=>{const o=J.D.partie.objectifs[J.obj];if(o&&!J.occupe)J.route=chemin(...o.ou)};
  $('#dialogue .suite img').src=`images/touches/${tactile?'touch_tap':'keyboard_space_icon'}.svg`;if(tactile){$('#courir').hidden=false;$('#courir').onclick=()=>{J.courir=!J.courir;$('#courir').classList.toggle('on',J.courir)}}}
// Toucher quelqu'un : aller lui parler. Toucher le sol : y marcher.
function sous(ex,ey){let q=null,m=Math.max(40,J.P.vue.z*J.P.k*.62);for(const a of Object.values(J.gens)){const[x,y]=J.P.ecran(J.P.X(a.x),(a.tete+J.P.Y(a.y,a.z))/2),d=Math.hypot(x-ex,y-ey);if(d<m){m=d;q=a}}return q}
function toucher(ex,ey){const q=sous(ex,ey);
  if(q){if(Math.hypot(q.x-J.heros.x,q.y-J.heros.y)<2.2)return J.lancer(q.info.id);J.route=chemin(q.x,q.y);J.parlerA=q;return}
  const[x,y]=J.P.sol(ex,ey);J.parlerA=null;J.route=chemin(x,y);if(J.route?.length){const s=J.P.lueur(J.eff.halo,J.P.X(x),J.P.Y(y),20,0xffd27a,.8);J.anime(.45,k=>{s.width=30+70*k;s.height=(30+70*k)*.7;s.alpha=.8*(1-k)}).then(()=>s.destroy())}}
const cel=(x,y)=>{const P=J.plan2;return[Math.floor((x-P.origine[0])/P.pas),Math.floor((y-P.origine[1])/P.pas)]};
const ouvert=(i,j)=>i>=0&&j>=0&&i<J.N[0]&&j<J.N[1]&&J.plan2.grille[j][i]=='1';
function pres(i,j,n=14){if(ouvert(i,j))return[i,j];for(let r=1;r<n;r++){let b=null,m=1e9;for(let a=-r;a<=r;a++)for(const[u,v]of[[a,-r],[a,r],[-r,a],[r,a]]){const d=u*u+v*v;if(ouvert(i+u,j+v)&&d<m){m=d;b=[i+u,j+v]}}if(b)return b}return null}
function chemin(x,y){const a=pres(...cel(J.heros.x,J.heros.y)),b=pres(...cel(x,y));if(!a||!b)return null;const g=J.grille.clone();for(const q of Object.values(J.gens)){const[i,j]=cel(q.x,q.y);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(g.isInside(i+u,j+v)&&!(i+u==a[0]&&j+v==a[1])&&!(i+u==b[0]&&j+v==b[1]))g.setWalkableAt(i+u,j+v,false)}
  let p=J.trouveur.findPath(...a,...b,g.clone());if(p.length>2)p=T.PF.Util.smoothenPath(g,p);const P=J.plan2;return p.slice(1).map(([i,j])=>[P.origine[0]+(i+.5)*P.pas,P.origine[1]+(j+.5)*P.pas])}
const libreEn=(x,y)=>ouvert(...cel(x,y))&&!Object.values(J.gens).some(q=>Math.hypot(q.x-x,q.y-y)<.5&&Math.hypot(q.x-x,q.y-y)<Math.hypot(q.x-J.heros.x,q.y-J.heros.y));

// --- à chaque image ---
function bouger(dt){const h=J.heros,C=J.D.partie.commandes,t=J.touches;let vx=0,vy=0,f=1;
  if(!J.occupe||J.route){vx=(t.has('d')?1:0)-(t.has('g')?1:0);vy=(t.has('h')?1:0)-(t.has('b')?1:0);if(J.stick){vx=J.stick.x;vy=J.stick.y;f=J.stick.f}
    if(!vx&&!vy&&J.route){let c=J.route[0];while(c&&Math.hypot(c[0]-h.x,c[1]-h.y)<.16){J.route.shift();c=J.route[0]}if(c){vx=c[0]-h.x;vy=c[1]-h.y}else J.route=null;
      if(J.parlerA&&Math.hypot(J.parlerA.x-h.x,J.parlerA.y-h.y)<1.35){const q=J.parlerA;J.parlerA=null;J.route=null;J.elan=0;return J.lancer(q.info.id)}}else if(vx||vy)J.parlerA=null}
  const l=Math.hypot(vx,vy),loin=J.route&&J.route.reduce((s,p,i)=>s+Math.hypot(p[0]-(i?J.route[i-1][0]:h.x),p[1]-(i?J.route[i-1][1]:h.y)),0)>7,cours=t.has('c')||J.courir||loin,vise=l?(cours?C.course:C.marche)*f:0;J.elan+=(vise-J.elan)*(1-Math.exp(-dt*(vise?C.elan:C.arret)));if(l){J.sens=[vx/l,vy/l];h.vise=cap(vx,vy)}
  const x0=h.x,y0=h.y;if(J.elan>.05&&J.sens){const d=J.elan*dt,nx=h.x+J.sens[0]*d,ny=h.y+J.sens[1]*d;if(libreEn(nx,ny)){h.x=nx;h.y=ny}else if(libreEn(nx,h.y))h.x=nx;else if(libreEn(h.x,ny))h.y=ny;else{J.elan=0;if(J.route&&(J.bute=(J.bute||0)+dt)>.4){J.route=null;J.bute=0}}}
  const pas=Math.hypot(h.x-x0,h.y-y0);h.z=h.sol=surPonton(h.x,h.y);if(!h.fige)h.jouer(pas/dt>.4?(pas/dt>4.6?'Running_A':'Walking_A'):'Idle');h.pas=pas;
  if(pas>0&&(!J.trace.length||Math.hypot(J.trace.at(-1)[0]-h.x,J.trace.at(-1)[1]-h.y)>.12)){J.trace.push([h.x,h.y]);if(J.trace.length>60)J.trace.shift()}}
function suivre(dt){const a=J.compagnon,h=J.heros;if(!a||a.fige)return;const d=Math.hypot(h.x-a.x,h.y-a.y);a.pas=0;if(d>1.15&&J.trace.length){while(J.trace.length>1&&Math.hypot(J.trace[0][0]-a.x,J.trace[0][1]-a.y)<.25)J.trace.shift();const[x,y]=J.trace[0],l=Math.hypot(x-a.x,y-a.y)||1,p=Math.min(l,Math.min(J.D.partie.commandes.suiveur,2.2+d*1.6)*dt);if(l>.02){a.x+=(x-a.x)/l*p;a.y+=(y-a.y)/l*p;a.vise=cap(x-a.x,y-a.y);a.pas=p}a.jouer('Walk')}else a.jouer('Idle');a.z=a.sol=surPonton(a.x,a.y)}
function picorer(dt){for(const a of J.betes){a.pas=0;if((a.attend-=dt)>0){a.jouer('Idle');continue}if(!a.but){const r=Math.random()*a.zone[2],t=Math.random()*6.28;a.but=[a.zone[0]+Math.cos(t)*r,a.zone[1]+Math.sin(t)*r]}const dx=a.but[0]-a.x,dy=a.but[1]-a.y,l=Math.hypot(dx,dy);if(l<.08||!ouvert(...cel(a.x+dx/l*.3,a.y+dy/l*.3))){a.but=null;a.attend=1+Math.random()*4;continue}const p=.8*dt;a.x+=dx/l*p;a.y+=dy/l*p;a.pas=p;a.vise=cap(dx,dy);a.jouer('Walk')}}
function camera(dt){const P=J.P,portrait=Ecran.h>Ecran.l,C=J.D.partie.commandes;let x,y,h;if(J.plan){J.planT+=dt;const p=J.plan,k=lisser(Math.min(1,J.planT/p.duree)),a=portrait&&p.portrait||p.de,b=portrait&&p.portrait||p.vers;x=P.X(a[0]+(b[0]-a[0])*k);y=P.Y(a[1]+(b[1]-a[1])*k);h=a[2]+(b[2]-a[2])*k}
  else{const H=J.heros;if(!H)return;const s=J.sens||[0,0],e=J.elan/C.marche*C.avance;x=P.X(H.x+s[0]*e);y=P.Y(H.y+s[1]*e,.8);h=J.A.vue/J.zoom*(J.occupe?.86:1);if(J.parle&&J.occupe){x=(x+P.X(J.parle.x))/2;y=(y+P.Y(J.parle.y,.4))/2+20}}
  const z=Ecran.h/(h*P.k),dec=UI.panneau&&!telephone&&$('#panneau').classList.contains('cote')?UI.panneau.offsetWidth/2/z:0,k=J.coupe?1:1-Math.exp(-dt*(J.plan?2.2:C.souplesse));J.coupe=false;const v=J.cam??={x,y,z};v.x+=(x+dec-v.x)*k; // panneau à droite : la scène se décale à gauche
  v.y+=(y-v.y)*k;v.z+=(z-v.z)*k;P.cadrer(v.x,v.y,v.z)}
function autour(dt){const h=J.heros;if(!h||J.occupe){$('#action').hidden=true;J.proche=null;return}let m=2,q=null;for(const a of Object.values(J.gens)){const d=Math.hypot(a.x-h.x,a.y-h.y);if(d<m){m=d;q=a}}if(q!==J.proche){J.proche=q;$('#action').hidden=!q;if(q)$('#action span').textContent='Parler '+(q.info.a_qui||'à '+q.info.nom)}
  if((J.repit=(J.repit||0)-dt)>0)return;const e=lireVar('etape');for(const d of J.D.partie.declencheurs)if((!d.etapes||e>=d.etapes[0]&&e<=d.etapes[1])&&Math.hypot(d.ou[0]-h.x,d.ou[1]-h.y)<d.rayon){J.lancer(d.noeud);return}}
J.objectif=n=>{J.obj=n;const o=J.D.partie.objectifs[n];J.balise?.retirer();J.balise=null;$('#objectif').hidden=!o;if(!o)return;$('#objectif span').textContent=o.texte;J.balise=UI.etiquette('',()=>[J.P.X(o.ou[0]),J.P.Y(o.ou[1],2.5)],'balise')};
let temps=0;
function boucle(dt){if(Ecran.attend){J.touches.clear();J.stick=null;return} // le jeu attend que le téléphone soit tourné
  temps+=dt;J.app.ticker.maxFPS=J.elan>.05||J.anims.size||J.plan||J.occupe||J.mode=='duel'?60:30; // au repos, on ménage l'appareil
  for(const a of[...J.anims]){a.t+=dt;const k=Math.min(1,a.t/a.d);a.f(k);if(k>=1){J.anims.delete(a);a.r()}}
  if(J.mode=='duel'){J.duel.maj(dt,temps);return}if(J.heros&&J.mode=='jeu'){bouger(dt);suivre(dt);autour(dt)}picorer(dt);camera(dt);vivre(dt,temps);const P=J.P,U=P.com.uniforms;U.uTemps=temps%3600;U.uJour=J.jour;P.com.update();
  const h=J.heros;for(const f of P.fonds){f.u.uLanterne.set(h?[P.X(h.x),P.Y(h.y,.6),J.lampe*(.95+.05*Math.sin(temps*9))]:[0,0,0])}
  for(const a of[...Object.values(J.gens),...J.betes,...Object.values(J.etals),J.compagnon,h])if(a)a.maj(dt,a.pas||0,J.jour,teinte(a));
  for(const a of Object.values(J.gens))a.etiq.voir=J.mode=='jeu'&&!J.plan&&!J.occupe&&(!h||Math.hypot(a.x-h.x,a.y-h.y)<7);
  if(J.balise)J.balise.voir=!J.occupe;UI.placer(([x,y])=>P.ecran(x,y));
  if(h&&J.obj){const o=J.D.partie.objectifs[J.obj];if(o){const dx=o.ou[0]-h.x,dy=o.ou[1]-h.y;$('#objectif b').textContent=Math.round(Math.hypot(dx,dy))+' m';$('#objectif .ico').style.transform=`rotate(${Math.atan2(dx,dy)*180/Math.PI-45}deg)`}}}
demarrer().catch(e=>{console.error(e);$('#titre .actions').innerHTML='<p>Le jeu n\'a pas pu démarrer. Recharge la page, ou essaie un autre navigateur.</p>'});
