// Personnages et Familiers : des planches d'images animées sous 8 angles (persos/*.webp, réglées dans persos/persos.json).
import * as T from '../lib/bibliotheques.js';
export const cap=(vx,vy)=>(Math.round(Math.atan2(vx,-vy)/(Math.PI/4))+8)%8;
export class Troupe{
  constructor(){this.P=null;this.tex={}}
  async preparer(){this.D=await fetch('persos/persos.json').then(r=>r.json());this.ombre=await T.Assets.load('images/effets/halo.webp')}
  async planche(n){return this.tex[n]??=T.Assets.load(`persos/${n}.webp`)}
  async creer(n,{taille=1,fantome=0}={}){return new Acteur(this,n,await this.planche(n),taille,fantome)}
}
export class Acteur{
  constructor(tr,n,tex,taille,fantome){this.P=tr.P;this.nom=n;this.D=tr.D[n];this.e=this.P.k/tr.D.points_par_metre*this.D.echelle*taille;this.m=this.P.image(tex,fantome);this.o=this.P.image(tr.ombre);this.o.zIndex=1;this.o.u.uTeinte.set([.02,.03,.12,.6]);this.larg=(this.D.large||.5)*taille;
    this.x=this.y=this.z=0;this.dir=this.vise=0;this.repos=this.D.gestes.Idle?'Idle':Object.keys(this.D.gestes)[0];this.jouer(this.repos);this.t=Math.random()*2;this.tourne=0;this.visible=true}
  jouer(g){if(this.g===g||!this.D.gestes[g])return;this.g=g;this.t=0}
  // Joue un geste une fois, puis revient au repos.
  une(g){if(!this.D.gestes[g])return Promise.resolve();this.g=null;this.jouer(g);this.fige=true;return new Promise(r=>setTimeout(()=>{this.fige=false;this.jouer(this.repos);r()},this.D.gestes[g].duree*1000))}
  // Suit une direction de marche sans hésiter entre deux angles voisins.
  tourner(vx,vy){const a=Math.atan2(vx,-vy)/(Math.PI/4);let e=((a-this.vise)%8+12)%8-4;if(Math.abs(e)>.62)this.vise=(Math.round(a)+8)%8}
  vers(x,y){this.vise=cap(x-this.x,y-this.y)}
  detruire(){for(const m of[this.m,this.o]){const s=m.shader;m.destroy();s?.destroy()}this.mort=true}
  poser(x,y,z=0){this.x=x;this.y=y;this.z=z}
  // pas : longueur parcourue depuis la dernière image ; les pieds suivent la vitesse réelle.
  maj(dt,pas,jour,teinte){if(this.mort)return;const G=this.D.gestes[this.g],P=this.P;this.t+=G.metres?pas/G.metres*G.duree:dt;
    if(this.dir!==this.vise&&(this.tourne-=dt)<=0){const d=(this.vise-this.dir+8)%8;this.dir=(this.dir+(d<=4?1:7))%8;this.tourne=.045}
    const L=G.images[this.dir]||G.images[this.vise]||Object.values(G.images)[0],n=L.length,i=Math.floor(this.t/G.duree*n)%n,[cx,cy,w,h,ox,oy]=L[i],X=P.X(this.x),vole=this.D.vole?this.D.vole+.06*Math.sin((this.air=(this.air||Math.random()*6)+dt*2.4)):0,Y=P.Y(this.y,this.z+vole),e=this.e,u=this.m.u;
    u.uCadre.set([cx,cy,w,h]);u.uRect.set([X+ox*e,Y+oy*e,w*e,h*e]);u.uPied=P.profondeur(this.y);u.uTeinte.set([teinte[0],teinte[1],teinte[2],this.voile??1]);u.uEclat=this.eclat||0;this.m.zIndex=100+(P.K.nord-this.y)*10;this.tete=Y+oy*e;
    const s=this.larg*P.k,o=this.o.u,sol=P.Y(this.y,this.sol||0);o.uRect.set([X-s*(1+.35*jour),sol-s*.62-s*.2*jour,s*(2+.35*jour),s*1.2]);o.uPied=P.profondeur(this.y);this.m.visible=this.o.visible=this.visible}
}
