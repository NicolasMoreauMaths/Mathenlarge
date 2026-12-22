/* Le Tournoi de l'Aube (fin de la 6e) : l'île de l'Aube, trois tours (épreuve d'esprit + duel), puis le Rite :
   la Grande Balance démasque le Faussaire (Anselme), combat contre Vesper puis contre lui, et l'aube se lève.
   Les épreuves regroupent plusieurs notions : grands nombres, demi-droite graduée (tour 1) ; probabilités,
   diagramme en bâtons, pourcentage (tour 2) ; priorités, distributivité, fraction quotient (tour 3) ;
   égalités à trous sur la balance (le Rite). Équipes des duels dans src/dresseurs.js (t_lucas, t_ines, t_malo,
   vesper3, faussaire). */

/* ---------- Le départ de Port-Sablier (remplace la version de src/chapitre5.js) ---------- */
function drawTraversee(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#232557');g.addColorStop(.6,'#5a4a8a');g.addColorStop(1,'#2a5a8a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#2a5a8a';ctx.fillRect(0,150,W,90);ctx.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<14;i++)ctx.fillRect((i*37+frame*.02)%W,160+(i*13)%60,18,1);
  const x=120+Math.sin(frame/700)*6,y=128+Math.sin(frame/400)*2;ctx.fillStyle='#3a2210';ctx.beginPath();ctx.moveTo(x,y+20);ctx.lineTo(x+80,y+20);ctx.lineTo(x+70,y+32);ctx.lineTo(x+10,y+32);ctx.fill();
  ctx.fillStyle='#5a3418';ctx.fillRect(x+38,y-30,3,50);ctx.fillStyle='#f4ecd8';ctx.beginPath();ctx.moveTo(x+42,y-28);ctx.lineTo(x+72,y+14);ctx.lineTo(x+42,y+14);ctx.fill();
  drawBox(40,24,240,40);txt('Deux heures plus tard...',96,36);txt('A : continuer',116,50,'#7880a0')}
async function departSanctuaire(){await say('Larguez les amarres ! Cap à l\'ouest, vers l\'île de l\'Aube !','Capitaine Coralie');
  await fade(1,500);await waitA(drawTraversee);
  P.map='ile';P.x=14;P.y=27;P.dir='up';resetMover(P);wasMoving=false;F.ile=true;noteLieu();music(mapMusic());await fade(0,500);
  await say('L\'île de l\'Aube. Au bout du ponton, une silhouette familière agite les bras.');
  await say('Te voilà enfin ! Iris et moi, on est arrivés ce matin avec le bateau du Conseil.','Malo');
  await say('Coralie m\'a tout raconté. La Sirène Grise est amarrée de l\'autre côté de l\'île... vide. Plus une seule caisse à bord.','Malo');
  await say('Sept copies sur l\'île, et une à Halle-Grain. Le Faussaire est ici, c\'est sûr. Il attend le Rite.','Malo');
  await say('Il faut gagner ce Tournoi : le vainqueur porte les Pierres jusqu\'à la Grande Balance. Si c\'est toi, personne ne pourra les échanger !','Malo');
  await say('Va voir le héraut, au bord de l\'arène. Moi aussi, je participe : rendez-vous en finale !','Malo');
  setQuest('tournoi');save()}

/* ---------- L'arène du Tournoi (anneau de pierre) ---------- */
MAP_DRAW.ile=(cx,cy)=>{const X=15*16-cx,Y=15*16-cy;ctx.strokeStyle='rgba(90,80,70,.75)';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(X,Y,62,46,0,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(220,210,190,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,62,46,0,0,7);ctx.stroke();ctx.lineWidth=1;
  if(F.aube){ctx.fillStyle='rgba(255,220,120,.10)';ctx.fillRect(0,0,W,H)}};

/* ---------- Figures des épreuves ---------- */
// Demi-droite graduée : de a à a + 1 (niveau 1, point A) ou de 7,3 à 7,4 (niveau 2, point B).
function drawDemiDroite(niv){drawBox(8,6,304,120);txt(niv===1?'LE TABLEAU DES SCORES':'LE TABLEAU DES SCORES (ZOOM)',20,16,'#c84a2a');
  const x0=36,x1=284,y=76,lab=niv===1?['7','8']:['7,3','7,4'],pt=niv===1?3:6,nom=niv===1?'A':'B';
  ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0-10,y);ctx.lineTo(x1+14,y);ctx.stroke();ctx.lineWidth=1;
  for(let i=0;i<=10;i++){const x=x0+(x1-x0)*i/10;ctx.fillStyle=INK;ctx.fillRect(x,y-(i%10?5:9),1,i%10?10:18)}
  txt(lab[0],x0-tw(lab[0])/2,y+14);txt(lab[1],x1-tw(lab[1])/2,y+14);
  const px=x0+(x1-x0)*pt/10;ctx.fillStyle='#e04848';ctx.beginPath();ctx.arc(px,y,4,0,7);ctx.fill();txt(nom,px-3,y-22,'#e04848');
  txt('Le score du Gardien '+(niv===1?'Victor':'Léonie')+' est au point '+nom+'.',20,104)}
