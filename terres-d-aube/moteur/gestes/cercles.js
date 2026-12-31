// Les pierres d'écho du Col des Brumes : chaque pierre dit à quelle distance est quelqu'un, jamais dans quelle direction.
// L'élève ouvre un anneau de lumière autour de la pierre, comme un compas. L'anneau chasse la brume : on ne voit que ce qui est à cette distance.
// Deux anneaux se croisent en deux points ; une troisième pierre dit lequel est le bon. À la fin, une zone : assez près d'une pierre, assez loin d'une autre.
// Vu du ciel, tout droit : les distances sont vraies. Nombres et textes : contenu/gestes.json → cercles.
// manches : unite = les points de peinture d'une graduation ; pas = ce qu'elle vaut en mètres. Une pierre a sa place (ou) et sa distance (d, en graduations),
// ou bien un angle (vers) : elle est alors posée à d graduations du point cherché. cote : lequel des deux croisements est le bon. apres : la pierre se réveille plus tard.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr} from '../interface.js';
const TEINTE=[0x4fb4ff,0xff7fb0,0xffd24a],NOM=['bleue','rose','dorée'];
// Les deux points à la bonne distance de deux pierres.
export const croiser=(a,b,r,s)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>r+s||d<Math.abs(r-s)||!d)return[];const q=(r*r-s*s+d*d)/(2*d),h=Math.sqrt(Math.max(0,r*r-q*q)),u=[(b[0]-a[0])/d,(b[1]-a[1])/d],m=[a[0]+u[0]*q,a[1]+u[1]*q];return[[m[0]-u[1]*h,m[1]+u[0]*h],[m[0]+u[1]*h,m[1]-u[0]*h]]};
export const cible=(n,v)=>{if(v.zone)return null;if(v.ombres)return v.ombres[v.bonne].ou;const[a,b]=v.pierres;return croiser(a.ou,b.ou,a.d*n.unite,b.d*n.unite)[v.cote||0]};
export const places=(n,v)=>{const c=cible(n,v);return v.pierres.map(p=>p.ou||[c[0]+p.d*n.unite*Math.cos(p.vers*Math.PI/180),c[1]+p.d*n.unite*Math.sin(p.vers*Math.PI/180)])};
export class Cercles{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.P=[];this.etiq=[]}
  get n(){return this.C.manches[this.k]}get choix(){return this.n.choix[this.v%this.n.choix.length]}
  async monter(){const G=this.G;for(const n of['sol','brume','traits','dessus'])G.monde.addChild(this[n]=new T.Container());
    // la brume : un voile et des nappes qui glissent ; les anneaux la percent
    this.brume.filters=[new T.AlphaFilter({alpha:1})];const v=new T.Graphics().rect(-700,-500,3320,2080).fill({color:0xe9eff9,alpha:.8});this.brume.addChild(v);this.nappes=Array.from({length:34},(_,i)=>{const s=new T.Sprite(J.eff.fumee);s.anchor.set(.5);s.tint=i%3?0xffffff:0xc7d5ee;s.width=s.height=520+300*Math.random();s.x0=Math.random()*2300-190;s.y=Math.random()*1200-60;s.alpha=.34;s.f=Math.random()*9;this.brume.addChild(s);return s});
    this.trous=new T.Container();this.brume.addChild(this.trous);this.poser()}
  debut(){this.dire();this.montrer()}
  // La consigne du moment. Tant qu'une pierre dort : ouvrir les anneaux, puis les vérifier. Ensuite : poser la lanterne. {d0}, {d1}, {d2} : ce que disent les pierres.
  dire(){const n=this.n,P=this.P,dort=P.some(p=>p.dort);this.G.dire((dort?P.every(p=>p.dort||p.r)?n.accueil_pret:n.accueil:n.accueil2||n.accueil).replace(/\{d(\d)\}/g,(_,i)=>fr(P[i].d*n.pas)));this.G.montrer(dort?this.C.bouton_verif:this.C.bouton)}
  // Zélie peut être ici, ou là : un « ? » à chaque croisement.
  marquer(q){const l=()=>this.l,p=this.G.plaquette('?',()=>l()&&Math.hypot(l().x-q[0],l().y-q[1])<90?[-999,-999]:q,'doute');this.etiq.push(p)}
  montrer(){const p=this.P[0];this.G.main([p.x+this.n.unite*.8*Math.cos(p.a),p.y+this.n.unite*.8*Math.sin(p.a)],[p.x+this.n.unite*3*Math.cos(p.a),p.y+this.n.unite*3*Math.sin(p.a)])}
  effacer(){const G=this.G;for(const p of this.P)if(p.pr)G.retirerPrise(p.pr);if(this.l?.pr)G.retirerPrise(this.l.pr);for(const p of this.etiq)p.e.remove();G.plaques=G.plaques.filter(p=>!this.etiq.includes(p));this.etiq=[];for(const c of[this.sol,this.trous,this.traits,this.dessus])for(const e of c.removeChildren())e.destroy({children:true});this.P=[];this.l=null;this.choisi=null}
  poser(){const G=this.G,C=this.C,n=this.n,v=this.choix;this.effacer();this.vrai=cible(n,v);const L=places(n,v);
    for(const[i,o]of(v.ombres||[]).entries()){const s=G.objet(o.image,o.ou[0],o.ou[1]+o.haut*.42,o.haut,{dans:this.sol});s.tint=0x22315a;s.alpha=.95}
    if(v.gouffre){const[x,y]=v.gouffre;const g=new T.Graphics().ellipse(x,y,74,50).fill(0x5d7399).ellipse(x,y+6,62,40).fill(0x24304e).ellipse(x,y+12,46,28).fill(0x0c1226);this.dessus.addChild(g)}
    v.pierres.forEach((q,i)=>{const p={i,x:L[i][0],y:L[i][1],d:q.d,r:0,a:(q.angle??(L[i][0]>960?200:-20))*Math.PI/180,dort:!!q.apres,nom:q.nom,plus:q.plus};this.P.push(p);if(!p.dort)this.eveiller(p)});
    if(!this.P.some(p=>p.dort))this.lanterne();
    this.etiq.push(G.plaquette(`<b>1</b> graduation = <b>${n.pas} m</b>`,()=>C.legende,'papier legende'));G.jauge()}
  // La lanterne n'arrive que quand on peut s'en servir.
  lanterne(){const G=this.G,C=this.C,n=this.n,R=C.reserve,l=this.l={x:R[0],y:R[1],pose:false};l.g=new T.Sprite(J.eff.halo);l.g.anchor.set(.5);l.g.blendMode='add';l.g.tint=0xffc25a;l.g.width=l.g.height=260;this.dessus.addChild(l.g);l.o=G.ombre(l.x,l.y,96,34,.5,this.dessus);l.s=G.objet('lampe_mine',l.x,l.y,C.lanterne,{ay:.86,dans:this.dessus});
      l.pr=G.prise(C.nom_lanterne,()=>[l.x,l.y+34,130,170],{clic:()=>this.prendre(l),debut:()=>{G.montre?.remove();this.prendre(l);l.pose=true},bouge:(x,y)=>{[l.x,l.y]=this.aimant(x,y)},fin:(x,y,ok)=>{if(!ok||y>C.bas||y<40){l.pose=false;[l.x,l.y]=C.reserve}else{Sons.bruit('coup',.3,1.2);this.degager();if(!this.choix.zone&&this.P.some(p=>!p.r))G.dire(C.dit_ouvre);else this.dire()}G.jauge()}});this.etiq.push(G.plaquette(n.nom_lanterne||C.nom_lanterne,()=>l.pose?[-999,-999]:[l.x,l.y+44],'terre'))}
  // Une pierre s'éveille : sa lueur, ce qu'elle dit, et sa poignée pour ouvrir l'anneau.
  eveiller(p){const G=this.G,C=this.C;p.dort=false;p.trou=new T.Graphics();p.trou.blendMode='erase';this.trous.addChild(p.trou);p.g=new T.Graphics();this.traits.addChild(p.g);p.nb=new T.Container();this.traits.addChild(p.nb);for(let i=1;i<=(this.n.max||9);i++){const t=new T.Text({text:i,style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:34,fill:0xffffff,stroke:{color:0x2a1c10,width:9,join:'round'}}});t.anchor.set(.5);p.nb.addChild(t)}p.h=new T.Sprite(J.eff.halo);p.h.anchor.set(.5);p.h.blendMode='add';p.h.tint=TEINTE[p.i];p.h.width=p.h.height=230;p.h.position.set(p.x,p.y);this.traits.addChild(p.h);G.ombre(p.x,p.y+26,110,40,.5,this.dessus);p.s=G.objet('eclat_bleu',p.x,p.y+34,C.pierre,{dans:this.dessus});p.s.tint=[0xffffff,0xffa8d8,0xfff0a0][p.i];if(p.i)p.s.texture=G.im[['','eclat_rose','eclat_or'][p.i]]||p.s.texture;
    p.m=new T.Container();const b=new T.Graphics().circle(0,0,30).fill(0xffffff).stroke({width:7,color:TEINTE[p.i]}).moveTo(-13,0).lineTo(13,0).moveTo(6,-7).lineTo(13,0).lineTo(6,7).moveTo(-6,-7).lineTo(-13,0).lineTo(-6,7).stroke({width:5,color:0x3a2a1a,cap:'round',join:'round'});p.m.addChild(b);this.dessus.addChild(p.m);
    this.etiq.push(p.et=G.plaquette(`${p.nom?`<small>${p.nom}</small>`:''}${p.plus?p.plus+' ':''}<b>${p.d*this.n.pas} m</b>`,()=>[p.x,p.y+(p.y>720?-86:78)],'echo e'+p.i));
    p.pr=G.prise(`Ouvrir l'anneau de la pierre ${NOM[p.i]}`,()=>{const[x,y]=this.poignee(p);return[x,y+34,76,76]},{clic:()=>this.prendre(p),debut:()=>{G.montre?.remove();this.prendre(p)},bouge:(x,y)=>{p.a=Math.atan2(y-p.y,x-p.x);const r=Math.max(0,Math.round((Math.hypot(x-p.x,y-p.y)-46)/this.n.unite));this.ouvrir(p,Math.min(this.n.max||9,r))},fin:()=>{this.dire();G.jauge()}});this.dessiner(p)}
  // La lanterne posée ne cache jamais les graduations : la règle tourne un peu autour de sa pierre.
  degager(){const l=this.l;for(const p of this.P){if(p.dort||!p.r)continue;const b=Math.atan2(l.y-40-p.y,l.x-p.x),e=Math.atan2(Math.sin(p.a-b),Math.cos(p.a-b)),d=Math.hypot(l.x-p.x,l.y-p.y);if(d<40||d>p.r*this.n.unite+150||Math.abs(e)>.6)continue;const a=p.a,v=b+(e<0?-.7:.7);J.anime(.35,k=>{if(!p.g.destroyed){p.a=mel(a,v,lisser(k));this.dessiner(p)}})}}
  poignee(p){const r=p.r?p.r*this.n.unite+46:this.n.unite*.8;return[p.x+r*Math.cos(p.a),p.y+r*Math.sin(p.a)]}
  prendre(o){for(const p of[...this.P,this.l])p?.pr?.b.classList.toggle('choisi',p===o);this.choisi=o}
  ouvrir(p,r){if(r==p.r)return;p.r=r;p.eclat=1;Sons.bruit('clic',.35,.8+.09*r);this.dessiner(p);this.G.jauge()}
  // L'anneau, son rayon gradué, et le trou qu'il fait dans la brume.
  dessiner(p){p.nb.children.forEach((t,i)=>{t.visible=i<p.r;const d=(i+1)*this.n.unite,s=Math.cos(p.a)<0?-1:1;t.position.set(p.x+d*Math.cos(p.a)+s*40*Math.sin(p.a),p.y+d*Math.sin(p.a)-s*40*Math.cos(p.a))});const u=this.n.unite,r=p.r*u,c=TEINTE[p.i],g=p.g.clear(),t=p.trou.clear(),[x,y]=this.poignee(p);t.circle(p.x,p.y,86).fill({color:0xffffff,alpha:.8});if(r)for(const[w,a]of[[170,.08],[154,.1],[138,.12],[122,.14],[106,.18],[90,.22],[72,.3],[52,.5],[36,.8]])t.circle(p.x,p.y,r).stroke({width:w,color:0xffffff,alpha:a});
    if(r)g.circle(p.x,p.y,r).stroke({width:15,color:0x14204a,alpha:.28}).circle(p.x,p.y,r).stroke({width:8,color:c}).circle(p.x,p.y,r).stroke({width:2.5,color:0xffffff,alpha:.9});
    g.moveTo(p.x,p.y).lineTo(x,y).stroke({width:9,color:0x2a1c10,alpha:.85}).moveTo(p.x,p.y).lineTo(x,y).stroke({width:4,color:0xffffff});const nx=-Math.sin(p.a),ny=Math.cos(p.a);for(let i=1;i<=p.r;i++){const X=p.x+i*u*Math.cos(p.a),Y=p.y+i*u*Math.sin(p.a);g.moveTo(X-nx*17,Y-ny*17).lineTo(X+nx*17,Y+ny*17)}g.stroke({width:10,color:0x2a1c10,alpha:.85});for(let i=1;i<=p.r;i++){const X=p.x+i*u*Math.cos(p.a),Y=p.y+i*u*Math.sin(p.a);g.moveTo(X-nx*15,Y-ny*15).lineTo(X+nx*15,Y+ny*15)}g.stroke({width:5,color:0xffffff})}
  // La lanterne se cale sur une ombre, ou sur un croisement d'anneaux, quand elle en est tout près.
  aimant(x,y){const A=this.P.filter(p=>p.r&&!p.dort),L=(this.choix.ombres||[]).map(o=>o.ou);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)L.push(...croiser([A[i].x,A[i].y],[A[j].x,A[j].y],A[i].r*this.n.unite,A[j].r*this.n.unite));const q=this.choix.zone?null:L.map(p=>[Math.hypot(p[0]-x,p[1]-y),p]).sort((a,b)=>a[0]-b[0])[0];return q&&q[0]<this.C.aimant?[...q[1]]:[x,y]}
  pas(s){const p=this.choisi;if(p&&p!==this.l)this.ouvrir(p,Math.max(0,Math.min(this.n.max||9,p.r+s)));this.P.some(p=>p.dort)&&this.dire()}
  pret(){const V=this.P.filter(p=>!p.dort);return V.length>0&&(!!this.choix.zone||V.every(p=>p.r))&&(this.P.some(p=>p.dort)||!!this.l?.pose)}
  // Au clavier : 1, 2, 3 choisit une pierre (les flèches ouvrent l'anneau), L prend la lanterne (les flèches la déplacent).
  touche(e){const m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code),p=m&&this.P[m[1]-1];if(p&&!p.dort){this.G.montre?.remove();this.prendre(p);return true}const l=this.l;if(l&&e.key.toLowerCase()=='l'){this.prendre(l);if(!l.pose){l.pose=true;[l.x,l.y]=[960,520]}return true}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d&&l&&this.choisi===l){const q=e.shiftKey?6:26,X=Math.max(60,Math.min(1860,l.x+d[0]*q)),Y=Math.max(60,Math.min(this.C.bas,l.y+d[1]*q));[l.x,l.y]=[X,Y];return true}return false}
  maj(dt,t){for(const s of this.nappes){s.x=((s.x0+t*14+s.f*40+260)%2500)-260;s.rotation=Math.sin(t*.1+s.f)*.5}for(const p of this.P){if(p.dort)continue;p.eclat=Math.max(0,(p.eclat||0)-dt*3);p.h.alpha=.55+.15*Math.sin(t*2.4+p.i*2)+.5*p.eclat;p.g.alpha=1;const[x,y]=this.poignee(p);p.m.position.set(x,y);p.m.rotation=p.a;p.m.scale.set(p.r?1:1+.09*Math.sin(t*5))}
    const l=this.l;if(l){l.s.position.set(l.x,l.y);l.o.position.set(l.x,l.y+4);l.g.position.set(l.x,l.y-46);l.g.alpha=.6+.12*Math.sin(t*7)}}
  dist(p,q){return Math.hypot(p.x-q[0],p.y-q[1])/this.n.unite}
  async verifier(){const G=this.G,C=this.C,n=this.n,v=this.choix,V=this.P.filter(p=>!p.dort);G.dire('');this.prendre(null);
    // un anneau plus grand ou plus petit aide aussi à compter : c'est la lanterne qui répond. Seuls les deux premiers anneaux, sans lanterne, doivent être justes.
    const attend=this.P.some(p=>p.dort),faux=attend&&V.find(p=>p.r!=p.d);if(faux){Sons.bruit('rate',.5);faux.eclat=2;await pause(500);await G.parler(C.dit_rayon,{pierre:NOM[faux.i],a:fr(faux.r*n.pas),d:fr(faux.d*n.pas),pas:n.pas});this.dire();return false}
    // la troisième pierre se réveille : elle seule peut choisir entre les deux croisements
    const D=this.P.filter(p=>p.dort);if(D.length){const X=croiser([V[0].x,V[0].y],[V[1].x,V[1].y],V[0].r*n.unite,V[1].r*n.unite);for(const q of X){const[x,y]=G.pos(q);G.gerbe(x,y,'star_08',0xffe27a,{nb:16,force:.6});Sons.bruit('Cristal',.4,1.2);this.marquer(q);await pause(450)}await G.parler(n.reveil);for(const p of D){this.eveiller(p);p.eclat=2}this.lanterne();Sons.bruit('Cristal',.6,.8);this.dire();return false}
    const l=this.l,q=[l.x,l.y];if(v.zone){const mal=this.P.find(p=>v.zone[p.i]=='pres'?this.dist(p,q)>p.d-.05:this.dist(p,q)<p.d+.05);if(mal){Sons.bruit('rate',.5);mal.eclat=2;await pause(400);await G.parler(v.zone[mal.i]=='pres'?C.dit_loin:C.dit_pres,{nom:mal.nom,a:fr(Math.round(this.dist(mal,q)*n.pas)),d:fr(mal.d*n.pas)});return this.autre()}}
    else if(Math.hypot(q[0]-this.vrai[0],q[1]-this.vrai[1])>n.unite*.45){const mal=this.P.map(p=>[Math.abs(this.dist(p,q)-p.d),p]).sort((a,b)=>b[0]-a[0])[0][1];Sons.bruit('rate',.5);mal.eclat=2;await pause(400);await G.parler(C.dit_point,{pierre:NOM[mal.i],a:fr(Math.round(this.dist(mal,q)*n.pas)),d:fr(mal.d*n.pas)});return this.autre()}
    // trouvé : chaque anneau vient passer par la lanterne, et la brume s'ouvre autour d'elle
    if(!v.zone)for(const p of V)if(p.r!=p.d){this.ouvrir(p,p.d);await pause(350)}
    const t=new T.Graphics();t.blendMode='erase';this.trous.addChild(t);Sons.bruit('vent',.5);let vu=null;if(n.trouve){vu=G.plaquette(`<img src="${n.trouve}" alt="">`,()=>[q[0],q[1]-20],'medaille');this.etiq.push(vu)}const max=v.zone?2300:360;await J.anime(v.zone?2.4:1.1,k=>{t.clear();const r=max*lisser(k);for(let i=0;i<5;i++)t.circle(q[0],q[1],r+(4-i)*34).fill({color:0xffffff,alpha:.32});if(v.zone)for(const s of this.nappes)s.alpha=.34*(1-k)});G.bravo(...q);await pause(600);await G.parler(n.suite);
    if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await J.anime(.4,k=>this.traits.alpha=this.dessus.alpha=1-k);this.poser();this.traits.alpha=this.dessus.alpha=1;await G.parler(this.n.dit);this.dire();return false}
  // Après une erreur, l'écho revient avec d'autres nombres.
  async autre(){this.v++;await J.anime(.4,k=>this.traits.alpha=this.dessus.alpha=1-k);this.poser();this.traits.alpha=this.dessus.alpha=1;await this.G.parler(this.C.dit_autre);this.dire();return false}
}
