// Les six épreuves du chapitre 8 : la symétrie centrale sous six formes. contenu/chapitre8.json.
// calque (le demi-tour), gue (sur quadrillage), relais (le centre n'est plus au milieu), tringle (alignement et milieu, sans quadrillage),
// signes (centre de symétrie d'une figure), mosaique (compléter une figure).
import {el,UI} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';import {animer} from './liquide.js';import {Ecran} from './ecran.js';import {tirer,deux} from './mesure.js';import {coin,coins} from './bras.js';
const panneau=(T,classe)=>{const S=cote({titre:T.titre,classe:'sym8 '+classe,seul:true}),F=el('<div class="etal8"></div>');S.z.querySelector('.cote4').prepend(F);return[S,F]};
const IMG=(n,c='')=>`<img class="${c}" src="images/objets/${n}.webp" alt="">`,R=(t,V)=>UI.remplir(t,V),rad=d=>d*Math.PI/180,meler=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L},cle=c=>c[0]+','+c[1],ep=f=>{if(window.jeu)window.jeu.epreuve=f};
// où est le pointeur dans G, de 0 à 1
const lire=(G,ev)=>{const r=G.getBoundingClientRect(),[x,y]=Ecran.point(ev);return Ecran.pivote?[(x-r.top)/r.height,(y-(innerWidth-r.right))/r.width]:[(x-r.left)/r.width,(y-r.top)/r.height]};
const tenir=(G,f)=>{G.style.touchAction='none';G.onpointerdown=ev=>{if(ev.button)return;ev.preventDefault();try{G.setPointerCapture(ev.pointerId)}catch{}f(ev,true);G.onpointermove=e=>f(e,false);G.onpointerup=G.onpointercancel=()=>G.onpointermove=null}};
const verdict=(G,ok)=>{Sons.bruit(ok?'juste':'rate',.55);G.classList.remove('oui8','non8');void G.offsetWidth;G.classList.add(ok?'oui8':'non8')};
// ---------- 1. Le médaillon : le calque fait un demi-tour, puis trois imitations ----------
// la clé à l'angle t (degrés, sens des maths) autour du clou, tournée de r (degrés, sens de l'horloge)
const RC=23,ou=t=>`left:${50+RC*Math.cos(rad(t))}%;top:${50-RC*Math.sin(rad(t))}%`,CLE=(t,tr,c='')=>`<span class="cle8 ${c}" style="${ou(t)};transform:translate(-50%,-50%) ${tr}">${IMG('motif8')}</span>`;
const COPIES={juste:(t,r)=>[t+180,`rotate(${r+180}deg)`],glisse:(t,r)=>[t+180,`rotate(${r}deg)`],quart:(t,r)=>[t+90,`rotate(${r-90}deg)`],miroir:(t,r)=>[t+180,`rotate(${2*(90-t)-r}deg) scaleY(-1)`]};
export async function calque(D){const T=D.calque,[S,F]=panneau(T,'calque8');let rates=0;
  for(let ok=false,U=T.tourner;!ok;){F.innerHTML=`<div class="med8">${IMG('medaillon8','fond')}${CLE(90,'rotate(0deg)')}<div class="calque8c">${CLE(90,'rotate(0deg)')}</div><output class="lu8"></output></div>`;
    const G=F.firstChild,K=G.querySelector('.calque8c'),lu=G.querySelector('.lu8');let brut=0,d=0,av=0,fige=false;
    const mettre=x=>{brut=Math.max(-360,Math.min(360,x));const s=Math.round(brut/5)*5;d=Math.abs(s);K.style.transform=`rotate(${s}deg)`;lu.innerHTML=R(U.lu,{d});S.q('.go').disabled=!d};
    tenir(G,(ev,debut)=>{if(fige)return;const[u,v]=lire(G,ev),a=Math.atan2(v-.5,u-.5)*180/Math.PI;if(!debut){let e=a-av;e=((e+540)%360)-180;if(Math.abs(e)<90)mettre(brut+e)}av=a});
    S.ici.innerHTML='';S.texte(U.texte);S.indices(U.indices);ep(()=>({genre:'calque8',donner:j=>mettre(j?180:90)}));const at=S.attente(U.valider);mettre(0);await at;fige=true;ok=d==180;if(!ok)rates++;verdict(G,ok);S.texte(U[ok?'bravo':'rate'],{d});await S.bouton(ok?'Continuer':D.refaire)}
  for(let ok=false,U=T.choisir,av=-1;!ok;){av=tirer(U.cas,av);const K=U.cas[av],faux=meler(['miroir','glisse','quart']).slice(0,2),L=meler(['juste',...faux]);let choix=null,fige=false;
    F.innerHTML=`<div class="trio8">${L.map(n=>{const[t,tr]=COPIES[n](K.t,K.r);return`<button class="med8" data-n="${n}">${IMG('medaillon8','fond')}${CLE(K.t,`rotate(${K.r}deg)`)}${CLE(t,tr,'neuf')}</button>`}).join('')}</div>`;const G=F.firstChild;
    const prendre=n=>{if(fige)return;choix=n;for(const b of G.children)b.classList.toggle('choisi',b.dataset.n==n);Sons.bruit('clic',.15,1.4);S.q('.go').disabled=false};for(const b of G.children)b.onclick=()=>prendre(b.dataset.n);
    S.texte(U.texte);S.indices(U.indices);ep(()=>({genre:'copies8',donner:j=>prendre(j?'juste':faux[0])}));const at=S.attente(D.valider);S.q('.go').disabled=true;await at;fige=true;ok=choix=='juste';if(!ok)rates++;verdict(G,ok);
    for(const b of G.children)b.classList.toggle('pale',ok&&b.dataset.n!='juste');S.texte(U[ok?'bravo':choix]);await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// ---------- le plan quadrillé : 13 cases sur 11, la case (0 ; 0) au milieu ----------
const CASE=([i,j])=>`left:${(i+7)/14*100}%;top:${(6-j)/12*100}%`,caseDe=(G,ev)=>{const[u,v]=lire(G,ev);return[Math.max(-6,Math.min(6,Math.round(u*14-7))),Math.max(-5,Math.min(5,Math.round(6-v*12)))]},
  PION=(c,img,k='',nom='')=>`<span class="case8 ${k}" style="${CASE(c)}">${IMG(img)}${nom?`<b>${nom}</b>`:''}</span>`,
  // un trait de la case a à la case b (le plan fait 14 unités sur 12)
  TRAIT=(a,b,k='')=>{const x0=a[0]+7,y0=6-a[1],dx=b[0]-a[0],dy=a[1]-b[1];return`<i class="trait8 ${k}" style="left:${x0/14*100}%;top:${y0/12*100}%;width:${Math.hypot(dx,dy)/14*100}%;transform:translateY(-50%) rotate(${Math.atan2(dy,dx)}rad)"></i>`};
// ---------- 2. Le gué : sept plaques à l'envers de sept dalles, autour de la borne ----------
export async function gue(D,alerte){const T=D.gue,SUD=T.sud,sud=new Set(SUD.map(cle)),bon=new Set(SUD.map(c=>cle([-c[0],-c[1]]))),ilot=c=>Math.abs(c[0])<=T.ilot&&Math.abs(c[1])<=T.ilot,M0=SUD[T.montre],m0=cle([-M0[0],-M0[1]]);let rates=0,bruits=0,vu=false,garde=new Set([m0]);
  for(let ok=false;!ok;){const[S,F]=panneau(T,'gue8');F.innerHTML=`<div class="plan8">${IMG('plan8','fond')}<i class="ilot8"></i>${IMG('cristal_cyan','borne8')}${SUD.map(c=>PION(c,'dalle8','dalle')).join('')}<div class="poses8"></div><output class="lu8"></output></div>`;
    const G=F.firstChild,Z=G.querySelector('.poses8'),lu=G.querySelector('.lu8');let pris=new Set(),fige=true;
    const total=()=>garde.size+pris.size,peindre=()=>{Z.innerHTML=[...garde].map(k=>PION(k.split(',').map(Number),'plaque8','plaque tenue')).join('')+[...pris].map(k=>PION(k.split(',').map(Number),'plaque8','plaque')).join('');lu.innerHTML=R(T.compte,{n:total(),t:SUD.length})+(bruits?' · '+R(T.bruit,{n:bruits,t:T.bruits}):'');S.q('.go').disabled=total()!=SUD.length},
      toucher=c=>{const k=cle(c);if(fige||sud.has(k)||ilot(c)||garde.has(k))return;if(pris.has(k))pris.delete(k);else if(total()<SUD.length)pris.add(k);else return;Sons.bruit('clic',.15,1.4);peindre()};
    tenir(G,(ev,debut)=>debut&&toucher(caseDe(G,ev)));S.ici.innerHTML='';
    if(!vu){vu=true;S.texte(T.observer);const t=el(`<div class="tour8">${TRAIT(M0,[0,0])}${PION(M0,'plaque8','plaque')}</div>`);G.append(t);await pose(700);Sons.bruit('grille',.2,1.3);await animer(2200,k=>t.style.transform=`rotate(${180*k}deg)`);await pose(300);G.insertAdjacentHTML('beforeend',TRAIT([0,0],[-M0[0],-M0[1]],'reste')+TRAIT(M0,[0,0],'reste'));t.remove();peindre();S.q('.go').disabled=true;await S.bouton(T.vu)}
    fige=false;S.texte(T.texte);S.indices(T.indices);peindre();ep(()=>({genre:'gue8',donner:j=>{pris=new Set([...bon].filter(k=>!garde.has(k)));if(!j){const c=SUD[SUD.length-1];pris.delete(cle([-c[0],-c[1]]));pris.add(cle([c[0],-c[1]]))}peindre()}}));
    const at=S.attente(T.envoyer);peindre();await at;fige=true;const faux=[...pris].filter(k=>!bon.has(k)),k=faux.length;ok=!k;verdict(G,ok);
    if(ok){S.texte(T.bravo);await S.bouton('Continuer');S.fermer();break}
    rates++;bruits+=k;const C=faux.map(q=>q.split(',').map(Number)),mh=C.every(c=>sud.has(cle([c[0],-c[1]]))),mv=C.every(c=>sud.has(cle([-c[0],c[1]])));for(const q of pris)if(bon.has(q))garde.add(q);
    Z.innerHTML=[...garde].map(q=>PION(q.split(',').map(Number),'plaque8','plaque tenue')).join('')+C.map(c=>PION(c,'plaque8','plaque coule')).join('');Sons.bruit('eau',.5,1.2);lu.innerHTML=R(T.bruit,{n:Math.min(bruits,T.bruits),t:T.bruits});
    S.texte(T[mh?'miroir_h':mv?'miroir_v':'rate'],{k});await S.bouton(D.refaire);S.fermer();if(bruits>=T.bruits){await alerte?.();bruits=0;garde=new Set([m0])}}
  return rates}
// ---------- 3. Le relais : le drone éteint est le symétrique du drone allumé, et le centre n'est pas au milieu du plan ----------
export async function relais(D){const T=D.relais,[S,F]=panneau(T,'relais8'),vus=[];let rates=0;
  for(let n=0;n<T.manches;){let i;do i=tirer(T.cas,-1);while(vus.includes(i)&&vus.length<T.cas.length);vus.push(i);const K=T.cas[i],o=K.o,a=K.a,b=[2*o[0]-a[0],2*o[1]-a[1]];let c=null,fige=false;
    F.innerHTML=`<div class="plan8">${IMG('plan8','fond')}<i class="carre8 centre8" style="${CASE(o)}"></i><i class="carre8" style="${CASE(a)}"></i>${PION(o,'antenne','relais','R')}${PION(a,'drone_bleu','drone allume')}<div class="poses8"></div><output class="lu8">${R(T.manche,{i:n+1,t:T.manches})}</output></div>`;const G=F.firstChild,Z=G.querySelector('.poses8');
    const viser=q=>{if(fige||cle(q)==cle(o)||cle(q)==cle(a))return;c=q;Z.innerHTML=`<i class="carre8 vise8" style="${CASE(c)}"></i>`+PION(c,'drone_bleu','drone eteint','?');Sons.bruit('clic',.15,1.4);S.q('.go').disabled=false};tenir(G,(ev,debut)=>debut&&viser(caseDe(G,ev)));
    S.ici.innerHTML='';S.texte(T.texte);S.indices(T.indices);ep(()=>({genre:'relais8',donner:j=>viser(j?b:[-a[0],-a[1]]),resoudre:()=>{viser(b);S.q('.go').click()},rater:()=>{viser([b[0],b[1]==5?4:b[1]+1]);S.q('.go').click()}}));const at=S.attente(T.valider);S.q('.go').disabled=true;await at;fige=true;const ok=cle(c)==cle(b);verdict(G,ok);
    if(ok){n++;Z.innerHTML=TRAIT(a,o)+TRAIT(o,b)+PION(b,'drone_bleu','drone allume');S.texte(T.bravo)}
    else{rates++;const u=[c[0]-o[0],c[1]-o[1]],w=[o[0]-a[0],o[1]-a[1]],milieu=cle(c)==cle([-a[0],-a[1]]),miroir=cle(c)==cle([b[0],a[1]])||cle(c)==cle([a[0],b[1]]),court=u[0]*w[1]==u[1]*w[0]&&u[0]*w[0]+u[1]*w[1]>0;Z.insertAdjacentHTML('beforeend',TRAIT(a,o)+TRAIT(o,c,'faux'));S.texte(T[milieu?'milieu':miroir?'miroir':court?'court':'rate'])}
    await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// ---------- 4. La tringle : B symétrique de A par rapport au gond O. Pas de quadrillage : un alignement et une longueur. ----------
const ECH=.62,PT=(n,k='')=>`<span class="pt8 ${k}"><img src="images/objets/pivot7.webp" alt=""><b>${n}</b></span>`,TIGE=(k='')=>`<i class="tige8 ${k}"></i>`,
  enP=(e,[x,y])=>{e.style.left=50+x*ECH+'%';e.style.top=50-y*ECH+'%'},enT=(e,[x0,y0],[x1,y1])=>{enP(e,[x0,y0]);e.style.width=Math.hypot(x1-x0,y1-y0)*ECH+'%';e.style.transform=`translateY(-50%) rotate(${-Math.atan2(y1-y0,x1-x0)}rad)`},pol=(l,a)=>[l*Math.cos(rad(a)),l*Math.sin(rad(a))];
export async function tringle(D){const T=D.tringle,[S,F]=panneau(T,'tringle8');let rates=0;
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const K=T.cas[av],A=pol(K.l,K.a);let b=K.l>40?K.l-20:K.l+15,ang=(K.a+115)%360,g=0,fige=false;
    F.innerHTML=`<div class="porte8">${TIGE()}${TIGE('libre')}${PT('O')}${PT('A')}${PT('B','mobile')}<span class="mes8">${K.l} cm</span><output class="lu8"></output></div>`;const G=F.firstChild,[ta,tb]=G.querySelectorAll('.tige8'),[po,pa,pb]=G.querySelectorAll('.pt8'),lu=G.querySelector('.lu8');
    enP(po,[0,0]);enP(pa,A);enT(ta,[0,0],A);enP(G.querySelector('.mes8'),pol(K.l/2,K.a+(K.a>180?-22:22)));
    const mettre=(l,a)=>{b=Math.max(10,Math.min(70,Math.round(l/T.pas_l)*T.pas_l));ang=((Math.round(a/T.pas_a)*T.pas_a)%360+360)%360;const e=Math.abs(ang-K.a)%360;g=e>180?360-e:e;const B=pol(b,ang);enP(pb,B);enT(tb,[0,0],B);G.querySelector('.coins7')?.remove();const w=((ang-K.a)%360+360)%360,[u1,u2]=w>180?[ang,ang+360-w]:[K.a,K.a+w];G.append(coins(100,100,coin([50,50],u1,u2,{r:9,H:100,f:4.6,t:g+'°',c:g==180?'#9dff9d':'#ffd36b'})));lu.innerHTML=R(T.lu,{b,g})};
    tenir(G,ev=>{if(fige)return;const[u,v]=lire(G,ev),x=(u-.5)*100/ECH,y=(.5-v)*100/ECH;mettre(Math.hypot(x,y),Math.atan2(y,x)*180/Math.PI)});
    const V={l:K.l};S.ici.innerHTML='';S.texte(T.texte,V);S.indices(T.indices,V);mettre(b,ang);ep(()=>({genre:'tringle8',donner:j=>mettre(j?K.l:K.l+(K.l>50?-10:10),K.a+180),resoudre:()=>{mettre(K.l,K.a+180);S.q('.go').click()},rater:()=>{mettre(K.l,K.a+150);S.q('.go').click()}}));await S.attente(T.valider);fige=true;ok=b==K.l&&g==180;if(!ok)rates++;verdict(G,ok);
    Object.assign(V,{b,g});S.texte(T[ok?'bravo':g==180?'long':b==K.l?'angle':'rate'],V);await S.bouton(ok?'Continuer':D.refaire)}
  // ce que le demi-tour garde : une longueur, un angle
  for(let ok=false,av=-1,U=T.garde;!ok;){av=tirer(U.cas,av);const K=U.cas[av],A=[-52,0],C=[A[0]+K.n*Math.cos(rad(K.g)),-K.n*Math.sin(rad(K.g))],B=[-A[0],0],Dd=[-C[0],-C[1]];
    F.innerHTML=`<div class="porte8">${TIGE().repeat(3)}${TIGE('libre').repeat(3)}${PT('O')}${PT('A')}${PT('C')}${PT('B')}${PT('D')}<span class="mes8">${K.n} cm</span><span class="mes8">${K.g}°</span><span class="mes8 q">?</span><span class="mes8 q">?</span></div>`;
    const G=F.firstChild,t=G.querySelectorAll('.tige8'),p=G.querySelectorAll('.pt8'),m=G.querySelectorAll('.mes8'),O=[0,0];[O,A,C,B,Dd].forEach((P,i)=>enP(p[i],P));enT(t[0],O,A);enT(t[1],A,C);enT(t[2],C,O);enT(t[3],O,B);enT(t[4],B,Dd);enT(t[5],Dd,O);
    enP(m[0],[(A[0]+C[0])/2-11,(A[1]+C[1])/2-3]);m[1].hidden=m[3].hidden=true;const vu=t=>{G.querySelector('.coins7')?.remove();const p=([x,y])=>[50+x*ECH,50+y*ECH];G.append(coins(100,100,coin(p(A),-K.g,0,{r:9,H:100,f:4.6,t:K.g+'°'})+coin(p(B),180-K.g,180,{r:9,H:100,f:4.6,t,c:'#9ff3ff'})))};vu('?');enP(m[2],[(B[0]+Dd[0])/2+13,(B[1]+Dd[1])/2+4]);p[3].classList.add('bas8');p[2].classList.add('bas8');enP(m[3],[B[0]-12,B[1]+6]);
    const P=deux(['cm',U.long,2],['°',U.coin,3],()=>S.q('.go').disabled=!P.pret());S.ici.innerHTML='';S.ici.append(P.e);S.texte(U.texte,K);S.indices(U.indices,K);ep(()=>({genre:'garde8',donner:j=>P.poser(j?K.n:K.n+5,j?K.g:180-K.g),resoudre:()=>{P.poser(K.n,K.g);S.q('.go').click()},rater:()=>{P.poser(K.n+5,180-K.g);S.q('.go').click()}}));
    const at=S.attente(D.valider);S.q('.go').disabled=true;await at;P.bloquer();ok=P.a.v==K.n&&P.b.v==K.g;if(!ok)rates++;verdict(G,ok);if(ok){m[2].textContent=K.n+' cm';vu(K.g+'°')}S.texte(U[ok?'bravo':'rate'],K);await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// ---------- 5. Les huit Pierres : le signe a-t-il un centre de symétrie ? ----------
// la lettre est centrée sur son dessin (et non sur sa ligne) : le demi-tour se fait vraiment autour de son milieu
let toile;const milieu=s=>{toile??=document.createElement('canvas').getContext('2d');toile.font='600 46px Fredoka';const m=toile.measureText(s);return[(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2]},
  SIGNE=(s,k='')=>{const[x,y]=milieu(s);return`<svg class="${k}" viewBox="-50 -50 100 100" aria-hidden="true"><text x="${x}" y="${y}">${s}</text></svg>`},GALET=(s,k='')=>`<span class="gal8 ${k}"><span class="tourne">${IMG('pierre8')}${SIGNE(s)}</span>${SIGNE(s,'fant')}</span>`;
export async function signes(D,monde){const T=D.signes,[S,F]=panneau(T,'signes8');let rates=0;await document.fonts?.load('600 46px Fredoka').catch(()=>{});
  const sans=T.oui.filter(s=>!T.deux.includes(s)),O4=[...meler(sans).slice(0,2),...meler(T.deux).slice(0,2)],N4=[...meler(T.axe_v).slice(0,2),...meler(T.axe_h).slice(0,2)],reste={oui:T.oui.filter(s=>!O4.includes(s)),non:T.non.filter(s=>!N4.includes(s))},est=s=>T.oui.includes(s);
  const G=[],Dr=[];F.innerHTML=`<div class="balance8"><div class="tas8 g"></div><div class="milieu8"></div><div class="tas8 d"></div></div>`;const B=F.firstChild,[tg,mi,td]=B.children;
  const tas=()=>{for(const[e,L,n]of[[tg,G,T.tas_g],[td,Dr,T.tas_d]])e.innerHTML=`<h3>${n}</h3>${L.map(s=>`<span class="gal8 petit">${IMG('pierre8')}${SIGNE(s)}</span>`).join('')}<small>${R(T.poids,{n:L.length,p:3*L.length})}</small>`},
    montrer=s=>{mi.innerHTML=GALET(s,'grand');return mi.firstChild},tourner=async g=>{g.classList.add('vu');Sons.bruit('grille',.2,1.2);const t=g.querySelector('.tourne');await animer(1500,k=>t.style.transform=`rotate(${180*k}deg)`);await pose(350)};
  tas();S.ici.innerHTML='';
  // deux Pierres que l'on regarde tourner
  for(const s of[O4[0],N4[0]]){const g=montrer(s);S.texte(T.observer);await pose(600);await tourner(g);S.texte(T[est(s)?'pareil':'autre']);Sons.bruit(est(s)?'juste':'clic',.4);(est(s)?G:Dr).push(s);await S.bouton(T.vu);tas()}
  // six Pierres que l'on décide avant de les voir tourner
  const file=meler([...O4.slice(1),...N4.slice(1)]);
  while(file.length){const s=file.shift(),g=montrer(s),V={s};S.texte(T.texte);S.indices(T.indices);const b=el(`<div class="deux8"><button class="gros">${T.gauche}</button><button class="gros">${T.droite}</button></div>`);S.ici.innerHTML='';S.ici.append(b);
    const rep=await new Promise(r=>{b.children[0].onclick=()=>r(true);b.children[1].onclick=()=>r(false);ep(()=>({genre:'signes8',donner:j=>r(j?est(s):!est(s))}))});ep(null);S.ici.innerHTML='';S.q('.aide').hidden=true;await tourner(g);const ok=rep==est(s);verdict(B,ok);
    if(ok){(est(s)?G:Dr).push(s);tas();S.texte(T[est(s)?'pareil':'autre']);await S.bouton('Continuer')}
    else{rates++;S.texte(T[!est(s)?'rate_axe':T.deux.includes(s)?'rate_deux':'rate_centre']+' '+T.repose,V);const L=reste[est(s)?'oui':'non'],lot=est(s)?(T.deux.includes(s)?L.filter(x=>T.deux.includes(x)):L.filter(x=>!T.deux.includes(x))):L,n=meler(lot.length?lot:L)[0];if(n){L.splice(L.indexOf(n),1);L.push(s);file.push(n)}else file.push(s);await S.bouton(D.refaire)}}
  mi.innerHTML='';S.texte(T.bravo);await S.bouton('Continuer');S.fermer();return rates}
// ---------- 6. La serrure de verre : allumer ce qu'il faut pour que le milieu soit un centre de symétrie ----------
export async function mosaique(D){const T=D.plaque,[S,F]=panneau(T,'verre8p');let rates=0;
  for(const N of T.niveaux)for(let ok=false,av=-1;!ok;){av=tirer(N.cas,av);const A=new Set(N.cas[av].map(cle)),sym=([x,y])=>[N.l-1-x,N.h-1-y],mir=([x,y])=>[N.l-1-x,y],de=f=>new Set([...A].map(k=>cle(f(k.split(',').map(Number)))).filter(k=>!A.has(k))),bon=de(sym),faux=de(mir);let pris=new Set(),fige=false;
    F.innerHTML=`<div class="verre8" style="grid-template-columns:repeat(${N.l},1fr);--l:${N.l};--h:${N.h}">${Array.from({length:N.l*N.h},(_,q)=>{const k=cle([q%N.l,Math.floor(q/N.l)]);return`<button data-k="${k}" class="${A.has(k)?'fixe':''}">${IMG(A.has(k)?'tuile8_1':'tuile8_0')}</button>`}).join('')}${IMG('pivot7','centre8')}</div>`;const G=F.firstChild;
    const peindre=()=>{for(const b of G.querySelectorAll('button:not(.fixe)'))b.firstChild.src=`images/objets/tuile8_${pris.has(b.dataset.k)?1:0}.webp`;S.q('.go').disabled=!pris.size};for(const b of G.querySelectorAll('button:not(.fixe)'))b.onclick=()=>{if(fige)return;const k=b.dataset.k;pris.has(k)?pris.delete(k):pris.add(k);Sons.bruit('clic',.15,pris.has(k)?1.5:1);peindre()};
    S.ici.innerHTML='';S.texte(N.texte);S.indices(N.indices);ep(()=>({genre:'verre8',donner:j=>{pris=new Set(j?bon:[...bon].slice(1).concat([...faux].filter(k=>!bon.has(k)).slice(0,1)));if(!j&&!pris.size)pris=new Set([[...faux][0]||'0,0']);peindre()}}));
    const at=S.attente(T.valider);peindre();await at;fige=true;const trop=[...pris].filter(k=>!bon.has(k)),manque=[...bon].filter(k=>!pris.has(k)),k=trop.length+manque.length;ok=!k;if(!ok)rates++;verdict(G,ok);
    if(!ok)for(const b of G.querySelectorAll('button')){if(trop.includes(b.dataset.k))b.classList.add('faux');if(manque.includes(b.dataset.k))b.classList.add('manque')}
    const miroir=!ok&&pris.size==faux.size&&[...pris].every(q=>faux.has(q));S.texte(T[ok?'bravo':miroir?'miroir':'rate'],{k});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