// L'urne du tirage au sort : 3 boules rouges, 2 bleues, 1 dorée.
function drawUrne(){drawBox(8,6,304,120);txt('L\'URNE DU TIRAGE AU SORT',20,16,'#c84a2a');
  ctx.fillStyle='#8a6a4a';ctx.beginPath();ctx.moveTo(60,40);ctx.lineTo(140,40);ctx.lineTo(130,112);ctx.lineTo(70,112);ctx.fill();ctx.strokeStyle=INK;ctx.stroke();
  const C=['#e04848','#e04848','#e04848','#3a80d8','#3a80d8','#e8b830'];C.forEach((c,i)=>{const x=78+(i%3)*22,y=62+Math.floor(i/3)*24;ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x-4,y-5,3,2)});
  ['3 boules rouges','2 boules bleues','1 boule dorée','','Toutes ont la même','chance d\'être tirées.'].forEach((l,i)=>txt(l,164,36+i*13))}
// Diagramme en bâtons : d'où viennent les spectateurs.
const SPECT=[['Halle-G.',120],['Montr.',80],['Givrep.',40],['Mirelac',60],['Port-S.',100]];
function drawSpectateurs(){drawBox(8,6,304,138);txt('D\'OÙ VIENNENT LES SPECTATEURS ?',20,16,'#c84a2a');const ox=56,oy=124,h=k=>k*0.65;
  ctx.strokeStyle='rgba(60,60,90,.2)';for(let v=0;v<=140;v+=20){ctx.beginPath();ctx.moveTo(ox,oy-h(v));ctx.lineTo(296,oy-h(v));ctx.stroke();txt(String(v),ox-8-tw(String(v)),oy-h(v)-3,'#7880a0')}
  SPECT.forEach(([n,v],i)=>{const x=ox+12+i*48;ctx.fillStyle=OUT;ctx.fillRect(x-1,oy-h(v)-1,26,h(v)+1);ctx.fillStyle=i===4?'#2a7a9a':'#e8b830';ctx.fillRect(x,oy-h(v),24,h(v));txt(n,x-6,oy+5)})}
// La Grande Balance : à gauche la Pierre et des poids, à droite des poids. eq : texte de l'égalité.
function drawBalance(st){drawBox(8,6,304,140);txt('LA GRANDE BALANCE',20,16,'#c84a2a');
  ctx.fillStyle='#8a6a4a';ctx.fillRect(157,40,6,80);ctx.fillRect(130,118,60,6);ctx.fillStyle='#d8b050';ctx.fillRect(70,40,180,4);
  for(const [x,items] of [[96,st.g],[224,st.d]]){ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(x-26,96);ctx.lineTo(x,44);ctx.lineTo(x+26,96);ctx.stroke();
    ctx.fillStyle='#b89040';ctx.fillRect(x-34,96,68,5);let px=x-30;
    for(const it of items){if(it==='P'){ctx.fillStyle=st.grain?'#d8c070':'#ffe066';ctx.beginPath();ctx.moveTo(px+9,72);ctx.lineTo(px+18,84);ctx.lineTo(px+9,96);ctx.lineTo(px,84);ctx.fill();ctx.strokeStyle=INK;ctx.stroke();px+=20}
      else{const w=tw(it)+6;ctx.fillStyle=OUT;ctx.fillRect(px,82,w,14);ctx.fillStyle='#a8b0c0';ctx.fillRect(px+1,83,w-2,12);txt(it,px+3,85,INK);px+=w+2}}}
  txt(st.eq,160-tw(st.eq)/2,130,'#3a2a5a')}

