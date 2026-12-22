/* Trois mini-jeux de plus (après src/minijeux.js, src/tartes.js) :
   - le recensement d'Agathe, la garde champêtre (Champs de l'Aube) : effectifs, tableau, diagramme en barres ;
   - la recette d'Umé, la cuisinière de Sakuraï : proportionnalité (tableau, linéarité, passage à l'unité) ;
   - la course de traîneau de Sven (Lac Gelé) : horaires et durées (h, min, s).
   Chaque question rapporte 2 points du premier coup, 1 au second (après un indice) ; 0,15 écu par point ; records
   F.recensRecord, F.recetteRecord, F.traineauRecord ; médailles bronze et argent (MEDAILLES, src/minijeux.js).
   États en cours (lus par les tests) : recensEtat, recetteEtat, traineauEtat. */

// ---------- Outils communs ----------
// Champ de réponse avec clavier texte (heures, minutes, secondes) : le champ ordinaire est numérique.
function askTexte(q,fig,c,exemple,nombre){const i=document.getElementById('ans'),im=i.getAttribute('inputmode'),ml=i.maxLength,ph=i.placeholder;
  if(!nombre){i.setAttribute('inputmode','text');i.maxLength=24}i.placeholder=exemple||'ex. : 2 min 30 s';
  return askNumber(q,fig,c,true).finally(()=>{i.setAttribute('inputmode',im||'decimal');i.maxLength=ml;i.placeholder=ph})}
/* Durée ou horaire tapé -> secondes (null si on ne comprend pas). Accepte « 16 h 03 min 40 s », « 2 min 30 », « 2'30 »,
   « 16:03:40 », « 2 30 » (2 nombres : min et s ; 3 nombres : h, min et s), « 150 s ». Un nombre sans unité après
   une unité prend l'unité suivante (« 16 h 03 » = 16 h 3 min) ; un nombre seul prend l'unité de la question. */
