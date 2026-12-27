// Les épreuves des toits de Zénith. Textes et tirages : contenu/toits5.json.
//  equilibre : le plateau du monte-charge doit peser une charge, pile. On y glisse des sacs marqués en fractions ; la réglette est coupée en douzièmes.
//  palier    : deux sacs à ajouter. On les recoupe (on les touche) jusqu'à ce que leurs morceaux aient la même taille, puis on compte les morceaux.
//  manque    : le sac qui manque pour faire une charge entière, à choisir parmi les sacs marqués (au plus simple).
//  para, tri : l'aire d'un panneau qui penche (on glisse le triangle qui dépasse), puis d'un panneau en triangle (on glisse son jumeau, qui se retourne).
//  champ     : brancher exactement N m² de panneaux, avec les seules mesures (base, hauteur, côté penché).
//  frein     : le frein de la poulie. On regarde deux sacs d'essai, puis on règle le cran pour le colis (il part vraiment), puis pour soi.
import {el,UI,boite,melanger} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {cote,pave} from './cote.js';
const O='images/objets/',fr=n=>(''+Math.round(n*100)/100).replace('.',',');
const animer=(ms,f)=>new Promise(r=>{if(window.jeu?.presse)ms=Math.min(ms,90);const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(pas):r()};pas()});
const essai=o=>{if(window.jeu)window.jeu.epreuve=()=>o};
const pgcd=(a,b)=>b?pgcd(b,a%b):a,simple=([a,b])=>{const g=pgcd(a,b);return[a/g,b/g]},F=([a,b])=>`<span class="frac"><i>${a}</i><i>${b}</i></span>`,egal=(p,q)=>p[0]*q[1]==q[0]*p[1];
const liste=(L,V)=>L.map(t=>`<b>${UI.remplir(t,V)}</b>`).join('');
const TEINTES=['#37c8ff','#ff5fa8','#a47bff','#5fe0b8','#8fb0ff','#ff8fd0'];
// ---------- 1. le plateau : une charge, pile ----------
// monde(quoi) : ce que l'on voit dans la ruelle (« bon », « leger », « lourd »). Rend le nombre d'erreurs.
export async function equilibre(D,monde){const G=D.equilibre,S=cote({titre:D.titre,classe:'monte5'});let rates=0;
  const B=el(`<div class="charge5"><div class="donnees5"></div><div class="regl5"><img src="${O}reglette12.webp" alt="Une réglette de 0 à 1, coupée en douzièmes" draggable="false"><i class="zero5">0</i><i class="un5">1</i><div class="piste5"></div></div><p class="legende5"><i></i>${D.moi}</p><div class="sacs5"></div><small>${D.retirer}</small></div>`),piste=B.querySelector('.piste5'),rack=B.querySelector('.sacs5');S.ici.append(B);
  for(let i=0;;i++){const c=G.cas[i%G.cas.length],n=c.n,n12=n[0]*12/n[1],V={n:F(n),n12,reste:12-n12};let pris=[];piste.innerHTML='';rack.innerHTML='';B.classList.remove('fige');B.querySelector('.donnees5').innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
    const total=()=>n12+pris.reduce((s,k)=>s+c.sacs[k][0]*12/c.sacs[k][1],0),go=()=>S.q('.go');
    const dessiner=()=>{piste.innerHTML=`<i class="moi5" style="--f:${n12/12}">${F(n)}</i>`+pris.map((k,j)=>`<i class="pose5" data-k="${k}" style="--f:${c.sacs[k][0]/c.sacs[k][1]};--c:${TEINTES[k%TEINTES.length]}">${F(c.sacs[k])}</i>`).join('');piste.classList.toggle('trop5',total()>12);for(const b of rack.children)b.classList.toggle('parti5',pris.includes(+b.dataset.k));for(const q of piste.querySelectorAll('.pose5'))q.onclick=()=>{if(B.classList.contains('fige'))return;pris=pris.filter(k=>k!=+q.dataset.k);Sons.bruit('objet',.3,.9);dessiner()};if(go())go().disabled=!pris.length};
    const ajouter=k=>{if(B.classList.contains('fige')||pris.includes(k))return;pris.push(k);Sons.bruit('objet',.35,1.2);dessiner()};
    c.sacs.forEach((q,k)=>{const b=el(`<button class="sac5" data-k="${k}" style="--c:${TEINTES[k%TEINTES.length]}"><img src="${O}sac.webp" alt="" draggable="false">${F(q)}</button>`);UI.glisser(b,{cibles:()=>B.classList.contains('fige')?[]:[B.querySelector('.regl5')],pose:()=>ajouter(k),touche:()=>ajouter(k)});rack.append(b)});
    const att=S.attente(D.lacher);dessiner();
    essai({genre:'equilibre',resoudre:()=>{pris=[];const N=c.sacs.length;for(let m=1;m<1<<N;m++){const L=[...Array(N).keys()].filter(k=>m>>k&1);if(n12+L.reduce((s,k)=>s+c.sacs[k][0]*12/c.sacs[k][1],0)==12){pris=L;break}}dessiner();go().click()},rater:()=>{pris=[0];if(total()==12)pris=[1];dessiner();go().click()}});
    await att;B.classList.add('fige');S.indices([]);const t=total(),ok=t==12,W={...V,detail:[F(n),...pris.map(k=>F(c.sacs[k]))].join(' + '),total:F(simple([t,12]))};Sons.bruit(ok?'juste':'rate',.55);await monde?.(ok?'bon':t<12?'leger':'lourd');
    S.texte(ok?G.bravo:t<12?G.leger:G.lourd,W);if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// ---------- 2. le palier : recouper pour ajouter ----------
const COUPES=[1,2,3,4,6];
export async function palier(D){const G=D.palier,S=cote({titre:D.titre,classe:'monte5'});let rates=0,i=0;
  const B=el(`<div class="coupe5"><button class="bande5"></button><b class="plus5">+</b><button class="bande5"></button><p class="etat5"></p></div>`),bandes=[...B.querySelectorAll('.bande5')],etat=B.querySelector('.etat5');S.ici.append(B);
  for(;;i++){const q=G.cas[i%G.cas.length],k=[0,0],V={a:F(q[0]),b:F(q[1]),da:q[0][1],db:q[1][1]};let p=null;B.classList.remove('fige');S.texte(G.texte,V);
    const den=j=>q[j][1]*COUPES[k[j]],num=j=>q[j][0]*COUPES[k[j]],go=()=>S.q('.go');
    const dessiner=()=>{bandes.forEach((b,j)=>{b.setAttribute('aria-label',G.couper);b.innerHTML=`<span class="unite5" style="--n:${den(j)}"><i style="--f:${q[j][0]/q[j][1]};--n:${num(j)};--c:${TEINTES[j]}"></i></span><em>${F([num(j),den(j)])}</em>`});const meme=den(0)==den(1);etat.innerHTML=UI.remplir(meme?G.pareil:G.pas_pareil,{nom:G.noms[den(0)],nom_a:G.noms[den(0)],nom_b:G.noms[den(1)]});etat.classList.toggle('oui',meme);
      if(meme&&!p){p=pave({max:2});S.ici.append(p.e);p.change=v=>go().disabled=v==null;go().disabled=true}else if(!meme&&p){p.e.remove();p=null}if(!meme)go().disabled=true};
    bandes.forEach((b,j)=>b.onclick=()=>{if(B.classList.contains('fige'))return;k[j]=(k[j]+1)%COUPES.length;Sons.bruit('clic',.3,1+k[j]*.12);dessiner()});
    const att=S.attente(D.verifier);dessiner();const commun=()=>{for(const a of COUPES.keys())for(const b of COUPES.keys())if(q[0][1]*COUPES[a]==q[1][1]*COUPES[b]){k[0]=a;k[1]=b;return dessiner()}};
    S.indices(G.indices,{...V,...(()=>{const d=q[0][1]*q[1][1]/pgcd(q[0][1],q[1][1]);return{a2:F([q[0][0]*d/q[0][1],d]),b2:F([q[1][0]*d/q[1][1],d])}})()});
    essai({genre:'palier',resoudre:()=>{commun();p.poser(num(0)+num(1));go().click()},rater:()=>{commun();p.poser(num(0)+num(1)+1);go().click()}});
    await att;B.classList.add('fige');p.bloquer(true);S.indices([]);const bon=num(0)+num(1),d=den(0),ok=p.v==bon,s=[bon,d],ss=simple(s),W={...V,a2:F([num(0),d]),b2:F([num(1),d]),s:F(s)+(ss[1]!=d?' = '+F(ss):''),x:p.v,nom:G.noms[d]};Sons.bruit(ok?'juste':'rate',.55);
    S.texte(ok?G.bravo:p.v==2&&G.sacs?G.sacs:p.v==d&&G.entier?G.entier:p.v==2*d&&G.cases?G.cases:G.rate,W);p.e.remove();if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates,i:i%G.cas.length}}
// ---------- 3. le sac qui manque ----------
export async function manque(D,i0,monde){const G=D.manque,S=cote({titre:D.titre,classe:'monte5'});let rates=0;
  const B=el(`<div class="charge5"><div class="donnees5"></div><div class="sacs5 choix5"></div></div>`),rack=B.querySelector('.sacs5');S.ici.append(B);
  for(let i=i0;;i++){const c=G.cas[i%G.cas.length],d=c.a[1]*c.b[1]/pgcd(c.a[1],c.b[1]),ns=c.a[0]*d/c.a[1]+c.b[0]*d/c.b[1],s=simple([ns,d]),m0=[s[1]-s[0],s[1]],m=simple(m0),V={a:F(c.a),b:F(c.b),s:F(s),un:F([s[1],s[1]]),m0:F(m0),m:F(m),simple:m0[1]!=m[1]?' = '+F(m):''};let pris=null;
    B.classList.remove('fige');B.querySelector('.donnees5').innerHTML=liste(G.donnees,V);rack.innerHTML='';S.texte(G.texte,V);S.indices(G.indices.slice(0,m0[1]!=m[1]?3:2),V);const L=melanger(c.choix.map(q=>q));
    L.forEach((q,k)=>{const b=el(`<button class="sac5" style="--c:${TEINTES[k%TEINTES.length]}"><img src="${O}sac.webp" alt="" draggable="false">${F(q)}</button>`);b.onclick=()=>{if(B.classList.contains('fige'))return;pris=q;for(const x of rack.children)x.classList.toggle('pris5',x===b);Sons.bruit('objet',.3,1.2);S.q('.go').disabled=false};rack.append(b)});
    const att=S.attente(D.accrocher);S.q('.go').disabled=true;const cliquer=bon=>{[...rack.children][L.findIndex(q=>egal(q,m)==bon)].click();S.q('.go').click()};essai({genre:'manque',resoudre:()=>cliquer(true),rater:()=>cliquer(false)});
    await att;B.classList.add('fige');S.indices([]);const ok=egal(pris,m);Sons.bruit(ok?'juste':'rate',.55);await monde?.(ok?'bon':'cran');const bas=simple([c.a[0]+c.b[0],c.a[1]+c.b[1]]),pg=egal(pris,s)?G.somme:egal(pris,bas)||egal(pris,[bas[1]-bas[0],bas[1]])?G.bas:null;/* une erreur classique : on dit pourquoi */S.texte(ok?G.bravo:pg||G.rate,{...V,x:F(pris),na:D.palier.noms[c.a[1]],nb:D.palier.noms[c.b[1]]});if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// ---------- les panneaux : des figures sur le toit quadrillé ----------
const NS='http://www.w3.org/2000/svg',pts=P=>P.map(p=>p.join(',')).join(' ');let nfig=0;
// une figure : le quadrillage du toit (ou non), et de quoi poser des polygones couverts de cellules
function figure(x0,y0,l,h,grille=true){const id='cel'+(nfig++),s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`${x0} ${y0} ${l} ${h}`);s.setAttribute('class','fig5');
  s.innerHTML=`<defs><pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse"><image href="${O}cellules.webp" width="2" height="2" preserveAspectRatio="none"/></pattern><pattern id="${id}g" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M0 0H1V1" fill="none" stroke="rgba(190,215,255,.5)" stroke-width=".04"/></pattern></defs>${grille?`<rect x="${Math.floor(x0)}" y="${Math.floor(y0)}" width="${Math.ceil(l)+1}" height="${Math.ceil(h)+1}" fill="url(#${id}g)"/>`:''}`;
  const poly=(P,c='')=>{const p=document.createElementNS(NS,'polygon');p.setAttribute('points',pts(P));p.setAttribute('fill',`url(#${id})`);p.setAttribute('class','pan5 '+c);s.append(p);return p};
  const trait=(a,b,c='')=>{const p=document.createElementNS(NS,'line');p.setAttribute('x1',a[0]);p.setAttribute('y1',a[1]);p.setAttribute('x2',b[0]);p.setAttribute('y2',b[1]);p.setAttribute('class','trait5 '+c);s.append(p);return p};
  const mot=(t,x,y,c='')=>{const p=document.createElementNS(NS,'text');p.setAttribute('x',x);p.setAttribute('y',y);p.setAttribute('class','mot5 '+c);p.textContent=t;s.append(p);return p};
  return{s,poly,trait,mot}}
// glisser un morceau : va(dx,dy en mètres), fin(), et un simple toucher : touche()
function tirer(s,p,{va,fin,touche}){p.addEventListener('pointerdown',ev=>{if(ev.button||p.classList.contains('pose5'))return;ev.preventDefault();p.setPointerCapture(ev.pointerId);const q=boite(s),vb=s.viewBox.baseVal,k=vb.width/q.l,[x0,y0]=Ecran.point(ev);let bouge=false;
  const mv=e=>{const[x,y]=Ecran.point(e);if(Math.hypot(x-x0,y-y0)>6)bouge=true;if(bouge)va((x-x0)*k,(y-y0)*k)},up=()=>{p.removeEventListener('pointermove',mv);p.removeEventListener('pointerup',up);p.removeEventListener('pointercancel',up);bouge?fin():touche()};p.addEventListener('pointermove',mv);p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up)})}
export async function para(D){const G=D.para,S=cote({titre:D.titre,classe:'panneaux5',seul:true}),z=S.q('.cote4'),B=el('<div class="toit5"></div>');z.prepend(B);let rates=0;
  for(let i=0;;i++){const[b,h,d]=G.cas[i%G.cas.length],A=b*h,V={b,h,A},f=figure(-1.8,-1,b+d+2.8,h+2)/* la marge de gauche : la hauteur « 3 m » y était coupée, on ne lisait que « m » */;B.innerHTML='';B.append(f.s);S.texte(G.texte,V);S.indices([]);
    f.poly([[0,h],[d,0],[b,0],[b,h]]);const t=f.poly([[b,h],[b,0],[b+d,0]],'mobile5');let dx=0,fait=null;const pose=new Promise(r=>fait=r),mettre=x=>{dx=Math.max(-b-.6,Math.min(.6,x));t.setAttribute('transform',`translate(${dx} 0)`)};
    const caler=async()=>{const x=dx;t.classList.add('pose5');await animer(260,k=>mettre(x+(-b-x)*k));Sons.bruit('verrou',.4,1.3);fait()};tirer(f.s,t,{va:x=>mettre(x),fin:()=>Math.abs(dx+b)<Math.max(.9,b*.3)?caler():animer(200,k=>mettre(dx*(1-k))),touche:caler});
    essai({genre:'para_glisse',resoudre:caler,rater:caler});await pose;f.trait([0,h+.35],[b,h+.35],'cote5');f.mot(`${b} m`,b/2,h+.85);f.trait([-.35,0],[-.35,h],'cote5');f.mot(`${h} m`,-.62,h/2,'gauche5');
    S.texte(G.glisse,V);S.indices(G.indices,V);const p=pave({max:2,unite:D.unite});S.ici.append(p.e);p.change=q=>S.q('.go').disabled=q==null;const att=S.attente(D.verifier);S.q('.go').disabled=true;
    essai({genre:'para',resoudre:()=>{p.poser(A);S.q('.go').click()},rater:()=>{p.poser(A+b);S.q('.go').click()}});await att;p.bloquer(true);S.indices([]);const ok=p.v==A;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?G.bravo:p.v==2*(b+h)&&G.tour?G.tour:p.v==b+h&&G.somme?G.somme:G.rate,{...V,x:p.v});p.e.remove();if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates}}
export async function tri(D){const G=D.tri,S=cote({titre:D.titre,classe:'panneaux5',seul:true}),z=S.q('.cote4'),B=el('<div class="toit5"></div>');z.prepend(B);let rates=0;
  for(let i=0;;i++){const[b,h,d]=G.cas[i%G.cas.length],P_=b*h,A=P_/2,V={b,h,P:P_,A},E=b+.8,f=figure(-1,-1,b+d+E+1.4,h+2);B.innerHTML='';B.append(f.s);S.texte(G.texte,V);S.indices([]);
    f.poly([[0,h],[b,h],[d,0]]);const t=f.poly([[0,h],[b,h],[d,0]],'mobile5');let dx=E,fait=null;const pose=new Promise(r=>fait=r),cx=(b+d)/2,cy=h/2,mettre=(x,a=0)=>{dx=x;t.setAttribute('transform',`translate(${x} 0) rotate(${a} ${cx} ${cy})`)};mettre(E);
    const caler=async()=>{const x=dx;t.classList.add('pose5');await animer(520,k=>mettre(x*(1-k),180*k));Sons.bruit('verrou',.4,1.3);fait()};tirer(f.s,t,{va:x=>mettre(Math.max(-.4,Math.min(E+.6,E+x))),fin:()=>dx<E*.6?caler():animer(200,k=>mettre(dx+(E-dx)*k)),touche:caler});
    essai({genre:'tri_glisse',resoudre:caler,rater:caler});await pose;await animer(350,k=>f.s.setAttribute('viewBox',`-1 -1 ${b+d+E+1.4-(E-.6)*k} ${h+2}`));f.trait([0,h+.35],[b,h+.35],'cote5');f.mot(`${b} m`,b/2,h+.85);f.trait([d,0],[d,h],'ht5');f.mot(`${h} m`,d+.2,h/2+.1,'droite5');
    S.texte(G.glisse,V);S.indices(G.indices,V);const p=pave({max:2,unite:D.unite});S.ici.append(p.e);p.change=q=>S.q('.go').disabled=q==null;const att=S.attente(D.verifier);S.q('.go').disabled=true;
    essai({genre:'tri',resoudre:()=>{p.poser(A);S.q('.go').click()},rater:()=>{p.poser(P_);S.q('.go').click()}});await att;p.bloquer(true);S.indices([]);const ok=p.v==A;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?G.bravo:p.v==P_?G.double:G.rate,{...V,x:p.v});p.e.remove();if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates}}
