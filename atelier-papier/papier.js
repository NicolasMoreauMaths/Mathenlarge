/* ══════════ L'ATELIER DE PAPIER ══════════
   Feuilles 4eme_ch6_exercice1.html à 4eme_ch6_exercice3.html (symétries, 4ème).
   Ce fichier : la géométrie de base, le pli, le demi-tour, et ce qui est commun aux trois fiches
   (indices, corrections, mémoire, bilan). Mode d'emploi : LISEZMOI.md

   Dans la page : d'abord construire({...}) ou axes({...}) pour chaque exercice, puis Fiche({ cle, fin, reste }). */
const $=(s,r=document)=>r.querySelector(s),N='http://www.w3.org/2000/svg',calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const P=(x,y)=>({x,y}),moins=(a,b)=>P(a.x-b.x,a.y-b.y),plus=(a,b)=>P(a.x+b.x,a.y+b.y),fois=(a,k)=>P(a.x*k,a.y*k),pt=(a,b)=>a.x*b.x+a.y*b.y,lg=a=>Math.hypot(a.x,a.y),ds=(a,b)=>lg(moins(a,b)),un=a=>fois(a,1/(lg(a)||1)),nor=a=>P(-a.y,a.x);
const pied=(p,a,d)=>plus(a,fois(d,pt(moins(p,a),d))),r2=x=>Math.round(x*1000)/1000;
const attend=ms=>new Promise(r=>setTimeout(r,ms));
const anime=(ms,f)=>new Promise(ok=>{if(calme){f(1);return ok()}const t0=performance.now();const g=t=>{const k=Math.min(1,(t-t0)/ms);f(k<.5?2*k*k:1-2*(1-k)*(1-k));k<1?requestAnimationFrame(g):ok()};requestAnimationFrame(g)});
/* couleurs des tracés : un autre thème peut donner les siennes avant ce script (window.COULEURS) */
const {ENCRE,COR,BLEU}={ENCRE:'#0c3b32',COR:'#d93f28',BLEU:'#2453c0',...window.COULEURS};
const txt=(p,t,c,dx=.35,dy=-.35)=>`<text x="${r2(p.x+dx)}" y="${r2(p.y+dy)}" font-size=".68" font-weight="800" fill="${c}" stroke="#fffefb" stroke-width=".14" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${t}</text>`;
const croix=(p,c)=>`<path d="M${r2(p.x-.17)} ${r2(p.y-.17)}l.34 .34m0-.34l-.34 .34" stroke="${c}" stroke-width=".09" stroke-linecap="round"/>`;
const seg=(a,b,c,w=.05,k='')=>`<path d="M${r2(a.x)} ${r2(a.y)}L${r2(b.x)} ${r2(b.y)}" stroke="${c}" stroke-width="${w}" fill="none" ${k}/>`;

/* demi-feuille d'un côté du pli, en % : sert à découper les deux moitiés */
function demi(a,d,s,W,H){const n=fois(nor(d),s),R=[P(0,0),P(W,0),P(W,H),P(0,H)],o=[];
 for(let i=0;i<4;i++){const p=R[i],q=R[(i+1)%4],u=pt(moins(p,a),n),v=pt(moins(q,a),n);if(u>=0)o.push(p);if(u*v<0)o.push(plus(p,fois(moins(q,p),u/(u-v))))}
 return `polygon(${o.map(p=>r2(p.x/W*100)+'% '+r2(p.y/H*100)+'%').join()})`}

/* le pli : la moitié se rabat autour de la droite, reste un instant, puis se rouvre */
async function plie(hote,W,H,a,d,s,dessous,dessus,fond,pause=1500){
 const A=document.createElement('div'),B=document.createElement('div');A.className=B.className='couche';
 const vb=`viewBox="0 0 ${W} ${H}"`;A.innerHTML=`<svg ${vb}>${dessous}</svg>`;B.innerHTML=`<svg ${vb}>${dessus(false)}</svg>`;
 for(const e of[A,B])e.style.background=fond;
 A.style.clipPath=demi(a,d,-s,W,H);B.style.clipPath=demi(a,d,s,W,H);B.style.transformOrigin=`${a.x/W*100}% ${a.y/H*100}%`;
 hote.append(A,B);const f=$('.feuille',hote);f.style.visibility='hidden';let dos=false;
 const va=k=>{const g=k*180*s;B.style.transform=`rotate3d(${d.x},${d.y},0,${-g}deg)`;B.style.filter=`brightness(${1-.28*Math.sin(k*Math.PI)})`;
  if((k>.5)!==dos){dos=k>.5;$('svg',B).innerHTML=dessus(dos)}B.style.opacity=k>.5?1-.3*(k-.5)*2:1};
 const vite=pause<500;va(0);await anime(vite?450:1100,va);await attend(calme?1500:pause);await anime(vite?300:800,k=>va(1-k));A.remove();B.remove();f.style.visibility=''}

