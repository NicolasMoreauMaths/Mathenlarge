// La Soigneuse : une recette écrite pour 2 potions, et il en faut davantage. L'élève met lui-même les quantités dans le chaudron.
// Le chaudron obéit aux proportions : si la recette est respectée, il en sort juste ce qu'il faut (ou trop, ou pas assez) ; sinon, de la fumée.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Potion{
  constructor(G,C){this.G=G;this.C=C;const L=C.demandes;this.voulu=L[(G.J.brassins||0)%L.length];this.nb=C.ingredients.map(()=>0);C.compte=C.comptes?.[this.voulu]||[]}
  texte(t){return t.replace(/\{n\}/g,this.voulu)}
  async monter(){const G=this.G,C=this.C,[x,y]=C.chaudron.ou,h=C.chaudron.haut;C.accueil0??=C.accueil;C.accueil=this.texte(C.accueil0);
    this.feu=[];const om=G.ombre(x,y-20,h*1.3,h*.35,.8);this.pose=G.objet('chaudron',x,y,h);for(let i=0;i<5;i++){const f=new T.Sprite(J.eff.flame_05);f.anchor.set(.5,.85);f.blendMode='add';f.tint=i%2?0xffb347:0xff7a2e;f.position.set(x+(i-2)*h*.13,y+4);f.alpha=0;G.monde.addChildAt(f,G.monde.getChildIndex(om)+1);this.feu.push(f)}
    this.dedans=new T.Container();G.monde.addChild(this.dedans);
    this.ing=C.ingredients.map((g,i)=>{const[X,Y]=g.ou;G.ombre(X,Y-6,g.panier*1.5,g.panier*.4,.75);const s=G.objet('panier',X,Y,g.panier),tas=[[-.24,.62],[.22,.64],[0,.72],[-.1,.56],[.12,.55]].map(([u,v],k)=>G.objet(g.image,X+u*s.width,Y-v*g.panier+g.haut*.35,g.haut,{rot:(k-2)*.2}));
      // le devant du panier repasse par-dessus ce qui en dépasse
      const d=G.objet('panier',X,Y,g.panier),L=s.width,m=new T.Graphics().moveTo(X-L*.5,Y-g.panier*.70).quadraticCurveTo(X,Y-g.panier*.50,X+L*.5,Y-g.panier*.70).lineTo(X+L*.5,Y+4).lineTo(X-L*.5,Y+4).closePath().fill(0xffffff);G.monde.addChild(m);d.mask=m;
      const o={...g,L:[]};o.pl=G.plaquette('',()=>[X,Y+34]);G.prise(`Ajouter : ${g.un}`,()=>[X,Y,L,g.panier*1.25],{clic:()=>this.mettre(i,1),debut:()=>{this.tenu=G.objet(g.image,X,Y,g.haut)},bouge:(a,b)=>this.tenu.position.set(a,b+g.haut/2),fin:(a,b,bon)=>{this.tenu.destroy();this.tenu=null;if(bon&&Math.abs(a-x)<h*.75&&b<y)this.mettre(i,1,[a,b])}});return o});
    G.prise('Retirer du chaudron',()=>[x,y-h*.45,h*.8,h*.5],{clic:()=>{const i=this.dernier;if(i!==undefined&&this.nb[i])this.mettre(i,-1)}});
    const r=C.recette,ico=(n,q)=>`<span>${q} <img src="images/${n.includes('/')?n:'manip/'+n}.webp" alt=""></span>`;G.plaquette(`<b>${r.titre}</b><div><i>${r.pour}</i>${ico('objets/potion',r.potions)}<i>:</i>${C.ingredients.map(g=>ico(g.image,g.recette)).join(`<i>${r.et}</i>`)}</div>`,()=>C.recette.ou,'recette papier');
    this.lire()}
  debut(){const[a,b]=this.C.ingredients[0].ou,[x,y]=this.C.chaudron.ou;this.G.main([a,b-90],[x,y-this.C.chaudron.haut*.7])}
  lire(){for(const[i,o]of this.ing.entries())o.pl.e.innerHTML=`${this.nb[i]?`<b>${this.nb[i]}</b> `:''}${this.nb[i]==1?o.un:o.nom}`}
  mettre(i,s,de){const G=this.G,C=this.C,o=this.ing[i],[x,y]=C.chaudron.ou,h=C.chaudron.haut;G.montre?.remove();if(s>0){if(this.nb[i]>=C.plein)return;this.nb[i]++;this.dernier=i;const n=this.nb[0]+this.nb[1],a=n*2.4,r=Math.min(1,.25+n*.045),x1=x+Math.cos(a)*h*.27*r,y1=y-h*.735+Math.sin(a)*h*.06*r,q=G.objet(o.image,0,0,o.haut*.72,{dans:this.dedans,ay:.8}),[x0,y0]=de||[o.ou[0],o.ou[1]-o.panier*.7];q.y1=y1;q.p=a;o.L.push(q);
      J.anime(.36,k=>{if(q.destroyed)return;q.x=mel(x0,x1,k);q.y=mel(y0,y1,k)-Math.sin(k*Math.PI)*150;q.rotation=k*6.28+Math.sin(a)*.5;q.vol=k<1}).then(()=>{if(q.destroyed)return;Sons.bruit('onde',.3,1.2+Math.random()*.4);const[X,Y]=G.pos([x1,y1]);G.gerbe(X,Y,'halo',0x9fe0ff,{nb:3,force:.2,taille:.35,vie:.4});this.ranger()})}
    else{const q=o.L.pop();this.nb[i]--;Sons.bruit('clic',.3,.7);const x0=q.x,y0=q.y;J.anime(.28,k=>{q.x=mel(x0,o.ou[0],k);q.y=mel(y0,o.ou[1]-o.panier*.6,k)-Math.sin(k*Math.PI)*130}).then(()=>q.destroy());if(!this.nb[i])this.dernier=this.nb.findIndex(n=>n);if(this.dernier<0)this.dernier=undefined}this.lire();G.jauge()}
  ranger(){this.dedans.children.sort((a,b)=>a.y1-b.y1)}
  pas(s){const i=s>0?0:1;this.mettre(i,1)}
  touche(e){const n={Digit1:0,Digit2:1,Numpad1:0,Numpad2:1}[e.code];if(n===undefined)return e.code=='Backspace'&&this.dernier!==undefined?(this.mettre(this.dernier,-1),true):false;if(e.shiftKey?this.nb[n]:1)this.mettre(n,e.shiftKey?-1:1);return true}
  pret(){return this.nb.every(n=>n)}
  maj(dt,t){for(const q of this.dedans.children)if(!q.vol&&q.y1!==undefined&&!q.parti)q.y=q.y1+Math.sin(t*2+q.p)*3;for(const[i,f]of this.feu.entries()){f.alpha+=((this.chaud?.85:0)-f.alpha)*Math.min(1,dt*5);const h=this.C.chaudron.haut*(.30+.07*Math.sin(t*11+i*2.1));f.width=h*.8;f.height=h}}
  async verifier(){const G=this.G,C=this.C,[x,y]=C.chaudron.ou,h=C.chaudron.haut,[c,f]=this.nb,[rc,rf]=C.ingredients.map(g=>g.recette),bon=c*rf==f*rc,fait=bon?c/rc*C.recette.potions:0;G.dire('');this.chaud=true;Sons.bruit('Flamme',.6);
    const Q=[...this.dedans.children],y0=Q.map(q=>q.y);await J.anime(1.7,k=>{Q.forEach((q,i)=>{q.parti=true;q.rotation+=.05;q.y=y0[i]+h*.05*k;q.alpha=1-k*k});if(Math.random()<.35){const[X,Y]=G.pos([x+(Math.random()-.5)*h*.5,y-h*.74]);G.gerbe(X,Y,'halo',0xbfe8ff,{nb:1,force:.12,taille:.4,vie:.7,g:-.3})}});
    const n=bon?'chaudron_bon':'chaudron_rate',s=G.objet(n,x,y,h);G.monde.addChildAt(s,G.monde.getChildIndex(this.pose)+1);s.alpha=0;await J.anime(.5,k=>s.alpha=k);const[X,Y]=G.pos([x,y-h*.8]);
    if(!bon){this.chaud=false;Sons.bruit('gros_coup',.5,.7);G.choc=.5;for(let i=0;i<3;i++){G.gerbe(X,Y,'smoke_07',0x7a6a5a,{mode:'normal',nb:9,force:.5,taille:2.4,vie:1.3,g:-.35});await pause(240)}G.dire(C.fumee);await pause(900);const trop=c*rf>f*rc?0:1;await G.parler(trop?C.dit_fleurs:C.dit_champignons);await this.vider(s);return false}
    Sons.bruit('niveau',.4);const F=[],N=Math.round(fait),lar=Math.min(C.sortie.pas,C.sortie.large/Math.max(1,N-1)),X0=C.sortie.ou[0]-lar*(N-1)/2;for(let i=0;i<N;i++){const o=G.objet('objets/potion',x,y-h*.7,C.sortie.haut),x1=X0+i*lar,y1=C.sortie.ou[1]+(i%2)*14;F.push(o);J.anime(.5,k=>{o.x=mel(x,x1,k);o.y=mel(y-h*.7,y1,k)-Math.sin(k*Math.PI)*200;o.rotation=(1-k)*5}).then(()=>Sons.bruit('clic',.4,1.3+i*.05));await pause(N>8?90:150)}await pause(600);this.chaud=false;
    if(N==this.voulu){G.bravo(x,y-h);G.dire(this.texte(C.bien));return true}
    Sons.bruit('rate',.4);G.dire(C.sorti.replace('{n}',N));await pause(1100);await G.parler(N<this.voulu?C.dit_peu:C.dit_trop,{n:this.voulu,fait:N});await J.anime(.4,k=>F.forEach(o=>o.alpha=1-k));F.forEach(o=>o.destroy());await this.vider(s);return false}
  async vider(s){await J.anime(.5,k=>s.alpha=1-k);s.destroy();this.dedans.removeChildren().forEach(q=>q.destroy());this.ing.forEach(o=>o.L=[]);this.nb=this.nb.map(()=>0);this.dernier=undefined;this.lire();this.G.dire(this.C.accueil)}
}
