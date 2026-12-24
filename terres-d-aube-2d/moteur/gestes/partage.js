// Le partage : ranger toutes les pièces dans des parts qui ont la même valeur. Une seule part, c'est un quart (ou un tiers) du total.
import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {ecus,mot} from '../monnaie.js';import {Monnaie} from './monnaie.js';
export class Partage{
  constructor(G,C){this.G=G;this.C=C;this.parts=C.parts.map(()=>[]);this.ordre=[];this.choisie=null}
  async monter(){const G=this.G,C=this.C;C.parts.forEach(([x,y],i)=>{G.ombre(x,y-10,C.large*1.1,C.large*.2,.6);const s=G.objet('plateau',x,y,10);s.scale.set(C.large/s.texture.width);this.hautP=s.height;G.prise(C.nom_part.replace('{n}',i+1),()=>[x,y,C.large*.96,this.hautP],{clic:()=>{if(this.choisie)this.mettre(this.choisie,i)}})});
    this.valeurs=C.parts.map(([x,y])=>{const p=G.plaquette('',()=>[x,y-this.hautP-14],'terre');p.e.hidden=true;return p});
    this.pieces=C.pieces.map((v,i)=>{const d=C.sortes.find(q=>q.vaut==v),R=C.rang,li=Math.floor(i/R.par_ligne),n=Math.min(R.par_ligne,C.pieces.length-li*R.par_ligne),x=R.ou[0]+(i%R.par_ligne-(n-1)/2)*R.pas,y=R.ou[1]+li*R.ligne,c=Monnaie.prototype.piece.call(this,d,x,y);Object.assign(c,{x0:x,y0:y,part:-1});c.pr=G.prise(C.nom_piece.replace('{v}',ecus(v)),()=>[c.x,c.y+c.h*.5,d.large*.98,c.h],{clic:()=>this.toucher(c),debut:()=>{this.choisir(null);c.parent.addChild(c)},bouge:(X,Y)=>c.position.set(X,Y),fin:(X,Y,bon)=>this.mettre(c,bon?this.dessous(X,Y):c.part)});return c})}
  debut(){const c=this.pieces[0],p=this.C.parts[0];this.G.main([c.x,c.y],[p[0],p[1]-this.hautP*.5])}
  dessous(X,Y){return this.C.parts.findIndex(([x,y])=>Math.abs(X-x)<this.C.large*.55&&Y<y+40&&Y>y-this.hautP-90)}
  // Sans glisser : on touche une pièce, puis la part où elle va. Une pièce déjà rangée revient devant soi.
  toucher(c){this.G.montre?.remove();if(c.part>=0){this.mettre(c,-1);return}this.choisir(this.choisie===c?null:c)}
  choisir(c){if(this.choisie&&!this.choisie.destroyed)this.choisie.scale.set(1);this.choisie=c;if(c){c.scale.set(1.18);Sons.bruit('clic',.35,1.3)}}
  mettre(c,i){this.G.montre?.remove();this.choisir(null);for(const L of this.parts){const k=L.indexOf(c);if(k>=0)L.splice(k,1)}this.ordre=this.ordre.filter(q=>q!==c);c.part=i;if(i>=0){this.parts[i].push(c);this.ordre.push(c)}Sons.bruit('clic',.4,i>=0?1.1:.7);this.ranger();this.G.jauge()}
  ranger(){const C=this.C;for(const c of this.pieces){let x=c.x0,y=c.y0;if(c.part>=0){const L=this.parts[c.part],k=L.indexOf(c),n=C.colonnes,[px,py]=C.parts[c.part],li=Math.floor(k/n),nb=Math.min(n,L.length-li*n);x=px+(k%n-(nb-1)/2)*C.dx;y=py-this.hautP+C.marge+li*C.dy}const x0=c.x,y0=c.y,but=c.but=[x,y];if(c.part>=0)c.parent.addChild(c);J.anime(.22,k=>{if(!c.destroyed&&c.but===but)c.position.set(mel(x0,x,lisser(k)),mel(y0,y,lisser(k)))})}}
  pas(s){if(s<0&&this.ordre.length)this.mettre(this.ordre.at(-1),-1)}
  touche(e){const m=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);if(m){const c=this.choisie||this.pieces.find(c=>c.part<0);if(c)this.mettre(c,m[1]-1);return true}if(e.key=='Backspace'){this.pas(-1);return true}return false}
  pret(){return this.pieces.every(c=>c.part>=0)}
  async verifier(){const G=this.G,C=this.C,S=[];G.dire('');for(const[i,L]of this.parts.entries()){const v=L.reduce((s,c)=>s+c.d.vaut,0),p=this.valeurs[i];S.push(v);p.e.hidden=false;p.e.innerHTML=`<b>${ecus(v)}</b> ${mot(v)}`;Sons.bruit('clic',.45,1+v/500);for(const c of L){const y=c.y;J.anime(.25,k=>{if(!c.destroyed)c.y=y-Math.sin(k*Math.PI)*26})}await pause(620)}
    await pause(350);if(S.every(v=>v==C.part)){G.bravo(960,600);await pause(700);return true}
    Sons.bruit('rate',.5);await G.parler(C.dit_non,{valeurs:S.slice(0,-1).map(ecus).join(' ; ')+' et '+ecus(S.at(-1))+' '+mot(Math.max(...S))});for(const p of this.valeurs)p.e.hidden=true;G.dire(C.accueil);return false}
}
