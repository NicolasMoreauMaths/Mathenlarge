/* Mini-jeux rejouables.
   L'étal de Rosalie (maison de la soupe, Halle-Grain) : tenir l'étal du marché pendant 5 clients. Pour chacun :
   le total de sa commande, puis la monnaie à rendre sur son billet (décimaux, au centime près). Deux essais par
   question (un indice après l'erreur) ; 0,30 écu par bonne réponse du premier coup, 0,15 au second. Record dans
   F.etalRecord ; une première partie parfaite rapporte un Remède. Les commandes grossissent au fil des clients. */
const ETAL=[{nom:'pain',pl:'pains',lab:'Pain',p:135,ic:[1,7]},{nom:'barquette de champignons',pl:'barquettes de champignons',lab:'Champignons',p:85,ic:[3,7]},
  {nom:'banane',pl:'bananes',lab:'Banane',p:45,ic:[3,8]},{nom:'bouteille de lait',pl:'bouteilles de lait',lab:'Lait',p:120,ic:[0,8]},
  {nom:'bouquet d\'herbes',pl:'bouquets d\'herbes',lab:'Herbes',p:60,ic:[2,8]},{nom:'bouquet de fleurs',pl:'bouquets de fleurs',lab:'Fleurs',p:250,ic:[5,8]}];
const CLIENTS=['client1','client2','client3','client4','client5','client6','client7','client8'];   // sprites Tiny Neighbours (CHARS)
const NOMBRES=['','un','deux','trois','quatre','cinq'];
let etalCommande=null;   // commande en cours (lue par les tests)
// Commande du k-ième client (0 à 4) : 1 produit, puis 2, puis 3 ; billet = le plus petit qui suffit.
// Grand marché (expert) : 2, puis 3, puis 4 produits, jusqu'à 5 de chaque.
function commande(k,expert){const n=expert?(k<2?2:k<5?3:4):(k<2?1:k<4?2:3),lignes=[],pris=new Set();
  while(lignes.length<n){const i=Math.floor(Math.random()*ETAL.length);if(pris.has(i))continue;pris.add(i);
    lignes.push({e:ETAL[i],q:expert?1+Math.floor(Math.random()*5):k<2?2+Math.floor(Math.random()*3):1+Math.floor(Math.random()*3)})}
  const total=lignes.reduce((s,l)=>s+l.q*l.e.p,0),billet=[500,1000,2000,5000].find(b=>b>total);
  const dit=l=>(l.q===1?(/^(barquette|banane|bouteille)/.test(l.e.nom)?'une ':'un ')+l.e.nom:NOMBRES[l.q]+' '+l.e.pl);
  const texte=lignes.length===1?dit(lignes[0]):lignes.slice(0,-1).map(dit).join(', ')+' et '+dit(lignes[lignes.length-1]);
  return {lignes,total,billet,texte:texte.charAt(0).toUpperCase()+texte.slice(1)+', s\'il vous plaît !',qui:CLIENTS[Math.floor(Math.random()*CLIENTS.length)]}}
// Dessin : l'étal (ardoise des prix) et le client.
function drawEtal(o){drawBox(6,6,308,120);ctx.fillStyle='#8a5a2a';ctx.fillRect(14,104,196,14);ctx.fillStyle='#b07a40';ctx.fillRect(14,104,196,3);
  ctx.fillStyle='#2e3a34';ctx.fillRect(14,12,196,90);txt('PRIX (en écus)',22,16,'#f2e6c8');
  ETAL.forEach((e,i)=>{const y=30+i*12;if(IM.items)ctx.drawImage(IM.items,e.ic[0]*16,e.ic[1]*16,16,16,22,y-3,12,12);
    txt(e.lab,40,y,'#f2e6c8');const pr=fmtP(e.p);txt(pr,200-tw(pr),y,'#ffe08a')});
  if(o){drawChar(o.qui,'down',0,226,30,4);
    if(o.billet&&o.montreBillet){ctx.fillStyle='#4a8a4a';ctx.fillRect(220,100,60,18);ctx.fillStyle='#d8f0c8';ctx.fillRect(222,102,56,14);const b=fmtP(o.billet);txt(b,250-tw(b)/2,106,'#2a5a2a')}}}
// Une question : deux essais ; renvoie 2 (premier coup), 1 (second) ou 0 ; null si on abandonne.
async function etalQuestion(q,attendu,o,ctx0,indice){
  for(let essai=0;essai<2;essai++){const a=await askNumber(q,()=>drawEtal(o),ctx0);if(a===null)return null;const v=parseAns(a);
    if(v!==null&&Math.round(v*100)===attendu){sfx('accept');return essai===0?2:1}
    syn('bump');if(essai===0)await say(indice,'Rosalie',()=>drawEtal(o))}
  await say('C\'était '+fmtP(attendu)+' écus. Pas grave, on continue !','Rosalie',()=>drawEtal(o));return 0}
