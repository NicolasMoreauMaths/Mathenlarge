/* Chapitre 5 : Côte des Dunes, Port-Sablier et le navire de la Capitaine Coralie.
   Notions : volume du pavé, aire du triangle, longueur du cercle (le navire) ; proportionnalité, lecture
   d'un graphique, durées, échelle et vitesse (la préparation de l'expédition) ; suites (mécanique Marée,
   voir src/combat.js). Histoire : le manifeste de la Sirène Grise (7 copies + 1 livrée à Halle-Grain = 8)
   et le billet du Faussaire (« sur la Grande Balance »). Dresseurs dans src/dresseurs.js. */

ON_ENTER.portsablier=async()=>{if(F.quest==='route5')setQuest('port')};

/* Question avec figure : on recommence tant que la réponse est fausse (indice), Annuler pour quitter. */
async function askFig(q,fig,ok,hint,who,ctx){for(;;){const a=await askNumber(q,fig,ctx);if(a===null)return false;
  if(ok(a))return true;syn('bump');await say('Hmm, ce n\'est pas ça. '+hint,who,fig)}}
const num=a=>parseAns(a);
// Une durée tapée en heures et minutes (« 2 h 40 », « 160 min ») ou un nombre d'heures (« 2 »).
const minutes=a=>{const d=parseDuree(a);if(d!==null)return d;const v=parseAns(a);return v===null?null:v*60};

/* ---------- Dessins : port, pontons, navire ---------- */
function drawShipHull(X,Y,w,h,sailOk){ctx.fillStyle='#3a2210';ctx.beginPath();ctx.moveTo(X+w/2,Y);ctx.lineTo(X+w,Y+h*.22);ctx.lineTo(X+w,Y+h);ctx.lineTo(X,Y+h);ctx.lineTo(X,Y+h*.22);ctx.closePath();ctx.fill();
  ctx.fillStyle='#b07a40';ctx.beginPath();ctx.moveTo(X+w/2,Y+5);ctx.lineTo(X+w-4,Y+h*.24);ctx.lineTo(X+w-4,Y+h-4);ctx.lineTo(X+4,Y+h-4);ctx.lineTo(X+4,Y+h*.24);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8a5a2a';for(let y=Y+12;y<Y+h-6;y+=8)ctx.fillRect(X+6,y,w-12,1);
  ctx.fillStyle='#5a3418';ctx.fillRect(X+w/2-2,Y+h*.2,4,h*.6);
  ctx.fillStyle=sailOk?'#f4ecd8':'#d8cfb8';ctx.fillRect(X+8,Y+h*.3,w-16,h*.28);ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(X+8,Y+h*.3+h*.28-3,w-16,3);
  ctx.fillStyle='#c84a2a';ctx.fillRect(X+w/2+2,Y+h*.2,10,6)}
