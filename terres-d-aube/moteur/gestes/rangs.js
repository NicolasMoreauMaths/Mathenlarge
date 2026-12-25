// Les soldats du sergent : on tend une corde autour d'un rectangle, puis les soldats viennent s'y ranger.
// Rien n'est dit avant : ce sont les soldats qui répondent (des trous dans le dernier rang, ou des soldats restés dans la neige).
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser} from '../gestes.js';import {cap} from '../acteurs.js';
export class Rangs{
  constructor(G,C){this.G=G;this.C=C;this.k=0;[this.r,this.c]=C.depart;this.faits=[]
    // du sol de la cour (mètres vers l'est, mètres vers le nord) à la peinture, avec l'appareil qui a photographié le décor
    const{oeil:[ex,ey,ez],vise:[vx,vy,vz],angle}=C.appareil,d=[vx-ex,vy-ey,vz-ez],l=Math.hypot(...d),b=d[1]/l,h=d[2]/l,f=960/Math.tan(angle*Math.PI/360);
    this.sol=(x,y)=>{const p=y-ey,z=b*p-h*ez,u=-h*p-b*ez;return[960+f*(x-ex)/z,540-f*u/z,f/z]}}
  get t(){return this.C.vagues[this.k]}
  case(r,c){const P=this.C.place;return[P.ou[0]+c*P.pas[0],P.ou[1]-r*P.pas[1]]}
  coin(r,c){const P=this.C.place;return[P.ou[0]+(c-.5)*P.pas[0],P.ou[1]-(r-.5)*P.pas[1]]}
  async monter(){const G=this.G,C=this.C,n=C.soldat;await J.troupe.planche(n);const D=J.troupe.D[n],src=(await J.troupe.planche(n)).source,ppm=J.troupe.D.points_par_metre;this.im={};
    for(const[g,q]of Object.entries(D.gestes)){this.im[g]={duree:q.duree};for(const[a,L]of Object.entries(q.images))this.im[g][a]=L.map(([x,y,w,h,ox,oy])=>({t:new T.Texture({source:src,frame:new T.Rectangle(x,y,w,h)}),ax:-ox/w,ay:-oy/h}))}this.ech=D.echelle/ppm;
    this.terre=new T.Container();this.corde=new T.Container();this.foule=new T.Container();this.foule.sortableChildren=true;G.monde.addChild(this.terre,this.corde,this.foule);
    this.bords=[0,1,2,3].map(()=>{const s=new T.Container();this.corde.addChild(s);return s});this.piquets=[0,1,2,3].map(()=>G.objet('poteau',0,0,100,{dans:this.foule}));
    this.soldats=[];const V=this.C.attente;for(let i=0;i<Math.max(...C.vagues.map(v=>v.soldats));i++){const g=i%2,k=i>>1,li=k%V.lignes,co=(k/V.lignes)|0,x=(V.cote+co*V.pas[0]+(li%2)*.35)*(g?1:-1),y=V.ou+li*V.pas[1]+(co%2)*.3;this.soldats.push(this.soldat(x,y))}
    this.arriver(true);this.texte=G.plaquette('',()=>{const[a,b]=this.sol(...this.coin(0,(this.c-1)/2+.5));return[a,b-30]},'terre grand');this.total=G.plaquette('',()=>C.ou_total,'terre');this.liste=G.plaquette('',()=>C.ou_faits,'terre');this.liste.e.classList.add('faits');
    const poignee=(nom,fl,ou,bouge)=>{const p=G.prise(nom,()=>{const[x,y]=this.sol(...ou()),t=C.poignee;return[x,y+t/2,t,t]},{html:`<img src="images/icones/${fl}.svg" alt="">`,debut:()=>G.montre?.remove(),bouge:(X,Y)=>{const[x,y]=this.versSol(X,Y);bouge(x,y)}});p.b.classList.add('poignee');return p};const P=C.place,col=x=>Math.round((x-P.ou[0])/P.pas[0]+.5),ran=y=>Math.round((P.ou[1]-y)/P.pas[1]+.5);
    this.prises=[poignee(C.nom_coin,C.fleches[0],()=>{const[x,y]=this.coin(this.r,this.c);return[x+.55,y-.6]},(x,y)=>this.tendre(ran(y+.6),col(x-.55))),poignee(C.nom_large,C.fleches[1],()=>{const[x,y]=this.coin(this.r/2,this.c);return[x+.62,y+.15]},x=>this.tendre(this.r,col(x-.62))),poignee(C.nom_haut,C.fleches[2],()=>{const[x,y]=this.coin(this.r,this.c/2);return[x-.2,y-.6]},(x,y)=>this.tendre(ran(y+.6),this.c))];
    this.tendre(this.r,this.c,true);this.ecrire()}
  // l'inverse : du doigt au sol de la cour
  versSol(X,Y){let a=0,b=60;for(let i=0;i<28;i++){const m=(a+b)/2;this.sol(0,m)[1]>Y?a=m:b=m}const[x0,,k]=this.sol(0,a);return[(X-x0)/k,a]}
  debut(){const a=this.sol(...this.coin(this.r,this.c)),b=this.sol(...this.coin(this.r+2,this.c+3));this.G.main(a,b)}
  soldat(x,y){const s=new T.Sprite();this.foule.addChild(s);const a={s,x,y,x0:x,y0:y,g:'Idle',d:0,t:Math.random()*2,v:.85+Math.random()*.3,o:new T.Sprite(J.eff.halo)};a.o.anchor.set(.5);a.o.tint=0x0a1030;a.o.alpha=.6;this.terre.addChild(a.o);s.tint=[0xffffff,0xeef2ff,0xfff6ea][this.soldats.length%3];return a}
  // Ceux qui ne sont pas encore appelés attendent hors de la scène.
  arriver(net){const n=this.t.soldats;this.soldats.forEach((a,i)=>{const la=i<n;if(la&&(net||!a.la)){a.la=true;if(net){a.x=a.x0;a.y=a.y0}else{a.x=a.x0+(a.x0<0?-7:7);a.y=a.y0;this.aller(a,a.x0,a.y0,.1+Math.random()*.7)}}a.s.visible=a.o.visible=la})}
  // Une course jusqu'à un point, puis on se tourne vers le sergent.
  aller(a,x,y,attend=0){a.but=[x,y];a.att=attend;return new Promise(r=>a.fini=r)}
  tendre(r,c,muet){const P=this.C.place;r=Math.max(2,Math.min(P.max[0],r));c=Math.max(2,Math.min(P.max[1],c));if(!muet&&r==this.r&&c==this.c)return;this.r=r;this.c=c;if(!muet)Sons.bruit('clic',.2,.9+.03*(r+c));const Q=[[0,0],[0,c],[r,c],[r,0]].map(q=>this.sol(...this.coin(...q)));
    this.bords.forEach((s,i)=>{const a=Q[i],b=Q[(i+1)%4],h=.14*(a[2]+b[2])/2;s.position.set(a[0],a[1]-h*.8);s.rotation=Math.atan2(b[1]-a[1],b[0]-a[0]);const t=this.G.im.corde,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/(t.width*h/t.height)));while(s.children.length<n){const m=new T.Sprite(t);m.anchor.set(0,.5);s.addChild(m)}s.children.forEach((m,j)=>{m.visible=j<n;m.scale.set(l/n/t.width,h/t.height);m.x=j*l/n})});this.piquets.forEach((s,i)=>{const[x,y,k]=Q[i];s.scale.set(k*.8/s.texture.height);s.position.set(x,y+k*.06);s.zIndex=y});
    this.marques?.destroy({children:true});this.marques=new T.Container();this.terre.addChildAt(this.marques,0);for(let i=0;i<r;i++)for(let j=0;j<c;j++){const[x,y,k]=this.sol(...this.case(i,j)),m=new T.Sprite(J.eff.halo);m.anchor.set(.5);m.position.set(x,y);m.width=k*.8;m.height=k*.42;m.tint=0xffe9b0;m.alpha=.95;this.marques.addChild(m)}if(!muet)this.ecrire()}
  ecrire(){const C=this.C;this.texte.e.innerHTML=C.dit_rangs.replace('{r}',`<b>${this.r}</b>`).replace('{c}',`<b>${this.c}</b>`);this.total.e.innerHTML=C.dit_total.replace('{n}',`<b>${this.t.soldats}</b>`);this.liste.e.hidden=!this.faits.length;this.liste.e.innerHTML=this.faits.map(([r,c])=>C.dit_fait.replace('{r}',r).replace('{c}',c)).join('')}
  pas(s){this.tendre(this.r,this.c+s)}
  touche(e){const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!m)return false;this.G.montre?.remove();this.tendre(this.r+m[0],this.c+m[1]);return true}
  pret(){return true}
  maj(dt){const f=this.im;for(const a of this.soldats){if(!a.la)continue;if(a.but){if(a.att>0)a.att-=dt;else{const dx=a.but[0]-a.x,dy=a.but[1]-a.y,l=Math.hypot(dx,dy),p=this.C.vitesse*a.v*dt;if(l<=p){[a.x,a.y]=a.but;a.but=null;a.g='Idle';a.d=0;a.fini?.()}else{a.x+=dx/l*p;a.y+=dy/l*p;const c=cap(dx,-dy);if(f.Running_A){a.g='Running_A';a.d=f.Running_A[c]?c:[0,2,2,4,4,6,6,0][c]}else a.d=c}}}
      a.t+=dt;const G=f[a.g],L=G[a.d]||G[0],q=L[Math.floor(a.t/G.duree*L.length)%L.length],[x,y,k]=this.sol(a.x,a.y),e=k*this.ech;a.s.texture=q.t;a.s.anchor.set(q.ax,q.ay);a.s.scale.set(e);a.s.position.set(x,y-(a.saut||0)*k);a.s.zIndex=y;a.o.position.set(x,y);a.o.width=k*.95;a.o.height=k*.4}}
  async verifier(){const G=this.G,C=this.C,n=this.t.soldats,{r,c}=this,places=r*c,L=this.soldats.slice(0,n);G.dire('');for(const p of[this.total,this.texte])p.e.hidden=true;Sons.bruit('charge',.35,1.3);this.marques.alpha=.45;
    // les plus proches des places les prennent : personne ne traverse toute la cour
    const Q=[];for(let i=0;i<Math.min(n,places);i++)Q.push([i/c|0,i%c]);const libres=new Set(L);Q.sort((a,b)=>Math.abs(b[1]-c/2)-Math.abs(a[1]-c/2));const va=Q.map(([i,j])=>{const[x,y]=this.case(i,j);let m=null,d=1e9;for(const a of libres){const q=(a.x-x)**2+(a.y-y)**2;if(q<d){d=q;m=a}}libres.delete(m);return this.aller(m,x,y,i*.07+Math.random()*.12)});let pas=0;const bruit=setInterval(()=>{if(pas++<9)Sons.bruit('coup',.1,1.7+Math.random()*.4)},150);await Promise.all(va);clearInterval(bruit);await pause(350);
    const reste=n-places,rangees=[...Array(r).keys()].map(i=>Math.max(0,Math.min(c,n-i*c)));let compte=0;const pl=G.plaquette('',()=>C.ou_total,'terre grand');
    for(const[i,k]of rangees.entries()){if(!k)break;compte+=k;pl.e.innerHTML=C.dit_compte.replace('{n}',`<b>${compte}</b>`);Sons.bruit('clic',.45,.8+i*.06);const M=L.filter(a=>!libres.has(a)&&Math.abs(a.y-this.case(i,0)[1])<.01);J.anime(.24,q=>M.forEach(a=>a.saut=Math.sin(q*Math.PI)*.22)).then(()=>M.forEach(a=>a.saut=0));await pause(r>6?170:230)}await pause(300);
    let ok=false;const deja=this.faits.find(([a,b])=>a==r&&b==c),couche=this.faits.find(([a,b])=>a==c&&b==r),plus={r,c,n,reste,manque:-reste,s:Math.abs(reste)>1?'s':''};
    if(reste>0){Sons.bruit('rate',.5);const R=[...libres];J.anime(1,q=>R.forEach((a,i)=>a.saut=Math.abs(Math.sin(q*Math.PI*3+i))*.25)).then(()=>R.forEach(a=>a.saut=0));await G.parler(C.dit_reste,plus)}
    else if(reste<0){Sons.bruit('rate',.5);const vides=[];for(let i=n;i<places;i++){const p=this.marques.children[i];p.tint=0xff6a4a;vides.push(p)}this.marques.alpha=1;J.anime(1.2,q=>vides.forEach(p=>p.alpha=.6+.4*Math.sin(q*Math.PI*4)));await pause(700);await G.parler(-reste>=c?C.dit_rang_vide:C.dit_trous,plus)}
    else if(deja||couche){Sons.bruit('rate',.4);await G.parler(deja?C.dit_deja:C.dit_couche,plus)}
    else{ok=true;G.bravo(...this.sol(0,20).slice(0,2));pl.e.innerHTML=C.ecrit.replace('{r}',r).replace('{c}',c).replace('{n}',n);J.anime(.9,q=>L.forEach((a,i)=>a.saut=Math.abs(Math.sin(q*Math.PI*2))*.3)).then(()=>L.forEach(a=>a.saut=0));await pause(1500)}
    pl.e.remove();if(ok){this.faits.push([r,c]);if(this.faits.length>=(this.t.facons||1)){if(this.k+1>=C.vagues.length)return true;const dit=this.t.suite;await G.parler(dit);this.k++;this.faits=[];await this.rompre();this.arriver();await pause(900)}else{await G.parler(C.dit_encore[this.faits.length-1]);await this.rompre()}}
    else await this.rompre();G.z.querySelector('.calcul').innerHTML='';for(const p of[this.total,this.texte])p.e.hidden=false;this.tendre(this.r,this.c,true);this.ecrire();G.dire(this.t.accueil||C.accueil);return false}
  // Rompez les rangs : chacun retourne attendre dans la neige.
  async rompre(){this.marques.alpha=0;await Promise.all(this.soldats.filter(a=>a.la&&(a.x!=a.x0||a.y!=a.y0)).map(a=>this.aller(a,a.x0,a.y0,Math.random()*.25)))}
}
