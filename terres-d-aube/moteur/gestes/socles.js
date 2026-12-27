// Le dernier geste du Rite : les huit Pierres, de la plus petite à la plus grande. À chaque Pierre juste, la nuit s'éclaircit un peu.
// pierres : [nombre écrit, valeur, teinte]. Une Pierre posée trop tôt reste froide, et la dernière allumée s'éteint.
import {depot} from '../depot.js';
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {frac} from '../interface.js';
export class Socles{
  constructor(G,C){this.G=G;this.C=C;this.la=0;this.L=[];this.pris=null}
  async monter(){const G=this.G,C=this.C;this.jour=new T.Sprite(await T.Assets.load(depot(`peintures/duel/${C.decor}_aube${J.finesse}.webp`)));this.jour.width=1920;this.jour.height=1080;this.jour.alpha=0;G.monde.addChild(this.jour);for(const n of['sol','haut'])G.monde.addChild(this[n]=new T.Container());this.ordre=C.pierres.map((p,i)=>i).sort((a,b)=>C.pierres[a][1]-C.pierres[b][1]);
    this.S=C.socles.map(([x,y,h],i)=>{const g=new T.Sprite(J.eff.halo);g.anchor.set(.5);g.blendMode='add';g.position.set(x,y);g.width=h*2.4;g.height=h*1.2;g.tint=0xffe08a;g.alpha=0;this.sol.addChild(g);const s={i,x,y,h,g};s.et=G.plaquette(String(i+1),()=>[x,y+h*.62],'rang');s.pr=G.prise('Socle '+(i+1),()=>[x,y+h*.5,h*1.5,h*1.7],{clic:()=>{if(this.pris)this.poser(this.pris,s)}});s.pr.b.classList.add('nu');return s});
    const N=C.pierres.length;this.L=C.melange.map((p,j)=>{const[t,v,c]=C.pierres[p],x=C.plateau.x+(j-(N-1)/2)*C.plateau.pas,y=C.plateau.y,q={p,v,x,y,x0:x,y0:y,h:C.pierre,s:null,f:j};q.o=G.ombre(x,y-6,C.pierre*.9,C.pierre*.26,.6,this.haut);q.l=new T.Sprite(J.eff.halo);q.l.anchor.set(.5);q.l.blendMode='add';q.l.tint=+c;this.haut.addChild(q.l);q.e=G.objet('pierre_aube',x,y,C.pierre,{dans:this.haut});q.e.tint=+c;q.et=G.plaquette(/\//.test(t)?frac(...t.split('/')):`<b>${t}</b>`,()=>[q.x,q.y+q.h*.16],'pierre');
      q.pr=G.prise('Pierre '+t,()=>[q.x,q.y+q.h*.2,q.h*.95,q.h*1.3],{clic:()=>{if(!q.s)this.choisir(this.pris===q?null:q)},debut:()=>{if(q.s)return;G.montre?.remove();this.choisir(q);q.tient=true},bouge:(X,Y)=>{if(!q.tient)return;q.x=X;q.y=Y+q.h*.5;const s=this.pres(X,Y);for(const o of this.S)o.vu=o===s},fin:(X,Y,ok)=>{if(!q.tient)return;q.tient=false;for(const o of this.S)o.vu=false;const s=ok&&this.pres(X,Y);s?this.poser(q,s):this.rendre(q)}});return q});G.dire(C.accueil)}
  debut(){const q=this.L[0],s=this.S[0];this.G.main([q.x,q.y-50],[s.x,s.y-30])}
  pres(X,Y){let q=null,m=1e9;for(const s of this.S){const d=Math.hypot(s.x-X,s.y-s.h*.4-Y);if(d<m){m=d;q=s}}return m<190?q:null}
  choisir(q){this.pris?.pr.b.classList.remove('choisi');this.pris=q;if(q){q.pr.b.classList.add('choisi');Sons.bruit('clic',.35,1.2)}}
  rendre(q){this.aller(q,q.x0,q.y0,this.C.pierre)}
  aller(q,x,y,h,t=.3){const a=q.x,b=q.y,c=q.h;return J.anime(t,k=>{const u=lisser(k);q.x=mel(a,x,u);q.y=mel(b,y,u);q.h=mel(c,h,u)})}
  // Poser, c'est la réponse : la Pierre s'allume, ou elle reste froide.
  poser(q,s){this.choisir(null);if(q.s||s.q){this.rendre(q);return}this.essai=[q,s];this.G.verifier()}
  pas(s){const L=this.L.filter(q=>!q.s);if(!L.length)return;const i=L.indexOf(this.pris);this.choisir(L[(i+s+L.length)%L.length])}
  touche(e){const m=/^(?:Digit|Numpad)([1-8])$/.exec(e.code);if(m&&this.pris){this.poser(this.pris,this.S[m[1]-1]);return true}return false}
  pret(){return!!this.essai}
  maj(dt,t){const n=this.la/this.S.length,b=n*this.C.clarte;this.jour.alpha+=(b-this.jour.alpha)*Math.min(1,dt*1.6);for(const s of this.S){const c=s.q?.8:s.vu?.9:s.i==this.la?.34+.2*Math.sin(t*3):0;s.g.alpha+=(c-s.g.alpha)*Math.min(1,dt*6)}
    for(const q of this.L){const v=q.s?1:.35;q.e.position.set(q.x,q.y+(q.s?Math.sin(t*1.8+q.f)*5-6:0));q.e.scale.set(q.h/q.e.texture.height);q.l.position.set(q.x,q.y-q.h*.5);q.l.width=q.l.height=q.h*(q.s?3.1:1.9);q.l.alpha=v*(.62+.12*Math.sin(t*2.4+q.f));q.o.visible=!q.s&&!q.tient;q.o.position.set(q.x,q.y-6)}}
  async verifier(){const G=this.G,C=this.C,[q,s]=this.essai;this.essai=null;const h=s.h*C.sur_socle;await this.aller(q,s.x,s.y,h,.25);Sons.bruit('coup',.4,1.2);const juste=this.ordre[s.i]===q.p&&s.i===this.la;
    if(juste){q.s=s;s.q=q;this.la++;Sons.bruit('Cristal',.5,.7+this.la*.09);const[X,Y]=G.pos([s.x,s.y-h*.6]);G.gerbe(X,Y,'star_08',0xffe27a,{nb:16,force:.7,g:-.15});const f=new T.Sprite(J.eff.faisceau);f.anchor.set(.5,1);f.tint=q.e.tint;f.blendMode='add';f.position.set(s.x,s.y);f.width=h*1.3;f.height=900;this.sol.addChild(f);await J.anime(.9,k=>{f.alpha=Math.sin(k*Math.PI)*.75});f.destroy();
      if(this.la<this.S.length){const d=C.dits[this.la];if(d)await G.parler(d);return false}
      Sons.bruit('niveau',.7);G.choc=.7;for(const o of this.L){const[a,b]=G.pos([o.x,o.y-o.h*.5]);G.gerbe(a,b,'star_08',0xffe9a0,{nb:10,force:.9,g:-.2})}await pause(900);await G.parler(C.fini);return true}
    Sons.bruit('rate',.4,.8);const tot=s.i!==this.la;await pause(350);this.rendre(q);if(!tot&&this.la){const d=this.S[--this.la],p=d.q;d.q=null;p.s=null;await this.aller(p,p.x0,p.y0,C.pierre,.5)}await G.parler(tot?C.dit_place:C.dit_froide);return false}
}