async function etalRosalie(expert){const N=expert?8:5,MAX=4*N;
  await say(expert?'Le grand marché ! 8 clients, et des paniers bien remplis. Pour chacun : le total, puis la monnaie.':'Voici mon étal. Les prix sont sur l\'ardoise. Pour chaque client : le total, puis la monnaie à rendre.','Rosalie',()=>drawEtal(null));
  let pts=0,gain=0;
  for(let k=0;k<N;k++){const o=commande(k,expert);etalCommande=o;
    await say(o.texte,'Client',()=>drawEtal(o));
    const detail=o.lignes.map(l=>l.q+' × '+fmtP(l.e.p)).join(' + ');
    const r1=await etalQuestion('Combien ça fait, en écus ?',o.total,o,o.texte,
      o.lignes.length===1?'Multiplie le prix par la quantité : '+detail+'.':'Calcule chaque produit ('+detail+'), puis ajoute.');
    if(r1===null)break;
    o.montreBillet=true;const rendu=o.billet-o.total;
    const r2=await etalQuestion('Le client donne un billet de '+fmtP(o.billet)+' écus. Combien lui rends-tu ?',rendu,o,
      'La commande coûte '+fmtP(o.total)+' écus. Le client donne '+fmtP(o.billet)+' écus.',
      'Il faut aller de '+fmtP(o.total)+' à '+fmtP(o.billet)+' : '+fmtP(o.billet)+' - '+fmtP(o.total)+'.');
    if(r2===null)break;
    pts+=r1+r2;gain+=(r1===2?30:r1===1?15:0)+(r2===2?30:r2===1?15:0)}
  etalCommande=null;F.money=(F.money||0)+gain;const rec=expert?'etalRecord2':'etalRecord',ancien=F[rec]||0;F[rec]=Math.max(ancien,pts);
  await say('Fini pour aujourd\'hui ! Tu as marqué '+pts+' points sur '+MAX+'. Voici ta part : '+fmtP(gain)+' écus.'+(pts>ancien?' Nouveau record !':' Ton record : '+ancien+' points.'),'Rosalie');
  await medailles('etal',pts,expert);save()}

/* ---------- Le concours de pêche de Port-Sablier (Tiny Coast) ----------
   5 lancers. Le juge annonce la profondeur du banc ; on descend l'hameçon le long d'une règle graduée verticale
   (demi-droite graduée : demi-mètres, dixièmes, profondeur en cm, quarts, puis une règle « zoomée » qui ne
   commence pas à 0, graduée tous les 0,05 m) et on ferre avec A : il faut être plus près de la bonne graduation
   que de ses voisines. Puis la toise du juge mesure la prise en m, mm ou dm : la noter en cm dans le carnet.
   Deux essais par question (2 points, puis 1) ; 0,30 écu par bonne réponse du premier coup, 0,15 au second.
   Carnet des espèces F.carnetPeche (espèce -> plus grande longueur en cm), record F.pecheRecord ; le premier
   20/20 rapporte l'Hameçon doré (F.hamecon : avec la Canne, ça mord à tous les coups, src/objets.js). */
// Espèces (f : féminin ; court : nom abrégé dans le carnet) : icône [colonne, ligne] de tc_poissons, profondeurs où on les trouve (m), longueurs possibles (cm).
const POISSONS=[{nom:'sardine',f:1,ic:[0,3],p:[0,2],l:[12,20]},{nom:'crevette',f:1,ic:[2,17],p:[0,2.5],l:[4,9]},
  {nom:'méduse',f:1,ic:[1,21],p:[0,2],l:[10,30]},{nom:'maquereau',ic:[3,6],p:[0,3],l:[25,40]},
  {nom:'poisson-clown',court:'p.-clown',ic:[0,10],p:[0.5,3],l:[7,11]},{nom:'hippocampe',ic:[5,21],p:[1,3.5],l:[8,15]},
  {nom:'rouget',ic:[4,16],p:[1.5,4],l:[15,30]},{nom:'poisson-ange',court:'p.-ange',ic:[4,12],p:[2,4.5],l:[12,25]},
  {nom:'dorade',f:1,ic:[4,9],p:[2,5],l:[25,45]},{nom:'poisson-globe',court:'p.-globe',ic:[4,8],p:[2.5,5],l:[15,35]},
  {nom:'étoile de mer',court:'étoile mer',f:1,ic:[2,15],p:[3,6],l:[10,25]},{nom:'crabe',ic:[0,18],p:[3,6],l:[8,20]},
  {nom:'poulpe',ic:[2,21],p:[3.5,6],l:[30,90]},{nom:'homard',ic:[0,19],p:[4,6],l:[25,50]},{nom:'baudroie',f:1,ic:[0,7],p:[4,6],l:[40,100]}];