export async function champ(D,i0=0){const G=D.champ,S=cote({titre:D.titre,classe:'panneaux5',seul:true}),z=S.q('.cote4'),B=el('<div class="toit5 champ5"><div class="donnees5"></div><div class="rang5"></div></div>'),rang=B.querySelector('.rang5');z.prepend(B);let rates=0,i=i0;
  for(;;i++){const c=G.cas[i%G.cas.length],V={N:c.N},pris=new Set(),aire=([t,b,h])=>t=='p'?b*h:b*h/2,U=Math.max(...c.p.map(q=>q[1]+Math.sqrt(q[3]*q[3]-q[2]*q[2])*(q[0]=='p'?1:0)))+3.7;rang.innerHTML='';B.classList.remove('fige','noir5');S.texte(G.texte,V);S.indices(G.indices,V);
    const dire=()=>{B.querySelector('.donnees5').innerHTML=liste(G.donnees,V)+`<b>${UI.remplir(G.compte,{n:pris.size})}</b>`;S.q('.go').disabled=!pris.size};
    c.p.forEach((q,k)=>{const[t,b,h,co]=q,d=Math.sqrt(co*co-h*h),l=(t=='p'?b+d:Math.max(b,d))+3.7,f=figure(-2.5,-.7,l,h+2.2,false),bt=el('<button class="choix_p5"></button>');bt.style.setProperty('--l',l/U);
      f.poly(t=='p'?[[0,h],[d,0],[b+d,0],[b,h]]:[[0,h],[b,h],[d,0]]);f.trait([d,0],[d,h],'ht5');f.mot(`${fr(h)} m`,d+.22,h/2+.35,'droite5');f.mot(`${b} m`,b/2,h+1.15);f.mot(`${fr(co)} m`,d/2-.3,h/2+.2,'gauche5 penche5');bt.append(f.s,el('<output hidden></output>'));
      bt.onclick=()=>{if(B.classList.contains('fige'))return;pris.has(k)?pris.delete(k):pris.add(k);bt.classList.toggle('pris5',pris.has(k));Sons.bruit('clic',.35,pris.has(k)?1.3:.9);dire()};rang.append(bt)});
    const att=S.attente(D.brancher);dire();const viser=bon=>{pris.clear();const N=c.p.length;for(let m=1;m<1<<N;m++){const L=[...Array(N).keys()].filter(k=>m>>k&1),s=L.reduce((a,k)=>a+aire(c.p[k]),0);if((s==c.N)==bon){L.forEach(k=>rang.children[k].click());break}}S.q('.go').click()};essai({genre:'champ',resoudre:()=>viser(true),rater:()=>viser(false)});
    await att;B.classList.add('fige');S.indices([]);const L=[...pris].sort(),x=L.reduce((a,k)=>a+aire(c.p[k]),0),ok=x==c.N;for(const k of L){const o=rang.children[k].querySelector('output');o.hidden=false;o.textContent=`${fr(aire(c.p[k]))} m²`}Sons.bruit(ok?'juste':'rate',.55);if(!ok){B.classList.add('noir5');Sons.bruit('eclat',.5,.7)}
    S.texte(ok?G.bravo:G.rate,{...V,x:fr(x),detail:L.map(k=>fr(aire(c.p[k]))).join(' + ')});if(ok){await S.bouton(D.continuer);break}rates++;await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// ---------- le frein de la poulie ----------
// monde.lancer({m,c,bon,sac}) fait glisser le sac ou le colis sur le câble, pour de vrai. Rend le nombre d'erreurs, et la masse de Naël.
export async function frein(D,monde){const K=D.cas,S=cote({titre:D.titre,classe:'frein5'});let rates=0,cran=0,libre=false;const go=()=>S.q('.go');
  const B=el(`<div class="poulie5"><table class="tableau5"><tr><th>${D.masse}</th></tr><tr><th>${D.cran}</th></tr></table><div class="cadran5"><img src="${O}frein.webp" alt="" draggable="false"><img class="aig5" src="${O}aiguille_frein.webp" alt="" draggable="false"><output></output></div><div class="minutes5"><button class="simple" data-d="-.5" aria-label="${D.moins}">−</button><button class="simple" data-d=".5" aria-label="${D.plus}">+</button></div></div>`),T_=B.querySelector('table'),aig=B.querySelector('.aig5'),out=B.querySelector('output'),mn=B.querySelector('.minutes5');S.ici.append(B);
  const mettre=(c,muet)=>{c=Math.max(0,Math.min(12,Math.round(c*2)/2));if(c!=cran&&!muet)Sons.bruit('clic',.25,.9+c*.05);cran=c;aig.style.rotate=`${-135+22.5*c}deg`;out.textContent=fr(c)},colonne=(m,c)=>{const a=el(`<td>${m}</td>`),b=el(`<td class="${c==null?'vide5':''}">${c==null?'?':fr(c)}</td>`);T_.rows[0].append(a);T_.rows[1].append(b);return{a,b,retirer(){a.remove();b.remove()},ecrire(v,cl){b.textContent=fr(v);b.className=cl||''}}};
  for(const b of mn.querySelectorAll('button')){let id=0;const d=+b.dataset.d,un=()=>{if(libre)mettre(cran+d)},fin=()=>{clearInterval(id);id=0};b.addEventListener('pointerdown',ev=>{ev.preventDefault();un();fin();id=setInterval(un,170);addEventListener('pointerup',fin,{once:true});addEventListener('pointercancel',fin,{once:true})})}
  const touche=ev=>{if(!document.contains(B))return removeEventListener('keydown',touche);if(!libre)return;if(ev.key=='ArrowRight'||ev.key=='ArrowUp'){mettre(cran+.5);ev.preventDefault()}else if(ev.key=='ArrowLeft'||ev.key=='ArrowDown'){mettre(cran-.5);ev.preventDefault()}};addEventListener('keydown',touche);
  // on regarde d'abord : deux sacs, le frein déjà réglé
  mettre(0,true);mn.hidden=true;S.texte(D.observer);
  for(const[m,c]of K.essais){const col=colonne(m,null);await animer(400,k=>mettre(cran+(c-cran)*k,true));mettre(c,true);col.ecrire(c);S.texte(D.observer+' '+D.essai,{m,c:fr(c)});essai({genre:'essai',resoudre:()=>go().click(),rater:()=>go().click()});await S.attente(D.lacher);await monde.lancer({m,c,bon:c,sac:true})}
  Sons.bruit('juste',.4);S.texte(D.vu);await S.bouton(D.continuer);const k1=K.essais[0][1]/K.essais[0][0];
  // le colis : il part vraiment
  for(let i=0;;i++){const[m,dm,dc]=K.colis[i%K.colis.length],bon=m*k1,V={m,dm,dc,c:fr(bon)},col=colonne(m,null);libre=true;mn.hidden=false;S.texte(D.colis.texte,V);S.indices(D.colis.indices,V);const att=S.attente(D.envoyer);
    essai({genre:'colis',resoudre:()=>{mettre(bon);go().click()},rater:()=>{mettre(bon>6?bon-3:bon+3);go().click()}});await att;libre=false;mn.hidden=true;S.indices([]);const x=cran,ok=x==bon;await monde.lancer({m,c:x,bon});Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?D.colis.bravo:x<bon?D.colis.mou:D.colis.dur,{...V,x:fr(x)});
    if(ok){col.ecrire(bon,'oui');await S.bouton(D.continuer);break}rates++;await S.bouton(D.continuer);col.retirer()}
  // à Naël : Moineau vérifie avant
  let masse=0;for(let i=0;;i++){const[m,dm,dc]=K.nael[i%K.nael.length],bon=m*k1,V={m,dm,dc,c:fr(bon)},col=colonne(m,null);masse=m;libre=true;mn.hidden=false;S.texte(D.nael.texte,V);S.indices(D.nael.indices,V);const att=S.attente(D.regler);
    essai({genre:'nael',resoudre:()=>{mettre(bon);go().click()},rater:()=>{mettre(bon>6?bon-2.5:bon+2.5);go().click()}});await att;libre=false;mn.hidden=true;S.indices([]);const x=cran,ok=x==bon;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?D.nael.bravo:D.nael.rate,{...V,x:fr(x)});
    if(ok){col.ecrire(bon,'oui');await S.bouton(D.continuer);break}rates++;await S.bouton(D.continuer);col.retirer()}
  S.fermer();return{rates,masse}}
