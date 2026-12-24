// L'urne du tirage au sort : l'élève ajoute des boules sur le plateau pour que le tirage soit juste, puis on les verse et on tire vingt fois.
// Le hasard est un vrai hasard : les tirages montrent la tendance, et c'est le contenu de l'urne qui décide si c'est juste.
// manches → choix : ce qu'il y a déjà ({couleur: nombre}) ; gagne = la couleur suivie ; cible = [chances, sur combien].
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Urne{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.B=[]}
  get n(){return this.C.manches[this.k]}get deja(){return this.n.choix[this.v%this.n.choix.length]}
  async monter(){const G=this.G,C=this.C,P=C.plateau;for(const n of['bas','haut'])this[n]=new T.Container();G.monde.addChild(this.bas);
    const[ux,uy]=C.urne.ou;G.ombre(ux,uy-10,C.urne.haut*.8,C.urne.haut*.2,.7,this.bas);this.urne=G.objet('urne',ux,uy,C.urne.haut,{dans:this.bas});G.ombre(P.ou[0],P.ou[1]+10,P.large*1.08,P.large*.22,.6,this.bas);const p=G.objet('plateau',P.ou[0],P.ou[1],10,{ay:.5,dans:this.bas});p.width=P.large;p.height=P.haut;
    this.S=C.reserves.map(r=>{const[x,y]=r.ou;G.ombre(x,y-8,190,60,.6,this.bas);G.objet('panier',x,y,C.panier,{dans:this.bas});const s=[-1,0,1].map(i=>G.objet('boule_blanche',x+i*46,y-C.panier*.62-(i?0:16),66,{ay:.5,dans:this.bas}));const q={x,y,s,nom:''};q.et=G.plaquette('',()=>[x,y+30],'terre');
      let g=null;q.pr=G.prise('Ajouter une boule',()=>[x,y,C.panier*1.25,C.panier*1.1],{clic:()=>this.ajouter(q.coul),debut:()=>{G.montre?.remove();g=G.objet('boule_'+q.coul,x,y,C.boule,{ay:.5,dans:this.haut})},bouge:(X,Y)=>g?.position.set(X,Y),fin:(X,Y,ok)=>{const de=g?[g.x,g.y]:null;g?.destroy();g=null;if(ok&&Math.abs(X-P.ou[0])<P.large*.62&&Math.abs(Y-P.ou[1])<P.haut*1.1)this.ajouter(q.coul,de)}});return q});
    G.monde.addChild(this.haut);this.score=G.plaquette('',()=>C.score,'tirage');this.score.e.hidden=true;this.but=G.plaquette('',()=>C.but,'grand terre');this.commencer()}
  debut(){const q=this.S.at(-1);this.G.main([q.x,q.y-60],this.C.plateau.ou)}
  commencer(){for(const b of this.B)this.oter(b);this.B=[];const n=this.n;this.S.forEach((q,i)=>{q.coul=n.couleurs[i];for(const s of q.s)s.texture=this.G.im['boule_'+q.coul];q.et.l=0;q.et.e.innerHTML=n.noms[i]});for(const c of n.couleurs)for(let i=0;i<(this.deja[c]||0);i++)this.mettre(c,true);this.ranger();this.but.l=0;this.but.e.hidden=false;this.but.e.innerHTML=n.but;this.score.e.hidden=true;this.C.accueil=n.accueil;this.G.dire(n.accueil);this.G.jauge()}
  ici(i){const P=this.C.plateau,l=Math.floor(i/P.colonnes),N=Math.min(P.colonnes,this.B.length-l*P.colonnes),L=Math.ceil(this.B.length/P.colonnes);return[P.ou[0]+(i%P.colonnes-(N-1)/2)*P.pas,P.ou[1]+(l-(L-1)/2)*P.pas]}
  mettre(c,fixe,de){const G=this.G,h=this.C.boule,b={c,fixe,x:de?.[0]??this.C.plateau.ou[0],y:de?.[1]??this.C.plateau.ou[1]};b.o=G.ombre(b.x,b.y+h*.4,h*1.05,h*.45,.55,this.haut);b.s=G.objet('boule_'+c,b.x,b.y,h,{ay:.5,dans:this.haut});if(!fixe){b.pr=G.prise('Retirer cette boule',()=>[b.x,b.y+h*.5,h,h],{clic:()=>this.retirer(b)})}this.B.push(b);return b}
  oter(b){b.pr&&this.G.retirerPrise(b.pr);b.s.destroy();b.o.destroy()}
  ajouter(c,de){if(this.B.length>=this.C.max){Sons.bruit('rate',.3);this.G.phrase(this.C.plein);return}const q=this.S.find(q=>q.coul==c);this.mettre(c,false,de||[q.x,q.y-60]);Sons.bruit('clic',.4,1.1);this.ranger();this.G.montre?.remove();this.G.jauge()}
  retirer(b){this.oter(b);this.B=this.B.filter(x=>x!==b);Sons.bruit('clic',.3,.8);this.ranger();this.G.jauge()}
  ranger(){this.B.sort((a,b)=>this.n.couleurs.indexOf(a.c)-this.n.couleurs.indexOf(b.c));this.B.forEach((b,i)=>{const[x,y]=this.ici(i);b.X=x;b.Y=y})}
  pas(s){if(s>0)this.ajouter(this.S.at(-1).coul);else{const b=this.B.findLast(b=>!b.fixe);if(b)this.retirer(b)}}
  touche(e){const m=/^(?:Digit|Numpad)([12])$/.exec(e.code);if(!m)return false;this.ajouter(this.S[m[1]-1].coul);return true}
  pret(){return this.B.some(b=>!b.fixe)}
  maj(dt){for(const b of this.B)if(!b.vol){const q=Math.min(1,dt*12);b.x+=(b.X-b.x)*q;b.y+=(b.Y-b.y)*q;b.s.position.set(b.x,b.y);b.o.position.set(b.x,b.y+this.C.boule*.4)}}
  async verser(){const[ux,uy]=this.C.urne.ou,h=this.C.urne.haut,ty=uy-h*.93;await Promise.all(this.B.map(async(b,i)=>{await pause(i*55);b.vol=true;b.o.visible=false;const x=b.x,y=b.y;await J.anime(.42,k=>{b.s.position.set(mel(x,ux,k),mel(y,ty,k)-Math.sin(k*Math.PI)*190)});b.s.visible=false;Sons.bruit('clic',.35,1.3+Math.random()*.3)}));await J.anime(.7,k=>this.urne.rotation=Math.sin(k*28)*.05*(1-k));this.urne.rotation=0}
  // Vingt tirages : la boule sort, on la compte, on la remet.
  async tirer(){const G=this.G,[ux,uy]=this.C.urne.ou,h=this.C.urne.haut,n=this.n,R=Object.fromEntries(n.couleurs.map(c=>[c,0])),N=this.C.tirages,voir=()=>{this.score.l=0;this.score.e.innerHTML=n.couleurs.map(c=>`<div><img src="images/manip/boule_${c}.webp" alt=""><i style="--n:${R[c]/N}" class="${c}"></i><b>${R[c]}</b></div>`).join('')};this.score.e.hidden=false;this.but.e.hidden=true;voir();
    for(let i=0;i<N;i++){const b=this.B[Math.floor(Math.random()*this.B.length)],s=G.objet('boule_'+b.c,ux,uy-h*.9,this.C.boule*1.15,{ay:.5,dans:this.haut});const d=i<3?.42:.15;await J.anime(d,k=>{s.y=uy-h*.9-lisser(k)*150});R[b.c]++;voir();Sons.bruit('clic',.4,1+(n.couleurs.indexOf(b.c))*.35);if(i<3)await pause(200);J.anime(.16,k=>s.alpha=1-k).then(()=>s.destroy())}return R}
  async verifier(){const G=this.G,C=this.C,n=this.n,g=this.B.filter(b=>b.c==n.gagne).length,N=this.B.length,ok=g*n.cible[1]==N*n.cible[0],plus={g,N,r:N-g};G.dire('');G.z.classList.add('tire');await this.verser();G.dire(C.pendant);const R=await this.tirer();plus.t=R[n.gagne];plus.T=C.tirages;await pause(700);G.z.classList.remove('tire');G.dire('');
    if(ok){G.bravo(C.urne.ou[0],C.urne.ou[1]-C.urne.haut);await pause(500);await G.parler(n.merci,plus);if(this.k+1>=C.manches.length)return true;this.k++;this.v=0;await G.parler(this.n.debut);this.commencer();return false}
    Sons.bruit('rate',.4);await G.parler(g*n.cible[1]>N*n.cible[0]?n.dit_trop:n.dit_peu,plus);this.v++;await G.parler(C.dit_autre);this.commencer();return false}
}