const fmtD=(n,d)=>String(+n.toFixed(d===undefined?3:d)).replace('.',',');
let pecheLancer=null;   // lancer en cours (lu par les tests)
const pick=a=>a[Math.floor(Math.random()*a.length)];
// Règle du k-ième lancer : [min, max] en m, pas des graduations, cible, façon de l'annoncer.
function regleLancer(k){
  // grand concours : trois règles de plus
  if(k===5)return {min:0,max:3,pas:.25,cible:pick([.75,1.25,1.75,2.25,2.75]),mode:'m'};
  if(k===6)return {min:0,max:2,pas:1/3,cible:pick([1,2,4,5])/3,mode:'tiers'};
  if(k===7){const a=pick([1,2,3]);return {min:a,max:a+.1,pas:.01,cible:a+pick([2,3,4,6,7,8])/100,mode:'m',zoom:true}}
  if(k===0)return {min:0,max:5,pas:.5,cible:pick([.5,1.5,2.5,3.5,4.5]),mode:'m'};
  if(k===1)return {min:0,max:2,pas:.1,cible:pick([3,4,6,7,8,12,13,14,16,17,18])/10,mode:'m'};
  if(k===2)return {min:0,max:1,pas:.1,cible:pick([2,3,4,6,7,8])/10,mode:'cm'};
  if(k===3)return {min:0,max:2,pas:.25,cible:pick([1,3,5,7])/4,mode:'quart'};
  const a=pick([2,3,4]);return {min:a,max:a+1,pas:.05,cible:a+pick([3,7,9,11,13,17])/20,mode:'m',zoom:true}}
// Une valeur, écrite comme le juge l'a annoncée : 1,3 m ; 70 cm ; 3/4 m.
function ecritProf(v,mode){if(mode==='cm')return Math.round(v*100)+' cm';if(mode==='tiers'){const n=Math.round(v*3);return (n%3===0?n/3:n+'/3')+' m'}if(mode==='quart'){const n=Math.round(v*4);return (n%4===0?n/4:n%2===0?(n/2)+'/2':n+'/4')+' m'}return fmtD(v,2)+' m'}
const Y0P=52,Y1P=212;   // haut et bas de la règle (pixels)
function profAt(R,hy){return R.min+(hy-Y0P)/(Y1P-Y0P)*(R.max-R.min)}
function drawPeche(R,o){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#9ad4f0');g.addColorStop(.17,'#cfeaf6');g.addColorStop(.18,'#3a9ad0');g.addColorStop(1,'#0e3a6a');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++){const x=(i*47+frame*.01)%W;ctx.fillRect(x,43,10,1)}
  // poissons qui passent (décor)
  if(IM.tc_poissons){ctx.globalAlpha=.3;for(let i=0;i<5;i++){const sp=POISSONS[(i*4+3)%POISSONS.length],x=((frame*(.008+i*.002)+i*90)%260)+130,y=70+i*30+Math.sin(frame/700+i)*5;
    ctx.drawImage(IM.tc_poissons,sp.ic[0]*16,sp.ic[1]*16,16,16,Math.round(x),Math.round(y),16,16)}ctx.globalAlpha=1}
  // ponton, héros et canne
  ctx.fillStyle='#7a4a24';ctx.fillRect(0,34,74,8);ctx.fillStyle='#9a6434';for(let x=0;x<74;x+=12)ctx.fillRect(x+1,35,10,2);ctx.fillStyle='#5a3418';ctx.fillRect(10,42,4,16);ctx.fillRect(58,42,4,16);
  drawChar('joueur','right',0,44,20);ctx.strokeStyle='#5a3418';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(58,30);ctx.lineTo(116,14);ctx.stroke();ctx.lineWidth=1;
  // la règle graduée
  ctx.fillStyle=OUT;ctx.fillRect(89,Y0P-4,13,Y1P-Y0P+8);ctx.fillStyle='#f4ecd8';ctx.fillRect(90,Y0P-3,11,Y1P-Y0P+6);
  const N=Math.round((R.max-R.min)/R.pas);
  for(let i=0;i<=N;i++){const v=R.min+i*R.pas,y=Math.round(Y0P+i*(Y1P-Y0P)/N),ent=Math.abs(v-Math.round(v))<1e-6,demi=Math.abs(v*2-Math.round(v*2))<1e-6,dix=Math.abs(v*10-Math.round(v*10))<1e-6;
    const cinq=Math.abs(v*20-Math.round(v*20))<1e-6,L=ent?11:demi?8:(R.pas<.1&&dix)?6:(R.pas<.05&&cinq)?5:4;ctx.fillStyle=INK;ctx.fillRect(101-L,y,L,1);
    if(ent||i===0||i===N){const t=fmtD(v,ent?0:2)+' m';txt(t,86-tw(t),y-3,'#ffffff')}}   // nombres aux entiers et aux deux bouts
  if(R.zoom)txt('ZOOM',40,Y0P+76,'#ffe08a');   // la règle ne commence pas à 0 : seule une partie de la profondeur est montrée
  // erreur précédente : où était l'hameçon
  if(o.rate!=null){const y=Y0P+(o.rate-R.min)/(R.max-R.min)*(Y1P-Y0P);ctx.fillStyle='#ff6060';ctx.fillRect(103,Math.round(y)-1,6,3)}
  // ligne et hameçon
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.moveTo(116.5,14);ctx.lineTo(116.5,o.hy);ctx.stroke();
  ctx.fillStyle='#e04848';ctx.fillRect(101,Math.round(o.hy),15,1);
  ctx.strokeStyle='#e8e0c0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(113,Math.round(o.hy)+3,3,0,Math.PI);ctx.stroke();ctx.lineWidth=1;
  // le panneau du juge
  drawBox(148,44,166,104);txt('LANCER '+(o.k+1)+'/'+(o.n||5),160,54,'#c84a2a');txt('Le banc est à :',160,70);
  txt(ecritProf(R.cible,R.mode),160,84,'#2a5a8a',BIG);
  if(o.msg)wrap(o.msg,146).slice(0,3).forEach((l,i)=>txt(l,160,108+i*12,'#d04040'));
  else{txt('Place l\'hameçon',160,108);txt('à cette profondeur,',160,120);txt('puis ferre !',160,132)}
  drawBox(148,152,166,30);txt('Carnet : '+Object.keys(F.carnetPeche||{}).length+'/'+POISSONS.length,160,163,'#4a6a4a');
  ctx.fillStyle='rgba(20,30,50,.75)';ctx.fillRect(0,224,W,16);txt('Haut/bas : hameçon  A : ferrer  B : fin',4,228,'#d8e8f8')}