/* ---------- Le héraut : trois tours ---------- */
async function duel(key,tid,pre,taunt){const T=TRAINER[key];for(const [t,w] of pre)await say(t,w);
  const r=await battle({tid,foes:T.foes(),trainer:T.name,taunt,money:T.money,music:T.music});
  if(r!=='win'){heal();await say('Le héraut arrête le combat : « Une revanche est accordée ! Repose tes Familiers et reviens me voir. »');return false}
  return true}
async function tour1(){await say('Bienvenue au Tournoi de l\'Aube ! Chaque tour commence par une épreuve d\'esprit, puis vient un duel.','Héraut');
  if(!F.ep1a){await say('Première épreuve : le registre. Depuis le tout premier Tournoi, il est venu deux millions trois cent quatre mille cinquante spectateurs.','Héraut');
    if(!(await askFig('Écris ce nombre en chiffres : deux millions trois cent quatre mille cinquante.',null,a=>num(a)===2304050,
      'Deux millions, c\'est 2 000 000. Ajoute trois cent quatre mille (304 000), puis cinquante.','Héraut')))return;F.ep1a=true;sfx('accept')}
  if(!F.ep1b){await say('Ensuite, le tableau des scores. Lis les points sur la demi-droite graduée.','Héraut',()=>drawDemiDroite(1));
    if(!(await askFig('Quel nombre correspond au point A ?',()=>drawDemiDroite(1),a=>same(num(a),7.3),'Entre 7 et 8, il y a 10 petits intervalles : chacun vaut un dixième, 0,1.','Héraut')))return;
    if(!(await askFig('Et en zoomant entre 7,3 et 7,4 : quel nombre correspond au point B ?',()=>drawDemiDroite(2),a=>same(num(a),7.36),'Entre 7,3 et 7,4, chaque petit intervalle vaut un centième, 0,01.','Héraut')))return;
    F.ep1b=true;sfx('catch');await say('7,3 et 7,36 : parfait. Épreuve réussie !','Héraut')}
  const ok=await duel('t_lucas','lucas',[['Premier duel : Lucas, de Bourg-Aurore ! Il a fait du chemin, lui aussi.','Héraut'],
    ['Tu te souviens de moi ? Sur la Route 1, tu m\'as battu avec un seul Familier. J\'ai bien appris mes types, depuis !','Lucas']],'Cette fois, j\'ai même un Familier en armure !');
  if(!ok)return;await say('Bravo... Tu as l\'étoffe des grands Gardiens. Va jusqu\'au bout !','Lucas');F.tour=1;save()}
async function tour2(){if(!F.ep2a){await say('Deuxième tour ! Le tirage au sort désigne ton adversaire. Dans l\'urne, la boule dorée désigne le plus redoutable.','Héraut',drawUrne);
    if(!(await askFig('Quelle est la probabilité de tirer la boule dorée ? (écris une fraction, par exemple 1/2)',drawUrne,a=>same(num(a),1/6),
      'Il y a 6 boules en tout, et une seule est dorée. Elle a 1 chance sur...','Héraut')))return;
    F.ep2a=true;sfx('accept');await say('1 chance sur 6 : la probabilité est 1/6.','Héraut',drawUrne)}
  if(!F.ep2b){await say('Pendant le tirage, regarde le tableau des spectateurs.','Héraut',drawSpectateurs);
    if(!(await askFig('Combien de spectateurs y a-t-il en tout ?',drawSpectateurs,a=>num(a)===400,'Lis la hauteur de chaque bâton sur l\'échelle de gauche, puis additionne les cinq.','Héraut')))return;
    if(!(await askFig('Quel pourcentage des spectateurs vient de Port-Sablier ? (en %)',drawSpectateurs,a=>num(a)===25,'100 spectateurs sur 400, c\'est 1 sur 4 : le quart. Et le quart de 100 %, c\'est ?','Héraut')))return;
    F.ep2b=true;sfx('catch');await say('400 spectateurs, dont 100 de Port-Sablier : 100 sur 400 = 1/4 = 25 %. Épreuve réussie !','Héraut')}
  const ok=await duel('t_ines','ines',[['La boule est tirée... Inès, de la Route 2 !','Héraut'],
    ['C\'est toi ! Je t\'avais dit que je comprendrais un jour « l\'armure garde le reste ». Maintenant, mes Familiers ont des reflets, du givre ET la marée !','Inès']],'Voyons si tu sais tout calculer à la fois !');
  if(!ok)return;await say('Divisions, fractions, probabilités... Tu sais vraiment tout calculer. Bonne chance pour la finale !','Inès');F.tour=2;save()}
