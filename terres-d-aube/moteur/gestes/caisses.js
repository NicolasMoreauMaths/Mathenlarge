// L'entrepôt : toutes les Pierres de verre ont la même masse. Une caisse triche : elle est trop légère, ou trop lourde. Laquelle ?
// On pose les caisses sur la bascule, l'ardoise se remplit toute seule (c'est un tableau de proportionnalité), et on n'en ouvre qu'une.
// manches : series = plusieurs arrivages possibles (après une erreur, on passe au suivant) ; caisses = [nombre de Pierres, kilos], la dernière est celle qui triche.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr} from '../interface.js';
export class Caisses{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.L=[];this.sur=null;this.kg=0}
  get n(){return this.C.manches[this.k]}
  async monter(){const G=this.G,C=this.C,[x,y]=C.bascule.ou;G.ombre(x,y-16,C.bascule.haut*1.1,C.bascule.haut*.3,.7);this.bas=G.objet('bascule',x,y,C.bascule.haut);
    // le cadran, en haut du poteau
    const c=new T.Container(),r=C.bascule.cadran,g=new T.Graphics().circle(0,0,r).fill(0x7a4a22).circle(0,0,r*.88).fill(0xfff6df);for(let i=0;i<=C.bascule.max;i++){const a=this.angle(i);g.moveTo(Math.sin(a)*r*.82,-Math.cos(a)*r*.82).lineTo(Math.sin(a)*r*(i%5?.72:.62),-Math.cos(a)*r*(i%5?.72:.62)).stroke({width:i%5?3:6,color:0x5a3413})}c.addChild(g);this.aig=new T.Graphics().roundRect(-4,-r*.66,8,r*.78,4).fill(0xc8452e).circle(0,0,11).fill(0x3a200a);c.addChild(this.aig);c.position.set(x,y-C.bascule.haut);G.monde.addChild(c);this.lu=G.plaquette('',()=>[x,y-C.bascule.haut+r*.52],'cadran');
    this.pl=G.monde.addChild(new T.Container());this.ardoise=G.plaquette('',()=>C.ardoise,'ardoise');C.accueil=C.manches[0].accueil;this.apporter()}
  debut(){const c=this.L[0],[x,y]=this.C.bascule.ou;this.G.main([c.x,c.y-60],[x,y-120])}
  angle(kg){return mel(-2.3,2.3,kg/this.C.bascule.max)}
  apporter(){const G=this.G,C=this.C;for(const c of this.L){G.retirerPrise(c.pr);c.et.e.remove();G.plaques=G.plaques.filter(p=>p!==c.et);c.o.destroy();c.s.destroy()}this.sur=null;this.note=[];const S=this.n.series[this.v%this.n.series.length],triche=S.at(-1),ordre=[...S].sort((a,b)=>((a[0]*7+this.v*3)%11)-((b[0]*7+this.v*3)%11));
    this.L=ordre.map(([n,kg],i)=>{const[x,y]=C.places[i],h=C.caisse*(n>5?1.08:n<3?.88:1),c={n,kg,x,y,h,i,faux:n==triche[0]&&kg==triche[1]};c.o=G.ombre(x,y-8,h*1.15,h*.32,.65,this.pl);c.s=G.objet('caisse_port',x,y,h,{dans:this.pl});c.et=G.plaquette(`<b>${n}</b> Pierre${n>1?'s':''}`,()=>[c.s.x,c.s.y-h*.42],'terre');
      c.pr=G.prise(`Caisse de ${n} Pierres`,()=>[c.s.x,c.s.y,h*.95,h],{clic:()=>this.sur===c?this.rendre(c):this.poser(c),debut:()=>{G.montre?.remove();if(this.sur===c){this.sur=null;this.lire()}this.pl.addChild(c.o,c.s);c.o.visible=false},bouge:(X,Y)=>{c.s.position.set(X,Y+h*.45);this.bas.tint=this.dessus(X,Y)?0xffe9b0:0xffffff},fin:(X,Y,ok)=>{this.bas.tint=0xffffff;ok&&this.dessus(X,Y)?this.poser(c):this.rendre(c)}});return c});this.lire()}
  dessus(X,Y){const[x,y]=this.C.bascule.ou;return Math.abs(X-x)<this.C.bascule.haut*.75&&Y<y+90&&Y>y-this.C.bascule.haut-60}
  aller(c,x,y,d=.28){const a=c.s.x,b=c.s.y;return J.anime(d,k=>{if(!c.s.destroyed)c.s.position.set(mel(a,x,lisser(k)),mel(b,y,lisser(k))-Math.sin(k*Math.PI)*70)})}
  async poser(c){if(this.sur&&this.sur!==c)this.rendre(this.sur);this.sur=c;c.o.visible=false;const[x,y]=this.C.bascule.ou;await this.aller(c,x,y-this.C.bascule.plateau);if(this.sur!==c)return;Sons.bruit('coup',.5,.8);if(!this.note.includes(c))this.note.push(c);this.lire();this.G.jauge()}
  async rendre(c){if(this.sur===c){this.sur=null;this.lire();this.G.jauge()}Sons.bruit('clic',.3,.8);await this.aller(c,c.x,c.y);if(!c.o.destroyed)c.o.visible=this.sur!==c}
  // L'ardoise : une colonne par caisse déjà pesée, rangées du plus petit au plus grand nombre de Pierres.
  lire(){const A=this.C.dit_ardoise,L=[...this.note].sort((a,b)=>a.n-b.n);this.but=this.sur?.kg||0;this.ardoise.l=0;this.ardoise.e.hidden=!L.length;this.ardoise.e.innerHTML=`<table><tr><th>${A[0]}</th>${L.map(c=>`<td class="${c===this.sur?'vu':''}">${c.n}</td>`).join('')}</tr><tr><th>${A[1]}</th>${L.map(c=>`<td class="${c===this.sur?'vu':''}">${fr(c.kg)}</td>`).join('')}</tr></table>`;this.G.montrer(this.sur&&this.note.length>=this.C.mini?this.C.bouton:this.C.attend)}
  pas(s){const i=this.L.indexOf(this.sur);this.poser(this.L[(i+s+this.L.length)%this.L.length])}
  touche(e){const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code),c=m&&this.L[m[1]-1];if(!c)return false;this.poser(c);return true}
  // Il faut avoir pesé assez de caisses : sinon on n'a rien à comparer.
  pret(){return!!this.sur&&this.note.length>=this.C.mini}
  maj(dt,t){this.kg+=((this.but||0)-this.kg)*Math.min(1,dt*7);this.aig.rotation=this.angle(this.kg)+(Math.abs(this.but-this.kg)>.05?Math.sin(t*30)*.03:0);const v=`<b>${fr(Math.round(this.kg*10)/10)}</b> kg`;if(this.lu.t!==v){this.lu.t=v;this.lu.e.innerHTML=v}}
  async verifier(){const G=this.G,C=this.C,n=this.n,c=this.sur,h=c.h,un=n.masse,plus={n:c.n,kg:fr(c.kg)};G.dire('');for(let i=0;i<3;i++){Sons.bruit('coup',.6,.7+i*.1);await J.anime(.2,k=>{if(!c.s.destroyed)c.s.rotation=Math.sin(k*12)*.05*(1-k)});await pause(90)}
    Sons.bruit('gros_coup',.6,1.2);const[X,Y]=G.pos([c.s.x,c.s.y-h*.6]);G.gerbe(X,Y,'smoke_07',0xd8b88a,{mode:'normal',nb:7,force:.4,taille:1.4,vie:.8});c.s.texture=G.im.caisse_ouverte;c.s.scale.set(h*1.12/c.s.texture.height);c.et.e.hidden=true;
    const D=c.faux?[n.dedans]:[...Array(Math.min(c.n,5))].map(()=>'images_verre'),O=D.map((d,i)=>{const s=G.objet(d=='images_verre'?C.verre:d,c.s.x+(i-(D.length-1)/2)*h*.2,c.s.y-h*.35,c.faux?n.dedans_haut:h*.42,{dans:this.pl});return s});
    if(c.faux){const s=O[0],y0=s.y;Sons.bruit('niveau',.5);G.bravo(c.s.x,c.s.y-h);await J.anime(.8,k=>{s.y=y0-lisser(k)*h*1.0});await pause(700);await G.parler(n.merci,plus);if(this.k+1>=C.manches.length)return true;O.forEach(o=>o.destroy());this.k++;this.v=0;await J.anime(.4,k=>this.pl.alpha=1-k);this.apporter();await J.anime(.4,k=>this.pl.alpha=k);await G.parler(this.n.debut);G.dire(this.n.accueil);return false}
    Sons.bruit('rate',.4);await J.anime(.5,k=>O.forEach((o,i)=>o.y=c.s.y-h*.35-Math.sin(k*Math.PI/2)*h*(.35+.06*(i%2))));await pause(400);await G.parler(C.dit_faux,plus);O.forEach(o=>o.destroy());this.v++;await J.anime(.4,k=>this.pl.alpha=1-k);this.apporter();await J.anime(.4,k=>this.pl.alpha=k);await G.parler(C.dit_autre);G.dire(this.n.accueil||C.accueil);return false}
}
