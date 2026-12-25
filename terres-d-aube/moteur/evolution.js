// Grandir : quand un Familier a assez de niveaux, il change de forme, dans le monde, à côté de l'élève.
// Qui grandit, en quoi et à quel niveau : contenu/familiers.json, « evolue ». Les phrases : contenu/partie.json, « grandir ».
import {Lieux} from './lieux.js';import {Equipe} from './equipe.js';import {UI,fr,ico} from './interface.js';import {Sons} from './sons.js';import {cap} from './acteurs.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms)),lisser=k=>k*k*(3-2*k);
// Une place libre près du héros, devant lui si possible.
function place(J){const h=J.heros;for(const[r,L]of[[1.5,[[1,-.25],[-1,-.25],[.8,-.8],[-.8,-.8],[.8,.6],[-.8,.6]]],[1,[[1,0],[-1,0],[0,-1],[0,1]]]])for(const[x,y]of L)if(J.libre(h.x+x*r,h.y+y*r))return[h.x+x*r,h.y+y*r];return[h.x+.8,h.y]}
export async function grandir(J){let f;while(f=Equipe.pret())if(await un(J,f)===false)f.attend=f.niv+1}
async function un(J,f){const B=Equipe.base(f.id),V=B.evolue.vers,N=Equipe.base(V),T=J.D.partie.grandir,mots={nom:B.nom,neuf:N.nom},dit=t=>t.replace(/\{(\w+)\}/g,(_,k)=>mots[k]);
  const avant=J.occupe;J.occupe=true;J.route=null;J.elan=0;UI.cine(true);const h=J.heros,[x,y]=place(J),mien=J.compagnon?.nom==f.id&&J.compagnon;let a=mien||await J.troupe.creer(f.id);a.fige=true;if(!mien){a.poser(x,y,Lieux.plancher(x,y));J.betes.push(a);a.zone=[x,y,0];a.attend=1e9}
  if(mien){const x0=a.x,y0=a.y;a.vise=cap(x-x0,y-y0);a.jouer('Walk');await J.anime(.5,k=>{a.x=x0+(x-x0)*lisser(k);a.y=y0+(y-y0)*lisser(k);a.pas=.03})}a.pas=0;a.sol=a.z=Lieux.plancher(x,y);a.vise=0;h.vers(x,y);a.jouer('Idle');J.plan={de:[x*.7+h.x*.3,y+.55,6.4],vers:[x,y+.5,4.6],duree:5};J.planT=0;J.coupe=false;
  Sons.bruit('cri',.5,.9);J.surprise(a);let brille=true;(async()=>{while(brille)await J.anime(1.3,k=>{if(brille)a.eclat=.42*Math.sin(Math.PI*k)});})();await pause(650);await UI.dire('',dit(T.debut));UI.fermerDialogue();
  const oui=await UI.confirmer(`<div class="carte"><h2>${dit(T.titre)}</h2><p>${dit(T.texte)}</p></div>`,[[dit(T.non),0],[dit(T.oui),1,1]],'cote');
  const finir=async()=>{J.plan=null;if(a!==J.compagnon){J.betes=J.betes.filter(b=>b!==a);a.detruire()}else a.fige=false;await Lieux.compagnon();UI.cine(false);J.occupe=avant};
  brille=false;if(!oui){a.eclat=0;await UI.dire('',dit(T.refus));UI.fermerDialogue();await finir();return false}
  // la lumière monte, les deux formes se remplacent de plus en plus vite, puis la nouvelle reste
  const b=await J.troupe.creer(V);b.poser(x,y,a.z);b.sol=a.sol;b.dir=b.vise=0;b.fige=true;b.visible=false;b.zone=[x,y,0];b.attend=1e9;J.betes.push(b);const X=J.P.X(x),Y=J.P.Y(y,a.z+.45),lum=[0xfff2c8,0xffd27a].map((c,i)=>J.P.lueur(J.eff.halo,X,Y,10,c,0));
  let t=0,n=-1;Sons.bruit('charge',.5,.8);await J.anime(2.9,k=>{const q=lisser(Math.min(1,k*1.5));a.eclat=b.eclat=q;lum.forEach((s,i)=>{s.width=s.height=(160+i*150)*(.4+q)*(1+.08*Math.sin(k*40));s.alpha=q*(.75-.3*i)});if(k<.3)return;t+=.05+(k-.3)*.42;const m=Math.floor(t);if(m!==n){n=m;const neuf=m%2==1;a.visible=!neuf;b.visible=neuf;Sons.bruit('clic',.25,1+k)}});
  a.visible=false;b.visible=true;Equipe.evoluer(f);if(J.familier&&J.histoire.variablesState.$('starter')==B.nom)J.histoire.variablesState.$('starter',N.nom);Sons.bruit('niveau',.7);Sons.bruit('capture',.6);J.etincelles(X,Y,34);J.anime(.9,k=>{b.eclat=1-lisser(k);lum.forEach((s,i)=>{s.width=s.height=(260+i*220)*(1+1.6*k);s.alpha=(.75-.3*i)*(1-k)})}).then(()=>lum.forEach(s=>s.destroy()));await b.une('Dance');
  await UI.dire('',dit(T.fin));UI.fermerDialogue();const L=[['heart','PV',B.pv,N.pv],['sword','Attaque',B.att,N.att],['shield','Défense',B.def,N.def]];
  await UI.confirmer(`<div class="carte grandi"><img src="portraits/grand/${V}.webp" alt=""><div><h2>${N.nom} ${UI.type(N.type)}</h2><p>${N.texte}</p><div class="gains">${L.filter(l=>l[3]>l[2]).map(([i,m,u,v])=>`<span>${ico(i)} ${m} <b>+ ${fr(v-u)}</b></span>`).join('')}</div><p class="coup2">${N.attaques.at(-1).nom} : puissance ${N.attaques.at(-1).puissance}</p></div></div>`,[[T.bouton,1,1]]);
  if(J.compagnon===a){J.compagnon=null;a.detruire()}else{J.betes=J.betes.filter(q=>q!==a);a.detruire()}a=b;await finir();Equipe.enregistrer();return true}
