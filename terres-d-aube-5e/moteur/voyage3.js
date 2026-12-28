// Le voyage du chapitre 3 : de Bourg-Aurore à Halle-Grain par la Vive, en radeau. Ce qui se dit et se règle est dans contenu/voyage3.json ; ici, le déroulé.
// La route 1 du premier jeu est fermée (le pont est tombé, la Compagnie Vesper pose son chemin de fer) : on passe par l'eau.
//  3_pont   : le vieux pont, puis Nour et ses roues (un tour de roue = 3,14 × diamètre)
//  3_vive   : la perche, la descente, le moulin d'Ondine (cercler la meule et la roue), les trois sacs
//  3_ecluse : le sas de la Compagnie (le treuil : combien de tours, puis quel tambour)
//  3_aval   : les rapides ou les roseaux, Les Échasses, le canal, le péage (les tours du loch deviennent des mètres)
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {UI,attendre} from './interface.js';import {radeau,chose,TOUR} from './voyage.js';import {rouler,cercler,treuilTours,treuilTambour,peage} from './roues.js';
export async function voyage3(J){
const{M,S,aller,choisir}=J,C=await J.lire('voyage3'),O=C.objectifs,A=C.agir,scene=(n,v)=>UI.scene(C.scenes[n],v),bruit=(n,v,t)=>Sons.bruit(n,v,t),vite=()=>!!window.jeu?.sauter,mini=(f,...a)=>window.jeu?.essai?window.jeu.essai(f,a,{rates:0}):vite()?attendre(60).then(()=>({rates:0})):f(...a),note=k=>UI.note(...C.notes[k],7500);
const placer=(a,[x,y],dir)=>{a.route=null;a.poser(x,y);a.px=x;a.py=y;if(dir!=null)a.dir=a.vise=dir},animer=(ms,f)=>new Promise(r=>{if(vite())ms=30;const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t*t*(3-2*t));t<1?requestAnimationFrame(pas):r()};pas()});
const tours={},avant=J.causer;J.causer=async(k,a)=>{const L=C.causeries[k];if(!L||!['vive3','echasses3'].includes(M.ici))return avant(k,a);const i=tours[k]=((tours[k]??-1)+1)%L.length;await UI.scene(L[i])};
let R=null,OB=null;const HEROS=[-.88,-.3],VIEUX=[.2,.36];
// --- ce que l'on ajoute aux lieux ---
// La Vive : la grande roue du moulin tourne, des poissons sautent.
J.crochets.vive3=async e=>{OB=OB||await J.lire('voyages/objets');const V=e.voyage=await J.lire('voyages/vive3'),m=OB.roue,r=await chose(e,'roue',m),[x,y,z]=V.roue;let t=0;e.roue={v:1};e.maj_.push(dt=>{t+=dt*e.roue.v;r.poser(x,y,z,Math.floor(t*5.2)%m.n)});r.poser(x,y,z,0);await poissons(e,V)};
// Les Échasses : l'eau haute du sas et sa grande porte.
J.crochets.echasses3=async e=>{OB=OB||await J.lire('voyages/objets');const V=e.voyage=await J.lire('voyages/echasses3'),Z=V.sas,P=e.P,t=await T.Assets.load('images/objets/eau_sas.webp'),s=new T.Sprite(t),p=await chose(e,'vanne',OB.vanne),l=e.vie.gens.leonce;if(l)l.poser(l.x,l.y,Z.chute);
  s.zIndex=1.4;P.monde.addChild(s);const o=e.sas={h:0,p:0,eau(h){o.h=h;const y0=P.Y(Z.eau[1],Z.eau[3]),y1=P.Y(Z.eau[2],Z.eau[3]+h);s.position.set(P.X(Z.eau[0]),y1);s.width=P.X(Z.porte)-P.X(Z.eau[0]);s.height=y0-y1;s.visible=h>.01},porte(k){o.p=k;p.poser(Z.porte,Z.milieu,-.4+k*OB.vanne.h*1.05,0);p.m.zIndex=100+(P.K.nord-Z.de[1])*10;p.m.u.uPied=0}};
  const ouvert=E.findIndex(q=>q[0]==S.etape)>2||S.chapitre!=3;o.eau(ouvert?0:Z.chute);o.porte(ouvert?1:0);await poissons(e,V)};
