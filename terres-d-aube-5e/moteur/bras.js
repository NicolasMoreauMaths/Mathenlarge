// « La porte à bras » : une dalle qui s'écarte sans tourner, portée par un parallélogramme. Quatre niveaux, quatre propriétés :
// le plan (placer le 4e sommet), les bras (côtés opposés de même longueur), les butées (angles), les tringles (diagonales qui se coupent en leur milieu). contenu/chapitre7.json, « bras ».
import {el,UI} from './interface.js';import {Sons} from './sons.js';import {cote,pose} from './cote.js';import {animer} from './liquide.js';import {Ecran} from './ecran.js';import {glissiere,crans,tirer,deux} from './mesure.js';
const panneau=(T,classe)=>{const S=cote({titre:T.titre,classe:'bras7 '+classe,seul:true}),F=el('<div class="etal7"></div>');S.z.querySelector('.cote4').prepend(F);return[S,F]};
const PIVOT=n=>`<span class="pivot7"><img src="images/objets/pivot7.webp" alt=""><b>${n}</b></span>`,BARRE=c=>`<i class="barre7 ${c||''}"></i>`;
// pose un trait (une barre) de P à Q, dans un cadre de L sur H unités, l'axe des y vers le haut
const trait=(e,[x0,y0],[x1,y1],L,H)=>{const l=Math.hypot(x1-x0,y1-y0);e.style.left=x0/L*100+'%';e.style.top=(1-y0/H)*100+'%';e.style.width=l/L*100+'%';e.style.transform=`translateY(-50%) rotate(${-Math.atan2(y1-y0,x1-x0)}rad)`},
      point=(e,[x,y],L,H)=>{e.style.left=x/L*100+'%';e.style.top=(1-y/H)*100+'%'};
