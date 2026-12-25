// La boutique de Gaspard : on prend ce que l'on veut sur le comptoir, et on paie avec sa vraie bourse, pièce par pièce.
// Payer trop n'est pas une faute : Gaspard rend la monnaie. Mais il aime les comptes justes, et il les récompense (« fidele » dans gestes.json).
// Même plateau et mêmes pièces que les défis du marché (monnaie.js). Les prix : contenu/partie.json, « objets ».
import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {Equipe} from '../equipe.js';import {ecus,mot} from '../monnaie.js';import {Monnaie} from './monnaie.js';
export class Boutique extends Monnaie{
  constructor(G,C){super(G,{...C,objets:{ou:C.rayon.ou,etiquette:[0,0]},etiquette:'',prix:0,nombre:0,sens:'payer'});this.pris=[]}
  async monter(){const G=this.G,C=this.C,O=J.D.partie.objets;await super.monter();this.objets=[];const vide=G.plaques.pop();vide.e.remove();
    this.rayon=C.vend.filter(n=>(!C.si?.[n]||J.histoire.variablesState.$(C.si[n][0])>=C.si[n][1])&&!J.meubles.includes(O[n].meuble)).slice(0,C.montre||99).map((n,i)=>{const R=C.rayon,x=R.ou[0]+i*R.pas,y=R.ou[1],h=R.haut*(O[n].part?.72:1);G.ombre(x,y-5,R.haut*1.1,R.haut*.32,.6);const o={n,x,y,h,s:G.objet('objets/'+O[n].image,x,y,h)};G.plaquette(`${O[n].court||O[n].nom}<br><b>${ecus(O[n].prix)}</b>`,()=>[x,y+R.etiquette],'terre prix');
      o.pr=G.prise(`${O[n].nom}, ${ecus(O[n].prix)} ${mot(O[n].prix)}`,()=>[x,y+8,R.pas*.95,R.haut*1.2],{clic:()=>this.prendre(o,[x,y]),debut:()=>{this.main2=G.objet('objets/'+O[n].image,x,y,h)},bouge:(X,Y)=>this.main2.position.set(X,Y+h*.4),fin:(X,Y,bon)=>{this.main2.destroy();this.main2=null;if(bon&&X>C.panier.zone[0]&&Y>C.panier.zone[1])this.prendre(o,[X,Y+h*.4])}});return o});
    this.sac=G.plaquette('',()=>C.bourse.ou,'terre');this.quoi=G.plaquette(C.panier.vide,()=>C.panier.etiquette,'terre');this.ecrire()}
  debut(){const R=this.C.rayon,P=this.C.panier;this.G.main([R.ou[0],R.ou[1]-R.haut*.4],P.ou)}
  // ce qu'il reste dans la bourse, au fur et à mesure que les pièces passent sur le plateau
  ecrire(){const r=J.bourse-this.somme();this.sac.e.innerHTML=`${this.C.bourse.texte} <b>${ecus(r)} ${mot(r)}</b>`;this.quoi.e.innerHTML=this.pris.length?this.C.panier.plein:this.C.panier.vide}
  range(i){const P=this.C.panier;return[P.ou[0]+(i%P.colonnes)*P.pas,P.ou[1]+Math.floor(i/P.colonnes)*P.ligne]}
  prendre(o,de){const G=this.G,C=this.C,O=J.D.partie.objets[o.n];G.montre?.remove();if(this.pris.length>=C.panier.max||O.meuble&&this.pris.some(p=>p.n==o.n)){G.dire(C.assez);return}const s=G.objet('objets/'+O.image,...de,o.h*C.panier.petit),p={n:o.n,s,o};this.pris.push(p);Sons.bruit('clic',.45,1.1);G.dire(`<b>${O.nom}.</b> ${O.effet}`);p.pr=G.prise(`Reposer : ${O.nom}`,()=>[s.x,s.y+4,C.panier.pas*.95,o.h],{clic:()=>this.reposer(p)});this.ranger();this.ecrire();G.jauge()}
  ranger(){this.pris.forEach((p,i)=>{if(p.i===i)return;p.i=i;const[x,y]=this.range(i),x0=p.s.x,y0=p.s.y;J.anime(.3,k=>{if(p.s.destroyed||p.i!==i)return;p.s.position.set(mel(x0,x,lisser(k)),mel(y0,y,lisser(k))-Math.sin(k*Math.PI)*70)})})}
  reposer(p){const G=this.G;this.pris=this.pris.filter(q=>q!==p);G.retirerPrise(p.pr);p.i=-1;const x=p.s.x,y=p.s.y;Sons.bruit('clic',.35,.7);J.anime(.25,k=>p.s.position.set(mel(x,p.o.x,k),mel(y,p.o.y,k))).then(()=>p.s.destroy());this.ranger();this.ecrire();G.jauge()}
  ajouter(d,de){if(this.somme()+d.vaut>J.bourse){Sons.bruit('rate',.35);this.G.dire(this.C.vide);return}super.ajouter(d,de);this.ecrire()}
  oter(c){super.oter(c);this.ecrire()}
  pret(){return this.pose.length>0&&this.pris.length>0}
  async verifier(){const G=this.G,C=this.C,S=this.somme(),O=J.D.partie.objets,T=this.pris.reduce((s,p)=>s+O[p.n].prix,0),mots={donne:ecus(S)+' '+mot(S),total:ecus(T)+' '+mot(T),rendu:ecus(S-T)+' '+mot(S-T)};G.dire('');
    const pl=G.plaquette('',()=>C.compteur,'grand');let v=0;for(const c of[...this.pose].sort((a,b)=>b.d.vaut-a.d.vaut)){v+=c.d.vaut;pl.e.innerHTML=`<b>${ecus(v)}</b> ${mot(v)}`;const y=c.y;Sons.bruit('clic',.4,1+v/800);J.anime(.25,k=>{if(!c.destroyed)c.y=y-Math.sin(k*Math.PI)*36});await pause(Math.max(150,380-this.pose.length*20))}await pause(350);
    if(S<T){Sons.bruit('rate',.5);await G.parler(C.dit_peu,mots);pl.e.remove();G.dire(C.accueil);return false}
    pl.e.remove();for(const p of this.pris){J.sac[p.n]=(J.sac[p.n]||0)+1;const x=p.s.x,y=p.s.y;J.anime(.45,k=>{p.s.position.set(mel(x,C.sortie[0],lisser(k)),mel(y,C.sortie[1],lisser(k))-Math.sin(k*Math.PI)*120)});Sons.bruit('objet',.5);await pause(200)}
    J.bourse-=T;const exact=S==T;let cadeau=false;if(exact){if(!C.montre)J.fidele=(J.fidele||0)+1;cadeau=!C.montre&&J.fidele%C.fidele.tous_les==0;if(cadeau)for(const[n,q]of Object.entries(C.fidele.donne))J.sac[n]=(J.sac[n]||0)+q;G.bravo(...C.plateau.ou.map((q,i)=>q-(i?80:0)))}else Sons.bruit('juste',.5);await pause(400);
    const reste=C.fidele.tous_les-(J.fidele||0)%C.fidele.tous_les;await G.parler(exact?(cadeau?C.fidele.dit_cadeau:C.fidele.dit_juste):C.dit_rendu,{...mots,reste,fois:reste>1?'comptes justes':'compte juste'});
    const L=this.pris.map(p=>ecus(O[p.n].prix));G.C.compte=[...L.length>1?[`${L.join(' + ')} = <b>${ecus(T)}</b>`]:[],...exact?[]:[`${ecus(S)} − ${ecus(T)} = <b>${ecus(S-T)}</b>`],`Il te reste <b>${ecus(J.bourse)} ${mot(J.bourse)}</b>`];Equipe.enregistrer();return true}
}