/* le demi-tour : un calque, épinglé en O, tourne de 180 degrés */
async function tourne(hote,W,H,O,dessin){
 const B=document.createElement('div');B.className='couche';B.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${dessin}</svg>`;
 B.style.cssText+=`background:#eef6ffb0;box-shadow:0 4px 14px #0006;transform-origin:${O.x/W*100}% ${O.y/H*100}%`;hote.append(B);
 await attend(350);await anime(1700,k=>B.style.transform=`rotate(${180*k}deg)`);await attend(1500);await anime(400,k=>B.style.opacity=1-k);B.remove()}


/* ───────── un exercice : l'énoncé est dans la page, l'établi se remplit ici ───────── */
const BLOCS=[];
function bloc(o){const s=document.getElementById(o.id),e=$('.etabli',s);e.style.backgroundImage=`url(atelier-papier/${o.fond})`;
 e.innerHTML=`<div class="dit" role="status"></div>${o.haut||''}<div class="scene ${o.cl||''}"></div><div class="outils"></div>`;
 const R={s,q:s,dit:(t,c='')=>{const d=$('.dit',s);d.className='dit '+c;d.innerHTML=`<span>${t}</span>`},scene:$('.scene',s),outils:$('.outils',s),
  /* juste : l'élève a réussi. Sinon la correction a été demandée : c'est l'élève qui choisit dans le bilan. */
  valide(juste,exemple){R.exemple(exemple);R.ouvre(true);if(juste)R.reussi()},
  exemple(x){s.classList.toggle('vraie',!x)},
  ouvre(oui){s.classList.toggle('montre-corr',oui);const B=$('.b-corr',s);if(B){B.textContent=oui?'Masquer la correction':'Voir la correction';B.setAttribute('aria-expanded',oui)}},
  reussi(){},retient(){},retenu(){return null},voir(){},
  papier(depart,modele){$('.txt',s).insertAdjacentHTML('beforeend',`<div class="imprime">${depart}</div>`);$('.correction h3',s).insertAdjacentHTML('afterend',`<div class="imprime">${modele}</div>`)}};
 BLOCS.push(R);return R}

function Fiche(opt){
 let etat={};try{etat=JSON.parse(localStorage.getItem(opt.cle))||{}}catch(e){}etat.garde=etat.garde||{};
 const retient=()=>{try{localStorage.setItem(opt.cle,JSON.stringify(etat))}catch(e){}},T=BLOCS.length;
 $('#jalons').innerHTML=BLOCS.map((b,i)=>`<a href="#ex${i+1}" aria-label="Exercice ${i+1}" title="Exercice ${i+1}"></a>`).join('');
 const vues=()=>BLOCS.filter(b=>etat[b.q.id]).length,note=(b,clic)=>{etat[b.q.id]=clic;progression()};
 function progression(){retient();const n=BLOCS.filter(b=>etat[b.q.id]==='ok').length,fini=vues()===T;
  BLOCS.forEach((b,i)=>{const e=etat[b.q.id];for(const x of[b.q,$('#jalons').children[i]]){x.classList.toggle('ok',e==='ok');x.classList.toggle('revoir',e==='revoir')}
   $('.etat',b.q).textContent=e==='ok'?'Réussi':e==='revoir'?'À revoir':'';b.q.querySelectorAll('.bilan button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.e===e))});
  $('#compteur').textContent=`${n} / ${T}`;$('#fin').hidden=!fini;$('#finTitre').textContent=n<T?'Fiche terminée':opt.fin.titre;$('#finTexte').textContent=n<T?opt.reste(T-n):opt.fin.texte}
 for(const b of BLOCS){const q=b.q,i=$('.indice',q),i2=$('.indice2',i),c=$('.correction',q);
  $('.actions',q).innerHTML='<button type="button" class="lien b-indice" aria-expanded="false">Indice</button><button type="button" class="b-corr" aria-expanded="false">Voir la correction</button>';
  i2.insertAdjacentHTML('beforebegin','<button type="button" class="lien b-indice2" aria-expanded="false">Encore un indice</button>');
  const bascule=(x,d,o,f)=>x.onclick=()=>{const v=d.classList.toggle('ouvert');x.setAttribute('aria-expanded',v);x.textContent=v?o:f};
  bascule($('.b-indice',q),i,'Masquer l\'indice','Indice');bascule($('.b-indice2',q),i2,'Masquer le deuxième indice','Encore un indice');
  c.insertAdjacentHTML('beforeend','<div class="bilan"><span>Ton travail :</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
  $('.b-corr',q).onclick=()=>{if(q.classList.contains('montre-corr'))b.ouvre(false);else{b.ouvre(true);b.voir()}};
  $('.bilan',c).onclick=e=>{const v=e.target.dataset.e;if(v)note(b,choisit(q,etat[q.id],v))};
  b.reussi=()=>{const R=window.MelRetravailler;if(etat[q.id]!=='ok'||(R&&R.due(q.id)))note(b,choisit(q,etat[q.id],'ok'))};
  b.retient=x=>{if(x)etat.garde[q.id]=x;else delete etat.garde[q.id];retient()};
  if(etat.garde[q.id]&&location.hash!=='#cq-'+q.id)b.reprend?.(etat.garde[q.id])}
 $('#recommencer').onclick=()=>{etat={garde:{}};for(const b of BLOCS){b.ouvre(false);b.efface()}progression();scrollTo(0,0)};
 progression();decoupe()}
