// La nuit revenue : quand Vesper met l'Aubélion en cage, le jour s'éteint dans tout le pays, même là où l'on n'a qu'une peinture de jour.
// Les Familiers sauvages y sont plus forts, les habitants s'inquiètent. Textes et réglages : contenu/partie.json → nuit_noire, reves.
import {depot} from './depot.js';
import * as T from '../lib/bibliotheques.js';import {Lieux} from './lieux.js';import {Equipe} from './equipe.js';import {UI,el} from './interface.js';import {Sons} from './sons.js';import {cap} from './acteurs.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms)),lisser=k=>k*k*(3-2*k);let J;
export const Nuit={
  preparer(j){J=j},
  get C(){return J.D.partie.nuit_noire},
  la(){return Lieux.vrai(this.C.si)},
  // Fait-il nuit dehors, ici ? Sous terre, le ciel ne change rien.
  ici(z=J.zone){return this.la()&&!this.C.dedans.includes(z)},
  // Combien de niveaux en plus pour les sauvages.
  force(){return this.la()?this.C.sauvages:0},
  // Un lieu qui n'a que sa peinture de jour s'assombrit comme une maison le soir.
  poser(){const n=this.ici();J.P.soir=J.Z.maison?1:n&&J.Z.nuit===false?2:0;if(n)J.jour=J.cible=0},
  // Ce que chacun dit de la nuit, une seule fois, avant de parler d'autre chose.
  async mot(noeud){const m=this.la()&&this.C.mots[noeud];if(!m||!Equipe.une_fois('nuit_'+noeud))return;const q=Object.values(J.gens).find(g=>(g.info.noeud||g.info.id)==noeud);for(const t of[].concat(m))await UI.dire(q?.info.nom||'',t.replace('{prenom}',J.prenom),q?.info.id)},
  // L'Aubélion est sa propre lumière : la nuit ne le ternit pas.
  clarte(t){return t.map((v,i)=>Math.max(v,[1.04,.94,.82][i]))},
  // --- lueurs qui suivent un Familier : dorée pour l'Aubélion, violette pour un sauvage que la nuit a rendu plus fort ---
  vivre(dt,t){const A=J.auras??=new Map(),P=J.P,V=new Map();if(this.la())for(const a of J.sauvages)V.set(a,[0x9a4dff,.5,1.5]);for(const a of[J.suiveur,J.compagnon,J.compagnon2,J.ami,...Object.values(J.gens)])if(a&&a.nom=='aubelion')V.set(a,[0xffb52e,.95,3.1]);
    for(const[a,s]of A)if(!V.has(a)||s.destroyed||s.P!==P){if(!s.destroyed)s.destroy();A.delete(a)}
    for(const[a,[c,f,w]]of V){let s=A.get(a);if(!s){s=P.image(J.eff.halo);s.blendMode='add';s.P=P;s.f=Math.random()*9;A.set(a,s)}const l=P.k*w*(1+.08*Math.sin(t*2.6+s.f)),q=(1-.55*J.jour)*f*(.85+.15*Math.sin(t*3.1+s.f))*(a.voile??1);
      s.u.uRect.set([P.X(a.x)-l/2,P.Y(a.y,(a.z||0)+.4)-l/2,l,l]);s.u.uTeinte.set([(c>>16)/255,(c>>8&255)/255,(c&255)/255,q]);s.u.uPied=P.profondeur(a.y);s.zIndex=100+(P.K.nord-a.y)*10-1}
    this.suivre(dt)},
  // La cage d'ombre, en deux moitiés : l'une derrière lui, l'autre devant.
  async barreaux(x,y){const P=J.P,L=[];for(const[n,z]of[['dos',-9],['face',9]]){const t=await T.Assets.load(`images/manip/ombre_${n}.webp`),s=P.lueur(t,P.X(x),P.Y(y),10,0xffffff,1,'normal');s.anchor.set(.5,.757);s.width=P.k*620/300*1.28;s.scale.y=s.scale.x;s.zIndex=100+(P.K.nord-y)*10+z;L.push(s)}return J.cage=L},
  // --- l'Aubélion qui suit l'élève, derrière son Familier ---
  async suiveur(){if(J.suiveur?.fige)return;const s=J.Z.suiveur,la=!!s&&Lieux.vrai(s.si);if(la==!!J.suiveur)return;if(!la){J.suiveur.detruire();J.suiveur=null;return}const a=await J.troupe.creer(s.id),g=J.gens[s.id],h=J.heros;a.poser(g?.x??(h?.x??s.ou[0]),g?.y??(h?.y??s.ou[1])-.4);J.suiveur=a},
  suivre(dt){const a=J.suiveur,q=J.compagnon||J.heros;if(!a||a.fige||!q)return;a.pas=0;const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy);if(d>6){a.poser(q.x-.3,q.y-.3);return}if(d>1){const p=Math.min(d-1,Math.min(7.5,1.6+d*2)*dt);a.x+=dx/d*p;a.y+=dy/d*p;a.pas=p;a.vise=cap(dx,dy);a.jouer('Walk')}else if(a.g!='Dance')a.jouer('Idle');a.z=a.sol=Lieux.plancher(a.x,a.y)},
  ordres:{
    // Quelqu'un sort de l'ombre, là où il n'y avait personne.
    surgir:async q=>{UI.fermerDialogue();await Lieux.actualiser();const a=J.gens[q];if(!a)return;a.voile=0;J.brume(a.x,a.y);Sons.bruit('Ombre',.7,.8);a.vers(J.heros.x,J.heros.y);await J.anime(.7,k=>a.voile=k);await pause(300)},
    // Celui qui suit l'élève passe devant, jusqu'à un point.
    devancer:async(x,y)=>{UI.fermerDialogue();const a=J.suiveur;if(!a)return;a.fige=true;const x0=a.x,y0=a.y,dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy)||1;let k0=0;a.vise=cap(dx,dy);a.jouer('Walk');await J.anime(Math.min(2.4,d/2.6),k=>{a.pas=(k-k0)*d;k0=k;a.x=x0+dx*k;a.y=y0+dy*k;a.z=a.sol=Lieux.plancher(a.x,a.y)});a.pas=0;a.jouer('Idle')},
    // La cage tombe du ciel sur celui qui suivait l'élève.
    capturer:async()=>{UI.fermerDialogue();const a=J.suiveur,P=J.P;if(!a)return;a.fige=true;a.pas=0;a.vers(J.heros.x,J.heros.y);a.jouer('Idle');J.surprise(a);Sons.bruit('cri',.6,1.4);await pause(450);
      const[c0,c1]=await Nuit.barreaux(a.x,a.y),X=P.X(a.x),Y=P.Y(a.y);await J.anime(.42,k=>{c0.y=c1.y=Y-P.k*7*(1-k*k)});Sons.bruit('gros_coup',.9,.7);J.poussiere(a.x,a.y);J.etincelles(X,Y,26,'star_08',0xb06aff);
      const x0=a.x;await J.anime(1.1,k=>{const q=Math.sin(k*40)*(1-k);a.x=x0+q*.07;c0.x=c1.x=X+q*P.k*.04});a.x=x0;a.vers(J.heros.x,J.heros.y)},
    // Au Sanctuaire : la cage est là, avec lui dedans. « ouvrir » défait les barreaux, et il reste où il est.
    cage:async(x,y)=>{UI.fermerDialogue();if(!J.suiveur){J.suiveur=await J.troupe.creer('aubelion');J.suiveur.poser(+x,+y)}const a=J.suiveur;a.fige=true;a.jouer('Idle');a.vers(J.heros.x,J.heros.y);const L=await Nuit.barreaux(a.x,a.y);a.voile=0;Sons.bruit('Ombre',.6,.8);J.brume(a.x,a.y);await J.anime(.9,k=>{a.voile=k;for(const s of L)s.alpha=k})},
    ouvrir:async()=>{UI.fermerDialogue();const a=J.suiveur,L=J.cage;if(!L)return;Sons.bruit('Cristal',.7,.7);J.etincelles(J.P.X(a.x),J.P.Y(a.y,.7),30,'star_08',0xb06aff);const h=L[0].height,w=L[0].width;await J.anime(.7,k=>{for(const s of L){s.alpha=1-k;s.width=w*(1+.5*k);s.height=h*(1+.5*k)}});for(const s of L)s.destroy();J.cage=null},
    liberer:async()=>{if(J.suiveur)J.suiveur.fige=false},
    // Vesper et la cage s'effacent dans la brume.
    emporter:async()=>{UI.fermerDialogue();const a=J.suiveur,L=J.cage||[],v=J.gens.vesper;Sons.bruit('Ombre',.8,.7);for(const q of[a,v])if(q)J.brume(q.x,q.y);await J.anime(1.1,k=>{if(a)a.voile=1-k;for(const s of L)s.alpha=1-k;if(v)v.voile=1-k});for(const s of L)s.destroy();J.cage=null;a?.detruire();J.suiveur=null;Lieux.retirer('vesper')},
    // Le jour s'éteint, d'un bord à l'autre du ciel.
    nuit:async()=>{UI.fermerDialogue();J.P.soir=J.Z.maison?1:J.Z.nuit===false?2:0;Sons.bruit('Ombre',.6,.5);await J.changerCiel(0,5)},
    // L'Aubélion reconnaît ses mèches dorées, si l'élève en a ramassé.
    trouvaille:async()=>{const n=J.sac.meche_or||0,L=Nuit.C.meches,f=J.D.fam.familiers.aubelion;if(n)await UI.dire('',L[n>1?1:0].replace('{n}',n));UI.fermerDialogue();Equipe.voir('aubelion');Sons.bruit('capture',.6);const a=J.gens.aubelion;if(a){a.une?.('Dance');J.etincelles(J.P.X(a.x),J.P.Y(a.y,.6),22,'star_08',0xffd45c)}UI.note('star',f.nom,f.texte);await pause(1500)},
    // Un rêve en plein écran : une peinture floue, et une image qui flotte. « reve fin » le referme.
    reve:async n=>{UI.fermerDialogue();const z=document.querySelector('#reve');if(n=='fin'){if(!z)return;z.classList.remove('la');await pause(900);z.remove();Sons.musique(J.Z.musique);return}
      const R=J.D.partie.reves[n],e=el(`<div id="reve" class="${R.cage?'captif':''}"><div class="fond"></div><i class="soleil"></i><div class="lui"><img src="portraits/grand/aubelion.webp" alt="">${R.cage?'<img class="cage" src="images/manip/ombre_reve.webp" alt="">':''}</div>${Array.from({length:16},(_,i)=>`<i class="grain" style="--x:${Math.random()*100}%;--d:${(-i*.7).toFixed(1)}s;--t:${(7+Math.random()*6).toFixed(1)}s"></i>`).join('')}</div>`);
      z?.remove();const im=new Image();im.src=depot(`peintures/duel/${R.fond}_aube${J.finesse}.webp`);await Promise.race([im.decode().catch(()=>{}),pause(3500)]);e.querySelector('.fond').style.backgroundImage=`url(${im.src})`;document.body.append(e);void e.offsetWidth;e.classList.add('la');Sons.musique(R.musique||'aube');await pause(1300)}
  }
};