// Descendre l'hameçon et ferrer : rend la profondeur atteinte (m), ou null si on quitte.
function placerHamecon(R,o){return new Promise(res=>{let hold=0,t0=0;   // A ignoré au début : pas de ferrage par erreur en fermant un dialogue
  ui={fn:'peche',update(dt){t0+=dt;const d=heldDir();if(t0<500){take('a');take('b')}if(take('up'))o.hy-=1;if(take('down'))o.hy+=1;
      if(d==='up'||d==='down'){hold+=dt;if(hold>200)o.hy+=(d==='down'?1:-1)*dt*.045}else hold=0;
      o.hy=Math.max(Y0P,Math.min(Y1P,o.hy));
      if(take('b')||take('menu')){ui=null;res(null)}else if(take('a')){sfx('accept');ui=null;res(profAt(R,o.hy))}},
    draw(){drawPeche(R,o)}}})}
// Fiche de la prise (et la toise) au-dessus du champ de réponse.
function drawPrise(p){drawBox(6,6,308,120);if(IM.tc_poissons)ctx.drawImage(IM.tc_poissons,p.e.ic[0]*16,p.e.ic[1]*16,16,16,24,30,64,64);
  txt(p.e.nom.charAt(0).toUpperCase()+p.e.nom.slice(1),104,26,'#2a5a8a');if(p.toise){txt('La toise indique :',104,50);txt(p.toise,104,66,'#c84a2a',BIG)}
  if(p.cm!=null){txt('Carnet : '+fmtD(p.cm,1)+' cm',104,96,'#4a6a4a')}}
async function concoursPeche(expert){const N=expert?8:5,MAX=4*N;
  await say((expert?'Le grand concours : huit lancers, et des règles plus fines (quarts, tiers, centièmes).':'Cinq lancers.')+' Pour chacun, je te donne la profondeur du banc : descends ton hameçon pile à la bonne graduation, puis ferre avec A !','Juge du concours');
  await say('Ensuite, ma toise mesure ta prise. Note sa longueur en centimètres dans ton carnet. Deux essais à chaque fois.','Juge du concours');
  F.carnetPeche=F.carnetPeche||{};let pts=0,gain=0,stop=false;
  for(let k=0;k<N&&!stop;k++){const R=regleLancer(k);pecheLancer=R;const o={k,n:N,hy:Y0P,rate:null,msg:''};R.o=o;let r1=0;
    for(let essai=0;essai<2;essai++){const v=await placerHamecon(R,o);if(v===null){stop=true;break}
      if(Math.abs(v-R.cible)<=R.pas/2+1e-9){r1=essai?1:2;sfx('catch');break}   // plus près de la bonne graduation que des voisines (milieu compris)
      syn('bump');const lu=R.min+Math.round((v-R.min)/R.pas)*R.pas;o.rate=lu;
      o.msg=essai?'':'Raté ! Ton hameçon était vers '+ecritProf(lu,R.mode)+'.';
      if(essai===0)await say('Raté ! Ton hameçon s\'est arrêté vers '+ecritProf(lu,R.mode)+'. Le banc est à '+ecritProf(R.cible,R.mode)+' : compte bien les graduations.','Juge du concours',()=>drawPeche(R,o))}
    if(stop)break;
    if(!r1){await say('Tu remontes... une vieille botte ! Le banc était à '+ecritProf(R.cible,R.mode)+'. Ça ne compte pas, mais on continue.','Juge du concours');continue}
    // la prise : une espèce de cette profondeur, mesurée à la toise
    const L=POISSONS.filter(e=>R.cible>=e.p[0]&&R.cible<=e.p[1]),e=pick(L.length?L:POISSONS),demi=k>=3&&Math.random()<.5;
    const cm=Math.floor(e.l[0]+Math.random()*(e.l[1]-e.l[0]+1))+(demi?.5:0),u=k===0||k===3?'m':k===1?'mm':k===2?'dm':pick(['m','mm','dm']);
    const toise=u==='m'?fmtD(cm/100)+' m':u==='mm'?fmtD(cm*10)+' mm':fmtD(cm/10)+' dm',p={e,toise,cm:null};R.cm=cm;
    await say('Ça mord ! '+(e.f?'Une ':'Un ')+e.nom+' !','Juge du concours',()=>drawPrise(p));
    let r2=0;
    for(let essai=0;essai<2;essai++){const a=await askNumber('Sa longueur en cm ?',()=>drawPrise(p),'La toise du juge indique '+toise+'. Note la longueur en cm dans ton carnet.');
      if(a===null){stop=true;break}const v=parseAns(a);if(v!==null&&Math.abs(v-cm)<1e-6){r2=essai?1:2;sfx('accept');break}
      syn('bump');if(essai===0)await say(u==='m'?'1 m = 100 cm : multiplie par 100.':u==='mm'?'10 mm = 1 cm : divise par 10.':'1 dm = 10 cm : multiplie par 10.','Juge du concours',()=>drawPrise(p))}
    if(stop)break;
    if(!r2)await say('C\'était '+fmtD(cm,1)+' cm. Je l\'écris pour toi.','Juge du concours',()=>drawPrise(p));
    p.cm=cm;const neuf=!(e.nom in F.carnetPeche);F.carnetPeche[e.nom]=Math.max(F.carnetPeche[e.nom]||0,cm);
    if(neuf){sfx('item');await say('Nouvelle espèce dans ton carnet : '+e.nom+' ('+Object.keys(F.carnetPeche).length+'/'+POISSONS.length+') !','Juge du concours',()=>drawPrise(p))}
    pts+=r1+r2;gain+=(r1===2?30:r1?15:0)+(r2===2?30:r2?15:0)}
  pecheLancer=null;F.money=(F.money||0)+gain;const rec=expert?'pecheRecord2':'pecheRecord',ancien=F[rec]||0;F[rec]=Math.max(ancien,pts);
  await say('Fin du concours ! '+pts+' points sur '+MAX+'. Ta part du prix : '+fmtP(gain)+' écus.'+(pts>ancien?' Nouveau record !':' Ton record : '+ancien+' points.'),'Juge du concours');
  await medailles('peche',pts,expert);save()}
