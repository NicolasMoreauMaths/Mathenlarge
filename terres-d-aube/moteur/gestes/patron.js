// La table de coupe : la moitié du patron est tracée à la craie, le long d'un pli. L'élève pique les épingles de l'autre moitié, puis on replie le tissu pour vérifier.
// Les patrons, les plis et les textes : contenu/gestes.json → patron. Un point du patron = [distance au pli, position le long du pli], en carreaux.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {Ecran} from '../ecran.js';import {pause,lisser,mel} from '../gestes.js';
const n2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export class Patron{
  constructor(G,C){this.G=G;this.C=C;this.pi=[];this.essais=0;this.choisir()}
  // Le modèle : tiré au sort parmi ceux de la pièce que l'on coud ; après une erreur, un autre.
  choisir(){const C=this.C,L=C.modeles[C.piece]||C.modeles.tunique;let i;do i=Math.random()*L.length|0;while(L.length>1&&i===this.i);this.i=i;const M=L[i];this.pts=M.points;this.pli=M.pli||'v';this.cote=Math.random()<.5?1:-1;
    // du repère du pli (distance, le long) aux carreaux de la table
    const s=this.cote,f=(d,t)=>this.pli=='v'?[d*s,t]:this.pli=='h'?[t,d*s]:s>0?[t+d,t-d]:[t-d,t+d],K=(d,t)=>{const p=f(d,t);return this.pli=='d'?[p[0]/1,p[1]/1]:p};this.la=this.pts.map(([d,t])=>K(d,t));this.but=this.pts.map(([d,t])=>K(-d,t));this.pique=this.pts.map(([d],i)=>d?i:-1).filter(i=>i>=0)}
  xy([a,b]){const E=this.C.etoffe;return[E.ou[0]+a*E.carreau,E.ou[1]+b*E.carreau]}
  inverse(x,y){const E=this.C.etoffe;return[Math.round((x-E.ou[0])/E.carreau),Math.round((y-E.ou[1])/E.carreau)]}
  async monter(){const G=this.G,C=this.C,E=C.etoffe,s=this.drap=new T.Sprite(G.im.etoffe);s.anchor.set(.5);s.position.set(...E.ou);s.width=E.large;s.height=E.haut;s.tint=C.couleur||E.couleur;const o=G.ombre(E.ou[0]+8,E.ou[1]+18,E.large*1.1,E.haut*1.14,.55);G.monde.addChild(s);
    this.quadri=G.monde.addChild(new T.Graphics());this.trait=G.monde.addChild(new T.Graphics());this.rabat=G.monde.addChild(new T.Container());this.piques=G.monde.addChild(new T.Container());this.cis=G.objet('ciseaux',0,0,150,{ay:.5});this.cis.anchor.set(.62,.5);this.cis.visible=false;this.cur=G.monde.addChild(new T.Graphics());this.cur.visible=false;this.c=[0,0];
    this.prise=G.prise(C.nom_tissu,()=>[E.ou[0],E.ou[1]+E.haut/2,E.large,E.haut],{clic:e=>this.clic(e),debut:(x,y)=>{const p=this.pi.find(p=>n2(p.p,this.inverse(x,y))<.8);if(p){this.tenue=p;p.s.scale.set(p.k*1.15)}},bouge:(x,y)=>{if(this.tenue)this.tenue.s.position.set(x,y)},fin:(x,y)=>{const p=this.tenue;this.tenue=null;if(!p)return;p.s.scale.set(p.k);const q=this.inverse(x,y);if(this.dedans(q)&&!this.pi.some(o=>o!==p&&!n2(o.p,q)))p.p=q;this.va(p)}});
    this.compteur=G.plaquette('',()=>C.compteur,'grand');this.tracer();this.lire()}
  dedans([a,b]){const E=this.C.etoffe;return Math.abs(a)*E.carreau<E.large/2-14&&Math.abs(b)*E.carreau<E.haut/2-14}
  // Le quadrillage à la craie, le pli, et la moitié du patron.
  tracer(){const E=this.C.etoffe,k=E.carreau,nx=Math.floor((E.large/2-12)/k),ny=Math.floor((E.haut/2-12)/k),q=this.quadri.clear(),X=E.ou[0],Y=E.ou[1];for(let i=-nx;i<=nx;i++)q.moveTo(X+i*k,Y-ny*k).lineTo(X+i*k,Y+ny*k);for(let i=-ny;i<=ny;i++)q.moveTo(X-nx*k,Y+i*k).lineTo(X+nx*k,Y+i*k);q.stroke({color:0xffffff,width:2,alpha:.34});
    const L=this.pli=='v'?[[0,-ny],[0,ny]]:this.pli=='h'?[[-nx,0],[nx,0]]:[[-ny,-ny],[ny,ny]],[a,b]=L.map(p=>this.xy(p)),d=n2(a,b),t=this.trait.clear();for(let i=0;i<d;i+=34){const u=i/d,v=Math.min(1,(i+20)/d);t.moveTo(mel(a[0],b[0],u),mel(a[1],b[1],u)).lineTo(mel(a[0],b[0],v),mel(a[1],b[1],v))}t.stroke({color:0x3a1c12,width:9,cap:'round',alpha:.85});
    this.ligne(t,this.la,0xffffff);for(const i of this.pique)t.circle(...this.xy(this.la[i]),11).fill(0xffffff).circle(...this.xy(this.la[i]),11).stroke({color:0x3a1c12,width:3})}
  ligne(g,P,c,w=8){P.forEach((p,i)=>{const[x,y]=this.xy(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke({color:c,width:w,cap:'round',join:'round'})}
  debut(){const i=this.pique[0];this.G.main(this.xy(this.la[i]),[this.C.etoffe.ou[0],this.C.etoffe.ou[1]+60])}
  lire(){this.compteur.e.innerHTML=this.C.epingles.replace('{n}',this.pi.length).replace('{t}',this.pique.length)}
  clic(e){const r=this.G.inverse(this.point(e)),p=this.inverse(...r);this.cur.visible=false;this.piquer(p)}
  point(e){return e.detail?Ecran.point(e):this.G.pos(this.xy(this.c))}
  piquer(p){const G=this.G,C=this.C;G.montre?.remove();const v=this.pi.find(q=>!n2(q.p,p));if(v)return this.oter(v);if(!this.dedans(p))return;if(this.pi.length>=this.pique.length){G.dire(C.plein);return}
    const s=G.objet('epingle',0,0,C.epingle,{dans:this.piques,ay:.97});s.rotation=.32;const q={p,s,k:s.scale.x};this.pi.push(q);const[x,y]=this.xy(p);Sons.bruit('clic',.45,1.3);J.anime(.2,k=>{if(!s.destroyed)s.position.set(x+60*(1-k),y-150*(1-lisser(k)))});this.lire();G.jauge()}
  va(p){const[x,y]=this.xy(p.p),x0=p.s.x,y0=p.s.y;Sons.bruit('clic',.4,1.2);J.anime(.12,k=>{if(!p.s.destroyed)p.s.position.set(mel(x0,x,k),mel(y0,y,k))})}
  oter(q){this.pi=this.pi.filter(x=>x!==q);const s=q.s,y=s.y;Sons.bruit('clic',.35,.7);J.anime(.18,k=>{s.y=y-90*k;s.alpha=1-k}).then(()=>s.destroy());this.lire();this.G.jauge()}
  pas(s){if(s<0&&this.pi.length)this.oter(this.pi.at(-1))}
  touche(e){const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(D){const q=[this.c[0]+D[0],this.c[1]+D[1]];if(this.dedans(q))this.c=q;this.cur.visible=true;this.cur.clear().circle(...this.xy(this.c),20).stroke({color:0xffe27a,width:6});return true}if(e.code=='Space'&&this.cur.visible){this.piquer(this.c);return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  pret(){return this.pi.length==this.pique.length}
  async verifier(){const G=this.G,C=this.C,B=this.pique.map(i=>this.but[i]),bons=this.pi.filter(p=>B.some(b=>!n2(b,p.p))),faux=this.pi.filter(p=>!bons.includes(p)),ok=!faux.length;G.dire('');this.cur.visible=false;
    // on replie le tissu le long du pli : la craie vient se poser sur les épingles
    const g=new T.Graphics(),ax=this.pli=='v'?[1,0]:this.pli=='h'?[0,1]:[Math.SQRT1_2,-Math.SQRT1_2],[X,Y]=C.etoffe.ou;this.rabat.addChild(g);Sons.bruit('page',.6,.8);
    const pose=c=>{g.clear();const P=this.la.map(p=>{const[x,y]=this.xy(p),d=(x-X)*ax[0]+(y-Y)*ax[1];return[x-ax[0]*d*(1-c),y-ax[1]*d*(1-c)]});g.poly(P.flat()).fill({color:this.drap.tint,alpha:.82});P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke({color:0xffffff,width:8,cap:'round',join:'round'});for(const i of this.pique)g.circle(...P[i],11).fill(0xffffff)};
    const loin=ok||this.essais>0?-1:-.72;await J.anime(1.15,k=>pose(mel(1,loin,lisser(k))));
    if(!ok){this.essais++;Sons.bruit('rate',.5);G.choc=.25;await Promise.all(faux.map(q=>{const s=q.s,x=s.x,y=s.y;return J.anime(.8,k=>{s.x=x+Math.sin(k*34)*9*(1-k);if(k>.45){const u=(k-.45)/.55;s.y=y+u*u*150;s.rotation=.32+u*1.7;s.alpha=1-u}})}));await pause(loin>-1?250:900);await J.anime(.45,k=>{pose(mel(loin,1,lisser(k)));g.alpha=1-k});g.destroy();faux.forEach(q=>q.s.destroy());
      await G.parler(faux.some(q=>this.la.some(p=>!n2(p,q.p)))?C.dit_dessus:C.dit_faux);
      if(this.essais%2==0){await J.anime(.3,k=>this.trait.alpha=this.piques.alpha=1-k);this.piques.removeChildren().forEach(s=>s.destroy());this.pi=[];this.choisir();this.tracer();await J.anime(.3,k=>this.trait.alpha=this.piques.alpha=k);G.dire(C.autre)}else{this.pi=bons;G.dire(C.accueil)}this.lire();return false}
    for(const q of bons){const[x,y]=G.pos([q.s.x,q.s.y]);G.gerbe(x,y,'star_08',0xffe27a,{nb:5,force:.4})}Sons.bruit('juste',.5);await pause(500);await J.anime(.4,k=>g.alpha=1-k);g.destroy();
    // les ciseaux font tout le tour, puis la pièce se détache
    const T_=[...this.la,...[...this.but].reverse()].map(p=>this.xy(p)),P=T_.filter((p,i)=>!i||n2(p,T_[i-1])>1),L=[0];for(let i=1;i<=P.length;i++)L.push(L[i-1]+n2(P[i-1],P[i%P.length]));const tot=L.at(-1),c=this.cis,coupe=new T.Graphics();G.monde.addChildAt(coupe,G.monde.getChildIndex(c));c.visible=true;this.piques.visible=false;let der=0;
    await J.anime(2.4,k=>{const d=k*tot*.999,i=Math.max(0,L.findIndex(l=>l>d)-1),u=(d-L[i])/(L[i+1]-L[i]),a=P[i],b=P[(i+1)%P.length];c.position.set(mel(a[0],b[0],u),mel(a[1],b[1],u));const r=Math.atan2(b[1]-a[1],b[0]-a[0]);let e=r-(this.r??=r);e=Math.atan2(Math.sin(e),Math.cos(e));this.r+=e*.3;c.rotation=this.r;c.texture=G.im[(k*22|0)%2?'ciseaux':'ciseaux_f'];if((k*11|0)!=der){der=k*11|0;Sons.bruit('clic',.3,1.5)}coupe.clear();for(let j=0;j<=i;j++)j?coupe.lineTo(...P[j]):coupe.moveTo(...P[j]);coupe.lineTo(c.x,c.y).stroke({color:0x2a1210,width:7,cap:'round',join:'round'})});
    c.visible=false;const pc=new T.Container(),m=new T.Graphics().poly(P.flat()).fill(0xffffff),d=new T.Sprite(G.im.etoffe),bo=new T.Graphics().poly(P.flat()).stroke({color:0xffffff,width:6,alpha:.75,join:'round'});d.anchor.set(.5);d.position.copyFrom(this.drap.position);d.width=this.drap.width;d.height=this.drap.height;d.tint=this.drap.tint;d.mask=m;pc.addChild(d,m,bo);pc.pivot.set(...C.etoffe.ou);pc.position.set(...C.etoffe.ou);G.monde.addChild(pc);
    Sons.bruit('page',.6);await J.anime(.6,k=>{this.drap.alpha=this.quadri.alpha=this.trait.alpha=coupe.alpha=1-k;pc.scale.set(1+.1*lisser(k))});G.bravo(C.etoffe.ou[0],C.etoffe.ou[1]);G.dire(C.bien);return true}
}
