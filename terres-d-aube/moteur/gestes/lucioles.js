// La danse des lucioles : elles dessinent une figure, puis la suivante, puis la suivante. On regarde ce qui s'ajoute à chaque fois.
// D'abord l'élève pose les lucioles de la figure 4, une par une. Ensuite il prévoit combien il en faut pour une figure bien plus loin, qu'on ne peut plus dessiner à la main :
// il ouvre des lanternes (10 lucioles) et des lucioles seules, et la figure se dessine pour de vrai. S'il en manque, il reste des trous. S'il y en a trop, elles s'en vont.
// Nombres et textes : contenu/gestes.json → lucioles. manches : motif (voir MOTIFS), loin = les figures lointaines possibles (après une erreur, on passe à la suivante).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {Ecran} from '../ecran.js';
const file=n=>Array.from({length:n},(_,i)=>i);
export const MOTIFS={ // la figure numéro n : la liste de ses points, sur un quadrillage
  echelle:n=>file(n+1).flatMap(i=>[[i,0],[i,1]]),
  croix:n=>[[0,0],...file(n).flatMap(i=>[[i+1,0],[-i-1,0],[0,i+1],[0,-i-1]])],
  carre:n=>file(n).flatMap(i=>file(n).map(j=>[i,j])),
  coin:n=>[[0,0],...file(n).flatMap(i=>[[i+1,0],[0,i+1]])]};