// Carnet de pêche : les espèces prises (et la plus grande), les autres en ombre.
function drawCarnet(){drawBox(6,6,308,228);txt('CARNET DE PÊCHE',18,16,'#c84a2a');const C=F.carnetPeche||{};txt(Object.keys(C).length+'/'+POISSONS.length,262,16,'#4a6a4a');
  POISSONS.forEach((e,i)=>{const x=14+(i%3)*96,y=34+Math.floor(i/3)*38,vu=e.nom in C;
    if(IM.tc_poissons){if(!vu)ctx.globalAlpha=.25;ctx.drawImage(IM.tc_poissons,e.ic[0]*16,e.ic[1]*16,16,16,x,y,16,16);ctx.globalAlpha=1}
    txt(vu?(e.court||e.nom):'???',x+18,y+1,vu?INK:'#a0a0b0');if(vu)txt(fmtD(C[e.nom],1)+' cm',x+18,y+13,'#2a5a8a')})}
TALK.juge=async()=>{
  if(!F.jugeVu){F.jugeVu=true;await say('Bienvenue au concours de pêche de Port-Sablier ! Ici, on ne pêche pas au hasard : on lit la profondeur du banc sur la règle.','Juge du concours')}
  const gc=(F.pecheRecord||0)>=16,op=['Participer (5 lancers)'].concat(gc?['Grand concours (8)']:[],['Mon carnet','Pas maintenant']);
  const c=await choose(op,{prompt:'Record : '+(F.pecheRecord||0)+'/20'+(gc?', grand concours : '+(F.pecheRecord2||0)+'/32':' (16 points ouvrent le grand concours)')+'. '+medTexte('peche')});
  if(c===0)return concoursPeche(false);
  if(gc&&c===1)return concoursPeche(true);
  if(op[c]==='Mon carnet'){await waitA(drawCarnet);return}
  return say('Reviens quand tu veux.','Juge du concours')};

/* ---------- L'enclos de Berthe la bergère (Champs de l'Aube, animaux Tiny Farm) ----------
   Périmètre et aire du rectangle, et surtout les distinguer. Trois manches, sur un pré quadrillé (1 case = 1 m²,
   un mouton par m²) ; on change de forme avec gauche/droite, A pour choisir :
   1. même clôture (périmètre fixé), formes différentes : l'enclos où tiennent le plus de moutons (le carré),
      puis son aire ;
   2. même aire (une brebis par m²), formes différentes : celui qui demande le moins de clôture, puis son périmètre ;
   3. le pré du taureau, L m sur l m : périmètre, puis aire.
   Deux essais par question (2 points, puis 1) : 12 points, 0,15 écu par point. Record F.enclosRecord ; le premier
   12/12 rapporte 2 Super Potions (F.enclosParfait). enclosEtat = formes proposées et bonne réponse (tests). */
