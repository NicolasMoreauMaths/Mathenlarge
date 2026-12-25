// Le rayon : une lampe, un rayon posé au départ, et un cristal d'ombre à toucher. On mesure l'angle avec un vrai rapporteur
// (son centre sur la lampe, son 0 sur le rayon), on règle la lampe, et elle tourne d'autant. Raté : le cristal change de place, il faut mesurer encore.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
const rad=a=>a*Math.PI/180;
export class Rayon{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.i=0;this.a=0;this.ap={x:C.rapporteur.ou[0],y:C.rapporteur.ou[1],r:0}}
  get n(){return this.C.niveaux[this.k]}get cible(){return this.n.angles[this.i%this.n.angles.length]}
  dir(a){return this.n.base+this.n.sens*a}                                  // angle à l'écran, en degrés, sens inverse des aiguilles
  point(a,d){const[x,y]=this.C.lampe;return[x+Math.cos(rad(a))*d,y-Math.sin(rad(a))*d]}
  async monter(){const G=this.G,C=this.C,[x,y]=C.lampe;this.lueurs=new T.Container();G.monde.addChild(this.lueurs);
    this.trait=(l,c,al)=>{const s=new T.Sprite(J.eff.light_01);s.anchor.set(.5);s.blendMode='add';s.tint=c;s.alpha=al;s.larg=l;this.lueurs.addChild(s);return s};
    this.base=[this.trait(130,0xffb84a,.7),this.trait(38,0xfff3c4,1)];this.jet=[this.trait(190,0x6fd8ff,0),this.trait(46,0xffffff,0)];
    this.ombre=G.objet('cristal_ombre',0,0,C.cristal,{ay:.55});this.halo=new T.Sprite(J.eff.halo);this.halo.anchor.set(.5);this.halo.blendMode='add';this.halo.tint=0x9a7bff;this.halo.alpha=.5;this.halo.width=this.halo.height=C.cristal*2;G.monde.addChildAt(this.halo,G.monde.getChildIndex(this.ombre));
    G.ombre(x,y+C.pied-6,190,46,.6);this.lampe=G.objet('lampe_mine',x,y+C.pied,C.haut_lampe);this.feu=new T.Sprite(J.eff.halo);this.feu.anchor.set(.5);this.feu.blendMode='add';this.feu.tint=0xffb84a;this.feu.width=this.feu.height=330;this.feu.position.set(x,y);G.monde.addChild(this.feu);
    this.rap=new T.Sprite(G.im.rapporteur);const R=C.rapporteur;this.rap.anchor.set(.5,R.centre);this.rap.scale.set(R.rayon/R.rayon_image);G.monde.addChild(this.rap);
    this.prR=G.prise(C.nom_rapporteur,()=>{const q=rad(this.ap.r),d=R.rayon*.45;return[this.ap.x+Math.sin(q)*d*1,this.ap.y-Math.cos(q)*d+R.rayon*.36,R.rayon*1.15,R.rayon*.8]},{clic:()=>this.poser(...C.lampe),debut:()=>{this.dec=null},bouge:(X,Y)=>{this.dec??=[this.ap.x-X,this.ap.y-Y];this.ap.x=X+this.dec[0];this.ap.y=Y+this.dec[1];this.bouger()},fin:()=>{if(Math.hypot(this.ap.x-x,this.ap.y-y)<R.aimant)this.poser(x,y)}});
    // les deux poignées du rapporteur : on le fait tourner autour de son centre
    for(const c of[1,-1]){const p=G.prise(C.nom_tourner,()=>{const q=rad(this.ap.r),d=c*(R.rayon+62);return[this.ap.x+Math.cos(q)*d,this.ap.y-Math.sin(q)*d+46,92,92]},{bouge:(X,Y)=>{let r=Math.atan2(this.ap.y-Y,X-this.ap.x)*180/Math.PI;if(c<0)r+=180;r=((r+540)%360)-180;const b=this.droit();this.ap.r=Math.abs(r-b)<R.cran?b:Math.max(-75,Math.min(75,r));this.bouger()},html:`<img src="images/icones/${C.icone_tourner}.svg" alt="">`});p.b.classList.add('poignee')}
    const g=C.reglage;this.regle=G.objet('poutre',g.x+g.large/2,g.y+18,10);this.regle.scale.set((g.large+90)/this.regle.texture.width,36/this.regle.texture.height);this.bouton=G.objet('piece_or',g.x,g.y,76,{ay:.5});G.prise(C.nom_reglage,()=>[this.bouton.x,g.y+50,120,100],{bouge:X=>this.regler(Math.round((X-g.x)/g.large*180/5)*5)});
    this.pA=G.plaquette('',()=>[g.x+g.large/2,g.y-58],'grand');this.poserCible();this.regler(0);this.bouger()}
  droit(){const n=this.n;return n.sens>0?n.base:n.base-180}                 // inclinaison du rapporteur quand un de ses 0 est sur le rayon
  placer(){this.tracer()}
  etirer(L,a,d,al){for(const s of L){const[x,y]=this.point(a,d/2);s.position.set(x,y);s.rotation=-rad(a);s.width=d*1.5;s.height=s.larg;if(al!=null)s.alpha=al}}
  tracer(){if(!this.base)return;this.etirer(this.base,this.n.base,this.C.long_base)}
  poserCible(){this.ombre.scale.set(this.C.cristal/this.ombre.texture.height);const[x,y]=this.point(this.dir(this.cible),this.C.distance);this.ombre.position.set(x,y);this.halo.position.set(x,y);this.ombre.alpha=1;this.ombre.visible=this.halo.visible=true;this.tracer()}
  debut(){const R=this.C.rapporteur;this.G.main([this.ap.x,this.ap.y-R.rayon*.4],[this.C.lampe[0],this.C.lampe[1]-R.rayon*.4])}
  bouger(){this.rap.position.set(this.ap.x,this.ap.y);this.rap.rotation=-rad(this.ap.r)}
  poser(x,y){const a={...this.ap};this.pose=true;Sons.bruit('clic',.4,1.2);this.G.montre?.remove();J.anime(.18,k=>{this.ap.x=mel(a.x,x,lisser(k));this.ap.y=mel(a.y,y,lisser(k));this.bouger()})}
  regler(a){a=Math.max(0,Math.min(180,a));if(a!==this.a)Sons.bruit('clic',.16,.9+a/300);this.a=a;const g=this.C.reglage;this.bouton.x=g.x+g.large*a/180;this.pA.e.innerHTML=this.C.dit_angle.replace('{a}',`<b>${a}°</b>`);this.G.jauge()}
  pas(s){this.regler(this.a+5*s)}
  touche(e){if(e.key.toLowerCase()=='r'){this.poser(...this.C.lampe);this.ap.r=this.droit();this.bouger();return true}return false}
  pret(){return this.a>0}
  enPlace(){const[x,y]=this.C.lampe;return Math.hypot(this.ap.x-x,this.ap.y-y)<4&&Math.abs(this.ap.r-this.droit())<1}
  maj(dt,t){if(this.halo&&!this.halo.destroyed){this.halo.alpha=.42+.12*Math.sin(t*2.1);this.base[0].alpha=.64+.06*Math.sin(t*5);this.feu.alpha=.8+.1*Math.sin(t*7)}}
  // La lampe tourne depuis le rayon de départ, et l'angle s'écrit : on voit ce que 50° veut dire.
  async verifier(){const G=this.G,C=this.C,a=this.a,bon=a===this.cible;G.dire('');Sons.bruit('charge',.4);let dernier=-1;const p=G.plaquette('',()=>this.point(this.dir(this.vu/2),170),'grand');this.vu=0;
    await J.anime(.5+a/110,k=>{this.vu=a*lisser(k);const v=Math.round(this.vu/5)*5;if(v!==dernier){dernier=v;p.e.innerHTML=`<b>${v}°</b>`}this.etirer(this.jet,this.dir(this.vu),C.long_base,.55)});
    Sons.bruit('Éclair',.5);const D=bon?C.distance:C.loin;await J.anime(.28,k=>{this.etirer(this.jet,this.dir(a),mel(C.long_base,D,k));this.jet[0].alpha=.7+.3*k;this.jet[1].alpha=1});
    if(bon){const x=this.ombre.x,y=this.ombre.y;Sons.bruit('gros_coup',.5);G.choc=1;const[X,Y]=G.pos([x,y]);G.gerbe(X,Y,'star_08',0xb9a4ff,{nb:34,force:1.3,g:.4});G.gerbe(X,Y,'light_01',0x8fe6ff,{nb:14,force:.7,g:0});await J.anime(.5,k=>{this.ombre.alpha=1-k;this.ombre.scale.set(this.ombre.scale.x*(1+.012));this.halo.visible=k<.4});if(G.qui)G.geste(G.qui,'Cheer',{fois:1});Sons.bruit('niveau',.5);await pause(700);p.e.remove();this.etirer(this.jet,0,10,0);
      if(this.k+1>=C.niveaux.length)return true;this.k++;this.i=0;this.ap.x=C.rapporteur.ou[0];this.ap.y=C.rapporteur.ou[1];this.ap.r=0;this.bouger();this.regler(0);this.poserCible();await G.parler(this.n.dit||C.suite);G.dire(this.n.accueil||C.accueil);return false}
    Sons.bruit('rate',.5);await pause(700);const autre=a===180-this.cible,place=this.enPlace();await G.parler(autre?C.dit_autre:place?C.dit_rate:C.dit_hasard,{a});p.e.remove();await J.anime(.3,k=>{for(const s of this.jet)s.alpha=(1-k)*.6});this.etirer(this.jet,0,10,0);
    // il change de place : on ne tombe pas dessus au hasard
    const x0=this.ombre.x,y0=this.ombre.y;this.i++;const[x,y]=this.point(this.dir(this.cible),C.distance);Sons.bruit('Ombre',.4);await J.anime(.7,k=>{const q=lisser(k);this.ombre.position.set(mel(x0,x,q),mel(y0,y,q)-Math.sin(k*Math.PI)*60);this.halo.position.copyFrom(this.ombre.position)});this.regler(0);G.dire(this.n.accueil||C.accueil);return false}
}
