// La machine à grain d'Anselme : trois roues dentées versent des kilos, des dixièmes et des centièmes de kilo.
// Un cran = une mesure, qui se pose sur l'étagère : un sac, un bol, une cuillère. Dix cuillères se changent sous les yeux de l'élève en un bol, dix bols en un sac.
// Nombres et textes : contenu/gestes.json → roues. manches : choix = {but, dit, depart} en centièmes (après une erreur, on passe au choix suivant), crans = nombre de crans permis.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr,ico} from '../interface.js';
const P=[100,10,1],CRAN=Math.PI/5;
export class Roues{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.N=0;this.vols=[];this.bas=0;this.etiq=[]}
  get n(){return this.C.manches[this.k]}get choix(){return this.n.choix[this.v%this.n.choix.length]}
  chiffre(i,N=this.N){return Math.floor(N/P[i])%10}
  async monter(){const G=this.G,C=this.C;
    this.bras=new T.Sprite(G.im.bras);this.bras.x=C.bras[0];G.monde.addChild(this.bras);this.sac=G.objet(C.mesures[0].image,C.plateau[0],C.plateau[1],C.sac);
    this.rangs=C.colonnes.map(()=>{const c=new T.Container();G.monde.addChild(c);return c});this.L=C.colonnes.map(()=>[]);
    this.R=C.colonnes.map((x,i)=>{const o=G.ombre(x+8,C.roue[0]+16,C.roue[1]*2.5,C.roue[1]*2.5,.55),s=G.objet('roue',x,C.roue[0],C.roue[1]*2.26,{ay:.5}),t=new T.Text({text:'0',style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:118,fill:0xffe6a8}});t.anchor.set(.5);t.position.set(x,C.chiffres);G.monde.addChild(t);
      const r={i,x,s,t,a:0,vise:0};r.pr=G.prise(`Roue des ${C.mesures[i].nom}`,()=>[x,C.roue[0]+C.roue[1]*1.15,C.roue[1]*2.3,C.roue[1]*2.3],{html:`<span class="moins">${ico('arrow-counter-clockwise')}</span><span class="plus">${ico('arrow-clockwise')}</span>`,clic:e=>{const b=r.pr.b.getBoundingClientRect(),q=e.clientX?Math.sign(e.clientX-b.left-b.width/2)||1:1;this.prendre(r);this.cran(i,q)},
        debut:(X,Y)=>{this.prendre(r);r.d=Math.atan2(Y-C.roue[0],X-x);r.q=0},bouge:(X,Y)=>{if(r.q===null)return;const a=Math.atan2(Y-C.roue[0],X-x);let d=a-r.d;d-=Math.round(d/(2*Math.PI))*2*Math.PI;r.d=a;r.q+=d;while(Math.abs(r.q)>=CRAN*.75){const s=Math.sign(r.q);r.q-=s*CRAN;if(!this.cran(i,s)){r.q=0;break}}r.tire=r.q*.6},fin:()=>r.tire=0});return r});
    const v=new T.Text({text:',',style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:150,fill:0xffe6a8,stroke:{color:0x2c1407,width:10,join:'round'}}});v.anchor.set(.5,.62);v.position.set((C.colonnes[0]+C.colonnes[1])/2,C.chiffres);G.monde.addChild(v);
    C.mesures.forEach((m,i)=>G.plaquette(m.nom,()=>[C.colonnes[i],C.noms],'terre'));this.poser()}
  debut(){const b=this.G.z.querySelector('.enleve');b.innerHTML=ico('arrow-counter-clockwise');b.title='Vider le sac';b.setAttribute('aria-label','Vider le sac');b.onclick=()=>{if(!this.G.bloque)this.vider()};this.G.main([this.R[0].x,this.C.roue[0]-this.C.roue[1]*.8],[this.R[0].x+this.C.roue[1]*.8,this.C.roue[0]])}
  // L'ardoise de la commande, et les compteurs.
  poser(){const G=this.G,C=this.C;for(const p of this.etiq)p.e.remove();G.plaques=G.plaques.filter(p=>!this.etiq.includes(p));this.etiq=[G.plaquette(`<small>Contrepoids ${this.k+1} sur ${C.manches.length}</small><span>${this.choix.dit}</span>`,()=>C.ardoise,'ardoise commande')];
    this.reste=null;if(this.n.crans)this.etiq.push(this.reste=G.plaquette('',()=>C.crans,'terre'));this.vider(true)}
  vider(doux){this.crans=this.n.crans||1e9;const v=this.choix.depart||0;if(!doux&&this.N!=v)Sons.bruit('vent',.4);this.N=v;this.ranger();this.G.montre?.remove();this.G.phrase('');this.G.jauge()}
  prendre(r){for(const q of this.R)q.pr.b.classList.toggle('choisi',q===r);this.choisi=r}
  // Une mesure de plus, ou de moins. Le total ne descend pas sous zéro, et ne dépasse pas 9,99.
  cran(i,s){const G=this.G,C=this.C,r=this.R[i],N=this.N+s*P[i];if(N<0||N>999||this.crans<=0){Sons.bruit('coup',.3,1.6);r.a+=s*.12;if(this.crans<=0)G.phrase(C.bloquee);return false}
    G.montre?.remove();const av=this.N;this.crans--;this.N=N;for(let j=0;j<3;j++){const d=Math.floor(N/P[j])-Math.floor(av/P[j]);if(d&&j<=i)this.R[j].vise+=d*CRAN}
    Sons.bruit('clic',.35,[.8,1.1,1.5][i]);for(let j=i;j>0;j--)if(this.chiffre(j,av)!==this.chiffre(j)&&Math.floor(N/P[j-1])!==Math.floor(av/P[j-1]))this.echange(j,s);
    if(s>0){const[x,y]=G.pos([this.sac.x,this.sac.y-C.sac*.8]);G.gerbe(x,y,'halo',0xf0c464,{mode:'normal',nb:[12,7,3][i],force:.25,taille:.22,vie:.5})}this.ranger();G.jauge();return true}
  // Dix petites mesures se réunissent en une grande, ou l'inverse.
  echange(j,s){const C=this.C,G=this.G,g=this.place(j-1,Math.max(0,this.chiffre(j-1)-(s>0?1:0)));Sons.bruit('charge',.3,1.5);for(let q=0;q<10;q++){const a=this.place(j,q),o=G.objet(C.mesures[j].image,...a,C.mesures[j].haut),[A,B]=s>0?[a,g]:[g,a];J.anime(.42,k=>{const e=lisser(k);o.position.set(mel(A[0],B[0],e),mel(A[1],B[1],e)-Math.sin(k*Math.PI)*60);o.alpha=s>0?1-k*k*.6:.4+.6*k}).then(()=>o.destroy())}
    setTimeout(()=>{if(!G.fond)return;const[x,y]=G.pos([g[0],g[1]-40]);G.gerbe(x,y,'star_08',0xffe27a,{nb:8,force:.3})},380)}
  place(i,q){const C=this.C;return[C.colonnes[i]+(q%5-2)*C.ecart,C.etageres[q<5?1:0]]}
  ranger(){const C=this.C,G=this.G;for(let i=0;i<3;i++){const n=this.chiffre(i),L=this.L[i];while(L.length>n)L.pop().destroy();while(L.length<n){const o=G.objet(C.mesures[i].image,...this.place(i,L.length),C.mesures[i].haut,{dans:this.rangs[i]}),e=o.scale.x;L.push(o);J.anime(.22,k=>{if(!o.destroyed)o.scale.set(e*(.4+.6*lisser(k)+.18*Math.sin(k*Math.PI)))})}
      const t=this.R[i].t;if(t.text!=String(n)){t.text=n;t.y=C.chiffres-26;J.anime(.18,k=>{if(!t.destroyed)t.y=C.chiffres-26*(1-lisser(k))})}}
    if(this.reste)this.reste.e.innerHTML=`Crans restants : <b>${this.crans}</b>`;this.sac.visible=this.N>0}
  pas(s){const r=this.choisi||this.R[0];this.prendre(r);this.cran(r.i,s)}
  touche(e){const m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(m){this.prendre(this.R[m[1]-1]);return true}if(e.key=='Backspace'){this.vider();return true}if((e.key=='ArrowLeft'||e.key=='ArrowRight')&&this.choisi){this.prendre(this.R[Math.max(0,Math.min(2,this.choisi.i+(e.key=='ArrowRight'?1:-1)))]);return true}return false}
  pret(){return this.N>0&&this.N!==(this.choix.depart||0)}
  maj(dt,t){const C=this.C;for(const r of this.R){r.a+=(r.vise+(r.tire||0)-r.a)*Math.min(1,dt*14);r.s.rotation=r.a}const e=.5+.5*Math.min(1,this.N/420);this.sac.scale.x+=((C.sac*e/this.sac.texture.height)-this.sac.scale.x)*Math.min(1,dt*9);this.sac.scale.y=this.sac.scale.x;const y=this.bas+Math.sin(t*1.7)*2;this.bras.y=C.bras[1]+y;this.sac.y=C.plateau[1]+y}
  // En mots : 305 → « 3 kilos, 0 dixième et 5 centièmes ».
  mots(N){const u=(n,m)=>`${n} ${m}${n>1?'s':''}`,[a,b,c]=[0,1,2].map(i=>this.chiffre(i,N));const L=[a&&u(a,'kilo'),b&&u(b,'dixième'),c&&u(c,'centième')].filter(Boolean);return L.length>1?L.slice(0,-1).join(', ')+' et '+L.at(-1):L[0]||'rien du tout'}
  async verifier(){const G=this.G,C=this.C,d=this.N-this.choix.but;G.dire('');this.prendre(null);Sons.bruit('coup',.4,1.1);await pause(250);
    if(!d){Sons.bruit('charge',.6);await J.anime(1.1,k=>this.bas=C.descente*lisser(k));Sons.bruit('gros_coup',.5,1.1);G.choc=.35;G.bravo(this.sac.x,C.plateau[1]+C.descente-C.sac);await pause(650);await G.parler(this.n.suite);if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await J.anime(.5,k=>this.bas=C.descente*(1-lisser(k)));this.poser();await G.parler(this.n.dit);G.dire(this.n.accueil);return false}
    if(d>0){await J.anime(.45,k=>this.bas=C.descente*1.5*k*k);G.choc=.7;Sons.bruit('gros_coup',.6,.8)}else{for(let i=0;i<2;i++)await J.anime(.35,k=>this.bas=C.descente*.18*Math.sin(k*Math.PI));Sons.bruit('rate',.4);await J.anime(.4,k=>this.bas=-C.descente*.35*lisser(k))}
    await pause(300);await G.parler(d>0?C.dit_lourd:C.dit_leger,{ton:this.mots(this.N),but:this.choix.dit.replace(/<[^>]+>/g,' ')});await G.parler(this.n.rappel);const a=this.bas;await J.anime(.45,k=>this.bas=a*(1-lisser(k)));this.v++;this.poser();await G.parler(C.dit_autre);G.dire(this.n.accueil);return false}
}
