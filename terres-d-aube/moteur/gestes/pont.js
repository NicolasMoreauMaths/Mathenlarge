// Le pont : on charge des planches toutes pareilles sur un plateau, puis on les pose une par une pour boucher le trou.
// Rien n'est dit avant la pose : c'est le pont qui répond (il reste un vide, ou la dernière planche tombe à l'eau).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
const metres=c=>c>=100?(c/100).toFixed(2).replace('.',',')+' m':c+' cm';
export class Pont{
  constructor(G,C){this.G=G;this.C=C;this.pris=[];this.tas=null}
  planche(l,x,y,k=1,dans=this.G.monde){const C=this.C,s=this.G.objet('planche',x,y,10,{dans});s.width=l*C.echelle*k-2;s.height=C.haut*k;return s}
  async monter(){const G=this.G,C=this.C,P=C.plateau;this.fond=new T.Container();G.monde.addChild(this.fond);
    // la longueur du trou : un trait entre ses deux bords
    const[a,b]=C.de,L=C.trou*C.echelle,g=new T.Graphics(),y=b+C.haut+30;g.moveTo(a,y).lineTo(a+L,y).stroke({color:0xfff1d6,width:6});for(const[x,s]of[[a,1],[a+L,-1]])g.moveTo(x+s*24,y-15).lineTo(x,y).lineTo(x+s*24,y+15).stroke({color:0xfff1d6,width:6,cap:'round',join:'round'});this.fond.addChild(g);G.plaquette(C.mesure,()=>[a+L/2,y],'terre');
    G.ombre(P.ou[0],P.ou[1]-10,P.large*1.12,P.large*.2,.6);const s=G.objet('plateau',...P.ou,10);s.scale.set(P.large/s.texture.width);this.hautP=s.height;
    this.piles=C.tas.map(t=>{const[x,y]=t.ou;G.ombre(x,y-6,t.large*C.echelle*1.5,60,.6);for(let i=0;i<3;i++)this.planche(t.large,x+(i-1)*6,y-i*13,C.pile);const o={...t,x,y};G.plaquette(C.etiquette.replace('{n}',t.large),()=>[x,y+34],'terre');o.pr=G.prise(C.nom_tas.replace('{n}',t.large),()=>[x,y,Math.max(150,t.large*C.echelle),C.haut*C.pile+30],{clic:()=>this.charger(o,[x,y]),debut:()=>{this.tenue=this.planche(t.large,x,y,C.pile)},bouge:(X,Y)=>this.tenue.position.set(X,Y+C.haut*C.pile/2),fin:(X,Y,bon)=>{this.tenue.destroy();this.tenue=null;if(bon&&Math.abs(X-P.ou[0])<P.large*.62&&Y>P.ou[1]-this.hautP-160)this.charger(o,[X,Y+C.haut*C.pile/2])}});return o});
    this.compte=G.plaquette('',()=>[P.ou[0],P.ou[1]-this.hautP-24],'terre');this.prP=G.prise(C.moins,()=>[P.ou[0],P.ou[1],P.large*.8,this.hautP],{clic:()=>this.pas(-1)});this.ecrire()}
  debut(){const p=this.piles[1],P=this.C.plateau;this.G.main([p.x,p.y-80],[P.ou[0],P.ou[1]-this.hautP*.5])}
  ecrire(){const n=this.pris.length;this.compte.e.hidden=!n;this.compte.e.innerHTML=this.C.charge.replace('{n}',`<b>${n}</b>`).replace('{s}',n>1?'s':'').replace('{l}',this.tas?.large)}
  place(i,l){const C=this.C,P=C.plateau,w=l*this.C.echelle*C.petit+3,n=this.pris.length;return[P.ou[0]+(i-(n-1)/2)*Math.min(w,(P.large*.76)/Math.max(1,n)),P.ou[1]-this.hautP*.2]}
  ranger(){this.pris.forEach((s,i)=>{const[x,y]=this.place(i,this.tas.large),x0=s.x,y0=s.y;s.i=i;J.anime(.26,k=>{if(s.destroyed||s.i!==i)return;s.position.set(mel(x0,x,lisser(k)),mel(y0,y,lisser(k)))})})}
  vider(){for(const s of this.pris)s.destroy();this.pris=[]}
  charger(o,de){const G=this.G,C=this.C;G.montre?.remove();if(this.tas&&this.tas!==o&&this.pris.length){G.dire(C.autre);this.vider()}this.tas=o;if(this.pris.length>=C.max){G.dire(C.plein);return}this.pris.push(this.planche(o.large,...de,C.petit));Sons.bruit('clic',.45,.8);this.ranger();this.ecrire();G.jauge()}
  pas(s){if(s>0){if(this.tas)this.charger(this.tas,[this.tas.x,this.tas.y]);return}const p=this.pris.pop();if(!p)return;p.destroy();Sons.bruit('clic',.35,.7);if(this.pris.length)this.ranger();this.ecrire();this.G.jauge()}
  touche(e){const m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(m){const o=this.piles[m[1]-1];this.charger(o,[o.x,o.y]);return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  pret(){return this.pris.length>0}
  // Les planches vont se poser l'une contre l'autre, et la longueur couverte s'écrit au fur et à mesure.
  async verifier(){const G=this.G,C=this.C,l=this.tas.large,[a,b]=C.de,pl=G.plaquette('',()=>C.compteur,'grand'),L=this.pris,n=L.length;G.dire('');this.compte.e.hidden=true;let fait=0;const poses=[];
    for(const s of L){const X=a+(fait+l/2)*C.echelle,Y=b+C.haut,x0=s.x,y0=s.y,w0=s.width,h0=s.height,dehors=fait+l>C.trou;this.fond.addChild(s);await J.anime(Math.max(.2,.42-n*.02),k=>{const q=lisser(k);s.position.set(mel(x0,X,q),mel(y0,Y,q)-Math.sin(k*Math.PI)*90);s.width=mel(w0,l*C.echelle-2,q);s.height=mel(h0,C.haut,q)});
      if(dehors){Sons.bruit('rate',.5);await pause(250);const r=s.rotation;await J.anime(.7,k=>{s.rotation=r+k*1.1;s.y=Y+k*k*330;s.alpha=1-k*k});const[x,y]=G.pos([X,Y+120]);G.gerbe(x,y,'star_08',0xa8e4ff,{nb:18,force:.8,g:.5});Sons.bruit('Onde',.6);break}
      fait+=l;poses.push(s);pl.e.innerHTML=`<b>${metres(fait)}</b>`;Sons.bruit('clic',.5,.75+fait/900)}
    await pause(450);if(fait==C.trou&&poses.length==n){G.bravo(a+C.trou*C.echelle/2,b+C.haut*.5);await pause(700);pl.e.remove();return true}
    if(poses.length==n)Sons.bruit('rate',.5);await G.parler(poses.length<n?C.dit_long:C.dit_court,{fait:metres(fait),reste:metres(C.trou-fait)});pl.e.remove();this.vider();this.tas=null;this.ecrire();G.dire(C.accueil);return false}
}
