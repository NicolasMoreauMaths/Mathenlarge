// L'Habitante : un champ de fleurs à arroser, une dose d'eau par fleur, avec des récipients de 100, 10 et 1.
// La perche coupe le champ en deux morceaux faciles à compter ; composer la bonne quantité d'eau, c'est écrire le nombre.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Champ{
  constructor(G,C){this.G=G;this.C=C;this.coupe=0;this.nb=C.recipients.map(()=>0);this.total=C.rangees*C.colonnes+C.pots.length;
    // du plan du champ (colonne, rangée) à la peinture : la perspective passe par les quatre coins
    const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=C.coins,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D,M=[x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h];
    this.ou=(c,r)=>{const u=c/(C.colonnes-1),v=r/(C.rangees-1),w=M[6]*u+M[7]*v+1;return[(M[0]*u+M[1]*v+M[2])/w,(M[3]*u+M[4]*v+M[5])/w,1/w]}}
  async monter(){const G=this.G,C=this.C,jour=J.jour>.5;this.fleurs=[];const pousser=(x,y,h,i,pot)=>{const n=(L=>L[i%L.length])(jour?C.ouvertes:C.fermees),o=G.ombre(x,y,h*.5,h*.16,.55),s=G.objet(n,x,y,h),f={s,h,sens:Math.random()<.5?-1:1,l:.45+Math.random()*.3,bu:0,p:Math.random()*6};this.fleurs.push(f);return f};
    for(let r=C.rangees-1;r>=0;r--)for(let c=0;c<C.colonnes;c++){const[x,y,e]=this.ou(c,r);pousser(x+(Math.random()-.5)*5,y+(Math.random()-.5)*4,C.fleur*e*(.92+Math.random()*.16),r)}
    C.pots.forEach(([x,y],i)=>{G.ombre(x,y-4,C.pot*1.3,C.pot*.36,.7);G.objet('pot',x,y,C.pot);pousser(x,y-C.pot*.78,C.fleur*1.02,i,true)});G.plaquette(C.nom_pots,()=>C.ou_pots);
    // la perche
    this.perche=G.objet('poteau',0,0,100,{ay:0});this.perche.tint=0xffe2a8;this.pa=G.plaquette('',()=>this.milieu(0,this.coupe),'terre');this.pb=G.plaquette('',()=>this.milieu(this.coupe,C.colonnes),'terre');
    G.prise(C.nom_perche,()=>{const[a,b]=this.bouts(),y=Math.max(a[1],b[1])+40;return[(a[0]+b[0])/2,y,86,y-Math.min(a[1],b[1])+40]},{debut:()=>G.dire(C.accueil),bouge:(x,y)=>{let m=0,d=1e9;for(let c=0;c<=C.colonnes;c++){const q=Math.abs(this.ou(c-.5,C.rangees*.4)[0]-x);if(q<d){d=q;m=c}}this.couper(m)}});this.couper(0,true);
    // les récipients
    this.rec=C.recipients.map((r,i)=>{const[x,y]=r.ou;G.ombre(x,y-6,r.haut*1.1,r.haut*.32,.75);const h=new T.Sprite(J.eff.halo);h.anchor.set(.5);h.blendMode='add';h.tint=0xffc46a;h.alpha=.5;h.width=r.haut*2.1;h.height=r.haut*1.9;h.position.set(x,y-r.haut*.45);G.monde.addChild(h);const s=G.objet(r.image,x,y,r.haut),o={...r,s,L:[],c:new T.Container()};G.monde.addChild(o.c);o.pl=G.plaquette('',()=>[x,y+38],'terre');G.prise(`Ajouter : ${r.nom}`,()=>[x,y,s.width,r.haut],{clic:()=>this.ajouter(i,1),debut:()=>{this.tenu=G.objet(r.image,x,y,r.haut)},bouge:(X,Y)=>this.tenu.position.set(X,Y+r.haut/2),fin:(X,Y,bon)=>{const t=this.tenu;this.tenu=null;t.destroy();if(bon&&Y<y-r.haut*.6)this.ajouter(i,1,[X,Y+r.haut/2])}});
      o.pr=G.prise(`Reposer : ${r.nom}`,()=>o.L.length?[(o.x1??x)+(o.L.at(-1).x-(o.x1??x))/2,y,Math.max(60,o.L.at(-1).x-(o.x1??x)+s.width*r.petit),r.haut*r.petit]:[-900,0,1,1],{clic:()=>this.ajouter(i,-1)});o.x1=x+r.haut*.62;return o});this.lire()}
  debut(){const a=this.ou(-.5,2),b=this.ou(6.5,2);this.G.main(a,b)}
  bouts(){const c=this.coupe-.5,R=this.C.rangees;return[this.ou(c,-.9),this.ou(c,R-.1)]}
  milieu(a,b){return this.ou((a+b)/2-.5,this.C.rangees*.42)}
  couper(c,muet){if(c===this.coupe&&!muet)return;this.coupe=c;const C=this.C,[a,b]=this.bouts(),s=this.perche,L=Math.hypot(b[0]-a[0],b[1]-a[1]);s.position.set(a[0],a[1]);s.rotation=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;s.scale.set(.34,L/s.texture.height);if(!muet){Sons.bruit('clic',.2,1.3);this.G.montre?.remove()}
    const t=n=>n?C.morceau.replace('{r}',C.rangees).replace('{n}',n):'';for(const[p,n]of[[this.pa,c],[this.pb,C.colonnes-c]]){p.e.innerHTML=t(n);p.e.hidden=!n}}
  ajouter(i,s,de){const G=this.G,o=this.rec[i];if(s>0){if(o.L.length>=this.C.plein)return;const n=o.L.length,h=o.haut*o.petit,q=G.objet(o.image,0,0,h,{dans:o.c}),[x1,y1]=this.rang(o,n,n+1),[x0,y0]=de||[o.ou[0],o.ou[1]];o.L.forEach((q,j)=>q.x=this.rang(o,j,n+1)[0]);o.L.push(q);Sons.bruit('onde',.3,1.6-i*.0+n*.02);J.anime(.26,k=>{if(q.destroyed)return;q.position.set(mel(x0,x1,lisser(k)),mel(y0,y1,k)-Math.sin(k*Math.PI)*60)})}
    else{const q=o.L.pop();if(!q)return;Sons.bruit('clic',.3,.7);J.anime(.18,k=>q.alpha=1-k).then(()=>q.destroy())}this.nb[i]=o.L.length;this.lire()}
  rang(o,i,n){return[o.x1+i*Math.min(o.pas,o.espace/Math.max(1,n-1)),o.ou[1]-(i%2)*8]}
  lire(){for(const[i,o]of this.rec.entries())o.pl.e.innerHTML=`${o.nom}${o.L.length?` <b>× ${o.L.length}</b>`:''}<small>${o.doses}</small>`}
  pas(s){this.couper(Math.min(this.C.colonnes,Math.max(0,this.coupe+s)))}
  touche(e){const n={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[e.code];if(n===undefined)return false;this.ajouter(n,e.shiftKey?-1:1);return true}
  pret(){return this.nb.some(n=>n)}
  maj(dt,t){for(const f of this.fleurs){const q=lisser(f.bu),v=Math.sin(t*1.5+f.p)*.03;f.s.rotation=f.sens*f.l*(1-q)+v;const g=Math.round(mel(150,255,q));f.s.tint=(g<<16)|(Math.round(mel(142,255,q))<<8)|Math.round(mel(122,255,q))}}
  async verifier(){const G=this.G,C=this.C,eau=this.nb.reduce((s,n,i)=>s+n*C.recipients[i].valeur,0),L=this.fleurs;G.dire('');for(const p of[this.pa,this.pb])p.e.hidden=true;
    for(const o of this.rec)for(const q of o.L){const y=q.y;J.anime(.5+Math.random()*.4,k=>{q.y=y-Math.sin(k*Math.PI)*50;q.rotation=Math.sin(k*Math.PI)*-.9})}Sons.bruit('onde',.6);await pause(300);
    const n=Math.min(eau,L.length),d=2.6;let i=0,s=0;await J.anime(d,k=>{while(i<n&&i<k*n){const f=L[i++];const x=f.s.x,y=f.s.y;J.anime(.5,q=>f.bu=q);if(i%3==0){const[X,Y]=G.pos([x,y-f.h*.8]);G.gerbe(X,Y,'halo',0x7fd4ff,{nb:2,force:.18,taille:.35,vie:.5,g:.6})}if(i>s){s+=14;Sons.bruit('onde',.22,1.4+k*.5)}}});for(const o of this.rec)J.anime(.4,k=>o.c.alpha=1-k);await pause(500);
    if(eau==this.total){G.bravo(C.coins[0][0]+400,C.coins[0][1]-260);G.dire(C.bien);return true}
    Sons.bruit('rate',.5);G.dire(eau<this.total?C.trop_peu:C.trop);if(eau>this.total)for(let j=0;j<5;j++){const[X,Y]=G.pos(this.ou(j*3.3,-1.6));G.gerbe(X,Y,'halo',0x4fa8e0,{nb:6,force:.3,taille:.7,g:.5})}await pause(1300);await G.parler(eau<this.total?C.dit_peu:C.dit_trop);
    // plus tard, les fleurs ont de nouveau soif
    G.dire(C.plus_tard);const v=L.map(f=>f.bu);await J.anime(1.2,k=>L.forEach((f,i)=>f.bu=v[i]*(1-k)));for(const o of this.rec){o.L.forEach(q=>q.destroy());o.L=[];o.c.alpha=1}this.nb=this.nb.map(()=>0);this.lire();this.couper(this.coupe,true);G.dire(C.accueil);return false}
}
