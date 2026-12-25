// Les wagonnets : on accroche des wagonnets, et on met de côté les cristaux qui ne rempliront pas un wagonnet entier.
// Rien n'est dit avant le départ : c'est le chargement qui répond (un wagonnet à moitié vide, des cristaux oubliés par terre).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Wagons{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.w=[];this.sac=0}
  get t(){return this.C.trains[this.k]}
  async monter(){const G=this.G,C=this.C,V=C.voie,S=C.sacoche,A=C.tas;this.fond=new T.Container();this.dessus=new T.Container();G.monde.addChild(this.fond,this.dessus);
    G.ombre(A.ou[0],A.ou[1]-14,A.large*1.25,A.large*.3,.6);this.tas=new T.Container();G.monde.addChild(this.tas);G.ombre(S.ou[0],S.ou[1]-8,S.haut*1.1,S.haut*.3,.6);this.poche=new T.Container();G.monde.addChild(this.poche);G.objet('sacoche',...S.ou,S.haut);
    const eclat=(x,y)=>G.objet('eclat_bleu',x,y,A.haut);let tenu=null;
    G.prise(C.nom_tas,()=>[A.ou[0],A.ou[1]+10,A.large*1.05,A.haut*4],{clic:()=>this.cote(1,A.ou),debut:()=>{tenu=eclat(...A.ou)},bouge:(X,Y)=>tenu.position.set(X,Y+A.haut/2),fin:(X,Y,bon)=>{tenu.destroy();if(bon&&Math.hypot(X-S.ou[0],Y-S.ou[1]+S.haut/2)<S.haut)this.cote(1,[X,Y])}});
    G.prise(C.nom_sac,()=>[...S.ou,S.haut*.95,S.haut],{clic:()=>this.cote(-1)});
    G.prise(C.plus,()=>[V.garage[0],V.garage[1],V.large*1.1,V.large*.95],{clic:()=>this.pas(1)});this.garage=G.objet('wagonnet',...V.garage,10);this.garage.scale.set(V.large/this.garage.texture.width);this.hw=this.garage.height;
    this.pT=G.plaquette('',()=>[A.ou[0],A.ou[1]+36],'terre');this.pS=G.plaquette('',()=>[S.ou[0],S.ou[1]+36],'terre');this.pW=G.plaquette('',()=>[960,V.y-this.hw-V.dessus],'terre');this.pP=G.plaquette('',()=>[V.garage[0],V.garage[1]+36],'terre');this.ecrire();this.empiler()}
  debut(){const V=this.C.voie;this.G.main([V.garage[0],V.garage[1]-60],[V.garage[0]+420,V.y-60])}
  ecrire(){const C=this.C,t=this.t,s=n=>n>1?'s':'';this.pT.e.innerHTML=C.dit_tas.replace('{n}',`<b>${t.total}</b>`);this.pP.e.innerHTML=C.dit_plein.replace('{n}',`<b>${t.par}</b>`);this.pS.e.innerHTML=C.dit_sac.replace('{n}',`<b>${this.sac}</b>`);this.pW.e.hidden=!this.w.length;this.pW.e.innerHTML=C.dit_wagons.replace('{n}',`<b>${this.w.length}</b>`).replaceAll('{s}',s(this.w.length))}
  // Le tas de cristaux : autant d'éclats qu'il en reste vraiment par terre.
  empiler(n=this.t.total-this.sac){const G=this.G,A=this.C.tas;this.tas.removeChildren().forEach(c=>c.destroy());let r=0,k=0,l=Math.ceil((Math.sqrt(8*n+1)-1)/2),x=0;const L=[];while(k<n&&l>0){for(x=0;x<l&&k<n;x++,k++)L.push([(x-(l-1)/2)*A.large/11+((k*7)%5-2)*2,-r*A.haut*.42-(k*3)%4]);r++;l--}
    for(const[dx,dy]of L.reverse()){const s=G.objet('eclat_bleu',A.ou[0]+dx,A.ou[1]+dy,A.haut,{dans:this.tas});s.scale.x*=dx*7%2>1?-1:1}this.eclats=this.tas.children.length}
  cote(s,de){const C=this.C,G=this.G;G.montre?.remove();if(s>0&&this.sac>=C.sacoche.max){G.dire(C.sac_plein);return}if(s<0&&!this.sac)return;this.sac+=s;Sons.bruit('Cristal',.3,1+this.sac*.06);this.empiler();this.ecrire();const S=C.sacoche,a=s>0?de:[S.ou[0],S.ou[1]-S.haut*.6],b=s>0?[S.ou[0],S.ou[1]-S.haut*.6]:C.tas.ou,o=G.objet('eclat_bleu',...a,C.tas.haut);J.anime(.3,k=>{if(o.destroyed)return;o.position.set(mel(a[0],b[0],k),mel(a[1],b[1],k)-Math.sin(k*Math.PI)*70)}).then(()=>o.destroyed||o.destroy());G.jauge()}
  x(i,n=this.w.length){const V=this.C.voie,p=Math.min(V.pas,V.place/Math.max(1,n));return 960+V.decale+((n-1)/2-i)*p}
  taille(n=this.w.length){const V=this.C.voie;return Math.min(1,V.place/Math.max(1,n)/V.pas)}
  ranger(d=.35){this.w.forEach((w,i)=>{const x0=w.x,x=this.x(i),s0=w.scale.x,s=this.taille();w.but=x;J.anime(d,k=>{if(w.destroyed||w.but!==x)return;w.x=mel(x0,x,lisser(k));w.scale.set(mel(s0,s,lisser(k)))})})}
  pas(s){const G=this.G,C=this.C,V=C.voie;G.montre?.remove();if(s>0){if(this.w.length>=V.max){G.dire(C.trop_long);return}const w=new T.Container();w.pierres=new T.Container();const c=new T.Sprite(G.im.wagonnet);c.anchor.set(.5,1);c.scale.set(V.large/c.texture.width);w.addChild(w.pierres,c);w.position.set(-160,V.y);w.scale.set(this.taille());w.n=0;this.fond.addChild(w);this.w.push(w);Sons.bruit('coup',.18,1.7)}
    else{const w=this.w.pop();if(!w)return;Sons.bruit('clic',.35,.7);const x0=w.x;w.but=null;J.anime(.4,k=>{if(!w.destroyed)w.x=x0-k*k*900}).then(()=>w.destroyed||w.destroy({children:true}))}
    this.ranger();this.ecrire();G.jauge()}
  touche(e){if(e.key=='Backspace'){this.pas(-1);return true}if(e.key==' '||e.key.toLowerCase()=='c'){this.cote(1,this.C.tas.ou);return true}if(e.key.toLowerCase()=='x'){this.cote(-1);return true}return false}
  pret(){return this.w.length>0}
  deposer(w){const G=this.G,V=this.C.voie,p=this.t.par,i=w.n++,l=Math.ceil(p/2),r=i<l?0:1,n=r?p-l:l,k=r?i-l:i,s=new T.Sprite(G.im.eclat_bleu);s.anchor.set(.5,1);s.scale.set(V.pierre/s.texture.height);s.position.set((k-(n-1)/2)*V.large*.74/l,-this.hw*(r?.8:.62));r?w.pierres.addChildAt(s,0):w.pierres.addChild(s)}
  // Les cristaux tombent dans les wagonnets, l'un après l'autre, et le compte s'écrit au fur et à mesure.
  async verifier(){const G=this.G,C=this.C,t=this.t,V=C.voie;G.dire('');let reste=t.total-this.sac,verse=0;const pl=G.plaquette('',()=>C.compteur,'grand'),n=this.w.length;this.pW.e.hidden=true;await pause(250);
    for(const[i,w]of this.w.entries()){const de=C.tas.ou,nb=Math.min(t.par,reste);w.mis=nb;for(let k=0;k<nb;k++){reste--;const o=G.objet('eclat_bleu',de[0],de[1]-60,C.tas.haut,{dans:this.dessus}),x=w.x,y=V.y-this.hw*.7;J.anime(.34,q=>{if(!o.destroyed)o.position.set(mel(de[0],x,q),mel(de[1]-60,y,q)-Math.sin(q*Math.PI)*190)}).then(()=>{if(o.destroyed)return;o.destroy();this.deposer(w);Sons.bruit('Cristal',.16,.9+k*.08)});await pause(i<2?75:38)}
      this.empiler(reste);verse+=nb;await pause(360);pl.e.innerHTML=`<b>${verse}</b>`;Sons.bruit('clic',.4,.8+i*.05);if(!reste&&nb<t.par)break}
    await pause(450);while(this.dessus.children.length)await pause(60);const der=this.w.find(w=>(w.mis||0)<t.par);
    if(der){const x=der.x;Sons.bruit('rate',.5);await J.anime(.6,k=>{der.rotation=Math.sin(k*Math.PI*3)*.09*(1-k);der.x=x});await G.parler(der.mis?C.dit_trop:C.dit_vide,{a:der.mis,par:t.par,manque:t.par-der.mis})}
    else if(reste){Sons.bruit('rate',.5);await G.parler(reste>=t.par?C.dit_peu:C.dit_oubli,{reste,s:reste>1?'s':'',par:t.par})}
    else if(this.sac>=t.par){Sons.bruit('rate',.5);await G.parler(C.dit_garde,{sac:this.sac,par:t.par})}
    else{ // tout le train part, et ce qui reste est pour l'élève
      G.bravo(960,V.y-120);G.z.querySelector('.calcul').innerHTML='';G.phrase('');pl.e.innerHTML=C.ecrit.replace('{total}',t.total).replace('{par}',t.par).replace('{n}',n).replace('{r}',`<b>${this.sac}</b>`);await pause(1500);Sons.bruit('charge',.5);const X=this.w.map(w=>w.x);await J.anime(1.5,k=>this.w.forEach((w,i)=>w.x=X[i]+k*k*2300));pl.e.remove();
      for(const w of this.w)w.destroy({children:true});this.w=[];if(this.k+1>=C.trains.length)return true;this.k++;this.sac=0;this.ecrire();this.empiler();await G.parler(C.suite);G.dire(C.accueil2||C.accueil);return false}
    pl.e.remove();for(const w of this.w){w.pierres.removeChildren().forEach(c=>c.destroy());w.n=w.mis=0;w.rotation=0}this.empiler();this.ecrire();G.dire(C.accueil);return false}
}
