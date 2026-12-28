// Les épreuves de la télébenne des Cimes (chapitre 4, côté Céleste). Textes et tirages : contenu/cimes4.json.
//  charger, file, registre : le quai d'en bas. On remplit des bennes et l'on écrit la division ; on compte les bennes des voyageurs ; on corrige le registre.
//  voir, morceaux, couture, tambour : les housses du relais. Des patrons que l'on plie pour de bon : celui que l'on regarde, celui que l'on choisit,
//                                     la face qui manque, puis le cylindre (la longueur du rectangle, c'est le tour du disque).
//  somme, tri, neuf, tout : le carnet de la pisteuse. Les critères de divisibilité, avant de les lire en luge.
import {el,UI,melanger} from './interface.js';import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {cote,pave} from './cote.js';
const O='images/objets/',fr=n=>(''+Math.round(n*10)/10).replace('.',','),doux=t=>t*t*(3-2*t),mille=n=>n.toLocaleString('fr-FR');
const animer=(ms,f)=>new Promise(r=>{if(window.jeu?.presse)ms=Math.min(ms,90);const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(pas):r()};pas()});
const essai=o=>{if(window.jeu)window.jeu.epreuve=()=>o};
const liste=(L,V)=>L.map(t=>`<b>${UI.remplir(t,V)}</b>`).join('');
const chiffres=n=>(''+n).split('').map(Number),total=n=>chiffres(n).reduce((a,b)=>a+b,0),detail=n=>`${mille(n)} : ${chiffres(n).join(' + ')} = ${total(n)}`;
// Une ligne à trous : on touche un trou, le pavé y écrit. html contient des <i data-k="…"></i>.
function trous(html,{max=2,unite='',virgule=false,legende=[]}={}){const e=el(`<div class="trous4"><p class="ligne4">${html}</p></div>`),T=[...e.querySelectorAll('i[data-k]')],P=pave({max,unite,virgule}),vals={};let actif=null;e.append(P.e);
  const viser=i=>{actif=null;const v=vals[i.dataset.k];v==null?P.vider():P.poser(v);actif=i;T.forEach(t=>t.classList.toggle('vise',t===i))};
  P.change=v=>{if(!actif)return;vals[actif.dataset.k]=v;actif.textContent=v==null?'':fr(v);actif.classList.toggle('plein',v!=null);r.change?.()};
  T.forEach((t,j)=>{if(legende[j])t.dataset.l=legende[j];t.onclick=()=>{if(e.classList.contains('fige'))return;Sons.bruit('clic',.25);viser(t)}});
  const r={e,vals,complet:()=>T.every(t=>vals[t.dataset.k]!=null),poser(o){for(const t of T){viser(t);P.poser(o[t.dataset.k])}},bloquer(b){P.bloquer(b);e.classList.toggle('fige',b)}};viser(T[0]);return r}
