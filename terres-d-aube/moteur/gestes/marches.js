// L'escalier de glace : des graines de givre gravées d'une fraction. Plantée dans la neige, une graine fait pousser une marche qui a cette part de la hauteur du mur.
// On les plante de la plus petite marche à la plus grande, puis elles poussent pour de vrai : le Familier grimpe... ou se cogne et glisse.
// Nombres et textes : contenu/gestes.json → marches. vagues : plusieurs séries de graines ; après une erreur, la série change.
import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {frac} from '../interface.js';import * as T from '../../lib/bibliotheques.js';
export class Marches{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.pris=null}
  get serie(){const S=this.C.vagues[this.k].series;return S[this.v%S.length]}
  async monter(){const G=this.G,C=this.C;this.graines=[];this.trous=[];this.colonnes=new T.Container();G.monde.addChild(this.colonnes);this.sol=new T.Container();G.monde.addChild(this.sol);this.haut=new T.Container();G.monde.addChild(this.haut);
    // la corde tendue au sommet du mur : c'est là que se trouve « 1 »
    const[x0,x1]=C.corde,y=C.sol-C.mur,t=G.im.corde,h=20,l=t.width*h/t.height,n=Math.round((x1-x0)/l);this.fil=[];for(let i=0;i<n;i++){const s=new T.Sprite(t);s.anchor.set(0,.5);s.scale.set((x1-x0)/n/t.width,h/t.height);s.position.set(x0+i*(x1-x0)/n,y);this.colonnes.addChild(s);this.fil.push(s)}
    G.plaquette(C.dit_haut,()=>[x0-20+(C.decale_haut||0),y-6],'terre grand');
    this.fam=await G.acteur(J.equipe.find(f=>f.pv>0)?.id||J.equipe[0].id,'moi',C.familier.taille);this.fam.p=C.familier.ou;this.poser()}
  debut(){const g=this.graines[0],t=this.trous[0];this.G.main([g.x,g.y-60],[t.x,t.y-30])}
  poser(){const G=this.G,C=this.C,L=this.serie,n=L.length;for(const g of this.graines){G.retirerPrise(g.pr);g.s.destroy();g.o.destroy();g.pl.e.remove();G.plaques=G.plaques.filter(p=>p!==g.pl)}for(const t of this.trous){t.o.destroy();t.co?.destroy();t.re?.destroy();t.ma?.destroy();G.retirerPrise(t.pr)}
    const E=C.trous,w=(E.droite-E.gauche)/n;this.trous=L.map((_,i)=>{const x=E.gauche+w*(i+.5),o=G.ombre(x,C.sol,w*.62,34,.75,this.sol);o.tint=0x2b5b8c;const t={i,x,y:C.sol,w,o,g:null};t.pr=G.prise(C.nom_trou.replace('{n}',i+1),()=>[x,C.sol+46,w*.9,150],{clic:()=>{if(this.pris)this.planter(this.pris,t);else if(t.g)this.retirer(t.g)}});return t});
    const R=C.reserve,wr=Math.min(R.pas,(R.droite-R.gauche)/n),ordre=[...L.keys()];do ordre.sort(()=>Math.random()-.5);while(ordre.every((v,i)=>L[v][0]/L[v][1]<=(L[ordre[i+1]]?.[0]/L[ordre[i+1]]?.[1]||9)));
    this.graines=ordre.map((q,i)=>{const[a,b]=L[q],x=(R.gauche+R.droite)/2+(i-(n-1)/2)*wr,y=R.bas,o=G.ombre(x,y-4,110,26,.5,this.haut),s=G.objet('graine_givre',x,y,C.graine,{dans:this.haut}),g={a,b,v:a/b,x,y,x0:x,y0:y,s,o,t:null};g.pl=G.plaquette(frac(a,b),()=>[g.x,g.y-C.graine*.36],'graine');
      g.pr=G.prise(C.nom_graine.replace('{a}',a).replace('{b}',b),()=>[g.x,g.y+12,Math.min(wr,130),C.graine+30],{clic:()=>{if(g.t)return this.retirer(g);this.choisir(this.pris===g?null:g)},debut:()=>{G.montre?.remove();this.choisir(null);if(g.t){g.t.g=null;g.t=null}this.haut.addChild(g.s)},bouge:(X,Y)=>{g.x=X;g.y=Y+C.graine*.45;const m=this.proche(X,Y);for(const t of this.trous)this.eclairer(t,t===m)},fin:(X,Y,ok)=>{const m=ok&&this.proche(X,Y);for(const t of this.trous)this.eclairer(t,false);m?this.planter(g,m):this.retirer(g)}});return g});this.G.jauge?.()}
  eclairer(t,on){t.o.tint=on?0xffe08a:0x2b5b8c;t.o.alpha=on?1:.75}
  proche(X,Y){if(Y<this.C.sol-330||Y>this.C.sol+120)return null;let m=null,d=1e9;for(const t of this.trous){const q=Math.abs(t.x-X);if(q<d){d=q;m=t}}return d<this.trous[0].w*.75?m:null}
  choisir(g){this.pris?.pr.b.classList.remove('choisi');this.pris=g;if(g){g.pr.b.classList.add('choisi');Sons.bruit('clic',.35,1.2);const t=this.trous.find(t=>!t.g);if(t)this.eclairer(t,true)}else for(const t of this.trous)this.eclairer(t,false)}
  planter(g,t){this.choisir(null);if(t.g&&t.g!==g)this.retirer(t.g);if(g.t)g.t.g=null;t.g=g;g.t=t;this.aller(g,t.x,t.y+10);Sons.bruit('Cristal',.4,1+t.i*.1);const[x,y]=this.G.pos([t.x,t.y]);this.G.gerbe(x,y,'halo',0xffffff,{nb:6,force:.25,taille:.5,vie:.5})}
  retirer(g){this.choisir(null);if(g.t){g.t.g=null;g.t=null}this.aller(g,g.x0,g.y0)}
  aller(g,x,y,d=.22){const a=g.x,b=g.y;return J.anime(d,k=>{const q=lisser(k);g.x=mel(a,x,q);g.y=mel(b,y,q)})}
  pas(){}
  // Au clavier : 1, 2, 3… prend une graine et la plante dans le premier trou libre ; Retour arrière reprend la dernière.
  touche(e){const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code),g=m&&this.graines[m[1]-1];if(g){this.G.montre?.remove();const t=this.trous.find(t=>!t.g);g.t?this.retirer(g):t&&this.planter(g,t);return true}if(e.key=='Backspace'){const t=[...this.trous].reverse().find(t=>t.g);if(t)this.retirer(t.g);return true}return false}
  pret(){return this.trous.length>0&&this.trous.every(t=>t.g)}
  maj(dt,t){for(const g of this.graines){g.s.position.set(g.x,g.y);g.o.position.set(g.x,g.y-4);g.o.visible=!g.cache;g.s.rotation=this.pris===g?Math.sin(t*9)*.05:0}}
  // Une marche sort de la neige, jusqu'à sa vraie hauteur.
  async pousser(t){const C=this.C,tex=this.G.im.colonne_glace,s=new T.Sprite(tex),w=t.w*1.0,k=w/tex.width,H=t.g.v*C.mur,ma=t.ma=new T.Graphics().rect(t.x-w,C.sol-C.mur*2,w*2,C.mur*2+6).fill(0xffffff);s.anchor.set(.5,0);s.scale.set(k,Math.max(k,H*1.04/tex.height));s.x=t.x;s.mask=ma;const re=t.re=new T.Graphics();for(let q=1;q<=Math.max(t.g.b,t.g.a);q++){const y=C.sol-q*C.mur/t.g.b;re.moveTo(t.x-w*.46,y).lineTo(t.x+w*.46,y).stroke({width:q==t.g.a?0:4,color:q<t.g.a?0x2b6cb0:0xffffff,alpha:q<t.g.a?.75:.8})}re.moveTo(t.x-w*.46,C.sol).lineTo(t.x-w*.46,C.sol-C.mur).moveTo(t.x+w*.46,C.sol).lineTo(t.x+w*.46,C.sol-C.mur).stroke({width:3,color:0xffffff,alpha:.4});re.alpha=0;J.anime(.4,q=>{if(!re.destroyed)re.alpha=q});this.colonnes.addChild(ma,s,re);t.co=s;t.H=H;t.g.cache=true;t.g.s.visible=false;Sons.bruit('charge',.3,1.5-t.g.v*.6);const g=t.g,y0=g.y;await J.anime(.35+t.g.v*.55,q=>{const e=1-(1-q)**3;s.y=C.sol-H*e;g.y=mel(y0,C.sol-H+C.graine*.9,e)});Sons.bruit('coup',.3,1.2);const[x,y]=this.G.pos([t.x,C.sol]);this.G.gerbe(x,y,'halo',0xffffff,{nb:8,force:.3,taille:.6,vie:.5})}
  async sauter(x,y,h=90,d=.42){const f=this.fam,[a,b]=f.p;this.G.geste(f,'Jump',{fois:1});Sons.bruit('clic',.3,1.4);await J.anime(d,k=>{f.p=[mel(a,x,k),mel(b,y,k)-Math.sin(k*Math.PI)*h];this.G.placerPrises();[f.x0,f.y0]=this.G.pos(f.p)})}
  async verifier(){const G=this.G,C=this.C,L=this.trous;G.dire('');for(const t of L){await this.pousser(t);await pause(60)}await pause(350);
    let i=0,avant=0,ok=true;for(const t of L){if(t.H<=avant+1){ok=false;break}await this.sauter(t.x,C.sol-t.H,70);avant=t.H;i++;await pause(90)}
    if(ok){await this.sauter(C.sommet[0],C.sommet[1],120,.6);G.bravo(...C.sommet);await pause(600);if(this.k+1>=C.vagues.length)return true;await G.parler(C.vagues[this.k].suite);this.k++;this.v=0;await this.fondre();await this.revenir();G.dire(C.vagues[this.k].accueil||C.accueil);return false}
    // La marche suivante est plus basse : il part trop fort, glisse, et retombe dans la neige.
    const t=L[i],p=L[i-1];Sons.bruit('rate',.5);await this.sauter(t.x,C.sol-t.H,40,.3);J.anime(.5,k=>this.fam.s&&(this.fam.s.rotation=k*6.28)).then(()=>this.fam.s&&(this.fam.s.rotation=0));await this.sauter(Math.min(C.trous.droite+120,t.x+t.w*1.2),C.sol+30,160,.55);Sons.bruit('coup',.5,.8);const[x,y]=G.pos(this.fam.p);G.gerbe(x,y,'halo',0xffffff,{nb:22,force:.6,taille:1,vie:.7});await pause(500);
    const plus={a:p.g.a,b:p.g.b,c:t.g.a,d:t.g.b},dire=x=>G.parler(x,plus);await dire(p.g.a==t.g.a?C.dit_meme_haut:p.g.b==t.g.b?C.dit_meme_bas:(p.g.v-1)*(t.g.v-1)<=0&&(p.g.v>1||t.g.v>1)?C.dit_un:C.dit_faux);await this.fondre();this.v++;await this.revenir();await G.parler(C.dit_autre);G.dire(C.vagues[this.k].accueil||C.accueil);return false}
  async fondre(){Sons.bruit('herbe',.4,.6);const L=this.trous.filter(t=>t.co);await J.anime(.6,k=>{for(const t of L){t.co.y=this.C.sol-t.H*(1-k*k);t.co.alpha=1-k*.4;t.re.alpha=1-k}})}
  async revenir(){const f=this.fam;f.p=[...this.C.familier.ou];[f.x0,f.y0]=this.G.pos(f.p);this.poser()}
}
