/* L'atelier de papier : les constructions (fiches n°1 et n°2). Options de construire() : voir LISEZMOI.md */
/* ───────── construire une image, puis plier ou tourner pour vérifier ─────────
   Avec quadrillage : on choisit un point, on touche un croisement.
   Sans quadrillage : pour chaque point, deux outils qui se suivent et arrivent seuls.
   1. l'équerre (tenue par l'axe) ou la règle (tenue par O) : on trace la droite.
   2. le compas : pointe, écartement, puis on tourne ; l'image est là où l'arc coupe la droite. */
const ang=v=>Math.atan2(v.y,v.x),dirA=a=>P(Math.cos(a),Math.sin(a)),dA=a=>Math.atan2(Math.sin(a),Math.cos(a)),mm=x=>Math.round(x*10)/10;
let nf=0;
function construire(o){
 const {W,H}=o,FEU='feu'+(++nf),centre=!o.axe,prime=n=>n+'′',src=n=>n.replace('′',''),libres=o.libres||[],noms=o.noms,images=noms.map(prime),ordre=[...libres,...images],M=.6,regle=!o.grille,RH=1.7,DEMI=centre||o.axe.d.x*o.axe.d.y?7.5:W/2-.15,EQ=3.7;
 const b=bloc({...o,haut:`<div class="points" role="group" aria-label="Point à placer"><span>Point à placer</span>${ordre.map(n=>`<button data-p="${n}" class="${images.includes(n)?'im':''}">${n}</button>`).join('')}</div>`});
 let pts={},passe=[],fini=false,occupe=false,choix=ordre[0],pos=null,mine=null,traits={},arcs={},comp=null,g=null;
 for(const k in o.donnes||{})pts[k]=P(...o.donnes[k]);const depart={...pts};
 b.scene.style.setProperty('--r',W/H);
 b.scene.innerHTML=`<div class="feuille"><svg class="saisie" viewBox="0 0 ${W} ${H}" role="application" aria-label="Feuille de construction"></svg></div>`;
 const svg=$('svg',b.scene),px=k=>k*W/(svg.getBoundingClientRect().width||600),tact=matchMedia('(pointer:coarse)').matches;
 const im=(p,q=pts)=>{if(centre)return P(2*q.O.x-p.x,2*q.O.y-p.y);const h=pied(p,o.axe.a,o.axe.d);return P(2*h.x-p.x,2*h.y-p.y)};
 const dans=(p,m=M)=>p.x>=m-1e-6&&p.x<=W-m+1e-6&&p.y>=m-1e-6&&p.y<=H-m+1e-6;
 const prets=()=>!libres.some(n=>!pts[n]),manque=()=>ordre.find(n=>!pts[n]);
 const loin=p=>ds(p,centre?pts.O:pied(p,o.axe.a,o.axe.d));
 /* un point libre n'est accepté que si son symétrique tient aussi sur la feuille */
 const refus=(n,p)=>{if(images.includes(n))return dans(p,.3)?'':`${n} doit rester sur la feuille.`;
  if(n==='O')return p.x<W*.36||p.x>W*.64||p.y<H*.36||p.y>H*.64?'O est trop près du bord : le symétrique ne tiendrait pas sur la feuille.':noms.some(k=>pts[k]&&!dans(P(2*p.x-pts[k].x,2*p.y-pts[k].y)))?'À cet endroit, le symétrique du triangle sortirait de la feuille.':'';
  if(!dans(p)||!dans(im(p)))return`Ici, le symétrique de ${n} sortirait de la feuille. Rapproche ${n} de ${centre?'O':'l\'axe'}.`;
  return loin(p)<1.2?`${n} est trop près de ${centre?'O':'l\'axe'}. Éloigne-le un peu.`:''};
 const rect=(x,y,X,Y)=>[P(x,y),P(X,y),P(X,Y),P(x,Y)];
 const coupe=(L,C)=>{const s=Math.sign(C.reduce((t,p,i)=>{const q=C[(i+1)%C.length];return t+p.x*q.y-q.x*p.y},0));C.forEach((p,i)=>{const v=moins(C[(i+1)%C.length],p),f=q=>s*(v.x*(q.y-p.y)-v.y*(q.x-p.x)),N=[];L.forEach((q,j)=>{const r=L[(j+1)%L.length],a=f(q),z=f(r);if(a>=0)N.push(q);if(a*z<0)N.push(plus(q,fois(moins(r,q),a/(a-z))))});L=N});return L};
 const zone=()=>{if(!regle||fini||occupe||!libres.includes(choix)||(centre&&choix!=='O'&&!pts.O))return'';const F=rect(M,M,W-M,H-M),L=choix==='O'?rect(W*.36,H*.36,W*.64,H*.64):coupe(F,F.map(p=>im(p)));if(choix!=='O'&&!centre&&!(o.axe.d.x*o.axe.d.y))return'';
  return`<path d="M${L.map(p=>r2(p.x)+' '+r2(p.y)).join('L')}Z" fill="#ffc42e24" stroke="#b98200" stroke-width="${px(2)}" stroke-dasharray="${px(8)} ${px(6)}" stroke-linejoin="round"/>`};
 const photo=()=>JSON.stringify({pts,choix,pos,traits,arcs,comp}),garde=(a=photo())=>{passe.push(a);if(passe.length>90)passe.shift()},reprend=a=>{({pts,choix,pos,traits,arcs,comp}=JSON.parse(a));mine=null;if(pos!==null)accroche()};
 const source=()=>src(choix),centreDe=p=>centre?pts.O:pied(p,o.axe.a,o.axe.d);

 /* la feuille */
 const grille=()=>{if(!o.grille)return'';let g='';for(let x=0;x<=W;x++)g+=`M${x} 0V${H}`;for(let y=0;y<=H;y++)g+=`M0 ${y}H${W}`;return`<path d="${g}" stroke="#b9d3cb" stroke-width=".035"/>`};
 const arc=(t,c,w)=>{if(Math.abs(t.s)>=6.28)return`<circle cx="${r2(t.x)}" cy="${r2(t.y)}" r="${r2(t.r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;const f=a=>`${r2(t.x+t.r*Math.cos(a))} ${r2(t.y+t.r*Math.sin(a))}`;return`<path d="M${f(t.a0)}A${r2(t.r)} ${r2(t.r)} 0 ${t.s>Math.PI?1:0} 1 ${f(t.a0+t.s)}" fill="none" stroke="${c}" stroke-width="${w}"/>`};
 const figure=(L,c)=>{const q=L.map(n=>pts[n]);if(q.some(p=>!p)||q.length<2)return'';return`<path d="M${q.map(p=>r2(p.x)+' '+r2(p.y)).join('L')}${q.length>2?'Z':''}" fill="${q.length>2?c+'30':'none'}" stroke="${c}" stroke-width=".09" stroke-linejoin="round"/>`};
 const coin=(n,L)=>{const q=L.map(k=>pts[k]).filter(Boolean),g=fois(q.reduce(plus,P(0,0)),1/q.length),p=pts[n],v=q.length>1&&ds(p,g)>.1?un(moins(p,g)):P(.6,-.8);const e=P(p.x+v.x*.62,p.y+v.y*.62);if(e.x<.32||e.x>W-.32)v.x*=-1;if(e.y<.35||e.y>H-.35)v.y*=-1;return[v.x*.62,v.y*.62]};
 const dessin=()=>{let g=grille()+zone();
  if(!centre)g+=seg(plus(o.axe.a,fois(o.axe.d,-30)),plus(o.axe.a,fois(o.axe.d,30)),ENCRE,.09);
  if(regle&&!fini)for(const n of noms){if(traits[n]){const h=centreDe(pts[n]),v=un(moins(pts[n],h));g+=seg(plus(h,fois(v,30)),plus(h,fois(v,-30)),'#4c6a63',.05);if(!centre){const e=un(o.axe.d);g+=`<path d="M${r2(h.x+v.x*.3)} ${r2(h.y+v.y*.3)}l${r2(e.x*.3)} ${r2(e.y*.3)}l${r2(-v.x*.3)} ${r2(-v.y*.3)}" fill="none" stroke="#4c6a63" stroke-width=".05"/>`}}if(arcs[n])g+=arc(arcs[n],'#4c6a63',.06)}
  g+=figure(noms,COR)+figure(images,BLEU);
  if(fini)noms.forEach((n,k0)=>{const p=pts[n],q=pts[prime(n)],m=centre?pts.O:pied(p,o.axe.a,o.axe.d);if(ds(p,q)<.1)return;const u=un(moins(q,p)),v=nor(u),i=k0+1;g+=seg(p,q,ENCRE,.04,'stroke-dasharray=".16 .12"');
    for(const e of[fois(plus(p,m),.5),fois(plus(q,m),.5)])for(let k=0;k<i;k++){const c=plus(e,fois(u,(k-(i-1)/2)*.16));g+=seg(plus(c,fois(v,.2)),plus(c,fois(v,-.2)),ENCRE,.06)}
    if(!centre){const h=un(o.axe.d);g+=`<path d="M${r2(m.x+u.x*.3)} ${r2(m.y+u.y*.3)}l${r2(h.x*.3)} ${r2(h.y*.3)}l${r2(-u.x*.3)} ${r2(-u.y*.3)}" fill="none" stroke="${ENCRE}" stroke-width=".05"/>`}});
  for(const[L,c]of[[noms,COR],[images,BLEU]])for(const n of L)if(pts[n]){const act=outil()==='equerre'&&mine!==null&&n===source();let v=act?0:coin(n,L);if(act){const{u,n:m}=R(),w=plus(fois(m,-.5),fois(u,.52*Math.sign(xDe(pts[src(choix)]))));v=[w.x,w.y]}g+=croix(pts[n],c)+txt(pts[n],n,c,...v)}
  if(centre&&pts.O)g+=`<circle cx="${pts.O.x}" cy="${pts.O.y}" r=".14" fill="${ENCRE}"/>`+txt(pts.O,'O',ENCRE,.05,.55);
  return g};

 /* outil de tracé : pos = place le long de l'axe, ou angle autour de O ; mine = place du crayon sur le bord */
 const R=()=>{if(centre){const u=dirA(pos);return{O:pts.O,u,n:nor(u)}}const d=un(o.axe.d),O=plus(o.axe.a,fois(d,pos)),s=source(),u=pts[s]?un(moins(pts[s],centreDe(pts[s]))):nor(d);let n=d.y>0?d:fois(d,-1);if(!dans(plus(O,fois(n,EQ*.62)),.05))n=fois(n,-1);return{O,u,n}};
 const xDe=p=>pt(moins(p,R().O),R().u),surBord=p=>Math.abs(pt(moins(p,R().O),R().n))<.02;
 const cible=n=>centre?ang(moins(pts[n],pts.O)):pt(moins(pts[n],o.axe.a),un(o.axe.d));
 const outil=()=>regle&&prets()&&!fini&&!occupe&&images.includes(choix)&&!pts[choix]?traits[source()]?'compas':'equerre':'';
 const accroche=()=>{mine=outil()==='equerre'&&surBord(pts[source()])?xDe(pts[source()]):null};
 /* au départ, l'outil attend là où il ne touche aucun point */
 const range=()=>{let m=-1;const n=48;for(let i=0;i<n;i++){const v=centre?i/n*Math.PI:-14+i*28/n;if(!centre&&!dans(plus(o.axe.a,fois(un(o.axe.d),v)),1.2))continue;const e=Math.min(...noms.map(k=>centre?Math.abs(Math.sin(v-cible(k))):Math.abs(v-cible(k))));if(e>m+1e-6){m=e;pos=v}}mine=null};
 const axeCrayon=()=>{const{u,n}=R(),x0=xDe(pts[source()]);return un(plus(fois(n,-1),fois(u,.45*(x0<0?1:-1))))};
 const poly=l=>l.map(p=>r2(p.x)+' '+r2(p.y)).join('L');
 const FL={va:'<path d="M12 3v18M7.5 7.5L12 3l4.5 4.5M7.5 16.5L12 21l4.5-4.5"/>',tourne:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 3.5v5h-5"/>',bouge:'<path d="M12 2v20M2 12h20M12 2L9 5M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/>'};
 const bouton=(c,i,f,r=Math.min(.5,px(17)),a=0)=>`<circle cx="${r2(c.x)}" cy="${r2(c.y)}" r="${r2(r)}" fill="${f}" stroke="#fff" stroke-width="${px(2)}"/><g transform="translate(${r2(c.x)} ${r2(c.y)}) rotate(${r2(a)}) scale(${r2(r*1.25/24)}) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${FL[i]}</g>`;
 const dessineTrace=()=>{const{O,u,n}=R(),L=(x,y)=>plus(O,plus(fois(u,x),fois(n,y))),ok=mine!==null,vert='#0a7a4b';let g=`<g clip-path="url(#${FEU})">`;
  if(centre){g+=`<path d="M${poly([L(-DEMI,0),L(DEMI,0),L(DEMI,RH*.75),L(-DEMI,RH*.75)])}Z" fill="#ffe6a6d9" stroke="#a86400" stroke-width="${px(1.5)}"/>`+seg(L(-DEMI,RH*.17),L(DEMI,RH*.17),'#c98a2b',px(1))+seg(L(-DEMI,0),L(DEMI,0),ok?vert:'#a86400',px(ok?4:2.5));for(const x of[-2.5,2.5])g+=bouton(L(x,RH*.44),'tourne','#a86400')}
  else{const k=DEMI,T=.26,q=T*k*1.02,w=T*EQ;g+=`<path fill-rule="evenodd" d="M${poly([L(0,0),L(k,0),L(0,EQ)])}ZM${poly([L(q*.62,w),L(k*.6,w),L(q*.62,EQ*.66)])}Z" fill="#a5def5b8" stroke="#0e7490" stroke-width="${px(1.6)}" stroke-linejoin="round"/><path d="M${poly([L(.42,0),L(.42,.42),L(0,.42)])}" fill="none" stroke="#0b4f5f" stroke-width="${px(2)}"/>`+seg(L(0,0),L(0,EQ),'#0e7490',px(3))+seg(L(0,0),L(k,0),ok?vert:'#0e7490',px(ok?4:2.5))+bouton(L(Math.max(.62,px(21)),EQ*.46),'va','#0e7490',undefined,Math.atan2(o.axe.d.y,o.axe.d.x)*180/Math.PI-90)}
  g+='</g>';
  if(ok){const x0=xDe(pts[source()]),T=L(mine,0);if(Math.abs(mine-x0)>.05)g+=seg(L(x0,0),T,'#22332f',px(3),'stroke-linecap="round"');
   const v=axeCrayon(),q=nor(v),l=Math.max(1.9,px(84)),e=Math.max(.17,px(7.5)),C=(a,z)=>plus(T,plus(fois(v,a),fois(q,z))),b=(a,z,k,f)=>`<path d="M${poly([C(l*a,-e*k),C(l*z,-e*k),C(l*z,e*k),C(l*a,e*k)])}Z" fill="${f}"/>`;
   g+=`<g data-h="crayon">${b(.2,.86,1,'#e4472e')}${b(.2,.86,.35,'#ff7a5e')}<path d="M${poly([T,C(l*.2,-e),C(l*.2,e)])}Z" fill="#f2cf9b"/><path d="M${poly([T,C(l*.075,-e*.38),C(l*.075,e*.38)])}Z" fill="#22332f"/>${b(.86,.91,1,'#c9d3d0')}${b(.91,1,1,'#f5a3b0')}</g>`}
  return g};

 /* le compas : comp = {e: pointe, ecart ou tour ; x, y ; r, a ; c côté de la tête ; a0, cu, mn, mx} */
 const reperes=()=>{const L=Object.values(pts);if(!centre)for(const n of noms)if(traits[n])L.push(centreDe(pts[n]));return L};
 const sortCompas=()=>{const L=reperes(),r=2;let m=-1;for(let x=1.2;x<=W-1.2-r;x+=.4)for(let y=H*.62;y<=H-.7;y+=.4){const e=Math.min(...L.map(q=>Math.min(ds(q,P(x,y)),ds(q,P(x+r,y))+.3)));if(e>m){m=e;comp={e:'pointe',x:mm(x),y:mm(y),r,a:0,c:1}}}};
 const G=()=>{const C=P(comp.x,comp.y),u=dirA(comp.a),Q=plus(C,fois(u,comp.r)),l=Math.max(3.4,comp.r*.64),w=fois(P(u.y,-u.x),comp.c);return{C,Q,T:plus(fois(plus(C,Q),.5),fois(w,Math.sqrt(l*l-comp.r*comp.r/4)))}};
 const dessineCompas=()=>{const{C,Q,T}=G(),e=comp.e,vers=(a,z,k)=>plus(a,fois(un(moins(z,a)),k)),br=(a,z)=>seg(a,z,'#46525c',px(9),'stroke-linecap="round"')+seg(a,z,'#d5dde3',px(4),'stroke-linecap="round"'),R1=Math.min(.55,px(19)),d=Math.min(1.25,px(44));let g=`<g data-h="compas">`;
  if(e==='tour'){if(comp.mx-comp.mn>.01)g+=`<g clip-path="url(#${FEU})">${arc({x:C.x,y:C.y,r:comp.r,a0:comp.a0+comp.mn,s:Math.min(6.2832,comp.mx-comp.mn)},'#22332f',px(3))}</g>`}
  const p1=vers(C,T,.34),q1=vers(Q,T,.42),tete=vers(T,plus(T,moins(T,fois(plus(C,Q),.5))),.5);
  g+=br(p1,T)+br(vers(Q,T,.8),T)+seg(C,p1,'#46525c',px(3))+seg(vers(Q,T,.28),vers(Q,T,.95),'#e9a800',px(8))+`<path d="M${poly([Q,plus(vers(Q,T,.3),fois(nor(un(moins(T,Q))),px(4))),plus(vers(Q,T,.3),fois(nor(un(moins(T,Q))),-px(4)))])}Z" fill="#22332f"/>`+seg(T,tete,'#46525c',px(10),'stroke-linecap="round"')+`<circle cx="${r2(T.x)}" cy="${r2(T.y)}" r="${r2(px(9))}" fill="#46525c" stroke="#d5dde3" stroke-width="${px(2)}"/>`;
  g+=e==='pointe'?bouton(vers(C,T,d),'bouge','#c62828',R1):e==='ecart'?bouton(vers(Q,T,d),'bouge','#946200',R1):bouton(T,'tourne','#6d28d9',R1*1.1);
  const b=e==='pointe'?C:e==='ecart'?Q:null;if(b&&g0(b))g+=`<circle cx="${r2(b.x)}" cy="${r2(b.y)}" r="${r2(px(12))}" fill="none" stroke="#0a7a4b" stroke-width="${px(3)}"/>`;
  return g+'</g>'};
 /* la tête reste sur la feuille, donc toujours attrapable */
 const bascule=()=>{if(!comp)return;const h=p=>Math.max(0,.5-p.x,p.x-W+.5)+Math.max(0,.5-p.y,p.y-H+.5),a=h(G().T);if(a>0){comp.c*=-1;if(h(G().T)>=a)comp.c*=-1}};
 const g0=p=>reperes().find(q=>ds(q,p)<.02);
 /* le premier croisement de l'arc avec la droite, de l'autre côté de l'axe ou de O */
 const croise=()=>{const A=pts[source()],h=centreDe(A),v=un(moins(A,h)),c=P(comp.x,comp.y),f=pied(c,h,v),k=comp.r*comp.r-ds(f,c)**2;if(k<0)return null;let best=null;
  for(const X of[plus(f,fois(v,Math.sqrt(k))),plus(f,fois(v,-Math.sqrt(k)))]){if(pt(moins(X,h),v)>-.2)continue;const t=((ang(moins(X,c))-comp.a0)%6.2832+6.2832)%6.2832;for(const z of[t,t-6.2832])if(z<=comp.mx+.03&&z>=comp.mn-.03&&(!best||Math.abs(z)<Math.abs(best.z)))best={X,z}}return best};

 const ici=e=>{const r=svg.getBoundingClientRect();return P((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H)};

 const trace=()=>{const v=outil();if(v==='equerre'&&pos===null){range();accroche()}if(v==='compas'&&!comp)sortCompas();
  const s=src(choix),h=!fini&&!occupe&&images.includes(choix)&&pts[s]?`<circle cx="${pts[s].x}" cy="${pts[s].y}" r=".36" fill="none" stroke="#ffb300" stroke-width=".09"/>`:'';
  svg.innerHTML=`<defs><clipPath id="${FEU}"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#${FEU})">${dessin()}${h}</g>`+(v==='equerre'?dessineTrace():v==='compas'?dessineCompas():'');etat()};
 const quoi=n=>{const s=src(n);if(!images.includes(n))return o.invites?.[n]||`Place le point ${n}.`;if(!regle)return`Place ${n}, le symétrique de ${s}.`;if(pts[n])return`${n} est déjà placé. Touche encore ${n} pour le refaire.`;
  if(!traits[s])return mine===null?(centre?`Fais tourner la règle autour de O jusqu'à ${s}.`:`Glisse l'équerre le long de l'axe jusqu'à ${s}.`):centre?`La règle passe par ${s}. Trace la droite au crayon, au-delà de O.`:`L'équerre passe par ${s}. Trace la perpendiculaire au crayon, au-delà de l'axe.`;
  return{pointe:'Au compas : pose la pointe sur un point de la figure.',ecart:'Règle l\'écartement : amène la mine sur un autre point.',tour:'Fais tourner le compas pour reporter la distance.'}[comp?.e||'pointe']};
 const invite=()=>{if(!fini)b.dit(manque()?quoi(choix):centre?'Tout est placé. Fais tourner le calque pour vérifier.':'Tout est placé. Plie la feuille pour vérifier.')};
 const etat=()=>{b.s.querySelectorAll('[data-p]').forEach(x=>{const n=x.dataset.p;x.setAttribute('aria-pressed',n===choix&&!fini);x.classList.toggle('mis',!!pts[n]);x.disabled=fini||occupe||(images.includes(n)?!prets():n!=='O'&&libres.includes('O')&&!pts.O)});
  $('.verif',b.outils).disabled=!!manque()||occupe||fini;$('.annule',b.outils).disabled=!passe.length||occupe||fini;$('.zero',b.outils).disabled=occupe||!(passe.length||fini)};
 const choisit=n=>{if(n!==choix)comp=null;choix=n;if(regle&&prets()&&pos!==null)accroche()};
 const refait=L=>{for(const n of L){delete pts[n];delete arcs[src(n)]}comp=null;choisit(L[0])};
 const suivant=()=>{const i=ordre.indexOf(choix),n=[...ordre.slice(i),...ordre].find(n=>!pts[n]);if(n)choisit(n)};
 /* déplacer un point de départ rend son image caduque */
 const perime=n=>{if(!libres.includes(n))return;for(const k of n==='O'?images:[prime(n)]){delete pts[k];delete traits[src(k)];delete arcs[src(k)]}pos=mine=comp=null};
 function poser(n,p){const q=regle?P(mm(p.x),mm(p.y)):P(Math.round(p.x),Math.round(p.y)),av=photo();let r=refus(n,q);if(!r){perime(n);pts[n]=q;r=libres.includes(n)&&prets()&&o.controle?.(pts,n)}
  if(r){reprend(av);trace();return b.dit(r,'non')}garde(av);suivant();trace();invite()}
 const versCrayon=x=>{const x0=xDe(pts[source()]);mine=centre?Math.sign(x0)*Math.max(-3,Math.min(Math.abs(x0),x*Math.sign(x0))):Math.min(x0,x);if(!centre){const{O,u}=R();while(mine<0&&!dans(plus(O,fois(u,mine)),.2))mine+=.05}};
 function lacheCrayon(av){const x0=xDe(pts[source()]);if(centre?mine*x0>0&&Math.abs(mine)>.1:mine>.3){mine=x0;trace();return b.dit(centre?'Continue ton trait jusqu\'à dépasser O.':'Continue ton trait jusqu\'à dépasser l\'axe.','non')}
  garde(av);traits[source()]=1;comp=null;mine=null;trace();invite()}
 function lacheCompas(av){const e=comp.e;bascule();if(e!=='tour'){const q=g0(e==='pointe'?P(comp.x,comp.y):G().Q);trace();if(!q)return b.dit(e==='pointe'?'Pose la pointe exactement sur un point de la figure.':'Amène la mine exactement sur un point de la figure.','non');
   garde(av);if(e==='pointe')comp.e='ecart';else Object.assign(comp,{e:'tour',a0:comp.a,cu:0,mn:0,mx:0});bascule();trace();return invite()}
  const c=croise();if(c){garde(av);const n=choix;pts[n]=c.X;arcs[source()]={x:comp.x,y:comp.y,r:comp.r,a0:ang(moins(c.X,P(comp.x,comp.y)))-Math.min(.3,1/comp.r),s:2*Math.min(.3,1/comp.r)};comp=null;if(manque()){suivant();trace();return b.dit(`${n} est placé. ${quoi(choix)}`)}trace();return invite()}
  if(comp.mx-comp.mn>5.5){comp=null;trace();return b.dit(`L'arc ne coupe pas la droite de l'autre côté. Revois la pointe et l'écartement.`,'non')}
  trace();b.dit('Continue de tourner, jusqu\'à couper la droite de l\'autre côté.')}

 const prise=p=>{if(fini||occupe)return{};const v=outil();if(v==='equerre'&&pos!==null){const{O,u,n}=R(),w=moins(p,O),x=pt(w,u),y=pt(w,n);
   if(mine!==null){const T=plus(O,fois(u,mine)),v=axeCrayon(),z=moins(p,T),l=Math.max(1.9,px(84)),a=Math.max(0,Math.min(l,pt(z,v)));if(ds(z,fois(v,a))<px(tact?24:17))return{h:'crayon'}}
   if(centre?Math.abs(x)<=DEMI&&y>-px(3)&&y<RH*.75+px(6):x>-px(8)&&y>-px(3)&&x/DEMI+y/EQ<1+px(8)/EQ)return{h:'trace'}}
  if(v==='compas'){const{C,Q,T}=G(),pr=(a,z)=>{const d=moins(z,a),k=Math.max(0,Math.min(1,pt(moins(p,a),d)/pt(d,d)));return ds(p,plus(a,fois(d,k)))};if(Math.min(pr(C,T),pr(Q,T))<px(tact?30:22))return{h:'compas'}}
  let m=px(tact?24:18),n0;for(const n of regle?libres:images)if(pts[n]&&ds(pts[n],p)<m){m=ds(pts[n],p);n0=n}return{n:n0,tire:n0&&(n0===choix||!prets()||!regle)}};
 svg.addEventListener('touchstart',e=>{const k=prise(ici(e.touches[0]));if((k.h||k.tire)&&e.cancelable)e.preventDefault()},{passive:false});
 svg.addEventListener('mousemove',e=>{if(g)return;const k=prise(ici(e));svg.style.cursor=k.h?'grab':k.n?'pointer':libres.includes(choix)||!regle?'crosshair':'default'});
 svg.onpointerdown=e=>{if(fini||occupe)return;const p=ici(e),{h,n,tire}=prise(p);
  if(h){e.preventDefault();svg.setPointerCapture(e.pointerId);g={h,p0:p,av:photo(),pos,dx:h==='crayon'?mine-xDe(p):0};if(h==='compas'){g.k={...comp};g.q=G().Q;g.a=ang(moins(p,P(comp.x,comp.y)))}return}
  if(tire){svg.setPointerCapture(e.pointerId);g={n,p0:p,av:photo()}}else g={tap:p,n0:n}};
 svg.onpointermove=e=>{if(!g)return;const p=ici(e),S=px(tact?18:14);if(g.tap){if(ds(g.tap,p)>px(14))g=null;return}
  if(!g.ch&&ds(p,g.p0)<px(4))return;
  if(g.n){if(!g.ch){choix=g.n;perime(g.n)}g.ch=true;const v=pts[g.n],a=q=>regle?P(mm(q.x),mm(q.y)):P(Math.round(q.x),Math.round(q.y));for(const c of[p,P(p.x,v.y),P(v.x,p.y)].map(a))if(!refus(g.n,c)){pts[g.n]=c;break}trace();return}
  g.ch=true;
  if(g.h==='crayon'){versCrayon(xDe(p)+g.dx);trace();return}
  if(g.h==='compas'){const w=moins(p,g.p0),L=reperes(),colle=q=>{let m=S*1.3,z=q;for(const k of L)if(ds(k,q)<m){m=ds(k,q);z=k}return z};
   if(comp.e==='pointe'){const q=colle(plus(P(g.k.x,g.k.y),w));comp.x=Math.max(.1,Math.min(W-.1,q.x));comp.y=Math.max(.1,Math.min(H-.1,q.y))}
   else if(comp.e==='ecart'){const c=P(comp.x,comp.y),q=colle(plus(g.q,w)),d=ds(q,c);if(d>.5&&d<11){comp.r=d;comp.a=ang(moins(q,c))}}
   else{const c=P(comp.x,comp.y);if(ds(p,c)>.35){const a=ang(moins(p,c));comp.cu+=dA(a-g.a);g.a=a;comp.mn=Math.min(comp.mn,comp.cu);comp.mx=Math.max(comp.mx,comp.cu);comp.a=comp.a0+comp.cu}}
   trace();if(comp.e==='tour'){const c=croise();if(c)svg.insertAdjacentHTML('beforeend',croix(c.X,BLEU))}return}
  let v;if(centre){g.a??=ang(moins(g.p0,pts.O));if(ds(p,pts.O)>.4){const a=ang(moins(p,pts.O));g.cu=(g.cu||0)+dA(a-g.a);g.a=a}v=g.pos+(g.cu||0)}else{const d=un(o.axe.d);v=g.pos+pt(moins(p,g.p0),d);while(!dans(plus(o.axe.a,fois(d,v)),0)&&Math.abs(v)>.05)v-=Math.sign(v-(pt(moins(P(W/2,H/2),o.axe.a),d)))*.05}
  /* aimant : la règle s'arrête sur le point choisi, sinon sur le plus proche */
  let best=null,m=S;for(const k of[src(choix),...noms]){if(k!==src(choix)&&(traits[k]||(!centre&&pt(moins(pts[k],centreDe(pts[k])),R().u)<0)))continue;const c=cible(k),f=centre?[c,c+Math.PI].map(z=>dA(z-v)).sort((a,z)=>Math.abs(a)-Math.abs(z))[0]:c-v,d=Math.abs(f)*(centre?loin(pts[k]):1);if(d<m-1e-6){m=d;best=[k,v+f];if(k===src(choix))m=Math.max(0,d-px(5))}}
  if(best){pos=best[1];choix=prime(best[0])}else pos=v;const av=mine;accroche();trace();if((av===null)!==(mine===null)||mine!==null)b.dit(quoi(choix))};
 svg.onpointercancel=()=>{const k=g;g=null;if(k?.av)reprend(k.av);trace()};
 svg.onpointerup=()=>{const k=g;g=null;if(!k)return;
  if(k.tap){if(!regle||!prets()||libres.includes(choix))return k.n0&&k.n0!==choix?(choisit(k.n0),trace(),invite()):poser(choix,k.tap);
   if(k.n0&&noms.includes(k.n0)&&!pts[prime(k.n0)]&&outil()!=='compas')choisit(prime(k.n0));trace();return b.dit(quoi(choix))}
  if(k.n){if(!k.ch){choisit(k.n);trace();return b.dit(`Point ${k.n} choisi. Glisse-le pour le déplacer.`)}const r=libres.includes(k.n)&&prets()&&o.controle?.(pts,k.n);if(r){reprend(k.av);trace();return b.dit(r,'non')}garde(k.av);suivant();trace();return invite()}
  if(k.h==='crayon'&&k.ch)return lacheCrayon(k.av);if(k.h==='compas'&&k.ch)return lacheCompas(k.av);trace();b.dit(quoi(choix))};
 b.s.querySelector('.points').onclick=e=>{const n=e.target.dataset.p;if(n){if(regle&&n===choix&&images.includes(n)&&pts[n]){garde();refait([n])}else choisit(n);trace();b.dit(pts[n]&&!images.includes(n)?`${n} est déjà placé. Glisse-le pour le déplacer.`:pts[n]&&!regle?`${n} est déjà placé. Glisse-le pour le déplacer.`:quoi(n))}};
 b.outils.innerHTML=`<button class="annule">Annuler</button><button class="zero">Recommencer</button><button class="fort verif">${centre?'Tourner le calque':'Plier la feuille'}</button>`;
 $('.annule',b.outils).onclick=()=>{if(!passe.length)return;reprend(passe.pop());trace();invite()};
 $('.zero',b.outils).onclick=()=>{b.efface();b.ouvre(false)};
 async function verifie(vu,ex){occupe=true;trace();b.dit(centre?'Le calque fait un demi-tour autour de O.':'La feuille se plie le long de l\'axe.');const de=dessin();
  if(centre)await tourne(b.scene,W,H,pts.O,de);else await plie(b.scene,W,H,o.axe.a,o.axe.d,1,de,()=>de,'#fffefb');
  occupe=false;const faux=noms.filter(n=>ds(im(pts[n]),pts[prime(n)])>.1).map(prime);
  if(faux.length){if(regle)refait(faux);else choisit(faux[0]);trace();const l=faux.length>1?faux.slice(0,-1).join(', ')+' et '+faux.at(-1):faux[0];b.dit(`${l} ne ${faux.length>1?'tombent':'tombe'} pas au bon endroit. ${regle?`Reprends ${faux[0]} au compas`:`Déplace ${faux.length>1?'ces points':'ce point'} et recommence`}.`,'non')}
  else{noms.forEach(n=>pts[prime(n)]=im(pts[n]));fini=true;b.dit(vu?'Voici la correction : tout se superpose.':'Tout se superpose : c\'est bien le symétrique ! La correction est affichée.','oui');b.retient({pts,ex});b.valide(!vu,ex);trace()}}
 $('.verif',b.outils).onclick=()=>verifie();
 b.voir=()=>{if(occupe||fini)return;const ex=!!libres.length&&!prets();if(ex)for(const n of libres)pts[n]=P(...o.exemple[n]);for(const n of noms){pts[prime(n)]=im(pts[n]);traits[n]=1}comp=null;verifie(true,ex)};
 b.efface=()=>{fini=false;pts={...depart};passe=[];traits={};arcs={};pos=mine=comp=null;choix=ordre[0];b.retient(null);trace();invite()};
 b.reprend=g=>{pts=g.pts;fini=true;b.exemple(g.ex);trace();b.dit('Ta figure est terminée. La correction reste disponible.','oui')};
 /* pour l'impression : la figure de départ, et un exemple terminé */
 const fige=(p,f)=>{const m=pts;pts=p;occupe=true;fini=f;const g=`<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff" stroke="#999" stroke-width=".05"/>${dessin()}</svg>`;pts=m;occupe=fini=false;return g};
 {const E={...depart};for(const n of libres)E[n]=P(...o.exemple[n]);for(const n of noms)E[prime(n)]=im(E[n],E);b.papier(fige(depart,false),fige(E,true))}
 trace();invite();new ResizeObserver(()=>{if(!g)trace()}).observe(svg)}
