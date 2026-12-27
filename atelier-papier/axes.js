/* L'atelier de papier : les axes de symétrie (fiche n°3). */
/* ───────── les axes : on choisit un pli, on essaie, puis on répond ───────── */
const PLI='De gauche à droite, ça ne se superpose pas.',PLIH='De haut en bas, ça ne se superpose pas.';
/* d : le dessin (centre en 0,0) ; t : épaisseur du trait pour les lettres ; q : les réponses proposées ; r : la bonne ;
   ax : les angles des axes ; piege : un pli tentant qui ne marche pas, montré après la réponse */
const FIG={
 carre:{n:'Carré',d:'M-3 -3H3V3H-3Z',c:'#2c62d6',q:[0,1,2,4],r:4,ax:[90,0,45,135]},
 rectangle:{n:'Rectangle',d:'M-3.6 -2H3.6V2H-3.6Z',c:'#f2543d',q:[0,1,2,4],r:2,ax:[90,0],piege:[30,'En diagonale, les deux parties ne se superposent pas.']},
 equilateral:{n:'Triangle équilatéral',d:'M0 -3.7L3.204 1.85H-3.204Z',c:'#ff8aa1',q:[0,1,3,6],r:3,ax:[90,30,150]},
 quelconque:{n:'Triangle quelconque',d:'M-3.1 2.4L3.4 2.4L-1.6 -3.6Z',c:'#ffc22e',q:[0,1,2,3],r:0,ax:[],piege:[105,'Aucun pli ne superpose les deux parties.']},
 losange:{n:'Losange',d:'M0 -3.7L2.4 0L0 3.7L-2.4 0Z',c:'#7fc4e6',q:[0,1,2,4],r:2,ax:[90,0],piege:[45,'Par le milieu des côtés, les deux parties ne se superposent pas.']},
 cercle:{n:'Cercle',d:'M-3.4 0A3.4 3.4 0 1 0 3.4 0A3.4 3.4 0 1 0 -3.4 0Z',c:'#3aa57a',q:[0,4,8,'∞'],r:'∞',ax:[90,120,150,0,30,60]},
 A:{n:'Lettre A',d:'M-2.3 3.1L0 -2.7L2.3 3.1M-1.51 1.1H1.51',t:1.05,c:'#2c62d6',q:[0,1,2],r:1,ax:[90],piege:[0,PLIH]},
 B:{n:'Lettre B',d:'M-1.7 -2.9H.5A1.45 1.45 0 0 1 .5 0H-1.7ZM-1.7 0H.5A1.45 1.45 0 0 1 .5 2.9H-1.7Z',t:1.05,c:'#ff8aa1',q:[0,1,2],r:1,ax:[0],piege:[90,PLI]},
 C:{n:'Lettre C',d:'M2.1 -2.1A2.9 2.9 0 1 0 2.1 2.1',t:1.05,c:'#f2543d',q:[0,1,2],r:1,ax:[0],piege:[90,PLI]},
 H:{n:'Lettre H',d:'M-2 -3.1V3.1M2 -3.1V3.1M-2 0H2',t:1.05,c:'#3aa57a',q:[0,1,2],r:2,ax:[90,0]},
 M:{n:'Lettre M',d:'M-2.4 3.1V-2.6L0 .9L2.4 -2.6V3.1',t:1.05,c:'#ffc22e',q:[0,1,2],r:1,ax:[90],piege:[0,PLIH]},
 S:{n:'Lettre S',d:'M1.75 -2.15A1.75 1.5 0 0 0 0 -3A1.75 1.5 0 0 0 0 0A1.75 1.5 0 0 1 0 3A1.75 1.5 0 0 1 -1.75 2.15',t:1.05,c:'#7fc4e6',q:[0,1,2],r:0,ax:[],piege:[90,'Un demi-tour marcherait, mais un pli ne marche pas.']}};
