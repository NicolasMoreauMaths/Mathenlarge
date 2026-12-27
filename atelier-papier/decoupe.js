/* L'atelier de papier : à la fin de la fiche, un papier à plier et à découper. La guirlande est commune aux trois fiches. */
/* ───────── la découpe : on plie, on coupe, on déplie ───────── */
function decoupe(){
 const s=document.createElement('section');s.className='decoupe';s.innerHTML=`<div class="txt"><h2>À toi de découper</h2><p>Choisis un pliage, dessine au doigt ou à la souris ce que tu veux enlever, puis déplie. Le pliage décide des symétries de ton papier.</p><div class="barre pl"></div><div class="couleurs" role="group" aria-label="Couleur du papier"></div><div class="barre"><button class="ret">Annuler</button><button class="neuf">Nouvelle feuille</button></div></div><div class="etabli" style="background-image:url(atelier-papier/fond1.webp)"><div class="dit" role="status"></div><div class="disque"><div></div></div><div class="outils"><button class="fort ouvre">Déplier</button><button class="accroche" hidden>Accrocher à la guirlande</button></div></div>`;
 const w=document.createElement('section');w.className='mur';w.innerHTML=`<h2>Ta guirlande</h2><div class="corde"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-2 4Q25 38 50 10Q75 38 102 4" fill="none" stroke="#a5743c" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>`;
 $('#fin').append(s,w);
 const MODE={1:{t:'1 pli',a:[-90,90],m:[[1,90]],dit:'1 axe de symétrie.'},2:{t:'2 plis',a:[0,90],m:[[1,90],[1,0]],dit:'2 axes de symétrie.'},3:{t:'3 plis',a:[0,45],m:[[1,45],[1,90],[1,0]],dit:'4 axes de symétrie.'},c:{t:'Demi-tour',a:[-90,90],m:[[2,0]],dit:'un centre de symétrie, et pas forcément d\'axe.'}};
 const COUL=['#f2543d','#ffc22e','#2c62d6','#fbfbf7','#ff8aa1','#3aa57a'],K='atelier-papier-guirlande';let mode='3',coul=COUL[0],coupes=[],ouvert=false,occupe=false,encours=null,gui=[];
 try{gui=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
 const D=$('.disque',s),I=$('.disque>div',s),dit=(t,c='')=>{const e=$('.dit',s);e.className='dit '+c;e.textContent=t};
 let id=0;const rad=a=>a*Math.PI/180,X=(a,r=5)=>r2(r*Math.cos(rad(a)))+' '+r2(-r*Math.sin(rad(a)));
 const bord=(a,z)=>{let p='M0 0';for(let k=0;k<=30;k++){const t=a+(z-a)*k/30;p+='L'+X(t,4.8+.16*Math.cos(rad(16*t)))}return p+'Z'};
 const mir=a=>{const c=r2(Math.cos(rad(2*a))),e=r2(Math.sin(rad(2*a)));return`matrix(${c} ${-e} ${-e} ${-c} 0 0)`};
 const part=(m,L,c)=>{const k='k'+(++id),A=MODE[m].a;return`<defs><mask id="${k}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="12" height="12"><path d="${bord(...A)}" fill="#fff" stroke="#fff" stroke-width=".012"/>${L.map(p=>`<path d="M${p.map(q=>q.join(' ')).join('L')}Z" fill="#000"/>`).join('')}</mask></defs><g mask="url(#${k})"><rect x="-6" y="-6" width="12" height="12" fill="${c}"/></g>`};
 const etapes=(m,L,c)=>{let g=part(m,L,c);const o=[g];for(const[t,a]of MODE[m].m){const q=g.replace(/k(\d+)/g,(_,n)=>'k'+n+'x'+o.length);g+=`<g transform="${t===1?mir(a):'rotate(180)'}">${q}</g>`;o.push(g)}return o};
 const vb=g=>`<svg viewBox="-5 -5 10 10">${g}</svg>`;
 const zoom=()=>{if(ouvert)return'none';return{3:'scale(1.75) translate(-32%,18%)',2:'scale(1.55) translate(-25%,25%)',1:'scale(1.05) translate(-22%,0)',c:'scale(1.05) translate(-22%,0)'}[mode]};
 const trace=()=>{const E=etapes(mode,coupes,coul);I.style.transform=zoom();I.innerHTML=vb((ouvert?E.at(-1):E[0]+`<path d="${bord(...MODE[mode].a)}" fill="none" stroke="#fff" stroke-width=".05" stroke-dasharray=".16 .12"/>`)+(encours?`<path d="M${encours.map(q=>q.join(' ')).join('L')}" fill="none" stroke="#111" stroke-width=".07"/>`:''));
  $('.ouvre',s).textContent=ouvert?'Replier':'Déplier';$('.ouvre',s).disabled=!coupes.length||occupe;$('.accroche',s).hidden=!ouvert;$('.ret',s).disabled=!coupes.length||ouvert;
  $('.pl',s).innerHTML=Object.entries(MODE).sort((a,b)=>'123c'.indexOf(a[0])-'123c'.indexOf(b[0])).map(([k,v])=>`<button data-k="${k}" aria-pressed="${k===mode}">${v.t}</button>`).join('');
  $('.couleurs',s).innerHTML=COUL.map((c,k)=>`<button data-c="${c}" style="background:${c}" aria-label="Couleur ${k+1}" aria-pressed="${c===coul}"></button>`).join('')};
 const debut=()=>dit('Papier plié : entoure les morceaux à enlever, au milieu ou sur les bords.');
 const lieu=e=>{const r=$('svg',I).getBoundingClientRect();return[r2((e.clientX-r.left)/r.width*10-5),r2((e.clientY-r.top)/r.height*10-5)]};
 D.onpointerdown=e=>{if(ouvert||occupe)return;D.setPointerCapture(e.pointerId);encours=[lieu(e)];trace()};
 D.onpointermove=e=>{if(!encours)return;const p=lieu(e),q=encours.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>.08){encours.push(p);trace()}};
 D.onpointerup=D.onpointercancel=()=>{if(encours&&encours.length>4){coupes.push(encours);dit('Coupé. Continue, ou déplie pour voir.')}encours=null;trace()};
 s.addEventListener('click',async e=>{const x=e.target.closest('button');if(!x||occupe)return;
  if(x.dataset.k){mode=x.dataset.k;coupes=[];ouvert=false;debut()}
  else if(x.dataset.c)coul=x.dataset.c;
  else if(x.className==='ret')coupes.pop();
  else if(x.className==='neuf'){coupes=[];ouvert=false;debut()}
  else if(x.classList.contains('accroche')){gui.push({m:mode,c:coul,L:coupes});gui=gui.slice(-5);try{localStorage.setItem(K,JSON.stringify(gui))}catch(_){}mur();coupes=[];ouvert=false;dit('Accroché ! Regarde la guirlande juste en dessous.','oui')}
  else if(x.classList.contains('ouvre')){if(ouvert){ouvert=false;debut()}else{occupe=true;ouvert=true;const E=etapes(mode,coupes,coul);I.style.transform='none';I.innerHTML=vb(E[0]);$('.ouvre',s).disabled=true;await attend(calme?0:600);
    for(let k=0;k<MODE[mode].m.length;k++){const[t,a]=MODE[mode].m[k];I.innerHTML=vb(E[k])+vb(t===1?`<g transform="${mir(a)}">${E[k].replace(/k(\d+)/g,'z$1')}</g>`:E[k].replace(/k(\d+)/g,'z$1'));const F=I.lastElementChild;
      if(t===1)await anime(750,q=>{F.style.transform=`rotate3d(${Math.cos(rad(a))},${-Math.sin(rad(a))},0,${180*(1-q)}deg)`});else await anime(1300,q=>{F.style.transform=`rotate(${180*q}deg)`})}
    occupe=false;dit('Ton papier a '+MODE[mode].dit,'oui')}}
  trace()});
 const EX=[{m:'3',c:'#fbfbf7',L:[[[1.2,-.2],[2.2,-.9],[2.6,-.2],[2,.3]],[[3.4,-1],[4,-1.8],[4.3,-1.1],[4,-.6]],[[2.4,-2],[3,-2.7],[3.6,-2.6],[3,-2]]]},{m:'1',c:'#2c62d6',L:[[[.8,-3],[2.2,-3.6],[2.8,-2.2],[1.4,-1.6]],[[1.2,.6],[3,0],[2.6,2],[1.2,2.4]],[[4.2,-1],[5.2,-1.4],[5.2,1.2],[3.8,.6]]]},{m:'2',c:'#ffc22e',L:[[[1,-1],[2.6,-1.2],[1.4,-2.8]],[[3,-2.2],[3.6,-3],[4.2,-2],[3.6,-1.6]],[[2,.2],[3.2,-.7],[4,.2]]]}];
 const mur=()=>{const c=$('.corde',w);c.querySelectorAll('.piece').forEach(x=>x.remove());const T=[...gui,...EX].slice(0,5),xs=[50,27,73,10,90],y=x=>{const u=(x%50===0&&x?50:x%50)/50;return 4+(x<=50?0:0)+34*2*u*(1-u)*.95+(x<=50?6*u*u:6*(1-u)*(1-u))};
  T.forEach((t,k)=>{const d=document.createElement('div');d.className='piece';d.style.cssText=`left:${xs[k]}%;top:${y(xs[k])}%;rotate:${[-3,4,-2,5,-4][k]}deg`;d.innerHTML=vb(etapes(t.m,t.L,t.c).at(-1));c.append(d)})};
 trace();debut();mur()}