async function tour3(){if(!F.ep3){await say('La finale ! L\'épreuve d\'esprit d\'abord : le calcul. Deux spectateurs se disputent.','Héraut');
    await say('Arthur calcule 3 + 4 × 8 de tête et trouve 35. Alice tape les nombres un par un sur une vieille machine et trouve 56.','Héraut');
    if(!(await askFig('Combien vaut vraiment 3 + 4 × 8 ?',null,a=>num(a)===35,'On fait d\'abord la multiplication : 4 × 8 = 32. Puis on ajoute 3.','Héraut')))return;
    sfx('accept');await say('35 : la multiplication passe avant l\'addition. La machine d\'Alice a calculé dans l\'ordre : faux !','Héraut');
    if(!(await askFig('Calcule de tête : 13 × 7 + 13 × 3.',null,a=>num(a)===130,'13 × 7 + 13 × 3, c\'est 13 fois (7 + 3), donc 13 × 10.','Héraut')))return;
    sfx('accept');await say('13 × 7 + 13 × 3 = 13 × (7 + 3) = 13 × 10 = 130. Bien vu !','Héraut');
    if(!(await askFig('Dernière question : 4 × ? = 11. Quel est le nombre manquant ? (fraction ou nombre à virgule)',null,a=>same(num(a),2.75),
      'Le nombre qui, multiplié par 4, donne 11, c\'est 11 divisé par 4 : la fraction 11/4.','Héraut')))return;
    F.ep3=true;sfx('catch');await say('11/4 = 2,75, car 4 × 2,75 = 11. Épreuve réussie ! Place à la finale !','Héraut')}
  const ok=await duel('t_malo','malo',[['La grande finale du Tournoi de l\'Aube ! Face à face : deux Gardiens de Bourg-Aurore !','Héraut'],
    ['On y est, '+N()+'. Depuis le premier jour chez Ysée, j\'attends ce combat. Pas de cadeau, d\'accord ?','Malo']],'Tous mes Familiers ont appris un secret d\'arène. Et le dernier... tu le connais déjà !');
  if(!ok)return;
  await say('...J\'ai perdu. Et tu sais quoi ? Je suis content que ce soit toi. Va porter les Pierres. Et ouvre l\'œil.','Malo');
  F.tour=3;sfx('victory');await say('Le Tournoi de l\'Aube est remporté par '+N()+' !','Héraut');
  await say('Toute l\'île applaudit. Dans la tribune, Anselme se lève lentement et applaudit à son tour.');
  await say('Félicitations, '+N()+'. C\'est à toi de porter les Pierres jusqu\'à la Grande Balance. Je t\'attends au Sanctuaire pour le Rite.','Anselme');
  setQuest('rite');save()}

/* ---------- Le Rite : la Grande Balance ---------- */
const PESEES=[{nom:'des Reflets',qui:'Alba',g:['P','2 kg'],d:['5 kg'],eq:'? + 2 kg = 5 kg',ans:3,hint:'Que faut-il ajouter à 2 kg pour faire 5 kg ?'},
  {nom:'du Givre',qui:'Iris',g:['P','0,5 kg'],d:['2 kg','1,5 kg'],eq:'? + 0,5 kg = 2 kg + 1,5 kg',ans:3,hint:'À droite, 2 + 1,5 = 3,5 kg. Que faut-il ajouter à 0,5 kg pour faire 3,5 kg ?'},
  {nom:'des Marées',qui:'Capitaine Coralie',g:['P','1,5 kg'],d:['4,5 kg'],eq:'? + 1,5 kg = 4,5 kg',ans:3,hint:'Que faut-il ajouter à 1,5 kg pour faire 4,5 kg ?'},
  {nom:'du Grain',qui:'Anselme',g:['P','0,6 kg'],d:['3 kg'],eq:'? + 0,6 kg = 3 kg',ans:2.4,grain:true,hint:'Que faut-il ajouter à 0,6 kg pour faire 3 kg ? Ne devine pas : calcule.'}];
/* Chaque étape du Rite est sauvegardée et reprend là où elle s'est arrêtée (page fermée, combat perdu) : pesées
   (F.pesees), révélation (F.revele), Vesper (F.vesperRite), le Faussaire (F.faussaireBattu), l'aube (F.aube). */