function parseHMS(a,unite){const s=String(a).toLowerCase().replace(/,/g,'.').trim();if(!s)return null;
  const nus=s.split(/[\s:]+/);if(nus.every(x=>/^\d+$/.test(x))&&nus.length>1&&nus.length<=3){const n=nus.map(Number);return n.length===3?n[0]*3600+n[1]*60+n[2]:n[0]*60+n[1]}
  const RE=/(\d+(?:\.\d+)?)\s*(heures?|h|minutes?|min|mn|m|secondes?|sec|s|''|"|')?/g;
  if(s.replace(RE,'').replace(/\bet\b/g,'').trim())return null;
  const val=u=>!u?null:u[0]==='h'?3600:u==="'"?60:u[0]==='m'?60:1,U={h:3600,min:60,s:1};
  let t=0,prev=null,n=0;for(const [,x,u] of s.matchAll(RE)){let v=val(u);if(v===null)v=prev===3600?60:prev===60?1:prev===1?null:(U[unite]||null);if(v===null)return null;t+=Number(x)*v;prev=v;n++}
  return n?Math.round(t*1000)/1000:null}
const fmtDuree=sec=>{const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=Math.round(sec%60);return [h?h+' h':'',m?m+' min':'',s||(!h&&!m)?s+' s':''].filter(Boolean).join(' ')};
const fmtHeure=sec=>{sec=Math.floor(sec+1e-6);const h=Math.floor(sec/3600)%24,m=Math.floor(sec%3600/60),s=Math.round(sec%60);return h+' h '+String(m).padStart(2,'0')+' min '+String(s).padStart(2,'0')+' s'};
const pick3=a=>a[Math.floor(Math.random()*a.length)];
// Une question tapée : 2 points du premier coup, 1 au second, 0 ensuite ; null si l'on abandonne.
// o : {q, attendu, dessin, ctx, indice, corrige, qui, parse, texte, exemple}
async function mjQuestion(o){
  for(let essai=0;essai<2;essai++){const a=o.texte||o.exemple?await askTexte(o.q,o.dessin,o.ctx,o.exemple,!o.texte):await askNumber(o.q,o.dessin,o.ctx);if(a===null)return null;
    const v=(o.parse||parseAns)(a);if(v!==null&&Math.abs(v-o.attendu)<1e-6){sfx('accept');return essai?1:2}
    if(v===null&&o.texte&&String(a).trim()){syn('bump');await say('Je n\'ai pas compris « '+String(a).trim()+' ». Écris-le '+(o.exemple||'').replace('ex. : ','comme ceci : ')+'.',o.qui,o.dessin);essai--;continue}
    syn('bump');if(essai===0)await say(o.indice,o.qui,o.dessin)}
  await say(o.corrige,o.qui,o.dessin);return 0}
async function mjFin(jeu,rec,pts,MAX,arret,qui,merci){const gain=pts*15,ancien=F[rec]||0;F.money=(F.money||0)+gain;F[rec]=Math.max(ancien,pts);
  await say((arret?'On s\'arrête là. ':merci)+' Tu as marqué '+pts+' points sur '+MAX+'. Voici '+fmtP(gain)+' écus.'+(pts>ancien?' Nouveau record !':' Ton record : '+ancien+' points.'),qui);
  await medailles(jeu,pts,false);save()}

/* ---------- 1. Le recensement d'Agathe (Champs de l'Aube) ----------
   Manche 1 : compter les animaux du pré, remplir le tableau des effectifs (← → : colonne, ↑ ↓ : nombre, A),
   construire le diagramme en barres (1 carreau = 1 animal), puis le total. Manche 2 : le tableau de la ferme
   voisine, diagramme avec 1 carreau = 2 animaux (une barre peut s'arrêter à un demi-carreau), puis une différence.
   Manche 3 : lire un diagramme où 1 carreau = 5 animaux, puis la fraction des animaux d'une espèce. */
const ESPECES=[{id:'vache1',nom:'Vaches',un:'vache',col:'#b07a4a'},{id:'mouton1',nom:'Moutons',un:'mouton',col:'#d8d8d0'},
  {id:'cochon1',nom:'Cochons',un:'cochon',col:'#e89aa8'},{id:'poule3',nom:'Poules',un:'poule',col:'#e8c040'}];
let recensEtat=null;
function drawPre(pos,h){drawBox(6,6,308,h||124);txt('LE PRÉ DE BERTHE',18,14,'#c84a2a');ctx.fillStyle='#8cc26a';ctx.fillRect(14,26,292,96);
  ctx.fillStyle='#7ab25a';for(let k=0;k<60;k++)ctx.fillRect(14+hash(k,1,9)%288,26+hash(k,2,9)%92,3,1);
  ctx.fillStyle='#8a5a2a';ctx.fillRect(14,26,292,2);ctx.fillRect(14,120,292,2);
  for(const a of [...pos].sort((p,q)=>p.y-q.y))drawChar(a.id,a.dir,0,a.x,a.y)}
// Tableau des effectifs : une colonne par espèce ; v = valeurs affichées, sel = colonne choisie, faux = colonnes en erreur.
function drawTableau(y,v,sel,faux,titre){const x0=14,cw=58,lw=58;ctx.fillStyle='#fffaf0';ctx.fillRect(x0,y,lw+cw*4,30);ctx.strokeStyle=OUT;ctx.lineWidth=1;
  for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(x0+lw+i*cw+.5,y);ctx.lineTo(x0+lw+i*cw+.5,y+30);ctx.stroke()}
  ctx.strokeRect(x0+.5,y+.5,lw+cw*4,30);ctx.beginPath();ctx.moveTo(x0,y+15.5);ctx.lineTo(x0+lw+cw*4,y+15.5);ctx.stroke();
  txt('Animal',x0+5,y+4);txt(titre||'Effectif',x0+5,y+19,'#5a6a8a');
  ESPECES.forEach((e,i)=>{const X=x0+lw+i*cw;txt(e.nom,X+cw/2-tw(e.nom)/2,y+4);
    if(sel===i){ctx.fillStyle='#fbe6ad';ctx.fillRect(X+1,y+16,cw-1,14)}if(faux&&faux[i]){ctx.fillStyle='#f4b8b0';ctx.fillRect(X+1,y+16,cw-1,14)}
    const t=v[i]==null?'?':String(v[i]);txt(t,X+cw/2-tw(t)/2,y+19,faux&&faux[i]?'#c83a2a':INK)})}
// Diagramme en barres : h = hauteurs en carreaux (demi-carreaux permis), echelle = animaux par carreau, nmax = carreaux.
function drawDiagramme(x0,y0,h,echelle,nmax,sel,pas){const gx=x0+26,gw=232,gh=Math.min(84,nmax*12),cs=gh/nmax,yb=y0+gh;
  ctx.fillStyle='#fffaf0';ctx.fillRect(x0,y0-8,276,gh+24);
  for(let k=0;k<=nmax;k++){const y=Math.round(yb-k*cs)+.5;ctx.strokeStyle=k?'#d8d0c0':OUT;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();
    if(k%(pas||1)===0){const t=String(k*echelle);txt(t,gx-4-tw(t),y-4,'#5a6a8a')}}
  ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(gx+.5,yb);ctx.lineTo(gx+.5,y0-6);ctx.stroke();
  ESPECES.forEach((e,i)=>{const bx=gx+12+i*56,bh=Math.round(h[i]*cs);
    if(sel===i){ctx.fillStyle='rgba(251,230,173,.7)';ctx.fillRect(bx-6,y0-6,46,gh+6)}
    ctx.fillStyle=OUT;ctx.fillRect(bx-1,yb-bh-1,36,bh+1);ctx.fillStyle=e.col;ctx.fillRect(bx,yb-bh,34,bh);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(bx,yb-bh,4,bh);
    txt(e.nom,bx+17-tw(e.nom)/2,yb+4)})}