MAP_DRAW.portsablier=(cx,cy)=>{
  for(const [x0,y0,x1,y1] of [[8,24,9,27],[20,24,21,26],[6,14,7,14]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)drawDeck(ctx,'=',x,y,x*16-cx,y*16-cy);
  drawShipHull(1*16+4-cx,8*16+6-cy,72,186,true)};
MAP_DRAW.navire=(cx,cy)=>{
  // le grand mât et la voile (déchirée tant que la toile n'est pas mesurée)
  const mx=12*16-cx,my=11*16-cy;ctx.fillStyle='#5a3418';ctx.fillRect(mx-3,my-40,6,72);
  ctx.fillStyle='#f4ecd8';ctx.beginPath();ctx.moveTo(mx+4,my-38);ctx.lineTo(mx+46,my+14);ctx.lineTo(mx+4,my+14);ctx.closePath();ctx.fill();
  if(!F.gate_g12){ctx.fillStyle='#b07a40';ctx.beginPath();ctx.moveTo(mx+12,my-6);ctx.lineTo(mx+24,my+2);ctx.lineTo(mx+14,my+10);ctx.lineTo(mx+10,my+2);ctx.closePath();ctx.fill()}
  ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(mx+4,my-38);ctx.lineTo(mx+46,my+14);ctx.lineTo(mx+4,my+14);ctx.closePath();ctx.stroke();
  // le cabestan
  {const X=14*16-cx,Y=7*16-cy;ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(X+8,Y+8,8,0,7);ctx.fill();ctx.fillStyle='#8a5a2a';ctx.beginPath();ctx.arc(X+8,Y+8,6,0,7);ctx.fill();
    ctx.fillStyle='#d8b050';ctx.fillRect(X,Y+7,16,2);ctx.fillRect(X+7,Y,2,16)}
  // l'écoutille de la cale
  {const X=14*16-cx,Y=17*16-cy;ctx.fillStyle=OUT;ctx.fillRect(X,Y,16,16);ctx.fillStyle=F.gate_g11?'#2a1a0a':'#6a4020';ctx.fillRect(X+1,Y+1,14,14);
    if(!F.gate_g11){ctx.fillStyle='#8a5a2a';for(let i=0;i<3;i++)ctx.fillRect(X+2,Y+3+i*4,12,2)}}};
MAPS.navire.inter['14,17']=async()=>say(F.gate_g11?'La cale est pleine : 24 caisses bien arrimées.':'L\'écoutille de la cale. En bas, une cale vide, en forme de pavé.');
MAPS.navire.inter['14,7']=async()=>say('Le cabestan : un gros tambour de bois qui enroule la chaîne de l\'ancre quand on le fait tourner.');

/* ---------- Le navire : 1. la cale (volume du pavé) ---------- */
function drawCale(){drawBox(8,6,304,150);txt('LA CALE',20,16,'#c84a2a');
  const ox=60,oy=128,u=22,dx=11,dy=-8,L=4,Pr=3,Hh=2;   // perspective cavalière
  const P=(x,y,z)=>[ox+x*u+y*dx,oy-z*u+y*dy];const poly=(pts,f)=>{ctx.fillStyle=f;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.stroke()};
  poly([P(0,0,0),P(L,0,0),P(L,0,Hh),P(0,0,Hh)],'#d8b878');poly([P(0,0,Hh),P(L,0,Hh),P(L,Pr,Hh),P(0,Pr,Hh)],'#e8cc90');poly([P(L,0,0),P(L,Pr,0),P(L,Pr,Hh),P(L,0,Hh)],'#c0a060');
  ctx.strokeStyle='rgba(60,40,20,.55)';const ln=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()};
  for(let i=1;i<L;i++){ln(P(i,0,0),P(i,0,Hh));ln(P(i,0,Hh),P(i,Pr,Hh))}for(let k=1;k<Hh;k++){ln(P(0,0,k),P(L,0,k));ln(P(L,0,k),P(L,Pr,k))}for(let j=1;j<Pr;j++){ln(P(0,j,Hh),P(L,j,Hh));ln(P(L,j,0),P(L,j,Hh))}
  txt('4 m',P(2,0,0)[0]-10,oy+6);txt('3 m',P(L,1.5,0)[0]+8,P(L,1.5,0)[1]-2);txt('2 m',ox-30,oy-u);
  ['La cale est un pavé.','On la remplit de','caisses cubiques','de 1 m de côté.'].forEach((l,i)=>txt(l,196,44+i*13))}
PUZZLES.cale=async g=>{if(F.gate_g11)return;
  await say('Le Second a fermé le passage : on ne lève pas l\'ancre avec une cale vide. Des caisses cubiques de 1 m de côté attendent sur le quai.','Matelot',drawCale);
  const ok=await askFig('Combien de caisses cubiques de 1 m faut-il pour remplir la cale ?',drawCale,a=>num(a)===24,
    'Compte les caisses d\'une couche au fond (4 × 3), puis le nombre de couches.','Matelot');if(!ok)return;
  F.gate_g11=true;sfx('catch');await say('4 × 3 = 12 caisses par couche, et 2 couches : 12 × 2 = 24. La cale fait 24 m³. Le passage s\'ouvre !','Matelot');save()};

