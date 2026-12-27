// Les maisons : les portes, ce que l'on y regarde de près, et le coffret de Fanchon. Contenu : contenu/maisons.json.
//   J.maisons[<maison>] = {v : la variante tirée au sort, vus : les indices trouvés, ouvert}. J.meubles : les meubles gagnés ou achetés.
import {depot} from './depot.js';
import {Miroir} from './miroir.js';import * as T from '../lib/bibliotheques.js';import {UI,el,ico} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {Equipe} from './equipe.js';import {Lieux} from './lieux.js';import {DESSINS} from './dessins.js';import {Chambre} from './chambre.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms));let J;
export const Maisons={
  preparer(j){J=j;J.maisons={};J.meubles=['lit'];J.chambre=null;J.points=[];Chambre.preparer(j)},
  get D(){return J.D.maisons},
  get nom(){return J.Z?.maison},
  get M(){return this.D.maisons[this.nom]},
  etat(n=this.nom){return J.maisons[n]??={v:Math.random()*this.D.maisons[n].variantes.length|0,vus:[],ouvert:false}},
  get V(){return this.M.variantes[this.etat().v]},
  // {mot} → ce que dit la variante.
  dit(t){const m=this.V.m;return t.replace(/\{(\w+)\}/g,(_,k)=>k=='prenom'?J.prenom:m[k]??'')},
  ouverts(){return this.D.ordre.filter(n=>J.maisons[n]?.ouvert).length},
  // --- entrer dans un lieu, en sortir ---
  async entrer(){J.points=[];this.poses=[];
    for(const p of J.Z.passages)if(p.porte){const d=p.vers.slice(2),c=this.D.maisons[d],e=UI.etiquette(`${ico(p.escalier?'stairs':'door-open')}${p.porte}${c&&J.maisons[d]?.ouvert?ico('check'):''}`,()=>[J.P.X(p.ou[0]),J.P.Y(p.ou[1],p.z??2.35)],'porte');e.porte=p.ou;this.poses.push(e)}
    if(J.Z.miroir){const m=J.Z.miroir;J.points.push({ou:m.ou,rayon:m.rayon,bouton:'Se regarder dans le miroir',vise:m.vise,z:1.2,faire:()=>Miroir.ouvrir()})}
    if(J.Z.chambre){await Chambre.entrer();return}
    if(!this.M)return;const M=this.M,E=this.etat();
    for(const d of M.indices){const p={ou:d.ouvert||d.ou,rayon:1.25,bouton:d.bouton,vise:d.ou,z:d.z,faire:()=>this.examiner(d)};p.e=UI.etiquette(ico('eye'),()=>[J.P.X(d.ou[0]),J.P.Y(d.ou[1],d.z)],'oeil'+(E.vus.includes(d.cle)?' vu':''));p.d=d;J.points.push(p);this.poses.push(p.e)}
    await this.coffret();const c=M.coffret;J.points.push({ou:c,rayon:1.5,bouton:E.ouvert?'Regarder le coffret':'Ouvrir le coffret',vise:c,z:.4,coffret:true,faire:()=>this.serrure()})},
  quitter(){for(const e of this.poses||[])e.retirer();this.poses=[];J.points=[];J.objet=null;Chambre.quitter()},
  async coffret(){const o=this.roc,E=this.etat();if(o&&J.rocs.includes(o)){J.rocs=J.rocs.filter(r=>r!==o);o.m.destroy();o.o.destroy()}const n=J.rocs.length;await Lieux.obstacle({image:E.ouvert?'coffret_monde_ouvert':'coffret_monde',ou:this.M.coffret,rayon:.5,haut:1.02,apres:this.M.coffret});this.roc=J.rocs[n]},
  // --- à chaque image : ce qui est à portée de main, les étiquettes ---
  proche(h){let m=9,q=null;for(const p of J.points){const d=Math.hypot(p.ou[0]-h.x,p.ou[1]-h.y);if(d<p.rayon&&d<m){m=d;q=p}}return q},
  vivre(t){if(J.Z.chambre)Chambre.maj(t);const h=J.heros,la=J.mode=='jeu'&&!J.occupe&&!J.plan&&h;for(const e of this.poses||[])e.voir=la&&(!e.porte||Math.hypot(e.porte[0]-h.x,e.porte[1]-h.y)<5.5)},
  sous(ex,ey){let q=null,m=Math.max(34,J.P.vue.z*J.P.k*.55);for(const p of J.points){const[x,y]=J.P.ecran(J.P.X(p.vise[0]),J.P.Y(p.vise[1],p.z)),d=Math.hypot(x-ex,y-ey);if(d<m){m=d;q=p}}if(!q)for(const p of J.Z.passages)if(p.porte){const[x,y]=J.P.ecran(J.P.X(p.ou[0]),J.P.Y(p.ou[1],p.z??1.7));if(Math.hypot(x-ex,(y-ey)*.7)<44)return p}return q},
  async agir(p){if(J.occupe||J.mode!='jeu')return;J.occupe=true;J.route=null;J.elan=0;J.touches.clear();J.stick=null;J.heros.vers(...p.vise);await p.faire();J.occupe=false;J.repit=.4},
  // --- un indice : un papier que l'on lit, ou un endroit que l'on regarde de près ---
  async examiner(d){const E=this.etat(),neuf=!E.vus.includes(d.cle);J.heros.une('Interact');Sons.bruit('page',.45);await this.montrer(d);if(neuf){E.vus.push(d.cle);J.points.find(p=>p.d===d)?.e.e.classList.add('vu');Equipe.enregistrer();const n=this.M.indices.length-E.vus.length;if(this.M.indices.length>1)UI.note('eye','Indice noté',n?`Il en reste ${n} à trouver dans la pièce.`:'Tu as tous les indices. Au coffret !')}},
  montrer(d){return new Promise(async r=>{let e;const fin=()=>{removeEventListener('keydown',cl,true);Sons.bruit('clic',.35);e.classList.add('part');setTimeout(()=>{e.remove();r()},180)},cl=x=>{if(['Escape','Enter','Space','NumpadEnter','KeyE'].includes(x.code)){x.preventDefault();x.stopPropagation();if(!x.repeat)fin()}};
      if(d.papier)e=el(`<div class="lire"><div class="feuille"><h2>${d.papier.titre}</h2><p>${this.dit(d.papier.texte)}</p><button class="gros">C'est noté</button></div></div>`);
      else{const i=d.image,V=this.V,src=depot(`peintures/duel/${i.decor}_aube${J.finesse}.webp`);e=el(`<div class="lire loupe${i.dessous?' dessous':''}"><div class="vue"><img src="${src}" alt="${d.bouton}">${i.etiquettes.map(q=>{const D=q.dessin&&DESSINS[q.dessin](V);return`<div class="${q.dessin?'dessin':'pose '+(q.cl||'')}" style="left:${q.ou[0]}%;top:${q.ou[1]}%;${D?`width:${D.l}%;height:${D.h}%;`:''}${q.tourne?`rotate:${q.tourne}deg`:''}">${D?D.svg:this.dit(q.t)}</div>`}).join('')}</div><div class="legende"><p class="bois">${this.dit(i.texte)}</p><button class="gros">C'est noté</button></div></div>`);
        const v=e.querySelector('.vue'),t=()=>{const l=Math.min(Ecran.l,(Ecran.h-(i.dessous?e.querySelector('.legende').offsetHeight:0))*16/9);v.style.width=l+'px';v.style.height=l*9/16+'px';v.style.fontSize=l/64+'px'};await v.querySelector('img').decode().catch(()=>{});e.taille=t}
      document.body.append(e);e.taille?.();e.onclick=x=>{if(x.target===e)fin()};e.querySelector('.gros').onclick=fin;addEventListener('keydown',cl,true)})},
  // --- le coffret ---
  async serrure(){const M=this.M,E=this.etat(),n=this.nom,O=J.D.partie.objets['m_'+M.don];if(E.ouvert){await UI.dire('',`Il est vide. Ce qu'il y avait dedans t'attend dans ta chambre : ${O.nom.replace(/^./,c=>c.toLowerCase())}.`);UI.fermerDialogue();return}
    const ok=await J.gestes.jouer({jeu:'coffre',decor:'monde',centre:M.coffret,icone:'lock-key-open',bouton:'Ouvrir',taille:420,utile:1500,cadrage:.6,images:['coffret','coffret_entre','coffret_ouvert','anneau','objets/m_'+M.don],accueil:M.consigne,aides:M.aides,compte:[],maison:n});UI.cine(false);
    if(ok){E.ouvert=true;this.gagner(M.don);J.histoire.variablesState.$('coffrets',this.ouverts());await this.coffret();const p=J.points.find(p=>p.coffret);if(p)p.bouton='Regarder le coffret';const k=this.ouverts();UI.note('m_'+M.don,O.nom,k==1?"Il t'attend dans ta chambre : chez toi, la porte du fond.":`Dans ta chambre. Coffrets ouverts : ${k} sur ${this.D.ordre.length}.`,5200);J.etincelles(J.P.X(M.coffret[0]),J.P.Y(M.coffret[1],.7),20);J.heros.une('Cheer');Equipe.enregistrer()}},
  gagner(n){if(!J.meubles.includes(n))J.meubles.push(n)},
  // Les meubles achetés passent du sac à la chambre.
  livrer(){for(const[o,d]of Object.entries(J.D.partie.objets))if(d.meuble&&J.sac[o]){delete J.sac[o];this.gagner(d.meuble)}},
  // Avant une conversation : l'histoire sait combien de coffrets sont ouverts, et où il en reste un.
  raconter(){if(!J.maisons)return;const v=J.histoire.variablesState,n=this.D.ordre.find(k=>!J.maisons[k]?.ouvert);v.$('coffrets',this.ouverts());v.$('prochain',n?this.D.maisons[n].lieu:'')}
};