let enclosEtat=null;
const CASE=12,GX=34,GY=26,GW=20,GH=7;   // une case = 1 m ; grille de 20 m sur 7 m
const melange=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function drawEnclos(L,l,qui){drawBox(6,6,308,120);ctx.fillStyle='#8cc26a';ctx.fillRect(GX-4,GY-4,GW*CASE+8,GH*CASE+8);
  ctx.fillStyle='rgba(50,100,40,.3)';for(let i=0;i<=GW;i++)ctx.fillRect(GX+i*CASE,GY,1,GH*CASE);for(let j=0;j<=GH;j++)ctx.fillRect(GX,GY+j*CASE,GW*CASE,1);
  const x0=GX+Math.floor((GW-L)/2)*CASE,y0=GY+Math.floor((GH-l)/2)*CASE;
  // les animaux : un mouton par case (mouton miniature de face, qui broute), ou le taureau, seul
  if(qui==='vache')drawChar('vache1','right',0,x0+Math.floor(L/2)*CASE-2,y0+Math.floor(l/2)*CASE-4);
  else if(IM.tf_mouton)for(let j=0;j<l;j++)for(let i=0;i<L;i++){const k=(Math.floor(frame/700)+hash(i,j,5))%5===0?1:0;ctx.drawImage(IM.tf_mouton,k*11,0,11,12,x0+i*CASE+1,y0+j*CASE,11,12)}
  // la clôture : lisses sur le tour, un piquet à chaque mètre
  ctx.strokeStyle='#5a3418';ctx.lineWidth=3;ctx.strokeRect(x0,y0,L*CASE,l*CASE);ctx.strokeStyle='#b07a40';ctx.lineWidth=1;ctx.strokeRect(x0,y0,L*CASE,l*CASE);
  ctx.fillStyle='#5a3418';for(let i=0;i<=L;i++)for(const y of [y0,y0+l*CASE])ctx.fillRect(x0+i*CASE-1,y-2,3,4);
  for(let j=1;j<l;j++)for(const x of [x0,x0+L*CASE])ctx.fillRect(x-1,y0+j*CASE-2,3,4);
  const tl=L+' m';txt(tl,x0+L*CASE/2-tw(tl)/2,y0-11,'#2a5a2a');txt(l+' m',x0+L*CASE+6,y0+l*CASE/2-3,'#2a5a2a')}
// Choisir une forme parmi plusieurs (gauche/droite) : rend son indice, ou null si on quitte.
function choisirForme(formes,consigne,qui){return new Promise(res=>{let i=0,t0=0;
  ui={fn:'enclos',update(dt){t0+=dt;if(t0<400){take('a');take('b')}
      if(take('left')||take('up')){i=(i+formes.length-1)%formes.length;sfx('move')}if(take('right')||take('down')){i=(i+1)%formes.length;sfx('move')}
      enclosEtat.i=i;if(take('b')||take('menu')){ui=null;res(null)}else if(take('a')){sfx('accept');ui=null;res(i)}},
    draw(){const [L,l]=formes[i];drawEnclos(L,l,qui);txt('Gauche/droite, puis A',14,12,'#7880a0');txt('Forme '+(i+1)+'/'+formes.length,302-tw('Forme '+(i+1)+'/'+formes.length),12,'#7880a0');
      textPanel();wrap(consigne,290).slice(0,3).forEach((s,k)=>txt(s,14,192+k*14))}}})}
// Une question tapée sur l'enclos affiché : 2 (premier coup), 1 (second), 0, ou null si on abandonne.
async function enclosQuestion(q,attendu,L,l,qui,ctx0,indice){
  for(let essai=0;essai<2;essai++){const a=await askNumber(q,()=>drawEnclos(L,l,qui),ctx0);if(a===null)return null;const v=parseAns(a);
    if(v!==null&&Math.abs(v-attendu)<1e-9){sfx('accept');return essai?1:2}
    syn('bump');if(essai===0)await say(indice,'Berthe',()=>drawEnclos(L,l,qui))}
  await say('C\'était '+attendu+'. On continue !','Berthe',()=>drawEnclos(L,l,qui));return 0}
// Une manche de choix : rend [points, forme retenue] (la bonne forme, montrée si les deux essais échouent).
async function enclosChoix(formes,bonne,consigne,qui,rate){enclosEtat={formes,bonne,i:0};
  for(let essai=0;essai<2;essai++){const c=await choisirForme(formes,consigne,qui);if(c===null)return null;
    if(c===bonne){sfx('catch');return [essai?1:2,formes[bonne]]}
    syn('bump');if(essai===0)await say(rate(formes[c]),'Berthe',()=>drawEnclos(formes[c][0],formes[c][1],qui))}
  return [0,formes[bonne]]}