/* ---------- Le navire : 2. la voile (aire du triangle) ---------- */
function drawVoile(){drawBox(8,6,304,150);txt('LA GRAND-VOILE',20,16,'#c84a2a');const ox=40,oy=136,u=18;
  ctx.strokeStyle='rgba(60,60,90,.25)';for(let i=0;i<=6;i++){ctx.beginPath();ctx.moveTo(ox+i*u,oy);ctx.lineTo(ox+i*u,oy-4*u);ctx.stroke()}for(let j=0;j<=4;j++){ctx.beginPath();ctx.moveTo(ox,oy-j*u);ctx.lineTo(ox+6*u,oy-j*u);ctx.stroke()}
  ctx.setLineDash([3,3]);ctx.strokeStyle='#7880a0';ctx.strokeRect(ox,oy-4*u,6*u,4*u);ctx.setLineDash([]);
  ctx.fillStyle='rgba(244,236,216,.95)';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+6*u,oy);ctx.lineTo(ox,oy-4*u);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineWidth=1;
  ctx.fillStyle=INK;ctx.fillRect(ox,oy-6,6,1);ctx.fillRect(ox+5,oy-6,1,6);
  txt('6 m',ox+2.6*u,oy+5);txt('4 m',ox-26,oy-2.2*u);
  ['Un carreau = 1 m².','La voile est un','triangle rectangle.'].forEach((l,i)=>txt(l,196,50+i*13))}
PUZZLES.voile=async g=>{if(F.gate_g12)return;
  await say('La grand-voile est déchirée. Il faut la recouper dans une toile neuve, et la toile se vend au mètre carré.','Matelote',drawVoile);
  const ok=await askFig('Quelle aire de toile faut-il pour la voile ? (en m²)',drawVoile,a=>num(a)===12,
    'Regarde le rectangle en pointillés : 6 m sur 4 m. La voile en est exactement la moitié.','Matelote');if(!ok)return;
  F.gate_g12=true;sfx('catch');await say('Le rectangle fait 6 × 4 = 24 m², et la voile en est la moitié : 24 ÷ 2 = 12 m². La voile est recousue, le passage s\'ouvre !','Matelote');save()};

/* ---------- Le navire : 3. l'ancre (longueur du cercle) ---------- */
function drawCabestan(){drawBox(8,6,304,150);txt('LE CABESTAN',20,16,'#c84a2a');const ox=90,oy=78,R=40;
  ctx.fillStyle='#b07a40';ctx.beginPath();ctx.arc(ox,oy,R,0,7);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1;
  ctx.strokeStyle='#c84a2a';ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+R,oy);ctx.stroke();ctx.fillStyle=INK;ctx.fillRect(ox-2,oy-2,4,4);txt('0,5 m',ox+2,oy+5,'#c84a2a');
  ctx.strokeStyle='#5a5a6a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ox+R,oy);ctx.lineTo(ox+R,oy+60);ctx.stroke();ctx.lineWidth=1;txt('chaîne',ox+R-6-tw('chaîne'),oy+48,'#5a5a6a');
  ['Rayon : 0,5 m.','L\'ancre est à','15,7 m de fond.','Un tour de','cabestan enroule','le tour du','tambour.','(π ≈ 3,14)'].forEach((l,i)=>txt(l,160,30+i*13))}