// Des poissons sautent là où l'eau est calme, pas trop loin du radeau.
async function poissons(e,V){const m=OB.poisson,L=[];for(let i=0;i<3;i++){const o=await chose(e,'poisson',m);o.m.visible=false;L.push({o,t:9,vie:1})}const calme=V.bras.filter(b=>!b.ferme&&Math.abs(b.points[0][3])<3.5).map(b=>b.points);let dans=2;
  e.maj_.push(dt=>{dans-=dt;const c=R&&R.e===e?[R.x,R.y]:[M.heros?.x||0,M.heros?.y||0];if(dans<0){dans=1.6+Math.random()*3.4;const q=L.find(q=>q.t>=q.vie),B=calme[Math.floor(Math.random()*calme.length)],a=B[Math.floor(Math.random()*B.length)];if(q&&Math.abs(a[0]-c[0])<17&&Math.hypot(a[0]-c[0],a[1]-c[1])>2.6){const g=Math.random()*6.28,r=Math.random()*a[2]*.6;Object.assign(q,{t:0,vie:.75,x:a[0]+Math.cos(g)*r,y:a[1]+Math.sin(g)*r,sens:Math.random()<.5?1:-1});R?.onde?.(q.x,q.y,.22,.5,.8,1.8);if(Math.hypot(q.x-c[0],q.y-c[1])<9)bruit('eau',.1,1.5)}}
    for(const q of L){if(q.t>=q.vie){q.o.m.visible=false;continue}q.t+=dt;const k=q.t/q.vie;q.o.m.visible=true;q.o.poser(q.x+q.sens*k*.9,q.y,-.45+Math.sin(k*Math.PI)*.75,Math.min(m.n-1,Math.floor(k*m.n)));if(q.t>=q.vie)R?.onde?.(q.x+q.sens*.9,q.y,.22,.45,.8,1.8)}})}
// --- le radeau ---
async function bord(lieu,ou,cap,{aBord=true}={}){if(R&&R.e===M.e&&M.ici==lieu)return R;R?.retirer();const e=M.e,V=e.voyage,h=M.heros,w=e.vie.gens.ancien;R=await radeau(J,e,V,{ou,cap,sacs:S.sacs||0,dist:S.loch||0});R.e=e;R.V=V;if(aBord){R.monter(h,...HEROS);R.monter(w,...VIEUX)}return R}
const prendre=async()=>{J.muet=true;R.piloter(true);R.larguer()},lacher=async(p,cap)=>{R.piloter(false);await R.amarrer(p,cap);S.loch=R.dist;J.garder()};
const aTerre=async(a,ou,dir)=>{await R.quitter(a,ou);if(dir!=null)a.dir=a.vise=dir};
// Quand on se cogne fort dans les rapides, un sac part à l'eau (un seul : il en restera toujours deux).
const perdre=async()=>{if(R.sacs<3||R.perdu)return;R.perdu=true;const e=M.e,s=await chose(e,'sac',OB.sac);let x=R.x+.8,y=R.y-.9,t=0;R.sacs=2;S.sacs=2;bruit('eau',.5,.7);R.onde(x,y,.6,.7,1.2,2);const f=dt=>{t+=dt;const c=R.champ(x,y);x+=c.cx*dt*1.25;y+=c.cy*dt*1.25;s.poser(x,y,-.62+.05*Math.sin(t*5));s.m.alpha=Math.max(0,1-(t-5)/2);if(t>7){e.maj_=e.maj_.filter(q=>q!==f);s.m.destroy()}};e.maj_.push(f);
  J.jouer(false);R.amarre=true;await attendre(700);await scene('sac_perdu',{n:'Deux'});R.amarre=false;J.jouer(true)};

// 1. Le vieux pont, puis Nour
async function pont(){J.muet=false;await J.entrer('vive3',[-8.6,17.6],0);const g=M.e.vie.gens,w=g.ancien,h=M.heros;
  await aller({x:-7.8,y:6.7,z:2.2,r:2.6,texte:A.pont},O.pont);w.occupe=true;placer(w,[h.x-1.1,h.y+.25],1);h.vers(-7.4,-3);M.cadrer({x:-7.4,y:-2.4,m:19});await attendre(1700);M.cadrer({x:-7.6,y:4.6,m:10.5});await scene('pont');w.occupe=false;M.cadrer(null);
  await aller({a:g.nour,z:2,r:2.3,texte:A.nour},O.nour);const n=g.nour;n.occupe=true;n.vers(h.x,h.y);M.cadrer({x:-26.6,y:6.4,m:10.5});await scene('nour');await mini(rouler,C.rouler);await scene('nour_fin');n.occupe=false;M.cadrer(null)}