ON_ENTER.sanctuaire=async()=>{if(F.faussaireBattu&&!F.aube)return finScene();if((F.tour||0)>=3&&!F.revele)await riteScene()};
async function riteScene(){await wait(200);
  if(!F.riteIntro){F.riteIntro=true;await say('Le Sanctuaire. Au centre, la Grande Balance. Autour, huit socles vides. Les champions sont tous là.');
    await say('Bienvenue, '+GR('Porteur','Porteuse')+'. La tradition est simple : chaque Pierre d\'Aube pèse exactement 3 kg, depuis mille ans.','Anselme');
    await say('Les champions vont te remettre leurs Pierres. Pèse-les une à une sur la Grande Balance, puis pose-les sur leur socle.','Anselme')}
  F.pesees=F.pesees||0;
  while(F.pesees<PESEES.length){const p=PESEES[F.pesees],fig=()=>drawBalance(p);
    await say('Voici la Pierre '+p.nom+'.',p.qui);
    await say('Tu poses la Pierre '+p.nom+' sur la balance, avec des poids, jusqu\'à l\'équilibre.',null,fig);
    if(!(await askFig('La balance est en équilibre : '+p.eq+'. Combien pèse la Pierre '+p.nom+' ? (en kg)',fig,a=>same(num(a),p.ans),p.hint,null)))
      return say('Tu reposes la Pierre. (Reviens pour reprendre la pesée.)');
    F.pesees++;save();
    if(!p.grain){sfx('accept');await say('3 kg tout rond : c\'est bien une Pierre d\'Aube. Tu la poses sur son socle, où elle se met à luire doucement.',null,fig);continue}
    return revelation()}
  if(!F.revele)await revelation()}
async function revelation(){sfx('hit');await say('2,4 kg. Pas 3 kg : 2,4 kg.');
  await say('Exactement le poids d\'une pierre de verre de Sorel.');
  await say('Cette balance est déréglée, voilà tout. Donne-moi cette Pierre, '+GR('Porteur','Porteuse')+'.','Anselme');
  await say('La balance a pesé trois Pierres sans se tromper d\'un gramme, Anselme.','Iris');
  await say('Il y a deux lunes, Sorel a livré sa première copie au relais de Halle-Grain. Et ton arène était fermée, pile à ce moment-là.','Malo');
  await say('C\'est toi qui as demandé au Conseil d\'avancer le Tournoi. Toi qui as envoyé '+N()+' à Montrempart, juste au moment du vol de la Pierre du Rempart.','Malo');
  await say('Et ces étiquettes de prix, dans ton arène... une écriture fine et régulière.','Sorel');
  await say('Un long silence. Anselme repose doucement ses mains sur la Grande Balance.');
  await say('Les nombres ne mentent jamais. Les hommes, si. Je l\'ai toujours dit.','Anselme');
  await say('Oui. Le Faussaire, c\'est moi.','Le Faussaire');
  await say('Il y a trente ans, sur cette île, j\'ai perdu la finale du Tournoi. Mon adversaire avait triché, les arbitres avaient mal compté. Personne ne m\'a cru.','Le Faussaire');
  await say('Ce jour-là, j\'ai compris qu\'on ne peut pas confier le Rite aux hommes. Alors je prends les huit Pierres. Le soleil se lèvera quand je le déciderai, et plus personne ne trichera.','Le Faussaire');
  await say('Tu as volé, menti, laissé tout un village geler... et c\'est toi qui parles de tricherie ?','Malo');
  F.revele=true;addIndice('balance');save();await say('Vesper ! Les Pierres !','Le Faussaire');
  sfx('hit');await tween(120,k=>flashA=k);await tween(300,k=>flashA=1-k);
  await combatsRite()}
