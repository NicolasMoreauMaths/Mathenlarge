// La dalle aux miroirs : une moitié s'allume toute seule (les cristaux de l'autre), l'élève pose les siens de l'autre côté de l'axe. Tout se passe dans le monde, sur les 8 × 6 dalles du sol. contenu/chapitre2.json, « miroir ».
import * as T from '../lib/bibliotheques.js';import {$,el,UI,attendre,hasard,ico,typo} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';
export const NX=8,NY=6;
// L'image d'une dalle de l'autre côté de l'axe. axe : v (vertical, au milieu), h (horizontal, au milieu), d (diagonale qui monte), g (diagonale qui descend). Les diagonales vivent dans le carré du milieu.
export const image=(axe,[i,j])=>axe=='v'?[NX-1-i,j]:axe=='h'?[i,NY-1-j]:axe=='d'?[j+1,i-1]:[6-j,6-i];
const dans=(axe,[i,j])=>axe=='v'?i<NX/2:axe=='h'?j<NY/2:i>0&&i<NX-1&&(axe=='d'?i-1<j:i-1+j>5);
export function tirage({axes,n},avant){const axe=hasard(axes.filter(a=>axes.length<2||a!=avant)),L=[];for(let i=0;i<NX;i++)for(let j=0;j<NY;j++)if(dans(axe,[i,j]))L.push([i,j]);for(;;){const S=new Set();while(S.size<n)S.add(hasard(L));const R=[...S];
    // assez dispersés, et jamais tous sur la même ligne ou à la même distance de l'axe
    const d=new Set(R.map(p=>axe=='v'?p[0]:axe=='h'?p[1]:p[0]-1-p[1])),u=new Set(R.map(p=>p[0])),w=new Set(R.map(p=>p[1]));if(d.size<Math.min(3,n)||u.size<2||w.size<2)continue;return{axe,L:R}}}
const cle=p=>p.join();
// L'erreur classique, s'il y en a une : L = les cristaux allumés, S = ceux que l'élève a posés (pas les bons). Rend glisse (le dessin a glissé sans se retourner), cote (tout est du même côté du miroir que le modèle),
// droit (miroir de travers : on a suivi les lignes de carreaux au lieu de couper le trait à angle droit), ou rien.
export function classique(axe,L,S){const tri=A=>[...A].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),A=tri(L),B=tri(S),meme=C=>{const Z=tri(C);return Z.length==B.length&&Z.every((p,i)=>p[0]==B[i][0]&&p[1]==B[i][1])};if(A.length!=B.length||!A.length)return'';
  const dx=B[0][0]-A[0][0],dy=B[0][1]-A[0][1];if(meme(A.map(([i,j])=>[i+dx,j+dy])))return'glisse';
  const f=([i,j])=>axe=='v'?i-3.5:axe=='h'?j-2.5:axe=='d'?i-1-j:5-(i-1+j),s=Math.sign(f(L[0]));if(S.every(p=>Math.sign(f(p))==s))return'cote';
  if(axe=='d'&&(meme(L.map(([i,j])=>[2*(j+1)-i,j]))||meme(L.map(([i,j])=>[i,2*(i-1)-j]))))return'droit';if(axe=='g'&&(meme(L.map(([i,j])=>[2*(6-j)-i,j]))||meme(L.map(([i,j])=>[i,2*(6-i)-j]))))return'droit';return''}