const bornes=P=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)]};
export class Lucioles{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.phase=0;this.L=[];this.etiq=[];this.pr=[]}
  get n(){return this.C.manches[this.k]}get loin(){return this.n.loin[this.v%this.n.loin.length]}get m(){return MOTIFS[this.n.motif]}
  async monter(){this.G.monde.addChild(new T.Graphics().rect(-700,-500,3320,2080).fill({color:0x060d2a,alpha:.34}));for(const n of['points','vol'])this.G.monde.addChild(this[n]=new T.Container());this.vol.blendMode='add';this.dessiner4()}
  debut(){if(!this.phase){const p=this.cases?.find(c=>!c.l);if(p)this.G.main([p.x+120,p.y+160],[p.x,p.y])}}
  // Une luciole : un cœur, un halo, et l'envie de se poser quelque part.
  luciole(x,y,but,e=1){const g=new T.Sprite(J.eff.halo),c=new T.Sprite(J.eff.star_08);for(const s of[g,c]){s.anchor.set(.5);s.blendMode='add'}g.tint=0xffd84a;c.tint=0xfff6c0;this.vol.addChild(g,c);const l={g,c,x,y,but,e,f:Math.random()*9,vit:.7+Math.random()*.6};this.L.push(l);return l}
  oter(l){l.g.destroy();l.c.destroy();this.L=this.L.filter(x=>x!==l)}
  vider(){const G=this.G;for(const l of[...this.L])this.oter(l);for(const p of this.pr)G.retirerPrise(p);this.pr=[];for(const p of this.etiq)p.e.remove();G.plaques=G.plaques.filter(p=>!this.etiq.includes(p));this.etiq=[];for(const e of this.points.removeChildren())e.destroy();this.cases=null}
  // Pose une figure : centre, écart entre deux points.
  figure(n,[cx,cy],e,naitre=true){const P=this.m(n),[a,b,c,d]=bornes(P),pts=P.map(([i,j])=>[cx+(i-(a+b)/2)*e,cy+(j-(c+d)/2)*e]);if(naitre)for(const p of pts)this.luciole(cx+(Math.random()-.5)*300,cy+380+Math.random()*200,p,e/46);return pts}
  nommer(n,x,y,cl=''){const p=this.G.plaquette(`figure <b>${n}</b>`,()=>[x,y],'terre '+cl);this.etiq.push(p);return p}
  // Premier temps : trois figures dansent, la quatrième attend.
  dessiner4(){const G=this.G,C=this.C,n=this.n;this.phase=0;this.vider();G.z.dataset.phase='pose';const X=C.figures;for(const i of[1,2,3]){this.figure(i,X[i-1],n.ecart);this.nommer(i,X[i-1][0],C.nom_y)}
    const[cx,cy]=X[3],G4=C.ecarts?.[n.motif]||n.ecart,n4=C.nom4||[cx,C.nom_y];this.nommer(4,...n4,'vif');const P=this.m(4),[a,b,c,d]=bornes(P),bon=new Set(P.map(p=>p+'')),m=n.marge??1;this.cases=[];for(let i=a-m;i<=b+m;i++)for(let j=c-m;j<=d+m;j++){const x=cx+(i-(a+b)/2)*G4,y=cy+(j-(c+d)/2)*G4,s=new T.Graphics().circle(0,0,7).fill({color:0xbfe6ff,alpha:.5});s.position.set(x,y);this.points.addChild(s);const q={x,y,s,bon:bon.has([i,j]+''),l:null};this.cases.push(q)}
    // on touche un point : une luciole s'y pose ; on le retouche : elle repart. On peut aussi peindre en glissant.
    const E=G4,w=(b-a+2*m+1)*E,h=(d-c+2*m+1)*E;const pres=(x,y,k)=>this.cases.find(o=>Math.abs(o.x-x)<E*k&&Math.abs(o.y-y)<E*k);if(Ecran.telephone)this.pr.push(G.prise('Les points de la figure 4',()=>[cx,cy+h/2,w,h],{clic:e=>{const r=pres(...G.inverse(Ecran.point(e)),.5);if(r)this.basculer(r)},bouge:(x,y)=>{const r=pres(x,y,.42);if(r&&!r.l)this.basculer(r)}}));else for(const q of this.cases)this.pr.push(G.prise('Un point de la figure 4',()=>[q.x,q.y+E/2,E,E],{clic:()=>this.basculer(q),bouge:(x,y)=>{const r=this.cases.find(o=>Math.abs(o.x-x)<E*.45&&Math.abs(o.y-y)<E*.45);if(r&&!r.l)this.basculer(r)}}));
    this.compte=G.plaquette('',()=>C.nom4?[n4[0]+C.apres4,n4[1]]:[cx,C.nom_y+72],'compteur');this.etiq.push(this.compte);this.compter();G.montrer(C.bouton);G.jauge()}
  basculer(q){this.G.montre?.remove();if(q.l){const l=q.l;q.l=null;l.but=[l.x+(Math.random()-.5)*500,-160];l.fuit=true;Sons.bruit('clic',.3,.8)}else{q.l=this.luciole(q.x+(Math.random()-.5)*160,q.y+260,[q.x,q.y],(C4=>C4||this.n.ecart)(this.C.ecarts?.[this.n.motif])/46);Sons.bruit('Cristal',.22,1.3+Math.random()*.4)}this.compter();this.G.jauge()}
  compter(){const n=this.phase?this.total:this.cases.filter(c=>c.l).length;this.compte.e.innerHTML=`<b>${n}</b> luciole${n>1?'s':''}`}
  // Second temps : la figure lointaine. Les quatre premières restent en haut, en petit.
  dessinerLoin(){const G=this.G,C=this.C,n=this.n;this.phase=1;this.vider();G.z.dataset.phase='loin';this.total=0;const X=C.petites;for(const i of[1,2,3,4]){this.figure(i,X[i-1],n.petit||22);this.nommer(i,X[i-1][0],C.petit_nom_y,'petite')}
    const N=this.m(this.loin),[a,b,c,d]=bornes(N),e=Math.min(46,C.grand[2]/Math.max(1,b-a),C.grand[3]/Math.max(1,d-c));this.places=this.figure(this.loin,C.grand,e,false);this.e=e;this.places.sort((p,q)=>Math.hypot(p[0]-C.grand[0],p[1]-C.grand[1])-Math.hypot(q[0]-C.grand[0],q[1]-C.grand[1]));this.essaim=[];
    this.compte=G.plaquette('',()=>C.compte_ou,'compteur');this.etiq.push(this.compte);this.compter();this.etiq.push(G.plaquette(`Pour la figure <b>${this.loin}</b>`,()=>[C.compte_ou[0],C.compte_ou[1]-70],'terre vif'));
    for(const r of C.reserves){const s=r.n>1?G.objet('lampe_mine',r.ou[0],r.ou[1],r.haut,{dans:this.points}):null;if(s){for(let i=0;i<r.n;i++)this.luciole(r.ou[0],r.ou[1]-60,[r.ou[0]+Math.cos(i*2.4)*26*Math.sqrt(i/10),r.ou[1]-r.haut*.3+Math.sin(i*2.4)*30*Math.sqrt(i/10)],.42)}else this.luciole(...r.ou,[r.ou[0],r.ou[1]-46],1.5);this.etiq.push(G.plaquette(r.nom,()=>[r.ou[0],r.ou[1]+30],'terre'));
      let ox=0;this.pr.push(G.prise(r.dit,()=>[r.ou[0],r.ou[1]+10,150,r.haut+20],{clic:()=>this.ajouter(r.n,r.ou),debut:()=>{ox=0},bouge:()=>{},fin:(x,y)=>{if(y<r.ou[1]-140)this.ajouter(r.n,r.ou)}}))}
    this.pr.push(G.prise(C.rendre,()=>[C.grand[0],C.grand[1]+150,C.grand[2]*.8,300],{clic:()=>this.ajouter(this.total>=10?-10:-1)}));G.montrer(C.bouton2);G.jauge()}
  ajouter(k,de){const C=this.C;this.G.montre?.remove();if(k>0){k=Math.min(k,C.max-this.total);for(let i=0;i<k;i++){const l=this.luciole(de[0],de[1]-60,null,Math.max(.5,this.e/46));l.tour=Math.random()*6.28;l.rayon=60+Math.random()*C.grand[3]*.42;this.essaim.push(l)}}else for(let i=0;i<-k&&this.essaim.length;i++){const l=this.essaim.pop();l.but=[l.x+(Math.random()-.5)*600,-200];l.fuit=true}this.total=this.essaim.length;Sons.bruit('Cristal',.3,k>0?1+this.total/120:.8);this.compter();this.G.jauge()}
  pas(s){if(this.phase)this.ajouter(s,this.C.reserves.at(-1).ou)}
  touche(e){if(!this.phase)return false;if(e.key=='1'||e.code=='Digit1'||e.code=='Numpad1'){this.ajouter(10,this.C.reserves[0].ou);return true}if(e.code=='Digit2'||e.code=='Numpad2'){this.ajouter(1,this.C.reserves.at(-1).ou);return true}if(e.key=='Backspace'){this.ajouter(this.total>=10?-10:-1);return true}return false}
  pret(){return this.phase?this.total>0:!!this.cases?.some(c=>c.l)}
  maj(dt,t){const C=this.C;for(const l of[...this.L]){let[x,y]=l.but||[l.x,l.y];if(!l.but&&l.tour!==undefined){l.tour+=dt*l.vit;x=C.grand[0]+Math.cos(l.tour)*l.rayon*1.5+Math.sin(t*1.3+l.f)*30;y=C.grand[1]+Math.sin(l.tour*1.3)*l.rayon*.8+Math.cos(t*1.7+l.f)*24}const k=Math.min(1,dt*(l.fuit?1.6:3.2)*l.vit);l.x+=(x-l.x)*k;l.y+=(y-l.y)*k;if(l.fuit&&l.y<-120){this.oter(l);continue}const q=1+.16*Math.sin(t*4*l.vit+l.f),u=l.x+Math.sin(t*2.2+l.f)*1.6,w=l.y+Math.cos(t*2.7+l.f)*1.6;l.g.position.set(u,w);l.c.position.set(u,w);l.g.width=l.g.height=(12+38*l.e)*q;l.c.width=l.c.height=8+22*l.e;l.g.alpha=.85;}
    if(this.cases)for(const c of this.cases)c.s.alpha=c.l?0:.7+.3*Math.sin(t*2+c.x*.02)}
  async verifier(){const G=this.G,C=this.C,n=this.n;G.dire('');if(!this.phase){const trop=this.cases.filter(c=>c.l&&!c.bon),manque=this.cases.filter(c=>!c.l&&c.bon);if(trop.length||manque.length){Sons.bruit('rate',.5);for(const c of trop){const l=c.l;c.l=null;l.but=[l.x+(Math.random()-.5)*500,-160];l.fuit=true}await pause(900);this.compter();await G.parler(trop.length?C.dit_trop4:C.dit_manque4);G.dire(n.accueil);return false}
      G.bravo(...C.figures[3]);await pause(900);await G.parler(n.suite4);this.dessinerLoin();await G.parler(n.dit_loin,{loin:this.loin});G.dire(n.accueil_loin.replace('{loin}',this.loin));return false}
    // Elles prennent leur place, du centre vers le bord.
    const N=this.places.length,E=this.essaim;for(const[i,l]of E.entries())if(i<N){l.but=this.places[i];l.vit=1.5;if(i%6==0){Sons.bruit('Cristal',.18,.9+i/N);await pause(90)}}else{l.but=[C.grand[0]+(i%2?1:-1)*(700+Math.random()*300),200+Math.random()*300]}
    let R=[];if(E.length<N)R=this.places.slice(E.length).map(p=>{const s=new T.Graphics().circle(0,0,Math.max(6,this.e*.28)).stroke({width:3,color:0xff9a8a,alpha:.9});s.position.set(...p);this.points.addChild(s);return s});await pause(1300);
    if(E.length==N){G.bravo(...C.grand);await pause(900);await G.parler(n.suite,{loin:this.loin,n:N});if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;this.dessiner4();await G.parler(this.n.dit);G.dire(this.n.accueil);return false}
    Sons.bruit('rate',.5);await G.parler(E.length<N?C.dit_peu:C.dit_trop,{n:E.length,loin:this.loin});this.v++;this.dessinerLoin();await G.parler(C.dit_autre,{loin:this.loin});G.dire(n.accueil_loin.replace('{loin}',this.loin));return false}
}