async function combatsRite(){if(F.vesperRite)return faussaireCombat();
  await say('Vesper surgit de l\'ombre, derrière les socles.');
  await say('Encore toi. Cette fois, il n\'y aura personne pour couvrir la sortie.','Vesper');
  const r1=await battle({tid:'vesper',foes:TRAINER.vesper3.foes(),trainer:'Vesper',music:'vesper',money:TRAINER.vesper3.money,taunt:'Reflets, givre, marée : j\'ai tout appris. Pour lui.'});
  if(r1!=='win'){heal();return say('Tes Familiers s\'effondrent. Les champions s\'interposent et Vesper recule dans l\'ombre... Soigne-toi, puis parle à Anselme : rien n\'est encore joué.')}
  F.vesperRite=true;save();
  await say('Tch... Fais ce que tu veux de lui. Moi, je disparais.','Vesper');await say('Vesper s\'enfuit vers la mer. Au loin, on entend la voix de Coralie qui donne l\'alerte.');
  await say('Ysée s\'approche et pose les mains sur tes Familiers.');
  await healAnim();await say('Je t\'ai '+GR('envoyé','envoyée')+' à Halle-Grain moi-même, parce qu\'Anselme me l\'avait demandé. J\'avais confiance en lui. Finis-en, '+N()+'.','Ysée');
  await faussaireCombat()}
async function faussaireCombat(){
  const r=await battle({tid:'anselme2',foes:TRAINER.faussaire.foes(),trainer:'Le Faussaire',music:'final',money:TRAINER.faussaire.money,
    taunt:'Des virgules, des armures, du givre, des reflets, des marées : j\'ai étudié chaque arène. Montre-moi ce que tu as appris !'});
  if(r!=='win'){heal();await say('Tes Familiers tombent... Ysée les relève aussitôt. Anselme attend, immobile, derrière la Grande Balance.');
    return say('Parle à Anselme quand tu voudras recommencer.')}
  F.faussaireBattu=true;save();await finScene()}
// La Grande Balance : on reprend la pesée en lui parlant.
for(const x of [6,7,8])MAPS.sanctuaire.inter[x+',4']=async()=>{if(F.faussaireBattu&&!F.aube)return finScene();if(F.faussaireBattu)return say('La Grande Balance, en parfait équilibre. Huit Pierres brillent autour d\'elle.');
  if(F.revele)return say('Anselme attend derrière la Grande Balance.');return riteScene()};
// Après une défaite contre le Faussaire, on lui parle pour recommencer.
// CONTINUER dans le Sanctuaire : le Rite reprend à l'étape où la page a été fermée.
async function repriseRite(){if(F.aube)return;if(F.faussaireBattu)return finScene();if(F.revele)return combatsRite();if((F.tour||0)>=3)return riteScene()}
Object.assign(TALK,{async anselme2(){if(F.faussaireBattu&&!F.aube)return finScene();if(F.revele&&!F.faussaireBattu)return combatsRite();if((F.tour||0)>=3)return riteScene();
  return say('Le Rite n\'aura lieu qu\'après la finale.','Anselme')}});
MAP_DRAW.sanctuaire=(cx,cy)=>{const ox=-cx,oy=-cy;
  // la Grande Balance
  ctx.fillStyle='#8a6a4a';ctx.fillRect(ox+119,oy+52,4,26);ctx.fillRect(ox+108,oy+76,26,4);ctx.fillStyle='#d8b050';ctx.fillRect(ox+98,oy+50,46,3);
  for(const x of [100,140]){ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(ox+x-8,oy+66);ctx.lineTo(ox+x,oy+52);ctx.lineTo(ox+x+8,oy+66);ctx.stroke();ctx.fillStyle='#b89040';ctx.fillRect(ox+x-10,oy+66,20,3)}
  // les socles et les Pierres posées
  const SOCLES=[[2,2],[4,1],[10,1],[12,2],[2,6],[12,6]];SOCLES.forEach(([x,y],i)=>{const X=ox+x*16,Y=oy+y*16;ctx.fillStyle=OUT;ctx.fillRect(X+2,Y+8,12,8);ctx.fillStyle='#a8b0c0';ctx.fillRect(X+3,Y+9,10,6);
    const pose=F.aube||i<Math.min(F.pesees||0,3);if(pose){ctx.globalAlpha=.4+.3*Math.sin(frame/300+i);ctx.fillStyle='#ffe066';ctx.fillRect(X-2,Y-6,20,20);ctx.globalAlpha=1;
      ctx.fillStyle='#ffe066';ctx.beginPath();ctx.moveTo(X+8,Y-2);ctx.lineTo(X+13,Y+5);ctx.lineTo(X+8,Y+11);ctx.lineTo(X+3,Y+5);ctx.fill()}})};