PUZZLES.ancre=async g=>{if(F.gate_g13)return;
  await say('Pour partir, il faut remonter l\'ancre. À chaque tour, le cabestan enroule une longueur de chaîne égale au tour du tambour.','Le Second',drawCabestan);
  if(!F.ancre1){const ok=await askFig('Quelle longueur de chaîne le cabestan enroule-t-il en un tour ? (en m)',drawCabestan,a=>{const v=num(a);return v!==null&&Math.abs(v-3.14)<.006},
      'Le tour d\'un cercle, c\'est 2 × 3,14 × le rayon.','Le Second');if(!ok)return;
    F.ancre1=true;await say('2 × 3,14 × 0,5 = 3,14 m à chaque tour. Exact !','Le Second',drawCabestan)}
  const ok=await askFig('Combien de tours de cabestan pour remonter les 15,7 m de chaîne ?',drawCabestan,a=>num(a)===5,
    'Chaque tour remonte 3,14 m. Combien de fois 3,14 m dans 15,7 m ?','Le Second');if(!ok)return;
  sfx('accept');await say('« Oh hisse ! » Un tour... deux... trois... quatre... cinq tours : 5 × 3,14 = 15,7 m. L\'ancre sort de l\'eau !','Le Second');
  F.gate_g13=true;sfx('catch');await say('La voie est libre jusqu\'à la proue. La Capitaine t\'attend.','Le Second');save()};

/* ---------- Entrepôt : le manifeste de la Sirène Grise ---------- */
function drawManifeste(){drawBox(28,6,264,150);txt('MANIFESTE — SIRÈNE GRISE',44,16,'#c84a2a');
  const rows=[['Tonneaux d\'eau douce','12'],['Vivres','30 kg'],['Pierres de verre','16,8 kg'],['(une pierre : 2,4 kg)','']];
  rows.forEach(([a,b],i)=>{const y=40+i*18;txt(a,44,y,i===3?'#7880a0':INK);txt(b,270-tw(b),y);ctx.fillStyle='rgba(40,48,72,.2)';ctx.fillRect(44,y+11,226,1)});
  txt('Destination : île de l\'Aube.',44,118);txt('Signé : F.',44,134,'#3a2a5a')}
MAPS.entrepot.inter['5,2']=async()=>{if(!F.beat_brouilleur5)return say('Un pupitre couvert de papiers. Le Brouilleur ne te laissera pas approcher.');
  if(F.manifeste)return say('Le manifeste de la Sirène Grise : 16,8 kg de pierres de verre, soit 7 copies.');
  await say('Sur le pupitre, le manifeste de la Sirène Grise : la liste de tout ce qu\'elle transporte.',null,drawManifeste);
  const ok=await askFig('Combien de pierres de verre la Sirène Grise transporte-t-elle ?',drawManifeste,a=>num(a)===7,
    'Toutes les pierres pèsent 2,4 kg. Ajoute 2,4 kg autant de fois qu\'il faut : 2,4 ; 4,8 ; 7,2... jusqu\'à 16,8 kg. Combien de pierres ?',null);if(!ok)return;
  sfx('catch');await say('2,4 × 7 = 16,8 : 7 pierres. Sept copies... et Sorel en avait livré une à Halle-Grain. Huit en tout : une pour chaque Pierre d\'Aube.');
  await say('Sous le manifeste, un billet, d\'une écriture fine et régulière :');
  await say('« Chargez les copies. Le jour du Rite, j\'échangerai les Pierres moi-même, sur la Grande Balance. — F. »');
  await say('Lui-même ? Seuls les champions et l\'arbitre du Tournoi s\'approchent de la Grande Balance...');
  F.manifeste=true;addIndice('manifeste');setQuest('coralie');save()};

/* ---------- Préparer l'expédition (après l'Emblème des Marées) ---------- */
// 1. Les rations : un tableau de proportionnalité.
function drawRations(v){drawBox(16,6,288,112);txt('RATIONS POUR UNE JOURNÉE',28,16,'#c84a2a');
  const X=[28,150,226],rows=[['Personnes','4','6'],['Riz (g)','200',v[0]],['Eau (L)','3',v[1]]];
  rows.forEach((r,i)=>{const y=40+i*24;r.forEach((c,j)=>{ctx.fillStyle=OUT;ctx.fillRect(X[j]-4,y-6,j?70:118,22);ctx.fillStyle=i===0?'#e8dcc0':c==='?'?'#ffe066':'#f4f6fb';ctx.fillRect(X[j]-3,y-5,(j?70:118)-2,20);txt(c,X[j]+(j?(64-tw(c))/2:2),y+2,INK)})})}
