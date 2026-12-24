// Le marché : des pièces que l'on pose sur un plateau. Deux façons d'y jouer (« sens » dans gestes.json) :
//   payer  : poser juste le prix de ce que l'on achète ; la marchande donne un objet à la fois, tant que l'argent suffit.
//   rendre : compléter le prix d'un objet pour arriver à ce que le client a donné ; on repart du prix, et chaque pièce le fait monter.
// Tout est compté en centièmes : 0,45 écu = 45.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export const ecus=c=>c%100?(c/100).toFixed(2).replace('.',','):String(c/100);
export class Monnaie{
  constructor(G,C){this.G=G;this.C=C;this.pose=[];this.payer=C.sens=='payer';this.but=this.payer?C.prix*C.nombre:C.donne-C.prix}
  // Une pièce : l'image du métal, et sa valeur gravée au milieu.
  piece(d,x,y,dans=this.G.monde){const G=this.G,L=d.large,c=new T.Container(),s=new T.Sprite(G.im[d.image]);c.position.set(x,y);dans.addChild(c);s.anchor.set(.5);s.scale.set(L/s.texture.width);c.addChild(s);const h=s.height;c.addChild(new T.Graphics().ellipse(0,-h*.04,L*.355,h*.33).fill({color:d.fond}));
    const t=new T.Text({text:ecus(d.vaut),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:L*(d.vaut%100?.33:.5),fill:0x2c1407}});t.anchor.set(.5,.54);t.scale.y=.92;c.addChild(t);c.d=d;c.h=h;return c}
  async monter(){const G=this.G,C=this.C,P=C.plateau;G.ombre(P.ou[0],P.ou[1]-10,P.large*1.12,P.large*.2,.6);const s=G.objet('plateau',...P.ou,10);s.scale.set(P.large/s.texture.width);this.hautP=s.height;
    this.regle=null;this.fond=new T.Container();G.monde.addChild(this.fond);
    if(this.payer){this.objets=Array.from({length:C.nombre},(_,i)=>{const x=C.objets.ou[0]+i*C.objets.pas,y=C.objets.ou[1];const om=G.ombre(x,y-5,C.objets.haut*1.1,C.objets.haut*.32,.6),o=G.objet(C.objet,x,y,C.objets.haut);o.x0=x;o.y0=y;o.om=om;return o});G.plaquette(C.etiquette,()=>C.objets.etiquette,'terre')}
    else{const[x,y]=C.objets.ou;const nb=C.objets.nombre||1,pas=C.objets.pas||0;this.achat=new T.Container();G.monde.addChild(this.achat);for(let i=0;i<nb;i++){const X=x+(i-(nb-1)/2)*pas;G.ombre(X,y-8,C.objets.haut*(nb>1?1.1:1.9),C.objets.haut*(nb>1?.32:.5),.7,this.achat);G.objet(C.objet,X,y,C.objets.haut,{dans:this.achat})}G.plaquette(C.etiquette,()=>C.objets.etiquette,'terre');const[a,b]=C.recue.ou,L=C.recue.pieces.length;C.recue.pieces.forEach((v,i)=>{const d=C.pieces.find(p=>p.vaut==v)||{...C.pieces[0],vaut:v,large:150};G.ombre(a+(i-(L-1)/2)*150,b+14,150,40,.6);this.piece(d,a+(i-(L-1)/2)*150,b)});G.plaquette(C.recue.texte,()=>C.recue.etiquette,'terre')}
    // la bourse : une petite pile de chaque pièce, devant soi
    // et si le bouton prend trop de place (petit téléphone), les piles se serrent pour ne pas passer dessous
    G.placer();const o1=C.pieces[0].ou[0],d9=C.pieces.at(-1),b=G.z.querySelector('.ordres').offsetLeft,serre=Math.min(1,(G.inverse([b-6,0])[0]-d9.large*.62-o1)/(d9.ou[0]-o1));
    this.piles=C.pieces.map((d,i)=>{const x=o1+(d.ou[0]-o1)*serre,y=d.ou[1];G.ombre(x,y+d.large*.24,d.large*1.25,d.large*.36,.65);let q;for(let k=0;k<3;k++)q=this.piece(d,x+(k%2?3:-2),y-k*d.large*.09);const o={d,x,y,q};
      o.pr=G.prise(C.nom_piece.replace('{v}',ecus(d.vaut)),()=>[x,y+d.large*.45,d.large*1.25,d.large*1.05],{clic:()=>this.ajouter(d,[x,y-20]),debut:()=>{this.tenue=this.piece(d,x,y)},bouge:(X,Y)=>this.tenue.position.set(X,Y),fin:(X,Y,bon)=>{const t=this.tenue;this.tenue=null;t.destroy({children:true});if(bon&&Y<P.ou[1]+50&&Y>P.ou[1]-this.hautP-90)this.ajouter(d,[X,Y])}});return o});
    this.G.z.classList.add(this.payer?'payer':'rendre')}
  debut(){const p=this.piles[1],P=this.C.plateau;this.G.main([p.x,p.y],[P.ou[0],P.ou[1]-this.hautP*.5])}
  somme(){return this.pose.reduce((s,c)=>s+c.d.vaut,0)}
  place(i){const P=this.C.plateau,n=P.colonnes;return[P.ou[0]+(i%n-(n-1)/2)*P.dx+(Math.floor(i/n)%2?P.dx*.25:-P.dx*.25)*.6,P.ou[1]-this.hautP+P.marge+Math.floor(i/n)*P.dy]}
  ajouter(d,de){const G=this.G,C=this.C;G.montre?.remove();if(this.pose.length>=C.max){G.dire(C.plein);return}const c=this.piece(d,...de),i=this.pose.push(c)-1;c.pr=G.prise(C.nom_retirer.replace('{v}',ecus(d.vaut)),()=>[c.x,c.y+c.h*.5,d.large*.9,c.h],{clic:()=>this.oter(c)});this.va(c,i,90);Sons.bruit('clic',.4,1.1+d.large*.002);G.jauge();this.bouger()}
  va(c,i,saut=0){const[x,y]=this.place(i),x0=c.x,y0=c.y;c.i=i;J.anime(.26,k=>{if(c.destroyed||c.i!==i)return;const q=lisser(k);c.x=mel(x0,x,q);c.y=mel(y0,y,q)-Math.sin(k*Math.PI)*saut})}
  oter(c){const G=this.G,p=this.piles.find(p=>p.d===c.d),x=c.x,y=c.y;this.pose=this.pose.filter(q=>q!==c);G.retirerPrise(c.pr);c.i=-1;Sons.bruit('clic',.35,.7);J.anime(.25,k=>{c.x=mel(x,p.x,k);c.y=mel(y,p.y-20,k)-Math.sin(k*Math.PI)*90}).then(()=>c.destroy({children:true}));this.pose.forEach((q,i)=>this.va(q,i));G.jauge();this.bouger()}
  pas(s){if(s<0&&this.pose.length)this.oter(this.pose.at(-1))}
  touche(e){const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code),p=m&&this.piles[m[1]-1];if(p){this.ajouter(p.d,[p.x,p.y-20]);return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  pret(){return this.pose.length>0}
  // La règle graduée, montrée après une erreur : le prix, puis l'argent qui monte.
  montrerRegle(){if(this.regle||!this.C.regle)return;const G=this.G,R=this.C.regle,g=this.regle=new T.Container();g.position.set(...R.ou);this.fond.addChild(g);const n=(R.a-R.de)/100,L=n*R.ecu,p=new T.Sprite(G.im.poutre);p.anchor.set(0,.5);p.position.set(-70,0);p.width=L+140;p.height=R.epais;g.addChild(p);const t=new T.Graphics();for(let i=0;i<=n*10;i++){const h=i%10==0?.7:i%5==0?.5:.3;t.rect(i*R.ecu/10-(i%10?1.5:2.5),R.epais*(.5-h),i%10?3:5,R.epais*h)}t.fill({color:0x2c1407});g.addChild(t);
    for(let i=0;i<=n;i++){const e=new T.Text({text:String(R.de/100+i),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:46,fill:0xfff1d6,stroke:{color:0x2c1407,width:9,join:'round'}}});e.anchor.set(.5,1);e.position.set(i*R.ecu,-R.epais*.5+2);g.addChild(e)}
    this.trait=new T.Graphics();g.addChild(this.trait);this.curseur=new T.Graphics().moveTo(0,-R.epais*.1).lineTo(-15,R.epais*.72).lineTo(15,R.epais*.72).closePath().fill(0xffd45c).stroke({color:0x2c1407,width:4});g.addChild(this.curseur);g.alpha=0;J.anime(.4,k=>g.alpha=k);this.xR=this.C.prix;this.bouger()}
  bouger(){if(!this.regle)return;const v=Math.min(this.C.regle.a+15,this.C.prix+this.somme()),v0=this.xR;J.anime(.3,k=>{if(this.regle.destroyed)return;this.placerR(mel(v0,v,lisser(k)))})}
  placerR(v){const R=this.C.regle,x=q=>(q-R.de)/100*R.ecu,a=x(this.C.prix);this.xR=v;this.curseur.x=x(v);this.trait.clear().rect(a,R.epais*.18,Math.max(0,x(v)-a),R.epais*.2).fill({color:0xffd45c,alpha:.9})}
  async verifier(){return this.payer?this.compterObjets():this.compterMonnaie()}
  async compterObjets(){const G=this.G,C=this.C,S=this.somme(),n=Math.min(C.nombre,Math.floor(S/C.prix));G.dire('');const pl=G.plaquette('',()=>C.compteur,'grand');
    for(let i=0;i<n;i++){const o=this.objets[i],y=o.y0;pl.e.innerHTML=`<b>${i+1}</b> ${i?C.pluriel:C.singulier}`;Sons.bruit('clic',.45,1+i*.1);J.anime(.35,k=>o.y=y-Math.sin(k*Math.PI)*46);const[X,Y]=G.pos([o.x0,o.y0-40]);G.gerbe(X,Y,'star_08',0xffe27a,{nb:5,force:.35,g:-.2});await pause(430)}
    await pause(300);if(S==this.but){G.bravo(C.objets.ou[0]+C.objets.pas*(C.nombre-1)/2,C.objets.ou[1]-60);await this.donner();pl.e.remove();return true}
    Sons.bruit('rate',.5);if(S<this.but)for(const o of this.objets.slice(n))J.anime(.5,k=>o.x=o.x0+Math.sin(k*20)*7*(1-k));await pause(700);await G.parler(S<this.but?(n?C.dit_peu:C.dit_rien):C.dit_trop,{n,s:n>1?'s':'',donne:ecus(S)});pl.e.remove();G.dire(C.accueil);return false}
  async donner(){const c=this.objets;await J.anime(.5,k=>c.forEach((o,i)=>{o.y=o.y0+lisser(k)*150;o.x=o.x0+(this.C.plateau.ou[0]-o.x0)*.0}));}
  async compterMonnaie(){const G=this.G,C=this.C,pl=G.plaquette('',()=>C.compteur,'grand'),dire=v=>pl.e.innerHTML=`<b>${ecus(v)}</b> écus`;let v=C.prix;G.dire('');dire(v);const y=this.achat.y;Sons.bruit('clic',.4);J.anime(.3,k=>this.achat.y=y-Math.sin(k*Math.PI)*24);await pause(650);
    for(const c of [...this.pose].sort((a,b)=>b.d.vaut-a.d.vaut)){v+=c.d.vaut;dire(v);const y=c.y;Sons.bruit('clic',.4,1+(v-C.prix)/(C.donne-C.prix)*.5);J.anime(.25,k=>{if(!c.destroyed)c.y=y-Math.sin(k*Math.PI)*36});await pause(Math.max(170,420-this.pose.length*22))}
    await pause(500);if(v==C.donne){G.bravo(...C.plateau.ou.map((q,i)=>q-(i?80:0)));await pause(700);pl.e.remove();return true}
    Sons.bruit('rate',.5);await pause(500);await G.parler(v<C.donne?C.dit_peu:C.dit_trop,{total:ecus(v)});pl.e.remove();G.dire(C.regle?C.avec_regle:C.accueil);this.montrerRegle();return false}
}
