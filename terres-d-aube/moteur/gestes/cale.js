// La cale du navire : combien de caisses d'un mètre de côté tiennent dedans ? D'abord on les voit se ranger, puis il faut le prévoir.
// Les caisses tombent pour de vrai : s'il en manque, on voit les trous ; s'il y en a trop, elles restent sur le quai.
// manches : choix = plusieurs cales possibles [longueur, largeur, hauteur] ; coffre = un gros coffre déjà posé dans un coin ; vivant = les caisses se rangent dès qu'on les commande.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
const A=Math.SQRT1_2,B=A/2,H=Math.cos(Math.PI/6);
export class Cale{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.nb=[0,0];this.dans=[]}
  get n(){return this.C.manches[this.k]}get dim(){return this.n.choix[this.v%this.n.choix.length]}
  get total(){return this.nb[0]*this.C.filet+this.nb[1]}
  get places(){const[a,b,c]=this.dim,q=this.n.coffre||0,L=[];for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(!(i<q&&j<q&&k<q))L.push([i,j,k]);return L}
  p(i,j,k){const[x,y]=this.O,u=this.u;return[x+(i-j)*A*u,y+(i+j)*B*u-k*H*u]}
  async monter(){const G=this.G,C=this.C;this.voile=new T.Graphics().rect(-400,-400,2720,1880).fill({color:0x140c18,alpha:.28});G.monde.addChild(this.voile);for(const n of['coque','caisses','quai'])G.monde.addChild(this[n]=new T.Container());this.et=[];
    this.S=C.sources.map((o,i)=>{G.ombre(o.ou[0],o.ou[1]-12,o.haut*1.15,o.haut*.35,.55,this.quai);const s=G.objet(o.image,...o.ou,o.haut,{dans:this.quai});G.plaquette(o.nom,()=>[o.ou[0],o.ou[1]+30],'terre');let t;G.prise(o.dit,()=>[o.ou[0],o.ou[1],s.width,o.haut],{clic:()=>this.commander(i,1,o.ou),debut:()=>{G.montre?.remove();t=G.objet(o.image,...o.ou,o.haut,{dans:this.quai})},bouge:(x,y)=>t.position.set(x,y+o.haut*.4),fin:(x,y,ok)=>{const a=[t.x,t.y];t.destroy();if(ok&&Math.abs(x-this.O[0])<520&&y<this.O[1]+620)this.commander(i,1,a)}});return o});
    this.bon=G.plaquette('',()=>C.bon,'papier bon');G.prise('Enlever une caisse',()=>[C.bon[0],C.bon[1]+70,220,130],{clic:()=>this.pas(-1)});this.commencer()}
  debut(){const o=this.S[0];this.G.main([o.ou[0],o.ou[1]-60],[this.O[0],this.O[1]+120])}
  commencer(){const G=this.G,C=this.C,[a,b,c]=this.dim,z=C.cadre;for(const q of[this.coque,this.caisses])for(const e of q.removeChildren())e.destroy();for(const p of this.et){p.e.remove();G.plaques=G.plaques.filter(q=>q!==p)}this.dans=[];this.nb=[0,0];
    this.u=Math.min(z.large/((a+b)*A),z.haut/((a+b)*B+c*H),C.maxi);const lar=(a+b)*A*this.u,ht=((a+b)*B+c*H)*this.u;this.O=[z.x+(b-a)*A*this.u/2,z.y-ht/2+c*H*this.u];
    const u=this.u,pose=(n,x,y,w,h)=>{const s=new T.Sprite(G.im[n]);s.position.set(x,y);s.width=w+1.5;s.height=h+1.5;this.coque.addChild(s)};
    for(let i=0;i<a;i++)for(let j=0;j<b;j++){const[x,y]=this.p(i,j,0);pose('dalle_iso',x-A*u,y,2*A*u,2*B*u+.03*H*u)}
    for(let k=0;k<c;k++){for(let j=0;j<b;j++){const[x,y]=this.p(0,j+1,k);pose('mur_d',x,y-B*u-H*u,A*u,(B+H)*u)}for(let i=0;i<a;i++){const[x,y]=this.p(i,0,k);pose('mur_g',x,y-H*u,A*u,(B+H)*u)}}
    // les arêtes de la cale, et ses trois mesures
    const g=new T.Graphics(),l=(P,Q)=>g.moveTo(...this.p(...P)).lineTo(...this.p(...Q));l([0,b,0],[a,b,0]);l([a,0,0],[a,b,0]);l([0,b,0],[0,b,c]);l([a,0,0],[a,0,c]);l([0,0,c],[a,0,c]);l([0,0,c],[0,b,c]);g.stroke({width:6,color:0xffd98a,cap:'round',join:'round'});this.coque.addChild(g);this.avant=new T.Graphics();
    const m=(P,dx,dy,t)=>{const q=this.p(...P);this.et.push(G.plaquette(`<b>${t} m</b>`,()=>[q[0]+dx,q[1]+dy],'grand terre'))};m([a/2,b,0],-46,48,a);m([a,b/2,0],46,48,b);m([a,0,c/2],64,0,c);
    if(this.n.coffre){const q=this.n.coffre,[x,y]=this.p(q,q,0),s=new T.Sprite(G.im.coffre_iso);s.anchor.set(.5,1);s.width=2*A*q*u;s.height=(2*B+H)*q*u;s.position.set(x,y);s.ordre=-1;this.caisses.addChild(s)}
    this.lire();C.accueil=this.n.accueil;G.dire(C.accueil)}
  lire(){const C=this.C,[f,s]=this.nb;this.bon.l=0;this.bon.e.innerHTML=`<small>${C.dit_bon}</small><b>${this.total}</b><small>${this.total>1?'caisses':'caisse'}</small>`;this.G.jauge()}
  commander(i,s,de){const C=this.C;if(s>0&&this.total+(i?1:C.filet)>C.max)return;if(this.nb[i]+s<0)return;this.nb[i]+=s;if(!i||s>0||this.nb[1]>=0)Sons.bruit(s>0?'coup':'clic',.3,i?1.2:.8);if(this.nb[1]>=C.filet){this.nb[1]-=C.filet;this.nb[0]++}this.lire();if(this.n.vivant)this.remplir(this.total,de)}
  pas(s){if(s>0)return this.commander(1,1);if(this.nb[1])this.commander(1,-1);else if(this.nb[0]){this.nb=[this.nb[0]-1,this.C.filet];this.commander(1,-1)}}
  touche(e){const i={Digit1:0,Numpad1:0,Digit2:1,Numpad2:1}[e.code];if(i!==undefined){this.commander(i,1);return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  // Une caisse tombe à sa place ; derrière d'abord, devant ensuite.
  tomber([i,j,k],retard=0){const s=new T.Sprite(this.G.im.caisse_iso),u=this.u,[x,y]=this.p(i+1,j+1,k);s.anchor.set(.5,1);s.width=2*A*u+1;s.height=(2*B+H)*u+1;s.position.set(x,y-900);s.ordre=k*100+i+j;s.visible=false;const L=this.caisses.children;let q=L.findIndex(o=>o.ordre>s.ordre);this.caisses.addChildAt(s,q<0?L.length:q);setTimeout(()=>{if(s.destroyed)return;s.visible=true;J.anime(.3,t=>{if(!s.destroyed)s.y=y-520*(1-t*t)}).then(()=>{if(!s.destroyed)Sons.bruit('coup',.13,1.1+Math.random()*.5)})},retard);return s}
  remplir(n){const P=this.places;while(this.dans.length>Math.min(n,P.length))this.dans.pop().destroy();const d=this.dans.length,m=Math.min(n,P.length);for(let i=d;i<m;i++)this.dans.push(this.tomber(P[i],(i-d)*45));this.trop=Math.max(0,n-P.length)}
  pret(){return this.total>0}
  maj(){}
  async verifier(){const G=this.G,C=this.C,n=this.n,[a,b,c]=this.dim,P=this.places,t=this.total,q=n.coffre||0;G.dire('');if(!n.vivant){this.remplir(t);await pause(Math.min(t,P.length)*45+500)}else await pause(300);
    const plus={t,a,b,c,etage:a*b,tout:a*b*c,juste:P.length,trop:t-P.length,manque:P.length-t,q:q**3,s:Math.abs(t-P.length)>1?'s':'',nt:Math.abs(t-P.length)>1?'nt':'',e:Math.abs(t-P.length)>1?'ent':'e'};
    if(t==P.length){const[x,y]=this.p(a/2,b/2,c);G.bravo(x,y);await pause(800);await G.parler(n.merci,plus);if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await J.anime(.4,k=>this.coque.alpha=this.caisses.alpha=1-k);this.commencer();await J.anime(.4,k=>this.coque.alpha=this.caisses.alpha=k);await G.parler(this.n.debut,{a:this.dim[0],b:this.dim[1],c:this.dim[2]});G.dire(this.n.accueil);return false}
    Sons.bruit('rate',.5);if(t>P.length){const L=[...Array(Math.min(12,t-P.length))].map((_,i)=>{const s=G.objet('caisse_iso',C.surplus[0]+(i%4)*86-(i>7?-43:0),C.surplus[1]-Math.floor(i/4)*76,96,{dans:this.quai});s.alpha=0;J.anime(.2,k=>s.alpha=k);return s});await pause(500);await G.parler(C.dit_trop,plus);L.forEach(s=>s.destroy())}else await G.parler(C.dit_peu,plus);
    this.v++;await J.anime(.35,k=>this.coque.alpha=this.caisses.alpha=1-k);this.commencer();await J.anime(.35,k=>this.coque.alpha=this.caisses.alpha=k);await G.parler(C.dit_autre);G.dire(this.n.accueil);return false}
}