async function enclosBerthe(expert){
  await say('Mes moutons s\'ennuient dans le petit pré. On va construire des enclos ! Sur mon plan, une case, c\'est un mètre sur un mètre : un mètre carré.','Berthe',()=>drawEnclos(4,2,'mouton'));
  let pts=0;const fini=r=>{if(r===null)return true;pts+=r;return false};
  // 1. Même clôture, aires différentes
  const P=pick([12,16,20]),f1=[];for(let s=1;s<=P/4;s++)f1.push([P/2-s,s]);melange(f1);const b1=f1.findIndex(([a,b])=>a===b);
  let r=await enclosChoix(f1,b1,'J\'ai '+P+' m de clôture, pas un de plus. Quelle forme donne le plus de place à mes moutons ?','mouton',
    ([L,l])=>'Cet enclos fait '+L+' m sur '+l+' m : il a bien '+P+' m de clôture, mais il n\'y tient que '+L*l+' moutons. Essaie une autre forme !');
  if(r===null)return enclosFin(pts,true,expert);pts+=r[0];const s=r[1][0];
  if(!r[0])await say('Le carré de '+s+' m sur '+s+' m : c\'est lui qui a la plus grande aire. Un carré, c\'est un rectangle particulier !','Berthe',()=>drawEnclos(s,s,'mouton'));
  if(fini(await enclosQuestion('Son aire, en m² ?',s*s,s,s,'mouton','Un enclos carré de '+s+' m de côté.','L\'aire d\'un rectangle : longueur × largeur. Ici '+s+' × '+s+'.')))return enclosFin(pts,true,expert);
  await say('Toutes ces formes ont le même périmètre, '+P+' m... mais pas la même aire !','Berthe',()=>drawEnclos(s,s,'mouton'));
  // 2. Même aire, périmètres différents
  const A=pick([12,16,18]),f2=[];for(let d=1;d*d<=A;d++)if(A%d===0&&A/d<=GW)f2.push([A/d,d]);melange(f2);
  let best=0;f2.forEach(([a,b],i)=>{if(a+b<f2[best][0]+f2[best][1])best=i});
  r=await enclosChoix(f2,best,'Il me faut '+A+' m² pour mes '+A+' brebis. La clôture coûte cher : quelle forme en demande le moins ?','mouton',
    ([L,l])=>'Cet enclos fait '+L+' m sur '+l+' m : il faut '+L+' + '+l+' + '+L+' + '+l+' = '+2*(L+l)+' m de clôture. On peut en acheter moins !');
  if(r===null)return enclosFin(pts,true,expert);pts+=r[0];const [L2,l2]=r[1];
  if(fini(await enclosQuestion('Combien de mètres de clôture ?',2*(L2+l2),L2,l2,'mouton','Un enclos de '+L2+' m sur '+l2+' m.','Le périmètre, c\'est le tour de l\'enclos : '+L2+' + '+l2+' + '+L2+' + '+l2+'.')))return enclosFin(pts,true,expert);
  await say('Même aire, '+A+' m²... mais pas le même périmètre !','Berthe',()=>drawEnclos(L2,l2,'mouton'));
  // 3. Le pré du taureau
  const L3=pick([6,7,8,9]),l3=pick([3,4,5]);enclosEtat={L:L3,l:l3};
  await say('Dernier travail : le pré du taureau. Il mesure '+L3+' m sur '+l3+' m.','Berthe',()=>drawEnclos(L3,l3,'vache'));
  if(fini(await enclosQuestion('Clôture pour en faire le tour (m) ?',2*(L3+l3),L3,l3,'vache','Le pré du taureau mesure '+L3+' m sur '+l3+' m.','Fais le tour : '+L3+' + '+l3+' + '+L3+' + '+l3+'.')))return enclosFin(pts,true,expert);
  if(fini(await enclosQuestion('Et son aire, en m² ?',L3*l3,L3,l3,'vache','Le pré du taureau mesure '+L3+' m sur '+l3+' m.','L\'aire : longueur × largeur, '+L3+' × '+l3+'.')))return enclosFin(pts,true,expert);
  if(!expert)return enclosFin(pts,false,false);
  // 4. (grand pré) Une aire exacte avec une clôture donnée : 24 m de clôture, 32 m²
  const f4=[];for(let s=1;s<=6;s++)f4.push([12-s,s]);melange(f4);
  r=await enclosChoix(f4,f4.findIndex(([a,b])=>a*b===32),'J\'ai 24 m de clôture, et il me faut exactement 32 m² pour mes 32 moutons. Quelle forme ?','mouton',
    ([L,l])=>'Cet enclos fait '+L+' m sur '+l+' m : '+L+' × '+l+' = '+L*l+' m². Il me faut 32 m², pile !');
  if(r===null)return enclosFin(pts,true,expert);pts+=r[0];
  if(fini(await enclosQuestion('Moutons en plus dans le carré de 6 m ?',4,6,6,'mouton','Avec les mêmes 24 m de clôture, on peut faire un carré de 6 m de côté. Combien de moutons de plus que dans l\'enclos de 32 m² ?','Le carré : 6 × 6 = 36 m². Compare avec 32 m².')))return enclosFin(pts,true,expert);
  // 5. Une aire donnée avec une clôture donnée : 36 m² et 26 m
  const f5=[];for(let d=1;d*d<=36;d++)if(36%d===0&&36/d<=GW)f5.push([36/d,d]);melange(f5);
  r=await enclosChoix(f5,f5.findIndex(([a,b])=>2*(a+b)===26),'Il me faut 36 m², et je n\'ai que 26 m de clôture. Quelle forme ?','mouton',
    ([L,l])=>'Cet enclos fait '+L+' m sur '+l+' m : son tour fait '+L+' + '+l+' + '+L+' + '+l+' = '+2*(L+l)+' m. Il me faut 26 m, pile !');
  if(r===null)return enclosFin(pts,true,expert);pts+=r[0];
  if(fini(await enclosQuestion('Mètres économisés avec le carré ?',2,6,6,'mouton','Le carré de 6 m sur 6 m a aussi une aire de 36 m². Combien de mètres de clôture aurait-il économisés par rapport aux 26 m ?','Le tour du carré : 6 + 6 + 6 + 6 = 24 m. Compare avec 26 m.')))return enclosFin(pts,true,expert);
  return enclosFin(pts,false,expert)}
