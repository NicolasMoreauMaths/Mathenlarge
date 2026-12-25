// Le diagramme de sable de Zaki : chaque barre est une tour de sable que l'on tire du sol, à la bonne hauteur.
// Trois temps : construire d'après un tableau, construire avec une autre graduation, puis démasquer un panneau menteur (son axe ne commence pas à 0) et refaire le vrai.
// Nombres et textes : contenu/gestes.json → sable. manches : pas = ce que vaut une graduation, sous = en combien de parts elle est coupée, max = le nombre de graduations,
// choix = les lignes du tableau (après une erreur, on passe au choix suivant) ; panneau = le diagramme du Brouilleur {depart, pas, max}.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr,typo} from '../interface.js';
const TEINTES=['#e8604a','#3f9fd8','#e8b23a','#6cb060'];
export class Sable{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.B=[];this.etiq=[]}
  get n(){return this.C.manches[this.k]}get choix(){return this.n.choix[this.v%this.n.choix.length]}
  async monter(){for(const n of['axe','barres','dessus'])this.G.monde.addChild(this[n]=new T.Container());this.poser()}
  debut(){const b=this.B[0];this.G.main([b.x,this.C.sol-20],[b.x,this.C.sol-this.C.haut*.5])}
  // Hauteur d'une valeur, et inversement.
  y(v){return this.C.sol-v/(this.n.pas*this.n.max)*this.C.haut}
  valeur(y){const p=this.n.pas/this.n.sous,v=(this.C.sol-y)/this.C.haut*this.n.pas*this.n.max;return Math.max(0,Math.min(this.n.pas*this.n.max,Math.round(v/p)*p))}
  effacer(){const G=this.G;for(const b of this.B)G.retirerPrise(b.pr);for(const p of this.piege||[])G.retirerPrise(p);this.piege=null;for(const p of this.etiq)p.e.remove();G.plaques=G.plaques.filter(p=>!this.etiq.includes(p));this.etiq=[];for(const c of[this.axe,this.barres,this.dessus])for(const e of c.removeChildren())e.destroy({children:true});this.B=[];this.choisi=null}
  poser(){const G=this.G,C=this.C,n=this.n,L=this.choix;this.effacer();const[x0,x1]=n.axe||C.axe,N=n.pas*n.max,g=new T.Graphics();
    // l'axe : un poteau gradué, et des traits dans l'air jusqu'au bout
    for(let i=1;i<=n.max;i++)g.moveTo(x0,this.y(i*n.pas)).lineTo(x1,this.y(i*n.pas));g.stroke({width:4,color:0xffffff,alpha:.75});for(let i=1;i<n.max*n.sous;i++)if(i%n.sous)g.moveTo(x0,this.y(i*n.pas/n.sous)).lineTo(x1,this.y(i*n.pas/n.sous));g.stroke({width:2,color:0xffffff,alpha:.34});this.axe.addChild(g);
    const p=new T.Sprite(G.im.poteau);p.anchor.set(.5,1);p.height=C.haut+70;p.width=34;p.position.set(x0-4,C.sol+16);this.axe.addChild(p);const t=new T.Graphics();for(let i=0;i<=n.max*n.sous;i++){const w=i%n.sous?14:30;t.moveTo(x0-4-w/2,this.y(i*n.pas/n.sous)).lineTo(x0-4+w,this.y(i*n.pas/n.sous))}t.stroke({width:5,color:0xfff3cf});this.axe.addChild(t);
    for(let i=0;i<=n.max;i++)if(!n.montre||i%n.montre==0)this.etiq.push(G.plaquette(`<b>${fr(i*n.pas)}</b>`,()=>[x0-62,this.y(i*n.pas)],'gradu'));this.etiq.push(G.plaquette(n.unite||C.unite,()=>C.unite_ou||[x0-6,C.sol-C.haut-84],'terre'));
    const e=(x1-x0-60)/L.length;L.forEach(([nom,val],i)=>{const x=x0+60+e*(i+.5),w=Math.min(C.largeur,e*.62),b={i,nom,val,x,w,v:0,h:0};this.B.push(b);b.o=G.ombre(x+w*.3,C.sol+8,w*2,46,.55,this.barres);b.c=new T.Container();b.s=new T.Sprite(G.im.tour_sable);b.s.anchor.set(.5,0);b.s.scale.set(w/b.s.texture.width);b.s.scale.y=Math.max(b.s.scale.y,(C.haut+30)/b.s.texture.height);b.c.addChild(b.s);b.c.position.set(x,C.sol);b.m=new T.Graphics().rect(-w,-C.haut-200,w*2,C.haut+200).fill(0xffffff);b.c.addChild(b.m);b.s.mask=b.m;this.barres.addChild(b.c);b.t=G.objet('sable_bas',x,C.sol+16,40,{dans:this.dessus});b.t.width=w*1.5;b.t.tint=0xf2cf8e;
      this.etiq.push(b.et=G.plaquette(nom,()=>[x,C.sol+44],'terre'));
      b.pr=G.prise(`${nom} : tirer la tour de sable`,()=>[x,C.sol+34,Math.max(w,110),C.sol-this.y(b.v)+104],{clic:()=>this.prendre(b),debut:(X,Y)=>{G.montre?.remove();this.prendre(b);b.d=this.y(b.v)-Y},bouge:(X,Y)=>{this.lever(b,this.valeur(Y+b.d))}})});
    this.etiq.push(this.fiche=G.plaquette(n.panneau?this.panneau():this.tableau(),()=>n.fiche||C.fiche,n.panneau?'sablep':'ardoise sablet'));G.montrer(n.bouton||C.bouton);G.jauge()}
  tableau(){return`<table>${this.n.titre?`<caption>${this.n.titre}</caption>`:''}${this.choix.map(([n,v])=>`<tr><th>${n}</th><td>${fr(v)}</td></tr>`).join('')}</table>`}
  // Le panneau du Brouilleur : un vrai diagramme, bien dessiné, mais dont l'axe ne part pas de 0.
  panneau(){const Q=this.n.panneau,W=430,H=330,x0=74,y0=270,h=205,k=v=>y0-(v-Q.depart)/(Q.pas*Q.max)*h,L=this.choix,e=(W-x0-16)/L.length;let s=`<svg viewBox="0 0 ${W} ${H}"><text x="${W/2}" y="32" class="ti">${typo(Q.titre)}</text>`;for(let i=0;i<=Q.max;i++){const v=Q.depart+i*Q.pas,y=k(v);s+=`<line x1="${x0}" x2="${W-14}" y1="${y}" y2="${y}" class="g${i?'':' b'}"/><text x="${x0-10}" y="${y+8}" class="v">${v}</text>`}
    L.forEach(([n,v],i)=>{const x=x0+e*(i+.5);s+=`<rect x="${x-e*.3}" y="${k(v)}" width="${e*.6}" height="${y0-k(v)}" rx="3" fill="${TEINTES[i]}"/><text x="${x}" y="${y0+30}" class="n">${n}</text>`});return s+'</svg>'}
  prendre(b){for(const q of this.B)q.pr.b.classList.toggle('choisi',q===b);this.choisi=b}
  lever(b,v){if(v==b.v)return;const mieux=v>b.v;b.v=v;Sons.bruit('herbe',.3,mieux?1.4:1);const[x,y]=this.G.pos([b.x,this.C.sol]);this.G.gerbe(x,y,'halo',0xf2cf8e,{mode:'normal',nb:5,force:.2,taille:.35,vie:.5});this.G.jauge()}
  pas(s){const b=this.choisi||this.B[0];if(b&&!this.piege){this.prendre(b);this.lever(b,Math.max(0,Math.min(this.n.pas*this.n.max,b.v+s*this.n.pas/this.n.sous)))}}
  touche(e){const m=/^(?:Digit|Numpad)([1-4])$/.exec(e.code),b=m&&this.B[m[1]-1];if(b){this.G.montre?.remove();this.prendre(b);return true}return false}
  pret(){return!this.piege&&this.B.length>0&&this.B.every(b=>b.v)}
  maj(dt,t){const C=this.C;for(const b of this.B){b.h+=((C.sol-this.y(b.v))-b.h)*Math.min(1,dt*13);b.s.y=-b.h;b.o.alpha=.2+.4*Math.min(1,b.h/200);const a=Math.abs(C.sol-this.y(b.v)-b.h);b.s.x=a>4?Math.sin(t*70)*1.6:0}}
  async verifier(){const G=this.G,C=this.C,n=this.n;G.dire('');this.prendre(null);let faux=null;for(const b of this.B){const ok=b.v==b.val;if(ok){Sons.bruit('coup',.4,1.1+.1*b.i);const[x,y]=G.pos([b.x,this.y(b.v)]);G.gerbe(x,y,'star_08',0xffe27a,{nb:9,force:.4})}else{faux??=b;Sons.bruit('rate',.35);const[x,y]=G.pos([b.x,this.y(b.v)]);G.gerbe(x,y,'smoke_07',0xe8cf98,{mode:'normal',nb:9,force:.3,taille:1.4,vie:.9});b.v=0}await pause(480)}
    if(faux){const p=n.pas/n.sous;await G.parler(n.panneau?C.dit_faux_panneau:C.dit_faux,{nom:faux.nom.toLowerCase(),pas:fr(n.pas),part:fr(p),sous:n.sous});this.v++;Sons.bruit('vent',.5);await J.anime(.5,k=>this.barres.alpha=1-k);this.poser();this.barres.alpha=1;await G.parler(C.dit_autre);G.dire(n.accueil);return false}
    G.bravo(this.B[1].x,this.y(this.B[1].v));await pause(700);if(n.piege){await G.parler(n.suite);await this.chercher();await G.parler(n.dit_piege);return true}await G.parler(n.suite);if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await J.anime(.4,k=>this.barres.alpha=1-k);this.poser();this.barres.alpha=1;await G.parler(this.n.dit);G.dire(this.n.accueil);return false}
  // Où est l'astuce ? L'élève touche l'endroit du panneau qui trompe.
  chercher(){const G=this.G,C=this.C,n=this.n;G.dire(n.piege.accueil);G.z.classList.add('piege');G.z.classList.remove('regarde');G.bloque=false;return new Promise(r=>{const f=this.fiche.e;let essais=0;this.piege=n.piege.endroits.map(q=>G.prise(q.nom,()=>{const e=f.getBoundingClientRect(),z=G.z.getBoundingClientRect(),k=G.k,l=f.offsetWidth/k,h=f.offsetHeight/k,[X,Y]=n.fiche||C.fiche;return[X-l/2+l*(q.ou[0]+q.ou[2]/2),Y-h/2+h*(q.ou[1]+q.ou[3]),l*q.ou[2],h*q.ou[3]]},{clic:async()=>{G.bloque=true;if(q.bon){Sons.bruit('niveau',.6);f.classList.add('trouve');G.dire('');await pause(500);G.z.classList.remove('piege');r()}else{Sons.bruit('rate',.4);await G.parler(q.dit);G.bloque=false}}}));G.jauge()})}
}