async function rations(){const v=['?','?'];const fig=()=>drawRations(v);
  await say('Pour la traversée, il faut des rations. Mon tableau est fait pour 4 personnes... et vous serez 6 à bord.','Épicière',fig);
  if(!(await askFig('Combien de grammes de riz pour 6 personnes ?',fig,a=>num(a)===300,'De 4 à 6 personnes, on multiplie par 6 ÷ 4 = 1,5. Ou bien : pour 1 personne, 200 ÷ 4 = 50 g.','Épicière')))return;
  v[0]='300';sfx('accept');
  if(!(await askFig('Combien de litres d\'eau pour 6 personnes ?',fig,a=>num(a)===4.5,'Même coefficient que pour le riz : on multiplie par 1,5.','Épicière')))return;
  v[1]='4,5';sfx('catch');await say('200 × 1,5 = 300 g et 3 × 1,5 = 4,5 L. C\'est un tableau de proportionnalité : on passe d\'une colonne à l\'autre en multipliant par le même nombre.','Épicière',fig);
  F.exp1=true;await say('Je fais livrer tout ça au navire. Bon vent !','Épicière');expeditionCheck()}
// 2. La Tour des Marées : lire un graphique, puis calculer une durée.
const MAREE_PTS=[[8,3],[10,1.5],[12,.5],[14,1.5],[16,3],[18,4.5],[20,3],[22,1.5],[24,.5]];
function drawMaree(){drawBox(8,6,304,150);txt('HAUTEUR DE LA MER AUJOURD\'HUI',20,16,'#c84a2a');
  const ox=48,oy=138,sx=15,sy=20,X=h=>ox+(h-8)*sx,Y=m=>oy-m*sy;
  ctx.strokeStyle='rgba(60,60,90,.18)';for(let h=8;h<=24;h+=2){ctx.beginPath();ctx.moveTo(X(h),Y(0));ctx.lineTo(X(h),Y(5));ctx.stroke();txt(String(h),X(h)-(h>9?7:3),oy+4,'#7880a0')}
  for(let m=0;m<=5;m++){ctx.beginPath();ctx.moveTo(X(8),Y(m));ctx.lineTo(X(24),Y(m));ctx.stroke();txt(m+' m',ox-30,Y(m)-3,'#7880a0')}
  ctx.strokeStyle='#e04848';ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(X(8),Y(3));ctx.lineTo(X(24),Y(3));ctx.stroke();ctx.setLineDash([]);
  // courbe lisse (Catmull-Rom) qui passe exactement par les points relevés, dont (16 h ; 3 m)
  const hAt=t=>{const P=MAREE_PTS.map(p=>p[1]),i=Math.min(P.length-2,Math.floor((t-8)/2)),u=(t-8)/2-i,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
    return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u)};
  ctx.strokeStyle='#2a6ab0';ctx.lineWidth=2;ctx.beginPath();for(let t=8;t<=24.001;t+=.2){const h=hAt(Math.min(t,24));t===8?ctx.moveTo(X(t),Y(h)):ctx.lineTo(X(t),Y(h))}
  ctx.stroke();ctx.lineWidth=1;txt('h',X(24)+8,oy+4,'#7880a0');txt('3 m : assez profond',X(8)+4,Y(3)-12,'#e04848')}
