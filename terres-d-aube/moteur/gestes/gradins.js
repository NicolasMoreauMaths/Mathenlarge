// Les gradins : chaque village a droit à un pourcentage des places. On choisit un village, et on glisse sur les bancs : les gens s'assoient au fur et à mesure.
// manches : rangs = combien de bancs sont ouverts (10 places chacun), choix = plusieurs partages [%, %, %] (après une erreur, on passe au suivant).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser} from '../gestes.js';import {public_} from '../public.js';
export class Gradins{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.la=0;this.N=[0,0,0]}
  get n(){return this.C.manches[this.k]}get parts(){return this.n.choix[this.v%this.n.choix.length]}get places(){return this.n.rangs*this.C.par_rang}
  // Les places se remplissent banc par banc, en commençant par celui du bas.
  ici(i){const C=this.C,r=Math.floor(i/C.par_rang),c=i%C.par_rang,R=C.rangs[r];return[960+(c-(C.par_rang-1)/2)*R.pas,R.y,R.haut]}
  async monter(){const G=this.G,C=this.C;this.sieges=G.monde.addChild(new T.Container());this.gens=G.monde.addChild(new T.Container());this.gens.sortableChildren=true;this.tex=await Promise.all(C.villages.map(v=>Promise.all(v.gens.map(public_))));
    this.V=C.villages.map((v,i)=>{const e=G.plaquette('',()=>[v.ou[0],C.bas||v.ou[1]],'village');e.e.style.setProperty('--c',v.couleur);const q={v,i,e};q.pr=G.prise(v.nom,()=>[v.ou[0],(C.bas||v.ou[1])+62,330,130],{clic:()=>this.choisir(i)});q.pr.b.classList.add('nu');return q});
    this.S=[];for(let i=0;i<C.rangs.length*C.par_rang;i++){const[x,y,h]=this.ici(i),g=new T.Graphics().ellipse(0,0,h*.36,h*.12).fill(0xffffff);g.position.set(x,y);this.sieges.addChild(g);const s={i,x,y,h,g,qui:-1};s.pr=G.prise('Place '+(i+1),()=>i<this.places?[x,y+h*.12,C.rangs[Math.floor(i/C.par_rang)].pas,h*.95]:[-3000,0,1,1],{clic:()=>this.jusque(i),debut:()=>{G.montre?.remove();this.jusque(i)},bouge:(X,Y)=>{const j=this.pres(X,Y);if(j!==null&&j!==this.dernier)this.jusque(j)},fin:()=>0});s.pr.b.classList.add('nu');this.S.push(s)}this.commencer()}
  debut(){const[a,b]=this.ici(0),[c,d]=this.ici(6);this.G.main([a,b],[c,d])}
  pres(X,Y){let q=null,m=1e9;for(let i=0;i<this.places;i++){const s=this.S[i],d=Math.hypot(s.x-X,(s.y-s.h*.4-Y)*1.3);if(d<m){m=d;q=i}}return m<170?q:null}
  commencer(){this.N=[0,0,0];for(const s of this.S){this.lever(s);s.g.visible=s.i<this.places}this.choisir(0,true);this.lire();this.C.accueil=this.n.accueil.replace('{n}',this.places);this.G.dire(this.C.accueil)}
  choisir(i,muet){this.la=i;if(!muet)Sons.bruit('clic',.4,1.1);this.V.forEach(q=>q.e.e.classList.toggle('la',q.i==i));}
  avant(i){return this.N.slice(0,i).reduce((a,b)=>a+b,0)}
  // La dernière place de ce village : tout le monde s'assoit jusque-là. Toucher de nouveau la même place la libère.
  jusque(i){this.dernier=i;const a=this.avant(this.la);let n=Math.max(0,i+1-a);if(n==this.N[this.la]&&!document.body.querySelector('#geste.glisse')&&n)n--;this.mettre(n)}
  mettre(n){if(this.C.bas)this.G.dire('');const l=this.la,reste=this.places-this.N.reduce((a,b)=>a+b,0)+this.N[l];this.N[l]=Math.max(0,Math.min(reste,n));this.lire();this.G.jauge()}
  lire(){let i=0;this.V.forEach((q,l)=>{for(let j=0;j<this.N[l];j++,i++){const s=this.S[i];if(s.qui!==l)this.asseoir(s,l,j)}q.e.l=0;q.e.e.innerHTML=`<b>${this.parts[l]} %</b><span>${q.v.nom}<small>${this.N[l]} place${this.N[l]>1?'s':''}</small></span>`});for(;i<this.S.length;i++)if(this.S[i].qui>=0)this.lever(this.S[i])}
  asseoir(s,l,j){this.lever(s);s.qui=l;const L=this.tex[l],t=L[(s.i*7+l)%L.length],p=new T.Sprite(t.t);p.anchor.set(t.ax,t.ay);const k=s.h/t.haut;p.scale.set(k);s.f=(s.i*5)%3==1?-1:1;p.position.set(s.x,s.y);p.zIndex=s.y+s.i*.01;this.gens.addChild(p);s.p=p;s.k=k;s.n=performance.now();s.g.tint=this.C.villages[l].teinte?+this.C.villages[l].teinte:0xffffff;s.g.alpha=.95;Sons.bruit('clic',.12,1.2+Math.random()*.5)}
  lever(s){s.p?.destroy();s.p=null;s.qui=-1;s.g.tint=0x3a2a1c;s.g.alpha=.35}
  pas(s){this.mettre(this.N[this.la]+s)}
  touche(e){const m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(!m)return false;this.choisir(m[1]-1);return true}
  pret(){return this.N.every(n=>n>0)}
  maj(dt,t){const w=performance.now();for(const s of this.S)if(s.p){const a=Math.min(1,(w-s.n)/220),h=this.ola?Math.max(0,Math.sin(t*5-s.x*.006))*s.h*.32:this.fache===s.qui?Math.abs(Math.sin(t*9+s.i))*s.h*.05:Math.sin(t*2+s.i*1.7)*s.h*.008;s.p.scale.set(s.f*s.k*(1+.25*Math.sin(a*Math.PI)),s.k*(.6+.4*a+.2*Math.sin(a*Math.PI)));s.p.y=s.y-h}}
  async verifier(){const G=this.G,C=this.C,n=this.n,but=this.parts.map(p=>p*this.places/100),i=but.findIndex((b,j)=>b!=this.N[j]);G.dire('');Sons.bruit('charge',.4);await pause(400);
    if(i<0){this.ola=true;Sons.bruit('niveau',.6);G.bravo(960,420);await pause(1700);await G.parler(n.merci,{a:but[0],b:but[1],c:but[2],n:this.places});this.ola=false;if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await G.parler(this.n.debut,{n:this.places});this.commencer();return false}
    this.fache=i;G.choc=.4;Sons.bruit('rate',.5);const v=C.villages[i];this.choisir(i,true);await pause(900);await G.parler(this.N[i]<but[i]?C.dit_peu:C.dit_trop,{village:v.dit,n:this.N[i],p:this.parts[i],t:this.places});this.fache=-1;this.v++;await G.parler(C.dit_autre);this.commencer();return false}
}