// Réglage du tableau ou du diagramme au clavier -> valeurs, ou null (B : arrêter).
function reglage(o){return new Promise(res=>{const v=o.v;let sel=0;recensEtat.regle=true;
  ui={update(){if(take('left')){sel=(sel+3)%4;sfx('move')}if(take('right')){sel=(sel+1)%4;sfx('move')}
      if(take('up')){v[sel]=Math.min(o.max,+(v[sel]+o.pas).toFixed(1));sfx('move')}if(take('down')){v[sel]=Math.max(0,+(v[sel]-o.pas).toFixed(1));sfx('move')}
      recensEtat.sel=sel;if(take('a')){sfx('accept');ui=null;recensEtat.regle=false;res(v)}else if(take('b')){ui=null;recensEtat.regle=false;res(null)}},
    draw(){o.dessin(sel);textPanel();wrap(o.consigne,290).slice(0,2).forEach((l,k)=>txt(l,14,190+k*12));txt('← → : '+o.quoi+'   ↑ ↓ : '+o.reg+'   A : valider',14,218,'#5a6a8a')}}})}
// Deux essais pour régler v (tableau ou diagramme) jusqu'à la cible ; rend les points (2, 1, 0) ou null.
async function reglerJuste(o,cible,expliquer){for(let essai=0;essai<2;essai++){recensEtat.faux=null;const r=await reglage(o);if(!r)return null;
    const faux=cible.map((c,i)=>Math.abs(r[i]-c)>1e-9);if(!faux.some(Boolean)){sfx('catch');return essai?1:2}
    syn('bump');recensEtat.faux=faux;if(essai===0)await say(expliquer(faux),'Agathe',()=>o.dessin(-1,faux))}
  cible.forEach((c,i)=>o.v[i]=c);recensEtat.faux=null;await say('Voilà les bonnes valeurs. On continue !','Agathe',()=>o.dessin(-1));return 0}
