// Les tactiques : une par type de Familier. Chacune se lance avec un petit défi de maths, joué dans la scène. Quand l'adversaire lance la sienne, le même défi permet de la déjouer.
// Textes, effets, niveaux : contenu/tactiques.json. Les objets peints : atelier/tactiques.py.
// Un geste = monter() (les objets), placer() (selon l'écran), juger() (rend [juste, nombres pour le texte]), montrer() (la bonne réponse, après une erreur).
import {Reglages} from './reglages.js';import * as T from '../lib/bibliotheques.js';import {el,fr,ico,frac} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';
const pause=Reglages.pause,lisser=k=>k*k*(3-2*k),mel=(a,b,k)=>a+(b-a)*k,PI=Math.PI,de=L=>L[Math.random()*L.length|0],entre=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),melange=L=>{L=[...L];for(let i=L.length;i>1;){const j=Math.random()*i--|0;[L[i],L[j]]=[L[j],L[i]]}return L},egal=(a,b)=>Math.abs(a-b)<1e-6;
// Jusqu'aux millièmes (fr() s'arrête aux centièmes).
const num=v=>String(Math.round(v*1000)/1000).replace('.',',');
const parties=L=>L.reduce((P,x)=>[...P,...P.map(p=>[...p,x])],[[]]),somme=L=>L.reduce((a,b)=>a+b,0);
export class Defi{
  constructor(D,o){Object.assign(this,o);this.D=D;this.J=D.J;this.z=D.z;this.t0=0;this.objets=[];this.pts=[];this.c=new T.Container();this.J.app.stage.addChild(this.c);this.couleur=parseInt(this.J.D.fam.types[this.type].couleur.slice(1),16);
    this.voile=new T.Sprite(T.Texture.WHITE);this.voile.tint=0x0a0722;this.voile.alpha=0;this.c.addChild(this.voile)}
  images=[];
  async charger(){const E=this.J.eff;for(const n of this.images)E['t_'+n]??=await T.Assets.load({src:`images/manip/${n}.webp`,data:{autoGenerateMipmaps:true}})}
  sprite(n,w,parent=this.c){const s=new T.Sprite(this.J.eff['t_'+n]??this.J.eff[n]);s.anchor.set(.5);if(w){s.width=w;s.scale.y=s.scale.x}parent.addChild(s);return s}
  texte(t,taille,parent=this.c,o={}){const x=new T.Text({text:t,style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:taille*2,fill:o.fill??0xffffff,stroke:{color:o.bord??0x1c0f22,width:taille*.36,join:'round'}}});x.anchor.set(.5);x.scale.set(.5);parent.addChild(x);return x}
  // Un nombre, ou une fraction [a, b] écrite avec sa barre.
  nombre(v,taille,parent,o){if(!Array.isArray(v))return this.texte(num(v),taille,parent,o);const c=new T.Container(),q=taille*.86,w=q*.34*(1+Math.max(...v.map(x=>String(x).length)));this.texte(String(v[0]),q,c,o).y=-q*.6;this.texte(String(v[1]),q,c,o).y=q*.6;c.addChild(new T.Graphics().roundRect(-w-2,-q*.05-2,w*2+4,q*.1+4,3).fill(o?.bord??0x1c0f22).roundRect(-w,-q*.05,w*2,q*.1,2).fill(o?.fill??0xffffff));parent.addChild(c);return c}
  // Un endroit que l'on touche : un vrai bouton posé dessus, pour le doigt, la souris et le clavier.
  prise(nom,fn){const e=el(`<button class="pt" aria-label="${nom}"></button>`),p={e,X:0,Y:0,pos:(x,y,w,h=w)=>{p.X=x;p.Y=y;Object.assign(e.style,{width:w+'px',height:h+'px',transform:`translate(${x-w/2}px,${y-h/2}px)`})}};e.onclick=()=>{if(!this.fini)fn(p)};this.z.append(e);this.pts.push(p);return p}
  get p(){return this.palier}
  // Entre la consigne et les boutons : la place du jeu.
  cadre(){const y=(e,b)=>e?Ecran.point({clientX:Ecran.pivote?e.getBoundingClientRect()[b=='bottom'?'left':'right']:0,clientY:e.getBoundingClientRect()[b]})[1]:null,m=.012*Ecran.h,a=Ecran.pivote?this.mot.offsetTop+this.mot.offsetHeight:y(this.mot,'bottom'),b=Ecran.pivote?this.barre.offsetTop:y(this.barre,'top'),L=Math.min(Ecran.l*.94,Ecran.h*1.75);return{x0:(Ecran.l-L)/2,x1:(Ecran.l+L)/2,y0:a+m,y1:(this.boutons?b:Ecran.h*.97)-m,l:L,h:(this.boutons?b:Ecran.h*.97)-a-2*m,cx:Ecran.l/2,cy:(a+(this.boutons?b:Ecran.h*.97))/2}}
  // n objets éparpillés sur deux rangs, sans se toucher.
  semer(L,ratio=1,prop=.86){const C=this.cadre(),n=L.length,h1=Math.ceil(n/2),ch=C.h/2,cw=Math.min(C.l/h1,ch*ratio*1.75),w=Math.min(cw*prop,ch*ratio*.94);L.forEach((o,i)=>{const r=i<h1?0:1,k=r?i-h1:i,m=r?n-h1:h1;o.dx??=Math.random()-.5;o.dy??=Math.random()-.5;o.X=C.cx+(k-(m-1)/2)*cw+o.dx*(cw-w)*.8;o.Y=C.y0+ch*(r+.5)+o.dy*Math.max(0,ch-w/ratio)*.7;o.w=w;o.taille?.(w);o.pr.pos(o.X,o.Y,Math.min(cw*.97,w*1.08),Math.min(ch*.97,w/ratio*1.12))});return w}
  controle(){return''}
  async jouer(){const{D,z,J}=this,t=this.t;await this.charger();this.creer();const f=s=>D.remplir(s,this.mots());this.mot=el(`<div class="defi_mot bois ${this.contre?'riposte':''}">${f(this.consigne())}</div>`);
    this.barre=el(`<div class="ordres defi"><div class="rangee">${this.controle()}${this.boutons?`<button class="gros">${ico(this.contre?'shield':'sparkle')} ${this.contre?t.bouton2:t.bouton}</button>`:''}<button class="rondb aide" aria-label="Un rappel">${ico('question')}</button></div></div>`);z.querySelector('.ordres')?.remove();z.append(this.mot,this.barre);z.classList.add('defi');
    this.monter();this.placer();this.c.alpha=0;J.anime(.35,k=>{this.c.alpha=k;this.voile.alpha=.62*k});Sons.bruit(this.type,.35);
    await new Promise(r=>{this.fin=()=>{if(!this.fini){this.fini=true;r()}};const ok=this.barre.querySelector('.gros');if(ok)ok.onclick=()=>{if(this.pret?.()===false){Sons.bruit('coup',.3,1.6);return}Sons.bruit('clic',.5);this.fin()};
      this.barre.querySelector('.aide').onclick=e=>{Sons.bruit('page',.4);this.mot.innerHTML=f(this.indice());this.aider?.();this.placer();e.currentTarget.blur()};
      this.clav=e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(v){if(this.fleche)this.fleche(v[0]||-v[1]);else{const a=this.pts.find(p=>p.e===document.activeElement)||{X:Ecran.l/2-v[0]*Ecran.l,Y:Ecran.h/2-v[1]*Ecran.h},b=this.pts.filter(p=>p!==a&&!p.e.disabled).map(p=>{const x=p.X-a.X,y=p.Y-a.Y,le=x*v[0]+y*v[1],cote=Math.abs(x*v[1])+Math.abs(y*v[0]);return[le>4?le+cote*2.5:1e9,p]}).sort((x,y)=>x[0]-y[0])[0];if(b&&b[0]<1e9)b[1].e.focus()}}else if(e.key=='Enter'&&ok&&document.activeElement?.className!='pt')ok.click();else return;e.preventDefault();e.stopPropagation()};addEventListener('keydown',this.clav,true)});
    removeEventListener('keydown',this.clav,true);this.barre.style.visibility='hidden';for(const p of this.pts)p.e.disabled=true;const[ok,mots={}]=await this.juger(),W={...this.mots(),...mots};this.ok=ok;
    if(ok){Sons.bruit('juste',.6);await this.celebrer?.()}else{Sons.bruit('rate',.5);this.mot.innerHTML=D.remplir(t.faux,W);this.mot.classList.add('rate');this.montrer?.(W);await pause(3000)}
    return{ok,...W}}
  mots(){return{moi:this.a.nom,eux:this.d.nom,nom:this.D.S.nom,...this.N}}
  consigne(){return this.contre?this.t.riposte:this.t.consigne}indice(){return this.t.aide}
  maj(dt){this.t0+=dt;this.voile.width=Ecran.l;this.voile.height=Ecran.h;if(this.el!==Ecran.l||this.eh!==Ecran.h){const n=this.el;this.el=Ecran.l;this.eh=Ecran.h;if(n&&this.barre&&!this.fini)this.placer()}for(const o of this.objets){const b=o.fixe?0:Math.sin(this.t0*1.7+o.f)*o.w*.03;o.c.position.set(o.X,o.Y+b);if(o.halo){const v=o.on?.75+.2*Math.sin(this.t0*5+o.f):0;o.halo.alpha+=(v-o.halo.alpha)*Math.min(1,dt*10)}}this.vivre?.(dt)}
  fermer(){this.mot?.remove();this.barre?.remove();for(const p of this.pts)p.e.remove();this.z.classList.remove('defi');return this.J.anime(.3,k=>{this.c.alpha=1-k}).then(()=>{this.c.destroy({children:true});if(this.D.defi===this)this.D.defi=null})}
  // Tout ce qui a servi file vers celui qui reçoit l'effet.
  async lancer(cible){const[x,y]=this.D.tete(cible.a);this.J.anime(.4,k=>this.voile.alpha=.62*(1-k));await Promise.all(this.objets.filter(o=>o.part!==false&&(o.on||o.part)).map(async(o,i)=>{await pause(i*70);const X=o.X,Y=o.Y,s=o.c.scale.x;Sons.bruit('Vent',.15,1.5);await this.J.anime(.42,k=>{const q=k*k;o.X=mel(X,x,q);o.Y=mel(Y,y,q)-Math.sin(k*PI)*Ecran.h*.08;o.c.scale.set(s*(1-.6*q));o.c.rotation=q*3});o.c.visible=false;this.D.gerbe(x,y,'star_08',this.couleur,{nb:5,force:.7})}))}
}
// --- des objets marqués d'un nombre, que l'on allume ou que l'on éteint ---
class Choix extends Defi{
  boutons=true;ratio=1;fond=.36;
  objet(v,i){const c=new T.Container(),halo=this.sprite('halo',0,c);halo.blendMode='add';halo.tint=this.lueur??this.couleur;halo.alpha=0;const s=this.sprite(this.image,0,c);const o={c,halo,s,v,i,on:false,f:Math.random()*9,w:10};o.taille=w=>{s.width=w;s.scale.y=s.scale.x;halo.width=w*1.9;halo.height=w*1.9/this.ratio*.9;o.n?.destroy({children:true});o.n=this.nombre(v,w*this.fond,c,{bord:this.bord});if(this.nx)o.n.x=w*this.nx};this.c.addChild(c);o.pr=this.prise(Array.isArray(v)?v.join(' sur '):num(v),()=>this.toucher(o));this.objets.push(o);return o}
  monter(){this.V.forEach((v,i)=>this.objet(v,i))}
  placer(){this.semer(this.objets,this.ratio)}
  toucher(o){o.on=!o.on;o.pr.e.classList.toggle('on',o.on);Sons.bruit(o.on?'charge':'clic',.3,o.on?1.6:.8);this.change?.(o);const w=o.c.scale.x;this.J.anime(.18,k=>o.c.scale.set(1+.14*Math.sin(k*PI)));if(o.on)this.D.gerbe(...this.D.ecran(o.X,o.Y),'star_08',this.couleur,{nb:4,force:.3})}
  pret(){return this.objets.some(o=>o.on)}
  montrer(){for(const o of this.objets){o.on=this.bons.includes(o.i);if(this.image2)o.s.texture=this.J.eff['t_'+(o.on?this.image2:this.image)];o.c.alpha=o.on?1:.35;if(o.on){o.halo.tint=0xffe27a;this.J.anime(.5,k=>o.c.scale.set(1+.18*Math.sin(k*PI)))}}}
}
// Flamme : des braises dont la somme fait la chaleur demandée.
class Braises extends Choix{
  image='t_braise';image2='t_braise_vive';images=['t_braise','t_braise_vive'];fond=.33;lueur=0xff8a2a;bord=0x3a0d05;
  creer(){const P=[[5,()=>entre(2,12)],[6,()=>entre(6,29)],[6,()=>entre(3,30)/2]][this.p];for(let i=0;i<200;i++){this.V=[];while(this.V.length<P[0]){const x=P[1]();if(!this.V.includes(x))this.V.push(x)}const k=3,I=melange(this.V.map((_,i)=>i)).slice(0,k),but=somme(I.map(j=>this.V[j])),n=parties(this.V).filter(p=>egal(somme(p),but)).length;this.bons=I;this.N={but:fr(but)};this.but=but;if(n<=2&&!this.V.some(v=>egal(v,but)))break}}
  change(o){o.s.texture=this.J.eff['t_'+(o.on?this.image2:this.image)];if(o.on)Sons.bruit('Flamme',.3,1.3)}
  juger(){const v=somme(this.objets.filter(o=>o.on).map(o=>o.v));return[egal(v,this.but),{v:fr(v)}]}
  vivre(){if(Math.random()<.35){const L=this.objets.filter(o=>o.on);if(L.length){const o=de(L);this.D.gerbe(o.X+(Math.random()-.5)*o.w*.5,o.Y,'flame_05',0xff8a3c,{nb:1,force:.2,taille:1.2,g:-.5})}}}
}
// Sève : tous les nombres d'une table, puis tous les diviseurs d'un nombre.
class Feuilles extends Choix{
  image='t_feuille';images=['t_feuille'];ratio=1.6;fond=.24;nx=.08;bord=0x14401a;lueur=0xd8ff7a;
  creer(){const div=this.p==2;let n,B,M;if(div){n=de([24,36,40,42,48,54,60]);const L=[];for(let k=2;k<n;k++)(n%k?M??=[]:L).push(k);B=melange(L).slice(0,entre(3,5));M=melange(Array.from({length:18},(_,i)=>i+3).filter(k=>n%k))}
    else{n=this.p?entre(6,9):entre(3,6);const max=this.p?12:9;B=melange(Array.from({length:max-1},(_,i)=>(i+2)*n)).slice(0,entre(3,5));M=melange([...new Set([...B.map(b=>b+de([-2,-1,1,2])),...Array.from({length:12},()=>entre(n+1,n*max))])].filter(k=>k%n))}
    this.V=melange([...B,...M.slice(0,8-B.length)]);this.bons=this.V.map((v,i)=>B.includes(v)?i:-1).filter(i=>i>=0);this.N={n};this.div=div}
  consigne(){const t=this.t;return this.contre?(this.div?t.riposte2:t.riposte):this.div?t.consigne2:t.consigne}indice(){return this.div?this.t.aide2:this.t.aide}
  change(o){if(o.on)Sons.bruit('Sève',.25,1.3)}
  juger(){return[this.objets.every(o=>o.on==this.bons.includes(o.i))]}
}
// Vent : des plumes à toucher du plus petit nombre au plus grand. Une seule erreur, et le vent retombe.
class Plumes extends Choix{
  image='t_plume';images=['t_plume'];ratio=1.75;fond=.17;boutons=false;bord=0x1d4a6a;
  creer(){const u=entre(0,this.p?6:3),d=entre(2,8),x=k=>Math.round(k*1000)/1000;let L;
    if(this.p==0)L=[u+d/10,u+d/100,x(u+(d-1)/10+entre(1,9)/100),u+1,x(u+d/10+entre(1,9)/100)];else if(this.p==1)L=[u+d/10,u+d/100,x(u+d/10+entre(1,9)/100),x(u+d/10+entre(1,9)/1000),x(u+(d-1)/10+entre(5,9)/100),x(u+(d+1)/10)];
    else L=[[1,2],de([[3,4],[7,10]]),de([[1,4],[1,5]]),de([.45,.4]),de([.6,.65]),de([.09,.15]),de([.9,1.05])];
    this.V=melange(L);this.N={};this.bons=this.V.map((_,i)=>i);this.k=0;const v=x=>Array.isArray(x)?x[0]/x[1]:x;this.ordre=this.V.map((x,i)=>[v(x),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
  monter(){super.monter();for(const o of this.objets)o.s.rotation=0}
  toucher(o){if(o.on)return;if(o.i!==this.ordre[this.k]){o.s.tint=0xff9a8a;this.J.anime(.4,k=>o.c.rotation=Math.sin(k*PI*5)*.15*(1-k));this.rate=true;return this.fin()}
    o.on=true;o.pr.e.disabled=true;this.k++;Sons.bruit('Vent',.3+.06*this.k,.8+this.k*.12);this.D.choc=.05*this.k;const C=this.cadre(),n=this.ordre.length,k0=this.k,X=o.X,Y=o.Y;this.J.anime(.25,k=>o.c.scale.set(1+.2*Math.sin(k*PI)));this.rang?.(o);for(let i=0;i<this.k;i++)this.D.gerbe(Math.random()*Ecran.l,C.y0+Math.random()*C.h,'star_08',0xd8f4ff,{nb:2,force:.5,taille:.6});if(this.k==n)this.fin()}
  rang(o){const t=this.texte(String(this.k),o.w*.12,o.c,{fill:0xffe27a});t.position.set(-o.w*.42,-o.w*.16)}
  async juger(){await pause(350);return[!this.rate]}
  montrer(){const C=this.cadre(),n=this.ordre.length;this.ordre.forEach((i,k)=>{const o=this.objets[i],X=o.X,Y=o.Y,h=C.h/n,s=Math.min(1,h*1.5/(o.w/1.75)),x=C.x0+C.l*(.16+.68*k/(n-1)),y=C.y1-h*(k+.5);this.J.anime(.7,q=>{o.X=mel(X,x,lisser(q));o.Y=mel(Y,y,lisser(q));o.c.scale.set(mel(1,Math.min(s,.8),q))});o.on=true;o.halo.tint=0xffe27a})}
}
// Onde : une source, et le niveau de l'eau que l'on règle sur une part.
class Source extends Defi{
  images=['t_source'];boutons=true;
  creer(){const F=[[[1,2],[1,4],[3,4],[1,3],[1,5],[1,10]],[[2,3],[3,5],[2,5],[3,4],[3,10]],[[5,6],[3,8],[5,8],[7,10],[4,5],[2,9]]][this.p],[a,b]=de(F),k=Math.max(2,Math.round((this.contre?this.a.pvMax:this.a.pvMax)*.27/a));this.q=k*b;this.but=k*a;this.fr=[a,b];this.v=this.q;this.N={q:this.q,f:frac(a,b),but:this.but}}
  controle(){return`<button class="rondb" data-d="-1" aria-label="Moins d'eau">${ico('minus')}</button><button class="rondb" data-d="1" aria-label="Plus d'eau">${ico('plus')}</button>`}
  monter(){this.eau=new T.Graphics();this.traits=new T.Graphics();this.c.addChild(this.eau,this.traits);this.vase=this.sprite('t_source');this.haut=this.texte(fr(this.q),30);this.bas=this.texte('0',30);this.lu=el('<div class="defi_lu"><b></b> PV</div>');this.z.append(this.lu);
    const p=this.prise("Le niveau de l'eau",()=>{});this.pr=p;p.e.style.touchAction='none';let tient=0;const va=e=>{const[,y]=Ecran.point(e);this.mettre(Math.round((this.B-y)/(this.B-this.T)*this.q))};p.e.onpointerdown=e=>{if(this.fini)return;tient=1;p.e.setPointerCapture(e.pointerId);va(e)};p.e.onpointermove=e=>{if(tient&&!this.fini)va(e)};p.e.onpointerup=p.e.onpointercancel=()=>tient=0;
    this.barre.querySelectorAll('[data-d]').forEach(b=>{let h;const stop=()=>clearInterval(h);b.onpointerdown=()=>{stop();const t=performance.now();h=setInterval(()=>{if(performance.now()-t>450&&!this.fini)this.mettre(this.v+ +b.dataset.d)},80)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onclick=()=>{stop();this.mettre(this.v+ +b.dataset.d);b.blur()}});this.n=this.v}
  mettre(v){v=Math.max(0,Math.min(this.q,v));if(v===this.v)return;this.v=v;Sons.bruit('clic',.15,.8+v/this.q);this.touche=true}
  fleche(d){this.mettre(this.v+d)}pret(){return this.touche}
  placer(){const C=this.cadre(),h=C.h,w=h*300/460;this.vase.height=h;this.vase.width=w;this.vase.position.set(C.cx,C.cy);const y0=C.cy-h/2;this.T=y0+h*.17;this.B=y0+h*.824;this.G=C.cx-w*.2;this.L=w*.4;this.x0=C.cx-w*.3;this.x1=C.cx+w*.3;const s=Math.max(13,h*.055);for(const[t,y]of[[this.haut,this.T],[this.bas,this.B]]){t.scale.set(s/60*1.2);t.position.set(this.x0-s*1.9,y)}this.pr.pos(C.cx,C.cy,w*1.5,h);this.tracer()}
  aider(){this.coupes=true}
  tracer(){const g=this.traits.clear();if(this.coupes)for(let i=1;i<this.fr[1];i++){const y=mel(this.B,this.T,i/this.fr[1]);g.moveTo(this.x0,y).lineTo(this.x1,y).stroke({width:2,color:0xffffff,alpha:.75})}if(this.vrai){const y=mel(this.B,this.T,this.fr[0]/this.fr[1]);g.moveTo(this.x0-10,y).lineTo(this.x1+10,y).stroke({width:5,color:0xffe27a})}}
  vivre(dt){if(!this.vase||!this.B)return;this.n+=(this.v-this.n)*Math.min(1,dt*9);const y=mel(this.B,this.T,this.n/this.q),P=[],a=Ecran.h*.006;for(let i=0;i<=14;i++)P.push(mel(this.x0,this.x1,i/14),y+Math.sin(i*.9+this.t0*4)*a);const g=this.eau.clear();g.rect(this.x0,this.T-Ecran.h*.01,this.x1-this.x0,this.B-this.T+Ecran.h*.02).fill({color:0x9fd8ff,alpha:.16});if(this.n>.05){g.poly([...P,this.x1,this.B+4,this.x0,this.B+4]).fill({color:0x2f9be8,alpha:.9});g.poly([...P,...P.reduceRight((L,v,i)=>i%2?L:[...L,v,P[i+1]+Ecran.h*.014],[])]).fill({color:0xc8f0ff,alpha:.9})}
    this.lu.querySelector('b').textContent=fr(this.v);this.lu.style.transform=`translate(${this.x1+Ecran.h*.05}px,${y}px) translate(0,-50%)`}
  juger(){return[this.v===this.but,{v:this.v}]}
  montrer(){this.coupes=this.vrai=true;this.tracer();this.mettre(this.but);this.lu.classList.add('vrai')}
  async lancer(cible){const[x,y]=this.D.tete(cible.a),J=this.J;J.anime(.4,k=>this.voile.alpha=.62*(1-k));this.lu.remove();Sons.bruit('Onde',.6);const n0=this.v,Y=mel(this.B,this.T,this.v/this.q);this.v=0;await Promise.all(Array.from({length:14},async(_,i)=>{await pause(i*40);const s=this.sprite('halo',Ecran.h*.05);s.tint=0x6fd0ff;s.blendMode='add';const X=mel(this.x0,this.x1,Math.random()),a=Ecran.h*(.1+Math.random()*.2);await J.anime(.5,k=>{s.position.set(mel(X,x,k),mel(Y,y,k)-Math.sin(k*PI)*a)});s.visible=false;this.D.gerbe(x,y,'halo',0x8fe0ff,{nb:3,force:.6})}))}
  fermer(){this.lu?.remove();return super.fermer()}
}
// Éclair : un éclair que l'on tourne pour ouvrir l'angle demandé. Le rapporteur n'arrive qu'à la fin, pour vérifier.
class Foudre extends Defi{
  images=['rapporteur'];boutons=true;TOL=[9,7,5];
  creer(){this.but=this.p==0?de([30,40,50,60,120,130,140,150]):this.p==1?de([20,35,55,70,105,125,145,160]):entre(3,33)*5+de([0,2,3]);if(this.but==90)this.but=75;this.v=this.but>90?25:155;this.N={but:this.but}}
  controle(){return`<button class="rondb" data-d="1" aria-label="Tourner vers la gauche">${ico('arrow-counter-clockwise')}</button><button class="rondb" data-d="-1" aria-label="Tourner vers la droite">${ico('arrow-clockwise')}</button>`}
  monter(){this.rap=this.sprite('t_rapporteur');this.rap.alpha=0;this.rap.anchor.set(.5,.93);this.g=new T.Graphics();this.c.addChild(this.g);this.bout=this.sprite('halo');this.bout.blendMode='add';this.bout.tint=0xfff0a0;const p=this.prise("L'éclair",()=>{});this.pr=p;p.e.style.touchAction='none';let tient=0;const va=e=>{const[x,y]=Ecran.point(e);let a=Math.atan2(this.B-y,x-this.X)*180/PI;if(a<-90)a+=360;this.mettre(a)};p.e.onpointerdown=e=>{if(this.fini)return;tient=1;p.e.setPointerCapture(e.pointerId);va(e)};p.e.onpointermove=e=>{if(tient&&!this.fini)va(e)};p.e.onpointerup=p.e.onpointercancel=()=>tient=0;
    this.barre.querySelectorAll('[data-d]').forEach(b=>{let h;const stop=()=>clearInterval(h);b.onpointerdown=()=>{stop();const t=performance.now();h=setInterval(()=>{if(performance.now()-t>350&&!this.fini)this.mettre(this.v+ +b.dataset.d*2)},50)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onclick=()=>{stop();this.mettre(this.v+ +b.dataset.d*2);b.blur()}})}
  mettre(v){v=Math.round(Math.max(2,Math.min(178,v)));if(v==this.v)return;if((v/6|0)!=(this.v/6|0))Sons.bruit('clic',.14,1.4);this.v=v;this.touche=true}
  fleche(d){this.mettre(this.v-d*2)}pret(){return this.touche}
  placer(){const C=this.cadre();this.R=Math.min(C.h*.88,C.l*.4);this.X=C.cx;this.B=C.y1-C.h*.05;this.pr.pos(C.cx,C.cy,Math.min(C.l,this.R*2.3),C.h);this.rap.position.set(this.X,this.B);this.rap.width=this.R*1.34;this.rap.scale.y=this.rap.scale.x;this.bout.width=this.bout.height=this.R*.3}
  // Une ligne brisée, toujours autour de la même direction.
  zig(x0,y0,x1,y1,amp,n=11,g=this.g,e=1){const P=[x0,y0],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const k=i/n,d=(Math.random()-.5)*amp;P.push(x0+dx*k-dy/l*d,y0+dy*k+dx/l*d)}P.push(x1,y1);const u=this.R*.012*e;for(const[w,c,a]of[[u*9,0x8f7bff,.22],[u*4,0xffd23f,.55],[u*1.6,0xfffbe0,1]])g.poly(P,false).stroke({width:w,color:c,alpha:a,join:'round',cap:'round'})}
  vivre(dt){if(!this.R)return;this.hz=(this.hz||0)-dt;if(this.hz>0&&this.v===this.vz)return;this.hz=.07;this.vz=this.v;const g=this.g.clear(),a=this.v*PI/180,{X,B,R}=this,or=0xffcf4a,r=R*.3;g.moveTo(X-R*1.05,B).lineTo(X+R*1.05,B).stroke({width:R*.012,color:0xffffff,alpha:.5});g.moveTo(X,B).arc(X,B,r,0,-a,true).lineTo(X,B).fill({color:or,alpha:.38});g.arc(X,B,r,0,-a,true).stroke({width:R*.018,color:or});g.moveTo(X,B).lineTo(X+R*1.05,B).stroke({width:R*.03,color:or,cap:'round'});
    if(this.vrai){const b=this.but*PI/180;g.moveTo(X,B).lineTo(X+R*.98*Math.cos(b),B-R*.98*Math.sin(b)).stroke({width:R*.022,color:0x9dff8a})}const x=X+R*.95*Math.cos(a),y=B-R*.95*Math.sin(a);g.moveTo(X,B).lineTo(x,y).stroke({width:R*.008,color:0xffffff,alpha:.9});this.zig(X,B,x,y,R*.055);g.circle(X,B,R*.035).fill(0xfff6d0);this.bout.position.set(x,y)}
  async juger(){this.J.anime(.4,k=>this.rap.alpha=k);await pause(300);const e=Math.abs(this.v-this.but);return[e<=this.TOL[this.p],{v:this.v}]}
  async celebrer(){this.mot.innerHTML=`${this.v}° : ${this.v==this.but?'pile !':'tout près de '+this.but+'° !'}`;await pause(1000)}
  montrer(){this.vrai=true}
  async lancer(cible){const J=this.J,[x,y]=this.D.tete(cible.a),e=new T.Sprite(T.Texture.WHITE);e.width=Ecran.l;e.height=Ecran.h;e.alpha=0;this.c.addChild(e);this.g.visible=this.rap.visible=this.bout.visible=false;const g=new T.Graphics();this.c.addChild(g);for(let i=0;i<4;i++){Sons.bruit(i%2?'Éclair':'gros_coup',.6,.9+i*.1);this.D.choc=.7;g.clear();this.zig(x+Ecran.h*(.1-.07*i),-10,x,y+this.D.H*.4,Ecran.h*.12,13,g,1.6);this.zig(x-Ecran.h*.08*i,-10,x,y,Ecran.h*.1,11,g,.7);e.alpha=i?.2:.6;this.D.gerbe(x,y,'spark_05',0xffe27a,{nb:9,force:1.1});await pause(110);e.alpha=0;g.alpha=.6;await pause(50);g.alpha=1}g.clear();this.voile.alpha=0}
}
// Cristal : des éclats, chacun une part du disque. Ensemble, ils doivent faire un disque entier.
class Prisme extends Defi{
  images=['t_disque','t_cercle'];TEINTES=[0xffffff,0xffc4ea,0xc9b8ff,0xb8ffd8,0xffe9a8,0xa8d8ff];
  creer(){const P=[[[[1,2],[1,4],[1,8],[3,8],[1,4],[1,8]],[[1,2],[1,3],[1,6],[2,3],[1,6],[1,3]]],[[[1,2],[1,3],[1,6],[1,12],[1,4],[5,12]],[[1,2],[1,5],[1,10],[3,10],[2,5],[3,5]]],[[[3,8],[5,12],[1,6],[1,4],[1,8],[5,24]],[[4,15],[2,5],[1,3],[3,10],[1,6],[1,10]],[[3,4],[1,6],[2,9],[5,18],[1,12],[1,2]]]][this.p],v=f=>f[0]/f[1];let L;for(let i=0;i<60;i++){L=melange(de(P));this.bonne=parties(L.map((_,i)=>i)).filter(p=>p.length>2-(this.p==0)&&egal(somme(p.map(i=>v(L[i]))),1));if(this.bonne.length)break}this.V=L;this.val=v;this.tot=0;this.pose=[];this.N={}}
  part(f,R,teinte,c=new T.Container()){const a=f[0]/f[1]*2*PI,m=new T.Graphics().moveTo(0,0).arc(0,0,R,-PI/2-a/2,-PI/2+a/2).lineTo(0,0).fill(0xffffff),s=new T.Sprite(this.J.eff.t_t_disque);s.anchor.set(.5);s.width=s.height=R*2.04;s.tint=teinte;s.mask=m;const b=new T.Graphics().moveTo(0,0).arc(0,0,R,-PI/2-a/2,-PI/2+a/2).lineTo(0,0).stroke({width:Math.max(2,R*.03),color:0xf4ffff,alpha:.95,join:'round'});c.addChild(s,m,b);return c}
  monter(){this.trou=new T.Graphics();this.c.addChild(this.trou);this.cercle=this.sprite('t_cercle');this.objets=this.V.map((v,i)=>{const o={c:new T.Container(),v,i,f:Math.random()*9,w:10};this.c.addChild(o.c);o.pr=this.prise(v.join(' sur '),()=>this.poser(o));return o})}
  placer(){const C=this.cadre(),R=this.R=Math.min(C.h*.385,C.l*.17);this.trou.clear().circle(C.cx,C.cy,R).fill({color:0x0a1836,alpha:.75});this.cercle.width=this.cercle.height=R*2.52;this.cercle.position.set(C.cx,C.cy);const r=Math.min(R*.72,C.h*.2),cw=Math.min((C.l/2-R*1.35)/2,r*2.6);this.X=C.cx;this.Y=C.cy;
    this.objets.forEach((o,i)=>{if(o.on)return;const g=i%2?1:-1,q=i>>1,n=[[.62,-.5],[1.5,0],[.62,.5]][q];o.X=C.cx+g*(R*1.35+cw*n[0]*.95);o.Y=C.cy+n[1]*C.h*.66;o.w=r;o.r=r;o.c.removeChildren().forEach(x=>x.destroy({children:true}));const a=o.v[0]/o.v[1];o.g=this.part(o.v,r,this.TEINTES[i]);const d=a<.45?-r*.62:-r*.36;o.g.y=a<.45?r*.5:a<.6?r*.42:r*.1;o.c.addChild(o.g);const petit=a<.2;o.n=this.nombre(o.v,r*(petit?.3:.4),o.c,{bord:0x143a66});o.n.y=petit?o.g.y+r*.36:o.g.y+d;o.pr.pos(o.X,o.Y,Math.min(cw*1.2,r*2),Math.min(C.h*.33,r*1.8))})}
  poser(o){if(o.on)return;o.on=true;o.pr.e.disabled=true;const v=this.val(o.v),dep=this.tot;this.tot+=v;this.pose.push(o.i);const X=o.X,Y=o.Y,s=this.R/o.r,a=(dep+v/2)*2*PI;o.fixe=true;const y0=o.g.y,n0=[o.n.x,o.n.y];Sons.bruit('Vent',.25,1.6);this.c.setChildIndex(this.cercle,this.c.children.length-1);const rn=this.R*(v<.2?.74:.58)/s;this.J.anime(.4,k=>{const q=lisser(k);o.X=mel(X,this.X,q);o.Y=mel(Y,this.Y,q);o.c.scale.set(mel(1,s,q));o.g.y=y0*(1-q);o.g.rotation=a*q;o.n.position.set(mel(n0[0],rn*Math.sin(a),q),mel(n0[1],-rn*Math.cos(a),q));o.n.scale.set(mel(1,(Array.isArray(o.v)?1:.5)/s*(v<.12?.8:1),q))}).then(()=>{Sons.bruit('Cristal',.4,.9+this.tot*.5);this.D.gerbe(this.X+this.R*.6*Math.sin(a),this.Y-this.R*.6*Math.cos(a),'star_08',0xbff4ff,{nb:8,force:.5});
      if(egal(this.tot,1)||this.tot>1)return this.fin();const R=this.objets.filter(q=>!q.on).map(q=>this.val(q.v));if(!parties(R).some(p=>egal(somme(p)+this.tot,1)))this.fin()})}
  juger(){return[egal(this.tot,1)]}
  async celebrer(){const e=this.sprite('halo',this.R*3);e.position.set(this.X,this.Y);e.tint=0xc8fbff;e.blendMode='add';Sons.bruit('Cristal',.7,1.2);await this.J.anime(.7,k=>{e.alpha=Math.sin(k*PI);e.width=e.height=this.R*(2.4+2*k);for(const o of this.objets)if(o.on)o.c.rotation=lisser(k)*PI*2});e.destroy();for(const o of this.objets)o.c.rotation=0}
  // Le bon assemblage prend la place du mauvais.
  montrer(){const J=this.J;this.D.choc=.4;for(const o of this.objets)if(o.on){const x=o.X,y=o.Y,s=Math.random()-.5;J.anime(.6,k=>{o.X=x+s*this.R*2*k;o.Y=y+k*k*Ecran.h*.6;o.c.rotation=s*3*k;o.c.alpha=1-k})}setTimeout(()=>{if(this.c.destroyed)return;let d=0;for(const i of this.bonne[0]){const v=this.val(this.V[i]),a=(d+v/2)*2*PI,g=this.part(this.V[i],this.R,this.TEINTES[i]);g.rotation=a;g.position.set(this.X,this.Y);g.alpha=0;this.c.addChild(g);const n=this.nombre(this.V[i],this.R*(v<.2?.2:.27),this.c,{bord:0x143a66,fill:0xffe27a});n.position.set(this.X+this.R*.62*Math.sin(a),this.Y-this.R*.62*Math.cos(a));this.J.anime(.4,k=>g.alpha=k);d+=v}this.c.setChildIndex(this.cercle,this.c.children.length-1)},650)}
}
// Roche : N pierres à ranger sans reste.
class Mur extends Defi{
  images=['t_pierre'];boutons=true;
  creer(){const n=de([[15,21,25,27,33,35],[39,45,49,55,63,65],[63,75,77,81,91,99]][this.p]);this.n=n;this.min=this.p==2?4:2;this.max=12;this.k=this.min;this.N={n}}
  controle(){return`<button class="rondb" data-d="-1" aria-label="Moins par rangée">${ico('minus')}</button><span class="defi_k bois"><b></b><small>par rangée</small></span><button class="rondb" data-d="1" aria-label="Plus par rangée">${ico('plus')}</button>`}
  monter(){for(let i=0;i<this.n;i++){const c=new T.Container(),s=this.sprite('t_pierre',0,c);s.tint=de([0xffffff,0xf0e4d8,0xe2d6cc,0xfff0dc]);this.c.addChild(c);this.objets.push({c,s,fixe:true,f:0,w:10,X:0,Y:0,a:(Math.random()-.5)*.7,u:Math.random()-.5,on:true})}this.lot=this.texte(String(this.n),40,this.c,{bord:0x4a3420});this.barre.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{this.fleche(+b.dataset.d);b.blur()});this.dire()}
  dire(){this.barre.querySelector('.defi_k b').textContent=this.k}
  fleche(d){const k=Math.max(this.min,Math.min(this.max,this.k+d));if(k==this.k)return;this.k=k;this.touche=true;Sons.bruit('clic',.35,.7+k*.05);this.dire()}
  placer(){const C=this.cadre(),n=this.n;let base=1;while(base*(base+1)/2<n)base++;const w=Math.min(C.h/base*1.25,C.l*.6/base),h=w/1.5;let i=0;for(let r=0;r<base&&i<n;r++)for(let q=0;q<base-r&&i<n;q++,i++){const o=this.objets[i];o.w=w;o.s.width=w*1.02;o.s.height=h*1.08;o.X=C.cx+(q-(base-r-1)/2)*w*1.02+o.u*w*.1;o.Y=C.y1-h*(r+.75);o.c.rotation=o.a*.35}this.lot.scale.set(C.h*.2/80);this.lot.position.set(C.cx,C.y1-h*base*.42);this.c.setChildIndex(this.lot,this.c.children.length-1)}
  // Les pierres se rangent une à une. Celles qui restent tombent à côté.
  async juger(){const C=this.cadre(),n=this.n,k=this.k,r=Math.floor(n/k),R=n-r*k,h=Math.min(C.h/(r+.3),C.l*.72/k/1.5),w=h*1.5;this.lot.visible=false;const d=Math.min(18,900/n);await Promise.all(this.objets.map(async(o,i)=>{await pause(i*d);const re=i>=r*k,L=i/k|0,q=i%k,x=re?C.cx+k*w/2+w*(.9+(i-r*k)*1.08):C.cx+(q-(k-1)/2)*w,y=C.y1-h*(re?.5:L+.5),X=o.X,Y=o.Y,s=w/o.w,a=o.c.rotation;await this.J.anime(.3,z=>{const e=lisser(z);o.X=mel(X,x,e);o.Y=mel(Y,y,e)-Math.sin(z*PI)*h*1.2;o.c.scale.set(mel(1,s,e));o.c.rotation=mel(a,re?.12:0,e)});if(re){o.s.tint=0xff9a80}if(i%3==0)Sons.bruit('coup',.16,1.3+(i%5)*.1)}));await pause(200);this.mur={w,h,r,k};
    this.mot.innerHTML=R?this.mot.innerHTML:`${n} = ${r} × ${k} <small>${r} rangées de ${k}, il ne reste rien</small>`;if(!R)await pause(900);return[!R,{r:R,pierre:R>1?'pierres':'pierre'}]}
  async montrer(){const n=this.n;this.mot.innerHTML+=` <small>${n} = ${Math.floor(n/this.k)} × ${this.k} + ${n%this.k}</small>`;this.D.choc=.5;await pause(1500);const C=this.cadre();if(this.c.destroyed)return;Sons.bruit('gros_coup',.4);for(const o of this.objets){const Y=o.Y,X=o.X,u=(Math.random()-.5)*C.l*.3,b=C.y1-Math.random()*C.h*.06;this.J.anime(.6,k=>{o.X=X+u*k;o.Y=mel(Y,b,k*k);o.c.rotation+=.05*Math.sign(u)})}}
  async lancer(cible){const J=this.J,D=this.D,[x]=D.tete(cible.a),y=D.sol,s=cible===D.moi?1:-1;J.anime(.4,k=>this.voile.alpha=.62*(1-k));Sons.bruit('Roche',.6);const C=this.cadre(),e=D.H*1.15/(this.mur.h*this.mur.r);await Promise.all(this.objets.map(o=>{const X=o.X,Y=o.Y,s0=o.c.scale.x;return J.anime(.6,k=>{const q=lisser(k);o.X=mel(X,x+s*D.H*.62+(X-C.cx)*e*.5,q);o.Y=mel(Y,y+(Y-C.y1)*e,q);o.c.scale.set(mel(s0,s0*e,q),mel(s0,s0*e,q))})}));D.choc=.4;D.gerbe(x+s*D.H*.6,y,'smoke_07',0xe8d8b8,{nb:10,force:.4,taille:1,a:.6,mode:'normal'});await pause(350)}
}
// Ombre : la moitié d'une constellation, et son reflet à allumer.
class Etoiles extends Defi{
  images=[];boutons=true;
  creer(){const p=this.p,axe=p==0?'v':p==1?de(['v','h']):'d',[W,H]=axe=='v'?[10,5]:axe=='h'?[9,6]:[7,7],R=axe=='v'?([x,y])=>[W-1-x,y]:axe=='h'?([x,y])=>[x,H-1-y]:([x,y])=>[H-1-y,W-1-x],cote=([x,y])=>axe=='v'?x<W/2:axe=='h'?y<H/2:x+y<W-1,cle=q=>q.join(),n=[4,5,5][p];let L=[],i=0;const P=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cote([x,y]))P.push([x,y]);
    do{L=melange(P).slice(0,n);i++}while(i<300&&(new Set(L.map(q=>q[0])).size<3||new Set(L.map(q=>q[1])).size<3||L.some((a,i)=>L.some((b,j)=>j>i&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<2))));
    // On relie de proche en proche ; au deuxième palier, une étoile est déjà de l'autre côté.
    const O=[L.shift()];while(L.length){const a=O.at(-1);L.sort((b,c)=>Math.hypot(b[0]-a[0],b[1]-a[1])-Math.hypot(c[0]-a[0],c[1]-a[1]));O.push(L.shift())}this.chemin=O;this.S=O.map((q,i)=>p==1&&i==n-1?R(q):q);this.B=this.S.map(R);this.bons=new Set(this.B.map(cle));this.donnes=new Set(this.S.map(cle));Object.assign(this,{axe,W,H,R,cle,on:new Set()});this.N={k:this.t.effet.n}}
  monter(){this.g=new T.Graphics();this.c.addChild(this.g);this.pts2=[];for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){if(this.axe=='d'&&x+y==this.W-1)continue;const q=[x,y],k=this.cle(q),s=this.sprite('star_08');s.blendMode='add';const e={q,k,s,f:Math.random()*9,d:this.donnes.has(k)};if(!e.d)e.pr=this.prise(`Colonne ${x+1}, ligne ${y+1}`,()=>{this.on.has(k)?this.on.delete(k):this.on.add(k);e.pr.e.classList.toggle('on',this.on.has(k));Sons.bruit(this.on.has(k)?'charge':'clic',.25,1.5+Math.random()*.4);this.tracer()});this.pts2.push(e)}}
  pret(){return this.on.size>0}
  placer(){const C=this.cadre(),u=this.u=Math.min(C.h/(this.H+.1),C.l*.8/this.W);this.x0=C.cx-(this.W-1)/2*u;this.y0=C.cy-(this.H-1)/2*u;for(const e of this.pts2){e.X=this.x0+e.q[0]*u;e.Y=this.y0+e.q[1]*u;e.s.position.set(e.X,e.Y);e.pr?.pos(e.X,e.Y,u*.96)}this.tracer()}
  tracer(){const g=this.g.clear(),{u,W,H,x0,y0}=this,p=([x,y])=>[x0+x*u,y0+y*u];for(let x=0;x<W;x++)g.moveTo(...p([x,-.4])).lineTo(...p([x,H-.6])).stroke({width:1,color:0xb9a8ff,alpha:.28});for(let y=0;y<H;y++)g.moveTo(...p([-.4,y])).lineTo(...p([W-.6,y])).stroke({width:1,color:0xb9a8ff,alpha:.28});
    const A=this.axe=='v'?[[(W-1)/2,-.55],[(W-1)/2,H-.45]]:this.axe=='h'?[[-.55,(H-1)/2],[W-.45,(H-1)/2]]:[[-.4,H-.6],[W-.6,-.4]];for(const[w,a]of[[u*.2,.25],[u*.07,1]])g.moveTo(...p(A[0])).lineTo(...p(A[1])).stroke({width:w,color:0x8ff0ff,alpha:a,cap:'round'});
    const lie=(L,c,a)=>{g.poly(L.flatMap(p),false).stroke({width:Math.max(2,u*.06),color:c,alpha:a,join:'round',cap:'round'})};lie(this.p==1?this.S.slice(0,-1):this.S,0xffe9a8,.75);if(this.vrai)lie(this.p==1?this.B.slice(0,-1):this.B,this.ok===false?0x9dff8a:0xffe9a8,.85);for(const e of this.pts2){const n=this.on.has(e.k);if(!e.d&&!n&&!(this.vrai&&this.bons.has(e.k)))g.circle(e.X,e.Y,Math.max(1.6,u*.06)).fill({color:0xd8ccff,alpha:.7})}}
  vivre(){if(!this.u)return;for(const e of this.pts2){const n=this.on.has(e.k),b=this.vrai&&this.bons.has(e.k),v=e.d||n||b,w=this.u*(v?1.15+.14*Math.sin(this.t0*3+e.f):0);e.s.visible=v;e.s.width=e.s.height=w;e.s.tint=e.d?0xffe27a:this.vrai&&!b?0xff6a5a:b&&this.ok===false?0x9dff8a:0xd6b8ff}}
  juger(){const ok=this.on.size==this.bons.size&&[...this.on].every(k=>this.bons.has(k));return[ok]}
  async celebrer(){this.vrai=true;this.tracer();Sons.bruit('Ombre',.6);await pause(900)}
  montrer(){this.vrai=true;this.ok=false;this.tracer()}
  async lancer(cible){const[x,y]=this.D.tete(cible.a),J=this.J;J.anime(.4,k=>{this.voile.alpha=.62*(1-k);this.g.alpha=1-k});await Promise.all(this.pts2.filter(e=>e.s.visible).map(async(e,i)=>{await pause(i*45);const s=this.sprite('star_08',this.u);s.tint=0xd6b8ff;s.blendMode='add';e.s.renderable=false;const a=Math.random()*6;await J.anime(.55,k=>{const q=k*k,r=(1-q)*this.u*.8;s.position.set(mel(e.X,x,q)+Math.cos(a+k*8)*r*k,mel(e.Y,y,q)+Math.sin(a+k*8)*r*k);s.rotation=k*6});s.visible=false;this.D.gerbe(x,y,'magic_03',0xb98aff,{nb:3,force:.5})}))}
}
const GESTES={braises:Braises,source:Source,feuilles:Feuilles,foudre:Foudre,prisme:Prisme,mur:Mur,plumes:Plumes,etoiles:Etoiles};
// Joue la tactique de a contre d. contre = c'est l'adversaire qui la lance : réussir, c'est la déjouer. Rend {ok, …nombres}.
// type, t, cible : pour s'en servir ailleurs que dans une tactique (moteur/chaines.js).
export async function defier(D,{a,d,contre=false,palier,type=a.type,t=D.J.D.tactiques.types[type],cible}){const TA=D.J.D.tactiques,p=palier??TA.paliers.filter(n=>a.niv>=n).length;for(const n of['star_08','halo','flame_05','spark_05','magic_03'])D.J.eff[n]??=await T.Assets.load(`images/effets/${n}.webp`);
  const g=D.defi=new GESTES[t.geste](D,{a,d,t,contre,palier:Math.min(2,p),type}),r=await g.jouer();r.fermer=async()=>{if(contre?!r.ok:r.ok){g.mot.style.opacity=0;await g.lancer(cible||(t.effet.sur=='lui'?a:d))}await g.fermer()};return r}
