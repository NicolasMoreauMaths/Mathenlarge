// Les lieux du jeu, chargés quand on en a besoin : une peinture, un héros, ce qui y vit, et le cercle qui fait passer d'une époque à l'autre.
import * as T from '../lib/bibliotheques.js';import {Peintre} from './images.js';import {Troupe,cap} from './acteurs.js';import {Ecran} from './ecran.js';import {UI} from './interface.js';
const lisse=t=>t*t*(3-2*t);
export class Epoque{
  constructor(app,nom,C){this.nom=nom;this.C=C;this.P=new Peintre(app,nom,C.carte.cadre,C.nuit!==false);this.qui=C.qui||(nom=='aurore'||nom=='m_celeste'?'celeste':'nael');this.jour=1;this.maj_=[];this.P.com.uniforms.uEau=C.eau?1:0;this.P.com.uniforms.uDedans=C.interieur?1:0;this.gens=[];this.choses=[];this.points=[];this.bloque=[];this.P.com.uniforms.uJour=1;this.pas=C.plan.pas;this.G=C.plan.grille;this.murs=C.plan.murs;this.caches=C.plan.caches||[];this.r=C.plan.rayon}
  async charger(av){await this.P.fond(Ecran.telephone?'_l':'',av)}
  // --- où l'on marche --- la grille sert à chercher un chemin ; les rectangles (murs) arrêtent les pas, au millimètre.
  libre(x,y){const K=this.P.K,c=Math.floor((x-K.ouest)/this.pas),l=Math.floor((y-K.sud)/this.pas),q=this.r;if(this.G[l]?.[c]!=='1')return false;return!this.bloque.some(b=>b.on&&x>b.r[0]-q&&x<b.r[2]+q&&y>b.r[1]-q&&y<b.r[3]+q)}
  // Repousse le point hors des murs : un coin arrondi, et l'on glisse.
  pousser(x,y){const q=this.r;for(let n=0;n<3;n++){let touche=false;const un=(r,q)=>{const nx=Math.max(r[0],Math.min(r[2],x)),ny=Math.max(r[1],Math.min(r[3],y)),dx=x-nx,dy=y-ny,d=dx*dx+dy*dy;if(d>=q*q)return;touche=true;if(d>1e-8){const s=Math.sqrt(d);x=nx+dx/s*q;y=ny+dy/s*q}else{const g=x-r[0],h=r[2]-x,b=y-r[1],t=r[3]-y,m=Math.min(g,h,b,t);if(m==g)x=r[0]-q;else if(m==h)x=r[2]+q;else if(m==b)y=r[1]-q;else y=r[3]+q}};for(const r of this.murs)un(r,q);for(const b of this.bloque)if(b.on)un(b.r,q);if(!touche)break}return[x,y]}
  // Jusqu'où va un rayon de lumière avant de toucher un meuble
  rayon(x,y,a,L){const dx=Math.cos(a)||1e-9,dy=Math.sin(a)||1e-9;let m=L;for(const r of this.caches){let a0=(r[0]-x)/dx,a1=(r[2]-x)/dx,b0=(r[1]-y)/dy,b1=(r[3]-y)/dy;if(a0>a1)[a0,a1]=[a1,a0];if(b0>b1)[b0,b1]=[b1,b0];const e=Math.max(a0,b0),s=Math.min(a1,b1);if(e<=s&&e>0&&e<m)m=e}return m}
  vu(x0,y0,x,y){const d=Math.hypot(x-x0,y-y0);return this.rayon(x0,y0,Math.atan2(y-y0,x-x0),d)>=d-.05}
  // Le corps passe-t-il en ligne droite de a à b ? (distance exacte du trait à chaque meuble)
  ligne(a,b){const q=this.r*.94,dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy||1e-9;const gene=r=>{if(Math.max(a[0],b[0])<r[0]-q||Math.min(a[0],b[0])>r[2]+q||Math.max(a[1],b[1])<r[1]-q||Math.min(a[1],b[1])>r[3]+q)return false;
      let t0=0,t1=1;for(const[o,d,u,v]of[[a[0],dx,r[0],r[2]],[a[1],dy,r[1],r[3]]]){if(Math.abs(d)<1e-9){if(o<u||o>v){t0=2;break}continue}let e=(u-o)/d,f=(v-o)/d;if(e>f)[e,f]=[f,e];t0=Math.max(t0,e);t1=Math.min(t1,f)}if(t0<=t1)return true;
      for(const[x,y]of[a,b]){const X=x-Math.max(r[0],Math.min(r[2],x)),Y=y-Math.max(r[1],Math.min(r[3],y));if(X*X+Y*Y<q*q)return true}
      for(const x of[r[0],r[2]])for(const y of[r[1],r[3]]){const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/n)),X=a[0]+dx*t-x,Y=a[1]+dy*t-y;if(X*X+Y*Y<q*q)return true}return false};
    return!this.murs.some(gene)&&!this.bloque.some(o=>o.on&&gene(o.r))}
  chemin(a,b){if(this.ligne(a,b))return[b];const K=this.P.K,p=this.pas,l=this.G[0].length,h=this.G.length,C=(x,y)=>[Math.floor((x-K.ouest)/p),Math.floor((y-K.sud)/p)],M=(c,r)=>[K.ouest+(c+.5)*p,K.sud+(r+.5)*p];const g=new T.PF.Grid(l,h);for(let r=0;r<h;r++)for(let c=0;c<l;c++)if(!this.libre(...M(c,r)))g.setWalkableAt(c,r,false);
    const pres=(c,r)=>{let m=null,dm=1e9;for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++)if(g.isInside(c+i,r+j)&&g.isWalkableAt(c+i,r+j)&&i*i+j*j<dm){dm=i*i+j*j;m=[c+i,r+j]}return m};const s=pres(...C(...a)),e=pres(...C(...b));if(!s||!e)return[];
    const q=new T.PF.AStarFinder({diagonalMovement:T.PF.DiagonalMovement.OnlyWhenNoObstacles}).findPath(...s,...e,g).map(([c,r])=>M(c,r));if(!q.length)return[];if(this.libre(...b))q.push(b);const o=[];let i=0,ici=a;while(i<q.length){let j=q.length-1;while(j>i&&!this.ligne(ici,q[j]))j--;o.push(ici=q[j]);i=j+1}return o}
  teinte(x,y){const L=this.C.lumiere,p=L.pas||40,c=Math.max(0,Math.min(L.largeur-1,Math.floor(this.P.X(x)/p))),l=Math.max(0,Math.min(L.hauteur-1,Math.floor(this.P.Y(y)/p))),i=(l*L.largeur+c)*3,S=this.C.lumiere_soir,j=this.jour;return S&&j<1?[0,1,2].map(k=>L.t[i+k]*j+S.t[i+k]*(1-j)):L.t.slice(i,i+3)}
  // Un objet peint posé dans le lieu. pied : le point de l'image qui touche le sol (0 à 1).
  async objet(f,x,y,haut,{pied=.94,sol=false,visible=true}={}){const t=await T.Assets.load(f);const m=this.P.image(t);const l=haut*t.source.pixelWidth/t.source.pixelHeight,k=this.P.k;const o={m,x,y,haut,l,pied,poser(x,y){o.x=x;o.y=y;m.u.uRect.set([this.X(x)-l*k/2,this.Y(y)-haut*k*pied,l*k,haut*k])}};o.X=x=>this.P.X(x);o.Y=y=>this.P.Y(y);o.poser(x,y);m.u.uPied=sol?0:this.P.profondeur(y);m.zIndex=sol?1.5:100+(this.P.K.nord-y)*10;const c=this.teinte(x,y);m.u.uTeinte.set([c[0],c[1],c[2],1]);m.visible=visible;this.choses.push(o);return o}
}
export class Monde{
  constructor(app){this.app=app;this.E={};this.promis={};this.troupe=new Troupe();this.cam={x:0,y:0,z:1};this.elan=[0,0];this.fixe=null;this.dt=0}
  async preparer(D){await this.troupe.preparer(D);this.masque=new T.Graphics();this.anneau=new T.Graphics();this.app.stage.addChild(this.masque,this.anneau)}
  // Charge un lieu une seule fois. av(part de 0 à 1) suit l'avancée.
  charger(n,av=()=>{}){return this.promis[n]??=(async()=>{const C=await fetch(`contenu/lieux/${n}.json`).then(r=>r.json()),e=new Epoque(this.app,n,C);e.P.monde.visible=false;await e.charger(av);this.app.stage.addChild(this.masque,this.anneau);return this.E[n]=e})()}
  // Rend la mémoire d'un lieu où l'on ne va plus (surtout sur téléphone). Il se rechargera si l'on y revient.
  oublier(n){const e=this.E[n];if(!e||n==this.ici)return;e.vie?.detruire();for(const a of e.gens)a.mort=true;e.P.detruire();delete this.E[n];delete this.promis[n]}
  get e(){return this.E[this.ici]}get P(){return this.e.P}get heros(){return this.e?.heros}
  aller(n){for(const k in this.E)this.E[k].P.monde.visible=k==n;this.ici=n;this.saute=true;const c=this.e.qui=='celeste';UI.epoque=c?'usine':'zenith';document.body.dataset.epoque=UI.epoque}
  async acteur(ep,nom,x,y,o={}){this.troupe.P=this.E[ep].P;const a=await this.troupe.creer(nom,o);a.poser(x,y);a.ep=this.E[ep];a.px=x;a.py=y;this.E[ep].gens.push(a);return a}
  retirer(a){a.detruire();a.ep.gens=a.ep.gens.filter(b=>b!==a)}
  // Un acteur suit un chemin. Rend la main à l'arrivée.
  marcher(a,L,v=2.4,geste='Walking_A'){if(a===a.ep.heros){const R=[];let d=[a.x,a.y];for(const p of L){const V=a.ep.chemin(d,p);R.push(...(V.length?V:[p]));d=p}L=R}a.route=L.map(p=>[...p]);a.vitesse=v;a.geste=geste;return new Promise(r=>a.fini=r)}
  aHauteur(){return this.e.C.interieur?(Ecran.telephone?7.6:8.8)*(this.e.C.vue||1):this.large?(Ecran.telephone?11.4:13.6)*(this.large===true?1:this.large):Ecran.telephone?9.6:11.2} // mètres de sol visibles de haut en bas
  zoom(m){return Ecran.h/(m*this.P.k*this.P.s)}
  // cadre : {x,y,m} en mètres (m = hauteur visible, l = largeur visible), dx dy : décalage en part d'écran
  cadrer(c,vite=false){this.fixe=c;if(vite)this.saute=true}
  but(){const c=this.fixe,P=this.P;if(c){let z=c.l?Ecran.l/(c.l*P.k):this.zoom(c.m);if(c.m&&c.l)z=Math.min(z,this.zoom(c.m));return[P.X(c.x)-(c.dx||0)*Ecran.l/z,P.Y(c.y)-(c.dy||0)*Ecran.h/z,z]}const h=this.heros,z=this.zoom(this.aHauteur());return[P.X(h.x+this.elan[0]),P.Y(h.y+this.elan[1],.6),z]}
  // Le cercle : l'autre époque s'ouvre autour d'un point, au même endroit exactement.
  async passer(n,ou,{duree=1500,vise}={}){await this.charger(n);const A=this.e,B=this.E[n];if(A===B)return;B.P.monde.visible=true;const jumeau=A.P.K.ouest==B.P.K.ouest&&A.P.K.nord==B.P.K.nord&&!vise;if(jumeau)B.P.cadrer(this.cam.x,this.cam.y,this.cam.z);else{const i=this.ici,f=this.fixe;this.ici=n;this.fixe=vise===true?null:vise||null;B.vueFixe=this.but();this.fixe=f;this.ici=i;B.P.cadrer(...B.vueFixe)}const app=this.app;app.stage.setChildIndex(B.P.monde,app.stage.children.length-1);app.stage.addChild(this.masque);app.stage.addChild(this.anneau);B.P.monde.mask=this.masque;const[x,y]=ou||A.P.ecran(A.P.X(A.heros.x),A.P.Y(A.heros.y,.7)),R=Math.hypot(Math.max(x,Ecran.l-x),Math.max(y,Ecran.h-y))+30,t0=performance.now();this.double=[A,B];const c=B.qui=='nael'?0x2fe0ff:0xffd27a;
    document.body.classList.add('passage');await new Promise(r=>{const pas=()=>{const t=Math.min(1,(performance.now()-t0)/duree),k=lisse(t),q=k<.35?k*.5:.175+(k-.35)/.65*.825;const rr=R*q;this.masque.clear().circle(x,y,Math.max(1,rr)).fill(0xffffff);this.anneau.clear().circle(x,y,rr).stroke({width:5+10*(1-t),color:c,alpha:.95*(1-t*.6)}).circle(x,y,rr+9).stroke({width:22*(1-t)+2,color:c,alpha:.22*(1-t)});if(t<1)requestAnimationFrame(pas);else r()};pas()});
    B.P.monde.mask=null;this.masque.clear();this.anneau.clear();this.double=null;this.aller(n);if(B.vueFixe){this.fixe=vise===true?null:vise||null;[this.cam.x,this.cam.y,this.cam.z]=B.vueFixe;B.vueFixe=null}document.body.classList.remove('passage')}
  maj(dt){this.dt=dt;if(!this.ici)return;const E=this.double||[this.e];
    for(const e of E){e.P.com.uniforms.uTemps+=dt;const w=e.C.coupe!=null&&e.heros?.y>e.C.coupe,u=e.P.com.uniforms;if(e.C.coupe!=null)u.uJour=Math.max(0,Math.min(1,u.uJour+(w?-1:1)*dt*2.2));else{e.jour+=((e.soir?0:1)-e.jour)*Math.min(1,dt*(e.vite?99:.9));if(Math.abs(e.jour-(e.soir?0:1))<.002)e.jour=e.soir?0:1;u.uJour=e.C.nuit?e.jour:1}if(e.porte)e.porte.s.alpha=Math.min(e.porte.a,u.uJour);
      for(const a of e.gens){if(a.attend&&a.route){if(!a.fige)a.jouer(a.repos)}else if(a.route?.length){const[x,y]=a.route[0],dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy),p=a.vitesse*dt;if(d<=p){a.x=x;a.y=y;a.route.shift();if(!a.route.length){a.route=null;if(a!==e.heros||a.fini){a.jouer(a.repos)}const f=a.fini;a.fini=null;f?.()}}else{a.x+=dx/d*p;a.y+=dy/d*p;a.vise=cap(dx,dy)}if(a.route)a.jouer(a.geste)}
        const pas=Math.hypot(a.x-a.px,a.y-a.py);a.px=a.x;a.py=a.y;a.maj(dt,pas,e.qui=='celeste'&&!e.C.interieur?e.jour:0,a.lumiere||e.teinte(a.x,a.y))}
      for(const f of e.maj_)f(dt)}
    {const h=this.e.heros,q=1-Math.exp(-dt*2.6),L=this.regard||[0,0];for(const i of[0,1])this.elan[i]+=(L[i]-this.elan[i])*q}let[x,y,z]=this.but(),c=this.cam;const k=this.saute?1:1-Math.exp(-dt*(this.fixe?3.2:9));this.saute=false;c.x+=(x-c.x)*k;c.y+=(y-c.y)*k;c.z+=(z-c.z)*k;for(const e of E)e.vueFixe?e.P.cadrer(...e.vueFixe):e.P.cadrer(c.x,c.y,c.z);if(!this.double){c.x=this.P.vue.x;c.y=this.P.vue.y;c.z=Math.max(c.z,this.P.vue.z)}
    UI.placer(p=>this.P.ecran(this.P.X(p[0]),this.P.Y(p[1],p[2]||0)))}
}
