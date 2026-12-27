// Les drones qui veillent : leurs lumières, leurs doutes, le bruit des pas, et ce qui arrive quand ils sont sûrs. Sert partout où Naël doit passer sans être vu.
import * as T from '../lib/bibliotheques.js';import {Lampe,Ronde} from './drones.js';import {Sons} from './sons.js';import {UI,$,attendre,hasard} from './interface.js';
export const COUL=[[.18,.88,1,.62],[1,.36,.76,.62]];
export class Veille{
  // D : { vue, bruit, voix } (contenu/infiltration.json)
  constructor(J,ep,D){this.J=J;this.ep=ep;this.D=D;this.L=[];this.active=false;this.bruyant=false;this.repere=false;this.abri=null;this.ronds=[];this.traces=[];this.tap=0;this.retour=null;this.vu=0}
  get h(){return this.ep.heros}
  // Un drone de plus. R : sa ronde ({points, vitesse, pause}) ou rien ; guette(d) : regarde-t-il en ce moment ? allume(d) : sa lampe est-elle allumée ?
  async ajouter(ou,R,i,{guette=()=>true,allume=()=>true}={}){const{M}=this.J,Z=this.ep,d=await M.acteur(Z.nom,'drone',...ou);d.z=.3;d.cap=-1.5;d.lumiere=[1,1,1.05];if(R)d.ronde=new Ronde(d,R);d.lampe=new Lampe(Z,this.D.vue,COUL[i%2]);d.halo=Z.P.lueur(M.troupe.ombre,0,0,Z.P.k*1.3,i%2?0xff5fc4:0x2fe0ff,.4);d.guette=guette;d.allume=allume;this.L.push(d);
    if(R)for(let j=1;j<R.points.length;j++){const[a,b]=[R.points[j-1],R.points[j]],r=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<=r;k+=.62){const s=Z.P.lueur(M.troupe.ombre,Z.P.X(a[0]+(b[0]-a[0])*k/r),Z.P.Y(a[1]+(b[1]-a[1])*k/r),Z.P.k*.3,i%2?0xff7fd0:0x6fe6ff,.55);s.zIndex=2;s.visible=false;this.traces.push(s)}}return d}
  retirer(){for(const d of this.L){d.oeil?.retirer();d.lampe.m.visible=false;d.halo.visible=false;this.J.M.retirer(d)}for(const s of this.traces)s.destroy();this.L=[];this.traces=[];this.active=false;$('#alerte').style.opacity=0}
  maj(dt){const J=this.J,Z=this.ep,h=this.h,V=this.D.vue,B=this.D.bruit;if(!h)return;
    for(const d of this.L){if(d.ronde){if(d.doute>.12)d.ronde.regarder(h,dt);else if(!this.repere)d.ronde.maj(dt)}d.lampe.maj(d,d.allume(d));d.halo.position.set(Z.P.X(d.x),Z.P.Y(d.y,d.z+.4+Math.sin(performance.now()/420+d.t)*.05))}
    for(const s of this.traces)s.visible=!!(this.tracesVues??this.bruyant);
    // Debout, on court et on s'entend.
    const court=!!(this.bruyant&&this.active&&J.libre&&!J.bas&&J.M.ici==Z.nom&&J.pas.vitesse>1.5);if(court&&(this.tap-=dt)<=0){this.tap=.3;Sons.bruit((this.pied=!this.pied)?'foulee1':'foulee2',.5,.94+Math.random()*.12);this.onde(h.x,h.y,B.rayon)}
    // Chaque drone doute avant d'être sûr : il s'arrête, tourne la tête, sa lumière rougit. Sorti de la lumière, on est oublié.
    const patience=1+.25*Math.max(0,Math.min(4,(this.fois||0)-2));this.vu=0;for(const d of this.L){if(d.ronde)d.alerte=court&&Math.hypot(d.x-h.x,d.y-h.y)<B.rayon?B.memoire:Math.max(0,(d.alerte||0)-dt);
      const v=this.active&&J.libre&&!this.repere&&d.guette(d)&&d.lampe.voit(d,h),pres=v?1.5-Math.min(1,Math.hypot(d.x-h.x,d.y-h.y)/V.loin)*.8:0;d.doute=Math.max(0,Math.min(1,(d.doute||0)+(v?dt/V.temps*pres/patience*(J.bas?V.accroupi:1):this.repere?0:d.alerte?(d.doute<.35?dt*1.6:-dt*.4):-dt*1.1)));d.lampe.teinter(d.doute);
      if(d.doute>.05&&!d.oeil){d.oeil=UI.etiquette('<b>?</b>',()=>[d.x,d.y,1.5],'doute');Sons.bruit('objet',.3,1.7)}else if(d.oeil&&d.doute<=.01){d.oeil.retirer();d.oeil=null}
      if(d.oeil){d.oeil.e.style.setProperty('--p',d.doute);if(d.doute>=1)d.oeil.e.firstElementChild.textContent='!'}this.vu=Math.max(this.vu,d.doute);if(d.doute>=1&&!this.repere)this.attraper(d)}
    $('#alerte').style.opacity=this.active?this.vu*.85:0;
    for(const o of this.ronds)if(o.visible){o.t+=dt/.55;if(o.t>=1)o.visible=false;o.scale.set(.3+(o.R-.3)*o.t);o.alpha=(1-o.t)*.8}}
  // Le bruit d'un pas : un cercle qui s'élargit au sol, jusqu'où il s'entend.
  onde(x,y,R){const P=this.ep.P;let o=this.ronds.find(o=>!o.visible);if(!o){o=new T.Graphics().ellipse(0,0,P.k,P.k*P.s).stroke({width:3,color:0xffb3dc});o.blendMode='add';o.zIndex=3;P.monde.addChild(o);this.ronds.push(o)}o.position.set(P.X(x),P.Y(y));o.R=R;o.t=0;o.visible=true}
  // Pris : on revient au dernier abri. Au-delà de deux fois de suite, les drones mettent un peu plus longtemps à être sûrs.
  async attraper(d){this.repere=true;this.fois=(this.fois||0)+1;const J=this.J,h=this.h;J.jouer(false);Sons.bruit('coup',.6,.7);h.vers(d.x,d.y);h.une('Hit_A');await attendre(500);await UI.dire('midi',hasard(this.D.voix));UI.fermerDialogue();await J.noir(true);h.poser(...this.abri);h.px=h.x;h.py=h.y;J.M.saute=true;for(const v of this.L){v.doute=0;if(v.ronde&&this.bruyant)v.ronde.loinDe(...this.abri)}$('#alerte').style.opacity=0;await attendre(250);await J.noir(false);this.repere=false;if(this.retour){const r=this.retour;this.retour=null;r()}else J.jouer(true)}
}