async function recensementAgathe(){const MAX=14;let pts=0;const fin=a=>mjFin('recensement','recensRecord',pts,MAX,a,'Agathe','Le recensement est fini, merci !');
  // Manche 1 : le pré
  const n=[pick3([2,3,4,5]),pick3([3,4,5,6,7]),pick3([2,3,4,5]),pick3([3,4,5,6,7,8])],pos=[],cases=[];
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)cases.push([i,j]);melange(cases);let c=0;
  ESPECES.forEach((e,k)=>{for(let q=0;q<n[k];q++){const [i,j]=cases[c++];pos.push({id:e.id,dir:hash(i,j,3)%2?'left':'right',x:24+i*31+hash(i,j,5)%8,y:38+j*27+hash(j,i,7)%6})}});
  recensEtat={manche:1,n,v:[0,0,0,0],sel:0,faux:null};
  await say('Bonjour ! Agathe, garde champêtre. Je recense les bêtes des Champs pour le Conseil. Tu m\'aides ?','Agathe',()=>drawPre(pos));
  const tab=(sel,faux)=>{drawPre(pos,166);drawTableau(132,recensEtat.v,sel,faux||recensEtat.faux)};
  let r=await reglerJuste({v:recensEtat.v,max:12,pas:1,dessin:tab,quoi:'animal',reg:'effectif',consigne:'Compte chaque espèce dans le pré, et note les effectifs dans le tableau.'},n,
    f=>'Pas tout à fait : '+f.map((x,i)=>x?ESPECES[i].nom.toLowerCase():null).filter(Boolean).join(', ')+'... Recompte ces colonnes, en barrant dans ta tête chaque bête comptée.');
  if(r===null)return fin(true);pts+=r;
  recensEtat.h=[0,0,0,0];const nmax1=9;
  const dia1=(sel,faux)=>{drawBox(6,6,308,170);txt('DIAGRAMME : 1 carreau = 1 animal',18,14,'#c84a2a');drawTableau(28,n,-1,null);drawDiagramme(18,72,recensEtat.h,1,nmax1,sel)};
  r=await reglerJuste({v:recensEtat.h,max:nmax1,pas:1,dessin:dia1,quoi:'barre',reg:'hauteur',consigne:'Construis le diagramme en barres : la hauteur de chaque barre, c\'est l\'effectif (1 carreau = 1 animal).'},n,
    f=>'Regarde la graduation : avec 1 carreau pour 1 animal, la barre des '+ESPECES[f.indexOf(true)].nom.toLowerCase()+' doit monter jusqu\'à '+n[f.indexOf(true)]+'.');
  if(r===null)return fin(true);pts+=r;
  const tot=n.reduce((a,b)=>a+b,0);
  r=await mjQuestion({q:'Combien d\'animaux en tout dans le pré ?',attendu:tot,dessin:()=>dia1(-1),qui:'Agathe',indice:'Additionne les effectifs du tableau : '+n.join(' + ')+'.',corrige:'En tout : '+n.join(' + ')+' = '+tot+' animaux.'});
  if(r===null)return fin(true);pts+=r;
  // Manche 2 : la ferme voisine, 1 carreau = 2 animaux
  const n2=[pick3([6,8,9,11]),pick3([14,15,17,18]),pick3([5,7,10,12]),pick3([13,16,19])];recensEtat={manche:2,n:n2,h:[0,0,0,0],sel:0,faux:null};
  const nmax2=10,dia2=sel=>{drawBox(6,6,308,170);txt('DIAGRAMME : 1 carreau = 2 animaux',18,14,'#c84a2a');drawTableau(28,n2,-1,null,'Effectif');drawDiagramme(18,72,recensEtat.h,2,nmax2,sel,2)};
  await say('Voici le tableau de la ferme voisine. Trop de bêtes pour 1 carreau chacune : ici, 1 carreau = 2 animaux. Une barre peut s\'arrêter au milieu d\'un carreau !','Agathe',()=>dia2(-1));
  r=await reglerJuste({v:recensEtat.h,max:nmax2,pas:.5,dessin:dia2,quoi:'barre',reg:'demi-carreau',consigne:'Construis le diagramme : 1 carreau = 2 animaux (↑ ↓ montent d\'un demi-carreau, soit 1 animal).'},n2.map(x=>x/2),
    f=>{const i=f.indexOf(true);return 'La barre des '+ESPECES[i].nom.toLowerCase()+' : '+n2[i]+' animaux, à 2 par carreau, cela fait '+fmt(n2[i]/2)+' carreaux. Lis bien les nombres sur le côté.'});
  if(r===null)return fin(true);pts+=r;
  r=await mjQuestion({q:'Combien de moutons de plus que de cochons ?',attendu:n2[1]-n2[2],dessin:()=>dia2(-1),qui:'Agathe',ctx:'Ferme voisine : '+n2.map((x,i)=>ESPECES[i].nom.toLowerCase()+' '+x).join(', ')+'.',
    indice:'De plus que : c\'est une différence. Moutons moins cochons.',corrige:'Il fallait faire '+n2[1]+' − '+n2[2]+' = '+(n2[1]-n2[2])+'.'});
  if(r===null)return fin(true);pts+=r;
  // Manche 3 : lire un diagramme, 1 carreau = 5 animaux
  const n3=pick3([[10,25,15,30],[20,15,25,20],[15,30,10,25],[10,20,30,20]]),tot3=n3.reduce((a,b)=>a+b,0),e3=pick3([0,2]);recensEtat={manche:3,n:n3,h:n3.map(x=>x/5),sel:-1,faux:null};
  const dia3=()=>{drawBox(6,6,308,170);txt('DIAGRAMME DU CONSEIL : 1 carreau = 5 animaux',18,14,'#c84a2a');drawDiagramme(18,44,recensEtat.h,5,7,-1)};
  await say('Dernier travail : le diagramme du grand domaine, fait par le Conseil. Attention, ici 1 carreau = 5 animaux !','Agathe',dia3);
  r=await mjQuestion({q:'Combien y a-t-il de poules ?',attendu:n3[3],dessin:dia3,qui:'Agathe',indice:'Compte les carreaux de la barre des poules, puis multiplie par 5.',corrige:'La barre des poules monte à '+n3[3]/5+' carreaux : '+n3[3]/5+' × 5 = '+n3[3]+' poules.'});
  if(r===null)return fin(true);pts+=r;
  const nomF=ESPECES[e3].nom.toLowerCase();
  r=await mjQuestion({q:'Quelle fraction des animaux sont des '+nomF+' ?',attendu:n3[e3]/tot3,dessin:dia3,qui:'Agathe',exemple:'ex. : 2/5',ctx:'Le domaine compte '+tot3+' animaux en tout. Une fraction s\'écrit par exemple 2/5.',
    indice:'Combien de '+nomF+' sur combien d\'animaux en tout ? Écris-le comme une fraction, par exemple 3/12.',corrige:n3[e3]+' '+nomF+' sur '+tot3+' animaux : '+n3[e3]+'/'+tot3+'.'});
  if(r===null)return fin(true);pts+=r;
  recensEtat=null;return fin(false)}
