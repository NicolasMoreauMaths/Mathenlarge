// Personnages et Familiers : des planches d'images animées sous 8 ou 16 angles (persos/*.webp, réglées dans persos/persos.json).
import {depot} from './depot.js';
import * as T from '../lib/bibliotheques.js';
// Une direction se compte en huitièmes de tour (0 : face à nous, 2 : vers la droite…), avec des décimales.
export const cap=(vx,vy)=>(Math.atan2(vx,-vy)/(Math.PI/4)+8)%8;
const ecart=(a,b)=>((a-b)%8+12)%8-4;
export class Troupe{
  constructor(){this.P=null;this.tex={}}
  async preparer(D){this.D=D;this.ombre=await T.Assets.load('images/effets/halo.webp');for(const n in this.D)for(const g of Object.values(this.D[n].gestes||{}))g.angles=Object.keys(g.images).map(Number)}
  async planche(n){return this.tex[n]??=T.Assets.load(depot(`persos/${n}.webp`))}
  // Demande d'un coup toutes les planches d'un lieu, au lieu de les attendre l'une après l'autre.
  annoncer(L){for(const n of new Set(L)){const D=this.D[n];if(D)for(const p of[n,...Object.values(D.gestes).map(g=>g.planche)])if(p)this.planche(p).catch(()=>{})}}
  // La peinture est retenue tout de suite : un autre lieu peut se préparer pendant que la planche arrive.
  async creer(n,{taille=1,fantome=0}={}){const P=this.P;for(const g of Object.values(this.D[n].gestes))if(g.planche)g.tex=await this.planche(g.planche);return new Acteur({D:this.D,ombre:this.ombre,P},n,await this.planche(n),taille,fantome)}
}
export class Acteur{
  constructor(tr,n,tex,taille,fantome){this.tex=this.la=tex;this.P=tr.P;this.nom=n;this.D=tr.D[n];this.e=this.P.k/tr.D.points_par_metre*this.D.echelle*taille;this.m=this.P.image(tex,fantome);this.o=this.P.image(tr.ombre);this.o.zIndex=1;this.o.u.uTeinte.set([.02,.03,.12,.6]);this.larg=(this.D.large||.5)*taille;
    this.x=this.y=this.z=0;this.dir=this.vise=0;this.repos=this.D.gestes.Idle?'Idle':Object.keys(this.D.gestes)[0];this.jouer(this.repos);this.t=Math.random()*2;this.visible=true;this.haut=1}
  // Une foulée passe à l'autre sans repartir du premier pas ; se baisser ou se relever prend un court instant.
  jouer(g){const G=this.D.gestes[g];if(this.g===g||!G)return;const A=this.D.gestes[this.g];this.t=A?.metres&&G.metres?this.t/A.duree%1*G.duree:0;if(A&&!!A.bas!=!!G.bas)this.haut=G.bas?1.22:.8;this.g=g}
  // Joue un geste une fois, puis revient au repos.
  une(g){if(!this.D.gestes[g])return Promise.resolve();this.g=null;this.jouer(g);this.fige=true;return new Promise(r=>setTimeout(()=>{this.fige=false;this.jouer(this.repos);r()},this.D.gestes[g].duree*1000))}
  // Un Familier endormi redevient vivant : la pierre fond de bas en haut.
  eveiller(ms=1800){const t0=performance.now();return new Promise(r=>{const f=()=>{const k=Math.min(1,(performance.now()-t0)/ms);this.pierre=1-k;if(k<1&&!this.mort)requestAnimationFrame(f);else{this.pierre=0;r()}};f()})}
  tourner(vx,vy){this.vise=cap(vx,vy)}
  vers(x,y){this.vise=cap(x-this.x,y-this.y)}
  detruire(){for(const m of[this.m,this.o]){const s=m.shader;m.destroy();s?.destroy()}this.mort=true}
  poser(x,y,z=0){this.x=x;this.y=y;this.z=z}
  // Assis sur un meuble : z = hauteur du siège ; devant = la profondeur (y) qui compte, pour que le siège ne coupe pas le corps. lever() remet au sol.
  asseoir(x,y,z,devant){this.poser(x,y,z);this.sol=z;this.devant=devant}
  lever(){this.z=this.sol=0;this.devant=null}
  // pas : longueur parcourue depuis la dernière image ; les pieds suivent la vitesse réelle.
  maj(dt,pas,jour,teinte){if(this.mort)return;const G=this.D.gestes[this.g],P=this.P;dt*=this.rythme||1;if(this.pierre>0)dt=0;this.m.u.uPierre=this.pierre||0;this.t+=G.metres?Math.max(pas/G.metres,dt*.35)*G.duree:dt;
    // le corps tourne vite et sans à-coup ; l'angle dessiné ne change que s'il est nettement plus proche
    const e0=ecart(this.vise,this.dir);this.dir=(this.dir+e0*(1-Math.exp(-dt*16))+8)%8;let a=this.angle,m=a!=null&&G.images[a]?Math.abs(ecart(a,this.dir))-.08:9;for(const k of G.angles){const q=Math.abs(ecart(k,this.dir));if(q<m){m=q;a=k}}this.angle=a;
    this.haut+=(1-this.haut)*(1-Math.exp(-dt*14));
    const L=G.images[a],n=L.length,i=Math.floor(this.t/G.duree*n)%n,[cx,cy,w,h,ox,oy]=L[i],X=P.X(this.x),vole=this.D.vole?this.D.vole+.06*Math.sin((this.air=(this.air||Math.random()*6)+dt*2.4)):0,Y=P.Y(this.y,this.z+vole),yp=this.devant??this.y,e=this.e,H=this.haut,u=this.m.u;
    const tex=G.tex||this.tex;if(tex!==this.la){this.la=tex;this.m.shader.resources.uTex=tex.source;u.uAtlas.set([tex.source.pixelWidth,tex.source.pixelHeight])}
    u.uCadre.set([cx,cy,w,h]);u.uRect.set([X+ox*e,Y+oy*e*H,w*e,h*e*H]);u.uPied=this.ciel?0:P.profondeur(yp);u.uTeinte.set([teinte[0],teinte[1],teinte[2],this.voile??1]);u.uEclat=this.eclat||0;this.m.zIndex=this.ciel?4000:100+(P.K.nord-yp)*10;this.tete=Y+oy*e;
    const s=this.larg*P.k,o=this.o.u,sol=P.Y(this.y,this.sol||0);o.uRect.set([X-s*(1+.35*jour),sol-s*.62-s*.2*jour,s*(2+.35*jour),s*1.2]);o.uPied=P.profondeur(yp);o.uTeinte[3]=.6*(this.voile??1)*(this.ciel?.45:1);this.m.visible=this.o.visible=this.visible}
}
