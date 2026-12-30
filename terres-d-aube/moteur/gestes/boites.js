// La Fermière : des paniers d'œufs, des boîtes à remplir. L'élève sort les boîtes, puis les œufs s'y rangent tout seuls.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
const TAS=[[-.26,.30],[.02,.27],[.28,.30],[-.13,.21],[.15,.20],[.01,.13]]; // les œufs que l'on voit dépasser d'un panier
export class Boites{
  constructor(G,C){this.G=G;this.C=C;this.boites=[];this.total=C.paniers.length*C.par_panier;this.juste=Math.floor(this.total/C.par_boite);this.devant={}}
  place(i){const t=this.C.table;return[t.x+(i%t.colonnes)*t.dx+Math.floor(i/t.colonnes)*(t.biais||0),t.y+Math.floor(i/t.colonnes)*t.dy]}
  async monter(){const G=this.G,C=this.C;this.fondB=new T.Container();G.monde.addChild(this.fondB);
    this.paniers=C.paniers.map(([x,y])=>{const c=new T.Container();c.position.set(x,y);G.monde.addChild(c);G.ombre(0,-6,C.panier*1.5,C.panier*.4,.75,c);const s=G.objet('panier',0,0,C.panier,{dans:c}),L=s.width,o=TAS.map(([u,v],i)=>G.objet(i%3?'oeuf':'oeuf2',u*L,-C.panier*(1-v)+C.oeuf*.55,C.oeuf,{dans:c,rot:(i-2)*.12})),d=G.objet('panier',0,0,C.panier,{dans:c}),m=new T.Graphics().moveTo(-L*.5,-C.panier*.70).quadraticCurveTo(0,-C.panier*.50,L*.5,-C.panier*.70).lineTo(L*.5,4).lineTo(-L*.5,4).closePath().fill(0xffffff);c.addChild(m);d.mask=m;const p={x,y,c,o,n:C.par_panier};
      p.pl=G.plaquette(C.etiquette,()=>[x,y-C.panier*.3]);G.prise(C.nom_panier,()=>[x,y,L,C.panier],{clic:()=>{for(const q of this.paniers){q.pl.e.innerHTML=q===p?C.info_panier:C.etiquette;q.pl.l=0;q.pl.e.classList.toggle('dit',q===p)}this.saute(c)}});return p});
    const[x,y]=C.pile.ou;for(let i=0;i<C.pile.etages;i++){if(!i)G.ombre(x,y-8,C.boite*2.2,C.boite*.5,.8);this.dessus=G.objet('boite',x+(i%2?4:-3),y-i*C.boite*.44,C.boite*1.1)}
    G.prise(C.nom_pile,()=>[x,y,C.boite*1.9,C.boite*(1+C.pile.etages*.44)],{clic:()=>this.pas(1),debut:()=>{this.tenue=this.neuve(x,y)},bouge:(X,Y)=>this.tenue.c.position.set(X,Y+C.boite*.5),fin:(X,Y,bon)=>{const b=this.tenue;this.tenue=null;const s=this.C.table;if(bon&&this.boites.length<C.max&&Y<s.y+s.dy+C.boite*1.4)this.ranger(b);else b.c.destroy({children:true})}});
    this.pl=G.plaquette('',()=>[C.table.x+C.table.dx*(C.table.colonnes-1)/2,C.compteur],'terre');this.compter()}
  debut(){this.G.main([this.C.pile.ou[0],this.C.pile.ou[1]-60],[this.C.table.x+this.C.table.dx,this.C.table.y-20])}
  saute(c){const y=c.y;J.anime(.3,k=>c.y=y-Math.sin(k*Math.PI)*16)}
  neuve(x,y){const G=this.G,C=this.C,c=new T.Container(),h=C.boite;c.position.set(x,y);G.monde.addChild(c);G.ombre(0,-4,h*2,h*.5,.7,c);const s=G.objet('boite',0,0,h,{dans:c}),oe=new T.Container();c.addChild(oe);const t=s.texture,co=.49,f=new T.Sprite(new T.Texture({source:t.source,frame:new T.Rectangle(0,t.height*co,t.width,t.height*(1-co))}));f.anchor.set(.5,1);f.scale.copyFrom(s.scale);c.addChild(f);return{c,oe,n:0,L:s.width}}
  ranger(b){const G=this.G,i=this.boites.push(b)-1,[x,y]=this.place(i),x0=b.c.x,y0=b.c.y;b.c.zIndex=i;Sons.bruit('clic',.45,.75);J.anime(.24,k=>{const q=lisser(k);b.c.position.set(mel(x0,x,q),mel(y0,y,q)-Math.sin(k*Math.PI)*70)});
    b.p=G.prise('Reprendre une boîte',()=>[b.c.x,b.c.y,b.L,this.C.boite],{clic:()=>this.pas(-1)});this.compter()}
  compter(){const n=this.boites.length;this.pl.e.innerHTML=n?`<b>${n}</b> boîte${n>1?'s':''}`:this.C.table_vide}
  pas(s){const G=this.G,C=this.C;G.montre?.remove();if(s>0){if(this.boites.length>=C.max)return;const b=this.neuve(...C.pile.ou);this.ranger(b)}else{const b=this.boites.pop();if(!b)return;G.retirerPrise(b.p);const x=b.c.x,y=b.c.y;Sons.bruit('clic',.35,.6);J.anime(.22,k=>{b.c.position.set(mel(x,C.pile.ou[0],k),mel(y,C.pile.ou[1],k)-Math.sin(k*Math.PI)*60);b.c.alpha=1-k*k}).then(()=>b.c.destroy({children:true}));this.compter()}}
  pret(){return this.boites.length>0}
  siege(b,i){const C=this.C,n=C.par_boite/2;return[((i%n)-(n-1)/2)*b.L*.235,-C.boite*(i<n?.40:.24)]}
  // Un œuf saute d'un panier jusqu'à sa place dans une boîte.
  async vole(p,b,i){const G=this.G,C=this.C,[u,v]=this.siege(b,i),o=G.objet(i%2?'oeuf':'oeuf2',p.x,p.y-C.panier*.8,C.oeuf,{rot:(Math.random()-.5)*.5}),x1=b.c.x+u,y1=b.c.y+v,x0=o.x,y0=o.y;p.n--;this.voir(p);await J.anime(.34,k=>{o.x=mel(x0,x1,k);o.y=mel(y0,y1,k)-Math.sin(k*Math.PI)*130});b.oe.addChild(o);o.position.set(u,v);o.rotation*=.4;b.n++}
  voir(p){p.o.forEach((o,i)=>o.visible=i<p.n)}
  async verifier(){const G=this.G,C=this.C,vols=[];G.dire('');this.pl.e.hidden=true;let k=0;
    for(const b of this.boites)for(let i=0;i<C.par_boite;i++){const p=this.paniers.find(p=>p.n>0);if(!p)break;if(k%2==0)Sons.bruit('clic',.22,1+.6*(i/C.par_boite));vols.push(this.vole(p,b,i));k++;await pause(k<12?85:42)}
    await Promise.all(vols);await pause(250);const reste=this.paniers.reduce((s,p)=>s+p.n,0),n=this.boites.length;
    for(const b of this.boites)if(b.n<C.par_boite){b.mal=true}else{const[x,y]=G.pos([b.c.x,b.c.y-60]);G.gerbe(x,y,'star_08',0xffe27a,{nb:4,force:.35,g:-.2})}
    if(n==this.juste){G.bravo(C.table.x+C.table.dx*2,C.table.y-60);if(reste)G.dire(C.texte_reste.replace('{n}',reste));return true}
    Sons.bruit('rate',.5);if(n<this.juste)for(const p of this.paniers)if(p.n)this.saute(p.c);G.dire(n<this.juste?C.trop_peu.replace('{n}',reste):'');if(n>this.juste)for(const b of this.boites)if(b.mal)this.saute(b.c);await pause(1200);await G.parler(n<this.juste?C.dit_peu:C.dit_trop,{n:reste});await this.vider();return false}
  // Tout revient dans les paniers, et les boîtes sur la pile.
  async vider(){const C=this.C;for(const b of this.boites){const L=[...b.oe.children];for(const o of L){const p=this.paniers.find(p=>p.n<C.par_panier);p.n++;this.voir(p);const x=o.x+b.c.x,y=o.y+b.c.y;this.G.monde.addChild(o);J.anime(.3,k=>{o.x=mel(x,p.x,k);o.y=mel(y,p.y-C.panier*.8,k)-Math.sin(k*Math.PI)*110}).then(()=>o.destroy())}await pause(60)}await pause(350);while(this.boites.length){this.pas(-1);await pause(45)}await pause(260);this.pl.e.hidden=false;this.G.dire(C.accueil)}
}
