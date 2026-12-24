// Le Boulanger : trois ardoises, une seule a été truquée. Les deux autres vont ensemble, c'est ce qui la trahit.
// L'élève frotte l'ardoise fausse pour l'effacer, puis écrit le bon prix à la craie, chiffre par chiffre.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {ecus} from '../monnaie.js';import {Ecran} from '../ecran.js';
const CRAIE={fontFamily:'Fredoka',fontWeight:'500',fill:0xf4f1e6};
export class Ardoises{
  constructor(G,C){this.G=G;this.C=C;this.choix=null;this.chiffres=[0,0,0];this.saisie=0}
  async monter(){const G=this.G,C=this.C;this.L=C.ardoises.map((a,i)=>{const[x,y]=a.ou,h=C.haut;G.ombre(x,y-8,h*1.7,h*.3,.7);const c=new T.Container();c.position.set(x,y);G.monde.addChild(c);const s=G.objet('ardoise',0,0,h,{dans:c}),L=s.width,titre=new T.Text({text:`${a.nombre} ${a.nombre>1?C.pluriel:C.singulier}`,style:{...CRAIE,fontSize:h*.17}}),prix=new T.Container(),nb=new T.Text({text:(a.affiche/100).toFixed(2).replace('.',','),style:{...CRAIE,fontSize:h*.32,fontWeight:'600'}}),un=new T.Text({text:a.affiche>=200?'écus':'écu',style:{...CRAIE,fontSize:h*.12}});
      titre.anchor.set(.5);titre.position.set(0,-h*.80);nb.anchor.set(.5);un.anchor.set(0,.5);nb.x=-h*.14;un.position.set(nb.x+nb.width/2+h*.04,h*.05);prix.addChild(nb,un);prix.position.set(0,-h*.44);c.addChild(titre,prix);
      const pains=Array.from({length:a.nombre},(_,k)=>{const n=C.pain.colonnes,l=Math.floor(k/n),dans=Math.min(n,a.nombre-l*n),X=x+(k%n-(dans-1)/2)*C.pain.dx,Y=y+C.pain.bas+l*C.pain.dy;G.ombre(X,Y-6,C.pain.haut*1.1,C.pain.haut*.35,.5);const p=G.objet('pain',X,Y,C.pain.haut);p.y0=Y;return p});
      const o={...a,i,x,y,c,L,h,prix,pains,use:0};let der=null;o.pr=G.prise(C.nom_ardoise.replace('{n}',a.nombre),()=>[x,y,L*.9,h],{clic:()=>{if(this.choix!==o){G.dire(C.frotte);this.trembler(o)}},debut:()=>{der=null},bouge:(X,Y)=>{if(this.choix===o)return;if(der&&Math.abs(X-x)<L*.5&&Y>y-h*1.05&&Y<y+20){const d=Math.hypot(X-der[0],Y-der[1]);this.frotter(o,d,X,Y)}der=[X,Y]}});return o})}
  debut(){const a=this.L[1];this.G.main([a.x-90,a.y-a.h*.45],[a.x+90,a.y-a.h*.45])}
  trembler(o){J.anime(.35,k=>o.c.x=o.x+Math.sin(k*18)*6*(1-k))}
  // La craie s'en va à force de frotter.
  frotter(o,d,X,Y){const G=this.G;G.montre?.remove();o.use=Math.min(1,o.use+d/this.C.effort);o.prix.alpha=1-o.use;const t=performance.now();if(t-(this.tb||0)>110){this.tb=t;Sons.bruit('herbe',.28,1.5+Math.random()*.3);const[a,b]=G.pos([X,Y]);G.gerbe(a,b,'halo',0xf4f1e6,{nb:3,force:.18,taille:.3,vie:.6})}if(o.use>=1)this.effacer(o)}
  // Une seule ardoise effacée à la fois : la précédente retrouve son prix.
  effacer(o){const G=this.G,C=this.C;if(this.choix)this.rendre();for(const q of this.L)if(q!==o){q.use=0;q.prix.alpha=1}this.choix=o;o.prix.visible=false;Sons.bruit('clic',.5,1.3);this.chiffres=[0,0,0];this.saisie=0;const h=o.h,t=this.main=new T.Container();t.position.set(0,-h*.44);o.c.addChild(t);const X=[-.31,-.03,.16].map(u=>u*o.L);this.car=X.map(x=>{const e=new T.Text({text:'0',style:{...CRAIE,fontWeight:'600',fontSize:h*.32}});e.anchor.set(.5);e.x=x;t.addChild(e);return e});const v=new T.Text({text:',',style:{...CRAIE,fontWeight:'600',fontSize:h*.32}});v.anchor.set(.5);v.x=(X[0]+X[1])/2-h*.01;t.addChild(v);const u=new T.Text({text:'écus',style:{...CRAIE,fontSize:h*.12}});u.anchor.set(0,.5);u.position.set(X[2]+h*.11,h*.05);t.addChild(u);
    // chaque chiffre : toucher en haut pour monter, en bas pour descendre, ou glisser
    o.pr.b.hidden=true;this.pr=X.map((x,i)=>{let y0,v0;return G.prise(C.nom_chiffre[i],()=>[o.x+x,o.y-h*.44+h*.30,h*.24,h*.6],{html:'<i class="haut"></i><i class="bas"></i>',clic:()=>this.tourner(i,this.bas?-1:1),debut:()=>{y0=null},bouge:(a,b)=>{y0??=b;v0??=this.chiffres[i];const n=((v0+Math.round((y0-b)/(h*.13)))%10+10)%10;if(n!==this.chiffres[i])this.mettre(i,n)},fin:()=>{v0=undefined}})});
    this.pr.forEach(p=>{p.b.classList.add('chiffre');p.b.addEventListener('pointerdown',e=>{const r=p.b.getBoundingClientRect(),k=Ecran.pivote?1-(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height;this.bas=k>.5})});G.dire(C.ecris);G.placerPrises();G.jauge()}
  tourner(i,s){this.mettre(i,(this.chiffres[i]+s+10)%10)}
  mettre(i,n){this.chiffres[i]=n;const e=this.car[i];e.text=String(n);Sons.bruit('clic',.25,1.3);J.anime(.14,k=>{if(!e.destroyed)e.scale.set(1.18-.18*k)});this.G.jauge()}
  rendre(){const o=this.choix;if(!o)return;this.pr.forEach(p=>this.G.retirerPrise(p));this.pr=[];this.main.destroy({children:true});o.pr.b.hidden=false;o.prix.visible=true;o.prix.alpha=1;o.use=0;this.choix=null}
  valeur(){const[a,b,c]=this.chiffres;return a*100+b*10+c}
  pas(){}
  touche(e){const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);if(!this.choix){const o=m&&this.L[m[1]-1];if(o){this.G.montre?.remove();o.prix.alpha=0;this.effacer(o);return true}return false}if(m){this.mettre(this.saisie%3,+m[1]);this.saisie++;return true}if(e.key=='Backspace'){if(this.saisie%3||this.saisie){this.saisie--;this.mettre(this.saisie%3,0)}else{this.rendre();this.G.dire(this.C.accueil)}return true}return false}
  pret(){return!!this.choix&&this.valeur()>0}
  async verifier(){const G=this.G,C=this.C,o=this.choix,v=this.valeur(),bon=v==o.nombre*C.prix&&this.L.every(a=>a===o||a.affiche==a.nombre*C.prix);G.dire('');
    if(bon){for(const a of this.L){for(const p of a.pains){J.anime(.3,k=>p.y=p.y0-Math.sin(k*Math.PI)*26);await pause(45)}Sons.bruit('clic',.4,1+a.i*.15);await pause(160)}G.bravo(o.x,o.y-o.h*.5);G.dire(C.bien);return true}
    Sons.bruit('rate',.5);this.trembler(o);await pause(600);
    if(!o.faux){await G.parler(C.dit_autre,{n:o.nombre});this.rendre();G.dire(C.accueil);return false}
    await G.parler(v>o.nombre*C.prix?C.dit_trop:C.dit_peu,{n:o.nombre,v:ecus(v),s:v>=200?'s':''});this.saisie=0;G.dire(C.ecris);return false}
}
