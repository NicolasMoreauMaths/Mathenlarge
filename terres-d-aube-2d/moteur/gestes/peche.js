// La pêche : on lit la profondeur sur la grande règle, on lance, puis on remonte le poisson à la force du moulinet (maintenir pour tirer, lâcher quand la ligne rougit).
// Les ombres se ressemblent toutes, et nagent à des profondeurs trompeuses : seule la règle dit laquelle est la bonne. Après chaque lancer, une autre demande.
// Lieux, espèces, textes et gains : contenu/gestes.json → poissons.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {UI,el,fr,frac,ico} from '../interface.js';import {Minis,etoiles,hasard,melanger} from '../minis.js';
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),V=c=>fr(Math.round(c*10)/10);
// Chaque demande renvoie {c : le cran cherché, t : comment on le dit, faux : les crans où tombent les erreurs fréquentes}. e = un cran, en mètres.
const DEMANDES={
  virgule:(L)=>{const c=hasard([3,4,6,7,8,9,11,12,13,14,16,17,18,19]);return{c,t:`nage à <b>${V(c*.1)} m</b> de profondeur`,faux:[20-c,c+10<20?c+10:c-10,c+1]}},
  entre:(L)=>{const c=hasard([4,7,9,11,13,16,18]);return{c,t:`nage entre <b>${V(c*.1-.1)} m</b> et <b>${V(c*.1+.1)} m</b>, juste au milieu`,faux:[c-1,c+1,20-c]}},
  dixiemes:(L)=>{const c=hasard([4,7,8,12,13,15,17,18]);return{c,t:`nage à <b>${c} dixièmes</b> de mètre`,faux:[c>10?c-10:c+10,20-c,c+1]}},
  fraction:(L)=>{const c=hasard([3,7,9,11,13,14,16,17,19]);return{c,t:`nage à <b>${frac(c,10)}</b> de mètre`,faux:[c>10?c-10:c+10,20-c,c-1]}},
  plus:(L)=>{const k=hasard([1,2,3,4,6,7,8]);return{c:10+k,t:`nage à <b>1 m</b> et <b>${frac(k,10)}</b> de mètre`,faux:[k,10-k,11+k]}},
  cinquiemes:(L)=>{const[a,b,c]=hasard([[1,2,5],[3,2,15],[2,5,4],[3,5,6],[4,5,8],[6,5,12],[7,5,14]]);return{c,t:`nage à <b>${frac(a,b)}</b> de mètre`,faux:[a,a+b,c+1]}},
  sous:(L,A,B)=>{const d=hasard([1,2,3,4,5,6,7]);return{c:A+d,t:`nage <b>${V(d/2)} m sous la lanterne</b>`,faux:[d,A-d,A+d+1]}},
  dessus:(L,A,B)=>{const d=hasard([1,2,3,4,5]);return{c:B-d,t:`nage <b>${V(d/2)} m au-dessus du tonneau</b>`,faux:[d,B+d,B-d-1]}},
  milieu:(L,A,B)=>({c:(A+B)/2,t:'nage <b>juste au milieu</b>, entre la lanterne et le tonneau',faux:[(A+B)/2-1,(A+B)/2+1,B-A]})
};
export class Peche{
  constructor(G,C){this.G=G;G.C=this.C={...C};this.phase='attente';this.ombres=[];this.c=0;this.vu=0;this.tenu=false;this.prisesFaites=[]}
  get notes(){return Minis.de('peche')} // {espece : record en mm}
  Y(c){const e=this.C.eau;return e.haut+(e.bas-e.haut)*c/this.L.crans}
  async monter(){const G=this.G,C=this.C,E=C.eau;this.L=C.lieux.find(l=>l.zone==J.zone)||C.lieux[0];this.voile=G.monde.addChild(new T.Graphics());this.fondeau=G.monde.addChild(new T.Container());this.regle=G.monde.addChild(new T.Container());this.guide=G.monde.addChild(new T.Graphics());this.ligne=G.monde.addChild(new T.Graphics());
    this.reps=G.monde.addChild(new T.Container());this.barque=new T.Container();this.qui=await G.acteur(J.fille?'heros_fille':'heros_garcon','eux',1);this.qui.p=[E.corde+215,E.haut+6];G.monde.addChild(this.barque);const b=new T.Sprite(G.im.barque_profil);b.anchor.set(.5,.72);b.scale.set(330/b.texture.width);this.barque.addChild(b);this.barque.position.set(E.corde+215,E.haut);
    this.ham=new T.Sprite(G.im.peche_hamecon);this.ham.anchor.set(.5,.12);this.ham.scale.set(62/this.ham.texture.height);G.monde.addChild(this.ham);this.pt=[E.corde,this.C.eau.haut];
    G.prise('Hameçon : glisse-le vers le bas ou vers le haut',()=>[this.pt[0],this.pt[1]+70,150,150],{bouge:(x,y)=>this.regler((y-E.haut)/(E.bas-E.haut)*this.L.crans)}).b.classList.add('nu');
    const r=G.prise('La règle',()=>[E.x,E.bas+20,190,E.bas-E.haut+40]);r.b.classList.add('nu');r.b.onpointerdown=e=>{if(G.bloque)return;const v=e=>this.regler((G.inverse([e.clientX,e.clientY])[1]-E.haut)/(E.bas-E.haut)*this.L.crans);v(e)};
    this.fiche=G.plaquette('',()=>C.ou_fiche,'fichepeche');this.app=G.plaquette('',()=>C.ou_appats,'terre appats');this.prof=G.plaquette('',()=>[this.pt[0]+150,this.pt[1]+(this.hf||0)*.5+44],'terre');this.prof.e.hidden=this.fiche.e.hidden=this.app.e.hidden=true;
    this.bas=el(`<div class="moulinet" hidden><div class="tension"><i></i></div><button class="gros">${ico('arrows-clockwise')} <span>${C.info.tirer}</span></button></div>`);G.z.append(this.bas);
    const tenir=v=>e=>{if(this.phase!='lutte'){this.tenu=false;return}if(e.type.startsWith('key')){if(e.key!=' '&&e.key!='Enter')return;e.preventDefault()}this.tenu=v};this.ecoute=[['pointerdown',tenir(true)],['pointerup',tenir(false)],['pointercancel',tenir(false)],['keydown',tenir(true)],['keyup',tenir(false)]];for(const[n,f]of this.ecoute)addEventListener(n,f);
    this.tracer();this.prete=true}
  quitter(){if(this.panier?.length&&this.phase=='regler')this.vendre();for(const[n,f]of this.ecoute)removeEventListener(n,f);Sons.musique(J.Z.musique)}
  // La grande règle : 0 à la surface, un trait par cran, et un nombre de temps en temps.
  tracer(){const E=this.C.eau,L=this.L,G=this.G;for(const c of this.regle.removeChildren())c.destroy();const p=new T.Sprite(G.im.poteau);p.anchor.set(.5,0);p.width=92;p.height=E.bas-E.haut+70;p.position.set(E.x,E.haut-30);const g=new T.Graphics(),parU=L.crans/L.max,x1=E.x+46;this.regle.addChild(p,g);g.rect(E.x-46,E.haut-30,92,E.bas-E.haut+70).fill({color:0xfff0cf,alpha:.55});
    for(let c=0;c<=L.crans;c++){const m=c/parU,nb=m%L.chiffres==0,mi=!nb&&m*2%L.chiffres==0,l=nb?64:mi?46:28,y=this.Y(c);g.moveTo(x1,y).lineTo(x1-l,y).stroke({width:nb?7:mi?5:4,color:0x3a1c06});if(nb){const t=new T.Text({text:String(m)+(m==L.max?' m':''),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:54,fill:0xffffff,stroke:{color:0x0c2b45,width:12,join:'round'}}});t.anchor.set(1,.5);t.position.set(E.x-58,y);this.regle.addChild(t)}}
    this.voile.clear();if(L.teinte)this.voile.rect(0,E.haut-3,1920,1000).fill({color:parseInt(L.teinte.slice(1),16),alpha:.26})}
  async debut(){await this.choisir()}
  async choisir(){const G=this.G,C=this.C,N=this.notes,n=Object.keys(N).length,et=J.histoire.variablesState.$('etape');G.bloque=true;this.phase='attente';G.dire('');this.fiche.e.hidden=this.app.e.hidden=true;
    const i=await Minis.choisir({titre:C.tableau.titre,texte:C.tableau.texte.replace('{n}',n),partir:C.tableau.partir,classe:'lieux',cartes:C.lieux.map(l=>({titre:l.nom,dessus:`<div class="prises">${l.especes.map(e=>`<img class="${N[e]?'':'ombre'}" src="images/manip/${C.especes[e].image}.webp" alt="${N[e]?C.especes[e].titre:'Pas encore pêché'}">`).join('')}</div>`,texte:l.texte,ferme:et<(l.apres||0)?l.ferme:'',classe:l.especes.some(e=>!N[e])?'suivant':''}))});
    if(i===null)return G.sortir(!!this.gagne,true);this.L=C.lieux[i];this.tracer();Sons.musique('enclos');const V=J.jeux.peche_vu??={};if(!V.regle){V.regle=1;await G.parler(C.premier)}if(this.L.debut&&!V[this.L.id]){V[this.L.id]=1;await G.parler(this.L.debut)}this.commencer()}
  commencer(){this.reste=this.C.appats;this.panier=[];this.fiche.e.hidden=this.app.e.hidden=false;this.C.aides=this.L.indices;this.file=melanger(this.L.especes.filter(e=>!this.C.especes[e].rare));this.rang=0;this.demander()}
  // Une demande : un poisson, sa profondeur, et des ombres trompeuses autour.
  async demander(){const G=this.G,L=this.L,C=this.C;G.bloque=true;this.phase='attente';this.rang++;const rare=this.reste==1&&this.panier.length>=3;this.e=rare?L.especes.find(e=>C.especes[e].rare):this.file[(this.rang-1)%this.file.length];if(rare)await G.parler(C.dit.rare);
    const A=hasard([4,5,6,7]),B=A+hasard([6,8]);for(const c of this.reps.removeChildren())c.destroy();if(L.reperes)for(const[n,c,h,x]of[['lampe_mine',A,92,600],['tonneau',B,96,600]]){const s=new T.Sprite(G.im[n]);s.anchor.set(.5);s.scale.set(h/s.texture.height);s.position.set(x,this.Y(c));const g=new T.Graphics().moveTo(this.C.eau.x+46,this.Y(c)).lineTo(x-44,this.Y(c)).stroke({width:4,color:0xffe9b0,alpha:.85});this.reps.addChild(g,s)}
    let q;do{q=DEMANDES[hasard(L.demandes)](L,A,B)}while(q.t===this.der||q.c<1||q.c>L.crans-1);this.der=q.t;this.q=q;const e=C.especes[this.e];
    for(const o of this.ombres)this.effacer(o);this.ombres=[];const pris=new Set([q.c]),L2=[q.c];for(const f of[...q.faux,R(1,19),R(1,19),R(1,19)])if(L2.length<4&&f>0&&f<L.crans&&!pris.has(f)){pris.add(f);L2.push(f)}
    const X=melanger([780,950,1120,1290]);L2.forEach((c,i)=>{const o=this.poisson('f_sardinette',150,true);o.cran=c;o.x0=X[i];o.y=this.Y(c);o.bon=c==q.c;this.ombres.push(o)});
    this.montrerFiche();this.compter();
    G.dire(`${e.nom[0].toUpperCase()+e.nom.slice(1)} ${q.t}.`);G.vuAide=-1;G.phrase('');if(this.rang==1)await this.descendre(0);this.phase='regler';G.bloque=false;G.z.classList.remove('regarde');G.jauge();if(!Object.keys(this.notes).length&&this.rang==1)G.main([this.pt[0],this.pt[1]+20],[this.pt[0],this.pt[1]+300])}
  montrerFiche(){const e=this.C.especes[this.e],C=this.C,rec=this.notes[this.e];this.fiche.l=0;this.fiche.e.innerHTML=`<img class="${rec?'':'ombre'}" src="images/manip/${e.image}.webp" alt=""><b>${rec?e.titre:'???'}</b><small>${rec?C.info.record.replace('{t}',fr(rec/10)):C.info.nouveau}</small>`;}
  compter(){this.app.l=0;this.app.e.innerHTML=`${this.C.info.appats} <span class="points">${Array.from({length:this.C.appats},(_,i)=>`<i class="${i<this.reste?'la':''}"></i>`).join('')}</span>`}
  // Un poisson qui ondule : son image suit une corde de quelques points.
  poisson(n,w,ombre){const t=this.G.im[n],P=Array.from({length:9},(_,i)=>({x:(i/8-.5)*w,y:0})),r=new T.MeshRope({texture:t,points:P,textureScale:0}),c=new T.Container();r.scale.y=w/t.width;c.addChild(r);if(ombre){r.tint=0x0b2f55;c.alpha=.62}this.fondeau.addChild(c);return{c,r,P,w,t:Math.random()*9,s:1,v:.6+Math.random()*.5,h:t.height*w/t.width}}
  effacer(o){o.c.destroy({children:true})}
  regler(c){if(this.phase!='regler')return;c=Math.max(0,Math.min(this.L.crans,Math.round(c)));if(c==this.c)return;Sons.bruit('clic',.18,1.5-c*.03);this.c=c;this.G.montre?.remove();this.G.jauge()}
  async descendre(c){this.c=c}
  pret(){return this.phase=='regler'&&this.c>0}
  pas(s){this.regler(this.c+s)}
  touche(e){const s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]||{KeyS:1,KeyD:1,KeyW:-1,KeyA:-1}[e.code];if(s){this.pas(s);return true}if(e.key==' '){this.G.z.querySelector('.ordres .gros').click();return true}return false}
  // --- on lance : ce qui nage juste à cette profondeur vient mordre ---
  async verifier(){const G=this.G,C=this.C,E=C.eau,L=this.L;this.phase='lance';G.dire('');this.reste--;this.compter();const o=this.ombres.find(o=>o.cran==this.c),y=this.Y(this.c),dit=fr(this.c*L.max/L.crans)+' m',xm=this.pt[0];Sons.bruit('saut',.35,1.3);this.fige=true;
    // l'hameçon frétille, et le poisson de cette profondeur s'approche
    if(o){o.fixe=true;o.s=-1;const x0=o.x;await J.anime(1.1,k=>{o.x=mel(x0,xm+o.w*.5,k*k*(3-2*k));this.pt[1]=y+Math.sin(k*40)*5})}else await J.anime(1.2,k=>{this.pt[1]=y+Math.sin(k*44)*7*(1-k)});await pause(150);
    if(!o){const[n,nom]=hasard(C.objets);await this.ramener(n,90);await this.finir(C.dit.rien.replace('{o}',nom).replace('{p}',dit));return false}
    if(!o.bon){Sons.bruit('objet',.4,1.3);await this.ramener(null,0,o);await this.finir(C.dit.friture.replace('{p}',dit));return false}
    // le bon poisson : l'ombre prend ses couleurs, et la lutte commence
    const e=C.especes[this.e];this.effacer(o);this.ombres=this.ombres.filter(p=>p!==o);for(const p of this.ombres)J.anime(.6,k=>{if(!p.c.destroyed)p.c.alpha=.62*(1-k)});const f=this.f=this.poisson(e.image,e.rare?330:250,false);f.x=xm+f.w*.5;f.y=y;f.s=-1;f.fixe=true;f.lutte=true;this.hf=f.h;const[X,Y]=G.pos([xm,y]);G.gerbe(X,Y,'star_08',0xffe27a,{nb:18,force:.7,g:-.1});Sons.bruit('juste',.6);G.choc=.5;
    G.dire(C.dit.mord);const pris=await this.lutter(e,f);this.phase='lance';this.bas.hidden=true;this.prof.e.hidden=true;
    if(!pris){Sons.bruit('coup',.5);const x=f.x;await J.anime(.6,k=>{f.s=1;f.x=x+900*k*k;f.c.alpha=1-k});this.effacer(f);this.f=null;await this.finir(C.dit.casse);return false}
    await this.montrer(e,f);await this.finir('');return false}
  // Maintenir fait monter le poisson, mais tend la ligne ; par moments, il tire plus fort.
  lutter(e,f){this.phase='lutte';this.tenu=false;this.d=this.c;this.tension=.25;this.bas.hidden=false;this.prof.e.hidden=false;const L=this.L;let t=0,tire=0,prochain=1.1,etat=0;const barre=this.bas.querySelector('.tension i'),dur=Math.max(5,this.c);return new Promise(r=>{this.lutteur=dt=>{t+=dt;if(tire>0)tire-=dt;else if((prochain-=dt)<=0){tire=.7+Math.random()*.6;prochain=1.2+Math.random()*1.3;Sons.bruit('saut',.25,.8)}
        const fort=tire>0;if(this.tenu){this.d-=dt*dur/(fort?9:3.4);this.tension+=dt*(fort?1.05:.34)*e.force;if((etat+=dt)>.16){etat=0;Sons.bruit('clic',.16,1.2+this.tension)}}else{this.d=Math.min(this.c+.6,this.d+dt*(fort?.9:.25));this.tension-=dt*.95}this.tension=Math.max(0,this.tension);
        f.agite=fort?2.4:1;this.pt[1]=this.Y(Math.max(0,this.d))+(fort?Math.sin(t*38)*5:0);f.y=this.pt[1];barre.style.width=Math.min(100,this.tension*100)+'%';this.bas.classList.toggle('danger',this.tension>.68);this.rouge=this.tension;this.prof.e.innerHTML=`<b>${fr(Math.max(0,Math.round(this.d*L.max/L.crans*10)/10))} m</b>`;
        if(this.tension>=1||this.d<=.15){this.lutteur=null;this.rouge=0;r(this.tension<1)}}})}
  async ramener(n,h,o){let s;if(n){s=new T.Sprite(this.G.im[n]);s.anchor.set(.5,.1);s.scale.set(h/s.texture.height);this.G.monde.addChild(s)}const y=this.pt[1],x=this.pt[0];await J.anime(.9,k=>{const q=lisser(k);this.pt[1]=mel(y,this.C.eau.haut+30,q);if(s)s.position.set(x,this.pt[1]+20);if(o)o.y=this.pt[1]});Sons.bruit('capture',.25,1.4);if(o){const x=o.x;o.s=1;J.anime(.8,k=>{o.x=x+500*k;o.y=this.C.eau.haut+30+200*k;if(!o.c.destroyed)o.c.alpha=.62*(1-k)})}if(s){await pause(500);s.destroy()}}
  // Le poisson saute hors de l'eau : son nom, sa taille, et le record.
  async montrer(e,f){const G=this.G,C=this.C,N=this.notes,[a,b]=e.taille,u=Math.random(),mm=Math.round((a+(b-a)*u*(.55+.45*u))*10),av=N[this.e]||0,neuf=!av;this.panier.push({id:this.e,mm,neuf,record:mm>av});if(mm>av)N[this.e]=mm;this.gagne=true;G.dire('');this.montrerFiche();Sons.bruit('niveau',.6);const x=f.x,y=f.y;f.lutte=false;const[X0,Y0]=G.pos([x,C.eau.haut]);G.gerbe(X0,Y0,'halo',0xd8f4ff,{nb:26,force:1,taille:1.1,g:1.2});
    J.anime(1.1,k=>{f.x=mel(x,960,k);f.y=mel(y,470,k)-Math.sin(k*Math.PI)*170;f.c.rotation=-.5*Math.sin(k*Math.PI);f.c.scale.set(1+.6*k)});await pause(1150);const[X,Y]=G.pos([960,470]);G.gerbe(X,Y,'star_08',0xffe27a,{nb:26,force:1.1,g:-.1});await G.annonce(`${e.titre}<br><small>${fr(mm/10)} cm${neuf?' : première prise !':mm>av?' : nouveau record !':''}</small>`,2300,'prisepeche');await J.anime(.35,k=>f.c.alpha=1-k);this.effacer(f);this.f=null}
  async finir(t){const G=this.G;if(t){G.dire(t);await pause(1500+45*t.length)}this.fige=false;this.pt[0]=this.C.eau.corde;if(!this.reste)return setTimeout(()=>this.bilan(),30);setTimeout(()=>this.demander(),30)}
  vendre(objets={}){const C=this.C;return Minis.payer({bourse:this.panier.reduce((s,p)=>s+(C.especes[p.id].rare?C.paie.rare:C.paie.poisson),0),objets})}
  async bilan(){const G=this.G,C=this.C,P=this.panier,n=P.length,N=this.notes,tot=Object.keys(N).length,avT=tot-new Set(P.filter(p=>p.neuf).map(p=>p.id)).size,note=n>=5?3:n>=3?2:n>=1?1:0,objets={};G.bloque=true;G.dire('');for(const[s,o]of Object.entries(C.paie.paliers))if(avT<+s&&tot>=+s)for(const[k,q]of Object.entries(o))objets[k]=(objets[k]||0)+q;
    const gains=this.vendre(objets);
    const suite=await UI.confirmer(`<div class="carte resultat">${etoiles(note)}<h2>${C.titres[note]}</h2>${n?`<div class="panierpeche">${P.map(p=>`<span><img src="images/manip/${C.especes[p.id].image}.webp" alt=""><b>${fr(p.mm/10)} cm</b><small>${p.neuf?'Nouveau !':p.record?'Record !':C.especes[p.id].titre}</small></span>`).join('')}</div><p>${C.mot}</p>`:''}${gains}</div>`,[[C.tableau.autres,1],[C.refaire,2,1]],'cote');if(suite==2)this.commencer();else this.choisir()}
  maj(dt,t){if(!this.prete)return;dt=Math.min(dt,.08);const E=this.C.eau,h=E.haut;this.lutteur?.(dt);this.barque.y=h+Math.sin(t*1.3)*4;this.barque.rotation=Math.sin(t*1.1)*.018;if(this.qui)this.qui.p[1]=h+6+Math.sin(t*1.3)*4;
    if(!this.fige&&this.phase!='lutte'){const y=this.Y(this.c);this.pt[1]+=(y-this.pt[1])*Math.min(1,dt*13);if(Math.abs(y-this.pt[1])<.5)this.pt[1]=y}this.ham.position.set(...this.pt);this.ham.visible=!this.f;
    // la ligne, et le trait qui va de l'hameçon à la règle
    const[x,y]=this.pt,xc=E.corde,l=this.ligne.clear(),coul=this.rouge>.68?0xff4a3a:this.rouge>.4?0xffc04a:0xfdf6e2;l.moveTo(xc+178,h-34).quadraticCurveTo(xc+80,h-104,xc,h-88).stroke({width:8,color:0x6b3f1a,cap:'round'}).moveTo(xc,h-88).quadraticCurveTo(mel(xc,x,.7),h-50,x,this.fige||this.phase=='lutte'?Math.max(h,mel(h,y,.25)):h).lineTo(x,y).stroke({width:this.rouge>.68?7:5,color:coul,alpha:.95});
    const g=this.guide.clear();if(this.phase=='regler')for(let X=E.x+50;X<x-26;X+=20)g.moveTo(X,y).lineTo(X+11,y).stroke({width:4,color:0xffe27a,alpha:.9});
    for(const o of[...this.ombres,this.f].filter(Boolean)){if(o.c.destroyed)continue;o.t+=dt*o.v;if(!o.fixe){const px=o.x??o.x0;o.x=o.x0+Math.sin(o.t*.7)*110;if(Math.abs(o.x-px)>.05)o.s=o.x>px?1:-1}const a=(o.agite||1),amp=o.w*.045*a;o.P.forEach((p,i)=>{p.y=Math.sin(o.t*(o.fixe?13:7)*(a>1?1.5:1)-i*.75)*amp*(1-i/8*.85)});o.c.position.set(o.x,o.y);o.dir=mel(o.dir??o.s,o.s,Math.min(1,dt*9));const k=Math.abs(o.dir)<.12?.12*Math.sign(o.dir||1):o.dir;o.c.scale.x=k*(Math.abs(o.c.scale.y)||1)}}
}