TALK.agathe=async()=>{if(!F.agatheVu){F.agatheVu=true;await say('Je compte tout : les bêtes, les arbres, les nids...','Agathe')}
  const c=await choose(['Faire le recensement','Pas maintenant'],{prompt:'Record : '+(F.recensRecord||0)+'/14. '+medTexte('recensement')});
  if(c===0)return recensementAgathe();return say('À bientôt !','Agathe')};
MEDAILLES.recensement={qui:'Agathe',bronze:[8,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[12,'deux Super Potions et un Encens',()=>{items.superpotion=(items.superpotion||0)+2;items.encens=(items.encens||0)+1}],or:[99,'',()=>{}]};

/* ---------- 2. La recette d'Umé (Sakuraï) ----------
   Recette de dango pour 4 personnes (farine de riz, eau, sucre, boulettes) ; tableau de proportionnalité qui se
   remplit au fil des questions : pour 2 (moitié), 6 (4 + 2), 10 (4 + 4 + 2), 1 (passage à l'unité), puis l'inverse :
   avec tant de farine, pour combien de personnes ? */
let recetteEtat=null;
function drawRecette(R){drawBox(6,6,308,168);txt('LES DANGO D\'UMÉ',18,14,'#c84a2a');
  // les boulettes : trois couleurs sur une brochette, comme les vrais dango
  for(let k=0;k<3;k++){ctx.fillStyle='#8a6a3a';ctx.fillRect(244+k*22,140,2,30);[['#f4a8c0',0],['#fff8ec',8],['#a8d890',16]].forEach(([c,dy])=>{ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(245+k*22,144+dy,5,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(245+k*22,144+dy,4,0,7);ctx.fill()})}
  // tableau de proportionnalité : une colonne par nombre de personnes
  const L=[['Personnes','p'],['Farine (g)','f'],['Eau (mL)','e'],['Sucre (g)','s'],['Boulettes','b']],x0=14,y0=52,lw=66,cw=38,rh=13;
  ctx.fillStyle='#fffaf0';ctx.fillRect(x0,y0,lw+cw*R.cols.length,L.length*rh);ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.strokeRect(x0+.5,y0+.5,lw+cw*R.cols.length,L.length*rh);
  L.forEach(([nom,k],j)=>{const y=y0+j*rh;if(j){ctx.beginPath();ctx.moveTo(x0,y+.5);ctx.lineTo(x0+lw+cw*R.cols.length,y+.5);ctx.stroke()}txt(nom,x0+4,y+3,j?INK:'#5a6a8a');
    R.cols.forEach((col,i)=>{const X=x0+lw+i*cw,cur=R.cur&&R.cur[0]===i&&R.cur[1]===k;if(cur){ctx.fillStyle='#fbe6ad';ctx.fillRect(X+1,y+1,cw-1,rh-1)}
      const v=col[k],t=v===undefined?'':v===null?'?':fmt(v);txt(t,X+cw/2-tw(t)/2,y+3,cur?'#c84a2a':j===0?'#5a6a8a':col.ok&&col.ok[k]?'#2a7a3a':INK)})});
  R.cols.forEach((c,i)=>{ctx.beginPath();ctx.moveTo(x0+lw+i*cw+.5,y0);ctx.lineTo(x0+lw+i*cw+.5,y0+L.length*rh);ctx.stroke()});
  txt('Pour '+R.base.p+' personnes : '+R.base.f+' g de farine de riz,',18,26);txt(R.base.e+' mL d\'eau, '+R.base.s+' g de sucre : '+R.base.b+' dango.',18,37)}
async function recetteUme(){const MAX=12;let pts=0;const fin=a=>mjFin('recette','recetteRecord',pts,MAX,a,'Umé','Les dango sont prêts !');
  const base={p:4,f:pick3([200,240,280]),e:pick3([160,180,200]),s:pick3([40,60,80]),b:12},par=k=>base[k]/base.p;
  const R={base,cols:[{...base,ok:{}}],cur:null};recetteEtat=R;const dessin=()=>drawRecette(R);
  await say('Bienvenue ! Je suis Umé. Ma recette de dango est pour 4 personnes... et mes clients ne viennent jamais à 4 ! Tu m\'aides ?','Umé',dessin);
  const Q=[ // [personnes, ingrédient, indice, corrigé]
    [2,'f','2 personnes, c\'est deux fois moins que 4 : prends la moitié de la farine.',v=>'La moitié de '+base.f+' g : '+v+' g.'],
    [6,'e','6 personnes, c\'est 4 personnes + 2 personnes : ajoute l\'eau pour 4 et l\'eau pour 2.',v=>base.e+' + '+base.e/2+' = '+v+' mL.'],
    [6,'b','Pour 4 personnes, 12 dango : combien par personne ? Puis pour 6.',v=>'12 dango pour 4, c\'est 3 par personne : 6 × 3 = '+v+' dango.'],
    [10,'s','10 personnes, c\'est 4 + 4 + 2 personnes. Ou bien : combien de fois 4 personnes ?',v=>base.s+' + '+base.s+' + '+base.s/2+' = '+v+' g.'],
    [1,'f','Pour 1 personne : partage la farine pour 4 personnes en 4.',v=>base.f+' ÷ 4 = '+v+' g par personne.']];
  for(const [p,k,ind,cor] of Q){let col=R.cols.find(c=>c.p===p);if(!col){col={p,ok:{}};R.cols.push(col)}col[k]=null;R.cur=[R.cols.indexOf(col),k];
    const v=par(k)*p,nomI={f:'de farine (g)',e:'d\'eau (mL)',s:'de sucre (g)',b:'de dango'}[k];
    const r=await mjQuestion({q:'Pour '+p+' personne'+(p>1?'s':'')+', combien '+nomI+' ?',attendu:v,dessin,qui:'Umé',ctx:'Recette pour 4 personnes : '+base.f+' g de farine de riz, '+base.e+' mL d\'eau, '+base.s+' g de sucre, 12 dango.',indice:ind,corrige:cor(v)});
    if(r===null){recetteEtat=null;return fin(true)}pts+=r;col[k]=v;col.ok[k]=true;R.cur=null}
  // L'inverse : avec tant de farine, pour combien de personnes ?
  const P=pick3([7,9,14]),stock=par('f')*P,col={p:null,f:stock,ok:{}};R.cols.push(col);R.cur=[R.cols.length-1,'p'];
  const r=await mjQuestion({q:'Avec '+stock+' g de farine, pour combien de personnes ?',attendu:P,dessin,qui:'Umé',ctx:'Il me reste '+stock+' g de farine de riz. Il en faut '+par('f')+' g par personne.',
    indice:'Il faut '+par('f')+' g de farine par personne : combien de fois '+par('f')+' g dans '+stock+' g ?',corrige:stock+' ÷ '+par('f')+' = '+P+' personnes.'});
  if(r===null){recetteEtat=null;return fin(true)}pts+=r;col.p=P;col.ok.p=true;R.cur=null;
  await say('Regarde le tableau : quand on multiplie le nombre de personnes, toutes les quantités sont multipliées par le même nombre. C\'est un tableau de proportionnalité !','Umé',dessin);
  recetteEtat=null;return fin(false)}
TALK.ume=async()=>{if(!F.umeVu){F.umeVu=true;await say('Des dango tout chauds ! Farine de riz, eau, sucre... et beaucoup de calculs.','Umé')}
  const c=await choose(['Cuisiner avec Umé','Pas maintenant'],{prompt:'Record : '+(F.recetteRecord||0)+'/12. '+medTexte('recette')});
  if(c===0)return recetteUme();return say('Reviens quand tu as faim !','Umé')};
MEDAILLES.recette={qui:'Umé',bronze:[7,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[11,'trois Super Potions',()=>{items.superpotion=(items.superpotion||0)+3}],or:[99,'',()=>{}]};

/* ---------- 3. La course de traîneau de Sven (Lac Gelé) ----------
   Quatre courses sur la piste du lac (animation : le traîneau fait le tour, l'horloge défile, les passages aux postes
   s'affichent). Questions : durée d'une course (min et s, puis en secondes), somme de trois étapes (avec retenue sur
   les secondes) et heure d'arrivée (qui passe l'heure ronde), retard sur le record, durée de 12 tours. */
let traineauEtat=null;
function drawPiste(o){drawBox(6,6,308,150);txt('LA COURSE DU LAC GELÉ',18,14,'#c84a2a');
  const cx=84,cy=88,rx=60,ry=46;ctx.fillStyle='#e8f0f8';ctx.fillRect(14,26,146,124);   // neige
  ctx.fillStyle='#bfe0f6';ctx.beginPath();ctx.ellipse(cx,cy,rx-14,ry-12,0,0,7);ctx.fill();ctx.fillStyle='#d8eefc';ctx.fillRect(cx-30,cy-10,22,2);ctx.fillRect(cx+8,cy+8,18,2);
  ctx.setLineDash([3,3]);ctx.strokeStyle='#8aa0b8';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();ctx.setLineDash([]);
  const pt=t=>{const a=-Math.PI/2+t*2*Math.PI;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]};
  (o.postes||[]).forEach((t,i)=>{const [x,y]=pt(t);ctx.fillStyle=OUT;ctx.fillRect(x-1,y-12,2,12);ctx.fillStyle=i===o.postes.length-1?'#e04040':'#3a6ad0';ctx.fillRect(x+1,y-12,7,5);txt(String(i+1),x+10,y-14,'#3a4a6a')});
  {const [x,y]=pt(0);ctx.fillStyle=OUT;ctx.fillRect(x-1,y-14,2,14);for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#fff':'#282828';ctx.fillRect(x+1+k*2,y-14,2,3);ctx.fillStyle=k%2?'#282828':'#fff';ctx.fillRect(x+1+k*2,y-11,2,3)}}
  // le traîneau et ses chiens
  const t=o.t||0,[sx,sy]=pt(t%1),[dx,dy]=pt((t+.035)%1);ctx.fillStyle='#8a5a2a';ctx.fillRect(Math.round(sx)-3,Math.round(sy)-2,7,4);ctx.fillStyle='#3a2a1a';ctx.fillRect(Math.round(sx)-3,Math.round(sy)+2,7,1);
  for(let k=0;k<2;k++){const [qx,qy]=pt((t+.02+k*.02)%1);ctx.fillStyle='#d8d0c0';ctx.fillRect(Math.round(qx)-2,Math.round(qy)-2,4,3);ctx.fillStyle=OUT;ctx.fillRect(Math.round(qx)-2,Math.round(qy)+1,4,1)}
  // l'horloge et le relevé des passages
  ctx.fillStyle='#2a3048';ctx.fillRect(164,26,142,22);const h=o.heure!=null?fmtHeure(o.heure):o.chrono!=null?'Chrono : '+fmtDuree(Math.floor(o.chrono)):'';txt(h,235-tw(h)/2,33,'#ffe6a0');
  let y=54;for(const l of wrap(o.titre||'',138)){txt(l,166,y,'#5a6a8a');y+=11}y+=2;for(const l of o.releve||[]){txt(l,166,y);y+=11}}
// Le traîneau fait son tour : etapes = durées (s) de chaque morceau ; on affiche l'horloge (si depart) ou le chrono.
function courir(o,etapes,depart,noms){return new Promise(res=>{const tot=etapes.reduce((a,b)=>a+b,0),ms=3600,bornes=[];let acc=0;
  for(const e of etapes){acc+=e;bornes.push(acc)}o.postes=bornes.map(b=>b/tot);o.releve=depart!=null?['Départ '+fmtHeure(depart)]:[];o.chrono=depart!=null?null:0;let t0=0,k=0;
  ui={update(dt){t0+=dt;const f=Math.min(1,t0/ms);o.t=f;const ecoule=f*tot;o.heure=depart!=null?depart+ecoule:null;if(depart==null)o.chrono=ecoule;
      while(k<bornes.length&&ecoule>=bornes[k]-1e-9){o.releve.push((noms&&noms[k]||'Poste '+(k+1))+(depart!=null?' '+fmtHeure(depart+bornes[k]):' : '+fmtDuree(etapes[k])));sfx('move');k++}
      if(f>=1){sfx('accept');ui=null;res()}},draw(){drawPiste(o);textPanel();txt('Les chiens de Sven filent sur la glace !',14,192)}}})}
async function traineauSven(){const MAX=14;let pts=0;const fin=a=>{traineauEtat=null;return mjFin('traineau','traineauRecord',pts,MAX,a,'Sven','Belle saison de courses !')};
  const o={titre:'',releve:[],t:0};traineauEtat=o;const dessin=()=>drawPiste(o);
  const Q=async q=>{o.q=q;const r=await mjQuestion({qui:'Sven',dessin,texte:true,parse:a=>parseHMS(a,q.unite),...q});if(r===null)return true;pts+=r;return false};
  await say('Je suis Sven, meneur de chiens. Je note les temps de mes chiens... mais je calcule moins vite que je ne glisse. Tu m\'aides ?','Sven',dessin);
  // Course 1 : départ et arrivée à l'horloge
  const d1=pick3([135,150,165,170]),h1=14*3600+5*60+pick3([10,20,35]);o.titre='Course 1 : un tour';
  await courir(o,[d1],h1,['Arrivée']);
  if(await Q({q:'Durée de la course ? (en min et s)',attendu:d1,ctx:'Départ : '+fmtHeure(h1)+'. Arrivée : '+fmtHeure(h1+d1)+'.',exemple:'ex. : 1 min 45 s',
    indice:'Compte d\'abord jusqu\'à la minute ronde suivante, puis jusqu\'à l\'arrivée.',corrige:'De '+fmtHeure(h1)+' à '+fmtHeure(h1+d1)+' : '+fmtDuree(d1)+'.'}))return fin(true);
  if(await Q({q:'Et en secondes ?',attendu:d1,unite:'s',ctx:'La course a duré '+fmtDuree(d1)+'.',exemple:'ex. : 90',
    indice:'1 min = 60 s. '+fmtDuree(d1)+' = '+Math.floor(d1/60)+' × 60 s + '+d1%60+' s.',corrige:Math.floor(d1/60)+' × 60 + '+d1%60+' = '+d1+' s.'}))return fin(true);
  // Course 2 : trois étapes au chrono, puis l'heure d'arrivée (qui passe l'heure ronde)
  const e=[60+pick3([35,40,45,50]),120+pick3([25,30,35,40]),pick3([40,45,50,55])],tot=e[0]+e[1]+e[2];o.titre='Course 2 : la grande boucle';
  await courir(o,e,null,['Étape 1','Étape 2','Étape 3']);
  if(await Q({q:'Durée totale des trois étapes ? (en min et s)',attendu:tot,ctx:'Étape 1 : '+fmtDuree(e[0])+'. Étape 2 : '+fmtDuree(e[1])+'. Étape 3 : '+fmtDuree(e[2])+'.',exemple:'ex. : 4 min 20 s',
    indice:'Additionne les minutes, puis les secondes. 60 s, c\'est 1 min de plus !',corrige:'Minutes : 1 + 2 = 3 ; secondes : '+e[0]%60+' + '+e[1]%60+' + '+e[2]+' = '+(e[0]%60+e[1]%60+e[2])+' s. En tout : '+fmtDuree(tot)+'.'}))return fin(true);
  const h2=15*3600+57*60+pick3([15,25,35,45]);
  if(await Q({q:'À quelle heure arrive le traîneau ?',attendu:h2+tot,ctx:'Sven est parti à '+fmtHeure(h2)+'. La boucle dure '+fmtDuree(tot)+'.',exemple:'ex. : 9 h 05 min 30 s',
    indice:'Ajoute '+fmtDuree(tot)+' à '+fmtHeure(h2)+'. Quand on dépasse 59 min, on passe à l\'heure suivante.',corrige:fmtHeure(h2)+' + '+fmtDuree(tot)+' : il arrive à '+fmtHeure(h2+tot)+'.'}))return fin(true);
  // Course 3 : le record
  const rec=4*60+pick3([48,52,56]),ret=pick3([13,15,17]),t3=rec+ret;   // le temps passe toujours les 5 mino.titre='Course 3 : battre le record ?';
  await courir(o,[t3],null,['Arrivée']);
  if(await Q({q:'Combien de secondes de retard sur le record ?',attendu:ret,unite:'s',ctx:'Le record du lac : '+fmtDuree(rec)+'. Les chiens ont mis '+fmtDuree(t3)+'.',exemple:'ex. : 12',
    indice:'De '+fmtDuree(rec)+' à 5 min, puis de 5 min à '+fmtDuree(t3)+'.',corrige:'De '+fmtDuree(rec)+' à 5 min : '+(300-rec)+' s ; puis '+(t3-300)+' s. Retard : '+ret+' s.'}))return fin(true);
  // Course 4 : l'endurance
  o.titre='Course 4 : l\'endurance';o.releve=['12 tours de','2 min 15 s chacun'];o.chrono=null;o.heure=null;
  if(await Q({q:'Durée des 12 tours ? (en min)',attendu:27*60,unite:'min',ctx:'Pour l\'entraînement, les chiens font 12 tours du lac, chacun en 2 min 15 s.',exemple:'ex. : 25 min',
    indice:'12 × 2 min = 24 min, et 12 × 15 s = 180 s. Combien de minutes font 180 s ?',corrige:'12 × 2 min = 24 min et 12 × 15 s = 180 s = 3 min : 27 min en tout.'}))return fin(true);
  if(await Q({q:'Combien de minutes de moins qu\'une demi-heure ?',attendu:3*60,unite:'min',ctx:'Les 12 tours durent 27 min.',exemple:'ex. : 5',
    indice:'Une demi-heure, c\'est 30 min.',corrige:'30 − 27 = 3 min.'}))return fin(true);
  return fin(false)}
TALK.sven=async()=>{if(!F.svenVu){F.svenVu=true;await say('Hé ! Tu as vu mes chiens ? Sur le lac gelé, ils volent !','Sven')}
  const c=await choose(['Chronométrer les courses','Pas maintenant'],{prompt:'Record : '+(F.traineauRecord||0)+'/14. '+medTexte('traineau')});
  if(c===0)return traineauSven();return say('Reviens quand tu veux.','Sven')};
MEDAILLES.traineau={qui:'Sven',bronze:[8,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[12,'deux Plumes véloces et un Rappel',()=>{items.plume=(items.plume||0)+2;items.rappel=(items.rappel||0)+1}],or:[99,'',()=>{}]};