/* ---------- La fin : l'aube se lève ---------- */
function drawAube(k){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,k>.5?'#7cc8f0':'#232557');g.addColorStop(.6,'#ffb36a');g.addColorStop(1,'#ffe08a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff2b0';ctx.beginPath();ctx.arc(160,200-k*80,30,0,7);ctx.fill();ctx.fillStyle='rgba(255,240,180,.35)';ctx.beginPath();ctx.arc(160,200-k*80,30+12*Math.sin(frame/300),0,7);ctx.fill();
  ctx.fillStyle='#3a2f5e';ctx.beginPath();ctx.moveTo(0,190);for(let x=0;x<=W;x+=20)ctx.lineTo(x,180+Math.sin(x*.04)*7);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  if(team[0])drawFam(team[0].id,'front',132,140)}
function drawCredits(){const LG=logoTitre(),lx=Math.round((W-LG.lw)/2);drawDecorAube(false,[zoneLogo(LG,lx,0)]);ctx.drawImage(LG,lx,0,LG.lw,LG.lh);
  drawBox(10,38,300,196);const nb=(F.defis||[]).length,vus=(F.seen||[]).length,lies=new Set(F.caught||[]).size;
  // Chaque paragraphe est coupé à la largeur du cadre (les auteurs des images et des musiques, sans débordement).
  const L=[[pname+', '+GR('Gardien','Gardienne')+' des Terres d\'Aube','#c84a2a'],['Emblèmes : 5 / 5'],['Défis des habitants : '+nb+' / '+DEFIS.length],['Familiers vus : '+vus+'   liés : '+lies],[''],
    ...CREDITS.map(c=>[c,'#5a6a8a']),[''],['Fin de la 6e. Mais Vesper court toujours... ('+BTN.a+')']];
  let y=47;for(const [t,c] of L){for(const l of (t?wrap(t,280):[''])){txt(l,20,y,c||INK);y+=t?11:6}}}
async function finScene(){await say('Anselme tombe à genoux. Il fouille sous sa cape et en sort deux Pierres qui brillent faiblement.','');
  await say('J\'ai... mal calculé. Toi. Voici la vraie Pierre du Grain. Et celle du Rempart. Elles ne m\'ont jamais quitté.','Anselme');
  await say('Le Capitaine Armand s\'avance. Il reprend la Pierre du Rempart sans un mot, puis emmène Anselme hors du Sanctuaire.');
  await say('Les trois champions des terres lointaines du sud déposent à leur tour leurs Pierres. Tu les pèses : 3 kg, 3 kg, 3 kg.');
  await say('Huit Pierres, huit socles. Tu poses la dernière, la vraie Pierre du Grain. La Grande Balance s\'immobilise, en parfait équilibre...');
  F.aube=true;music(null);await fade(1,600);
  // sauvegardé déjà sur l'île, avec l'objectif de la fin : fermer la page pendant le générique ne perd rien
  P.map='ile';P.x=14;P.y=6;P.dir='down';resetMover(P);F.quest='fin';save();sfx('victory');
  const was=scene;scene='end';endKind='';
  ui=null;let k=0;await new Promise(res=>{ui={update(dt){k=Math.min(1,k+dt/4000);if(k>=1&&(take('a')||take('b'))){ui=null;res()}},draw(){drawAube(k);if(k>=1){drawBox(30,16,260,50);
    txt('Pour la première fois depuis des',42,26);txt('semaines, le soleil se lève sur',42,38);txt('les Terres d\'Aube.',42,50)}}};fade(0,800)});
  await waitA(drawCredits);await fade(1,400);scene=was;
  music(mapMusic());showBanner({title:'NOUVEL OBJECTIF',text:QUESTS.fin,t:0});sfx('item');await fade(0,600);
  await say('Dehors, toute l\'île est baignée de lumière. Les Gardiens, les champions, les spectateurs : tout le monde regarde le ciel.');
  await say('On a réussi, '+N()+'. Tu as réussi. Allez, on rentre ? Bourg-Aurore doit être magnifique, sous ce soleil.','Malo')}

