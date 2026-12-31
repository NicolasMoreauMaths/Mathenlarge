// Le mètre de la couturière : couper la bonne longueur de tissu, en la lisant sur la règle. Une fraction du rouleau, plusieurs bandes égales, ou ce qu'il reste après une commande.
// Textes et nombres : contenu/gestes.json → ruban. Après une erreur, les nombres changent. Tout est compté en centimètres.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {Ecran} from '../ecran.js';import {pause,lisser,mel} from '../gestes.js';import {frac} from '../interface.js';
const m=c=>(c/100).toFixed(2).replace('.',','),au=L=>L[Math.random()*L.length|0];
export class Ruban{
  constructor(G,C){this.G=G;this.C=C;this.tirer()}
  tirer(){const C=this.C,S=C.sortes.filter(s=>s!==this.s||C.sortes.length<2),s=this.s=au(S);let q;
    if(s=='fraction')do{const[a,b]=au(C.fractions),L=20*(7+Math.random()*9|0);q={L,a,b,v:L*a/b}}while(q.v%10||q.v<60);
    else if(s=='bandes')do{const n=3+(Math.random()*3|0),b=au([25,35,45,55,65,75]);q={L:0,n,b,v:n*b};q.L=Math.min(320,Math.ceil((q.v+30)/20)*20)}while(q.v>270);
    else do{const L=20*(9+Math.random()*7|0),r=5*(9+Math.random()*20|0);q={L,r,v:L-r}}while(q.v<70||q.r%10==0);
    this.q=q;this.x=0}
  texte(){const q=this.q,C=this.C;return C.enonces[this.s].replace('{L}',m(q.L)).replace('{f}',q.b&&q.a?frac(q.a,q.b):'').replace('{n}',q.n).replace('{b}',m(q.b||0)).replace('{r}',m(q.r||0)).replace('{quoi}',C.quoi||'la cape')}
  X(c){return this.C.regle.ou[0]+c*this.C.regle.cm}
  async monter(){const G=this.G,C=this.C,R=C.regle,B=C.bande;C.accueil=this.texte();this.om=G.ombre(960,B.y+14,1700,B.haut*1.5,.5);this.tissu=new T.Container();G.monde.addChild(this.tissu);this.reste=new T.Container();G.monde.addChild(this.reste);this.marques=G.monde.addChild(new T.Container());
    const r=new T.Sprite(G.im.regle_salon);r.anchor.set(0,.5);r.position.set(R.ou[0]-46,R.ou[1]);r.width=R.max*R.cm+92;r.height=R.epais;G.ombre(960,R.ou[1]+14,1760,R.epais*1.7,.5);G.monde.addChild(r);const t=new T.Graphics();for(let c=0;c<=R.max;c+=5){const h=c%100==0?.62:c%50==0?.5:c%10==0?.38:.2;t.rect(this.X(c)-(c%100?1.5:3),R.ou[1]-R.epais/2+4,c%100?3:6,R.epais*h)}t.fill({color:0x2c1407});G.monde.addChild(t);
    for(let c=0;c<=R.max;c+=50){const e=new T.Text({text:c%100?(c/100+'').replace('.',','):c/100+(c?' m':''),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:c%100?30:40,fill:0x2c1407}});e.anchor.set(.5,1);e.position.set(this.X(c)+(c==0?16:0),R.ou[1]+R.epais/2-3);G.monde.addChild(e)}
    this.fil=G.monde.addChild(new T.Graphics());this.cis=G.objet('ciseaux',0,0,190,{ay:.5});this.cis.anchor.set(.62,.5);this.cis.rotation=Math.PI/2;this.x=50;this.poser();
    this.pr=G.prise(C.nom_ciseaux,()=>[this.X(this.x),B.y+B.haut/2,150,B.haut+190],{debut:()=>{},clic:()=>{},bouge:x=>this.aller((x-R.ou[0])/R.cm),fin:()=>{}});this.pt=G.prise(C.nom_tissu,()=>[960,B.y+B.haut/2,1700,B.haut],{clic:e=>{if(e.detail)this.aller((G.inverse(Ecran.point(e))[0]-R.ou[0])/R.cm)},bouge:x=>this.aller((x-R.ou[0])/R.cm)});G.couche.append(this.pr.b);this.derouler()}
  debut(){const B=this.C.bande;this.G.main([this.X(this.x),B.y+B.haut*.9],[this.X(this.x+90),B.y+B.haut*.9])}
  morceau(a,b,dans){const G=this.G,B=this.C.bande,s=new T.Sprite(G.im.bande),g=new T.Graphics().rect(this.X(a),B.y-B.haut/2,(b-a)*this.C.regle.cm,B.haut).fill(0xffffff);s.anchor.set(0,.5);s.position.set(this.X(0)-14,B.y);s.width=1800;s.height=B.haut*1.04;s.tint=this.C.couleur||B.couleur;s.mask=g;dans.addChild(s,g);const c=new T.Graphics();for(const y of[B.y-B.haut/2+20,B.y+B.haut/2-20])for(let x=this.X(a)+14;x<this.X(b)-26;x+=34)c.moveTo(x,y).lineTo(x+18,y);c.stroke({width:4,color:0xfff1d6,alpha:.6,cap:'round'});dans.addChild(c);return s}
  derouler(){this.tissu.removeChildren().forEach(q=>q.destroy());this.reste.removeChildren().forEach(q=>q.destroy());this.reste.position.set(0);this.reste.alpha=1;this.tissu.alpha=1;this.morceau(0,this.q.L,this.tissu);this.om.x=this.X(this.q.L/2);this.om.width=this.q.L*this.C.regle.cm*1.14}
  aller(c){const R=this.C.regle,v=Math.max(5,Math.min(R.max,Math.round(c/5)*5));if(v===this.x)return;this.G.montre?.remove();this.x=v;this.touche_=true;Sons.bruit('clic',.16,1.6);this.poser();this.G.jauge()}
  poser(){const B=this.C.bande,R=this.C.regle,x=this.X(this.x);this.cis.position.set(x,B.y-B.haut/2-28);const g=this.fil.clear();for(let y=B.y-B.haut/2-16;y<R.ou[1]-R.epais/2;y+=26)g.rect(x-2.5,y,5,15);g.fill({color:0xffffff,alpha:.95})}
  pas(s){this.aller(this.x+5*s)}
  touche(e){if(e.shiftKey&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){this.aller(this.x+(e.key=='ArrowLeft'?-50:50));return true}return false}
  pret(){return!!this.touche_&&this.x<this.q.L+1}
  trait(c,t,coul=0xffffff){const G=this.G,B=this.C.bande,g=new T.Graphics().rect(this.X(c)-3,B.y-B.haut/2,6,B.haut).fill({color:coul,alpha:.95});this.marques.addChild(g);return g}
  mot(c,h){const B=this.C.bande;const p=this.G.plaquette(h,()=>[this.X(c),B.y+B.haut/2+40],'grand terre');(this.mots??=[]).push(p);return p}
  async verifier(){const G=this.G,C=this.C,q=this.q,B=C.bande,x=this.x,ok=x==q.v,cis=this.cis,y0=cis.y;G.dire('');this.fil.visible=false;let n=0;await J.anime(.8,k=>{cis.y=mel(y0,B.y+B.haut/2-20,k);const a=(k*14|0)%2;cis.texture=G.im[a?'ciseaux':'ciseaux_f'];if((k*7|0)!=n){n=k*7|0;Sons.bruit('clic',.35,1.4)}});
    this.tissu.removeChildren().forEach(q=>q.destroy());this.morceau(0,x,this.tissu);if(x<q.L)this.morceau(x,q.L,this.reste);await J.anime(.4,k=>{this.reste.x=60*lisser(k);cis.y=mel(B.y+B.haut/2-20,y0,k)});await pause(200);
    // la preuve : on montre les parts sur le tissu entier
    if(!ok)await J.anime(.3,k=>this.reste.x=60*(1-k));const pas=this.s=='fraction'?q.L/q.b:this.s=='bandes'?q.b:0,N=this.s=='fraction'?q.b:q.n;
    if(pas)for(let i=1;i<=N;i++){const bon=this.s=='bandes'||i<=q.a;if(i*pas<=C.regle.max+1&&(ok?bon:true)){if(i*pas<q.L-1)this.trait(i*pas);this.mot((i-.5)*pas,this.s=='fraction'?frac(1,q.b):m(q.b)+' m').e.style.opacity=bon?1:.45;Sons.bruit('clic',.4,1+i*.12);await pause(320)}}
    else{this.trait(q.v);this.mot((q.v+q.L)/2,m(q.r)+' m');await pause(500)}
    if(ok){G.bravo(this.X(x/2),B.y);G.dire(C.bien.replace('{v}',m(x)));C.compte=[C.comptes[this.s].replace('{L}',m(q.L)).replace('{r}',m(q.r||0)).replace('{n}',q.n).replace('{b0}',m(q.b||0)).replace('{b}',q.b).replace('{p}',m(q.L/(q.b||1))).replace('{a}',q.a).replace('{v}',m(q.v))];await pause(900);this.ranger();return true}
    Sons.bruit('rate',.5);await pause(700);await G.parler(x<q.v?C.dit_court:C.dit_long);this.ranger();await J.anime(.3,k=>this.tissu.alpha=this.reste.alpha=1-k);this.tirer();this.x=50;this.touche_=false;this.poser();this.fil.visible=true;this.derouler();await J.anime(.3,k=>this.tissu.alpha=k);C.accueil=this.texte();G.dire(C.accueil);return false}
  ranger(){this.marques.removeChildren().forEach(g=>g.destroy());for(const p of this.mots||[]){p.e.remove();this.G.plaques=this.G.plaques.filter(q=>q!==p)}this.mots=[]}
}