function axes(o){
 const F=o.figures.map(k=>FIG[k]),W=10,b=bloc({...o,cl:'fig',haut:`<div class="plis">${F.map((f,i)=>`<button data-i="${i}" aria-label="${f.n}">${`<svg viewBox="-5 -5 10 10">${corps(f,f.c)}</svg>`}</button>`).join('')}</div>`});
 function corps(f,c){return f.t?`<path d="${f.d}" fill="none" stroke="${c}" stroke-width="${f.t}"/>`:`<path d="${f.d}" fill="${c}"/>`}
 let i=0,ang=60,occupe=false;let eta=F.map(()=>({t:[],rep:null}));
 b.scene.innerHTML=`<div class="feuille" style="background:none;box-shadow:none"><svg viewBox="0 0 10 10" tabindex="0" role="slider" aria-label="Direction du pli" aria-valuemin="0" aria-valuemax="165"></svg></div>`;
 const svg=$('svg',b.scene),dir=a=>P(Math.cos(a*Math.PI/180),-Math.sin(a*Math.PI/180)),C=P(5,5);
 const clair=c=>{const n=parseInt(c.slice(1),16);return'#'+[16,8,0].map(k=>Math.round(((n>>k)&255)*.45+255*.55).toString(16).padStart(2,'0')).join('')};
 const dessine=(f,c)=>`<g transform="translate(5 5)">${corps(f,c)}</g>`;
 const plisVus=()=>eta[i].t.map(a=>seg(plus(C,fois(dir(a),-4.6)),plus(C,fois(dir(a),4.6)),'#fff',.09)).join('');
 const trace=()=>{const d=dir(ang),p=plus(C,fois(d,4.45)),m=plus(C,fois(d,-4.45)),f=F[i];svg.setAttribute('aria-valuenow',ang);
  svg.innerHTML=dessine(f,f.c)+plisVus()+(eta[i].rep!==null?'':seg(m,p,'#fff',.1,'stroke-dasharray=".3 .2"')+[p,m].map(q=>`<circle class="poignee" cx="${r2(q.x)}" cy="${r2(q.y)}" r=".42" fill="#ffc22e" stroke="#fff" stroke-width=".1" style="cursor:grab"/>`).join(''));
  b.s.querySelectorAll('[data-i]').forEach((x,k)=>{x.setAttribute('aria-pressed',k===i);x.className=eta[k].rep===null?'':eta[k].rep===F[k].r?'vu':'vu faux'})};
 const bilan=()=>eta.every(x=>x.rep!==null)?`<button class="zero">Recommencer</button>`:'',nom=f=>f.r==='∞'?'une infinité d\'axes':f.r===0?'aucun axe':f.r+(f.r>1?' axes':' axe');
 const barre=()=>{const f=F[i],e=eta[i];b.outils.innerHTML=`<button class="pli" ${e.rep!==null?'disabled':''}>Essayer ce pli</button>`+f.q.map(q=>`<button data-q="${q}" ${e.rep!==null?'disabled':''} aria-label="${q==='∞'?'une infinité d\'axes':q+(q>1?' axes':' axe')}" ${e.rep===q?'aria-pressed="true"':''}>${q}</button>`).join('')+bilan();
  b.outils.querySelectorAll('button').forEach(x=>{if(occupe)x.disabled=true})};
 const accueil=()=>{const f=F[i],e=eta[i];if(e.rep!==null)b.dit(`${f.n} : ${nom(f)} de symétrie.`,'oui');else b.dit(`${f.n} : tourne le pli avec les poignées jaunes, essaie-le, puis donne le nombre d'axes.`)};
 const pli=(a,ms)=>{const f=F[i];return plie(b.scene,W,W,C,dir(a),1,dessine(f,f.c)+plisVus(),dos=>dessine(f,dos?clair(f.c):f.c),'none',ms)};
 const bon=a=>F[i].r==='∞'||F[i].ax.includes(a);
 b.s.querySelector('.plis').onclick=e=>{const x=e.target.closest('button');if(!x||occupe)return;i=+x.dataset.i;ang=60;trace();barre();accueil()};
 b.outils.onclick=async e=>{const x=e.target.closest('button');if(!x||occupe||x.disabled)return;if(x.className==='zero'){b.efface();return b.ouvre(false)}const f=F[i],E=eta[i];occupe=true;
  if(x.className==='pli'){barre();b.dit('On plie…');await pli(ang,1500);if(bon(ang)){if(!E.t.includes(ang))E.t.push(ang);b.dit('Les deux parties se superposent : ce pli est un axe de symétrie.','oui')}else b.dit('Les deux parties ne se superposent pas : ce pli n\'est pas un axe.','non')}
  else{const q=x.dataset.q==='∞'?'∞':+x.dataset.q,juste=q===f.r;E.rep=q;trace();barre();b.dit(juste?'Bonne réponse ! Regarde les plis.':'Ce n\'est pas ça. Regarde les plis.',juste?'oui':'non');await attend(500);
   if(f.piege&&(!juste||!f.ax.length)){await pli(f.piege[0],1300);b.dit(f.piege[1],juste?'oui':'non');await attend(900)}
   for(const[k,a]of f.ax.entries()){if(!E.t.includes(a)||!juste){if(k<4)await pli(a,250);if(!E.t.includes(a))E.t.push(a);trace()}}
   accueil();if(!juste)$('.dit',b.s).className='dit';if(eta.every(x=>x.rep!==null)){const n=eta.filter((x,k)=>x.rep===F[k].r&&!x.vu).length;b.retient(eta);b.valide(n===F.length);setTimeout(()=>b.dit(n===F.length?'Toutes tes réponses sont justes ! La correction est affichée.':`${n} réponse${n>1?'s':''} juste${n>1?'s':''} sur ${F.length}. Un point rouge signale les autres.`,n===F.length?'oui':''),calme?0:1600)}else b.retient(eta)}
  occupe=false;trace();barre()};
 let g=false;const vise=e=>{const r=svg.getBoundingClientRect(),a=Math.atan2(r.top+r.height/2-e.clientY,e.clientX-r.left-r.width/2)*180/Math.PI;ang=((Math.round(a/15)*15)%180+180)%180;trace()};
 svg.onpointerdown=e=>{if(!e.target.classList.contains('poignee')||occupe||eta[i].rep!==null)return;g=true;svg.setPointerCapture(e.pointerId)};svg.onpointermove=e=>g&&vise(e);svg.onpointerup=svg.onpointercancel=()=>g=false;
 svg.onkeydown=e=>{const k={ArrowLeft:15,ArrowUp:15,ArrowRight:-15,ArrowDown:-15}[e.key];if(k&&!occupe&&eta[i].rep===null){e.preventDefault();ang=(ang+k+180)%180;trace()}};
  b.efface=()=>{eta=F.map(()=>({t:[],rep:null}));i=0;ang=60;b.retient(null);trace();barre();accueil()};
 b.reprend=g=>{if(g.length!==F.length)return;eta=g;const k=eta.findIndex(x=>x.rep===null);i=Math.max(0,k);trace();barre();accueil()};
 /* « Voir la correction » : les figures sans réponse montrent leurs axes */
 b.voir=()=>{if(occupe)return;eta.forEach((x,k)=>{if(x.rep===null){x.rep=F[k].r;x.vu=1}x.t=[...new Set([...x.t.filter(a=>F[k].r==='∞'||F[k].ax.includes(a)),...F[k].ax])]});b.retient(eta);trace();barre();accueil()};
 const papier=c=>`<div class="planche">${F.map(f=>`<figure><svg viewBox="0 0 10 10">${dessine(f,'#c9d8d3')}${c?f.ax.map(a=>seg(plus(C,fois(dir(a),-4.6)),plus(C,fois(dir(a),4.6)),'#000',.1,'stroke-dasharray=".4 .25"')).join(''):''}</svg>${f.n}<br>${c?'<b>'+nom(f)+'</b>':f.q.join('&emsp;')}</figure>`).join('')}</div>`;
 b.papier(papier(0),papier(1));
 trace();barre();accueil()}