// 2. La descente jusqu'au moulin, puis jusqu'à l'écluse
async function vive(){const Vq=(await J.lire('voyages/vive3')).pontons;if(M.ici!='vive3')await J.entrer('vive3',S.moulin?[Vq.moulin.pied[0],Vq.moulin.pied[1]+.4]:[-26.4,7.4],0);const e=M.e,V=e.voyage,g=e.vie.gens,w=g.ancien,h=M.heros,Q=V.pontons;J.muet=false;
  if(!S.moulin){S.sacs=0;await bord('vive3',Q.embarcadere.radeau,0,{aBord:false});
    await aller({x:Q.embarcadere.pied[0],y:Q.embarcadere.pied[1],z:1.7,r:1.7,texte:A.embarquer},O.embarquer);w.occupe=true;placer(w,[h.x+.7,h.y+.5]);await R.sauter(w,...VIEUX);await R.sauter(h,...HEROS);
    note('perche');setTimeout(()=>{if(R?.pilote)note('loch')},9000);R.barre=(x,y)=>x>27.4&&(R.dit||(R.dit=1,note('barre')),true);await prendre();
    await aller({x:Q.moulin.radeau[0],y:Q.moulin.radeau[1],r:2.5,auto:true,discret:false,z:1.4,texte:A.accoster},O.moulin);await lacher(Q.moulin.radeau,0);R.barre=null;
    // le moulin : la roue claque, on la cercle
    await aTerre(h,[Q.moulin.pied[0]-.5,Q.moulin.pied[1]+.25],6);const o=g.ondine;o.occupe=true;o.vers(h.x,h.y);h.vers(o.x,o.y);e.roue.v=.55;M.cadrer({x:17.6,y:8.4,m:10.5});await scene('moulin');await mini(cercler,C.cercler);e.roue.v=1.25;bruit('juste',.4);await scene('moulin_fin');o.occupe=false;
    for(let i=1;i<=3;i++){await attendre(vite()?10:420);R.sacs=i;bruit('objet',.4,.8+i*.08)}S.sacs=3;S.moulin=1;S.loch=R.dist;J.garder();M.cadrer(null);setTimeout(()=>note('sacs'),600)}
  else{await bord('vive3',Q.moulin.radeau,0,{aBord:false});R.monter(w,...VIEUX);placer(h,[Q.moulin.pied[0]-.5,Q.moulin.pied[1]+.25],0)}
  await aller({x:Q.moulin.pied[0],y:Q.moulin.pied[1],z:1.7,r:1.9,texte:A.embarquer},O.repartir);await R.sauter(h,...HEROS);await prendre();
  // l'entrée de l'écluse : le chenal se resserre
  await aller({x:V.sortie.x+.4,y:1.6,r:2.8,auto:true,z:1.5,texte:A.accoster},O.ecluse);R.piloter(false);S.loch=R.dist;R.retirer();R=null}
// 3. Le sas
async function ecluse(){const Z0=(await J.lire('voyages/echasses3')).sas;await J.entrer('echasses3',[Z0.entree[0],Z0.entree[1]],2);const e=M.e,V=e.voyage,Z=V.sas,g=e.vie.gens,o=e.sas;J.muet=true;o.eau(Z.chute);o.porte(0);
  await bord('echasses3',Z.entree,0);R.niveau=x=>x<Z.porte+1?o.h:0;R.barre=(x,y)=>x>Z.porte-1.3;M.cadrer({x:Z.arret[0]+1,y:Z.arret[1]+1.4,m:12.5});await R.aller([[...Z.arret,.5]]);R.amarre=true;bruit('porte',.5,.6);await attendre(500);
  await scene('ecluse');M.cadrer({x:Z.arret[0]+4.6,y:Z.arret[1]+1.4,m:12.5});
  await mini(treuilTours,C.treuil,k=>o.eau(Z.chute*(1-Math.min(1,k))));if(o.h>0){const h0=o.h;bruit('eau',.5,.6);await animer(2600,k=>o.eau(h0*(1-k)))}o.eau(0);await scene('ecluse_milieu');
  await mini(treuilTambour,C.treuil,k=>o.porte(Math.min(1.08,k)));if(o.p<1){const p0=o.p;await animer(1500,k=>o.porte(p0+(1-p0)*k))}o.porte(1);bruit('porte',.5,.8);await scene('ecluse_fin');R.barre=null;R.niveau=()=>0;M.cadrer(null);S.loch=R.dist}