// 1. Le plan : A, B et D sont posés sur le quadrillage. On place C.
export async function plan(D){const T=D.plan,[S,F]=panneau(T,'plan7');let rates=0;const L=9,H=7,W=([i,j])=>[i+.5,j+.5];
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const K=T.cas[av],dx=K.D[0]-K.A[0],dy=K.D[1]-K.A[1],juste=[K.B[0]+dx,K.B[1]+dy],mot=(n,a,b)=>`${Math.abs(n)} ${Math.abs(n)>1?T.mots.carreaux:T.mots.carreau} ${n<0?b:a}`,V={dx:mot(dx,T.mots.droite,T.mots.gauche),dy:mot(dy,T.mots.haut,T.mots.bas)};
    F.innerHTML=`<div class="grille7"><img src="images/objets/plan7.webp" alt="Une feuille quadrillée">${BARRE()}${BARRE()}${BARRE('libre')}${BARRE('libre')}${PIVOT('A')}${PIVOT('B')}${PIVOT('D')}${PIVOT('C')}</div>`;const G=F.firstChild,[ab,ad,bc,dc]=G.querySelectorAll('.barre7'),[pa,pb,pd,pc]=G.querySelectorAll('.pivot7');let C=null,fige=false;
    point(pa,W(K.A),L,H);point(pb,W(K.B),L,H);point(pd,W(K.D),L,H);trait(ab,W(K.A),W(K.B),L,H);trait(ad,W(K.A),W(K.D),L,H);pc.hidden=bc.hidden=dc.hidden=true;pc.classList.add('mobile');
    const mettre=c=>{if(fige||[K.A,K.B,K.D].some(p=>p[0]==c[0]&&p[1]==c[1]))return;C=c;pc.hidden=bc.hidden=dc.hidden=false;point(pc,W(C),L,H);trait(bc,W(K.B),W(C),L,H);trait(dc,W(K.D),W(C),L,H);Sons.bruit('clic',.15,1.4);S.q('.go').disabled=false};
    const de=ev=>{const r=G.getBoundingClientRect(),[x,y]=Ecran.point(ev),[u,v]=Ecran.pivote?[(x-r.top)/r.height,(y-(innerWidth-r.right))/r.width]:[(x-r.left)/r.width,(y-r.top)/r.height];mettre([Math.max(0,Math.min(8,Math.round(u*L-.5))),Math.max(0,Math.min(6,Math.round((1-v)*H-.5)))])};
    G.style.touchAction='none';G.onpointerdown=ev=>{if(ev.button)return;ev.preventDefault();try{G.setPointerCapture(ev.pointerId)}catch{}de(ev);G.onpointermove=de;G.onpointerup=G.onpointercancel=()=>G.onpointermove=null};
    S.ici.innerHTML='';S.texte(T.texte,V);S.indices(T.indices,V);if(window.jeu)window.jeu.epreuve=()=>({genre:'plan7',donner:j=>mettre(j?juste:[juste[0]-1,juste[1]])});
    const at=S.attente(T.valider);S.q('.go').disabled=true;await at;fige=true;ok=C[0]==juste[0]&&C[1]==juste[1];const croise=C[0]==K.A[0]+K.D[0]-K.B[0]&&C[1]==K.A[1]+K.D[1]-K.B[1],une=(C[0]-K.D[0])*(K.B[1]-K.A[1])==(C[1]-K.D[1])*(K.B[0]-K.A[0]);Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;G.classList.add(ok?'oui7':'non7');
    S.texte(T[ok?'bravo':croise?'croise':une?'une':'rate'],V);await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// Le mécanisme : A et B dans le mur, D au bout du premier bras, C là où le second bras et la dalle se rejoignent (s'ils se rejoignent).
function mecanisme(F,ab,ad){F.innerHTML=`<div class="meca7"><div class="mur7"></div><div class="dalle7"></div>${BARRE()}${BARRE()}${BARRE('libre')}${PIVOT('A')}${PIVOT('B')}${PIVOT('D')}${PIVOT('C')}</div>`;const G=F.firstChild,L=170,H=120,A=[38,22],B=[38+ab,22],[b1,b2,b3]=G.querySelectorAll('.barre7'),[pa,pb,pd,pc]=G.querySelectorAll('.pivot7'),dalle=G.querySelector('.dalle7');point(pa,A,L,H);point(pb,B,L,H);
  // rend false si les pièces ne se rejoignent pas
  const poser=(deg,bc,dc)=>{const t=deg*Math.PI/180,Dp=[A[0]+ad*Math.cos(t),A[1]+ad*Math.sin(t)];point(pd,Dp,L,H);trait(b1,A,Dp,L,H);const ux=Dp[0]-B[0],uy=Dp[1]-B[1],d=Math.hypot(ux,uy),a=(bc*bc-dc*dc+d*d)/(2*d),h2=bc*bc-a*a;let C,ok=h2>=0&&d>0;
    if(ok){const h=Math.sqrt(h2),px=B[0]+a*ux/d,py=B[1]+a*uy/d,c1=[px+h*uy/d,py-h*ux/d],c2=[px-h*uy/d,py+h*ux/d];C=c1[0]>c2[0]?c1:c2}else C=[B[0]+bc*Math.cos(t),B[1]+bc*Math.sin(t)];
    const Cd=ok?C:[Dp[0]+dc,Dp[1]];point(pc,C,L,H);trait(b2,B,C,L,H);trait(b3,Dp,Cd,L,H);trait(dalle,[Dp[0]-(Cd[0]-Dp[0])/dc*12,Dp[1]-(Cd[1]-Dp[1])/dc*12],[Cd[0]+(Cd[0]-Dp[0])/dc*12,Cd[1]+(Cd[1]-Dp[1])/dc*12],L,H);G.classList.toggle('disjoint',!ok);G.pts={A,B,C,D:Dp};return ok};
  return{G,poser}}
// Un angle dessiné : le coin P, de la direction a à la direction b (degrés), dans un cadre de L sur H unités (l'axe des y vers le haut). Rend le <g>, qui porte aussi le nombre.
export const coin=(P,a,b,{r=13,H=120,c='#ffd9a0',t='',f=6.5}={})=>{const q=d=>d*Math.PI/180,p=(d,k)=>[P[0]+k*Math.cos(q(d)),H-P[1]-k*Math.sin(q(d))].map(v=>v.toFixed(2)).join(' '),m=(a+b)/2,[x,y]=p(m,r+f*1.25).split(' ');return`<g><path d="M${H?`${P[0]} ${H-P[1]}`:''}L${p(a,r)}A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${b>a?0:1} ${p(b,r)}Z" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="1"/><text x="${x}" y="${y}" fill="${c}" font-size="${f}" font-weight="700" font-family="Fredoka" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="#10151f" stroke-width="1.6">${t}</text></g>`};
export const coins=(L,H,g)=>el(`<svg class="coins7" viewBox="0 0 ${L} ${H}">${g}</svg>`);
// 2. Les bras : on choisit le second bras et l'écart des pivots sur la dalle, puis on essaie la porte.
export async function barres(D){const T=D.barres,[S,F]=panneau(T,'barres7');let rates=0;
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const[ab,ad]=T.cas[av],V={ab,ad},M=mecanisme(F,ab,ad),Lg=T.barres;let i=Lg.indexOf(50),j=Lg.indexOf(50),fige=false;
    const lu=el('<div class="choix_b7"></div>'),voir=()=>{lu.querySelectorAll('b')[0].textContent=Lg[i]+' cm';lu.querySelectorAll('b')[1].textContent=Lg[j]+' cm';M.poser(68,Lg[i],Lg[j])};
    for(const[k,nom]of[[0,T.bras],[1,T.ecart]]){const r=el(`<p><small>${nom}</small><span class="crans7"><button class="simple" aria-label="Plus court">−</button><b></b><button class="simple" aria-label="Plus long">+</button></span></p>`),[m,,p]=r.querySelector('.crans7').children;const pas=s=>{if(fige)return;if(k)j=Math.max(0,Math.min(Lg.length-1,j+s));else i=Math.max(0,Math.min(Lg.length-1,i+s));Sons.bruit('clic',.2,1.3);voir()};m.onclick=()=>pas(-1);p.onclick=()=>pas(1);lu.append(r)}
    S.ici.innerHTML='';S.ici.append(lu);voir();S.texte(T.texte,V);S.indices(T.indices,V);if(window.jeu)window.jeu.epreuve=()=>({genre:'barres',donner:ju=>{i=Lg.indexOf(ju?ad:ab);j=Lg.indexOf(ju?ab:ad);voir()}});
    await S.attente(D.valider);fige=true;const bc=Lg[i],dc=Lg[j];ok=bc==ad&&dc==ab;
    // la porte s'ouvre et se referme ; si les pièces ne suivent plus, elle se coince là
    let coince=false;Sons.bruit('grille',.35,.8);await animer(window.jeu?.presse?80:2600,k=>{if(coince)return;const deg=68+44*Math.sin(k*Math.PI);if(!M.poser(deg,bc,dc))coince=true});if(!coince)M.poser(68,bc,dc);await pose(300);
    Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;M.G.classList.add(ok?'oui7':'non7');S.texte(T[ok?'bravo':bc==ab&&dc==ad?'croise':'rate'],{...V,b:bc,dc});await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// 3. Les butées : l'angle en A est donné. Ceux de B et de C s'en déduisent.
export async function angles(D){const T=D.angles,[S,F]=panneau(T,'angles7');let rates=0;
  for(let ok=false,av=-1;!ok;){av=tirer(T.cas,av);const a=T.cas[av],V={a,s:180-a},M=mecanisme(F,60,45);M.poser(a,45,60);const q=M.G.pts,dessiner=(b,c)=>{M.G.querySelector('.coins7')?.remove();M.G.append(coins(170,120,coin(q.A,0,a,{t:a+'°'})+coin(q.B,a,180,{t:b,c:'#8fe6ff'})+coin(q.C,180,180+a,{t:c,c:'#8fe6ff'})))};dessiner('?','?');
    const etat=()=>S.q('.go').disabled=!P.pret(),P=deux(['°',T.enB,3],['°',T.enC,3],()=>etat());S.ici.innerHTML='';S.ici.append(P.e);S.texte(T.texte,V);S.indices(T.indices,V);if(window.jeu)window.jeu.epreuve=()=>({genre:'angles7',donner:j=>P.poser(j?180-a:a,j?a:180-a),resoudre:()=>{P.poser(180-a,a);S.q('.go').click()},rater:()=>{P.poser(a,180-a);S.q('.go').click()}});
    const at=S.attente(T.valider);etat();await at;P.bloquer();const b=P.a.v,c=P.b.v;ok=b==180-a&&c==a;if(ok)dessiner(b+'°',c+'°');Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;M.G.classList.add(ok?'oui7':'non7');
    S.texte(T[ok?'bravo':b==a&&c==180-a?'inverse':b==a&&c==a?'egal':b==180-a&&c==180-a?'face':'rate'],V);await S.bouton(ok?'Continuer':D.refaire)}
  S.fermer();return rates}
// 4. Les tringles (chez Naël). D'abord deux ficelles, d'un coin à l'autre : la dalle bouge, et l'on regarde où elles se croisent. Puis on perce les deux vraies tringles au même endroit, et l'on pose le rivet.
export async function croix(D){const T=D.croix,[S,F]=panneau(T,'croix7');let rates=0;F.classList.add('ficelle7');
  const[ac,bd]=T.cas[tirer(T.cas,-1)],V={ac,bd,m1:ac/2,m2:bd/2},ab=65,ad=Math.sqrt((ac*ac+bd*bd)/2-ab*ab),th=Math.acos((ac*ac-bd*bd)/(4*ab*ad))*180/Math.PI;
  // la porte, avec ses deux diagonales ; lu : écrire la longueur des quatre moitiés
  const porte=(ou,cl)=>{const M=mecanisme(ou,ab,ad),d1=el(BARRE('diag7 '+cl)),d2=el(BARRE('diag7 autre7 '+cl)),o=el('<span class="pivot7 rivet7"><img src="images/objets/pivot7.webp" alt=""></span>'),sv=coins(170,120,'');M.G.append(d1,d2,o,sv);return{G:M.G,o,poser(deg,lu){M.poser(deg,ad,ab);const{A,B,C,D:Q}=M.G.pts,m=[(A[0]+C[0])/2,(A[1]+C[1])/2];trait(d1,A,C,170,120);trait(d2,B,Q,170,120);point(o,m,170,120);
      sv.innerHTML=lu?[[A,m,'#ffd36b'],[m,C,'#ffd36b'],[B,m,'#8fe6ff'],[m,Q,'#8fe6ff']].map(([p,q,c])=>`<text x="${(p[0]+q[0])/2}" y="${120-(p[1]+q[1])/2-3}" fill="${c}" font-size="6" font-weight="700" font-family="Fredoka" text-anchor="middle" paint-order="stroke" stroke="#10151f" stroke-width="1.8">${Math.round(Math.hypot(p[0]-q[0],p[1]-q[1]))}</text>`).join(''):''}}};
  // --- on observe ---
  const O=porte(F,'fil7');O.poser(th,true);S.texte(T.ficelles,V);await S.bouton(T.bouger);await animer(window.jeu?.presse?80:4200,k=>O.poser(th+(k<.5?-24:20)*Math.abs(Math.sin(2*Math.PI*k)),true));O.poser(th,true);
  S.texte(T.question,V);{const w=el('<div class="phrases5"></div>');S.ici.append(w);await new Promise(r=>{for(const q of[...T.phrases].sort(()=>Math.random()-.5)){const b=el(`<button class="simple">${q.t}</button>`);b.onclick=()=>{Sons.bruit(q.ok?'juste':'rate',.5);if(q.ok)return r();rates++;b.disabled=true;S.texte(q.non,V)};q.ok?w.ok=b:w.non=b;w.append(b)}if(window.jeu)window.jeu.epreuve=()=>({genre:'choix',b:w.ok,resoudre:()=>w.ok.click(),rater:()=>w.non.click()})});w.remove()}
  S.texte(T.milieu,V);await S.bouton('Continuer');F.classList.remove('ficelle7');
  // --- on perce ---
  for(let ok=false;!ok;){F.innerHTML=[[T.ac,ac],[T.bd,bd]].map(([n,l])=>`<div class="tringle7" style="width:${l/104*100}%"><small>${n} : ${l} cm</small><div><img src="images/objets/barre6.webp" alt="Une tringle de métal"><i></i></div><p class="lu7"></p></div>`).join('');
    const G=[...F.querySelectorAll('.tringle7')].map((t,k)=>{const l=k?bd:ac,lu=t.querySelector('.lu7');return glissiere(t.querySelector('div'),{min:0,max:l,pas:1,g:.0136,d:.9855,v0:10,change:v=>lu.innerHTML=UI.remplir(T.lu,{v})})});F.querySelectorAll('.lu7').forEach(p=>p.innerHTML=UI.remplir(T.lu,{v:10}));
    const mini=el('<div class="mini7"></div>'),regl=el('<div class="regl7"></div>');porte(mini,'').poser(th);regl.append(el(`<small>${T.ac}</small>`),crans(G[0]),el(`<small>${T.bd}</small>`),crans(G[1]));S.ici.innerHTML='';S.ici.append(mini,regl);S.texte(T.texte,V);S.indices(T.indices,V);const donner=j=>{G[0].mettre(ac/2);G[1].mettre(j?bd/2:ac/2);F.querySelectorAll('.lu7').forEach((p,k)=>p.innerHTML=UI.remplir(T.lu,{v:G[k].v}))};if(window.jeu)window.jeu.epreuve=()=>({genre:'croix7',donner,resoudre:()=>{donner(1);S.q('.go').click()},rater:()=>{donner(0);S.q('.go').click()}});
    await S.attente(T.percer);G.forEach(g=>g.bloquer(true));S.indices([]);Sons.bruit('grille',.4,1.8);await pose(700);const n1=G[0].v,n2=G[1].v;ok=n1==ac/2&&n2==bd/2;Sons.bruit(ok?'juste':'rate',.55);if(!ok)rates++;
    if(ok){S.ici.innerHTML='';F.classList.add('ficelle7');const Z=porte(F,'');Z.poser(th,true);Z.o.classList.add('pose7');Sons.bruit('verrou',.4)}else F.classList.add('non7');
    S.texte(T[ok?'bravo':n1==n2?'meme':'rate'],{...V,n:n1!=ac/2?n1:n2,l:n1!=ac/2?ac:bd});await S.bouton(ok?'Continuer':D.refaire);F.classList.remove('non7')}
  S.fermer();return rates}
