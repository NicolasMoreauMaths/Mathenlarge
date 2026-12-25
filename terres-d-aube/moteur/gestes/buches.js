// Le bois de Givrepic : on partage un chargement de bûches en tas, puis on pose des tas sur la luge de chaque famille.
// Rien n'est dit avant le départ : ce sont les bûches qui répondent (des tas pas pareils, une luge trop lourde ou trop légère).
// Nombres et textes : contenu/gestes.json → buches. commandes : pour chaque famille, plusieurs chargements ; après une erreur, on en apporte un autre.
import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {frac} from '../interface.js';
export class Buches{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.p=1;this.charge=[];this.faites=[]}
  get cmd(){return this.C.commandes[this.k]}
  get t(){const c=this.cmd.choix[this.v%this.cmd.choix.length];return{n:c.n,a:c.a,b:c.b}}
  async monter(){const G=this.G,C=this.C;this.L=[];this.z=G.monde;this.z.sortableChildren=true;
    const[lx,ly]=C.luge.ou;this.oluge=G.ombre(lx,ly-10,C.luge.haut*2.1,C.luge.haut*.4,.55);this.luge=G.objet('luge',lx,ly,C.luge.haut);this.luge.zIndex=ly;this.dx=0;
    this.titre=G.plaquette('',()=>C.ou_titre,'terre grand');this.combien=G.plaquette('',()=>C.ou_combien,'tas');this.sur=G.plaquette('',()=>[lx+this.dx,ly+42],'terre');
    this.pl=G.prise(C.nom_luge,()=>[lx,ly+20,C.luge.haut*1.9,C.luge.haut*2.1],{clic:()=>{if(this.charge.length)this.rendre(this.charge.at(-1))}});
    const T=C.tas;this.poignee=G.prise(C.nom_poignee,()=>{const q=this.places(this.p),x=Math.max(...q.map(a=>a[0]))+this.large(this.p)/2+46;return[Math.min(x,T.droite+70),T.bas+C.poignee/2-10,C.poignee,C.poignee]},{html:`<img src="images/icones/arrows-horizontal.svg" alt="">`,debut:()=>{G.montre?.remove();this.px=null;this.p0=this.p},bouge:X=>{this.px??=X;this.partager(this.p0+Math.round((X-this.px)/C.pas_poignee))}});this.poignee.b.classList.add('poignee');
    this.apporter(true);this.ecrire()}
  debut(){const[x,y,w,h]=this.poignee.ou();this.G.main([x,y-h/2],[x+260,y-h/2])}
  // Un nouveau chargement : toutes les bûches en un seul tas.
  apporter(net){const n=this.t.n,G=this.G;while(this.L.length<n){const s=G.objet('buche',0,0,60,{ax:.5,ay:1});s.x=this.C.tas.gauche-300;s.y=this.C.tas.bas;this.L.push({s,i:this.L.length})}this.L.forEach((b,i)=>b.s.visible=i<n);this.charge=[];this.partager(1,true);if(net)for(const b of this.L)b.s.position.set(b.x,b.y)}
  // Combien de bûches dans le tas i ? Le reste ne va nulle part : il traîne dans la neige.
  get chacun(){return Math.floor(this.t.n/this.p)}
  get reste(){return this.t.n%this.p}
  taille(){const n=Math.max(1,this.chacun);return Math.min(62,this.large(this.p)/this.base(n)*1.02)}
  base(n){let b=1;while(b*(b+1)/2<n)b++;return b}
  large(p){const T=this.C.tas,c=p>6?Math.ceil(p/2):p;return Math.min(400,(T.droite-T.gauche)/c-26)}
  places(p){const T=this.C.tas,l=p>6?2:1,c=Math.ceil(p/l),w=Math.min(440,(T.droite-T.gauche)/c),x0=T.gauche+w/2+(p==1?120:0);return Array.from({length:p},(_,i)=>{const r=Math.floor(i/c);return[x0+(i%c)*w,T.bas-(l==2?(1-r)*T.rang:0)]})}
  // Une pyramide : la rangée du bas, puis une de moins, etc.
  pyramide(n,x,y,d){const b=this.base(n),Q=[];let r=0,k=b;for(let i=0;i<n;i++){if(r>=k){r=0;k--}Q.push([x+(r-(k-1)/2)*d,y-(b-k)*d*.8]);r++}return Q}
  partager(p,force){p=Math.max(1,Math.min(this.C.tas.max,p));if(p==this.p&&!force)return;this.p=p;this.charge=[];if(!force)Sons.bruit('coup',.18,1.3+p*.05);
    const d=this.taille(),q=this.places(p),c=this.chacun;this.tas=q.map(([x,y],i)=>({i,x,y,d,L:this.L.slice(i*c,(i+1)*c)}));for(const t of this.tas)this.poser(t,t.x,t.y,d);
    const T=this.C.tas,R=this.L.slice(p*c,this.t.n);R.forEach((b,i)=>this.vers(b,T.gauche+40+i*62,T.reste+(i%2)*16,48,((i*37)%5-2)*.25));this.perdues=R;
    for(const x of this.pr||[])this.G.retirerPrise(x);this.pr=c?this.tas.map(t=>{const P=this.G.prise(this.C.nom_tas.replace('{n}',c),()=>{const h=Math.max(70,this.base(c)*t.d*.8+20),w=Math.max(80,this.base(c)*t.d+10);return[t.X??t.x,(t.Y??t.y)+10,w,h]},{clic:()=>this.charge.includes(t)?this.rendre(t):this.charger(t),debut:()=>{this.G.montre?.remove();t.tenu=true;for(const b of t.L)b.s.zIndex=3000},bouge:(X,Y)=>{this.poser(t,X,Y+this.base(c)*t.d*.35,t.d,true);const[a,b]=this.C.luge.ou;this.luge.tint=Math.hypot(X-a,(Y-b)*1.1)<330?0xffe9b0:0xffffff},fin:(X,Y,ok)=>{t.tenu=false;this.luge.tint=0xffffff;const[a,b]=this.C.luge.ou;if(ok&&Math.hypot(X-a,(Y-b)*1.1)<330)this.charger(t);else if(this.charge.includes(t))this.rendre(t);else this.poser(t,t.x,t.y,t.d)}});return P}):[];this.ecrire()}
  poser(t,x,y,d,net){t.X=x;t.Y=y;this.pyramide(t.L.length,x,y,d).forEach(([X,Y],i)=>{const b=t.L[i];if(net){b.x=X;b.y=Y;b.h=d;b.r=0;b.s.position.set(X,Y);b.vit=0}else this.vers(b,X,Y,d);if(!t.tenu)b.s.zIndex=y-i*.01+(this.charge.includes(t)?400:0)})}
  vers(b,x,y,h,r=0){Object.assign(b,{x,y,h,r,vit:.8+Math.random()*.5})}
  charger(t){if(!this.charge.includes(t))this.charge.push(t);this.ranger();Sons.bruit('coup',.35,.9+this.charge.length*.06)}
  rendre(t){this.charge=this.charge.filter(x=>x!==t);this.poser(t,t.x,t.y,t.d);this.ranger();Sons.bruit('clic',.35,.8)}
  // Les tas chargés se serrent sur la luge, l'un derrière l'autre.
  ranger(){const[x,y]=this.C.luge.ou,n=this.charge.length,W=this.C.luge.haut*1.55,d=n?Math.min(this.charge[0].d,54,W/n/this.base(this.chacun)*1.25):0;this.charge.forEach((t,i)=>this.poser(t,x-10+this.dx+(i-(n-1)/2)*Math.min(W/n,d*this.base(this.chacun)*.95),y-this.C.luge.haut*.62,d));this.ecrire()}
  ecrire(){const C=this.C,t=this.t,s=x=>x>1?'s':'';this.titre.e.innerHTML=C.dit_titre.replace('{qui}',this.cmd.qui).replace('{f}',frac(t.a,t.b)).replace('{n}',t.n);const m=this.charge.length;this.sur.e.innerHTML=(m?C.dit_luge:C.dit_vide).replaceAll('{m}',m).replaceAll('{s}',s(m));this.G.montrer(this.cmd.bouton||C.bouton);
    this.combien.l=0;this.titre.l=0;this.sur.l=0;this.combien.e.innerHTML=`<span>${(this.p>1?C.dit_tas:C.dit_un).replace('{p}',`<b>${this.p}</b>`).replace('{c}',`<b>${this.chacun}</b>`).replace('{n}',t.n)}</span>`+(this.reste?`<span class="trop">${C.dit_reste.replaceAll('{r}',this.reste).replaceAll('{s}',s(this.reste)).replace('{t}',this.reste>1?'nt':'')}</span>`:'')}
  pas(s){this.G.montre?.remove();this.partager(this.p+s)}
  touche(e){if(e.key=='ArrowUp'||e.key==' '){const t=this.tas.find(t=>!this.charge.includes(t));if(t&&t.L.length)this.charger(t);return true}if(e.key=='ArrowDown'){if(this.charge.length)this.rendre(this.charge.at(-1));return true}return false}
  pret(){return this.charge.length>0}
  maj(dt){for(const b of this.L){if(!b.s.visible||b.x===undefined)continue;const k=Math.min(1,dt*9*(b.vit||9));b.s.x+=(b.x-b.s.x)*k;b.s.y+=(b.y-b.s.y)*k;b.s.scale.set(mel(b.s.scale.y,(b.h||50)*1.12/b.s.texture.height,k));b.s.rotation=mel(b.s.rotation,b.r||0,k)}}
  // La luge s'en va, tirée hors de la scène ; les bûches chargées partent avec elle.
  async glisser(de,a,duree){const[x,y]=this.C.luge.ou,L=this.charge.flatMap(t=>t.L),X=L.map(b=>b.x-this.dx);Sons.bruit('herbe',.5,.7);await J.anime(duree,k=>{this.dx=mel(de,a,k*k);this.luge.x=this.oluge.x=x+this.dx;L.forEach((b,i)=>{b.x=b.s.x=X[i]+this.dx});if(Math.random()<.5){const[u,v]=this.G.pos([x+this.dx-120,y]);this.G.gerbe(u,v,'halo',0xffffff,{nb:1,force:.12,taille:.5,vie:.5})}})}
  async verifier(){const G=this.G,C=this.C,{n,a,b}=this.t,m=this.charge.length,pris=m*this.chacun,bon=n/b*a,plus={qui:this.cmd.qui,n,a,b,p:this.p,m,pris,r:this.reste,s:this.reste>1?'s':''},dire=L=>G.parler(L.map(x=>x.replace('{voix}',this.cmd.voix)),plus);G.dire('');
    if(!this.reste&&pris==bon){this.faites.push(`${frac(a,b)} de ${n} = <b>${bon}</b>`);G.bravo(...C.luge.ou);await pause(700);const pareil=this.p!=b;if(pareil)await dire(C.dit_pareil);await dire(this.cmd.merci);const nb=this.charge.flatMap(t=>t.L);await this.glisser(0,900,1.1);for(const q of nb)q.s.visible=false;
      if(this.k+1>=C.commandes.length)return true;this.k++;this.v=0;this.dx=0;this.luge.x=this.oluge.x=C.luge.ou[0];this.luge.alpha=0;J.anime(.5,k=>this.luge.alpha=k);for(const q of this.L){q.s.x=C.tas.gauche-400;q.s.y=C.tas.bas}this.apporter();await dire(this.cmd.debut);G.dire(this.cmd.accueil||C.accueil);return false}
    Sons.bruit('rate',.5);J.anime(.4,k=>{this.luge.rotation=Math.sin(k*18)*.02*(1-k)});await pause(450);
    // Une réponse qui dit ce qui se voit, et une question. Jamais le nombre de tas à faire.
    await dire(this.reste?C.dit_inegal:this.p!=b&&this.p%b?C.dit_partage:pris>bon?C.dit_trop:C.dit_peu);this.v++;this.charge=[];this.dx=0;for(const q of this.L)q.s.zIndex=0;this.apporter();await dire(C.dit_autre);G.dire(this.cmd.accueil||C.accueil);return false}
}