export async function miroir(J,D,G,{etape,qui}){const{M}=J,e=M.e,P=e.P,[cx,cy]=G.centre,pas=G.pas,lieu=p=>[cx+(p[0]-(NX-1)/2)*pas,cy+(p[1]-(NY-1)/2)*pas],vide=[],E=D.etapes[etape],mien=qui=='celeste'?'cyan':'rose',sien=qui=='celeste'?'rose':'cyan',cM=qui=='celeste'?0x58d7ff:0xff8fd0,cS=qui=='celeste'?0xff8fd0:0x58d7ff;let rates=0,t0=performance.now();
  const lueur=(x,y,t,c,a,pl=1)=>{const s=P.lueur(M.troupe.ombre,P.X(x),P.Y(y),P.k*t,c,a);s.height*=pl;s.zIndex=2.5;vide.push(s);return s};
  const carre=(c,a)=>{const g=new T.Graphics().roundRect(-pas/2*.94*P.k,-pas/2*.94*P.k*P.s,pas*.94*P.k,pas*.94*P.k*P.s,8).fill({color:c,alpha:.5}).stroke({width:3,color:0xffffff,alpha:.7});g.blendMode='add';g.alpha=a;g.zIndex=2;P.monde.addChild(g);vide.push(g);return g};
  const z=el(`<div class="bandeau"><div class="papier"><p class="texte"></p><div class="rangee"><button class="gros go">${ico('speaker-high')} Faire chanter</button><button class="simple aide" aria-label="Un indice">${ico('question')}</button></div></div></div>`);document.body.append(z);document.body.classList.add('dalle');const q=s=>z.querySelector(s),texte=t=>q('.texte').innerHTML=typo(t);
  M.cadrer({x:cx,y:cy+(Ecran.telephone?-.95:-1.1),m:Ecran.telephone?10:10.4});
  let X,mis=new Map(),leurs=[],axeL=[],occupe=false;const survol=carre(cM,0);
  const pose=async(p,c)=>{const[x,y]=lieu(p),o=await e.objet(`images/objets/cristal_${c}.webp`,x,y-.12,1.0,{pied:.93});o.m.u.uPied=0;const l=lueur(x,y,2.1,c==mien?cM:cS,.55,.7),k=carre(c==mien?cM:cS,.45);k.position.set(P.X(x),P.Y(y));o.lueur=l;o.carre=k;o.oter=()=>{o.m.destroy();l.destroy();k.destroy();e.choses.splice(e.choses.indexOf(o),1);for(const s of[l,k])vide.splice(vide.indexOf(s),1)};return o};
  // les joints des carreaux, pour pouvoir compter
  {const g=new T.Graphics(),x=i=>P.X(cx+(i-NX/2)*pas),y=j=>P.Y(cy+(j-NY/2)*pas);for(let i=0;i<=NX;i++)g.moveTo(x(i),y(0)).lineTo(x(i),y(NY));for(let j=0;j<=NY;j++)g.moveTo(x(0),y(j)).lineTo(x(NX),y(j));g.stroke({width:2.5,color:0xcfd8ff,alpha:.34});g.zIndex=1.5;P.monde.addChild(g);vide.push(g)}
  // l'axe : un trait de lumière au sol
  const tracer=a=>{axeL.forEach(s=>{s.destroy();vide.splice(vide.indexOf(s),1)});axeL=[];const x0=cx-NX/2*pas,x1=cx+NX/2*pas,y0=cy-NY/2*pas,y1=cy+NY/2*pas,h=NY/2*pas,[A,B]=a=='v'?[[cx,y0-.3],[cx,y1+.3]]:a=='h'?[[x0-.3,cy],[x1+.3,cy]]:a=='d'?[[cx-h,y0],[cx+h,y1]]:[[cx-h,y1],[cx+h,y0]],g=new T.Graphics().moveTo(P.X(A[0]),P.Y(A[1])).lineTo(P.X(B[0]),P.Y(B[1])).stroke({width:15,color:0xffffff,alpha:.22}).moveTo(P.X(A[0]),P.Y(A[1])).lineTo(P.X(B[0]),P.Y(B[1])).stroke({width:5,color:0xffffff,alpha:.95});g.blendMode='add';g.zIndex=3;P.monde.addChild(g);vide.push(g);axeL.push(g)};
  const oter=()=>{for(const o of mis.values())o.oter();mis.clear();leurs.splice(0).forEach(o=>o.oter())};
  const neuf=async()=>{oter();X=tirage(E,X?.axe);tracer(X.axe);texte(UI.remplir(E.texte,{n:E.n}));q('.go').hidden=q('.aide').hidden=false;for(const p of X.L){leurs.push(await pose(p,sien));Sons.bruit('eclat',.2,.9+Math.random()*.4);await attendre(130)}occupe=false;compte()};
  const compte=()=>q('.go').disabled=mis.size!=X.L.length;
  const dalle=ev=>{const[x,y]=P.sol(...Ecran.point(ev)),i=Math.floor((x-cx)/pas+NX/2),j=Math.floor((y-cy)/pas+NY/2);return i<0||j<0||i>=NX||j>=NY?null:[i,j]};
  const clic=async ev=>{if(occupe||ev.button)return;const p=dalle(ev);if(!p)return;const k=cle(p);if(X.L.some(q=>cle(q)==k)){Sons.bruit('rate',.2,1.4);return}if(mis.has(k)){const o=mis.get(k);mis.delete(k);o.oter();Sons.bruit('clic',.3);return compte()}
    if(mis.size>=X.L.length){const k0=mis.keys().next().value;mis.get(k0).oter();mis.delete(k0)}occupe=true;M.heros.vers(...lieu(p));M.heros.une('Interact');Sons.bruit('objet',.4,1.3);mis.set(k,await pose(p,mien));occupe=false;compte()};
  const bouge=ev=>{const p=!occupe&&ev.pointerType=='mouse'&&dalle(ev);survol.alpha=p?.4:0;if(p){const[x,y]=lieu(p);survol.position.set(P.X(x),P.Y(y))}};const vue=$('#vue');vue.addEventListener('pointerdown',clic);vue.addEventListener('pointermove',bouge);survol.position.set(P.X(cx),P.Y(cy));
  q('.aide').onclick=()=>{if(!occupe){Sons.bruit('page',.4);texte(E.indices[Math.min(rates,E.indices.length-1)])}};
  // un rayon part de chaque cristal, traverse l'axe tout droit, et va aussi loin de l'autre côté
  const rayon=async(p,bon)=>{const a=lieu(p),b=lieu(image(X.axe,p)),g=new T.Graphics();g.blendMode='add';g.zIndex=4;P.monde.addChild(g);vide.push(g);const t0=performance.now(),d=520;await new Promise(r=>{const f=()=>{const t=Math.min(1,(performance.now()-t0)/d);g.clear().moveTo(P.X(a[0]),P.Y(a[1],.25)).lineTo(P.X(a[0]+(b[0]-a[0])*t),P.Y(a[1]+(b[1]-a[1])*t,.25)).stroke({width:5,color:bon?0xffffff:cS,alpha:.9});if(t<1)requestAnimationFrame(f);else r()};f()});return g};
  await neuf();
  await new Promise(fini=>q('.go').onclick=async()=>{if(occupe||mis.size!=X.L.length)return;occupe=true;q('.go').hidden=q('.aide').hidden=true;survol.alpha=0;let faux=0,G_=[];for(const[i,p]of X.L.entries()){const k=cle(image(X.axe,p)),bon=mis.has(k);if(!bon)faux++;G_.push(await rayon(p,bon));Sons.bruit(bon?'eclat':'coup',.4,bon?.9+i*.12:.8);if(bon){const o=mis.get(k);o.lueur.alpha=1;o.lueur.scale.x*=1.25;o.lueur.scale.y*=1.25;o.bon=1}else{const[x,y]=lieu(image(X.axe,p));const c=carre(0xffffff,.5);c.position.set(P.X(x),P.Y(y));G_.push(c)}await attendre(140)}
    for(const o of mis.values())if(!o.bon){o.m.u?.uTeinte?.set([.3,.3,.4,1]);o.lueur.alpha=.1}
    const bouton=(t,f)=>{const b=el(`<button class="gros">${t}</button>`);b.onclick=()=>{Sons.bruit('clic',.4);b.remove();G_.forEach(g=>{g.destroy();vide.splice(vide.indexOf(g),1)});f()};q('.rangee').append(b)};
    if(!faux){Sons.bruit('juste',.6);for(let i=0;i<14;i++)e.vie?.eclat('star_06',cx+Math.random()*6-3,cy+Math.random()*4-2,.4,{teinte:Math.random()<.5?cM:cS,taille:.4,vz:1+Math.random(),vie:1.3});texte(E.bravo);return bouton('Continuer',fini)}
    rates++;Sons.bruit('rate',.5);texte(D.erreurs?.[classique(X.axe,X.L,[...mis.keys()].map(k=>k.split(',').map(Number)))]||E.rate);bouton('Un autre dessin',neuf)});
  vue.removeEventListener('pointerdown',clic);vue.removeEventListener('pointermove',bouge);oter();vide.splice(0).forEach(s=>s.destroy());z.remove();document.body.classList.remove('dalle');M.cadrer(null);return rates}