// attend « Vérifier », qui ne s'allume que lorsque tous les trous sont remplis
const verifier=(S,tr,texte)=>{const p=S.attente(texte),g=S.q('.go');g.disabled=true;tr.change=()=>g.disabled=!tr.complet();return p};
// =============================================================================================== 1. le quai
// monde(quoi,n) : ce que l'on voit sur le quai (« benne » : la n-ième benne part avec ses sacs).
export async function charger(D,monde){const G=D.charger,S=cote({titre:D.titre,classe:'quai4'});let rates=0;
  const B=el(`<div class="quai_b"><div class="donnees5"></div><div class="charbon4"></div><div class="bennes4"></div></div>`),tas=B.querySelector('.charbon4'),rang=B.querySelector('.bennes4');S.ici.append(B);
  for(let i=0;;i++){const[N,d]=G.cas[i%G.cas.length],q=Math.floor(N/d),r=N%d,V={N,d,q,r,v:q+1};B.querySelector('.trous4')?.remove();
    B.querySelector('.donnees5').innerHTML=liste(G.donnees,V);tas.innerHTML=Array.from({length:N},()=>`<img src="${O}sac.webp" alt="" draggable="false">`).join('');rang.innerHTML='';S.texte(G.texte,V);S.indices([]);
    // on remplit des bennes tant que l'on peut
    essai({genre:'remplir',resoudre:()=>S.q('.go').click(),rater:()=>S.q('.go').click()});
    for(let n=0;N-n*d>=d;n++){await S.attente(D.remplir);Sons.bruit('objet',.4,.8);[...tas.children].slice(n*d,n*d+d).forEach(s=>s.classList.add('parti'));rang.append(el(`<span class="b4"><img src="${O}benne.webp" alt="Une benne pleine" draggable="false"><b>${d}</b></span>`));await monde?.('benne',n)}
    // on écrit ce que l'on vient de faire
    S.texte(G.plus,V);S.indices(G.indices,V);const tr=trous(UI.remplir(G.egalite,V),{legende:G.legende});B.append(tr.e);const att=verifier(S,tr,D.verifier);
    essai({genre:'egalite',resoudre:()=>{tr.poser({q,r});S.q('.go').click()},rater:()=>{tr.poser({q:q+1,r:Math.max(0,r-1)});S.q('.go').click()}});
    await att;tr.bloquer(true);S.indices([]);
    // deux erreurs que l'on fait souvent : un reste trop grand (le calcul tombe juste, mais on remplirait encore une benne), les deux nombres échangés
    if(tr.vals.q!=q||tr.vals.r!=r){const a=tr.vals.q,b=tr.vals.r;Sons.bruit('rate',.55);rates++;S.texte(d*a+b==N&&b>=d&&G.rate_reste||a==r&&b==q&&G.rate_inverse||G.rate,{...V,a,b});await S.bouton(D.refaire);continue}
    Sons.bruit('juste',.5);S.texte(G.bravo,V);await S.bouton(D.continuer);
    // les sacs qui restent montent aussi
    tr.e.remove();S.texte(G.voyages,V);S.indices(G.i_voyages,V);const P=pave({max:2,unite:G.u_voyages});B.append(P.e);P.e.classList.add('trous4');const a2=S.attente(D.verifier),g=S.q('.go');g.disabled=true;P.change=v=>g.disabled=v==null;
    essai({genre:'voyages',resoudre:()=>{P.poser(q+1);g.click()},rater:()=>{P.poser(q);g.click()}});
    await a2;P.bloquer(true);S.indices([]);const x=P.v;
    if(x==q+1){Sons.bruit('juste',.55);await monde?.('reste');S.texte(G.bravo_v,V);await S.bouton(D.continuer);break}
    Sons.bruit('rate',.55);rates++;S.texte(G.rate_v,{...V,x});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// Les voyageurs du quai : on les voit tous, on annonce un nombre de bennes à Armel, et l'on regarde qui reste sur le quai. Puis la dernière benne, à moitié vide, que le vent balance.
const MANTEAUX=[['#c8453a','#f3e3c0'],['#2f6f9f','#e8b23c'],['#4d8a4a','#d8503c'],['#8a4f9e','#f0d9a8'],['#d98a2b','#3a5f8a'],['#4a4f6a','#c8453a'],['#b8577d','#6fb3c8']];
const passant=i=>{const[a,b]=MANTEAUX[(i*5+(i>>2))%7],p=['#f2c9a0','#c98f62','#8a5a3a'][(i*7)%3];return`<svg class="gens4" viewBox="0 0 40 62" aria-hidden="true"><path d="M13 50h5v10h-6zM22 50h5l1 10h-6z" fill="#3a2a22"/><path d="M8 54Q6 30 20 27q14 3 12 27z" fill="${a}"/><path d="M20 28v26" stroke="#0003" stroke-width="1.5"/><path d="M8 40q-4 5-1 10M32 40q4 5 1 10" stroke="${a}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="20" cy="17" r="10" fill="${p}"/><path d="M9 16q0-13 11-13t11 13q-11-4-22 0z" fill="${b}"/><path d="M8.500 15q11.500-5 23 0v3.500q-11.500-4-23 0z" fill="#fff6e4"/><circle cx="20" cy="3.500" r="3" fill="#fff6e4"/><path d="M11 25q9 6 18 0v5q-9 5-18 0z" fill="${b}"/><circle cx="16.500" cy="19" r="1.300" fill="#2a1a12"/><circle cx="23.500" cy="19" r="1.300" fill="#2a1a12"/></svg>`};
export async function file(D){const G=D.file,S=cote({titre:D.titre,classe:'file4',seul:true}),B=el(`<div class="quai_f4"><div class="cable_f4"></div><div class="foule4"></div><div class="seule_f4" hidden></div></div>`),haut=B.querySelector('.cable_f4'),bas=B.querySelector('.foule4'),der=B.querySelector('.seule_f4');S.q('.cote4').prepend(B);let rates=0;
  const benne=(L,cl='')=>el(`<span class="bn4 ${cl}"><img src="${O}benne.webp" alt="" draggable="false"><span class="dans4">${L.join('')}</span><img class="devant4" src="${O}benne_dv.webp" alt="" draggable="false"></span>`),gens=(de,n)=>Array.from({length:n},(_,k)=>passant(de+k));
  const demander=async(texte,ind,V,unite,bouton,bon,faux)=>{S.texte(texte,V);S.indices(ind,V);const P=pave({max:2,unite});S.ici.append(P.e);const a=S.attente(bouton),g=S.q('.go');g.disabled=true;P.change=v=>g.disabled=!v;essai({genre:'pave',resoudre:()=>{P.poser(bon);g.click()},rater:()=>{P.poser(faux);g.click()}});await a;S.indices([]);P.e.remove();return P.v};
  let V;
  // 1. combien de bennes ? Elles se remplissent, et l'on voit ceux qui restent
  for(let i=0;;i++){const[N,d]=G.cas[i%G.cas.length],q=Math.floor(N/d),r=N%d;V={N,d,q,r,b:q+1,v:d-r,m:q*d};haut.innerHTML='';bas.innerHTML=gens(0,N).join('');
    const x=await demander(G.texte,G.indices,V,G.u_bennes,G.monter,q+1,q),L=[...bas.children],n=Math.min(x,12);
    for(let k=0;k<n;k++){const c=Math.max(0,Math.min(d,N-k*d));L.slice(k*d,k*d+c).forEach(p=>p.classList.add('monte4'));haut.append(benne(gens(k*d,c),c?'':'vide4'));Sons.bruit('objet',.3,.8+k*.04);await animer(330,()=>{})}
    const reste=Math.max(0,N-x*d);L.slice(x*d).forEach(p=>p.classList.add('oublie4'));const ok=x==q+1;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?G.bravo:x==q?G.rate_bennes:x<q?G.court:G.long,{...V,x,reste,places:x*d,vides:x-q-1,s:x-q-1>1?'s':''});await S.bouton(ok?D.continuer:G.autre);if(ok)break;rates++}
  // 2. la dernière benne : le vent la balance, il faut un sac de sable par place vide
  const poser=n=>{der.innerHTML='';const b=benne([...gens(V.q*V.d,V.r),...Array.from({length:n},()=>`<img class="lest4" src="${O}sac.webp" alt="">`)],n==V.v?'calme4':'balance4');der.append(b)};haut.hidden=bas.hidden=true;der.hidden=false;
  for(;;){poser(0);const x=await demander(G.vent,G.i_vent,V,G.u_sacs,G.lester,V.v,V.r==V.v?V.v+1:V.r),m=Math.min(x,14);for(let k=1;k<=m;k++){poser(k);if(k<V.v||m>V.v)der.firstChild.classList.replace('calme4','balance4');Sons.bruit('objet',.3,.7);await animer(170,()=>{})}
    const ok=x==V.v;Sons.bruit(ok?'juste':'rate',.55);S.texte(ok?G.bravo_vent:x==V.r?G.rate_places:x>V.v?G.trop:G.peu,{...V,x,t:V.r+x});await S.bouton(ok?D.continuer:G.revoir);if(ok)break;rates++}
  S.fermer();return{rates}}
export async function registre(D){const G=D.registre,S=cote({titre:D.titre,classe:'quai4'});let rates=0;const B=el(`<div class="quai_b"><div class="reg4"></div></div>`),R=B.querySelector('.reg4');S.ici.append(B);
  for(let i=0;;i++){const c=G.cas[i%G.cas.length],[N0,d0,q0,r0]=c.lignes[0];B.querySelector('.trous4')?.remove();R.classList.remove('fige');S.texte(G.texte);S.indices(G.indices,{N0,d0,q0,r0});
    R.innerHTML=c.lignes.map(([N,d,q,r],k)=>`<button class="lig4" data-k="${k}">${UI.remplir(G.ligne,{N,d,q,r})}</button>`).join('');
    const k=await new Promise(fini=>{for(const b of R.children)b.onclick=()=>{Sons.bruit('clic',.35);fini(+b.dataset.k)};essai({genre:'ligne',resoudre:()=>R.children[c.fausse].click(),rater:()=>R.children[(c.fausse+1)%3].click()})});
    R.classList.add('fige');S.indices([]);const[N,d,q,r]=c.lignes[k],V={N,d,q,r,faux:d*q+r,Q:Math.floor(N/d),R:N%d,P:d*Math.floor(N/d)};
    if(k!=c.fausse){R.children[k].classList.add('juste4');Sons.bruit('rate',.55);rates++;S.texte(G.juste,V);await S.bouton(D.refaire);continue}
    R.children[k].classList.add('faux4');Sons.bruit('juste',.4);S.texte(d*q+r==N?G.trouve_reste:G.trouve_calcul,V);S.indices(G.i_corrige,V);
    const tr=trous(UI.remplir(G.corrige,V),{legende:[D.bennes,D.reste]});B.append(tr.e);const att=verifier(S,tr,D.signer);
    essai({genre:'corrige',resoudre:()=>{tr.poser({q:V.Q,r:V.R});S.q('.go').click()},rater:()=>{tr.poser({q:V.Q-1,r:V.R+d});S.q('.go').click()}});
    await att;tr.bloquer(true);S.indices([]);
    if(tr.vals.q==V.Q&&tr.vals.r==V.R){Sons.bruit('juste',.55);S.texte(G.bravo,V);await S.bouton(D.continuer);break}
    Sons.bruit('rate',.55);rates++;S.texte(d*tr.vals.q+tr.vals.r==N&&tr.vals.r>=d&&G.rate_reste||G.rate,{...V,a:tr.vals.q,b:tr.vals.r});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// =============================================================================================== 2. les patrons
// Un patron : des rectangles [x, y, largeur, hauteur] posés à plat, le premier est le fond. Deux pièces qui se touchent par un bord sont cousues ;
// on plie chaque couture à angle droit, vers soi. Le pliage est fait deux fois : par le navigateur (ce que l'on voit) et par le calcul (ce que l'on juge).
const TOUCHE=([x,y,w,h],[X,Y,W,H])=>{const rec=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c)>1e-6,pres=(a,b)=>Math.abs(a-b)<1e-6;return pres(x+w,X)&&rec(y,y+h,Y,Y+H)?'e':pres(X+W,x)&&rec(y,y+h,Y,Y+H)?'o':pres(y+h,Y)&&rec(x,x+w,X,X+W)?'s':pres(Y+H,y)&&rec(x,x+w,X,X+W)?'n':null};
// qui est cousu à qui, en partant du fond ; impose[j] = i : la pièce j ne tient qu'à la pièce i
function arbre(R,impose={}){const par={0:null},file=[0];while(file.length){const i=file.shift();R.forEach((q,j)=>{if(j in par||(impose[j]!=null&&impose[j]!=i))return;const c=TOUCHE(R[i],q);if(c){par[j]=[i,c];file.push(j)}})}return par}
function plie(R,par){const CH=(c,[X,Y,W,H])=>c=='e'?P=>[X-P[2],P[1],P[0]-X]:c=='o'?P=>[X+W+P[2],P[1],X+W-P[0]]:c=='s'?P=>[P[0],Y-P[2],P[1]-Y]:P=>[P[0],Y+H+P[2],Y+H-P[1]],T=[];
  const tr=j=>T[j]??=par[j]?(f=>(g=>P=>g(f(P)))(tr(par[j][0])))(CH(par[j][1],R[j])):P=>P;
  return R.map((q,j)=>j in par?[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>tr(j)([q[0]+a*q[2],q[1]+b*q[3],0]).map(u=>Math.round(u*1e4)/1e4)):null)}
// fermé : six faces, huit sommets, chaque arête à deux faces. mal : les pièces en double, celles qui bâillent
export function juger(R,par){const F=plie(R,par),cle=p=>p.join(','),A=new Map(),ar=(a,b)=>[cle(a),cle(b)].sort().join('|'),mal=new Set();
  F.forEach((f,j)=>{if(!f)return mal.add(j);for(let k=0;k<4;k++){const a=ar(f[k],f[(k+1)%4]);A.set(a,[...(A.get(a)||[]),j])}});
  const coins=F.map(f=>f&&f.map(cle).sort().join(' '));coins.forEach((c,j)=>{if(c&&coins.indexOf(c)!=j){mal.add(j);mal.add(coins.indexOf(c))}});
  F.forEach((f,j)=>{if(!f)return;let libres=0;for(let k=0;k<4;k++)if(A.get(ar(f[k],f[(k+1)%4])).length==1)libres++;if(libres>=2)mal.add(j)});
  return{ok:R.length==6&&[...A.values()].every(L=>L.length==2)&&new Set(F.flat().map(cle)).size==8,mal:[...mal]}}
function patron(R,{u=16,impose={},mesures=null,unite=''}={}){const par=arbre(R,impose),W=Math.max(...R.map(q=>q[0]+q[2])),H=Math.max(...R.map(q=>q[1]+q[3])),f0=R[0];
  const sc=el(`<div class="scene3"><div class="net3"></div></div>`),net=sc.firstChild;sc.style.width=W*u+'px';sc.style.height=H*u+'px';net.style.transformOrigin=`${(f0[0]+f0[2]/2)*u}px ${(f0[1]+f0[3]/2)*u}px`;
  sc.style.setProperty('--dx',(W/2-f0[0]-f0[2]/2)*u+'px');sc.style.setProperty('--dy',(H/2-f0[1]-f0[3]/2)*u+'px');
  const F=R.map((q,j)=>{const d=el(`<div class="face3"></div>`);d.style.width=q[2]*u+'px';d.style.height=q[3]*u+'px';d.style.backgroundPosition=`${-q[0]*u}px ${-q[1]*u}px`;return d});
  R.forEach((q,j)=>{const p=par[j],m=p?R[p[0]]:[0,0];F[j].style.left=(q[0]-m[0])*u+'px';F[j].style.top=(q[1]-m[1])*u+'px';if(p)F[j].classList.add('c_'+p[1]);else if(p===undefined)F[j].classList.add('seule3');(p?F[p[0]]:net).append(F[j])});
  if(mesures){const[a,b,c]=mesures,m=(j,cl,v)=>F[j]?.append(el(`<b class="mes3 ${cl}">${v}${unite?' '+unite:''}</b>`));m(0,'m_n',a);m(0,'m_o',b);m(1,'m_n',c)}
  const o={e:sc,net,F,par,R,u,plier:(on=true,ms=1500)=>animer(ms,t=>sc.style.setProperty('--pli',on?doux(t):1-doux(t))),juger:()=>juger(R,par),
    montrer(){const J=o.juger();sc.classList.add(J.ok?'clos3':'ouvert3');for(const j of J.mal)F[j].classList.add('mal3');return J},paires(){[[0,3],[1,2],[4,5]].forEach((P,k)=>P.forEach(j=>F[j]?.classList.add('paire'+k)))}};return o}
// la place qu'on a pour dessiner, à gauche du panneau
const place=()=>[Ecran.l*(Ecran.telephone?.5:.55),Ecran.h*(Ecran.telephone?.64:.68)];
const croix=(a,b,c)=>[[c,c,a,b],[0,c,c,b],[c+a,c,c,b],[c+a+c,c,a,b],[c,0,a,c],[c,c+b,a,c]];
export async function voir(D){const G=D.voir,S=cote({titre:D.titre,classe:'bache4',seul:true}),[a,b,c]=G.patron,R=croix(a,b,c),[L,H]=place(),N=patron(R,{u:Math.floor(Math.min(L/14,H/(c+b+c+1.5))),mesures:G.patron,unite:D.dm});
  const z=el('<div class="etabli3"></div>');z.append(N.e);S.q('.cote4').prepend(z);S.texte(G.texte);essai({genre:'voir',resoudre:()=>S.q('.go')?.click(),rater:()=>S.q('.go')?.click()});
  await S.attente(D.plier);Sons.bruit('page',.4);await N.plier(true);Sons.bruit('verrou',.35,1.5);N.paires();S.texte(G.vu);await S.bouton(D.continuer);S.fermer()}
export async function morceaux(D){const G=D.choix,S=cote({titre:D.titre,classe:'bache4',seul:true}),z=el('<div class="etabli3 trio3"></div>'),B=el('<div class="donnees5"></div>');S.q('.cote4').prepend(z);S.ici.append(B);let rates=0;
  for(let i=0;;i++){const c=G.patrons[i%G.patrons.length],[a,b,cc]=c.dim,V={a,b,c:cc},M=melanger(c.morceaux),[L,H]=place(),W=Math.max(...M.flatMap(m=>m.faces.map(q=>q[0]+q[2]))),Hm=Math.max(...M.flatMap(m=>m.faces.map(q=>q[1]+q[3])));
    const u2=Math.min(L/(2*W+3),H/(2*Hm+4)),u3=Math.min(L/(3*W+5),H/(Hm+2)),deux=u2>u3,u=Math.max(7,Math.floor(Math.max(u2,u3)));z.classList.toggle('duo3',deux);let choix=null;z.innerHTML='';z.classList.remove('fige');B.innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
    const N=M.map((m,k)=>{const n=patron(m.faces,{u,mesures:c.dim,unite:''}),b=el(`<button class="morceau3" aria-label="Morceau ${k+1}"></button>`);b.append(n.e);z.append(b);b.onclick=()=>{if(z.classList.contains('fige'))return;choix=k;Sons.bruit('clic',.35);[...z.children].forEach((q,j)=>q.classList.toggle('choisi',j==k));S.q('.go').disabled=false};return n});
    const att=S.attente(D.choisir);S.q('.go').disabled=true;const bon=M.findIndex(m=>m.genre=='bon');
    essai({genre:'morceaux',resoudre:()=>{z.children[bon].click();S.q('.go').click()},rater:()=>{z.children[(bon+1)%3].click();S.q('.go').click()}});
    await att;z.classList.add('fige');S.indices([]);Sons.bruit('page',.4);await N[choix].plier(true);const J=N[choix].montrer(),g=M[choix].genre;Sons.bruit(J.ok?'juste':'rate',.55);
    if(J.ok){S.texte(G.bravo,V);await S.bouton(D.continuer);break}rates++;S.texte(G[g],V);await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// la pièce cousue au bord « cote » de la face i : on la tourne si l'un de ses côtés fait la longueur du bord
const coudre=(F,i,cote,[l,t])=>{const[x,y,w,h]=F[i];if('ns'.includes(cote)){if(l!=w&&t==w)[l,t]=[t,l];return[x+(w-l)/2,cote=='n'?y-t:y+h,l,t]}if(t!=h&&l==h)[l,t]=[t,l];return[cote=='o'?x-l:x+w,y+(h-t)/2,l,t]};
export async function couture(D){const G=D.face,S=cote({titre:D.titre,classe:'bache4',seul:true}),z=el('<div class="etabli3"></div>'),B=el('<div class="face_b"><div class="donnees5"></div><div class="bouts3"></div></div>'),rack=B.querySelector('.bouts3');S.q('.cote4').prepend(z);S.ici.append(B);let rates=0;
  for(let i=0;;i++){const c=G.patrons[i%G.patrons.length],[a,b,cc]=c.dim,V={a,b,c:cc},[L,H]=place(),ordre=melanger([0,1,2]);let piece=null,ou=null,main=null,N=null,fige=false;
    // on laisse de la place autour du patron : la pièce peut se coudre en haut, en bas, au bout
    const m=Math.max(a,b,cc),dec=[0,m],F0=c.faces.map(q=>[q[0]+dec[0],q[1]+dec[1]-cc,q[2],q[3]]),W=Math.max(...F0.map(q=>q[0]+q[2]))+m,Hh=Math.max(...F0.map(q=>q[1]+q[3]))+m,u=Math.max(8,Math.floor(Math.min(L/W,H/Hh)));
    B.querySelector('.donnees5').innerHTML=liste(G.donnees,V);S.texte(G.texte,V);S.indices(G.indices,V);
    const dessiner=()=>{z.innerHTML='';const R=piece!=null&&ou!=null?[...F0,coudre(F0,...c.coutures[ou],c.pieces[piece])]:F0;N=patron(R,{u,impose:R.length==6?{5:c.coutures[ou][0]}:{},mesures:c.dim,unite:D.dm});N.e.style.width=W*u+'px';N.e.style.height=Hh*u+'px';N.e.style.setProperty('--dx',(W/2-F0[0][0]-F0[0][2]/2)*u+'px');N.e.style.setProperty('--dy',(Hh/2-F0[0][1]-F0[0][3]/2)*u+'px');z.append(N.e);
      if(R.length==6){N.F[5].classList.add('neuve3');N.F[5].onclick=()=>{if(fige)return;ou=null;Sons.bruit('objet',.3,.9);dessiner()}}
      c.coutures.forEach(([j,ct],k)=>{const[x,y,w,h]=F0[j],p=ct=='n'?[x+w/2,y]:ct=='s'?[x+w/2,y+h]:ct=='o'?[x,y+h/2]:[x+w,y+h/2],t=el(`<button class="agrafe3 a_${ct}" aria-label="Une couture"></button>`);t.style.left=p[0]*u+'px';t.style.top=p[1]*u+'px';t.dataset.k=k;t.hidden=ou!=null;
        t.onclick=()=>{if(fige||main==null)return;poser(main,k)};N.net.append(t)});
      for(const q of rack.children){q.classList.toggle('prise',main==+q.dataset.k&&ou==null);q.classList.toggle('parti',piece==+q.dataset.k&&ou!=null)}const g=S.q('.go');if(g)g.disabled=ou==null};
    const poser=(k,t)=>{piece=k;ou=t;main=null;Sons.bruit('objet',.4,1.2);dessiner()};
    rack.innerHTML='';for(const k of ordre){const[l,h]=c.pieces[k],q=el(`<button class="bout3" data-k="${k}"><i style="width:${l*u*.62}px;height:${h*u*.62}px"></i><span>${UI.remplir(G.pieces,{l,h})} ${D.dm}</span></button>`);
      UI.glisser(q,{cibles:()=>fige?[]:[...z.querySelectorAll('.agrafe3:not([hidden])')],pose:(_,t)=>poser(k,+t.dataset.k),touche:()=>{if(fige)return;if(ou!=null){ou=null;piece=null}main=main==k?null:k;Sons.bruit('clic',.3);dessiner()}});rack.append(q)}
    const att=S.attente(D.plier);dessiner();
    essai({genre:'couture',resoudre:()=>{poser(0,0);S.q('.go').click()},rater:()=>{poser(0,3);S.q('.go').click()}});
    await att;fige=true;S.indices([]);for(const t of z.querySelectorAll('.agrafe3'))t.hidden=true;Sons.bruit('page',.4);await N.plier(true);const J=N.montrer();Sons.bruit(J.ok?'juste':'rate',.55);
    if(J.ok){N.paires();S.texte(G.bravo,V);await S.bouton(D.continuer);break}rates++;const[l,h]=c.pieces[piece];S.texte(piece==0?G.place:G.piece,{...V,l,h});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// Le cylindre : une bande de petites lames cousues bord à bord ; chacune tourne d'un vingt-quatrième de tour. Trop courte, il reste une fente ; trop longue, elle se recouvre.
function rouleau(d,h,x,u){const LAMES=24,juste=Math.round(3.14*d*10)/10,n=x==null?LAMES:Math.max(5,Math.min(40,Math.round(LAMES*x/juste))),w=Math.PI*d*u/LAMES,Dp=d*u,Hp=h*u;
  const sc=el(`<div class="scene3 cyl3"><div class="net3"></div></div>`),net=sc.firstChild;sc.style.width=(LAMES*w+Dp)+'px';sc.style.height=(Hp+2*Dp)+'px';net.style.transformOrigin=`${Dp/2+w/2}px ${Dp+Hp/2}px`;sc.style.setProperty('--dx',(LAMES*w/2-w/2)+'px');sc.style.setProperty('--dy','0px');
  let p=net;for(let k=0;k<n;k++){const l=el(`<div class="lame3${k>=LAMES?' deborde3':''}"></div>`);l.style.width=w+.6+'px';l.style.height=Hp+'px';l.style.left=(k?w:Dp/2)+'px';l.style.top=(k?0:Dp)+'px';l.style.backgroundPosition=`${-k*w}px 0`;p.append(l);p=l;
    if(!k)for(const s of['n','s']){const q=el(`<div class="disque3 d_${s}"></div>`);q.style.width=q.style.height=Dp+'px';q.style.left=(w-Dp)/2+'px';q.style.top=(s=='n'?-Dp:Hp)+'px';l.append(q)}}
  return{e:sc,net,n,juste,plier:(ms=2200)=>animer(ms,t=>sc.style.setProperty('--pli',doux(t)))}}
// D'abord on déroule une housse et l'on suit le fil rouge ; on reporte le diamètre le long du rectangle ; alors seulement on calcule. monde(quoi) : « housse » quand le tambour est couvert
export async function tambour(D,monde){const G=D.tambour,S=cote({titre:D.titre,classe:'bache4',seul:true}),z=el('<div class="etabli3"></div>'),B=el('<div class="face_b"></div>');S.q('.cote4').prepend(z);S.ici.append(B);let rates=0;
  const cas=i=>{const[d,h]=G.cas[i%G.cas.length],Lj=Math.round(3.14*d*10)/10,[L,H]=place();return{d,h,Lj,u:Math.min(L/(3.6*d),H/(h+2*d+8)),V:{d,h,L:fr(Lj)}}};
  const mettre=({d,h,u},x,long)=>{z.innerHTML='';const R=rouleau(d,h,x,u);R.net.classList.add('fil3');z.append(R.e);R.net.append(el(`<b class="mes3 c_long" style="left:${d*u/2}px;top:${d*u+h*u+4}px;width:${Math.PI*d*u}px">${long}</b>`),el(`<b class="mes3 c_haut" style="left:${d*u/2-6}px;top:${d*u}px;height:${h*u}px">${h} ${D.cm}</b>`),el(`<b class="mes3 c_dia" style="left:${d*u/2+Math.PI*d*u/48}px;top:${d*u/2}px">⟷ ${d} ${D.cm}</b>`));return R};
  // le diamètre reporté le long du bord rouge : trois fois, et un petit bout
  const reporter=async({d,h,u},R)=>{for(let k=0;k<4;k++){const w=k<3?d*u:(Math.PI-3)*d*u;R.net.append(el(`<b class="report3${k<3?'':' bout3'}" style="left:${d*u/2+k*d*u}px;top:${d*u+h*u}px;width:${w}px">${k<3?`${k+1}`:''}</b>`));Sons.bruit('objet',.35,1+k*.12);await animer(420,()=>{})}};
  // --- 1. la housse se déroule ---
  let C=cas(0),R=mettre(C,C.Lj,'?');R.e.style.setProperty('--pli',1);S.texte(G.voir,C.V);await S.bouton(G.derouler);Sons.bruit('page',.4);await animer(2200,t=>R.e.style.setProperty('--pli',1-doux(t)));
  // --- 2. à quoi le grand bord est-il égal ? ---
  S.texte(G.bord,C.V);{const w=el('<div class="phrases5"></div>');B.append(w);await new Promise(r=>{for(const q of melanger(G.phrases)){const b=el(`<button class="simple">${q.t}</button>`);b.onclick=()=>{Sons.bruit(q.ok?'juste':'rate',.5);if(q.ok)return r();rates++;b.disabled=true;S.texte(q.non,C.V)};q.ok?w.ok=b:w.non=b;w.append(b)}essai({genre:'choix',b:w.ok,resoudre:()=>w.ok.click(),rater:()=>w.non.click()})});w.remove()}
  S.texte(G.bord_ok,C.V);await S.bouton(G.reporter);await reporter(C,R);S.texte(G.fois,C.V);await S.bouton(D.continuer);
  // --- 3. le tambour à couvrir ---
  for(let i=0;;i++){C=cas(i);const{V,Lj,d,h}=C;R=mettre(C,null,`? ${D.cm}`);R.net.append(...[0,1,2,3].map(k=>el(`<b class="report3${k<3?'':' bout3'}" style="left:${d*C.u*(k+.5)}px;top:${(d+h)*C.u}px;width:${(k<3?1:Math.PI-3)*d*C.u}px">${k<3?k+1:''}</b>`)));S.texte(G.texte,V);S.indices(G.indices,V);
    const P=pave({max:5,unite:D.cm,virgule:true});B.append(P.e);S.calculette();const att=S.attente(G.enrouler),g=S.q('.go');g.disabled=true;P.change=v=>g.disabled=v==null||v<=0;
    essai({genre:'tambour',resoudre:()=>{P.poser(Lj);g.click()},rater:()=>{P.poser(d*2);g.click()}});
    await att;P.e.remove();S.indices([]);const x=P.v,ok=Math.abs(x-Lj)<=.6;R=mettre(C,x,`${fr(x)} ${D.cm}`);for(const m of R.net.querySelectorAll('.mes3'))m.classList.add('fond3');Sons.bruit('page',.4);await R.plier();R.e.classList.add(ok?'clos3':'ouvert3');Sons.bruit(ok?'juste':'rate',.55);
    // le diamètre donné tel quel, le diamètre pris pour un rayon, la longueur du tambour à la place du tour
    if(ok){await monde?.('housse');S.texte(G.bravo,V);await S.bouton(D.continuer);break}rates++;S.texte(x==d&&G.diametre||x==3*d&&G.trois||Math.abs(x-2*Lj)<=.6&&G.double||x==h&&G.hauteur||(x<Lj?G.court:G.long),{...V,x:fr(x),e:fr(Math.abs(x-Lj))});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
// =============================================================================================== 3. le carnet de la pisteuse
const carnet=(D,classe='')=>{const S=cote({titre:D.titre,classe:'carnet4 '+classe}),B=el('<div class="carnet_b"></div>');S.ici.append(B);return[S,B]};
export async function somme(D){const G=D.somme,[S,B]=carnet(D),n=G.nombre,C=chiffres(n);B.innerHTML=`<div class="gros4">${C.map(c=>`<button class="chiffre4">${c}</button>`).join('')}</div><p class="calcul4"></p>`;S.texte(G.texte);const pris=[],out=B.querySelector('.calcul4');
  await new Promise(fini=>{for(const b of B.querySelectorAll('.chiffre4'))b.onclick=()=>{if(b.classList.contains('pris'))return;b.classList.add('pris');pris.push(+b.textContent);Sons.bruit('objet',.35,1+pris.length*.15);out.innerHTML=pris.join(' + ')+(pris.length==C.length?` = <b>${total(n)}</b>`:' + …');if(pris.length==C.length)fini()};
    const tous=()=>B.querySelectorAll('.chiffre4:not(.pris)').forEach(b=>b.click());essai({genre:'somme',resoudre:tous,rater:tous})});
  Sons.bruit('juste',.45);S.texte(G.vu);await S.bouton(D.continuer);S.fermer()}
// des numéros à ranger de chaque côté : glisser, ou toucher le numéro puis le côté
export async function tri(D){const G=D.tri,[S,B]=carnet(D,'tri4');let rates=0;
  for(let i=0;;i++){const c=G.cas[i%G.cas.length],ou={};let main=null;B.innerHTML=`<div class="cotes4"><div class="zone4 sure" data-z="1"><h3>${D.sure}</h3></div><div class="zone4 molle" data-z="0"><h3>${D.molle}</h3></div></div><div class="numeros4"></div>`;B.classList.remove('fige');S.texte(G.texte);S.indices(G.indices);
    const Z=[...B.querySelectorAll('.zone4')],rack=B.querySelector('.numeros4'),go=()=>S.q('.go'),mettre=(n,z)=>{ou[n]=+z.dataset.z;z.append(J[n]);main=null;for(const q of Object.values(J))q.classList.remove('prise');Sons.bruit('objet',.35,1.2);if(go())go().disabled=Object.keys(ou).length<c.length};
    const J={};for(const n of c){const b=el(`<button class="planche4">${mille(n)}</button>`);J[n]=b;UI.glisser(b,{cibles:()=>B.classList.contains('fige')?[]:Z,pose:(_,z)=>mettre(n,z),touche:()=>{if(B.classList.contains('fige'))return;main=main==n?null:n;for(const k in J)J[k].classList.toggle('prise',+k==main);Sons.bruit('clic',.3)}});rack.append(b)}
    for(const z of Z)z.onclick=e=>{if(main!=null&&!B.classList.contains('fige')&&!e.target.closest('.planche4'))mettre(main,z)};
    const att=S.attente(D.verifier);go().disabled=true;essai({genre:'tri',resoudre:()=>{for(const n of c)mettre(n,Z[n%3==0?0:1]);go().click()},rater:()=>{for(const n of c)mettre(n,Z[0]);go().click()}});
    // le critère de 3 lu sur le dernier chiffre : un numéro qui finit par 3, 6 ou 9, rangé « multiple de 3 » alors qu'il ne l'est pas
    await att;B.classList.add('fige');S.indices([]);const piege=c.find(n=>n%3&&ou[n]==1&&[3,6,9].includes(n%10)),faux=piege??c.find(n=>(n%3==0)!=(ou[n]==1));for(const n of c)J[n].classList.add((n%3==0)==(ou[n]==1)?'juste4':'faux4');
    if(faux==null){Sons.bruit('juste',.55);S.texte(G.bravo,{detail:c.filter(n=>n%3==0).map(detail).join(' ; ')+'.'});await S.bouton(D.continuer);break}
    Sons.bruit('rate',.55);rates++;S.texte(piege!=null&&G.rate_dernier||G.rate,{n:mille(faux),u:faux%10,s:chiffres(faux).join(' + '),t:total(faux),verdict:faux%3==0?G.oui:G.non});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
export async function neuf(D){const G=D.neuf,[S,B]=carnet(D,'tri4');let rates=0;
  for(let i=0;;i++){const c=G.cas[i%G.cas.length],pris=new Set();B.innerHTML=`<div class="numeros4 choix4">${c.map(n=>`<button class="planche4" data-n="${n}">${mille(n)}</button>`).join('')}</div>`;B.classList.remove('fige');S.texte(G.texte);S.indices(G.indices);const go=()=>S.q('.go');
    for(const b of B.querySelectorAll('.planche4'))b.onclick=()=>{if(B.classList.contains('fige'))return;const n=+b.dataset.n;pris.has(n)?pris.delete(n):pris.add(n);b.classList.toggle('prise',pris.has(n));Sons.bruit('clic',.3);go().disabled=!pris.size};
    const att=S.attente(D.verifier);go().disabled=true;const cl=n=>B.querySelector(`[data-n="${n}"]`).click();
    essai({genre:'neuf',resoudre:()=>{for(const n of c)if((n%9==0)!=pris.has(n))cl(n);go().click()},rater:()=>{for(const n of c)if((n%3==0)!=pris.has(n))cl(n);go().click()}});
    // un multiple de 3 pris pour un multiple de 9
    await att;B.classList.add('fige');S.indices([]);const piege=c.find(n=>n%9&&n%3==0&&pris.has(n)),faux=piege??c.find(n=>(n%9==0)!=pris.has(n));for(const b of B.querySelectorAll('.planche4')){const n=+b.dataset.n;b.classList.add((n%9==0)==pris.has(n)?'juste4':'faux4')}
    if(faux==null){Sons.bruit('juste',.55);S.texte(G.bravo,{detail:c.filter(n=>n%9==0).map(detail).join(' ; ')});await S.bouton(D.continuer);break}
    Sons.bruit('rate',.55);rates++;S.texte(piege!=null&&G.rate_trois||G.rate,{n:mille(faux),s:chiffres(faux).join(' + '),t:total(faux),verdict:faux%9==0?G.oui:G.non});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
const DIV=[2,3,5,9,10];
export async function tout(D){const G=D.tout,[S,B]=carnet(D,'tri4');let rates=0;
  for(let i=0;;i++){const n=G.cas[i%G.cas.length],pris=new Set(),V={n:mille(n),u:n%10,s:chiffres(n).join(' + '),t:total(n)};B.innerHTML=`<div class="gros4 seul4b">${mille(n)}</div><div class="numeros4 choix4">${DIV.map(d=>`<button class="planche4 div4" data-n="${d}"><small>par</small> ${d}</button>`).join('')}</div>`;B.classList.remove('fige');S.texte(G.texte);S.indices(G.indices,V);const go=()=>S.q('.go');
    for(const b of B.querySelectorAll('.planche4'))b.onclick=()=>{if(B.classList.contains('fige'))return;const d=+b.dataset.n;pris.has(d)?pris.delete(d):pris.add(d);b.classList.toggle('prise',pris.has(d));Sons.bruit('clic',.3)};
    const att=S.attente(D.verifier),cl=d=>B.querySelector(`[data-n="${d}"]`).click();
    essai({genre:'tout',resoudre:()=>{for(const d of DIV)if((n%d==0)!=pris.has(d))cl(d);go().click()},rater:()=>{for(const d of DIV)if((d==2)!=pris.has(d))cl(d);if(n%2==0&&DIV.every(d=>d==2||n%d))cl(3);go().click()}});
    await att;B.classList.add('fige');S.indices([]);const ok=DIV.every(d=>(n%d==0)==pris.has(d));for(const b of B.querySelectorAll('.planche4')){const d=+b.dataset.n;b.classList.add((n%d==0)==pris.has(d)?'juste4':'faux4')}
    if(ok){Sons.bruit('juste',.55);S.texte(G.bravo,V);await S.bouton(D.continuer);break}
    // multiple de 3 coché « par 9 » ; finit par 5 coché « par 10 » ; multiple de 9 sans cocher « par 3 »
    Sons.bruit('rate',.55);rates++;const dt=DIV.map(d=>UI.remplir(n%d==0?G.oui:G.non,{d})).join(', ');S.texte(n%9&&n%3==0&&pris.has(9)&&G.rate_neuf||n%10==5&&pris.has(10)&&G.rate_dix||n%9==0&&pris.has(9)&&!pris.has(3)&&G.rate_trois||G.rate,{...V,detail:dt[0].toUpperCase()+dt.slice(1)+'.'});await S.bouton(D.refaire)}
  S.fermer();return{rates}}