async function tourMarees(){
  await say('Le navire de Coralie a besoin d\'au moins 3 m d\'eau pour quitter le port. Voici la courbe de la marée d\'aujourd\'hui.','Gardien de la Tour',drawMaree);
  if(!(await askFig('Lis la courbe : à quelle heure la mer remonte-t-elle à 3 m ? (après midi)',drawMaree,a=>minutes(a)===16*60,
    'Suis la ligne rouge des 3 m. Après la marée basse de midi, où la courbe bleue la croise-t-elle ?','Gardien de la Tour')))return;
  sfx('accept');await say('16 h, c\'est ça. Et il est 13 h 20 à l\'horloge de la tour.','Gardien de la Tour',drawMaree);
  if(!(await askFig('Combien de temps faut-il attendre avant de partir ? (ex. : 1 h 15)',()=>{drawMaree();drawBox(196,26,108,22);txt('13 h 20',214,33)},a=>minutes(a)===160,
    'De 13 h 20 à 14 h, il y a 40 minutes. Et de 14 h à 16 h ?','Gardien de la Tour')))return;
  sfx('catch');await say('2 h 40 min : 40 minutes jusqu\'à 14 h, puis 2 heures jusqu\'à 16 h. Je préviens la Capitaine : départ à 16 h.','Gardien de la Tour');
  F.exp2=true;expeditionCheck()}
// 3. La carte marine : échelle, puis vitesse.
function drawCarteMarine(){drawBox(8,6,304,156);txt('CARTE MARINE',20,16,'#c84a2a');ctx.fillStyle='#a8d0e8';ctx.fillRect(20,28,280,98);
  ctx.fillStyle='#e8d8a8';ctx.fillRect(250,60,50,66);ctx.beginPath();ctx.ellipse(52,58,18,12,0,0,7);ctx.fill();txt('Île de l\'Aube',24,80,'#3a2a5a');txt('Port',256,64,'#3a2a5a');
  ctx.strokeStyle='#c84a2a';ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(70,58);ctx.lineTo(250,96);ctx.stroke();ctx.setLineDash([]);
  // règle graduée de 8 cm
  const rx=40,ry=108,cm=24;ctx.fillStyle='#f4ecd8';ctx.fillRect(rx-4,ry-2,8*cm+8,14);ctx.fillStyle=INK;for(let i=0;i<=8;i++){ctx.fillRect(rx+i*cm,ry-2,1,i%2?5:8);if(i%2===0)txt(String(i),rx+i*cm-3,ry+5)}
  txt('cm',rx+8*cm+8,ry+3);txt('Sur la carte : 8 cm.   Échelle : 1 cm pour 5 km.',20,132);txt('Vitesse du navire : 20 km/h.',20,144)}
async function carteMarine(){
  await say('Voici la route jusqu\'à l\'île de l\'Aube, où se dresse le Sanctuaire. Sur ma carte, l\'île est à 8 cm du port.','Bastide',drawCarteMarine);
  if(!(await askFig('Quelle est la vraie distance entre le port et l\'île ? (en km)',drawCarteMarine,a=>num(a)===40,'Sur la carte, 1 cm représente 5 km. Alors 8 cm ?','Bastide')))return;
  sfx('accept');await say('8 × 5 = 40 km. Exact.','Bastide',drawCarteMarine);
  if(!(await askFig('Le navire file à 20 km/h. Combien de temps dure la traversée ?',drawCarteMarine,a=>minutes(a)===120,'En 1 heure, le navire fait 20 km. Combien d\'heures pour 40 km ?','Bastide')))return;
  sfx('catch');await say('2 heures : 20 km en 1 h, donc 40 km en 2 h. Départ à 16 h, arrivée à 18 h... juste à la marée haute.','Bastide');
  F.exp3=true;expeditionCheck()}
function expeditionCheck(){if(F.exp1&&F.exp2&&F.exp3&&F.quest==='expedition')setQuest('depart');save()}

