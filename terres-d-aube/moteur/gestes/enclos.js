// Les enclos de la Fermière : on passe le doigt sur l'herbe, et la clôture se referme toute seule autour des carreaux choisis.
// Trois sortes de prés (contenu/gestes.json → enclos.pres) : « rendre » = nourrir n moutons en rendant le plus de barrières possible ; « tout » = avec b barrières, nourrir le plus de moutons possible ;
// « exact » = l'aire et le tour sont demandés en mètres (cote = le côté d'un carreau). Les meilleurs résultats possibles sont vérifiés par outils/enclos.mjs.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {UI,fr} from '../interface.js';import {Minis,etoiles} from '../minis.js';import {Ecran} from '../ecran.js';
const VOIS=[[1,0],[-1,0],[0,1],[0,-1]],cle=(x,y)=>x+','+y;
export const aire=S=>S.size,tour=S=>{let n=0;for(const k of S){const[x,y]=k.split(',').map(Number);for(const[a,b]of VOIS)if(!S.has(cle(x+a,y+b)))n++}return n};
export const dunSeul=S=>{const L=[...S];if(!L.length)return true;const v=new Set([L[0]]),q=[L[0]];while(q.length){const[x,y]=q.pop().split(',').map(Number);for(const[a,b]of VOIS){const k=cle(x+a,y+b);if(S.has(k)&&!v.has(k)){v.add(k);q.push(k)}}}return v.size==S.size};
export class Enclos{
  constructor(G,C){this.G=G;G.C=this.C={...C};this.S=new Set();this.n=0;this.v=0;this.M=[];this.rate=0}
  get p(){const q=this.C.pres[this.n];return q.choix?{...q,...q.choix[this.v%q.choix.length]}:q}
  get g(){return this.C.grille}
  get notes(){return Minis.de('enclos')}
  X(x){return this.g.x0+x*this.g.pas}Y(y){return this.g.y0+y*this.g.pasy}
  async monter(){const G=this.G;this.sol=G.monde.addChild(new T.Graphics());this.grille=G.monde.addChild(new T.Graphics());this.b=G.monde.addChild(new T.Container());this.b.sortableChildren=true;
    const t=G.im.mouton,w=t.width/4,h=t.height/3;this.poses=[0,1,2].map(r=>[0,1,2,3].map(i=>new T.Texture({source:t.source,frame:new T.Rectangle(t.frame.x+i*w,t.frame.y+r*h,w,h)})));
    this.info=G.plaquette('',()=>this.C.ou_info,'terre infos');this.tapis=G.prise('Le pré : passe le doigt sur les carreaux',()=>[this.X(this.g.cols/2),this.Y(this.g.rows),this.g.cols*this.g.pas,this.g.rows*this.g.pasy]);this.tapis.b.classList.add('nu');this.tapis.b.onclick=null;this.tapis.b.onpointerdown=e=>this.peindre(e);this.cur=[Math.floor(this.g.cols/2),Math.floor(this.g.rows/2)];
    const N=this.notes;this.n=Math.max(0,this.C.pres.findIndex((_,i)=>!N[i]));this.poser()}
  async debut(){Sons.musique('enclos');await this.choisir()}
  quitter(){Sons.musique(J.Z.musique)}
  // Le tableau des prés : on peut toujours refaire un ancien pré pour gagner des étoiles.
  async choisir(){const G=this.G,N=this.notes,L=this.C.pres,tot=Object.values(N).reduce((a,b)=>a+b,0),i0=L.findIndex((_,i)=>!N[i]);G.bloque=true;const i=await Minis.choisir({titre:this.C.tableau.titre,texte:this.C.tableau.texte.replace('{n}',tot).replace('{t}',L.length*3),partir:this.C.tableau.partir,classe:'pres',cartes:L.map((p,i)=>({titre:p.nom,dessus:`<em>${i+1}</em>`,texte:N[i]?etoiles(N[i]):this.C.tableau.nouveau,ferme:i>0&&!N[i-1]?this.C.tableau.ferme:'',classe:i==i0?'suivant':''}))});
    if(i===null)return G.sortir(!!this.gagne,true);this.n=i;this.v=0;this.rate=0;this.poser();if(this.p.debut)await G.parler(this.p.debut,this.mots());G.bloque=false;this.montrer();G.jauge()}
  montrer(){if(Object.keys(this.notes).length)return;const x=this.X(4.5),y=this.Y(2.6);this.G.main([x,y],[x+this.g.pas*2,y])}
  mots(){const p=this.p,c=p.cote||1;return{n:p.n,b:p.b,c:fr(c),aire:fr((p.aire||0)*c*c),tour:fr((p.tour||0)*c),a1:fr(c*c)}}
  remplir(t){const m=this.mots();return t.replace(/\{(\w+)\}/g,(_,k)=>m[k]??'')}
  // Un pré tout neuf : l'herbe, les rochers, l'abreuvoir, et les moutons qui attendent dehors.
  poser(){const p=this.p,G=this.G;this.C.aides=this.C.indices[p.type];G.vuAide=-1;G.phrase('');this.S.clear();for(const c of this.b.removeChildren())c.destroy();this.M=[];this.clo=[];const g=this.g,q=this.grille.clear();for(let i=0;i<=g.cols;i++)q.moveTo(this.X(i),this.Y(0)).lineTo(this.X(i),this.Y(g.rows));for(let i=0;i<=g.rows;i++)q.moveTo(this.X(0),this.Y(i)).lineTo(this.X(g.cols),this.Y(i));q.stroke({width:3,...(J.jour>.5?{color:0x2f5a12,alpha:.42}:{color:0xd8f0a0,alpha:.3})});
    this.pris=new Set();for(const[n,x,y]of p.objets||[]){this.pris.add(cle(x,y));const m=.96,cx=this.X(x+.5),cy=this.Y(y+m);const o=G.ombre(cx,cy-g.pasy*.16,g.pas*.95,g.pasy*.45,.5,this.b);o.zIndex=1;const s=G.objet(n,cx,cy,g.pas*(n=='pre_roc'?.86:.95),{dans:this.b});s.zIndex=cy}
    if(p.dedans){const[x,y]=p.dedans,cx=this.X(x+.5),cy=this.Y(y+.93);const s=G.objet('pre_abri',cx,cy,g.pas*.62,{dans:this.b});s.zIndex=cy}
    const nb=p.type=='exact'?Math.min(12,p.aire):p.type=='tout'?this.record(p)+2:p.n;for(let i=0;i<nb;i++){const c=i%2,r=Math.floor(i/4),k=i%4<2?0:1,x=k?1920-(52+c*92+(r%2)*26):52+c*92+(r%2)*26,y=this.C.attente.haut+r*this.C.attente.ligne+c*12;this.mouton(x,y,k?-1:1)}
    G.dire(this.remplir(p.accueil));this.G.montrer(this.C.boutons[p.type]);this.dessiner();this.ecrire()}
  record(p){return p.or}
  mouton(x,y,s){const o=this.G.ombre(x,y,96,30,.5,this.b),a=new T.Sprite(this.poses[0][0]);a.anchor.set(.5,.80);this.b.addChild(a);const m={x,y,s,o,a,p:0,t:Math.random()*3,h:0,v:.8+Math.random()*.4};this.M.push(m);return m}
  // --- peindre l'enclos ---
  case(e){const[x,y]=this.G.inverse(Ecran.point(e)),i=Math.floor((x-this.g.x0)/this.g.pas),j=Math.floor((y-this.g.y0)/this.g.pasy);return i>=0&&j>=0&&i<this.g.cols&&j<this.g.rows?[i,j]:null}
  peindre(e){if(this.G.bloque)return;const c=this.case(e);if(!c)return;this.G.montre?.remove();const mettre=!this.S.has(cle(...c));let d=null;const va=e=>{const c=this.case(e);if(!c)return;
      // un doigt rapide saute des carreaux : on relie les deux points
      const a=d||c,n=Math.max(Math.abs(c[0]-a[0]),Math.abs(c[1]-a[1]),1);for(let i=0;i<=n;i++)this.changer(Math.round(mel(a[0],c[0],i/n)),Math.round(mel(a[1],c[1],i/n)),mettre);d=c},f=()=>{removeEventListener('pointermove',va);removeEventListener('pointerup',f);removeEventListener('pointercancel',f)};
    va(e);addEventListener('pointermove',va);addEventListener('pointerup',f);addEventListener('pointercancel',f)}
  changer(x,y,mettre){const k=cle(x,y);if(this.pris.has(k)||this.S.has(k)==mettre)return;if(mettre)this.S.add(k);else this.S.delete(k);this.cur=[x,y];Sons.bruit('clic',.22,mettre?1.35:.85);this.dessiner(k);this.ecrire();this.G.jauge()}
  dessiner(neuf){const g=this.g,q=this.sol.clear();for(const k of this.S){const[x,y]=k.split(',').map(Number);q.rect(this.X(x),this.Y(y),g.pas,g.pasy)}if(this.S.size)q.fill({color:0xd9ff7a,alpha:.34});
    for(const s of this.clo)s.destroy();this.clo=[];const P=new Set(),bord=(n,x,y,w,h,z,ax,ay)=>{const s=new T.Sprite(this.G.im[n]);s.anchor.set(ax,ay);s.width=w;s.height=h;s.position.set(x,y);s.zIndex=z;this.b.addChild(s);this.clo.push(s);return s};
    for(const k of this.S){const[x,y]=k.split(',').map(Number),a=x=>y=>this.S.has(cle(x,y));if(!a(x)(y-1)){bord('cl_h',this.X(x+.5),this.Y(y),g.pas*1.02,38,this.Y(y),.5,.92);P.add(cle(x,y)).add(cle(x+1,y))}if(!a(x)(y+1)){bord('cl_h',this.X(x+.5),this.Y(y+1),g.pas*1.02,38,this.Y(y+1),.5,.92);P.add(cle(x,y+1)).add(cle(x+1,y+1))}
      if(!a(x-1)(y)){bord('cl_v',this.X(x),this.Y(y+1),11,g.pasy+26,this.Y(y+1)-2,.5,1);P.add(cle(x,y)).add(cle(x,y+1))}if(!a(x+1)(y)){bord('cl_v',this.X(x+1),this.Y(y+1),11,g.pasy+26,this.Y(y+1)-2,.5,1);P.add(cle(x+1,y)).add(cle(x+1,y+1))}}
    for(const k of P){const[x,y]=k.split(',').map(Number);bord('cl_p',this.X(x),this.Y(y)+5,17,52,this.Y(y)+1,.5,1)}
    if(neuf&&this.S.has(neuf)){const[x,y]=neuf.split(',').map(Number),[X,Y]=this.G.pos([this.X(x+.5),this.Y(y+.6)]);this.G.gerbe(X,Y,'star_08',0xeaff9a,{nb:3,force:.25,taille:.5,vie:.4})}}
  // Ce que l'on voit d'un coup d'œil : la réserve de barrières qui baisse. Le reste, c'est à l'élève de le compter.
  ecrire(){const p=this.p,C=this.C,t=tour(this.S);this.info.l=0;if(p.type=='exact')this.info.e.innerHTML=C.info.exact.replace('{c}',fr(p.cote));else{const r=p.b-t;this.info.e.innerHTML=(r<0?C.info.trop:C.info.reste).replace('{r}',Math.abs(r)).replaceAll('{s}',Math.abs(r)>1?'s':'')}this.info.e.classList.toggle('alerte',p.type!='exact'&&t>p.b)}
  pret(){const p=this.p;return this.S.size>0&&(p.type=='exact'||tour(this.S)<=p.b)}
  pas(s){if(s<0){this.S.clear();this.dessiner();this.ecrire();Sons.bruit('clic',.35,.7)}else if(!this.G.bloque)this.choisir()}
  touche(e){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]||{KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[e.code];if(d){this.cur=[Math.max(0,Math.min(this.g.cols-1,this.cur[0]+d[0])),Math.max(0,Math.min(this.g.rows-1,this.cur[1]+d[1]))];this.vise=6;return true}if(e.key==' '){this.vise=6;this.changer(...this.cur,!this.S.has(cle(...this.cur)));return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  maj(dt,t){for(const m of this.M){m.t+=dt*m.v;const r=m.p==1?m.i:Math.floor(m.t*(m.p==2?1.4:1.1))%4;m.a.texture=this.poses[m.p][r];const k=m.k||.62;m.a.scale.set(k*m.s,k);m.a.position.set(m.x,m.y-m.h);m.o.position.set(m.x,m.y-4);m.a.zIndex=m.y+(m.h>0?300:0);m.o.zIndex=1}
    if(this.vise>0){this.vise-=dt;this.cadre??=this.G.monde.addChild(new T.Graphics());this.cadre.clear().roundRect(this.X(this.cur[0])+4,this.Y(this.cur[1])+4,this.g.pas-8,this.g.pasy-8,8).stroke({width:6,color:0xffd45c,alpha:Math.min(1,this.vise)})}}
  async sauter(m,x,y,d=.55){m.s=x>m.x?1:-1;const x0=m.x,y0=m.y;m.p=1;await J.anime(d,k=>{m.i=Math.min(3,Math.floor(k*4));m.x=mel(x0,x,k);m.y=mel(y0,y,k);m.h=Math.sin(k*Math.PI)*120});m.h=0;m.p=0;m.t=0}
  // --- la preuve : les moutons entrent, un par carreau d'herbe ---
  async verifier(){const G=this.G,C=this.C,p=this.p,a=aire(this.S),t=tour(this.S);G.dire('');this.vise=0;this.cadre?.clear();
    if(!dunSeul(this.S)){Sons.bruit('rate',.4);await G.parler(C.dit.morceaux);G.dire(this.remplir(p.accueil));return false}
    if(p.dedans&&!this.S.has(cle(...p.dedans))){Sons.bruit('rate',.4);await G.parler(C.dit.abri);G.dire(this.remplir(p.accueil));return false}
    const L=[...this.S].map(k=>k.split(',').map(Number)).sort((u,v)=>u[1]-v[1]||u[0]-v[0]),libre=[...this.M];while(p.type!='rendre'&&this.M.length<a){const c=this.M.length%2;libre.push(this.mouton(c?1980:-60,700,c?-1:1))}
    const V=L.slice(0,p.type=='rendre'?p.n:a).map(([x,y])=>{const X=this.X(x+.5),Y=this.Y(y+.78);libre.sort((u,v)=>Math.hypot(u.x-X,u.y-Y)-Math.hypot(v.x-X,v.y-Y));return[libre.shift(),X,Y]});
    const pasT=Math.min(150,2600/V.length);await Promise.all(V.map(async([m,x,y],i)=>{await pause(i*pasT);Sons.bruit('saut',.22,1.2+Math.random()*.3);await this.sauter(m,x,y);Sons.bruit('herbe',.12,1.4);m.p=2}));await pause(350);
    let note=0,faux=null;const mots={...this.mots(),a,t,r:p.b-t,m:libre.length,s:libre.length>1?'s':'',va:fr(a*(p.cote||1)**2),vt:fr(t*(p.cote||1))};
    if(p.type=='rendre'){if(a<p.n){faux='faim'}else note=t<=p.or?3:t<=p.argent?2:1}
    else if(p.type=='tout'){if(a<p.n)faux='peu';else note=a>=p.or?3:a>=p.argent?2:1}
    else{if(a!=p.aire)faux='aire';else if(t!=p.tour)faux='tour';else note=Math.max(1,3-this.rate)}
    if(faux){Sons.bruit('rate',.45);for(const m of libre.slice(0,6)){m.p=0;J.anime(.7,k=>m.h=Math.abs(Math.sin(k*9.4))*26*(1-k))}await pause(450);await G.parler(C.dit[faux],mots);this.rate++;const autre=p.type=='exact'&&p.choix;if(autre){this.v++;await G.parler(C.dit.autre);this.poser()}else await this.dehors();G.dire(this.remplir(this.p.accueil));return false}
    this.gagne=true;const X=L.reduce((s,q)=>s+q[0]+.5,0)/L.length,Y=L.reduce((s,q)=>s+q[1]+.5,0)/L.length;G.bravo(this.X(X),this.Y(Y)-60);await pause(700);
    const N=this.notes,av=N[this.n]||0,plus=Math.max(0,note-av),avT=Object.values(N).reduce((x,y)=>x+y,0);N[this.n]=Math.max(av,note);const tot=avT+plus,R=C.paie,objets={};for(const[s,o]of Object.entries(R.paliers))if(avT<+s&&tot>=+s)for(const[k,q]of Object.entries(o))objets[k]=(objets[k]||0)+q;
    const gains=Minis.payer({bourse:plus?plus*R.etoile:R.refait,objets}),fin=C.pres.length-1==this.n,dit=C.fini[p.type].replace(/\{(\w+)\}/g,(_,k)=>mots[k]??'')+(note<3?`</p><p>${p.type=='exact'?C.mieux.exact:C.mieux.autre}`:'');
    const B=[[C.tableau.autres,1]];if(note<3)B.push([C.refaire,2]);if(!fin)B.push([C.suivant,3]);B.at(-1)[2]=1;
    const suite=await UI.confirmer(`<div class="carte resultat">${etoiles(note)}<h2>${C.titres[note-1]}</h2><p>${dit}</p><p class="petit">${C.mot[p.type]}</p>${gains}</div>`,B,'cote');
    this.rate=0;if(suite==2){this.v++;this.poser()}else if(suite==3){this.n++;this.v=0;this.poser();if(this.p.debut)await G.parler(this.p.debut,this.mots())}else setTimeout(()=>this.choisir(),50);return false}
  async dehors(){for(const m of this.M)J.anime(.35,k=>m.a.alpha=m.o.alpha=1-k);await pause(380);for(const m of this.M){m.a.destroy();m.o.destroy()}this.M=[];const S=new Set(this.S);this.poser();this.S=S;this.dessiner();this.ecrire()}
}