/* ---------- TALK : l'île de l'Aube ---------- */
Object.assign(TALK,{
  async heraut(){if(F.aube)return say('Quel Tournoi ! On en parlera encore dans dix ans.','Héraut');
    const t=F.tour||0;if(t>=3)return say('Bravo encore ! Le Rite t\'attend au Sanctuaire, au nord de l\'île.','Héraut');
    return [tour1,tour2,tour3][t]()},
  async arbitre(){if((F.tour||0)>=3)return say('Le Sanctuaire t\'attend, '+GR('Porteur','Porteuse')+'.','Anselme');
    await say('Bienvenue, '+N()+'. Le Conseil m\'a nommé arbitre du Tournoi. Les Pierres sont déjà au Sanctuaire : je les garde moi-même.','Anselme');
    if(F.manifeste)await say('Des copies de Pierres, dis-tu ? Ne t\'inquiète pas. Au moment du Rite, la Grande Balance ne ment jamais.','Anselme')},
  async malo4(){if(F.aube)return say('Tu te souviens du premier jour, chez Ysée ? On ne savait même pas lancer un Lien !','Malo');
    if((F.tour||0)>=3)return say('Va au Sanctuaire. Je te suis de près. Si quelqu\'un touche aux Pierres, on le verra.','Malo');
    await say('Le héraut est au bord de l\'arène. Gagne tes tours, je gagne les miens... et on se retrouve en finale !','Malo')},
  async ysee2(){if(F.aube)return say('Le soleil... Je n\'aurais jamais cru le revoir. Merci, '+N()+'.','Ysée');
    await say('Je suis venue te voir combattre. Je suis si fière de toi.','Ysée');
    await say('Anselme ? Un vieil ami. Depuis le début, je le tiens au courant de tout... c\'est même lui qui m\'a conseillé de t\'envoyer à Halle-Grain.','Ysée')},
  async armand2(){if(F.aube)return say('La Pierre du Rempart rentrera à Montrempart. Et moi, je ne baisserai plus jamais ma garde.','Capitaine Armand');
    await say('La Pierre du Rempart n\'a jamais été retrouvée. Anselme m\'a juré qu\'elle serait là « avant le Rite ». Comment peut-il en être si sûr ?','Capitaine Armand')},
  async iris2(){if(F.aube)return say('Givrepic aura du soleil demain matin. Les enfants ne me croiront pas !','Iris');
    await say('Anselme n\'a pas quitté la Grande Balance des yeux de la journée. Il l\'a même réglée lui-même, ce matin.','Iris')},
  async alba2(){if(F.aube)return say('Un reflet ne ment jamais. Et aujourd\'hui, le lac de Mirelac va refléter le soleil.','Alba');
    await say('Sorel m\'a tout raconté. Si une copie a déjà pris la place d\'une vraie Pierre, la balance le dira.','Alba')},
  async coralie2(){if(F.aube)return say('Vesper a filé sur une barque, mais la mer est grande... et moi, je suis patiente.','Capitaine Coralie');
    await say('Mon navire reste à l\'ancre. Si quelqu\'un tente de fuir l\'île par la mer, il me trouvera sur sa route.','Capitaine Coralie')},
  async sorel2(){if(F.aube)return say('Je ne taillerai plus jamais une pierre pour un inconnu. Des vitraux, seulement des vitraux !','Sorel');
    await say('Les plans des fausses Pierres... J\'ai déjà vu cette écriture, fine et régulière, sur les étiquettes d\'un marché. Mais où ?','Sorel')},
  async gardesanct(){await say('Le Sanctuaire n\'ouvre qu\'au vainqueur du Tournoi, pour le Rite. Ordre du Conseil.','Garde du Sanctuaire')},
  async spect1(){await say('Allez, allez ! Je parie sur '+GR('le Gardien','la Gardienne')+' de Bourg-Aurore !')},
  async spect2(){await say('Il paraît que les Pierres sont déjà au Sanctuaire. C\'est Maître Anselme qui les garde, en personne.')},
  async spect3(){await say('Le soleil n\'est pas levé depuis des semaines... Si le Rite échoue, on fera comment ?')},
  async spect4(){sfx('blip');await say('Le spectateur agite un petit drapeau aux couleurs du Tournoi.')},
  async malo5(){await say('Je ne le quitte pas des yeux. Pèse bien chaque Pierre.','Malo')},
  async iris3(){await say('Chaque Pierre doit peser 3 kg. Pas un gramme de moins.','Iris')},
  async ysee3(){await say('Prends ton temps. La Grande Balance ne ment jamais.','Ysée')},
  async sorel3(){await say('Mon verre pèse 2,4 kg. La pierre d\'aube, 3 kg. La différence se voit tout de suite... sur une balance.','Sorel')},
  async soigneuse3(){await say('Les Familiers du Tournoi ont bien besoin de moi aujourd\'hui ! Approche.','Soigneuse');
    await healAnim();await say('Voilà. Bonne chance pour la suite du Tournoi !','Soigneuse')}
});