/* ---------- TALK : personnages du chapitre 5 ---------- */
Object.assign(TALK,{
  async sauveteur(){await say('Je surveille la plage. La mer monte vite, ici : en six heures, elle passe de la marée basse à la marée haute.','Sauveteur')},
  async bastide(){
    if(F.quest==='port'||F.quest==='route5'){await say('Bastide, maître de port. Une cargaison de verre ? Oui : la Sirène Grise. Partie ce matin, à l\'heure où l\'aube aurait dû se lever.','Bastide');
      await say('Destination : l\'île de l\'Aube, celle du Sanctuaire. Ils ont laissé une partie de leur chargement à l\'entrepôt, au sud du port. Gardé par leurs hommes.','Bastide');
      await say('Si tu trouves des preuves, la Capitaine Coralie voudra les voir. C\'est la seule qui ose naviguer jusqu\'à l\'île.','Bastide');setQuest('entrepot');return}
    if(F.quest==='expedition'&&!F.exp3)return carteMarine();
    if(F.beat_coralie)return say('La mer est calme, le vent est bon. Coralie t\'emmènera au Sanctuaire.','Bastide');
    if(F.manifeste)return say('Ce billet... « sur la Grande Balance ». Montre-le à Coralie, sur son navire, à l\'ouest du port.','Bastide');
    await say('L\'entrepôt est au sud du port. Fais attention à toi.','Bastide')},
  async epiciere(){if(F.quest==='expedition'&&!F.exp1)return rations();
    await say('Épices, riz, dattes, poisson séché ! Ici, tout se vend au poids : la balance ne ment jamais.','Épicière');
    if(F.exp1)await say('Tes rations sont déjà au navire. Bon vent !','Épicière')},
  async marine(){if(F.quest==='expedition'&&!F.exp2)return tourMarees();
    await say('Je suis le gardien de la Tour des Marées. Deux marées hautes et deux marées basses par jour : la mer respire.','Gardien de la Tour');
    if(F.exp2)await say('Départ à 16 h, quand la mer aura remonté à 3 m. Pas une minute avant !','Gardien de la Tour')},
  async loup(){await say('Tu vois l\'horizon ? Quelque part par là, il y a l\'île de l\'Aube. Le Sanctuaire y est construit depuis mille ans.','Vieux loup de mer');
    await say('Les anciens disent qu\'au Sanctuaire, une Grande Balance pèse les huit Pierres avant le Rite. Toutes doivent peser exactement pareil.','Vieux loup de mer')},
  async bijoutiere(){await say('Bagues, colliers, broches... Ici, on pèse l\'or au dix-millième de kilo près. La moindre erreur coûte cher !','Bijoutière')},
  async nour(){await say('Quand je serai grande, je serai capitaine, comme Coralie ! Elle n\'a jamais perdu un combat en mer.','Nour')},
  async mousse(){await say('La Capitaine ne reçoit personne. Elle cherche des preuves contre la Sirène Grise avant de lever l\'ancre.','Mousse');
    await say('Si tu as des preuves, reviens. Sinon, file !','Mousse')},
  async infirmiere5(){await say('Bienvenue au centre de soin de Port-Sablier. L\'air de la mer fait du bien aux Familiers.','Infirmière');
    await centreHeal({map:'centre_ps',x:4,y:4,dir:'up'},'Infirmière','Voilà, ils sont en pleine forme.')},
  marchand5(){return shop('Samir','Bienvenue chez Samir !')},
  async coq(){await say('Je suis le coq du bord : c\'est moi qui nourris l\'équipage. Et les Familiers fatigués, aussi !','Coq');
    await healAnim();await say('Voilà. La Capitaine t\'attend.','Coq')},
  async coralie(){if(!F.beat_coralie)return;
    if(!(F.exp1&&F.exp2&&F.exp3))return say('Les rations, l\'heure de la marée, la route. Reviens quand tout sera prêt.','Capitaine Coralie');
    return departSanctuaire()}
});

/* Départ pour le Sanctuaire (le Tournoi : src/tournoi.js remplace cette fonction). */
async function departSanctuaire(){await say('Larguez les amarres ! Cap à l\'ouest, vers l\'île de l\'Aube !','Capitaine Coralie');F.quest='depart';save()}
