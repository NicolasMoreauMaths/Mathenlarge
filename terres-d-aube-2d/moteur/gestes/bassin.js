// Le bassin du Jardin des Reflets : des fleurs d'un côté d'une corde, et il faut poser leur reflet de l'autre côté.
// À la vérification, chaque fleur se retourne par-dessus la corde, comme une feuille que l'on plie : on voit si elle tombe sur celle de l'élève.
// Nombres et textes : contenu/gestes.json → bassin. axe : v (debout), h (couché), d (en biais). fleurs : [colonne, rangée, sorte] ; après une erreur, on passe à la série suivante.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Bassin{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.pris=null;this.F=[];this.M=[];this.cases=[]}
  get n(){return this.C.niveaux[this.k]}get serie(){return this.n.series[this.v%this.n.series.length]}
  ici(c,r){const g=this.C.grille;return[g.x+(c-(g.colonnes-1)/2)*g.pas,g.y+(r-(g.rangees-1)/2)*g.pas]}
  // Le reflet d'un point de la peinture, de l'autre côté de la corde ; et celui d'une case.
  reflet(x,y){const{point:[a,b],u}=this.axe,q=(x-a)*u[0]+(y-b)*u[1];return[2*(a+q*u[0])-x,2*(b+q*u[1])-y]}
  case(x,y){const g=this.C.grille,c=Math.round((x-g.x)/g.pas+(g.colonnes-1)/2),r=Math.round((y-g.y)/g.pas+(g.rangees-1)/2);return c>=0&&r>=0&&c<g.colonnes&&r<g.rangees?[c,r]:null}
  async monter(){const G=this.G,g=this.C.grille;for(const n of['sol','corde','bas','haut'])G.monde.addChild(this[n]=new T.Container());
    for(let r=0;r<g.rangees;r++)for(let c=0;c<g.colonnes;c++){const[x,y]=this.ici(c,r),o=new T.Graphics().roundRect(x-g.pas*.46,y-g.pas*.46,g.pas*.92,g.pas*.92,10).fill(0xffe08a);o.alpha=0;this.sol.addChild(o);const q={c,r,x,y,o};q.pr=G.prise(this.C.nom_case.replace('{c}',c+1).replace('{r}',r+1),()=>[x,y+g.pas/2,g.pas,g.pas],{clic:()=>{if(this.pris)this.poserSur(this.pris,q);else{const m=this.M.find(m=>m.q===q);if(m)this.choisir(m)}}});q.pr.b.classList.add('dalle');this.cases.push(q)}this.poser()}
  debut(){const m=this.M[0],f=this.F.find(f=>f.s===m.sorte),[x,y]=this.reflet(f.x,f.y);this.G.main([m.x,m.y],[x+this.C.grille.pas*(Math.abs(this.axe.u[1])>.5?1:0),y+this.C.grille.pas])}
  poser(){const G=this.G,C=this.C,g=C.grille,n=this.n;for(const m of this.M)G.retirerPrise(m.pr);for(const c of[this.corde,this.bas,this.haut])for(const e of c.removeChildren())e.destroy();
    const L=n.axe=='d'?g.rangees:n.axe=='v'?g.rangees:g.colonnes,p=n.axe=='v'?[this.ici(n.place??g.colonnes/2-.5,0)[0],g.y]:n.axe=='h'?[g.x,this.ici(0,n.place??g.rangees/2-.5)[1]]:[g.x,g.y],s2=Math.SQRT1_2;this.axe={point:p,u:n.axe=='v'?[0,1]:n.axe=='h'?[1,0]:[s2,s2]};
    const l=(L+.5)*g.pas*(n.axe=='d'?Math.SQRT2:1),t=G.im.corde,nb=Math.round(l/(t.width*26/t.height)),a=Math.atan2(this.axe.u[1],this.axe.u[0]);for(let i=0;i<nb;i++){const s=new T.Sprite(t),q=-l/2+i*l/nb;s.anchor.set(0,.5);s.width=l/nb+1;s.height=26;s.rotation=a;s.position.set(p[0]+this.axe.u[0]*q,p[1]+this.axe.u[1]*q);this.corde.addChild(s)}
    this.F=this.serie.map(([c,r,s])=>{const[x,y]=this.ici(c,r);return{c,r,s,x,y,o:G.ombre(x+6,y+12,g.pas*.8,g.pas*.7,.45,this.bas),e:G.objet(C.sortes[s],x,y,C.fleur,{ay:.5,dans:this.bas})}});
    const R=C.reserve,S=this.F.map(f=>f.s).sort();this.M=S.map((sorte,i)=>{const x=R.x+(i%R.large)*R.pas,y=R.y+Math.floor(i/R.large)*R.pas,m={sorte,x,y,x0:x,y0:y,q:null};m.o=G.ombre(x,y+12,g.pas*.8,g.pas*.6,.45,this.haut);m.e=G.objet(C.sortes[sorte],x,y,C.fleur,{ay:.5,dans:this.haut});
      m.pr=G.prise(C.noms[sorte],()=>[m.x,m.y+g.pas/2,g.pas,g.pas],{clic:()=>this.choisir(this.pris===m?null:m),debut:()=>{G.montre?.remove();this.choisir(null);m.q=null;this.haut.addChild(m.e)},bouge:(X,Y)=>{m.x=X;m.y=Y;const k=this.case(X,Y);for(const q of this.cases)q.o.alpha=k&&q.c==k[0]&&q.r==k[1]?.4:0},fin:(X,Y,ok)=>{for(const q of this.cases)q.o.alpha=0;const k=ok&&this.case(X,Y);k?this.poserSur(m,this.cases.find(q=>q.c==k[0]&&q.r==k[1])):this.rendre(m)}});return m});G.jauge()}
  choisir(m){this.pris?.pr.b.classList.remove('choisi');this.pris=m;if(m){m.pr.b.classList.add('choisi');Sons.bruit('clic',.35,1.2)}}
  poserSur(m,q){this.choisir(null);if(this.F.some(f=>f.c==q.c&&f.r==q.r))return this.rendre(m);const a=this.M.find(o=>o!==m&&o.q===q);if(a)this.rendre(a);m.q=q;this.aller(m,q.x,q.y);Sons.bruit('herbe',.4,1.2);const[x,y]=this.G.pos([q.x,q.y]);this.G.gerbe(x,y,'halo',0xcff4ff,{nb:5,force:.2,taille:.4,vie:.4});this.G.jauge()}
  rendre(m){m.q=null;this.aller(m,m.x0,m.y0);this.G.jauge()}
  aller(m,x,y,d=.2){const a=m.x,b=m.y;return J.anime(d,k=>{const q=lisser(k);m.x=mel(a,x,q);m.y=mel(b,y,q)})}
  pas(){}
  // Au clavier : 1, 2, 3… prend une fleur, les flèches la déplacent d'une dalle, Retour arrière la rend.
  touche(e){const g=this.C.grille,d=/^(?:Digit|Numpad)([0-9])$/.exec(e.code),m=d&&this.M[d[1]-1];if(m){this.G.montre?.remove();this.choisir(this.pris===m?null:m);return true}const p=this.pris,v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!p)return false;
    if(e.key=='Backspace'){this.rendre(p);this.choisir(null);return true}if(!v)return false;let c=p.q?.c??Math.floor(g.colonnes/2),r=p.q?.r??Math.floor(g.rangees/2);do{c+=v[0];r+=v[1]}while(this.cases.some(q=>q.c==c&&q.r==r)&&(this.F.some(f=>f.c==c&&f.r==r)||this.M.some(o=>o!==p&&o.q?.c==c&&o.q?.r==r)));const q=this.cases.find(q=>q.c==c&&q.r==r);if(q){this.poserSur(p,q);this.choisir(p)}return true}
  pret(){return this.M.length>0&&this.M.every(m=>m.q)}
  maj(dt,t){for(const m of this.M){const h=this.pris===m?1+.06*Math.sin(t*8):1;m.e.position.set(m.x,m.y);m.e.scale.set(m.e.haut/m.e.texture.height*h);m.o.position.set(m.x+6,m.y+12)}}
  // Une fleur passe par-dessus la corde : elle s'écrase sur l'axe, puis se rouvre de l'autre côté, retournée.
  async plier(f){const G=this.G,C=this.C,[X,Y]=this.reflet(f.x,f.y),u=this.axe.u,mx=(f.x+X)/2,my=(f.y+Y)/2,c=new T.Container();c.rotation=Math.atan2(u[1],u[0]);c.position.set(mx,my);const s=new T.Sprite(G.im[C.sortes[f.s]]),d=Math.hypot(f.x-mx,f.y-my),v=(f.x-mx)*-u[1]+(f.y-my)*u[0]>0?1:-1;s.anchor.set(.5);s.scale.set(C.fleur/s.texture.height);s.rotation=-c.rotation;const b=new T.Container();b.addChild(s);b.y=d*v;c.addChild(b);s.alpha=.85;this.haut.addChild(c);
    await J.anime(.75,k=>{const q=Math.cos(lisser(k)*Math.PI);b.y=d*v*q;b.scale.y=q;c.alpha=.75+.25*Math.abs(q);const z=1+.22*Math.sin(k*Math.PI);c.scale.set(z)});f.g=c;return[X,Y]}
  async verifier(){const G=this.G,C=this.C;G.dire('');this.choisir(null);let faux=0,loin=false;Sons.bruit('charge',.3);const F=[...this.F].sort((a,b)=>Math.hypot(...this.reflet(a.x,a.y).map((q,i)=>q-[a.x,a.y][i]))-Math.hypot(...this.reflet(b.x,b.y).map((q,i)=>q-[b.x,b.y][i])));
    for(const f of F){const[x,y]=await this.plier(f),m=this.M.find(m=>m.q&&Math.hypot(m.x-x,m.y-y)<9),[X,Y]=G.pos([x,y]);if(m&&m.sorte===f.s){m.bon=true;Sons.bruit('Cristal',.4,1.2);G.gerbe(X,Y,'star_08',0xffe27a,{nb:12,force:.5,g:-.1});f.g.visible=false}else{faux++;Sons.bruit('rate',.3);f.g.alpha=.6}await pause(140)}
    if(!faux){const g=C.grille;G.bravo(g.x,g.y);await pause(900);if(this.k+1>=C.niveaux.length)return true;await G.parler(this.n.suite);this.k++;this.v=0;await this.changer();G.dire(this.n.accueil||C.accueil);return false}
    for(const m of this.M)if(!m.bon)J.anime(.6,k=>{m.e.alpha=1-k*.75});await pause(700);await G.parler(this.n.dit_faux||C.dit_faux);this.v++;await this.changer();await G.parler(C.dit_autre);G.dire(this.n.accueil||C.accueil);return false}
  async changer(){Sons.bruit('Onde',.4,.8);const L=[this.corde,this.bas,this.haut];await J.anime(.4,k=>{for(const c of L)c.alpha=1-k});this.poser();await J.anime(.4,k=>{for(const c of L)c.alpha=k})}
}
