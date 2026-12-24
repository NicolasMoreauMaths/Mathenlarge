// Un lieu (le village, la Route 1…) : sa peinture, sa grille de marche, ses habitants, ses Familiers sauvages, ses lueurs.
// La carte vient de contenu/zones/<lieu>/, les habitants et les passages de contenu/partie.json.
import * as T from '../lib/bibliotheques.js';import {Peintre} from './images.js';import {Troupe,cap} from './acteurs.js';import {UI} from './interface.js';import {Equipe} from './equipe.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {public_} from './public.js';
const lire=n=>fetch('contenu/zones/'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()}),al=(a,b)=>a+Math.random()*(b-a),pris=l=>l[Math.random()*l.length|0];
let J;
export const Lieux={
  preparer(j){J=j;J.troupe=new Troupe();return J.troupe.preparer()},
  // Un élément du contenu est là si ses conditions sont remplies : "si":[{"etape":[0,2]},{"demo_vue":true}] = l'une ou l'autre.
  vrai(si){return!si||si.some(c=>Object.entries(c).every(([k,v])=>{const x=J.histoire.variablesState.$(k);return Array.isArray(v)?x>=v[0]&&x<=v[1]:x===v}))},
  // J.installe : tant que le lieu n'est pas complet, la boucle du jeu ne touche à rien.
  async entrer(nom,avance=()=>{}){J.installe=false;const Z=J.Z=J.D.partie.zones[nom];J.zone=nom;const[carte,plan,lum]=await Promise.all(['carte','plan','lumiere'].map(f=>lire(nom+'/'+f)));J.carte=carte;J.plan2=plan;J.lum=lum;
    const P=J.P=new Peintre(J.app,nom,carte.cadre,Z.nuit!==false);J.troupe.P=P;await P.fond(this.fin(nom),avance);
    J.grille=new T.PF.Grid(plan.grille.map(l=>[...l].map(c=>c=='1'?0:1)));J.N=[plan.grille[0].length,plan.grille.length];
    J.gens={};J.betes=[];J.etals={};J.sauvages=[];J.compagnon=J.compagnon2=null;J.route=null;J.parlerA=null;J.trace=[];J.rocs=[];J.tresors=[];J.public=null;if(Z.nuit===false)J.jour=J.cible=1;else if(Z.ciel_fige&&!J.essai&&this.vrai(Z.ciel_fige))J.jour=J.cible=this.vrai(Z.soir)?0:1;this.lueurs();J.calques=[];for(const c of Z.calques||[]){const[t,d]=await Promise.all([c.image,c.image+'_donnees'].map(n=>T.Assets.load(`images/calques/${n}.webp`))),m=J.P.calque(t,d,c.ou);J.calques.push({...c,m})}for(const b of Z.barrages||[])J.calques.push({...b,m:{}}); // un endroit fermé, sans image : l'eau, tant que le pont n'est pas là
    for(const o of Z.obstacles||[])await this.obstacle(o);await this.actualiser();
    for(const d of Z.decor_vivant||[]){const a=await J.troupe.creer(d.familier,{taille:d.taille});a.poser(...d.ou);a.zone=[...d.ou,d.rayon];a.attend=Math.random()*3;J.betes.push(a)}
    if(Z.etals&&!J.equipe.length)for(const n of J.D.fam.premiers){const a=await J.troupe.creer(n);a.poser(...Z.etals[n],Z.etals.hauteur);a.sol=a.z;a.y-=.02;J.etals[n]=a}
    if(Z.sauvages)for(const h of carte.herbes_hautes)for(let i=0;i<Z.sauvages.par_herbe;i++)await this.sauvage(h);J.installe=true},
  quitter(){J.installe=false;for(const e of J.numeros||[])e.retirer();J.numeros=null;J.sous=null;for(const a of Object.values(J.gens))a.etiq.retirer();J.balise?.retirer();J.balise=null;J.P.detruire();J.heros=null;J.anims.clear()},
  // Fait entrer ou sortir les habitants quand l'histoire avance.
  async actualiser(){await this.tresors();await this.public();this.numeros();for(const s of [...J.fumees,...J.feux])s.la=this.vrai(s.si);for(const c of J.calques)c.m.visible=c.la=this.vrai(c.si);for(const o of J.rocs)this.poserRoc(o,...(this.vrai(o.si)?o.ou:o.apres));for(const h of J.Z.habitants){const la=this.vrai(h.si),a=J.gens[h.cle||h.id];if(la&&!a){const a=await J.troupe.creer(h.id);J.gens[h.cle||h.id]=a;a.poser(...h.ou,this.plancher(...h.ou));a.sol=a.z;a.info=h;a.dir=a.vise=a.dir0=h.vers;if(h.geste){a.repos=h.geste;a.jouer(h.geste)}a.etiq=UI.etiquette(h.nom,()=>[J.P.X(a.x),a.tete-4],'nomh');
        if(h.avec=='contre'&&J.familier){const c=J.compagnon2=await J.troupe.creer(J.D.fam.contre[J.familier]);c.poser(h.ou[0]+.9,h.ou[1]-.3);c.sol=0;c.dir=c.vise=h.vers;a.avec=c}}
      else if(!la&&a&&!a.info.garde){this.retirer(h.cle||h.id)}}},
  // Un sol quadrillé, comme la place des Repères : quelle dalle est sous les pieds ? Les numéros gravés au bord ne se voient que le temps de l'énigme.
  dalle(x,y){const d=J.Z.dalles;if(!d||!this.vrai(d.si))return null;const c=Math.round((x-d.origine[0])/d.pas),r=Math.round((y-d.origine[1])/d.pas);return c>=0&&r>=0&&c<d.colonnes&&r<d.rangees?[c,r]:null},
  numeros(){const d=J.Z.dalles,la=!!d&&this.vrai(d.si);if(la==!!J.numeros)return;if(!la){for(const e of J.numeros)e.retirer();J.numeros=null;return}const [x,y]=d.origine,p=d.pas,N=(t,X,Y,c)=>Object.assign(UI.etiquette(t,()=>[J.P.X(X),J.P.Y(Y)],'numero '+c),{bord:c=='nord'?'ouest':'sud'});J.numeros=[...Array.from({length:d.colonnes},(_,i)=>N(i,x+i*p,y-p*.86,'est')),...Array.from({length:d.rangees},(_,i)=>N(i,x-p*.82,y+i*p,'nord'))]},
  eclairer(c){if(!c){if(J.sous)J.sous.visible=false;return}const d=J.Z.dalles,P=J.P;if(!J.sous||J.sous.destroyed||J.sous.P!==P){J.sous=P.lueur(J.eff.halo,0,0,10,0xffe08a,.6);J.sous.P=P;J.sous.zIndex=2}const s=J.sous,x=d.origine[0]+c[0]*d.pas,y=d.origine[1]+c[1]*d.pas;s.visible=true;s.position.set(P.X(x),P.Y(y));s.width=(P.X(x+d.pas)-P.X(x))*1.5;s.height=(P.Y(y)-P.Y(y+d.pas))*1.5},
  // Un gros objet qui barre le chemin tant que l'histoire le veut : la carte le peint à part, et on ne le traverse pas.
  async obstacle(o){const t=await T.Assets.load(`images/manip/${o.image}.webp`),r={...o,m:J.P.image(t),o:J.P.image(J.troupe.ombre),l:o.haut*t.width/t.height};r.o.zIndex=1;r.o.u.uTeinte.set([.02,.03,.12,.75]);J.rocs.push(r);this.poserRoc(r,...o.ou)},
  // Les objets à ramasser : ils brillent, et on ne les trouve qu'une fois (contenu/partie.json, « tresors »).
  async tresors(){for(const d of J.Z.tresors||[]){const cle=J.zone+'_'+d.cle;if(J.trouves.includes(cle)||J.tresors.some(t=>t.id==cle)||!this.vrai(d.si))continue;const O=J.D.partie.objets,n=d.bourse?'bourse':Object.keys(d.donne)[0],t=await T.Assets.load(`images/objets/${O[n].image}.webp`),haut=O[n].au_sol||.5,r={...d,id:cle,objet:n,haut,rayon:.3,m:J.P.image(t),o:J.P.image(J.troupe.ombre),l:haut*t.width/t.height,f:Math.random()*6};r.o.zIndex=1;r.o.u.uTeinte.set([.02,.03,.12,.6]);r.g=J.P.lueur(J.eff.halo,J.P.X(d.ou[0]),J.P.Y(d.ou[1],.25),90,0xffe08a,.5);r.g.zIndex=2;r.e=J.P.lueur(J.eff.star_08,0,0,20,0xfff0b8,0);J.tresors.push(r);this.poserRoc(r,...d.ou)}},
  briller(t){for(const r of J.tresors){if(r.pris)continue;const q=.5+.5*Math.sin(t*2.6+r.f),k=(t*.55+r.f)%1;r.g.alpha=.45+.4*q;r.g.width=r.g.height=120+50*q;const u=Math.floor(t*.55+r.f)*2.4;r.e.position.set(J.P.X(r.ou[0]+.28*Math.sin(u)),J.P.Y(r.ou[1],.18+.4*Math.abs(Math.cos(u))));r.e.alpha=Math.sin(Math.PI*k);r.e.width=r.e.height=34*Math.sin(Math.PI*k)+4;this.poserRoc(r,...r.ou,.05*q)}},
  poserRoc(r,x,y,z=0){r.x=x;r.y=y;const P=J.P,k=P.k,w=r.l*k,h=r.haut*k,X=P.X(x),Y=P.Y(y-r.rayon*.55),t=this.teinte(r),n=(1-J.jour)*.25;r.m.u.uRect.set([X-w/2,Y-h-z*k,w,h]);r.m.u.uPied=P.profondeur(y-r.rayon*.5);r.m.u.uTeinte.set([...[t[0]-n*.6,t[1]-n*.5,t[2]].map((v,i)=>v*(r.teinte?.[i]??1)),1]);r.m.zIndex=100+(P.K.nord-y)*10;r.o.u.uRect.set([X-w*.72,Y-w*.42,w*1.44,w*.6]);r.o.u.uPied=P.profondeur(y-r.rayon*.5)},
  barre(x,y){return J.calques.some(c=>c.la&&c.ferme&&x>c.ferme[0]&&y>c.ferme[1]&&x<c.ferme[2]&&y<c.ferme[3])||J.rocs.some(r=>Math.hypot(r.x-x,r.y-y)<r.rayon+.2)},
  retirer(id){const a=J.gens[id];if(!a)return;a.etiq.retirer();if(a.avec){a.avec.detruire();if(J.compagnon2===a.avec)J.compagnon2=null}a.detruire();delete J.gens[id];if(J.proche===a)J.proche=null},
  // Le public des gradins (contenu/partie.json, « public ») : une image fixe par personne, qui se balance et qui saute quand un duel vient de finir.
  async public(){const Q=J.Z.public,la=!!Q&&this.vrai(Q.si);if(la==!!J.public)return;if(!la){for(const a of J.public){a.m.destroy();a.o.destroy()}J.public=null;return}const L=J.public=[],P=J.P;
    for(const[x,y,n]of J.finesse=='_l'?Q.places.filter((_,i)=>i%3!=2):Q.places){const q=await public_(n).catch(()=>null);if(!q||J.P!==P)continue;const m=P.image(q.t),o=P.image(J.troupe.ombre),z=this.plancher(x,y),[,,w,h]=q.cadre;m.u.uCadre.set(q.cadre);o.zIndex=1;o.u.uTeinte.set([.02,.03,.12,.6]);const e=P.k*.0084,X=P.X(x),Y=P.Y(y,z),s=.42*P.k;o.u.uRect.set([X-s*.9,Y-s*.5,s*1.8,s]);o.u.uPied=m.u.uPied=P.profondeur(y);m.zIndex=100+(P.K.nord-y)*10;L.push({m,o,x,y,X,Y:Y-q.haut*e,l:X-q.ax*w*e,w:w*e,h:h*e,f:Math.random()*9})}},
  saluer(t){if(!J.public)return;const j=J.joie=Math.max(0,(J.joie||0)-.004);for(const a of J.public){const b=Math.abs(Math.sin(t*6+a.f))*a.h*.16*Math.min(1,j*2),q=1+.012*Math.sin(t*2+a.f),c=this.teinte(a);a.m.u.uRect.set([a.l,a.Y-b+a.h*(1-q),a.w,a.h*q]);a.m.u.uTeinte.set([c[0],c[1],c[2],1])}},
  // Celui qui marche derrière le héros : le premier de l'équipe qui tient debout.
  async compagnon(){const f=J.equipe[Math.max(0,Equipe.premier())];if(J.compagnon&&J.compagnon.nom===f?.id&&J.compagnon.P===J.P)return;const a0=J.compagnon,ou=a0&&a0.P===J.P?[a0.x,a0.y]:[J.heros.x-.8,J.heros.y-.3];J.compagnon=null;a0?.P===J.P&&a0.detruire();if(!f)return;const a=await J.troupe.creer(f.id);a.poser(...ou,this.plancher(...ou));a.sol=a.z;a.dir=a.vise=J.heros.dir;J.trace=[];J.compagnon=a},
  // Ponton, pont : on marche un peu plus haut que le sol.
  plancher(x,y){const L=[...J.carte.planchers||[],...J.carte.ponton?[{...J.carte.ponton,demi:1.1}]:[]];for(const p of L){const[ax,ay]=p.de,[bx,by]=p.a,vx=bx-ax,vy=by-ay,t=((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy);if(t>-.02&&t<1.02&&Math.hypot(x-ax-t*vx,y-ay-t*vy)<p.demi)return p.hauteur}return 0},
  herbe(x,y){return(J.carte.herbes_hautes||[]).find(h=>Math.hypot(x-h.ou[0],y-h.ou[1])<h.rayon)},

  // --- Familiers sauvages : on les voit remuer dans les hautes herbes ---
  async sauvage(h,loin=false){const S=J.Z.sauvages,id=pris(S.herbes[h.nom]),a=await J.troupe.creer(id);a.niv=pris(Equipe.niveaux(id,S.niveaux[h.nom]));a.h=h;a.attend=al(0,3);const p=this.coin(h,loin);if(!p){a.detruire();return}a.poser(...p);a.sol=0;a.dir=a.vise=Math.random()*8|0;a.curieux=J.D.fam.familiers[id].caractere=='curieux';J.sauvages.push(a)},
  coin(h,loin){for(let i=0;i<30;i++){const t=al(0,6.28),r=Math.sqrt(Math.random())*(h.rayon-.5),x=h.ou[0]+Math.cos(t)*r,y=h.ou[1]+Math.sin(t)*r;if(J.libre(x,y)&&(!loin||!J.heros||Math.hypot(x-J.heros.x,y-J.heros.y)>9))return[x,y]}return null},
  fuite(a){a.parti=true;const x=a.x,y=a.y,vx=al(-1,1),l=Math.hypot(vx,1);a.vise=cap(vx,1);J.anime(.7,k=>{a.x=x+vx/l*2.4*k;a.y=y+2.4*k/l;a.m.u.uTeinte[3]=1;a.voile=1-k}).then(()=>{a.detruire();J.sauvages=J.sauvages.filter(b=>b!==a)});setTimeout(()=>{if(a.P===J.P)this.sauvage(a.h,true)},25000)},
  roder(dt){const h=J.heros;for(const a of J.sauvages){if(a.parti)continue;a.pas=0;const d=h?Math.hypot(h.x-a.x,h.y-a.y):99;
      // il remarque l'élève : un temps d'arrêt, puis il approche ou il s'écarte
      if(d<2.8&&J.equipe.length&&!J.occupe&&!(a.calme>0)){if(!a.vu){a.vu=true;a.stop=.6;a.vers(h.x,h.y);Sons.bruit('cri',.22,1.5);J.surprise(a)}if((a.stop-=dt)>0){a.jouer('Idle');continue}
        const s=a.curieux?1:-1,v=a.curieux?1.5:1.9,dx=(h.x-a.x)/d*s,dy=(h.y-a.y)/d*s,nx=a.x+dx*v*dt,ny=a.y+dy*v*dt;if(J.libre(nx,ny)&&this.herbe(nx,ny)===a.h){a.x=nx;a.y=ny;a.pas=v*dt;a.vise=cap(dx,dy);a.jouer('Walk')}else{a.vers(h.x,h.y);a.jouer('Idle')}continue}
      if(d>4)a.vu=false;a.calme=(a.calme||0)-dt;if((a.attend-=dt)>0){a.jouer('Idle');continue}a.but??=this.coin(a.h);if(!a.but){a.attend=2;continue}const dx=a.but[0]-a.x,dy=a.but[1]-a.y,l=Math.hypot(dx,dy);if(l<.1||!J.libre(a.x+dx/l*.3,a.y+dy/l*.3)){a.but=null;a.attend=al(1,4.5);continue}const p=.9*dt;a.x+=dx/l*p;a.y+=dy/l*p;a.pas=p;a.vise=cap(dx,dy);a.jouer('Walk')}},

  // --- lueurs, fumées, lucioles, rayons ---
  lueurs(){const P=J.P,L=J.eff.halo,V=J.Z.lueurs||{};
    J.halos=[...J.plan2.lampes.map(l=>[l,230,0xffa64a,.4]),...(J.plan2.champignons||[]).map(l=>[l,190,0x46e6d2,.34]),...(J.plan2.cristaux||[]).map(([x,y,z,c,f])=>[[x,y,z],300*Math.sqrt(f),parseInt(c.slice(1),16),.42])].map(([[x,y,z],t,c,a])=>{const s=P.lueur(L,P.X(x),P.Y(y,z),t,c,a);s.f=Math.random()*9;s.a=a;return s});
    J.lucioles=Array.from({length:V.lucioles??70},()=>{const s=P.lueur(L,al(0,P.L*(V.terre||.72)),al(P.H*(V.terre?0:.2),P.H),al(12,20),V.lucioles_couleur||0xffe88a,1);Object.assign(s,{x0:s.x,y0:s.y,f:al(0,9),v:al(.4,1)});return s});
    J.poussieres=Array.from({length:60},()=>{const s=P.lueur(L,al(0,P.L),al(0,P.H),al(6,13),0xffdf9a,1);Object.assign(s,{f:al(0,9),v:al(8,22)});return s});
    // La neige tombe autour du regard : quelques dizaines de flocons suffisent, où que l'on soit.
    J.flocons=Array.from({length:V.neige||0},()=>{const s=P.lueur(L,0,0,al(9,24),0xffffff,.95,'normal');Object.assign(s,{a:al(0,1),b:al(0,1),f:al(0,9),v:al(70,150)});return s});
    J.fumees=J.plan2.fumees.flatMap(([x,y,z])=>Array.from({length:6},(_,i)=>{const s=P.lueur(J.eff.fumee,P.X(x),P.Y(y,z),60,0xc9d2ea,0,'normal');Object.assign(s,{x0:s.x,y0:s.y,f:i/6,si:(J.Z.fumees||[]).find(q=>!q.pres||Math.hypot(q.pres[0]-x,q.pres[1]-y)<q.pres[2])?.si});return s}));
    for(const q of J.Z.feux||[])if(q.fumee)for(let i=0;i<6;i++){const s=P.lueur(J.eff.fumee,P.X(q.ou[0]),P.Y(q.ou[1],q.fumee),60,0xc9d2ea,0,'normal');Object.assign(s,{x0:s.x,y0:s.y,f:i/6,si:q.si});J.fumees.push(s)}
    // Les feux allumés par l'histoire : des flammes qui dansent, leur lueur, et des étincelles qui montent (contenu/partie.json, « feux »).
    J.feux=(J.Z.feux||[]).map(q=>{const X=P.X(q.ou[0]),Y=P.Y(q.ou[1],q.pied||.2),h=q.haut*P.k,z=100+(P.K.nord-q.ou[1])*10+6,L=[];const g=P.lueur(J.eff.halo,X,Y-h*.3,h*5,0xff8a2e,.5);L.push([g,'g',0]);for(let i=0;i<7;i++){const s=P.lueur(J.eff.flame_05,X,Y,h,i<3?0xff6a1c:i<5?0xffa032:0xffe08a,1);s.anchor.set(.5,.88);L.push([s,'f',i])}for(let i=0;i<9;i++)L.push([P.lueur(J.eff.halo,X,Y,8,0xffc05a,1),'e',i]);for(const[s]of L)s.zIndex=z;return{...q,X,Y,h,L}});
    J.rayons=Array.from({length:V.rayons??7},(_,i,n=V.rayons??7)=>{const s=P.lueur(J.eff.faisceau,P.L*(.08+i*.91/n),P.H*al(.12,.7),1,0xffe2a8,0);s.width=al(150,320);s.height=al(1100,1700);s.rotation=.62;s.f=al(0,9);return s})},
  vivre(dt,t){this.saluer(t);const V=J.Z.lueurs||{},n=Math.max(1-J.jour,V.halos||0),P=J.P;
    for(const s of J.halos)s.alpha=n*(s.a*.9+.05*Math.sin(t*7+s.f)+.03*Math.sin(t*13+s.f*3));
    for(const s of J.lucioles){s.x=s.x0+Math.sin(t*s.v*.7+s.f)*70+Math.sin(t*.23+s.f)*50;s.y=s.y0+Math.cos(t*s.v*.6+s.f*2)*42;s.alpha=n*Math.max(0,Math.sin(t*s.v*1.6+s.f))}
    for(const s of J.poussieres){s.x=(s.x+s.v*dt+P.L)%P.L;s.y=(s.y-s.v*.35*dt+P.H)%P.H;s.alpha=J.jour*.6*Math.max(0,Math.sin(t*.7+s.f))}
    if(J.flocons.length&&J.cam){const c=J.cam,l=Ecran.l/c.z+80,h=Ecran.h/c.z+80;for(const s of J.flocons){const m=(v,n)=>((v%n)+n)%n;s.position.set(c.x+m(s.a*l+t*s.v*.35+Math.sin(t*.9+s.f)*22-c.x,l)-l/2,c.y+m(s.b*h+t*s.v-c.y,h)-h/2)}}
    for(const q of J.feux){for(const[s,m,i]of q.L){s.visible=q.la;if(!q.la)continue;if(m=='g'){s.width=s.height=q.h*(5+.35*Math.sin(t*9)+.25*Math.sin(t*17));s.alpha=.42+.05*Math.sin(t*11)}
      else if(m=='f'){const u=i<3?1:i<5?.72:.45,d=t*(2.2+i*.37)+i*2.1;s.position.set(q.X+(i%3-1)*q.h*.24*u+Math.sin(d*1.7)*q.h*.03,q.Y+q.h*.04);s.width=q.h*u*(.95+.1*Math.sin(d*2.3))*(i%2?1:-1);s.height=q.h*1.25*u*(1+.16*Math.sin(d*3.1)+.07*Math.sin(d*7));s.rotation=Math.sin(d*1.3)*.09;s.alpha=.75}
      else{const k=(t*(.35+i*.03)+i*.31)%1;s.position.set(q.X+Math.sin(i*2.4+k*3)*q.h*.35,q.Y-q.h*(.4+k*2.1));s.width=s.height=9*(1-k)+3;s.alpha=1-k}}}
    for(const s of J.fumees){if(!(s.visible=s.la!==false))continue;const k=(t*.11+s.f)%1;s.position.set(s.x0+k*k*60+Math.sin(t*.6+s.f*9)*8*k,s.y0-k*150);s.width=s.height=30+k*110;s.alpha=Math.sin(Math.PI*Math.min(1,k*1.15))*.3;s.rotation=k+s.f*6}
    for(const s of J.rayons)s.alpha=J.jour*(.10+.05*Math.sin(t*.35+s.f))},
  // Lumière reçue par un personnage, d'après la peinture du sol à cet endroit.
  teinte(a){const L=J.lum,[W,H]=[L.largeur,L.hauteur],P=J.P,u=Math.min(W-1.001,Math.max(0,P.X(a.x)/P.L*W-.5)),v=Math.min(H-1.001,Math.max(0,P.Y(a.y)/P.H*H-.5)),i=u|0,j=v|0,fx=u-i,fy=v-j,o=[0,0,0];
    for(let c=0;c<3;c++){const s=k=>{const g=(x,y)=>L[k][(y*W+x)*3+c];return(g(i,j)*(1-fx)+g(i+1,j)*fx)*(1-fy)+(g(i,j+1)*(1-fx)+g(i+1,j+1)*fx)*fy};o[c]=(J.jour<1&&L.nuit?s('nuit')*(1-J.jour):0)+s('aube')*(L.nuit?J.jour:1)}
    if(J.heros){const d=Math.hypot(a.x-J.heros.x,a.y-J.heros.y),l=Math.exp(-d*d/5)*J.lampe*(1-J.jour)*.42;o[0]+=l;o[1]+=l*.72;o[2]+=l*.4}for(let c=0;c<3;c++)o[c]=Math.min(1.14,o[c]);return o},
  // La grande peinture n'existe pas pour tous les lieux (« grande » dans partie.json) : sinon, la normale.
  fin(nom){return J.finesse=='_g'&&!J.D.partie.zones[nom].grande?'':J.finesse},
  // Demande à l'avance les images du lieu voisin : le passage est presque immédiat.
  flairer(nom){if((this.flaires??=new Set()).has(nom))return;this.flaires.add(nom);for(const u of Peintre.fichiers(nom,this.fin(nom),(J.D.partie.zones[nom].tuiles||[2,1]),J.D.partie.zones[nom].nuit!==false))fetch(u).catch(()=>{})}
};