// 4. Les deux bras, Les Échasses, le canal, le péage
async function lesEchasses(){S.echasses=1;const g=M.e.vie.gens,a=g.solene,w=g.ancien,h=M.heros;a.occupe=true;a.vers(h.x,h.y);w.occupe=true;placer(w,[h.x+.9,h.y+.5],7);M.cadrer({x:26.6,y:10.4,m:14});await scene('echasses');a.occupe=false;w.occupe=false;M.cadrer(null);J.garder()}
async function aval(){if(S.peage){/* péage déjà payé : on repart du quai du canal */R?.retirer();R=null;await J.entrer('echasses3',[32.8,-3.4],0);const w=M.e.vie.gens.ancien;if(w){w.occupe=false;placer(w,[32.7,-2.5],0)}M.e.sas?.eau(0);J.muet=false;J.jouer(true);await aller({x:34.2,y:-6.9,r:1.2,auto:true,z:2},O.halle);return}
  if(M.ici!='echasses3'||!R){await J.entrer('echasses3',[-22.6,1],2);R?.retirer();R=null}const e=M.e,V=e.voyage,Q=V.pontons,g=e.vie.gens,w=g.ancien,h=M.heros;e.sas.eau(0);e.sas.porte(1);await bord('echasses3',[-22.6,1],0);R.niveau=()=>0;R.barre=null;
  R.surChoc=f=>{if(f>1.25&&R.y<1.5&&R.x>-17&&R.x<21)perdre()};await prendre();setTimeout(()=>note('bras'),500);
  // le bras que l'on prend se lit sur l'eau ; on le retient pour la suite de l'histoire
  const guet=dt=>{if(!S.bras&&R&&R.x>-6)S.bras=R.y>2?'roseaux':'rapides'};delete S.bras;e.maj_.push(guet);await aller({x:22,y:2.7,r:3.6,auto:true,z:1.5,texte:A.accoster},O.bras);e.maj_=e.maj_.filter(q=>q!==guet);R.surChoc=null;setTimeout(()=>note('canal'),400);
  for(let fini=false;!fini;){const L=[{x:Q.halle.radeau[0],y:Q.halle.radeau[1],r:2.3,auto:true,z:1.4,texte:A.accoster,id:'halle'}];if(!S.echasses)L.push({x:Q.echasses.radeau[0],y:Q.echasses.radeau[1],r:2.6,z:1.4,texte:A.echasses,id:'echasses'});const c=await choisir(L,O.canal);
    if(c.id=='halle'){fini=true;break}
    // l'arrêt au village : on descend, on se promène, on remonte quand on veut
    await lacher(Q.echasses.radeau,Math.PI/2);await aTerre(h,Q.echasses.pied,4);await aTerre(w,[Q.echasses.pied[0]+.7,Q.echasses.pied[1]+.6]);await lesEchasses();J.muet=false;
    await aller({x:Q.echasses.pied[0],y:Q.echasses.pied[1]-.5,z:1.7,r:1.5,texte:A.embarquer},O.village);w.occupe=true;await R.sauter(w,...VIEUX);await R.sauter(h,...HEROS);await prendre()}
  // le quai du canal : le péage
  await lacher(Q.halle.radeau,Math.PI/2);await aTerre(h,Q.halle.pied,2);await aTerre(w,[Q.halle.pied[0]-.1,Q.halle.pied[1]+.9],2);w.occupe=true;const l=g.leon;l.occupe=true;l.vers(h.x,h.y);h.vers(l.x,l.y);M.cadrer({x:32.6,y:-3,m:10.5});
  const N=Math.max(10,Math.round(R.tours/10)*10),D=Math.round(N*TOUR*100)/100,s=Math.ceil(D/100);await scene('peage',{T:R.tours,N});await mini(peage,C.peage,N);await scene('peage_fin',{s});UI.note('check-circle',C.peage.titre,UI.remplir(C.sous,{s,D:(''+D).replace('.',',')}),6000);S.peage=s;J.garder();
  const n=R.sacs;for(let i=n-1;i>=0;i--){await attendre(vite()?10:380);R.sacs=i;bruit('objet',.4,1-i*.08)}await scene(n>=3?'sacs3':'sacs2');l.occupe=false;w.occupe=false;M.cadrer(null);S.loch=R.dist;
  // « Il revient toujours » : le radeau repart tout seul vers l'amont
  const r=R;R=null;r.larguer();r.aller([[29.8,-1.6,1],[27.4,2.6,1],[24,3,1]]).then(()=>r.retirer());J.muet=false;
  await aller({x:34.2,y:-6.9,r:1.2,auto:true,z:2},O.halle);r.retirer()}
const E=[['3_pont',pont],['3_vive',vive],['3_ecluse',ecluse],['3_aval',aval]];
return{C,E,oublier:()=>{for(const k of['moulin','sacs','loch','bras','echasses','peage'])delete S[k];R?.retirer();R=null}}}