async function enclosFin(pts,stop,expert){enclosEtat=null;const gain=pts*15,MAX=expert?20:12,rec=expert?'enclosRecord2':'enclosRecord',ancien=F[rec]||0;F.money=(F.money||0)+gain;F[rec]=Math.max(ancien,pts);
  await say((stop?'On s\'arrête là. ':'Merci ! ')+'Tu as marqué '+pts+' points sur '+MAX+'. Voici '+fmtP(gain)+' écus.'+(pts>ancien?' Nouveau record !':' Ton record : '+ancien+' points.'),'Berthe');
  await medailles('enclos',pts,expert);save()}
TALK.berthe=async()=>{
  if(!F.bertheVu){F.bertheVu=true;await say('Bonjour ! Je suis Berthe, la bergère. Vaches, moutons, cochons... et jamais assez de clôture !','Berthe')}
  const gp=(F.enclosRecord||0)>=9,op=['Aider Berthe (3 manches)'].concat(gp?['Le grand pré (5)']:[],['Pas maintenant']);
  const c=await choose(op,{prompt:'Record : '+(F.enclosRecord||0)+'/12'+(gp?', grand pré : '+(F.enclosRecord2||0)+'/20':' (9 points ouvrent le grand pré)')+'. '+medTexte('enclos')});
  if(c===0)return enclosBerthe(false);
  if(gp&&c===1)return enclosBerthe(true);
  return say('Reviens quand tu veux.','Berthe')};

/* ---------- Médailles des mini-jeux ----------
   Bronze et argent dans le jeu normal, or dans le mode long (grand marché, grand concours, grand pré), qu'on ouvre
   avec un bon score. Chaque médaille est récompensée une seule fois (F.med[jeu] = {bronze, argent, or}). L'argent
   reprend les anciens drapeaux (F.etalParfait, F.hamecon, F.enclosParfait) pour les sauvegardes existantes. */
const MEDAILLES={
  etal:{qui:'Rosalie',bronze:[12,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[20,'un Remède',()=>{items.remede=(items.remede||0)+1},'etalParfait'],
    or:[26,'la Carte de fidélité du marché : −10 % dans toutes les boutiques !',()=>{F.fidelite=true}]},
  peche:{qui:'Juge du concours',bronze:[12,'trois Liens ½',()=>{items.demi=(items.demi||0)+3}],argent:[20,'l\'Hameçon doré : avec une canne, ça mordra à tous les coups !',()=>{F.hamecon=true},'hamecon'],
    or:[26,'deux Cristaux de force et deux Plumes véloces',()=>{items.cristal=(items.cristal||0)+2;items.plume=(items.plume||0)+2}]},
  enclos:{qui:'Berthe',bronze:[7,'deux Potions',()=>{items.potion=(items.potion||0)+2}],argent:[12,'deux Super Potions',()=>{items.superpotion=(items.superpotion||0)+2},'enclosParfait'],
    or:[16,'deux Rappels et deux Cristaux de force',()=>{items.rappel=(items.rappel||0)+2;items.cristal=(items.cristal||0)+2}]}};
function aMedaille(jeu,m){const D=MEDAILLES[jeu][m];return !!((F.med&&F.med[jeu]&&F.med[jeu][m])||(D[3]&&F[D[3]]))}
function medTexte(jeu){const l=['bronze','argent','or'].filter(m=>aMedaille(jeu,m));return l.length?'Médailles : '+l.join(', ')+'.':'Pas encore de médaille.'}
async function medailles(jeu,pts,expert){const D=MEDAILLES[jeu];
  for(const m of expert?['or']:['bronze','argent']){const [seuil,texte,donne,drapeau]=D[m];if(pts<seuil||aMedaille(jeu,m))continue;
    F.med=F.med||{};F.med[jeu]=F.med[jeu]||{};F.med[jeu][m]=true;if(drapeau)F[drapeau]=true;donne();sfx(m==='or'?'catch':'item');
    await say('Médaille '+(m==='or'?'d\'or':m==='argent'?'d\'argent':'de bronze')+' ('+seuil+' points ou plus'+(m==='or'?' dans le mode long':'')+') ! Ta récompense : '+texte,D.qui)}}
