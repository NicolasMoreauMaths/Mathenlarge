// Le concours de saut : le vent a couché les drapeaux. L'élève les replante sur le ruban, là où chaque Familier s'est posé.
// Rien n'est jugé avant la preuve : les Familiers sautent pour de vrai, et on voit s'ils retombent au pied de leur drapeau.
// manches : ruban = {de, a, pas (un petit trait), moyen, nombre (tous les combien on écrit un nombre)} ; choix = plusieurs séries de sauts (après une erreur, on passe à la suivante).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr} from '../interface.js';
const net=v=>Math.round(v*1000)/1000,multiple=(v,p)=>Math.abs(v/p-Math.round(v/p))<1e-6;
export class Saut{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.D=[];this.pris=null}
  get n(){return this.C.manches[this.k]}get sauts(){return this.n.choix[this.v%this.n.choix.length]}
  X(v){const r=this.n.ruban,R=this.C.ruban;return R.x0+(v-r.de)/(r.a-r.de)*(R.x1-R.x0)}
  valeur(x){const r=this.n.ruban,R=this.C.ruban,v=r.de+(x-R.x0)/(R.x1-R.x0)*(r.a-r.de);return net(Math.min(r.a,Math.max(r.de,Math.round(v/r.pas)*r.pas)))}
  async monter(){const G=this.G,C=this.C;this.ruban=G.monde.addChild(new T.Container());this.trait=G.monde.addChild(new T.Graphics());this.sol=G.monde.addChild(new T.Container());
    this.A=[];for(const id of C.sauteurs){const a=await G.acteur(id,'moi',C.taille_sauteur||.62);a.p=[-400,C.sol];a.alpha=0;this.A.push(a)}G.scene.addChild(G.monde);
    this.D=C.sauteurs.map((id,i)=>{const[x,y]=C.places[i],h=C.drapeau,d={id,i,x,y,x0:x,y0:y,v:null};d.o=G.ombre(x,y-4,h*.4,h*.12,.6,this.sol);d.s=G.objet(C.couleurs[i],x,y,h,{ax:.09,dans:this.sol});d.et=G.plaquette('',()=>[d.x0,C.etiquettes],'saut');
      d.pr=G.prise('Drapeau '+(i+1),()=>[d.x+h*.2,d.y,h*.62,h*1.02],{clic:()=>this.choisir(this.pris===d?null:d),debut:()=>{G.montre?.remove();this.choisir(d)},bouge:(X,Y)=>{d.x=X;d.y=Y+h*.5;const la=this.dessus(d.y);this.guider(la?this.valeur(d.x):null)},fin:(X,Y,ok)=>{this.guider(null);ok&&this.dessus(d.y)?this.planter(d,this.valeur(d.x)):this.rendre(d)}});return d});this.commencer()}
  debut(){const d=this.D[0],r=this.n.ruban;this.G.main([d.x,d.y-60],[this.X(r.de+(r.a-r.de)*.7),this.C.ruban.y])}
  dessus(y){return y>this.C.ruban.y-330}
  // Le ruban : un petit trait par graduation, un grand là où un nombre est écrit.
  dessiner(){const r=this.n.ruban,R=this.C.ruban,c=this.ruban;for(const e of c.removeChildren())e.destroy();const h=R.haut,g=new T.Graphics();g.roundRect(R.x0-46,R.y+10,R.x1-R.x0+92,h,10).fill({color:0x1c0c04,alpha:.35});g.roundRect(R.x0-46,R.y,R.x1-R.x0+92,h,10).fill(0xf5c64a).stroke({width:4,color:0x7a4a12});g.rect(R.x0-42,R.y+h*.80,R.x1-R.x0+84,h*.12).fill({color:0xd8932a,alpha:.7});
    for(let i=0;i<=Math.round((r.a-r.de)/r.pas);i++){const v=net(r.de+i*r.pas),gr=multiple(v,r.nombre),mo=!gr&&r.moyen&&multiple(v,r.moyen);g.rect(this.X(v)-(gr?3.5:mo?2.5:1.6),R.y+2,gr?7:mo?5:3.2,h*(gr?.42:mo?.34:.2))}g.fill(0x3a1c06);c.addChild(g);
    for(let i=0;i<=Math.round((r.a-r.de)/r.nombre);i++){const v=net(r.de+i*r.nombre),t=new T.Text({text:fr(v)+(v==r.a?' m':''),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:R.texte||54,fill:0x3a1c06}});t.anchor.set(.5,.5);t.position.set(this.X(v),R.y+h*.62);c.addChild(t)}}
  commencer(){this.dessiner();for(const d of this.D){const s=this.sauts[d.i];d.v=null;d.but=s;d.et.l=0;d.et.e.innerHTML=`<img src="portraits/${d.id}.webp" alt=""><b>${fr(s)} m</b>`;this.rendre(d,true)}this.C.accueil=this.n.accueil;this.G.dire(this.n.accueil);this.G.jauge()}
  guider(v){const g=this.trait.clear();if(v===null)return;const R=this.C.ruban;g.rect(this.X(v)-3,R.y-250,6,250).fill({color:0xfff2b0,alpha:.75}).circle(this.X(v),R.y+4,13).fill({color:0xfff2b0,alpha:.9})}
  choisir(d){this.pris?.pr.b.classList.remove('choisi');this.pris=d;if(d){d.pr.b.classList.add('choisi');Sons.bruit('clic',.3,1.2);this.sol.addChild(d.o,d.s)}}
  aller(d,x,y,t=.22){const a=d.x,b=d.y;return J.anime(t,k=>{d.x=mel(a,x,lisser(k));d.y=mel(b,y,lisser(k))})}
  async planter(d,v){d.v=v;await this.aller(d,this.X(v),this.C.ruban.y+6,.12);Sons.bruit('coup',.45,1.3);const[X,Y]=this.G.pos([d.x,d.y]);this.G.gerbe(X,Y,'smoke_07',0xe8cf98,{mode:'normal',nb:5,force:.2,taille:.8,vie:.5});this.G.jauge()}
  rendre(d,vite){d.v=null;if(vite){d.x=d.x0;d.y=d.y0}else this.aller(d,d.x0,d.y0);this.G.jauge()}
  pas(s){const d=this.pris||this.D.find(d=>d.v===null)||this.D[0],r=this.n.ruban;this.choisir(d);this.G.montre?.remove();const v=d.v===null?net(r.de+Math.round((r.a-r.de)/r.pas/2)*r.pas):net(Math.min(r.a,Math.max(r.de,d.v+s*r.pas)));this.planter(d,v)}
  touche(e){const m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(!m)return false;this.choisir(this.D[m[1]-1]);return true}
  pret(){return this.D.length>0&&this.D.every(d=>d.v!==null)}
  maj(dt,t){for(const d of this.D){d.s.position.set(d.x,d.y);d.s.skew.x=Math.sin(t*2+d.i)*.025;d.o.position.set(d.x,d.y-4)}}
  // La preuve : chacun court, saute, et retombe exactement à la longueur de son saut.
  async verifier(){const G=this.G,C=this.C;G.dire('');this.choisir(null);let faux=null;
    for(const d of[...this.D].sort((a,b)=>a.but-b.but)){const a=this.A[d.i],k=G.k,x=this.X(d.but),dep=-260;a.p=[x,C.sol];[a.x0,a.y0]=G.pos(a.p);a.alpha=1;a.x=(dep-x)*k;Sons.bruit('cri',.35,1+d.i*.15);G.geste(a,'Jump');await J.anime(.95,q=>{a.x=(dep-x)*k*(1-q);a.h=Math.sin(q*Math.PI)*430*k});a.x=a.h=0;a.g='Idle';Sons.bruit('gros_coup',.4,1.2);G.choc=.35;const[X,Y]=G.pos([x,C.sol]);G.gerbe(X,Y,'smoke_07',0xe8cf98,{mode:'normal',nb:9,force:.35,taille:1.4,vie:.8});
      if(Math.abs(d.v-d.but)<1e-6){Sons.bruit('juste',.5);G.gerbe(...G.pos([d.x,d.y-C.drapeau*.8]),'star_08',0xffe27a,{nb:14,force:.6,g:-.1});G.geste(a,'Dance',{fois:1})}else{Sons.bruit('rate',.45);faux??=d;const r0=d.s.rotation;J.anime(.6,q=>d.s.rotation=mel(r0,1.35,q*q))}await pause(420)}
    if(!faux){const p=[...this.D].sort((a,b)=>b.but-a.but);G.bravo(this.X(p[0].but),C.sol-200);await pause(500);await G.parler(this.n.merci,{a:fr(p[0].but),b:fr(p[1].but),c:fr(p[2].but)});if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await this.partir();await G.parler(this.n.debut);this.commencer();return false}
    await pause(300);await G.parler(this.n.dit_faux||C.dit_faux,{nom:J.D.fam.familiers[faux.id].nom,v:fr(faux.but),p:fr(faux.v)});this.v++;await this.partir();await G.parler(C.dit_autre);this.commencer();return false}
  async partir(){await J.anime(.4,k=>{for(const a of this.A)a.alpha=1-k});for(const a of this.A)a.p=[-400,this.C.sol];for(const d of this.D)d.s.rotation=0}
}
